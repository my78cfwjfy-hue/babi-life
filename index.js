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
  html, body { width:100%; height:100%; overflow:hidden; background:#0a0812;
    font-family:'Segoe UI', system-ui, -apple-system, sans-serif; color:#fff; touch-action:none; }
  canvas#scene { display:block; position:absolute; inset:0; width:100%; height:100%; }
  #hud { position:absolute; inset:0; pointer-events:none; z-index:10; }
  #topbar { position:absolute; top:env(safe-area-inset-top, 10px); left:0; right:0;
    display:flex; align-items:center; gap:8px; padding:8px 12px;
    background:rgba(10,8,18,.55); backdrop-filter:blur(10px);
    border-bottom:1px solid rgba(255,255,255,.08); }
  .round-btn { width:40px; height:40px; border-radius:50%; background:#fff; color:#111;
    display:flex; align-items:center; justify-content:center; font-size:19px;
    flex:0 0 auto; box-shadow:0 3px 10px rgba(0,0,0,.5); pointer-events:auto; cursor:pointer; }
  #time-weather { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:700; color:#eef2ff; white-space:nowrap; }
  #online-badge { display:flex; align-items:center; gap:5px; font-size:13px; font-weight:700; color:#b7f7d0; margin-left:4px; }
  .dot-green { width:10px; height:10px; border-radius:50%; background:#42e695; box-shadow:0 0 8px #42e695; }
  #money-pill { margin-left:auto; background:#f6c445; color:#161006; font-weight:900;
    font-size:15px; padding:8px 14px; border-radius:999px; box-shadow:0 3px 12px rgba(246,196,69,.45); white-space:nowrap; }
  #zone-pill-wrap { position:absolute; top:calc(env(safe-area-inset-top, 10px) + 58px); left:50%; transform:translateX(-50%); pointer-events:auto; }
  #zone-pill { position:relative; background:rgba(10,8,18,.6); backdrop-filter:blur(10px);
    border:1px solid rgba(255,255,255,.14); border-radius:999px;
    padding:8px 18px; font-size:13px; font-weight:700; white-space:nowrap;
    display:flex; align-items:center; gap:6px; cursor:pointer; }
  #zone-notif { position:absolute; top:-8px; right:-6px; width:22px; height:22px; border-radius:50%;
    background:#e53e3e; color:#fff; font-size:11px; font-weight:800;
    display:flex; align-items:center; justify-content:center; border:2px solid #0a0812; }
  #stats-mini { position:absolute; top:calc(env(safe-area-inset-top, 10px) + 106px); left:12px;
    background:rgba(10,8,18,.5); backdrop-filter:blur(8px);
    border:1px solid rgba(255,255,255,.12); border-radius:14px;
    padding:8px 10px; width:165px; font-size:11px; }
  .mini-bar { margin-bottom:5px; } .mini-bar:last-child { margin-bottom:0; }
  .mini-label { display:flex; justify-content:space-between; margin-bottom:2px; opacity:.9; font-weight:600; }
  .mini-track { height:6px; background:rgba(255,255,255,.15); border-radius:4px; overflow:hidden; }
  .mini-fill { height:100%; border-radius:4px; transition:width .25s; }
  #m-faim .mini-fill { background:#ff7a45; }
  #m-energie .mini-fill { background:#40a9ff; }
  #m-joie .mini-fill { background:#b37feb; }
  #trait-badge { margin-top:5px; padding-top:5px; border-top:1px solid rgba(255,255,255,.12);
    font-size:10px; color:#f6c445; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  #joystick-zone { position:absolute; bottom:calc(env(safe-area-inset-bottom, 12px) + 92px); left:22px;
    width:124px; height:124px; pointer-events:auto; touch-action:none; z-index:15; }
  #joystick-base { position:absolute; inset:0; border-radius:50%;
    background:rgba(255,255,255,.14); border:2px solid rgba(255,255,255,.42); backdrop-filter:blur(4px); }
  #joystick-knob { position:absolute; top:50%; left:50%; width:52px; height:52px; margin:-26px 0 0 -26px;
    border-radius:50%; background:rgba(255,255,255,.85); box-shadow:0 4px 14px rgba(0,0,0,.5); will-change:transform; }
  #right-actions { position:absolute; right:16px; bottom:calc(env(safe-area-inset-bottom, 12px) + 150px);
    display:flex; flex-direction:column; align-items:flex-end; gap:12px; pointer-events:auto; }
  #drive-btn { background:#fff; color:#111; font-size:15px; font-weight:800;
    padding:12px 20px; border-radius:999px; box-shadow:0 6px 18px rgba(0,0,0,.5);
    display:flex; align-items:center; gap:8px; cursor:pointer; border:none; }
  #drive-btn.active { background:#f6c445; color:#161006; }
  #chat-fab { width:58px; height:58px; border-radius:50%; border:none;
    background:#e86f38; color:#fff; font-size:25px;
    box-shadow:0 6px 18px rgba(0,0,0,.5); display:flex; align-items:center; justify-content:center; cursor:pointer; }
  #bottom-nav { position:absolute; left:10px; right:10px; bottom:env(safe-area-inset-bottom, 8px);
    height:74px; background:rgba(10,8,18,.82); backdrop-filter:blur(12px);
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
    border-radius:50%; background:#e53e3e; border:2px solid #0a0812; }

  #creator-overlay { position:absolute; inset:0; z-index:45;
    background:linear-gradient(180deg, rgba(6,4,12,.0) 0%, rgba(6,4,12,.0) 40%, rgba(6,4,12,.94) 55%, rgba(6,4,12,.98) 100%);
    display:flex; flex-direction:column; justify-content:space-between; pointer-events:none; }
  #creator-top { padding:calc(env(safe-area-inset-top, 10px) + 10px) 16px 8px;
    pointer-events:auto; text-align:center; }
  #creator-top h1 { font-size:24px; letter-spacing:-0.5px; text-shadow:0 2px 14px rgba(0,0,0,.9); }
  #creator-top h1 span { color:#f6c445; }
  #creator-top p { font-size:11px; opacity:.85; margin-top:2px; text-shadow:0 1px 6px rgba(0,0,0,.9); }
  #creator-panel { pointer-events:auto; max-height:52vh; overflow-y:auto;
    padding:12px 14px calc(env(safe-area-inset-bottom, 10px) + 14px);
    background:rgba(12,8,20,.94); backdrop-filter:blur(14px);
    border-top:1px solid rgba(255,255,255,.14); border-radius:24px 24px 0 0; }
  .creator-row { margin-bottom:11px; }
  .creator-label { font-size:11px; font-weight:800; color:#f6c445; text-transform:uppercase;
    letter-spacing:.5px; margin-bottom:6px; }
  .chips { display:flex; gap:7px; flex-wrap:wrap; }
  .chip { padding:7px 12px; border-radius:999px; font-size:12px; font-weight:700;
    background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.15);
    color:#e8eefc; cursor:pointer; white-space:nowrap; }
  .chip.active { background:#f6c445; color:#161006; border-color:#f6c445; }
  .swatches { display:flex; gap:9px; flex-wrap:wrap; align-items:center; }
  .swatch { width:34px; height:34px; border-radius:50%; cursor:pointer; border:3px solid rgba(255,255,255,.25); }
  .swatch.active { border-color:#f6c445; transform:scale(1.1); box-shadow:0 0 10px rgba(246,196,69,.6); }
  .trait-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .trait-card { background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.14);
    border-radius:14px; padding:9px 10px; cursor:pointer; text-align:left; color:#fff; }
  .trait-card.active { background:rgba(246,196,69,.22); border-color:#f6c445; }
  .trait-card b { font-size:12px; display:block; }
  .trait-card small { font-size:10px; opacity:.78; display:block; margin-top:2px; line-height:1.3; }
  #creator-bottom { display:flex; gap:8px; align-items:center; margin-top:6px; }
  #name-input { flex:1; padding:12px 14px; border-radius:12px; border:1px solid rgba(255,255,255,.25);
    background:rgba(255,255,255,.08); color:#fff; font-size:15px; outline:none; }
  #name-input:focus { border-color:#f6c445; }
  #play-btn { padding:12px 22px; border-radius:12px; border:none; cursor:pointer;
    background:linear-gradient(135deg,#f6c445,#e69b1c); color:#161006;
    font-size:15px; font-weight:900; white-space:nowrap; }

  #toasts { position:absolute; top:calc(env(safe-area-inset-top, 10px) + 54px); left:50%;
    transform:translateX(-50%); display:flex; flex-direction:column; gap:6px; align-items:center;
    z-index:25; pointer-events:none; }
  .toast { background:rgba(10,8,18,.94); border:1px solid rgba(246,196,69,.6);
    padding:8px 16px; border-radius:999px; font-size:13px; font-weight:700;
    animation:pop .25s ease; white-space:nowrap; }
  @keyframes pop { from { transform:scale(.88); opacity:0; } to { transform:scale(1); opacity:1; } }
  .modal-backdrop { position:absolute; inset:0; z-index:30; background:rgba(4,4,10,.74);
    display:none; align-items:flex-end; justify-content:center; pointer-events:auto; }
  .modal-backdrop.open { display:flex; }
  .sheet { width:100%; max-width:520px; background:#12101c;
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
    background:rgba(10,8,18,.9); border:1px solid rgba(255,255,255,.14);
    border-radius:18px; padding:10px; display:none; z-index:26; pointer-events:auto; }
  #chat-panel.open { display:block; }
  #chatlog { max-height:140px; overflow-y:auto; display:flex; flex-direction:column; gap:4px; margin-bottom:8px; font-size:12px; }
  .msg { background:rgba(255,255,255,.08); padding:5px 9px; border-radius:8px; }
  #chat-form { display:flex; gap:6px; }
  #chat-input { flex:1; padding:9px 12px; border-radius:10px; border:1px solid rgba(255,255,255,.2);
    background:#0c0a16; color:#fff; font-size:14px; outline:none; }
  #chat-send { padding:9px 14px; border-radius:10px; border:none; background:#f6c445; color:#161006; font-weight:800; cursor:pointer; }
  #fatal-error { display:none; position:fixed; top:0; left:0; right:0; z-index:999;
    background:#b71c1c; color:#fff; padding:10px 14px; font-size:12px; font-weight:600;
    text-align:center; }
</style>
</head>
<body>
<div id="fatal-error"></div>
<canvas id="scene"></canvas>

<div id="hud">
  <div id="topbar">
    <div class="round-btn" id="drink-btn" title="Boire">🥤</div>
    <div id="time-weather">🌇 Mer 20:20 27°</div>
    <div id="online-badge"><span class="dot-green"></span><span id="online-count">1</span></div>
    <div id="money-pill">5 000 F</div>
  </div>
  <div id="zone-pill-wrap">
    <div id="zone-pill">
      <span>•• Toits Rouges · <span id="zone-count">1</span> ici ▾</span>
      <span id="zone-notif">1</span>
    </div>
  </div>
  <div id="stats-mini">
    <div class="mini-bar" id="m-faim"><div class="mini-label"><span>🍚 Faim</span><span class="v">100</span></div><div class="mini-track"><div class="mini-fill" style="width:100%"></div></div></div>
    <div class="mini-bar" id="m-energie"><div class="mini-label"><span>⚡ Énergie</span><span class="v">100</span></div><div class="mini-track"><div class="mini-fill" style="width:100%"></div></div></div>
    <div class="mini-bar" id="m-joie"><div class="mini-label"><span>😊 Joie</span><span class="v">100</span></div><div class="mini-track"><div class="mini-fill" style="width:100%"></div></div></div>
    <div id="trait-badge">🕺 Fêtard</div>
  </div>
  <div id="toasts"></div>
  <div id="joystick-zone"><div id="joystick-base"></div><div id="joystick-knob"></div></div>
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
</div>

<div id="creator-overlay">
  <div id="creator-top">
    <h1>Créer ton <span>Ivoirien(ne)</span></h1>
    <p>Visage · Coiffure · Tenue · Personnalité</p>
  </div>
  <div id="creator-panel">
    <div class="creator-row"><div class="creator-label"><span>🎨 Teint de peau</span></div><div class="swatches" id="skin-swatches"></div></div>
    <div class="creator-row"><div class="creator-label"><span>👤 Forme du visage</span></div><div class="chips" id="face-chips"></div></div>
    <div class="creator-row"><div class="creator-label"><span>💈 Coiffure</span></div><div class="chips" id="hair-chips"></div></div>
    <div class="creator-row"><div class="creator-label"><span>🧔 Barbe & moustache</span></div><div class="chips" id="beard-chips"></div></div>
    <div class="creator-row"><div class="creator-label"><span>👕 Tenue</span></div><div class="chips" id="outfit-chips"></div></div>
    <div class="creator-row"><div class="creator-label"><span>🧠 Personnalité</span></div><div class="trait-grid" id="trait-grid"></div></div>
    <div id="creator-bottom">
      <input id="name-input" placeholder="Ton pseudo (ex: Yao)" maxlength="14" value="Yao">
      <button id="play-btn">Entrer dans Abidjan</button>
    </div>
  </div>
</div>

<script src="/socket.io/socket.io.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>
<script>
// ============================================================
//  ERREURS VISIBLES
// ============================================================
function showFatalError(msg) {
  const el = document.getElementById('fatal-error');
  if (!el) return;
  el.textContent = '⚠ ' + msg;
  el.style.display = 'block';
}
window.addEventListener('error', (e) => {
  console.error('Error:', e.message);
  showFatalError(e.message || 'Erreur inconnue');
});
window.addEventListener('unhandledrejection', (e) => {
  console.error('Promise:', e.reason);
  showFatalError(String(e.reason));
});

// ============================================================
//  CONSTANTES
// ============================================================
const SKIN_TONES = [
  { id:'ebene',  hex:'#3b2219', name:'Ébène' },
  { id:'fonce',  hex:'#5c3824', name:'Foncé' },
  { id:'ivoire', hex:'#7a4b2a', name:'Ivoirien' },
  { id:'clair',  hex:'#96613b', name:'Caramel' },
  { id:'dore',   hex:'#b17a4f', name:'Doré' }
];
const FACE_SHAPES = [
  { id:'carre', label:'Carré / Macho' }, { id:'fin', label:'Fin / Anguleux' },
  { id:'rond', label:'Arrondi / Sympa' }, { id:'jeune', label:'Jeune / Dynamique' }
];
const HAIR_STYLES = [
  { id:'fade', label:'Dégradé coiffé' }, { id:'afro', label:'Afro 3D' },
  { id:'dreads', label:'Tresses / Dreads' }, { id:'bald', label:'Rasé / Buzz' }
];
const BEARD_STYLES = [
  { id:'none', label:'Rasé' }, { id:'goatee', label:'Bouc / Moustache' }, { id:'full', label:'Barbe fournie' }
];
const OUTFITS = [
  { id:'chemise', label:'Chemise bleue' }, { id:'boubou', label:'Boubou Wax' },
  { id:'wax', label:'Chemise Pagne' }, { id:'costume', label:'Costume Plateau' },
  { id:'elephants', label:'Maillot Éléphants' }, { id:'street', label:'Streetwear' }
];
const TRAITS = [
  { id:'fetard', emoji:'🕺', name:'Fêtard Yopougon', desc:'+joie doublée au maquis' },
  { id:'bosseur', emoji:'💼', name:'Requin du Plateau', desc:'+50% FCFA au travail' },
  { id:'gourmet', emoji:'🍛', name:'Roi du Garba', desc:'Faim baisse moins vite' },
  { id:'sportif', emoji:'🏃', name:'Sprinteur Abobo', desc:'+25% vitesse' },
  { id:'social', emoji:'🤝', name:'Ambassadeur Cocody', desc:'Bonus sociaux' },
  { id:'boss', emoji:'😎', name:'Choco Marcory', desc:'Style assuré' }
];
const AVATAR_UI = { skin:'#5c3824', face:'carre', hair:'fade', beard:'goatee', outfit:'chemise', trait:'fetard' };

const ZONES = [
  { name:'Toits Rouges', x:0,    z:0,   desc:'Quartier résidentiel' },
  { name:'Plateau',      x:15,   z:-105, desc:'Tours & affaires' },
  { name:'Cocody',       x:95,   z:10,  desc:'Villas & piscines' },
  { name:'Yopougon',     x:-95,  z:5,   desc:'Maquis & ambiance' },
  { name:'Port-Bouët',   x:20,   z:230, desc:'Plage & océan' },
  { name:'Lagune Ébrié', x:0,    z:120, desc:'Baie réfléchissante' },
  { name:'Abobo',        x:-100, z:-100, desc:'Garba & marché' },
  { name:'Adjamé',       x:-30,  z:-140, desc:'Grand commerce' },
  { name:'Attécoubé',    x:-70,  z:-80,  desc:'Débarcadère' },
  { name:'Anyama',       x:60,   z:-180, desc:'Kiosque à kola' },
  { name:'Bingerville',  x:150,  z:-120, desc:'Jardin botanique' },
  { name:'Songon',       x:-150, z:20,   desc:'Plage & détente' },
  { name:'Treichville',  x:50,   z:80,   desc:'Marché & pagne' },
  { name:'Marcory',      x:100,  z:100,  desc:'Cinéma & sorties' },
  { name:'Koumassi',     x:40,   z:180,  desc:'Atelier' }
];

const state = {
  creating: true, previewAvatar: null,
  me: null, players: {}, keys: {},
  joy: { active:false, id:null, dx:0, dy:0, radius:50, cx:0, cy:0 },
  money: 5000, faim: 100, energie: 100, joie: 100,
  driving: false, zone: 'Toits Rouges', activity: null
};
let myId = null, socket = null;

// ============================================================
//  RENDERER (SIMPLE + FIABLE)
// ============================================================
const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias:true, powerPreference:'high-performance' });
} catch (e) {
  showFatalError('WebGL non supporté sur cet appareil');
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.outputEncoding = THREE.sRGBEncoding;

const camera = new THREE.PerspectiveCamera(50, window.innerWidth/window.innerHeight, 0.1, 700);

// ============================================================
//  SKY SHADER
// ============================================================
function skyVert() {
  return 'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
}
function skyFrag() {
  return [
    'varying vec3 vDir;',
    'void main() {',
    '  vec3 d = normalize(vDir);',
    '  float y = d.y;',
    '  vec3 horizon = vec3(1.15, 0.55, 0.28);',
    '  vec3 mid = vec3(0.45, 0.25, 0.45);',
    '  vec3 top = vec3(0.05, 0.07, 0.20);',
    '  vec3 col = mix(horizon, mid, smoothstep(-0.05, 0.32, y));',
    '  col = mix(col, top, smoothstep(0.22, 0.85, y));',
    '  vec3 sunDir = normalize(vec3(-0.45, 0.18, -0.85));',
    '  float sd = max(dot(d, sunDir), 0.0);',
    '  col += vec3(1.6, 1.0, 0.55) * pow(sd, 24.0);',
    '  col += vec3(1.0, 0.55, 0.28) * pow(sd, 4.0) * 0.35;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');
}

// Env scene (pour PMREM optionnel)
const envScene = new THREE.Scene();
const envSky = new THREE.Mesh(
  new THREE.SphereGeometry(100, 24, 16),
  new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: skyVert(), fragmentShader: skyFrag() })
);
envScene.add(envSky);
const envSun = new THREE.Mesh(
  new THREE.SphereGeometry(6, 12, 12),
  new THREE.MeshBasicMaterial({ color: 0xffb070 })
);
envSun.position.set(-45, 20, -85);
envScene.add(envSun);

// PMREM optionnel — si ça plante on continue sans env map
let envMap = null;
try {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileCubemapShader();
  const envRT = pmrem.fromScene(envScene, 0.04);
  envMap = envRT.texture;
  pmrem.dispose();
} catch (e) {
  console.warn('PMREM failed (continuing without env map):', e);
}
const hasEnv = !!envMap;

// ============================================================
//  SCÈNE DE JEU
// ============================================================
const scene = new THREE.Scene();
if (envMap) scene.environment = envMap;
scene.fog = new THREE.FogExp2(0x3a1e2e, 0.0075);

const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(500, 24, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, vertexShader: skyVert(), fragmentShader: skyFrag(),
    fog: false, depthWrite: false
  })
);
skyDome.renderOrder = -1;
scene.add(skyDome);

const sun = new THREE.DirectionalLight(0xffb070, 2.2);
sun.position.set(-45, 22, -55);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 150;
sun.shadow.camera.left = -55;
sun.shadow.camera.right = 55;
sun.shadow.camera.top = 55;
sun.shadow.camera.bottom = -55;
sun.shadow.bias = -0.0004;
scene.add(sun);

const hemi = new THREE.HemisphereLight(0xff9a70, 0x1e1024, 0.9);
scene.add(hemi);

const fillLight = new THREE.DirectionalLight(0x5577cc, 0.55);
fillLight.position.set(35, 18, 40);
scene.add(fillLight);

// ============================================================
//  STUDIO CRÉATEUR
// ============================================================
const creatorScene = new THREE.Scene();
if (envMap) creatorScene.environment = envMap;
creatorScene.background = new THREE.Color(0x0a0612);

(function studioBackdrop() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(256, 300, 20, 256, 300, 420);
  g.addColorStop(0, '#3a2030');
  g.addColorStop(0.5, '#1a0e1c');
  g.addColorStop(1, '#050208');
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 20; i++) {
    const bx = Math.random() * 512, by = 100 + Math.random() * 300;
    const br = 6 + Math.random() * 24;
    const gr = x.createRadialGradient(bx, by, 0, bx, by, br);
    gr.addColorStop(0, 'rgba(255,190,120,' + (0.15 + Math.random() * 0.2) + ')');
    gr.addColorStop(1, 'rgba(255,190,120,0)');
    x.fillStyle = gr;
    x.fillRect(bx - br, by - br, br * 2, br * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ map: tex, fog: false })
  );
  m.position.set(0, 3, -8);
  creatorScene.add(m);
})();

const studioFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({
    color: 0x0a0812, roughness: 0.2, metalness: hasEnv ? 0.7 : 0.1,
    envMapIntensity: hasEnv ? 1.3 : 0
  })
);
studioFloor.rotation.x = -Math.PI / 2;
studioFloor.receiveShadow = true;
creatorScene.add(studioFloor);

const studioKey = new THREE.SpotLight(0xffd0a0, 3.0, 30, Math.PI / 5, 0.5, 1.4);
studioKey.position.set(2, 5, 3);
studioKey.target.position.set(0, 1.2, 0);
studioKey.castShadow = true;
studioKey.shadow.mapSize.set(1024, 1024);
creatorScene.add(studioKey, studioKey.target);

const studioRim = new THREE.SpotLight(0x6688ff, 2.5, 30, Math.PI / 5, 0.5, 1.4);
studioRim.position.set(-3, 4, -2);
studioRim.target.position.set(0, 1.2, 0);
creatorScene.add(studioRim, studioRim.target);

const studioFill = new THREE.HemisphereLight(0xffa070, 0x2a1c2e, 0.7);
creatorScene.add(studioFill);

// ============================================================
//  MONDE 3D
// ============================================================
const world = new THREE.Group();
scene.add(world);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(600, 600),
  new THREE.MeshStandardMaterial({
    color: 0x1e2229, roughness: 0.72,
    metalness: hasEnv ? 0.15 : 0.05,
    envMapIntensity: hasEnv ? 0.9 : 0
  })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
world.add(ground);

const mainPath = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 40),
  new THREE.MeshStandardMaterial({ color: 0x5a4a34, roughness: 0.95 })
);
mainPath.rotation.x = -Math.PI / 2;
mainPath.position.set(0, 0.02, 0);
mainPath.receiveShadow = true;
world.add(mainPath);

// Flaques
function makePuddle(x, z, r) {
  const p = new THREE.Mesh(
    new THREE.CircleGeometry(r, 20),
    new THREE.MeshStandardMaterial({
      color: 0x080c14, roughness: 0.05,
      metalness: hasEnv ? 1.0 : 0.3,
      envMapIntensity: hasEnv ? 2.8 : 0.5,
      transparent: true, opacity: 0.8
    })
  );
  p.rotation.x = -Math.PI / 2;
  p.position.set(x, 0.04, z);
  world.add(p);
}
for (let i = 0; i < 16; i++) {
  makePuddle((Math.random() - 0.5) * 90, (Math.random() - 0.5) * 90, 1 + Math.random() * 2.2);
}

// Normal map eau
function makeWaterNormal() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = 'rgb(128,128,255)';
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 300; i++) {
    const px = Math.random() * 256, py = Math.random() * 256, r = 4 + Math.random() * 14;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, 'rgba(160,160,255,0.5)');
    g.addColorStop(1, 'rgba(128,128,255,0)');
    x.fillStyle = g;
    x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const waterNormalBase = makeWaterNormal();
const laguneNormal = waterNormalBase.clone();
laguneNormal.needsUpdate = true;
laguneNormal.repeat.set(8, 8);

const laguneMat = new THREE.MeshStandardMaterial({
  color: 0x0a2a44, roughness: 0.1,
  metalness: hasEnv ? 0.85 : 0.15,
  envMapIntensity: hasEnv ? 2.2 : 0.3,
  normalMap: laguneNormal,
  normalScale: new THREE.Vector2(0.7, 0.7)
});
const lagune = new THREE.Mesh(new THREE.PlaneGeometry(600, 150), laguneMat);
lagune.rotation.x = -Math.PI / 2;
lagune.position.set(0, 0.15, 130);
world.add(lagune);

const beach = new THREE.Mesh(
  new THREE.PlaneGeometry(600, 80),
  new THREE.MeshStandardMaterial({ color: 0xd4b88a, roughness: 0.92 })
);
beach.rotation.x = -Math.PI / 2;
beach.position.set(0, 0.08, 240);
beach.receiveShadow = true;
world.add(beach);

const oceanNormal = waterNormalBase.clone();
oceanNormal.needsUpdate = true;
oceanNormal.repeat.set(12, 12);
const oceanMat = new THREE.MeshStandardMaterial({
  color: 0x04202e, roughness: 0.08,
  metalness: hasEnv ? 0.9 : 0.15,
  envMapIntensity: hasEnv ? 2.6 : 0.3,
  normalMap: oceanNormal,
  normalScale: new THREE.Vector2(1.1, 1.1)
});
const ocean = new THREE.Mesh(new THREE.PlaneGeometry(600, 220), oceanMat);
ocean.rotation.x = -Math.PI / 2;
ocean.position.set(0, 0.12, 380);
world.add(ocean);

// ============================================================
//  BÂTIMENTS À FENÊTRES ALLUMÉES
// ============================================================
function makeWindowedBuilding(w, h, d, baseColor, litColor, litRatio) {
  const cMap = document.createElement('canvas');
  const cEm = document.createElement('canvas');
  cMap.width = cMap.height = 512;
  cEm.width = cEm.height = 512;
  const mctx = cMap.getContext('2d');
  const ectx = cEm.getContext('2d');
  mctx.fillStyle = baseColor;
  mctx.fillRect(0, 0, 512, 512);
  ectx.fillStyle = '#000';
  ectx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 150; i++) {
    mctx.fillStyle = 'rgba(0,0,0,' + (Math.random() * 0.08) + ')';
    mctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
  }
  const cols = Math.max(3, Math.round(w * 1.4));
  const rows = Math.max(2, Math.round(h * 1.4));
  const cellW = 512 / cols;
  const cellH = 512 / rows;
  const winW = cellW * 0.62;
  const winH = cellH * 0.58;
  const mx = (cellW - winW) / 2;
  const my = (cellH - winH) / 2;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      mctx.fillStyle = '#08080c';
      mctx.fillRect(x * cellW + mx, y * cellH + my, winW, winH);
      if (Math.random() < litRatio) {
        ectx.fillStyle = litColor;
        ectx.fillRect(x * cellW + mx, y * cellH + my, winW, winH);
      }
    }
  }
  const mapTex = new THREE.CanvasTexture(cMap);
  const emTex = new THREE.CanvasTexture(cEm);
  mapTex.encoding = THREE.sRGBEncoding;
  const sideMat = new THREE.MeshStandardMaterial({
    map: mapTex, emissiveMap: emTex, emissive: 0xffffff,
    emissiveIntensity: 1.4, roughness: 0.85,
    metalness: hasEnv ? 0.12 : 0.02,
    envMapIntensity: hasEnv ? 0.7 : 0
  });
  const topMat = new THREE.MeshStandardMaterial({
    color: baseColor, roughness: 0.9
  });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
    [sideMat, sideMat, topMat, topMat, sideMat, sideMat]);
}

(function buildToitsRouges() {
  const colors = ['#c19a6b', '#a87050', '#d4a373', '#8b6f47', '#b5895a', '#c9a875', '#e0c090'];
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI