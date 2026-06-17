# Setup log

Reproducible record of how the monorepo was bootstrapped. Use this as the source of truth when resetting your environment or onboarding a new machine. The high-level plan lives in [PROJECT_PLAN.md](PROJECT_PLAN.md); this file is the *actual* execution log.

- **Working directory:** `C:\Users\DELL\Documents\Freelancer\A la orden`
- **Package manager:** Bun 1.2.10
- **Runtime:** Node 22.x (API stays Node — Prisma + Bun runtime still has friction)
- **OS:** Windows 11, PowerShell + Git Bash

---

## Pre-requisites

| Tool | Version used | Install |
|---|---|---|
| Bun | 1.2.10 | https://bun.sh |
| Node | 22.19.0 | https://nodejs.org |
| Docker Desktop | 27.1.1 | https://docs.docker.com/desktop/install/windows-install/ |
| Git | 2.43+ | https://git-scm.com |

> **Windows gotcha:** `bunx` installed via the npm wrapper drops args on Windows. Always use **`bun x <pkg>`** (with a space) instead of `bunx <pkg>`.

---

## Paso 1 — Repo + monorepo base

```powershell
# from C:\Users\DELL\Documents\Freelancer\A la orden
New-Item -ItemType Directory docs, apps, packages, infra\docker, .github\workflows -Force
Move-Item PROJECT_PLAN.md docs\PROJECT_PLAN.md
git init -b main
```

Then created at the repo root:

- `package.json` — Bun workspaces (`apps/*`, `packages/*`), Turborepo 2.9, scripts: `dev`, `build`, `lint`, `test`, `typecheck`, `clean`. `engines.node >= 22`, `packageManager: bun@1.2.10`.
- `turbo.json` — task pipeline (`dev` non-cached + persistent; `build`, `lint`, `test`, `typecheck` depend on `^build`).
- `.gitignore` — node_modules, build outputs, Expo native dirs, env files, OS junk. `bun.lock` is committed.
- `.nvmrc` — `22`.
- `README.md` — stack + layout summary.

---

## Paso 2 — Scaffold de las 4 apps

### apps/api — NestJS

NestJS CLI does **not** support Bun as `--package-manager`. Scaffold with npm, then we re-resolve from root using Bun workspaces.

```powershell
npx --yes -p @nestjs/cli@latest nest new apps/api --package-manager npm --skip-git --strict
```

### apps/web — Next.js 15 + Tailwind + shadcn/ui

```powershell
bun x create-next-app@latest apps/web `
  --typescript --tailwind --eslint --app --src-dir --turbopack `
  --import-alias "@/*" --use-bun --skip-install --yes
```

(`create-next-app` upgraded to Next.js 16.2.7 — `latest` no longer pins to 15.x. Turbopack is now default.)

### apps/admin — Next.js (same options, no shadcn yet)

```powershell
bun x create-next-app@latest apps/admin `
  --typescript --tailwind --eslint --app --src-dir --turbopack `
  --import-alias "@/*" --use-bun --skip-install --yes
```

### apps/mobile — Expo SDK 56 (Expo Router + tabs)

```powershell
bun x create-expo-app@latest apps/mobile --no-install --yes
```

> The template asks "Skip git init?" at the end and hangs. The project files are already extracted before that prompt — killing the process is safe. Add `--no-install` to avoid the in-folder install (we run `bun install` from root after).

> The template ships `apps/mobile/AGENTS.md` telling agents to read https://docs.expo.dev/versions/v56.0.0/ before writing Expo code. Honor it.

---

## Paso 2.5 — Cleanup before root install

Per-app artifacts left by the scaffolders interfere with Bun workspaces. Remove them:

```powershell
# leftover lockfiles from sub-app installs and root migration attempt
Get-ChildItem -Path apps -Recurse -Depth 2 `
  -Include bun.lock,bun.lockb,package-lock.json,yarn.lock,pnpm-lock.yaml `
  -ErrorAction SilentlyContinue | Remove-Item -Force
Remove-Item "package-lock.json" -Force -ErrorAction SilentlyContinue

# any node_modules the scaffolders pre-populated (e.g. NestJS)
Get-ChildItem -Path apps -Directory -Recurse -Depth 2 -Filter node_modules `
  -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force
```

### Expo SDK 56 version pinning fix

The default template generated very strict `~56.0.17`-style ranges that are **not yet on the npm registry**. Loosen all `expo*` deps in `apps/mobile/package.json` to `~56.0.0` so Bun resolves whatever 56.0.x is actually published. When SDK 56 stabilizes you can re-pin with `bun x expo install --check`.

---

## Paso 2.6 — Empty workspace packages

Five stubs under `packages/` (just `package.json` + `src/index.ts` + `tsconfig.json`):

| Package | Notes |
|---|---|
| `@a-la-orden/shared-types` | TS types shared across apps |
| `@a-la-orden/validation` | Zod schemas (only dep installed: `zod ^3.23.8`) |
| `@a-la-orden/ui` | Shared React components (peer-dep React 19) |
| `@a-la-orden/api-client` | Generated SDK from OpenAPI spec (later) |
| `@a-la-orden/config` | Shared ESLint/TS/Prettier configs |

Each has strict TS (`target ES2022`, `module ESNext`, `moduleResolution Bundler`, `noEmit`, `isolatedModules`).

---

## Paso 2.7 — Infra docker-compose

`infra/docker/docker-compose.yml` defines (but does **not** start yet):

| Service | Image | Ports |
|---|---|---|
| `postgres` | `postgis/postgis:16-3.4` | `5432:5432` |
| `redis` | `redis:7-alpine` | `6379:6379` |
| `mailhog` | `mailhog/mailhog:latest` | `1025:1025` (SMTP), `8025:8025` (UI) |

Volumes: `postgres_data`, `redis_data`. Credentials in dev: `alaorden / alaorden_dev / alaorden`.

---

## Paso 2.8 — Root install + shadcn + first commit

```powershell
# Install everything from the workspace root
bun install
# 650 packages, ~140s the first time. One benign peer-dep warning for @expo/log-box.

# Initialize shadcn/ui inside apps/web with defaults
Set-Location apps\web
bun x shadcn@latest init --defaults --yes
Set-Location ..\..
# Detected: Next.js + Tailwind v4. Wrote components.json, src/lib/utils.ts, src/components/ui/button.tsx,
# updated src/app/globals.css.

# First commit
git add -A
git commit -m "chore: initial monorepo scaffold"
```

Commit landed: `114a40c chore: initial monorepo scaffold` on `main`.

---

## Paso 3 — Verificación de boot (las 4 apps)

Each was started in the background, smoke-tested over HTTP, then killed.

### apps/web

```powershell
bun --filter web dev
# ▲ Next.js 16.2.7 (Turbopack)
# - Local: http://localhost:3000
# ✓ Ready in 827ms
curl http://localhost:3000/   # HTTP 200
```

### apps/admin (port 3001 to avoid clash with web)

```powershell
bun --filter admin dev -- --port 3001
# ✓ Ready in 1099ms
curl http://localhost:3001/   # HTTP 200
```

### apps/api (NestJS on PORT=4000 to avoid clash with web)

```powershell
$env:PORT="4000"; bun --filter api start:dev
# [Nest] LOG [NestApplication] Nest application successfully started
curl http://localhost:4000/   # HTTP 200 "Hello World!"
```

> NestJS reads `process.env.PORT ?? 3000` in `apps/api/src/main.ts`. When we wire env management we'll set a project-wide default of 4000 for the API.

### apps/mobile (Expo Metro on 8081)

```powershell
bun --filter mobile start
# Using src/app as the root directory for Expo Router.
# React Compiler enabled
# Starting Metro Bundler
# Waiting on http://localhost:8081
curl http://localhost:8081/status   # HTTP 200
```

> Expo printed *"1 package may need updating. Run `expo install --check`"* — expected because we loosened SDK 56 deps to `~56.0.0`. Run `bun x expo install --check` from `apps/mobile` when ready to re-pin.

---

## Gotchas encountered (and fixes)

1. **`bunx` wrapper on Windows drops args.** Always use `bun x <pkg>`. Already noted above.
2. **NestJS CLI doesn't support Bun.** Scaffold with `--package-manager npm`, then `bun install` from root.
3. **Expo template pins to versions not yet published.** Relax `~56.0.X` → `~56.0.0`.
4. **Leftover lockfiles block Bun workspace install.** Bun aborts with `InvalidNPMLockfile`. Remove all `package-lock.json` / `bun.lock` / `yarn.lock` / `pnpm-lock.yaml` under sub-apps before running `bun install` at root.
5. **First `bun install` saw a transient `@next/swc-win32-x64-msvc` integrity-check failure.** Self-resolved on retry — likely caused by parallel-download cache contention during the aborted lockfile-migration attempt.
6. **`create-expo-app` hangs on a final git-init prompt.** Project files are extracted before the prompt; killing it is safe.

---

## Next steps (Phase 0 remaining)

- **Paso 4** — `docker compose -f infra/docker/docker-compose.yml up -d` and verify Postgres/PostGIS, Redis and Mailhog respond.
- **Paso 5** — Prisma in `apps/api`: translate the domain model from `PROJECT_PLAN.md` section 2 into `schema.prisma`, enable `CREATE EXTENSION postgis;` in the initial migration.
- **Paso 6** — Clerk auth integration in web + mobile + API, role-selection flow (SEEKER / PROVIDER / BOTH).
- **Paso 7** — Minimal CI in `.github/workflows/ci.yml`: install → lint → typecheck → test → build using `turbo run`.

Pending product decisions before **Phase 1** (see `PROJECT_PLAN.md` section 6):

1. Launch geography (drives KYC vendor + payments compliance).
2. Vertical vs horizontal launch.
