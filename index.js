const http = require('http');
const os = require('os');
const { Server } = require('socket.io');

const HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>Abidjan Life 3D</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; -webkit-tap-highlight-color:transparent; user-select:none; -webkit-user-select:none; }
  html, body { width:100%; height:100%; overflow:hidden; background:#0b1020;
    font-family:'Segoe UI', system-ui, -apple-system, sans-serif; color:#fff; touch-action:none; }
  canvas#scene { display:block; position:absolute; inset:0; width:100%; height:100%; }
  #hud { position:absolute; inset:0; pointer-events:none; z-index:10; }
  #topbar { position:absolute; top:env(safe-area-inset-top, 10px); left:0; right:0;
    display:flex; align-items:center; gap:8px; padding:8px 12px;
    background:rgba(10,12,22,.72); backdrop-filter:blur(8px);
    border-bottom:1px solid rgba(255,255,255,.08); }
  .round-btn { width:40px; height:40px; border-radius:50%; background:#fff; color:#111;
    display:flex; align-items:center; justify-content:center; font-size:19px;
    flex:0 0 auto; box-shadow:0 3px 10px rgba(0,0,0,.35); pointer-events:auto; cursor:pointer; }
  #time-weather { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:700; color:#eef2ff; white-space:nowrap; }
  #online-badge { display:flex; align-items:center; gap:5px; font-size:13px; font-weight:700; color:#b7f7d0; margin-left:4px; }
  .dot-green { width:10px; height:10px; border-radius:50%; background:#42e695; box-shadow:0 0 8px #42e695; }
  #money-pill { margin-left:auto; background:#f6c445; color:#161006; font-weight:900;
    font-size:15px; padding:8px 14px; border-radius:999px; box-shadow:0 3px 12px rgba(246,196,69,.35); white-space:nowrap; }
  #zone-pill-wrap { position:absolute; top:calc(env(safe-area-inset-top, 10px) + 58px); left:50%; transform:translateX(-50%); pointer-events:auto; }
  #zone-pill { position:relative; background:rgba(10,12,22,.78); backdrop-filter:blur(8px);
    border:1px solid rgba(255,255,255,.14); border-radius:999px;
    padding:8px 18px; font-size:13px; font-weight:700; white-space:nowrap;
    display:flex; align-items:center; gap:6px; cursor:pointer; }
  #zone-notif { position:absolute; top:-8px; right:-6px; width:22px; height:22px; border-radius:50%;
    background:#e53e3e; color:#fff; font-size:11px; font-weight:800;
    display:flex; align-items:center; justify-content:center; border:2px solid #0b1020; }
  #stats-mini { position:absolute; top:calc(env(safe-area-inset-top, 10px) + 106px); left:12px;
    background:rgba(10,12,22,.65); backdrop-filter:blur(6px);
    border:1px solid rgba(255,255,255,.12); border-radius:14px;
    padding:8px 10px; width:155px; font-size:11px; }
  .mini-bar { margin-bottom:5px; } .mini-bar:last-child { margin-bottom:0; }
  .mini-label { display:flex; justify-content:space-between; margin-bottom:2px; opacity:.9; font-weight:600; }
  .mini-track { height:6px; background:rgba(255,255,255,.15); border-radius:4px; overflow:hidden; }
  .mini-fill { height:100%; border-radius:4px; transition:width .25s; }
  #m-faim .mini-fill { background:#ff7a45; }
  #m-energie .mini-fill { background:#40a9ff; }
  #m-joie .mini-fill { background:#b37feb; }
  #joystick-zone { position:absolute; bottom:calc(env(safe-area-inset-bottom, 12px) + 92px); left:22px;
    width:124px; height:124px; pointer-events:auto; touch-action:none; z-index:15; }
  #joystick-base { position:absolute; inset:0; border-radius:50%;
    background:rgba(255,255,255,.16); border:2px solid rgba(255,255,255,.42); backdrop-filter:blur(4px); }
  #joystick-knob { position:absolute; top:50%; left:50%; width:52px; height:52px; margin:-26px 0 0 -26px;
    border-radius:50%; background:rgba(255,255,255,.82); box-shadow:0 4px 12px rgba(0,0,0,.4); will-change:transform; }
  #right-actions { position:absolute; right:16px; bottom:calc(env(safe-area-inset-bottom, 12px) + 150px);
    display:flex; flex-direction:column; align-items:flex-end; gap:12px; pointer-events:auto; }
  #drive-btn { background:#fff; color:#111; font-size:15px; font-weight:800;
    padding:12px 20px; border-radius:999px; box-shadow:0 6px 18px rgba(0,0,0,.35);
    display:flex; align-items:center; gap:8px; cursor:pointer; border:none; }
  #drive-btn.active { background:#f6c445; color:#161006; }
  #chat-fab { width:58px; height:58px; border-radius:50%; border:none;
    background:#e86f38; color:#fff; font-size:25px;
    box-shadow:0 6px 18px rgba(0,0,0,.4); display:flex; align-items:center; justify-content:center; cursor:pointer; }
  #bottom-nav { position:absolute; left:10px; right:10px; bottom:env(safe-area-inset-bottom, 8px);
    height:74px; background:rgba(10,12,22,.88); backdrop-filter:blur(10px);
    border:1px solid rgba(255,255,255,.1); border-radius:24px;
    display:flex; justify-content:space-around; align-items:center; pointer-events:auto; padding:0 6px; }
  .nav-item { display:flex; flex-direction:column; align-items:center; justify-content:center;
    gap:4px; font-size:11px; font-weight:700; color:#cfd6e6;
    width:72px; height:58px; border-radius:16px; cursor:pointer; position:relative; }
  .nav-icon { width:38px; height:38px; border-radius:12px; background:#fff; color:#111;
    display:flex; align-items:center; justify-content:center; font-size:19px; }
  .nav-item.active { color:#f6c445; }
  .nav-item.active .nav-icon { background:#f6c445; color:#161006; }
  .red-dot { position:absolute; top:2px; right:10px; width:10px; height:10px;
    border-radius:50%; background:#e53e3e; border:2px solid #0b1020; }
  #overlay { position:absolute; inset:0; z-index:40; background:rgba(6,9,18,.9);
    backdrop-filter:blur(8px); display:flex; flex-direction:column;
    align-items:center; justify-content:center; gap:16px; padding:20px; pointer-events:auto; }
  #overlay h1 { font-size:38px; letter-spacing:-1px; text-align:center; }
  #overlay h1 span { color:#f6c445; }
  #overlay p { font-size:14px; opacity:.8; text-align:center; max-width:380px; line-height:1.5; }
  #name-input { width:270px; max-width:90vw; padding:14px 18px; border-radius:14px;
    border:1px solid rgba(255,255,255,.25); background:rgba(255,255,255,.08);
    color:#fff; font-size:16px; text-align:center; outline:none; }
  #name-input:focus { border-color:#f6c445; }
  #play-btn { padding:14px 40px; border-radius:14px; border:none; cursor:pointer;
    background:linear-gradient(135deg,#f6c445,#e69b1c); color:#161006; font-size:16px; font-weight:900; }
  #toasts { position:absolute; top:calc(env(safe-area-inset-top, 10px) + 54px); left:50%;
    transform:translateX(-50%); display:flex; flex-direction:column; gap:6px; align-items:center;
    z-index:25; pointer-events:none; }
  .toast { background:rgba(10,12,22,.92); border:1px solid rgba(246,196,69,.55);
    padding:8px 16px; border-radius:999px; font-size:13px; font-weight:700;
    animation:pop .25s ease; white-space:nowrap; }
  @keyframes pop { from { transform:scale(.88); opacity:0; } to { transform:scale(1); opacity:1; } }
  .modal-backdrop { position:absolute; inset:0; z-index:30; background:rgba(4,7,15,.72);
    display:none; align-items:flex-end; justify-content:center; pointer-events:auto; }
  .modal-backdrop.open { display:flex; }
  .sheet { width:100%; max-width:520px; background:#12182b;
    border:1px solid rgba(255,255,255,.14); border-bottom:none;
    border-radius:24px 24px 0 0; padding:18px 18px 26px; max-height:72vh; overflow-y:auto; }
  .sheet-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
  .sheet-head h2 { font-size:17px; color:#f6c445; }
  .close-x { background:rgba(255,255,255,.12); border:none; color:#fff; width:32px; height:32px; border-radius:50%; font-size:16px; cursor:pointer; }
  .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .card-btn { background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.12);
    border-radius:16px; padding:12px; color:#fff; text-align:left; cursor:pointer; font-weight:700; font-size:13px; }
  .card-btn small { display:block; font-weight:500; opacity:.7; margin-top:4px; font-size:11px; }
  .card-btn:active { background:rgba(246,196,69,.22); }
  #chat-panel { position:absolute; left:12px; right:12px; bottom:calc(env(safe-area-inset-bottom, 8px) + 84px);
    background:rgba(10,12,22,.88); border:1px solid rgba(255,255,255,.14);
    border-radius:18px; padding:10px; display:none; z-index:26; pointer-events:auto; }
  #chat-panel.open { display:block; }
  #chatlog { max-height:140px; overflow-y:auto; display:flex; flex-direction:column; gap:4px; margin-bottom:8px; font-size:12px; }
  .msg { background:rgba(255,255,255,.08); padding:5px 9px; border-radius:8px; }
  #chat-form { display:flex; gap:6px; }
  #chat-input { flex:1; padding:9px 12px; border-radius:10px; border:1px solid rgba(255,255,255,.2);
    background:#0c1120; color:#fff; font-size:14px; outline:none; }
  #chat-send { padding:9px 14px; border-radius:10px; border:none; background:#f6c445; color:#161006; font-weight:800; cursor:pointer; }
  #avatar-loading { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%);
    background:rgba(10,12,22,.85); padding:10px 18px; border-radius:999px; font-size:13px;
    font-weight:600; display:none; z-index:35; }
  #avatar-loading.show { display:block; }
</style>
</head>
<body>
<canvas id="scene"></canvas>

<div id="hud">
  <div id="topbar">
    <div class="round-btn" id="drink-btn" title="Boire">🥤</div>
    <div id="time-weather">🌙 Mer 20:20 27°</div>
    <div id="online-badge"><span class="dot-green"></span><span id="online-count">1</span></div>
    <div id="money-pill">5 000 F</div>
  </div>

  <div id="zone-pill-wrap">
    <div id="zone-pill">
      <span>•• Toits Rouges · <span id="zone-count">1</span> ici ▾</span>
      <span id="zone-notif">6</span>
    </div>
  </div>

  <div id="stats-mini">
    <div class="mini-bar" id="m-faim">
      <div class="mini-label"><span>🍚 Faim</span><span class="v">100</span></div>
      <div class="mini-track"><div class="mini-fill" style="width:100%"></div></div>
    </div>
    <div class="mini-bar" id="m-energie">
      <div class="mini-label"><span>⚡ Énergie</span><span class="v">100</span></div>
      <div class="mini-track"><div class="mini-fill" style="width:100%"></div></div>
    </div>
    <div class="mini-bar" id="m-joie">
      <div class="mini-label"><span>😊 Joie</span><span class="v">100</span></div>
      <div class="mini-track"><div class="mini-fill" style="width:100%"></div></div>
    </div>
  </div>

  <div id="toasts"></div>

  <div id="joystick-zone">
    <div id="joystick-base"></div>
    <div id="joystick-knob"></div>
  </div>

  <div id="right-actions">
    <button id="drive-btn">🚗 Conduire</button>
    <button id="chat-fab">💬</button>
  </div>

  <div id="chat-panel">
    <div id="chatlog"></div>
    <form id="chat-form">
      <input id="chat-input" placeholder="Message aux habitants…" maxlength="160">
      <button id="chat-send" type="submit">Envoyer</button>
    </form>
  </div>

  <div id="bottom-nav">
    <div class="nav-item active" data-tab="street"><div class="nav-icon">🛣️</div><span>Rue</span></div>
    <div class="nav-item" data-tab="home"><div class="nav-icon">🏠</div><span>Maison</span></div>
    <div class="nav-item" data-tab="map"><div class="nav-icon">🗺️</div><span>Carte</span></div>
    <div class="nav-item" data-tab="phone"><div class="nav-icon">📱</div><span>Téléphone</span><span class="red-dot"></span></div>
  </div>

  <div class="modal-backdrop" id="modal-home">
    <div class="sheet">
      <div class="sheet-head"><h2>🏠 Ma Maison</h2><button class="close-x" data-close>✕</button></div>
      <div class="grid-2">
        <button class="card-btn" onclick="doHomeAction('dormir')">🛏️ Dormir<small>+100 énergie</small></button>
        <button class="card-btn" onclick="doHomeAction('douche')">🚿 Se doucher<small>+35 joie</small></button>
        <button class="card-btn" onclick="doHomeAction('cuisiner')">🍲 Cuisiner<small>+55 faim</small></button>
        <button class="card-btn" onclick="doHomeAction('tv')">📺 Regarder la TV<small>+25 joie</small></button>
      </div>
    </div>
  </div>

  <div class="modal-backdrop" id="modal-map">
    <div class="sheet">
      <div class="sheet-head"><h2>🗺️ Communes d'Abidjan</h2><button class="close-x" data-close>✕</button></div>
      <div class="grid-2" id="map-list"></div>
    </div>
  </div>

  <div class="modal-backdrop" id="modal-phone">
    <div class="sheet">
      <div class="sheet-head"><h2>📱 Téléphone</h2><button class="close-x" data-close>✕</button></div>
      <div class="grid-2">
        <button class="card-btn" onclick="phoneAction('garba')">🍛 Commander garba<small>-500 F · +45 faim</small></button>
        <button class="card-btn" onclick="phoneAction('alloco')">🍌 Commander alloco<small>-1000 F · +35 faim</small></button>
        <button class="card-btn" onclick="phoneAction('job')">💼 Mission rapide<small>+2500 F · -25 énergie</small></button>
        <button class="card-btn" onclick="phoneAction('music')">🎵 Ambiance maquis<small>+30 joie</small></button>
      </div>
    </div>
  </div>

  <div id="avatar-loading">⏳ Chargement du personnage 3D…</div>
</div>

<div id="overlay">
  <h1>Abidjan <span>Life 3D</span></h1>
  <p>Explore les 13 communes d'Abidjan en 3D avec ton personnage réaliste. Conduis, discute et profite de la ville avec tes amis.</p>
  <input id="name-input" placeholder="Ton pseudo" maxlength="14" autofocus>
  <button id="play-btn">Entrer dans Abidjan</button>
</div>

<script src="/socket.io/socket.io.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js"></script>
<script>
// ============================================================
//  👤 MODÈLE HUMAIN 3D — MODIFIE CETTE LIGNE POUR CHANGER D'AVATAR
// ============================================================
// Option 1 (par défaut) : soldat three.js — animations Idle/Walk/Run prêtes
const AVATAR_URL = 'https://threejs.org/examples/models/gltf/Soldier.glb';

// Option 2 (recommandé pour le style de la photo) : Ready Player Me
//   1. Va sur https://readyplayer.me/avatar sur ton téléphone
//   2. Crée ton personnage (peau foncée, chemise bleue, pantalon noir…)
//   3. À la fin, copie l'URL qui ressemble à :
//        https://models.readyplayer.me/638df693d72bffc6fa17943c.glb
//   4. Remplace la ligne AVATAR_URL ci-dessus par cette URL
//   5. Commit sur GitHub → Render redéploie tout seul

// Décalage de rotation si ton modèle regarde en arrière : mets Math.PI
const AVATAR_FACING_OFFSET = 0;

const ZONES = [
  { name:'Toits Rouges', x:0,    z:0 },
  { name:'Plateau',      x:0,    z:-120 },
  { name:'Cocody',       x:120,  z:-60 },
  { name:'Yopougon',     x:-140, z:-60 },
  { name:'Abobo',        x:-100, z:-160 },
  { name:'Adjamé',       x:-30,  z:-170 },
  { name:'Attécoubé',    x:-90,  z:-110 },
  { name:'Anyama',       x:80,   z:-200 },
  { name:'Bingerville',  x:180,  z:-130 },
  { name:'Songon',       x:-190, z:-20 },
  { name:'Treichville',  x:70,   z:110 },
  { name:'Marcory',      x:130,  z:130 },
  { name:'Koumassi',     x:40,   z:170 },
  { name:'Port-Bouët',   x:170,  z:190 }
];
const ZONE_COLORS = {
  'Plateau':0x5c6bc0, 'Cocody':0xab47bc, 'Yopougon':0xff7043, 'Abobo':0xef5350,
  'Adjamé':0xffa726, 'Attécoubé':0x8d6e63, 'Anyama':0x7cb342, 'Bingerville':0x66bb6a,
  'Songon':0x26a69a, 'Treichville':0xd4e157, 'Marcory':0x29b6f6, 'Koumassi':0xff8a65, 'Port-Bouët':0x26c6da
};

const state = {
  me: null, players: {}, keys: {},
  joy: { active:false, id:null, dx:0, dy:0, radius:50, cx:0, cy:0 },
  money: 5000, faim: 100, energie: 100, joie: 100,
  driving: false, zone: 'Toits Rouges', activity: null
};
let myId = null;
let socket = null;

// ============================================================
//  SCÈNE THREE.JS
// ============================================================
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a2238);
scene.fog = new THREE.FogExp2(0x1a2238, 0.008);
const camera = new THREE.PerspectiveCamera(52, window.innerWidth/window.innerHeight, 0.1, 400);
camera.position.set(0, 5.2, 8.5);

const hemi = new THREE.HemisphereLight(0xbfd4ff, 0x3a2f28, 0.85);
scene.add(hemi);
const moonSun = new THREE.DirectionalLight(0xffe6c2, 1.15);
moonSun.position.set(30, 55, 25);
moonSun.castShadow = true;
moonSun.shadow.mapSize.width = 1024;
moonSun.shadow.mapSize.height = 1024;
moonSun.shadow.camera.near = 1; moonSun.shadow.camera.far = 180;
const dd = 70;
moonSun.shadow.camera.left = -dd; moonSun.shadow.camera.right = dd;
moonSun.shadow.camera.top = dd; moonSun.shadow.camera.bottom = -dd;
scene.add(moonSun);
const warmFill = new THREE.PointLight(0xffb86b, 0.9, 60);
warmFill.position.set(0, 8, 0);
scene.add(warmFill);

// Sol
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(420, 420),
  new THREE.MeshStandardMaterial({ color:0xcfd6e6, roughness:0.92 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

function addPathPatch(x, z, w, l, color) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshStandardMaterial({ color, roughness:0.95 }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.02, z);
  m.receiveShadow = true;
  scene.add(m);
}
addPathPatch(0, 2, 34, 26, 0xc9b38c);
addPathPatch(0, -2, 22, 16, 0xd9c49d);

// Neige
const snowCount = 700;
const snowGeo = new THREE.BufferGeometry();
const snowPos = new Float32Array(snowCount * 3);
for (let i = 0; i < snowCount; i++) {
  snowPos[i*3]   = (Math.random() - 0.5) * 120;
  snowPos[i*3+1] = Math.random() * 35;
  snowPos[i*3+2] = (Math.random() - 0.5) * 120;
}
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({
  color:0xffffff, size:0.24, transparent:true, opacity:0.85, depthWrite:false
}));
scene.add(snow);

// ============================================================
//  DÉCOR TOITS ROUGES
// ============================================================
function makeSnowman(x, z) {
  const g = new THREE.Group();
  const sm = new THREE.MeshStandardMaterial({ color:0xf5f8ff, roughness:0.8 });
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.75, 18, 18), sm); b1.position.y = 0.75; b1.castShadow = true;
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 18), sm); b2.position.y = 1.55;
  const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 18), sm); b3.position.y = 2.18;
  const hm = new THREE.MeshStandardMaterial({ color:0xd7b36a, roughness:0.6 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 16), hm); brim.position.y = 2.52;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16), hm); top.position.y = 2.68;
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 10, 20), new THREE.MeshStandardMaterial({ color:0xd97a34 }));
  scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.95;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.32, 8), new THREE.MeshStandardMaterial({ color:0xf57c29 }));
  nose.rotation.z = -Math.PI / 2; nose.position.set(0.42, 2.18, 0);
  g.add(b1, b2, b3, brim, top, scarf, nose);
  g.position.set(x, 0, z); g.rotation.y = Math.random() * Math.PI * 2;
  scene.add(g);
}

function makePoleWithLights(x, z) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 5.4, 10),
    new THREE.MeshStandardMaterial({ color:0x4b3524, roughness:0.8 }));
  pole.position.y = 2.7; pole.castShadow = true; g.add(pole);
  const colors = [0xff5d5d, 0xffd93d, 0x4dd0e1, 0x81c784, 0xba68c8];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 2.1 + Math.sin(i * 1.7) * 0.35;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8),
      new THREE.MeshStandardMaterial({
        color: colors[i % colors.length], emissive: colors[i % colors.length], emissiveIntensity: 1.1
      }));
    bulb.position.set(Math.cos(a) * r, 4.1 + Math.sin(i * 2.1) * 0.38, Math.sin(a) * r);
    g.add(bulb);
  }
  g.position.set(x, 0, z);
  scene.add(g);
}

function makeParasolTable(x, z, color) {
  const g = new THREE.Group();
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8),
    new THREE.MeshStandardMaterial({ color:0x333333 }));
  leg.position.y = 1.25; g.add(leg);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.8, 0.65, 8),
    new THREE.MeshStandardMaterial({ color, roughness:0.6 }));
  canopy.position.y = 2.55; canopy.castShadow = true; g.add(canopy);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 14),
    new THREE.MeshStandardMaterial({ color:0xeceff1 }));
  top.position.y = 0.85; top.castShadow = true; g.add(top);
  const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.85, 8),
    new THREE.MeshStandardMaterial({ color:0x616161 }));
  tl.position.y = 0.42; g.add(tl);
  g.position.set(x, 0, z);
  scene.add(g);
}

function makeBuilding(x, z, w, h, d, color, label) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness:0.75 }));
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.2, 4),
    new THREE.MeshStandardMaterial({ color:0x9a2f2f, roughness:0.7 }));
  roof.position.y = h + 1.1; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  if (label) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const c2 = cv.getContext('2d');
    c2.fillStyle = '#111418'; c2.fillRect(0, 0, 512, 128);
    c2.strokeStyle = '#f6c445'; c2.lineWidth = 8; c2.strokeRect(6, 6, 500, 116);
    c2.fillStyle = '#f6c445'; c2.font = 'bold 56px sans-serif';
    c2.textAlign = 'center'; c2.textBaseline = 'middle';
    c2.fillText(label, 256, 68);
    const tex = new THREE.CanvasTexture(cv);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.2), new THREE.MeshBasicMaterial({ map:tex }));
    sign.position.set(0, h * 0.72, d / 2 + 0.06); g.add(sign);
  }
  g.position.set(x, 0, z);
  scene.add(g);
}

makeBuilding(-7.5, -3.5, 7.2, 4.4, 5.2, 0x263238, 'SALLE DE SPORT');
makeBuilding(8.5, -5.5, 8.5, 4.8, 6.0, 0x2e2a39, 'MAQUIS DES TOITS');
makeBuilding(-11, 5.5, 6.5, 4.0, 5.0, 0x3b3030, 'GARBA');
makeSnowman(-3.2, 1.8); makeSnowman(-5.8, 0.4); makeSnowman(3.4, 1.2);
makePoleWithLights(-1.6, -1.0); makePoleWithLights(4.6, -2.2);
makePoleWithLights(-8.2, -0.5); makePoleWithLights(8.2, 1.0);
makeParasolTable(-7.5, 2.6, 0xc62828);
makeParasolTable(-10.2, 1.4, 0x1565c0);
makeParasolTable(-5.2, 4.6, 0xc62828);

(function addGymGear() {
  const mat = new THREE.MeshStandardMaterial({ color:0x1f2328, roughness:0.5, metalness:0.4 });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 0.8),
    new THREE.MeshStandardMaterial({ color:0x6d6f73 }));
  bench.position.set(6.8, 0.75, 1.8); bench.castShadow = true; scene.add(bench);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), mat);
  bar.rotation.z = Math.PI / 2; bar.position.set(6.8, 1.45, 1.8); scene.add(bar);
  [-1.1, 1.1].forEach(dx => {
    const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.18, 14), mat);
    w1.rotation.z = Math.PI / 2; w1.position.set(6.8 + dx, 1.45, 1.8); w1.castShadow = true; scene.add(w1);
  });
})();

// Panneaux des autres communes
const zoneMeshes = {};
ZONES.forEach((z, idx) => {
  if (z.name === 'Toits Rouges') return;
  const dist = 52 + (idx % 3) * 8;
  const ang = (idx / ZONES.length) * Math.PI * 2;
  z.x = Math.cos(ang) * dist;
  z.z = Math.sin(ang) * dist;
  const color = ZONE_COLORS[z.name] || 0x9c27b0;
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 0.16, 28),
    new THREE.MeshStandardMaterial({ color, roughness:0.7 }));
  pad.position.set(z.x, 0.08, z.z); pad.receiveShadow = true; scene.add(pad);
  makeBuilding(z.x, z.z - 3.2, 5.8, 3.6, 4.2, color, z.name.toUpperCase());
  const ring = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.12, 8, 32),
    new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0xffffff, emissiveIntensity:0.35 }));
  ring.rotation.x = Math.PI / 2; ring.position.set(z.x, 0.25, z.z); scene.add(ring);
  zoneMeshes[z.name] = ring;
});

function makePalm(x, z) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 4.6, 10),
    new THREE.MeshStandardMaterial({ color:0x5d4037 }));
  trunk.position.y = 2.3; trunk.rotation.z = 0.08; trunk.castShadow = true; g.add(trunk);
  const lm = new THREE.MeshStandardMaterial({ color:0x2e7d32, roughness:0.7 });
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.5, 5), lm);
    const a = (i / 7) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.9, 4.6, Math.sin(a) * 0.9);
    leaf.rotation.z = Math.cos(a) * 1.05; leaf.rotation.x = Math.sin(a) * 1.05;
    leaf.castShadow = true; g.add(leaf);
  }
  g.position.set(x, 0, z); scene.add(g);
}
for (let i = 0; i < 18; i++) {
  const a = (i / 18) * Math.PI * 2, r = 26 + (i % 4) * 6;
  makePalm(Math.cos(a) * r, Math.sin(a) * r);
}

// ============================================================
//  👤 CHARGEMENT DU MODÈLE HUMAIN 3D (GLB)
// ============================================================
const gltfLoader = new THREE.GLTFLoader();
let avatarTemplate = null;
let avatarLoadPromise = null;
let avatarLoadFailed = false;

function loadAvatarTemplate() {
  if (avatarTemplate) return Promise.resolve(avatarTemplate);
  if (avatarLoadFailed) return Promise.reject(new Error('already failed'));
  if (!avatarLoadPromise) {
    const loading = document.getElementById('avatar-loading');
    loading.classList.add('show');
    avatarLoadPromise = new Promise((resolve, reject) => {
      gltfLoader.load(AVATAR_URL,
        (gltf) => {
          avatarTemplate = gltf;
          loading.classList.remove('show');
          resolve(gltf);
        },
        undefined,
        (err) => {
          console.warn('Avatar GLB fail:', err);
          avatarLoadFailed = true;
          loading.classList.remove('show');
          reject(err);
        }
      );
    });
  }
  return avatarLoadPromise;
}

// ============================================================
//  AVATAR PROCÉDURAL (secours)
// ============================================================
function createProceduralAvatar(shirtColor) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color:0x8d5524, roughness:0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color:shirtColor, roughness:0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color:0x171b26, roughness:0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color:0x111111, roughness:0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color:0x111111, roughness:0.85 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.32), shirtMat);
  torso.position.y = 1.36; torso.castShadow = true; g.add(torso);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 10), skinMat);
  neck.position.y = 1.78; g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 18), skinMat);
  head.position.y = 2.02; head.scale.set(0.92, 1.05, 0.95); head.castShadow = true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 16, 0, Math.PI*2, 0, Math.PI*0.58), hairMat);
  hair.position.y = 2.04; g.add(hair);
  const eyeMat = new THREE.MeshBasicMaterial({ color:0x111111 });
  [-0.085, 0.085].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
    eye.position.set(ex, 2.04, 0.225); g.add(eye);
  });

  const armGeo = new THREE.BoxGeometry(0.18, 0.68, 0.18);
  const la = new THREE.Mesh(armGeo, shirtMat); la.geometry.translate(0, -0.34, 0);
  la.position.set(-0.38, 1.68, 0); la.castShadow = true; g.add(la);
  const ra = new THREE.Mesh(armGeo, shirtMat); ra.geometry.translate(0, -0.34, 0);
  ra.position.set(0.38, 1.68, 0); ra.castShadow = true; g.add(ra);
  const hg = new THREE.SphereGeometry(0.09, 10, 10);
  const lh = new THREE.Mesh(hg, skinMat); lh.position.y = -0.68; la.add(lh);
  const rh = new THREE.Mesh(hg, skinMat); rh.position.y = -0.68; ra.add(rh);

  const legGeo = new THREE.BoxGeometry(0.22, 0.84, 0.22);
  const ll = new THREE.Mesh(legGeo, pantsMat); ll.geometry.translate(0, -0.42, 0);
  ll.position.set(-0.16, 0.98, 0); ll.castShadow = true; g.add(ll);
  const rl = new THREE.Mesh(legGeo, pantsMat); rl.geometry.translate(0, -0.42, 0);
  rl.position.set(0.16, 0.98, 0); rl.castShadow = true; g.add(rl);
  const sg = new THREE.BoxGeometry(0.24, 0.13, 0.34);
  const ls = new THREE.Mesh(sg, shoeMat); ls.position.set(0, -0.86, 0.06); ll.add(ls);
  const rs = new THREE.Mesh(sg, shoeMat); rs.position.set(0, -0.86, 0.06); rl.add(rs);

  g.userData.procedural = { leftArm:la, rightArm:ra, leftLeg:ll, rightLeg:rl };
  return g;
}

// Voiture 3D
function createCarMesh() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 4.1),
    new THREE.MeshStandardMaterial({ color:0xf6c445, roughness:0.35, metalness:0.45 }));
  body.position.y = 0.72; body.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.62, 2.0),
    new THREE.MeshStandardMaterial({ color:0x1c2433, roughness:0.2, metalness:0.6 }));
  cabin.position.set(0, 1.28, -0.15);
  const wm = new THREE.MeshStandardMaterial({ color:0x111111, roughness:0.85 });
  const wg = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 16);
  [[-1.02, 0.38, 1.25],[1.02, 0.38, 1.25],[-1.02, 0.38, -1.25],[1.02, 0.38, -1.25]].forEach(p => {
    const w = new THREE.Mesh(wg, wm); w.rotation.z = Math.PI / 2;
    w.position.set(p[0], p[1], p[2]); w.castShadow = true; g.add(w);
  });
  g.add(body, cabin);
  return g;
}

function makeNameTag(text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const ctx2 = c.getContext('2d');
  ctx2.fillStyle = 'rgba(10,12,22,0.72)';
  ctx2.beginPath(); ctx2.roundRect(8, 8, 240, 48, 18); ctx2.fill();
  ctx2.fillStyle = '#ffffff'; ctx2.font = 'bold 28px sans-serif';
  ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
  ctx2.fillText(text, 128, 34);
  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map:tex, depthTest:false }));
  sprite.scale.set(2.4, 0.6, 1); sprite.position.y = 2.35;
  return sprite;
}

// ============================================================
//  CRÉATION AVATAR (GLB avec fallback procédural)
// ============================================================
function createAvatar(shirtColor) {
  const g = new THREE.Group();

  const car = createCarMesh();
  car.visible = false;
  g.add(car);
  g.userData.car = car;

  const placeholder = createProceduralAvatar(shirtColor);
  g.add(placeholder);

  g.userData.avatar = {
    model: placeholder,
    mixer: null,
    actions: {},
    current: null,
    bones: null,
    baseRot: {},
    isGLB: false
  };

  loadAvatarTemplate().then((gltf) => {
    try {
      const model = THREE.SkeletonUtils.clone(gltf.scene);
      model.traverse(o => {
        if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
      });
      model.rotation.y = AVATAR_FACING_OFFSET;
      g.remove(placeholder);
      g.add(model);

      const ready = {
        model, mixer: null, actions: {}, current: null,
        bones: null, baseRot: {}, isGLB: true
      };

      if (gltf.animations && gltf.animations.length) {
        ready.mixer = new THREE.AnimationMixer(model);
        gltf.animations.forEach(clip => {
          ready.actions[clip.name] = ready.mixer.clipAction(clip);
        });
        const idleName = ['Idle','idle','TPose'].find(n => ready.actions[n]) || Object.keys(ready.actions)[0];
        if (idleName) { ready.actions[idleName].play(); ready.current = ready.actions[idleName]; }
      } else {
        const bones = {};
        model.traverse(o => {
          if (!o.isBone) return;
          const n = o.name.toLowerCase();
          if (n.includes('leftupleg')) bones.leftUpLeg = o;
          if (n.includes('rightupleg')) bones.rightUpLeg = o;
          if (n.includes('leftleg') && !n.includes('upleg')) bones.leftLeg = o;
          if (n.includes('rightleg') && !n.includes('upleg')) bones.rightLeg = o;
          if (n.includes('leftarm') && !n.includes('forearm')) bones.leftArm = o;
          if (n.includes('rightarm') && !n.includes('forearm')) bones.rightArm = o;
        });
        ready.bones = bones;
        Object.entries(bones).forEach(([k, b]) => {
          ready.baseRot[k] = b.rotation.clone();
        });
        // Bras en position naturelle (le modèle RPM est en T-pose)
        if (bones.leftArm && bones.rightArm) {
          bones.leftArm.rotation.z = -1.3;
          bones.rightArm.rotation.z = 1.3;
          ready.baseRot.leftArm = bones.leftArm.rotation.clone();
          ready.baseRot.rightArm = bones.rightArm.rotation.clone();
        }
      }
      g.userData.avatar = ready;
    } catch (e) {
      console.warn('Clone avatar failed:', e);
    }
  }).catch(() => {
    // Silencieux : on garde l'avatar procédural
  });

  return g;
}

function updateAvatar(avatarGroup, dt, moving, phase) {
  const av = avatarGroup.userData.avatar;
  if (!av) return;

  if (av.mixer) {
    const walkName = ['Walk','walk','Run','run'].find(n => av.actions[n]);
    const idleName = ['Idle','idle','TPose'].find(n => av.actions[n]);
    const target = moving
      ? (walkName ? av.actions[walkName] : av.current)
      : (idleName ? av.actions[idleName] : av.current);
    if (target && target !== av.current) {
      if (av.current) av.current.fadeOut(0.18);
      target.reset().fadeIn(0.18).play();
      av.current = target;
    }
    av.mixer.update(dt);
  } else if (av.bones) {
    const b = av.bones, br = av.baseRot;
    const swing = moving ? Math.sin(phase) * 0.55 : Math.sin(phase * 0.5) * 0.03;
    if (b.leftUpLeg) b.leftUpLeg.rotation.x = br.leftUpLeg.x + swing;
    if (b.rightUpLeg) b.rightUpLeg.rotation.x = br.rightUpLeg.x - swing;
    if (b.leftLeg) b.leftLeg.rotation.x = br.leftLeg.x + Math.max(0, swing * 0.55);
    if (b.rightLeg) b.rightLeg.rotation.x = br.rightLeg.x - Math.max(0, swing * 0.55);
    if (b.leftArm) b.leftArm.rotation.x = br.leftArm.x - swing * 0.6;
    if (b.rightArm) b.rightArm.rotation.x = br.rightArm.x + swing * 0.6;
  } else if (av.model && av.model.userData.procedural) {
    const p = av.model.userData.procedural;
    const swing = moving ? Math.sin(phase) * 0.55 : Math.sin(phase * 0.5) * 0.05;
    p.leftArm.rotation.x = swing;
    p.rightArm.rotation.x = -swing;
    p.leftLeg.rotation.x = -swing * 0.85;
    p.rightLeg.rotation.x = swing * 0.85;
  }
}

// ============================================================
//  SOCKET MULTIJOUEUR
// ============================================================
function startGame(name) {
  socket = io();
  socket.on('connect', () => { socket.emit('join', { name }); });

  socket.on('init', (data) => {
    myId = data.id;
    state.players = {};
    for (const p of data.players) {
      state.players[p.id] = p;
      const isMe = p.id === myId;
      p.mesh = createAvatar(isMe ? 0x1e5aa8 : (p.shirtColor || 0xe91e63));
      p.mesh.add(makeNameTag(isMe ? p.name + ' (toi)' : p.name));
      scene.add(p.mesh);
      if (isMe) state.me = p;
    }
    updateOnline();
  });

  socket.on('playerJoined', (p) => {
    state.players[p.id] = p;
    p.mesh = createAvatar(p.shirtColor || 0xe91e63);
    p.mesh.add(makeNameTag(p.name));
    scene.add(p.mesh);
    toast('👋 ' + p.name + ' arrive à Abidjan');
    updateOnline();
  });

  socket.on('playerLeft', (id) => {
    const p = state.players[id];
    if (p && p.mesh) scene.remove(p.mesh);
    delete state.players[id];
    updateOnline();
  });

  socket.on('playerMoved', (d) => {
    const p = state.players[d.id];
    if (!p) return;
    p.x = d.x; p.z = d.z; p.rot = d.rot; p.commune = d.commune; p.car = d.car;
  });

  socket.on('playerStats', (d) => {
    const p = state.players[d.id];
    if (p) p.stats = d.stats;
  });

  socket.on('chat', (d) => addChat(d));
}

// ============================================================
//  INTERFACE
// ============================================================
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function toast(msg) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function addChat(d) {
  const log = document.getElementById('chatlog');
  const el = document.createElement('div'); el.className = 'msg';
  el.innerHTML = '<b style="color:' + d.color + '">' + escapeHtml(d.name) + '</b> : ' + escapeHtml(d.text);
  log.appendChild(el); log.scrollTop = log.scrollHeight;
}
function fmt(n) { return Math.round(n).toLocaleString('fr-FR'); }
function updateOnline() {
  const n = Object.keys(state.players).length;
  document.getElementById('online-count').textContent = n;
  document.getElementById('zone-notif').textContent = n;
}
function refreshHud() {
  document.getElementById('money-pill').textContent = fmt(state.money) + ' F';
  setMini('m-faim', state.faim); setMini('m-energie', state.energie); setMini('m-joie', state.joie);
  document.getElementById('zone-pill').firstElementChild.innerHTML =
    '•• ' + state.zone + ' · <span id="zone-count">' + Object.keys(state.players).length + '</span> ici ▾';
}
function setMini(id, v) {
  const el = document.getElementById(id);
  el.querySelector('.v').textContent = Math.round(v);
  el.querySelector('.mini-fill').style.width = clamp(v, 0, 100) + '%';
}
window.doHomeAction = function(action) {
  if (action === 'dormir') { state.energie = 100; toast('🛏️ Tu as bien dormi : énergie max'); }
  if (action === 'douche') { state.joie = clamp(state.joie + 35, 0, 100); toast('🚿 Douche fraîche : +35 joie'); }
  if (action === 'cuisiner') { state.faim = clamp(state.faim + 55, 0, 100); toast('🍲 Bon repas maison : +55 faim'); }
  if (action === 'tv') { state.joie = clamp(state.joie + 25, 0, 100); toast('📺 Soirée TV : +25 joie'); }
  closeModals(); refreshHud();
};
window.phoneAction = function(action) {
  if (action === 'garba') { if (state.money < 500) return toast('❌ Pas assez de FCFA'); state.money -= 500; state.faim = clamp(state.faim + 45, 0, 100); toast('🍛 Garba livré'); }
  if (action === 'alloco') { if (state.money < 1000) return toast('❌ Pas assez de FCFA'); state.money -= 1000; state.faim = clamp(state.faim + 35, 0, 100); toast('🍌 Alloco livré'); }
  if (action === 'job') { state.money += 2500; state.energie = clamp(state.energie - 25, 0, 100); toast('💼 Mission terminée : +2 500 F'); }
  if (action === 'music') { state.joie = clamp(state.joie + 30, 0, 100); toast('🎵 Ambiance maquis : +30 joie'); }
  closeModals(); refreshHud();
};
function closeModals() { document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('open')); }
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeModals));
document.querySelectorAll('.modal-backdrop').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModals(); }));
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    const tab = item.dataset.tab;
    document.querySelectorAll('.nav-item').forEach(i => i.classList.toggle('active', i === item));
    closeModals();
    if (tab === 'home') document.getElementById('modal-home').classList.add('open');
    if (tab === 'map') document.getElementById('modal-map').classList.add('open');
    if (tab === 'phone') document.getElementById('modal-phone').classList.add('open');
  });
});
const mapList = document.getElementById('map-list');
ZONES.forEach(z => {
  const btn = document.createElement('button'); btn.className = 'card-btn';
  btn.innerHTML = '📍 ' + z.name + '<small>' + (z.name === 'Toits Rouges' ? 'Village festif' : 'Commune d\'Abidjan') + '</small>';
  btn.addEventListener('click', () => {
    if (!state.me) return;
    state.me.x = z.x; state.me.z = z.z + 7;
    toast('🗺️ Téléporté à ' + z.name); closeModals();
  });
  mapList.appendChild(btn);
});
document.getElementById('chat-fab').addEventListener('click', () => document.getElementById('chat-panel').classList.toggle('open'));
document.getElementById('chat-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('chat-input');
  const t = inp.value.trim();
  if (t && socket) socket.emit('chat', t);
  inp.value = '';
});
const driveBtn = document.getElementById('drive-btn');
driveBtn.addEventListener('click', () => {
  state.driving = !state.driving;
  driveBtn.classList.toggle('active', state.driving);
  driveBtn.textContent = state.driving ? '🚶 Descendre' : '🚗 Conduire';
  if (state.me && state.me.mesh) state.me.mesh.userData.car.visible = state.driving;
  toast(state.driving ? '🚗 Tu montes dans la voiture' : '🚶 Tu descends');
});
document.getElementById('drink-btn').addEventListener('click', () => {
  if (state.money < 200) return toast('❌ Il faut 200 F');
  state.money -= 200;
  state.faim = clamp(state.faim + 12, 0, 100);
  state.energie = clamp(state.energie + 15, 0, 100);
  toast('🥤 Boisson fraîche : +15 énergie'); refreshHud();
});

// ============================================================
//  JOYSTICK + CLAVIER
// ============================================================
(function setupJoystick() {
  const zone = document.getElementById('joystick-zone');
  const base = document.getElementById('joystick-base');
  const knob = document.getElementById('joystick-knob');
  function center() { const r = base.getBoundingClientRect(); state.joy.cx = r.left + r.width / 2; state.joy.cy = r.top + r.height / 2; }
  center(); window.addEventListener('resize', center);
  function move(x, y) {
    let dx = x - state.joy.cx, dy = y - state.joy.cy;
    const d = Math.hypot(dx, dy), max = state.joy.radius;
    const c = Math.min(d, max), a = Math.atan2(dy, dx);
    const px = Math.cos(a) * c, py = Math.sin(a) * c;
    state.joy.dx = px / max; state.joy.dy = py / max;
    knob.style.transform = 'translate(' + px + 'px,' + py + 'px)';
  }
  function reset() { state.joy.active = false; state.joy.id = null; state.joy.dx = 0; state.joy.dy = 0; knob.style.transform = 'translate(0,0)'; }
  zone.addEventListener('touchstart', e => { e.preventDefault(); center(); const t = e.changedTouches[0]; state.joy.active = true; state.joy.id = t.identifier; move(t.clientX, t.clientY); }, { passive:false });
  zone.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === state.joy.id) move(t.clientX, t.clientY); }, { passive:false });
  zone.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === state.joy.id) reset(); });
  zone.addEventListener('touchcancel', reset);
})();
window.addEventListener('keydown', e => state.keys[e.key.toLowerCase()] = true);
window.addEventListener('keyup', e => state.keys[e.key.toLowerCase()] = false);

// ============================================================
//  BOUCLE DE JEU
// ============================================================
let lastNet = 0, lastTime = performance.now(), walkPhase = 0;
function detectZone(x, z) {
  if (Math.hypot(x, z) < 18) return 'Toits Rouges';
  let best = 'Toits Rouges', bd = 999;
  for (const z0 of ZONES) { if (z0.name === 'Toits Rouges') continue; const d = Math.hypot(x - z0.x, z - z0.z); if (d < bd) { bd = d; best = z0.name; } }
  return best;
}

function updateGame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // Neige
  const pos = snow.geometry.attributes.position.array;
  for (let i = 0; i < snowCount; i++) {
    pos[i*3+1] -= (1.6 + (i % 5) * 0.25) * dt;
    pos[i*3] += Math.sin(now * 0.0006 + i) * 0.12 * dt;
    if (pos[i*3+1] < 0) pos[i*3+1] = 30;
  }
  snow.geometry.attributes.position.needsUpdate = true;

  // Anneaux communes
  const pulse = 1 + Math.sin(now * 0.003) * 0.06;
  Object.values(zoneMeshes).forEach(r => r.scale.set(pulse, pulse, 1));

  if (state.me) {
    state.faim = Math.max(0, state.faim - 0.45 * dt);
    state.energie = Math.max(0, state.energie - 0.25 * dt);
    state.joie = Math.max(0, state.joie - 0.18 * dt);

    let ix = 0, iz = 0;
    if (state.joy.active && (state.joy.dx || state.joy.dy)) { ix = state.joy.dx; iz = state.joy.dy; }
    else {
      if (state.keys['q'] || state.keys['a'] || state.keys['arrowleft']) ix -= 1;
      if (state.keys['d'] || state.keys['arrowright']) ix += 1;
      if (state.keys['z'] || state.keys['w'] || state.keys['arrowup']) iz -= 1;
      if (state.keys['s'] || state.keys['arrowdown']) iz += 1;
    }
    const mag = Math.min(1, Math.hypot(ix, iz));
    let moving = false;
    if (mag > 0.05) {
      moving = true;
      const speed = (state.driving ? 15.5 : 6.2) * (state.energie < 15 ? 0.5 : 1);
      state.me.x = clamp(state.me.x + ix * speed * dt, -190, 190);
      state.me.z = clamp(state.me.z + iz * speed * dt, -190, 190);
      state.me.rot = Math.atan2(ix, iz);
      walkPhase += dt * (state.driving ? 14 : 9.5);
    } else {
      walkPhase += dt * 2;
    }

    if (state.me.mesh) {
      state.me.mesh.position.set(state.me.x, state.driving ? 0.15 : 0, state.me.z);
      state.me.mesh.rotation.y = state.me.rot;
      state.me.mesh.userData.car.visible = state.driving;
      updateAvatar(state.me.mesh, dt, moving, walkPhase);
    }

    state.zone = detectZone(state.me.x, state.me.z);

    // Autres joueurs
    for (const p of Object.values(state.players)) {
      if (p.id === myId || !p.mesh) continue;
      const prevX = p.prevX ?? p.x;
      const prevZ = p.prevZ ?? p.z;
      const movedR = Math.hypot(p.x - prevX, p.z - prevZ) > 0.015;
      p.prevX = p.x; p.prevZ = p.z;
      p.mesh.position.set(p.x, p.car ? 0.15 : 0, p.z);
      p.mesh.rotation.y = p.rot || 0;
      p.mesh.userData.car.visible = !!p.car;
      updateAvatar(p.mesh, dt, movedR, now * 0.006);
    }

    // Caméra 3e personne
    const camDist = 8.6, camHeight = 4.7;
    const dxC = state.me.x - Math.sin(state.me.rot) * camDist;
    const dzC = state.me.z - Math.cos(state.me.rot) * camDist;
    camera.position.x += (dxC - camera.position.x) * Math.min(1, dt * 4.5);
    camera.position.z += (dzC - camera.position.z) * Math.min(1, dt * 4.5);
    camera.position.y += (camHeight - camera.position.y) * Math.min(1, dt * 4.5);
    camera.lookAt(state.me.x, 1.55, state.me.z);
    warmFill.position.set(state.me.x, 8, state.me.z);

    if (socket && now - lastNet > 60) {
      lastNet = now;
      socket.emit('move', { x: state.me.x, z: state.me.z, rot: state.me.rot, commune: state.zone, car: state.driving });
      socket.emit('stats', { faim: state.faim, energie: state.energie, joie: state.joie, argent: state.money });
    }
    refreshHud();
  }

  renderer.render(scene, camera);
  requestAnimationFrame(updateGame);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
document.getElementById('play-btn').addEventListener('click', () => {
  const name = document.getElementById('name-input').value.trim() || 'Habib';
  document.getElementById('overlay').style.display = 'none';
  startGame(name);
});
document.getElementById('name-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('play-btn').click();
});
requestAnimationFrame(updateGame);
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML);
  } else { res.writeHead(404); res.end(); }
});

const io = new Server(server, { cors: { origin: '*' } });
const players = new Map();
const SHIRTS = [0x1e5aa8, 0xe91e63, 0x00bcd4, 0xff9800, 0x8bc34a, 0x9c27b0, 0xff5722, 0x009688];

io.on('connection', (socket) => {
  socket.on('join', (data) => {
    const player = {
      id: socket.id,
      name: (data.name || 'Habitant').slice(0, 16),
      color: '#' + SHIRTS[players.size % SHIRTS.length].toString(16).padStart(6, '0'),
      shirtColor: SHIRTS[players.size % SHIRTS.length],
      x: 0, z: 4, rot: 0, commune: 'Toits Rouges', car: false,
      stats: { faim: 100, energie: 100, joie: 100, argent: 5000 }
    };
    players.set(socket.id, player);
    socket.emit('init', { id: socket.id, players: [...players.values()] });
    socket.broadcast.emit('playerJoined', player);
    console.log('👤 ' + player.name + ' (' + players.size + ' en ligne)');
  });
  socket.on('move', (pos) => {
    const p = players.get(socket.id); if (!p) return;
    p.x = pos.x; p.z = pos.z; p.rot = pos.rot; p.commune = pos.commune; p.car = pos.car;
    socket.broadcast.emit('playerMoved', { id: socket.id, x: p.x, z: p.z, rot: p.rot, commune: p.commune, car: p.car });
  });
  socket.on('stats', (stats) => {
    const p = players.get(socket.id); if (!p) return;
    p.stats = stats;
    socket.broadcast.emit('playerStats', { id: socket.id, stats });
  });
  socket.on('chat', (msg) => {
    const p = players.get(socket.id); if (!p) return;
    const text = String(msg).slice(0, 160).trim(); if (!text) return;
    io.emit('chat', { id: socket.id, name: p.name, text, color: p.color });
  });
  socket.on('disconnect', () => {
    players.delete(socket.id);
    io.emit('playerLeft', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log('🌍 Abidjan Life 3D (avec vrais humains) — port ' + PORT);
});