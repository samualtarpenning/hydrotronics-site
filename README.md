# Hydrotronics marketing site

Static commercial website for [hydrotronicspro.com](https://hydrotronicspro.com). React 18, Vite 8, TypeScript 7, and plain CSS (`@layer`). No Tailwind and no external CDNs.

## Layout

| Path | Purpose |
|---|---|
| `site/` | Website source (`src/`, `public/`, Vite config) |
| `brand/` | Logo suite and `BRAND-GUIDELINES.md` |
| `DESIGN-SPEC-website.md` | Design tokens, motion, system explainer, software gallery, wording checklist |
| `DEPLOYMENT-PI.md` | Static hosting notes for nginx, Caddy, and ASP.NET Core |
| `deploy/` | nginx config, origin installer, Tunnel ingress example, pipeline setup |
| `scripts/check-site.sh` | Dist size, required files, banned-word, and shell syntax gate |
| `.github/workflows/` | Pull-request CI and `main` auto-deploy |

## Local development

Requires Node `^20.19.0 || >=22.12.0` (Vite 8). This repository was built with Node 22.

```bash
cd site
npm ci
npm run dev        # local Vite server
npm run build      # tsc --noEmit && vite build → site/dist
npm run preview    # preview the production build
```

Quality gate, after a production build:

```bash
bash scripts/check-site.sh
bash -n deploy/*.sh scripts/*.sh
```

## Measured `site/dist` size

v3 handoff built with Node v22.24.0, Vite 8.4.5, TypeScript 7.1.2. Zero TypeScript errors.

| Part | Size |
|---|---|
| `dist/` total | 24,943,827 bytes (23.788 MiB, 24.944 MB) |
| JS `assets/index-*.js` | 220,178 bytes (70.02 kB gzip) |
| CSS `assets/index-*.css` | 55,803 bytes (11.66 kB gzip) |
| Screenshots (27 PNG + 27 WebP) | 4,073,894 bytes |
| Video, posters, and captions | 20,192,311 bytes |

Budget: keep `dist/` under 28 MB. The previous 12 MB cap could not hold the narrated explainer exports plus the 27-screen gallery.

## CI/CD

- **CI** (`.github/workflows/ci.yml`) runs on pull requests and `workflow_dispatch`: `npm ci`, `npm run build`, `scripts/check-site.sh`, `bash -n`, and uploads `site/dist`.
- **Deploy** (`.github/workflows/deploy.yml`) runs on push to `main` and `workflow_dispatch`. It rebuilds, re-runs the quality gate, then publishes `site/dist` to `/var/www/hydrotronics` over SSH through Cloudflare Tunnel. If `SSH_HOST`, `SSH_USER`, or `SSH_PRIVATE_KEY` are missing, the job succeeds after a summary notice and skips the upload.

Origin setup, Tunnel ingress, Access service tokens, and the exact GitHub secrets are in [`deploy/SETUP-PIPELINE.md`](deploy/SETUP-PIPELINE.md). Manual static-hosting notes are in [`DEPLOYMENT-PI.md`](DEPLOYMENT-PI.md). Design details are in [`DESIGN-SPEC-website.md`](DESIGN-SPEC-website.md).

## Custom scope form

`site/src/components/DemoDialog.tsx` is the custom scope form. It validates on the client only, including the "What should we tailor?" chips. The submit handler still contains the commented backend integration hook. Do not invent an endpoint in this repository; wire the form when a real mail relay or API is chosen.
