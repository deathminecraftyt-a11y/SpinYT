// SpinYT — état global persistant (localStorage) + petits utilitaires d'état.

const KEY = 'spinytt.v1';

const defaults = () => ({
  version: 1,
  settings: {
    sound: true,
    volume: 0.7,
    accent: 'brique',
    reduceMotion: false,
    uiScale: 1,
    creatorName: '',
    channelName: '@powerofspinner',
    language: 'fr'
  },
  currentWheelId: null,
  wheels: [],              // { id, name, segments:[{id,label,color,weight,charId}], settingsSpin:{duration,rounds} }
  characters: [],          // personnages créés/sauvegardés par l'utilisateur
  assigned: {},            // segmentId/commenter -> characterId
  comments: [],            // { id, author, text, ts, done, characterId }
  playlists: [],           // { id, name, trackIds:[] }
  favorites: [],           // ids de pistes
  history: [],             // tirages: { ts, wheel, label, character }
  stats: { spins: 0, characters: 0 }
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    return deepMerge(defaults(), parsed);
  } catch (e) {
    console.warn('État illisible, réinitialisation.', e);
    return seed();
  }
}

function seed() {
  return defaults();
}

function deepMerge(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (typeof base === 'object' && base !== null) {
    const out = { ...base };
    for (const k of Object.keys(base)) {
      out[k] = k in over ? deepMerge(base[k], over[k]) : base[k];
    }
    // conserver les clés supplémentaires de "over"
    for (const k of Object.keys(over)) if (!(k in out)) out[k] = over[k];
    return out;
  }
  return over === undefined ? base : over;
}

export function getState() { return state; }

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { console.warn('Persistance impossible', e); }
}

export function update(mutator, opts = {}) {
  const res = mutator(state);
  persist();
  if (!opts.silent) listeners.forEach(fn => fn(state));
  return res;
}

export function setState(patch) {
  state = deepMerge(state, patch);
  persist();
  listeners.forEach(fn => fn(state));
}

export function resetAll() {
  state = defaults();
  persist();
  listeners.forEach(fn => fn(state));
}

export function exportAll() { return JSON.stringify(state, null, 2); }

export function importAll(json) {
  const parsed = typeof json === 'string' ? JSON.parse(json) : json;
  state = deepMerge(defaults(), parsed);
  persist();
  listeners.forEach(fn => fn(state));
  return state;
}

// --- Helpers d'accès fréquents ---
export function getWheel(id) { return state.wheels.find(w => w.id === id) || null; }
export function getCurrentWheel() {
  return getWheel(state.currentWheelId) || state.wheels[0] || null;
}
export function addWheel(wheel) {
  return update(s => { s.wheels.push(wheel); s.currentWheelId = wheel.id; return wheel; });
}
export function saveCharacter(c) {
  return update(s => {
    const i = s.characters.findIndex(x => x.id === c.id);
    if (i >= 0) s.characters[i] = c; else s.characters.push(c);
    s.stats.characters = s.characters.length;
    return c;
  });
}
export function removeCharacter(id) {
  return update(s => {
    s.characters = s.characters.filter(x => x.id !== id);
    s.stats.characters = s.characters.length;
  });
}
export function logSpin(entry) {
  return update(s => {
    s.history.unshift(entry);
    s.history = s.history.slice(0, 500);
    s.stats.spins++;
  }, { silent: true });
}
