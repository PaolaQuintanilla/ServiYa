# A la orden — Project Plan

**Last updated:** 2026-05-20
**Status:** Planning / organization stage — stack decisions locked in, no code yet
**Working directory:** `C:\Users\DELL\Documents\Freelancer\A la orden`

---

## Project overview

**A la orden** is a two-sided marketplace for **in-person local services** (think TaskRabbit / Uber-for-services style, not Fiverr). The platform connects two user types:

- **Service providers** — people who want to offer their services
- **Service seekers** — people who want to hire those services

Strong security is required for both sides.

### Initial decisions (already made)

| Decision | Choice |
|---|---|
| Platform | **Web + Mobile** |
| Technical level | Experienced developer |
| Service type | **In-person local services** |
| Security priorities (all 4) | KYC identity verification, secure auth, escrow payments, in-app messaging & privacy |

### Open decisions (still to make)

1. **Geography / launch region** — affects KYC vendors, payment processors, legal compliance (PSD2, GDPR, PCI, etc.).
2. ~~Backend language~~ — **DECIDIDO: NestJS (TypeScript)**
3. **Vertical vs horizontal launch** — pick a single category first (e.g. home cleaning) vs general marketplace.

---

## 1. Stack definitivo (decisiones tomadas)

### Frontend
| Pieza | Tecnología |
|---|---|
| Web | **Next.js 15** (App Router) + TypeScript + Tailwind + shadcn/ui |
| Móvil | **Expo (React Native)** + TypeScript |
| Server state | **TanStack Query** |
| Client state | **Zustand** |
| Formularios + validación | **React Hook Form + Zod** (schemas compartidos con backend) |

### Backend
| Pieza | Tecnología |
|---|---|
| API | **NestJS** (TypeScript) |
| ORM | **Prisma** (DX excelente) — alternativa: Drizzle si quieres más control SQL |
| Validación | **Zod** compartido vía paquete del monorepo |
| Auth a nivel API | JWT corto (15 min) + refresh token httpOnly / SecureStore |

### Base de datos e infraestructura interna
| Pieza | Tecnología |
|---|---|
| DB principal | **PostgreSQL 16 + PostGIS** |
| Cache / sesiones / rate limiting | **Redis** |
| Jobs en background | **BullMQ** |

### Servicios externos (no reinventar la rueda)
| Necesidad | Servicio |
|---|---|
| Auth (login, 2FA, OAuth) | **Clerk** |
| KYC / verificación de identidad | **Stripe Identity** |
| Pagos + escrow | **Stripe Connect** (cuentas Custom) |
| Chat in-app | **Stream Chat** |
| Enmascaramiento de teléfono | **Twilio Proxy** |
| Email transaccional | **Resend** |
| Push notifications | **Expo Push** + OneSignal |
| Storage de archivos | **Cloudflare R2** (egress gratis) |
| Mapas | **Mapbox** |

### Infraestructura y deploy
| Pieza | Tecnología |
|---|---|
| Monorepo | **pnpm + Turborepo** |
| Hosting web | **Vercel** |
| Hosting API | **Fly.io** |
| DB hosting | **Supabase** o **Neon** (Postgres serverless con PostGIS) |
| Hosting móvil / builds | **Expo EAS** (incluye OTA updates) |
| Secretos | **Doppler** |
| CI/CD | **GitHub Actions** |

### Observabilidad y calidad
| Pieza | Tecnología |
|---|---|
| Errores | **Sentry** |
| Analytics de producto | **PostHog** |
| Logs | **Axiom** o Better Stack |
| Tests unitarios | **Vitest** |
| Tests E2E web | **Playwright** |
| Tests E2E móvil | **Maestro** |

### Por qué estas elecciones

1. **TypeScript en todo el stack** → tipos, schemas Zod y lógica de validación compartidos entre web, móvil y API. El ahorro de tiempo más grande para un equipo pequeño.
2. **Servicios externos para auth, KYC, pagos, chat** → cada uno te ahorra 2–3 meses de desarrollo y carga regulatoria (PCI, GDPR, KYC compliance).
3. **Stripe para dinero + identidad** → un solo proveedor, una sola integración, menos vendors que auditar.
4. **Postgres + PostGIS** → no necesitas MongoDB ni DB especializada. Postgres hace relacional, JSON, geo y full-text search.
5. **Expo en vez de React Native bare** → OTA updates (despliegas sin pasar por App Store), builds en la nube, mejor DX.

### Lo que NO usar

- ❌ Microservicios desde el día 1 → monolito modular en NestJS, separar después si hace falta
- ❌ GraphQL → REST con OpenAPI es más simple y suficiente
- ❌ Firebase → te encadena a Google, caro a escala
- ❌ MongoDB → no encaja con datos relacionales (usuarios, bookings, payments)
- ❌ Kubernetes → overkill, Fly.io hasta tener miles de usuarios
- ❌ Construir tu propio chat o auth → riesgo de seguridad alto, mucho trabajo

---

## 2. Domain model (PostgreSQL)

PostGIS columns marked with `📍`.

```
User
  id, email, phone, role (SEEKER | PROVIDER | BOTH | ADMIN),
  email_verified_at, phone_verified_at, 2fa_enabled,
  kyc_status (NONE | PENDING | VERIFIED | REJECTED),
  created_at, deleted_at

ProviderProfile
  user_id (FK), display_name, bio, avg_rating, total_jobs,
  service_radius_km, base_location 📍, is_available,
  background_check_status, background_check_completed_at

SeekerProfile
  user_id (FK), default_address, default_location 📍

ServiceCategory
  id, slug, name, parent_id (self-FK for subcategories)
  e.g. Home > Plumbing > Leak repair

ProviderService
  id, provider_id (FK), category_id (FK),
  title, description, price_type (FIXED | HOURLY | QUOTE),
  price_amount, currency, is_active

Booking
  id, seeker_id (FK), provider_id (FK), service_id (FK),
  status (REQUESTED | ACCEPTED | IN_PROGRESS | COMPLETED | CANCELLED | DISPUTED),
  scheduled_at, address, location 📍,
  quoted_amount, final_amount, currency,
  created_at, accepted_at, completed_at

Payment
  id, booking_id (FK), stripe_payment_intent_id,
  amount, platform_fee, provider_payout,
  status (HELD | RELEASED | REFUNDED | DISPUTED),
  held_at, released_at

Review
  id, booking_id (FK, unique), reviewer_id, reviewee_id,
  rating (1-5), comment, created_at
  // Both sides review each other after completion

KycDocument
  id, user_id (FK), provider (STRIPE | PERSONA),
  external_id, document_type, status, verified_at

MessageThread / Message
  // Managed by Stream/Sendbird; keep local thread_id tied to booking_id for audit

AuditLog
  id, actor_id, action, target_type, target_id, ip, user_agent, created_at
  // Critical for security/compliance
```

---

## 3. Security architecture — the four pillars

### 3.1 Identity verification (KYC)

- **Seekers**: email + phone verification only (low friction).
- **Providers**: required before they can list services.
  1. Government ID + selfie liveness check (Stripe Identity / Persona).
  2. Optional background check (Persona / Checkr) for high-trust categories (childcare, in-home).
  3. Phone verification + proof of address.
- Store only `external_id` and `status` locally. **Never store raw ID images** — let the vendor hold them (lowers compliance burden).
- Re-verify yearly or after any flag.

### 3.2 Secure auth & accounts

- Delegate to Clerk/Supabase Auth — OAuth (Google/Apple/Facebook), proper password hashing, 2FA (TOTP + SMS), session rotation, device tracking.
- **Mandatory 2FA for providers** before payout activation.
- **Rate limiting** per-IP and per-account login attempts (Redis). Lockout after N failures.
- **Session security**: short-lived JWT (15 min) + refresh token in httpOnly cookie (web) or SecureStore (mobile). Rotate on every refresh.
- **Role-based authorization** at API gateway (NestJS guards / FastAPI dependencies).
- Audit log every privileged action (payout changes, role changes, admin actions).

### 3.3 Escrow payments

- **Stripe Connect** with **Custom accounts** for providers (control onboarding).
- Flow:
  1. Seeker books → `PaymentIntent` created; funds captured to platform balance.
  2. Funds **held by platform** (not transferred to provider yet).
  3. Service completed → both sides confirm → trigger `Transfer` to provider's connected account minus platform fee.
  4. If disputed → admin reviews → release or refund.
- **Never** transfer funds before completion confirmation.
- Platform fee: typically 10–20% for local services.
- **PCI compliance**: use Stripe Elements / Payment Sheet — card details never touch your servers (SAQ-A scope).

### 3.4 Messaging & data privacy

- All chat through Stream/Sendbird — **block external contact info exchange** (regex filters for phone numbers, emails, social handles) until booking is confirmed.
- **Twilio Proxy** for phone calls — masked numbers per booking; expire after job completion.
- **GDPR / data privacy**:
  - Right to export (user data dump endpoint).
  - Right to deletion (soft-delete with anonymization after retention window).
  - Consent log for marketing comms.
  - Cookie banner on web.
- **At rest**: encrypt PII columns (addresses, phone) with `pgcrypto` or column-level encryption.
- **In transit**: TLS 1.3, HSTS, certificate pinning on mobile.
- **Reviews & flagging**: two-way reviews after each booking. Auto-flag profiles with rating drops + admin queue.

---

## 4. Monorepo project structure

```
a-la-orden/
├── apps/
│   ├── web/                 # Next.js — seeker + provider web app
│   ├── mobile/              # Expo React Native — seeker + provider mobile app
│   ├── admin/               # Next.js — internal admin panel (KYC review, disputes)
│   └── api/                 # NestJS backend
├── packages/
│   ├── shared-types/        # TypeScript types shared across all apps
│   ├── ui/                  # Shared React components
│   ├── api-client/          # Auto-generated SDK from OpenAPI spec
│   ├── validation/          # Zod schemas shared client+server
│   └── config/              # ESLint, TS, Prettier configs
├── infra/
│   ├── docker/              # Local dev: postgres+postgis, redis, mailhog
│   ├── terraform/           # Production infra
│   └── migrations/          # Prisma or Drizzle migrations
├── docs/
│   ├── architecture.md
│   ├── security.md          # Threat model, incident response
│   ├── api/                 # OpenAPI specs
│   └── runbooks/            # On-call procedures
├── .github/workflows/       # CI: lint, test, build, deploy
├── turbo.json
├── pnpm-workspace.yaml
└── README.md
```

---

## 5. Phased roadmap

### Phase 0 — Foundations (week 1–2)
- Monorepo scaffold, CI, local docker compose (postgres+postgis+redis).
- Auth (Clerk/Supabase), basic User model, role selection on signup.
- Skeleton apps deployable to Vercel + Expo dev build.

### Phase 1 — MVP (week 3–8)
- Provider onboarding + KYC integration.
- Service categories + provider listings.
- Geo search (PostGIS `ST_DWithin`).
- Booking request → accept/reject flow.
- Stripe Connect onboarding for providers.
- Escrow payment (charge + hold).
- Basic in-app chat (Stream).
- Two-way reviews.

### Phase 2 — Trust & safety (week 9–12)
- 2FA enforcement for providers.
- Phone masking via Twilio Proxy.
- Admin panel: KYC review queue, dispute resolution.
- PII regex blocker in chat.
- Audit log + admin dashboards.
- Background checks for sensitive categories.

### Phase 3 — Growth features
- Push notifications, scheduled bookings, recurring services, in-app tipping, referral system, multi-language (Spanish/English — "A la orden" suggests LatAm/Spain market), promo codes.

### Phase 4 — Scale
- Read replicas, search service (Meilisearch/Algolia) for catalog, CDN for images, observability deep-dive, SOC 2 / GDPR audit.

---

## 6. Next steps when resuming

Decisiones pendientes antes de codear:

1. **Geography**: which country/region first?
2. ~~Backend language~~ → **NestJS (decidido)**
3. **Niche or horizontal**: single vertical at launch (recommended) vs general marketplace.

Kickoff sugerido cuando vuelvas:
- `git init` the working directory.
- Scaffold del monorepo Turborepo con la estructura de sección 4.
- Setup inicial: NestJS API + Next.js web + Expo mobile + Postgres/PostGIS local (docker-compose).
- Integrar Clerk auth con flow de selección de rol (seeker/provider).
- A partir de ahí, ir capa por capa según el roadmap de fases.

---

## 7. Conversation log

### 2026-05-20 — Initial planning session

**User initial ask:** Create a project for offering services with two user types (providers and seekers), strong security on both sides. Asked for help organizing everything.

**Clarifying questions answered:**
- Platform: Web + Mobile
- Technical background: Experienced developer
- Service type: In-person local services
- Security focus: All four (KYC, secure auth, escrow payments, messaging & privacy)

**Outcome:** Full stack, domain model, security architecture, monorepo structure, and 4-phase roadmap drafted above. User requested this MD file to continue the project in a later session.

**Pending from user:**
- Pick launch geography
- ~~Pick backend language~~ → **NestJS (decidido 2026-05-20)**
- Pick vertical (single category) vs horizontal (general marketplace)
- Then: greenlight scaffolding the monorepo

### 2026-05-20 — Tech stack lock-in

Usuario pidió la lista definitiva de tecnologías. Se reemplazaron las opciones abiertas ("Clerk o Supabase", "Stripe Identity o Persona", "Stream o Sendbird", etc.) por elecciones firmes — ver sección 1. Decisiones clave:

- **Backend:** NestJS + Prisma
- **Auth:** Clerk
- **KYC + pagos:** Stripe (Identity + Connect Custom)
- **Chat:** Stream Chat
- **DB hosting:** Supabase o Neon
- **API hosting:** Fly.io
- **Web hosting:** Vercel
- **Móvil:** Expo + EAS

Servicios adicionales añadidos: Resend (email), Expo Push + OneSignal (notifications), Cloudflare R2 (storage), Mapbox (mapas), Doppler (secretos), Sentry + PostHog + Axiom (observabilidad), Vitest + Playwright + Maestro (testing).
