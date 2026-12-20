# GoldenHour — Mumbai Ambulance Routing & Hospital Pre-Alert

**GoldenHour** is an interactive hackathon prototype for **PS-01: Golden-Hour Ambulance Routing & Hospital Pre-Alert (Mumbai edition)**.

> **Live Demo:** [https://goldenhour-kc.vercel.app](https://goldenhour-kc.vercel.app)  
> **Repository:** [https://github.com/codojiya/kc](https://github.com/codojiya/kc)  
> **Specification:** [docs/design.md](docs/design.md)

> **Important disclaimer:** This prototype uses synthetic patients, eight fictional hospitals, deterministic simulated routes and browser-local state in guest mode. It is **not** an emergency service, clinical decision tool, live hospital readiness feed or production healthcare system.

---

## 1. System & Backend Architecture

GoldenHour runs a **hybrid Next.js 15 App Router** architecture:

- **Connected Backend Mode (when `DATABASE_URL` is configured):** Server routes in `src/app/api/*` talk to **Neon Serverless Postgres** via **Drizzle ORM** (`neon-http` driver), validate payloads with **Zod**, hash passwords with **`scrypt` + 16-byte random salt**, and issue **HMAC-SHA256** signed `HttpOnly` session cookies (`gh_session`, 7-day TTL).
- **Resilient Demo / Guest Mode (live Vercel deployment):** When `DATABASE_URL` is unset, `getDb()` returns `null` lazily and every database-backed API route cleanly responds with `HTTP 503` (`"Currently backend server is down — please use Continue as guest."`). The client immediately operates at full fidelity using Zustand + `localStorage` + `sessionStorage` + `BroadcastChannel`.

![GoldenHour Backend and Client Infrastructure Architecture](docs/images/backend-architecture.svg)

### End-to-End Case & Pre-Alert State Machine

Every transition is explicit—requests never flip to `accepted` automatically, and withdrawing capacity triggers **`needs_review`** rather than silently rerouting the ambulance.

![GoldenHour Case Lifecycle and Scenario State Machine](docs/images/case-state-machine.svg)

---

## 2. REST API Reference (`src/app/api/`)

All routes are standard Next.js 15 Route Handlers running on Vercel serverless infrastructure.

| Method | Endpoint | Purpose | Validation / Auth | Responses | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Check whether `DATABASE_URL` is configured | Public | `200` (configured) · `503` (demo fallback) | [`health/route.ts`](src/app/api/health/route.ts) |
| `POST` | `/api/auth/register` | Create account, hash password (`scrypt`), set `gh_session` cookie | Zod (`email`, `password ≥ 6`, optional `displayName`, `role`) | `201` · `400` · `409` (duplicate) · `503` | [`auth/register/route.ts`](src/app/api/auth/register/route.ts) |
| `POST` | `/api/auth/login` | Verify password via `crypto.timingSafeEqual`, set `gh_session` cookie | Zod (`email`, `password`) | `200` · `400` · `401` · `503` | [`auth/login/route.ts`](src/app/api/auth/login/route.ts) |
| `GET` | `/api/auth/me` | Verify HMAC-SHA256 `gh_session` cookie and expiration | Cookie `gh_session` | `200` (`{ user }`) · `401` | [`auth/me/route.ts`](src/app/api/auth/me/route.ts) |
| `POST` | `/api/auth/logout` | Clear `gh_session` cookie (`Max-Age=0`) | Public | `200` (`{ ok: true }`) | [`auth/logout/route.ts`](src/app/api/auth/logout/route.ts) |
| `GET` | `/api/hospitals` | Fetch all hospitals ordered by `id` ascending | Public (when DB configured) | `200` (`{ hospitals }`) · `503` | [`hospitals/route.ts`](src/app/api/hospitals/route.ts) |
| `GET` | `/api/cases` | Fetch all cases ordered by `createdAt` descending | Public (when DB configured) | `200` (`{ cases }`) · `503` | [`cases/route.ts`](src/app/api/cases/route.ts) |
| `POST` | `/api/cases` | Insert a new synthetic case (`status: 'pending'`, `etaMinutes: 16`) | Zod (`complaint`, `pathway`, `ambulanceId`, `assignedHospitalId`, optional `id`, `age`, `requestedResources`) | `201` (`{ case }`) · `400` · `503` | [`cases/route.ts`](src/app/api/cases/route.ts) |

### Request & Auth Flow (Mermaid Sequence)

```mermaid
sequenceDiagram
    autonumber
    participant UI as Browser (React / Zustand)
    participant API as Next.js API Route
    participant Crypto as authCrypto.ts
    participant DB as Neon Postgres (Drizzle)

    UI->>API: POST /api/auth/login { email, password }
    API->>DB: getDb() (checks DATABASE_URL)
    alt DATABASE_URL unset (Live Demo Mode)
        DB-->>API: null
        API-->>UI: 503 BACKEND_UNAVAILABLE
        UI->>UI: Continue as guest → sessionStorage + localStorage
    else DATABASE_URL configured
        API->>DB: SELECT * FROM users WHERE email = $1
        DB-->>API: user row
        API->>Crypto: verifyPassword(password, salt:scryptHash)
        Crypto-->>API: timingSafeEqual == true
        API->>Crypto: signSessionToken(payload) [HMAC-SHA256, 7d TTL]
        API-->>UI: 200 { user } + Set-Cookie: gh_session (HttpOnly, SameSite=Lax, Secure)
    end
```

### Auth & Cryptography Implementation ([`src/lib/server/authCrypto.ts`](src/lib/server/authCrypto.ts))

| Mechanism | Implementation |
| :--- | :--- |
| Password hashing | `crypto.randomBytes(16)` hex salt + `crypto.scryptSync(password, salt, 64)` stored as `salt:derivedHex` |
| Password verification | Constant-time `crypto.timingSafeEqual` on derived buffer vs stored hash |
| Session token | `base64url(JSON payload).base64url(HMAC-SHA256(body, AUTH_SECRET))` with `exp` (+7 days) |
| Cookie flags | `HttpOnly; SameSite=Lax; Path=/; Max-Age=604800` (+ `Secure` in production) |

---

## 3. Database Schema (Neon Postgres + Drizzle ORM)

Defined in [`src/db/schema.ts`](src/db/schema.ts) and connected lazily via [`src/db/index.ts`](src/db/index.ts) using `@neondatabase/serverless` + `drizzle-orm/neon-http`.

| Table | Primary Key | Key Columns & Relationships |
| :--- | :--- | :--- |
| `users` | `id` (`text`) | `email` (unique), `display_name`, `role` (`dispatcher` \| `hospital` \| `ambulance` \| `family`), `password_hash`, `created_at` |
| `hospitals` | `id` (`text`) | `name`, `short_name`, `zone`, `base_eta_minutes`, `distance_km`, `capabilities_json`, `receiving_bay_ready`, `trauma_team_ready`, `imaging_ready`, `summary_condition`, `is_stale`, `observed_at`, `map_x`, `map_y`, `contact_label` |
| `cases` | `id` (`text`) | `patient_label`, `age`, `complaint`, `pathway`, `requested_resources_json`, `ambulance_id`, `assigned_hospital_id` → FK `hospitals.id`, `pending_hospital_id` → FK `hospitals.id`, `status`, `eta_minutes`, `route_variant`, `preparation_started`, `crew_note`, `is_completed`, `created_at`, `updated_at` |
| `case_events` | `id` (`text`) | `case_id` → FK `cases.id` (`ON DELETE CASCADE`), `actor_role`, `actor_label`, `title`, `detail`, `kind`, `created_at` |

---

## 4. Deterministic ML Hospital Ranking & Scaling Engine (`src/lib/ml/`)

All scoring runs **100% deterministically in pure TypeScript** ([`features.ts`](src/lib/ml/features.ts), [`hospitalRanker.ts`](src/lib/ml/hospitalRanker.ts), [`etaEstimator.ts`](src/lib/ml/etaEstimator.ts), [`briefGenerator.ts`](src/lib/ml/briefGenerator.ts))—zero external API keys, zero black-box hallucinations, and **O(N)** per evaluation over candidate hospitals.

![GoldenHour Deterministic ML Hospital Ranking and Scaling Pipeline](docs/images/ml-scoring-pipeline.svg)

### Mathematical Formulation

1. **Feature Vector** $x = [x_p, x_b, x_t, x_i, x_f, x_e] \in [0, 1]^6$:
   - **Pathway match** ($x_p \in \{0, 1\}$, weight `0.30`): `1` if hospital capabilities include `case.pathway`.
   - **Receiving bay** ($x_b \in \{0, 1\}$, weight `0.20`): `1` if `resources.receivingBay` is ready.
   - **Trauma team** ($x_t \in \{0, 1\}$, weight `0.16`): checked for `trauma` pathway; defaults to `1` for other pathways.
   - **Imaging** ($x_i \in \{0, 1\}$, weight `0.10`): checked for `trauma` pathway; defaults to `1` for other pathways.
   - **Exponential freshness decay** ($x_f \in [0, 1]$, weight `0.14`, half-life $t_{1/2} = 30\text{ min}$):
     $$x_f(a) = \exp\!\left(-\frac{\ln 2}{30}\cdot a\right)$$
     *(Manual `isStale` flag clamps $x_f = 0.32$ even if observation age $a < 30\text{ min}$.)*
   - **Linear ETA normalization** ($x_e \in [0, 1]$, weight `0.10`):
     $$x_e(\eta) = \text{clamp}\!\left(0,\; 1,\; 1 - \frac{\eta - 6}{28}\right)$$

2. **Weighted Composite Score** (capped at `99`):
   $$S = \min\!\left(99,\; \text{round}\!\left(100 \sum w_i x_i\right)\right)$$

3. **Softmax Candidate Probability** (temperature $T = 14$):
   $$p_i = \frac{\exp\!\left((S_i - S_{\max}) / 14\right)}{\sum_j \exp\!\left((S_j - S_{\max}) / 14\right)}$$

4. **Corridor ETA & Uncertainty Band** ([`etaEstimator.ts`](src/lib/ml/etaEstimator.ts)):
   - Baseline closure penalty on `H001` alternate detour: **`+6 min`** (`14 → 20 min`).
   - Spread band: $\text{spread} = \max(2,\; \text{round}(\eta \times 0.14))$, yielding `[η − spread, η + spread]` (e.g., `14 min → [12, 16]`, `20 min → [17, 23]`).
   - Effect of road closure on `H001` score: `etaScore` drops `0.7143 → 0.5000`, raw score shifts **`97 → 94`**.

### Exact Verified Output — Baseline Case `GH-0427` (Trauma Pathway)

Computed directly from [`src/data/seed.ts`](src/data/seed.ts) and [`src/lib/ml/hospitalRanker.ts`](src/lib/ml/hospitalRanker.ts):

| Rank | Hospital | ETA | Obs. Age | Freshness ($x_f$) | ETA Score ($x_e$) | Attribution (`Path / Res / Fresh / ETA`) | Score | Softmax $p_i$ | Note |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | **Harbour Demo (`H001`)** | 14 min | 2 min | `0.9548` | `0.7143` | `30 / 46 / 13 / 7` | **97** | **35.7%** | Accepted (drops to **94** on 20m detour) |
| 2 | **Eastbank Demo (`H004`)** | 22 min | 3 min | `0.9330` | `0.4286` | `30 / 46 / 13 / 4` | **93** | **26.8%** | Ready trauma alternative |
| 3 | **Central Demo (`H002`)** | 11 min | 45 min | `0.3536` | `0.8214` | `30 / 46 / 5 / 8` | **89** | **20.2%** | ⚠️ Stale — verification required |
| 4 | **Seaview Demo (`H008`)** | 21 min | 6 min | `0.8706` | `0.4643` | `30 / 36 / 12 / 5` | **83** | **13.1%** | Imaging unavailable |
| 5 | **Westside Demo (`H003`)** | 8 min | 4 min | `0.9117` | `0.9286` | `0 / 30 / 13 / 9` | **52** | **1.4%** | Closest, but no trauma capability |
| 6 | **Palm Demo (`H005`)** | 18 min | 5 min | `0.8909` | `0.5714` | `0 / 30 / 12 / 6` | **48** | **1.1%** | Cardiac / general only |
| 7 | **Creekside Demo (`H006`)** | 24 min | 7 min | `0.8507` | `0.3571` | `0 / 30 / 12 / 4` | **45** | **0.9%** | Obstetric / general only |
| 8 | **Northpoint Demo (`H007`)** | 27 min | 9 min | `0.8123` | `0.2500` | `0 / 30 / 11 / 3` | **44** | **0.8%** | General receiving only |

---

## 5. Client Synchronization, Map & Optimization

- **Cross-Tab Sync (`src/state/useDemoStore.ts`):**
  - `localStorage`: `goldenhour.demo.v1` (dataset persistence with schema check & in-memory fallback)
  - `sessionStorage`: `goldenhour.session.v1` (independent role per tab—open Dispatcher and Hospital side by side)
  - `BroadcastChannel`: `goldenhour.sync.v1` (instant same-origin tab sync with `storage` event fallback)
  - *Cross-device synchronization requires connecting `DATABASE_URL` and backing mutations with server routes.*
- **Real Interactive Map (`src/components/ui/mumbai-route-map.tsx`):**
  - **Leaflet** dynamically imported on client (zero SSR errors) using free, no-key **OpenStreetMap** tiles (`tile.openstreetmap.org`).
  - Plots all 8 fictional hospitals on South/Central Mumbai geography, primary & alternate detour routes, closure marker, and moving ambulance icon.
  - Explicitly labeled `OpenStreetMap Mumbai · Fictional demo hospitals & simulated route`.
- **UI & Performance:**
  - Warm ivory (`#F8F7F2`), deep forest (`#073F32`), emerald (`#008964`), `Instrument Serif` + `Inter`.
  - **GSAP + ScrollTrigger** with `prefers-reduced-motion` guard, hero parallax, seamless blended clinician portrait, and opaque white stacking cards.
  - Optimized `.webp` + mobile `-sm.webp` imagery served via `<picture>` with immutable cache headers (`max-age=31536000, immutable`).

---

## 6. Repository Structure

```text
kc/
├── docs/
│   ├── design.md                  # Canonical product & design specification
│   └── images/                    # Crisp SVG architecture, ML & state diagrams
│       ├── backend-architecture.svg
│       ├── case-state-machine.svg
│       └── ml-scoring-pipeline.svg
├── public/
│   ├── brand/                     # SVG favicon & Open Graph preview
│   └── images/                    # Optimized WebP artwork + mobile (-sm.webp) variants
├── src/
│   ├── app/                       # Next.js 15 App Router pages & API routes
│   │   ├── api/                   # health, auth (register/login/me/logout), cases, hospitals
│   │   ├── demo/                  # activity, ambulance, cases/[caseId], dispatch, family, hospital, hospitals, mobile
│   │   ├── login/                 # Role sign-in + Continue as guest
│   │   ├── globals.css            # Design tokens & Leaflet editorial styles
│   │   ├── layout.tsx             # Root layout, fonts & metadata
│   │   └── page.tsx               # Public editorial landing page
│   ├── components/
│   │   ├── demo/                  # AppShell, ScenarioBar, GuidedTourBanner, AiAssistPanel
│   │   └── ui/                    # Reusable UI primitives & interactive Leaflet map
│   ├── data/seed.ts               # Synthetic cases, 8 fictional hospitals & 3 ambulances
│   ├── db/                        # Neon Postgres + Drizzle schema, client & seed script
│   ├── features/                  # Modular views per route/role
│   ├── lib/
│   │   ├── auth/                  # Demo personas & per-tab session helpers
│   │   ├── ml/                    # features, hospitalRanker, etaEstimator, briefGenerator
│   │   ├── server/authCrypto.ts   # scrypt hashing & HMAC-SHA256 session cookies
│   │   ├── status.ts              # Shared status labels & tone mapping
│   │   └── utils.ts               # Utility helpers
│   ├── state/useDemoStore.ts      # Zustand store + localStorage & BroadcastChannel sync
│   └── types/domain.ts            # Shared TypeScript interfaces
├── .env.example                   # Optional Neon Postgres & auth env template
├── next.config.mjs                # Next.js headers & asset caching config
├── package.json                   # Dependencies & scripts
├── tailwind.config.js             # Editorial palette & typography theme
├── tsconfig.json                  # TypeScript configuration
└── vercel.json                    # Vercel Next.js deployment config
```

---

## 7. Local Development & Deployment

```bash
npm install
npm run dev          # http://localhost:3000 (works without DATABASE_URL via guest mode)
```

Optional backend activation: copy `.env.example` to `.env.local` and supply `DATABASE_URL` (Neon Postgres) and `AUTH_SECRET`, then run your Drizzle migration/seed against `src/db/schema.ts`.

Production build & verification:

```bash
npm run typecheck
npm run build
npm run start
```

Deployed on **Vercel** (`nextjs` preset) at [https://goldenhour-kc.vercel.app](https://goldenhour-kc.vercel.app).
