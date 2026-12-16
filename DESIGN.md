# SysPet design

Status: **draft (Stage 1)**. Items marked _proposal_ need team agreement; thresholds come in Stage 2.

## 1. The creature

- **Name:** Jojo
- **What it is:** a chibi pixel-art version of Member B (original design, registered with the TA).
- **Look:** wavy dark hair with volume on top and faded sides, clear glasses, thick brows,
  mustache and goatee, black tee, silver watch, white sneakers.
- **Habit:** sips an iced Spanish latte when idle (and blinks). _To confirm._
- **Art style:** 32 x 40 pixel art, drawn in code as layers (body, hair, eyes, mouth, extras) so a
  new mood is a new combination of layers. Draft: `web/preview/jojo-v1.html`.
- **Sketch registered with TA:** _date tbd_

## 2. Personality

Cute, mixing Arabic (written in Arabizi) and English. One short sentence under the face:

| Mood | Example |
|---|---|
| Happy | "Kollo tamam! Just sipping my latte." |
| Tired | "Ta3ban... the load has been high for ages." |
| Hungry | "Ana ju3an! Only 300 MB of RAM left." |
| Feverish | "Ya 7ar! CPU at 94%, my glasses are fogging." |
| Scared | "Ya ummi! Someone keeps guessing my password." |
| Worried | "Khayef shway... RAM fills up in 30 min." |
| Sleeping | "Zzz... tisba7 3ala khair." |

## 3. The 7 moods

| Mood | Shown when (_proposal_) | Data source | Face artist |
|---|---|---|---|
| Happy | everything is normal | all | _tbd_ |
| Tired | high load average for a long time | collector | _tbd_ |
| Hungry | free memory is low | collector | _tbd_ |
| Feverish | CPU usage is high | collector | _tbd_ |
| Scared | the guard dog reports a threat | guard dog | _tbd_ |
| Worried | the brain predicts a problem within 30 min | brain | _tbd_ |
| Sleeping | the machine is idle (and/or late at night) | collector + clock | _tbd_ |

Where disk fits (Hungry? Tired? its own alert?) is still open.

### Priority when two moods are true at once (_proposal_)

Highest first. A real problem now beats a predicted one; a security threat beats everything.

1. Scared
2. Feverish
3. Hungry
4. Tired
5. Worried
6. Sleeping
7. Happy

## 4. Log format: `data/history.csv` (_proposal_, owner: Member A)

```
timestamp,cpu_pct,mem_used_pct,disk_used_pct,load1,net_rx_kbps,net_tx_kbps,extra
2026-12-16T14:05:00+03:00,12.4,48.1,31.0,0.35,4.2,1.1,<extra metric>
```

- One header line, then one line every N seconds.
- CPU from two samples of `/proc/stat`.

## 5. Extra metric

_tbd_ (Member A). Ideas: CPU temperature, number of processes, swap use, open file count.

## 6. Thresholds

Chosen in Stage 2 from our own baseline and stress-test data.

| Metric | Normal baseline | Threshold | Why |
|---|---|---|---|
| CPU % | _tbd_ | _tbd_ | |
| Memory % | _tbd_ | _tbd_ | |
| Disk % | _tbd_ | _tbd_ | |
| Load | _tbd_ | _tbd_ | |

## 7. Alerts

- Shown on the page (last 5) and written to `data/alerts.log`.
- Written **once when a problem starts**, not on every tick.
- Format: _tbd_

## 8. Report style

HTML report of the last hour, styled with CSS, with at least one chart or table. Details _tbd_.
