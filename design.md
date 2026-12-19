# GoldenHour — Design and Frontend Demo Specification

Version 1.0 · 19 December 2026 · Mumbai edition · Repository: https://github.com/codojiya/kc

## 1. Deliverable and scope

Create a visually exceptional, fully interactive frontend demonstration for PS-01: Golden-Hour Ambulance Routing & Hospital Pre-Alert. The user prioritizes UI quality and explicitly requests no backend, fake authentication and populated guest access. Implementation will be performed by Antigravity using this document, the accompanying prompt and the attached visual references.

Working product name: **GoldenHour**. The GitHub repository is named **kc**; these are deliberately different. No real emergency service, real patient records, clinical diagnosis, live readiness feed, operational dispatch or real authentication is part of this build.

Build a responsive website with a complete public landing page and four connected demo views: dispatcher, hospital, ambulance crew and family. Every role must be useful immediately, even when the visitor enters as a guest. This document is the canonical behavioural specification. Generated concept images establish the visual direction, but image-generation mistakes and inconsistent labels must not be copied into code.

## 2. Visual references and priority

Use these three supplied images:

1. The user's long MyJob AI screenshot: primary reference for art direction, editorial composition and visual rhythm.
2. The generated GoldenHour full-page landing concept: primary reference for the GoldenHour marketing page.
3. The generated GoldenHour application screen board: primary reference for login and application layouts.

The original reference's distinguishing features are a warm ivory page, luminous painterly landscape imagery, thin floating pill navigation, high-contrast serif display text, italic emerald emphasis, compact dark pill CTAs, framed product previews, editorial portrait/image splits, deep forest-green sections, quiet FAQ rows and an oversized pale footer wordmark.

Match those characteristics closely. Replace MyJob AI branding, job-search copy and testimonials with original GoldenHour content. The long blank regions in the source screenshot are not desired page content; use deliberate spacing and fully rendered sections. Avoid copying any accidental blank/lazy-loading areas.

Do not turn this into a generic hospital portal, blue enterprise template, purple-gradient SaaS page, glass dashboard or standard equal-card feature grid. The public site should feel like a polished editorial brand. The application should inherit the palette and typography while prioritizing clear information.

## 3. Design tokens

| Token | Value | Use |
|---|---|---|
| Canvas | `#F8F7F2` | Main ivory background |
| Surface | `#FFFEFA` | Cards, dialogs, navigation |
| Ink | `#20251F` | Headings and primary text |
| Muted text | `#62685F` | Supporting text; verify contrast |
| Forest | `#073F32` | Dark sections, sidebar, primary actions |
| Emerald | `#008964` | Selected states and large display emphasis |
| Mint | `#9BD8BA` | Emphasis on forest backgrounds |
| Sage | `#E9EFE5` | Selected rows and calm secondary panels |
| Border | `#DADDD3` | Hairlines and form boundaries |
| Warm cloud | `#E9DFC2` | Image palette and warm accents |
| Warning background | `#FFF0C2` | Verification and scenario warnings |
| Warning text | `#795A10` | Warning labels |
| Error background | `#F6E4DF` | Failed/rejected demonstration states |
| Error text | `#943D31` | Error text and icons |

Emerald is for large headlines, accents and icons; use forest for small green text where contrast requires it. Do not use colour alone for statuses.

Typography: Instrument Serif for display headings and italic emphasis; Inter for interface, body text, metrics, form labels, buttons and tables. Use available licensed fonts, preferably bundled/local through a supported package. Provide a serif and system-sans fallback. No tiny serif text inside operational cards.

Desktop hero: `clamp(3.4rem, 6.4vw, 6.5rem)`, line-height 0.98–1.06. Section headings: 44–64px desktop, 32–40px mobile. Application headings: 32–40px desktop, 28–34px mobile. Body: 16–18px. Dense UI: 14px minimum for essential information. Meta labels: 12–13px; uppercase sparingly with modest tracking.

Content max width: 1200px; narrow editorial/FAQ column: 720px. Horizontal gutters: 24px mobile, 40px tablet, 56px desktop. Section spacing: 88–120px desktop, 56–72px mobile. Use the 4/8px spacing scale.

Pill buttons: full rounding, 44–48px minimum touch height, subtle arrow icon, restrained hover. Card radii: 12–20px; application frames 20–24px. Keep rounded shapes consistent. Shadows are low opacity and broad, used mainly on navigation, framed previews and dialogs; most cards use a border instead.

## 4. Brand and imagery

GoldenHour wordmark: elegant serif wordmark with a small original sunrise-over-route emblem, created as a clean SVG. Do not use a protected red-cross emblem. Provide light and dark SVG versions, favicon and simple social preview.

Atmosphere: a hopeful Mumbai morning with warm pale gold clouds, muted sage greenery, hazy coastal skyline, subtle ambulance imagery and dignified Indian healthcare staff. Keep people natural and calm. No graphic injury, distressed patients, fabricated awards, partner logos or testimonial faces presented as real customers.

Generate original supporting artwork with Antigravity's image-generation tool. Generate artwork separately from text and UI; implement navigation, headings, buttons, dashboards, maps and notification cards in real HTML/CSS/SVG. Never implement a whole screen as one screenshot.

Required artwork:

| Asset | Composition | Suggested output |
|---|---|---|
| `hero-mumbai-dawn` | Panoramic shoreline/road, small ambulance low left, skyline to right, bright quiet central sky for heading | 2400×1350 landscape |
| `clinician-morning` | Indian emergency clinician in sage scrubs, chest-up portrait, natural morning light and painterly clouds | 1400×1200 |
| `team-handover` | Two Indian clinicians and ambulance crew calmly preparing beside an ambulance | 1600×1200 |
| `care-hands-banner` | Hands passing a simple folder, dawn meadow/coastal light, no visible personal information | 2400×800 |
| `login-mumbai-dawn` | Vertical crop/composition of the coastal dawn, quiet central space for editorial text | 1200×1600 |

Generate to the nearest supported tool size and crop with intentional focal positions. Produce WebP/AVIF delivery formats when available while retaining source artwork separately. Do not upscale excessively or repeat the same portrait throughout the site.

Soft image-to-ivory transitions may use a restrained mask/overlay. This is for image blending, not decorative UI gradients. If an image tool is unavailable, disclose that specific limitation; do not claim assets were generated or substitute random unrelated stock images.

## 5. Landing page `/`

### Navigation

Floating ivory pill, inset 24px from the top, max width around 1100px. Brand left, links How it works / Explore the demo / About, dark Enter demo button right. Mobile: compact wordmark, Enter demo and accessible menu. Menu links and anchors must work.

### Hero

Approximately 720–820px tall on desktop, adaptable 640–740px mobile. Use generated coastal sunrise artwork. Keep heading central and legible; mobile focal crop must preserve the text area.

Headline:

> Every minute matters.  
> Make the *next one*  
> count.

`next one` is emerald and italic. Do not render each line as disconnected layout boxes.

Body: “Find a hospital that is ready. Help its team prepare before arrival.”

Primary CTA: **Explore live demo** → guest entry with populated dispatch view. Secondary: **See how it works** → smooth scroll to journey section. Small neutral label: “Interactive prototype · Simulated patient data”. No newsletter gate or required login before browsing.

### Connected journey

Tiny spaced eyebrow ONE CONNECTED JOURNEY. Inline role labels: Dispatch / Ambulance crew / Receiving hospital / Family. Do not add fake partner logos.

Below: framed working product-preview composition over a painterly backing image. Use HTML to show miniature sidebar, map and accepted-hospital card. Caption in serif italic: “The right information. Before the ambulance arrives.” Clicking preview enters guest demo.

### Readiness editorial section

Left: clinician artwork. Right: “Ready is more than an empty bed.” One short paragraph followed by three hairline-separated rows: The team. / The equipment. / The acceptance. These are narrative descriptions of the concept, not claims of actual live services.

### Family editorial section

Left: “A little clarity, when it matters most.” Short explanatory text. Right: mobile tracking preview over atmospheric artwork. Preview shows fictional hospital, 14-minute demo ETA and confirmation status. Use the real family component in a scaled frame where practical.

### Forest-green section

Headline: “One journey. *Everyone prepared.*” with mint italic emphasis. Display an incoming-case card and accepted response. Below, three restrained feature summaries: Patient-specific readiness / Confirmed receiving team / Updates that stay together.

Second row: headline “A better handover starts before arrival.” and CTA **Try the hospital view**; adjacent team-handover artwork with a small HTML notification “Incoming case accepted”. The CTA opens hospital guest mode with preloaded cases.

### Guided demo invitation

Pale warm cloud band. Heading “Experience the whole journey.” Body “Open a case. Confirm a hospital. Follow the handover.” Button **Start guided demo**. Fine print: “A demonstration, not an emergency service.”

### FAQ

Narrow column; heading “Questions worth asking.” Four functional accordion items:

1. Is this a real emergency service? — “No. GoldenHour is a hackathon prototype using simulated patients, hospital readiness and journeys.”
2. Can I explore without signing up? — “Yes. Continue as a guest to explore sample cases across all four demo roles.”
3. What does hospital readiness mean? — “In this demo, readiness combines relevant resources, information freshness and a hospital's acceptance of a specific case.”
4. How does the demo work? — “Try a sample journey, switch roles and use scenario controls to see how alerts, routes and receiving status change. Progress is stored in this browser.”

### Closing banner and footer

Painterly hands banner; heading “A clearer path to care.” CTA **Explore GoldenHour**. Ivory footer with real section/route links, no placeholder social URLs. Oversized extremely pale GoldenHour serif wordmark across the bottom. Fine print “Mumbai edition · Hackathon demonstration”. Include an accessible Demo information dialog explaining local storage, synthetic data and reset.

## 6. Fake authentication `/login`

Desktop split screen: painterly artwork left (about 48%), ivory form right. Left copy: “A little clarity. When it matters most.” Mobile: shorter art header and full-width form.

Form: wordmark, heading “Welcome to GoldenHour”, body “Explore a better-prepared arrival.” Label the flow **Demo sign-in**. Role selector: Dispatcher / Hospital / Ambulance crew / Family. Optional display-name field with a fictional placeholder. Primary **Enter demo** and equally easy **Continue as guest**.

No email, password, OTP, Google OAuth, payment, account creation or claim of security. Blank name is valid; assign a role-specific guest display name. Use fictional details only. Persist role/name in `sessionStorage` so different tabs can show different roles. Logout removes the tab's mock identity and returns to login, without destroying the shared browser demo dataset.

Guest entry always loads populated data. A visitor using a landing-page role CTA enters that role directly. Keep an accessible role switcher in the app header. This is a demonstration convenience, not role-based security.

## 7. Route map

| Route | Screen |
|---|---|
| `/` | Landing page |
| `/login` | Mock sign-in and guest entry |
| `/demo/dispatch` | Dispatcher overview |
| `/demo/cases/:caseId` | Case details and activity |
| `/demo/hospitals` | Hospital directory/filter view |
| `/demo/hospital` | Receiving hospital workspace |
| `/demo/ambulance` | Crew workspace |
| `/demo/family/:caseId` | Synthetic family tracking |
| `/demo/activity` | Browser-session event history |
| unmatched | Designed 404 with home/demo actions |

Direct demo links must work on Vercel after refresh. Without a mock session, offer or automatically establish clearly labelled guest access; never show a blank page or inaccessible placeholder.

## 8. Shared application shell

Desktop sidebar: 224px forest panel, light wordmark, Overview / Live cases / Hospitals / Activity. Current section uses muted emerald/sage highlight. Header: page title, role switcher and guest menu. Persistent compact **Demo · Simulated data** chip.

Application canvas remains warm ivory. Cards are mostly cream with fine borders. Use serif for page titles and sans-serif for operational content. Put controls and current case context near the top. Do not make dashboard users scroll through marketing artwork to use the app.

Tablet: compact sidebar or drawer. Mobile: top header and bottom navigation with no horizontal overflow. Modal dialogs become bottom sheets/full-width dialogs when appropriate. Essential touch controls are at least 44px tall.

## 9. Dispatcher workspace

Title “A clearer path to care.” Metrics derived from store, not hardcoded display: 3 active cases, 8 demo hospitals and 2 awaiting responses at seed time.

Main grid: schematic route map roughly 60%, ranked hospital cards roughly 40%. At 390px, stack the current case and recommendation first, then map, then alternatives. Avoid squeezing desktop columns.

Default selected case GH-0427. Map label “Illustrative Mumbai map · Simulated route”. Draw the map in SVG or another local deterministic component. Soft sage water, warm neutral roads, green route, hospital pins and ambulance marker. A moving marker follows the predefined route on playback. Do not imply live Google traffic, navigation accuracy or real hospital coordinates.

Hospital cards expose name, sample ETA, capability tags, freshness and acceptance state. Recommended accepted destination: Harbour Demo Hospital, 14 minutes. Alternatives: Central Demo Hospital, 11 minutes and Verification required; Westside Demo Hospital, 8 minutes and Required service unavailable for the selected trauma scenario.

Functional actions: select case, filter hospitals, open details, create a synthetic case with a compact form, request hospital acceptance, switch to receiving view, start/pause demo journey and open scenario controls. If a request is sent, show Awaiting response until the simulated receiving action occurs. Do not equate a toast with acceptance.

Case detail includes timeline and short plain-language matching explanation. Use static scenario requirements/tags rather than diagnosis or AI-generated clinical advice. Empty search results get an intentional state and Clear filters action; default login is never empty.

## 10. Hospital workspace

Title “Ready for the next arrival.” Two-column desktop layout: incoming patient cards and readiness controls. The synthetic case card includes case ID, conspicuous SIMULATED PATIENT label, age 42, crew-reported Major trauma, ETA, requested demo resources and receiving status.

Readiness toggles: receiving bay, trauma team and imaging. Availability changes are local demo operations and append an event. Update timestamps visibly. For pending cases provide **Accept case** and **Decline**; decline opens a short fictional reason picker. Accepted case offers **Preparation started** and **Mark handed over** when the case has arrived.

Contact crew opens a simulated contact sheet; no real phone calls, dial links, SMS or notifications. Readiness withdrawal on an accepted case sets Needs review, shows a warning and updates other views; it must not silently reroute the patient.

## 11. Ambulance workspace

Mobile-first, excellent at 390px. Heading “Your next destination.” Current-case chip, destination, explicit accepted/pending status, large ETA and local SVG route. Below: receiving preparedness and last update.

Controls: Update case (opens a structured synthetic update sheet), Start journey / Pause journey, Mark arrived, and an optional Show receiving view link. Show route alternatives only after the relevant scenario action. No real GPS permission required.

At arrival, ETA becomes Arrived rather than counting negative. Arrival and handover are distinct. A closure updates route illustration and demo ETA; an acceptance withdrawal creates a clear review state.

Desktop version uses a centred readable workspace, not an enormous stretched phone interface. The mobile route can be shown in a presentation-sized phone frame only in preview or guided-tour contexts.

## 12. Family tracking

Heading “On the way to care.” Destination confirmation, fictional hospital, ETA, simple journey progress and arrival details. Never render diagnosis, age, vitals, clinical notes or resource shortages in the family UI. A generic “The team is updating the journey” message can represent review status.

This is presentation-level minimization of synthetic data, not a security guarantee: no backend authorization exists. Explain that distinction in the README rather than cluttering the main family interface.

## 13. Dummy dataset

Use a single typed seed file. All facilities are fictional; do not apply fabricated capacity or rejection to actual hospitals. All travel times and routes are simulated.

| ID | Hospital | Demo ETA | Initial relevant condition |
|---|---|---:|---|
| H001 | Harbour Demo Hospital | 14 min | Trauma resources ready; GH-0427 accepted |
| H002 | Central Demo Hospital | 11 min | Relevant information stale; verification required |
| H003 | Westside Demo Hospital | 8 min | Required trauma service unavailable |
| H004 | Eastbank Demo Hospital | 22 min | Trauma capability ready; alternative |
| H005 | Palm Demo Medical Centre | 18 min | Cardiac pathway tags; one pending request |
| H006 | Creekside Demo Hospital | 24 min | Obstetric pathway tags; one pending request |
| H007 | Northpoint Demo Hospital | 27 min | General receiving capability |
| H008 | Seaview Demo Hospital | 21 min | Imaging unavailable |

Seed cases:

- GH-0427: unnamed synthetic adult, age 42, crew-reported major trauma; accepted at H001 and en route, 14-minute sample ETA. This drives the default screenshots.
- GH-0428: synthetic cardiac-pathway example; awaiting H005 response.
- GH-0429: synthetic obstetric-pathway example; awaiting H006 response.
- GH-0419: previously completed synthetic case, outside active counts; provides history content.

Include fictional ambulance IDs AMB-DEMO-01 to 03, role display names and a realistic event history. Seed timestamps relative to initial session creation so last-update labels remain meaningful. H002's relevant observation starts 45 minutes old. Do not refresh it automatically merely because the page rerenders.

Use exactly the same case, ETA, destination and state across views. Reference images are concept art; if they disagree about age, presentation, names or freshness, this seed table wins.

## 14. State, local persistence and scenario controls

Recommended implementation: React + TypeScript + Vite, React Router, Tailwind CSS, shadcn/ui primitives, Lucide icons and a small Zustand store or React reducer. Pin compatible stable dependency versions at build time. No backend SDK, Convex, Supabase, Firebase, API server, serverless function or authentication provider.

Typed domain records: hospital, readiness observation, case, ambulance, case event, mock session and scenario state. Keep `observedAt` separate from display/render time. Track finite case states explicitly rather than inferring everything from button labels.

Store browser dataset under a versioned key such as `goldenhour.demo.v1`. Use schema validation/migration or safely reseed invalid data. Guard storage access for browser privacy modes; fall back to in-memory state with a calm notice. Store mock role/name per tab in sessionStorage.

Synchronize same-origin tabs with BroadcastChannel and the storage event fallback. Avoid event loops and duplicate timeline entries using unique event IDs and revisions. One tab changing hospital status can update a second tab's crew view. This is a local demonstration, not a reliable distributed allocation system. Independent devices or browser profiles do not share state and must not be described as synchronized.

Scenario tray:

| Control | Required result |
|---|---|
| Start guided demo | New clearly identified guided scenario using synthetic data; walk through actions |
| Road closure | Mark a predefined segment unavailable, swap to predefined alternate path, change GH-0427 ETA from 14 to 20 min and append an event |
| Capacity change | H001 receiving resource unavailable, GH-0427 Needs review, warning visible across relevant views |
| Request alternative | Request H004 receiving confirmation; do not silently mark accepted |
| Accept alternative | Hospital-role/demo receiver action confirms H004 and updates destination/route |
| Restore connectivity | End a local offline simulation and show queued updates resolved |
| Simulate offline | Show last-known-state banner and disable claims of fresh acceptance; does not need actual network manipulation |
| Reset demo | Restore the complete seed dataset, timers and scenario state predictably |

Guided tour: concise anchored popovers, Next/Back/Skip, highlight the active task, no forced completion. Use a fresh pending case such as GH-0430 so the tour can visibly demonstrate acceptance; preserve the default GH-0427 baseline until reset/start selection. Simulated automatic events must be labelled as simulation and cancellable. Pause animation when the tab is hidden, respect reduced motion and dispose timers on navigation.

## 15. Motion and accessibility

Marketing section reveals: 400–600ms opacity/translate of 12–20px, once per section. Buttons: 150–200ms. Route marker: smooth low-frequency animation along a defined path, not heavy background rendering. No scroll hijacking, continuous parallax, autoplay audio or flashing alerts.

Respect prefers-reduced-motion and retain full static content. Never hide content permanently before an intersection observer fires. Visible focus, semantic headings, form labels, accessible dialogs/menus, keyboard accordion controls and announced status updates. Verify contrast and mobile zoom. Map information must also exist as text outside the visual.

## 16. Responsive and performance requirements

Verify at 390×844, 768×1024 and 1440×1000, plus one wide desktop. No clipped headline, nav overlap, unreadable card text, hidden actions or horizontal scrolling. Retain painterly imagery on mobile with deliberate crops and lighter assets.

Use responsive image sources, set image dimensions/aspect ratio to prevent layout shifts, load hero appropriately and lazy-load below-fold artwork. Never embed giant generated base64 images in the JavaScript bundle. Local frontend route simulation should work if external mapping services are unavailable because no map API is required.

Use English interface copy for this version. Correct spelling and consistent terminology matter more than adding unreviewed multilingual features.

## 17. Deployment and repository delivery

Target repository: https://github.com/codojiya/kc. Target hosting: Vercel. This is explicitly authorized by the user for the implementation agent. Inspect existing repository and authenticated tools before modifying remote state. Push the complete source and required generated artwork, not only README.md. Preserve existing work, avoid force-push and never expose credentials.

Suggested repository layout:

```text
public/
  images/
  brand/
src/
  app/
  components/
    ui/
    marketing/
    demo/
  features/
    auth/
    dispatch/
    hospital/
    ambulance/
    family/
  data/
  state/
  types/
  styles/
docs/
  design.md
README.md
package.json
vercel.json
```

Vercel serves the Vite `dist` output. Configure SPA fallback so application routes render on direct access and refresh while static assets resolve correctly. No backend environment variables should be required. Set title, description, favicon and Open Graph metadata. Mark application/demo pages appropriately to avoid indexing fictional patient-like content; ensure the public landing copy is honest about prototype status.

The README explains setup, commands, demo accounts/guest mode, local-only data, controls, image provenance and the final deployment URL. Do not claim production healthcare readiness. Do not commit `node_modules`, local build caches, credentials or unrelated research files.

## 18. Acceptance checklist

- The landing page closely follows the attached visual reference and contains all finished sections.
- Original painterly art is generated and actually used; no placeholder image boxes.
- All displayed text and controls are native UI, not baked screenshots.
- Guest access populates every role immediately.
- Fake sign-in never asks for actual credentials.
- Every navigation item and CTA has a meaningful result.
- Readiness updates, acceptance/rejection, route changes, arrival and handover work locally.
- Same-browser tabs share demo data while keeping independent selected roles.
- Cross-device synchronization is not claimed.
- Data, names and state match across screens; the seed specification overrides generated-image inconsistencies.
- All map/routes, readiness and patient records are clearly fictional/simulated.
- Reset restores a known good demonstration.
- Production build, type checking and appropriate behavioural checks pass.
- Browser screenshots verify desktop and mobile appearance; errors found are fixed.
- Complete source is pushed to the specified repository if authentication permits.
- Vercel live link is verified on landing and direct application routes.

