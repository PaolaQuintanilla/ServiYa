#!/usr/bin/env node
// driver.mjs — launch apps/mobile (Expo) on its WEB target and drive it
// headlessly with Chrome. Expo's native surface needs a device/emulator; the
// web target (`expo start --web`) runs in any browser and is what we drive here.
//
// Expo web serves on :8081 (Metro). The FIRST request triggers on-demand web
// bundling (~10-40s), so boot + the first paint are slow. We:
//   1. spawn expo web with CI=1 (non-interactive Metro),
//   2. wait for / to return 200 (this warms the HTML + kicks off bundling),
//   3. take a throwaway screenshot to force the JS bundle to compile/cache,
//   4. take the real screenshot + dump the DOM once the bundle is warm,
//   5. tear the tree down.
//
// Usage:
//   node apps/mobile/.claude/skills/run-mobile/driver.mjs
//   node apps/mobile/.claude/skills/run-mobile/driver.mjs --keep
//
// Exit 0 = web bundle served + screenshot taken + Expo root rendered in DOM.

import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

// ---- config ---------------------------------------------------------------
const CFG = {
  app: "mobile",
  filter: "mobile",
  script: "web", // package.json script: "web": "expo start --web"
  port: 8081,
  url: "http://127.0.0.1:8081/",
  expectInDom: 'id="root"', // Expo web mounts the RN tree into #root
  bootTimeoutMs: 180_000, // Metro web bundling is slow on first run
};
// ---------------------------------------------------------------------------

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..", "..", "..");
const outDir = join(here, "out");
const keep = process.argv.includes("--keep");

const CHROME =
  [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ].find((p) => existsSync(p)) || null;

function log(...a) {
  console.log(`[run-${CFG.app}]`, ...a);
}

async function waitForHttp(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      // No per-request timeout: the first response can legitimately take ~10s
      // while Metro bundles the web app.
      const res = await fetch(url, { redirect: "manual" });
      if (res.status > 0) return res.status;
    } catch {
      /* not up yet */
    }
    await sleep(1500);
  }
  throw new Error(`server did not answer on ${url} within ${timeoutMs}ms`);
}

function shoot(shot, budgetMs) {
  const res = spawnSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--window-size=440,900", // phone-ish viewport
      `--virtual-time-budget=${budgetMs}`, // let the RN-web bundle run
      `--screenshot=${shot}`,
      CFG.url,
    ],
    { encoding: "utf8" }
  );
  if (res.status !== 0) throw new Error(`chrome screenshot failed: ${res.stderr}`);
}

function killTree(pid) {
  if (!pid) return;
  spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
}

function requireNonEmpty(p) {
  if (!existsSync(p) || statSync(p).size === 0)
    throw new Error(`expected non-empty file: ${p}`);
}

async function main() {
  if (!CHROME) throw new Error("No Chrome/Edge found for screenshots");
  mkdirSync(outDir, { recursive: true });

  log(`spawning: CI=1 bun --filter ${CFG.filter} ${CFG.script}`);
  const server = spawn("bun", ["--filter", CFG.filter, CFG.script], {
    cwd: repoRoot,
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, CI: "1" }, // non-interactive Metro
  });
  server.stdout.on("data", (d) => process.stdout.write(`  | ${d}`));
  server.stderr.on("data", (d) => process.stderr.write(`  ! ${d}`));

  let ok = false;
  try {
    log(`waiting for ${CFG.url} (first response triggers bundling) ...`);
    const status = await waitForHttp(CFG.url, CFG.bootTimeoutMs);
    log(`HTTP ${status}`);

    const shot = join(outDir, `${CFG.app}.png`);
    log("warm pass: forcing the web JS bundle to compile/cache ...");
    shoot(join(outDir, `${CFG.app}-warm.png`), 30_000);
    log("real pass: screenshot with bundle warm ...");
    shoot(shot, 20_000);
    requireNonEmpty(shot);
    log(`screenshot -> ${shot} (${statSync(shot).size} bytes)`);

    const domRes = spawnSync(
      CHROME,
      ["--headless=new", "--disable-gpu", "--virtual-time-budget=20000", "--dump-dom", CFG.url],
      { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    );
    const html = domRes.stdout || "";
    log(`dom length: ${html.length} chars`);
    if (!html.includes(CFG.expectInDom))
      throw new Error(`expected marker "${CFG.expectInDom}" not in DOM`);
    log(`OK: found marker "${CFG.expectInDom}"`);
    ok = true;
  } finally {
    if (keep) {
      log(`--keep: leaving server running (pid ${server.pid}). Ctrl-C to stop.`);
    } else {
      log("tearing down server tree...");
      killTree(server.pid);
    }
  }
  process.exit(ok ? 0 : 1);
}

main().catch((e) => {
  console.error(`[run-${CFG.app}] FAILED:`, e.message);
  process.exit(1);
});
