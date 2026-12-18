# SysPet design

Status: **draft (Stage 1)**. The brief asks for five decisions (A to E) before we write code. We can
change them later; Git keeps the history. Items marked _proposal_ need the team to agree.
Thresholds come from our own stress diary.

## The creature: Jojo

- **Original:** a chibi pixel-art version of Member B. It is not a known cartoon character.
- **Look:** wavy dark hair with volume on top and faded sides, clear glasses, thick brows, mustache
  and goatee, black tee, silver watch, white sneakers.
- **Art:** HD pixel art (73 x 90 grid). The brief also asks for **an ASCII face for every mood**, so
  each mood has both. The `[ ]` in each ASCII face are Jojo's glasses.
- **Registered with the TA (name and sketch):** _date tbd_

## The 7 moods

Each "When" rule is taken from the brief. Our numeric rule comes from our measurements.

| Mood | ASCII | When (from the brief) | Our rule (_proposal_) | Part | Drawn by |
|---|---|---|---|---|---|
| Happy | `[^_^]~` | everything is below the warning levels | default | face | Youssef |
| Tired | `[=_=]zz` | CPU usage or load average above our threshold | `cpu_pct > 80 ÷ threads`, 3 readings in a row | senses | Youssef |
| Hungry | `[o_P]~` | free **disk** space below our threshold | free GB 0.5 below the highest of the last 10 min | senses | Youssef |
| Feverish | `[@_@];` | CPU **temperature** high (in a VM: our extra metric) | `temp_c > T_temp`, or the extra metric if there's no sensor | senses | Youssef |
| Scared | `[O_O]!!` | any security event from the guard dog | an event in `guard` output in the last few minutes | guard dog | Youssef |
| Worried | `[o_o;]?` | the brain predicts trouble in the next 30 minutes | the brain's prediction crosses a threshold | brain | Youssef |
| Sleeping | `[-_-]zZ` | low activity for several minutes | average `cpu_pct < T_idle` over M minutes | face | Youssef |

**Design owner: Youssef (Member B)** designs and draws all 7 moods: the pixel art, the ASCII faces, the behaviour
(walking, vape, latte), the sentences and the sounds. Team decision, recorded in evidence/decisions.md.

### Priority when two moods are true (_proposal_)

A security threat beats everything, and a real problem now beats a predicted one.

1. Scared
2. Feverish
3. Hungry
4. Tired
5. Worried
6. Sleeping
7. Happy


## A. Log format (owner: Raghad, agreed)

CSV with a header line, one line every N seconds (N = 5, set at the top of `collect.sh`):

```
timestamp,epoch,cpu_pct,load1,mem_used_pct,disk_free_gb,disk_used_pct,net_rx_kbps,net_tx_kbps,temp_c,iowait_pct,threads
```

- Separator: comma. Decimals use a dot, one digit (`92.4`).
- `timestamp` is `YYYY-MM-DD HH:MM:SS`; `epoch` is the same moment in seconds (`date +%s`).
- A value that isn't available is left empty (for example `temp_c` in WSL).
- The column order doesn't change, because the brain and the web page read these columns.
- `threads` (last column) = the laptop's thread count (`nproc`). Tired and Feverish thresholds are divided by it, so they work on any laptop. New columns are only added at the end.



## B. Thresholds

From our own stress diary, written like: "our CPU idles at 8%, so Tired starts at 70%".

| Threshold | Our idle baseline | Value | Why (from our data) |
|---|---|---|---|
| T_cpu (Tired) | cpu 0.0–0.2 % | `cpu_pct > 80 ÷ threads` (5 on 16 threads), 3 readings in a row | One `yes` = one busy thread = 100 ÷ threads % (6.2–6.8 on 16), on any laptop. Load is not used: Youssef's calm load reached 0.55 and gave false alerts. 3 readings in a row stop on/off flapping. |
| T_disk (Hungry) | free 948.3 GB, noise 0.0 GB | free < (highest free of the last 10 min − 0.5 GB) | The 1 GB test lowers free by exactly 1.0 GB (3/3). Used % only moves 0.1 on the ~1 TB disk. The 10-min window ignores slow changes over hours. |
| T_temp or extra (Feverish) | iowait 0.0–0.1 %; no sensor in WSL | `temp_c > 80` if a sensor exists, else `iowait_pct > 160 ÷ threads` (10 on 16), 3 readings in a row | `stress-ng --hdd 4` gives iowait 19.9–36.7 % on 16 threads. |
| T_idle, M minutes (Sleeping) | cpu 0.0–0.2 % (collector only); avg 0.4 % with all 4 services | **average** `cpu_pct < 1` over the last 3 minutes | With SysPet's 4 services running, readings jump between 0.0 and 0.6–1.1 % (the guard and brain loops), so "every reading < 0.5" never happened (Youssef, 18 Dec). The 3-minute average stays at ~0.4 % when calm. |

Data: `evidence/stress-diary/raghad/2026-12-17-session1.csv` (Raghad, 2026-12-17).

## C. Personality

- **Name:** Jojo
- **How it talks:** cute, mixing Arabic (written in Arabizi) and English.
- **Habit:** like the brief's example ("sneezes when the network is busy"), the habit is tied to a metric:
  **Jojo puffs vape clouds when the network is busy** (_proposal_). When tired, it holds an iced Spanish latte.

| Mood | Sentence |
|---|---|
| Happy | "Kollo tamam! Nothing is burning, ana mabsoot." |
| Tired | "Ta3ban... the CPU has been working so hard." |
| Hungry | "Ana ju3an! Only 9 GB of disk left." |
| Feverish | "Ya 7ar! I'm burning up." |
| Scared | "Ya ummi! Someone keeps guessing the password!" |
| Worried | "Khayef shway... the disk may fill up in 30 min." |
| Sleeping | "Zzz... tisba7 3ala khair." |

## D. Extra metric (owner: Raghad): CPU iowait %

- **What it is:** the % of time the CPU sits waiting for the disk to finish reading or writing.
- **Where it comes from:** the `cpu` line of `/proc/stat` (5th number, iowait), two readings
  1 second apart, the same way as `cpu_pct`.
- **Measured on my laptop:** 0.0% when calm, 20–26% under `stress-ng --hdd 4`.
- **Its mood:** WSL has no temperature sensor (`temp_c` stays empty), so iowait drives **Feverish**.
- **Tested and rejected:** temperature (no sensor in WSL), battery power, CPU frequency,
  throttling, context switches. Details in evidence/decisions.md.


## E. Report style

_Proposal:_ an HTML page for the last hour, styled with CSS. It shows a mood timeline strip (a chart), a
min/avg/max table per metric, and the alerts from that hour.

## Alerts

Shown on the page (last 5) and written to `alerts.log` **once when a problem starts**, not on every tick.
Format (agreed by all three): one line per alert, no header, append only (`>>`), no commas inside the message.

`timestamp,source,mood,message`, e.g. `2026-12-17 19:13:11,senses,Feverish,iowait 31.3%`

- source `senses` (Raghad): Tired, Hungry, Feverish. Source `guard` (Nadeen): Scared.
- The web page shows the last 5 lines.

## Pitfalls found while checking both PDFs

- **WSL disk is virtual (~1 TB).** `fallocate -l 1G` hardly changes the used %, so Hungry must use a
  threshold that our disk stress test can actually cross. We have to explain that choice.
- **WSL usually has no temperature sensor** (`sensors` and `/sys/class/thermal` are empty), so Feverish
  uses the extra metric.
- **Compose needs 3 services: collector, brain, web.** The guard dog has to see the host's ports,
  processes and auth log, so decide where it runs (inside the collector, or a 4th service with read-only mounts).
- **rsyslog doesn't run by default in WSL**, so `/var/log/auth.log` stays empty until we start it.
