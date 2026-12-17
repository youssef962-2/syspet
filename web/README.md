# web/ (Face and skeleton)

Owner: Youssef (Member B) · Branch: `face`

The live page: Jojo, the guard dog and the desert, driven by the files the other parts write.
Open it with `docker compose up`, then http://localhost:8080.

| File | What it does |
|---|---|
| `index.html` | The page layout: the scene, the live numbers, the last 5 alerts, the sound button |
| `style.css` | How it looks |
| `js/data.js` | Reads `data/history.csv`, `alerts.log`, `guard.json`, `brain.json` every 5 s |
| `js/moods.js` | The thresholds, which moods are true, the priority order, what Jojo says and does |
| `js/art.js` | Draws Jojo (pixel art), the vape and latte (smooth), the guard dog and the desert |
| `js/sounds.js` | Sounds: real CC0 recordings in `sounds/`, the rest made in code |
| `js/app.js` | Ties it together: picks the mood, moves Jojo and the dog, updates the panel |
| `Dockerfile`, `httpd.conf` | A tiny non-root web server (busybox httpd) on port 8080 |
| `preview/` | Design mockups (not served by the container) |

In Docker, `data/` is the shared `syspet-data` volume (read-only for the page).
To test without Docker, put sample files in `web/data/` (ignored by Git) and run `python -m http.server --directory web`.
