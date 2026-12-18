#!/usr/bin/env bash
# predict.sh - the brain, step 1: moving averages and trends of the newest readings.
# Usage: ./predict.sh [history.csv]       (default: ../data/history.csv)
set -euo pipefail

# ---------- settings (change them here only) ----------
HERE=$(cd "$(dirname "$0")" && pwd)
HISTORY="${1:-$HERE/../data/history.csv}"   # the recorded readings (the collector writes it)
AVG_READINGS=12      # one average = 12 readings = 1 minute (the collector writes one every 5 s)
WINDOW_MIN=5         # the trend compares the newest minute with the minute 5 minutes ago
KEEP=130             # how many of the newest readings to look at (about 10 minutes)
# -------------------------------------------------------

# Take the header line plus the newest readings, and let awk do the maths.
{ head -n 1 "$HISTORY"; tail -n "$KEEP" "$HISTORY"; } | awk -F, \
    -v pw="$AVG_READINGS" -v win="$WINDOW_MIN" '

# The average of v[from] ... v[to].
function avg(v, from, to,    s, i) {
    for (i = from; i <= to; i++) s += v[i]
    return s / (to - from + 1)
}

NR == 1 { for (i = 1; i <= NF; i++) col[$i] = i; next }   # line 1: remember which column has which name

{                                                         # every other line is one reading
    n++                                                   # count the readings
    when = $col["timestamp"]                              # the time of the newest reading
    disk[n] = $col["disk_free_gb"]                        # keep the free disk of every reading
    cpu[n]  = $col["cpu_pct"]                             # keep the cpu of every reading
}

END {
    if (n < win * pw) { print "not enough readings yet (" n ")"; exit }
    old = n - win * pw + 1                                # the first reading of the minute 5 minutes ago
    disk_now = avg(disk, n - pw + 1, n)                   # average of the newest minute
    disk_old = avg(disk, old, old + pw - 1)               # average of the minute 5 minutes ago
    cpu_now  = avg(cpu,  n - pw + 1, n)
    cpu_old  = avg(cpu,  old, old + pw - 1)
    gap = win - 1                                         # minutes between the middles of the two averages
    printf "%s  disk %.2f GB (%.2f GB/min)  cpu %.2f%% (%.2f %%/min)\n", \
        when, disk_now, (disk_now - disk_old) / gap, cpu_now, (cpu_now - cpu_old) / gap
}'
