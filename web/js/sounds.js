// sounds.js: Jojo's sounds (owner: Youssef). Real CC0 recordings where they exist, Web Audio for the rest.

// All of Jojo's sounds are made in code with the Web Audio API: no recordings needed.
// Each sound is a small recipe of tones (oscillators) and breath (filtered noise).
let soundOn=false, actx=null, noiseBuf=null;
function ac(){ if (!actx){ actx=new (window.AudioContext||window.webkitAudioContext)();
  noiseBuf=actx.createBuffer(1,actx.sampleRate*2,actx.sampleRate); const d=noiseBuf.getChannelData(0);
  for (let i=0;i<d.length;i++) d[i]=Math.random()*2-1; } return actx; }
function env(g,t0,vol,att,dur){ g.gain.setValueAtTime(0.0001,t0); g.gain.linearRampToValueAtTime(vol,t0+att); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); }
// a tone: frequency f (to "to"), wave type, optional vibrato and filter
function tone(f,dur,{delay=0,type='sine',vol=.12,to=null,att=.02,vib=0,vibRate=6,lp=null}={}){
  const a=ac(), t0=a.currentTime+delay, o=a.createOscillator(), g=a.createGain();
  o.type=type; o.frequency.setValueAtTime(f,t0); if (to) o.frequency.exponentialRampToValueAtTime(to,t0+dur);
  if (vib){ const l=a.createOscillator(), lg=a.createGain(); l.frequency.value=vibRate; lg.gain.value=vib; l.connect(lg).connect(o.frequency); l.start(t0); l.stop(t0+dur); }
  let node=o; if (lp){ const f2=a.createBiquadFilter(); f2.type='lowpass'; f2.frequency.value=lp; o.connect(f2); node=f2; }
  env(g,t0,vol,att,dur); node.connect(g).connect(a.destination); o.start(t0); o.stop(t0+dur+.05);
}
// breath: noise through a band-pass filter that slides from f1 to f2; "wob" makes it bubble or rattle
function breath(dur,{delay=0,f1=1000,f2=600,q=.8,vol=.2,att=.2,wob=0,wobRate=20}={}){
  const a=ac(), t0=a.currentTime+delay, n=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain();
  n.buffer=noiseBuf; f.type='bandpass'; f.Q.value=q; f.frequency.setValueAtTime(f1,t0); f.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  env(g,t0,vol,att,dur);
  if (wob){ const l=a.createOscillator(), lg=a.createGain(), w=a.createGain(); l.frequency.value=wobRate; lg.gain.value=wob; w.gain.value=1-wob;
    l.connect(lg).connect(w.gain); n.connect(f).connect(w).connect(g); l.start(t0); l.stop(t0+dur); }
  else n.connect(f).connect(g);
  g.connect(a.destination); n.start(t0,Math.random()); n.stop(t0+dur+.05);
}
const SFX = {
  happy:  ()=>{ [523,659,784].forEach((f,i)=>tone(f,.18,{delay:i*.09,type:'triangle',vol:.12})); tone(1047,.35,{delay:.27,type:'sine',vol:.08}); },
  sigh:   ()=>{ breath(1.3,{f1:900,f2:380,vol:.22,att:.3}); tone(250,1.1,{to:160,vol:.035,att:.25,lp:600}); },
  growl:  ()=>{ tone(70,.9,{type:'sawtooth',vol:.09,to:52,vib:8,vibRate:11,lp:320}); tone(95,.5,{delay:.75,type:'sawtooth',vol:.07,to:60,vib:6,vibRate:9,lp:300}); },
  pant:   ()=>{ for (let i=0;i<4;i++){ breath(.16,{delay:i*.26,f1:1600,f2:1300,vol:.22,att:.04}); breath(.14,{delay:i*.26+.13,f1:1100,f2:900,vol:.16,att:.03}); } },
  scream: ()=>{ tone(620,.55,{type:'sawtooth',vol:.06,to:1250,vib:25,vibRate:9,lp:2800,att:.03}); breath(.5,{f1:2500,f2:3000,vol:.08,att:.05}); },
  hmm:    ()=>{ tone(210,.45,{vol:.12,vib:3,vibRate:5,lp:800,att:.06}); tone(185,.6,{delay:.45,vol:.12,vib:4,vibRate:5,lp:800,att:.06}); },
  snore:  ()=>{ breath(1.1,{f1:260,f2:200,q:2,vol:.45,att:.5,wob:.85,wobRate:28}); tone(420,.5,{delay:1.15,vol:.04,to:330,att:.1}); breath(.6,{delay:1.15,f1:700,f2:500,vol:.08,att:.1}); },
  puff:   ()=>{ breath(1.1,{f1:2600,f2:1900,q:1.2,vol:.16,att:.9}); for (let i=0;i<14;i++) breath(.012,{delay:.1+Math.random()*.9,f1:4000,f2:3800,q:4,vol:.12,att:.002}); },
  exhale: ()=>{ breath(1.7,{f1:750,f2:280,q:.7,vol:.26,att:.08}); },
  sip:    ()=>{ breath(.6,{f1:650,f2:1700,q:3,vol:.25,att:.05,wob:.9,wobRate:19}); tone(180,.4,{delay:.65,vol:.07,vib:2,lp:600,att:.05}); },
  gulp:   ()=>{ [0,.32].forEach(d=>{ tone(320,.13,{delay:d,vol:.16,to:110,att:.005}); breath(.05,{delay:d+.1,f1:1500,f2:1400,q:3,vol:.1,att:.005}); }); },
  yawn:   ()=>{ tone(240,1.5,{type:'sawtooth',vol:.05,to:170,vib:6,vibRate:4,lp:900,att:.35}); breath(1.4,{f1:600,f2:350,vol:.12,att:.4}); },
  woof:   ()=>{ [0,.3].forEach(d=>{ tone(480,.16,{delay:d,type:'sawtooth',vol:.13,to:170,lp:1400,att:.008}); breath(.12,{delay:d,f1:950,f2:700,q:1.5,vol:.25,att:.005}); }); },
  dgrowl: ()=>{ tone(95,1.0,{type:'sawtooth',vol:.08,vib:10,vibRate:24,lp:450,att:.15}); },
  badge:  ()=>{ [523,659,784,1047].forEach((f,i)=>tone(f,.3,{delay:i*.08,type:'triangle',vol:.1})); tone(1568,.5,{delay:.36,vol:.05}); }
};
// Real recordings (CC0, from BigSoundBank; see web/sounds/CREDITS.md). Each plays a short slice:
// start = where in the clip to begin (seconds), dur = how long to play, rate = speed (below 1 = slower and deeper).
const REAL = {                                     // start points measured where each recording's sound begins
  woof:   {file:'dog-bark',  start:0,   dur:3},
  dgrowl: {file:'dog-growl', start:.2,  dur:3.5},
  snore:  {file:'snore',     start:.4,  dur:4},
  sigh:   {file:'sigh',      start:1.8, dur:3},
  exhale: {file:'sigh',      start:1.8, dur:2.6, rate:.85},
  yawn:   {file:'yawn',      start:1.0, dur:3.5},
  sip:    {file:'sip',       start:.3,  dur:3},
  growl:  {file:'stomach',   start:.1,  dur:2.2},
  pant:   {file:'pant',      start:0,   dur:3}
};
function playReal(r){
  const a=new Audio('sounds/'+r.file+'.mp3'); a.preload='auto'; a.playbackRate=r.rate||1;
  a.addEventListener('loadedmetadata',()=>{ a.currentTime=r.start||0; a.play().catch(()=>{}); },{once:true});
  setTimeout(()=>{ const fade=setInterval(()=>{ if (a.volume<=.1){ a.pause(); clearInterval(fade); } else a.volume=Math.max(0,a.volume-.1); },40); }, r.dur*1000);
}
Object.keys(REAL).forEach(k=>{ SFX[k]=()=>playReal(REAL[k]); });   // real recordings replace the code-made versions
const MOOD_SOUND = {happy:'happy', tired:'sigh', hungry:'growl', fever:'pant', scared:'scream', worried:'hmm', sleep:'yawn'};   // falling asleep: a yawn, then snoring
function play(key){ if (soundOn && SFX[key]) SFX[key](); }
