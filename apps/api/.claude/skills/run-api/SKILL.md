---
name: run-api
description: Build, run, and drive the A la orden API (apps/api, NestJS). Use when asked to start the api, run the backend, smoke-test the API, hit its endpoints, or interact with the running server.
---

The **api** is a **NestJS 11** HTTP server. The scaffold reads `process.env.PORT ?? 3000` in `src/main.ts`; it is forced onto port **4000** so it never clashes with `web` (3000). Drive it with `.claude/skills/run-api/driver.mjs`: it spawns the server in watch mode with `PORT=4000`, waits for it, smoke-tests its endpoints with `fetch`, and tears the process tree down.

All paths below are relative to `apps/api/`. The driver is cwd-independent — from the repo root use `apps/api/.claude/skills/run-api/driver.mjs`.

## Prerequisites

Windows. Verified with **Bun 1.2.10** and **Node 22.19** (the API runs on Node — `nest start --watch`; Bun is the launcher/installer). One-time, from the **repo root**:

```bash
bun install
```

## Run (agent path)

```bash
node .claude/skills/run-api/driver.mjs          # boot on :4000 → smoke GET / → teardown
node .claude/skills/run-api/driver.mjs --keep   # leave the server running for manual curls
```

Exit 0 means the server answered and `GET /` returned **200** with body `Hello World!`. Edit the `CFG.checks` array in `driver.mjs` to add endpoints as routes land. With `--keep`, probe manually:

```bash
curl http://localhost:4000/        # → Hello World!
```

## Run (human path)

```bash
PORT=4000 bun --filter api start:dev    # nest start --watch ; Ctrl-C to stop
```

Without `PORT=4000` it defaults to 3000 and collides with `web`.

## Test

The API has a real Jest suite (the only app that does):

```bash
bun --filter api test                    # unit specs (*.spec.ts under src/)
bun --filter api test -- app.controller  # single file by name pattern
bun --filter api test:e2e                # config at apps/api/test/jest-e2e.json
```

## Gotchas

- **PORT env, not a flag.** Nest reads `process.env.PORT`; there is no `--port` CLI arg on the scaffold. The driver sets it via the spawn env.
- **Watch mode spawns a tree** (`tsc -w` + the Node app). The driver kills it with `taskkill /PID <pid> /T /F`; a plain `kill` leaves the compiler/server running and 4000 held.
- **Boot is slower than the Next apps** — first `start:dev` compiles TypeScript before "Nest application successfully started". The driver allows up to 120s.

## Troubleshooting

- **`server did not answer on http://localhost:4000/`**: 4000 is taken or compilation failed. Check `netstat -ano | grep :4000`; read the streamed `  |`-prefixed compiler output for TS errors.
