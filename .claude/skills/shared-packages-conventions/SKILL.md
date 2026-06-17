---
name: shared-packages-conventions
description: Architecture and clean-code conventions for the A la orden shared workspace packages (packages/* — @a-la-orden/validation, shared-types, ui, api-client, config) and monorepo-wide rules. Use when adding or changing shared code consumed by multiple apps, defining Zod schemas or shared types, or deciding where cross-app code belongs.
---

Conventions for the **shared workspace packages** under `packages/*` and the cross-cutting rules that keep the Bun + Turborepo monorepo coherent. All five packages are currently empty stubs (`export {}`); this is the baseline for filling them.

## The packages and their single responsibilities

| Package | Owns | Depends on | Rule |
|---|---|---|---|
| `@a-la-orden/validation` | **Zod schemas** — the single source of truth for every shape that crosses the wire | `zod` only | App-agnostic. No React, no Nest, no Node-only or RN-only APIs. |
| `@a-la-orden/shared-types` | TypeScript types/enums shared across apps | (none) | Prefer `z.infer<typeof Schema>` from `validation` over hand-written duplicates. |
| `@a-la-orden/ui` | Shared React components | `react` (peer) | Presentational only — no data fetching, no app-specific business logic. |
| `@a-la-orden/api-client` | SDK **generated** from the API's OpenAPI spec | shared-types | Generated output — don't hand-edit; regenerate from the spec. |
| `@a-la-orden/config` | Shared ESLint / TS / Prettier config | — | One place for lint/format rules; apps extend, not redefine. |

## Direction of dependencies (never violate)

```
validation  ──►  shared-types  ──►  api-client
                      ▲                  ▲
                      └──── apps ────────┘   (apps & ui consume; packages don't import apps)
```

- **Packages never import from `apps/*`.** Apps depend on packages, not the reverse.
- **No cycles between packages.** `validation` is the root; it depends on nothing but `zod`.
- `ui` and `validation` must stay **platform-neutral** — they're consumed by Next.js (web/admin) *and* React Native (mobile). No `next/*`, no `react-native` imports, no `window`/`document`, no Node `fs`.

## Zod schemas — the contract between client and server

This is the highest-leverage rule in the repo. A schema is defined **once** in `@a-la-orden/validation` and reused by:
- the API (`nestjs-zod` `createZodDto` + validation pipe),
- web/mobile forms (`react-hook-form` + `zodResolver`),
- shared types (`z.infer`).

```ts
// packages/validation/src/booking.ts
import { z } from "zod";
export const createBookingSchema = z.object({ serviceId: z.string().uuid(), scheduledAt: z.coerce.date() });
export type CreateBooking = z.infer<typeof createBookingSchema>;
```

If you find yourself writing the same shape twice (a DTO and a form type), stop — derive both from one schema. **Never** let the API and a client validate the same input with two different definitions.

## Package mechanics

- Packages are consumed by their `@a-la-orden/*` name and **expose `src/index.ts` directly** (`main`/`types` → source) — there is **no build step**; apps import the TypeScript source. Keep `index.ts` a clean barrel of the public API; don't make consumers reach into deep paths.
- Each package's public surface is what's exported from `index.ts`. Internal files are private.
- Keep TS strict (the stubs already are: `strict`, `isolatedModules`, `noEmit`). No `any` in shared code — a loose type here infects every app.

## Monorepo rules

- **Install from the repo root** with `bun install` (Bun workspaces). Never install inside an app; never add a second lockfile under `apps/*` (it breaks the workspace install).
- **Use `bun x <pkg>`**, never `bunx` (the Windows wrapper drops args).
- Run tasks through Turbo (`bun run lint|build|test|typecheck`) or target one workspace with `bun --filter <name> <script>`.
- Adding a shared dep: add it to the **package that owns** the concern, not to every app.

## "Where does this code go?" decision guide

- A shape that crosses the API boundary → `validation` (schema) + infer the type.
- A pure type/enum with no runtime → `shared-types`.
- A React component used by **more than one** app → `ui` (must be platform-neutral).
- Talking to our own API → `api-client` (generated).
- Lint/TS/Prettier rules → `config`.
- Used by exactly one app, or app-specific → keep it **in that app**, don't promote prematurely.

## Anti-patterns — reject these in review

- A package importing from `apps/*`, or a cycle between packages.
- `next/*`, `react-native`, `window`, or Node `fs` inside `validation` or `ui`.
- Duplicating a Zod schema / type across the API and a client instead of sharing it.
- Hand-editing generated `api-client` output.
- `any` in shared code; deep imports that bypass `index.ts`.
- A second lockfile under `apps/*`; installing inside an app instead of from root.

## Checklist before "done"

- [ ] Code is in the package whose single responsibility it matches (used the decision guide).
- [ ] Dependency direction respected; no cycles; `validation`/`ui` stay platform-neutral.
- [ ] Cross-wire shapes defined once in `validation` and inferred elsewhere.
- [ ] Exported from `index.ts`; strict types, no `any`.
- [ ] `bun run typecheck` passes across the workspace.
