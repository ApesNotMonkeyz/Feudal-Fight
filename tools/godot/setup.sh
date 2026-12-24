#!/usr/bin/env bash
# Installs the pinned Godot editor, matching export templates and gdUnit4.
# Safe to run again: anything already installed at the pinned version is kept.
#
# Usage: tools/godot/setup.sh [--platforms web,windows,linux] [--no-templates]
#   --platforms     export templates to install (default: web,windows)
#   --no-templates  editor and gdUnit4 only
#
# Environment:
#   GODOT_HOME  where the editor goes (default: ~/.local/share/godot-pinned)
#   GODOT_BIN_DIR  where the `godot` command is linked (default: ~/.local/bin)
#
# Needs bash, curl, git, unzip and sha512sum. Linux x86_64 only.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
# shellcheck source=versions.env
source "$ROOT/tools/godot/versions.env"

PLATFORMS="web,windows"
while [ $# -gt 0 ]; do
  case "$1" in
    --platforms) [ $# -ge 2 ] || { echo "setup: --platforms needs a value" >&2; exit 2; }
                 PLATFORMS="$2"; shift 2 ;;
    --no-templates) PLATFORMS=""; shift ;;
    -h|--help) sed -n '2,/^set -/p' "$0" | sed '$d; s/^# \{0,1\}//'; exit 0 ;;
    *) echo "setup: unknown argument: $1 (try --help)" >&2; exit 2 ;;
  esac
done

log() { echo "[setup] $*"; }
die() { echo "[setup] ERROR: $*" >&2; exit 1; }

[ "$(uname -s)-$(uname -m)" = "Linux-x86_64" ] || die "this script supports Linux x86_64 only, found $(uname -s) $(uname -m)"
for tool in curl git unzip sha512sum; do
  command -v "$tool" >/dev/null || die "missing tool: $tool"
done

GODOT_HOME="${GODOT_HOME:-$HOME/.local/share/godot-pinned}"
GODOT_BIN_DIR="${GODOT_BIN_DIR:-$HOME/.local/bin}"
RELEASE="$GODOT_VERSION-$GODOT_STATUS"
EDITOR_DIR="$GODOT_HOME/$RELEASE"
EDITOR="$EDITOR_DIR/godot"
# Godot looks for templates here; the folder name must match the version.
TEMPLATE_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/godot/export_templates/$GODOT_VERSION.$GODOT_STATUS"
BASE_URL="https://github.com/godotengine/godot-builds/releases/download/$RELEASE"

TMP="$(mktemp -d)"
trap 'rm -r "$TMP"' EXIT

# download FILE SHA512 — saves to $TMP/FILE and stops on a checksum mismatch.
download() {
  local file="$1" sha="$2"
  log "downloading $file"
  curl --fail --location --silent --show-error --retry 4 --retry-delay 2 \
    --connect-timeout 20 --max-time 900 --output "$TMP/$file" "$BASE_URL/$file" \
    || die "could not download $BASE_URL/$file. If this says 403, see docs/cloud-development.md, 'Network'."
  echo "$sha  $TMP/$file" | sha512sum --check --quiet - \
    || die "checksum mismatch for $file: the download is not the pinned release"
}

# --- editor ------------------------------------------------------------------
installed_id() { "$EDITOR" --headless --version 2>/dev/null | tail -n 1 || true; }
if [ -x "$EDITOR" ] && [ "$(installed_id)" = "$GODOT_BUILD_ID" ]; then
  log "editor $GODOT_BUILD_ID already installed"
else
  file="Godot_v${RELEASE}_linux.x86_64.zip"
  download "$file" "$GODOT_EDITOR_SHA512"
  unzip -q "$TMP/$file" -d "$TMP/editor"
  mkdir -p "$EDITOR_DIR"
  mv "$TMP/editor/Godot_v${RELEASE}_linux.x86_64" "$EDITOR"
  chmod +x "$EDITOR"
  [ "$(installed_id)" = "$GODOT_BUILD_ID" ] \
    || die "installed editor reports '$(installed_id)', expected '$GODOT_BUILD_ID'"
fi
mkdir -p "$GODOT_BIN_DIR"
ln -sf "$EDITOR" "$GODOT_BIN_DIR/godot"

# --- export templates --------------------------------------------------------
# The archive is 1.3 GB for all platforms; only the requested ones are kept.
wanted=()
IFS=',' read -r -a platform_list <<< "$PLATFORMS"
for platform in "${platform_list[@]}"; do
  case "$platform" in
    web) wanted+=(web_nothreads_debug.zip web_nothreads_release.zip web_debug.zip web_release.zip) ;;
    windows) wanted+=(windows_debug_x86_64.exe windows_debug_x86_64_console.exe
                      windows_release_x86_64.exe windows_release_x86_64_console.exe) ;;
    linux) wanted+=(linux_debug.x86_64 linux_release.x86_64) ;;
    *) die "unknown platform: $platform (web, windows or linux)" ;;
  esac
done
missing=()
for file in "${wanted[@]}"; do
  [ -s "$TEMPLATE_DIR/$file" ] || missing+=("templates/$file")
done
if [ ${#wanted[@]} -eq 0 ]; then
  log "export templates skipped"
elif [ ${#missing[@]} -eq 0 ]; then
  log "export templates for $PLATFORMS already installed"
else
  file="Godot_v${RELEASE}_export_templates.tpz"
  download "$file" "$GODOT_TEMPLATES_SHA512"
  unzip -q "$TMP/$file" templates/version.txt "${missing[@]}" -d "$TMP"
  [ "$(cat "$TMP/templates/version.txt")" = "$GODOT_VERSION.$GODOT_STATUS" ] \
    || die "export templates are for $(cat "$TMP/templates/version.txt"), not $GODOT_VERSION.$GODOT_STATUS"
  mkdir -p "$TEMPLATE_DIR"
  mv -f "$TMP"/templates/* "$TEMPLATE_DIR/"
fi

# --- gdUnit4 -----------------------------------------------------------------
ADDON="$ROOT/addons/gdUnit4"
STAMP="$ADDON/.pinned-commit"
if [ "$(cat "$STAMP" 2>/dev/null || true)" = "$GDUNIT4_COMMIT" ]; then
  log "gdUnit4 $GDUNIT4_VERSION already installed"
else
  log "fetching gdUnit4 $GDUNIT4_VERSION"
  git init --quiet "$TMP/gdunit4"
  git -C "$TMP/gdunit4" fetch --quiet --depth 1 \
    https://github.com/godot-gdunit-labs/gdUnit4 "$GDUNIT4_COMMIT" \
    || die "could not fetch gdUnit4 commit $GDUNIT4_COMMIT"
  # Git checks the content against the commit hash. gdUnit4's own tests stay out.
  mkdir -p "$TMP/addon"
  git -C "$TMP/gdunit4" archive FETCH_HEAD addons/gdUnit4 | tar -x -C "$TMP/addon"
  [ ! -d "$TMP/addon/addons/gdUnit4/test" ] || rm -r "$TMP/addon/addons/gdUnit4/test"
  [ ! -d "$ADDON" ] || rm -r "$ADDON"
  mkdir -p "$ROOT/addons"
  mv "$TMP/addon/addons/gdUnit4" "$ADDON"
  echo "$GDUNIT4_COMMIT" > "$STAMP"
fi

log "ready: $("$EDITOR" --headless --version | tail -n 1) at $GODOT_BIN_DIR/godot"
case ":$PATH:" in
  *":$GODOT_BIN_DIR:"*) ;;
  *) log "note: add $GODOT_BIN_DIR to PATH to use the 'godot' command" ;;
esac
