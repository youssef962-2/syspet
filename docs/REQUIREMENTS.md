# SysPet requirements checklist

Our own summary of the course brief, *Project 12th · SysPet* (Operating Systems, AASTMT). **The brief is
the source of truth.** If anything here or in another doc disagrees with it, follow the brief and fix the doc.

## Grading (20 marks)

| Part | Marks |
|---|---|
| Demo: `docker compose up` and a live mood change | 3 |
| Live change task given by the TA | 5 |
| Explain-a-line and questions (**individual**) | 5 |
| The four parts (0.75 each) | 3 |
| Evidence pack: stress diary, bug stories, decision log | 2 |
| Git: branches, pull requests, history | 1 |
| Creativity: a unique creature, its faces and personality | 1 |

**Deadline: Week 14.** Anything later, or no discussion, gets **zero**.

## Minimum version (enough to pass)

- [ ] 1. A collector writes one log line every N seconds
- [ ] 2. A web page (HTML, CSS, JS) shows the face, live numbers and the last 5 alerts
- [ ] 3. An alert when a threshold is crossed (on screen and in `alerts.log`)
- [ ] 4. The brain prints a prediction with a reason
- [ ] 5. At least 2 guard-dog checks
- [ ] 6. `docker compose up` works on a clean machine
- [ ] 7. An HTML report of the last hour, styled with CSS

## The four parts

- **Senses:** Bash scripts read CPU, memory, disk, network, load and temperature from `/proc`, `/sys`, `df`, `free`, `ss` and `sensors`, writing log lines in our format. Includes the collector image.
- **Face and skeleton:** the web page in HTML, CSS and JS (faces, live numbers, alerts, report), plus `docker-compose.yml`, the Git branches and the README.
- **Brain:** Bash and awk (or JS). It learns "normal" from **our recorded history** and predicts the mood in the next 30 minutes (moving average or trend). We must explain why the method fits our data.
- **Guard dog:** defensive checks on our own machine (failed logins, new listening ports, unknown high-CPU processes, changed files with `sha256sum`), and non-root, read-only containers.

Team of 3: one member owns two parts. Each part's owner is written in the README.

## Moods (rules from the brief)

| Mood | When | Part |
|---|---|---|
| Happy | everything is below the warning levels | face (default) |
| Tired | CPU usage or load average above our threshold | senses |
| Hungry | free **disk** space below our threshold | senses |
| Feverish | CPU **temperature** high (in a VM: our extra metric) | senses |
| Scared | any security event from the guard dog | guard dog |
| Worried | the brain predicts trouble in the next 30 minutes | brain |
| Sleeping | low activity for several minutes | face |

- Every mood needs **its own ASCII face and its own sentence**.
- The creature must be **original** and different from every other team's. A copied creature or a known cartoon character gets zero for creativity.
- Register the creature's **name and sketch** with the TA in Stage 1. If another team took it first, change it.
- **Every member draws at least one face.** The README says who drew which.

## DESIGN.md: five decisions before code

A. Log format · B. Thresholds (from our stress diary) · C. Personality (name, how it talks, one habit tied to a metric) · D. Extra metric, with its own mood · E. Report style (layout, plus at least one chart or table)

## Tools

Bash + awk (Labs 01–05) · Git: one repo, **a branch per part**, merged through PRs **reviewed by another member** ·
Docker Compose with **at least 3 services: collector, brain, web** · CSV or JSON Lines for the history (InfluxDB is a bonus) ·
HTML, CSS and JS, no frameworks needed.

## Evidence pack (`evidence/`)

- `stress-diary/`: **every member** runs at least 3 experiments **on their own computer**:
  - CPU: `yes > /dev/null &` for 2 minutes, then `kill` it
  - Disk: `fallocate -l 1G big.tmp`, then delete it
  - Memory: open many tabs or programs

  For each: the commands, the times, a screenshot of the pet changing mood (**username and hostname visible**), and the matching history lines. The brain is tested on this data.
- `bug-stories.md`: **3 per team**. The real error (screenshot), what we thought, what it really was, the fix.
- `decisions.md`: for each main component, the options, our choice and **why**, in our own words.

## Git

One repo, shared with the TA from Stage 1. Each member works on their own branch and merges through a PR that **another member reviews**.
**At least 15 meaningful commits over at least 3 weeks.** Work committed straight to `main`, or one huge commit at the end, loses the Git mark.

## AI use

Allowed for **learning**. Record each use in `AI_LOG.md`: what we asked, what we kept, what we changed. Code we can't explain gets **zero**.

## The discussion (~25 min)

1. Demo (5 min): `docker compose up`, then change the mood live, for example with a CPU stress.
2. Live change (10 min): a small task such as "add a new mood", "change the log interval", "alert on a new metric" or "the pet sleeps after midnight".
3. Explain-a-line (10 min): the owner explains the lines the TA points at; then every member answers one question about a part they **didn't** build.

## Bonus ideas

Pet "memory" (the worst day of the week) · a sound when the mood changes · reacting to the time of day · `notify-send` ·
statistics across all members' machines · achievements ("24 hours without a fever").
