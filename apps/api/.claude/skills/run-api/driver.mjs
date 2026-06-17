#!/usr/bin/env node
// driver.mjs — launch apps/api (NestJS, watch mode) on PORT=4000, smoke-test
// its HTTP surface with fetch, then tear the process tree down.
//
// The NestJS scaffold reads `process.env.PORT ?? 3000` in src/main.ts. We force
// PORT=4000 so it never clashes with the web app (which owns 3000).
//
// Usage:
//   node apps/api/.claude/skills/run-api/driver.mjs
//   node apps/api/.claude/skills/run-api/driver.mjs --keep
//
// Exit 0 = server answered and GET / returned the expected body.

import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

// ---- config ---------------------------------------------------------------
const CFG = {
  app: "api",
  filter: "api",
  port: 4000,
  // GET path -> substring expected in the response body.
  checks: [{ path: "/", expect: "Hello World!" }],
  bootTimeoutMs: 120_000,
};
// ---------------------------------------------------------------------------

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..", "..", "..");
const base = `http://localhost:${CFG.port}`;
const keep = process.argv.includes("--keep");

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

async function main() {
  log(`spawning: PORT=${CFG.port} bun --filter ${CFG.filter} start:dev`);
  const server = spawn("bun", ["--filter", CFG.filter, "start:dev"], {
    cwd: repoRoot,
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, PORT: String(CFG.port) },
  });
  server.stdout.on("data", (d) => process.stdout.write(`  | ${d}`));
  server.stderr.on("data", (d) => process.stderr.write(`  ! ${d}`));

  let ok = false;
  try {
    log(`waiting for ${base}/ ...`);
    await waitForHttp(`${base}/`, CFG.bootTimeoutMs);

    for (const c of CFG.checks) {
      const res = await fetch(`${base}${c.path}`);
      const body = await res.text();
      log(`GET ${c.path} -> HTTP ${res.status} | body: ${JSON.stringify(body.slice(0, 80))}`);
      if (res.status !== 200)
        throw new Error(`GET ${c.path} expected 200, got ${res.status}`);
      if (!body.includes(c.expect))
        throw new Error(`GET ${c.path} body missing "${c.expect}"`);
      log(`OK: ${c.path} contains "${c.expect}"`);
    }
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
