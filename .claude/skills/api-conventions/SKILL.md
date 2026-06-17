---
name: api-conventions
description: Architecture and clean-code conventions for the A la orden backend (apps/api, NestJS 11 + Prisma + Zod). Use when writing, reviewing, or refactoring API code — controllers, services, modules, DTOs, guards, Prisma access, auth, payments, or any apps/api/**/*.ts. Read before adding a feature module.
---

Conventions for **apps/api** — a **NestJS 11 modular monolith** (not microservices, REST + OpenAPI, no GraphQL). TypeScript end-to-end; validation schemas are shared with the frontends via `@a-la-orden/validation`. The scaffold is bare (`AppModule` only) — this is the baseline to build on. Before writing Next-gen Nest code, note `tsconfig` uses `nodenext` + decorators (ES2023).

## Module layout — one module per domain

Mirror the domain model in `docs/PROJECT_PLAN.md` §2. Each bounded context is a self-contained feature module under `src/<domain>/`:

```
src/
  main.ts                      # bootstrap: global pipes, prefix, OpenAPI, helmet
  app.module.ts                # imports feature + infra modules only
  common/                      # cross-cutting: guards, interceptors, filters, decorators
  config/                      # @nestjs/config schema + typed accessors
  prisma/                      # PrismaModule + PrismaService (single DB client)
  auth/                        # Clerk verification, JWT, RBAC guards
  users/  providers/  bookings/  payments/  reviews/  kyc/  messaging/  audit/
    <domain>.module.ts
    <domain>.controller.ts     # HTTP only — no business logic
    <domain>.service.ts        # business logic, transactions
    <domain>.repository.ts     # Prisma queries (optional; keep raw Prisma out of services for complex domains)
    dto/                       # request/response DTOs derived from Zod schemas
```

A module never reaches into another module's service directly except through its **public provider** (exported from its `*.module.ts`). No cross-module Prisma queries — go through the owning service.

## Layering rules (enforce these)

- **Controllers are thin.** Parse/validate input, call one service method, shape the HTTP response. No DB calls, no business rules, no `if`-heavy logic.
- **Services own business logic and transactions.** Money/state changes that touch multiple tables run inside `prisma.$transaction`.
- **One `PrismaService`** (a single `PrismaClient`), injected. Never `new PrismaClient()` per request.
- **DTOs are the boundary.** Never accept or return raw Prisma entities — they leak columns (PII, internal flags). Map to response DTOs explicitly.

## Validation — Zod is the single source of truth

Define schemas in `@a-la-orden/validation`, infer types into `@a-la-orden/shared-types`, and validate at the API boundary with the **same** schema. Use `nestjs-zod` (`createZodDto`) + a global `ZodValidationPipe` so client and server can never drift. Do **not** hand-write `class-validator` DTOs that duplicate a Zod schema.

```ts
// in main.ts
app.useGlobalPipes(new ZodValidationPipe());
app.setGlobalPrefix('api');
```

## Error handling

- Throw Nest `HttpException` subclasses (`NotFoundException`, `ForbiddenException`, …) from services — never return error-shaped objects.
- One global exception filter produces the canonical error body `{ statusCode, error, message, requestId }`. Never leak stack traces or Prisma error text to clients.
- Validation failures return **422** with field-level detail from Zod; auth failures **401**; RBAC failures **403**.

## Security (these are product requirements — see PROJECT_PLAN §3)

- **Auth:** verify Clerk session → short-lived JWT (15 min) + refresh token rotated on every refresh. RBAC via a `@Roles()` decorator + `RolesGuard` (SEEKER / PROVIDER / BOTH / ADMIN). Default-deny: every route is guarded unless explicitly `@Public()`.
- **Escrow (Payments):** funds are captured to the platform balance and **HELD**. Never create a `Transfer` to a provider before booking completion is confirmed by both sides (or admin dispute resolution). The state machine is `HELD → RELEASED | REFUNDED | DISPUTED` — enforce transitions in the service, in a transaction.
- **KYC:** persist only the vendor's `external_id` + `status`. **Never** store raw ID images or document payloads.
- **PCI:** the API never touches raw card data — Stripe handles it (SAQ-A). No PAN, CVV, or full card numbers in any DTO, log, or column.
- **Audit:** every privileged action (role change, payout change, admin action, payment release) writes an `AuditLog` row (actor, action, target, ip, ua).
- **Rate limiting** per-IP and per-account on auth endpoints, backed by Redis.
- **Never log** secrets, tokens, full PII (addresses, phone). Encrypt PII columns at rest (`pgcrypto`).

## Background work & external services

- Long/async work (KYC polling, payout transfers, emails, push) goes through **BullMQ** queues, not inline in the request. Make handlers idempotent (Stripe/webhooks retry).
- Wrap each third party (Stripe, Clerk, Stream, Twilio, Resend) behind a thin injectable provider in its own module — never call vendor SDKs directly from a domain service. This keeps the domain testable and the vendor swappable.
- Verify webhook signatures (Stripe especially) before processing.

## Anti-patterns — reject these in review

- Business logic in controllers, or Prisma calls in controllers.
- Returning Prisma entities directly from controllers.
- `class-validator` DTOs duplicating a Zod schema instead of `createZodDto`.
- New `PrismaClient()` outside `PrismaService`.
- Transferring escrow funds before completion; storing raw KYC docs; logging PII/secrets.
- A domain importing another domain's `*.service.ts` instead of its exported provider.

## Checklist before "done"

- [ ] Feature lives in its own module; controller is thin; service holds logic.
- [ ] Input + output validated against a shared Zod schema.
- [ ] Multi-table writes wrapped in a transaction; money/state transitions guarded.
- [ ] Route is role-guarded (or explicitly `@Public()`); privileged action audited.
- [ ] `bun --filter api lint` and `bun --filter api test` pass; a `*.spec.ts` covers the service logic.
