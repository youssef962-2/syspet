# Bug stories

3 per team. For each: the real error (screenshot), what we thought, what it really was, the fix.

## The guard dog crashed on a fresh clone (Nadeen)
- **Error:** ![screenshot](stress-diary/nadeen/2026-12-18-fresh-clone-crash.png): `check_ports.sh: line 19: .../guard/baseline/ports.txt: No such file or directory`. Youssef got it the first time he ran the guard dog on his laptop.
- **What I thought:** that it was fine, because it ran every time on my laptop.
- **What it really was:** the folder `guard/baseline/` only existed on my laptop. I had made it by hand while testing and it was never added to Git, so a fresh clone did not have it. The script saves its "normal" lists into that folder and `set -e` stopped it at the first save.
- **The fix:** the scripts now create the folder with `mkdir -p`, and the baseline moved to `data/baseline`, which is the shared volume in Docker (the container itself is read-only). Proof: a fresh clone of main before the fix (commit e5333f3) stops with this error; after the fix (commit 09ba47c) it starts and prints `baseline saved`.

## The brain could not write alerts.log (Nadeen)
- **Error:** ![screenshot](stress-diary/nadeen/2026-12-18-permission-denied.png): `brain/brain.sh: line 39: .../data/alerts.log: Permission denied` (reproduced afterwards for the screenshot).
- **What I thought:** that my brain.sh was wrong, because the error pointed at one of its lines.
- **What it really was:** I had run the guard dog with `sudo`, so it created `data/alerts.log` as root. The brain runs as a normal user and was not allowed to add a line to a file owned by root.
- **The fix:** `sudo chown -R "$USER":"$USER" data` once. In Docker the brain and the guard dog both run as user 1000, so two services can write the same file without this problem.

## The container measured the wrong disk (Raghad)
- **Error:** ![screenshot](stress-diary/raghad/2026-12-17-wrong-disk.png): in Docker, free disk was 951.1 GB / 0.5%, but Ubuntu said 948.3 GB / 0.8%.
- **What I thought:** a rounding problem in df or awk.
- **What it really was:** inside a container, `/` is Docker's own disk, not Ubuntu's. My 1 GB Hungry test was never seen, so Jojo could never get Hungry in Docker.
- **The fix:** `DISK_PATH="${DISK_PATH:-/}"` in collect.sh, and Docker mounts Ubuntu's disk read-only at /host with `DISK_PATH=/host`. Proof: in the container free went 948.3 → 947.3 with `fallocate -l 1G`.


## The alerts panel went empty after the laptop was off (Youssef)
- **The real error** (browser console, 22 Dec):
  `Uncaught (in promise) TypeError: Cannot read properties of undefined (reading 'toLowerCase') at app.js:48 (showAlerts)`
- **What we thought:** no alerts had happened yet, because the "Last 5 alerts" list was empty.
- **What it really was:** the end of `alerts.log` was a block of 158 zero bytes, left when the laptop and Docker stopped in the middle of a write. The page read that junk as an alert with no mood, `a.mood` was `undefined`, and `.toLowerCase()` crashed the whole list.
- **The fix:** `web/js/data.js` now removes zero bytes (`clean()`) and skips broken lines: alerts need 4 fields, and history lines need the same number of fields as the header.
