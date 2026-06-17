---
name: mobile-conventions
description: Architecture and clean-code conventions for the A la orden mobile app (apps/mobile — Expo SDK 56, Expo Router, React Native 0.85, React 19). Use when writing, reviewing, or refactoring mobile code — screens, navigation, native modules, platform-specific files, forms, secure storage, or any apps/mobile/** code.
---

Conventions for **apps/mobile** — **Expo SDK 56 + Expo Router** (file-based routing), React Native 0.85, React 19. Path alias `@/*` → `src/*`, `@/assets/*` → `assets/*`.

> **Expo HAS CHANGED.** `apps/mobile/AGENTS.md` requires reading the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ **before writing any Expo code** — SDK 56 changed APIs. Honor it; don't code from memory.

## Folder layout (under `src/`)

```
src/
  app/                 # Expo Router routes (file = route). _layout.tsx defines navigators
    _layout.tsx
    index.tsx
    (auth)/  (app)/    # route groups for auth vs authenticated flows
  components/          # presentational + composed components
    ui/                # low-level primitives
  hooks/               # use-color-scheme.ts, use-theme.ts, data hooks
  constants/           # theme.ts, etc.
  stores/              # Zustand stores
  lib/                 # api client, query keys, secure storage wrapper
```

Routing is **file-based** — a file under `src/app` *is* a route. Don't hand-roll a navigation config; use the router's layouts and groups.

## Platform-specific code — use the suffix convention

The scaffold already uses `.web.tsx` / `.tsx` splits (e.g. `animated-icon.tsx` + `animated-icon.web.tsx`, `use-color-scheme.ts` + `use-color-scheme.web.ts`). Follow it: put platform divergence in `*.web.tsx` / `*.ios.tsx` / `*.android.tsx` and keep the shared API identical across variants. Don't litter components with `Platform.OS === 'web'` branches when a file split is cleaner.

## State, data, forms — same tools as web, shared schemas

- **Server-state → TanStack Query** (centralized query keys in `lib`). No ad-hoc `fetch` in `useEffect`.
- **Client/UI state → Zustand.** Don't store server data in it.
- **Forms → React Hook Form + Zod** using `@a-la-orden/validation`. Same schema validates again on the API.
- **Types** come from `@a-la-orden/shared-types`. No `any`, no `@ts-ignore`.

## Theming & components

- Use the existing `themed-text` / `themed-view` + `use-theme` / `use-color-scheme` pattern for light/dark — don't hardcode colors. Theme tokens live in `constants/theme.ts`.
- Reuse genuinely cross-platform components from `@a-la-orden/ui` where they work in RN; keep RN-only primitives in `components/ui`.

## Security (mobile side of PROJECT_PLAN §3)

- **Auth tokens:** refresh token in **`expo-secure-store`** (Keychain/Keystore) — **never** `AsyncStorage` or plain state/disk. Access token in memory; rotate on refresh.
- **Payments:** use the **Stripe Payment Sheet** — raw card data never enters your code (PCI SAQ-A).
- **TLS:** enforce HTTPS; plan for certificate pinning before release (PROJECT_PLAN calls for it).
- **Never trust the client** — every mutation is authorized again on the API. Don't ship secrets in the JS bundle (it's inspectable); only truly public values in `expo-constants`/`extra`.
- **Privacy:** request the minimum permissions (location, camera for KYC) and only at the moment of use.

## Clean-code rules

- Screens stay thin: fetch via hooks, render declaratively, push logic into hooks/lib.
- Honor `react-native-safe-area-context` insets; don't hardcode status-bar/notch padding.
- Animations via `react-native-reanimated` / worklets (already installed) — not `setState` loops.
- Keep the bundle lean: import icons/components granularly.

## Anti-patterns — reject these in review

- Coding Expo APIs from memory instead of the v56 docs.
- A hand-rolled navigation config instead of Expo Router file routes.
- Tokens in `AsyncStorage`/plain storage instead of `expo-secure-store`.
- Server data in Zustand; `useEffect` + `fetch` instead of TanStack Query.
- A duplicated Zod schema instead of `@a-la-orden/validation`.
- `Platform.OS` branches where a `*.web.tsx` / `*.native.tsx` split is cleaner; hardcoded colors instead of the theme hooks.

## Run / verify

Drive the web target with the `run-mobile` skill (`apps/mobile/.claude/skills/run-mobile/driver.mjs`) for a quick headless smoke + screenshot. Native verification needs a device/emulator (`bun --filter mobile start`).

## Checklist before "done"

- [ ] Checked the v56 docs for any Expo API used.
- [ ] Route added via file in `src/app`; platform splits via suffix, not `Platform.OS` soup.
- [ ] Data via TanStack Query; client state via Zustand; forms via RHF + shared Zod; types from shared-types.
- [ ] Tokens in `expo-secure-store`; no secrets in the bundle; theme hooks used (no hardcoded colors).
- [ ] `bun --filter mobile lint` passes.
