// app.js: the live page. Reads the data, picks Jojo's mood, and animates Jojo and the guard dog (owner: Youssef).

const STYLE = 'flat';                    // vape drawing style chosen by Youssef (option 3)
const NAMES = { happy: 'Happy', tired: 'Tired', hungry: 'Hungry', fever: 'Feverish',
                scared: 'Scared', worried: 'Worried', sleep: 'Sleeping' };

let data = { rows: [], alerts: [], guard: null, brain: null };   // filled by refresh()
let mood = null, moodStart = 0;          // the current mood and when it started (seconds)
let prevPose = {};                       // last frame's pose, to know when an action starts
let x = 140, dir = 1, walkPhase = 0;     // Jojo's position, direction and step
let dogX = 0, lastBarks = null, lastT = null;
const jojoEl = document.getElementById('jojo');
const layers = makeStack(jojoEl, STYLE); // two canvases: pixel Jojo, and the smooth vape/latte on top

// ---------- 1. read the shared files every 5 seconds ----------
async function refresh() {
  data = await readAll();
  showNumbers();
  showAlerts();
  showStatus();
}
refresh();
setInterval(refresh, 5000);

function newest() { return data.rows[data.rows.length - 1]; }

function showNumbers() {
  const r = newest();
  const set = (id, text) => { document.getElementById(id).textContent = text; };
  if (!r) return;
  set('cpu', r.cpu_pct + ' %');
  set('load', r.load1);
  set('mem', r.mem_used_pct + ' %');
  set('disk', r.disk_free_gb + ' GB free');
  set('net', '↓ ' + r.net_rx_kbps + '  ↑ ' + r.net_tx_kbps + ' KB/s');
  set('iowait', r.iowait_pct + ' %');
  set('temp', r.temp_c === '' ? 'no sensor' : r.temp_c + ' °C');
}

function showAlerts() {
  const list = document.getElementById('alerts');
  list.innerHTML = '';
  if (data.alerts.length === 0) { list.innerHTML = '<li class="none">No alerts yet</li>'; return; }
  data.alerts.forEach(a => {
    const li = document.createElement('li');
    li.innerHTML = '<span class="badge"></span><span class="when"></span><span class="msg"></span>';
    li.querySelector('.badge').textContent = a.mood;
    li.querySelector('.badge').classList.add(a.mood.toLowerCase());
    li.querySelector('.when').textContent = a.time;
    li.querySelector('.msg').textContent = a.message;            // textContent: never run text from a file as HTML
    list.appendChild(li);
  });
}

function showStatus() {
  const r = newest(), status = document.getElementById('status');
  if (!r) { status.textContent = 'Waiting for the collector...'; return; }
  const age = Math.round(Date.now() / 1000 - +r.epoch);
  status.textContent = age > 30 ? 'No new data for ' + age + ' s: is the collector running?' : 'Live · ' + r.timestamp;
  status.classList.toggle('stale', age > 30);
}

// ---------- 2. sound on/off (browsers only allow sound after a click) ----------
const soundBtn = document.getElementById('soundBtn');
soundBtn.onclick = () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? '🔊 Sound: on' : '🔇 Sound: off';
  if (soundOn) { ac().resume(); play(MOOD_SOUND[mood || 'happy']); }
};

// ---------- 3. day, sunset or night from the real clock ----------
function phaseNow() {
  const h = new Date().getHours();
  return h >= 6 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'sunset' : 'night';
}

// ---------- 4. one animation frame ----------
const scene = document.getElementById('scene'), bg = document.getElementById('bg');
const bubble = document.getElementById('bubble'), dogwrap = document.getElementById('dogwrap');
const dogcv = document.getElementById('dogcv'), dogbubble = document.getElementById('dogbubble');

function frame(time) {
  const dt = lastT === null ? 0 : Math.min(0.2, time - lastT);
  lastT = time;

  if (bg.width !== scene.clientWidth) { bg.width = scene.clientWidth; bg.height = scene.clientHeight; }
  renderBG(bg, phaseNow(), time);

  // the mood: which moods are true, then the one with the highest priority
  const m = pickMood(trueMoods(data.rows, data.guard, data.brain));
  if (m !== mood) {
    if (mood !== null) {                                  // no sound for the very first mood
      play(MOOD_SOUND[m]);
      if (m === 'scared') setTimeout(() => play('woof'), 600);
      if (m === 'worried') setTimeout(() => play('dgrowl'), 900);
      if (m === 'sleep') setTimeout(() => play('snore'), 1700);
    }
    mood = m;
    moodStart = time;
    document.title = 'SysPet · ' + NAMES[m];
  }

  // what Jojo is doing, and walking left and right
  const b = BEHAVIOUR[m], { pose, acting, exhale } = poseAt(m, time - moodStart);
  const walking = b.walk > 0 && !acting;
  if (walking) {
    const maxX = scene.clientWidth - 219;
    x += dir * b.walk * 70 * dt;
    if (x > maxX) { x = maxX; dir = -1; }
    if (x < 130) { x = 130; dir = 1; }
    walkPhase += dt * 9 * b.walk;
  }
  jojoEl.style.left = x + 'px';

  // sounds for actions: a puff, the exhale, a sip or a gulp
  if (pose.vape === 'up' && prevPose.vape !== 'up') play('puff');
  if (exhale !== null && prevPose.exhale === null) play('exhale');
  if (pose.latte === 'up' && prevPose.latte !== 'up') play(m === 'scared' ? 'gulp' : 'sip');
  prevPose = { vape: pose.vape, latte: pose.latte, exhale };

  // draw Jojo: the pixel layer, then the smooth layer on top
  const opt = { walk: walking ? walkPhase : null, pose, exhale };
  renderPixel(layers.px, m, time, opt);
  renderSmooth(layers.sm, m, time, opt, STYLE);

  // the speech bubble: ASCII face + a sentence with the real numbers
  bubble.style.left = Math.max(0, Math.min(scene.clientWidth - 236, x - 6)) + 'px';
  bubble.querySelector('b').textContent = SAY[m][0];
  bubble.querySelector('span').textContent = SAY[m][1](newest() || {}, data.guard, data.brain);

  // the guard dog follows Jojo, and barks again each time the guard finds a new problem
  dogX += (Math.max(0, x - 100) - dogX) * Math.min(1, dt * 2.5);
  dogwrap.style.left = dogX + 'px';
  const dogState = m === 'scared' ? 'bark' : m === 'sleep' ? 'sleep' : m === 'worried' ? 'alert' : 'sit';
  renderDog(dogcv, dogState, time);
  dogbubble.style.display = dogState === 'bark' && Math.sin(time * 6) > 0 ? 'block' : 'none';
  dogbubble.style.left = (dogX + 70) + 'px';
  const barks = data.guard ? data.guard.event_count : null;
  if (lastBarks !== null && barks > lastBarks) play('woof');
  lastBarks = barks;
}

// about 12 frames a second is enough for pixel art
let lastFrame = 0;
function loop(now) {
  if (now - lastFrame > 80) { lastFrame = now; frame(now / 1000); }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
