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
  html, body { width:100%; height:100%; overflow:hidden; background:#070a14;
    font-family:'Segoe UI', system-ui, -apple-system, sans-serif; color:#fff; touch-action:none; }
  canvas#scene { display:block; position:absolute; inset:0; width:100%; height:100%; }
  canvas#preview2d { display:block; position:absolute; inset:0; width:100%; height:100%; }

  /* ===== HUD (caché pendant le créateur) ===== */
  #hud { position:absolute; inset:0; pointer-events:none; z-index:10; display:none; }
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

  /* ===== CRÉATEUR ÉTAPE PAR ÉTAPE (100% OPAQUE) ===== */
  #creator-screen {
    position:fixed; inset:0; z-index:100; background:#070a14;
    display:flex; flex-direction:column; justify-content:space-between;
  }
  #creator-stage {
    position:relative; flex:1; min-height:38vh; overflow:hidden;
    background:radial-gradient(circle at 50% 35%, #2a1830 0%, #120b1c 55%, #06040a 100%);
  }
  #creator-stage canvas#scene, #creator-stage canvas#preview2d {
    position:absolute; inset:0; width:100%; height:100%;
  }
  #creator-header {
    position:absolute; top:0; left:0; right:0; z-index:5;
    padding:calc(env(safe-area-inset-top, 10px) + 8px) 14px 8px;
    display:flex; justify-content:space-between; align-items:center;
    background:linear-gradient(180deg, rgba(7,10,20,.9) 0%, rgba(7,10,20,0) 100%);
  }
  #creator-header h1 { font-size:18px; font-weight:900; letter-spacing:-0.3px; }
  #creator-header h1 span { color:#f6c445; }
  #step-badge {
    background:#f6c445; color:#161006; font-size:12px; font-weight:900;
    padding:5px 12px; border-radius:999px;
  }
  #preview-name {
    position:absolute; bottom:10px; left:50%; transform:translateX(-50%);
    background:rgba(7,10,20,.78); border:1px solid rgba(246,196,69,.5);
    padding:5px 14px; border-radius:999px; font-size:12px; font-weight:700;
    color:#f6c445; z-index:5; white-space:nowrap;
  }

  #creator-card {
    background:#0f1322; border-top:1px solid rgba(255,255,255,.12);
    padding:10px 14px calc(env(safe-area-inset-bottom, 12px) + 10px);
    max-height:56vh; overflow-y:auto;
  }
  #creator-card::-webkit-scrollbar { width:4px; }
  #creator-card::-webkit-scrollbar-thumb { background:rgba(255,255,255,.22); border-radius:4px; }

  #steps-track { display:flex; gap:6px; margin-bottom:10px; }
  .step-pill {
    flex:1; text-align:center; font-size:10px; font-weight:700;
    padding:5px 4px; border-radius:8px; background:rgba(255,255,255,.06);
    color:rgba(255,255,255,.55); border:1px solid rgba(255,255,255,.08);
  }
  .step-pill.active { background:rgba(246,196,69,.22); color:#f6c445; border-color:#f6c445; }
  .step-pill.done { background:rgba(66,230,149,.18); color:#42e695; border-color:rgba(66,230,149,.4); }

  .wizard-step { display:none; }
  .wizard-step.active { display:block; }

  .wiz-section { margin-bottom:12px; }
  .wiz-title { font-size:11px; font-weight:800; color:#f6c445; text-transform:uppercase;
    letter-spacing:.5px; margin-bottom:6px; }
  .wiz-hint { font-size:11px; opacity:.7; margin-bottom:8px; line-height:1.4; }

  #pseudo-input {
    width:100%; padding:11px 14px; border-radius:12px;
    border:1px solid rgba(255,255,255,.22); background:rgba(255,255,255,.07);
    color:#fff; font-size:15px; outline:none; margin-bottom:10px;
  }
  #pseudo-input:focus { border-color:#f6c445; }

  .chips { display:flex; gap:7px; flex-wrap:wrap; }
  .chip {
    padding:8px 12px; border-radius:999px; font-size:12px; font-weight:700;
    background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.16);
    color:#e8eefc; cursor:pointer; white-space:nowrap;
  }
  .chip.active { background:#f6c445; color:#161006; border-color:#f6c445; }

  .swatches { display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
  .swatch-wrap { display:flex; flex-direction:column; align-items:center; gap:4px; cursor:pointer; }
  .swatch {
    width:36px; height:36px; border-radius:50%;
    border:3px solid rgba(255,255,255,.25);
  }
  .swatch.active { border-color:#f6c445; transform:scale(1.1); box-shadow:0 0 10px rgba(246,196,69,.65); }
  .swatch-wrap span { font-size:9px; opacity:.75; }

  .preset-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px; }
  .preset-card {
    background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.14);
    border-radius:12px; padding:9px 10px; text-align:left; color:#fff; cursor:pointer;
  }
  .preset-card.active { background:rgba(246,196,69,.2); border-color:#f6c445; }
  .preset-card b { font-size:12px; display:block; }
  .preset-card small { font-size:10px; opacity:.72; }

  .trait-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .trait-card {
    background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.14);
    border-radius:12px; padding:9px 10px; text-align:left; color:#fff; cursor:pointer;
  }
  .trait-card.active { background:rgba(246,196,69,.22); border-color:#f6c445; }
  .trait-card b { font-size:12px; display:block; }
  .trait-card small { font-size:10px; opacity:.75; display:block; margin-top:2px; line-height:1.25; }

  #summary-box {
    background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.12);
    border-radius:12px; padding:10px 12px; font-size:12px; line-height:1.5;
    margin-bottom:10px; color:#dfe6f5;
  }
  #summary-box b { color:#f6c445; }

  #wizard-nav { display:flex; gap:10px; margin-top:10px; }
  .wiz-btn {
    flex:1; padding:13px 16px; border-radius:14px; border:none;
    font-size:15px; font-weight:900; cursor:pointer;
  }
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
<canvas id="preview2d" style="display:none;"></canvas>

<!-- ===== HUD DE JEU (caché pendant la création) ===== -->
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

<!-- ===== CRÉATEUR ÉTAPE PAR ÉTAPE ===== -->
<div id="creator-screen">
  <div id="creator-stage">
    <div id="creator-header">
      <h1>Créer ton <span>Ivoirien(ne)</span></h1>
      <div id="step-badge">Étape 1/4</div>
    </div>
    <div id="preview-name">Yao · Homme ivoirien</div>
  </div>

  <div id="creator-card">
    <div id="steps-track">
      <div class="step-pill active" id="pill-1">1. Visage</div>
      <div class="step-pill" id="pill-2">2. Coiffure</div>
      <div class="step-pill" id="pill-3">3. Tenue</div>
      <div class="step-pill" id="pill-4">4. Personnalité</div>
    </div>

    <!-- ÉTAPE 1 -->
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

    <!-- ÉTAPE 2 -->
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

    <!-- ÉTAPE 3 -->
    <div class="wizard-step" id="step-3">
      <div class="wiz-section">
        <div class="wiz-title">👕 Tenue</div>
        <div class="wiz-hint">Choisis le style vestimentaire de ton personnage à Abidjan.</div>
        <div class="chips" id="outfit-chips"></div>
      </div>
    </div>

    <!-- ÉTAPE 4 -->
    <div class="wizard-step" id="step-4">
      <div class="wiz-section">
        <div class="wiz-title">🧠 Personnalité (style Sims)</div>
        <div class="wiz-hint">Ta personnalité change tes bonus dans la ville.</div>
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
// ============================================================
//  GESTION ERREUR VISIBLE
// ============================================================
function showFatalError(msg) {
  const el = document.getElementById('fatal-error');
  if (!el) return;
  el.textContent = '⚠ ' + msg;
  el.style.display = 'block';
}
window.addEventListener('error', function(e) {
  if (e && e.message) showFatalError(e.message);
});

// ============================================================
//  DONNÉES DU CRÉATEUR
// ============================================================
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

var AVATAR_UI = {
  name: 'Yao',
  persona: 'classique',
  skin: '#5c3824',
  face: 'carre',
  hair: 'fade',
  beard: 'goatee',
  outfit: 'chemise',
  trait: 'fetard'
};

var currentStep = 1;
var use3D = false;
var gameStarted = false;
var myId = null;
var socket = null;

var state = {
  me: null,
  players: {},
  keys: {},
  joy: { active:false, id:null, dx:0, dy:0, radius:50, cx:0, cy:0 },
  money: 5000,
  faim: 100,
  energie: 100,
  joie: 100,
  driving: false,
  zone: 'Toits Rouges'
};

var ZONES = [
  { name:'Toits Rouges', x:0,    z:0,    desc:'Quartier résidentiel' },
  { name:'Plateau',      x:15,   z:-105, desc:'Tours & affaires' },
  { name:'Cocody',       x:95,   z:10,   desc:'Villas & piscines' },
  { name:'Yopougon',     x:-95,  z:5,    desc:'Maquis & ambiance' },
  { name:'Port-Bouët',   x:20,   z:230,  desc:'Plage & océan' },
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
//  PORTRAIT 2D TOUJOURS FONCTIONNEL (APERÇU GARANTI)
// ============================================================
var previewCanvas = document.getElementById('preview2d');
var pctx = previewCanvas.getContext('2d');

function resizePreview2D() {
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = previewCanvas.clientWidth || window.innerWidth;
  var h = previewCanvas.clientHeight || window.innerHeight * 0.44;
  previewCanvas.width = Math.round(w * dpr);
  previewCanvas.height = Math.round(h * dpr);
  pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawPreview2D() {
  var w = previewCanvas.clientWidth || window.innerWidth;
  var h = previewCanvas.clientHeight || Math.round(window.innerHeight * 0.44);
  if (previewCanvas.width < 10) resizePreview2D();
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  pctx.clearRect(0, 0, w, h);

  // Fond studio chaleureux
  var bg = pctx.createRadialGradient(w * 0.5, h * 0.42, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
  bg.addColorStop(0, '#4a283a');
  bg.addColorStop(0.45, '#221224');
  bg.addColorStop(1, '#07040b');
  pctx.fillStyle = bg;
  pctx.fillRect(0, 0, w, h);

  // Bokeh doré
  for (var i = 0; i < 14; i++) {
    var bx = ((i * 97) % 100) / 100 * w;
    var by = (15 + (i * 53) % 60) / 100 * h;
    var br = 12 + (i % 5) * 8;
    var gr = pctx.createRadialGradient(bx, by, 0, bx, by, br);
    gr.addColorStop(0, 'rgba(255,190,110,0.16)');
    gr.addColorStop(1, 'rgba(255,190,110,0)');
    pctx.fillStyle = gr;
    pctx.fillRect(bx - br, by - br, br * 2, br * 2);
  }

  var cx = w * 0.5;
  var cy = h * 0.43;
  var scale = Math.min(w / 360, h / 320);
  pctx.save();
  pctx.translate(cx, cy);
  pctx.scale(scale, scale);

  var skin = AVATAR_UI.skin;
  var outfit = AVATAR_UI.outfit;
  var hair = AVATAR_UI.hair;
  var beard = AVATAR_UI.beard;
  var face = AVATAR_UI.face;

  // Halo
  var halo = pctx.createRadialGradient(0, 10, 20, 0, 10, 170);
  halo.addColorStop(0, 'rgba(246,196,69,0.16)');
  halo.addColorStop(1, 'rgba(246,196,69,0)');
  pctx.fillStyle = halo;
  pctx.fillRect(-180, -170, 360, 340);

  // Épaules / Tenue
  pctx.save();
  if (outfit === 'chemise') pctx.fillStyle = '#1e5aa8';
  else if (outfit === 'boubou') pctx.fillStyle = '#e6951a';
  else if (outfit === 'wax') pctx.fillStyle = '#c2185b';
  else if (outfit === 'costume') pctx.fillStyle = '#1b2333';
  else if (outfit === 'elephants') pctx.fillStyle = '#f77f00';
  else pctx.fillStyle = '#d9dde3';

  pctx.beginPath();
  pctx.moveTo(-135, 175);
  pctx.quadraticCurveTo(-120, 85, -48, 72);
  pctx.lineTo(48, 72);
  pctx.quadraticCurveTo(120, 85, 135, 175);
  pctx.closePath();
  pctx.fill();

  // Motifs boubou / wax / éléphants / costume
  if (outfit === 'boubou') {
    pctx.strokeStyle = '#1e88e5'; pctx.lineWidth = 6;
    for (var gx = -100; gx <= 100; gx += 34) {
      pctx.beginPath(); pctx.moveTo(gx, 80); pctx.lineTo(gx, 175); pctx.stroke();
    }
    pctx.fillStyle = '#fdd835';
    for (var gx2 = -80; gx2 <= 80; gx2 += 34)
      for (var gy = 100; gy <= 165; gy += 30) {
        pctx.beginPath(); pctx.arc(gx2, gy, 5, 0, Math.PI * 2); pctx.fill();
      }
  } else if (outfit === 'wax') {
    pctx.strokeStyle = '#fdd835'; pctx.lineWidth = 4;
    for (var wx = -110; wx <= 110; wx += 38) {
      pctx.beginPath(); pctx.moveTo(wx, 80); pctx.lineTo(wx, 175); pctx.stroke();
    }
  } else if (outfit === 'costume') {
    pctx.fillStyle = '#ffffff';
    pctx.beginPath(); pctx.moveTo(-26, 72); pctx.lineTo(0, 125); pctx.lineTo(26, 72); pctx.closePath(); pctx.fill();
    pctx.fillStyle = '#c62828';
    pctx.beginPath(); pctx.moveTo(-7, 84); pctx.lineTo(7, 84); pctx.lineTo(10, 140); pctx.lineTo(0, 152); pctx.lineTo(-10, 140); pctx.closePath(); pctx.fill();
  } else if (outfit === 'elephants') {
    pctx.fillStyle = '#ffffff';
    pctx.fillRect(-90, 110, 180, 16);
    pctx.fillStyle = '#009e60';
    pctx.fillRect(-90, 126, 180, 8);
  } else if (outfit === 'chemise') {
    pctx.strokeStyle = 'rgba(255,255,255,0.35)'; pctx.lineWidth = 2;
    pctx.beginPath(); pctx.moveTo(0, 75); pctx.lineTo(0, 175); pctx.stroke();
  }

  // Col
  pctx.fillStyle = skin;
  pctx.beginPath();
  pctx.moveTo(-24, 60); pctx.lineTo(24, 60); pctx.lineTo(28, 92); pctx.lineTo(-28, 92); pctx.closePath();
  pctx.fill();
  pctx.restore();

  // Cou
  pctx.fillStyle = skin;
  pctx.fillRect(-20, 35, 40, 45);

  // Forme de tête selon visage
  pctx.save();
  if (face === 'carre') pctx.scale(1.04, 1.06);
  else if (face === 'fin') pctx.scale(0.92, 1.06);
  else if (face === 'rond') pctx.scale(1.08, 0.98);
  else pctx.scale(0.98, 1.02);

  // Oreilles
  pctx.fillStyle = skin;
  pctx.beginPath(); pctx.ellipse(-62, -2, 10, 18, 0, 0, Math.PI * 2); pctx.fill();
  pctx.beginPath(); pctx.ellipse(62, -2, 10, 18, 0, 0, Math.PI * 2); pctx.fill();

  // Crâne
  var gradHead = pctx.createRadialGradient(-18, -35, 8, 0, -10, 85);
  gradHead.addColorStop(0, skin);
  gradHead.addColorStop(1, 'rgba(0,0,0,0.35)');
  pctx.fillStyle = skin;
  pctx.beginPath();
  pctx.ellipse(0, -10, 54, 68, 0, 0, Math.PI * 2);
  pctx.fill();
  pctx.fillStyle = gradHead;
  pctx.beginPath();
  pctx.ellipse(0, -10, 54, 68, 0, 0, Math.PI * 2);
  pctx.fill();

  // Mâchoire
  pctx.fillStyle = skin;
  pctx.beginPath();
  pctx.roundRect(-40, 5, 80, 52, 24);
  pctx.fill();

  // Coiffure
  pctx.fillStyle = '#0e0d0c';
  if (hair === 'fade') {
    pctx.beginPath();
    pctx.ellipse(0, -48, 50, 34, 0, Math.PI, 0);
    pctx.fill();
    pctx.fillRect(-46, -48, 92, 16);
  } else if (hair === 'afro') {
    pctx.beginPath();
    pctx.arc(0, -42, 64, 0, Math.PI * 2);
    pctx.fill();
    pctx.fillStyle = skin;
    pctx.beginPath();
    pctx.ellipse(0, -8, 46, 56, 0, 0, Math.PI * 2);
    pctx.fill();
  } else if (hair === 'dreads') {
    pctx.beginPath();
    pctx.ellipse(0, -44, 54, 32, 0, Math.PI, 0);
    pctx.fill();
    for (var dx = -48; dx <= 48; dx += 16) {
      pctx.fillRect(dx - 4, -52, 8, 42 + ((dx + 50) % 3) * 10);
    }
  } else {
    pctx.beginPath();
    pctx.ellipse(0, -46, 48, 26, 0, Math.PI, 0);
    pctx.fill();
  }

  // Sourcils
  pctx.strokeStyle = '#0e0d0c'; pctx.lineWidth = 5; pctx.lineCap = 'round';
  pctx.beginPath(); pctx.moveTo(-32, -22); pctx.lineTo(-10, -25); pctx.stroke();
  pctx.beginPath(); pctx.moveTo(10, -25); pctx.lineTo(32, -22); pctx.stroke();

  // Yeux
  pctx.fillStyle = '#f5f5f5';
  pctx.beginPath(); pctx.ellipse(-21, -10, 11, 7, 0, 0, Math.PI * 2); pctx.fill();
  pctx.beginPath(); pctx.ellipse(21, -10, 11, 7, 0, 0, Math.PI * 2); pctx.fill();
  pctx.fillStyle = '#1a120d';
  pctx.beginPath(); pctx.arc(-20, -10, 5, 0, Math.PI * 2); pctx.fill();
  pctx.beginPath(); pctx.arc(20, -10, 5, 0, Math.PI * 2); pctx.fill();
  pctx.fillStyle = '#fff';
  pctx.beginPath(); pctx.arc(-22, -12, 1.8, 0, Math.PI * 2); pctx.fill();
  pctx.beginPath(); pctx.arc(18, -12, 1.8, 0, Math.PI * 2); pctx.fill();

  // Nez africain
  pctx.fillStyle = 'rgba(0,0,0,0.22)';
  pctx.beginPath(); pctx.ellipse(0, 16, 16, 10, 0, 0, Math.PI * 2); pctx.fill();
  pctx.fillStyle = skin;
  pctx.beginPath(); pctx.moveTo(-6, -8); pctx.lineTo(-14, 14); pctx.quadraticCurveTo(0, 24, 14, 14); pctx.lineTo(6, -8); pctx.closePath(); pctx.fill();
  pctx.fillStyle = 'rgba(0,0,0,0.5)';
  pctx.beginPath(); pctx.ellipse(-7, 17, 3.5, 2.2, 0, 0, Math.PI * 2); pctx.fill();
  pctx.beginPath(); pctx.ellipse(7, 17, 3.5, 2.2, 0, 0, Math.PI * 2); pctx.fill();

  // Lèvres
  pctx.fillStyle = '#4a2a21';
  pctx.beginPath(); pctx.ellipse(0, 32, 17, 6, 0, 0, Math.PI * 2); pctx.fill();
  pctx.fillStyle = '#5c352a';
  pctx.beginPath(); pctx.ellipse(0, 37, 15, 6.5, 0, 0, Math.PI * 2); pctx.fill();

  // Barbe
  if (beard === 'goatee') {
    pctx.fillStyle = '#0e0d0c';
    pctx.beginPath(); pctx.ellipse(0, 52, 16, 13, 0, 0, Math.PI * 2); pctx.fill();
    pctx.fillRect(-15, 25, 30, 5);
  } else if (beard === 'full') {
    pctx.fillStyle = '#0e0d0c';
    pctx.beginPath();
    pctx.ellipse(0, 26, 42, 38, 0, 0, Math.PI);
    pctx.fill();
    pctx.fillStyle = skin;
    pctx.beginPath(); pctx.ellipse(0, 28, 20, 12, 0, 0, Math.PI * 2); pctx.fill();
    pctx.fillStyle = '#4a2a21';
    pctx.beginPath(); pctx.ellipse(0, 34, 14, 5, 0, 0, Math.PI * 2); pctx.fill();
  }
  pctx.restore();
  pctx.restore();
}

// ============================================================
//  UI DU CRÉATEUR ÉTAPE PAR ÉTAPE
// ============================================================
function refreshCreatorUI() {
  // Badge étape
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

  // Pseudo
  AVATAR_UI.name = (document.getElementById('pseudo-input').value || '').trim() || 'Yao';
  var presetObj = PRESETS.find(function(p) { return p.id === AVATAR_UI.persona; }) || PRESETS[0];
  document.getElementById('preview-name').textContent = AVATAR_UI.name + ' · ' + presetObj.name;

  // Presets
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
      updateAllPreviews();
    });
    pg.appendChild(b);
  });

  // Peaux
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
      updateAllPreviews();
    });
    sw.appendChild(wrap);
  });

  // Chips génériques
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
        updateAllPreviews();
      });
      wrap.appendChild(b);
    });
  }
  fillChips('face-chips', FACE_SHAPES, AVATAR_UI.face, function(v) { AVATAR_UI.face = v; });
  fillChips('hair-chips', HAIR_STYLES, AVATAR_UI.hair, function(v) { AVATAR_UI.hair = v; });
  fillChips('beard-chips', BEARD_STYLES, AVATAR_UI.beard, function(v) { AVATAR_UI.beard = v; });
  fillChips('outfit-chips', OUTFITS, AVATAR_UI.outfit, function(v) { AVATAR_UI.outfit = v; });

  // Traits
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

  // Récap
  var skinName = (SKIN_TONES.find(function(s){return s.hex===AVATAR_UI.skin;})||{}).name || 'Ivoirien';
  var hairName = (HAIR_STYLES.find(function(h){return h.id===AVATAR_UI.hair;})||{}).label || '';
  var beardName = (BEARD_STYLES.find(function(b){return b.id===AVATAR_UI.beard;})||{}).label || '';
  var outfitName = (OUTFITS.find(function(o){return o.id===AVATAR_UI.outfit;})||{}).label || '';
  var traitObj = TRAITS.find(function(t){return t.id===AVATAR_UI.trait;}) || TRAITS[0];
  document.getElementById('summary-box').innerHTML =
    '<b>' + AVATAR_UI.name + '</b> (' + presetObj.name + ')<br>' +
    'Teint : <b>' + skinName + '</b> · Coiffure : <b>' + hairName + '</b><br>' +
    'Barbe : <b>' + beardName + '</b> · Tenue : <b>' + outfitName + '</b><br>' +
    'Personnalité : <b>' + traitObj.emoji + ' ' + traitObj.name + '</b> — ' + traitObj.desc;
}

// ============================================================
//  NAVIGATION ÉTAPES
// ============================================================
document.getElementById('pseudo-input').addEventListener('input', function() {
  refreshCreatorUI();
});
document.getElementById('btn-prev').addEventListener('click', function() {
  if (currentStep > 1) { currentStep--; refreshCreatorUI(); updateAllPreviews(); }
});
document.getElementById('btn-next').addEventListener('click', function() {
  if (currentStep < 4) {
    currentStep++;
    refreshCreatorUI();
    updateAllPreviews();
  } else {
    enterGame();
  }
});

// ============================================================
//  CHARGEMENT ROBUSTE DE THREE.JS (3 CDN EN SECOURS)
// ============================================================
var THREE_CDNS = [
  'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
  'https://unpkg.com/three@0.128.0/build/three.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
];
function loadThreeJS(idx) {
  if (window.THREE) { tryInit3D(); return; }
  if (idx >= THREE_CDNS.length) {
    // Pas de 3D : le mode 2.5D prend le relais automatiquement
    return;
  }
  var s = document.createElement('script');
  s.src = THREE_CDNS[idx];
  s.onload = function() {
    if (window.THREE) tryInit3D();
    else loadThreeJS(idx + 1);
  };
  s.onerror = function() { loadThreeJS(idx + 1); };
  document.head.appendChild(s);
}

// ============================================================
//  INIT 3D (PROTÉGÉE PAR TRY/CATCH)
// ============================================================
var renderer3D = null, scene3D = null, creatorScene3D = null, camera3D = null;
var preview3DAvatar = null, sun3D = null, fill3D = null, laguneMat3D = null, oceanMat3D = null;

function makeEnvCube() {
  var faces = [];
  for (var i = 0; i < 6; i++) {
    var c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 64);
    if (i === 2) { g.addColorStop(0, '#101a3a'); g.addColorStop(1, '#263a6a'); }
    else if (i === 3) { g.addColorStop(0, '#2a1a18'); g.addColorStop(1, '#0c080a'); }
    else { g.addColorStop(0, '#ff9a5a'); g.addColorStop(0.45, '#8a3a5a'); g.addColorStop(0.55, '#1c1430'); g.addColorStop(1, '#0a0812'); }
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    faces.push(c);
  }
  var tex = new THREE.CubeTexture(faces);
  tex.needsUpdate = true;
  return tex;
}

function skyVert() {
  return 'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
}
function skyFrag() {
  return 'varying vec3 vDir; void main() { vec3 d = normalize(vDir); float y = d.y; vec3 horizon = vec3(1.15, 0.55, 0.28); vec3 mid = vec3(0.45, 0.25, 0.45); vec3 top = vec3(0.05, 0.07, 0.20); vec3 col = mix(horizon, mid, smoothstep(-0.05, 0.32, y)); col = mix(col, top, smoothstep(0.22, 0.85, y)); vec3 sunDir = normalize(vec3(-0.45, 0.18, -0.85)); float sd = max(dot(d, sunDir), 0.0); col += vec3(1.6, 1.0, 0.55) * pow(sd, 24.0); gl_FragColor = vec4(col, 1.0); }';
}

function tryInit3D() {
  if (renderer3D) return;
  try {
    var canvas = document.getElementById('scene');
    renderer3D = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    renderer3D.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer3D.setSize(window.innerWidth, window.innerHeight);
    renderer3D.shadowMap.enabled = true;
    renderer3D.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer3D.toneMapping = THREE.ACESFilmicToneMapping;
    renderer3D.toneMappingExposure = 1.1;
    renderer3D.outputEncoding = THREE.sRGBEncoding;

    var envCube = makeEnvCube();
    camera3D = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 600);

    // Scène studio créateur
    creatorScene3D = new THREE.Scene();
    creatorScene3D.environment = envCube;
    creatorScene3D.background = new THREE.Color(0x120a16);

    var floor = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshStandardMaterial({ color: 0x0d0a14, roughness: 0.22, metalness: 0.75, envMapIntensity: 1.2 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    creatorScene3D.add(floor);

    var keyL = new THREE.SpotLight(0xffd0a0, 3.2, 30, Math.PI / 5, 0.5, 1.4);
    keyL.position.set(2.2, 5, 3.2); keyL.target.position.set(0, 1.15, 0);
    keyL.castShadow = true; keyL.shadow.mapSize.set(512, 512);
    creatorScene3D.add(keyL, keyL.target);

    var rimL = new THREE.SpotLight(0x6688ff, 2.5, 30, Math.PI / 5, 0.5, 1.4);
    rimL.position.set(-3, 4, -2); rimL.target.position.set(0, 1.15, 0);
    creatorScene3D.add(rimL, rimL.target);
    creatorScene3D.add(new THREE.HemisphereLight(0xffa070, 0x221626, 0.75));

    // Scène de jeu
    scene3D = new THREE.Scene();
    scene3D.environment = envCube;
    scene3D.fog = new THREE.FogExp2(0x3a1e2e, 0.0075);

    var skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(480, 20, 14),
      new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: skyVert(), fragmentShader: skyFrag(), fog: false, depthWrite: false })
    );
    skyDome.renderOrder = -1;
    scene3D.add(skyDome);

    sun3D = new THREE.DirectionalLight(0xffb070, 2.1);
    sun3D.position.set(-45, 22, -55);
    sun3D.castShadow = true;
    sun3D.shadow.mapSize.set(512, 512);
    sun3D.shadow.camera.near = 1; sun3D.shadow.camera.far = 130;
    sun3D.shadow.camera.left = -45; sun3D.shadow.camera.right = 45;
    sun3D.shadow.camera.top = 45; sun3D.shadow.camera.bottom = -45;
    scene3D.add(sun3D);

    scene3D.add(new THREE.HemisphereLight(0xff9a70, 0x1e1024, 0.9));
    fill3D = new THREE.DirectionalLight(0x5577cc, 0.55);
    fill3D.position.set(35, 18, 40);
    scene3D.add(fill3D);

    // Monde
    var world = new THREE.Group();
    scene3D.add(world);

    var ground = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600),
      new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.72, metalness: 0.16, envMapIntensity: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    world.add(ground);

    var path = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 42),
      new THREE.MeshStandardMaterial({ color: 0x5a4a34, roughness: 0.95 })
    );
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.02, 0);
    world.add(path);

    // Flaques
    for (var p = 0; p < 12; p++) {
      var pud = new THREE.Mesh(
        new THREE.CircleGeometry(1 + Math.random() * 2, 16),
        new THREE.MeshStandardMaterial({ color: 0x080c14, roughness: 0.06, metalness: 0.9, envMapIntensity: 2.4, transparent: true, opacity: 0.8 })
      );
      pud.rotation.x = -Math.PI / 2;
      pud.position.set((Math.random() - 0.5) * 80, 0.04, (Math.random() - 0.5) * 80);
      world.add(pud);
    }

    // Normal map eau simple
    var wc = document.createElement('canvas'); wc.width = 128; wc.height = 128;
    var wx = wc.getContext('2d'); wx.fillStyle = 'rgb(128,128,255)'; wx.fillRect(0,0,128,128);
    for (var wi = 0; wi < 120; wi++) {
      var wpx = Math.random()*128, wpy = Math.random()*128, wr = 3+Math.random()*10;
      var wg = wx.createRadialGradient(wpx,wpy,0,wpx,wpy,wr);
      wg.addColorStop(0,'rgba(165,165,255,0.5)'); wg.addColorStop(1,'rgba(128,128,255,0)');
      wx.fillStyle = wg; wx.beginPath(); wx.arc(wpx,wpy,wr,0,Math.PI*2); wx.fill();
    }
    var wnTex = new THREE.CanvasTexture(wc);
    wnTex.wrapS = wnTex.wrapT = THREE.RepeatWrapping;

    laguneMat3D = new THREE.MeshStandardMaterial({
      color: 0x0a2a44, roughness: 0.12, metalness: 0.8, envMapIntensity: 2.0,
      normalMap: wnTex.clone(), normalScale: new THREE.Vector2(0.7, 0.7)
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
      color: 0x04202e, roughness: 0.1, metalness: 0.85, envMapIntensity: 2.4,
      normalMap: wnTex.clone(), normalScale: new THREE.Vector2(1.0, 1.0)
    });
    oceanMat3D.normalMap.wrapS = oceanMat3D.normalMap.wrapT = THREE.RepeatWrapping;
    oceanMat3D.normalMap.repeat.set(12, 12);
    var ocean = new THREE.Mesh(new THREE.PlaneGeometry(600, 220), oceanMat3D);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(0, 0.12, 380);
    world.add(ocean);

    // Bâtiments fenêtres allumées
    function makeBuilding(w, h, d, baseColor, litColor, litRatio) {
      var cm = document.createElement('canvas'), ce = document.createElement('canvas');
      cm.width = cm.height = 256; ce.width = ce.height = 256;
      var mx = cm.getContext('2d'), ex = ce.getContext('2d');
      mx.fillStyle = baseColor; mx.fillRect(0,0,256,256);
      ex.fillStyle = '#000'; ex.fillRect(0,0,256,256);
      var cols = Math.max(3, Math.round(w * 1.4));
      var rows = Math.max(2, Math.round(h * 1.4));
      var cw = 256 / cols, ch = 256 / rows;
      var ww = cw * 0.62, wh = ch * 0.58;
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var ox = x*cw + (cw-ww)/2, oy = y*ch + (ch-wh)/2;
          mx.fillStyle = '#08080c'; mx.fillRect(ox, oy, ww, wh);
          if (Math.random() < litRatio) { ex.fillStyle = litColor; ex.fillRect(ox, oy, ww, wh); }
        }
      }
      var mt = new THREE.CanvasTexture(cm); mt.encoding = THREE.sRGBEncoding;
      var et = new THREE.CanvasTexture(ce);
      var side = new THREE.MeshStandardMaterial({
        map: mt, emissiveMap: et, emissive: 0xffffff, emissiveIntensity: 1.3,
        roughness: 0.85, metalness: 0.12, envMapIntensity: 0.6
      });
      var top = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.9 });
      return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side,side,top,top,side,side]);
    }

    // Toits Rouges
    var colors = ['#c19a6b','#a87050','#d4a373','#8b6f47','#b5895a','#c9a875'];
    for (var i = 0; i < 10; i++) {
      var ang = (i / 10) * Math.PI * 2 + 0.3;
      var r = 22 + (i % 4) * 4;
      var hx = Math.cos(ang) * r, hz = Math.sin(ang) * r;
      if (hz > 40) continue;
      var hw = 6 + (i % 3) * 1.5, hh = 4.2 + (i % 2) * 1.4, hd = 6 + (i % 2) * 1.5;
      var house = makeBuilding(hw, hh, hd, colors[i % colors.length], '#ffbb66', 0.55);
      house.position.set(hx, hh/2, hz);
      house.rotation.y = i * 0.7;
      house.castShadow = true;
      world.add(house);
      var roof = new THREE.Mesh(
        new THREE.ConeGeometry(Math.max(hw, hd) * 0.85, 2.0, 4),
        new THREE.MeshStandardMaterial({ color: 0x8b2a2a, roughness: 0.75 })
      );
      roof.position.set(hx, hh + 1.0, hz);
      roof.rotation.y = house.rotation.y + Math.PI / 4;
      world.add(roof);
    }

    // Plateau skyline
    var towers = [
      { x:0, z:-105, w:14, h:50, d:14, c:'#1e3a5c', lit:0.35 },
      { x:-25, z:-125, w:12, h:64, d:12, c:'#2a3a4a', lit:0.4 },
      { x:25, z:-115, w:16, h:44, d:12, c:'#3a2a1a', lit:0.3 },
      { x:-12, z:-95, w:10, h:36, d:10, c:'#1a2a3a', lit:0.55 },
      { x:15, z:-90, w:12, h:34, d:12, c:'#4a3a2a', lit:0.45 },
      { x:5, z:-140, w:10, h:92, d:10, c:'#22283a', lit:0.6, landmark:true }
    ];
    towers.forEach(function(t) {
      var b = makeBuilding(t.w, t.h, t.d, t.c, '#ffd27a', t.lit);
      b.position.set(t.x, t.h/2, t.z);
      world.add(b);
      if (t.landmark) {
        var beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.7, 10, 8),
          new THREE.MeshStandardMaterial({ color:0xff3333, emissive:0xff2222, emissiveIntensity:4 })
        );
        beacon.position.set(t.x, t.h + 3, t.z);
        world.add(beacon);
      }
    });

    // Cocody villas + piscines
    for (var c = 0; c < 6; c++) {
      var vx = 75 + (c % 3) * 14, vz = -20 + c * 10;
      var villa = makeBuilding(8, 5.2, 8, '#e8d4b0', '#ffcc77', 0.45);
      villa.position.set(vx, 2.6, vz);
      world.add(villa);
      var pool = new THREE.Mesh(
        new THREE.CircleGeometry(2.2, 16),
        new THREE.MeshStandardMaterial({ color:0x2a8ec7, roughness:0.06, metalness:0.5, envMapIntensity:2.2 })
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(vx + 6, 0.18, vz + 2);
      world.add(pool);
    }

    // Yopougon maquis
    var ycolors = ['#e85d5d','#d4a373','#f0a020','#3a8d5c','#c62828'];
    for (var y = 0; y < 8; y++) {
      var yx = -75 - (y % 3) * 12, yz = -25 + y * 8;
      var mq = makeBuilding(5.5, 3.6, 5.5, ycolors[y % ycolors.length], '#ffe0aa', 0.6);
      mq.position.set(yx, 1.8, yz);
      world.add(mq);
    }

    // Palmiers & lampadaires
    for (var pm = 0; pm < 18; pm++) {
      var px = (Math.random() - 0.5) * 180;
      var pz = (Math.random() - 0.5) * 130 + 5;
      if (pz > 40 && pz < 210) continue;
      if (Math.abs(px) < 7 && Math.abs(pz) < 20) continue;
      var palm = new THREE.Group();
      var trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.22, 5.2, 7),
        new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 })
      );
      trunk.position.y = 2.6; palm.add(trunk);
      var leafMat = new THREE.MeshStandardMaterial({ color: 0x2a5a2a, roughness: 0.75, side: THREE.DoubleSide });
      for (var lf = 0; lf < 7; lf++) {
        var la = (lf / 7) * Math.PI * 2;
        var leaf = new THREE.Mesh(new THREE.ConeGeometry(0.3, 2.4, 4), leafMat);
        leaf.position.set(Math.cos(la)*1.0, 5.1, Math.sin(la)*1.0);
        leaf.rotation.z = Math.cos(la)*1.1;
        leaf.rotation.x = Math.sin(la)*1.1;
        palm.add(leaf);
      }
      palm.position.set(px, 0, pz);
      palm.scale.setScalar(0.8 + (pm % 3) * 0.15);
      world.add(palm);
    }

    for (var lm = 0; lm < 6; lm++) {
      var a = (lm / 6) * Math.PI * 2 + 0.4;
      var lamp = new THREE.Group();
      var pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 5.2, 7),
        new THREE.MeshStandardMaterial({ color:0x1a1a1a, metalness:0.8, roughness:0.4 })
      );
      pole.position.y = 2.6; lamp.add(pole);
      var bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 10, 8),
        new THREE.MeshStandardMaterial({ color:0xffe4a8, emissive:0xffaa44, emissiveIntensity:4.5 })
      );
      bulb.position.set(0.7, 5.0, 0); lamp.add(bulb);
      if (lm < 3) {
        var pl = new THREE.PointLight(0xffb060, 2.0, 15, 2);
        pl.position.set(0.7, 5.0, 0); lamp.add(pl);
      }
      lamp.position.set(Math.cos(a)*20, 0, Math.sin(a)*20);
      world.add(lamp);
    }

    use3D = true;
    // Prévenir l'utilisateur que le studio 3D est prêt
    document.getElementById('preview2d').style.display = 'none';
    updateAllPreviews();
  } catch (err) {
    console.warn('3D désactivée, mode 2.5D actif:', err);
    use3D = false;
    document.getElementById('preview2d').style.display = 'block';
    updateAllPreviews();
  }
}

// ============================================================
//  CONSTRUCTEUR AVATAR 3D AFRICAIN
// ============================================================
function buildAfricanAvatar3D(app) {
  var g = new THREE.Group();
  var skinMat = new THREE.MeshStandardMaterial({ color: app.skin || '#5c3824', roughness: 0.55, metalness: 0.02 });
  var lipMat = new THREE.MeshStandardMaterial({ color: 0x4a2a21, roughness: 0.45 });
  var hairMat = new THREE.MeshStandardMaterial({ color: 0x0e0d0c, roughness: 0.92 });
  var eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf7f7f7, roughness: 0.2 });
  var irisMat = new THREE.MeshStandardMaterial({ color: 0x1a120d, roughness: 0.2 });
  var pantsDark = new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.78 });
  var pantsJean = new THREE.MeshStandardMaterial({ color: 0x1e2a40, roughness: 0.82 });
  var blackShoe = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.5 });
  var whiteShoe = new THREE.MeshStandardMaterial({ color: 0xe8ebef, roughness: 0.55 });

  var shirtMat, sleeveMat, pantsMat, shoeMat;
  if (app.outfit === 'chemise') { shirtMat = new THREE.MeshStandardMaterial({ color:0x1e5aa8, roughness:0.55 }); sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = blackShoe; }
  else if (app.outfit === 'boubou') { shirtMat = new THREE.MeshStandardMaterial({ color:0xe6951a, roughness:0.65 }); sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = blackShoe; }
  else if (app.outfit === 'wax') { shirtMat = new THREE.MeshStandardMaterial({ color:0xc2185b, roughness:0.6 }); sleeveMat = shirtMat; pantsMat = pantsJean; shoeMat = whiteShoe; }
  else if (app.outfit === 'costume') { shirtMat = new THREE.MeshStandardMaterial({ color:0x1c2433, roughness:0.62 }); sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = blackShoe; }
  else if (app.outfit === 'elephants') { shirtMat = new THREE.MeshStandardMaterial({ color:0xf77f00, roughness:0.55 }); sleeveMat = shirtMat; pantsMat = pantsDark; shoeMat = whiteShoe; }
  else { shirtMat = new THREE.MeshStandardMaterial({ color:0xeceff1, roughness:0.6 }); sleeveMat = shirtMat; pantsMat = pantsJean; shoeMat = whiteShoe; }

  var torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.02;
  g.add(torsoGroup);

  var hips = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.22, 14), pantsMat);
  hips.position.y = 0.02; torsoGroup.add(hips);

  var chest = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.56, 14), shirtMat);
  chest.position.y = 0.38; chest.scale.set(1.08, 1, 0.68); torsoGroup.add(chest);

  var shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), shirtMat);
  shoulders.position.y = 0.62; shoulders.scale.set(1.22, 0.55, 0.7); torsoGroup.add(shoulders);

  if (app.outfit === 'boubou') {
    var drape = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.38, 0.85, 16), shirtMat);
    drape.position.y = 0.08; drape.scale.set(1.1, 1, 0.82); torsoGroup.add(drape);
  } else if (app.outfit === 'costume') {
    var vShirt = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.28), new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.5 }));
    vShirt.position.set(0, 0.46, 0.195); torsoGroup.add(vShirt);
    var tie = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.02), new THREE.MeshStandardMaterial({ color:0xc62828, roughness:0.45 }));
    tie.position.set(0, 0.44, 0.208); torsoGroup.add(tie);
  } else if (app.outfit === 'elephants') {
    var band = new THREE.Mesh(new THREE.CylinderGeometry(0.292, 0.292, 0.08, 14), new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.5 }));
    band.position.y = 0.42; band.scale.set(1.08, 1, 0.69); torsoGroup.add(band);
    var gband = new THREE.Mesh(new THREE.CylinderGeometry(0.293, 0.293, 0.04, 14), new THREE.MeshStandardMaterial({ color:0x009e60, roughness:0.5 }));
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
    topHair.position.set(0, 0.19, -0.015); topHair.scale.set(0.98, 1, 1.1); head.add(topHair);
    var capFront = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), hairMat);
    capFront.position.set(0, 0.11, -0.02); capFront.scale.set(1.02, 0.65, 1.02); head.add(capFront);
  } else if (app.hair === 'afro') {
    var afro = new THREE.Mesh(new THREE.SphereGeometry(0.265, 14, 12), hairMat);
    afro.position.set(0, 0.135, -0.025); afro.scale.set(1.06, 0.96, 1.05); head.add(afro);
  } else if (app.hair === 'dreads') {
    var baseCap = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), hairMat);
    baseCap.position.set(0, 0.115, -0.015); baseCap.scale.set(1.02, 0.72, 1.02); head.add(baseCap);
    for (var d = 0; d < 14; d++) {
      var ang = (d / 14) * Math.PI * 2;
      var lock = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.24 + (d % 3) * 0.04, 6), hairMat);
      lock.position.set(Math.cos(ang)*0.185, 0.10 + (d % 2)*0.03, Math.sin(ang)*0.185 - 0.02);
      lock.rotation.z = Math.cos(ang)*0.22;
      lock.rotation.x = Math.sin(ang)*0.22;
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
  leftArm.add(lUpper);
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
  rightArm.add(rUpper);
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
  leftLeg.add(new THREE.Mesh(legGeo, pantsMat));
  var lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.29), shoeMat);
  lShoe.position.set(0, -0.94, 0.055); leftLeg.add(lShoe);

  var rightLeg = new THREE.Group();
  rightLeg.position.set(0.135, 0.96, 0);
  g.add(rightLeg);
  rightLeg.add(new THREE.Mesh(legGeo, pantsMat));
  var rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.29), shoeMat);
  rShoe.position.set(0, -0.94, 0.055); rightLeg.add(rShoe);

  // Voiture
  var car = new THREE.Group();
  var cBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.68, 4.0),
    new THREE.MeshStandardMaterial({ color:0xf6c445, roughness:0.3, metalness:0.7, envMapIntensity:1.4 })
  );
  cBody.position.y = 0.68;
  var cCab = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 0.58, 1.95),
    new THREE.MeshStandardMaterial({ color:0x0c1018, roughness:0.15, metalness:0.8, envMapIntensity:1.8 })
  );
  cCab.position.set(0, 1.2, -0.12);
  var wm = new THREE.MeshStandardMaterial({ color:0x0a0a0a, roughness:0.85 });
  var wg = new THREE.CylinderGeometry(0.35, 0.35, 0.27, 12);
  [[-1,0.36,1.2],[1,0.36,1.2],[-1,0.36,-1.2],[1,0.36,-1.2]].forEach(function(p) {
    var w = new THREE.Mesh(wg, wm); w.rotation.z = Math.PI / 2;
    w.position.set(p[0], p[1], p[2]); car.add(w);
  });
  var hMat = new THREE.MeshStandardMaterial({ color:0xfff2c0, emissive:0xffe4a0, emissiveIntensity:4 });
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

function updateAllPreviews() {
  if (!gameStarted && document.getElementById('preview2d').style.display !== 'none') {
    drawPreview2D();
  }
  if (use3D && creatorScene3D && !gameStarted) {
    if (preview3DAvatar) creatorScene3D.remove(preview3DAvatar);
    preview3DAvatar = buildAfricanAvatar3D(AVATAR_UI);
    creatorScene3D.add(preview3DAvatar);
  }
}

// ============================================================
//  ENTRÉE DANS LE JEU
// ============================================================
function enterGame() {
  if (gameStarted) return;
  gameStarted = true;
  document.getElementById('creator-screen').style.display = 'none';
  document.getElementById('hud').classList.add('visible');
  if (preview3DAvatar && creatorScene3D) {
    creatorScene3D.remove(preview3DAvatar);
    preview3DAvatar = null;
  }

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
      var isMe = (p.id === myId);
      var app = isMe ? AVATAR_UI : (p.appearance || AVATAR_UI);
      if (use3D && scene3D) {
        p.mesh = buildAfricanAvatar3D(app);
        p.mesh.add(makeNameTag(isMe ? p.name + ' (toi)' : p.name));
        p.mesh.position.set(p.x, 0, p.z);
        scene3D.add(p.mesh);
      }
      if (isMe) state.me = p;
    });
    updateOnline();
    refreshHud();
  });

  socket.on('playerJoined', function(p) {
    state.players[p.id] = p;
    if (use3D && scene3D) {
      p.mesh = buildAfricanAvatar3D(p.appearance || AVATAR_UI);
      p.mesh.add(makeNameTag(p.name));
      p.mesh.position.set(p.x, 0, p.z);
      scene3D.add(p.mesh);
    }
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
    var p = state.players[d.id]; if (!p) return;
    p.x = d.x; p.z = d.z; p.rot = d.rot; p.commune = d.commune; p.car = d.car;
  });

  socket.on('chat', function(d) { addChat(d); });
}

// ============================================================
//  HUD & ACTIONS
// ============================================================
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function toast(msg) {
  var el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(function() { el.remove(); }, 2600);
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, function(c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]); }); }
function addChat(d) {
  var log = document.getElementById('chatlog');
  var el = document.createElement('div'); el.className = 'msg';
  el.innerHTML = '<b style="color:' + d.color + '">' + escapeHtml(d.name) + '</b> : ' + escapeHtml(d.text);
  log.appendChild(el); log.scrollTop = log.scrollHeight;
}
function fmt(n) { return Math.round(n).toLocaleString('fr-FR'); }
function updateOnline() {
  var n = Object.keys(state.players).length;
  document.getElementById('online-count').textContent = n;
  document.getElementById('zone-notif').textContent = n;
}
function refreshHud() {
  document.getElementById('money-pill').textContent = fmt(state.money) + ' F';
  setMini('m-faim', state.faim); setMini('m-energie', state.energie); setMini('m-joie', state.joie);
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
  closeModals(); refreshHud();
};
window.phoneAction = function(action) {
  var isBoss = AVATAR_UI.trait === 'bosseur';
  var isSocial = AVATAR_UI.trait === 'social';
  if (action === 'garba') {
    if (isSocial) { state.faim = clamp(state.faim + 45, 0, 100); toast('🍛 Garba offert'); closeModals(); refreshHud(); return; }
    if (state.money < 500) return toast('❌ Pas assez de FCFA');
    state.money -= 500; state.faim = clamp(state.faim + 45, 0, 100); toast('🍛 Garba livré');
  }
  if (action === 'alloco') {
    if (state.money < 1000) return toast('❌ Pas assez de FCFA');
    state.money -= 1000; state.faim = clamp(state.faim + 35, 0, 100); toast('🍌 Alloco livré');
  }
  if (action === 'job') {
    var gain = isBoss ? 3750 : 2500;
    state.money += gain; state.energie = clamp(state.energie - 25, 0, 100); toast('💼 +' + fmt(gain) + ' F');
  }
  if (action === 'music') {
    var joy = AVATAR_UI.trait === 'fetard' ? 45 : 30;
    state.joie = clamp(state.joie + joy, 0, 100); toast('🎵 +' + joy + ' joie');
  }
  closeModals(); refreshHud();
};
function closeModals() { document.querySelectorAll('.modal-backdrop').forEach(function(m) { m.classList.remove('open'); }); }
document.querySelectorAll('[data-close]').forEach(function(b) { b.addEventListener('click', closeModals); });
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
  var btn = document.createElement('button'); btn.className = 'card-btn';
  btn.innerHTML = '📍 ' + z.name + '<small>' + z.desc + '</small>';
  btn.addEventListener('click', function() {
    if (!state.me) return;
    state.me.x = z.x; state.me.z = z.z + 7;
    toast('🗺️ Téléporté à ' + z.name); closeModals();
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
  if (state.me && state.me.mesh) state.me.mesh.userData.car.visible = state.driving;
  toast(state.driving ? '🚗 En voiture' : '🚶 À pied');
});
document.getElementById('drink-btn').addEventListener('click', function() {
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
  var zone = document.getElementById('joystick-zone');
  var base = document.getElementById('joystick-base');
  var knob = document.getElementById('joystick-knob');
  function center() {
    var r = base.getBoundingClientRect();
    state.joy.cx = r.left + r.width / 2;
    state.joy.cy = r.top + r.height / 2;
  }
  center(); window.addEventListener('resize', center);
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
  }, { passive: false });
  zone.addEventListener('touchmove', function(e) {
    e.preventDefault();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (t.identifier === state.joy.id) move(t.clientX, t.clientY);
    }
  }, { passive: false });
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
//  BOUCLE DE JEU (3D OU 2.5D SECOURS)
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

function animateAvatar3D(mesh, moving, phase) {
  var u = mesh.userData;
  if (!u) return;
  var swing = moving ? Math.sin(phase) * 0.58 : Math.sin(phase * 0.4) * 0.03;
  if (u.leftArm) u.leftArm.rotation.x = swing;
  if (u.rightArm) u.rightArm.rotation.x = -swing;
  if (u.leftLeg) u.leftLeg.rotation.x = -swing * 0.85;
  if (u.rightLeg) u.rightLeg.rotation.x = swing * 0.85;
}

// Rendu 2.5D de secours si WebGL/Three indisponible
var canvas2D = document.getElementById('scene');
var ctx2D = canvas2D.getContext('2d');
var W2 = window.innerWidth, H2 = window.innerHeight;
function resizeAll() {
  W2 = canvas2D.width = window.innerWidth;
  H2 = canvas2D.height = window.innerHeight;
  resizePreview2D();
  if (use3D && renderer3D && camera3D) {
    camera3D.aspect = window.innerWidth / window.innerHeight;
    camera3D.updateProjectionMatrix();
    renderer3D.setSize(window.innerWidth, window.innerHeight);
  }
}
window.addEventListener('resize', resizeAll);

function drawFallback2D(now) {
  var t = now * 0.001;
  var grad = ctx2D.createLinearGradient(0, 0, 0, H2);
  grad.addColorStop(0, '#0d1026');
  grad.addColorStop(0.45, '#3a1f3a');
  grad.addColorStop(0.62, '#d46a3a');
  grad.addColorStop(0.7, '#1b2a44');
  grad.addColorStop(1, '#060a14');
  ctx2D.fillStyle = grad;
  ctx2D.fillRect(0, 0, W2, H2);

  // Skyline Plateau
  ctx2D.fillStyle = '#14182a';
  for (var i = 0; i < 14; i++) {
    var bw = 26 + (i % 4) * 14;
    var bh = 50 + ((i * 37) % 90);
    var bx = (i * 61) % (W2 - 40);
    ctx2D.fillRect(bx, H2 * 0.52 - bh, bw, bh);
    ctx2D.fillStyle = '#ffd27a';
    for (var wy = 0; wy < bh - 10; wy += 12) {
      for (var wx = 4; wx < bw - 6; wx += 10) {
        if ((i + wx + wy) % 3 === 0) ctx2D.fillRect(bx + wx, H2 * 0.52 - bh + wy + 4, 4, 5);
      }
    }
    ctx2D.fillStyle = '#14182a';
  }

  // Lagune réfléchissante
  ctx2D.fillStyle = 'rgba(20,80,130,0.75)';
  ctx2D.fillRect(0, H2 * 0.52, W2, H2 * 0.16);
  for (var r = 0; r < 18; r++) {
    ctx2D.fillStyle = 'rgba(255,190,110,' + (0.08 + (r % 3) * 0.04) + ')';
    ctx2D.fillRect((r * 47 + t * 12) % W2, H2 * 0.54 + (r * 9) % 60, 50, 2);
  }

  // Sol
  ctx2D.fillStyle = '#1a1e28';
  ctx2D.fillRect(0, H2 * 0.68, W2, H2 * 0.32);

  // Joueur et autres joueurs
  var list = Object.values(state.players);
  list.forEach(function(p) {
    if (p.id === myId || !state.me) return;
    var ox = (p.x - state.me.x) * 6 + W2 / 2;
    var oy = H2 * 0.78 + (p.z - state.me.z) * 3;
    if (ox < -40 || ox > W2 + 40) return;
    drawMiniPerson2D(ox, oy, p.appearance || AVATAR_UI, p.name, false);
  });
  if (state.me) {
    drawMiniPerson2D(W2 / 2, H2 * 0.78, AVATAR_UI, AVATAR_UI.name + ' (toi)', state.driving);
  }
}

function drawMiniPerson2D(x, y, app, name, car) {
  if (car) {
    ctx2D.fillStyle = '#f6c445';
    ctx2D.fillRect(x - 28, y - 22, 56, 20);
    ctx2D.fillStyle = '#10141e';
    ctx2D.fillRect(x - 18, y - 32, 36, 14);
    ctx2D.fillStyle = '#fff2c0';
    ctx2D.fillRect(x + 24, y - 16, 6, 5);
  } else {
    ctx2D.fillStyle = app.skin || '#5c3824';
    ctx2D.beginPath(); ctx2D.arc(x, y - 34, 10, 0, Math.PI * 2); ctx2D.fill();
    ctx2D.fillStyle = app.outfit === 'chemise' ? '#1e5aa8' : app.outfit === 'boubou' ? '#e6951a' : app.outfit === 'costume' ? '#1c2433' : app.outfit === 'elephants' ? '#f77f00' : '#c2185b';
    ctx2D.fillRect(x - 9, y - 24, 18, 22);
    ctx2D.fillStyle = '#14171f';
    ctx2D.fillRect(x - 7, y - 2, 6, 14);
    ctx2D.fillRect(x + 1, y - 2, 6, 14);
  }
  ctx2D.fillStyle = 'rgba(0,0,0,0.65)';
  ctx2D.fillRect(x - 32, y - 56, 64, 16);
  ctx2D.fillStyle = '#fff';
  ctx2D.font = 'bold 10px sans-serif';
  ctx2D.textAlign = 'center';
  ctx2D.fillText(name, x, y - 45);
}

function gameLoop(now) {
  var dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // Aperçu studio tant qu'on est dans le créateur
  if (!gameStarted) {
    if (use3D && renderer3D && creatorScene3D && camera3D) {
      if (preview3DAvatar) {
        preview3DAvatar.rotation.y += dt * 0.45;
        animateAvatar3D(preview3DAvatar, false, now * 0.002);
      }
      camera3D.fov = 40;
      camera3D.position.set(0, 1.45, 3.0);
      camera3D.lookAt(0, 1.15, 0);
      camera3D.updateProjectionMatrix();
      try { renderer3D.render(creatorScene3D, camera3D); } catch (e) {}
    } else {
      drawPreview2D();
    }
    requestAnimationFrame(gameLoop);
    return;
  }

  // Eau animée en 3D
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

    if (use3D && scene3D && state.me.mesh) {
      state.me.mesh.position.set(state.me.x, state.driving ? 0.08 : 0, state.me.z);
      state.me.mesh.rotation.y = state.me.rot;
      state.me.mesh.userData.car.visible = state.driving;
      state.me.mesh.userData.body.visible = !state.driving;
      state.me.mesh.userData.leftLeg.visible = !state.driving;
      state.me.mesh.userData.rightLeg.visible = !state.driving;
      animateAvatar3D(state.me.mesh, moving, walkPhase);

      Object.values(state.players).forEach(function(p) {
        if (p.id === myId || !p.mesh) return;
        var prevX = p.prevX ?? p.x, prevZ = p.prevZ ?? p.z;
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
        sun3D.position.set(state.me.x - 45, 22, state.me.z - 55);
        sun3D.target.position.set(state.me.x, 0, state.me.z);
        sun3D.target.updateMatrixWorld();
      }
      try { renderer3D.render(scene3D, camera3D); } catch (e) {}
    } else {
      drawFallback2D(now);
    }

    if (socket && now - lastNet > 60) {
      lastNet = now;
      socket.emit('move', { x: state.me.x, z: state.me.z, rot: state.me.rot, commune: state.zone, car: state.driving });
    }
    refreshHud();
  }

  requestAnimationFrame(gameLoop);
}

// ============================================================
//  DÉMARRAGE INITIAL (UI D'ABORD, PUIS 3D EN ARRIÈRE-PLAN)
// ============================================================
try {
  resizePreview2D();
  refreshCreatorUI();
  drawPreview2D();
  updateAllPreviews();
  loadThreeJS(0);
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
  console.log('🌍 Abidjan Life 3D v8 (étape par étape) — port ' + PORT);
});