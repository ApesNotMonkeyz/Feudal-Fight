#!/usr/bin/env bash
# Runs the project's checks. CI and cloud sessions use this same script.
#
# Usage: tools/ci/check.sh [STAGE...]
#   import    import the project and its resources
#   validate  parse every script, load every scene and resource
#   test      run the gdUnit4 suites under tests/
#   smoke     start the main scene headless and wait for its marker
#   web       export for browsers and start the export in headless Chrome
#   windows   export for Windows and check the file (it cannot run on Linux)
# With no stage: import validate test smoke web. The first failure stops the run.
#
# Logs go to build/logs/STAGE.log, test reports to reports/.
# Run tools/godot/setup.sh first.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 1
# shellcheck source=../godot/versions.env
source tools/godot/versions.env

LOGS=build/logs
MARKER=BOOT_OK
GODOT="${GODOT:-godot}"
command -v "$GODOT" >/dev/null || GODOT="${GODOT_BIN_DIR:-$HOME/.local/bin}/godot"

# Godot often exits 0 after an error, so its output is checked as well.
ERROR_LINES='^(SCRIPT ERROR|ERROR|USER ERROR|USER SCRIPT ERROR|Parse Error|INVALID)\b'

# annotate MESSAGE: an error in the log, and on the GitHub run page in CI.
annotate() {
  if [ "${GITHUB_ACTIONS:-}" = true ]; then echo "::error title=Check failed::$1"; else echo "ERROR: $1" >&2; fi
}
fail() { annotate "$STAGE: $1"; return 1; }

# run SECONDS COMMAND...: logs the output and returns the command's exit code.
run() {
  local limit="$1"; shift
  timeout --kill-after=10 "$limit" "$@" 2>&1 | sed -u 's/\x1b\[[0-9;]*m//g' | tee -a "$LOG"
  local code=${PIPESTATUS[0]}
  [ "$code" -ne 124 ] || echo "Timed out after $limit seconds" | tee -a "$LOG"
  return "$code"
}

# no_errors: fails when the stage's log holds a Godot error line.
no_errors() {
  local first
  first="$(grep -m 1 -E "$ERROR_LINES" "$LOG")" || return 0
  fail "$first"
}

stage_import() {
  run 300 "$GODOT" --headless --path . --import || fail "import exited with an error" || return 1
  no_errors
}

stage_validate() {
  run 120 "$GODOT" --headless --path . -s res://tools/ci/validate_project.gd
  local code=$?
  no_errors || return 1
  [ "$code" -eq 0 ] || fail "validation exited with code $code"
}

stage_test() {
  [ ! -d reports ] || rm -r reports
  mkdir -p reports && touch reports/.gdignore
  # --remote-debug keeps a script error from opening an interactive debugger.
  run 300 "$GODOT" --headless --path . -s -d --remote-debug tcp://127.0.0.1:0 \
    res://addons/gdUnit4/bin/GdUnitCmdTool.gd -a res://tests --ignoreHeadlessMode
  case $? in
    0) ;;
    100) fail "failed: $(grep -oE '\w+\.gd > \w+ FAILED' "$LOG" | sed 's/ FAILED$//' | sort -u | paste -sd ',' -)" ; return 1 ;;
    101) fail "a test left nodes behind (orphans)" ; return 1 ;;
    105) fail "a test script does not parse" ; return 1 ;;
    *) fail "the test runner did not finish" ; return 1 ;;
  esac
  # gdUnit4 also exits 0 when it finds no tests.
  grep -q '<testcase ' reports/*/results.xml 2>/dev/null || fail "no tests were run"
}

stage_smoke() {
  run 60 "$GODOT" --headless --path . --quit-after 120 || fail "the game exited with an error" || return 1
  no_errors || return 1
  grep -q "^$MARKER godot=$GODOT_VERSION renderer=gl_compatibility " "$LOG" \
    || fail "the main scene did not print '$MARKER' with Godot $GODOT_VERSION and the Compatibility renderer"
}

# export_preset NAME FILE: a clean release export.
export_preset() {
  local dir; dir="$(dirname "$2")"
  [ ! -d "$dir" ] || rm -r "$dir"
  mkdir -p "$dir"
  run 300 "$GODOT" --headless --path . --export-release "$1" "$2" || fail "the $1 export failed" || return 1
  no_errors
}

stage_web() {
  export_preset Web build/web/index.html || return 1
  local file
  for file in index.html index.js index.wasm index.pck; do
    [ -s "build/web/$file" ] || fail "the export has no $file" || return 1
  done
  run 150 python3 tools/ci/check_web_boot.py build/web "$MARKER" || fail "the export did not start in a browser"
}

stage_windows() {
  export_preset "Windows Desktop" build/windows/feudal-fight.exe || return 1
  [ "$(head -c 2 build/windows/feudal-fight.exe)" = MZ ] || fail "the export is not a Windows program"
}

summary() {
  echo "$1"
  [ -z "${GITHUB_STEP_SUMMARY:-}" ] || echo "$1" >> "$GITHUB_STEP_SUMMARY"
}

[ $# -gt 0 ] || set -- import validate test smoke web
for STAGE in "$@"; do
  declare -F "stage_$STAGE" >/dev/null || { echo "check: unknown stage: $STAGE" >&2; exit 2; }
done
installed="$("$GODOT" --headless --version 2>/dev/null | tail -n 1)"
if [ "$installed" != "$GODOT_BUILD_ID" ]; then
  STAGE=setup; fail "found Godot '$installed', expected '$GODOT_BUILD_ID'. Run tools/godot/setup.sh"
  exit 1
fi

# Keeps Godot from scanning the build output as project files.
mkdir -p "$LOGS" && touch build/.gdignore
for STAGE in "$@"; do
  LOG="$LOGS/$STAGE.log"; : > "$LOG"
  [ "${GITHUB_ACTIONS:-}" != true ] || echo "::group::$STAGE"
  started=$SECONDS
  "stage_$STAGE"; code=$?
  [ "${GITHUB_ACTIONS:-}" != true ] || echo "::endgroup::"
  if [ "$code" -ne 0 ]; then
    summary "❌ **$STAGE** failed. Log: \`$STAGE.log\` in the **logs** download below."
    exit 1
  fi
  summary "✅ **$STAGE** passed in $((SECONDS - started)) s"
done
