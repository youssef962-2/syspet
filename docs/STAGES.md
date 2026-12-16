# SysPet: stage plan and who does what

Built from the course brief (`Project12_SysPet.pdf`, summarized in [REQUIREMENTS.md](REQUIREMENTS.md)) and
the "SysPet Project Stages" sheet. **If they disagree, the brief wins.** Deadline: **Week 14**. Anything
after that, or no discussion, gets zero.

When working with your AI assistant, start with: **"I'm Member X, working on Stage N"**.

Legend: **A** = Senses (Raghad), **B** = Face and skeleton (Youssef), **C** = Brain and Guard dog (Nadeen), **All** = everyone.

Git rule from the brief: **at least 15 meaningful commits over at least 3 weeks**, each part on its own
branch, merged through a PR that **another member reviews**. Committing small and often is part of the grade.

---

## Stage 0: Laptop setup (from the stages sheet)

**Done when:** Docker works from inside Ubuntu (WSL2) on every laptop.

| Task | Who |
|---|---|
| Docker Desktop: WSL2 engine on, WSL integration on for Ubuntu | All |
| VS Code extensions: WSL, ShellCheck | All |
| `sudo apt install sysstat jq stress-ng rsyslog shellcheck lm-sensors`; set `git config` | All |
| Check that a container reads the same `/proc/stat` and disk as Ubuntu | All |
| Clone the repo into `~` (never `/mnt/c`) | All |

## Stage 1: Team, repo, branches, DESIGN.md, creature registered

**Done when:** the TA can see the repo, the 4 branches, DESIGN.md and the registered creature.

| Task | Who |
|---|---|
| Repo, protected `main`, branches, folders | B (done) |
| Invite the teammates | B (done) |
| Add the TA to the repo | B (needs the TA's GitHub username) |
| Register Jojo's name and sketch with the TA | B |
| Design all 7 moods: pixel art, ASCII style, sentences, behaviour (the vape, the latte, walking) | B |
| Draw one ASCII face in B's style: Hungry (brief: every member draws at least one face) | A |
| Draw one ASCII face in B's style: Scared | C |
| DESIGN.md A (log format) and D (extra metric) | A |
| DESIGN.md B (thresholds): the format now, the numbers in Stage 2 | A, All agree |
| DESIGN.md C (personality) and E (report style) | B |
| DESIGN.md: `brain` and `guard` output formats | C |
| AI_LOG.md and evidence/decisions.md (started) | All |

## Stage 2: Senses write the history; first stress test

**Done when:** `collect.sh` adds one line to the history every N seconds, and the first stress test is recorded.

| Task | Who |
|---|---|
| `collect.sh`: CPU (two samples of `/proc/stat`), memory, disk (`df`), load, network, temperature (`/sys`, `sensors`) and the extra metric | A |
| Interval N in one variable at the top | A |
| Collector Docker image; `/proc` mounted read-only | A |
| Normal baseline, then the first CPU stress test: `yes > /dev/null &` for 2 minutes, then `kill` it | A (All watch) |
| Choose thresholds from the data and write them in DESIGN.md | A proposes, All agree |
| Decide how to measure disk (the WSL disk is virtual, ~1 TB) | A |
| *Meanwhile:* all 7 faces in code and the page with fake data | B |
| *Meanwhile:* awk moving average on a fake history | C |

## Stage 3: Web page with all faces and alerts, Docker services

**Done when:** `docker compose up` starts at least 3 services (collector, brain, web) and the page shows Jojo live.

| Task | Who |
|---|---|
| HTML/CSS/JS page: face (pixel art and ASCII), sentence, live numbers, last 5 alerts | B |
| All 7 moods with the priority order; Happy and Sleeping rules | B |
| An alert when a threshold is crossed: on screen and in `alerts.log`, once when the problem starts | B (screen) + A (log) |
| `docker-compose.yml`: collector, brain and web sharing one data volume | B |
| Web Dockerfile | B |

## Stage 4: Brain and guard dog connected; all stress tests done

**Done when:** Worried and Scared come from real data, and every member has done all 3 stress tests.

| Task | Who |
|---|---|
| Brain: learn "normal" from **our recorded history**; moving average or trend in awk (or JS); predict the mood 30 min ahead **with a reason**; explain why the method fits our data | C |
| Guard dog: at least 2 checks from failed logins, new listening ports, unknown high-CPU processes, changed files (`sha256sum`) | C |
| Containers run as non-root and read-only | B (compose) + each owner (their Dockerfile) |
| Stress diary on each member's own laptop: CPU `yes > /dev/null &` for 2 min; disk `fallocate -l 1G big.tmp` then delete; memory: open many tabs or programs. For each: the commands, the times, a screenshot of Jojo changing mood (username and hostname visible), and the matching history lines | All |

## Stage 5: Clean compose up, report, evidence complete

**Done when:** a fresh clone on another laptop runs with one command, and `evidence/` is complete.

| Task | Who |
|---|---|
| `docker compose up` on a clean laptop; fix what breaks | All |
| HTML report of the last hour, styled with CSS, with at least one chart or table | B (page) + C (numbers) |
| `evidence/bug-stories.md`: 3 per team (real error screenshot, what we thought, what it was, the fix) | One each |
| `evidence/decisions.md`: for each component, the options, our choice and why | All |
| AI_LOG.md complete; README lists the owners and face artists | All / B |

## Stage 6: Discussion (13 of 20 marks)

**Done when:** every member can demo, make a live change and explain any line.

| Practice | Who |
|---|---|
| Demo (3 marks, 5 min): `docker compose up`, then a live mood change with a CPU stress | All |
| Live change (5 marks, 10 min): "add a new mood" | B leads, All practise |
| Live change: "change the log interval" | A leads, All practise |
| Live change: "alert on a new metric" | C leads, All practise |
| Live change: "the pet sleeps after midnight" | B leads, All practise |
| Explain-a-line (5 marks, individual): your own code, plus **one question on a part you did not build** | A also studies web/, B studies brain/, C studies collector/ |

## Bonus ideas (pick after the minimum works)

Pet "memory" (the worst day of the week) · a sound when the mood changes · reacting to the time of day ·
`notify-send` notifications · statistics across all members' machines · achievements ("24 hours without a fever") · InfluxDB for the history.
