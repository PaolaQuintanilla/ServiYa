---
name: run-web
description: Build, run, and drive the A la orden web app (apps/web, Next.js). Use when asked to start web, run the web dev server, screenshot the web UI, smoke-test it, or interact with the running web app.
---

The **web** app (seeker + provider front-end) is a **Next.js 16 (App Router, Turbopack)** dev server on port **3000**. Drive it headlessly with `.claude/skills/run-web/driver.mjs`: it spawns the dev server, waits for it, screenshots + dumps the DOM via headless Chrome, asserts the page rendered, and tears the process tree down.

All paths below are relative to `apps/web/`. The driver is cwd-independent (it resolves the repo root from its own location), so the same commands work from the repo root with the full path `apps/web/.claude/skills/run-web/driver.mjs`.

## Prerequisites

Windows. Verified with: **Bun 1.2.10**, **Node 22.19**, and **Google Chrome** (the driver also falls back to Edge — both ship at their standard `C:\Program Files\...` paths). No extra OS packages.

One-time, from the **repo root** (Bun workspaces — never install inside an app):

```bash
bun install
```

## Run (agent path)

```bash
node .claude/skills/run-web/driver.mjs          # boot → screenshot → assert → teardown
node .claude/skills/run-web/driver.mjs --keep   # leave the dev server running
```

Exit 0 means: HTTP 200 on `/`, a non-empty screenshot, and the expected marker found in the DOM. Artifacts land in `.claude/skills/run-web/out/`:

| file | what it is |
|---|---|
| `out/web.png` | full-page screenshot (1280×900). **Open it** — a blank/error page means you're not done. |

The driver streams the dev server log prefixed with `  |`. Look for `✓ Ready in …ms`.

## Run (human path)

```bash
bun --filter web dev    # → http://localhost:3000 ; Ctrl-C to stop
```

## Test

No `web` test script exists yet (stock scaffold). Lint only:

```bash
bun --filter web lint
```

## Gotchas

- **This is NOT the Next.js you know.** `apps/web/AGENTS.md` warns Next 16 has breaking changes vs. training data — read `node_modules/next/dist/docs/` before editing app code. (Doesn't affect *running* it.)
- **Process teardown is Windows-specific.** Next/Turbopack spawn a child tree; a plain `kill` orphans them. The driver uses `taskkill /PID <pid> /T /F`. If you launch manually with `--keep`, stop it the same way (or Ctrl-C in its own terminal).
- **Port 3000 is shared with admin's default.** Don't run web and admin at once without giving admin `--port 3001` (its driver already does).

## Troubleshooting

- **`server did not answer on http://localhost:3000/`**: something else owns 3000. Find it with `netstat -ano | grep :3000` and `taskkill /PID <pid> /F`, or stop the other Next app.
- **`No Chrome/Edge found for screenshots`**: install Chrome, or edit the `CHROME` path list at the top of `driver.mjs`.
