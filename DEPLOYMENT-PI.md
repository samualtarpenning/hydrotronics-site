# Deploying the Hydrotronics Website on the Server Raspberry Pi

The site is a fully static build (`site/dist/`). It has no server-side code, no runtime Node, and no external CDN, fonts or analytics. Any static file server on the Raspberry Pi can host it.

## 1. Build

Build on a development machine (or on the Pi if Node 20+ is installed):

```bash
cd site
npm ci            # or npm install
npm run build     # runs tsc --noEmit, then vite build -> site/dist
```

Copy the output to the Pi, for example from Windows PowerShell:

```powershell
scp -r .\dist\* pi@<server-ip>:/tmp/hydrotronics-site/
ssh pi@<server-ip> "sudo mkdir -p /var/www/hydrotronics && sudo rsync -a --delete /tmp/hydrotronics-site/ /var/www/hydrotronics/"
```

## 2. Size budget

| Part | Size |
|---|---|
| `dist/` total | 24,943,827 bytes (23.788 MiB, 24.944 MB), v3 handoff |
| JS `assets/index-*.js` | 220,178 bytes (70.02 kB gzip) |
| CSS `assets/index-*.css` | 55,803 bytes (11.66 kB gzip) |
| Screenshots (27 PNG + 27 WebP) | 4,073,894 bytes. Browsers load the WebP versions |
| Video, posters, and captions | 20,192,311 bytes |

Budget: keep `dist/` under 28 MB. A desktop first visit loads roughly the hero WebM (or MP4) plus about 0.3 MB of code and images. The irrigation video and the narrated system explainer are `preload="metadata"` and load as they near the viewport. Mobile loads the 1280 px MP4 variants.

## 3. nginx (recommended)

```nginx
server {
    listen 80;
    server_name hydrotronicspro.com www.hydrotronicspro.com;
    root /var/www/hydrotronics;
    index index.html;

    # Single-page app fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Hashed build assets never change: cache forever
    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # Captions: serve WebVTT as text/vtt
    location ~* \.vtt$ {
        default_type text/vtt;
        charset utf-8;
        add_header Cache-Control "public, max-age=86400";
    }

    # Media: long cache, byte-range requests for video seeking
    location ~* \.(mp4|webm|webp|png|jpg|jpeg|svg)$ {
        add_header Cache-Control "public, max-age=2592000";
        add_header Accept-Ranges bytes;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    gzip on;
    gzip_vary on;
    gzip_types text/css application/javascript image/svg+xml application/json;
    gzip_min_length 1024;

    # Optional Brotli (needs libnginx-mod-http-brotli-filter / -static)
    # brotli on;
    # brotli_static on;
    # brotli_types text/css application/javascript image/svg+xml;
}
```

Enable with `sudo ln -s /etc/nginx/sites-available/hydrotronics /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx`.

MIME types: nginx serves `.mp4` as `video/mp4`, `.webm` as `video/webm` and `.webp` as `image/webp` by default. Serve `.vtt` as `text/vtt`. Confirm with `curl -I http://localhost/video/hero-growhouse.webm` and `curl -I http://localhost/video/system-explainer.vtt`. After a config change, re-run `sudo DEPLOY_USER=<deploy-user> bash deploy/install-nginx.sh`.

## 4. Caddy (alternative, automatic Brotli/gzip and ranges)

```caddy
hydrotronicspro.com {
    root * /var/www/hydrotronics
    encode br gzip
    file_server
    try_files {path} /index.html
    @immutable path /assets/*
    header @immutable Cache-Control "public, max-age=31536000, immutable"
    @media path *.mp4 *.webm *.webp *.png *.jpg *.svg
    header @media Cache-Control "public, max-age=2592000"
    @vtt path *.vtt
    header @vtt Content-Type "text/vtt; charset=utf-8"
    header @vtt Cache-Control "public, max-age=86400"
}
```

Caddy supports HTTP range requests for static files by default.

## 5. ASP.NET Core static hosting (alongside the existing server)

```csharp
var siteRoot = new PhysicalFileProvider("/var/www/hydrotronics");
var contentTypes = new FileExtensionContentTypeProvider();
contentTypes.Mappings[".webm"] = "video/webm";
contentTypes.Mappings[".webp"] = "image/webp";
contentTypes.Mappings[".vtt"] = "text/vtt";

app.UseDefaultFiles(new DefaultFilesOptions { FileProvider = siteRoot });
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = siteRoot,
    ContentTypeProvider = contentTypes,
    OnPrepareResponse = ctx =>
    {
        var p = ctx.File.Name;
        var headers = ctx.Context.Response.Headers;
        headers.CacheControl = ctx.Context.Request.Path.StartsWithSegments("/assets")
            ? "public, max-age=31536000, immutable"
            : p == "index.html" ? "no-cache" : "public, max-age=2592000";
    }
});
app.MapFallbackToFile("index.html", new StaticFileOptions { FileProvider = siteRoot });
```

`UseStaticFiles` answers range requests (`Accept-Ranges: bytes`) automatically. Add `app.UseResponseCompression()` before static files for gzip/Brotli of CSS, JS and SVG. Don't compress MP4 or WebM; they are already compressed.

To serve the site at the root while the API lives under `/api`, map the fallback after the API routes.

## 6. Video and image fallbacks

- Hero: `<source src="/video/hero-growhouse.webm" type="video/webm">` then `<source src="/video/hero-growhouse.mp4" type="video/mp4">`, with `poster="/video/hero-growhouse-poster.jpg"`. On screens under 768 px the MP4 mobile variant is used.
- Irrigation: MP4 with a mobile variant and poster.
- System explainer: WebM then MP4 from 769 px up, mobile MP4 at 768 px and below, poster, and `/video/system-explainer.vtt` captions. The text track stays in `hidden` mode; a dedicated caption strip renders the active cue.
- Screenshots: `<picture>` with WebP, falling back to PNG.
- Hero and irrigation videos are muted, looping, `playsInline` and autoplaying. If autoplay is blocked, the poster stays visible. The explainer starts muted and can play voiceover after a user gesture.

## 7. Remote access

If the site should be reachable from outside the LAN, publish it through the same secure remote-access setup used for the desktop app. Keep the demo form endpoint on the same origin.

## 8. Demo form

The Request a Demo form validates on the client only. Before launch, connect the submit handler in `site/src/components/DemoDialog.tsx` (marked with a comment) to a backend endpoint or mail relay, and add spam protection.

## 9. Checklist

- [ ] `npm run build` passes with no TypeScript errors.
- [ ] `dist/` is under 28 MB.
- [ ] `index.html` returns `Cache-Control: no-cache`; hashed `/assets/*` return `immutable`.
- [ ] `curl -I -H "Range: bytes=0-99" http://<host>/video/hero-growhouse.mp4` returns `206 Partial Content`.
- [ ] `curl -I http://<host>/video/system-explainer.vtt` returns `Content-Type: text/vtt`.
- [ ] No external network requests in the browser dev tools (no CDN).
