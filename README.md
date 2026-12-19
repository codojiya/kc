# GoldenHour — Mumbai Ambulance Routing & Hospital Pre-Alert Demo

GoldenHour is a **frontend-only hackathon prototype** for **PS-01: Golden-Hour Ambulance Routing & Hospital Pre-Alert (Mumbai edition)**.

> **Important disclaimer:** This is an interactive demonstration using synthetic patients, eight fictional hospitals, deterministic simulated routes and browser-local state. It is **not** an emergency service, clinical decision tool, live readiness feed or real hospital integration.

## Features

- **Editorial Landing Page (`/`)** — Warm ivory canvas (`#F8F7F2`), Instrument Serif display typography with emerald italic emphasis, floating pill navigation, original painterly Mumbai dawn artwork, framed live-HTML product preview, clinician/family splits, deep forest-green (`#073F32`) story section, working FAQ accordion and oversized pale wordmark footer.
- **Fake Demo Sign-In (`/login`)** — Role selector (`Dispatcher`, `Hospital`, `Ambulance crew`, `Family`) plus optional fictional display name. No email, password, OTP or external OAuth. Prominent **Continue as guest** button opens populated workspaces immediately.
- **Four Connected Demo Workspaces:**
  - `/demo/dispatch` — Derived metrics (`3 active cases`, `8 demo hospitals`, `2 awaiting response` at seed time), interactive illustrative Mumbai SVG route map, ranked hospital cards, case switcher and new synthetic case modal.
  - `/demo/cases/:caseId` — Structured synthetic case detail, transparent matching explanation and event timeline.
  - `/demo/hospitals` — Searchable and filterable directory of all 8 fictional hospitals with manual freshness verification for stale entries (`H002`).
  - `/demo/hospital` — Incoming pre-alert queue, explicit accept/decline (with fictional reason picker), preparation started, mark handed over and readiness toggles (`receiving bay`, `trauma team`, `imaging`).
  - `/demo/ambulance` — Mobile-first crew screen with large ETA (`Arrived` on arrival), local SVG route playback, case note updates and arrival action.
  - `/demo/family/:caseId` — Presentation-level minimized view showing destination confirmation, hospital name and ETA without clinical details, age or resource shortages.
  - `/demo/activity` — Filterable local event history.

## Demo Scenario Controls

Available in the workspace footer bar:
- **Guided demo** — Opens a fresh pending case (`GH-0430`) and walks through acceptance, ambulance route and family view with `Next / Back / Skip`.
- **Road closure** — Swaps `GH-0427` to the alternate predefined route and updates ETA `14 → 20 min`.
- **Capacity change** — Withdraws `H001` receiving bay and marks `GH-0427` as **Needs review** without silently rerouting.
- **Request alt (H004)** — Sends a pending pre-alert to **Eastbank Demo Hospital** (`H004`).
- **Accept alt (H004)** — Confirms `H004` and updates destination and route across linked views.
- **Simulate offline / Restore connectivity** — Shows last-known state and pauses fresh acceptance until connectivity is restored.
- **Reset** — Restores the clean seed dataset and clears scenario flags.

## Local Persistence & Cross-Tab Synchronization

- Demo data is persisted in `localStorage` under `goldenhour.demo.v1` with schema validation and safe in-memory fallback.
- Selected role and display name are stored per tab in `sessionStorage` (`goldenhour.session.v1`), so two tabs in the same browser can view different roles simultaneously.
- Same-origin tabs synchronize via `BroadcastChannel` (`goldenhour.sync.v1`) with `storage` event fallback.
- **Cross-device synchronization is not supported** because there is no backend server or database.
- Family view hides clinical details at the UI level only; because there is no backend authorization, this is a UX demonstration rather than a real confidentiality boundary.

## Tech Stack

- React 18 + TypeScript + Vite
- React Router v6
- Tailwind CSS + Radix UI primitives (`accordion`, `dialog`, `dropdown-menu`, `switch`)
- Zustand state store
- Lucide icons
- Bundled fonts via `@fontsource/instrument-serif` and `@fontsource/inter`
- Deterministic local SVG map (no live map API or external keys required)

## Development

```bash
npm install
npm run dev
```

Type-check and build for production:

```bash
npm run typecheck
npm run build
npm run preview
```

## Image Provenance

All editorial artwork in `public/images/` (`hero-mumbai-dawn.jpg`, `clinician-morning.jpg`, `team-handover.jpg`, `care-hands-banner.jpg`, `login-mumbai-dawn.jpg`) was originally generated for this prototype without text, logos or protected red-cross emblems. Brand marks in `public/brand/` are custom SVGs.

## Deployment

Configured for Vercel static hosting (`dist` output) with SPA rewrites in `vercel.json` so direct `/demo/...` routes and refreshes work seamlessly.

- **Repository:** https://github.com/codojiya/kc
- **Specification:** See [docs/design.md](docs/design.md)
