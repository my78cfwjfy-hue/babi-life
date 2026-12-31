const http = require('http');
const os = require('os');
const { Server } = require('socket.io');

const HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>Abidjan Life</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html, body { height: 100%; overflow: hidden; background: #0b1020;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #fff;
    touch-action: none; user-select: none; -webkit-user-select: none; }
  canvas { display: block; position: absolute; inset: 0; }
  #hud { position: absolute; inset: 0; pointer-events: none; }
  #stats { position: absolute; top: 14px; left: 14px;
    background: rgba(12,18,35,.78); backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,.14); border-radius: 16px;
    padding: 14px 16px; width: 240px; }
  #stats h3 { font-size: 13px; opacity: .7; font-weight: 600; margin-bottom: 10px;
    letter-spacing: .5px; text-transform: uppercase; }
  .bar { margin-bottom: 9px; }
  .bar-label { display: flex; justify-content: space-between;
    font-size: 12px; margin-bottom: 4px; opacity: .9; }
  .bar-track { height: 8px; background: rgba(255,255,255,.12);
    border-radius: 6px; overflow: hidden; }
  .bar-fill { height: 100%; border-radius: 6px; transition: width .25s ease; }
  #faim .bar-fill { background: linear-gradient(90deg,#ff7043,#ffab91); }
  #energie .bar-fill { background: linear-gradient(90deg,#42a5f5,#90caf9); }
  #joie .bar-fill { background: linear-gradient(90deg,#ab47bc,#ce93d8); }
  #argent-row { font-size: 15px; font-weight: 700; margin-top: 10px;
    padding-top: 10px; border-top: 1px solid rgba(255,255,255,.12); }
  #argent { color: #ffd54f; }
  #topbar { position: absolute; top: 14px; left: 50%; transform: translateX(-50%);
    background: rgba(12,18,35,.78); backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,.14); border-radius: 999px;
    padding: 9px 22px; font-size: 14px; font-weight: 600; text-align: center;
    white-space: nowrap; }
  #topbar .hint { color: #7fe3a0; font-weight: 700; margin-left: 8px; }
  #chat-wrap { position: absolute; bottom: 14px; left: 14px; width: 340px; }
  #chatlog { max-height: 190px; overflow-y: auto; margin-bottom: 8px;
    display: flex; flex-direction: column; gap: 4px; }
  #chatlog::-webkit-scrollbar { width: 5px; }
  #chatlog::-webkit-scrollbar-thumb { background: rgba(255,255,255,.2); border-radius: 4px; }
  .msg { background: rgba(12,18,35,.72); padding: 5px 10px; border-radius: 10px;
    font-size: 13px; max-width: 100%; word-break: break-word; }
  .msg b { font-weight: 700; }
  #chat-input { pointer-events: auto; width: 100%; padding: 10px 14px;
    background: rgba(12,18,35,.85); border: 1px solid rgba(255,255,255,.18);
    border-radius: 12px; color: #fff; font-size: 13px; outline: none; }
  #chat-input:focus { border-color: #7fe3a0; }
  #chat-input::placeholder { color: rgba(255,255,255,.4); }
  #toasts { position: absolute; top: 70px; left: 50%; transform: translateX(-50%);
    display: flex; flex-direction: column; gap: 8px; align-items: center; }
  .toast { background: rgba(12,18,35,.9); border: 1px solid rgba(127,227,160,.4);
    padding: 9px 18px; border-radius: 999px; font-size: 13px; font-weight: 600;
    animation: pop .3s ease; }
  @keyframes pop { from { transform: scale(.85); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  #overlay { position: absolute; inset: 0; background: rgba(8,12,25,.92);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 18px; z-index: 10; pointer-events: auto; padding: 20px; }
  #overlay h1 { font-size: 42px; letter-spacing: -1px; text-align: center; }
  #overlay h1 span { color: #7fe3a0; }
  #overlay p { opacity: .7; font-size: 15px; max-width: 420px; text-align: center; line-height: 1.6; }
  #name-input { padding: 14px 20px; border-radius: 12px; border: 1px solid rgba(255,255,255,.25);
    background: rgba(255,255,255,.07); color: #fff; font-size: 16px; text-align: center;
    width: 280px; max-width: 90vw; outline: none; }
  #name-input:focus { border-color: #7fe3a0; }
  #play-btn { padding: 14px 44px; border-radius: 12px; border: none; cursor: pointer;
    background: linear-gradient(135deg,#7fe3a0,#3fb96b); color: #06210f;
    font-size: 16px; font-weight: 800; letter-spacing: .3px; }
  #play-btn:hover { filter: brightness(1.08); }
  #online { font-size: 13px; opacity: .5; }

  #mobile-controls { display: none; }
  @media (pointer: coarse) {
    #mobile-controls { display: block; }
    #stats { transform: scale(.85); transform-origin: top left; }
    #chat-wrap { width: 240px; bottom: 210px; }
    #topbar { font-size: 12px; padding: 7px 16px; }
    #chat-input { font-size: 16px; }
  }
  #joystick-zone {
    position: absolute; bottom: 30px; left: 30px;
    width: 150px; height: 150px;
    pointer-events: auto; touch-action: none; z-index: 5;
  }
  #joystick-base {
    position: absolute; inset: 0;
    background: radial-gradient(circle, rgba(255,255,255,.18), rgba(255,255,255,.05));
    border: 2px solid rgba(255,255,255,.35); border-radius: 50%;
    backdrop-filter: blur(4px);
  }
  #joystick-knob {
    position: absolute; top: 50%; left: 50%;
    width: 62px; height: 62px; margin: -31px 0 0 -31px;
    background: radial-gradient(circle at 30% 30%, #a8f5c0, #3fb96b);
    border-radius: 50%;
    box-shadow: 0 4px 14px rgba(0,0,0,.5);
    will-change: transform;
  }
  #action-btn {
    position: absolute; bottom: 40px; right: 36px;
    width: 92px; height: 92px; border-radius: 50%;
    background: radial-gradient(circle at 30% 30%, #ffd54f, #f9a825);
    border: 3px solid rgba(255,255,255,.55);
    color: #4a2c00; font-weight: 900;
    pointer-events: auto; touch-action: none;
    box-shadow: 0 6px 22px rgba(0,0,0,.5);
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    font-size: 22px; z-index: 5;
  }
  #action-btn small { font-size: 10px; margin-top: 2px; font-weight: 700; }
  #action-btn:active { transform: scale(.9); }
</style>
</head>
<body>
<canvas id="game"></canvas>

<div id="hud">
  <div id="stats">
    <h3>Mon personnage</h3>
    <div class="bar" id="faim">
      <div class="bar-label"><span>🍚 Faim</span><span class="val">100</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:100%"></div></div>
    </div>
    <div class="bar" id="energie">
      <div class="bar-label"><span>⚡ Énergie</span><span class="val">100</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:100%"></div></div>
    </div>
    <div class="bar" id="joie">
      <div class="bar-label"><span>😊 Joie</span><span class="val">100</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:100%"></div></div>
    </div>
    <div id="argent-row">💰 <span id="argent">5 000</span> FCFA</div>
  </div>

  <div id="topbar"><span id="commune-name">Plateau</span><span class="hint" id="hint"></span></div>
  <div id="toasts"></div>

  <div id="chat-wrap">
    <div id="chatlog"></div>
    <input id="chat-input" placeholder="Entrée pour discuter…" maxlength="200">
  </div>

  <div id="mobile-controls">
    <div id="joystick-zone">
      <div id="joystick-base"></div>
      <div id="joystick-knob"></div>
    </div>
    <div id="action-btn">E<small>AGIR</small></div>
  </div>
</div>

<div id="overlay">
  <h1>Abidjan <span>Life</span></h1>
  <p>Vis les 13 communes d'Abidjan : mange un garba à Abobo, sors au maquis à Yopougon, travaille au Plateau, baigne-toi à Port-Bouët…</p>
  <input id="name-input" placeholder="Ton pseudo" maxlength="16" autofocus>
  <button id="play-btn">Entrer dans Abidjan</button>
  <div id="online"></div>
</div>

<script src="/socket.io/socket.io.js"></script>
<script>
const WORLD = { w: 1500, h: 1300 };
const LAGOON = { top: 690, bottom: 780 };
const OCEAN_TOP = 1250;

const COMMUNES = [
  { name:'Anyama',      x:480,  y:110,  w:230, h:170, color:'#7cb342',
    poi:{ label:'Kiosque à kola', verb:'Boire du kola', cost:200, effects:{faim:12, joie:8}, emoji:'🥤' } },
  { name:'Abobo',       x:560,  y:300,  w:240, h:190, color:'#ef5350',
    poi:{ label:"Garba d'Abobo", verb:'Manger un garba', cost:500, effects:{faim:45, joie:12}, emoji:'🍛' } },
  { name:'Songon',      x:120,  y:290,  w:220, h:170, color:'#26a69a',
    poi:{ label:'Plage de Songon', verb:'Se détendre', cost:0, effects:{joie:22, energie:15}, emoji:'🏖️' } },
  { name:'Yopougon',    x:260,  y:500,  w:260, h:200, color:'#ff7043',
    poi:{ label:'Maquis de Yopougon', verb:'Sortir au maquis', cost:2000, effects:{joie:35, energie:-15}, emoji:'🍻' } },
  { name:'Attécoubé',   x:480,  y:490,  w:180, h:160, color:'#8d6e63',
    poi:{ label:'Débarcadère', verb:'Aller à la pêche', cost:0, effects:{argent:1800, energie:-25}, emoji:'🎣' } },
  { name:'Adjamé',      x:670,  y:480,  w:200, h:170, color:'#ffa726',
    poi:{ label:"Grand marché d'Adjamé", verb:'Faire du commerce', cost:0, effects:{argent:2600, energie:-30}, emoji:'🛍️' } },
  { name:'Plateau',     x:870,  y:600,  w:200, h:150, color:'#5c6bc0',
    poi:{ label:'Bureau du Plateau', verb:'Travailler', cost:0, effects:{argent:4200, energie:-40}, emoji:'💼' } },
  { name:'Cocody',      x:1100, y:530,  w:260, h:200, color:'#ab47bc',
    poi:{ label:'Alloco de Cocody', verb:'Manger un alloco', cost:1000, effects:{faim:35, joie:12}, emoji:'🍌' } },
  { name:'Bingerville', x:1370, y:380,  w:250, h:190, color:'#66bb6a',
    poi:{ label:'Jardin botanique', verb:'Se promener', cost:0, effects:{joie:28, energie:12}, emoji:'🌳' } },
  { name:'Treichville', x:720,  y:880,  w:210, h:150, color:'#d4e157',
    poi:{ label:'Marché de Treichville', verb:'Acheter un pagne', cost:1500, effects:{joie:20}, emoji:'👗' } },
  { name:'Marcory',     x:950,  y:930,  w:230, h:160, color:'#29b6f6',
    poi:{ label:'Cinéma de Marcory', verb:'Aller au cinéma', cost:1500, effects:{joie:38}, emoji:'🎬' } },
  { name:'Koumassi',    x:760,  y:1090, w:230, h:160, color:'#ff8a65',
    poi:{ label:'Atelier de Koumassi', verb:'Bricoler', cost:0, effects:{argent:2200, energie:-25}, emoji:'🔧' } },
  { name:'Port-Bouët',  x:1090, y:1130, w:260, h:170, color:'#26c6da',
    poi:{ label:'Plage de Port-Bouët', verb:'Se baigner', cost:0, effects:{joie:42, energie:25}, emoji:'🌊' } }
];

const INTERACT_RADIUS = 70;

const state = {
  me: null,
  players: {},
  keys: {},
  cam: { x: 0, y: 0 },
  activity: null,
  joy: { active: false, id: null, dx: 0, dy: 0, radius: 58, cx: 0, cy: 0 }
};
let myId = null;
let t0 = performance.now();
let socket;

function startGame(name) {
  socket = io();
  socket.on('connect', () => { socket.emit('join', { name }); });
  socket.on('init', (d) => {
    myId = d.id;
    state.players = {};
    for (const p of d.players) state.players[p.id] = p;
    state.me = state.players[myId];
    if (state.me) {
      state.cam.x = state.me.x - innerWidth / 2;
      state.cam.y = state.me.y - innerHeight / 2;
    }
  });
  socket.on('playerJoined', (p) => {
    state.players[p.id] = p;
    toast('👋 ' + p.name + ' arrive à Abidjan');
    updateOnline();
  });
  socket.on('playerLeft', (id) => { delete state.players[id]; updateOnline(); });
  socket.on('playerMoved', (d) => {
    const p = state.players[d.id];
    if (p) { p.x = d.x; p.y = d.y; p.commune = d.commune; }
  });
  socket.on('playerStats', (d) => {
    const p = state.players[d.id];
    if (p) p.stats = d.stats;
  });
  socket.on('playerActivity', (d) => {
    const p = state.players[d.id];
    if (p) p.activity = d.activity;
  });
  socket.on('chat', (d) => addChat(d));
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function communeAt(x, y) {
  for (const c of COMMUNES) {
    if (x >= c.x - c.w / 2 && x <= c.x + c.w / 2 &&
        y >= c.y - c.h / 2 && y <= c.y + c.h / 2) return c;
  }
  return null;
}

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function addChat(d) {
  const log = document.getElementById('chatlog');
  const el = document.createElement('div');
  el.className = 'msg';
  el.innerHTML = '<b style="color:' + d.color + '">' + escapeHtml(d.name) + '</b> : ' + escapeHtml(d.text);
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
  while (log.children.length > 30) log.removeChild(log.firstChild);
}

function fmt(n) { return Math.round(n).toLocaleString('fr-FR'); }

function updateOnline() {
  const n = Object.keys(state.players).length;
  document.getElementById('online').textContent = n > 0 ? n + ' joueur' + (n > 1 ? 's' : '') + ' en ligne' : '';
}

function tryInteract() {
  if (!state.me || state.activity) return;
  const me = state.me;
  let best = null, bestDist = INTERACT_RADIUS;
  for (const c of COMMUNES) {
    const d = Math.hypot(me.x - c.x, me.y - c.y);
    if (d < bestDist) { bestDist = d; best = c; }
  }
  if (!best) return;
  const poi = best.poi;
  if (poi.cost > 0 && me.stats.argent < poi.cost) {
    toast('❌ Il te faut ' + fmt(poi.cost) + ' FCFA');
    return;
  }
  state.activity = { poi, start: performance.now(), duration: 2200 };
  socket.emit('activity', poi.emoji);
  toast(poi.emoji + ' ' + poi.verb + '…');
}

function applyActivity(poi) {
  const s = state.me.stats;
  s.argent -= (poi.cost || 0);
  for (const [k, v] of Object.entries(poi.effects)) {
    if (k === 'argent') s.argent += v;
    else s[k] = clamp(s[k] + v, 0, 100);
  }
  const parts = [];
  if (poi.cost) parts.push('-' + fmt(poi.cost) + ' FCFA');
  if (poi.effects.argent) parts.push('+' + fmt(poi.effects.argent) + ' FCFA');
  if (poi.effects.faim) parts.push((poi.effects.faim > 0 ? '+' : '') + poi.effects.faim + ' faim');
  if (poi.effects.energie) parts.push((poi.effects.energie > 0 ? '+' : '') + poi.effects.energie + ' énergie');
  if (poi.effects.joie) parts.push((poi.effects.joie > 0 ? '+' : '') + poi.effects.joie + ' joie');
  toast('✅ ' + poi.label + ' : ' + parts.join(' · '));
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let W, H;
function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
addEventListener('resize', resize);
resize();

let lastNet = 0;

function update(dt) {
  if (!state.me) return;
  const me = state.me;
  me.stats.faim = Math.max(0, me.stats.faim - 0.55 * dt);
  me.stats.energie = Math.max(0, me.stats.energie - 0.35 * dt);
  me.stats.joie = Math.max(0, me.stats.joie - 0.22 * dt);

  if (!state.activity) {
    let dx = 0, dy = 0, scale = 1;
    if (state.joy.active && (state.joy.dx || state.joy.dy)) {
      const m = Math.hypot(state.joy.dx, state.joy.dy);
      scale = Math.min(1, m);
      dx = state.joy.dx / m; dy = state.joy.dy / m;
    } else {
      if (state.keys['q'] || state.keys['a'] || state.keys['arrowleft']) dx--;
      if (state.keys['d'] || state.keys['arrowright']) dx++;
      if (state.keys['z'] || state.keys['w'] || state.keys['arrowup']) dy--;
      if (state.keys['s'] || state.keys['arrowdown']) dy++;
      if (dx || dy) {
        const len = Math.hypot(dx, dy);
        dx /= len; dy /= len;
      }
    }
    if (dx || dy) {
      let speed = 250 * scale;
      if (me.stats.energie < 15) speed *= 0.45;
      me.x = clamp(me.x + dx * speed * dt, 20, WORLD.w - 20);
      me.y = clamp(me.y + dy * speed * dt, 20, WORLD.h - 20);
    }
  }

  if (state.activity && performance.now() - state.activity.start >= state.activity.duration) {
    applyActivity(state.activity.poi);
    state.activity = null;
    socket.emit('activity', null);
  }

  const c = communeAt(me.x, me.y);
  me.commune = c ? c.name : 'Hors commune';

  const now = performance.now();
  if (socket && now - lastNet > 60) {
    lastNet = now;
    socket.emit('move', { x: me.x, y: me.y, commune: me.commune });
    socket.emit('stats', me.stats);
  }

  state.cam.x = clamp(me.x - W / 2, 0, Math.max(0, WORLD.w - W));
  state.cam.y = clamp(me.y - H / 2, 0, Math.max(0, WORLD.h - H));
}

function draw() {
  const t = performance.now() - t0;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(-state.cam.x, -state.cam.y);

  ctx.fillStyle = '#cfe0b4';
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);

  ctx.fillStyle = '#2b7bb9';
  ctx.beginPath();
  ctx.moveTo(0, LAGOON.top);
  for (let x = 0; x <= WORLD.w; x += 25)
    ctx.lineTo(x, LAGOON.top + Math.sin(x * 0.012 + t * 0.0012) * 10);
  ctx.lineTo(WORLD.w, LAGOON.bottom);
  for (let x = WORLD.w; x >= 0; x -= 25)
    ctx.lineTo(x, LAGOON.bottom + Math.sin(x * 0.015 - t * 0.0015) * 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e6fa8';
  ctx.beginPath();
  ctx.moveTo(0, OCEAN_TOP);
  for (let x = 0; x <= WORLD.w; x += 25)
    ctx.lineTo(x, OCEAN_TOP + Math.sin(x * 0.01 + t * 0.002) * 8);
  ctx.lineTo(WORLD.w, WORLD.h);
  ctx.lineTo(0, WORLD.h);
  ctx.closePath();
  ctx.fill();

  for (const c of COMMUNES) drawCommune(c, t);
  for (const p of Object.values(state.players)) drawPlayer(p);

  ctx.restore();

  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.max(W, H) * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawCommune(c, t) {
  const x = c.x - c.w / 2;
  const y = c.y - c.h / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.15)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  roundRect(x, y, c.w, c.h, 18);
  ctx.fillStyle = c.color;
  ctx.fill();
  ctx.restore();

  roundRect(x, y, c.w, c.h, 18);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.font = 'bold 15px system-ui';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  const tw = ctx.measureText(c.name).width;
  roundRect(c.x - tw / 2 - 10, y + 10, tw + 20, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(c.name, c.x, y + 26);

  const pulse = 1 + Math.sin(t * 0.003 + c.x) * 0.06;
  ctx.font = Math.round(34 * pulse) + 'px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(c.poi.emoji, c.x, c.y + 8);

  ctx.beginPath();
  ctx.arc(c.x, c.y, INTERACT_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = '12px system-ui';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillText(c.poi.label, c.x, y + c.h - 14);
}

function drawPlayer(p) {
  const isMe = p.id === myId;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 17, 15, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
  ctx.fillStyle = p.color;
  ctx.fill();
  ctx.lineWidth = isMe ? 3 : 2;
  ctx.strokeStyle = isMe ? '#ffffff' : 'rgba(255,255,255,0.6)';
  ctx.stroke();

  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(p.x - 5, p.y - 3, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(p.x + 5, p.y - 3, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.arc(p.x, p.y + 4, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.stroke();

  ctx.font = 'bold 12px system-ui';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(p.name).width;
  roundRect(p.x - tw / 2 - 7, p.y - 46, tw + 14, 19, 9);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(p.name, p.x, p.y - 32);

  if (p.activity) {
    ctx.font = '18px system-ui';
    ctx.fillText(p.activity, p.x, p.y - 56);
  }

  if (isMe && state.activity) {
    const prog = Math.min(1, (performance.now() - state.activity.start) / state.activity.duration);
    const bw = 40;
    roundRect(p.x - bw / 2, p.y + 24, bw, 7, 4);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fill();
    roundRect(p.x - bw / 2, p.y + 24, bw * prog, 7, 4);
    ctx.fillStyle = '#7fe3a0';
    ctx.fill();
  }
}

function updateHud() {
  if (!state.me) return;
  const s = state.me.stats;
  setBar('faim', s.faim);
  setBar('energie', s.energie);
  setBar('joie', s.joie);
  document.getElementById('argent').textContent = fmt(s.argent);
  document.getElementById('commune-name').textContent = state.me.commune;

  let hint = '';
  if (!state.activity) {
    for (const c of COMMUNES) {
      if (Math.hypot(state.me.x - c.x, state.me.y - c.y) < INTERACT_RADIUS) {
        hint = ' · E : ' + c.poi.verb;
        break;
      }
    }
  } else {
    hint = ' · en cours…';
  }
  document.getElementById('hint').textContent = hint;
}

function setBar(id, v) {
  const el = document.getElementById(id);
  el.querySelector('.val').textContent = Math.round(v);
  el.querySelector('.bar-fill').style.width = v + '%';
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  const input = document.getElementById('chat-input');
  if (document.activeElement === input) {
    if (k === 'enter') {
      const text = input.value.trim();
      if (text && socket) socket.emit('chat', text);
      input.value = '';
      input.blur();
    }
    if (k === 'escape') input.blur();
    return;
  }
  if (k === 'enter') { input.focus(); e.preventDefault(); return; }
  if (k === 'e') { tryInteract(); return; }
  state.keys[k] = true;
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
});

addEventListener('keyup', (e) => { state.keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { state.keys = {}; });

document.getElementById('play-btn').addEventListener('click', () => {
  const name = document.getElementById('name-input').value.trim() || 'Anonyme';
  document.getElementById('overlay').style.display = 'none';
  document.getElementById('chat-input').blur();
  startGame(name);
});

document.getElementById('name-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('play-btn').click();
});

(function setupMobile() {
  if (!matchMedia('(pointer: coarse)').matches) return;
  const zone = document.getElementById('joystick-zone');
  const base = document.getElementById('joystick-base');
  const knob = document.getElementById('joystick-knob');
  const btn  = document.getElementById('action-btn');

  function recomputeCenter() {
    const r = base.getBoundingClientRect();
    state.joy.cx = r.left + r.width / 2;
    state.joy.cy = r.top + r.height / 2;
  }
  recomputeCenter();
  addEventListener('resize', recomputeCenter);
  addEventListener('orientationchange', () => setTimeout(recomputeCenter, 200));

  function updateJoy(x, y) {
    let dx = x - state.joy.cx;
    let dy = y - state.joy.cy;
    const d = Math.hypot(dx, dy);
    const max = state.joy.radius;
    const clamped = Math.min(d, max);
    const ang = Math.atan2(dy, dx);
    const px = Math.cos(ang) * clamped;
    const py = Math.sin(ang) * clamped;
    state.joy.dx = px / max;
    state.joy.dy = py / max;
    knob.style.transform = 'translate(' + px + 'px, ' + py + 'px)';
  }
  function resetJoy() {
    state.joy.active = false;
    state.joy.id = null;
    state.joy.dx = 0;
    state.joy.dy = 0;
    knob.style.transform = 'translate(0, 0)';
  }

  zone.addEventListener('touchstart', (e) => {
    e.preventDefault();
    recomputeCenter();
    const t = e.changedTouches[0];
    state.joy.active = true;
    state.joy.id = t.identifier;
    updateJoy(t.clientX, t.clientY);
  }, { passive: false });
  zone.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === state.joy.id) updateJoy(t.clientX, t.clientY);
    }
  }, { passive: false });
  zone.addEventListener('touchend', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === state.joy.id) resetJoy();
    }
  });
  zone.addEventListener('touchcancel', resetJoy);

  btn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    tryInteract();
  }, { passive: false });

  document.addEventListener('touchmove', (e) => {
    if (e.target.closest('#chat-input')) return;
    if (e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
})();

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  updateHud();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML);
  } else {
    res.writeHead(404);
    res.end();
  }
});

const io = new Server(server, { cors: { origin: '*' } });
const players = new Map();
const COLORS = ['#e91e63','#3f51b5','#00bcd4','#ff9800','#8bc34a','#9c27b0','#ff5722','#009688','#cddc39','#673ab7'];

io.on('connection', (socket) => {
  socket.on('join', (data) => {
    const player = {
      id: socket.id,
      name: (data.name || 'Anonyme').slice(0, 16),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      x: 870, y: 600,
      commune: 'Plateau',
      stats: { faim: 100, energie: 100, joie: 100, argent: 5000 },
      activity: null
    };
    players.set(socket.id, player);
    socket.emit('init', { id: socket.id, players: [...players.values()] });
    socket.broadcast.emit('playerJoined', player);
    console.log('👤 ' + player.name + ' a rejoint (' + players.size + ' en ligne)');
  });

  socket.on('move', (pos) => {
    const p = players.get(socket.id);
    if (!p) return;
    p.x = pos.x; p.y = pos.y; p.commune = pos.commune;
    socket.broadcast.emit('playerMoved', { id: socket.id, x: p.x, y: p.y, commune: p.commune });
  });
  socket.on('stats', (stats) => {
    const p = players.get(socket.id);
    if (!p) return;
    p.stats = stats;
    socket.broadcast.emit('playerStats', { id: socket.id, stats });
  });
  socket.on('activity', (activity) => {
    const p = players.get(socket.id);
    if (!p) return;
    p.activity = activity;
    io.emit('playerActivity', { id: socket.id, activity });
  });
  socket.on('chat', (msg) => {
    const p = players.get(socket.id);
    if (!p) return;
    const text = String(msg).slice(0, 200).trim();
    if (!text) return;
    io.emit('chat', { id: socket.id, name: p.name, text, color: p.color });
  });
  socket.on('disconnect', () => {
    const p = players.get(socket.id);
    if (p) console.log('👋 ' + p.name + ' a quitté');
    players.delete(socket.id);
    io.emit('playerLeft', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('🌍 Abidjan Life est LANCÉ !');
  console.log('   💻 PC     : http://localhost:' + PORT);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log('   📱 Mobile : http://' + net.address + ':' + PORT);
      }
    }
  }
  console.log('');
});