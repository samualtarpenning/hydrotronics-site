# Hydrotronics Brand Guidelines

Version 1.0 · December 2026 · hydrotronicspro.com

## 1. The mark

The Hydrotronics mark is a precision-cut droplet whose contour is drawn as one continuous tangent-smooth curve. A single diagonal negative-space channel cuts through its body. The channel reads two ways: as a measured flow of water, and as the midrib of a leaf. There are no clip-art sprouts, leaves or busy gradients.

- Geometry: `viewBox="0 0 64 64"`. The droplet runs from the apex at y=4 to the base at y=60, with a radius-21 bowl.
- Channel: −34°, 5 units wide, 31 units long. It stays inside the contour, so the silhouette is never broken. The channel is transparent, so it takes on whatever surface sits behind it.
- Primary fill: a subtle precision gradient from Hydro Blue `#2E8BFF` (top-left) to Telemetry Teal `#26D0B5` (bottom-right).

| File | Use |
|---|---|
| `hydrotronics-mark.svg` | Primary gradient mark |
| `hydrotronics-mark-blue.svg` | Solid Hydro Blue mark, for small UI or single-colour contexts |
| `hydrotronics-mark-mono-light.svg` | `#F5F7FA`, for dark backgrounds, print and engraving |
| `hydrotronics-mark-mono-dark.svg` | `#0A0C10`, for light backgrounds |
| `hydrotronics-lockup-horizontal-dark.svg` | Gradient mark + `#F5F7FA` wordmark, for dark surfaces |
| `hydrotronics-lockup-horizontal-light.svg` | Mono-dark mark + `#0A0C10` wordmark, for light surfaces |
| `hydrotronics-lockup-horizontal-mono-light.svg` | All `#F5F7FA` |
| `hydrotronics-lockup-stacked-dark.svg` / `-light.svg` | Stacked lockups |
| `favicon.svg` | Mark on a rounded obsidian tile (`#0A0C10`, rx 14) |
| `mark-512.png`, `mark-192.png` | Transparent PNG exports of the primary mark |
| `lockup-dark-1600.png` | Horizontal lockup on Void, 1600×360 |
| `brand-sheet-1280x800.png` | Overview sheet |

The wordmark is **HYDROTRONICS** in all caps. It is set in Inter at weight 720 with +0.085 em tracking, and converted to outlines, so the SVG files need no font installed. Its cap height is 30/64 of the mark height in the horizontal lockup and 22/64 in the stacked lockup.

## 2. Clearspace and minimum sizes

- Clearspace on every side is **x**, where x = ½ of the mark height. Keep headlines, rules and image edges outside it.
- Minimum mark size: **16 px** on screen (favicon) and 6 mm in print. The nav uses 28 px.
- Minimum horizontal lockup width: **96 px**.

## 3. Don'ts

- Don't recolour the mark outside the palette above, add outlines, shadows or glows, or rotate it.
- Don't stretch it or change the channel angle.
- Don't place the gradient mark on busy photography without a dark scrim. Use the mono-light mark instead.
- Don't set the wordmark in another typeface or change its tracking.

## 4. Colour: Dark Obsidian

| Token | Hex | Role |
|---|---|---|
| Void canvas | `#07080A` | Page background |
| Deep surface | `#0D0F13` | Section bands, dialogs, mobile drawer |
| Elevated card | `#13161C` | Content cards, bento cells |
| Hover surface | `#1B1F27` | Hover and active pills |
| Hairline | `rgba(255,255,255,0.08)` | 1 px borders and dividers |
| Titanium White | `#F5F7FA` | Headlines and primary text |
| Muted Slate | `#929BAC` | Secondary text and labels |
| Hydro Blue | `#2E8BFF` | Primary accent, links, focus |
| Telemetry Teal | `#26D0B5` | Data and live-status accent |
| Signal Amber | `#F59F00` | Warnings and manual overrides only |
| Alert Coral | `#FF5C5C` | Conflicts and critical alarms only |

## 5. Glassmorphism verdict: "Restraint Glass"

Full-page frosted-glass cards, the 2021 look, are dated for an enterprise product. They lower chart and text legibility over video, and `backdrop-filter` is expensive on the GPU of embedded and low-power devices.

**Decision:** content cards, charts, specs and body copy sit on **solid anodized matte obsidian** surfaces. Subtle liquid glass is reserved for **the floating sticky navigation bar** and **small video-overlay HUD pills**:

```css
background: rgba(8, 10, 14, 0.68);
-webkit-backdrop-filter: blur(18px) saturate(140%);
backdrop-filter: blur(18px) saturate(140%);
border: 1px solid rgba(255, 255, 255, 0.08);
```

The mobile menu drawer is solid `#0D0F13` so the hero headline never shows through it.

## 6. Typography

- Display and UI: Inter, falling back to `-apple-system, "SF Pro Display", "Segoe UI", system-ui, sans-serif`. Headlines are bold with tight tracking (−0.03 to −0.045 em).
- Data, eyebrows and specs: `ui-monospace, "SF Mono", "JetBrains Mono", monospace` with tabular numerals.
