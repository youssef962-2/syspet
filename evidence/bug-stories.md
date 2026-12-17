# Bug stories

3 per team. For each: the real error (screenshot), what we thought, what it really was, the fix.

## 1. _title_ (member)
- **Error:** ![screenshot](stress-diary/...)
- **What we thought:**
- **What it really was:**
- **The fix:**

## The container measured the wrong disk (Raghad)
- **Error:** ![screenshot](stress-diary/raghad/2026-12-17-wrong-disk.png): in Docker, free disk was 951.1 GB / 0.5%, but Ubuntu said 948.3 GB / 0.8%.
- **What I thought:** a rounding problem in df or awk.
- **What it really was:** inside a container, `/` is Docker's own disk, not Ubuntu's. My 1 GB Hungry test was never seen, so Jojo could never get Hungry in Docker.
- **The fix:** `DISK_PATH="${DISK_PATH:-/}"` in collect.sh, and Docker mounts Ubuntu's disk read-only at /host with `DISK_PATH=/host`. Proof: in the container free went 948.3 → 947.3 with `fallocate -l 1G`.

