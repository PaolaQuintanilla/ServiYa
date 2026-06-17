# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**A la orden** — a two-sided marketplace for **in-person local services** (TaskRabbit-style, not Fiverr), connecting service **providers** with service **seekers**. Web + mobile, with strong security as a first-class requirement (KYC, secure auth, escrow payments, private messaging).

Status: Phase 0 (foundations). The monorepo is scaffolded and all four apps boot, but there is **no product code yet** — apps are stock scaffolds. The authoritative spec lives in `docs/PROJECT_PLAN.md` (stack rationale, domain model, security architecture, phased roadmap); `docs/SETUP.md` is the reproducible bootstrap log.

## Conventions skills — read before writing code

Opinionated architecture + clean-code baselines live as auto-loading skills in `.claude/skills/`. Consult the matching one **before** adding or refactoring code in that area (they encode the agreed layering, validation, security, and anti-patterns):

- **`api-conventions`** — NestJS modular monolith (apps/api): module-per-domain, thin controllers, shared Zod DTOs, escrow/KYC/auth rules.
- **`nextjs-conventions`** — Next 16 App Router (apps/web + apps/admin): server-by-default components, TanStack Query / Zustand / RHF split, Tailwind v4, token handling.
- **`mobile-conventions`** — Expo SDK 56 (apps/mobile): file-based routing, platform `.web/.ios` splits, SecureStore tokens.
- **`shared-packages-conventions`** — packages/*: dependency direction, platform-neutral `validation`/`ui`, "where does this code go" guide.

Companion **run-** skills (`run-web`, `run-admin`, `run-api`, `run-mobile`) live per-app under `apps/<app>/.claude/skills/` and launch + headlessly drive each app — see the Commands section.

## Toolchain

- **Package manager + task runner:** Bun 1.2.10 (workspaces) + Turborepo. **Not pnpm/npm** despite what some docs reference.
- **Runtime:** Node 22.x for the API (Prisma + Bun runtime still has friction — API stays on Node). Bun is used for installs and orchestration, not as the API's runtime.
- **Windows gotcha:** the `bunx` npm wrapper drops args on Windows. Always use **`bun x <pkg>`** (space), never `bunx <pkg>`.

## Commands

Run from the repo root. Turbo fans tasks out across workspaces; per-app commands use Bun's `--filter`.

```bash
bun install                 # install all workspaces from root (never install inside an app)
bun run dev                 # turbo run dev — all apps in parallel
bun run build               # turbo run build (depends on ^build)
bun run lint                # turbo run lint
bun run typecheck           # turbo run typecheck
bun run test                # turbo run test
```

Single app (avoids port clashes — see ports below):

```bash
bun --filter web dev
bun --filter admin dev -- --port 3001
PORT=4000 bun --filter api start:dev    # API reads process.env.PORT ?? 3000
bun --filter mobile start
```

API tests (Jest, lives in `apps/api`):

```bash
bun --filter api test                    # all unit specs (*.spec.ts under src/)
bun --filter api test -- app.controller  # single test file by name pattern
bun --filter api test:watch
bun --filter api test:e2e                # uses test/jest-e2e.json
```

**Coverage caveat:** `turbo run test`/`typecheck` only execute in workspaces that define that script. Currently only `apps/api` has `test`, and only the `packages/*` stubs have `typecheck`. `web`/`admin`/`mobile` define only `dev`/`build`/`lint`/`start`. Don't assume root `bun run test` covers the frontends.

## Local infrastructure

`infra/docker/docker-compose.yml` defines Postgres+PostGIS (`postgis/postgis:16-3.4`, :5432), Redis (:6379), and Mailhog (:1025 SMTP / :8025 UI). Dev creds: `alaorden / alaorden_dev / alaorden`. **Not started automatically:**

```bash
docker compose -f infra/docker/docker-compose.yml up -d
```

## Default ports

web :3000 · admin :3001 · api :4000 · mobile/Metro :8081. The API scaffold defaults to 3000; always set `PORT=4000` when running it alongside web.

## Architecture

Monorepo, modular monolith — **not** microservices, **not** GraphQL (REST + OpenAPI by design). TypeScript end-to-end so types and Zod schemas are shared across web, mobile, and API.

```
apps/
  api/      NestJS 11 backend (Prisma + Postgres/PostGIS planned)
  web/      Next.js 16 (App Router, src/, Tailwind v4, shadcn/ui) — seeker + provider
  admin/    Next.js 16 — internal panel (KYC review, disputes)
  mobile/   Expo SDK 56 + Expo Router (root dir is src/app) — seeker + provider
packages/
  shared-types/   TS types shared across apps        (@a-la-orden/shared-types)
  validation/     Zod schemas, shared client+server  (@a-la-orden/validation)
  ui/             Shared React components (peer React 19) (@a-la-orden/ui)
  api-client/     Generated SDK from OpenAPI (later)  (@a-la-orden/api-client)
  config/         Shared ESLint/TS/Prettier configs   (@a-la-orden/config)
infra/docker/     Local dev services
docs/             PROJECT_PLAN.md (spec), SETUP.md (bootstrap log)
```

Workspace packages are consumed by their `@a-la-orden/*` name and currently expose source directly (`main`/`types` → `src/index.ts`); there is no build step for them — apps import the TS source.

### External services (planned — none integrated yet)

Auth/2FA → **Clerk** · KYC + payments/escrow → **Stripe** (Identity + Connect Custom accounts) · chat → **Stream Chat** · phone masking → **Twilio Proxy** · email → **Resend** · storage → **Cloudflare R2** · maps → **Mapbox**. The intent is to delegate auth, KYC, payments, and chat to vendors rather than build them.

### Domain model & security

Before touching auth, payments, KYC, messaging, or the data model, read `docs/PROJECT_PLAN.md` §2 (domain model) and §3 (security pillars). Load-bearing invariants from the plan:

- **Escrow:** never transfer funds to a provider before completion is confirmed. Funds are captured to the platform balance and held; release/refund happens on confirmation or admin dispute resolution.
- **KYC:** store only the vendor's `external_id` + `status` locally. **Never** store raw ID images — let the vendor hold them.
- **Auth:** short-lived JWT (15 min) + refresh token (httpOnly cookie on web / SecureStore on mobile), rotated on refresh. 2FA mandatory for providers before payout. Audit-log every privileged action.
- **PCI:** card data never touches our servers — Stripe Elements / Payment Sheet only (SAQ-A scope).
- **Messaging:** block contact-info exchange (phone/email/social regex) until a booking is confirmed.

## Mobile (Expo) — read the versioned docs

`apps/mobile/AGENTS.md` requires reading the **exact versioned** docs at https://docs.expo.dev/versions/v56.0.0/ before writing any Expo code (SDK 56 changed APIs). Honor it. Expo deps are intentionally loosened to `~56.0.0` because the template pinned versions not yet on npm; re-pin later with `bun x expo install --check` from `apps/mobile`.

## Conventions & gotchas

- The API was scaffolded with the NestJS CLI (npm), then re-resolved via Bun workspaces — the CLI itself does not support Bun. The frontends use Bun directly.
- Leftover per-app lockfiles (`package-lock.json`, `bun.lock`, etc. under `apps/*`) break the root Bun workspace install — remove them before `bun install`.
- `bun.lock` **is** committed; native build dirs and env files are gitignored.
- `apps/api` uses Prettier (`bun --filter api format`); frontends rely on `eslint-config-next`.
