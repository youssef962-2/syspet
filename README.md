# SysPet

A system-health monitor that turns your computer's health into a living pixel-art creature on a web page.
When the CPU runs hot the pet gets a fever; when memory runs low it gets hungry; when the guard dog
spots something suspicious it gets scared.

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

Each member draws at least one of the 7 faces.

| Mood | Artist |
|---|---|
| Happy | _tbd_ |
| Tired | _tbd_ |
| Hungry | _tbd_ |
| Feverish | _tbd_ |
| Scared | _tbd_ |
| Worried | _tbd_ |
| Sleeping | _tbd_ |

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
evidence/    stress diaries, bug stories, decision log
docs/        stage plan
```
