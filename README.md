# A la orden

Two-sided marketplace for in-person local services. Web + mobile, strong security on both sides.

See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for the full plan: stack decisions, domain model, security architecture, and phased roadmap.

## Status

Phase 1 has started with an end-to-end **seeker-discovery** slice, wired through the real stack (web → API → PostGIS):

- **Browse providers** by service category and geographic radius. Search runs as a real PostGIS `ST_DWithin` query and returns providers sorted by distance.
- **Provider profiles** with their listed services and prices.
- **API** (`apps/api`): `GET /api/categories` (category tree), `GET /api/providers?lat&lng&radiusKm&categoryId` (paginated geo search), `GET /api/providers/:id`; OpenAPI docs at `/api/docs`.
- **Web** (`apps/web`): discovery home, `/providers` (filters + map + results), `/providers/:id` detail. Server Components by default, TanStack Query for client data, Zustand for filters, optional Mapbox map.
- Validation lives once in `@a-la-orden/validation` (Zod) and is shared by the API and the web client.

The launch geography and single-vertical-vs-general decisions are still open, so the database is seeded with generic sample data (6 categories, 12 providers).

## Stack

- **Monorepo:** Bun workspaces + Turborepo
- **Web:** Next.js 16 (App Router) + Tailwind v4 + shadcn/ui
- **Mobile:** Expo (React Native) + Expo Router
- **Admin:** Next.js 16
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
# 1. Install all workspaces from the root
bun install

# 2. Start local infra (Postgres+PostGIS on host :5433, Redis, Mailhog)
docker compose -f infra/docker/docker-compose.yml up -d

# 3. Create the schema and seed sample data
cp apps/api/.env.example apps/api/.env      # adjust if needed
bun --filter api db:setup                   # prisma db push + seed

# 4. Run the API (port 4000) and web (port 3000)
PORT=4000 bun --filter api start:dev
bun --filter web dev
```

Then open http://localhost:3000. API docs are at http://localhost:4000/api/docs.

> **Optional map:** put a Mapbox public token in `apps/web/.env.local`
> (`NEXT_PUBLIC_MAPBOX_TOKEN=pk.…`) to see results on a map. Without it the
> results list still works.

> **Note:** the Postgres container is published on host port **5433** (5432 is
> often taken by a native PostgreSQL install). The API connects via
> `127.0.0.1:5433` — see `apps/api/.env.example`. PostGIS is provided by the
> Docker image, so the schema is applied with `prisma db push` rather than
> migrations.

## Pre-requisites

- Bun 1.2+
- Node 22+
- Docker Desktop (for local Postgres/Redis)
