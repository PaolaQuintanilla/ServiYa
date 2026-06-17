---
name: run-admin
description: Build, run, and drive the A la orden admin panel (apps/admin, Next.js). Use when asked to start admin, run the admin dev server, screenshot the admin UI, smoke-test it, or interact with the running admin app.
---

The **admin** app (internal panel — KYC review, disputes) is a **Next.js 16 (App Router, Turbopack)** dev server. It shares Next's default port 3000 with `web`, so it is forced onto port **3001**. Drive it headlessly with `.claude/skills/run-admin/driver.mjs`: it spawns the dev server on 3001, screenshots + dumps the DOM via headless Chrome, asserts the page rendered, and tears the tree down.

All paths below are relative to `apps/admin/`. The driver is cwd-independent — from the repo root use `apps/admin/.claude/skills/run-admin/driver.mjs`.

## Prerequisites

Windows. Verified with **Bun 1.2.10**, **Node 22.19**, and **Google Chrome** (falls back to Edge). One-time, from the **repo root**:

```bash
bun install
```

## Run (agent path)

```bash
node .claude/skills/run-admin/driver.mjs          # boot on :3001 → screenshot → assert → teardown
node .claude/skills/run-admin/driver.mjs --keep   # leave the dev server running
```

Exit 0 means HTTP 200 on `/`, a non-empty screenshot, and the expected DOM marker. Artifacts in `.claude/skills/run-admin/out/`:

| file | what it is |
|---|---|
| `out/admin.png` | full-page screenshot (1280×900). **Open it** to confirm a real render. |

## Run (human path)

```bash
bun --filter admin dev -- --port 3001    # → http://localhost:3001 ; Ctrl-C to stop
```

The `--` passes `--port 3001` through to `next dev`. Without it admin grabs 3000 and clashes with `web`.

## Test

No `admin` test script yet (stock scaffold). Lint only:

```bash
bun --filter admin lint
```

## Gotchas

- **Port clash with web.** Both are Next apps defaulting to 3000. Always run admin on 3001 (the driver and the human command above both do).
- **This is NOT the Next.js you know.** `apps/admin/AGENTS.md`: Next 16 has breaking changes vs. training data — read `node_modules/next/dist/docs/` before editing app code.
- **Windows teardown.** Turbopack spawns a child tree; the driver kills it with `taskkill /PID <pid> /T /F`. A plain `kill` orphans the dev server.

## Troubleshooting

- **`server did not answer on http://localhost:3001/`**: 3001 is taken. `netstat -ano | grep :3001` then `taskkill /PID <pid> /F`.
- **`No Chrome/Edge found for screenshots`**: install Chrome or edit the `CHROME` path list at the top of `driver.mjs`.
