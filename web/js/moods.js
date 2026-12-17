// moods.js: which mood Jojo is in, and what he does in each mood (owner: Youssef).

// ---- thresholds: the team's, from Raghad's stress diary (DESIGN.md section B) ----
const T = {
  load: 0.5,          // Tired: load average above this...
  cpu: 5,             // ...or CPU % above this
  diskDrop: 0.5,      // Hungry: free disk this many GB below the first line of the history
  temp: 80,           // Feverish: temperature above this, when the machine has a sensor
  iowait: 10,         // Feverish: iowait % above this, when there is no sensor (WSL)
  idleCpu: 0.5,       // Sleeping: CPU % below this...
  idleSeconds: 180    // ...for 3 minutes in a row
};

// When two moods are true at the same time, the first one in this list wins (DESIGN.md).
const PRIORITY = ['scared', 'fever', 'hungry', 'tired', 'worried', 'sleep', 'happy'];

// Which moods are true right now?
// rows = all history lines (oldest first), guard = guard.json, brain = brain.json (null if missing).
function trueMoods(rows, guard, brain) {
  const on = { happy: true };                       // Happy is always possible: it is the default
  const now = rows[rows.length - 1];
  if (!now) return on;                              // no data yet

  if (guard && guard.scared) on.scared = true;      // the guard dog found something

  if (now.temp_c !== '') {                          // a real temperature sensor exists
    if (+now.temp_c > T.temp) on.fever = true;
  } else if (+now.iowait_pct > T.iowait) {          // no sensor: use the extra metric
    on.fever = true;
  }

  if (+rows[0].disk_free_gb - +now.disk_free_gb > T.diskDrop) on.hungry = true;

  if (+now.load1 > T.load || +now.cpu_pct > T.cpu) on.tired = true;

  if (brain && brain.predicted_mood && brain.predicted_mood !== 'happy') on.worried = true;

  // Sleeping: every line of the last 3 minutes had almost no CPU use
  const recent = rows.filter(r => +now.epoch - +r.epoch <= T.idleSeconds);
  const longEnough = +now.epoch - +recent[0].epoch >= T.idleSeconds - 10;
  if (longEnough && recent.every(r => +r.cpu_pct < T.idleCpu)) on.sleep = true;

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
  tired:   ['[=_=]zz', r => 'Ta3ban... load ' + r.load1 + ', CPU ' + r.cpu_pct + '%.'],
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
