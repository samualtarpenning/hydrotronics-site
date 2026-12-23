# Hydrotronics Commercial Website: Design Spec

Audience: commercial strawberry growers, positioned around **custom, bespoke facility implementations** (not off-the-shelf tiers). Domain: hydrotronicspro.com. Stack: React 18 + Vite + TypeScript + modern CSS, with no UI frameworks and no CDN dependencies. The static build is served from the on-premise server.

Reference implementation: `site/`. Run it with `cd site && npm install && npm run build && npm run preview`.

## 1. Creative direction: Nike × Porsche × Apple

- **Nike: confidence.** Monumental, tight-tracked headlines ("Command every cycle.", "No two facilities run the same.", "One room or forty bays. Same command layer."), a kinetic spec ticker, and short declarative copy.
- **Porsche: precision.** Engineering numbers in tabular monospace, hairline specification tables, and restrained colour. Amber and coral appear only for warnings and conflicts.
- **Apple: storytelling.** One idea per viewport, generous negative space, a product showcase that switches like a keynote, scroll reveals, and cinematic full-bleed video.

## 2. Glassmorphism verdict: Restraint Glass

Full-page frosted glass is dated. It reduces chart legibility and costs GPU time on embedded hardware. Use solid matte obsidian surfaces for all content. Use liquid glass (`rgba(8,10,14,.68)`, `blur(18px) saturate(140%)`) **only** for the floating nav pill after scrolling and for small HUD pills over video. The mobile drawer is solid `#0D0F13`. See `brand/BRAND-GUIDELINES.md`.

## 3. Tokens (`site/src/styles.css`, `@layer` tokens)

| Token | Value |
|---|---|
| `--void` | `#07080A` |
| `--deep` | `#0D0F13` |
| `--card` | `#13161C` |
| `--hover` | `#1B1F27` |
| `--hairline` | `rgba(255,255,255,.08)` |
| `--white` | `#F5F7FA` |
| `--slate` | `#929BAC` |
| `--blue` | `#2E8BFF` |
| `--teal` | `#26D0B5` |
| amber / coral | `#F59F00` / `#FF5C5C`, status only |
| `--ease-out` | `cubic-bezier(.22,1,.36,1)` |
| `--ease-inout` | `cubic-bezier(.65,0,.35,1)` |
| `--dur-fast / base / slow` | 180 / 420 / 900 ms |

Type scale uses `clamp()`, for example hero `clamp(3.2rem, 9.5vw, 9rem)`. Layout uses a fluid gutter and a max container. Cards use container-friendly grids that collapse below 768 px and at tablet widths.

CSS is organised with `@layer reset, tokens, base, layout, components, motion`.

## 4. Page structure

1. **Floating nav** (`Nav.tsx`): transparent over the hero. After 24 px of scroll it becomes a glass pill capped at 1120 px. Links: Platform (`#platform`), Scheduling (`#scheduling`), Reports (`#reports`), Architecture (`#architecture`), **Custom Builds** (`#custom`), plus the **Scope a Build** CTA. Below 768 px it becomes a hamburger with a solid drawer that repeats the links and Scope a Build.
2. **Hero** (`Hero.tsx`): full-viewport `hero-growhouse` video (WebM, then MP4, with a mobile MP4 under 768 px), a vignette scrim, and scroll parallax (scale and translate driven by rAF). Eyebrow "Custom grow-space IoT engineering". Headline "Command every cycle." with a kinetic line reveal. Subhead: "One local-first IoT platform, custom-engineered around your grow space — precision climate, drag-native scheduling, audit-ready reporting, and live vision." CTAs: **Explore Platform** (`#platform`) and **Scope a Custom Build** (opens the scoping dialog). Glass spec-bar pills: "Tailored to your floor plan", "Custom sensor & relay mapping", "Local-first autonomy", "36 adaptable reports". The logo contour traces in on load.
3. **Statement + ticker** (`Statement.tsx`): eyebrow "Engineered around your operation". "No two facilities **run the same.**" with a gradient accent. Copy: cookie-cutter controllers force growers to adapt rooms to the software; Hydrotronics starts from a proven modular core and adapts sensors, relays, safety logic, schedules and reporting to the facility. Ticker: Custom sensor suites, Multi-zone topology, Drag scheduling, 36 adaptable reports, Relay & valve mapping, Live garden vision, Time-lapse archive, Fail-safe interlocks, Air-gapped or remote, NFT · Ebb & flow · Drip · Custom. CSS-only marquee pauses on hover.
4. **Scroll-open laptop** (`LaptopScroll.tsx`, classes `.laptop__*`): a tall (210svh) section with a sticky stage. The headline "Precision, unfolded." and the subtitle "Configured for your zones, devices, and reporting workflows in one dark Windows console." sit above a matte-black Windows laptop (Surface Laptop / Dell XPS style) drawn in CSS. See section 4a. Placed between the Statement and the Platform showcase.
5. **Platform showcase** (`Showcase.tsx`): lede "Adapted to your zone layout, schedules, reports, and camera placements — operated from your Windows console and floor kiosk." Sliding-pill tabs for Scheduling, Reports & Analytics, Live Vision and Fleet Updates. Sub-pills: Scheduling has Canvas, Drag Controls and Presets; Reports has Climate & VPD and Operations & Adherence. Screenshots sit in a dark bezel device frame with a subtle pointer tilt on fine pointers only. Each tab has an editorial headline and three bullets.
6. **Irrigation band** (`Irrigation.tsx`): `facility-tracking` loop (`facility-tracking.mp4`, `facility-tracking-mobile.mp4` under 768 px, `facility-tracking-poster.jpg`) with an obsidian scrim. "Zero blind cycles." Four count-up figures: 840 s / 30 s, 900 s, 5 s and 6 s. Note (slate mono): "Defaults shown are starting baselines; every program, cutoff, and relay mapping is configured for your manifolds and crop."
7. **Reports bento + data capabilities** (`ReportsGrid.tsx`, `#reports`): all 36 reports in 6 suites, from `data/content.ts`, laid out as a symmetric 3 x 2 grid of equal cards (2 columns at tablet, 1 on mobile). Lede: "Every suite adapts to your sensors, stage targets, and buyer or compliance export templates — all built from the same hourly record." Each suite expands with a grid-rows animation, and each suite card ends with a subtle teal "USE IT TO" line (the `use` field in `data/content.ts`) stating the commercial outcome of that suite. Directly below the accordion, inside `#reports`, sits the **data-capabilities block** (`.datauses`, anchor `#data`):
   - Head: eyebrow "From logs to leverage", h3 "Put every reading to work.", lede "Every sensor reading, relay event, alarm, and camera still lands in one structured hourly record you own — ready to turn into better crop decisions, cleaner audits, and custom integrations."
   - `.dataflow`: a matte `--deep` 4-stage strip with hairline chevrons between stages (chevrons point down when stacked on mobile): 01 Capture (sensors, relay confirmations, alarms & twice-daily stills), 02 Store (local-first structured record with full timestamps & coverage), 03 Analyze (target bands, adherence, correlations & risk windows), 04 Act (alerts, PDF/CSV audit packs, scheduled reports & API hooks).
   - `.datauses__grid`: 6 `--card` tiles (3 x 2 desktop, 2 x 3 tablet, 1 column mobile), each with a mono kicker, an outcome headline, a concrete description and a mono "REPORTS" footer citing existing report IDs: Crop quality "Catch drift & disease risk early" (R06 · R30–R33); Yield & recipes "Tie environment to harvest weight" (R08 · R24–R29); Compliance & buyers "Ship audit-ready proof on schedule" (R03 · R18 · R36); Operations & wear "Cut waste & predict maintenance" (R11–R17 · R34); Benchmarking "Compare zones, rooms & seasons" (R01–R05 · R35); Ownership & APIs "Pipe raw data into your own tools" (Custom integration).
8. **Architecture** (`Architecture.tsx`): lede "Control stays inside your facility. We map your sensors, relays, and cameras to an on-premise edge controller on your local network, then configure on-site or encrypted remote access." An animated SVG schematic. Multi-zone grow space (Lights, Pumps, Fans, Exhaust, Vision camera, Environmental sensors) connects to the on-premise edge controller and private local network, then to the command desktop and encrypted remote access. Signal dots travel along the paths using SMIL, which stops under reduced motion. Below 768 px it becomes a stacked list.
9. **Operating at scale** (`ScaleOps.tsx`, `#scale`, between Architecture and Specs): background `--deep` with hairline top and bottom borders. Eyebrow "Enterprise scale", h2 "One room or forty bays. **Same command layer.**", lede on the shift from manual checking to standardized recipes, exception-based oversight and fleet-wide execution.
   - `.scale__pillars`: four bold typographic pillars in a hairline-separated strip (2 x 2 tablet, stacked mobile): Multi-Bay & Multi-Site, Clone Winning Recipes, Exception-First Ops, Local Autonomy. Descriptive capabilities only, no metrics.
   - `.scale__grid`: 6 `--card` tiles with alternating Hydro Blue / Teal mono tags (3 x 2 desktop, 2 x 3 tablet, 1 column mobile): Fleet recipes "Standardize & push winning cycles"; Exception routing "Manage by exception, not walkthroughs"; Load staggering "Coordinate power & irrigation across bays"; Shift handovers "Every team on the same shift record"; Multi-site rollout "Staged updates & zero-surprise fleets"; Enterprise traceability "Lot-to-environment audit across buildings".
   - `.rollout`: compact strip on `--void` labelled with an amber mono **Illustrative workflow** badge, showing 01 Pilot Bay (1 zone) → 02 Multi-Bay Expansion (8+ zones) → 03 Multi-Site Portfolio (Multi-facility), with chevrons between phases on desktop.
   - Footnote (`.scale__note`, mono): "Representative large-scale architecture and capabilities — scoped and configured per multi-site implementation." The section describes capabilities and a hypothetical rollout path only: no customer names, quotes, savings, or performance percentages.
10. **Specs** (`Specs.tsx`): a Porsche-style hairline table with 8 groups. Lede: "Core platform foundation — every threshold, channel map, and integration is configured per implementation." Rows that could read as fixed are written as scoped: Devices "Lights, pumps, fans, exhaust, plus custom valves or zones as scoped"; Garden systems "NFT, Ebb & flow, Drip, plus custom pump programs as scoped"; Deployment "Custom scoped per facility — hardware, zones, logic, and exports".
11. **Custom builds** (`CustomBuilds.tsx`, `#custom`; replaces the former tier cards): eyebrow "Custom implementations", h2 "Built around your grow space.", lede "We start from a proven local-first platform and engineer every deployment around your rooms, hardware, crop recipes, and reporting requirements."
    - **Part A, `.process__grid`:** 4-step bespoke engineering process on a horizontal hairline with blue nodes and chevrons (desktop), a vertical timeline on mobile. 01 Facility Audit & Spec, 02 Hardware & Network Blueprint, 03 Platform & Logic Tailoring, 04 Commissioning & Handover.
    - **Part B, `.custom__grid`:** 6 modular customization tiles (3 x 2 desktop, 2 x 3 tablet, 1 column mobile), `--card` with 1 px `--hairline`, alternating blue/teal mono tags and an index: Topology "Zones & Multi-Room Layout", Sensing "Custom Sensor Suites", Actuation "Relays, Valves & Safety", Recipes "Crop & Stage Programs", Data "Reports & Integrations", Access "Kiosk, Desktop & Network".
    - **Part C, `.custom__cta`:** matte obsidian callout with a blue-to-teal left accent: "Have a facility spec or retrofit in mind?" / "Share your room count, irrigation method, and goals to start a custom engineering scope." Button **Start a Custom Scope** opens the scoping dialog pre-set to "Custom Implementation".
12. **Custom scope dialog** (`DemoDialog.tsx`, filename kept): native dialog element. Eyebrow "Custom build scope", headline "Scope your custom implementation.", optional "Scoping a **Custom Implementation**" line. Fields: Name, Facility / Company, Irrigation style (NFT, Ebb & Flow, Drip, Mixed / Custom; radio segmented control), **What should we tailor?** multi-select chips (Sensors & dosing, Existing relays / valves, Multi-zone scheduling, Custom reports & exports, Live vision / time-lapse, Air-gapped / remote access; real checkboxes visually styled as obsidian pill chips with a +/check mark and blue active state), Zone count, Work email, Project notes (placeholder "Tell us about your rooms, existing equipment, crops, and what you want automated."). Submit **Request Custom Scope**. Client validation with inline coral messages that clear as the field is corrected; focus moves to the first invalid field. Confirmation: "Your custom scope request for … is ready." plus the dev note "Preview only: this form is not yet connected to a submission endpoint." At 1440 x 900 the whole form, including validation messages, fits without scrolling; on shorter viewports and mobile the panel scrolls internally. **Backend integration point:** the submit handler is marked with a comment showing a POST of the fields, selected tailor chips and scope to `/api/custom-scope-requests`.
13. **Footer** (`Footer.tsx`): CTA strip "Built around your facility." with **Scope a Build**. Lockup, hydrotronicspro.com; Platform column (Overview, Scheduling, Reports); Technology column (Architecture, Specifications, Custom Builds `#custom`); Contact (**Scope a Build**); "© 2026 Hydrotronics", and "Product screens show sample data".

### 4a. Scroll-open laptop (LaptopScroll.tsx)

A CSS-built, matte-black Windows laptop in the spirit of a Surface Laptop or Dell XPS, opened by scrolling (inspired by the Aceternity MacBook scroll component, but drawn from scratch with no dependency).

- **Lid:** thin aluminium rim, a razor-thin symmetric black top bezel with no notch, and a tiny circular camera dot centred in that bezel. Nothing covers the Hydrotronics wordmark at the top-left of the dashboard screenshot.
- **Screen:** four product screens switched by the pills below the laptop: Climate & VPD, Scheduling, Live Vision and Fleet Updates. The pills are a tablist with arrow-key support.
- **Keyboard deck:** Windows layout. The function row ends in Del; Backspace, Tab, Caps, Enter and Shift legends; bottom row Ctrl, the Windows four-pane logo (inline SVG), Alt, Space, Alt, Ctrl, then an inverted-T arrow cluster (left, up/down stacked as half-height keys, right). Dark minimalist legends, speaker grilles on both sides, a glass trackpad, and the Hydrotronics mark as a palm-rest badge at the lower left.
- **Choreography:** scroll progress p (0 to 1) is written to CSS custom properties on a rAF-throttled scroll listener. At start the lid is tilted back in 3D perspective and the keyboard deck is visible below it, with the headline and subtitle fully clear of the floating nav (stage padding-top: 116px). As you scroll, the lid rotates open (rotateX) and the laptop scales up. The headline fades and lifts away. Between p 0.45 and 0.56 the keyboard deck fades, shrinks and slides down out of view. From 0.56 to 0.88 the open screen grows to fill the stage and settles above the switcher pills.
- **Reduced motion:** the section becomes a static, fully open laptop showing the dashboard with the keyboard and switcher visible. On desktop the laptop is sized to fit the viewport (--lw: min(640px, 84vw, calc((100svh - 480px) * 1.6))).
- **Mobile:** the laptop scales to the viewport width and the switcher becomes a 2 x 2 grid.

## 5. Motion choreography

| Moment | Treatment |
|---|---|
| Page load | Hero media settles from scale 1.06 over 2200 ms. Logo contour traces over 1400 ms, then fills over 700 ms. Headline lines rise from a mask (1100 ms, staggered). Eyebrow, subhead, CTAs and spec bar fade up over 900 ms, staggered. |
| Scroll | Hero parallax is tied to scroll position. `[data-reveal]` elements use IntersectionObserver (threshold about 0.15) to fade and rise 28 px over 900 ms, with optional stagger via `--reveal-delay`. Reveals only hide content when JS is enabled (`.js`), so there is no invisible content without JS. |
| Showcase | Tab thumb slides over 420 ms. Screenshots crossfade over 520 ms with a 700 ms scale. Copy fades up over 600 ms. Tilt is at most about 4°, pointer only. |
| Laptop scroll | Lid rotates open, scales and rises with scroll progress; headline fades out; keyboard deck retracts between 45% and 56% of the section; screen grows to fill between 56% and 88%. Transform and opacity only. |
| Ticker | Continuous linear loop, paused on hover. |
| Reduced motion | `prefers-reduced-motion: reduce` sets animations and transitions to ~0 ms, shows reveals immediately, stops the ticker and video parallax, and videos stay on their poster or play without parallax. |

Only `transform` and `opacity` are animated, apart from colour and background transitions.

## 6. Asset manifest

### Video (`site/public/video/`)
| File | Spec |
|---|---|
| `hero-growhouse.webm` | 1920×1056 VP9, no audio |
| `hero-growhouse.mp4` | 1920×1056 H.264, CRF 25, `+faststart`, no audio |
| `hero-growhouse-mobile.mp4` | 1280×704 H.264, CRF 26 |
| `hero-growhouse-poster.jpg` / `.webp` | Frame at 00:00:02 |
| `facility-tracking.mp4` | 1920×1056 H.264, `+faststart`, no audio. Irrigation band. |
| `facility-tracking-mobile.mp4` | Mobile encode, used under 768 px |
| `facility-tracking-poster.jpg` / `.webp` | Poster frame |

Sources are `assets/video/hero-growhouse-raw.mp4` and `assets/video/facility-tracking-raw.mp4`. The second file is the facility-tracking footage used behind the irrigation band. `assets/video/final/` holds an alternate set of encodes.

### Screenshots (`assets/screenshots/`, copied to `site/public/screenshots/` as PNG + WebP)
| File | Source | Used in |
|---|---|---|
| `scheduling-canvas-1280x800.png` | Approved Timers v3 canvas render, rebranded logo | Showcase › Scheduling › Canvas |
| `scheduling-drag-1280x800.png` | Timers v3 drag states, rebranded logo | Showcase › Scheduling › Drag Controls |
| `scheduling-presets-1280x800.png` | Timers v3 presets drawer, rebranded logo | Showcase › Scheduling › Presets |
| `reports-climate-1280x800.png` | New, from reports catalog data (R01, R06, R30), °F | Showcase › Reports › Climate & VPD |
| `reports-operations-1280x800.png` | New, from reports catalog data (R15, R03, R11) | Showcase › Reports › Operations & Adherence |
| `vision-live-1280x800.png` | New, hero video frame in the desktop shell | Showcase › Live Vision |
| `fleet-updates-1280x800.png` | Updates "available" render, rebranded logo | Showcase › Fleet Updates |

Report screens carry a muted "Sample dataset" badge. The footer states that product screens show sample data.

### Brand
`brand/` holds the SVG logo set, PNG exports and the brand sheet. The site inlines the mark and wordmark paths from `site/src/brand/logoPaths.ts`, generated by `_work/export_paths.py`.

## 7. Commercial wording checklist

- [x] Call it a **garden** or **grow space**, never the banned alternative.
- [x] No internal transport, tunnel or hardware names in marketing copy, screenshots or brand files. Say "local-first", "private local network", "encrypted remote access", "relay controller" and "edge controller".
- [x] No invented prices, customer logos, testimonials, quotes or performance claims. Scale figures such as "forty bays", "1 zone" and "8+ zones" are capability framing or labelled illustrative workflow, not results.
- [x] Positioned as custom implementations scoped per facility, with no package tiers or pricing.
- [x] Engineering figures are labelled as configurable defaults and guardrails.
- [x] Temperatures are shown in °F.
- [x] Devices are described as on/off: lights, pumps, fans and exhaust.
- [x] Amber is used only for manual overrides and warnings; coral only for conflicts and critical states.

## 8. Accessibility

Skip link, visible focus rings, labelled tabs and dialog with focus handling, 44 px minimum touch targets, alt text on every screenshot, and `aria-expanded` on the bento toggles and the mobile menu. Contrast: titanium on void is above 15:1, and slate `#929BAC` on void is about 7:1.
