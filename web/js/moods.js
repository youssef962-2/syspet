// moods.js: which mood Jojo is in, and what he does in each mood (owner: Youssef).

// ---- thresholds: the same rules as Raghad's collector (DESIGN.md section B) ----
// CPU and iowait are scaled to the laptop's thread count, so the rules mean the same on every laptop.
const T = {
  cpuPerThreads: 80,     // Tired: CPU % above 80 / threads (about one core busy)
  iowaitPerThreads: 160, // Feverish: iowait % above 160 / threads (about 1.6 threads waiting), when there is no sensor
  temp: 80,              // Feverish: temperature above this, when the machine has a sensor
  diskDrop: 0.5,         // Hungry: free disk this many GB below...
  diskWindow: 600,       // ...the highest free disk of the last 10 minutes
  steady: 3,             // Tired and Feverish only change after 3 readings in a row
  idleCpu: 1.0,          // Sleeping: the AVERAGE CPU % of the last 3 minutes is below this
  idleSeconds: 180       // (SysPet's own 4 services use ~0.4% on average, jumping between 0.0 and 1.1)
};

// When two moods are true at the same time, the first one in this list wins (DESIGN.md).
const PRIORITY = ['scared', 'fever', 'hungry', 'tired', 'worried', 'sleep', 'happy'];

// Is Tired (or Feverish) true in ONE reading? r = one history line
function tiredNow(r) {
  const threads = +r.threads || 16;                 // older lines have no threads column
  return +r.cpu_pct > T.cpuPerThreads / threads;
}
function feverNow(r) {
  const threads = +r.threads || 16;
  if (r.temp_c !== '' && r.temp_c !== undefined) return +r.temp_c > T.temp;   // a real sensor
  return +r.iowait_pct > T.iowaitPerThreads / threads;                         // no sensor: the extra metric
}

// "Steady": walk through the recent readings like the collector does. The mood only switches
// on or off after T.steady readings in a row disagree with it, so one odd reading changes nothing.
function steady(rows, isTrueNow) {
  let state = false, run = 0;
  rows.forEach(r => {
    if (isTrueNow(r) !== state) run++; else run = 0;
    if (run >= T.steady) { state = !state; run = 0; }
  });
  return state;
}

// Which moods are true right now?
// rows = all history lines (oldest first), guard = guard.json, brain = brain.json (null if missing).
function trueMoods(rows, guard, brain) {
  const on = { happy: true };                       // Happy is always possible: it is the default
  const now = rows[rows.length - 1];
  if (!now) return on;                              // no data yet

  if (guard && guard.scared) on.scared = true;      // the guard dog found something

  const recent = rows.slice(-60);                   // the last 5 minutes is plenty for the steady rule
  if (steady(recent, feverNow)) on.fever = true;
  if (steady(recent, tiredNow)) on.tired = true;

  // Hungry: free disk dropped more than 0.5 GB below its highest value in the last 10 minutes
  const lastTen = rows.filter(r => +now.epoch - +r.epoch <= T.diskWindow);
  const top = Math.max(...lastTen.map(r => +r.disk_free_gb));
  if (top - +now.disk_free_gb > T.diskDrop) on.hungry = true;

  if (brain && brain.predicted_mood && brain.predicted_mood !== 'happy') on.worried = true;

  // Sleeping: the average CPU of the last 3 minutes is almost nothing
  const idle = rows.filter(r => +now.epoch - +r.epoch <= T.idleSeconds);
  const longEnough = +now.epoch - +idle[0].epoch >= T.idleSeconds - 10;
  const avgCpu = idle.reduce((sum, r) => sum + +r.cpu_pct, 0) / idle.length;
  if (longEnough && avgCpu < T.idleCpu) on.sleep = true;

  return on;
}

// The winning mood: the first mood in PRIORITY that is true.
function pickMood(on) {
  return PRIORITY.find(m => on[m]);
}

// ---- what Jojo says: his ASCII face and a sentence with the real numbers ----
// r = the newest history line, g = guard.json, b = brain.json
const SAY = {
  happy:   ['[^_^]~',  () => 'Kollo tamam! Nothing is burning, ana mabsoot.'],
  tired:   ['[=_=]zz', r => 'Ta3ban... my CPU is at ' + r.cpu_pct + '%.'],
  hungry:  ['[o_P]~',  r => 'Ana ju3an! Only ' + r.disk_free_gb + ' GB of disk left.'],
  fever:   ['[@_@];',  r => r.temp_c !== '' ? 'Ya 7ar! ' + r.temp_c + ' °C, I\'m burning up.'
                                            : 'Ya 7ar! iowait ' + r.iowait_pct + '%, I\'m burning up.'],
  scared:  ['[O_O]!!', (r, g) => 'Ya ummi! ' + (g && g.findings && g.findings[0] ? g.findings[0] : 'The guard dog found something!')],
  worried: ['[o_o;]?', (r, g, b) => 'Khayef shway... ' + (b && b.reason ? b.reason : 'trouble is coming.')],
  sleep:   ['[-_-]zZ', () => 'Zzz... tisba7 3ala khair.']
};

// ---- what Jojo does in each mood ----
// walk = walking speed (0 = stands still), item = what he holds,
// every = seconds between two actions, act = how long one action lasts.
const BEHAVIOUR = {
  happy:   { walk: 1.0, item: 'vape',  every: 6,   act: 1.4 },   // chill: walks, then a vape puff
  tired:   { walk: 0.4, item: 'latte', every: 5,   act: 2.0 },   // slow walk, slow latte sips
  hungry:  { walk: 0.8, item: null },
  fever:   { walk: 0,   item: null },
  scared:  { walk: 0,   item: 'latte', every: 1.8, act: 0.7 },   // panic: quick latte gulps
  worried: { walk: 0.5, item: 'latte', every: 3,   act: 1.0 },   // nervous sips while pacing
  sleep:   { walk: 0,   item: null }
};

// Jojo's pose at a moment in time. u = seconds since the mood started.
// Returns which item is up (at his mouth) or down (in his hand), and how far the smoke has gone.
function poseAt(mood, u) {
  const b = BEHAVIOUR[mood], pose = { vape: null, latte: null };
  let acting = false, exhale = null;
  if (b.item) {
    const k = u % b.every;                          // where we are in the repeating cycle
    acting = k < b.act;                             // during the action the item is at his mouth
    pose[b.item] = acting ? 'up' : 'down';
    if (b.item === 'vape' && k >= b.act && k < b.act + 2.2) exhale = (k - b.act) / 2.2;   // smoke after the puff
  }
  return { pose, acting, exhale };
}
