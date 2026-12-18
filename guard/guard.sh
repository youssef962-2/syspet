#!/usr/bin/env bash
# guard.sh - the guard dog: runs all checks again and again and tells the web page.
# Usage: sudo ./guard.sh        (stop it with Ctrl+C)
set -euo pipefail

# ---------- settings (change them here only) ----------
HERE=$(cd "$(dirname "$0")" && pwd)    # the full path of the folder this script lives in
DATA_DIR="$HERE/../data"               # the shared folder the web page reads
BASELINE_DIR="$DATA_DIR/baseline"      # where the checks keep "normal" (must match the checks)
GUARD_JSON="$DATA_DIR/guard.json"      # the file the web page reads
ALERTS_LOG="$DATA_DIR/alerts.log"      # one line is added when a new problem starts
CURRENT="$DATA_DIR/guard_now.txt"      # the problems found in this round
PREVIOUS="$DATA_DIR/guard_before.txt"  # the problems found in the round before
INTERVAL=3                             # seconds to wait between two rounds
CHECKS=(                               # the checks to run in every round
    "$HERE/check_logins.sh"
    "$HERE/check_ports.sh"
    "$HERE/check_files.sh"
)
# -------------------------------------------------------

event_count=0                          # how many new problems we have seen
last_event=0                           # when the last one started (seconds)

# Writes guard.json for the web page.
write_json() {
    if [ -s "$CURRENT" ]; then scared=true; else scared=false; fi   # any problem = scared

    list=""                            # builds "problem 1", "problem 2", ...
    sep=""
    while read -r line; do
        list="$list$sep\"$line\""
        sep=", "
    done < "$CURRENT"

    printf '{"updated":"%s","scared":%s,"last_event_epoch":%s,"event_count":%s,"findings":[%s]}\n' \
        "$(date +%Y-%m-%dT%H:%M:%S%:z)" "$scared" "$last_event" "$event_count" "$list" > "$GUARD_JSON.tmp"
    mv "$GUARD_JSON.tmp" "$GUARD_JSON"   # swap in one step, so the page never reads half a file
}

# First start: learn what is normal (the ports and files right now).
mkdir -p "$DATA_DIR"                   # make sure the shared folder exists
[ -f "$BASELINE_DIR/ports.txt" ] || "$HERE/check_ports.sh" save
[ -f "$BASELINE_DIR/files.txt" ] || "$HERE/check_files.sh" save

: > "$PREVIOUS"                        # at the start there is no "round before"

while true; do
    : > "$CURRENT"                     # empty the list of problems
    for check in "${CHECKS[@]}"; do
        "$check" >> "$CURRENT" 2>/dev/null || true   # add what each check prints
    done

    # Lines in this round that were NOT in the round before = new problems.
    new=$(grep -v -x -F -f "$PREVIOUS" "$CURRENT" || true)
    if [ -n "$new" ]; then
        event_count=$((event_count + 1))
        last_event=$(date +%s)
        while read -r line; do         # one alert line for each new problem
            printf '%s,guard,Scared,%s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$line" >> "$ALERTS_LOG"
        done <<< "$new"
    fi

    write_json
    cp "$CURRENT" "$PREVIOUS"          # this round becomes the "round before"
    sleep "$INTERVAL"
done
