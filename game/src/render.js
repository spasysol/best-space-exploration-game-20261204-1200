// STARFALL CARTOGRAPHER — rendering.
// Draws the system view, the galaxy chart and the minimap on canvas, and
// keeps the DOM HUD (resources, log, missions, target panel) in step.

import { SYSTEMS, systemById, routeDistance } from './data.js';
import { currentSystem, clockLabel } from './state.js';
import { rankFor, medalLine, progressBar } from './missions.js';
import { drawStarfield, drawStar, drawPlanet, drawShip, drawPirate, drawAsteroid, drawRoute, hashSeed } from './engine.js';

function planetAngle(planet, t) {
  return (t * 0.00002 * (300 / planet.orbit)) + (hashSeed(planet.id) % 100) / 100 * Math.PI * 2;
}

export function planetPos(planet, t) {
  const a = planetAngle(planet, t);
  return { x: Math.cos(a) * planet.orbit, y: Math.sin(a) * planet.orbit * 0.82 };
}

function sitePos(site) {
  return { x: (site.x - 0.5) * 900, y: (site.y - 0.5) * 620 };
}

const SITE_GLYPH = { station: '⬢', asteroids: '∴', anomaly: '✦', derelict: '✚', flare: '☀' };
const SITE_COLOR = { station: '#7ad7ff', asteroids: '#c9a86a', anomaly: '#6fe8c9', derelict: '#e8e4d8', flare: '#ff9a5e' };

export function renderSystem(ctx, state, stars, asteroids, t, W, H) {
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#050914');
  bg.addColorStop(1, '#0a1226');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  drawStarfield(ctx, stars, t, -state.ship.x * 0.02, -state.ship.y * 0.02);

  const sys = currentSystem(state);
  const k = 0.55;
  const offX = W / 2 - state.ship.x * k;
  const offY = H / 2 - state.ship.y * k;

  ctx.save();
  ctx.translate(offX, offY);

  // Flare wash.
  if (state.flare.active) {
    ctx.fillStyle = 'rgba(255,120,40,0.08)';
    ctx.fillRect(-700, -500, 1400, 1000);
  }

  // The star.
  drawStar(ctx, 0, 0, 30, sys.color, t);
  ctx.fillStyle = '#e8e4d8';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${sys.name} — ${sys.starClass}`, 44, -34);

  // Orbits.
  ctx.strokeStyle = 'rgba(140,170,210,0.16)';
  ctx.lineWidth = 1;
  for (const p of sys.planets) {
    ctx.beginPath();
    ctx.ellipse(0, 0, p.orbit, p.orbit * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sites.
  for (const s of sys.sites) {
    const pos = sitePos(s);
    const found = state.discovered.has(s.id);
    ctx.fillStyle = SITE_COLOR[s.kind];
    ctx.font = '16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(SITE_GLYPH[s.kind], pos.x, pos.y);
    ctx.font = '11px monospace';
    ctx.globalAlpha = found ? 0.95 : 0.65;
    ctx.fillText(found ? s.name : '??? ' + s.kind, pos.x, pos.y + 18);
    ctx.globalAlpha = 1;
    if (state.target && state.target.kind === 'site' && state.target.id === s.id) {
      ctx.strokeStyle = '#ffd27a';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Asteroid belt.
  for (const rock of asteroids) drawAsteroid(ctx, rock, t);

  // Planets.
  for (const p of sys.planets) {
    const pos = planetPos(p, t);
    const scanned = state.scanned.has(p.id);
    drawPlanet(ctx, pos.x, pos.y, p.size, p.color, t, hashSeed(p.id), p.id === 'orpheus-2');
    ctx.fillStyle = scanned ? '#e8e4d8' : '#9fb4c8';
    ctx.font = (scanned ? 'bold ' : '') + '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.name + (scanned ? ' ✓' : ''), pos.x, pos.y - p.size - 8);
    if (state.target && state.target.kind === 'planet' && state.target.id === p.id) {
      ctx.strokeStyle = '#ffd27a';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, p.size + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      drawRoute(ctx, state.ship.x, state.ship.y, pos.x, pos.y, 'rgba(255,210,122,0.6)', t * 0.02);
    }
    // Scan radius ring while scanning.
    if (state.scanTarget === p.id) {
      ctx.strokeStyle = 'rgba(111,232,201,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, p.size + 8 + (1 - state.scanProgress) * 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#6fe8c9';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`SCANNING ${Math.floor(state.scanProgress * 100)}%`, pos.x, pos.y + p.size + 22);
    }
  }

  // Pirates.
  for (const p of state.pirates) {
    drawPirate(ctx, p.x, p.y, p.angle);
    ctx.fillStyle = '#ff7a6a';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PIRATE', p.x, p.y - 22);
  }

  // The ship, with a scan-range ring when a scan is possible.
  const range = state.upgrades.scanner ? 260 : 140;
  ctx.strokeStyle = 'rgba(122,215,255,0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(state.ship.x, state.ship.y, range, 0, Math.PI * 2);
  ctx.stroke();
  drawShip(ctx, state.ship.x, state.ship.y, state.ship.angle, state.ship.thrusting, t);

  ctx.restore();

  // View label + flare warning overlay.
  ctx.fillStyle = '#9fb4c8';
  ctx.font = '12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`SYSTEM VIEW — ${sys.name} · ${sys.planets.length} planets · ${sys.sites.length} sites`, 12, H - 12);
  if (state.flare.active) {
    ctx.fillStyle = '#ff9a5e';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ SOLAR FLARE — HULL TAKING DAMAGE ⚠', W / 2, 30);
  } else if (state.flare.warn) {
    ctx.fillStyle = '#ffd27a';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ SOLAR FLARE INBOUND — BURN CLEAR ⚠', W / 2, 30);
  }
  if (state.gameOver) {
    ctx.fillStyle = 'rgba(5,9,20,0.82)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ff7a6a';
    ctx.font = 'bold 30px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HULL FAILURE — RUN OVER', W / 2, H / 2 - 10);
    ctx.fillStyle = '#e8e4d8';
    ctx.font = '15px monospace';
    ctx.fillText(`You charted ${state.scanned.size} planets and ${state.discovered.size} sites. Press R for a new run.`, W / 2, H / 2 + 24);
  }
  if (state.won) {
    ctx.fillStyle = '#6fe8c9';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★ THE REACH IS CHARTED ★', W / 2, 54);
  }
}

export function renderGalaxy(ctx, state, stars, t, W, H) {
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#070a18');
  bg.addColorStop(1, '#0c1428');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  drawStarfield(ctx, stars, t, 0, 0);

  const px = (s) => 40 + s.x * (W - 80);
  const py = (s) => 40 + s.y * (H - 110);

  // Lanes between neighbouring systems.
  ctx.strokeStyle = 'rgba(120,150,200,0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i < SYSTEMS.length; i++) {
    for (let j = i + 1; j < SYSTEMS.length; j++) {
      const a = SYSTEMS[i], b = SYSTEMS[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 0.42) {
        ctx.beginPath();
        ctx.moveTo(px(a), py(a));
        ctx.lineTo(px(b), py(b));
        ctx.stroke();
      }
    }
  }

  // Route in progress.
  if (state.route) {
    const from = systemById(state.route.from);
    const to = systemById(state.route.to);
    const x1 = px(from), y1 = py(from), x2 = px(to), y2 = py(to);
    drawRoute(ctx, x1, y1, x2, y2, '#ffd27a', t * 0.03);
    const sx = x1 + (x2 - x1) * state.route.t;
    const sy = y1 + (y2 - y1) * state.route.t;
    drawShip(ctx, sx, sy, Math.atan2(y2 - y1, x2 - x1), true, t);
    ctx.fillStyle = '#ffd27a';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`EN ROUTE — ${Math.floor(state.route.t * 100)}%`, sx, sy - 26);
  }

  for (const s of SYSTEMS) {
    const x = px(s), y = py(s);
    const here = s.id === state.systemId;
    const sel = s.id === state.selectedSystem;
    const visited = state.visited.has(s.id);
    drawStar(ctx, x, y, here ? 13 : 10, s.color, t);
    if (here) {
      ctx.strokeStyle = '#6fe8c9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#6fe8c9';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('YOU ARE HERE', x, y + 36);
    }
    if (sel && !here) {
      ctx.strokeStyle = '#ffd27a';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = visited ? '#e8e4d8' : '#9fb4c8';
    ctx.font = (visited ? 'bold ' : '') + '13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.name, x, y - 24);
    ctx.fillStyle = '#7d93a8';
    ctx.font = '11px monospace';
    const scannedHere = s.planets.filter((p) => state.scanned.has(p.id)).length;
    const lx = Math.max(150, Math.min(W - 150, x));
    ctx.fillText(`${s.planets.length} planets · ${scannedHere} charted · ${s.starClass}`, lx, y + 50);
    if (sel && !here) {
      const from = systemById(state.systemId);
      const ly = routeDistance(from, s);
      const cost = Math.ceil(ly * 6);
      ctx.fillStyle = '#ffd27a';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${s.name}: ${ly} ly · ${cost} fuel — ENTER / TRAVEL to burn`, W / 2, H - 34);
    }
  }

  ctx.fillStyle = '#9fb4c8';
  ctx.font = '12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('GALAXY CHART — click a system to plot a route · fuel makes the route a decision', 12, H - 12);
  ctx.fillStyle = '#e8e4d8';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('THE REACH — 7 SYSTEMS · 18 PLANETS · 20 SITES', 12, 24);
}

// The small star map in the sidebar: always visible, so the map is in every shot.
export function renderMinimap(ctx, state, t, W, H) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0a1226';
  ctx.fillRect(0, 0, W, H);
  const px = (s) => 14 + s.x * (W - 28);
  const py = (s) => 12 + s.y * (H - 24);
  ctx.strokeStyle = 'rgba(120,150,200,0.25)';
  for (let i = 0; i < SYSTEMS.length; i++) {
    for (let j = i + 1; j < SYSTEMS.length; j++) {
      const a = SYSTEMS[i], b = SYSTEMS[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) < 0.42) {
        ctx.beginPath();
        ctx.moveTo(px(a), py(a));
        ctx.lineTo(px(b), py(b));
        ctx.stroke();
      }
    }
  }
  if (state.route) {
    const from = systemById(state.route.from);
    const to = systemById(state.route.to);
    ctx.strokeStyle = '#ffd27a';
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(px(from), py(from));
    ctx.lineTo(px(to), py(to));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const s of SYSTEMS) {
    const x = px(s), y = py(s);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(x, y, s.id === state.systemId ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    if (s.id === state.systemId) {
      ctx.strokeStyle = '#6fe8c9';
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = state.visited.has(s.id) ? '#e8e4d8' : '#7d93a8';
    ctx.font = '9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(s.name, x + 8, y + 3);
  }
}

// ---- DOM HUD ----

export function renderHud(state, els, t) {
  const rank = rankFor(state);
  const medals = medalLine(state);
  els.credits.textContent = Math.floor(state.credits);
  els.fuel.textContent = `${Math.floor(state.fuel)} / ${state.fuelCap}`;
  els.ore.textContent = `${Math.floor(state.ore)} / ${state.upgrades.cargo ? state.oreCap + 40 : state.oreCap}`;
  els.data.textContent = String(state.data);
  els.hull.textContent = `${Math.floor(state.hull)}%`;
  els.clock.textContent = clockLabel(state);
  els.rank.textContent = `${rank.name} · ${rank.medal} MEDAL`;
  els.rank2.textContent = rank.name;
  els.charted.textContent = `${state.scanned.size} planets · ${state.discovered.size} sites`;
  els.system.textContent = systemById(state.systemId).name;
  els.medals.textContent = medals.medals.length ? medals.medals.join(' · ') : 'No medals yet — scan, visit, discover.';
  els.fuelBar.style.width = `${Math.max(0, (state.fuel / state.fuelCap) * 100)}%`;
  els.hullBar.style.width = `${Math.max(0, state.hull)}%`;
  els.hullBar.style.background = state.hull < 30 ? '#ff5e4a' : '#6fe8c9';

  // Log.
  let html = '';
  for (const e of state.log.slice(0, 9)) {
    html += `<li><span class="lt">${e.time}</span> ${escapeHtml(e.text)}</li>`;
  }
  els.log.innerHTML = html;

  // Missions.
  let mh = '';
  for (const m of state.missions) {
    const pct = progressBar(m.progress, m.target);
    mh += `<li class="${m.done ? 'done' : ''}"><b>${escapeHtml(m.title)}</b> — ${escapeHtml(m.desc)} ` +
      `<span class="mp">${m.progress}/${m.target}</span> <i>${m.done ? '✓ +' + m.reward + ' cr' : '+' + m.reward + ' cr'}</i>` +
      `<span class="bar"><span style="width:${pct}%"></span></span></li>`;
  }
  els.missions.innerHTML = mh;

  // Target panel.
  const sys = currentSystem(state);
  let th = '';
  if (state.target) {
    if (state.target.kind === 'planet') {
      const p = sys.planets.find((x) => x.id === state.target.id) || null;
      if (p) {
        const scanned = state.scanned.has(p.id);
        th = `<b>${p.name}</b> — ${p.type}<br>` +
          (scanned
            ? `Ore ${'●'.repeat(p.ore)}${'○'.repeat(5 - p.ore)} · Fuel ice ${'●'.repeat(p.fuel)}${'○'.repeat(5 - p.fuel)}<br><span class="dim">${escapeHtml(p.desc)}</span>`
            : `Uncharted. Fly within scan range and press S.<br><span class="dim">${escapeHtml(p.desc)}</span>`);
      }
    } else {
      const s = sys.sites.find((x) => x.id === state.target.id) || null;
      if (s) {
        th = `<b>${s.name}</b> — ${s.kind}<br><span class="dim">${escapeHtml(s.desc)}</span>` +
          (state.discovered.has(s.id) ? '<br>✓ Logged in the chart.' : '<br>Fly close to discover it.');
      }
    }
  } else {
    th = `<span class="dim">No target. Click a planet or site to autopilot there, or click a system on the galaxy chart (G) to plot a route.</span>`;
  }
  els.target.innerHTML = th;

  // Buttons state.
  els.btnTravel.disabled = !state.route || !!state.traveling;
  els.btnTravel.textContent = state.traveling ? 'BURNING…' : (state.route ? `TRAVEL → ${systemById(state.route.to).name}` : 'TRAVEL');
  els.btnMine.classList.toggle('on', state.mining);
  els.btnMine.textContent = state.mining ? 'MINING…' : 'MINE (M)';
  els.btnView.textContent = state.view === 'galaxy' ? 'SYSTEM VIEW (G)' : 'GALAXY CHART (G)';

  // Toast.
  if (state.toastTimer > 0 && state.toast) {
    els.toast.textContent = state.toast;
    els.toast.style.opacity = '1';
  } else {
    els.toast.style.opacity = '0';
  }

  // Trade panel.
  if (state.tradeOpen) {
    els.trade.style.display = 'block';
    els.tradeOre.textContent = `${Math.floor(state.ore)} ore · sells at ${12} cr each`;
    els.tradeFuel.textContent = `${Math.floor(state.fuel)} / ${state.fuelCap} fuel · ${3} cr each`;
    els.tradeCredits.textContent = `${Math.floor(state.credits)} credits`;
  } else {
    els.trade.style.display = 'none';
  }
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
