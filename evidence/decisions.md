# Decision log

| Date | Decision | Why | Who agreed |
|---|---|---|---|
| 2026-12-16 | Repo is public; `main` needs a PR and 1 approval, for everyone including the owner | Course asks for "pull requests only"; free GitHub only protects public repos | B |
| 2026-12-16 | Pet art is pixel art drawn in code as layers | Easy for each member to draw a face; adding a mood live is just a new layer combination | B |
| 2026-12-16 | Moods: Happy, Tired, Hungry, Feverish, Scared, Worried, Sleeping | From the course brief | B |
| 2026-12-16 | Jojo's vape is drawn smooth (option 3: cartoon style with the real shape and a smoky see-through black pod) on top of the pixel art | The pixel grid made the vape unreadable; a smooth layer keeps Jojo pixel art but the vape clear and true to the real one | B |
| 2026-12-16 | Youssef designs and draws all 7 moods (pixel art and ASCII) | He owns the pet's look; the team agreed (the brief's "each member draws one face" rule was noted) | B |
| 2026-12-16 | Jojo lives in the desert with wind turbines (day, sunset, night from the real clock) | The team's favourite of 4 mockups | B |
| 2026-12-17 | Extra metric = CPU iowait %; it drives Feverish when there is no temperature sensor | WSL has no sensor. iowait was 0.0% calm and 20–36% under stress-ng. Battery, CPU frequency, throttling and context switches failed or didn't react | Raghad, team |
| 2026-12-17 | Hungry uses free GB below the highest of the last 10 min, not used % | On my ~1 TB disk a 1 GB test moves used % by only 0.1, but free GB by exactly 1.0. The 10-min window ignores slow changes over hours | Raghad, Youssef |
| 2026-12-17 | Tired = cpu > 80 ÷ threads, 3 readings in a row, no load | One yes = one busy thread on any laptop (16 or 20 threads). Youssef's calm load 0.55 gave false alerts. 3 readings stop on/off flapping | Raghad, Youssef, Nadeen |
| 2026-12-17 | Log format = CSV with a header, one line every 5 s | One line = one moment; easy for awk (brain) and JavaScript (page) to cut by commas; opens in Excel; smaller than JSON | Raghad, team |

| 2026-12-16 | Real CC0 recordings (BigSoundBank) for the dog, sigh, yawn, snore, sip, stomach and panting; code-made sounds for chimes, hum, scream, inhale and gulp | Real recordings sound far more natural; CC0 allows reuse in a public repo; credits kept in web/sounds/CREDITS.md | B |
Guard dog in Docker, network. Options: give the container the host's network (network_mode: host) or its own network. I chose the host network so the guard dog can see the laptop's open ports. On Docker Desktop with WSL 2, "host" turned out to be the Docker VM, not my Ubuntu: ss -tuln inside the container showed ports 111 and 656 and not the port 4444 that I opened on Ubuntu. So the ports check works only when run directly on Ubuntu (or on Linux with Docker Engine). The failed-logins and changed-files checks don't need the network, so they work in the container. Those two are the required minimum.
