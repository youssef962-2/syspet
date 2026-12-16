# SysPet: stage plan and who does what

From the course's "SysPet Project Stages" sheet. Each stage ends with a "done when" check.
When working with Claude, start with: **"I'm Member X, working on Stage N"**.

Legend: **A** = Senses (Raghad), **B** = Face and skeleton (@youssef962-2), **C** = Brain and Guard dog (Nadeen), **All** = everyone.

---

## Stage 0: Laptop setup

**Done when:** Docker works from inside Ubuntu (WSL2) on every laptop.

| Task | Who |
|---|---|
| Docker Desktop: WSL2 engine on, WSL integration on for Ubuntu | All |
| VS Code extensions: WSL, ShellCheck | All |
| Ubuntu: `sudo apt install sysstat jq stress-ng rsyslog shellcheck`; set `git config` | All |
| Check a container reads the same `/proc/stat` and disk as Ubuntu | All |
| Clone this repo into `~` (never `/mnt/c`) | All |

## Stage 1: Team, repo, branches, DESIGN.md, creature

**Done when:** the TA can see the repo, the 4 branches, DESIGN.md and the registered creature.

| Task | Who |
|---|---|
| Create repo, protect `main`, create branches and folders | B (done) |
| Add teammates and the TA as collaborators | B |
| Choose creature, name and habit; register the sketch with the TA | B leads, All agree |
| Draw at least one of the 7 faces each | All (B: base head + 3 faces, A: 2, C: 2) |
| DESIGN.md: log format, extra metric | A |
| DESIGN.md: personality, moods, priority, report style | B |
| Start AI_LOG.md and evidence/decisions.md | All (started) |

## Stage 2: Senses write the history

**Done when:** `collect.sh` adds one line to `history.csv` every N seconds.

| Task | Who |
|---|---|
| `collect.sh`: CPU (`/proc/stat`, two samples), memory, disk, load, network, extra metric | A |
| Interval N in one variable at the top | A |
| Collector Dockerfile; `/proc` mounted read-only | A |
| Normal baseline, then first CPU stress test | A (All watch) |
| Choose thresholds from the data; write them in DESIGN.md | A proposes, All agree |
| Decide how to measure disk (WSL disk is virtual, ~1 TB) | A |
| *Meanwhile:* finish all 7 faces as code, mock page with fake data | B |
| *Meanwhile:* awk prototype of moving average on a sample CSV | C |

## Stage 3: Web page, alerts, Docker services

**Done when:** `docker compose up` starts 3 services and the page shows the pet live.

| Task | Who |
|---|---|
| HTML/CSS/JS page: face, sentence, live numbers, last 5 alerts | B |
| All 7 moods with the priority order | B |
| Alerts on screen and in `alerts.log`, once when a problem starts | B (page) + A (log writer) |
| `docker-compose.yml`: collector, brain, web on one data volume | B |
| Web Dockerfile (small static server) | B |

## Stage 4: Brain, guard dog, all stress tests

**Done when:** Worried and Scared come from real data, and every member finished 3 stress tests.

| Task | Who |
|---|---|
| Brain: moving average and trend with awk; predict 30 min ahead with a reason | C |
| Guard dog: at least 2 checks (failed logins, new ports, unknown high-CPU process, changed files) | C |
| Containers run as non-root and read-only | B (compose) + each owner (Dockerfile) |
| Stress diary: CPU, disk, memory tests with screenshots showing username and hostname | All, each on own laptop |

## Stage 5: Clean run, report, evidence

**Done when:** a fresh clone on another laptop runs with one command, and `evidence/` is complete.

| Task | Who |
|---|---|
| `docker compose up` on a clean laptop; fix what breaks | All (on a laptop that didn't build it) |
| HTML report of the last hour, with a chart or table, styled with CSS | B (page) + C (numbers) |
| 3 bug stories in `evidence/bug-stories/` | One each |
| Decision log, AI_LOG.md complete | All |
| README with owners and face artists | B |

## Stage 6: The discussion (13 of 20 marks)

**Done when:** every member can demo, make a live change and explain any line.

| Practice | Who |
|---|---|
| Demo: `docker compose up`, then a live mood change with a CPU stress | All |
| Live change: add a mood | B leads, All practise |
| Live change: change the interval | A leads, All practise |
| Live change: add a new alert | C leads, All practise |
| Live change: sleep after midnight | B leads, All practise |
| Explain-a-line: own code plus one other part | A explains web/, B explains brain/, C explains collector/ |
