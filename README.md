# GoldenHour — Mumbai Ambulance Routing & Hospital Pre-Alert

**GoldenHour** is an interactive prototype for **PS-01: Golden-Hour Ambulance Routing & Hospital Pre-Alert (Mumbai edition)**.

> **Live Demo:** [https://goldenhour-kc.vercel.app](https://goldenhour-kc.vercel.app)  
> **Repository:** [https://github.com/codojiya/kc](https://github.com/codojiya/kc)

> **Important disclaimer:** This prototype uses synthetic patients, eight fictional hospitals, deterministic simulated routes and browser-local state. It is **not** an emergency service, clinical decision tool, live hospital feed or production healthcare system.

---

## Repository Structure

```text
kc/
├── docs/
│   └── design.md                  # Canonical product & design specification
├── public/
│   ├── brand/                     # SVG favicon & Open Graph preview
│   └── images/                    # Optimized WebP artwork + mobile (-sm.webp) variants
├── src/
│   ├── app/                       # Next.js 15 App Router pages & API routes
│   │   ├── api/                   # Optional backend routes (health, auth, cases, hospitals)
│   │   ├── demo/                  # Connected role workspaces
│   │   │   ├── activity/          # Local event history
│   │   │   ├── ambulance/         # Mobile-first ambulance crew screen
│   │   │   ├── cases/[caseId]/    # Case detail & matching breakdown
│   │   │   ├── dispatch/          # Dispatcher control room & route comparison
│   │   │   ├── family/[caseId]/   # Minimized family arrival companion
│   │   │   ├── hospital/          # Receiving hospital queue & readiness toggles
│   │   │   ├── hospitals/         # Searchable fictional hospital directory
│   │   │   └── mobile/            # Interactive mobile mockup preview
│   │   ├── login/                 # Role sign-in + Continue as guest
│   │   ├── globals.css            # Design tokens & Leaflet editorial styles
│   │   ├── layout.tsx             # Root layout, fonts & metadata
│   │   └── page.tsx               # Public editorial landing page
│   ├── components/
│   │   ├── demo/                  # AppShell, ScenarioBar, GuidedTourBanner, AiAssistPanel
│   │   └── ui/                    # Reusable UI primitives & interactive Leaflet map
│   ├── data/
│   │   └── seed.ts                # Synthetic cases, fictional hospitals & ambulances
│   ├── db/                        # Neon Postgres + Drizzle ORM schema, client & seed
│   ├── features/                  # Feature modules per route (marketing, auth, roles)
│   ├── lib/
│   │   ├── auth/                  # Demo personas & per-tab session helpers
│   │   ├── ml/                    # Pure-TS hospital ranking, ETA & handover brief logic
│   │   ├── server/                # Auth crypto helpers for optional server mode
│   │   ├── status.ts              # Case & readiness status helpers
│   │   └── utils.ts               # Shared utilities
│   ├── state/
│   │   └── useDemoStore.ts        # Zustand store + localStorage & BroadcastChannel sync
│   └── types/
│       └── domain.ts              # Shared TypeScript domain types
├── .env.example                   # Optional Neon Postgres & auth env template
├── next.config.mjs                # Next.js headers & asset caching config
├── package.json                   # Dependencies & scripts
├── tailwind.config.js             # Editorial palette & typography theme
├── tsconfig.json                  # TypeScript configuration
└── vercel.json                    # Vercel Next.js deployment config
```

---

## Key Features

- **Editorial Landing Page (`/`)** — Warm ivory canvas (`#F8F7F2`), `Instrument Serif` display typography with emerald italic emphasis, floating pill navigation, painterly Mumbai dawn artwork (`WebP` + mobile `-sm.webp`), GSAP ScrollTrigger animations, blended clinician portrait, opaque white stacking cards in the deep forest-green (`#073F32`) story section, FAQ accordion and oversized wordmark footer.
- **Role Sign-In & Guest Access (`/login`)** — Choose `Dispatcher`, `Hospital`, `Ambulance crew` or `Family`, or click **Continue as guest** to open populated workspaces immediately. When no `DATABASE_URL` is configured, backend auth routes return `503` cleanly so guest mode works out of the box.
- **Real Interactive Mumbai Map (`Leaflet` + `OpenStreetMap`)** — Uses free, no-key OpenStreetMap street tiles (`tile.openstreetmap.org`) with South/Central Mumbai geography, clickable fictional hospital pins, animated ambulance marker and primary/alternate detour routes. Clearly labeled `OpenStreetMap Mumbai · Fictional demo hospitals & simulated route`.
- **Scenario Controls** — Guided tour, simulated road closure (`14 → 20 min`), capacity withdrawal (`Needs review`), alternative hospital request/acceptance, simulated offline mode and full state reset.
- **Cross-Tab Synchronization** — Demo state persists in `localStorage` (`goldenhour.demo.v1`), tab roles live in `sessionStorage` (`goldenhour.session.v1`), and same-origin tabs stay in sync via `BroadcastChannel` (`goldenhour.sync.v1`). Cross-device sync requires a connected backend database.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 18, TypeScript
- **Styling & Motion:** Tailwind CSS, Radix UI primitives, Lucide Icons, GSAP + ScrollTrigger
- **Mapping:** Leaflet + OpenStreetMap tiles (no API key required)
- **State:** Zustand with `localStorage`, `sessionStorage` & `BroadcastChannel`
- **Database Schema (optional):** Neon Postgres + Drizzle ORM (`src/db/`)
- **Typography:** Instrument Serif & Inter (`@fontsource`)

---

## Local Development

```bash
npm install
npm run dev
```

Verify types and build for production:

```bash
npm run typecheck
npm run build
npm run start
```

---

## Deployment

Deployed on **Vercel** (`nextjs` framework preset) at [https://goldenhour-kc.vercel.app](https://goldenhour-kc.vercel.app). No environment variables or database setup are required to run the full interactive demo.
