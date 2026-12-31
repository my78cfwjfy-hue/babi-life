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

  /* ===== HUD ===== */
  #hud { position:absolute; inset:0; pointer-events:none; z-index:10; }

  /* Barre du haut */
  #topbar {
    position:absolute; top:env(safe-area-inset-top, 10px); left:0; right:0;
    display:flex; align-items:center; gap:8px; padding:8px 12px;
    background:rgba(10,12,22,.72); backdrop-filter:blur(8px);
    border-bottom:1px solid rgba(255,255,255,.08);
  }
  .round-btn {
    width:40px; height:40px; border-radius:50%;
    background:#fff; color:#111; display:flex; align-items:center; justify-content:center;
    font-size:19px; flex:0 0 auto; box-shadow:0 3px 10px rgba(0,0,0,.35);
    pointer-events:auto; cursor:pointer;
  }
  #time-weather {
    display:flex; align-items:center; gap:6px; font-size:13px; font-weight:700;
    color:#eef2ff; white-space:nowrap;
  }
  #online-badge {
    display:flex; align-items:center; gap:5px; font-size:13px; font-weight:700; color:#b7f7d0;
    margin-left:4px;
  }
  .dot-green { width:10px; height:10px; border-radius:50%; background:#42e695; box-shadow:0 0 8px #42e695; }
  #money-pill {
    margin-left:auto; background:#f6c445; color:#161006; font-weight:900;
    font-size:15px; padding:8px 14px; border-radius:999px;
    box-shadow:0 3px 12px rgba(246,196,69,.35); white-space:nowrap;
  }

  /* Pastille lieu */
  #zone-pill-wrap { position:absolute; top:calc(env(safe-area-inset-top, 10px) + 58px); left:50%; transform:translateX(-50%); pointer-events:auto; }
  #zone-pill {
    position:relative; background:rgba(10,12,22,.78); backdrop-filter:blur(8px);
    border:1px solid rgba(255,255,255,.14); border-radius:999px;
    padding:8px 18px; font-size:13px; font-weight:700; white-space:nowrap;
    display:flex; align-items:center; gap:6px; cursor:pointer;
  }
  #zone-pill small { opacity:.75; font-weight:600; }
  #zone-notif {
    position:absolute; top:-8px; right:-6px; width:22px; height:22px; border-radius:50%;
    background:#e53e3e; color:#fff; font-size:11px; font-weight:800;
    display:flex; align-items:center; justify-content:center; border:2px solid #0b1020;
  }

  /* Stats compactes */
  #stats-mini {
    position:absolute; top:calc(env(safe-area-inset-top, 10px) + 106px); left:12px;
    background:rgba(10,12,22,.65); backdrop-filter:blur(6px);
    border:1px solid rgba(255,255,255,.12); border-radius:14px;
    padding:8px 10px; width:155px; font-size:11px;
  }
  .mini-bar { margin-bottom:5px; }
  .mini-bar:last-child { margin-bottom:0; }
  .mini-label { display:flex; justify-content:space-between; margin-bottom:2px; opacity:.9; font-weight:600; }
  .mini-track { height:6px; background:rgba(255,255,255,.15); border-radius:4px; overflow:hidden; }
  .mini-fill { height:100%; border-radius:4px; transition:width .25s; }
  #m-faim .mini-fill { background:#ff7a45; }
  #m-energie .mini-fill { background:#40a9ff; }
  #m-joie .mini-fill { background:#b37feb; }

  /* Joystick */
  #joystick-zone {
    position:absolute; bottom:calc(env(safe-area-inset-bottom, 12px) + 92px); left:22px;
    width:124px; height:124px; pointer-events:auto; touch-action:none; z-index:15;
  }
  #joystick-base {
    position:absolute; inset:0; border-radius:50%;
    background:rgba(255,255,255,.16); border:2px solid rgba(255,255,255,.42);
    backdrop-filter:blur(4px);
  }
  #joystick-knob {
    position:absolute; top:50%; left:50%; width:52px; height:52px; margin:-26px 0 0 -26px;
    border-radius:50%; background:rgba(255,255,255,.82);
    box-shadow:0 4px 12px rgba(0,0,0,.4); will-change:transform;
  }

  /* Boutons droite */
  #right-actions {
    position:absolute; right:16px; bottom:calc(env(safe-area-inset-bottom, 12px) + 150px);
    display:flex; flex-direction:column; align-items:flex-end; gap:12px; pointer-events:auto;
  }
  #drive-btn {
    background:#fff; color:#111; font-size:15px; font-weight:800;
    padding:12px 20px; border-radius:999px; box-shadow:0 6px 18px rgba(0,0,0,.35);
    display:flex; align-items:center; gap:8px; cursor:pointer; border:none;
  }
  #drive-btn.active { background:#f6c445; color:#161006; }
  #chat-fab {
    width:58px; height:58px; border-radius:50%; border:none;
    background:#e86f38; color:#fff; font-size:25px;
    box-shadow:0 6px 18px rgba(0,0,0,.4); display:flex; align-items:center; justify-content:center;
    cursor:pointer;
  }

  /* Barre de navigation basse */
  #bottom-nav {
    position:absolute; left:10px; right:10px; bottom:env(safe-area-inset-bottom, 8px);
    height:74px; background:rgba(10,12,22,.88); backdrop-filter:blur(10px);
    border:1px solid rgba(255,255,255,.1); border-radius:24px;
    display:flex; justify-content:space-around; align-items:center;
    pointer-events:auto; padding:0 6px;
  }
  .nav-item {
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    gap:4px; font-size:11px; font-weight:700; color:#cfd6e6;
    width:72px; height:58px; border-radius:16px; cursor:pointer; position:relative;
  }
  .nav-icon {
    width:38px; height:38px; border-radius:12px; background:#fff; color:#111;
    display:flex; align-items:center; justify-content:center; font-size:19px;
  }
  .nav-item.active { color:#f6c445; }
  .nav-item.active .nav-icon { background:#f6c445; color:#161006; }
  .red-dot {
    position:absolute; top:2px; right:10px; width:10px; height:10px;
    border-radius:50%; background:#e53e3e; border:2px solid #0b1020;
  }

  /* Écran d'accueil */
  #overlay {
    position:absolute; inset:0; z-index:40; background:rgba(6,9,18,.9);
    backdrop-filter:blur(8px); display:flex; flex-direction:column;
    align-items:center; justify-content:center; gap:16px; padding:20px; pointer-events:auto;
  }
  #overlay h1 { font-size:38px; letter-spacing:-1px; text-align:center; }
  #overlay h1 span { color:#f6c445; }
  #overlay p { font-size:14px; opacity:.8; text-align:center; max-width:380px; line-height:1.5; }
  #name-input {
    width:270px; max-width:90vw; padding:14px 18px; border-radius:14px;
    border:1px solid rgba(255,255,255,.25); background:rgba(255,255,255,.08);
    color:#fff; font-size:16px; text-align:center; outline:none;
  }
  #name-input:focus { border-color:#f6c445; }
  #play-btn {
    padding:14px 40px; border-radius:14px; border:none; cursor:pointer;
    background:linear-gradient(135deg,#f6c445,#e69b1c); color:#161006;
    font-size:16px; font-weight:900;
  }

  /* Toasts */
  #toasts {
    position:absolute; top:calc(env(safe-area-inset-top, 10px) + 54px); left:50%;
    transform:translateX(-50%); display:flex; flex-direction:column; gap:6px; align-items:center;
    z-index:25; pointer-events:none;
  }
  .toast {
    background:rgba(10,12,22,.92); border:1px solid rgba(246,196,69,.55);
    padding:8px 16px; border-radius:999px; font-size:13px; font-weight:700;
    animation:pop .25s ease; white-space:nowrap;
  }
  @keyframes pop { from { transform:scale(.88); opacity:0; } to { transform:scale(1); opacity:1; } }

  /* Modales */
  .modal-backdrop {
    position:absolute; inset:0; z-index:30; background:rgba(4,7,15,.72);
    display:none; align-items:flex-end; justify-content:center; pointer-events:auto;
  }
  .modal-backdrop.open { display:flex; }
  .sheet {
    width:100%; max-width:520px; background:#12182b;
    border:1px solid rgba(255,255,255,.14); border-bottom:none;
    border-radius:24px 24px 0 0; padding:18px 18px 26px; max-height:72vh; overflow-y:auto;
  }
  .sheet-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
  .sheet-head h2 { font-size:17px; color:#f6c445; }
  .close-x { background:rgba(255,255,255,.12); border:none; color:#fff; width:32px; height:32px; border-radius:50%; font-size:16px; cursor:pointer; }
  .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .card-btn {
    background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.12);
    border-radius:16px; padding:12px; color:#fff; text-align:left; cursor:pointer;
    font-weight:700; font-size:13px;
  }
  .card-btn small { display:block; font-weight:500; opacity:.7; margin-top:4px; font-size:11px; }
  .card-btn:active { background:rgba(246,196,69,.22); }

  /* Chat panel */
  #chat-panel {
    position:absolute; left:12px; right:12px; bottom:calc(env(safe-area-inset-bottom, 8px) + 84px);
    background:rgba(10,12,22,.88); border:1px solid rgba(255,255,255,.14);
    border-radius:18px; padding:10px; display:none; z-index:26; pointer-events:auto;
  }
  #chat-panel.open { display:block; }
  #chatlog { max-height:140px; overflow-y:auto; display:flex; flex-direction:column; gap:4px; margin-bottom:8px; font-size:12px; }
  .msg { background:rgba(255,255,255,.08); padding:5px 9px; border-radius:8px; }
  #chat-form { display:flex; gap:6px; }
  #chat-input {
    flex:1; padding:9px 12px; border-radius:10px; border:1px solid rgba(255,255,255,.2);
    background:#0c1120; color:#fff; font-size:14px; outline:none;
  }
  #chat-send { padding:9px 14px; border-radius:10px; border:none; background:#f6c445; color:#161006; font-weight:800; cursor:pointer; }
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
    <div class="nav-item active" data-tab="street">
      <div class="nav-icon">🛣️</div><span>Rue</span>
    </div>
    <div class="nav-item" data-tab="home">
      <div class="nav-icon">🏠</div><span>Maison</span>
    </div>
    <div class="nav-item" data-tab="map">
      <div class="nav-icon">🗺️</div><span>Carte</span>
    </div>
    <div class="nav-item" data-tab="phone">
      <div class="nav-icon">📱</div><span>Téléphone</span>
      <span class="red-dot"></span>
    </div>
  </div>

  <!-- Modales -->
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
</div>

<div id="overlay">
  <h1>Abidjan <span>Life 3D</span></h1>
  <p>Explore les 13 communes d'Abidjan en 3D : Toits Rouges, Plateau, Cocody, Yopougon, Abobo… Conduis, discute et profite de la ville avec tes amis.</p>
  <input id="name-input" placeholder="Ton pseudo" maxlength="14" autofocus>
  <button id="play-btn">Entrer dans Abidjan</button>
</div>

<script src="/socket.io/socket.io.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script>
// ============================================================
//  CONFIGURATION 3D ABIDJAN LIFE
// ============================================================
const ZONES = [
  { name:'Toits Rouges', x:0,    z:0,    color:0xf4e3c8, desc:'Village festif & salle de sport' },
  { name:'Plateau',      x:0,    z:-120, color:0x5c6bc0, desc:'Bureaux & affaires' },
  { name:'Cocody',       x:120,  z:-60,  color:0xab47bc, desc:'Alloco & quartier chic' },
  { name:'Yopougon',     x:-140, z:-60,  color:0xff7043, desc:'Maquis & ambiance' },
  { name:'Abobo',        x:-100, z:-160, color:0xef5350, desc:'Garba & marché' },
  { name:'Adjamé',       x:-30,  z:-170, color:0xffa726, desc:'Grand commerce' },
  { name:'Attécoubé',    x:-90,  z:-110, color:0x8d6e63, desc:'Débarcadère' },
  { name:'Anyama',       x:80,   z:-200, color:0x7cb342, desc:'Kiosque à kola' },
  { name:'Bingerville',  x:180,  z:-130, color:0x66bb6a, desc:'Jardin botanique' },
  { name:'Songon',       x:-190, z:-20,  color:0x26a69a, desc:'Plage & détente' },
  { name:'Treichville',  x:70,   z:110,  color:0xd4e157, desc:'Marché & pagne' },
  { name:'Marcory',      x:130,  z:130,  color:0x29b6f6, desc:'Cinéma & sorties' },
  { name:'Koumassi',     x:40,   z:170,  color:0xff8a65, desc:'Atelier & bricolage' },
  { name:'Port-Bouët',   x:170,  z:190,  color:0x26c6da, desc:'Plage & océan' }
];

const state = {
  me: null,
  players: {},
  keys: {},
  joy: { active:false, id:null, dx:0, dy:0, radius:50, cx:0, cy:0 },
  money: 5000,
  faim: 100,
  energie: 100,
  joie: 100,
  driving: false,
  zone: 'Toits Rouges',
  activity: null
};
let myId = null;
let socket = null;

// ============================================================
//  INITIALISATION THREE.JS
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

const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 400);
camera.position.set(0, 5.2, 8.5);

// Lumières
const hemi = new THREE.HemisphereLight(0xbfd4ff, 0x3a2f28, 0.85);
scene.add(hemi);

const moonSun = new THREE.DirectionalLight(0xffe6c2, 1.15);
moonSun.position.set(30, 55, 25);
moonSun.castShadow = true;
moonSun.shadow.mapSize.width = 1024;
moonSun.shadow.mapSize.height = 1024;
moonSun.shadow.camera.near = 1;
moonSun.shadow.camera.far = 180;
const d = 70;
moonSun.shadow.camera.left = -d;
moonSun.shadow.camera.right = d;
moonSun.shadow.camera.top = d;
moonSun.shadow.camera.bottom = -d;
scene.add(moonSun);

const warmFill = new THREE.PointLight(0xffb86b, 0.9, 60);
warmFill.position.set(0, 8, 0);
scene.add(warmFill);

// ============================================================
//  SOL & NEIGE / DÉCOR
// ============================================================
const groundMat = new THREE.MeshStandardMaterial({ color:0xcfd6e6, roughness:0.92, metalness:0.02 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Chemins sableux style capture
function addPathPatch(x, z, w, l, color) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, l),
    new THREE.MeshStandardMaterial({ color, roughness:0.95 })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.02, z);
  m.receiveShadow = true;
  scene.add(m);
}
addPathPatch(0, 2, 34, 26, 0xc9b38c);
addPathPatch(0, -2, 22, 16, 0xd9c49d);

// Particules de neige
const snowCount = 700;
const snowGeo = new THREE.BufferGeometry();
const snowPos = new Float32Array(snowCount * 3);
for (let i = 0; i < snowCount; i++) {
  snowPos[i*3]   = (Math.random() - 0.5) * 120;
  snowPos[i*3+1] = Math.random() * 35;
  snowPos[i*3+2] = (Math.random() - 0.5) * 120;
}
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snowMat = new THREE.PointsMaterial({ color:0xffffff, size:0.24, transparent:true, opacity:0.85, depthWrite:false });
const snow = new THREE.Points(snowGeo, snowMat);
scene.add(snow);

// ============================================================
//  CONSTRUCTEURS 3D (TOITS ROUGES, BONHOMMES DE NEIGE, ETC.)
// ============================================================
function makeSnowman(x, z) {
  const g = new THREE.Group();
  const snowMat = new THREE.MeshStandardMaterial({ color:0xf5f8ff, roughness:0.8 });
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.75, 18, 18), snowMat);
  b1.position.y = 0.75; b1.castShadow = true; b1.receiveShadow = true;
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 18), snowMat);
  b2.position.y = 1.55; b2.castShadow = true;
  const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 18), snowMat);
  b3.position.y = 2.18; b3.castShadow = true;

  const hatMat = new THREE.MeshStandardMaterial({ color:0xd7b36a, roughness:0.6 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 16), hatMat);
  brim.position.y = 2.52;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16), hatMat);
  top.position.y = 2.68;

  const scarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.09, 10, 20),
    new THREE.MeshStandardMaterial({ color:0xd97a34, roughness:0.7 })
  );
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.95;

  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.07, 0.32, 8),
    new THREE.MeshStandardMaterial({ color:0xf57c29 })
  );
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(0.42, 2.18, 0);

  g.add(b1, b2, b3, brim, top, scarf, nose);
  g.position.set(x, 0, z);
  g.rotation.y = Math.random() * Math.PI * 2;
  scene.add(g);
}

function makePoleWithLights(x, z) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.15, 5.4, 10),
    new THREE.MeshStandardMaterial({ color:0x4b3524, roughness:0.8 })
  );
  pole.position.y = 2.7; pole.castShadow = true;
  g.add(pole);

  const colors = [0xff5d5d, 0xffd93d, 0x4dd0e1, 0x81c784, 0xba68c8];
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const r = 2.1 + Math.sin(i * 1.7) * 0.35;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 8, 8),
      new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        emissive: colors[i % colors.length],
        emissiveIntensity: 1.1
      })
    );
    bulb.position.set(Math.cos(ang) * r, 4.1 + Math.sin(i * 2.1) * 0.38, Math.sin(ang) * r);
    g.add(bulb);
  }
  g.position.set(x, 0, z);
  scene.add(g);
}

function makeParasolTable(x, z, color) {
  const g = new THREE.Group();
  const leg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8),
    new THREE.MeshStandardMaterial({ color:0x333333 })
  );
  leg.position.y = 1.25; g.add(leg);

  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.8, 0.65, 8),
    new THREE.MeshStandardMaterial({ color, roughness:0.6 })
  );
  canopy.position.y = 2.55; canopy.castShadow = true; g.add(canopy);

  const tableTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.08, 14),
    new THREE.MeshStandardMaterial({ color:0xeceff1 })
  );
  tableTop.position.y = 0.85; tableTop.castShadow = true; g.add(tableTop);
  const tableLeg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 0.85, 8),
    new THREE.MeshStandardMaterial({ color:0x616161 })
  );
  tableLeg.position.y = 0.42; g.add(tableLeg);

  g.position.set(x, 0, z);
  scene.add(g);
}

function makeBuilding(x, z, w, h, d, color, labelText) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness:0.75 })
  );
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.2, 4),
    new THREE.MeshStandardMaterial({ color:0x9a2f2f, roughness:0.7 })
  );
  roof.position.y = h + 1.1;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);

  if (labelText) {
    const canvas2d = document.createElement('canvas');
    canvas2d.width = 512; canvas2d.height = 128;
    const c2 = canvas2d.getContext('2d');
    c2.fillStyle = '#111418';
    c2.fillRect(0, 0, 512, 128);
    c2.strokeStyle = '#f6c445';
    c2.lineWidth = 8;
    c2.strokeRect(6, 6, 500, 116);
    c2.fillStyle = '#f6c445';
    c2.font = 'bold 56px sans-serif';
    c2.textAlign = 'center';
    c2.textBaseline = 'middle';
    c2.fillText(labelText, 256, 68);

    const tex = new THREE.CanvasTexture(canvas2d);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 1.2),
      new THREE.MeshBasicMaterial({ map:tex })
    );
    sign.position.set(0, h * 0.72, d / 2 + 0.06);
    g.add(sign);
  }

  g.position.set(x, 0, z);
  scene.add(g);
}

// ============================================================
//  DÉCOR TOITS ROUGES (COMME LA PHOTO)
// ============================================================
makeBuilding(-7.5, -3.5, 7.2, 4.4, 5.2, 0x263238, 'SALLE DE SPORT');
makeBuilding(8.5, -5.5, 8.5, 4.8, 6.0, 0x2e2a39, 'MAQUIS DES TOITS');
makeBuilding(-11, 5.5, 6.5, 4.0, 5.0, 0x3b3030, 'GARBA');

makeSnowman(-3.2, 1.8);
makeSnowman(-5.8, 0.4);
makeSnowman(3.4, 1.2);

makePoleWithLights(-1.6, -1.0);
makePoleWithLights(4.6, -2.2);
makePoleWithLights(-8.2, -0.5);
makePoleWithLights(8.2, 1.0);

makeParasolTable(-7.5, 2.6, 0xc62828);
makeParasolTable(-10.2, 1.4, 0x1565c0);
makeParasolTable(-5.2, 4.6, 0xc62828);

// Haltères / banc musculation comme sur la photo
(function addGymGear() {
  const mat = new THREE.MeshStandardMaterial({ color:0x1f2328, roughness:0.5, metalness:0.4 });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 0.8), new THREE.MeshStandardMaterial({ color:0x6d6f73 }));
  bench.position.set(6.8, 0.75, 1.8); bench.castShadow = true; scene.add(bench);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), mat);
  bar.rotation.z = Math.PI / 2; bar.position.set(6.8, 1.45, 1.8); scene.add(bar);
  [-1.1, 1.1].forEach(dx => {
    const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.18, 14), mat);
    w1.rotation.z = Math.PI / 2; w1.position.set(6.8 + dx, 1.45, 1.8); w1.castShadow = true; scene.add(w1);
  });
})();

// Panneaux & zones des autres communes d'Abidjan
const zoneMeshes = {};
ZONES.forEach((z, idx) => {
  if (z.name === 'Toits Rouges') return;
  const dist = 52 + (idx % 3) * 8;
  const ang = (idx / ZONES.length) * Math.PI * 2;
  z.x = Math.cos(ang) * dist;
  z.z = Math.sin(ang) * dist;

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 8.5, 0.16, 28),
    new THREE.MeshStandardMaterial({ color: z.color, roughness:0.7 })
  );
  pad.position.set(z.x, 0.08, z.z);
  pad.receiveShadow = true;
  scene.add(pad);

  makeBuilding(z.x, z.z - 3.2, 5.8, 3.6, 4.2, z.color, z.name.toUpperCase());

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(6.5, 0.12, 8, 32),
    new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0xffffff, emissiveIntensity:0.35 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(z.x, 0.25, z.z);
  scene.add(ring);
  zoneMeshes[z.name] = ring;
});

// Arbres / palmiers
function makePalm(x, z) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.24, 4.6, 10),
    new THREE.MeshStandardMaterial({ color:0x5d4037 })
  );
  trunk.position.y = 2.3; trunk.rotation.z = 0.08; trunk.castShadow = true; g.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color:0x2e7d32, roughness:0.7 });
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.5, 5), leafMat);
    const a = (i / 7) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.9, 4.6, Math.sin(a) * 0.9);
    leaf.rotation.z = Math.cos(a) * 1.05;
    leaf.rotation.x = Math.sin(a) * 1.05;
    leaf.castShadow = true;
    g.add(leaf);
  }
  g.position.set(x, 0, z);
  scene.add(g);
}
for (let i = 0; i < 18; i++) {
  const a = (i / 18) * Math.PI * 2;
  const r = 26 + (i % 4) * 6;
  makePalm(Math.cos(a) * r, Math.sin(a) * r);
}

// ============================================================
//  AVATAR 3D ARTICULÉ (PERSONNAGE RÉALISTE STYLE SIMS)
// ============================================================
function createAvatar(shirtColor) {
  const g = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color:0x8d5524, roughness:0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color:shirtColor, roughness:0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color:0x171b26, roughness:0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color:0x111111, roughness:0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color:0x111111, roughness:0.85 });

  // Torse
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.32), shirtMat);
  torso.position.y = 1.36;
  torso.castShadow = true;
  g.add(torso);

  // Cou + Tête
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 10), skinMat);
  neck.position.y = 1.78; g.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 18), skinMat);
  head.position.y = 2.02; head.scale.set(0.92, 1.05, 0.95); head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 16, 0, Math.PI*2, 0, Math.PI*0.58), hairMat);
  hair.position.y = 2.04; g.add(hair);

  // Yeux
  const eyeMat = new THREE.MeshBasicMaterial({ color:0x111111 });
  [-0.085, 0.085].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
    eye.position.set(ex, 2.04, 0.225);
    g.add(eye);
  });

  // Bras pivotants
  const armGeo = new THREE.BoxGeometry(0.18, 0.68, 0.18);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.geometry.translate(0, -0.34, 0);
  leftArm.position.set(-0.38, 1.68, 0);
  leftArm.castShadow = true;
  g.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.geometry.translate(0, -0.34, 0);
  rightArm.position.set(0.38, 1.68, 0);
  rightArm.castShadow = true;
  g.add(rightArm);

  // Mains
  const handGeo = new THREE.SphereGeometry(0.09, 10, 10);
  const lHand = new THREE.Mesh(handGeo, skinMat); lHand.position.y = -0.68; leftArm.add(lHand);
  const rHand = new THREE.Mesh(handGeo, skinMat); rHand.position.y = -0.68; rightArm.add(rHand);

  // Jambes pivotantes
  const legGeo = new THREE.BoxGeometry(0.22, 0.84, 0.22);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.geometry.translate(0, -0.42, 0);
  leftLeg.position.set(-0.16, 0.98, 0);
  leftLeg.castShadow = true;
  g.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.geometry.translate(0, -0.42, 0);
  rightLeg.position.set(0.16, 0.98, 0);
  rightLeg.castShadow = true;
  g.add(rightLeg);

  // Chaussures
  const shoeGeo = new THREE.BoxGeometry(0.24, 0.13, 0.34);
  const lShoe = new THREE.Mesh(shoeGeo, shoeMat); lShoe.position.set(0, -0.86, 0.06); leftLeg.add(lShoe);
  const rShoe = new THREE.Mesh(shoeGeo, shoeMat); rShoe.position.set(0, -0.86, 0.06); rightLeg.add(rShoe);

  // Voiture (cachée par défaut)
  const car = new THREE.Group();
  const carBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.72, 4.1),
    new THREE.MeshStandardMaterial({ color:0xf6c445, roughness:0.35, metalness:0.45 })
  );
  carBody.position.y = 0.72; carBody.castShadow = true;
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.62, 2.0),
    new THREE.MeshStandardMaterial({ color:0x1c2433, roughness:0.2, metalness:0.6 })
  );
  cabin.position.set(0, 1.28, -0.15);
  const wheelMat = new THREE.MeshStandardMaterial({ color:0x111111, roughness:0.85 });
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 16);
  [[-1.02, 0.38, 1.25],[1.02, 0.38, 1.25],[-1.02, 0.38, -1.25],[1.02, 0.38, -1.25]].forEach(p => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(p[0], p[1], p[2]);
    w.castShadow = true;
    car.add(w);
  });
  car.add(carBody, cabin);
  car.visible = false;
  g.add(car);

  g.userData = { leftArm, rightArm, leftLeg, rightLeg, car, torso, head };
  return g;
}

// Nom flottant
function makeNameTag(text) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const ctx2 = c.getContext('2d');
  ctx2.fillStyle = 'rgba(10,12,22,0.72)';
  ctx2.beginPath();
  ctx2.roundRect(8, 8, 240, 48, 18);
  ctx2.fill();
  ctx2.fillStyle = '#ffffff';
  ctx2.font = 'bold 28px sans-serif';
  ctx2.textAlign = 'center';
  ctx2.textBaseline = 'middle';
  ctx2.fillText(text, 128, 34);
  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map:tex, depthTest:false }));
  sprite.scale.set(2.4, 0.6, 1);
  sprite.position.y = 2.72;
  return sprite;
}

// ============================================================
//  SOCKET MULTIJOUEUR
// ============================================================
function startGame(name) {
  socket = io();
  socket.on('connect', () => {
    socket.emit('join', { name });
  });

  socket.on('init', (data) => {
    myId = data.id;
    state.players = {};

    for (const p of data.players) {
      state.players[p.id] = p;
      if (p.id === myId) {
        p.mesh = createAvatar(0x1e5aa8);
        p.mesh.add(makeNameTag(p.name + ' (toi)'));
        scene.add(p.mesh);
        state.me = p;
      } else {
        p.mesh = createAvatar(p.shirtColor || 0xe91e63);
        p.mesh.add(makeNameTag(p.name));
        scene.add(p.mesh);
      }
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
//  INTERFACE & ACTIONS
// ============================================================
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function addChat(d) {
  const log = document.getElementById('chatlog');
  const el = document.createElement('div');
  el.className = 'msg';
  el.innerHTML = '<b style="color:' + d.color + '">' + escapeHtml(d.name) + '</b> : ' + escapeHtml(d.text);
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
}

function fmt(n) { return Math.round(n).toLocaleString('fr-FR'); }

function updateOnline() {
  const n = Object.keys(state.players).length;
  document.getElementById('online-count').textContent = n;
  document.getElementById('zone-count').textContent = n;
  document.getElementById('zone-notif').textContent = n;
}

function refreshHud() {
  document.getElementById('money-pill').textContent = fmt(state.money) + ' F';
  setMini('m-faim', state.faim);
  setMini('m-energie', state.energie);
  setMini('m-joie', state.joie);
  document.getElementById('zone-pill').firstElementChild.innerHTML =
    '•• ' + state.zone + ' · <span id="zone-count">' + Object.keys(state.players).length + '</span> ici ▾';
}

function setMini(id, v) {
  const el = document.getElementById(id);
  el.querySelector('.v').textContent = Math.round(v);
  el.querySelector('.mini-fill').style.width = clamp(v, 0, 100) + '%';
}

window.doHomeAction = function(action) {
  if (action === 'dormir') { state.energie = 100; toast('🛏️ Tu as bien dormi : énergie au max'); }
  if (action === 'douche') { state.joie = clamp(state.joie + 35, 0, 100); toast('🚿 Douche fraîche : +35 joie'); }
  if (action === 'cuisiner') { state.faim = clamp(state.faim + 55, 0, 100); toast('🍲 Bon repas maison : +55 faim'); }
  if (action === 'tv') { state.joie = clamp(state.joie + 25, 0, 100); toast('📺 Soirée TV : +25 joie'); }
  closeModals();
  refreshHud();
};

window.phoneAction = function(action) {
  if (action === 'garba') {
    if (state.money < 500) return toast('❌ Pas assez de FCFA');
    state.money -= 500; state.faim = clamp(state.faim + 45, 0, 100);
    toast('🍛 Garba livré : +45 faim');
  }
  if (action === 'alloco') {
    if (state.money < 1000) return toast('❌ Pas assez de FCFA');
    state.money -= 1000; state.faim = clamp(state.faim + 35, 0, 100);
    toast('🍌 Alloco livré : +35 faim');
  }
  if (action === 'job') {
    state.money += 2500; state.energie = clamp(state.energie - 25, 0, 100);
    toast('💼 Mission terminée : +2 500 F');
  }
  if (action === 'music') {
    state.joie = clamp(state.joie + 30, 0, 100);
    toast('🎵 Ambiance maquis : +30 joie');
  }
  closeModals();
  refreshHud();
};

function closeModals() {
  document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('open'));
}

document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeModals));
document.querySelectorAll('.modal-backdrop').forEach(m => {
  m.addEventListener('click', (e) => { if (e.target === m) closeModals(); });
});

// Boutons bas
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

// Remplir la carte
const mapList = document.getElementById('map-list');
ZONES.forEach(z => {
  const btn = document.createElement('button');
  btn.className = 'card-btn';
  btn.innerHTML = '📍 ' + z.name + '<small>' + z.desc + '</small>';
  btn.addEventListener('click', () => {
    if (!state.me) return;
    state.me.x = z.x;
    state.me.z = z.z + 7;
    toast('🗺️ Téléporté à ' + z.name);
    closeModals();
  });
  mapList.appendChild(btn);
});

// Chat
document.getElementById('chat-fab').addEventListener('click', () => {
  document.getElementById('chat-panel').classList.toggle('open');
});
document.getElementById('chat-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (text && socket) socket.emit('chat', text);
  input.value = '';
});

// Conduire
const driveBtn = document.getElementById('drive-btn');
driveBtn.addEventListener('click', () => {
  state.driving = !state.driving;
  driveBtn.classList.toggle('active', state.driving);
  driveBtn.textContent = state.driving ? '🚶 Descendre' : '🚗 Conduire';
  if (state.me && state.me.mesh) {
    state.me.mesh.userData.car.visible = state.driving;
  }
  toast(state.driving ? '🚗 Tu montes dans la voiture' : '🚶 Tu descends de la voiture');
});

// Boire
document.getElementById('drink-btn').addEventListener('click', () => {
  if (state.money < 200) return toast('❌ Il faut 200 F');
  state.money -= 200;
  state.faim = clamp(state.faim + 12, 0, 100);
  state.energie = clamp(state.energie + 15, 0, 100);
  toast('🥤 Boisson fraîche : +15 énergie');
  refreshHud();
});

// ============================================================
//  JOYSTICK & CLAVIER
// ============================================================
(function setupJoystick() {
  const zone = document.getElementById('joystick-zone');
  const base = document.getElementById('joystick-base');
  const knob = document.getElementById('joystick-knob');

  function center() {
    const r = base.getBoundingClientRect();
    state.joy.cx = r.left + r.width / 2;
    state.joy.cy = r.top + r.height / 2;
  }
  center();
  window.addEventListener('resize', center);

  function move(x, y) {
    let dx = x - state.joy.cx;
    let dy = y - state.joy.cy;
    const d = Math.hypot(dx, dy);
    const max = state.joy.radius;
    const c = Math.min(d, max);
    const a = Math.atan2(dy, dx);
    const px = Math.cos(a) * c;
    const py = Math.sin(a) * c;
    state.joy.dx = px / max;
    state.joy.dy = py / max;
    knob.style.transform = 'translate(' + px + 'px, ' + py + 'px)';
  }

  function reset() {
    state.joy.active = false;
    state.joy.id = null;
    state.joy.dx = 0;
    state.joy.dy = 0;
    knob.style.transform = 'translate(0,0)';
  }

  zone.addEventListener('touchstart', (e) => {
    e.preventDefault();
    center();
    const t = e.changedTouches[0];
    state.joy.active = true;
    state.joy.id = t.identifier;
    move(t.clientX, t.clientY);
  }, { passive:false });

  zone.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === state.joy.id) move(t.clientX, t.clientY);
    }
  }, { passive:false });

  zone.addEventListener('touchend', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === state.joy.id) reset();
    }
  });
  zone.addEventListener('touchcancel', reset);
})();

window.addEventListener('keydown', (e) => {
  state.keys[e.key.toLowerCase()] = true;
});
window.addEventListener('keyup', (e) => {
  state.keys[e.key.toLowerCase()] = false;
});

// ============================================================
//  BOUCLE DE JEU & CAMÉRA 3E PERSONNE
// ============================================================
let lastNet = 0;
let lastTime = performance.now();
let walkPhase = 0;

function detectZone(x, z) {
  if (Math.hypot(x, z) < 18) return 'Toits Rouges';
  let best = 'Toits Rouges', bestD = 999;
  for (const z0 of ZONES) {
    if (z0.name === 'Toits Rouges') continue;
    const d = Math.hypot(x - z0.x, z - z0.z);
    if (d < bestD) { bestD = d; best = z0.name; }
  }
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

  // Animation des anneaux de communes
  const pulse = 1 + Math.sin(now * 0.003) * 0.06;
  Object.values(zoneMeshes).forEach(r => r.scale.set(pulse, pulse, 1));

  if (state.me) {
    // Stats qui baissent doucement
    state.faim = Math.max(0, state.faim - 0.45 * dt);
    state.energie = Math.max(0, state.energie - 0.25 * dt);
    state.joie = Math.max(0, state.joie - 0.18 * dt);

    // Déplacement
    let ix = 0, iz = 0;
    if (state.joy.active && (state.joy.dx || state.joy.dy)) {
      ix = state.joy.dx;
      iz = state.joy.dy;
    } else {
      if (state.keys['q'] || state.keys['a'] || state.keys['arrowleft']) ix -= 1;
      if (state.keys['d'] || state.keys['arrowright']) ix += 1;
      if (state.keys['z'] || state.keys['w'] || state.keys['arrowup']) iz -= 1;
      if (state.keys['s'] || state.keys['arrowdown']) iz += 1;
    }

    const mag = Math.min(1, Math.hypot(ix, iz));
    if (mag > 0.05) {
      const speed = (state.driving ? 15.5 : 6.2) * (state.energie < 15 ? 0.5 : 1);
      const nx = state.me.x + ix * speed * dt;
      const nz = state.me.z + iz * speed * dt;
      state.me.x = clamp(nx, -190, 190);
      state.me.z = clamp(nz, -190, 190);
      const targetRot = Math.atan2(ix, iz);
      state.me.rot = targetRot;
      walkPhase += dt * (state.driving ? 14 : 9.5);
    } else {
      walkPhase += dt * 2;
    }

    // Mise à jour mesh
    const mesh = state.me.mesh;
    if (mesh) {
      mesh.position.set(state.me.x, 0, state.me.z);
      mesh.rotation.y = state.me.rot;
      mesh.userData.car.visible = state.driving;
      mesh.position.y = state.driving ? 0.15 : 0;

      // Animation des membres
      const swing = mag > 0.05 ? Math.sin(walkPhase) * 0.55 : Math.sin(walkPhase) * 0.05;
      mesh.userData.leftArm.rotation.x = swing;
      mesh.userData.rightArm.rotation.x = -swing;
      mesh.userData.leftLeg.rotation.x = -swing * 0.85;
      mesh.userData.rightLeg.rotation.x = swing * 0.85;
      mesh.rotation.x = state.driving ? 0 : 0;
    }

    // Zone actuelle
    state.zone = detectZone(state.me.x, state.me.z);

    // Mettre à jour les autres joueurs visuellement
    for (const p of Object.values(state.players)) {
      if (p.id === myId || !p.mesh) continue;
      p.mesh.position.set(p.x, p.car ? 0.15 : 0, p.z);
      p.mesh.rotation.y = p.rot || 0;
      p.mesh.userData.car.visible = !!p.car;
    }

    // Caméra 3e personne fluide
    const camDist = 8.6;
    const camHeight = 4.7;
    const desiredX = state.me.x - Math.sin(state.me.rot) * camDist;
    const desiredZ = state.me.z - Math.cos(state.me.rot) * camDist;
    camera.position.x += (desiredX - camera.position.x) * Math.min(1, dt * 4.5);
    camera.position.z += (desiredZ - camera.position.z) * Math.min(1, dt * 4.5);
    camera.position.y += (camHeight - camera.position.y) * Math.min(1, dt * 4.5);
    camera.lookAt(state.me.x, 1.55, state.me.z);

    warmFill.position.set(state.me.x, 8, state.me.z);

    // Réseau
    if (socket && now - lastNet > 60) {
      lastNet = now;
      socket.emit('move', {
        x: state.me.x,
        z: state.me.z,
        rot: state.me.rot,
        commune: state.zone,
        car: state.driving
      });
      socket.emit('stats', { faim: state.faim, energie: state.energie, joie: state.joie, argent: state.money });
    }

    refreshHud();
  }

  renderer.render(scene, camera);
  requestAnimationFrame(updateGame);
}

// ============================================================
//  REDIMENSIONNEMENT + DÉMARRAGE
// ============================================================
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

document.getElementById('name-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('play-btn').click();
});

requestAnimationFrame(updateGame);
</script>
</body>
</html>`;

// ============================================================
//  SERVEUR NODE + SOCKET.IO
// ============================================================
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
const SHIRTS = [0x1e5aa8, 0xe91e63, 0x00bcd4, 0xff9800, 0x8bc34a, 0x9c27b0, 0xff5722, 0x009688];

io.on('connection', (socket) => {
  socket.on('join', (data) => {
    const player = {
      id: socket.id,
      name: (data.name || 'Habitant').slice(0, 16),
      color: '#' + SHIRTS[players.size % SHIRTS.length].toString(16).padStart(6, '0'),
      shirtColor: SHIRTS[players.size % SHIRTS.length],
      x: 0,
      z: 4,
      rot: 0,
      commune: 'Toits Rouges',
      car: false,
      stats: { faim: 100, energie: 100, joie: 100, argent: 5000 }
    };
    players.set(socket.id, player);
    socket.emit('init', { id: socket.id, players: [...players.values()] });
    socket.broadcast.emit('playerJoined', player);
    console.log('👤 ' + player.name + ' a rejoint (' + players.size + ' en ligne)');
  });

  socket.on('move', (pos) => {
    const p = players.get(socket.id);
    if (!p) return;
    p.x = pos.x; p.z = pos.z; p.rot = pos.rot; p.commune = pos.commune; p.car = pos.car;
    socket.broadcast.emit('playerMoved', {
      id: socket.id, x: p.x, z: p.z, rot: p.rot, commune: p.commune, car: p.car
    });
  });

  socket.on('stats', (stats) => {
    const p = players.get(socket.id);
    if (!p) return;
    p.stats = stats;
    socket.broadcast.emit('playerStats', { id: socket.id, stats });
  });

  socket.on('chat', (msg) => {
    const p = players.get(socket.id);
    if (!p) return;
    const text = String(msg).slice(0, 160).trim();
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
  console.log('🌍 Abidjan Life 3D lancé sur le port ' + PORT);
});