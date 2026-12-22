// data.js: reads the files the other parts write into the shared data folder (owner: Youssef).
//   history.csv  - Raghad's collector, one line every N seconds
//   alerts.log   - Raghad (Tired, Hungry, Feverish) and Nadeen's guard dog (Scared): timestamp,source,mood,message
//   guard.json   - Nadeen's guard dog: {"scared":true/false, "event_count":..., "findings":[...]}
//   brain.json   - Nadeen's brain: {"predicted_mood":..., "reason":...} (format still to be agreed)

const DATA = 'data/';     // the shared syspet-data volume is mounted here in the web container

// Fetch a file as text. "?t=" + time stops the browser from showing an old copy.
// A missing file gives '' (empty), so the page keeps working before every part exists.
async function getText(name) {
  try {
    const res = await fetch(DATA + name + '?t=' + Date.now());
    return res.ok ? await res.text() : '';
  } catch (e) {
    return '';
  }
}

async function getJSON(name) {
  const text = await getText(name);
  try { return text ? JSON.parse(text) : null; } catch (e) { return null; }
}

// A file can end with junk if the computer or Docker stopped in the middle of a write
// (we saw a block of zero bytes at the end of alerts.log). Remove those bytes first.
function clean(text) {
  return text.replace(/\0/g, '');
}

// history.csv -> a list of rows like { timestamp: '...', cpu_pct: '6.2', ... }, named by the header line
function parseCSV(text) {
  const lines = clean(text).trim().split('\n');
  if (lines.length < 2) return [];
  const names = lines[0].split(',');
  const complete = lines.slice(1).filter(line => line.split(',').length === names.length);   // skip broken lines
  return complete.map(line => {
    const values = line.split(',');
    const row = {};
    names.forEach((name, i) => { row[name] = values[i] === undefined ? '' : values[i]; });
    return row;
  });
}

// alerts.log -> the newest 5 alerts, newest first
function lastAlerts(text, count) {
  const lines = clean(text).trim().split('\n');
  const complete = lines.filter(line => line.split(',').length >= 4);   // time,source,mood,message
  return complete.slice(-count).reverse().map(line => {
    const [time, source, mood, ...rest] = line.split(',');
    return { time, source, mood, message: rest.join(',') };
  });
}

// Read everything at once.
async function readAll() {
  const [history, alerts, guard, brain] = await Promise.all([
    getText('history.csv'), getText('alerts.log'), getJSON('guard.json'), getJSON('brain.json')
  ]);
  return { rows: parseCSV(history), alerts: lastAlerts(alerts, 5), guard, brain };
}
