# AI log

Every use of an AI tool goes here (the brief requires it): what we asked, what we kept, and what we changed.

| Date | Member | Tool | What we asked | What we kept | What we changed |
|---|---|---|---|---|---|
| 2026-12-16 | B | AI assistant | Set up the repo from the stages sheet: folders, branches, protected `main`, draft DESIGN.md, stage plan | Repo skeleton, docs/STAGES.md, DESIGN.md draft, CLAUDE.md | _to fill: reviewed the plan with the team_ |
| 2026-12-16 | B | AI assistant | Turn my photos into a chibi pixel-art pet; write mood sentences | Jojo v1 sprite code (`web/preview/jojo-v1.html`), personality lines | _to fill: what I changed in the art_ |
| 2026-12-16 | B | AI assistant | Check our docs against the full brief; pixel Jojo with ASCII faces, smooth vape layer, walking scene; team briefs | Mood rules from the brief, REQUIREMENTS checklist, Jojo v3/v4 previews, Git workflow | _to fill_ |
| 2026-12-16 | B | AI assistant | Realistic latte layer, all-moods gallery, guard dog sidekick, 4 backgrounds with day/sunset/night, sounds, memory, achievements; design ownership in docs | Jojo v6 preview, docs updates | _to fill_ |
| 2026-12-16 | B | AI assistant | Find real CC0 recordings for Jojo's sounds and wire them in | 8 BigSoundBank clips, REAL table with measured start points | _to fill_ |
| 2026-12-17 | A (Raghad) | Claude | How to read the CPU temperature in WSL, and which extra metric could drive Feverish if it fails. | Temperature failed: WSL has no sensor (`sensors` and `/sys/class/thermal` are empty), so `temp_c` stays empty. I tested other CPU signals on my laptop: battery power, CPU frequency, throttling, context switches and iowait. Only iowait worked and could be triggered: 0.0% calm, 20–26% under `stress-ng --hdd 4`. I kept iowait % as our extra metric for Feverish. | I renamed the CSV column `extra` to `iowait_pct` and kept `temp_c` as the default for machines that have a sensor. I ran all the tests and chose the metric myself from my own numbers. |
| 2026-12-17 | A (Raghad) | Claude | Explain collect.sh and the tests step by step | The code, after I understood each line | I tested every piece on my laptop, repeated the disk test 3 times, checked the network numbers against curl, measured the noise, and chose all thresholds from my own 20-minute session |
| 2026-12-17 | A (Raghad) | Claude | Dockerfile, alerts and thresholds for every laptop, step by step | The code, after I understood each line | I found the container measured the wrong disk and tested the fix, tested every alert with stress tests, and changed the rules after Youssef's live test on his laptop (threads, 3 readings, 10-min Hungry) |

| 2026-12-17 | B | AI assistant | Turn the Jojo preview into the live page; docker-compose with the syspet-data volume | Split page (data, moods, art, sounds, app), busybox web image, compose | _to fill_ |
| 2026-12-17 | C | Claude (chat) | Build the guard dog (3 checks and a loop that writes guard.json and alerts.log), then fix a crash on a fresh clone and add its Dockerfile | The check scripts, guard.sh and the Dockerfile | Fixed a paste error in check_ports.sh; tested everything on my WSL machine; moved the baseline into data/ after Youssef found it crashed on his laptop |
| 2026-12-17 | B | AI assistant | Make the page use Raghad's new rules; switch the guard dog on in compose and test it live | Steady/threads/10-min-window rules in moods.js, guard after web in compose | _to fill_ |
