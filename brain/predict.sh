#!/usr/bin/env bash
# predict.sh - the brain: looks at the newest readings and says which mood is coming.
# Usage: ./predict.sh [history.csv]       (default: ../data/history.csv)
# Prints one line:  mood|minutes|reason      (the mood is "happy" when nothing is coming)
set -euo pipefail

# ---------- settings (change them here only) ----------
HERE=$(cd "$(dirname "$0")" && pwd)
HISTORY="${1:-$HERE/../data/history.csv}"   # the recorded readings (the collector writes it)
AVG_READINGS=12      # one average = 12 readings = 1 minute (the collector writes one every 5 s)
WINDOW_MIN=5         # the trend compares the newest minute with the minute 5 minutes ago
HIGH_READINGS=120    # the "10-minute high" of the free disk = the best of the last 120 readings
KEEP=140             # how many of the newest readings to look at
HORIZON_MIN=30       # only warn about trouble that comes within 30 minutes
CPU_K=80             # Tired = cpu above CPU_K / threads (the team rule)
HUNGRY_DROP_GB=0.5   # Hungry = free disk this far below its 10-minute high (the team rule)
THREADS_DEFAULT=16   # only used when the file has no "threads" column (old recordings)
MIN_DISK_GB=0.03     # a disk trend slower than this (GB per minute) is ignored
MIN_CPU_PCT=0.1      # a cpu trend slower than this (% per minute) is ignored
# -------------------------------------------------------

# Take the header line plus the newest readings, and let awk do the maths.
{ head -n 1 "$HISTORY"; tail -n "$KEEP" "$HISTORY"; } | awk -F, \
    -v pw="$AVG_READINGS" -v win="$WINDOW_MIN" -v hist="$HIGH_READINGS" -v horizon="$HORIZON_MIN" \
    -v cpu_k="$CPU_K" -v hungry="$HUNGRY_DROP_GB" -v dthreads="$THREADS_DEFAULT" \
    -v min_gb="$MIN_DISK_GB" -v min_pct="$MIN_CPU_PCT" '

# The average of v[from] ... v[to].
function avg(v, from, to,    s, i) {
    for (i = from; i <= to; i++) s += v[i]
    return s / (to - from + 1)
}

# The biggest of v[from] ... v[to].
function biggest(v, from, to,    m, i) {
    m = v[from]
    for (i = from + 1; i <= to; i++) if (v[i] > m) m = v[i]
    return m
}

# Judged at reading j: in how many minutes will the free disk be 0.5 GB below its 10-minute high?
# Returns -1 when no trouble is coming.
function disk_minutes(j,    prev, old, from) {
    disk_now = avg(disk, j - pw + 1, j)                       # the newest minute
    prev     = avg(disk, j - 2 * pw + 1, j - pw)              # the minute before it
    old      = avg(disk, j - win * pw + 1, j - win * pw + pw) # the minute 5 minutes ago
    disk_rate = (old - disk_now) / gap                        # GB lost per minute
    from = j - hist + 1
    if (from < 1) from = 1
    disk_drop = biggest(disk, from, j) - disk_now             # how far below the 10-minute high
    if (disk_rate < min_gb || disk_now >= prev || disk_drop >= hungry) return -1
    return (hungry - disk_drop) / disk_rate
}

# Judged at reading j: in how many minutes will the cpu be above the Tired limit?
# Returns -1 when no trouble is coming.
function cpu_minutes(j,    prev, old) {
    cpu_now = avg(cpu, j - pw + 1, j)
    prev    = avg(cpu, j - 2 * pw + 1, j - pw)
    old     = avg(cpu, j - win * pw + 1, j - win * pw + pw)
    cpu_rate = (cpu_now - old) / gap                          # % gained per minute
    if (cpu_rate < min_pct || cpu_now <= prev || cpu_now >= tired) return -1
    return (tired - cpu_now) / cpu_rate
}

# Is the trouble predicted at EVERY reading of the last minute? A short spike never lasts that long.
function confirmed(kind,    j, t) {
    for (j = n - pw + 1; j <= n; j++) {
        t = (kind == "disk") ? disk_minutes(j) : cpu_minutes(j)
        if (t < 0 || t > horizon) return 0
    }
    return 1
}

NR == 1 { for (i = 1; i <= NF; i++) col[$i] = i; next }   # line 1: remember which column has which name

{                                                         # every other line is one reading
    n++
    disk[n] = $col["disk_free_gb"]
    cpu[n]  = $col["cpu_pct"]
    threads = ("threads" in col) ? $col["threads"] : dthreads
}

END {
    gap = win - 1                                         # minutes between the middles of the two averages
    if (n < win * pw + pw) { print "happy|0|not enough readings yet"; exit }
    tired = cpu_k / threads                               # the Tired limit for this laptop

    d = confirmed("disk") ? disk_minutes(n) : -1          # minutes until Hungry (or -1)
    c = confirmed("cpu")  ? cpu_minutes(n)  : -1          # minutes until Tired (or -1)

    if (d >= 0 && (c < 0 || d <= c)) {                    # Hungry comes first
        m = int(d + 0.5); if (m < 1) m = 1
        printf "hungry|%d|disk free drops %.2f GB/min (%.1f GB now) so Hungry in about %d min\n", m, disk_rate, disk_now, m
    } else if (c >= 0) {                                  # Tired comes first
        m = int(c + 0.5); if (m < 1) m = 1
        printf "tired|%d|cpu climbs %.2f %%/min (%.1f%% now) so Tired in about %d min\n", m, cpu_rate, cpu_now, m
    } else {
        print "happy|0|nothing to worry about"
    }
}'
