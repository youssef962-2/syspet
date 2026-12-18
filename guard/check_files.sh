#!/usr/bin/env bash
# check_files.sh - guard dog check 3: finds watched files whose fingerprint changed.
# Usage: ./check_files.sh save     (store today's fingerprints as "normal")
#        ./check_files.sh          (print one line for each changed file)
set -euo pipefail

# ---------- settings (change them here only) ----------
HERE=$(cd "$(dirname "$0")" && pwd)    # the full path of the folder this script lives in
BASELINE_DIR="$HERE/../data/baseline"  # the baseline lives in the shared data folder
BASELINE="$BASELINE_DIR/files.txt"     # the saved fingerprints
WATCHED=(                              # the files the dog protects
    "/etc/passwd"
    "$HERE/watched/secret.txt"
)
# -------------------------------------------------------

# Mode "save": store a fingerprint (sha256) of every watched file.
if [ "${1:-}" = "save" ]; then
    mkdir -p "$BASELINE_DIR"           # make the folder if it is missing (a fresh clone has none)
    sha256sum "${WATCHED[@]}" > "$BASELINE"
    echo "baseline saved: ${#WATCHED[@]} files"
    exit 0
fi

# Without a baseline we cannot compare, so stop with a clear message.
[ -f "$BASELINE" ] || { echo "no baseline yet: run ./check_files.sh save first"; exit 1; }

# Check mode: sha256sum -c recomputes each fingerprint and prints "file: OK" or "file: FAILED".
# We keep only the FAILED lines and print one clean line for each.
sha256sum -c "$BASELINE" 2>/dev/null | awk -F': ' '/FAILED/ {print "changed file: " $1}' || true
