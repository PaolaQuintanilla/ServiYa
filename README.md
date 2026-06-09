# A la orden

Two-sided marketplace for in-person local services. Web + mobile, strong security on both sides.

See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for the full plan: stack decisions, domain model, security architecture, and phased roadmap.

## Stack

- **Monorepo:** Bun workspaces + Turborepo
- **Web:** Next.js 15 (App Router) + Tailwind + shadcn/ui
- **Mobile:** Expo (React Native) + Expo Router
- **Admin:** Next.js 15
- **API:** NestJS + Prisma + PostgreSQL/PostGIS
- **Runtime:** Node 22 (API), Bun as package manager and task runner

## Layout

```
apps/
  api/      NestJS backend
  web/      Next.js seeker + provider app
  admin/    Next.js internal admin panel
  mobile/   Expo React Native app
packages/
  shared-types/
  ui/
  api-client/
  validation/
  config/
infra/
  docker/   Local dev: postgres+postgis, redis, mailhog
docs/
```

## Local dev

```bash
bun install
bun run dev
```

## Pre-requisites

- Bun 1.2+
- Node 22+
- Docker Desktop (for local Postgres/Redis)
