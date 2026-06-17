#!/usr/bin/env node
// driver.mjs — launch apps/admin (Next.js dev on :3001), drive it headlessly
// with Chrome, screenshot, dump the DOM, assert the page rendered, tear down.
//
// admin shares web's default dev port (3000) by default, so we force --port 3001
// to avoid clashing with a running web app.
//
// Usage:
//   node apps/admin/.claude/skills/run-admin/driver.mjs
//   node apps/admin/.claude/skills/run-admin/driver.mjs --keep
//
// Exit 0 = page served + screenshot taken + expected marker found in DOM.

import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

// ---- per-app config -------------------------------------------------------
const CFG = {
  app: "admin",
  filter: "admin",
  devArgs: ["--", "--port", "3001"], // force 3001 to avoid clashing with web
  port: 3001,
  url: "http://localhost:3001/",
  expectInDom: "<!DOCTYPE html",
  bootTimeoutMs: 120_000,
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
      const res = await fetch(url, { redirect: "manual" });
      if (res.status > 0) return res.status;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  throw new Error(`server did not answer on ${url} within ${timeoutMs}ms`);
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

  log(`spawning: bun --filter ${CFG.filter} dev ${CFG.devArgs.join(" ")}`);
  const server = spawn("bun", ["--filter", CFG.filter, "dev", ...CFG.devArgs], {
    cwd: repoRoot,
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  server.stdout.on("data", (d) => process.stdout.write(`  | ${d}`));
  server.stderr.on("data", (d) => process.stderr.write(`  ! ${d}`));

  let ok = false;
  try {
    log(`waiting for ${CFG.url} ...`);
    const status = await waitForHttp(CFG.url, CFG.bootTimeoutMs);
    log(`HTTP ${status}`);

    const shot = join(outDir, `${CFG.app}.png`);
    const shotRes = spawnSync(
      CHROME,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--window-size=1280,900",
        `--screenshot=${shot}`,
        CFG.url,
      ],
      { encoding: "utf8" }
    );
    if (shotRes.status !== 0)
      throw new Error(`chrome screenshot failed: ${shotRes.stderr}`);

    const domRes = spawnSync(
      CHROME,
      ["--headless=new", "--disable-gpu", "--dump-dom", CFG.url],
      { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    );
    const html = domRes.stdout || "";
    requireNonEmpty(shot);
    log(`screenshot -> ${shot} (${statSync(shot).size} bytes)`);
    log(`dom length: ${html.length} chars`);

    if (!html.toLowerCase().includes(CFG.expectInDom.toLowerCase()))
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
