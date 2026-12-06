// STARFALL CARTOGRAPHER — sound.
// Synthesised WebAudio blips: no audio files, nothing loaded over the network.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain || 0.08, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  click() { blip(660, 0.06, 'square', 0.04); },
  scan() { blip(880, 0.35, 'sine', 0.07, 1760); },
  discovered() { blip(523, 0.12, 'triangle', 0.09); setTimeout(() => blip(784, 0.18, 'triangle', 0.09), 110); },
  mission() { blip(523, 0.12, 'triangle', 0.09); setTimeout(() => blip(659, 0.12, 'triangle', 0.09), 100); setTimeout(() => blip(784, 0.22, 'triangle', 0.09), 200); },
  trade() { blip(440, 0.08, 'square', 0.05); setTimeout(() => blip(587, 0.1, 'square', 0.05), 90); },
  damage() { blip(160, 0.25, 'sawtooth', 0.1, 60); },
  travel() { blip(220, 0.5, 'sine', 0.06, 660); },
  error() { blip(180, 0.15, 'square', 0.06, 120); },
};

// A quiet ambient drone: two detuned sines through a low gain, started once.
let droneOn = false;
export function startDrone() {
  if (droneOn) return;
  const ac = ensureAudio();
  if (!ac) return;
  droneOn = true;
  const g = ac.createGain();
  g.gain.value = 0.015;
  g.connect(ac.destination);
  for (const f of [55, 55.7, 110.3]) {
    const o = ac.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    o.connect(g);
    o.start();
  }
}
