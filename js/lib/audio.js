// SpinYT — moteur d'effets sonores (WebAudio, synthétisé : aucun fichier requis).
import { getState } from '../store.js';

let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function enabled() { return getState().settings.sound !== false; }
function vol() { return Math.min(1, Math.max(0, getState().settings.volume ?? 0.7)); }

function tone({ freq = 440, dur = 0.12, type = 'sine', gain = 0.25, slideTo = null, delay = 0 }) {
  if (!enabled()) return;
  const a = ac();
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain * vol(), t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  click() { tone({ freq: 660, dur: 0.05, type: 'triangle', gain: 0.18 }); },
  tick()  { tone({ freq: 1180, dur: 0.035, type: 'square', gain: 0.12 }); },
  select(){ tone({ freq: 520, slideTo: 780, dur: 0.12, type: 'triangle', gain: 0.22 }); },
  spinStart() { tone({ freq: 180, slideTo: 900, dur: 0.5, type: 'sawtooth', gain: 0.16 }); },
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone({ freq: f, dur: 0.28, type: 'triangle', gain: 0.26, delay: i * 0.09 }));
    tone({ freq: 1568, dur: 0.5, type: 'sine', gain: 0.16, delay: 0.36 });
  },
  levelUp() { [440, 554, 659, 880].forEach((f, i) => tone({ freq: f, dur: 0.22, type: 'square', gain: 0.18, delay: i * 0.06 })); },
  error() { tone({ freq: 200, slideTo: 90, dur: 0.3, type: 'sawtooth', gain: 0.2 }); },
  whoosh() { tone({ freq: 900, slideTo: 200, dur: 0.35, type: 'sine', gain: 0.14 }); }
};

export function unlockAudio() { try { ac(); } catch (e) { /* ignore */ } }
