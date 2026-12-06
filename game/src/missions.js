// STARFALL CARTOGRAPHER — missions and cartographer rank.
// Progress summaries the HUD reads; the rules live in game.js.

import { RANKS } from './data.js';

export function missionSummary(state) {
  const done = state.missions.filter((m) => m.done).length;
  const total = state.missions.length;
  const next = state.missions.find((m) => !m.done);
  return { done, total, next };
}

export function rankFor(state) {
  const n = state.scanned.size + state.discovered.size;
  let rank = RANKS[0];
  for (const r of RANKS) if (n >= r.at) rank = r;
  return { ...rank, discoveries: n };
}

export function medalLine(state) {
  const r = rankFor(state);
  const parts = [];
  if (state.scanned.size >= 3) parts.push('Surveyor');
  if (state.visited.size >= 4) parts.push('Wayfarer');
  if (state.discovered.size >= 5) parts.push('Anomaly Hunter');
  if (state.scanned.size >= 12 && state.discovered.size >= 12) parts.push('REACH CHARTED');
  return { rank: r, medals: parts };
}

export function progressBar(progress, target) {
  const pct = Math.max(0, Math.min(100, Math.round((progress / target) * 100)));
  return pct;
}
