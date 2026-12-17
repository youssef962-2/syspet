#!/usr/bin/env bash
# collect.sh - the senses of SysPet (owner: Raghad)
# Reads the computer's health and writes one line to history.csv.

set -euo pipefail

# ---- settings (all at the top) ----
N=5                                   # seconds between two lines
OUT="data/history.csv"                # where the history is written
DISK_PATH="${DISK_PATH:-/}"           # which disk df measures (Docker sets it to /host)
HEADER="timestamp,epoch,cpu_pct,load1,mem_used_pct,disk_free_gb,disk_used_pct,net_rx_kbps,net_tx_kbps,temp_c,iowait_pct,threads"
ALERTS="data/alerts.log"              # shared with the guard dog: append only (>>)
THREADS=$(nproc)                      # this laptop's thread count (16 on mine)

# thresholds from my stress diary (DESIGN.md section B), scaled to THREADS
T_CPU=$(awk -v n="$THREADS" 'BEGIN { printf "%.1f", 80 / n }')     # Tired: ~1 core busy (5 on 16)
HUNGRY_DROP=0.5                       # Hungry: free GB this much below the start
WINDOW=600                            # Hungry: compare with the highest free GB of the last 10 minutes

T_IOWAIT=$(awk -v n="$THREADS" 'BEGIN { printf "%.1f", 160 / n }') # Feverish: ~1.6 threads waiting (10 on 16)
T_TEMP=80                             # Feverish (with sensor): temperature above this
STEADY=3                              # Tired/Feverish change after 3 readings in a row
# ---- start ----
mkdir -p "$(dirname "$OUT")"          # make the data folder if it's missing

if [ ! -f "$OUT" ]; then              # if the CSV doesn't exist yet...
  echo "$HEADER" > "$OUT"             # ...create it with the header line
fi

# ---- CPU % and iowait % (two readings of /proc/stat) ----
read_cpu_line() {
  # prints three numbers: total time, idle time, iowait time
  awk '/^cpu / {
    total = 0
    for (i = 2; i <= 9; i++) total += $i
    printf "%.0f %.0f %.0f\n", total, $5, $6
  }' /proc/stat
}

cpu_and_iowait() {
  local t1 i1 w1 t2 i2 w2
  read -r t1 i1 w1 <<< "$(read_cpu_line)"
  sleep 1
  read -r t2 i2 w2 <<< "$(read_cpu_line)"
  awk -v dt=$((t2 - t1)) -v di=$((i2 - i1)) -v dw=$((w2 - w1)) 'BEGIN {
    if (dt == 0) { print "0.0 0.0"; exit }
    printf "%.1f %.1f\n", 100 * (dt - di - dw) / dt, 100 * dw / dt
  }'
}

# ---- load average (1 minute) ----
read_load() {
  cut -d ' ' -f 1 /proc/loadavg
}

# ---- memory used % (/proc/meminfo) ----
read_mem() {
  awk '/^MemTotal:/ { t = $2 }
       /^MemAvailable:/ { a = $2 }
       END { printf "%.1f\n", 100 * (t - a) / t }' /proc/meminfo
}

# ---- disk free GB and used % (df) ----
read_disk() {
  df -Pk "$DISK_PATH" | awk 'NR == 2 {
    printf "%.1f %.1f\n", $4 / 1048576, 100 * $3 / ($3 + $4)
  }'
}

# ---- network KB/s received and sent (two readings of /proc/net/dev) ----
read_net_bytes() {
  # prints total bytes received and sent, all cards except lo
  awk 'NR > 2 {
    sub(/^ +/, "")
    split($0, f, /[: ]+/)
    if (f[1] != "lo") { rx += f[2]; tx += f[10] }
  } END { printf "%.0f %.0f\n", rx, tx }' /proc/net/dev
}

net_kbps() {
  local r1 s1 r2 s2
  read -r r1 s1 <<< "$(read_net_bytes)"
  sleep 1
  read -r r2 s2 <<< "$(read_net_bytes)"
  awk -v r=$((r2 - r1)) -v s=$((s2 - s1)) 'BEGIN {
    printf "%.1f %.1f\n", r / 1024, s / 1024
  }'
}

# ---- CPU temperature (empty if the machine has no sensor, like WSL) ----
read_temp() {
  local zone="/sys/class/thermal/thermal_zone0/temp"
  if [ -r "$zone" ]; then
    awk '{ printf "%.1f\n", $1 / 1000 }' "$zone"
  else
    echo ""
  fi
}
# ---- alerts: one line in alerts.log when a problem STARTS ----
above() {
  # true if $1 > $2 (awk, because bash can't compare decimals)
  awk -v a="$1" -v b="$2" 'BEGIN { exit !(a > b) }'
}

alert() {
  # $1 = mood, $2 = reason (no commas). Append only, never >.
  local line="$timestamp,senses,$1,$2"
  echo "ALERT: $line"
  printf '%s\n' "$line" >> "$ALERTS"
}

# steady STATE RUN NOW: a mood only changes after STEADY readings in a row
# disagree with it (stops on/off flapping). Prints the new state and run.
steady() {
  local state=$1 run=$2 now=$3
  if [ "$now" -ne "$state" ]; then run=$((run + 1)); else run=0; fi
  if [ "$run" -ge "$STEADY" ]; then state=$now; run=0; fi
  echo "$state $run"
}

was_tired=0; was_hungry=0; was_feverish=0   # nothing is wrong at the start
tired_on=0; tired_run=0; fever_on=0; fever_run=0

# ---- main loop: one line every N seconds ----
echo "SysPet senses: writing to $OUT every $N seconds (Ctrl+C to stop)"

while true; do
  epoch=$(date +%s)
  timestamp=$(date -d "@$epoch" '+%F %T')

  read -r cpu iowait <<< "$(cpu_and_iowait)"
  load=$(read_load)
  mem=$(read_mem)
  read -r disk_free disk_used <<< "$(read_disk)"
  read -r rx tx <<< "$(net_kbps)"
  temp=$(read_temp)

  printf '%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s\n' \
    "$timestamp" "$epoch" "$cpu" "$load" "$mem" "$disk_free" "$disk_used" \
    "$rx" "$tx" "$temp" "$iowait" "$THREADS" | tee -a "$OUT"

  # ---- is each mood true in THIS reading? 1 = yes, 0 = no ----
  # Hungry's reference: the highest free GB in the last WINDOW seconds of history.csv
  disk_top=$(tail -n $((WINDOW / N + 5)) "$OUT" | awk -F, -v since=$((epoch - WINDOW)) \
    '$2 + 0 >= since && $6 + 0 > top { top = $6 + 0 } END { printf "%.1f", top }')
  gap=$(awk -v s="$disk_top" -v f="$disk_free" 'BEGIN { printf "%.1f", s - f }')
  tired=0
  if above "$cpu" "$T_CPU"; then tired=1; fi

  hungry=0
  if above "$gap" "$HUNGRY_DROP"; then hungry=1; fi

  feverish=0
  if [ -n "$temp" ]; then
    if above "$temp" "$T_TEMP"; then feverish=1; fi
  elif above "$iowait" "$T_IOWAIT"; then
    feverish=1
  fi

  if [ -n "$temp" ]; then why="temp $temp C"; else why="iowait $iowait%"; fi

  # ---- Tired and Feverish only change after STEADY readings in a row ----
  read -r tired_on tired_run <<< "$(steady "$tired_on" "$tired_run" "$tired")"
  read -r fever_on fever_run <<< "$(steady "$fever_on" "$fever_run" "$feverish")"

  # ---- alert only when a mood STARTS (was 0, now 1) ----
  if [ "$tired_on" -eq 1 ] && [ "$was_tired" -eq 0 ]; then alert Tired "cpu $cpu% load $load"; fi
  if [ "$hungry" -eq 1 ] && [ "$was_hungry" -eq 0 ]; then alert Hungry "free disk $disk_free GB - $gap GB below the 10-min high"; fi
  if [ "$fever_on" -eq 1 ] && [ "$was_feverish" -eq 0 ]; then alert Feverish "$why"; fi
  was_tired=$tired_on; was_hungry=$hungry; was_feverish=$fever_on

  # measuring took about 2 seconds (two 1-second readings), so sleep the rest
  if [ "$N" -gt 2 ]; then
    sleep $((N - 2))
  fi
done
