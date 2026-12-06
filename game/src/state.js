// STARFALL CARTOGRAPHER — game state.
// One plain object holds the whole run: ship, resources, discoveries, log and clock.

import { SYSTEMS, MISSION_DEFS, systemById } from './data.js';

export function newGame() {
  const state = {
    view: 'system', // 'system' | 'galaxy'
    systemId: 'solara',
    ship: { x: 0, y: -90, vx: 0, vy: 0, angle: -Math.PI / 2, thrusting: false },
    fuel: 64,
    fuelCap: 100,
    ore: 6,
    oreCap: 40,
    credits: 120,
    data: 0,
    hull: 100,
    upgrades: { engine: false, cargo: false, scanner: false, shield: false },
    scanned: new Set(),
    visited: new Set(['solara']),
    discovered: new Set(),
    minedTotal: 0,
    scannedTotal: 0,
    log: [],
    missions: MISSION_DEFS.map((m) => ({ ...m, progress: 0, done: false })),
    clockMin: 8 * 60 + 5, // Sol 1, 08:05
    sol: 1,
    route: null, // { from, to, t, dur, cost }
    selectedSystem: null,
    target: null, // { kind:'planet'|'site', id }
    autopilot: false,
    mining: false,
    scanProgress: 0,
    scanTarget: null,
    tradeOpen: false,
    pirates: [],
    pirateTimer: 0,
    flare: { active: false, timer: 90, warn: false },
    toast: '',
    toastTimer: 0,
    gameOver: false,
    won: false,
    startedAt: Date.now(),
  };
  logEntry(state, 'Charting run started in SOLARA. Kess Station sells fuel; Aurel holds ore.');
  logEntry(state, 'Mission received: First Light — scan 3 planets.');
  return state;
}

export function logEntry(state, text) {
  const hh = String(Math.floor(state.clockMin / 60) % 24).padStart(2, '0');
  const mm = String(state.clockMin % 60).padStart(2, '0');
  state.log.unshift({ time: `Sol ${state.sol} ${hh}:${mm}`, text });
  if (state.log.length > 40) state.log.length = 40;
}

export function clockLabel(state) {
  const hh = String(Math.floor(state.clockMin / 60) % 24).padStart(2, '0');
  const mm = String(state.clockMin % 60).padStart(2, '0');
  return `Sol ${state.sol} · ${hh}:${mm}`;
}

export function advanceClock(state, minutes) {
  state.clockMin += minutes;
  while (state.clockMin >= 24 * 60) {
    state.clockMin -= 24 * 60;
    state.sol += 1;
  }
}

export function discoveries(state) {
  return state.scanned.size + state.discovered.size;
}

export function currentRank(state) {
  const n = discoveries(state);
  let rank = { at: 0, name: 'ROOKIE', medal: '—' };
  for (const r of [{ at: 0, name: 'ROOKIE', medal: '—' }, { at: 3, name: 'SURVEYOR', medal: 'BRONZE' }, { at: 8, name: 'CARTOGRAPHER', medal: 'SILVER' }, { at: 14, name: 'STARFALL MASTER', medal: 'GOLD' }]) {
    if (n >= r.at) rank = r;
  }
  return rank;
}

export function currentSystem(state) {
  return systemById(state.systemId);
}

// ---- Demo presets: rich mid-game states for screenshots (?demo=map|orbit|surface) ----

export function applyDemo(state, demo) {
  state.fuel = 78;
  state.ore = 34;
  state.credits = 1280;
  state.data = 7;
  state.hull = 86;
  state.upgrades.engine = true;
  state.upgrades.scanner = true;
  state.minedTotal = 41;
  state.scannedTotal = 6;
  state.visited = new Set(['solara', 'veyl', 'tharros', 'kestrel']);
  for (const id of ['aurel', 'brine', 'kess', 'veyl-1', 'veyl-2', 'veyl-3']) state.scanned.add(id);
  for (const id of ['kess-station', 'shattered-ring', 'old-beacon', 'whisper-relay', 'frost-vault']) state.discovered.add(id);
  state.missions[0].progress = 3; state.missions[0].done = true;
  state.missions[1].progress = 41; state.missions[1].done = true;
  state.missions[2].progress = 4; state.missions[2].done = true;
  state.missions[3].progress = 5; state.missions[3].done = true;
  state.missions[4].progress = 1280;
  state.missions[5].progress = 6;
  state.clockMin = 14 * 60 + 32;
  state.sol = 4;
  state.log = [];
  logEntry(state, 'Scanned Veyl III — banded gas giant, fuel clouds read 5/5. Scoop-ready.');
  logEntry(state, 'Discovered Frost Vault on Veyl II — frozen survey vault, door ajar.');
  logEntry(state, 'Mined 12 ore from the Shattered Ring. Hull took a glancing hit.');
  logEntry(state, 'Whisper Relay answered a ping in no known language. Logged as anomaly.');
  logEntry(state, 'Sold 20 ore at Kess Station for 240 credits. Fuel topped up.');
  logEntry(state, 'Solar flare warning in THARROS — plotted around the Burning Choir.');
  logEntry(state, 'Mission complete: Wayfarer — 4 systems visited. +250 credits.');
  logEntry(state, 'Pirate skiff shadowed us near Tharros Prime. Outran it on full burn.');
  if (demo === 'map') {
    state.view = 'galaxy';
    state.selectedSystem = 'kestrel';
    state.route = { from: 'veyl', to: 'kestrel', t: 0.45, dur: 2.2, cost: 18 };
    state.systemId = 'veyl';
  } else if (demo === 'surface') {
    state.view = 'system';
    state.systemId = 'tharros';
    state.ship = { x: -140, y: 96, vx: 6, vy: -4, angle: 0.6, thrusting: true };
    state.target = { kind: 'planet', id: 'tharros-prime' };
    state.scanTarget = 'tharros-prime';
    state.scanProgress = 0.62;
    logEntry(state, 'Approaching Tharros Prime — volcanic world, ore veins read 5/5.');
  } else {
    // demo=orbit (default demo)
    state.view = 'system';
    state.systemId = 'veyl';
    state.ship = { x: 210, y: -160, vx: -8, vy: 5, angle: 2.4, thrusting: true };
    state.target = { kind: 'planet', id: 'veyl-3' };
    logEntry(state, 'Holding orbit near Veyl III. Scan array warm, mining laser ready.');
  }
  return state;
}

export { SYSTEMS };
