#!/usr/bin/env bash
# Quality gate for the Hydrotronics marketing site production build.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST="${ROOT}/site/dist"
MAX_BYTES=$((28 * 1024 * 1024))
FAIL=0

fail() {
  echo "FAIL: $*" >&2
  FAIL=1
}

bytes_of() {
  local total=0
  local f
  if [[ $# -eq 0 ]]; then
    echo 0
    return
  fi
  for f in "$@"; do
    if [[ -f "$f" ]]; then
      total=$((total + $(stat -c%s "$f")))
    fi
  done
  echo "$total"
}

human() {
  local n="$1"
  python3 - "$n" <<'PY'
import sys
n = int(sys.argv[1])
print(f"{n} bytes ({n / (1024 * 1024):.3f} MiB, {n / 1_000_000:.3f} MB)")
PY
}

echo "== Hydrotronics site quality check =="
echo "Repo root: ${ROOT}"

if [[ ! -d "$DIST" ]]; then
  echo "FAIL: ${DIST} does not exist. Run npm ci && npm run build in site/ first." >&2
  exit 1
fi

mapfile -t ALL_FILES < <(find "$DIST" -type f | sort)
TOTAL_BYTES="$(bytes_of "${ALL_FILES[@]}")"

mapfile -t JS_FILES < <(find "$DIST" -type f -name '*.js' | sort)
mapfile -t CSS_FILES < <(find "$DIST" -type f -name '*.css' | sort)
mapfile -t SHOT_FILES < <(find "$DIST/screenshots" -type f 2>/dev/null | sort)
mapfile -t VIDEO_FILES < <(find "$DIST/video" -type f 2>/dev/null | sort)

JS_BYTES="$(bytes_of "${JS_FILES[@]+"${JS_FILES[@]}"}")"
CSS_BYTES="$(bytes_of "${CSS_FILES[@]+"${CSS_FILES[@]}"}")"
SHOT_BYTES="$(bytes_of "${SHOT_FILES[@]+"${SHOT_FILES[@]}"}")"
VIDEO_BYTES="$(bytes_of "${VIDEO_FILES[@]+"${VIDEO_FILES[@]}"}")"

echo
echo "Measured site/dist sizes:"
echo "  total:       $(human "$TOTAL_BYTES")"
echo "  JS:          $(human "$JS_BYTES")"
echo "  CSS:         $(human "$CSS_BYTES")"
echo "  screenshots: $(human "$SHOT_BYTES")"
echo "  video:       $(human "$VIDEO_BYTES")"

if (( TOTAL_BYTES >= MAX_BYTES )); then
  fail "site/dist total ${TOTAL_BYTES} bytes is not under 28 MB (${MAX_BYTES} bytes)"
else
  echo "OK: site/dist is under 28 MB"
fi

require_file() {
  local rel="$1"
  if [[ ! -f "${DIST}/${rel}" ]]; then
    fail "missing required build output: site/dist/${rel}"
  fi
}

require_dir() {
  local rel="$1"
  if [[ ! -d "${DIST}/${rel}" ]]; then
    fail "missing required build directory: site/dist/${rel}"
  fi
}

echo
echo "Required build outputs:"
require_file "index.html"
require_file "favicon.svg"
require_file "favicon-32x32.png"
require_file "apple-touch-icon.png"
require_file "icon-192.png"
require_file "icon-512.png"
require_file "og-image.png"
require_file "site.webmanifest"
require_dir "assets"
require_file "video/hero-growhouse.mp4"
require_file "video/hero-growhouse.webm"
require_file "video/hero-growhouse-mobile.mp4"
require_file "video/facility-tracking.mp4"
require_file "video/facility-tracking-mobile.mp4"
require_file "video/system-explainer.mp4"
require_file "video/system-explainer.webm"
require_file "video/system-explainer-mobile.mp4"
require_file "video/system-explainer-poster.jpg"
require_file "video/system-explainer-poster.webp"
require_file "video/system-explainer.vtt"

SHOT_STEMS=(
  scheduling-canvas-1280x800
  scheduling-drag-1280x800
  console-create-rule-1280x800
  scheduling-presets-1280x800
  console-relay-pending-1280x800
  console-relay-timeout-1280x800
  reports-climate-1280x800
  reports-operations-1280x800
  vision-live-1280x800
  fleet-updates-1280x800
  console-updates-installing-1280x800
  console-updates-result-1280x800
  kiosk-home-800x480
  kiosk-controls-800x480
  kiosk-trends-800x480
  kiosk-air-trend-800x480
  kiosk-alarms-800x480
  kiosk-profiles-800x480
  kiosk-calibration-800x480
  chart-daily-environment
  chart-temp-heatmap
  chart-vpd
  chart-relay-timeline
  chart-schedule-adherence
  chart-energy
  chart-yield
  chart-botrytis
)
for stem in "${SHOT_STEMS[@]}"; do
  require_file "screenshots/${stem}.png"
  require_file "screenshots/${stem}.webp"
done

if (( FAIL == 0 )); then
  echo "OK: required files are present"
fi

echo
echo "Share metadata check:"
INDEX_HTML="${DIST}/index.html"
if [[ -f "$INDEX_HTML" ]]; then
  if grep -q 'property="og:image" content="https://hydrotronicspro.com/og-image.png"' "$INDEX_HTML"; then
    echo "OK: og:image points at https://hydrotronicspro.com/og-image.png"
  else
    fail "built index.html is missing og:image for https://hydrotronicspro.com/og-image.png"
  fi
  if grep -q 'name="twitter:image" content="https://hydrotronicspro.com/og-image.png"' "$INDEX_HTML"; then
    echo "OK: twitter:image points at https://hydrotronicspro.com/og-image.png"
  else
    fail "built index.html is missing twitter:image for https://hydrotronicspro.com/og-image.png"
  fi
  if grep -q 'rel="canonical" href="https://hydrotronicspro.com/"' "$INDEX_HTML"; then
    echo "OK: canonical URL is present"
  else
    fail "built index.html is missing canonical https://hydrotronicspro.com/"
  fi
fi

echo
echo "irrigation-macro media check:"
MACRO_HITS="$(find "${ROOT}/site/public" "${DIST}" -iname 'irrigation-macro*.mp4' 2>/dev/null || true)"
if [[ -n "$MACRO_HITS" ]]; then
  fail "found forbidden irrigation-macro*.mp4 files:"
  echo "$MACRO_HITS" >&2
else
  echo "OK: no irrigation-macro*.mp4 files in site/public or site/dist"
fi

echo
echo "Banned-word check (whole word, case-insensitive):"
BANNED_PATHS=(
  "${ROOT}/site/src"
  "${ROOT}/site/index.html"
  "${ROOT}/site/public"
  "${ROOT}/brand"
  "${ROOT}/DESIGN-SPEC-website.md"
)
BANNED_HITS="$(grep -RIiwE 'tent|SignalR|Cloudflare|ESP8266|Raspberry' "${BANNED_PATHS[@]}" || true)"
if [[ -n "$BANNED_HITS" ]]; then
  fail "banned whole-word matches found:"
  echo "$BANNED_HITS" >&2
else
  echo "OK: no banned whole-word matches in marketing sources"
fi

echo
echo "Shell syntax (bash -n):"
shopt -s nullglob
SCRIPTS=("${ROOT}/deploy/"*.sh "${ROOT}/scripts/"*.sh)
if (( ${#SCRIPTS[@]} == 0 )); then
  fail "no shell scripts found under deploy/ or scripts/"
else
  for script in "${SCRIPTS[@]}"; do
    if bash -n "$script"; then
      echo "OK: bash -n ${script#"$ROOT"/}"
    else
      fail "bash -n failed for ${script#"$ROOT"/}"
    fi
  done
fi

echo
if (( FAIL != 0 )); then
  echo "Quality check failed." >&2
  exit 1
fi
echo "Quality check passed."
