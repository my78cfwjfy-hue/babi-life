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
  #creator-panel::-webkit-scrollbar { width:5px; }
  #creator-panel::-webkit-scrollbar-thumb { background:rgba(255,255,255,.25); border-radius:4px; }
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
</style>
</head>
<body>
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
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/CopyShader.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/FXAAShader.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/LuminosityHighPassShader.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/GammaCorrectionShader.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/EffectComposer.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/RenderPass.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/ShaderPass.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/UnrealBloomPass.js"></script>
<script>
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
  { name:'Toits Rouges', x:0,    z:0,   physical:true, desc:'Quartier résidentiel' },
  { name:'Plateau',      x:15,   z:-105, physical:true, desc:'Tours & affaires' },
  { name:'Cocody',       x:95,   z:10,  physical:true, desc:'Villas & piscines' },
  { name:'Yopougon',     x:-95,  z:5,   physical:true, desc:'Maquis & ambiance' },
  { name:'Port-Bouët',   x:20,   z:230, physical:true, desc:'Plage & océan' },
  { name:'Lagune Ébrié', x:0,    z:120, physical:true, desc:'Baie réfléchissante' },
  { name:'Abobo',        x:-100, z:-100, physical:false, desc:'Garba & marché' },
  { name:'Adjamé',       x:-30,  z:-140, physical:false, desc:'Grand commerce' },
  { name:'Attécoubé',    x:-70,  z:-80,  physical:false, desc:'Débarcadère' },
  { name:'Anyama',       x:60,   z:-180, physical:false, desc:'Kiosque à kola' },
  { name:'Bingerville',  x:150,  z:-120, physical:false, desc:'Jardin botanique' },
  { name:'Songon',       x:-150, z:20,   physical:false, desc:'Plage & détente' },
  { name:'Treichville',  x:50,   z:80,   physical:false, desc:'Marché & pagne' },
  { name:'Marcory',      x:100,  z:100,  physical:false, desc:'Cinéma & sorties' },
  { name:'Koumassi',     x:40,   z:180,  physical:false, desc:'Atelier' }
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
//  RENDERER + SCÈNE + POST-PROCESSING (GTA-STYLE)
// ============================================================
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:false, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.outputEncoding = THREE.LinearEncoding;

const camera = new THREE.PerspectiveCamera(50, window.innerWidth/window.innerHeight, 0.1, 700);

// ============================================================
//  SKY + ENVIRONMENT
// ============================================================
function skyFrag() {
  return [
    'varying vec3 vDir;',
    'void main() {',
    '  vec3 d = normalize(vDir);',
    '  float y = d.y;',
    '  vec3 horizon = vec3(1.05, 0.48, 0.24);',
    '  vec3 mid = vec3(0.42, 0.22, 0.42);',
    '  vec3 top = vec3(0.06, 0.08, 0.22);',
    '  vec3 col = mix(horizon, mid, smoothstep(-0.05, 0.32, y));',
    '  col = mix(col, top, smoothstep(0.22, 0.85, y));',
    '  vec3 sunDir = normalize(vec3(-0.45, 0.18, -0.85));',
    '  float sd = max(dot(d, sunDir), 0.0);',
    '  col += vec3(1.4, 0.9, 0.5) * pow(sd, 24.0);',
    '  col += vec3(0.9, 0.5, 0.25) * pow(sd, 4.0) * 0.35;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');
}
function skyVert() {
  return 'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
}

// Environment map (used for PBR reflections)
const envScene = new THREE.Scene();
const envSky = new THREE.Mesh(
  new THREE.SphereGeometry(100, 32, 24),
  new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: skyVert(), fragmentShader: skyFrag() })
);
envScene.add(envSky);
// Sun sphere for env highlight
const envSun = new THREE.Mesh(
  new THREE.SphereGeometry(6, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xffb070 })
);
envSun.position.set(-45, 20, -85);
envScene.add(envSun);
const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileCubemapShader();
const envRT = pmrem.fromScene(envScene, 0.04);
pmrem.dispose();
const envMap = envRT.texture;

// ============================================================
//  SCÈNE DE JEU
// ============================================================
const scene = new THREE.Scene();
scene.environment = envMap;
scene.fog = new THREE.FogExp2(0x3a1e2e, 0.0075);

// Ciel visible
const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(500, 32, 24),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, vertexShader: skyVert(), fragmentShader: skyFrag(),
    fog: false, depthWrite: false
  })
);
skyDome.renderOrder = -1;
scene.add(skyDome);

// Lumières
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

const hemi = new THREE.HemisphereLight(0xff9a70, 0x1e1024, 0.85);
scene.add(hemi);

const fillLight = new THREE.DirectionalLight(0x5577cc, 0.55);
fillLight.position.set(35, 18, 40);
scene.add(fillLight);

// ============================================================
//  SCÈNE STUDIO (créateur) — fond sombre + spotlight
// ============================================================
const creatorScene = new THREE.Scene();
creatorScene.environment = envMap;
creatorScene.background = new THREE.Color(0x0a0612);

const studioBackdrop = (function() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(256, 300, 20, 256, 300, 420);
  g.addColorStop(0, '#3a2030');
  g.addColorStop(0.5, '#1a0e1c');
  g.addColorStop(1, '#050208');
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 512);
  // soft bokeh
  for (let i = 0; i < 25; i++) {
    x.beginPath();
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
  return m;
})();

const studioFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({
    color: 0x0a0812, roughness: 0.15, metalness: 0.85,
    envMapIntensity: 1.5
  })
);
studioFloor.rotation.x = -Math.PI / 2;
studioFloor.receiveShadow = true;
creatorScene.add(studioFloor);

const studioKey = new THREE.SpotLight(0xffd0a0, 3.5, 30, Math.PI / 5, 0.5, 1.4);
studioKey.position.set(2, 5, 3);
studioKey.target.position.set(0, 1.2, 0);
studioKey.castShadow = true;
studioKey.shadow.mapSize.set(1024, 1024);
creatorScene.add(studioKey, studioKey.target);

const studioRim = new THREE.SpotLight(0x6688ff, 2.5, 30, Math.PI / 5, 0.5, 1.4);
studioRim.position.set(-3, 4, -2);
studioRim.target.position.set(0, 1.2, 0);
creatorScene.add(studioRim, studioRim.target);

const studioFill = new THREE.HemisphereLight(0xffa070, 0x2a1c2e, 0.6);
creatorScene.add(studioFill);

// ============================================================
//  MONDE 3D
// ============================================================
const world = new THREE.Group();
scene.add(world);

// Sol (asphalte)
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x1e2229, roughness: 0.72, metalness: 0.15, envMapIntensity: 0.9
});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
world.add(ground);

// Chemin sableux (Toits Rouges)
const pathMat = new THREE.MeshStandardMaterial({ color: 0x5a4a34, roughness: 0.95, metalness: 0.05 });
const mainPath = new THREE.Mesh(new THREE.PlaneGeometry(18, 40), pathMat);
mainPath.rotation.x = -Math.PI / 2;
mainPath.position.set(0, 0.02, 0);
mainPath.receiveShadow = true;
world.add(mainPath);

// Flaque d'eau réfléchissante
function makePuddle(x, z, r) {
  const p = new THREE.Mesh(
    new THREE.CircleGeometry(r, 24),
    new THREE.MeshStandardMaterial({
      color: 0x080c14, roughness: 0.04, metalness: 1.0,
      envMapIntensity: 2.8, transparent: true, opacity: 0.8
    })
  );
  p.rotation.x = -Math.PI / 2;
  p.position.set(x, 0.04, z);
  world.add(p);
}
for (let i = 0; i < 18; i++) {
  makePuddle((Math.random() - 0.5) * 90, (Math.random() - 0.5) * 90, 1 + Math.random() * 2.2);
}

// Normal map eau
function makeWaterNormalMap() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = 'rgb(128,128,255)';
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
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
const waterNormalBase = makeWaterNormalMap();

// Lagune Ébrié (entre Toits Rouges et Port-Bouët)
const laguneNormal = waterNormalBase.clone();
laguneNormal.needsUpdate = true;
laguneNormal.repeat.set(8, 8);
const laguneMat = new THREE.MeshStandardMaterial({
  color: 0x0a2a44, roughness: 0.08, metalness: 0.85,
  envMapIntensity: 2.2, normalMap: laguneNormal,
  normalScale: new THREE.Vector2(0.7, 0.7)
});
const lagune = new THREE.Mesh(new THREE.PlaneGeometry(600, 150), laguneMat);
lagune.rotation.x = -Math.PI / 2;
lagune.position.set(0, 0.15, 130);
world.add(lagune);

// Plage de Port-Bouët
const beach = new THREE.Mesh(
  new THREE.PlaneGeometry(600, 80),
  new THREE.MeshStandardMaterial({ color: 0xd4b88a, roughness: 0.92, metalness: 0.05 })
);
beach.rotation.x = -Math.PI / 2;
beach.position.set(0, 0.08, 240);
beach.receiveShadow = true;
world.add(beach);

// Océan Atlantique
const oceanNormal = waterNormalBase.clone();
oceanNormal.needsUpdate = true;
oceanNormal.repeat.set(12, 12);
const oceanMat = new THREE.MeshStandardMaterial({
  color: 0x04202e, roughness: 0.05, metalness: 0.9,
  envMapIntensity: 2.6, normalMap: oceanNormal,
  normalScale: new THREE.Vector2(1.1, 1.1)
});
const ocean = new THREE.Mesh(new THREE.PlaneGeometry(600, 220), oceanMat);
ocean.rotation.x = -Math.PI / 2;
ocean.position.set(0, 0.12, 380);
world.add(ocean);

// ============================================================
//  CONSTRUCTEURS BÂTIMENTS AVEC FENÊTRES ALLUMÉES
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

  // subtle concrete texture
  for (let i = 0; i < 200; i++) {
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
      mctx.fillStyle = 'rgba(120,140,180,0.15)';
      mctx.fillRect(x * cellW + mx, y * cellH + my, winW, winH * 0.35);
      if (Math.random() < litRatio) {
        ectx.fillStyle = litColor;
        ectx.fillRect(x * cellW + mx, y * cellH + my, winW, winH);
      }
    }
  }
  const mapTex = new THREE.CanvasTexture(cMap);
  const emTex = new THREE.CanvasTexture(cEm);
  mapTex.anisotropy = 4;
  emTex.anisotropy = 4;

  const sideMat = new THREE.MeshStandardMaterial({
    map: mapTex, emissiveMap: emTex, emissive: 0xffffff,
    emissiveIntensity: 1.4, roughness: 0.85, metalness: 0.12,
    envMapIntensity: 0.7
  });
  const topMat = new THREE.MeshStandardMaterial({
    color: baseColor, roughness: 0.9, metalness: 0.05
  });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
    [sideMat, sideMat, topMat, topMat, sideMat, sideMat]);
}

// Toits Rouges — maisons résidentielles
(function buildToitsRouges() {
  const colors = ['#c19a6b', '#a87050', '#d4a373', '#8b6f47', '#b5895a', '#c9a875', '#e0c090'];
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 + 0.3;
    const r = 22 + Math.random() * 14;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    if (z > 40) continue;
    const w = 6 + Math.random() * 4;
    const h = 4.5 + Math.random() * 2;
    const d = 6 + Math.random() * 3;
    const c = colors[Math.floor(Math.random() * colors.length)];
    const house = makeWindowedBuilding(w, h, d, c, '#ffbb66', 0.55);
    house.position.set(x, h/2, z);
    house.rotation.y = Math.random() * Math.PI * 2;
    house.castShadow = true;
    house.receiveShadow = true;
    world.add(house);
    // Roof
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.85, 2.0, 4),
      new THREE.MeshStandardMaterial({ color: 0x8b2a2a, roughness: 0.75 })
    );
    roof.position.set(x, h + 1.0, z);
    roof.rotation.y = house.rotation.y + Math.PI / 4;
    roof.castShadow = true;
    world.add(roof);
  }
})();

// Plateau — skyline avec tours
(function buildPlateau() {
  const towers = [
    { x:0, z:-105, w:14, h:52, d:14, c:'#1e3a5c', lit:0.35 },
    { x:-25, z:-125, w:12, h:65, d:12, c:'#2a3a4a', lit:0.4 },
    { x:25, z:-115, w:16, h:44, d:12, c:'#3a2a1a', lit:0.3 },
    { x:-12, z:-95, w:10, h:38, d:10, c:'#1a2a3a', lit:0.55 },
    { x:15, z:-90, w:12, h:36, d:12, c:'#4a3a2a', lit:0.45 },
    { x:-40, z:-110, w:14, h:50, d:14, c:'#2a2a3a', lit:0.35 },
    { x:40, z:-130, w:18, h:62, d:16, c:'#3a3a4a', lit:0.4 },
    { x:5, z:-140, w:10, h:96, d:10, c:'#22283a', lit:0.6, landmark:true },
    { x:-55, z:-135, w:12, h:42, d:12, c:'#3a3040', lit:0.38 }
  ];
  towers.forEach(t => {
    const b = makeWindowedBuilding(t.w, t.h, t.d, t.c, '#ffd27a', t.lit);
    b.position.set(t.x, t.h/2, t.z);
    b.receiveShadow = true;
    world.add(b);
    // Sommet lumineux
    if (t.landmark) {
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 1.2, 3, 12),
        new THREE.MeshStandardMaterial({ color: 0x22283a, roughness: 0.4, metalness: 0.7 })
      );
      cap.position.set(t.x, t.h + 1.5, t.z);
      world.add(cap);
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 12, 8),
        new THREE.MeshStandardMaterial({
          color: 0xff3333, emissive: 0xff2222, emissiveIntensity: 4
        })
      );
      beacon.position.set(t.x, t.h + 3.4, t.z);
      world.add(beacon);
    }
    // Panneau publicitaire (billboard)
    if (t.h > 40 && Math.random() < 0.5) {
      const bill = (function() {
        const c = document.createElement('canvas'); c.width = 256; c.height = 96;
        const x = c.getContext('2d');
        x.fillStyle = '#f6c445'; x.fillRect(0, 0, 256, 96);
        x.fillStyle = '#161006'; x.font = 'bold 44px sans-serif';
        x.textAlign = 'center'; x.textBaseline = 'middle';
        const texts = ['ABIDJAN', 'ORANGE CI', 'MTN', 'MOOV', 'YOPOUGON'];
        x.fillText(texts[Math.floor(Math.random() * texts.length)], 128, 52);
        const t2 = new THREE.CanvasTexture(c);
        return new THREE.Mesh(
          new THREE.PlaneGeometry(t.w * 0.7, 2.5),
          new THREE.MeshBasicMaterial({ map: t2 })
        );
      })();
      bill.position.set(t.x + t.w/2 + 0.1, t.h * 0.72, t.z);
      bill.rotation.y = -Math.PI / 2;
      world.add(bill);
    }
  });
})();

// Cocody — villas avec piscines
(function buildCocody() {
  for (let i = 0; i < 8; i++) {
    const x = 75 + Math.random() * 45;
    const z = -30 + Math.random() * 60;
    const w = 8 + Math.random() * 4;
    const h = 5 + Math.random() * 2;
    const d = 8 + Math.random() * 4;
    const villa = makeWindowedBuilding(w, h, d, '#e8d4b0', '#ffcc77', 0.45);
    villa.position.set(x, h/2, z);
    villa.castShadow = true;
    villa.receiveShadow = true;
    world.add(villa);
    // Piscine réfléchissante
    const pool = new THREE.Mesh(
      new THREE.CircleGeometry(2.5, 24),
      new THREE.MeshStandardMaterial({
        color: 0x2a8ec7, roughness: 0.05, metalness: 0.5,
        envMapIntensity: 2.5
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x + w/2 + 2.5, 0.18, z + d/2);
    world.add(pool);
  }
})();

// Yopougon — maquis colorés
(function buildYopougon() {
  const colors = ['#e85d5d', '#d4a373', '#8b5e3c', '#f0a020', '#3a8d5c', '#c62828', '#f4a142'];
  for (let i = 0; i < 12; i++) {
    const x = -75 - Math.random() * 45;
    const z = -30 + Math.random() * 60;
    const w = 5 + Math.random() * 3;
    const h = 3.2 + Math.random() * 2;
    const d = 5 + Math.random() * 3;
    const c = colors[Math.floor(Math.random() * colors.length)];
    const m = makeWindowedBuilding(w, h, d, c, '#ffe0aa', 0.6);
    m.position.set(x, h/2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    world.add(m);
  }
})();

// ============================================================
//  PALMIERS + LAMPADAIRES
// ============================================================
function makePalm() {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 5.5, 8), trunkMat);
  trunk.position.y = 2.75;
  trunk.castShadow = true;
  g.add(trunk);
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x2a5a2a, roughness: 0.7, side: THREE.DoubleSide
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const leafGeo = new THREE.ConeGeometry(0.32, 2.6, 4);
    leafGeo.scale(0.42, 1, 1);
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(Math.cos(a) * 1.1, 5.4, Math.sin(a) * 1.1);
    leaf.rotation.z = Math.cos(a) * 1.15;
    leaf.rotation.x = Math.sin(a) * 1.15;
    leaf.castShadow = true;
    g.add(leaf);
  }
  return g;
}

// Placement des palmiers
const palmData = [];
for (let i = 0; i < 40; i++) {
  const x = (Math.random() - 0.5) * 210;
  const z = (Math.random() - 0.5) * 160 + 10;
  if (z > 40 && z < 210) continue; // évite la lagune
  if (Math.abs(x) < 6 && Math.abs(z) < 20) continue; // évite spawn
  palmData.push({ x, z, s: 0.75 + Math.random() * 0.65, r: Math.random() * Math.PI * 2 });
}
palmData.slice(0, 28).forEach(p => {
  const palm = makePalm();
  palm.position.set(p.x, 0, p.z);
  palm.scale.setScalar(p.s);
  palm.rotation.y = p.r;
  world.add(palm);
});

// Lampadaires avec point light
function makeLamp(activeLight) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 5.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5, metalness: 0.85 })
  );
  pole.position.y = 2.75;
  pole.castShadow = true;
  g.add(pole);

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.1, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5, metalness: 0.85 })
  );
  arm.position.set(0.45, 5.5, 0);
  g.add(arm);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 12, 8),
    new THREE.MeshStandardMaterial({
      color: 0xffe4a8, emissive: 0xffaa44, emissiveIntensity: 5.0
    })
  );
  bulb.position.set(0.85, 5.3, 0);
  g.add(bulb);

  if (activeLight) {
    const light = new THREE.PointLight(0xffb060, 2.2, 14, 2);
    light.position.set(0.85, 5.3, 0);
    g.add(light);
  }
  return g;
}

// Lampadaires autour de Toits Rouges
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2 + 0.4;
  const lamp = makeLamp(i < 4);
  lamp.position.set(Math.cos(a) * 20, 0, Math.sin(a) * 20);
  lamp.rotation.y = a + Math.PI;
  world.add(lamp);
}
// Lampadaires vers Plateau
for (let i = 0; i < 4; i++) {
  const lamp = makeLamp(false);
  lamp.position.set(-15 + i * 10, 0, -60 - i * 12);
  world.add(lamp);
}

// ============================================================
//  AVATAR AFRICAIN 3D (PBR)
// ============================================================
function makeWaxTexture(base, a1, a2) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = a1; x.lineWidth = 10;
  for (let i = 0; i <= 256; i += 42) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke();
    x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke();
  }
  x.fillStyle = a2;
  for (let i = 21; i < 256; i += 42)
    for (let j = 21; j < 256; j += 42) {
      x.beginPath(); x.arc(i, j, 9, 0, Math.PI * 2); x.fill();
    }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function buildAfricanAvatar(app) {
  const g = new THREE.Group();
  const skinHex = app.skin || '#5c3824';
  const face = app.face || 'carre';
  const hair = app.hair || 'fade';
  const beard = app.beard || 'goatee';
  const outfit = app.outfit || 'chemise';

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: skinHex, roughness: 0.52, metalness: 0.02,
    clearcoat: 0.25, clearcoatRoughness: 0.6,
    sheen: 0.1, sheenRoughness: 0.7
  });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0x4a2a21, roughness: 0.42 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x0e0d0c, roughness: 0.92 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f7f7, roughness: 0.15 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x1a120d, roughness: 0.18 });

  const pantsDark = new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.78 });
  const pantsJean = new THREE.MeshStandardMaterial({ color: 0x1e2a40, roughness: 0.82 });
  const blackShoe = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.5 });
  const whiteShoe = new THREE.MeshStandardMaterial({ color: 0xe8ebef, roughness: 0.55 });

  let shirtMat, sleeveMat, pantsMat, shoeMat;
  if (outfit === 'chemise') {
    shirtMat = new THREE.MeshPhysicalMaterial({ color: 0x1e5aa8, roughness: 0.55, sheen: 0.4 });
    sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = blackShoe;
  } else if (outfit === 'boubou') {
    const w = makeWaxTexture('#f39c12', '#1e88e5', '#2e7d32');
    shirtMat = new THREE.MeshStandardMaterial({ map: w, roughness: 0.65 });
    sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = blackShoe;
  } else if (outfit === 'wax') {
    const w = makeWaxTexture('#d81b60', '#fdd835', '#00897b');
    shirtMat = new THREE.MeshStandardMaterial({ map: w, roughness: 0.6 });
    sleeveMat = shirtMat; pantsMat = pantsJean; shoeMat = whiteShoe;
  } else if (outfit === 'costume') {
    shirtMat = new THREE.MeshStandardMaterial({ color: 0x1c2433, roughness: 0.62 });
    sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = blackShoe;
  } else if (outfit === 'elephants') {
    shirtMat = new THREE.MeshStandardMaterial({ color: 0xf77f00, roughness: 0.55 });
    sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = whiteShoe;
  } else {
    shirtMat = new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.6 });
    sleeveMat = shirtMat; pantsMat = pantsJean; shoeMat = whiteShoe;
  }

  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.02;
  g.add(torsoGroup);

  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.22, 16), pantsMat);
  hips.position.y = 0.02; hips.castShadow = true; torsoGroup.add(hips);
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.56, 16), shirtMat);
  chest.position.y = 0.38; chest.scale.set(1.08, 1, 0.68); chest.castShadow = true; torsoGroup.add(chest);
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), shirtMat);
  shoulders.position.y = 0.62; shoulders.scale.set(1.22, 0.55, 0.7); shoulders.castShadow = true; torsoGroup.add(shoulders);

  if (outfit === 'boubou') {
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.38, 0.85, 18), shirtMat);
    drape.position.y = 0.08; drape.scale.set(1.1, 1, 0.82); drape.castShadow = true; torsoGroup.add(drape);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xfdd835, roughness: 0.4 }));
    collar.rotation.x = Math.PI / 2; collar.position.y = 0.64; torsoGroup.add(collar);
  } else if (outfit === 'costume') {
    const vShirt = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
    vShirt.position.set(0, 0.46, 0.195); torsoGroup.add(vShirt);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xc62828, roughness: 0.45 }));
    tie.position.set(0, 0.44, 0.208); torsoGroup.add(tie);
  } else if (outfit === 'elephants') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.292, 0.292, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
    band.position.y = 0.42; band.scale.set(1.08, 1, 0.69); torsoGroup.add(band);
    const greenBand = new THREE.Mesh(new THREE.CylinderGeometry(0.293, 0.293, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: 0x009e60, roughness: 0.5 }));
    greenBand.position.y = 0.34; greenBand.scale.set(1.08, 1, 0.69); torsoGroup.add(greenBand);
  }

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.72;
  torsoGroup.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.15, 14), skinMat);
  neck.position.y = 0.05; neck.castShadow = true; headGroup.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.25;
  headGroup.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.205, 22, 20), skinMat);
  if (face === 'carre') skull.scale.set(1.02, 1.12, 0.98);
  else if (face === 'fin') skull.scale.set(0.9, 1.15, 0.95);
  else if (face === 'rond') skull.scale.set(1.08, 1.03, 1.02);
  else skull.scale.set(0.96, 1.08, 0.98);
  skull.castShadow = true; head.add(skull);

  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.14, 14), skinMat);
  jaw.position.set(0, -0.13, 0.025);
  if (face === 'carre') jaw.scale.set(1.18, 1, 0.95);
  else if (face === 'fin') jaw.scale.set(0.88, 1.05, 0.92);
  jaw.castShadow = true; head.add(jaw);

  [-0.205, 0.205].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), skinMat);
    ear.position.set(ex, -0.01, 0); ear.scale.set(0.55, 1.15, 0.85);
    head.add(ear);
  });

  [-0.078, 0.078].forEach(ex => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 12), eyeWhiteMat);
    sclera.position.set(ex, 0.015, 0.175); sclera.scale.set(1, 0.82, 0.55);
    head.add(sclera);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), irisMat);
    iris.position.set(ex, 0.015, 0.198); head.add(iris);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.016, 0.02), hairMat);
    brow.position.set(ex, 0.072, 0.182);
    brow.rotation.z = ex < 0 ? -0.1 : 0.1;
    head.add(brow);
  });

  const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.085, 10), skinMat);
  noseBridge.position.set(0, -0.025, 0.198); noseBridge.rotation.x = 0.25;
  head.add(noseBridge);
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), skinMat);
  noseTip.position.set(0, -0.068, 0.205); noseTip.scale.set(1.25, 0.85, 1.0);
  head.add(noseTip);

  const upperLip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), lipMat);
  upperLip.position.set(0, -0.125, 0.172); upperLip.scale.set(1.15, 0.42, 0.65);
  head.add(upperLip);
  const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), lipMat);
  lowerLip.position.set(0, -0.148, 0.168); lowerLip.scale.set(1.05, 0.45, 0.65);
  head.add(lowerLip);

  if (hair === 'fade') {
    const topHair = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.185, 0.11, 18), hairMat);
    topHair.position.set(0, 0.19, -0.015); topHair.scale.set(0.98, 1, 1.1);
    topHair.castShadow = true; head.add(topHair);
    const capFront = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 12), hairMat);
    capFront.position.set(0, 0.11, -0.02); capFront.scale.set(1.02, 0.65, 1.02);
    head.add(capFront);
  } else if (hair === 'afro') {
    const afro = new THREE.Mesh(new THREE.SphereGeometry(0.265, 18, 16), hairMat);
    afro.position.set(0, 0.135, -0.025); afro.scale.set(1.06, 0.96, 1.05);
    afro.castShadow = true; head.add(afro);
  } else if (hair === 'dreads') {
    const baseCap = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), hairMat);
    baseCap.position.set(0, 0.115, -0.015); baseCap.scale.set(1.02, 0.72, 1.02);
    head.add(baseCap);
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.24 + (i % 3) * 0.04, 7), hairMat);
      lock.position.set(Math.cos(ang) * 0.185, 0.10 + (i % 2) * 0.03, Math.sin(ang) * 0.185 - 0.02);
      lock.rotation.z = Math.cos(ang) * 0.22;
      lock.rotation.x = Math.sin(ang) * 0.22;
      head.add(lock);
    }
  } else {
    const buzz = new THREE.Mesh(
      new THREE.SphereGeometry(0.204, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat);
    buzz.position.y = 0.015; buzz.scale.set(0.97, 0.65, 0.97);
    head.add(buzz);
  }

  if (beard === 'goatee') {
    const goatee = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), hairMat);
    goatee.position.set(0, -0.175, 0.135); goatee.scale.set(1.05, 0.85, 0.65);
    head.add(goatee);
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.02, 0.03), hairMat);
    stache.position.set(0, -0.098, 0.192); head.add(stache);
  } else if (beard === 'full') {
    const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 10), hairMat);
    chinBeard.position.set(0, -0.145, 0.065); chinBeard.scale.set(1.12, 0.92, 0.92);
    head.add(chinBeard);
    const stache2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.035), hairMat);
    stache2.position.set(0, -0.098, 0.196); head.add(stache2);
  }

  const shortSleeve = (outfit === 'elephants' || outfit === 'street');
  const sleeve = shortSleeve ? skinMat : sleeveMat;

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.335, 0.60, 0);
  torsoGroup.add(leftArm);
  const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.064, shortSleeve ? 0.30 : 0.66, 10), sleeve);
  lUpper.geometry.translate(0, shortSleeve ? -0.15 : -0.33, 0);
  lUpper.castShadow = true; leftArm.add(lUpper);
  if (shortSleeve) {
    const lFore = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.36, 10), skinMat);
    lFore.position.y = -0.30; lFore.geometry.translate(0, -0.18, 0);
    lFore.castShadow = true; leftArm.add(lFore);
  }
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), skinMat);
  lHand.position.y = -0.68; leftArm.add(lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.335, 0.60, 0);
  torsoGroup.add(rightArm);
  const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.064, shortSleeve ? 0.30 : 0.66, 10), sleeve);
  rUpper.geometry.translate(0, shortSleeve ? -0.15 : -0.33, 0);
  rUpper.castShadow = true; rightArm.add(rUpper);
  if (shortSleeve) {
    const rFore = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.36, 10), skinMat);
    rFore.position.y = -0.30; rFore.geometry.translate(0, -0.18, 0);
    rFore.castShadow = true; rightArm.add(rFore);
  }
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), skinMat);
  rHand.position.y = -0.68; rightArm.add(rHand);

  const legGeo = new THREE.CylinderGeometry(0.092, 0.072, 0.92, 10);
  legGeo.translate(0, -0.46, 0);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.135, 0.96, 0);
  g.add(leftLeg);
  const lThigh = new THREE.Mesh(legGeo, pantsMat); lThigh.castShadow = true; leftLeg.add(lThigh);
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.29), shoeMat);
  lShoe.position.set(0, -0.94, 0.055); lShoe.castShadow = true; leftLeg.add(lShoe);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.135, 0.96, 0);
  g.add(rightLeg);
  const rThigh = new THREE.Mesh(legGeo, pantsMat); rThigh.castShadow = true; rightLeg.add(rThigh);
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.29), shoeMat);
  rShoe.position.set(0, -0.94, 0.055); rShoe.castShadow = true; rightLeg.add(rShoe);

  // Voiture
  const car = new THREE.Group();
  const cBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.68, 4.0),
    new THREE.MeshPhysicalMaterial({
      color: 0xf6c445, roughness: 0.25, metalness: 0.7,
      clearcoat: 1.0, clearcoatRoughness: 0.1, envMapIntensity: 1.5
    })
  );
  cBody.position.y = 0.68; cBody.castShadow = true;
  const cCab = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 0.58, 1.95),
    new THREE.MeshStandardMaterial({
      color: 0x0c1018, roughness: 0.1, metalness: 0.8, envMapIntensity: 2.0
    })
  );
  cCab.position.set(0, 1.2, -0.12);
  const wm = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.85 });
  const wg = new THREE.CylinderGeometry(0.35, 0.35, 0.27, 14);
  [[-1.0, 0.36, 1.2],[1.0, 0.36, 1.2],[-1.0, 0.36, -1.2],[1.0, 0.36, -1.2]].forEach(p => {
    const w = new THREE.Mesh(wg, wm); w.rotation.z = Math.PI / 2;
    w.position.set(p[0], p[1], p[2]); w.castShadow = true; car.add(w);
  });
  // Phares
  const hMat = new THREE.MeshStandardMaterial({
    color: 0xfff2c0, emissive: 0xffe4a0, emissiveIntensity: 4
  });
  [-0.65, 0.65].forEach(hx => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), hMat);
    h.position.set(hx, 0.78, 2.0); car.add(h);
  });
  car.add(cBody, cCab);
  car.visible = false;
  g.add(car);

  g.userData = { car, body: torsoGroup, headGroup, leftArm, rightArm, leftLeg, rightLeg };
  return g;
}

function makeNameTag(text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const ctx2 = c.getContext('2d');
  ctx2.fillStyle = 'rgba(10,8,18,0.82)';
  ctx2.fillRect(8, 8, 240, 48);
  ctx2.fillStyle = '#ffffff'; ctx2.font = 'bold 26px sans-serif';
  ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
  ctx2.fillText(text, 128, 34);
  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  sprite.scale.set(2.2, 0.55, 1); sprite.position.y = 2.22;
  return sprite;
}

function animateAvatar(mesh, moving, phase) {
  const u = mesh.userData;
  if (!u) return;
  const swing = moving ? Math.sin(phase) * 0.58 : Math.sin(phase * 0.4) * 0.03;
  if (u.leftArm) u.leftArm.rotation.x = swing;
  if (u.rightArm) u.rightArm.rotation.x = -swing;
  if (u.leftLeg) u.leftLeg.rotation.x = -swing * 0.85;
  if (u.rightLeg) u.rightLeg.rotation.x = swing * 0.85;
  if (u.headGroup) u.headGroup.rotation.y = moving ? 0 : Math.sin(phase * 0.3) * 0.08;
}

// ============================================================
//  POST-PROCESSING (GTA-STYLE)
// ============================================================
const renderPass = new THREE.RenderPass(scene, camera);
const composer = new THREE.EffectComposer(renderer);
composer.addPass(renderPass);

const bloom = new THREE.UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.55, 0.65, 0.85
);
composer.addPass(bloom);

const fxaa = new THREE.ShaderPass(THREE.FXAAShader);
fxaa.material.uniforms['resolution'].value.set(
  1 / window.innerWidth, 1 / window.innerHeight
);
composer.addPass(fxaa);

const gammaPass = new THREE.ShaderPass(THREE.GammaCorrectionShader);
composer.addPass(gammaPass);

// ============================================================
//  CRÉATEUR (UI + APERÇU)
// ============================================================
function rebuildPreview() {
  if (state.previewAvatar) creatorScene.remove(state.previewAvatar);
  const av = buildAfricanAvatar(AVATAR_UI);
  creatorScene.add(av);
  state.previewAvatar = av;
  av.rotation.y = Math.PI * 0.9;
}

function buildCreatorUI() {
  const skinWrap = document.getElementById('skin-swatches');
  skinWrap.innerHTML = '';
  SKIN_TONES.forEach(s => {
    const b = document.createElement('div');
    b.className = 'swatch' + (AVATAR_UI.skin === s.hex ? ' active' : '');
    b.style.background = s.hex;
    b.addEventListener('click', () => { AVATAR_UI.skin = s.hex; buildCreatorUI(); rebuildPreview(); });
    skinWrap.appendChild(b);
  });

  function fillChips(id, list, current, onPick) {
    const wrap = document.getElementById(id);
    wrap.innerHTML = '';
    list.forEach(item => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (current === item.id ? ' active' : '');
      b.textContent = item.label;
      b.addEventListener('click', () => { onPick(item.id); buildCreatorUI(); rebuildPreview(); });
      wrap.appendChild(b);
    });
  }
  fillChips('face-chips', FACE_SHAPES, AVATAR_UI.face, v => AVATAR_UI.face = v);
  fillChips('hair-chips', HAIR_STYLES, AVATAR_UI.hair, v => AVATAR_UI.hair = v);
  fillChips('beard-chips', BEARD_STYLES, AVATAR_UI.beard, v => AVATAR_UI.beard = v);
  fillChips('outfit-chips', OUTFITS, AVATAR_UI.outfit, v => AVATAR_UI.outfit = v);

  const tg = document.getElementById('trait-grid');
  tg.innerHTML = '';
  TRAITS.forEach(tr => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'trait-card' + (AVATAR_UI.trait === tr.id ? ' active' : '');
    btn.innerHTML = '<b>' + tr.emoji + ' ' + tr.name + '</b><small>' + tr.desc + '</small>';
    btn.addEventListener('click', () => { AVATAR_UI.trait = tr.id; buildCreatorUI(); });
    tg.appendChild(btn);
  });
}

// ============================================================
//  SOCKET MULTIJOUEUR
// ============================================================
function startGame(name, appearance, trait) {
  const tr = TRAITS.find(t => t.id === trait) || TRAITS[0];
  document.getElementById('trait-badge').textContent = tr.emoji + ' ' + tr.name;

  if (trait === 'bosseur') state.money = 7500;
  if (trait === 'fetard') state.joie = 100;

  if (state.previewAvatar) { creatorScene.remove(state.previewAvatar); state.previewAvatar = null; }
  state.creating = false;
  document.getElementById('creator-overlay').style.display = 'none';
  renderPass.scene = scene;
  renderPass.camera = camera;

  socket = io();
  socket.on('connect', () => { socket.emit('join', { name, appearance, trait }); });

  socket.on('init', (data) => {
    myId = data.id;
    state.players = {};
    for (const p of data.players) {
      state.players[p.id] = p;
      const isMe = p.id === myId;
      p.mesh = buildAfricanAvatar(isMe ? appearance : (p.appearance || AVATAR_UI));
      p.mesh.add(makeNameTag(isMe ? p.name + ' (toi)' : p.name));
      p.mesh.position.set(p.x, 0, p.z);
      scene.add(p.mesh);
      if (isMe) state.me = p;
    }
    updateOnline(); refreshHud();
  });

  socket.on('playerJoined', (p) => {
    state.players[p.id] = p;
    p.mesh = buildAfricanAvatar(p.appearance || AVATAR_UI);
    p.mesh.add(makeNameTag(p.name));
    p.mesh.position.set(p.x, 0, p.z);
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
    const p = state.players[d.id]; if (!p) return;
    p.x = d.x; p.z = d.z; p.rot = d.rot; p.commune = d.commune; p.car = d.car;
  });

  socket.on('chat', (d) => addChat(d));
}

// ============================================================
//  HUD & ACTIONS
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
  const count = Object.keys(state.players).length;
  document.getElementById('zone-pill').innerHTML =
    '•• ' + state.zone + ' · ' + count + ' ici ▾<span id="zone-notif">' + count + '</span>';
}
function setMini(id, v) {
  const el = document.getElementById(id);
  el.querySelector('.v').textContent = Math.round(v);
  el.querySelector('.mini-fill').style.width = clamp(v, 0, 100) + '%';
}

window.doHomeAction = function(action) {
  if (action === 'dormir') { state.energie = 100; toast('🛏️ Énergie max'); }
  if (action === 'douche') { state.joie = clamp(state.joie + 35, 0, 100); toast('🚿 +35 joie'); }
  if (action === 'cuisiner') { state.faim = clamp(state.faim + 55, 0, 100); toast('🍲 +55 faim'); }
  if (action === 'tv') { state.joie = clamp(state.joie + 25, 0, 100); toast('📺 +25 joie'); }
  closeModals(); refreshHud();
};

window.phoneAction = function(action) {
  const isBoss = AVATAR_UI.trait === 'bosseur';
  const isSocial = AVATAR_UI.trait === 'social';
  if (action === 'garba') {
    if (isSocial) { state.faim = clamp(state.faim + 45, 0, 100); toast('🍛 Garba offert'); closeModals(); refreshHud(); return; }
    if (state.money < 500) return toast('❌ Pas assez de FCFA');
    state.money -= 500; state.faim = clamp(state.faim + 45, 0, 100);
    toast('🍛 Garba livré : +45 faim');
  }
  if (action === 'alloco') {
    if (state.money < 1000) return toast('❌ Pas assez de FCFA');
    state.money -= 1000; state.faim = clamp(state.faim + 35, 0, 100);
    toast('🍌 Alloco livré');
  }
  if (action === 'job') {
    const gain = isBoss ? 3750 : 2500;
    state.money += gain; state.energie = clamp(state.energie - 25, 0, 100);
    toast('💼 +' + fmt(gain) + ' F');
  }
  if (action === 'music') {
    const joy = AVATAR_UI.trait === 'fetard' ? 45 : 30;
    state.joie = clamp(state.joie + joy, 0, 100);
    toast('🎵 +' + joy + ' joie');
  }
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
  btn.innerHTML = '📍 ' + z.name + '<small>' + z.desc + '</small>';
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
  toast(state.driving ? '🚗 En voiture' : '🚶 À pied');
});

document.getElementById('drink-btn').addEventListener('click', () => {
  if (state.money < 200) return toast('❌ Il faut 200 F');
  state.money -= 200;
  state.faim = clamp(state.faim + 12, 0, 100);
  state.energie = clamp(state.energie + 15, 0, 100);
  toast('🥤 +15 énergie'); refreshHud();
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
  zone.addEventListener('touchstart', e => { e.preventDefault(); center(); const t = e.changedTouches[0]; state.joy.active = true; state.joy.id = t.identifier; move(t.clientX, t.clientY); }, { passive: false });
  zone.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === state.joy.id) move(t.clientX, t.clientY); }, { passive: false });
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
  if (z > 40 && z < 220) return 'Lagune Ébrié';
  if (z >= 220) return 'Port-Bouët';
  if (z < -60) return 'Plateau';
  if (x > 60) return 'Cocody';
  if (x < -60) return 'Yopougon';
  return 'Toits Rouges';
}

function updateGame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // Animation eau
  laguneMat.normalMap.offset.x += dt * 0.02;
  laguneMat.normalMap.offset.y += dt * 0.015;
  oceanMat.normalMap.offset.x += dt * 0.03;
  oceanMat.normalMap.offset.y += dt * 0.025;

  // Mode créateur
  if (state.creating) {
    if (state.previewAvatar) {
      state.previewAvatar.rotation.y += dt * 0.45;
      animateAvatar(state.previewAvatar, false, now * 0.002);
    }
    camera.fov = 42;
    camera.position.set(0, 1.45, 2.85);
    camera.lookAt(0, 1.15, 0);
    camera.updateProjectionMatrix();
    renderPass.scene = creatorScene;
    renderPass.camera = camera;
    composer.render();
    requestAnimationFrame(updateGame);
    return;
  }

  if (state.me) {
    const isGourmet = AVATAR_UI.trait === 'gourmet';
    const isSport = AVATAR_UI.trait === 'sportif';
    const isFetard = AVATAR_UI.trait === 'fetard';
    state.faim = Math.max(0, state.faim - (isGourmet ? 0.24 : 0.45) * dt);
    state.energie = Math.max(0, state.energie - (isSport ? 0.12 : 0.25) * dt);
    state.joie = Math.max(0, state.joie - (isFetard ? 0.08 : 0.18) * dt);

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
      const baseSpeed = state.driving ? 15.5 : (isSport ? 7.8 : 6.2);
      const speed = baseSpeed * (state.energie < 15 ? 0.55 : 1);
      state.me.x = clamp(state.me.x + ix * speed * dt, -190, 190);
      state.me.z = clamp(state.me.z + iz * speed * dt, -180, 300);
      state.me.rot = Math.atan2(ix, iz);
      walkPhase += dt * (state.driving ? 14 : 9.5);
    } else {
      walkPhase += dt * 2;
    }

    if (state.me.mesh) {
      state.me.mesh.position.set(state.me.x, state.driving ? 0.08 : 0, state.me.z);
      state.me.mesh.rotation.y = state.me.rot;
      state.me.mesh.userData.car.visible = state.driving;
      state.me.mesh.userData.body.visible = !state.driving;
      state.me.mesh.userData.leftLeg.visible = !state.driving;
      state.me.mesh.userData.rightLeg.visible = !state.driving;
      animateAvatar(state.me.mesh, moving, walkPhase);
    }

    state.zone = detectZone(state.me.x, state.me.z);

    for (const p of Object.values(state.players)) {
      if (p.id === myId || !p.mesh) continue;
      const prevX = p.prevX ?? p.x, prevZ = p.prevZ ?? p.z;
      const movedR = Math.hypot(p.x - prevX, p.z - prevZ) > 0.015;
      p.prevX = p.x; p.prevZ = p.z;
      p.mesh.position.set(p.x, p.car ? 0.08 : 0, p.z);
      p.mesh.rotation.y = p.rot || 0;
      p.mesh.userData.car.visible = !!p.car;
      p.mesh.userData.body.visible = !p.car;
      p.mesh.userData.leftLeg.visible = !p.car;
      p.mesh.userData.rightLeg.visible = !p.car;
      animateAvatar(p.mesh, movedR, now * 0.006);
    }

    // Caméra 3e personne
    camera.fov = 55;
    const camDist = 7.8, camHeight = 4.2;
    const dxC = state.me.x - Math.sin(state.me.rot) * camDist;
    const dzC = state.me.z - Math.cos(state.me.rot) * camDist;
    camera.position.x += (dxC - camera.position.x) * Math.min(1, dt * 4.5);
    camera.position.z += (dzC - camera.position.z) * Math.min(1, dt * 4.5);
    camera.position.y += (camHeight - camera.position.y) * Math.min(1, dt * 4.5);
    camera.lookAt(state.me.x, 1.45, state.me.z);
    camera.updateProjectionMatrix();
    fillLight.position.set(state.me.x + 30, 18, state.me.z + 40);

    if (socket && now - lastNet > 60) {
      lastNet = now;
      socket.emit('move', { x: state.me.x, z: state.me.z, rot: state.me.rot, commune: state.zone, car: state.driving });
    }
    refreshHud();
  }

  composer.render();
  requestAnimationFrame(updateGame);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  fxaa.material.uniforms['resolution'].value.set(
    1 / window.innerWidth, 1 / window.innerHeight
  );
});

// Init créateur
buildCreatorUI();
rebuildPreview();

document.getElementById('play-btn').addEventListener('click', () => {
  const name = (document.getElementById('name-input').value || '').trim() || 'Yao';
  startGame(name, Object.assign({}, AVATAR_UI), AVATAR_UI.trait);
});

requestAnimationFrame(updateGame);
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url.startsWith('/?') || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML);
  } else { res.writeHead(404); res.end(); }
});

const io = new Server(server, { cors: { origin: '*' } });
const players = new Map();
const SHIRTS = ['#1e5aa8', '#e91e63', '#00bcd4', '#ff9800', '#8bc34a', '#9c27b0', '#ff5722', '#009688'];

io.on('connection', (socket) => {
  socket.on('join', (data) => {
    const player = {
      id: socket.id,
      name: (data.name || 'Habitant').slice(0, 16),
      color: SHIRTS[players.size % SHIRTS.length],
      appearance: data.appearance || { skin:'#5c3824', face:'carre', hair:'fade', beard:'goatee', outfit:'chemise' },
      trait: data.trait || 'fetard',
      x: 0, z: 4, rot: 0, commune: 'Toits Rouges', car: false
    };
    players.set(socket.id, player);
    socket.emit('init', { id: socket.id, players: [...players.values()] });
    socket.broadcast.emit('playerJoined', player);
  });
  socket.on('move', (pos) => {
    const p = players.get(socket.id); if (!p) return;
    p.x = pos.x; p.z = pos.z; p.rot = pos.rot; p.commune = pos.commune; p.car = pos.car;
    socket.broadcast.emit('playerMoved', { id: socket.id, x: p.x, z: p.z, rot: p.rot, commune: p.commune, car: p.car });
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
  console.log('🌍 Abidjan Life 3D — GTA-style — port ' + PORT);
});