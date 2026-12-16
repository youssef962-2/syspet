# SysPet: notes for Claude

Read this first in every session. The team uses Claude per part: a member opens a session and says
which member they are and which stage they're on (e.g. "I'm Member A, Stage 2").

## The project

SysPet is an Operating Systems course project (team of 3). A collector reads system health from
`/proc`, a brain predicts trouble, a guard dog runs security checks, and a web page shows a
pixel-art creature whose mood reflects the machine's health. Everything runs with one
`docker compose up` (3 services: collector, brain, web) sharing one data volume.

The full stage list and "done when" checks are in `docs/STAGES.md`. The design is in `DESIGN.md`.

## Parts and boundaries

| Member | Part | Branch | Only edit |
|---|---|---|---|
| A (Raghad, @raghadelbanna) | Senses | `senses` | `collector/` |
| B (@youssef962-2) | Face and skeleton | `face` | `web/`, `docker-compose.yml`, `README.md` |
| C (Nadeen, @nadeennalaa) | Brain | `brain` | `brain/` |
| C (Nadeen, @nadeennalaa) | Guard dog | `guard-dog` | `guard/` |

Shared files (`DESIGN.md`, `AI_LOG.md`, `evidence/`) can be edited by anyone, in small PRs.
If a task needs a change in someone else's folder, say so and propose it; don't make it.

## Rules

- Never push to `main`. Work on the member's branch, open a PR, and ask a teammate to approve it.
- Students must be able to **explain any line** in the final discussion. Prefer plain, short,
  well-commented Bash/awk/HTML/CSS/JS over clever code or heavy libraries. No frameworks in `web/`.
- Shell: Bash with `set -euo pipefail` where sensible; must pass `shellcheck`. LF line endings.
- Work happens inside Ubuntu (WSL2) under `~`, never `/mnt/c`.
- Containers run as non-root and read-only; mount `/proc` read-only.
- Keep tunable values (interval N, thresholds) in one place at the top of a file.
- After each session, add an entry to `AI_LOG.md`: date, member, what was asked, what was used,
  what the member changed or verified themselves.

## Contracts between parts (keep in sync with DESIGN.md)

- `data/history.csv`: written by the collector, one line every N seconds.
- `data/brain.json`: written by the brain (trend, prediction, reason).
- `data/guard.json`: written by the guard dog (latest findings).
- `data/alerts.log`: one line when a problem **starts** (not every tick).
- The web page reads these files and decides the mood using the priority order in `DESIGN.md`.
