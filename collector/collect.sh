#!/usr/bin/env bash
# collect.sh - the senses of SysPet (owner: Raghad)
# Reads the computer's health and writes one line to history.csv.

set -euo pipefail

# ---- settings (all at the top) ----
N=5                                   # seconds between two lines
OUT="data/history.csv"                # where the history is written
DISK_PATH="/"                         # which disk df measures
HEADER="timestamp,epoch,cpu_pct,load1,mem_used_pct,disk_free_gb,disk_used_pct,net_rx_kbps,net_tx_kbps,temp_c,iowait_pct"

# ---- start ----
mkdir -p "$(dirname "$OUT")"          # make the data folder if it's missing

if [ ! -f "$OUT" ]; then              # if the CSV doesn't exist yet...
  echo "$HEADER" > "$OUT"             # ...create it with the header line
fi
