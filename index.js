const http = require('http');
const { Server } = require('socket.io');

const HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>Abidjan Life 3D</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; -webkit-tap-highlight-color:transparent; user-select:none; -webkit-user-select:none; }
  html, body { width:100%; height:100%; overflow:hidden; background:#070a14;
    font-family:'Segoe UI', system-ui, -apple-system, sans-serif; color:#fff; touch-action:none; }
  canvas#scene { display:block; position:fixed; inset:0; width:100%; height:100%; z-index:1; }
  canvas#preview2d { display:block; position:fixed; inset:0; width:100%; height:100%; z-index:2; }

  #hud { position:fixed; inset:0; pointer-events:none; z-index:10; display:none; }
  #hud.visible { display:block; }

  #topbar { position:absolute; top:env(safe-area-inset-top, 10px); left:0; right:0;
    display:flex; align-items:center; gap:8px; padding:8px 12px;
    background:rgba(10,8,18,.62); backdrop-filter:blur(10px);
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
  #zone-pill { position:relative; background:rgba(10,8,18,.68); backdrop-filter:blur(10px);
    border:1px solid rgba(255,255,255,.14); border-radius:999px;
    padding:8px 18px; font-size:13px; font-weight:700; white-space:nowrap;
    display:flex; align-items:center; gap:6px; cursor:pointer; }
  #zone-notif { position:absolute; top:-8px; right:-6px; width:22px; height:22px; border-radius:50%;
    background:#e53e3e; color:#fff; font-size:11px; font-weight:800;
    display:flex; align-items:center; justify-content:center; border:2px solid #0a0812; }
  #stats-mini { position:absolute; top:calc(env(safe-area-inset-top, 10px) + 106px); left:12px;
    background:rgba(10,8,18,.58); backdrop-filter:blur(8px);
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
    height:74px; background:rgba(10,8,18,.85); backdrop-filter:blur(12px);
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

  #creator-screen { position:fixed; inset:0; z-index:20;
    display:flex; flex-direction:column; justify-content:flex-end; pointer-events:none; }
  #creator-header { position:absolute; top:0; left:0; right:0; z-index:25;
    padding:calc(env(safe-area-inset-top, 10px) + 8px) 14px 8px;
    display:flex; justify-content:space-between; align-items:center;
    background:linear-gradient(180deg, rgba(7,10,20,.92) 0%, rgba(7,10,20,0) 100%);
    pointer-events:auto; }
  #creator-header h1 { font-size:18px; font-weight:900; letter-spacing:-0.3px; }
  #creator-header h1 span { color:#f6c445; }
  #step-badge { background:#f6c445; color:#161006; font-size:12px; font-weight:900;
    padding:5px 12px; border-radius:999px; }
  #preview-name { position:absolute; top:calc(env(safe-area-inset-top, 10px) + 44px); left:50%;
    transform:translateX(-50%); background:rgba(7,10,20,.82);
    border:1px solid rgba(246,196,69,.5); padding:4px 14px; border-radius:999px;
    font-size:12px; font-weight:700; color:#f6c445; z-index:25; white-space:nowrap; }

  #creator-card { position:relative; z-index:25; pointer-events:auto;
    background:#0f1322; border-top:1px solid rgba(255,255,255,.12);
    padding:10px 14px calc(env(safe-area-inset-bottom, 12px) + 10px);
    max-height:56vh; overflow-y:auto; border-radius:24px 24px 0 0;
    box-shadow:0 -8px 30px rgba(0,0,0,.55); }
  #creator-card::-webkit-scrollbar { width:4px; }
  #creator-card::-webkit-scrollbar-thumb { background:rgba(255,255,255,.22); border-radius:4px; }

  #steps-track { display:flex; gap:6px; margin-bottom:10px; }
  .step-pill { flex:1; text-align:center; font-size:10px; font-weight:700;
    padding:5px 4px; border-radius:8px; background:rgba(255,255,255,.06);
    color:rgba(255,255,255,.55); border:1px solid rgba(255,255,255,.08); }
  .step-pill.active { background:rgba(246,196,69,.22); color:#f6c445; border-color:#f6c445; }
  .step-pill.done { background:rgba(66,230,149,.18); color:#42e695; border-color:rgba(66,230,149,.4); }

  .wizard-step { display:none; }
  .wizard-step.active { display:block; }
  .wiz-section { margin-bottom:12px; }
  .wiz-title { font-size:11px; font-weight:800; color:#f6c445; text-transform:uppercase;
    letter-spacing:.5px; margin-bottom:6px; }
  #pseudo-input { width:100%; padding:11px 14px; border-radius:12px;
    border:1px solid rgba(255,255,255,.22); background:rgba(255,255,255,.07);
    color:#fff; font-size:15px; outline:none; margin-bottom:10px; }
  #pseudo-input:focus { border-color:#f6c445; }

  .chips { display:flex; gap:7px; flex-wrap:wrap; }
  .chip { padding:8px 12px; border-radius:999px; font-size:12px; font-weight:700;
    background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.16);
    color:#e8eefc; cursor:pointer; white-space:nowrap; }
  .chip.active { background:#f6c445; color:#161006; border-color:#f6c445; }

  .swatches { display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
  .swatch-wrap { display:flex; flex-direction:column; align-items:center; gap:4px; cursor:pointer; }
  .swatch { width:36px; height:36px; border-radius:50%; border:3px solid rgba(255,255,255,.25); }
  .swatch.active { border-color:#f6c445; transform:scale(1.1); box-shadow:0 0 10px rgba(246,196,69,.65); }
  .swatch-wrap span { font-size:9px; opacity:.75; }

  .preset-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px; }
  .preset-card { background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.14);
    border-radius:12px; padding:9px 10px; text-align:left; color:#fff; cursor:pointer; }
  .preset-card.active { background:rgba(246,196,69,.2); border-color:#f6c445; }
  .preset-card b { font-size:12px; display:block; }
  .preset-card small { font-size:10px; opacity:.72; }

  .trait-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .trait-card { background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.14);
    border-radius:12px; padding:9px 10px; text-align:left; color:#fff; cursor:pointer; }
  .trait-card.active { background:rgba(246,196,69,.22); border-color:#f6c445; }
  .trait-card b { font-size:12px; display:block; }
  .trait-card small { font-size:10px; opacity:.75; display:block; margin-top:2px; line-height:1.25; }

  #summary-box { background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.12);
    border-radius:12px; padding:10px 12px; font-size:12px; line-height:1.5;
    margin-bottom:10px; color:#dfe6f5; }
  #summary-box b { color:#f6c445; }

  #wizard-nav { display:flex; gap:10px; margin-top:10px; }
  .wiz-btn { flex:1; padding:13px 16px; border-radius:14px; border:none;
    font-size:15px; font-weight:900; cursor:pointer; }
  #btn-prev { background:rgba(255,255,255,.1); color:#fff; }
  #btn-next { background:linear-gradient(135deg,#f6c445,#e69b1c); color:#161006; }
  #btn-prev:disabled { opacity:.35; }

  #fatal-error { display:none; position:fixed; top:0; left:0; right:0; z-index:999;
    background:#b71c1c; color:#fff; padding:8px 12px; font-size:11px; font-weight:700; text-align:center; }
</style>
</head>
<body>
<div id="fatal-error"></div>
<canvas id="scene"></canvas>
<canvas id="preview2d"></canvas>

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
    <div id="trait-badge">🕺 Fêtard Yopougon</div>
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

<div id="creator-screen">
  <div id="creator-header">
    <h1>Créer ton <span>Ivoirien(ne)</span></h1>
    <div id="step-badge">Étape 1/4</div>
  </div>
  <div id="preview-name">Yao · Homme ivoirien</div>
  <div id="creator-card">
    <div id="steps-track">
      <div class="step-pill active" id="pill-1">1. Visage</div>
      <div class="step-pill" id="pill-2">2. Coiffure</div>
      <div class="step-pill" id="pill-3">3. Tenue</div>
      <div class="step-pill" id="pill-4">4. Personnalité</div>
    </div>

    <div class="wizard-step active" id="step-1">
      <div class="wiz-section">
        <div class="wiz-title">👤 Pseudo & Type de personne</div>
        <input id="pseudo-input" placeholder="Ton pseudo (ex: Yao)" maxlength="14" value="Yao">
        <div class="preset-grid" id="preset-grid"></div>
      </div>
      <div class="wiz-section">
        <div class="wiz-title">🎨 Teint de peau</div>
        <div class="swatches" id="skin-swatches"></div>
      </div>
      <div class="wiz-section">
        <div class="wiz-title">👤 Forme du visage</div>
        <div class="chips" id="face-chips"></div>
      </div>
    </div>

    <div class="wizard-step" id="step-2">
      <div class="wiz-section">
        <div class="wiz-title">💈 Coiffure africaine</div>
        <div class="chips" id="hair-chips"></div>
      </div>
      <div class="wiz-section">
        <div class="wiz-title">🧔 Barbe & moustache</div>
        <div class="chips" id="beard-chips"></div>
      </div>
    </div>

    <div class="wizard-step" id="step-3">
      <div class="wiz-section">
        <div class="wiz-title">👕 Tenue</div>
        <div class="chips" id="outfit-chips"></div>
      </div>
    </div>

    <div class="wizard-step" id="step-4">
      <div class="wiz-section">
        <div class="wiz-title">🧠 Personnalité (style Sims)</div>
        <div class="trait-grid" id="trait-grid"></div>
      </div>
      <div class="wiz-section">
        <div class="wiz-title">📋 Récapitulatif</div>
        <div id="summary-box"></div>
      </div>
    </div>

    <div id="wizard-nav">
      <button class="wiz-btn" id="btn-prev" disabled>← Précédent</button>
      <button class="wiz-btn" id="btn-next">Suivant →</button>
    </div>
  </div>
</div>

<script src="/socket.io/socket.io.js"></script>
<script>
function showFatalError(msg) {
  var el = document.getElementById('fatal-error');
  if (!el) return;
  el.textContent = '⚠ ' + msg;
  el.style.display = 'block';
}

var SKIN_TONES = [
  { id:'ebene',  hex:'#3b2219', name:'Ébène' },
  { id:'fonce',  hex:'#5c3824', name:'Foncé' },
  { id:'ivoire', hex:'#7a4b2a', name:'Ivoirien' },
  { id:'clair',  hex:'#96613b', name:'Caramel' },
  { id:'dore',   hex:'#b17a4f', name:'Doré' }
];
var FACE_SHAPES = [
  { id:'carre', label:'Carré / Macho' },
  { id:'fin',   label:'Fin / Anguleux' },
  { id:'rond',  label:'Arrondi / Sympa' },
  { id:'jeune', label:'Jeune / Dynamique' }
];
var HAIR_STYLES = [
  { id:'fade',   label:'Dégradé coiffé' },
  { id:'afro',   label:'Afro 3D' },
  { id:'dreads', label:'Tresses / Dreads' },
  { id:'bald',   label:'Rasé / Buzz' }
];
var BEARD_STYLES = [
  { id:'none',   label:'Rasé' },
  { id:'goatee', label:'Bouc / Moustache' },
  { id:'full',   label:'Barbe fournie' }
];
var OUTFITS = [
  { id:'chemise',   label:'Chemise bleue' },
  { id:'boubou',    label:'Boubou Wax' },
  { id:'wax',       label:'Chemise Pagne' },
  { id:'costume',   label:'Costume Plateau' },
  { id:'elephants', label:'Maillot Éléphants' },
  { id:'street',    label:'Streetwear' }
];
var TRAITS = [
  { id:'fetard',  emoji:'🕺', name:'Fêtard Yopougon', desc:'+joie doublée au maquis' },
  { id:'bosseur', emoji:'💼', name:'Requin du Plateau', desc:'+50% FCFA au travail' },
  { id:'gourmet', emoji:'🍛', name:'Roi du Garba', desc:'Faim baisse moins vite' },
  { id:'sportif', emoji:'🏃', name:'Sprinteur Abobo', desc:'+25% vitesse' },
  { id:'social',  emoji:'🤝', name:'Ambassadeur Cocody', desc:'Bonus sociaux' },
  { id:'boss',    emoji:'😎', name:'Choco Marcory', desc:'Style assuré' }
];
var PRESETS = [
  { id:'classique', name:'Homme ivoirien', desc:'Chemise bleue, dégradé', skin:'#5c3824', face:'carre', hair:'fade', beard:'goatee', outfit:'chemise' },
  { id:'dandy',     name:'Dandy de Cocody', desc:'Pagne wax, visage fin', skin:'#7a4b2a', face:'fin', hair:'fade', beard:'goatee', outfit:'wax' },
  { id:'yop',       name:'Jeune de Yop', desc:'Dreads, streetwear', skin:'#3b2219', face:'jeune', hair:'dreads', beard:'none', outfit:'street' },
  { id:'plateau',   name:'Boss du Plateau', desc:'Costume, barbe fournie', skin:'#5c3824', face:'carre', hair:'bald', beard:'full', outfit:'costume' },
  { id:'elephants', name:'Supporter Éléphants', desc:'Maillot CI, afro', skin:'#5c3824', face:'rond', hair:'afro', beard:'none', outfit:'elephants' },
  { id:'boubou',    name:'Notable en Boubou', desc:'Grand boubou wax', skin:'#7a4b2a', face:'carre', hair:'bald', beard:'full', outfit:'boubou' }
];

var AVATAR_UI = { name:'Yao', persona:'classique', skin:'#5c3824', face:'carre', hair:'fade', beard:'goatee', outfit:'chemise', trait:'fetard' };

var currentStep = 1;
var use3D = false;
var gameStarted = false;
var myId = null;
var socket = null;
var renderer3D = null, scene3D = null, camera3D = null;
var sun3D = null, fill3D = null, laguneMat3D = null, oceanMat3D = null;

var state = {
  me: null, players: {}, keys: {},
  joy: { active:false, id:null, dx:0, dy:0, radius:50, cx:0, cy:0 },
  money: 5000, faim: 100, energie: 100, joie: 100,
  driving: false, zone: 'Toits Rouges'
};

var ZONES = [
  { name:'Toits Rouges', x:0,    z:0,    desc:'Quartier résidentiel' },
  { name:'Plateau',      x:0,    z:-100, desc:'Tours & affaires' },
  { name:'Cocody',       x:95,   z:10,   desc:'Villas & piscines' },
  { name:'Yopougon',     x:-95,  z:5,    desc:'Maquis & ambiance' },
  { name:'Port-Bouët',   x:20,   z:240,  desc:'Plage & océan' },
  { name:'Lagune Ébrié', x:0,    z:120,  desc:'Baie réfléchissante' },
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

// ============================================================
//  APERÇU 2D EN DIRECT DU PERSONNAGE (TOUJOURS FONCTIONNEL)
// ============================================================
var pvCanvas = document.getElementById('preview2d');
var pv = pvCanvas.getContext('2d');

function resizePreview() {
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  pvCanvas.width = Math.round(window.innerWidth * dpr);
  pvCanvas.height = Math.round(window.innerHeight * dpr);
  pv.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function rrDraw(ctx, x, y, w, h, r) {
  if (r > w / 2) r = w / 2;
  if (r > h / 2) r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

function outfitPalette(outfit) {
  if (outfit === 'boubou') return { top:'#e6951a', alt:'#1e88e5', acc:'#fdd835', pants:'#14171f', shoe:'#0a0a0c', short:false };
  if (outfit === 'wax') return { top:'#c2185b', alt:'#fdd835', acc:'#00897b', pants:'#1e2a40', shoe:'#e8ebef', short:false };
  if (outfit === 'costume') return { top:'#1c2433', alt:'#ffffff', acc:'#c62828', pants:'#14171f', shoe:'#0a0a0c', short:false };
  if (outfit === 'elephants') return { top:'#f77f00', alt:'#ffffff', acc:'#009e60', pants:'#14171f', shoe:'#e8ebef', short:true };
  if (outfit === 'street') return { top:'#eceff1', alt:'#546e7a', acc:'#111111', pants:'#1e2a40', shoe:'#e8ebef', short:true };
  return { top:'#1e5aa8', alt:'#ffffff', acc:'#0d3c78', pants:'#14171f', shoe:'#0a0a0c', short:false };
}

function drawPortrait(now) {
  var w = window.innerWidth, h = window.innerHeight;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  pv.setTransform(dpr, 0, 0, dpr, 0, 0);
  pv.clearRect(0, 0, w, h);

  var bg = pv.createRadialGradient(w * 0.5, h * 0.26, 20, w * 0.5, h * 0.3, Math.max(w, h) * 0.75);
  bg.addColorStop(0, '#4a283a');
  bg.addColorStop(0.45, '#221226');
  bg.addColorStop(1, '#07040c');
  pv.fillStyle = bg;
  pv.fillRect(0, 0, w, h);

  for (var i = 0; i < 14; i++) {
    var bx = ((i * 97 + 40) % 100) / 100 * w;
    var by = (6 + (i * 53) % 42) / 100 * h;
    var br = 14 + (i % 5) * 9;
    var gr = pv.createRadialGradient(bx, by, 0, bx, by, br);
    gr.addColorStop(0, 'rgba(255,190,110,0.15)');
    gr.addColorStop(1, 'rgba(255,190,110,0)');
    pv.fillStyle = gr;
    pv.fillRect(bx - br, by - br, br * 2, br * 2);
  }

  var halo = pv.createRadialGradient(w * 0.5, h * 0.27, 30, w * 0.5, h * 0.27, Math.min(w, h) * 0.42);
  halo.addColorStop(0, 'rgba(246,196,69,0.20)');
  halo.addColorStop(1, 'rgba(246,196,69,0)');
  pv.fillStyle = halo;
  pv.fillRect(0, 0, w, h);

  var cx = w * 0.5;
  var scale = Math.min(w / 330, (h * 0.38) / 400);
  var bob = Math.sin((now || 0) * 0.0022) * 2.5;

  pv.save();
  pv.translate(cx, h * 0.27 + bob);
  pv.scale(scale, scale);

  var skin = AVATAR_UI.skin;
  var pal = outfitPalette(AVATAR_UI.outfit);

  pv.fillStyle = 'rgba(0,0,0,0.45)';
  pv.beginPath();
  pv.ellipse(0, 182, 74, 15, 0, 0, Math.PI * 2);
  pv.fill();

  // jambes
  pv.fillStyle = pal.pants;
  rrDraw(pv, -34, 62, 30, 104, 12);
  rrDraw(pv, 4, 62, 30, 104, 12);
  pv.fillStyle = pal.shoe;
  rrDraw(pv, -40, 158, 42, 24, 10);
  rrDraw(pv, -2, 158, 42, 24, 10);

  // bras
  pv.fillStyle = pal.short ? skin : pal.top;
  rrDraw(pv, -74, -32, 26, 96, 12);
  rrDraw(pv, 48, -32, 26, 96, 12);
  pv.fillStyle = skin;
  pv.beginPath(); pv.arc(-61, 68, 13, 0, Math.PI * 2); pv.fill();
  pv.beginPath(); pv.arc(61, 68, 13, 0, Math.PI * 2); pv.fill();

  // torse
  pv.fillStyle = pal.top;
  pv.beginPath();
  pv.moveTo(-48, -42);
  pv.quadraticCurveTo(0, -58, 48, -42);
  pv.lineTo(42, 66);
  pv.lineTo(-42, 66);
  pv.closePath();
  pv.fill();

  if (AVATAR_UI.outfit === 'chemise') {
    pv.strokeStyle = 'rgba(255,255,255,0.4)'; pv.lineWidth = 2;
    pv.beginPath(); pv.moveTo(0, -40); pv.lineTo(0, 64); pv.stroke();
    pv.fillStyle = 'rgba(255,255,255,0.55)';
    for (var by2 = -20; by2 <= 50; by2 += 18) { pv.beginPath(); pv.arc(0, by2, 2.4, 0, Math.PI * 2); pv.fill(); }
    pv.fillStyle = '#153f78';
    pv.beginPath(); pv.moveTo(-16, -46); pv.lineTo(0, -26); pv.lineTo(16, -46); pv.closePath(); pv.fill();
  } else if (AVATAR_UI.outfit === 'boubou') {
    pv.strokeStyle = pal.alt; pv.lineWidth = 5;
    for (var gx = -36; gx <= 36; gx += 18) { pv.beginPath(); pv.moveTo(gx, -38); pv.lineTo(gx, 64); pv.stroke(); }
    pv.fillStyle = pal.acc;
    for (var gx2 = -27; gx2 <= 27; gx2 += 18)
      for (var gy = -20; gy <= 56; gy += 20) { pv.beginPath(); pv.arc(gx2, gy, 4, 0, Math.PI * 2); pv.fill(); }
  } else if (AVATAR_UI.outfit === 'wax') {
    pv.strokeStyle = pal.alt; pv.lineWidth = 4;
    for (var wx = -30; wx <= 30; wx += 15) { pv.beginPath(); pv.moveTo(wx, -40); pv.lineTo(wx, 64); pv.stroke(); }
  } else if (AVATAR_UI.outfit === 'costume') {
    pv.fillStyle = pal.alt;
    pv.beginPath(); pv.moveTo(-15, -44); pv.lineTo(0, -8); pv.lineTo(15, -44); pv.closePath(); pv.fill();
    pv.fillStyle = pal.acc;
    pv.beginPath(); pv.moveTo(-5, -34); pv.lineTo(5, -34); pv.lineTo(7, 10); pv.lineTo(0, 18); pv.lineTo(-7, 10); pv.closePath(); pv.fill();
  } else if (AVATAR_UI.outfit === 'elephants') {
    pv.fillStyle = pal.alt; pv.fillRect(-42, -12, 84, 12);
    pv.fillStyle = pal.acc; pv.fillRect(-42, 0, 84, 6);
  } else if (AVATAR_UI.outfit === 'street') {
    pv.fillStyle = pal.alt;
    pv.beginPath(); pv.arc(0, 10, 15, 0, Math.PI * 2); pv.fill();
    pv.fillStyle = pal.acc;
    pv.beginPath(); pv.arc(0, 10, 8, 0, Math.PI * 2); pv.fill();
  }

  // cou
  pv.fillStyle = skin;
  rrDraw(pv, -12, -64, 24, 28, 8);

  // tête
  pv.save();
  pv.translate(0, -112);
  var fs = AVATAR_UI.face;
  var sx = fs === 'carre' ? 1.04 : fs === 'fin' ? 0.92 : fs === 'rond' ? 1.08 : 0.98;
  var sy = fs === 'carre' ? 1.06 : fs === 'fin' ? 1.08 : fs === 'rond' ? 0.98 : 1.03;

  pv.fillStyle = skin;
  pv.beginPath(); pv.ellipse(-52 * sx, 4, 9, 16, 0, 0, Math.PI * 2); pv.fill();
  pv.beginPath(); pv.ellipse(52 * sx, 4, 9, 16, 0, 0, Math.PI * 2); pv.fill();

  pv.fillStyle = skin;
  pv.beginPath(); pv.ellipse(0, 0, 46 * sx, 58 * sy, 0, 0, Math.PI * 2); pv.fill();
  var shade = pv.createRadialGradient(-16, -20, 6, 0, 0, 74);
  shade.addColorStop(0, 'rgba(255,255,255,0.10)');
  shade.addColorStop(1, 'rgba(0,0,0,0.30)');
  pv.fillStyle = shade;
  pv.beginPath(); pv.ellipse(0, 0, 46 * sx, 58 * sy, 0, 0, Math.PI * 2); pv.fill();

  pv.fillStyle = skin;
  pv.beginPath();
  pv.moveTo(-34 * sx, 10);
  pv.quadraticCurveTo(-34 * sx, 58 * sy, 0, 58 * sy);
  pv.quadraticCurveTo(34 * sx, 58 * sy, 34 * sx, 10);
  pv.closePath();
  pv.fill();

  pv.fillStyle = '#0e0d0c';
  var hair = AVATAR_UI.hair;
  if (hair === 'fade') {
    pv.beginPath(); pv.ellipse(0, -34, 44 * sx, 28, 0, Math.PI, 0); pv.fill();
    pv.fillRect(-44 * sx, -34, 88 * sx, 14);
  } else if (hair === 'afro') {
    pv.beginPath(); pv.arc(0, -30, 56, 0, Math.PI * 2); pv.fill();
    pv.fillStyle = skin;
    pv.beginPath(); pv.ellipse(0, 2, 40 * sx, 50 * sy, 0, 0, Math.PI * 2); pv.fill();
    pv.fillStyle = shade;
    pv.beginPath(); pv.ellipse(0, 0, 40 * sx, 50 * sy, 0, 0, Math.PI * 2); pv.fill();
  } else if (hair === 'dreads') {
    pv.beginPath(); pv.ellipse(0, -32, 46 * sx, 26, 0, Math.PI, 0); pv.fill();
    for (var dx = -40; dx <= 40; dx += 13) {
      pv.fillRect(dx - 3.5, -38, 7, 34 + ((dx + 44) % 3) * 8);
    }
  } else {
    pv.beginPath(); pv.ellipse(0, -36, 42 * sx, 20, 0, Math.PI, 0); pv.fill();
  }

  pv.strokeStyle = '#0e0d0c'; pv.lineWidth = 4.5; pv.lineCap = 'round';
  pv.beginPath(); pv.moveTo(-27, -14); pv.lineTo(-9, -17); pv.stroke();
  pv.beginPath(); pv.moveTo(9, -17); pv.lineTo(27, -14); pv.stroke();

  pv.fillStyle = '#f7f7f7';
  pv.beginPath(); pv.ellipse(-18, -4, 9.5, 6, 0, 0, Math.PI * 2); pv.fill();
  pv.beginPath(); pv.ellipse(18, -4, 9.5, 6, 0, 0, Math.PI * 2); pv.fill();
  pv.fillStyle = '#1a120d';
  pv.beginPath(); pv.arc(-17, -4, 4.4, 0, Math.PI * 2); pv.fill();
  pv.beginPath(); pv.arc(17, -4, 4.4, 0, Math.PI * 2); pv.fill();
  pv.fillStyle = '#fff';
  pv.beginPath(); pv.arc(-19, -6, 1.6, 0, Math.PI * 2); pv.fill();
  pv.beginPath(); pv.arc(15, -6, 1.6, 0, Math.PI * 2); pv.fill();

  pv.fillStyle = 'rgba(0,0,0,0.20)';
  pv.beginPath(); pv.ellipse(0, 18, 14, 8, 0, 0, Math.PI * 2); pv.fill();
  pv.fillStyle = skin;
  pv.beginPath();
  pv.moveTo(-5, -4); pv.lineTo(-12, 14);
  pv.quadraticCurveTo(0, 23, 12, 14);
  pv.lineTo(5, -4); pv.closePath(); pv.fill();
  pv.fillStyle = 'rgba(0,0,0,0.45)';
  pv.beginPath(); pv.ellipse(-6, 16, 3, 2, 0, 0, Math.PI * 2); pv.fill();
  pv.beginPath(); pv.ellipse(6, 16, 3, 2, 0, 0, Math.PI * 2); pv.fill();

  pv.fillStyle = '#4a2a21';
  pv.beginPath(); pv.ellipse(0, 31, 15, 5.5, 0, 0, Math.PI * 2); pv.fill();
  pv.fillStyle = '#5c352a';
  pv.beginPath(); pv.ellipse(0, 36, 13, 5.5, 0, 0, Math.PI * 2); pv.fill();

  if (AVATAR_UI.beard === 'goatee') {
    pv.fillStyle = '#0e0d0c';
    pv.beginPath(); pv.ellipse(0, 52, 14, 11, 0, 0, Math.PI * 2); pv.fill();
    pv.fillRect(-13, 24, 26, 4.5);
  } else if (AVATAR_UI.beard === 'full') {
    pv.fillStyle = '#0e0d0c';
    pv.beginPath(); pv.ellipse(0, 26, 36 * sx, 34, 0, 0, Math.PI); pv.fill();
    pv.fillStyle = skin;
    pv.beginPath(); pv.ellipse(0, 27, 17, 10, 0, 0, Math.PI * 2); pv.fill();
    pv.fillStyle = '#4a2a21';
    pv.beginPath(); pv.ellipse(0, 33, 12, 4.5, 0, 0, Math.PI * 2); pv.fill();
  }
  pv.restore();
  pv.restore();
}

// ============================================================
//  UI CRÉATEUR
// ============================================================
function refreshCreatorUI() {
  document.getElementById('step-badge').textContent = 'Étape ' + currentStep + '/4';
  for (var i = 1; i <= 4; i++) {
    var pill = document.getElementById('pill-' + i);
    var step = document.getElementById('step-' + i);
    if (pill) {
      pill.classList.remove('active', 'done');
      if (i === currentStep) pill.classList.add('active');
      else if (i < currentStep) pill.classList.add('done');
    }
    if (step) step.classList.toggle('active', i === currentStep);
  }
  document.getElementById('btn-prev').disabled = (currentStep === 1);
  document.getElementById('btn-next').textContent = (currentStep === 4) ? '🚀 Entrer dans Abidjan' : 'Suivant →';

  AVATAR_UI.name = (document.getElementById('pseudo-input').value || '').trim() || 'Yao';
  var presetObj = PRESETS.find(function(p) { return p.id === AVATAR_UI.persona; }) || PRESETS[0];
  document.getElementById('preview-name').textContent = AVATAR_UI.name + ' · ' + presetObj.name;

  var pg = document.getElementById('preset-grid');
  pg.innerHTML = '';
  PRESETS.forEach(function(pr) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'preset-card' + (AVATAR_UI.persona === pr.id ? ' active' : '');
    b.innerHTML = '<b>' + pr.name + '</b><small>' + pr.desc + '</small>';
    b.addEventListener('click', function() {
      AVATAR_UI.persona = pr.id;
      AVATAR_UI.skin = pr.skin;
      AVATAR_UI.face = pr.face;
      AVATAR_UI.hair = pr.hair;
      AVATAR_UI.beard = pr.beard;
      AVATAR_UI.outfit = pr.outfit;
      refreshCreatorUI();
      drawPortrait(performance.now());
    });
    pg.appendChild(b);
  });

  var sw = document.getElementById('skin-swatches');
  sw.innerHTML = '';
  SKIN_TONES.forEach(function(s) {
    var wrap = document.createElement('div');
    wrap.className = 'swatch-wrap';
    var d = document.createElement('div');
    d.className = 'swatch' + (AVATAR_UI.skin === s.hex ? ' active' : '');
    d.style.background = s.hex;
    var lbl = document.createElement('span');
    lbl.textContent = s.name;
    wrap.appendChild(d);
    wrap.appendChild(lbl);
    wrap.addEventListener('click', function() {
      AVATAR_UI.skin = s.hex;
      refreshCreatorUI();
      drawPortrait(performance.now());
    });
    sw.appendChild(wrap);
  });

  function fillChips(id, list, current, onPick) {
    var wrap = document.getElementById(id);
    wrap.innerHTML = '';
    list.forEach(function(item) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (current === item.id ? ' active' : '');
      b.textContent = item.label;
      b.addEventListener('click', function() {
        onPick(item.id);
        refreshCreatorUI();
        drawPortrait(performance.now());
      });
      wrap.appendChild(b);
    });
  }
  fillChips('face-chips', FACE_SHAPES, AVATAR_UI.face, function(v) { AVATAR_UI.face = v; });
  fillChips('hair-chips', HAIR_STYLES, AVATAR_UI.hair, function(v) { AVATAR_UI.hair = v; });
  fillChips('beard-chips', BEARD_STYLES, AVATAR_UI.beard, function(v) { AVATAR_UI.beard = v; });
  fillChips('outfit-chips', OUTFITS, AVATAR_UI.outfit, function(v) { AVATAR_UI.outfit = v; });

  var tg = document.getElementById('trait-grid');
  tg.innerHTML = '';
  TRAITS.forEach(function(tr) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'trait-card' + (AVATAR_UI.trait === tr.id ? ' active' : '');
    b.innerHTML = '<b>' + tr.emoji + ' ' + tr.name + '</b><small>' + tr.desc + '</small>';
    b.addEventListener('click', function() {
      AVATAR_UI.trait = tr.id;
      refreshCreatorUI();
    });
    tg.appendChild(b);
  });

  var skinName = (SKIN_TONES.find(function(s){return s.hex === AVATAR_UI.skin;}) || {}).name || 'Ivoirien';
  var hairName = (HAIR_STYLES.find(function(h){return h.id === AVATAR_UI.hair;}) || {}).label || '';
  var beardName = (BEARD_STYLES.find(function(b){return b.id === AVATAR_UI.beard;}) || {}).label || '';
  var outfitName = (OUTFITS.find(function(o){return o.id === AVATAR_UI.outfit;}) || {}).label || '';
  var traitObj = TRAITS.find(function(t){return t.id === AVATAR_UI.trait;}) || TRAITS[0];
  document.getElementById('summary-box').innerHTML =
    '<b>' + AVATAR_UI.name + '</b> (' + presetObj.name + ')<br>' +
    'Teint : <b>' + skinName + '</b> · Coiffure : <b>' + hairName + '</b><br>' +
    'Barbe : <b>' + beardName + '</b> · Tenue : <b>' + outfitName + '</b><br>' +
    'Personnalité : <b>' + traitObj.emoji + ' ' + traitObj.name + '</b> — ' + traitObj.desc;
}

document.getElementById('pseudo-input').addEventListener('input', function() {
  refreshCreatorUI();
});
document.getElementById('btn-prev').addEventListener('click', function() {
  if (currentStep > 1) { currentStep--; refreshCreatorUI(); drawPortrait(performance.now()); }
});
document.getElementById('btn-next').addEventListener('click', function() {
  if (currentStep < 4) {
    currentStep++;
    refreshCreatorUI();
    drawPortrait(performance.now());
  } else {
    enterGame();
  }
});

// ============================================================
//  SOCKET / ENTRÉE JEU
// ============================================================
function enterGame() {
  if (gameStarted) return;
  gameStarted = true;
  document.getElementById('creator-screen').style.display = 'none';
  document.getElementById('preview2d').style.display = 'none';
  document.getElementById('hud').classList.add('visible');

  var tr = TRAITS.find(function(t) { return t.id === AVATAR_UI.trait; }) || TRAITS[0];
  document.getElementById('trait-badge').textContent = tr.emoji + ' ' + tr.name;
  if (AVATAR_UI.trait === 'bosseur') state.money = 7500;
  if (AVATAR_UI.trait === 'fetard') state.joie = 100;

  socket = io();
  socket.on('connect', function() {
    socket.emit('join', {
      name: AVATAR_UI.name,
      appearance: { skin: AVATAR_UI.skin, face: AVATAR_UI.face, hair: AVATAR_UI.hair, beard: AVATAR_UI.beard, outfit: AVATAR_UI.outfit },
      trait: AVATAR_UI.trait
    });
  });

  socket.on('init', function(data) {
    myId = data.id;
    state.players = {};
    data.players.forEach(function(p) {
      state.players[p.id] = p;
      if (p.id === myId) state.me = p;
    });
    attachMeshes();
    updateOnline();
    refreshHud();
  });

  socket.on('playerJoined', function(p) {
    state.players[p.id] = p;
    attachMeshes();
    toast('👋 ' + p.name + ' arrive à Abidjan');
    updateOnline();
  });

  socket.on('playerLeft', function(id) {
    var p = state.players[id];
    if (p && p.mesh && scene3D) scene3D.remove(p.mesh);
    delete state.players[id];
    updateOnline();
  });

  socket.on('playerMoved', function(d) {
    var p = state.players[d.id];
    if (!p) return;
    p.x = d.x; p.z = d.z; p.rot = d.rot; p.commune = d.commune; p.car = d.car;
  });

  socket.on('chat', function(d) { addChat(d); });

  loadThreeJS(0);
}

// ============================================================
//  HUD & ACTIONS
// ============================================================
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function toast(msg) {
  var el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(function() { el.remove(); }, 2600);
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function(c) {
    return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
  });
}
function addChat(d) {
  var log = document.getElementById('chatlog');
  var el = document.createElement('div');
  el.className = 'msg';
  el.innerHTML = '<b style="color:' + d.color + '">' + escapeHtml(d.name) + '</b> : ' + escapeHtml(d.text);
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
}
function fmt(n) { return Math.round(n).toLocaleString('fr-FR'); }
function updateOnline() {
  var n = Object.keys(state.players).length;
  document.getElementById('online-count').textContent = n;
  document.getElementById('zone-notif').textContent = n;
}
function refreshHud() {
  document.getElementById('money-pill').textContent = fmt(state.money) + ' F';
  setMini('m-faim', state.faim);
  setMini('m-energie', state.energie);
  setMini('m-joie', state.joie);
  var count = Object.keys(state.players).length;
  document.getElementById('zone-pill').innerHTML =
    '•• ' + state.zone + ' · ' + count + ' ici ▾<span id="zone-notif">' + count + '</span>';
}
function setMini(id, v) {
  var el = document.getElementById(id);
  el.querySelector('.v').textContent = Math.round(v);
  el.querySelector('.mini-fill').style.width = clamp(v, 0, 100) + '%';
}
window.doHomeAction = function(action) {
  if (action === 'dormir') { state.energie = 100; toast('🛏️ Énergie max'); }
  if (action === 'douche') { state.joie = clamp(state.joie + 35, 0, 100); toast('🚿 +35 joie'); }
  if (action === 'cuisiner') { state.faim = clamp(state.faim + 55, 0, 100); toast('🍲 +55 faim'); }
  if (action === 'tv') { state.joie = clamp(state.joie + 25, 0, 100); toast('📺 +25 joie'); }
  closeModals();
  refreshHud();
};
window.phoneAction = function(action) {
  var isBoss = AVATAR_UI.trait === 'bosseur';
  var isSocial = AVATAR_UI.trait === 'social';
  if (action === 'garba') {
    if (isSocial) { state.faim = clamp(state.faim + 45, 0, 100); toast('🍛 Garba offert'); closeModals(); refreshHud(); return; }
    if (state.money < 500) { toast('❌ Pas assez de FCFA'); return; }
    state.money -= 500; state.faim = clamp(state.faim + 45, 0, 100);
    toast('🍛 Garba livré');
  }
  if (action === 'alloco') {
    if (state.money < 1000) { toast('❌ Pas assez de FCFA'); return; }
    state.money -= 1000; state.faim = clamp(state.faim + 35, 0, 100);
    toast('🍌 Alloco livré');
  }
  if (action === 'job') {
    var gain = isBoss ? 3750 : 2500;
    state.money += gain; state.energie = clamp(state.energie - 25, 0, 100);
    toast('💼 +' + fmt(gain) + ' F');
  }
  if (action === 'music') {
    var joy = AVATAR_UI.trait === 'fetard' ? 45 : 30;
    state.joie = clamp(state.joie + joy, 0, 100);
    toast('🎵 +' + joy + ' joie');
  }
  closeModals();
  refreshHud();
};
function closeModals() {
  document.querySelectorAll('.modal-backdrop').forEach(function(m) { m.classList.remove('open'); });
}
document.querySelectorAll('[data-close]').forEach(function(b) {
  b.addEventListener('click', closeModals);
});
document.querySelectorAll('.modal-backdrop').forEach(function(m) {
  m.addEventListener('click', function(e) { if (e.target === m) closeModals(); });
});
document.querySelectorAll('.nav-item').forEach(function(item) {
  item.addEventListener('click', function() {
    var tab = item.dataset.tab;
    document.querySelectorAll('.nav-item').forEach(function(i) { i.classList.toggle('active', i === item); });
    closeModals();
    if (tab === 'home') document.getElementById('modal-home').classList.add('open');
    if (tab === 'map') document.getElementById('modal-map').classList.add('open');
    if (tab === 'phone') document.getElementById('modal-phone').classList.add('open');
  });
});
var mapList = document.getElementById('map-list');
ZONES.forEach(function(z) {
  var btn = document.createElement('button');
  btn.className = 'card-btn';
  btn.innerHTML = '📍 ' + z.name + '<small>' + z.desc + '</small>';
  btn.addEventListener('click', function() {
    if (!state.me) return;
    state.me.x = z.x; state.me.z = z.z + 7;
    toast('🗺️ Téléporté à ' + z.name);
    closeModals();
  });
  mapList.appendChild(btn);
});
document.getElementById('chat-fab').addEventListener('click', function() {
  document.getElementById('chat-panel').classList.toggle('open');
});
document.getElementById('chat-form').addEventListener('submit', function(e) {
  e.preventDefault();
  var inp = document.getElementById('chat-input');
  var t = inp.value.trim();
  if (t && socket) socket.emit('chat', t);
  inp.value = '';
});
var driveBtn = document.getElementById('drive-btn');
driveBtn.addEventListener('click', function() {
  state.driving = !state.driving;
  driveBtn.classList.toggle('active', state.driving);
  driveBtn.textContent = state.driving ? '🚶 Descendre' : '🚗 Conduire';
  toast(state.driving ? '🚗 En voiture' : '🚶 À pied');
});
document.getElementById('drink-btn').addEventListener('click', function() {
  if (state.money < 200) { toast('❌ Il faut 200 F'); return; }
  state.money -= 200;
  state.faim = clamp(state.faim + 12, 0, 100);
  state.energie = clamp(state.energie + 15, 0, 100);
  toast('🥤 +15 énergie');
  refreshHud();
});

// ============================================================
//  JOYSTICK + CLAVIER
// ============================================================
(function setupJoystick() {
  var zone = document.getElementById('joystick-zone');
  var base = document.getElementById('joystick-base');
  var knob = document.getElementById('joystick-knob');
  function center() {
    var r = base.getBoundingClientRect();
    state.joy.cx = r.left + r.width / 2;
    state.joy.cy = r.top + r.height / 2;
  }
  center();
  window.addEventListener('resize', center);
  function move(x, y) {
    var dx = x - state.joy.cx, dy = y - state.joy.cy;
    var d = Math.hypot(dx, dy), max = state.joy.radius;
    var c = Math.min(d, max), a = Math.atan2(dy, dx);
    var px = Math.cos(a) * c, py = Math.sin(a) * c;
    state.joy.dx = px / max; state.joy.dy = py / max;
    knob.style.transform = 'translate(' + px + 'px,' + py + 'px)';
  }
  function reset() {
    state.joy.active = false; state.joy.id = null;
    state.joy.dx = 0; state.joy.dy = 0;
    knob.style.transform = 'translate(0,0)';
  }
  zone.addEventListener('touchstart', function(e) {
    e.preventDefault(); center();
    var t = e.changedTouches[0];
    state.joy.active = true; state.joy.id = t.identifier;
    move(t.clientX, t.clientY);
  }, { passive:false });
  zone.addEventListener('touchmove', function(e) {
    e.preventDefault();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (t.identifier === state.joy.id) move(t.clientX, t.clientY);
    }
  }, { passive:false });
  zone.addEventListener('touchend', function(e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (t.identifier === state.joy.id) reset();
    }
  });
  zone.addEventListener('touchcancel', reset);
})();
window.addEventListener('keydown', function(e) { state.keys[e.key.toLowerCase()] = true; });
window.addEventListener('keyup', function(e) { state.keys[e.key.toLowerCase()] = false; });

// ============================================================
//  THREE.JS — CHARGEMENT ROBUSTE
// ============================================================
var THREE_CDNS = [
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
  'https://unpkg.com/three@0.128.0/build/three.min.js'
];
function loadThreeJS(idx) {
  if (window.THREE) { tryInit3D(); return; }
  if (idx >= THREE_CDNS.length) return;
  var s = document.createElement('script');
  s.src = THREE_CDNS[idx];
  s.onload = function() {
    if (window.THREE) tryInit3D();
    else loadThreeJS(idx + 1);
  };
  s.onerror = function() { loadThreeJS(idx + 1); };
  document.head.appendChild(s);
}

function makeSkyTexture() {
  var c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  var x = c.getContext('2d');
  var g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#060818');
  g.addColorStop(0.32, '#1c1436');
  g.addColorStop(0.46, '#5a2848');
  g.addColorStop(0.53, '#c85a30');
  g.addColorStop(0.58, '#ff8c42');
  g.addColorStop(0.63, '#ffcf6e');
  g.addColorStop(0.68, '#3a2438');
  g.addColorStop(1.0, '#0a0812');
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 512);

  var sx = 220, sy = 300;
  var sg = x.createRadialGradient(sx, sy, 4, sx, sy, 150);
  sg.addColorStop(0, 'rgba(255,245,200,0.95)');
  sg.addColorStop(0.25, 'rgba(255,180,90,0.6)');
  sg.addColorStop(1, 'rgba(255,120,40,0)');
  x.fillStyle = sg;
  x.fillRect(sx - 160, sy - 160, 320, 320);

  for (var i = 0; i < 24; i++) {
    x.fillStyle = 'rgba(255,170,110,' + (0.05 + (i % 4) * 0.03) + ')';
    x.beginPath();
    x.ellipse((i * 137) % 1024, 240 + (i * 31) % 80, 80 + (i % 3) * 40, 10 + (i % 2) * 6, 0, 0, Math.PI * 2);
    x.fill();
  }
  var t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

function tryInit3D() {
  if (renderer3D || !window.THREE) return;
  try {
    var canvas = document.getElementById('scene');
    renderer3D = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    renderer3D.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer3D.setSize(window.innerWidth, window.innerHeight);
    renderer3D.shadowMap.enabled = true;
    renderer3D.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer3D.toneMapping = THREE.ACESFilmicToneMapping;
    renderer3D.toneMappingExposure = 1.15;
    renderer3D.outputEncoding = THREE.sRGBEncoding;

    camera3D = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 600);
    scene3D = new THREE.Scene();
    scene3D.background = new THREE.Color(0x1a1024);
    scene3D.fog = new THREE.FogExp2(0x2a1630, 0.006);

    var skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(460, 24, 16),
      new THREE.MeshBasicMaterial({ map: makeSkyTexture(), side: THREE.BackSide, fog: false, depthWrite: false })
    );
    skyDome.renderOrder = -1;
    scene3D.add(skyDome);

    sun3D = new THREE.DirectionalLight(0xffb070, 2.0);
    sun3D.position.set(-45, 24, -55);
    sun3D.castShadow = true;
    sun3D.shadow.mapSize.set(1024, 1024);
    sun3D.shadow.camera.near = 1;
    sun3D.shadow.camera.far = 140;
    sun3D.shadow.camera.left = -48;
    sun3D.shadow.camera.right = 48;
    sun3D.shadow.camera.top = 48;
    sun3D.shadow.camera.bottom = -48;
    scene3D.add(sun3D);
    scene3D.add(sun3D.target);
    scene3D.add(new THREE.HemisphereLight(0xffc090, 0x2a1830, 1.05));
    fill3D = new THREE.DirectionalLight(0x6688ff, 0.65);
    fill3D.position.set(35, 18, 40);
    scene3D.add(fill3D);

    var world = new THREE.Group();
    scene3D.add(world);

    var ground = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600),
      new THREE.MeshStandardMaterial({ color: 0x2a2e3a, roughness: 0.78, metalness: 0.12 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    world.add(ground);

    var plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.MeshStandardMaterial({ color: 0x4a3d2c, roughness: 0.95 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(0, 0.02, 0);
    plaza.receiveShadow = true;
    world.add(plaza);

    var road = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 130),
      new THREE.MeshStandardMaterial({ color: 0x151820, roughness: 0.85 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.04, -65);
    world.add(road);

    for (var lm = 0; lm < 12; lm++) {
      var stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(0.35, 3),
        new THREE.MeshBasicMaterial({ color: 0xf6e6a8 })
      );
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(0, 0.06, -8 - lm * 10);
      world.add(stripe);
    }

    for (var p = 0; p < 12; p++) {
      var pud = new THREE.Mesh(
        new THREE.CircleGeometry(1 + (p % 3) * 0.8, 16),
        new THREE.MeshStandardMaterial({ color: 0x101a26, roughness: 0.05, metalness: 0.9, transparent: true, opacity: 0.75 })
      );
      pud.rotation.x = -Math.PI / 2;
      pud.position.set((p % 4 - 1.5) * 14, 0.05, (p * 9) % 50 - 25);
      world.add(pud);
    }

    var wc = document.createElement('canvas'); wc.width = 128; wc.height = 128;
    var wx = wc.getContext('2d');
    wx.fillStyle = 'rgb(128,128,255)'; wx.fillRect(0, 0, 128, 128);
    for (var wi = 0; wi < 120; wi++) {
      var wpx = Math.random() * 128, wpy = Math.random() * 128, wr = 3 + Math.random() * 10;
      var wg = wx.createRadialGradient(wpx, wpy, 0, wpx, wpy, wr);
      wg.addColorStop(0, 'rgba(165,165,255,0.5)');
      wg.addColorStop(1, 'rgba(128,128,255,0)');
      wx.fillStyle = wg; wx.beginPath(); wx.arc(wpx, wpy, wr, 0, Math.PI * 2); wx.fill();
    }
    var wnTex = new THREE.CanvasTexture(wc);
    wnTex.wrapS = wnTex.wrapT = THREE.RepeatWrapping;

    laguneMat3D = new THREE.MeshStandardMaterial({
      color: 0x0a3048, roughness: 0.14, metalness: 0.75,
      normalMap: wnTex.clone(), normalScale: new THREE.Vector2(0.8, 0.8)
    });
    laguneMat3D.normalMap.wrapS = laguneMat3D.normalMap.wrapT = THREE.RepeatWrapping;
    laguneMat3D.normalMap.repeat.set(8, 8);
    var lagune = new THREE.Mesh(new THREE.PlaneGeometry(600, 150), laguneMat3D);
    lagune.rotation.x = -Math.PI / 2;
    lagune.position.set(0, 0.15, 130);
    world.add(lagune);

    var beach = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 80),
      new THREE.MeshStandardMaterial({ color: 0xd4b88a, roughness: 0.92 })
    );
    beach.rotation.x = -Math.PI / 2;
    beach.position.set(0, 0.08, 240);
    world.add(beach);

    oceanMat3D = new THREE.MeshStandardMaterial({
      color: 0x063246, roughness: 0.1, metalness: 0.8,
      normalMap: wnTex.clone(), normalScale: new THREE.Vector2(1.1, 1.1)
    });
    oceanMat3D.normalMap.wrapS = oceanMat3D.normalMap.wrapT = THREE.RepeatWrapping;
    oceanMat3D.normalMap.repeat.set(12, 12);
    var ocean = new THREE.Mesh(new THREE.PlaneGeometry(600, 220), oceanMat3D);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(0, 0.12, 380);
    world.add(ocean);

    function makeBuilding(w, h, d, baseColor, litColor, litRatio) {
      var cm = document.createElement('canvas'), ce = document.createElement('canvas');
      cm.width = cm.height = 256; ce.width = ce.height = 256;
      var mx = cm.getContext('2d'), ex = ce.getContext('2d');
      mx.fillStyle = baseColor; mx.fillRect(0, 0, 256, 256);
      ex.fillStyle = '#000'; ex.fillRect(0, 0, 256, 256);
      var cols = Math.max(3, Math.round(w * 1.3));
      var rows = Math.max(2, Math.round(h * 1.3));
      var cw = 256 / cols, ch = 256 / rows;
      var ww = cw * 0.62, wh = ch * 0.58;
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var ox = x * cw + (cw - ww) / 2, oy = y * ch + (ch - wh) / 2;
          mx.fillStyle = '#0b0d12'; mx.fillRect(ox, oy, ww, wh);
          if (Math.random() < litRatio) { ex.fillStyle = litColor; ex.fillRect(ox, oy, ww, wh); }
        }
      }
      var mt = new THREE.CanvasTexture(cm); mt.encoding = THREE.sRGBEncoding;
      var et = new THREE.CanvasTexture(ce);
      var side = new THREE.MeshStandardMaterial({
        map: mt, emissiveMap: et, emissive: 0xffffff, emissiveIntensity: 1.5,
        roughness: 0.82, metalness: 0.1
      });
      var top = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.9 });
      return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, side, side]);
    }

    var colors = ['#c19a6b', '#a87050', '#d4a373', '#8b6f47', '#b5895a', '#c9a875'];
    for (var i = 0; i < 12; i++) {
      var ang = (i / 12) * Math.PI * 2 + 0.25;
      var r = 19 + (i % 3) * 5;
      var hx = Math.cos(ang) * r, hz = Math.sin(ang) * r;
      if (hz > 28) continue;
      var hw = 6 + (i % 3) * 1.4, hh = 4.2 + (i % 2) * 1.4, hd = 6 + (i % 2) * 1.4;
      var house = makeBuilding(hw, hh, hd, colors[i % colors.length], '#ffbb66', 0.6);
      house.position.set(hx, hh / 2, hz);
      house.rotation.y = ang + Math.PI;
      house.castShadow = true;
      house.receiveShadow = true;
      world.add(house);
      var roof = new THREE.Mesh(
        new THREE.ConeGeometry(Math.max(hw, hd) * 0.82, 2.0, 4),
        new THREE.MeshStandardMaterial({ color: 0x9b2e2e, roughness: 0.75 })
      );
      roof.position.set(hx, hh + 1.0, hz);
      roof.rotation.y = house.rotation.y + Math.PI / 4;
      world.add(roof);
    }

    var towers = [
      { x: 0,  z: -105, w: 14, h: 50, d: 14, c: '#1e3a5c', lit: 0.35 },
      { x: -25, z: -125, w: 12, h: 64, d: 12, c: '#2a3a4a', lit: 0.4 },
      { x: 25, z: -115, w: 16, h: 44, d: 12, c: '#3a2a1a', lit: 0.3 },
      { x: -12, z: -95, w: 10, h: 36, d: 10, c: '#1a2a3a', lit: 0.55 },
      { x: 15, z: -90, w: 12, h: 34, d: 12, c: '#4a3a2a', lit: 0.45 },
      { x: 5,  z: -140, w: 10, h: 92, d: 10, c: '#22283a', lit: 0.6, landmark: true }
    ];
    towers.forEach(function(t) {
      var b = makeBuilding(t.w, t.h, t.d, t.c, '#ffd27a', t.lit);
      b.position.set(t.x, t.h / 2, t.z);
      b.castShadow = true;
      world.add(b);
      if (t.landmark) {
        var beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.8, 10, 8),
          new THREE.MeshStandardMaterial({ color: 0xff3333, emissive: 0xff2222, emissiveIntensity: 4 })
        );
        beacon.position.set(t.x, t.h + 3, t.z);
        world.add(beacon);
      }
    });

    for (var c = 0; c < 6; c++) {
      var vx = 72 + (c % 3) * 14, vz = -20 + c * 10;
      var villa = makeBuilding(8, 5.2, 8, '#e8d4b0', '#ffcc77', 0.5);
      villa.position.set(vx, 2.6, vz);
      villa.castShadow = true;
      world.add(villa);
      var pool = new THREE.Mesh(
        new THREE.CircleGeometry(2.2, 16),
        new THREE.MeshStandardMaterial({ color: 0x2a9ed4, roughness: 0.06, metalness: 0.5 })
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(vx + 6, 0.18, vz + 2);
      world.add(pool);
    }

    var ycolors = ['#e85d5d', '#d4a373', '#f0a020', '#3a8d5c', '#c62828'];
    for (var y2 = 0; y2 < 8; y2++) {
      var yx = -72 - (y2 % 3) * 12, yz = -25 + y2 * 8;
      var mq = makeBuilding(5.5, 3.6, 5.5, ycolors[y2 % ycolors.length], '#ffe0aa', 0.65);
      mq.position.set(yx, 1.8, yz);
      mq.castShadow = true;
      world.add(mq);
    }

    for (var pm = 0; pm < 20; pm++) {
      var px = (pm % 2 === 0 ? 1 : -1) * (14 + (pm % 4) * 5);
      var pz = -8 - pm * 3;
      if (pz < -85) pz = -20 + (pm % 5) * 8;
      if (pz > 40 && pz < 210) continue;
      var palm = new THREE.Group();
      var trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.22, 5.2, 7),
        new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 })
      );
      trunk.position.y = 2.6; trunk.castShadow = true; palm.add(trunk);
      var leafMat = new THREE.MeshStandardMaterial({ color: 0x2a6a2a, roughness: 0.75, side: THREE.DoubleSide });
      for (var lf = 0; lf < 7; lf++) {
        var la = (lf / 7) * Math.PI * 2;
        var leaf = new THREE.Mesh(new THREE.ConeGeometry(0.3, 2.5, 4), leafMat);
        leaf.position.set(Math.cos(la) * 1.0, 5.1, Math.sin(la) * 1.0);
        leaf.rotation.z = Math.cos(la) * 1.1;
        leaf.rotation.x = Math.sin(la) * 1.1;
        palm.add(leaf);
      }
      palm.position.set(px, 0, pz);
      palm.scale.setScalar(0.85 + (pm % 3) * 0.15);
      world.add(palm);
    }

    for (var lm2 = 0; lm2 < 6; lm2++) {
      var a2 = (lm2 / 6) * Math.PI * 2 + 0.4;
      var lamp = new THREE.Group();
      var pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.11, 5.4, 7),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8, roughness: 0.4 })
      );
      pole.position.y = 2.7; lamp.add(pole);
      var bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xffe4a8, emissive: 0xffaa44, emissiveIntensity: 5 })
      );
      bulb.position.set(0.55, 5.15, 0); lamp.add(bulb);
      var pl = new THREE.PointLight(0xffb060, 2.2, 16, 2);
      pl.position.set(0.55, 5.15, 0); lamp.add(pl);
      lamp.position.set(Math.cos(a2) * 16, 0, Math.sin(a2) * 16);
      world.add(lamp);
    }

    use3D = true;
    attachMeshes();
  } catch (err) {
    console.warn('3D désactivée:', err);
    use3D = false;
  }
}

// ============================================================
//  AVATAR 3D
// ============================================================
function buildAfricanAvatar3D(app) {
  var g = new THREE.Group();
  var skinMat = new THREE.MeshStandardMaterial({ color: app.skin || '#5c3824', roughness: 0.52 });
  var lipMat = new THREE.MeshStandardMaterial({ color: 0x4a2a21, roughness: 0.45 });
  var hairMat = new THREE.MeshStandardMaterial({ color: 0x0e0d0c, roughness: 0.92 });
  var eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf7f7f7, roughness: 0.2 });
  var irisMat = new THREE.MeshStandardMaterial({ color: 0x1a120d, roughness: 0.2 });
  var pantsDark = new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.78 });
  var pantsJean = new THREE.MeshStandardMaterial({ color: 0x1e2a40, roughness: 0.82 });
  var blackShoe = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.5 });
  var whiteShoe = new THREE.MeshStandardMaterial({ color: 0xe8ebef, roughness: 0.55 });

  var shirtMat, sleeveMat, pantsMat, shoeMat;
  if (app.outfit === 'chemise') { shirtMat = new THREE.MeshStandardMaterial({ color: 0x1e5aa8, roughness: 0.55 }); sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = blackShoe; }
  else if (app.outfit === 'boubou') { shirtMat = new THREE.MeshStandardMaterial({ color: 0xe6951a, roughness: 0.65 }); sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = blackShoe; }
  else if (app.outfit === 'wax') { shirtMat = new THREE.MeshStandardMaterial({ color: 0xc2185b, roughness: 0.6 }); sleeveMat = shirtMat; pantsMat = pantsJean; shoeMat = whiteShoe; }
  else if (app.outfit === 'costume') { shirtMat = new THREE.MeshStandardMaterial({ color: 0x1c2433, roughness: 0.62 }); sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = blackShoe; }
  else if (app.outfit === 'elephants') { shirtMat = new THREE.MeshStandardMaterial({ color: 0xf77f00, roughness: 0.55 }); sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = whiteShoe; }
  else { shirtMat = new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.6 }); sleeveMat = shirtMat; pantsMat = pantsJean; shoeMat = whiteShoe; }

  var torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.02;
  g.add(torsoGroup);

  var hips = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.22, 14), pantsMat);
  hips.position.y = 0.02; hips.castShadow = true; torsoGroup.add(hips);

  var chest = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.56, 14), shirtMat);
  chest.position.y = 0.38; chest.scale.set(1.08, 1, 0.68); chest.castShadow = true; torsoGroup.add(chest);

  var shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), shirtMat);
  shoulders.position.y = 0.62; shoulders.scale.set(1.22, 0.55, 0.7); shoulders.castShadow = true; torsoGroup.add(shoulders);

  if (app.outfit === 'boubou') {
    var drape = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.38, 0.85, 16), shirtMat);
    drape.position.y = 0.08; drape.scale.set(1.1, 1, 0.82); drape.castShadow = true; torsoGroup.add(drape);
  } else if (app.outfit === 'costume') {
    var vShirt = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.28), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
    vShirt.position.set(0, 0.46, 0.195); torsoGroup.add(vShirt);
    var tie = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.02), new THREE.MeshStandardMaterial({ color: 0xc62828, roughness: 0.45 }));
    tie.position.set(0, 0.44, 0.208); torsoGroup.add(tie);
  } else if (app.outfit === 'elephants') {
    var band = new THREE.Mesh(new THREE.CylinderGeometry(0.292, 0.292, 0.08, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
    band.position.y = 0.42; band.scale.set(1.08, 1, 0.69); torsoGroup.add(band);
    var gband = new THREE.Mesh(new THREE.CylinderGeometry(0.293, 0.293, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0x009e60, roughness: 0.5 }));
    gband.position.y = 0.34; gband.scale.set(1.08, 1, 0.69); torsoGroup.add(gband);
  }

  var headGroup = new THREE.Group();
  headGroup.position.y = 0.72;
  torsoGroup.add(headGroup);

  var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.15, 12), skinMat);
  neck.position.y = 0.05; headGroup.add(neck);

  var head = new THREE.Group();
  head.position.y = 0.25;
  headGroup.add(head);

  var skull = new THREE.Mesh(new THREE.SphereGeometry(0.205, 18, 16), skinMat);
  if (app.face === 'carre') skull.scale.set(1.02, 1.12, 0.98);
  else if (app.face === 'fin') skull.scale.set(0.9, 1.15, 0.95);
  else if (app.face === 'rond') skull.scale.set(1.08, 1.03, 1.02);
  else skull.scale.set(0.96, 1.08, 0.98);
  skull.castShadow = true; head.add(skull);

  var jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.14, 12), skinMat);
  jaw.position.set(0, -0.13, 0.025);
  if (app.face === 'carre') jaw.scale.set(1.18, 1, 0.95);
  else if (app.face === 'fin') jaw.scale.set(0.88, 1.05, 0.92);
  head.add(jaw);

  [-0.205, 0.205].forEach(function(ex) {
    var ear = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
    ear.position.set(ex, -0.01, 0); ear.scale.set(0.55, 1.15, 0.85);
    head.add(ear);
  });

  [-0.078, 0.078].forEach(function(ex) {
    var sclera = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), eyeWhite);
    sclera.position.set(ex, 0.015, 0.175); sclera.scale.set(1, 0.82, 0.55);
    head.add(sclera);
    var iris = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), irisMat);
    iris.position.set(ex, 0.015, 0.198); head.add(iris);
    var brow = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.016, 0.02), hairMat);
    brow.position.set(ex, 0.072, 0.182);
    brow.rotation.z = ex < 0 ? -0.1 : 0.1;
    head.add(brow);
  });

  var noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.085, 8), skinMat);
  noseBridge.position.set(0, -0.025, 0.198); noseBridge.rotation.x = 0.25;
  head.add(noseBridge);
  var noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), skinMat);
  noseTip.position.set(0, -0.068, 0.205); noseTip.scale.set(1.25, 0.85, 1.0);
  head.add(noseTip);

  var upperLip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), lipMat);
  upperLip.position.set(0, -0.125, 0.172); upperLip.scale.set(1.15, 0.42, 0.65);
  head.add(upperLip);
  var lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 6), lipMat);
  lowerLip.position.set(0, -0.148, 0.168); lowerLip.scale.set(1.05, 0.45, 0.65);
  head.add(lowerLip);

  if (app.hair === 'fade') {
    var topHair = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.185, 0.11, 14), hairMat);
    topHair.position.set(0, 0.19, -0.015); topHair.scale.set(0.98, 1, 1.1); topHair.castShadow = true; head.add(topHair);
    var capFront = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), hairMat);
    capFront.position.set(0, 0.11, -0.02); capFront.scale.set(1.02, 0.65, 1.02); head.add(capFront);
  } else if (app.hair === 'afro') {
    var afro = new THREE.Mesh(new THREE.SphereGeometry(0.265, 14, 12), hairMat);
    afro.position.set(0, 0.135, -0.025); afro.scale.set(1.06, 0.96, 1.05); afro.castShadow = true; head.add(afro);
  } else if (app.hair === 'dreads') {
    var baseCap = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), hairMat);
    baseCap.position.set(0, 0.115, -0.015); baseCap.scale.set(1.02, 0.72, 1.02); head.add(baseCap);
    for (var d = 0; d < 14; d++) {
      var ang = (d / 14) * Math.PI * 2;
      var lock = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.24 + (d % 3) * 0.04, 6), hairMat);
      lock.position.set(Math.cos(ang) * 0.185, 0.10 + (d % 2) * 0.03, Math.sin(ang) * 0.185 - 0.02);
      lock.rotation.z = Math.cos(ang) * 0.22;
      lock.rotation.x = Math.sin(ang) * 0.22;
      head.add(lock);
    }
  } else {
    var buzz = new THREE.Mesh(new THREE.SphereGeometry(0.204, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat);
    buzz.position.y = 0.015; buzz.scale.set(0.97, 0.65, 0.97); head.add(buzz);
  }

  if (app.beard === 'goatee') {
    var goatee = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), hairMat);
    goatee.position.set(0, -0.175, 0.135); goatee.scale.set(1.05, 0.85, 0.65); head.add(goatee);
    var stache = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.02, 0.03), hairMat);
    stache.position.set(0, -0.098, 0.192); head.add(stache);
  } else if (app.beard === 'full') {
    var chinBeard = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 8), hairMat);
    chinBeard.position.set(0, -0.145, 0.065); chinBeard.scale.set(1.12, 0.92, 0.92); head.add(chinBeard);
    var stache2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.035), hairMat);
    stache2.position.set(0, -0.098, 0.196); head.add(stache2);
  }

  var shortSleeve = (app.outfit === 'elephants' || app.outfit === 'street');
  var sleeve = shortSleeve ? skinMat : sleeveMat;

  var leftArm = new THREE.Group();
  leftArm.position.set(-0.335, 0.60, 0);
  torsoGroup.add(leftArm);
  var lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.064, shortSleeve ? 0.30 : 0.66, 8), sleeve);
  lUpper.geometry.translate(0, shortSleeve ? -0.15 : -0.33, 0);
  lUpper.castShadow = true; leftArm.add(lUpper);
  if (shortSleeve) {
    var lFore = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.36, 8), skinMat);
    lFore.position.y = -0.30; lFore.geometry.translate(0, -0.18, 0); leftArm.add(lFore);
  }
  var lHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skinMat);
  lHand.position.y = -0.68; leftArm.add(lHand);

  var rightArm = new THREE.Group();
  rightArm.position.set(0.335, 0.60, 0);
  torsoGroup.add(rightArm);
  var rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.064, shortSleeve ? 0.30 : 0.66, 8), sleeve);
  rUpper.geometry.translate(0, shortSleeve ? -0.15 : -0.33, 0);
  rUpper.castShadow = true; rightArm.add(rUpper);
  if (shortSleeve) {
    var rFore = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.36, 8), skinMat);
    rFore.position.y = -0.30; rFore.geometry.translate(0, -0.18, 0); rightArm.add(rFore);
  }
  var rHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skinMat);
  rHand.position.y = -0.68; rightArm.add(rHand);

  var legGeo = new THREE.CylinderGeometry(0.092, 0.072, 0.92, 8);
  legGeo.translate(0, -0.46, 0);
  var leftLeg = new THREE.Group();
  leftLeg.position.set(-0.135, 0.96, 0);
  g.add(leftLeg);
  var lThigh = new THREE.Mesh(legGeo, pantsMat); lThigh.castShadow = true; leftLeg.add(lThigh);
  var lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.29), shoeMat);
  lShoe.position.set(0, -0.94, 0.055); lShoe.castShadow = true; leftLeg.add(lShoe);

  var rightLeg = new THREE.Group();
  rightLeg.position.set(0.135, 0.96, 0);
  g.add(rightLeg);
  var rThigh = new THREE.Mesh(legGeo, pantsMat); rThigh.castShadow = true; rightLeg.add(rThigh);
  var rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.29), shoeMat);
  rShoe.position.set(0, -0.94, 0.055); rShoe.castShadow = true; rightLeg.add(rShoe);

  var car = new THREE.Group();
  var cBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.68, 4.0),
    new THREE.MeshStandardMaterial({ color: 0xf6c445, roughness: 0.3, metalness: 0.7 })
  );
  cBody.position.y = 0.68; cBody.castShadow = true;
  var cCab = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 0.58, 1.95),
    new THREE.MeshStandardMaterial({ color: 0x0c1018, roughness: 0.15, metalness: 0.8 })
  );
  cCab.position.set(0, 1.2, -0.12);
  var wm = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.85 });
  var wg = new THREE.CylinderGeometry(0.35, 0.35, 0.27, 12);
  [[-1, 0.36, 1.2], [1, 0.36, 1.2], [-1, 0.36, -1.2], [1, 0.36, -1.2]].forEach(function(p) {
    var w = new THREE.Mesh(wg, wm); w.rotation.z = Math.PI / 2;
    w.position.set(p[0], p[1], p[2]); car.add(w);
  });
  var hMat = new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffe4a0, emissiveIntensity: 4 });
  [-0.65, 0.65].forEach(function(hx) {
    var h = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), hMat);
    h.position.set(hx, 0.78, 2.0); car.add(h);
  });
  car.add(cBody, cCab);
  car.visible = false;
  g.add(car);

  g.userData = { car: car, body: torsoGroup, headGroup: headGroup, leftArm: leftArm, rightArm: rightArm, leftLeg: leftLeg, rightLeg: rightLeg };
  return g;
}

function makeNameTag(text) {
  var c = document.createElement('canvas'); c.width = 256; c.height = 64;
  var ctx2 = c.getContext('2d');
  ctx2.fillStyle = 'rgba(10,8,18,0.82)'; ctx2.fillRect(8, 8, 240, 48);
  ctx2.fillStyle = '#ffffff'; ctx2.font = 'bold 26px sans-serif';
  ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
  ctx2.fillText(text, 128, 34);
  var tex = new THREE.CanvasTexture(c);
  var sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  sprite.scale.set(2.2, 0.55, 1); sprite.position.y = 2.22;
  return sprite;
}

function attachMeshes() {
  if (!use3D || !scene3D) return;
  Object.keys(state.players).forEach(function(id) {
    var p = state.players[id];
    if (p.mesh) return;
    var app = (id === myId) ? AVATAR_UI : (p.appearance || AVATAR_UI);
    p.mesh = buildAfricanAvatar3D(app);
    p.mesh.add(makeNameTag(id === myId ? p.name + ' (toi)' : p.name));
    p.mesh.position.set(p.x, 0, p.z);
    scene3D.add(p.mesh);
  });
}

function animateAvatar3D(mesh, moving, phase) {
  var u = mesh.userData;
  if (!u) return;
  var swing = moving ? Math.sin(phase) * 0.58 : Math.sin(phase * 0.4) * 0.03;
  if (u.leftArm) u.leftArm.rotation.x = swing;
  if (u.rightArm) u.rightArm.rotation.x = -swing;
  if (u.leftLeg) u.leftLeg.rotation.x = -swing * 0.85;
  if (u.rightLeg) u.rightLeg.rotation.x = swing * 0.85;
}

// ============================================================
//  FALLBACK 2.5D (VILLE D'ABIDJAN SI 3D INDISPONIBLE)
// ============================================================
var scCanvas = document.getElementById('scene');
var sc = scCanvas.getContext('2d');

var FB = [];
(function() {
  var hcols = ['#c19a6b', '#a87050', '#d4a373', '#8b6f47', '#b5895a', '#c9a875'];
  for (var i = 0; i < 12; i++) {
    var ang = (i / 12) * Math.PI * 2 + 0.25;
    var r = 19 + (i % 3) * 5;
    FB.push({ x: Math.cos(ang) * r, z: Math.sin(ang) * r, w: 6 + (i % 3) * 1.4, d: 6 + (i % 2) * 1.4, h: 4.2 + (i % 2) * 1.4, c: hcols[i % 6], roof: true });
  }
  var towers = [
    [0, -105, 14, 50, '#1e3a5c'], [-25, -125, 12, 64, '#2a3a4a'], [25, -115, 16, 44, '#3a2a1a'],
    [-12, -95, 10, 36, '#1a2a3a'], [15, -90, 12, 34, '#4a3a2a'], [5, -140, 10, 92, '#22283a']
  ];
  towers.forEach(function(t) {
    FB.push({ x: t[0], z: t[1], w: t[2], d: t[2], h: t[3], c: t[4], roof: false });
  });
  for (var c = 0; c < 6; c++) {
    FB.push({ x: 72 + (c % 3) * 14, z: -20 + c * 10, w: 8, d: 8, h: 5.2, c: '#e8d4b0', roof: true });
  }
  var yc = ['#e85d5d', '#d4a373', '#f0a020', '#3a8d5c', '#c62828'];
  for (var y = 0; y < 8; y++) {
    FB.push({ x: -72 - (y % 3) * 12, z: -25 + y * 8, w: 5.5, d: 5.5, h: 3.6, c: yc[y % 5], roof: true });
  }
  FB.sort(function(a, b) { return a.z - b.z; });
})();

function drawFallback(now) {
  var w = window.innerWidth, h = window.innerHeight;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  scCanvas.width = Math.round(w * dpr);
  scCanvas.height = Math.round(h * dpr);
  sc.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Ciel coucher de soleil
  var grad = sc.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0a0c22');
  grad.addColorStop(0.34, '#3a1f3e');
  grad.addColorStop(0.48, '#c85a30');
  grad.addColorStop(0.55, '#ff9d4a');
  grad.addColorStop(0.60, '#1b2a44');
  grad.addColorStop(1, '#060a14');
  sc.fillStyle = grad;
  sc.fillRect(0, 0, w, h);

  var px = state.me ? state.me.x : 0;
  var pz = state.me ? state.me.z : 0;
  var s = 9;
  var baseY = h * 0.56;

  // soleil
  sc.fillStyle = 'rgba(255,220,150,0.9)';
  sc.beginPath();
  sc.arc(w * 0.3 - px * s * 0.1, h * 0.42, 34, 0, Math.PI * 2);
  sc.fill();

  function proj(wx, wz) {
    return {
      x: w / 2 + (wx - px) * s,
      y: baseY + (wz - pz) * s * 0.62
    };
  }

  // Lagune Ébrié (z 40..220)
  var l1 = proj(0, 40).y, l2 = proj(0, 220).y;
  var lg = sc.createLinearGradient(0, l1, 0, l2);
  lg.addColorStop(0, '#0e3a5a');
  lg.addColorStop(0.5, '#14486e');
  lg.addColorStop(1, '#0a2a44');
  sc.fillStyle = lg;
  sc.fillRect(0, l1, w, Math.max(0, l2 - l1));
  for (var r = 0; r < 14; r++) {
    sc.fillStyle = 'rgba(255,190,120,' + (0.06 + (r % 3) * 0.03) + ')';
    sc.fillRect((r * 53 + (now * 0.02)) % w, l1 + 10 + (r * 17) % Math.max(1, (l2 - l1 - 20)), 46, 2);
  }

  // Plage (220..260) + océan (260+)
  var b1 = proj(0, 220).y, b2 = proj(0, 260).y;
  sc.fillStyle = '#d4b88a';
  sc.fillRect(0, b1, w, Math.max(0, b2 - b1));
  var o1 = proj(0, 260).y;
  var og = sc.createLinearGradient(0, o1, 0, h);
  og.addColorStop(0, '#0a3a52');
  og.addColorStop(1, '#04202e');
  sc.fillStyle = og;
  sc.fillRect(0, o1, w, h - o1);

  // Bâtiments
  FB.forEach(function(b) {
    var p = proj(b.x, b.z);
    var bw = b.w * s;
    var bh = b.h * s;
    if (p.x + bw < -40 || p.x - bw > w + 40) return;
    // face avant
    sc.fillStyle = b.c;
    sc.fillRect(p.x - bw / 2, p.y - bh, bw, bh);
    sc.fillStyle = 'rgba(0,0,0,0.35)';
    sc.fillRect(p.x - bw / 2, p.y - bh, bw, bh * 0.25);
    // toit
    if (b.roof) {
      sc.fillStyle = '#8f2f2f';
      sc.beginPath();
      sc.moveTo(p.x - bw / 2 - 3, p.y - bh);
      sc.lineTo(p.x, p.y - bh - bh * 0.45);
      sc.lineTo(p.x + bw / 2 + 3, p.y - bh);
      sc.closePath();
      sc.fill();
    }
    // fenêtres allumées
    sc.fillStyle = '#ffd27a';
    var cols = Math.max(2, Math.round(b.w));
    var rows = Math.max(2, Math.round(b.h / 2));
    for (var wy = 0; wy < rows; wy++) {
      for (var wx = 0; wx < cols; wx++) {
        if (((wx * 7 + wy * 13 + Math.round(b.x + b.z)) % 3) === 0) {
          sc.fillRect(
            p.x - bw / 2 + (wx + 0.3) * (bw / cols),
            p.y - bh + 6 + wy * ((bh - 10) / rows),
            (bw / cols) * 0.45,
            ((bh - 10) / rows) * 0.5
          );
        }
      }
    }
  });

  // Autres joueurs
  Object.keys(state.players).forEach(function(id) {
    if (id === myId) return;
    var p = state.players[id];
    var pr = proj(p.x, p.z);
    if (pr.x < -40 || pr.x > w + 40) return;
    drawMiniPerson(pr.x, pr.y, p.appearance || AVATAR_UI, p.name, p.car);
  });

  // Joueur
  if (state.me) {
    drawMiniPerson(w / 2, baseY, AVATAR_UI, AVATAR_UI.name + ' (toi)', state.driving);
  }
}

function drawMiniPerson(x, y, app, name, car) {
  if (car) {
    sc.fillStyle = '#f6c445';
    sc.fillRect(x - 26, y - 20, 52, 18);
    sc.fillStyle = '#10141e';
    sc.fillRect(x - 16, y - 30, 32, 12);
    sc.fillStyle = '#fff2c0';
    sc.fillRect(x + 22, y - 15, 6, 5);
  } else {
    sc.fillStyle = 'rgba(0,0,0,0.4)';
    sc.beginPath(); sc.ellipse(x, y + 2, 16, 5, 0, 0, Math.PI * 2); sc.fill();
    var pal = outfitPalette(app.outfit);
    sc.fillStyle = pal.pants;
    sc.fillRect(x - 8, y - 16, 6, 15);
    sc.fillRect(x + 2, y - 16, 6, 15);
    sc.fillStyle = pal.top;
    sc.fillRect(x - 11, y - 38, 22, 24);
    sc.fillStyle = app.skin || '#5c3824';
    sc.beginPath(); sc.arc(x, y - 46, 9, 0, Math.PI * 2); sc.fill();
    sc.fillStyle = '#0e0d0c';
    sc.beginPath(); sc.arc(x, y - 50, 8.5, Math.PI, 0); sc.fill();
  }
  sc.fillStyle = 'rgba(0,0,0,0.68)';
  var tw = Math.max(60, name.length * 7 + 14);
  sc.fillRect(x - tw / 2, y - (car ? 50 : 68), tw, 16);
  sc.fillStyle = '#fff';
  sc.font = 'bold 10px sans-serif';
  sc.textAlign = 'center';
  sc.fillText(name, x, y - (car ? 38 : 56));
}

// ============================================================
//  BOUCLE DE JEU
// ============================================================
var lastNet = 0, lastTime = performance.now(), walkPhase = 0;

function detectZone(x, z) {
  if (z > 40 && z < 220) return 'Lagune Ébrié';
  if (z >= 220) return 'Port-Bouët';
  if (z < -60) return 'Plateau';
  if (x > 60) return 'Cocody';
  if (x < -60) return 'Yopougon';
  return 'Toits Rouges';
}

function gameLoop(now) {
  var dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // --- MODE CRÉATEUR : aperçu 2D animé en direct ---
  if (!gameStarted) {
    drawPortrait(now);
    requestAnimationFrame(gameLoop);
    return;
  }

  // --- MODE JEU ---
  if (use3D && laguneMat3D && laguneMat3D.normalMap) {
    laguneMat3D.normalMap.offset.x += dt * 0.02;
    laguneMat3D.normalMap.offset.y += dt * 0.015;
  }
  if (use3D && oceanMat3D && oceanMat3D.normalMap) {
    oceanMat3D.normalMap.offset.x += dt * 0.03;
    oceanMat3D.normalMap.offset.y += dt * 0.025;
  }

  if (state.me) {
    var isGourmet = AVATAR_UI.trait === 'gourmet';
    var isSport = AVATAR_UI.trait === 'sportif';
    var isFetard = AVATAR_UI.trait === 'fetard';
    state.faim = Math.max(0, state.faim - (isGourmet ? 0.24 : 0.45) * dt);
    state.energie = Math.max(0, state.energie - (isSport ? 0.12 : 0.25) * dt);
    state.joie = Math.max(0, state.joie - (isFetard ? 0.08 : 0.18) * dt);

    var ix = 0, iz = 0;
    if (state.joy.active && (state.joy.dx || state.joy.dy)) { ix = state.joy.dx; iz = state.joy.dy; }
    else {
      if (state.keys['q'] || state.keys['a'] || state.keys['arrowleft']) ix -= 1;
      if (state.keys['d'] || state.keys['arrowright']) ix += 1;
      if (state.keys['z'] || state.keys['w'] || state.keys['arrowup']) iz -= 1;
      if (state.keys['s'] || state.keys['arrowdown']) iz += 1;
    }
    var mag = Math.min(1, Math.hypot(ix, iz));
    var moving = false;
    if (mag > 0.05) {
      moving = true;
      var baseSpeed = state.driving ? 15.5 : (isSport ? 7.8 : 6.2);
      var speed = baseSpeed * (state.energie < 15 ? 0.55 : 1);
      state.me.x = clamp(state.me.x + ix * speed * dt, -190, 190);
      state.me.z = clamp(state.me.z + iz * speed * dt, -180, 300);
      state.me.rot = Math.atan2(ix, iz);
      walkPhase += dt * (state.driving ? 14 : 9.5);
    } else {
      walkPhase += dt * 2;
    }

    state.zone = detectZone(state.me.x, state.me.z);

    // --- RENDU ---
    if (use3D && scene3D && camera3D && state.me.mesh) {
      state.me.mesh.position.set(state.me.x, state.driving ? 0.08 : 0, state.me.z);
      state.me.mesh.rotation.y = state.me.rot;
      state.me.mesh.userData.car.visible = state.driving;
      state.me.mesh.userData.body.visible = !state.driving;
      state.me.mesh.userData.leftLeg.visible = !state.driving;
      state.me.mesh.userData.rightLeg.visible = !state.driving;
      animateAvatar3D(state.me.mesh, moving, walkPhase);

      Object.keys(state.players).forEach(function(id) {
        var p = state.players[id];
        if (id === myId || !p.mesh) return;
        var prevX = p.prevX !== undefined ? p.prevX : p.x;
        var prevZ = p.prevZ !== undefined ? p.prevZ : p.z;
        var movedR = Math.hypot(p.x - prevX, p.z - prevZ) > 0.015;
        p.prevX = p.x; p.prevZ = p.z;
        p.mesh.position.set(p.x, p.car ? 0.08 : 0, p.z);
        p.mesh.rotation.y = p.rot || 0;
        p.mesh.userData.car.visible = !!p.car;
        p.mesh.userData.body.visible = !p.car;
        p.mesh.userData.leftLeg.visible = !p.car;
        p.mesh.userData.rightLeg.visible = !p.car;
        animateAvatar3D(p.mesh, movedR, now * 0.006);
      });

      camera3D.fov = 55;
      var camDist = 7.8, camHeight = 4.2;
      var dxC = state.me.x - Math.sin(state.me.rot) * camDist;
      var dzC = state.me.z - Math.cos(state.me.rot) * camDist;
      camera3D.position.x += (dxC - camera3D.position.x) * Math.min(1, dt * 4.5);
      camera3D.position.z += (dzC - camera3D.position.z) * Math.min(1, dt * 4.5);
      camera3D.position.y += (camHeight - camera3D.position.y) * Math.min(1, dt * 4.5);
      camera3D.lookAt(state.me.x, 1.45, state.me.z);
      camera3D.updateProjectionMatrix();
      if (fill3D) fill3D.position.set(state.me.x + 30, 18, state.me.z + 40);
      if (sun3D) {
        sun3D.position.set(state.me.x - 45, 24, state.me.z - 55);
        sun3D.target.position.set(state.me.x, 0, state.me.z);
        sun3D.target.updateMatrixWorld();
      }
      try { renderer3D.render(scene3D, camera3D); } catch (e) { drawFallback(now); }
    } else {
      drawFallback(now);
    }

    if (socket && now - lastNet > 60) {
      lastNet = now;
      socket.emit('move', { x: state.me.x, z: state.me.z, rot: state.me.rot, commune: state.zone, car: state.driving });
    }
    refreshHud();
  }

  requestAnimationFrame(gameLoop);
}

window.addEventListener('resize', function() {
  resizePreview();
  if (use3D && renderer3D && camera3D) {
    camera3D.aspect = window.innerWidth / window.innerHeight;
    camera3D.updateProjectionMatrix();
    renderer3D.setSize(window.innerWidth, window.innerHeight);
  }
});

// ============================================================
//  INIT
// ============================================================
try {
  resizePreview();
  refreshCreatorUI();
  drawPortrait(performance.now());
} catch (e) {
  showFatalError('Init: ' + e.message);
}
requestAnimationFrame(gameLoop);
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url.startsWith('/?') || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML);
  } else {
    res.writeHead(404);
    res.end();
  }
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
      appearance: data.appearance || { skin: '#5c3824', face: 'carre', hair: 'fade', beard: 'goatee', outfit: 'chemise' },
      trait: data.trait || 'fetard',
      x: 0, z: 4, rot: 0, commune: 'Toits Rouges', car: false
    };
    players.set(socket.id, player);
    socket.emit('init', { id: socket.id, players: [...players.values()] });
    socket.broadcast.emit('playerJoined', player);
  });

  socket.on('move', (pos) => {
    const p = players.get(socket.id);
    if (!p) return;
    p.x = pos.x; p.z = pos.z; p.rot = pos.rot; p.commune = pos.commune; p.car = pos.car;
    socket.broadcast.emit('playerMoved', { id: socket.id, x: p.x, z: p.z, rot: p.rot, commune: p.commune, car: p.car });
  });

  socket.on('chat', (msg) => {
    const p = players.get(socket.id);
    if (!p) return;
    const text = String(msg).slice(0, 160).trim();
    if (!text) return;
    io.emit('chat', { id: socket.id, name: p.name, text, color: p.color });
  });

  socket.on('disconnect', () => {
    players.delete(socket.id);
    io.emit('playerLeft', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log('🌍 Abidjan Life v10 — aperçu en direct + ville — port ' + PORT);
});