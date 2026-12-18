// art.js: everything Jojo's world looks like (owner: Youssef).
// Jojo is drawn with simple shapes, then snapped to a pixel grid (renderPixel).
// The things he holds (vape, latte) and the smoke are drawn smooth on a second layer (renderSmooth).

// ================= palette =================
const P = {
  ol:'#1A1411', skin:'#D9A47E', skinD:'#B98060', blush:'#E98A8A', hair:'#231812', hairH:'#3E2C21',
  fade:'#5B4A40', w:'#FFFFFF', eyeW:'#F7F3EE', iris:'#3A2418', lip:'#B86A5E', mouthD:'#5A1E1E',
  tongue:'#E26C7C', shirt:'#1C1C1E', shirtH:'#2E2E31', pants:'#3A3A3C', shoe:'#F4F4F2', watch:'#C9CDD1',
  glass:'#CFDCE3', latteT:'#EEDFC4', latteB:'#A8714A', cup:'#DDE6EA', ice:'#9CC9F0', red:'#E24B4A',
  sweat:'#8EC5F2', z:'#6C63D9', gold:'#F4C542', bun:'#C98A3C', patty:'#6B3A1E', lettuce:'#5DAA4A',
  bags:'#8C6A70', steam:'#F08A4B'
};
const LW = 220, LH = 270;

// ================= helpers =================
function ell(c,x,y,rx,ry,fill,stroke,lw){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw||3;c.strokeStyle=stroke;c.stroke()}}
function rr(c,x,y,w,h,r,fill,stroke,lw){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw||3;c.strokeStyle=stroke;c.stroke()}}
function line(c,pts,lw,color){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.lineWidth=lw;c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';c.stroke()}
function curve(c,x1,y1,cx,cy,x2,y2,lw,color){c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(cx,cy,x2,y2);c.lineWidth=lw;c.strokeStyle=color;c.lineCap='round';c.stroke()}
function drop(c,x,y,s){c.beginPath();c.moveTo(x,y-s*1.7);c.bezierCurveTo(x+s,y-s*.3,x+s,y+s,x,y+s);c.bezierCurveTo(x-s,y+s,x-s,y-s*.3,x,y-s*1.7);c.fillStyle=P.sweat;c.fill();c.lineWidth=1.5;c.strokeStyle=P.ol;c.stroke()}
function facePath(c){c.beginPath();c.moveTo(100,34);c.bezierCurveTo(140,34,159,62,157,98);c.bezierCurveTo(155,132,128,160,100,162);c.bezierCurveTo(72,160,45,132,43,98);c.bezierCurveTo(41,62,60,34,100,34);c.closePath()}
function arm(c,x1,y1,x2,y2){ line(c,[x1,y1,x2,y2],17,P.ol); line(c,[x1,y1,x2,y2],12,P.skin); }

// ================= body =================
function legs(c,walk){
  const a = walk==null ? 0 : Math.min(0,Math.sin(walk)*4), b = walk==null ? 0 : Math.min(0,-Math.sin(walk)*4);
  rr(c,84,222+a,14,16,3,P.pants,P.ol,2.5); rr(c,102,222+b,14,16,3,P.pants,P.ol,2.5);
  rr(c,76,234+a,24,11,5,P.shoe,P.ol,2.5);  rr(c,100,234+b,24,11,5,P.shoe,P.ol,2.5);
}
function latteCup(c){                       // cup drawn around (0,0): top y=-20, bottom y=+20
  c.save(); c.beginPath(); c.moveTo(-12,-20); c.lineTo(12,-20); c.lineTo(9,20); c.lineTo(-9,20); c.closePath();
  c.fillStyle=P.cup; c.fill(); c.clip(); c.fillStyle=P.latteT; c.fillRect(-14,-14,28,12); c.fillStyle=P.latteB; c.fillRect(-14,-2,28,24);
  rr(c,-7,-11,6,6,1,'rgba(255,255,255,.7)'); rr(c,1,-7,6,6,1,'rgba(255,255,255,.7)'); c.restore();
  c.beginPath(); c.moveTo(-12,-20); c.lineTo(12,-20); c.lineTo(9,20); c.lineTo(-9,20); c.closePath(); c.lineWidth=2; c.strokeStyle=P.ol; c.stroke();
  ell(c,0,-20,13,4,P.w,P.ol,2);
}
function torso(c,pose){
  rr(c,88,150,24,22,6,P.skinD);
  rr(c,50,172,24,32,11,P.shirt,P.ol,3); rr(c,126,172,24,32,11,P.shirt,P.ol,3);
  rr(c,62,166,76,62,18,P.shirt,P.ol,3);
  curve(c,86,168,100,178,114,168,3,P.shirtH);
  if (pose.vape!=='up'){ rr(c,53,198,15,26,7,P.skin,P.ol,2.5); rr(c,53,213,15,3,1,P.hair); }       // left arm + bracelet
  if (pose.latte!=='up'){ rr(c,132,198,15,26,7,P.skin,P.ol,2.5); rr(c,130,211,19,7,2,P.watch,P.ol,2); rr(c,136,212,7,5,1,P.iris); }
}
function raisedArms(c,pose){
  if (pose.vape==='up') arm(c,60,196,72,190);                              // hand is drawn on the smooth layer
  if (pose.latte==='up') arm(c,140,192,121,178);                           // cup and hand are on the smooth layer
}

// ================= head =================
function head(c,mood){
  ell(c,42,104,9,14,P.skin,P.ol,3); ell(c,158,104,9,14,P.skin,P.ol,3);
  ell(c,43,105,4,7,P.skinD); ell(c,157,105,4,7,P.skinD);
  facePath(c); c.fillStyle=P.skin; c.fill(); c.lineWidth=3; c.strokeStyle=P.ol; c.stroke();
  c.save(); facePath(c); c.clip();
  c.fillStyle=P.fade; c.globalAlpha=.85; c.fillRect(38,52,14,52); c.fillRect(148,52,14,52);
  c.globalAlpha=.16; c.beginPath(); c.moveTo(44,112); c.bezierCurveTo(48,142,72,161,100,163); c.bezierCurveTo(128,161,152,142,156,112);
  c.lineWidth=16; c.strokeStyle=P.hair; c.stroke(); c.globalAlpha=1;
  if (mood==='fever'){ c.fillStyle='rgba(226,75,74,.30)'; c.fillRect(30,30,140,140); }
  if (mood==='scared'){ const g=c.createLinearGradient(0,50,0,112); g.addColorStop(0,'rgba(120,150,230,.75)'); g.addColorStop(1,'rgba(120,150,230,0)'); c.fillStyle=g; c.fillRect(30,30,140,90); }
  c.restore();
  const curls=[[56,62,19],[66,42,22],[86,30,22],[108,24,24],[130,31,22],[146,48,19],[152,66,13],[48,74,11]];
  if (mood==='scared') curls.push([80,10,10],[104,4,11],[128,10,10],[60,24,9],[146,26,9]);
  curls.forEach(([x,y,r])=>ell(c,x,y,r+3,r+3,P.ol));
  curls.forEach(([x,y,r])=>ell(c,x,y,r,r,P.hair));
  ell(c,84,64,8,8,P.hair); ell(c,78,72,5.5,5.5,P.hair); curve(c,74,58,70,70,77,77,3,P.ol);
  [[90,34,10],[116,27,10],[139,41,8],[64,46,8]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,Math.PI*1.1,Math.PI*1.65);c.lineWidth=3;c.strokeStyle=P.hairH;c.stroke()});
}
const BROWS = {
  normal:[64,80,78,76,92,78], happy:[64,77,78,68,92,74], tired:[66,84,80,80,92,79],
  hungry:[64,74,78,68,92,72], fever:[64,82,80,80,92,75], scared:[64,70,78,60,92,68],
  worried:[64,82,80,80,92,71], sleep:[64,82,78,80,92,82]
};
function brows(c,mood){ const b=BROWS[mood]||BROWS.normal;
  curve(c,b[0],b[1],b[2],b[3],b[4],b[5],7,P.hair); curve(c,200-b[0],b[1],200-b[2],b[3],200-b[4],b[5],7,P.hair); }
function eye(c,cx,cy,mood){
  if (mood==='happy'){ curve(c,cx-10,cy+3,cx,cy-10,cx+10,cy+3,4.5,P.ol); return; }
  if (mood==='sleep'){ curve(c,cx-10,cy-1,cx,cy+9,cx+10,cy-1,4,P.ol); return; }
  if (mood==='fever'){ c.beginPath(); for(let a=0;a<Math.PI*5;a+=.2){const r=1+a*1.6;c.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)} c.lineWidth=2.5;c.strokeStyle=P.ol;c.stroke(); return; }
  if (mood==='scared'){ ell(c,cx,cy,12,12,P.eyeW,P.ol,2.5); ell(c,cx,cy+1,2.8,2.8,P.ol); return; }
  c.save(); c.beginPath(); c.ellipse(cx,cy,12,8.5,0,0,Math.PI*2); c.fillStyle=P.eyeW; c.fill(); c.clip();
  let ix=cx, iy=cy+1, ir=6.5;
  if (mood==='worried') ix=cx+5;
  if (mood==='hungry'){ ix=cx+3; iy=cy-1; ir=7.5; }
  ell(c,ix,iy,ir,ir,P.iris); ell(c,ix,iy,3,3,'#000'); ell(c,ix-2,iy-2.5,2.2,2.2,P.w);
  if (mood==='hungry') ell(c,ix+2.5,iy+2,1.4,1.4,P.w);
  if (mood==='tired'){ c.fillStyle=P.skin; c.fillRect(cx-13,cy-10,26,10); }
  c.restore();
  if (mood==='tired'){ line(c,[cx-12,cy,cx+12,cy],3.5,P.ol); curve(c,cx-9,cy+10,cx,cy+15,cx+9,cy+10,3,P.bags); }
  else curve(c,cx-13,cy-1,cx,cy-12,cx+13,cy-1,3.5,P.ol);
}
function glasses(c,mood){
  const dy = mood==='sleep' ? -40 : 0;
  [[59,78],[103,78]].forEach(([x,y])=>{
    rr(c,x,y+dy,38,31,11, mood==='fever'?'rgba(255,255,255,.55)':'rgba(220,235,245,.18)');
    rr(c,x,y+dy,38,31,11,null,P.glass,4); rr(c,x,y+dy,38,31,11,null,'rgba(26,20,17,.35)',1);
    line(c,[x+27,y+5+dy,x+31,y+11+dy],2.5,'rgba(255,255,255,.85)');
  });
  curve(c,97,88+dy,100,84+dy,103,88+dy,3.5,P.glass);
  line(c,[59,88+dy,45,94+dy],3.5,P.glass); line(c,[141,88+dy,155,94+dy],3.5,P.glass);
}
function nose(c){ curve(c,103,97,109,111,104,120,3,P.skinD); curve(c,94,121,100,126,106,121,2.5,P.skinD); }
function beard(c){
  c.beginPath(); c.moveTo(83,132); c.quadraticCurveTo(100,124,117,132); c.lineTo(118,135); c.quadraticCurveTo(100,129,82,135); c.closePath(); c.fillStyle=P.hair; c.fill();
  c.beginPath(); c.moveTo(89,148); c.quadraticCurveTo(100,145,111,148); c.quadraticCurveTo(113,159,100,164); c.quadraticCurveTo(87,159,89,148); c.fillStyle=P.hair; c.fill();
  rr(c,98,141,4,5,2,P.hair);
}
function mouth(c,m){
  if (m==='sip'||m==='puff'){ ell(c,100,140,4.5,4,P.mouthD,P.ol,1.5); return; }
  if (m==='happy'){ c.beginPath(); c.moveTo(84,136); c.lineTo(116,136); c.quadraticCurveTo(114,156,100,156); c.quadraticCurveTo(86,156,84,136);
    c.fillStyle=P.mouthD; c.fill(); c.lineWidth=2.5; c.strokeStyle=P.ol; c.stroke(); rr(c,87,136,26,5,2,P.w); ell(c,100,151,8,3.5,P.tongue); return; }
  if (m==='tired'){ ell(c,100,142,7,10,P.mouthD,P.ol,2.5); ell(c,100,148,4,2.5,P.tongue); return; }
  if (m==='hungry'){ curve(c,88,138,100,142,112,138,3,P.lip);
    c.save(); c.translate(108,143); c.rotate(.35); ell(c,0,0,9,6,P.tongue,P.ol,2); line(c,[-5,0,5,0],1.5,'#B04558'); c.restore(); drop(c,89,146,3); return; }
  if (m==='fever'){ curve(c,91,142,100,135,109,142,3,P.mouthD); return; }
  if (m==='scared'){ ell(c,100,144,9,11,P.mouthD,P.ol,2.5); rr(c,93,134,14,4,1,P.w); return; }
  if (m==='worried'){ line(c,[88,140,94,136,100,140,106,136,112,140],3,P.mouthD); return; }
  if (m==='sleep'){ ell(c,100,140,3.5,4,P.mouthD); return; }
  curve(c,90,139,100,141,110,139,3,P.lip);
}
function signs(c,mood,t){
  if (mood==='happy') [[176,20],[30,40],[186,70]].forEach(([x,y],i)=>{const s=5+2*Math.sin(t*4+i);line(c,[x-s,y,x+s,y],2.5,P.gold);line(c,[x,y-s,x,y+s],2.5,P.gold)});
  if (mood==='tired'){ rr(c,166,0,32,16,3,P.w,P.ol,2.5); rr(c,198,5,4,6,1,P.ol); rr(c,169,3,7,10,1,P.red); }
  if (mood==='hungry'){ ell(c,158,40,3.5,3.5,P.w,P.ol,1.5); ell(c,167,29,5.5,5.5,P.w,P.ol,1.5); ell(c,186,8,26,20,P.w,P.ol,2);
    c.beginPath(); c.ellipse(186,6,13,8,0,Math.PI,0); c.fillStyle=P.bun; c.fill(); line(c,[173,7,199,7],3,P.lettuce);
    rr(c,173,8,26,5,2,P.patty); rr(c,174,13,24,5,2,P.bun);
    const k=Math.sin(t*12)*1.5; line(c,[80,200+k,85,196,90,200+k,95,196],2,P.w); line(c,[105,200-k,110,196,115,200-k,120,196],2,P.w); }
  if (mood==='fever'){ c.save(); c.translate(100,14); c.rotate(-.18); rr(c,-30,-12,60,24,11,P.ice,P.ol,2.5); line(c,[-20,-5,4,-5],3,'rgba(255,255,255,.8)'); c.restore();
    for (let i=0;i<3;i++){ const ph=(t*.8+i/3)%1, x=[36,164,150][i]; c.globalAlpha=1-ph; line(c,[x,60-ph*30,x+4,52-ph*30,x,44-ph*30,x+4,36-ph*30],3,P.steam); }
    c.globalAlpha=1; drop(c,40,80,4); drop(c,162,86,4); drop(c,150,62,3); }
  if (mood==='scared'){ [[178,8],[194,12]].forEach(([x,y])=>{ rr(c,x,y,7,22,3,P.red,P.ol,2); ell(c,x+3.5,y+30,4,4,P.red,P.ol,2); }); drop(c,38,72,4); drop(c,164,72,4); }
  if (mood==='worried'){ ell(c,184,20,15,15,P.w,P.ol,2.5); line(c,[184,20,184,10],2.5,P.ol); line(c,[184,20,191,24],2.5,P.ol); drop(c,152,70,5); }
  if (mood==='sleep'){ for (let i=0;i<3;i++){ const ph=(t*.35+i/3)%1; c.globalAlpha=1-ph; c.font='bold '+(12+ph*14)+'px system-ui';
      c.fillStyle=P.z; c.fillText('Z',150+ph*40,50-ph*50); } c.globalAlpha=1;
    const r=5+3*Math.sin(t*2); ell(c,111,124,r,r,'rgba(156,201,240,.45)',P.sweat,1.5); }
}

// ================= whole character (pixel layer) =================
// opt = { walk: phase or null, pose: { vape: null|'down'|'up', latte: null|'down'|'up' } }
function place(c,mood,t,opt){
  const shake = mood==='scared' ? Math.sin(t*45)*1.5 : 0;
  const bob = opt.walk==null ? 0 : -Math.abs(Math.sin(opt.walk))*3;
  c.translate(10+shake,18+bob);
}
function drawJojo(c,mood,t,opt){
  c.save(); place(c,mood,t,opt);
  legs(c,opt.walk); torso(c,opt.pose); head(c,mood); brows(c,mood);
  eye(c,78,94,mood); eye(c,122,94,mood); glasses(c,mood); nose(c); beard(c);
  mouth(c, opt.pose.latte==='up' ? 'sip' : opt.pose.vape==='up' ? 'puff' : mood);
  if (mood==='happy'||mood==='hungry'){ c.globalAlpha=.7; ell(c,64,122,9,5,P.blush); ell(c,136,122,9,5,P.blush); c.globalAlpha=1; }
  if (mood==='fever'){ ell(c,64,122,11,7,'rgba(226,75,74,.8)'); ell(c,136,122,11,7,'rgba(226,75,74,.8)'); }
  raisedArms(c,opt.pose); signs(c,mood,t);
  c.restore();
}
const PAL = Object.values(P).filter(v=>v[0]==='#').map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
function nearest(r,g,b){ let best=PAL[0],d=1e9; for(const p of PAL){const e=(p[0]-r)**2+(p[1]-g)**2+(p[2]-b)**2; if(e<d){d=e;best=p}} return best; }
function renderPixel(cv,mood,t,opt){
  const s=1/3, w=cv.width, h=cv.height, off=document.createElement('canvas'); off.width=w; off.height=h;
  const oc=off.getContext('2d'); oc.scale(s,s); drawJojo(oc,mood,t,opt);
  const data=oc.getImageData(0,0,w,h).data, out=cv.getContext('2d'), img=out.createImageData(w,h), d=img.data;
  const solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&data[(y*w+x)*4+3]>110;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const i=(y*w+x)*4;
    if(solid(x,y)){ const p=nearest(data[i],data[i+1],data[i+2]); d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255; }
    else if(solid(x+1,y)||solid(x-1,y)||solid(x,y+1)||solid(x,y-1)){ d[i]=26;d[i+1]=20;d[i+2]=17;d[i+3]=255; } }
  out.putImageData(img,0,0);
}

// ================= smooth layer: the vape and the smoke =================
// The vape, drawn from the real one (front and back photos): a clear pod that tapers to a flat
// mouthpiece, a metal tube and top insert inside, a metal rim, a tall body in wavy liquid-metal
// chrome, a dark airflow panel on the side, and the green X light in a ring.
// It is drawn around its grip point (0,0): mouthpiece at y=-55, bottom at y=+32.
function podPath(c){ c.beginPath(); c.moveTo(-9,-20); c.lineTo(-9,-38); c.quadraticCurveTo(-9,-44,-6.5,-48);
  c.lineTo(-6,-52); c.quadraticCurveTo(-6,-55,-3,-55); c.lineTo(3,-55); c.quadraticCurveTo(6,-55,6,-52);
  c.lineTo(6.5,-48); c.quadraticCurveTo(9,-44,9,-38); c.lineTo(9,-20); c.closePath(); }
function bodyPath(c){ c.beginPath(); c.roundRect(-9,-20,18,52,[2,2,8,8]); }
function vapeArt(c,style,noHand){
  const OL = style==='photo' ? '#5E676F' : P.ol, lw = style==='photo' ? 1 : 1.8;
  // 1. chrome body
  bodyPath(c);
  if (style==='flat'){ c.fillStyle='#D3D8DD'; }
  else { const g=c.createLinearGradient(-9,0,9,0);
    g.addColorStop(0,'#6F7880'); g.addColorStop(.18,'#C9CFD5'); g.addColorStop(.38,'#FFFFFF');
    g.addColorStop(.55,'#B4BCC3'); g.addColorStop(.8,'#E9EDF0'); g.addColorStop(1,'#7A838B'); c.fillStyle=g; }
  c.fill();
  c.save(); bodyPath(c); c.clip();
  const waves = style==='flat'
    ? [[-4,'#FFFFFF',2,.9],[4,'#9AA3AB',2,.9]]
    : [[-5,'#FFFFFF',2.2,.85],[-1,'#8A939B',1.6,.55],[3,'#FFFFFF',1.6,.7],[6,'#7F888F',1.8,.5]];
  waves.forEach(([x0,col,w,a],i)=>{ c.globalAlpha=a; c.beginPath(); c.moveTo(x0,-20);
    for (let y=-20;y<=32;y+=3) c.lineTo(x0+Math.sin(y*.18+i*1.7)*2.2,y);
    c.lineWidth=w; c.strokeStyle=col; c.stroke(); });
  c.globalAlpha=1;
  rr(c,-9,-18,3.2,13,1,'#4A4F55');                                        // airflow panel
  for (let y=-16;y<-6;y+=2) line(c,[-8.6,y,-6.4,y],.6,'#6E747A');
  c.restore();
  bodyPath(c); c.lineWidth=lw; c.strokeStyle=OL; c.stroke();
  // 2. green X light in a ring
  if (style!=='flat'){ c.shadowColor='#3DDC84'; c.shadowBlur=5; }
  ell(c,1,-1,5,5,'rgba(255,255,255,.35)','rgba(61,220,132,.85)',1.1);
  line(c,[-1.6,-3.6,3.6,1.6],1.8,'#3DDC84'); line(c,[3.6,-3.6,-1.6,1.6],1.8,'#3DDC84');
  c.shadowBlur=0;
  // 3. metal rim where the pod clicks in
  rr(c,-9.5,-22,19,3.5,1.2,'#AEB6BD',OL,lw*.8);
  // 4. clear pod with what you can see inside it
  podPath(c); c.fillStyle = style==='flat' ? 'rgba(34,38,43,.82)' : 'rgba(24,27,31,.62)'; c.fill();          // smoky see-through black, like the real pod
  c.save(); podPath(c); c.clip();
  rr(c,-6,-26,12,5,1.5,'#9AA3AB');                                        // coil base
  rr(c,-1.8,-50,3.6,27,1.5,'#B7C0C7'); line(c,[-.6,-49,-.6,-24],.8,'#FFFFFF');   // metal tube
  rr(c,-4.5,-53.5,9,3,1,'#6E767E');                                       // top insert
  if (style==='flat') line(c,[-6.5,-37,-6.5,-24],1.4,'#FFFFFF');
  else { c.globalAlpha=.9; line(c,[-7,-38,-7,-23],1.4,'#FFFFFF'); line(c,[-4.5,-50,-6,-42],1.1,'#FFFFFF');
    c.globalAlpha=.16; c.fillStyle='#FFFFFF'; c.fillRect(4,-46,3,24); c.globalAlpha=1; }
  c.restore();
  podPath(c); c.lineWidth=lw; c.strokeStyle = style==='photo' ? '#2A2E33' : OL; c.stroke();
  line(c,[-2.5,-55,2.5,-55],1.4,'#3A3F45');                               // mouthpiece slot
  // 5. fingers wrapped around it
  if (!noHand){ rr(c,-11,2,22,7,3.5,P.skin,P.ol,1.6); rr(c,-11,9,22,7,3.5,P.skin,P.ol,1.6); }
}
function smoke(c,x,y,p){                    // exhale cloud, p goes 0 -> 1
  for (let i=0;i<7;i++){ const q=p-i*.07; if(q<0||q>1) continue;
    const sx=x+q*55+Math.sin(q*7+i)*6, sy=y-q*95, r=4+q*24;
    const g=c.createRadialGradient(sx,sy,0,sx,sy,r); g.addColorStop(0,'rgba(196,204,212,'+(.85*(1-q))+')'); g.addColorStop(.6,'rgba(215,221,227,'+(.5*(1-q))+')'); g.addColorStop(1,'rgba(225,230,235,0)');
    c.fillStyle=g; c.beginPath(); c.arc(sx,sy,r,0,Math.PI*2); c.fill(); }
}

// ---------- the iced Spanish latte (smooth, same cartoon style as the vape) ----------
// Drawn around the cup's centre (0,0): dome top at y=-32, bottom at y=+22.
function cupPath(c){ c.beginPath(); c.moveTo(-13,-20); c.lineTo(13,-20); c.lineTo(9.5,22); c.quadraticCurveTo(0,24.5,-9.5,22); c.closePath(); }
function latteArt(c,straw){
  if (straw){ line(c,[3,8,7,-46],5.5,P.ol); line(c,[3,8,7,-46],3.5,'#2F8F5B'); }       // green straw
  cupPath(c); c.fillStyle='rgba(226,240,248,.45)'; c.fill();                           // clear plastic cup
  c.save(); cupPath(c); c.clip();
  // iced Spanish latte: sweet milk at the bottom, espresso on top, marbled where they meet
  c.fillStyle='#F1E6D2'; c.fillRect(-16,2,32,24);
  c.fillStyle='#6E3E20'; c.fillRect(-16,-16,32,13);
  c.fillStyle='#B07C52'; c.beginPath(); c.moveTo(-16,-4);
  for (let x=-16;x<=16;x+=2) c.lineTo(x,-3+Math.sin(x*.6)*2.2);
  c.lineTo(16,6); for (let x=16;x>=-16;x-=2) c.lineTo(x,5+Math.sin(x*.5+1)*2); c.closePath(); c.fill();
  curve(c,-9,1,-3,9,6,3,1.4,'#D9BFA0'); curve(c,0,-6,5,-1,10,-5,1.2,'#9A6640');
  [[-8,-15,8],[1,-13,7],[-3,-8,6]].forEach(([x,y,s])=>rr(c,x,y,s,s,2,'rgba(255,255,255,.42)','rgba(255,255,255,.85)',1)); // ice
  c.fillStyle='rgba(255,255,255,.8)'; [[-9,10],[-6,15],[8,8],[6,16],[-10,-1]].forEach(([x,y])=>c.fillRect(x,y,1.4,1.4));  // drops
  line(c,[-10.5,-16,-8,18],1.6,'rgba(255,255,255,.75)');                               // shine on the plastic
  c.restore();
  cupPath(c); c.lineWidth=1.8; c.strokeStyle=P.ol; c.stroke();
  c.beginPath(); c.moveTo(-14,-20); c.quadraticCurveTo(-13,-31,0,-32); c.quadraticCurveTo(13,-31,14,-20); c.closePath();   // dome lid
  c.fillStyle='rgba(235,245,250,.5)'; c.fill(); c.lineWidth=1.8; c.strokeStyle=P.ol; c.stroke();
  rr(c,-15,-22,30,4,2,'rgba(240,248,252,.95)',P.ol,1.6);
  line(c,[-8,-26,-4,-29.5],1.3,'rgba(255,255,255,.95)');
  rr(c,-15,6,30,8,4,P.skin,P.ol,1.6);                                                  // hand around the cup
}
function drawSmooth(c,mood,t,opt,style){
  c.save(); place(c,mood,t,opt);
  if (opt.pose.vape){ c.save();
    if (opt.pose.vape==='up'){ c.translate(74,186); c.rotate(.38); } else { c.translate(56,204); c.scale(.95,.95); }
    vapeArt(c,style); c.restore(); }
  if (opt.pose.latte==='down'){ c.save(); c.translate(140,204); latteArt(c,true); c.restore(); }
  if (opt.pose.latte==='up'){ line(c,[118,152,103,140],5.5,P.ol); line(c,[118,152,103,140],3.5,'#2F8F5B');
    c.save(); c.translate(121,166); c.rotate(-.12); latteArt(c,false); c.restore(); }
  if (opt.exhale!=null) smoke(c,102,138,opt.exhale);
  c.restore();
}
function renderSmooth(cv,mood,t,opt,style){
  const c=cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,cv.width,cv.height);
  c.scale(cv.width/LW,cv.height/LH); drawSmooth(c,mood,t,opt,style);
}
function makeStack(el,style){
  const px=document.createElement('canvas'); px.className='px'; px.width=73; px.height=90;
  const sm=document.createElement('canvas'); sm.width=440; sm.height=540;
  el.append(px,sm); return {px,sm};
}

// ================= the desert background (sun by day, moon and stars at night) =================
const SKY = {day:['#7EC8F2','#CFEFFF'], sunset:['#3F4C8C','#F59E5B'], night:['#0B1030','#283063']};
function cloud(c,x,y,s){ [[0,0,14],[14,-6,16],[30,0,13]].forEach(([dx,dy,r])=>ell(c,x+dx*s,y+dy*s,r*s,r*s*.8,'rgba(255,255,255,.95)')); }
function sky(c,x,y,w,h,ph,t){
  const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,SKY[ph][0]); g.addColorStop(1,SKY[ph][1]);
  c.fillStyle=g; c.fillRect(x,y,w,h);
  c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip();
  const r=Math.min(w,h)*.13;
  if (ph==='night'){
    for (let i=0;i<40;i++){ c.globalAlpha=.35+.65*Math.abs(Math.sin(t*1.5+i)); c.fillStyle='#FFFFFF';
      c.fillRect(x+((i*97)%1000)/1000*w, y+((i*53)%700)/1000*h, 2, 2); }
    c.globalAlpha=1; const mx=x+w*.72, my=y+h*.3;
    c.save(); c.beginPath(); c.rect(x,y,w,h); c.arc(mx+r*.45,my-r*.25,r*.9,0,Math.PI*2); c.clip('evenodd');
    ell(c,mx,my,r,r,'#F4F1D8'); c.restore();                                                  // crescent moon
  } else if (ph==='day'){
    const sx=x+w*.75, sy=y+h*.3; c.save(); c.translate(sx,sy); c.rotate(t*.3);
    for (let i=0;i<8;i++){ c.rotate(Math.PI/4); line(c,[0,r*1.35,0,r*1.8],3,'#FFD84A'); } c.restore();
    ell(c,sx,sy,r,r,'#FFD84A','#F2B705',2);
    cloud(c,x+((t*8)%(w*.7)),y+h*.35,Math.max(.6,w/400));
  } else ell(c,x+w*.3,y+h*.9,r*1.7,r*1.7,'#FF8A3D');                                     // setting sun
  c.restore();
}
function car(c,x,y,night){                     // a generic grey sedan with black wheels
  c.save(); c.translate(x,y);
  c.beginPath(); c.moveTo(0,-18); c.quadraticCurveTo(2,-40,30,-42); c.lineTo(70,-44); c.quadraticCurveTo(95,-70,140,-70);
  c.lineTo(175,-70); c.quadraticCurveTo(205,-68,222,-46); c.lineTo(255,-42); c.quadraticCurveTo(270,-38,270,-18); c.lineTo(270,-8); c.lineTo(0,-8); c.closePath();
  c.fillStyle='#7D8288'; c.fill(); c.lineWidth=2.5; c.strokeStyle=P.ol; c.stroke();
  c.fillStyle= night?'#11141C':'#2B3542';
  c.beginPath(); c.moveTo(82,-46); c.quadraticCurveTo(100,-64,140,-64); c.lineTo(150,-64); c.lineTo(150,-46); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(156,-64); c.lineTo(175,-64); c.quadraticCurveTo(198,-62,212,-46); c.lineTo(156,-46); c.closePath(); c.fill();
  line(c,[20,-30,250,-30],1.5,'#A4AAB0');
  [58,212].forEach(wx=>{ ell(c,wx,-10,22,22,'#111111',P.ol,2); ell(c,wx,-10,13,13,'#1E1E22');
    for (let k=0;k<5;k++){ const a=k*Math.PI*2/5; line(c,[wx,-10,wx+Math.cos(a)*12,-10+Math.sin(a)*12],2,'#34343C'); } });
  rr(c,258,-36,12,8,3,night?'#FFF4C2':'#E8E8E8',P.ol,1.5); rr(c,0,-34,8,8,3,'#C0392B',P.ol,1.5);
  if (night){ const g=c.createLinearGradient(270,0,420,0); g.addColorStop(0,'rgba(255,244,194,.5)'); g.addColorStop(1,'rgba(255,244,194,0)');
    c.fillStyle=g; c.beginPath(); c.moveTo(268,-36); c.lineTo(420,-60); c.lineTo(420,0); c.lineTo(268,-28); c.fill(); }
  c.restore();
}
function drawDesert(c,W,H,ph,t){
    const FH=70; sky(c,0,0,W,H-FH,ph,t);
    c.fillStyle= ph==='night'?'#1E1A2E': ph==='sunset'?'#3A2430':'#B07A52';
    c.beginPath(); c.moveTo(0,H-FH-30); for (let x=0;x<=W;x+=20) c.lineTo(x,H-FH-30-Math.sin(x*.012)*14-Math.sin(x*.05)*4);
    c.lineTo(W,H-FH); c.lineTo(0,H-FH); c.fill();
    [[W*.15,.7],[W*.32,.5],[W*.55,.85]].forEach(([x,s],i)=>{ const base=H-FH-28, top=base-120*s, col= ph==='day'?'#F2F2F2':'#2A2633';
      line(c,[x,base,x,top],4*s+1,col); c.save(); c.translate(x,top); c.rotate(t*(1.2+i*.3));
      for (let k=0;k<3;k++){ c.rotate(Math.PI*2/3); line(c,[0,0,0,-55*s],4*s,col); } c.restore();
      if (ph!=='day' && Math.sin(t*3+i)>0) ell(c,x,top-3,2.5,2.5,'#FF3B30'); });
    line(c,[0,H-FH-90,W,H-FH-110],1,'rgba(0,0,0,.35)'); line(c,[0,H-FH-80,W,H-FH-98],1,'rgba(0,0,0,.35)');
    c.fillStyle= ph==='night'?'#2E2620':'#C49A6C'; c.fillRect(0,H-FH,W,FH);
    c.fillStyle= ph==='night'?'#26262B':'#4A4A50'; c.fillRect(0,H-FH+18,W,40);
    for (let x=0;x<W;x+=60) rr(c,x,H-FH+36,30,4,1,'#E8D27A');
}
const bgOff = document.createElement('canvas');
function renderBG(cv,ph,t){                      // draw at half size, then scale up without smoothing: pixel look
  const W=cv.width, H=cv.height, s=.5; bgOff.width=Math.round(W*s); bgOff.height=Math.round(H*s);
  const oc=bgOff.getContext('2d'); oc.setTransform(s,0,0,s,0,0); drawDesert(oc,W,H,ph,t);
  const c=cv.getContext('2d'); c.imageSmoothingEnabled=false; c.drawImage(bgOff,0,0,W,H);
}

// ================= the guard dog (Nadeen's security checks, as a pet) =================
const DOG_PAL=['#C8935A','#9C6B3C','#F4EDE2','#1A1411','#C0392B','#F4C542','#E26C7C','#FFFFFF','#6C63D9','#5A1E1E']
  .map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
function dogArt(c,state,t){                       // drawn in a 120 x 96 box, facing right
  const F='#C8935A', FD='#9C6B3C', W='#F4EDE2', K='#1A1411';
  if (state==='sleep'){
    ell(c,22,80,12,6,F,K,2.5); ell(c,58,76,36,15,F,K,2.5); ell(c,62,82,18,6,W);
    ell(c,92,74,16,12,F,K,2.5); ell(c,102,78,9,6,W,K,2); ell(c,110,76,3,2.5,K); ell(c,86,70,7,11,FD,K,2);
    curve(c,93,70,96,73,99,70,2,K); rr(c,80,80,12,4,1,'#C0392B');
    c.font='bold 16px system-ui'; c.fillStyle='#6C63D9'; c.fillText('z',100+Math.sin(t*2)*2,50-((t*10)%12)); return;
  }
  const bark=state==='bark', bob= bark ? -Math.abs(Math.sin(t*14))*5 : 0;
  c.save(); c.translate(0,bob);
  const wag = state==='sit' ? Math.sin(t*12)*.6 : bark ? Math.sin(t*20)*.3 : .2;
  c.save(); c.translate(32,70); c.rotate(-1.1+wag); line(c,[0,0,0,-26],9,K); line(c,[0,0,0,-26],5.5,F); c.restore();   // tail
  ell(c,46,80,17,11,FD,K,2.5); ell(c,56,66,24,20,F,K,2.5); ell(c,70,68,9,13,W);
  rr(c,64,70,8,22,3,F,K,2); rr(c,75,70,8,22,3,F,K,2); rr(c,63,88,10,5,2,W,K,1.5); rr(c,74,88,10,5,2,W,K,1.5);
  const look = state==='alert' ? Math.sin(t*2)*3 : 0, hx = bark ? 84 : 80, hy = bark ? 34 : 36;
  ell(c,hx,hy,18,16,F,K,2.5); ell(c,hx+14,hy+7,11,8,W,K,2); ell(c,hx+24,hy+4,3.5,3,K);
  if (state==='alert'||bark) [[hx-8,hy-12],[hx+4,hy-14]].forEach(([ex,ey])=>{ c.beginPath(); c.moveTo(ex-5,ey+6); c.lineTo(ex,ey-10); c.lineTo(ex+6,ey+5); c.closePath();
    c.fillStyle=FD; c.fill(); c.lineWidth=2; c.strokeStyle=K; c.stroke(); });                  // ears up
  else ell(c,hx-9,hy+2,6,11,FD,K,2);                                                          // floppy ear
  ell(c,hx+4+look,hy-3,2.6,3,K); ell(c,hx+3.3+look,hy-4,1,1,'#FFFFFF');
  if (bark){ ell(c,hx+16,hy+14,6,4.5,'#5A1E1E',K,1.5); ell(c,hx+16,hy+16,3.5,2,'#E26C7C'); }
  else curve(c,hx+10,hy+12,hx+15,hy+15,hx+20,hy+12,1.6,K);
  rr(c,hx-10,hy+12,24,5,2,'#C0392B',K,1.5);                                                   // red collar
  c.beginPath(); c.moveTo(hx+2,hy+17); c.lineTo(hx+8,hy+17); c.lineTo(hx+8,hy+22); c.lineTo(hx+5,hy+25); c.lineTo(hx+2,hy+22); c.closePath();
  c.fillStyle='#F4C542'; c.fill(); c.lineWidth=1.2; c.strokeStyle=K; c.stroke();              // gold guard badge
  c.restore();
}
function renderDog(cv,state,t){
  const w=cv.width, h=cv.height, off=document.createElement('canvas'); off.width=w; off.height=h;
  const oc=off.getContext('2d'); oc.scale(w/120,h/96); dogArt(oc,state,t);
  const data=oc.getImageData(0,0,w,h).data, out=cv.getContext('2d'), img=out.createImageData(w,h), d=img.data;
  const solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&data[(y*w+x)*4+3]>110;
  for (let y=0;y<h;y++) for (let x=0;x<w;x++){ const i=(y*w+x)*4;
    if (solid(x,y)){ let best=DOG_PAL[0],bd=1e9; for (const p of DOG_PAL){ const e=(p[0]-data[i])**2+(p[1]-data[i+1])**2+(p[2]-data[i+2])**2; if(e<bd){bd=e;best=p} }
      d[i]=best[0]; d[i+1]=best[1]; d[i+2]=best[2]; d[i+3]=255; }
    else if (solid(x+1,y)||solid(x-1,y)||solid(x,y+1)||solid(x,y-1)){ d[i]=26; d[i+1]=20; d[i+2]=17; d[i+3]=255; } }
  out.putImageData(img,0,0);
}

