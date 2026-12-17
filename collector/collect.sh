#!/usr/bin/env bash
# collect.sh - the senses of SysPet (owner: Raghad)
# Reads the computer's health and writes one line to history.csv.

set -euo pipefail

# ---- settings (all at the top) ----
N=5                                   # seconds between two lines
OUT="data/history.csv"                # where the history is written
DISK_PATH="${DISK_PATH:-/}"           # which disk df measures (Docker sets it to /host)
HEADER="timestamp,epoch,cpu_pct,load1,mem_used_pct,disk_free_gb,disk_used_pct,net_rx_kbps,net_tx_kbps,temp_c,iowait_pct"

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

  printf '%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s\n' \
    "$timestamp" "$epoch" "$cpu" "$load" "$mem" "$disk_free" "$disk_used" \
    "$rx" "$tx" "$temp" "$iowait" | tee -a "$OUT"

  # measuring took about 2 seconds (two 1-second readings), so sleep the rest
  if [ "$N" -gt 2 ]; then
    sleep $((N - 2))
  fi
done
