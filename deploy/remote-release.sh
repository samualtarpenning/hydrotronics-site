#!/usr/bin/env bash
# Run on the origin as the SSH deploy user. No sudo required after install-nginx.sh.
# Usage: remote-release.sh <tarball> <git-sha>
set -euo pipefail

TARBALL="${1:?tarball path required}"
SHA="${2:?git sha required}"
LIVE="/var/www/hydrotronics"
BACKUP="/var/www/hydrotronics-backup"
STAGE="/var/www/hydrotronics-staging/${SHA}"
HOST_HEADER="hydrotronicspro.com"
ORIGIN="http://127.0.0.1"

if [[ ! -f "$TARBALL" ]]; then
  echo "Tarball not found: $TARBALL" >&2
  exit 1
fi

if [[ ! -d "$LIVE" ]]; then
  echo "Live directory $LIVE is missing. Run deploy/install-nginx.sh first." >&2
  exit 1
fi

if [[ ! -w "$LIVE" ]]; then
  echo "Live directory $LIVE is not writable by $(id -un). Re-run install-nginx.sh with DEPLOY_USER set." >&2
  exit 1
fi

mkdir -p "$STAGE" "$BACKUP" "$(dirname "$STAGE")"
find "$STAGE" -mindepth 1 -delete
tar -xzf "$TARBALL" -C "$STAGE"

if [[ ! -f "$STAGE/index.html" ]]; then
  echo "Staged release is missing index.html" >&2
  exit 1
fi

# Keep the previous live tree so a bad release can be restored without sudo.
if [[ -n "$(find "$LIVE" -mindepth 1 -print -quit)" ]]; then
  find "$BACKUP" -mindepth 1 -delete
  rsync -a --delete "$LIVE"/ "$BACKUP"/
fi

# Atomic-enough publish: delay file replacements, then drop removed files.
rsync -a --delete --delay-updates \
  --chmod=Du=rwx,Dg=rx,Do=rx,Fu=rw,Fg=r,Fo=r \
  "$STAGE"/ "$LIVE"/

echo "Published ${SHA} to ${LIVE}"

header_value() {
  local url="$1"
  local name="$2"
  shift 2
  curl -sS -D - -o /dev/null "$@" -H "Host: ${HOST_HEADER}" "$url" \
    | tr -d '\r' \
    | grep -i "^${name}:" \
    | head -n 1 \
    | cut -d' ' -f2-
}

status_code() {
  local url="$1"
  shift
  curl -sS -o /dev/null -w '%{http_code}' "$@" -H "Host: ${HOST_HEADER}" "$url"
}

echo
echo "== Local nginx smoke test (${ORIGIN}, Host: ${HOST_HEADER}) =="

ROOT_CODE="$(status_code "${ORIGIN}/")"
echo "GET / -> ${ROOT_CODE}"
if [[ "$ROOT_CODE" != "200" ]]; then
  echo "Smoke test failed: / returned ${ROOT_CODE}" >&2
  exit 1
fi

INDEX_CACHE="$(header_value "${ORIGIN}/index.html" "Cache-Control")"
echo "GET /index.html Cache-Control: ${INDEX_CACHE}"
if [[ "$INDEX_CACHE" != *"no-cache"* ]]; then
  echo "Smoke test failed: index.html Cache-Control is '${INDEX_CACHE}'" >&2
  exit 1
fi

JS_PATH="$(find "$LIVE/assets" -type f -name '*.js' | head -n 1 || true)"
if [[ -z "$JS_PATH" ]]; then
  echo "Smoke test failed: no hashed JS file under ${LIVE}/assets" >&2
  exit 1
fi
JS_URL="${ORIGIN}/assets/$(basename "$JS_PATH")"
JS_CACHE="$(header_value "$JS_URL" "Cache-Control")"
echo "GET /assets/$(basename "$JS_PATH") Cache-Control: ${JS_CACHE}"
if [[ "$JS_CACHE" != *"immutable"* ]]; then
  echo "Smoke test failed: hashed JS Cache-Control is '${JS_CACHE}'" >&2
  exit 1
fi

RANGE_CODE="$(status_code "${ORIGIN}/video/hero-growhouse.mp4" -H "Range: bytes=0-99")"
echo "GET /video/hero-growhouse.mp4 Range bytes=0-99 -> ${RANGE_CODE}"
if [[ "$RANGE_CODE" != "206" ]]; then
  echo "Smoke test failed: expected 206 Partial Content, got ${RANGE_CODE}" >&2
  exit 1
fi

EXPLAINER_RANGE_CODE="$(status_code "${ORIGIN}/video/system-explainer.mp4" -H "Range: bytes=0-99")"
echo "GET /video/system-explainer.mp4 Range bytes=0-99 -> ${EXPLAINER_RANGE_CODE}"
if [[ "$EXPLAINER_RANGE_CODE" != "206" ]]; then
  echo "Smoke test failed: expected 206 Partial Content for system-explainer.mp4, got ${EXPLAINER_RANGE_CODE}" >&2
  exit 1
fi

OG_CODE="$(status_code "${ORIGIN}/og-image.png")"
OG_TYPE="$(header_value "${ORIGIN}/og-image.png" "Content-Type")"
echo "GET /og-image.png -> ${OG_CODE} (${OG_TYPE})"
if [[ "$OG_CODE" != "200" || "$OG_TYPE" != image/png* ]]; then
  echo "Smoke test failed: /og-image.png returned ${OG_CODE} ${OG_TYPE}" >&2
  exit 1
fi

MANIFEST_CODE="$(status_code "${ORIGIN}/site.webmanifest")"
MANIFEST_TYPE="$(header_value "${ORIGIN}/site.webmanifest" "Content-Type")"
echo "GET /site.webmanifest -> ${MANIFEST_CODE} (${MANIFEST_TYPE})"
if [[ "$MANIFEST_CODE" != "200" ]]; then
  echo "Smoke test failed: /site.webmanifest returned ${MANIFEST_CODE}" >&2
  exit 1
fi
if [[ "$MANIFEST_TYPE" != *json* ]]; then
  echo "Smoke test failed: /site.webmanifest Content-Type is '${MANIFEST_TYPE}'" >&2
  exit 1
fi

VTT_CODE="$(status_code "${ORIGIN}/video/system-explainer.vtt")"
VTT_TYPE="$(header_value "${ORIGIN}/video/system-explainer.vtt" "Content-Type")"
echo "GET /video/system-explainer.vtt -> ${VTT_CODE} (${VTT_TYPE})"
if [[ "$VTT_CODE" != "200" ]]; then
  echo "Smoke test failed: /video/system-explainer.vtt returned ${VTT_CODE}" >&2
  exit 1
fi
if [[ "$VTT_TYPE" != text/vtt* ]]; then
  echo "Smoke test failed: /video/system-explainer.vtt Content-Type is '${VTT_TYPE}' (expected text/vtt)." >&2
  echo "Re-run: sudo DEPLOY_USER=<deploy-user> bash deploy/install-nginx.sh so the .vtt location is installed." >&2
  exit 1
fi

echo "Local smoke test passed."

# Staging tarball is removed by the caller; drop the extracted tree here.
rm -rf "$STAGE"
