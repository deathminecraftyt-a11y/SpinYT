// SpinYT — Lecteur audio global (singleton).
// Construit sur un unique element HTMLAudioElement cree en JavaScript.
// Expose un etat observable et une file de lecture (queue) partagee par les vues.

import { toast } from './utils.js';

const audio = new Audio();
audio.preload = 'metadata';

let queue = [];            // pistes en file
let index = -1;            // index courant dans queue
let shuffleOn = false;     // lecture aleatoire
let repeatMode = 'off';    // 'off' | 'one' | 'all'
let order = [];            // ordre de lecture (indices), utile en mode aleatoire
let orderPos = 0;          // position courante dans order
let loadedId = null;       // id de la piste actuellement chargee
let errorStreak = 0;       // nombre d'echecs consecutifs (garde-fou anti-boucle)
const listeners = new Set();

// --- Etat observable ---
function snapshot(event) {
  return {
    event,
    queue: queue.slice(),
    index,
    currentIndex: index,
    currentTrack: queue[index] || null,
    isPlaying: !audio.paused && !!loadedId,
    volume: audio.volume,
    shuffle: shuffleOn,
    repeat: repeatMode,
    position: audio.currentTime || 0,
    duration: Number.isFinite(audio.duration) ? audio.duration : 0
  };
}

function emit(event) {
  const state = snapshot(event);
  listeners.forEach(fn => { try { fn(state); } catch (e) { console.error(e); } });
}

// --- Construction de l'ordre de lecture ---
function buildOrder(startAt = -1) {
  order = queue.map((_, i) => i);
  if (shuffleOn) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (startAt >= 0) {
      const k = order.indexOf(startAt);
      if (k > 0) { order.splice(k, 1); order.unshift(startAt); }
    }
  }
  const base = startAt >= 0 ? order.indexOf(startAt) : 0;
  orderPos = base >= 0 ? base : 0;
}

// --- Chargement ---
function setSrc(track) {
  if (!track || !track.url) {
    audio.removeAttribute('src');
    try { audio.load(); } catch (e) { /* ignore */ }
    loadedId = null;
    return;
  }
  audio.src = track.url;
  loadedId = track.id;
}

function load(track) {
  if (!track) return;
  let i = queue.findIndex(t => t.id === track.id);
  if (i < 0) { queue = [track]; buildOrder(-1); index = 0; }
  else if (i !== index) { index = i; if (shuffleOn) { const k = order.indexOf(i); orderPos = k >= 0 ? k : orderPos; } else orderPos = i; }
  setSrc(track);
  emit('trackchange');
}

// --- Commandes de transport ---
function play() {
  const track = queue[index];
  if (!track) return;
  if (!track.url) { toast('Aucun fichier lisible pour « ' + track.title + ' ».', 'warn'); return; }
  if (loadedId !== track.id || !audio.src) setSrc(track);
  const p = audio.play();
  if (p && typeof p.catch === 'function') p.catch(() => { /* gere par l'evenement error */ });
}

function pause() { audio.pause(); }

function toggle() { if (!audio.paused) pause(); else play(); }

function stop() {
  audio.pause();
  try { audio.currentTime = 0; } catch (e) { /* ignore */ }
  emit('pause');
}

function seek(sec) {
  const d = Number.isFinite(audio.duration) ? audio.duration : 0;
  audio.currentTime = Math.max(0, Math.min(d || sec, sec));
  emit('timeupdate');
}

function setVolume(v) { audio.volume = Math.max(0, Math.min(1, v)); emit('volumechange'); }

// --- Navigation ---
function computeNextIndex() {
  if (!queue.length) return -1;
  if (shuffleOn) {
    orderPos++;
    if (orderPos >= order.length) {
      if (repeatMode === 'all') { buildOrder(-1); orderPos = 0; return order[0]; }
      return -1;
    }
    return order[orderPos];
  }
  if (index + 1 < queue.length) return index + 1;
  if (repeatMode === 'all') return 0;
  return -1;
}

function playAt(i) {
  if (i < 0 || !queue[i]) { stop(); return; }
  index = i;
  if (shuffleOn) { const k = order.indexOf(i); orderPos = k >= 0 ? k : orderPos; } else orderPos = i;
  setSrc(queue[i]);
  emit('trackchange');
  play();
}

function next() { const i = computeNextIndex(); if (i < 0) { stop(); emit('ended'); } else playAt(i); }

function prev() {
  if (audio.currentTime > 3) { audio.currentTime = 0; emit('timeupdate'); return; }
  let i;
  if (shuffleOn) { orderPos = Math.max(0, orderPos - 1); i = order[orderPos]; }
  else i = Math.max(0, index - 1);
  playAt(i);
}

// --- File de lecture ---
function setQueue(tracks) {
  const currentId = queue[index] ? queue[index].id : null;
  queue = Array.isArray(tracks) ? tracks.slice() : [];
  let start = queue.findIndex(t => t.id === currentId);
  if (start < 0 && queue.length) start = 0;
  index = start;
  buildOrder(start);
  emit('queuechange');
}

function setShuffle(on) {
  shuffleOn = !!on;
  buildOrder(index);
  emit('shufflechange');
}

function setRepeat(mode) {
  repeatMode = ['off', 'one', 'all'].includes(mode) ? mode : 'off';
  emit('repeatchange');
}

// --- Gestion des erreurs de chargement ---
function handleError() {
  const track = queue[index];
  toast('Lecture impossible : ' + (track ? '« ' + track.title + ' »' : 'piste inconnue') + '. Passage a la suivante.', 'warn');
  errorStreak++;
  if (queue.length && errorStreak > queue.length) { errorStreak = 0; stop(); return; }
  next();
}

// --- Evenements du media ---
audio.addEventListener('play', () => { errorStreak = 0; emit('play'); });
audio.addEventListener('pause', () => emit('pause'));
audio.addEventListener('timeupdate', () => emit('timeupdate'));
audio.addEventListener('loadedmetadata', () => emit('loadedmetadata'));
audio.addEventListener('volumechange', () => emit('volumechange'));
audio.addEventListener('ended', () => {
  if (repeatMode === 'one') { audio.currentTime = 0; play(); return; }
  next();
});
audio.addEventListener('error', handleError);

// --- API publique ---
export const player = {
  load,
  play,
  pause,
  toggle,
  next,
  prev,
  stop,
  seek,
  setVolume,
  setQueue,
  setShuffle,
  setRepeat,
  getQueue: () => queue.slice(),
  subscribe(fn) {
    listeners.add(fn);
    fn(snapshot('init'));
    return () => listeners.delete(fn);
  },
  get state() { return snapshot('state'); },
  get currentIndex() { return index; },
  get currentTrack() { return queue[index] || null; },
  get isPlaying() { return !audio.paused && !!loadedId; },
  get volume() { return audio.volume; },
  get shuffle() { return shuffleOn; },
  get repeat() { return repeatMode; },
  get queue() { return queue.slice(); },
  get position() { return audio.currentTime || 0; },
  get duration() { return Number.isFinite(audio.duration) ? audio.duration : 0; },
  get audio() { return audio; }
};
