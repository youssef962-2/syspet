# SysPet

A system-health monitor that turns your computer's health into a living pixel-art creature on a web page.
Meet **Jojo**. Jojo gets tired when the CPU works hard, hungry when the disk fills up, feverish when it
gets hot, scared when the guard dog spots something suspicious, and falls asleep when the machine is idle.

Operating Systems course, Project 12, team of 3.

## Run it

```bash
docker compose up
```

Then open http://localhost:8080 *(port to be confirmed in Stage 3)*.

## Team and owners

| Part | Owner | Branch | Folder |
|---|---|---|---|
| Senses (collect and log) | Member A: Raghad ([@raghadelbanna](https://github.com/raghadelbanna)) | `senses` | `collector/` |
| Face and skeleton (web, compose, README) | Member B: [@youssef962-2](https://github.com/youssef962-2) | `face` | `web/` |
| Brain (prediction) | Member C: Nadeen ([@nadeennalaa](https://github.com/nadeennalaa)) | `brain` | `brain/` |
| Guard dog (security checks) | Member C: Nadeen ([@nadeennalaa](https://github.com/nadeennalaa)) | `guard-dog` | `guard/` |

### Face artists

Youssef designed all 7 moods (pixel art, behaviour, sentences). The brief asks every member to draw at least one face,
so Raghad and Nadeen each drew one ASCII face in Youssef's style.

| Mood | Pixel art | ASCII face |
|---|---|---|
| Happy | Youssef | Youssef (planned) |
| Tired | Youssef | Youssef (planned) |
| Hungry | Youssef | Raghad (planned) |
| Feverish | Youssef | Youssef (planned) |
| Scared | Youssef | Nadeen (planned) |
| Worried | Youssef | Youssef (planned) |
| Sleeping | Youssef | Youssef (planned) |

## How we work

- `main` is protected. Nobody pushes to it directly, including the owner.
- Work on your own branch, open a pull request into `main`, and get **1 approval** from a teammate.
- Work inside Ubuntu (WSL2) in your Linux home folder (`~`), never under `/mnt/c`.
- Shell scripts must pass `shellcheck`.
- Write down every AI use in [AI_LOG.md](AI_LOG.md) and every team decision in [evidence/decisions.md](evidence/decisions.md).

See [docs/STAGES.md](docs/STAGES.md) for the stage-by-stage plan and [DESIGN.md](DESIGN.md) for the design.

## Repository layout

```
collector/   senses: collect.sh, collector Dockerfile        (Member A)
web/         the pet page, faces, moods, alerts, report      (Member B)
brain/       moving average, trend, 30-min prediction        (Member C)
guard/       security checks                                 (Member C)
data/        shared volume at runtime (history.csv, alerts.log); not committed
evidence/    stress-diary/, bug-stories.md, decisions.md
docs/        requirements checklist, stage plan, team briefs
```
