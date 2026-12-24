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

1. **Floating nav** (`Nav.tsx`): transparent over the hero. After 24 px of scroll it becomes a glass pill capped at 1120 px. Links: Platform (`#platform`), **Screens** (`#gallery`), Scheduling (`#scheduling`), Reports (`#reports`), Architecture (`#architecture`), **Custom Builds** (`#custom`), plus the **Scope a Build** CTA. Below 768 px it becomes a hamburger with a solid drawer that repeats the links and Scope a Build.
2. **Hero** (`Hero.tsx`): full-viewport `hero-growhouse` video (WebM, then MP4, with a mobile MP4 under 768 px), a vignette scrim, and scroll parallax (scale and translate driven by rAF). Eyebrow "Custom grow-space IoT engineering". Headline "Command every cycle." with a kinetic line reveal. Subhead: "One local-first IoT platform, custom-engineered around your grow space — precision climate, drag-native scheduling, audit-ready reporting, and live vision." CTAs: **Explore Platform** (`#platform`) and **Scope a Custom Build** (opens the scoping dialog). Glass spec-bar pills: "Tailored to your floor plan", "Custom sensor & relay mapping", "Local-first autonomy", "36 adaptable reports". The logo contour traces in on load.
3. **Statement + ticker** (`Statement.tsx`): eyebrow "Engineered around your operation". "No two facilities **run the same.**" with a gradient accent. Copy: cookie-cutter controllers force growers to adapt rooms to the software; Hydrotronics starts from a proven modular core and adapts sensors, relays, safety logic, schedules and reporting to the facility. Ticker: Custom sensor suites, Multi-zone topology, Drag scheduling, 36 adaptable reports, Relay & valve mapping, Live garden vision, Time-lapse archive, Fail-safe interlocks, Air-gapped or remote, NFT · Ebb & flow · Drip · Custom. CSS-only marquee pauses on hover.
4. **System explainer video** (SystemExplainer.tsx, #platform, classes .explainer*, .echap*): replaces the former scroll-open laptop section, which was removed after review as clunky (the component and its CSS are backed up in _work/backup-laptop/). Placed between the Statement and the Platform showcase. No scroll-jacking: the section is a normal-height block. Revised with plain-language copy and a voiceover after review. Eyebrow "How it works". Headline **"How one system watches, runs, and grows with your facility."** Lede: "A short, narrated walkthrough of how a custom Hydrotronics setup collects readings, runs your rooms on its own, sets schedules, and grows from one room to several locations." See section 4a.
5. **Platform showcase** (`Showcase.tsx`): lede "Adapted to your zone layout, schedules, reports, and camera placements — operated from your Windows console and floor kiosk." Sliding-pill tabs for Scheduling, Reports & Analytics, Live Vision and Fleet Updates. Sub-pills: Scheduling has Canvas, Drag Controls and Presets; Reports has Climate & VPD and Operations & Adherence. Screenshots sit in a dark bezel device frame with a subtle pointer tilt on fine pointers only. Each tab has an editorial headline and three bullets. Each screenshot is a button: an **Inspect full screen** badge appears on hover/focus and clicking opens the Lightbox on that screen. Below the showcase, an **Explore all 27 screens ↓** link (`#gallery`) is followed by the mono line `Command console · Floor kiosk · Report charts`.
5a. **Software gallery** (`SoftwareGallery.tsx`, `#gallery`, classes `.gallery`, `.gfilters`, `.ggroup`, `.gcard`, `.gframe`): mounted directly after the Platform showcase and before the Irrigation band. Eyebrow "Inside the software". Headline **"See every screen before you build."** Lede: "Real interfaces from the Windows command console, the room touchscreen kiosk, and the 36-report catalog — all tailored around your facility during commissioning. Click any screen to inspect it full size."
   - **Filter bar:** segmented pills `All Screens (27)` · `Command Console (12)` · `Floor Kiosk (7)` · `Report Charts (8)`. Counts are derived from `SCREENS` in `site/src/data/screens.ts`, so they always match the inventory. Buttons use `aria-pressed`; a polite live region announces the result count. On mobile the pills wrap into a 2 × 2 grid.
   - **Layout:** on `All Screens`, the three surfaces are stacked, each under a hairline subhead (`Command Console — 12 screens · Windows command console · 1280×800`, etc.). A filter isolates one surface. Grid: 3 columns desktop, 2 tablet, 1 mobile.
   - **Card frames:** Command Console cards use a 16:10 matte window frame with three subtle corner dots. Floor Kiosk cards use a recessed matte-black touchscreen bezel (5:3, inset screen, subtle edge highlight) that reads as a mounted wall display. Report Chart cards use a thin dark bezel (`6px` padding) around the chart, tagged with the report ID (`R06`) and a gold mono `SAMPLE DATASET` tag.
   - Each card is one button (`Inspect full size: <title>`) with an `Inspect full size` hover badge, then a device pill, title and caption.
   - Footnote (mono): "27 interface views from working Hydrotronics builds. Report charts and in-app reports use sample datasets; final screens, labels and layouts are configured per facility."
5b. **Lightbox** (`Lightbox.tsx`, classes `.lb*`, wrapped by `LightboxProvider` in `App.tsx`): a native `<dialog>` opened with `showModal()`, giving a full-screen obsidian backdrop. Top bar: device/category pill (`Command Console · 1280×800`, `Floor Kiosk · 800×480`, `Report Chart · Sample dataset`), counter (`04 / 27`), and close button. Stage: the full-resolution image (WebP, PNG fallback) between previous/next buttons. Below: title (with report ID for charts) and caption. Opened from any gallery card or any Showcase screenshot.
   - Keyboard: `Escape` closes, `←`/`→` step (wrapping), `Tab`/`Shift+Tab` cycle only through the three viewer buttons (explicit focus trap). Focus returns to the element that opened it. Page scroll is locked while open (`html.lb-lock`).
   - When opened from the gallery, previous/next move within the current filter (e.g. `03 / 07` on the Floor Kiosk filter). When opened from the Showcase, they move through all 27.
   - Mobile (≤ 640 px): previous/next buttons move below the image, and the counter is repeated above the title. Swiping left/right steps.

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

### 4a. System explainer video (SystemExplainer.tsx)

An 86.5-second (1:26) narrated motion-graphics walkthrough, in plain everyday language, of how a Hydrotronics setup works for a commercial grower. Version 1 was 36 seconds with no audio; version 2 rewrites the copy in plain terms, lengthens the timeline to fit a calm voiceover, and adds optional captions. It is a deterministic HTML/CSS/SVG/JS animation (_work/explainer/index.html, driven only by window.renderAt(t)), rendered frame by frame with Playwright (2,595 frames, 1920x1080 at 30 fps, JPEG q92) and encoded with ffmpeg together with the voiceover. End-card polish: only the end-card window was re-rendered (window.renderAt(t), PNG, from 80.0 s) and spliced in at an existing keyframe inside the dark fade to the end card (81.0 s for the MP4s, 81.067 s for the WebM), before the end-card text starts to appear; the frames before the splice are the original encoded bitstream (MP4s) and the voiceover streams are copied unchanged. Previous version backed up in _work/backup-explainer-v1/. Storyboard: _work/explainer-storyboard-v2.png. Script: _work/explainer/voiceover-script.md.

**Visual style:** matte obsidian (#07080A, #0D0F13, #13161C), hairline borders, Hydro Blue #2E8BFF to Teal #1FD6B8 signal gradients, soft radial glows, the real Hydrotronics mark, Inter/system sans. Only verified screenshots from site/public/screenshots/ are used, unchanged.

| Time | Chapter | On-screen copy | Narration |
|---|---|---|---|
| 0:00-0:04.45 | Intro | "How Hydrotronics runs your grow space." / "A simple look at how it works for commercial growers." | 0:00.55-0:03.59 |
| 0:04.45-0:21.9 | 01 Sensors | "See what's happening in every room." Bay A/B/C (Grow room) readings flow into the "On-Site Hub" ("Runs right in your facility"). Pills: Every hour saved, You own your data, Fits your equipment. | 0:05.00-0:20.93 |
| 0:21.9-0:38.5 | 02 Always On | "Runs on its own. Even offline." On-Site Hub ("Follows your schedules") drives Lights, Pumps, Fans, Exhaust: AUTO, SWITCHING, ON/OFF VERIFIED. Status pill: "Internet goes out" then "Lights & pumps keep running". Wall screen: "Wall screen · See it live". | 0:22.45-0:37.90 |
| 0:38.5-0:52.9 | 03 Schedules | "Easy drag-and-drop schedules." Callouts: Grow lights · Exhaust follows, Pump cycles, Warns if rules overlap. Pills: Drag to create, Resize edges, Presets & undo. | 0:39.05-0:52.01 |
| 0:52.9-1:06.6 | 04 Cameras & Alerts | "See every room. Catch problems fast." "Main screen · Live garden cameras" and "Wall screen · Alerts sorted by priority". Pills: Photos twice a day, Leave notes for the next shift, Spot issues first. | 0:53.45-1:05.80 |
| 1:06.6-1:21.0 | 05 Reports & Growth | "Turn daily readings into clear reports." Report views (Sample dataset tags) fan out, then One Room, Whole Facility, Multiple Locations. Pills: Copy proven settings, Spread out power use, Update step by step, Downloadable reports. | 1:07.15-1:19.98 |
| 1:21.0-1:26.5 | End card | Mark, "Built around your grow space." (matches the spoken line), "Simple to run. Ready to scale with your facility." Holds about 1.85 s after the last word. | 1:21.55-1:24.65 |

Each chapter has about a 0.55 s visual lead-in before its narration starts, and roughly 1.1-1.4 s of quiet between chapters. Chapter buttons seek to 4.45 s, 21.9 s, 38.5 s, 52.9 s and 66.6 s.

**Voiceover:** Microsoft Edge neural voice en-US-AndrewMultilingualNeural at rate -4%, generated per chapter with edge-tts (word boundaries saved for caption timing). Dry voice, two-pass loudnorm to -16 LUFS (peak -1.5 dBFS), 48 kHz, short fades. Full script in _work/explainer/voiceover-script.md.

**Files** (identical copies in assets/video/final/ and site/public/video/):

| File | Format | Size |
|---|---|---|
| system-explainer.mp4 | H.264, 1920x1080, 30 fps, yuv420p, CRF 23, AAC 128k 48 kHz stereo, +faststart | 5,319,321 B |
| system-explainer.webm | VP9, 1920x1080, 30 fps, Opus 112k 48 kHz | 5,687,876 B |
| system-explainer-mobile.mp4 | H.264, 1280x720, 30 fps, yuv420p, AAC 128k 48 kHz stereo, +faststart | 3,451,098 B |
| system-explainer-poster.jpg / .webp | 1920x1080 frame at t = 12 s (01 Sensors) | 124,284 B / 49,752 B |
| system-explainer.vtt | WebVTT, 28 English caption cues | 2,109 B |

**Player:** unchanged layout: 16:9 video in the obsidian frame, control bar directly beneath the video. Sources: WebM then MP4 from 769 px up, mobile MP4 at 768 px and below. The control bar has play/pause, scrubber with chapter notches, m:ss / 1:26 readout, a voiceover sound toggle, a CC toggle, and fullscreen. Because browsers block autoplay with sound, the video always starts muted; a "Turn on voiceover" pill appears in the control bar while the video plays muted (desktop only; on phones the sound button is used). Captions are off by default and load from system-explainer.vtt through a track element. The text track is always kept in "hidden" mode (never "showing"), so the browser loads the cues and fires cuechange without drawing native ::cue overlays on top of the video. While CC is on, a dedicated caption strip is rendered between the 16:9 video and the control bar, inside the obsidian frame (and in fullscreen): Inter 500, #F2F5F9 text on a #090B0F strip with hairline dividers above and below, centred, comfortable padding, and a fixed minimum height (64 px desktop, 54 px mobile) so play/pause and gaps between cues never shift the layout. The strip mirrors the active cue text, updated on cuechange, timeupdate and seeked, and stays empty between cues. When CC is off the strip is not rendered. The duration, notches, readout and aria values all derive from the DURATION constant (86.5). Below the frame: five chapter buttons (01 Sensors, 02 Always On, 03 Schedules, 04 Cameras & Alerts, 05 Reports & Growth), a one-line plain description of the active chapter, and the footnote "Example walkthrough with voiceover · Report screens show sample data."

Note: the frame's className must stay constant. React rewrites className on re-render and would drop the scroll-reveal "is-in" class, hiding the frame; this happened when CC toggled a "has-cc" class and was fixed by removing it.

**Autoplay and reduced motion:** when motion is allowed, the muted video plays once at least 35% of the frame is on screen and pauses when it scrolls away; a manual pause is respected. With prefers-reduced-motion: reduce it does not autoplay: the poster shows with a centred Play button.

## 5. Motion choreography

| Moment | Treatment |
|---|---|
| Page load | Hero media settles from scale 1.06 over 2200 ms. Logo contour traces over 1400 ms, then fills over 700 ms. Headline lines rise from a mask (1100 ms, staggered). Eyebrow, subhead, CTAs and spec bar fade up over 900 ms, staggered. |
| Scroll | Hero parallax is tied to scroll position. `[data-reveal]` elements use IntersectionObserver (threshold about 0.15) to fade and rise 28 px over 900 ms, with optional stagger via `--reveal-delay`. Reveals only hide content when JS is enabled (`.js`), so there is no invisible content without JS. |
| Showcase | Tab thumb slides over 420 ms. Screenshots crossfade over 520 ms with a 700 ms scale. Copy fades up over 600 ms. Tilt is at most about 4°, pointer only. |
| Explainer video | Pre-rendered 86.5 s deterministic motion graphics with optional voiceover and captions; plays while in view, pauses when off screen; chapter pills seek and play. No scroll-driven animation. |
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

#### Gallery inventory (27 screens, added for the "lots of screenshots" request)

| Surface | File base (`/screenshots/`, PNG + WebP q85) | Source render |
|---|---|---|
| Console | `scheduling-canvas-1280x800` | existing Showcase asset |
| Console | `scheduling-drag-1280x800` | existing Showcase asset |
| Console | `console-create-rule-1280x800` | `hydro-ui-review-timers-v3/renders/timers-v3-create-popover-1280x800.png` |
| Console | `scheduling-presets-1280x800` | existing Showcase asset |
| Console | `console-relay-pending-1280x800` | `hydro-ui-review-relay-pending/renders/controls-pending-1280x800.png` |
| Console | `console-relay-timeout-1280x800` | `hydro-ui-review-relay-pending/renders/controls-timeout-1280x800.png` |
| Console | `reports-climate-1280x800` | existing Showcase asset |
| Console | `reports-operations-1280x800` | existing Showcase asset |
| Console | `vision-live-1280x800` | existing Showcase asset |
| Console | `fleet-updates-1280x800` | existing Showcase asset |
| Console | `console-updates-installing-1280x800` | `hydro-ui-review-updates/renders/updates-installing-1280x800.png` |
| Console | `console-updates-result-1280x800` | `hydro-ui-review-updates/renders/updates-result-1280x800.png` |
| Kiosk | `kiosk-home-800x480` | `hydro-ui-review-air/renders/home-approved-800x480.png` |
| Kiosk | `kiosk-controls-800x480` | `hydro-ui-review-v5/dev-v5/artifacts/controls-800x480.png` |
| Kiosk | `kiosk-trends-800x480` | `hydro-ui-review-v5/dev-v5/artifacts/trends-800x480.png` |
| Kiosk | `kiosk-air-trend-800x480` | `hydro-ui-review-air/renders/trends-airquality-above-800x480.png` |
| Kiosk | `kiosk-alarms-800x480` | `hydro-ui-review-v5/dev-v5/artifacts/alarms-800x480.png` |
| Kiosk | `kiosk-profiles-800x480` | `hydro-ui-review-v5/dev-v5/artifacts/profiles-800x480.png` |
| Kiosk | `kiosk-calibration-800x480` | `hydro-ui-review-v5/dev-v5/artifacts/calibration-800x480.png` |
| Chart | `chart-daily-environment` (R01) | `reports-catalog/img/r01_daily_environment.png` |
| Chart | `chart-temp-heatmap` (R04) | `reports-catalog/img/r04_temp_heatmap.png` |
| Chart | `chart-vpd` (R06) | `reports-catalog/img/r06_vpd.png` |
| Chart | `chart-relay-timeline` (R14) | `reports-catalog/img/r14_relay_timeline.png` |
| Chart | `chart-schedule-adherence` (R15) | `reports-catalog/img/r15_schedule_adherence.png` |
| Chart | `chart-energy` (R17) | `reports-catalog/img/r17_energy.png` |
| Chart | `chart-yield` (R29) | `reports-catalog/img/r29_yield_vs_environment.png` |
| Chart | `chart-botrytis` (R30) | `reports-catalog/img/r30_botrytis.png` |

Every file was checked by eye and with OCR before copying. **Skipped candidates:**
- `hydro-ui-review-connection/renders/controls-connected-1280x800.png`: shows the relay controller model name that the wording rules exclude.
- `hydro-ui-review-desktop/renders/desktop-system-1280x800.png`: shows excluded hardware names and private LAN addresses.
- `hydro-ui-review-video/renders/desktop-timelapse-1280x800.png` and `desktop-video-live-1280x800.png`, plus `kiosk-video-800x480.png`: zone labels use an excluded word.
- `hydro-ui-review-v5/dev-v5/artifacts/system-800x480.png`: shows a private LAN address and an excluded zone label.
- Report charts `r18_alarm_log`, `r21_device_uptime`, `r22_rssi`: excluded zone labels. `r35_camera_timeline` is clean but visually repetitive (near-identical bars), so it was left out.

All 36 report-catalog charts are rendered on a **light** background; no dark-rendered versions exist. They are shown unaltered (no recolouring or inversion) inside the thin dark bezel, with `SAMPLE DATASET` tags. The charts themselves carry the catalog's own "EXAMPLE DATA" and "Simulated example data" marks.

Sizes: PNG files are losslessly optimised; WebP is quality 85. `site/public/screenshots/` holds 27 × (PNG + WebP).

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
