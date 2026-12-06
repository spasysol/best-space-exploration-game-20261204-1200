// STARFALL CARTOGRAPHER — VOIDCHART ENGINE core.
// Canvas setup, deterministic starfields, asteroid fields and ship/planet drawing.

export function makeRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// A fixed backdrop of stars, generated once per canvas size.
export function makeStarfield(w, h, count, seed) {
  const rng = makeRng(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rng() * w, y: rng() * h,
      r: 0.4 + rng() * 1.6,
      a: 0.25 + rng() * 0.75,
      tw: rng() * Math.PI * 2,
      tint: rng() < 0.12 ? '#ffd27a' : rng() < 0.2 ? '#7ad7ff' : '#ffffff',
    });
  }
  return stars;
}

export function drawStarfield(ctx, stars, t, parallaxX, parallaxY) {
  for (const s of stars) {
    const tw = 0.75 + 0.25 * Math.sin(t * 0.001 + s.tw);
    const x = (((s.x + parallaxX) % 2000) + 2000) % 2000;
    const y = (((s.y + parallaxY) % 2000) + 2000) % 2000;
    ctx.globalAlpha = s.a * tw;
    ctx.fillStyle = s.tint;
    ctx.beginPath();
    ctx.arc(x, y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Asteroid rocks for a system, placed deterministically so every visit matches.
export function makeAsteroids(systemId, count) {
  const rng = makeRng(hashSeed(systemId));
  const rocks = [];
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2;
    const r = 380 + rng() * 260;
    rocks.push({
      x: Math.cos(a) * r, y: Math.sin(a) * r * 0.7,
      r: 5 + rng() * 11,
      rot: rng() * Math.PI * 2,
      spin: (rng() - 0.5) * 0.02,
      vx: (rng() - 0.5) * 3,
      vy: (rng() - 0.5) * 3,
    });
  }
  return rocks;
}

export function drawAsteroid(ctx, rock, t) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.rot + t * rock.spin);
  ctx.fillStyle = '#8a7a63';
  ctx.strokeStyle = '#5c5142';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = rock.r * (0.75 + 0.25 * Math.sin(i * 2.7 + rock.rot));
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.arc(-rock.r * 0.25, -rock.r * 0.2, rock.r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The player's ship: a swept dart with a lit canopy and a thrust flame.
export function drawShip(ctx, x, y, angle, thrusting, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (thrusting) {
    const flick = 14 + Math.sin(t * 0.09) * 5 + Math.random() * 4;
    const grad = ctx.createLinearGradient(-14, 0, -14 - flick, 0);
    grad.addColorStop(0, 'rgba(255,210,122,0.95)');
    grad.addColorStop(0.5, 'rgba(255,140,60,0.7)');
    grad.addColorStop(1, 'rgba(255,80,40,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.lineTo(-14 - flick, 0);
    ctx.lineTo(-12, 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#dfe8ee';
  ctx.strokeStyle = '#5e7a8a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-10, -10);
  ctx.lineTo(-6, -3);
  ctx.lineTo(-6, 3);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#12283a';
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(0, -4);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff5e4a';
  ctx.beginPath();
  ctx.arc(-8, 0, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A hostile pirate skiff: a jagged red dart.
export function drawPirate(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#c93a2e';
  ctx.strokeStyle = '#7d1f16';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-12, -8);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(4, 0, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A planet with a lit face, a dark face, surface bands and an optional ring.
export function drawPlanet(ctx, x, y, size, color, t, seed, ringed) {
  const grad = ctx.createRadialGradient(x - size * 0.4, y - size * 0.4, size * 0.1, x, y, size);
  grad.addColorStop(0, lighten(color, 0.45));
  grad.addColorStop(0.55, color);
  grad.addColorStop(1, darken(color, 0.55));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
  // Surface bands
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = darken(color, 0.4);
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(x, y + i * size * 0.42 + Math.sin(seed + i) * 3, size * 0.9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - size * 0.35, y - size * 0.4, size * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (ringed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.35);
    ctx.strokeStyle = 'rgba(230,220,190,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 1.7, size * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(230,220,190,0.25)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 1.95, size * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.stroke();
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function lighten(hex, amt) {
  const [r, g, b] = hexToRgb(hex);
  const f = (v) => Math.min(255, Math.round(v + (255 - v) * amt));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

export function darken(hex, amt) {
  const [r, g, b] = hexToRgb(hex);
  const f = (v) => Math.max(0, Math.round(v * (1 - amt)));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

// A star with a corona glow.
export function drawStar(ctx, x, y, r, color, t) {
  const pulse = 1 + 0.04 * Math.sin(t * 0.0012);
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2 * pulse);
  grad.addColorStop(0, color);
  grad.addColorStop(0.25, color + 'cc');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff7e0';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
  ctx.fill();
}

// Dashed route line between two points.
export function drawRoute(ctx, x1, y1, x2, y2, color, dashOffset) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 7]);
  ctx.lineDashOffset = -dashOffset;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}
