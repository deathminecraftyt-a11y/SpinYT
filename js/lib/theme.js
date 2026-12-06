// SpinYT — accents (variables CSS). Thème « Papier & Encre » : tons sobres,
// une seule couleur d'accent à la fois. c2 = déclinaison profonde associée.
export const ACCENTS = [
  { id: 'brique',  name: 'Brique',  c1: '#C6452C', c2: '#7E2A1B' },
  { id: 'ardoise', name: 'Ardoise', c1: '#3E5468', c2: '#22303C' },
  { id: 'olive',   name: 'Olive',   c1: '#5C7A4C', c2: '#374D2E' },
  { id: 'ocre',    name: 'Ocre',    c1: '#B07A1E', c2: '#6E4C12' },
  { id: 'prune',   name: 'Prune',   c1: '#6B4A6E', c2: '#40293F' },
  { id: 'encre',   name: 'Encre',   c1: '#1A1A16', c2: '#6E6C62' }
];

export function applyAccent(id) {
  const a = ACCENTS.find(x => x.id === id) || ACCENTS[0];
  const r = document.documentElement.style;
  r.setProperty('--accent', a.c1);
  r.setProperty('--accent-2', a.c2);
}

export function applyScale(v) {
  document.documentElement.style.setProperty('--ui-scale', v || 1);
  document.body.style.zoom = v || 1;
}

export function applyReduceMotion(on) {
  document.documentElement.classList.toggle('reduce-motion', !!on);
}
