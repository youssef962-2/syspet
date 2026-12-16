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

| Mood | ASCII | When (from the brief) | Our rule (_proposal_) | Part | Pixel art / ASCII drawn by |
|---|---|---|---|---|---|
| Happy | `[^_^]~` | everything is below the warning levels | default | face | Youssef / Youssef |
| Tired | `[=_=]zz` | CPU usage or load average above our threshold | `cpu_pct > T_cpu` or `load1 > T_load` | senses | Youssef / Youssef |
| Hungry | `[o_P]~` | free **disk** space below our threshold | `disk_free_gb < T_disk` | senses | Youssef / Raghad |
| Feverish | `[@_@];` | CPU **temperature** high (in a VM: our extra metric) | `temp_c > T_temp`, or the extra metric if there's no sensor | senses | Youssef / Youssef |
| Scared | `[O_O]!!` | any security event from the guard dog | an event in `guard` output in the last few minutes | guard dog | Youssef / Nadeen |
| Worried | `[o_o;]?` | the brain predicts trouble in the next 30 minutes | the brain's prediction crosses a threshold | brain | Youssef / Youssef |
| Sleeping | `[-_-]zZ` | low activity for several minutes | `cpu_pct < T_idle` for M minutes | face | Youssef / Youssef |

**Design owner: Youssef (Member B)** designs all 7 moods: the pixel art, the behaviour (walking, vape, latte), the sentences and
the ASCII style. The brief says *every member draws at least one face*, so Raghad draws the ASCII face for Hungry and
Nadeen draws the ASCII face for Scared, following Youssef's style; Youssef approves them.

### Priority when two moods are true (_proposal_)

A security threat beats everything, and a real problem now beats a predicted one.

1. Scared
2. Feverish
3. Hungry
4. Tired
5. Worried
6. Sleeping
7. Happy

## A. Log format (owner: Raghad, _proposal_)

CSV with a header line, one line every N seconds:

```
timestamp,epoch,cpu_pct,load1,mem_used_pct,disk_free_gb,disk_used_pct,net_rx_kbps,net_tx_kbps,temp_c,extra
```

Empty field if a value isn't available (for example `temp_c` in WSL).

## B. Thresholds

From our own stress diary, written like: "our CPU idles at 8%, so Tired starts at 70%".

| Threshold | Our idle baseline | Value | Why (from our data) |
|---|---|---|---|
| T_cpu / T_load (Tired) | _tbd_ | _tbd_ | |
| T_disk (Hungry) | _tbd_ | _tbd_ | |
| T_temp or extra (Feverish) | _tbd_ | _tbd_ | |
| T_idle, M minutes (Sleeping) | _tbd_ | _tbd_ | |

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

## D. Extra metric (owner: Raghad)

_tbd_. Ideas from the brief: zombie processes, open files, logged-in users, USB devices. **It must have its own
mood or reaction.** WSL usually has no temperature sensor, so the extra metric may also stand in for
Feverish (the brief allows this "in a VM").

## E. Report style

_Proposal:_ an HTML page for the last hour, styled with CSS. It shows a mood timeline strip (a chart), a
min/avg/max table per metric, and the alerts from that hour.

## Alerts

Shown on the page (last 5) and written to `alerts.log` **once when a problem starts**, not on every tick.
Format: _tbd_.

## Pitfalls found while checking both PDFs

- **WSL disk is virtual (~1 TB).** `fallocate -l 1G` hardly changes the used %, so Hungry must use a
  threshold that our disk stress test can actually cross. We have to explain that choice.
- **WSL usually has no temperature sensor** (`sensors` and `/sys/class/thermal` are empty), so Feverish
  uses the extra metric.
- **Compose needs 3 services: collector, brain, web.** The guard dog has to see the host's ports,
  processes and auth log, so decide where it runs (inside the collector, or a 4th service with read-only mounts).
- **rsyslog doesn't run by default in WSL**, so `/var/log/auth.log` stays empty until we start it.
