// SpinYT — thèmes d'accent (variables CSS).
export const ACCENTS = [
  { id: 'cyan',    name: 'Cyan Néon',   c1: '#22e0ff', c2: '#9a6bff' },
  { id: 'magenta', name: 'Magenta',     c1: '#ff3ea5', c2: '#9a6bff' },
  { id: 'or',      name: 'Or Arène',    c1: '#ffcf3f', c2: '#ff8a3d' },
  { id: 'lime',    name: 'Lime Turbo',  c1: '#8dff5a', c2: '#22e0ff' },
  { id: 'violet',  name: 'Violet',      c1: '#9a6bff', c2: '#ff3ea5' },
  { id: 'rouge',   name: 'Rouge Feu',   c1: '#ff5470', c2: '#ff8a3d' }
];

export function applyAccent(id) {
  const a = ACCENTS.find(x => x.id === id) || ACCENTS[0];
  const r = document.documentElement.style;
  r.setProperty('--neon-cyan', a.c1);
  r.setProperty('--neon-magenta', a.c2);
}

export function applyScale(v) {
  document.documentElement.style.setProperty('--ui-scale', v || 1);
  document.body.style.zoom = v || 1;
}

export function applyReduceMotion(on) {
  document.documentElement.classList.toggle('reduce-motion', !!on);
}
