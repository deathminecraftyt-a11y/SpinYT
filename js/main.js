// SpinYT — point d'entrée : routeur SPA, navigation, service worker.
import { getState, update } from './store.js';
import { $, el } from './lib/utils.js';
import { applyAccent, applyScale, applyReduceMotion } from './lib/theme.js';

export const NAV = [
  { id: 'home',       label: 'Accueil',     icon: '🎛️', mobile: true },
  { id: 'wheel',      label: 'Roue',        icon: '🎡', mobile: true },
  { id: 'characters', label: 'Personnages', icon: '🧬', mobile: true },
  { id: 'media',      label: 'Médias',      icon: '🎵', mobile: true },
  { id: 'studio',     label: 'Studio',      icon: '📡', mobile: false },
  { id: 'help',       label: 'Aide',        icon: '📚', mobile: true },
  { id: 'settings',   label: 'Réglages',    icon: '⚙️', mobile: false }
];

const ROUTES = {
  home:       () => import('./views/home.js'),
  wheel:      () => import('./views/wheel.js'),
  characters: () => import('./views/characters.js'),
  media:      () => import('./views/media.js'),
  studio:     () => import('./views/studio.js'),
  help:       () => import('./views/help.js'),
  settings:   () => import('./views/settings.js')
};

let currentCleanup = null;

function buildNav() {
  const nav = document.getElementById('nav');
  const tab = document.getElementById('tabbar');
  nav.innerHTML = ''; tab.innerHTML = '';
  NAV.forEach(item => {
    nav.appendChild(el('button', {
      class: 'nav-item', dataset: { route: item.id }, onclick: () => navigate(item.id)
    }, [el('span', { class: 'ico', text: item.icon }), el('span', { text: item.label })]));
    if (item.mobile) {
      tab.appendChild(el('button', {
        class: 'tab', dataset: { route: item.id }, onclick: () => navigate(item.id)
      }, [el('span', { class: 'ico', text: item.icon }), el('span', { text: item.label })]));
    }
  });
}

function setActive(id) {
  document.querySelectorAll('[data-route]').forEach(n => n.classList.toggle('active', n.dataset.route === id));
}

export async function navigate(id, opts = {}) {
  if (!ROUTES[id]) id = 'home';
  const view = document.getElementById('view');
  setActive(id);
  if (currentCleanup) { try { currentCleanup(); } catch (e) {} currentCleanup = null; }
  view.innerHTML = '<div class="empty">Chargement…</div>';
  try {
    const mod = await ROUTES[id]();
    const render = mod.default || mod.render;
    const cleanup = await render(view);
    if (typeof cleanup === 'function') currentCleanup = cleanup;
    view.scrollTop = 0;
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="panel"><h3>Erreur de chargement</h3><p class="muted">${String(err)}</p></div>`;
  }
  if (!opts.silent) history.replaceState(null, '', `#${id}`);
}

function routeFromHash() {
  const id = (location.hash || '').replace('#', '').split('/')[0] || 'home';
  return ROUTES[id] ? id : 'home';
}

function bindGlobal() {
  const toggle = document.getElementById('soundToggle');
  const sync = () => {
    const on = getState().settings.sound !== false;
    toggle.classList.toggle('off', !on);
    toggle.querySelector('span').textContent = on ? 'Son' : 'Muet';
  };
  toggle.addEventListener('click', () => { update(s => { s.settings.sound = !(s.settings.sound !== false); }); sync(); });
  sync();

  window.addEventListener('hashchange', () => navigate(routeFromHash(), { silent: true }));

  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input,textarea,select')) return;
    const map = { '1':'home','2':'wheel','3':'characters','4':'media','5':'studio','6':'help','7':'settings' };
    if (e.key === ' ' && location.hash.startsWith('#wheel')) {
      const btn = document.getElementById('spinBtn');
      if (btn) { e.preventDefault(); btn.click(); }
    }
    if (e.altKey && map[e.key]) { e.preventDefault(); navigate(map[e.key]); }
  });
}

function registerSW() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
}

function applyTheme() {
  const s = getState().settings;
  applyAccent(s.accent);
  applyScale(s.uiScale);
  applyReduceMotion(s.reduceMotion);
}

function init() {
  applyTheme();
  buildNav();
  bindGlobal();
  registerSW();
  navigate(routeFromHash(), { silent: true });
  // Re-applique le thème quand les réglages changent.
  import('./store.js').then(({ subscribe }) => subscribe(applyTheme));
}

document.addEventListener('DOMContentLoaded', init);
window.SpinYT = { navigate };
