# SysPet team briefs

Repo: https://github.com/youssef962-2/syspet · Requirements: `docs/REQUIREMENTS.md` · Plan: `docs/STAGES.md` · Design: `DESIGN.md`

| Member | Part | Branch | Folder | Drives the mood | Faces | Reviews PRs of |
|---|---|---|---|---|---|---|
| Raghad (@raghadelbanna) | Senses | `senses` | `collector/` | Tired, Hungry, Feverish | 1 ASCII face (Hungry) in Youssef's style | Nadeen |
| Youssef (@youssef962-2) | Face and skeleton | `face` | `web/`, `docker-compose.yml`, `README.md` | Happy, Sleeping, and picking the final mood | **Designs all 7 moods** | Raghad |
| Nadeen (@nadeennalaa) | Brain and Guard dog | `brain`, `guard-dog` | `brain/`, `guard/` | Worried, Scared | 1 ASCII face (Scared) in Youssef's style | Youssef |

The review rotation means everyone reads a part they didn't build. That's exactly what the TA asks about in Explain-a-line.

## Rules for everyone

1. **Never push to `main`.** It's locked. Work on your branch, open a PR, and the teammate in the table reviews and approves it.
2. **Commit small and often, every work session.** The brief wants at least **15 meaningful commits over at least 3 weeks**. One huge commit at the end loses the Git mark.
3. **Explain every line.** Code you can't explain gets zero, whoever wrote it.
4. **Record AI use honestly.** Add a row to `AI_LOG.md` for each session: what you asked, what you kept, what you changed. The brief says honest use is not penalized.
5. **Use only lab-level tools:** bash, awk, `/proc`, `/sys`, `df`, `free`, `ss`, `sensors`, Docker, plain HTML/CSS/JS.
6. **Deadline: Week 14.** Anything later, or missing the discussion, gets zero.

## Before your first session: get the shared docs

`CLAUDE.md`, `docs/REQUIREMENTS.md`, `docs/STAGES.md`, `docs/TEAM_BRIEFS.md` and `DESIGN.md` reach `main` when
**PR #1** (Youssef's Stage 1 PR) is approved and merged. Your branch was created before that, so after the merge run:

```bash
cd ~/syspet
git switch senses        # Nadeen: brain (and later guard-dog)
git pull origin main     # brings the docs into your branch
ls docs                  # you should see REQUIREMENTS.md, STAGES.md, TEAM_BRIEFS.md
```

If you cloned the repo **before 16 Dec 2026**, delete that folder and clone again: the history was cleaned that day.

## Git workflow, step by step

**One-time setup** (inside Ubuntu/WSL, in your home folder, never `/mnt/c`):

```bash
sudo apt install -y git gh shellcheck jq sysstat stress-ng rsyslog lm-sensors
gh auth login                      # choose GitHub.com → HTTPS → log in with a browser
cd ~
git clone https://github.com/youssef962-2/syspet.git
cd syspet
git config user.name "Your Name"
git config user.email "YOUR-ID+username@users.noreply.github.com"   # GitHub → Settings → Emails shows yours
git switch senses                  # Raghad. Nadeen: git switch brain (or guard-dog)
```

**Every work session:**

```bash
cd ~/syspet
git switch senses                  # your branch
git pull origin main               # bring in what the team already merged
# ... work on your files ...
shellcheck collector/*.sh          # must be clean before you commit
git add collector/collect.sh       # add only the files you changed
git commit -m "collector: read CPU usage from two /proc/stat samples"
git push origin senses
```

- **Commit messages** start with your part and say one thing: `collector: add network kbps`, `brain: moving average over last 10 lines`, `guard: baseline of listening ports`.
- **Aim for 1 to 3 commits per session**, each one a step that works. Commit as soon as one step runs; don't wait for the whole thing.

**When a piece is ready:**

1. On GitHub, open **Pull requests → New**, with base `main` and compare set to your branch. Fill in the template.
2. Request a review from your reviewer (see the table).
3. The reviewer opens **Files changed**, reads it, leaves comments or a question, then clicks **Review changes → Approve**.
4. The author clicks **Merge pull request**. Then everyone runs `git pull origin main` on their own branch.

**If you get a merge conflict** in a shared file (`DESIGN.md`, `AI_LOG.md`):

1. Run `git pull origin main`.
2. Open the file and keep both people's lines.
3. Delete the `<<<<<<<`, `=======` and `>>>>>>>` markers.
4. Run `git add` on the file, `git commit`, then `git push`.

Shared files: edit `DESIGN.md`, `AI_LOG.md` and `evidence/` **on your own branch** and keep those changes small.

## Contracts between the parts (agree in DESIGN.md first)

- `data/history.csv`: Raghad writes it, one line every N seconds. Everyone else reads it.
- Brain output (Nadeen): a prediction plus a reason. The web page reads it to show **Worried**.
- Guard dog output (Nadeen): security events. The web page reads it to show **Scared**.
- `data/alerts.log`: one line **when a problem starts**, not on every tick.

Until the real data exists, use a fake `history.csv` so nobody waits for anybody.

---

## Raghad: Member A, Senses

**Your job in one paragraph:** you build Jojo's senses. You write `collector/collect.sh`, a Bash script that every N seconds reads:
- CPU usage (two samples of `/proc/stat`)
- memory (`/proc/meminfo` or `free`)
- disk (`df`)
- load average (`/proc/loadavg`)
- network (`/proc/net/dev`)
- temperature (`/sys/class/thermal` or `sensors`)
- the team's extra metric

It appends one line to `data/history.csv` in the format you define in DESIGN.md section A. N lives in one variable at the top of the script. You also write the collector's Dockerfile (non-root, `/proc` mounted read-only) and the code that writes `alerts.log` once when a threshold is first crossed.

Your numbers decide three moods:
- **Tired:** CPU or load above the threshold.
- **Hungry:** free **disk** below the threshold.
- **Feverish:** temperature high. WSL usually has no sensor, so this uses the extra metric.

You choose the thresholds from your own baseline and stress tests, and write them in DESIGN.md B ("our CPU idles at 8%, so Tired starts at 70%"). Watch out: the WSL disk is virtual (~1 TB), so `fallocate -l 1G` barely moves the used %. Pick a disk rule your test can actually trigger.

**Stages:**
- **Stage 1:** DESIGN.md A and D, plus one ASCII face (Hungry) in Youssef's style. Youssef designs every mood; the brief only asks each member to draw at least one face.
- **Stage 2:** the collector and the first CPU stress test.
- **Stage 3:** `alerts.log`.
- **Stage 4:** the non-root, read-only container, plus your 3-test stress diary. The tests are CPU `yes > /dev/null &` for 2 min then kill it; disk `fallocate -l 1G big.tmp` then delete it; and memory (many tabs). Each needs screenshots showing your username and hostname, plus the matching history lines.
- **Stage 5:** one bug story.
- **Stage 6:** lead the live change "change the log interval". Study `web/`, because the TA will ask you about it.

**What to tell your AI assistant** (if you use Claude Code inside `~/syspet`, it reads `CLAUDE.md` by itself; with any other assistant, paste `docs/REQUIREMENTS.md` first):

> I'm Raghad, Member A (Senses) on the SysPet project. First read CLAUDE.md, docs/REQUIREMENTS.md, docs/STAGES.md and DESIGN.md. I only work in `collector/` on the `senses` branch, and I open pull requests into main that Nadeen reviews. I'm on Stage [N]. Today I want to [task]. Write plain Bash, using only things from our labs (/proc, /sys, df, free, ss, sensors, awk), that I can explain line by line in my discussion. Explain every line, keep N and the thresholds at the top of the script, and run shellcheck. After each working step, tell me the exact git add and git commit commands with a short message. Don't change files outside `collector/` without asking me. At the end, add my row to AI_LOG.md (what I asked, what I kept, what I changed).

---

## Nadeen: Member C, Brain and Guard dog

**Your job in one paragraph:** you own two parts, because the brief says that in a team of 3 one member owns two.

**The brain** (`brain/`, branch `brain`) is Bash and awk (JavaScript is allowed). It reads our **recorded** `history.csv`, learns what "normal" looks like (a moving average and/or a trend, meaning the slope over the last few minutes), and predicts the mood **30 minutes ahead with a reason**. For example: "disk free drops 0.4 GB/min, so Hungry in about 25 min". When it predicts trouble, Jojo is **Worried**. You must explain why your method fits our data.

**The guard dog** (`guard/`, branch `guard-dog`) runs **at least 2** defensive checks on our own machine:
- failed logins in `/var/log/auth.log` (start rsyslog in WSL first: `sudo service rsyslog start`)
- new listening ports (`ss -tuln` compared with a saved baseline)
- unknown high-CPU processes (`ps aux --sort=-%cpu`)
- changed files (`sha256sum` compared with a baseline)

Any event makes Jojo **Scared**. Your containers run as non-root and read-only. The guard dog needs to see the host's ports, processes and logs, so agree with Youssef how it runs in `docker-compose.yml`.

**Stages:**
- **Stage 1:** write the brain and guard output formats in DESIGN.md, plus one ASCII face (Scared) in Youssef's style.
- **Stage 2:** an awk moving-average prototype on a fake history.
- **Stage 4:** the brain and guard dog connected to real data, plus your 3-test stress diary.
- **Stage 5:** the numbers for the last-hour report, plus one bug story.
- **Stage 6:** lead the live change "alert on a new metric". Study `collector/` for your question.

**What to tell your AI assistant:**

> I'm Nadeen, Member C (Brain and Guard dog) on the SysPet project. First read CLAUDE.md, docs/REQUIREMENTS.md, docs/STAGES.md and DESIGN.md. I work in `brain/` on the `brain` branch and in `guard/` on the `guard-dog` branch, and I open pull requests into main that Youssef reviews. I'm on Stage [N]. Today I want to [task]. Use Bash and awk, using only things from our labs, that I can explain line by line in my discussion. Explain every line, keep the settings at the top, and run shellcheck. After each working step, tell me the exact git add and git commit commands with a short message. Don't change files outside my folders without asking me. At the end, add my row to AI_LOG.md (what I asked, what I kept, what I changed).

---

## Youssef: Member B, Face and skeleton

**Your job in one paragraph:** Jojo himself and everything that ties the parts together. You design **all 7 moods and states**.
- **The page** (`web/`): Jojo's pixel art and an ASCII face and sentence for each of the 7 moods, live numbers from `history.csv`, the last 5 alerts, and the mood priority order when two moods are true. Happy and Sleeping ("low activity for several minutes") are your rules.
- **Jojo's behaviour:** walking around, vape puffs when chill, latte when panicked.
- **`docker-compose.yml`:** at least collector, brain and web sharing one data volume, all non-root and read-only.
- **The README:** owners and face artists.
- **Stage 5:** the last-hour HTML report (CSS, at least one chart or table).
- **Stage 6:** lead "add a new mood" and "the pet sleeps after midnight". Study `brain/` for your question.

**What to tell your AI assistant:**

> I'm Youssef, Member B (Face and skeleton) on the SysPet project. First read CLAUDE.md, docs/REQUIREMENTS.md, docs/STAGES.md and DESIGN.md. I work in `web/`, `docker-compose.yml` and `README.md` on the `face` branch, and Raghad reviews my pull requests. I'm on Stage [N]. Today I want to [task]. Use plain HTML, CSS and JS with no frameworks, so I can explain every line. After each working step, tell me the exact git add and git commit commands. At the end, add my row to AI_LOG.md (what I asked, what I kept, what I changed).
