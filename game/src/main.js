// STARFALL CARTOGRAPHER — entry point.
// Wires the canvas, input, HUD and the VOIDCHART loop together.

import { SYSTEMS, systemById, UPGRADES } from './data.js';
import { newGame, applyDemo, logEntry, currentSystem } from './state.js';
import { makeStarfield, makeAsteroids, hashSeed } from './engine.js';
import { renderSystem, renderGalaxy, renderMinimap, renderHud, planetPos } from './render.js';
import { update, plotRoute, beginTravel, startScan, sellOre, buyFuel, buyUpgrade, payPirate, nearestPlanet, nearestSite } from './game.js';
import { sfx, ensureAudio, startDrone, toggleMute } from './audio.js';

const $ = (id) => document.getElementById(id);

const els = {
  canvas: $('game'), minimap: $('minimap'),
  credits: $('r-credits'), fuel: $('r-fuel'), ore: $('r-ore'), data: $('r-data'),
  hull: $('r-hull'), clock: $('r-clock'), rank: $('r-rank'), system: $('r-system'),
  medals: $('r-medals'), fuelBar: $('fuel-bar'), hullBar: $('hull-bar'),
  rank2: $('r-rank2'), charted: $('r-charted'),
  log: $('log'), missions: $('missions'), target: $('target'),
  toast: $('toast'), trade: $('trade'),
  tradeOre: $('trade-ore'), tradeFuel: $('trade-fuel'), tradeCredits: $('trade-credits'),
  btnScan: $('btn-scan'), btnMine: $('btn-mine'), btnTravel: $('btn-travel'),
  btnTrade: $('btn-trade'), btnView: $('btn-view'), btnPay: $('btn-pay'),
};

let state = newGame();
let asteroids = makeAsteroids(state.systemId, 26);
let stars = [];
let miniStars = [];
let input = { up: false, down: false, left: false, right: false, brake: false };
let lastSystemId = state.systemId;
let lastTime = 0;
let demoMode = null;

const params = new URLSearchParams(location.search);
demoMode = params.get('demo');
if (demoMode === 'map' || demoMode === 'orbit' || demoMode === 'surface') {
  applyDemo(state, demoMode);
  asteroids = makeAsteroids(state.systemId, 26);
  lastSystemId = state.systemId;
}

function resize() {
  const stage = $('stage');
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  els.canvas.width = Math.max(320, w * dpr);
  els.canvas.height = Math.max(300, h * dpr);
  els.canvas.style.width = `${w}px`;
  els.canvas.style.height = `${h}px`;
  stars = makeStarfield(2000, 1200, 240, 1337);
  const mw = els.minimap.clientWidth || 320;
  const mh = 150;
  els.minimap.width = mw * dpr;
  els.minimap.height = mh * dpr;
  els.minimap.style.width = `${mw}px`;
  els.minimap.style.height = `${mh}px`;
}
window.addEventListener('resize', resize);
resize();

function systemScreenPos(state, sys, W, H) {
  return { x: 40 + sys.x * (W - 80), y: 40 + sys.y * (H - 110) };
}

function canvasPos(evt) {
  const r = els.canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  return { x: (evt.clientX - r.left) * dpr, y: (evt.clientY - r.top) * dpr };
}

function worldFromScreen(x, y) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = els.canvas.width, H = els.canvas.height;
  return { x: x / dpr - W / dpr / 2 + state.ship.x * 0.55, y: y / dpr - H / dpr / 2 + state.ship.y * 0.55 };
}

els.canvas.addEventListener('click', (evt) => {
  ensureAudio();
  sfx.click();
  const p = canvasPos(evt);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = els.canvas.width / dpr, H = els.canvas.height / dpr;
  if (state.view === 'galaxy') {
    let best = null, bestD = 40;
    for (const s of SYSTEMS) {
      const sp = systemScreenPos(state, s, W, H);
      const d = Math.hypot(p.x / dpr - sp.x, p.y / dpr - sp.y);
      if (d < bestD) { bestD = d; best = s; }
    }
    if (best) {
      if (best.id === state.systemId) { state.view = 'system'; return; }
      plotRoute(state, best.id);
      sfx.travel();
    }
    return;
  }
  // System view: click a planet or site to autopilot there.
  const w = worldFromScreen(p.x, p.y);
  const sys = currentSystem(state);
  let best = null, bestD = 60;
  for (const pl of sys.planets) {
    const pos = planetPos(pl, performance.now());
    const d = Math.hypot(w.x - pos.x, w.y - pos.y);
    if (d < bestD + pl.size) { bestD = d; best = { kind: 'planet', id: pl.id }; }
  }
  for (const s of sys.sites) {
    const sp = { x: (s.x - 0.5) * 900, y: (s.y - 0.5) * 620 };
    const d = Math.hypot(w.x - sp.x, w.y - sp.y);
    if (d < 40) { best = { kind: 'site', id: s.id }; }
  }
  if (best) {
    state.target = best;
    state.autopilot = true;
    const name = best.kind === 'planet' ? sys.planets.find((x) => x.id === best.id).name : sys.sites.find((x) => x.id === best.id).name;
    logEntry(state, `Autopilot set: ${name}.`);
  }
});

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === 'arrowup' || k === 'w') input.up = true;
  if (k === 'arrowdown' || k === 's' && e.shiftKey) input.down = true;
  if (k === 'arrowleft' || k === 'a') input.left = true;
  if (k === 'arrowright' || k === 'd') input.right = true;
  if (k === ' ') { input.brake = true; e.preventDefault(); }
  if (k === 's' && !e.shiftKey) { startScan(state, performance.now()); sfx.scan(); }
  if (k === 'm') { state.mining = !state.mining; sfx.click(); }
  if (k === 'g') { state.view = state.view === 'galaxy' ? 'system' : 'galaxy'; sfx.click(); }
  if (k === 't') { state.tradeOpen = !state.tradeOpen; sfx.click(); }
  if (k === 'enter') { if (state.route && !state.traveling) { beginTravel(state); sfx.travel(); } }
  if (k === 'r' && state.gameOver) { location.reload(); }
  if (k === 'p') { payPirate(state); }
  ensureAudio();
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'arrowup' || k === 'w') input.up = false;
  if (k === 'arrowdown' || k === 's') input.down = false;
  if (k === 'arrowleft' || k === 'a') input.left = false;
  if (k === 'arrowright' || k === 'd') input.right = false;
  if (k === ' ') input.brake = false;
});

els.btnScan.addEventListener('click', () => { ensureAudio(); startScan(state, performance.now()); sfx.scan(); });
els.btnMine.addEventListener('click', () => { ensureAudio(); state.mining = !state.mining; sfx.click(); });
els.btnTravel.addEventListener('click', () => { ensureAudio(); beginTravel(state); sfx.travel(); });
els.btnTrade.addEventListener('click', () => { ensureAudio(); state.tradeOpen = !state.tradeOpen; sfx.click(); });
els.btnView.addEventListener('click', () => { ensureAudio(); state.view = state.view === 'galaxy' ? 'system' : 'galaxy'; sfx.click(); });
els.btnPay.addEventListener('click', () => { ensureAudio(); payPirate(state); sfx.trade(); });
$('btn-close-trade').addEventListener('click', () => { state.tradeOpen = false; });
$('btn-sell-ore').addEventListener('click', () => { sellOre(state, 999); sfx.trade(); });
$('btn-sell-10').addEventListener('click', () => { sellOre(state, 10); sfx.trade(); });
$('btn-buy-fuel').addEventListener('click', () => { buyFuel(state, 25); sfx.trade(); });
$('btn-buy-fuel-full').addEventListener('click', () => { buyFuel(state, 999); sfx.trade(); });
$('btn-mute').addEventListener('click', (e) => { const m = toggleMute(); e.target.textContent = m ? 'SOUND: OFF' : 'SOUND: ON'; });
$('btn-restart').addEventListener('click', () => { location.reload(); });

for (const u of UPGRADES) {
  const btn = document.createElement('button');
  btn.className = 'upg';
  btn.id = `upg-${u.id}`;
  btn.innerHTML = `<b>${u.name}</b> — ${u.cost} cr<br><span>${u.desc}</span>`;
  btn.addEventListener('click', () => { ensureAudio(); buyUpgrade(state, u.id); sfx.trade(); });
  $('upgrades').appendChild(btn);
}

function refreshUpgradeButtons() {
  for (const u of UPGRADES) {
    const btn = $(`upg-${u.id}`);
    if (!btn) continue;
    btn.disabled = !!state.upgrades[u.id];
    btn.classList.toggle('owned', !!state.upgrades[u.id]);
    if (state.upgrades[u.id]) btn.innerHTML = `<b>${u.name}</b> — INSTALLED ✓<br><span>${u.desc}</span>`;
  }
}

function frame(now) {
  const dt = Math.min(50, now - (lastTime || now));
  lastTime = now;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = els.canvas.width / dpr, H = els.canvas.height / dpr;

  if (state.systemId !== lastSystemId) {
    asteroids = makeAsteroids(state.systemId, 26);
    lastSystemId = state.systemId;
  }

  update(state, input, dt, now, asteroids);

  const ctx = els.canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (state.view === 'galaxy') renderGalaxy(ctx, state, stars, now, W, H);
  else renderSystem(ctx, state, stars, asteroids, now, W, H);

  const mctx = els.minimap.getContext('2d');
  mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  renderMinimap(mctx, state, now, els.minimap.width / dpr, els.minimap.height / dpr);

  renderHud(state, els, now);
  refreshUpgradeButtons();
  requestAnimationFrame(frame);
}

document.addEventListener('pointerdown', () => { ensureAudio(); startDrone(); }, { once: true });
requestAnimationFrame(frame);
