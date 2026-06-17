---
name: nextjs-conventions
description: Architecture and clean-code conventions for the A la orden Next.js apps (apps/web and apps/admin — Next 16 App Router, React 19, Tailwind v4, shadcn/ui, TanStack Query, Zustand). Use when writing, reviewing, or refactoring web/admin UI — pages, components, server vs client components, data fetching, forms, or any apps/web/** or apps/admin/** code.
---

Conventions for **apps/web** (seeker + provider) and **apps/admin** (internal panel) — both **Next.js 16 (App Router, Turbopack, React 19)** with **Tailwind v4** + **shadcn/ui** (style `base-nova`, `@base-ui/react` primitives, lucide icons). Path alias `@/*` → `src/*`.

> **This is NOT the Next.js you know.** `AGENTS.md` in each app warns Next 16 has breaking changes vs. training data — read the relevant guide in `node_modules/next/dist/docs/` before using an API you're unsure about. Heed deprecation notices.

## Folder layout (under `src/`)

```
src/
  app/                 # routes (App Router). Route groups (marketing)/(app)/(auth)
    layout.tsx         # root layout, providers
    (app)/bookings/page.tsx
    api/               # route handlers only when a BFF endpoint is needed
  components/
    ui/                # shadcn primitives — generated, do not hand-edit
    <feature>/         # composed feature components
  lib/                 # utils, server clients, query keys (cn() lives in lib/utils.ts)
  hooks/               # client hooks
  stores/              # Zustand stores (client state only)
```

Co-locate by feature. Shared cross-app UI belongs in `@a-la-orden/ui`, not copied between web and admin.

## Server vs Client Components — server by default

- **Default to Server Components.** Fetch data on the server, keep secrets server-side, send less JS.
- Add `"use client"` **only** when the component needs state, effects, event handlers, or browser APIs. Push it to the leaves — never put `"use client"` on a page just to use one interactive child.
- Mutations go through **Server Actions** (or a route handler calling the API). Never expose service-role secrets to the client bundle.
- Anything in a Client Component is public. No tokens, API secrets, or PII baked into client code or `NEXT_PUBLIC_*` beyond what is genuinely public.

## Data fetching & state — three distinct tools, don't mix them

- **Server-state (API data) on the client → TanStack Query.** Centralize query keys in `lib/query-keys.ts`; never refetch the same resource with ad-hoc `useEffect` + `fetch`.
- **Server-state on the server → fetch in Server Components / Server Actions** with Next's caching semantics.
- **Client/UI state → Zustand** (modals, wizards, filters). Do **not** put server data in Zustand.
- **Forms → React Hook Form + Zod** using the schema from `@a-la-orden/validation` (`zodResolver`). The same schema validates again on the API — client validation is UX, not trust.

## Styling

- **Tailwind v4 is CSS-first** — theme tokens live in `src/app/globals.css` via `@theme`; there is **no `tailwind.config.js`**. Don't create one.
- Use the `cn()` helper (`clsx` + `tailwind-merge`) for conditional classes. Compose shadcn variants with `class-variance-authority`.
- `components/ui/*` are shadcn-generated — extend by composition or re-run the generator; don't fork them by hand.

## Clean-code rules

- Components do one thing; extract data-fetching into hooks/server functions and keep JSX declarative.
- No `any`, no `@ts-ignore`. Type API responses from `@a-la-orden/shared-types`.
- Async UI uses `loading.tsx` / `error.tsx` / Suspense boundaries — not manual `isLoading` spinners everywhere.
- Accessibility: real semantics, labelled controls, keyboard paths (shadcn/base-ui gives you this — don't undo it).

## Security (frontend side of PROJECT_PLAN §3)

- **Auth tokens:** web stores the refresh token in an **httpOnly cookie** (set server-side) — **never `localStorage`/`sessionStorage`**. Access token kept in memory.
- **Payments:** card entry only via **Stripe Elements / Payment Sheet** — raw card data must never enter your components or state (PCI SAQ-A).
- **Never trust the client.** Every mutation is re-validated and authorized on the API. RBAC in the UI is for affordance only.
- **admin** is privileged (KYC review, disputes) — gate the whole app behind an ADMIN role check in the root layout; assume everything it renders is sensitive.

## Anti-patterns — reject these in review

- `"use client"` at the top of a page/layout to enable one interactive child.
- Server data stored in Zustand, or fetched with `useEffect` + `fetch` instead of TanStack Query.
- A second copy of a Zod schema in the frontend instead of importing `@a-la-orden/validation`.
- Tokens/secrets/PII in client code, `localStorage`, or non-public `NEXT_PUBLIC_*`.
- Creating `tailwind.config.js` (v4 is CSS-first) or hand-editing `components/ui/*`.
- Duplicating components between web and admin instead of `@a-la-orden/ui`.

## Checklist before "done"

- [ ] Server Component unless it genuinely needs the client; `"use client"` at the leaf.
- [ ] API data via TanStack Query (client) or server fetch; client state via Zustand; forms via RHF + shared Zod.
- [ ] Types come from `@a-la-orden/shared-types`; no `any`.
- [ ] No secrets/tokens in the client; tokens in httpOnly cookie.
- [ ] `bun --filter web lint` (or `admin`) passes; loading/error states handled.
