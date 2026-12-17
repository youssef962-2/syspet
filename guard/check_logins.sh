#!/usr/bin/env bash
# check_logins.sh - guard dog check 1: counts failed logins in the last few minutes.
# Usage: ./check_logins.sh [logfile]      (default: /var/log/auth.log)
set -euo pipefail

# ---------- settings (change them here only) ----------
LOG_FILE="${1:-/var/log/auth.log}"    # the log to read; the 1st argument overrides it
WINDOW_MIN=10                         # only count failures from the last 10 minutes
PATTERN="authentication failure"      # the text Linux writes for a wrong password
# -------------------------------------------------------

now=$(date +%s)                       # the current time, in seconds
since=$((now - WINDOW_MIN * 60))      # the oldest time we still care about
count=0                               # how many failures we found

# Read every matching line. The first word of each line is its timestamp.
while read -r stamp _; do
    t=$(date -d "$stamp" +%s 2>/dev/null) || continue   # timestamp -> seconds; skip if unreadable
    if [ "$t" -ge "$since" ]; then                      # is it recent enough?
        count=$((count + 1))                            # yes: count it
    fi
done < <(grep "$PATTERN" "$LOG_FILE" || true)

echo "failed logins in the last $WINDOW_MIN min: $count"
