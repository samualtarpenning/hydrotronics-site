#!/usr/bin/env bash
# Idempotent nginx setup for the Hydrotronics marketing site.
# Supports Debian, Ubuntu, and Raspberry Pi OS. Does not modify any API
# service listening on port 8080.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SITE_SRC="${ROOT}/deploy/nginx-hydrotronics.conf"
AVAILABLE="/etc/nginx/sites-available/hydrotronics"
ENABLED="/etc/nginx/sites-enabled/hydrotronics"
LIVE="/var/www/hydrotronics"
BACKUP="/var/www/hydrotronics-backup"
STAGING="/var/www/hydrotronics-staging"
RELEASES="/var/www/hydrotronics-releases"

if [[ "$(id -u)" -ne 0 ]]; then
  echo "Re-running with sudo..."
  exec sudo --preserve-env=DEPLOY_USER bash "$0" "$@"
fi

if [[ -f /etc/os-release ]]; then
  # shellcheck disable=SC1091
  . /etc/os-release
  case "${ID:-}:${ID_LIKE:-}" in
    debian:*|ubuntu:*|raspbian:*|*:debian*|*:ubuntu*) ;;
    *)
      echo "Warning: this script is written for Debian/Ubuntu/Raspberry Pi OS (detected ID=${ID:-unknown})." >&2
      ;;
  esac
fi

DEPLOY_USER="${DEPLOY_USER:-${SUDO_USER:-${USER:-root}}}"
if [[ "$DEPLOY_USER" == "root" ]]; then
  echo "Warning: DEPLOY_USER is root. Set DEPLOY_USER to the SSH deploy account so later deploys do not need sudo." >&2
fi

if ! id "$DEPLOY_USER" >/dev/null 2>&1; then
  echo "DEPLOY_USER '${DEPLOY_USER}' does not exist." >&2
  exit 1
fi

if ! getent group www-data >/dev/null 2>&1; then
  groupadd --system www-data
fi

if ! command -v nginx >/dev/null 2>&1; then
  echo "Installing nginx..."
  apt-get update
  DEBIAN_FRONTEND=noninteractive apt-get install -y nginx
else
  echo "nginx is already installed."
fi

if ! command -v rsync >/dev/null 2>&1; then
  apt-get update
  DEBIAN_FRONTEND=noninteractive apt-get install -y rsync
fi

# Ensure modern media MIME types exist on older nginx packages.
MIME_FILE="/etc/nginx/mime.types"
if [[ -f "$MIME_FILE" ]]; then
  python3 - "$MIME_FILE" <<'PY'
import pathlib, sys
path = pathlib.Path(sys.argv[1])
text = path.read_text()
changed = False
if " webm;" not in text and "\twebm;" not in text:
    text = text.rstrip()
    if text.endswith("}"):
        text = text[:-1] + "    video/webm                             webm;\n}\n"
        changed = True
if " webp;" not in text and "\twebp;" not in text:
    text = text.rstrip()
    if text.endswith("}"):
        text = text[:-1] + "    image/webp                             webp;\n}\n"
        changed = True
if changed:
    path.write_text(text)
PY
fi

install -d -o "$DEPLOY_USER" -g www-data -m 2775 "$LIVE" "$BACKUP" "$STAGING" "$RELEASES"

# Keep existing files readable by nginx after ownership changes.
chown -R "$DEPLOY_USER":www-data "$LIVE" "$BACKUP" "$STAGING" "$RELEASES"
find "$LIVE" "$BACKUP" "$STAGING" "$RELEASES" -type d -exec chmod 2775 {} +
find "$LIVE" "$BACKUP" "$STAGING" "$RELEASES" -type f -exec chmod 664 {} +

if [[ ! -f "$SITE_SRC" ]]; then
  echo "Missing ${SITE_SRC}" >&2
  exit 1
fi

install -m 644 "$SITE_SRC" "$AVAILABLE"

if [[ -L "$ENABLED" || -f "$ENABLED" ]]; then
  rm -f "$ENABLED"
fi
ln -s "$AVAILABLE" "$ENABLED"

# Warn if another enabled site claims the port 80 default_server. Do not edit it.
shopt -s nullglob
for enabled in /etc/nginx/sites-enabled/*; do
  base="$(basename "$enabled")"
  if [[ "$base" == "hydrotronics" ]]; then
    continue
  fi
  if grep -Eq 'listen[[:space:]]+(\[::\]:)?80[^;]*default_server' "$enabled"; then
    echo "Warning: ${enabled} claims port 80 default_server. hydrotronics does not take default_server; confirm server_name routing." >&2
  fi
done

# Leave the distro default site alone unless it would steal hydrotronicspro.com.
# Operators can disable it themselves if it is unused.

reload_nginx() {
  if command -v systemctl >/dev/null 2>&1 && systemctl is-system-running >/dev/null 2>&1; then
    systemctl enable nginx >/dev/null 2>&1 || true
    systemctl reload nginx || systemctl restart nginx
    return
  fi

  if pgrep -x nginx >/dev/null 2>&1; then
    nginx -s reload
  else
    nginx
  fi
}

if nginx -t; then
  reload_nginx
  echo "nginx configuration is valid and reloaded."
else
  echo "nginx -t failed; not reloading." >&2
  exit 1
fi

echo
echo "Setup complete."
echo "  Live root:     ${LIVE} (owner ${DEPLOY_USER}:www-data)"
echo "  Backup:        ${BACKUP}"
echo "  Staging:       ${STAGING}"
echo "  nginx site:    ${AVAILABLE}"
echo "  Deploy user:   ${DEPLOY_USER} (no sudo required for later rsync deploys)"
echo "  API on :8080 was not modified."
