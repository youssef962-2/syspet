#!/usr/bin/env bash
# brain.sh - runs the brain again and again and tells the web page.
# Usage: ./brain.sh        (stop it with Ctrl+C)
set -euo pipefail

# ---------- settings (change them here only) ----------
HERE=$(cd "$(dirname "$0")" && pwd)    # the full path of the folder this script lives in
DATA_DIR="$HERE/../data"               # the shared folder
HISTORY="$DATA_DIR/history.csv"        # the readings the collector records
BRAIN_JSON="$DATA_DIR/brain.json"      # the file the web page reads
ALERTS_LOG="$DATA_DIR/alerts.log"      # one line is added when Jojo starts to worry
INTERVAL=5                             # seconds to wait between two rounds
HOLD_SEC=120                           # stay worried this long after the last warning
# -------------------------------------------------------

worried=no                             # are we worried right now?
last_warning=0                         # when the brain last saw trouble coming (seconds)
mood=happy                             # what we tell the page
minutes=0
reason="nothing to worry about"

mkdir -p "$DATA_DIR"                   # make sure the shared folder exists

while true; do
    now=$(date +%s)                    # the current time, in seconds

    if [ -f "$HISTORY" ]; then
        # predict.sh prints one line: mood|minutes|reason
        result=$("$HERE/predict.sh" "$HISTORY" || echo "happy|0|no data")
        IFS='|' read -r new_mood new_minutes new_reason <<< "$result"

        if [ "$new_mood" != "happy" ]; then
            mood=$new_mood             # remember the newest warning
            minutes=$new_minutes
            reason=$new_reason
            last_warning=$now
            if [ "$worried" = no ]; then   # a NEW worry: write one alert line
                worried=yes
                printf '%s,brain,Worried,%s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$reason" >> "$ALERTS_LOG"
            fi
        elif [ "$worried" = yes ] && [ $((now - last_warning)) -ge "$HOLD_SEC" ]; then
            worried=no                 # calm for long enough: stop worrying
            mood=happy
            minutes=0
            reason="nothing to worry about"
        fi
    fi

    printf '{"time":"%s","predicted_mood":"%s","in_minutes":%s,"reason":"%s"}\n' \
        "$(date '+%Y-%m-%d %H:%M:%S')" "$mood" "$minutes" "$reason" > "$BRAIN_JSON.tmp"
    mv "$BRAIN_JSON.tmp" "$BRAIN_JSON"     # swap in one step, so the page never reads half a file

    sleep "$INTERVAL"
done
