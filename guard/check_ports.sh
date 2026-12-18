#!/usr/bin/env bash
# check_ports.sh - guard dog check 2: finds listening ports that are not in the baseline.
# Usage: ./check_ports.sh save     (store today's open ports as "normal")
#        ./check_ports.sh          (print one line for each NEW open port)
set -euo pipefail

# ---------- settings (change them here only) ----------
HERE=$(cd "$(dirname "$0")" && pwd)    # the full path of the folder this script lives in
BASELINE_DIR="$HERE/../data/baseline"  # the baseline lives in the shared data folder
BASELINE="$BASELINE_DIR/ports.txt"     # the saved list of normal ports
MAX_PORT=32767                         # ignore ports above this: Linux uses them for short-lived connections    # the saved list of normal ports
# -------------------------------------------------------

# Prints every listening port as "protocol/port", for example tcp/22, without duplicates.
list_ports() { ss -tuln | awk -v max="$MAX_PORT" 'NR>1 {n=split($5,a,":"); if (a[n] <= max) print $1 "/" a[n]}' | sort -u
    }

# Mode "save": remember the ports that are open right now as normal.
if [ "${1:-}" = "save" ]; then
    mkdir -p "$BASELINE_DIR"
    list_ports > "$BASELINE"
    echo "baseline saved: $(wc -l < "$BASELINE") ports"
    exit 0
fi

# Without a baseline we cannot compare, so stop with a clear message.
[ -f "$BASELINE" ] || { echo "no baseline yet: run ./check_ports.sh save first"; exit 1; }

# Check every open port: if it is not in the baseline, report it.
while read -r port; do
    if ! grep -qx "$port" "$BASELINE"; then
        echo "new listening port: $port"
    fi
done < <(list_ports)
