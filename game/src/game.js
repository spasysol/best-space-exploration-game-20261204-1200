// STARFALL CARTOGRAPHER — game rules.
// Flight, routing, scanning, mining, trading, hazards, pirates and missions.

import { SYSTEMS, UPGRADES, FUEL_PER_LY, ORE_PRICE, FUEL_PRICE, routeDistance, systemById, allPlanets } from './data.js';
import { logEntry, advanceClock, currentSystem } from './state.js';
import { makeAsteroids, hashSeed } from './engine.js';

export function thrustPower(state) {
  return state.upgrades.engine ? 0.16 : 0.10;
}

export function scanRange(state) {
  return state.upgrades.scanner ? 260 : 140;
}

export function oreCapacity(state) {
  return state.oreCap + (state.upgrades.cargo ? 40 : 0);
}

export function damageScale(state) {
  return state.upgrades.shield ? 0.5 : 1;
}

function planetPos(planet, t) {
  const angle = (t * 0.00002 * (300 / planet.orbit)) + hashSeed(planet.id) % 100 / 100 * Math.PI * 2;
  return { x: Math.cos(angle) * planet.orbit, y: Math.sin(angle) * planet.orbit * 0.82, angle };
}

export function planetById(state, id) {
  for (const s of SYSTEMS) {
    const p = s.planets.find((pl) => pl.id === id);
    if (p) return { ...p, systemId: s.id };
  }
  return null;
}

export function siteById(state, id) {
  for (const s of SYSTEMS) {
    const t = s.sites.find((st) => st.id === id);
    if (t) return { ...t, systemId: s.id };
  }
  return null;
}

export function nearestPlanet(state, t) {
  const sys = currentSystem(state);
  let best = null;
  let bestD = Infinity;
  for (const p of sys.planets) {
    const pos = planetPos(p, t);
    const d = Math.hypot(state.ship.x - pos.x, state.ship.y - pos.y) - p.size;
    if (d < bestD) { bestD = d; best = { planet: p, pos, dist: d }; }
  }
  return best;
}

export function nearestSite(state) {
  const sys = currentSystem(state);
  let best = null;
  let bestD = Infinity;
  for (const s of sys.sites) {
    const px = (s.x - 0.5) * 900;
    const py = (s.y - 0.5) * 620;
    const d = Math.hypot(state.ship.x - px, state.ship.y - py);
    if (d < bestD) { bestD = d; best = { site: s, x: px, y: py, dist: d }; }
  }
  return best;
}

function setToast(state, text) {
  state.toast = text;
  state.toastTimer = 3.2;
}

function bumpMission(state, kind, amount = 1) {
  for (const m of state.missions) {
    if (m.done || m.kind !== kind) continue;
    if (kind === 'credits') {
      m.progress = Math.max(m.progress, state.credits);
    } else {
      m.progress += amount;
    }
    if (m.progress >= m.target) {
      m.progress = m.target;
      m.done = true;
      state.credits += m.reward;
      logEntry(state, `Mission complete: ${m.title} — +${m.reward} credits.`);
      setToast(state, `MISSION COMPLETE — ${m.title} (+${m.reward} cr)`);
    }
  }
}

export function plotRoute(state, systemId) {
  if (systemId === state.systemId) { setToast(state, 'Already in that system.'); return; }
  const from = systemById(state.systemId);
  const to = systemById(systemId);
  const ly = routeDistance(from, to);
  const cost = Math.ceil(ly * FUEL_PER_LY);
  if (state.fuel < cost) {
    setToast(state, `Not enough fuel — route needs ${cost}, you hold ${Math.floor(state.fuel)}.`);
    logEntry(state, `Route to ${to.name} plotted but unaffordable: needs ${cost} fuel.`);
    return;
  }
  state.selectedSystem = systemId;
  state.route = { from: state.systemId, to: systemId, t: 0, dur: 2.4, cost, ly };
  logEntry(state, `Route plotted: ${from.name} → ${to.name}, ${ly} ly, ${cost} fuel.`);
  setToast(state, `Route plotted to ${to.name} — ${cost} fuel. Press ENTER or TRAVEL to burn.`);
}

export function beginTravel(state) {
  if (!state.route) { setToast(state, 'Plot a route on the star map first (click a system).'); return; }
  if (state.fuel < state.route.cost) { setToast(state, 'Not enough fuel for this route.'); return; }
  state.fuel -= state.route.cost;
  state.traveling = true;
  advanceClock(state, 45);
  logEntry(state, `Burning for ${systemById(state.route.to).name} — ${state.route.cost} fuel spent.`);
}

function finishTravel(state) {
  const r = state.route;
  state.systemId = r.to;
  state.route = null;
  state.traveling = false;
  state.visited.add(r.to);
  state.ship = { x: 0, y: -90, vx: 0, vy: 0, angle: -Math.PI / 2, thrusting: false };
  state.target = null;
  state.autopilot = false;
  state.pirates = [];
  state.pirateTimer = 20 + Math.random() * 40;
  state.flare = { active: false, timer: 60 + Math.random() * 60, warn: false };
  bumpMission(state, 'visit');
  logEntry(state, `Arrived in ${systemById(r.to).name}. ${systemById(r.to).blurb}`);
  setToast(state, `ARRIVED — ${systemById(r.to).name}`);
  // Arrival hazard roll: pirates favour Tharros and Nyx.
  const danger = (r.to === 'tharros' || r.to === 'nyx') ? 0.45 : 0.18;
  if (Math.random() < danger) spawnPirate(state);
}

export function spawnPirate(state) {
  const a = Math.random() * Math.PI * 2;
  state.pirates.push({
    x: state.ship.x + Math.cos(a) * 420,
    y: state.ship.y + Math.sin(a) * 420,
    vx: 0, vy: 0, angle: 0, hp: 1, demandMade: false, timer: 0,
  });
  logEntry(state, 'Pirate skiff on sensors — red drive signature closing in.');
  setToast(state, 'PIRATE SKIFF INBOUND — outrun it or pay it off');
}

export function payPirate(state) {
  const cost = 80;
  if (state.credits < cost) { setToast(state, 'Not enough credits to pay them off. Run!'); return; }
  state.credits -= cost;
  state.pirates = [];
  logEntry(state, `Paid off a pirate skiff: ${cost} credits. It broke off, laughing.`);
  setToast(state, 'Pirate paid off. -80 credits.');
}

export function startScan(state, t) {
  const near = nearestPlanet(state, t);
  if (!near || near.dist > scanRange(state)) {
    setToast(state, 'No planet in scan range — fly closer (dashed circle).');
    return;
  }
  if (state.scanned.has(near.planet.id)) {
    setToast(state, `${near.planet.name} already charted. Its data is in the log.`);
    return;
  }
  state.scanTarget = near.planet.id;
  state.scanProgress = 0;
  logEntry(state, `Scanning ${near.planet.name}…`);
}

export function completeScan(state) {
  const p = planetById(state, state.scanTarget);
  if (!p) return;
  state.scanned.add(p.id);
  state.scannedTotal += 1;
  state.data += state.upgrades.scanner ? 2 : 1;
  state.scanTarget = null;
  state.scanProgress = 0;
  advanceClock(state, 20);
  bumpMission(state, 'scan');
  logEntry(state, `Scanned ${p.name} (${p.type}) — ore ${p.ore}/5, fuel ice ${p.fuel}/5. +${state.upgrades.scanner ? 2 : 1} survey data.`);
  setToast(state, `CHARTED — ${p.name} · ore ${p.ore}/5 · fuel ${p.fuel}/5`);
}

export function discoverSite(state, site) {
  if (state.discovered.has(site.id)) return;
  state.discovered.add(site.id);
  state.data += 1;
  advanceClock(state, 15);
  bumpMission(state, 'site');
  logEntry(state, `Discovered ${site.name} — ${site.desc}`);
  setToast(state, `DISCOVERED — ${site.name}`);
  if (site.kind === 'derelict') {
    const salvage = 40 + Math.floor(Math.random() * 60);
    state.credits += salvage;
    logEntry(state, `Salvaged ${salvage} credits from the ${site.name}.`);
  }
}

export function mineTick(state, t, dt) {
  const near = nearestPlanet(state, t);
  const nearSite = nearestSite(state);
  const inBelt = nearSite && nearSite.site.kind === 'asteroids' && nearSite.dist < 90;
  const onPlanet = near && near.dist < near.planet.size + 26 && near.planet.ore > 0;
  if (!inBelt && !onPlanet) { state.mining = false; return; }
  if (state.ore >= oreCapacity(state)) {
    setToast(state, 'Cargo full — sell ore at a station.');
    state.mining = false;
    return;
  }
  if (state.fuel <= 0) { setToast(state, 'Out of fuel — mining laser is dead.'); state.mining = false; return; }
  state.ore += 0.06 * dt * 16;
  state.minedTotal += 0.06 * dt * 16;
  state.fuel -= 0.004 * dt * 16;
  // Mission progress follows mined total.
  for (const m of state.missions) {
    if (m.kind === 'mine' && !m.done) {
      m.progress = Math.min(m.target, Math.floor(state.minedTotal));
      if (m.progress >= m.target) {
        m.done = true;
        state.credits += m.reward;
        logEntry(state, `Mission complete: ${m.title} — +${m.reward} credits.`);
        setToast(state, `MISSION COMPLETE — ${m.title} (+${m.reward} cr)`);
      }
    }
  }
}

export function sellOre(state, amount) {
  const n = Math.min(amount, Math.floor(state.ore));
  if (n <= 0) { setToast(state, 'No ore in the hold to sell.'); return; }
  state.ore -= n;
  state.credits += n * ORE_PRICE;
  bumpMission(state, 'credits');
  logEntry(state, `Sold ${n} ore for ${n * ORE_PRICE} credits.`);
  setToast(state, `Sold ${n} ore · +${n * ORE_PRICE} cr`);
}

export function buyFuel(state, amount) {
  const want = Math.min(amount, Math.floor(state.fuelCap - state.fuel));
  const afford = Math.floor(state.credits / FUEL_PRICE);
  const n = Math.min(want, afford);
  if (n <= 0) { setToast(state, state.credits < FUEL_PRICE ? 'Not enough credits for fuel.' : 'Fuel tanks already full.'); return; }
  state.fuel += n;
  state.credits -= n * FUEL_PRICE;
  logEntry(state, `Bought ${n} fuel for ${n * FUEL_PRICE} credits.`);
  setToast(state, `Refuelled +${n} · -${n * FUEL_PRICE} cr`);
}

export function buyUpgrade(state, id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u) return;
  if (state.upgrades[id]) { setToast(state, `${u.name} already installed.`); return; }
  if (state.credits < u.cost) { setToast(state, `${u.name} costs ${u.cost} credits — you hold ${Math.floor(state.credits)}.`); return; }
  state.credits -= u.cost;
  state.upgrades[id] = true;
  logEntry(state, `Installed ${u.name} (${u.desc}).`);
  setToast(state, `INSTALLED — ${u.name}`);
}

function hullDamage(state, amount, cause) {
  const dmg = Math.round(amount * damageScale(state));
  state.hull = Math.max(0, state.hull - dmg);
  logEntry(state, `Hull damage ${dmg}% — ${cause}. Hull at ${Math.floor(state.hull)}%.`);
  setToast(state, `HULL ${Math.floor(state.hull)}% — ${cause}`);
  if (state.hull <= 0) {
    state.gameOver = true;
    logEntry(state, 'Hull failure. The run ends here — the charts you made survive.');
  }
}

export function update(state, input, dt, t, asteroids) {
  if (state.gameOver) return;
  if (state.toastTimer > 0) state.toastTimer -= dt / 1000;

  // Route travel animation.
  if (state.traveling && state.route) {
    state.route.t += dt / 1000 / state.route.dur;
    if (state.route.t >= 1) finishTravel(state);
    return;
  }

  // Solar flare cycle in flare systems.
  const sys = currentSystem(state);
  const flareSystem = sys.id === 'tharros' || sys.id === 'kestrel';
  if (flareSystem) {
    state.flare.timer -= dt / 1000;
    if (!state.flare.warn && state.flare.timer < 8 && !state.flare.active) {
      state.flare.warn = true;
      logEntry(state, 'SOLAR FLARE WARNING — charged particles inbound. Shield up or burn away.');
      setToast(state, 'SOLAR FLARE INBOUND');
    }
    if (state.flare.timer <= 0 && !state.flare.active) {
      state.flare.active = true;
      state.flare.timer = 6;
      hullDamage(state, 6, 'solar flare');
    }
    if (state.flare.active && state.flare.timer <= 0) {
      state.flare.active = false;
      state.flare.warn = false;
      state.flare.timer = 70 + Math.random() * 60;
    }
  }

  // Pirates drift in and chase.
  state.pirateTimer -= dt / 1000;
  if (state.pirateTimer <= 0 && state.pirates.length === 0 && (sys.id === 'tharros' || sys.id === 'nyx' || sys.id === 'orpheus')) {
    if (Math.random() < 0.5) spawnPirate(state);
    state.pirateTimer = 45 + Math.random() * 60;
  }
  for (const p of state.pirates) {
    const dx = state.ship.x - p.x;
    const dy = state.ship.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    p.angle = Math.atan2(dy, dx);
    const speed = 0.09;
    p.vx += (dx / d) * speed * dt / 16;
    p.vy += (dy / d) * speed * dt / 16;
    p.vx *= 0.985; p.vy *= 0.985;
    p.x += p.vx * dt / 16;
    p.y += p.vy * dt / 16;
    if (d < 70 && !p.demandMade) {
      p.demandMade = true;
      setToast(state, 'PIRATE: "80 credits or we take your hull." (Pay in the TRADE panel)');
      logEntry(state, 'Pirate skiff demands 80 credits. Pay it off from a station trade panel, or outrun it.');
    }
    if (d < 34) {
      hullDamage(state, 4, 'pirate ramming');
      p.x -= (dx / d) * 60;
      p.y -= (dy / d) * 60;
    }
  }

  // Autopilot steers toward the selected target.
  if (state.autopilot && state.target) {
    let tx = 0, ty = 0;
    if (state.target.kind === 'planet') {
      const p = planetById(state, state.target.id);
      if (p) { const pos = planetPos(p, t); tx = pos.x; ty = pos.y; }
    } else {
      const s = siteById(state, state.target.id);
      if (s) { tx = (s.x - 0.5) * 900; ty = (s.y - 0.5) * 620; }
    }
    const dx = tx - state.ship.x;
    const dy = ty - state.ship.y;
    const d = Math.hypot(dx, dy);
    const want = Math.atan2(dy, dx);
    let diff = want - state.ship.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    state.ship.angle += Math.max(-0.06, Math.min(0.06, diff));
    if (d > 60) {
      const thrust = thrustPower(state) * (d < 160 ? 0.5 : 1);
      state.ship.vx += Math.cos(state.ship.angle) * thrust * dt / 16;
      state.ship.vy += Math.sin(state.ship.angle) * thrust * dt / 16;
      state.ship.thrusting = true;
      state.fuel = Math.max(0, state.fuel - 0.006 * dt / 16);
    } else {
      state.autopilot = false;
      state.ship.thrusting = false;
      setToast(state, 'Autopilot off — arrived at target.');
    }
  }

  // Manual thrust.
  const power = thrustPower(state);
  let thrusting = state.ship.thrusting && !state.autopilot;
  if (input.up) { state.ship.vx += Math.cos(state.ship.angle) * power * dt / 16; state.ship.vy += Math.sin(state.ship.angle) * power * dt / 16; thrusting = true; }
  if (input.down) { state.ship.vx -= Math.cos(state.ship.angle) * power * 0.6 * dt / 16; state.ship.vy -= Math.sin(state.ship.angle) * power * 0.6 * dt / 16; }
  if (input.left) state.ship.angle -= 0.05 * dt / 16;
  if (input.right) state.ship.angle += 0.05 * dt / 16;
  if (input.brake) { state.ship.vx *= 0.94; state.ship.vy *= 0.94; }
  if (thrusting && state.fuel > 0) {
    state.fuel = Math.max(0, state.fuel - 0.01 * dt / 16);
  }
  state.ship.thrusting = thrusting || state.autopilot;
  if (state.fuel <= 0) state.ship.thrusting = false;

  // Drift and drag.
  state.ship.vx *= 0.995;
  state.ship.vy *= 0.995;
  state.ship.x += state.ship.vx * dt / 16;
  state.ship.y += state.ship.vy * dt / 16;

  // Keep the ship inside the system chart.
  const R = 560;
  const dist = Math.hypot(state.ship.x, state.ship.y);
  if (dist > R) {
    state.ship.x *= R / dist;
    state.ship.y *= R / dist;
    state.ship.vx *= -0.4;
    state.ship.vy *= -0.4;
    setToast(state, 'Edge of the charted system — turn back.');
  }

  // Asteroid collisions.
  for (const rock of asteroids) {
    rock.rot += rock.spin;
    rock.x += rock.vx * dt / 1000 * 0.2;
    rock.y += rock.vy * dt / 1000 * 0.2;
    const d = Math.hypot(state.ship.x - rock.x, state.ship.y - rock.y);
    if (d < rock.r + 12) {
      hullDamage(state, 5, 'asteroid impact');
      const push = Math.atan2(state.ship.y - rock.y, state.ship.x - rock.x);
      state.ship.vx += Math.cos(push) * 2.2;
      state.ship.vy += Math.sin(push) * 2.2;
      rock.x -= Math.cos(push) * 14;
      rock.y -= Math.sin(push) * 14;
    }
  }

  // Planet gravity tug + collision with the star.
  const starD = Math.hypot(state.ship.x, state.ship.y);
  if (starD < 46) {
    hullDamage(state, 8, 'grazing the star');
    state.ship.vx += (state.ship.x / starD) * 3;
    state.ship.vy += (state.ship.y / starD) * 3;
  }
  const near = nearestPlanet(state, t);
  if (near && near.dist < 4) {
    // Soft bounce off the planet's atmosphere.
    const push = Math.atan2(state.ship.y - near.pos.y, state.ship.x - near.pos.x);
    state.ship.vx += Math.cos(push) * 1.5;
    state.ship.vy += Math.sin(push) * 1.5;
  }

  // Site discovery on approach.
  const ns = nearestSite(state);
  if (ns && ns.dist < 46) discoverSite(state, ns.site);

  // Scanning progress.
  if (state.scanTarget) {
    state.scanProgress += dt / 2600;
    if (state.scanProgress >= 1) completeScan(state);
  }

  // Mining.
  if (state.mining) mineTick(state, t, dt);

  // Passive clock: time passes while you fly.
  state._clockAcc = (state._clockAcc || 0) + dt;
  if (state._clockAcc > 9000) {
    state._clockAcc = 0;
    advanceClock(state, 1);
  }

  // Win check: chart everything.
  if (!state.won && state.scanned.size >= 12 && state.discovered.size >= 12) {
    state.won = true;
    state.credits += 1000;
    logEntry(state, 'THE REACH IS CHARTED — 12 planets, 12 sites. The Cartographers\' Guild pays 1,000 credits.');
    setToast(state, 'THE REACH IS CHARTED! +1000 credits — keep exploring or start a new run.');
  }
}

export function restartRun() {
  // A fresh run is built by main.js calling newGame() again; kept here so the
  // rules file owns the reset contract in one place.
  return null;
}
