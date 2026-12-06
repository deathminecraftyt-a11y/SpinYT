// SpinYT — Vue Réglages : préférences, sauvegarde, installation.
import { el, $, toast, confirmDialog, download, readFile } from '../lib/utils.js';
import { getState, update, exportAll, importAll, resetAll } from '../store.js';
import { sfx } from '../lib/audio.js';
import { ACCENTS, applyAccent, applyScale, applyReduceMotion } from '../lib/theme.js';

export default async function render(root) {
  root.innerHTML = '';
  const s = getState().settings;
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });

  const head = el('div', { class: 'view-head reveal' }, [
    el('div', {}, [
      el('div', { class: 'eyebrow', text: 'Réglages' }),
      el('h1', { text: 'Préférences & données' }),
      el('p', { text: 'Tout est stocké localement dans votre appareil. Aucun compte, aucun serveur, aucune IA.' })
    ])
  ]);

  // --- Son ---
  const soundPanel = panel('Son', [
    row('Sons d\'interface', switchControl(s.sound !== false, v => { update(st => st.settings.sound = v); if (v) sfx.select(); })),
    el('label', { class: 'field', style: { marginTop: '12px' } }, [
      'Volume : ' + Math.round((s.volume ?? 0.7) * 100) + ' %',
      el('input', { type: 'range', min: '0', max: '1', step: '0.05', value: s.volume ?? 0.7, oninput: (e) => {
        update(st => st.settings.volume = parseFloat(e.target.value));
        e.target.closest('.field').firstChild.textContent = 'Volume : ' + Math.round(e.target.value * 100) + ' %';
      } })
    ]),
    el('button', { class: 'btn sm', html: '► Tester le son', onclick: () => sfx.win() })
  ]);

  // --- Apparence ---
  const accentRow = el('div', { class: 'row tight' }, ACCENTS.map(a =>
    el('button', {
      class: 'chip' + (s.accent === a.id ? ' on' : ''),
      onclick: (e) => {
        update(st => st.settings.accent = a.id); applyAccent(a.id);
        e.currentTarget.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
        e.currentTarget.classList.add('on'); sfx.click();
      }
    }, [el('span', { class: 'swatch', style: { background: `linear-gradient(120deg,${a.c1},${a.c2})` } }), el('span', { text: a.name })])
  ));

  const lookPanel = panel('Apparence', [
    el('label', { class: 'field' }, ['Couleur d\'accent', accentRow]),
    el('div', { class: 'divider' }),
    row('Réduire les animations', switchControl(!!s.reduceMotion, v => { update(st => st.settings.reduceMotion = v); applyReduceMotion(v); })),
    el('label', { class: 'field', style: { marginTop: '12px' } }, [
      'Taille de l\'interface : ' + Math.round((s.uiScale ?? 1) * 100) + ' %',
      el('input', { type: 'range', min: '0.85', max: '1.3', step: '0.05', value: s.uiScale ?? 1, oninput: (e) => {
        update(st => st.settings.uiScale = parseFloat(e.target.value));
        applyScale(e.target.value);
        e.target.closest('.field').firstChild.textContent = 'Taille de l\'interface : ' + Math.round(e.target.value * 100) + ' %';
      } })
    ])
  ]);

  // --- Créateur ---
  const creatorPanel = panel('Profil créateur', [
    el('label', { class: 'field' }, ['Nom / pseudo', el('input', { type: 'text', value: s.creatorName || '', placeholder: 'Votre nom', oninput: (e) => update(st => st.settings.creatorName = e.target.value) })]),
    el('label', { class: 'field', style: { marginTop: '12px' } }, ['Chaîne', el('input', { type: 'text', value: s.channelName || '@powerofspinner', oninput: (e) => update(st => st.settings.channelName = e.target.value) })])
  ]);

  // --- Données ---
  const dataPanel = panel('Données & sauvegarde', [
    el('p', { class: 'muted small', text: 'Sauvegardez toute votre configuration (roues, personnages, réglages) dans un fichier, ou restaurez-la.' }),
    el('div', { class: 'row tight', style: { marginTop: '12px' } }, [
      el('button', { class: 'btn sm', html: '⬇ Exporter tout', onclick: () => { download('spinytt-sauvegarde-' + Date.now() + '.json', exportAll()); toast('Sauvegarde téléchargée.', 'good'); } }),
      el('button', { class: 'btn sm', html: '⬆ Importer', onclick: importData }),
      el('button', { class: 'btn sm danger', html: '⟲ Réinitialiser', onclick: doReset })
    ]),
    el('div', { class: 'divider' }),
    el('div', { class: 'small muted', html: 'Stockage local : <b>' + storageUsage() + '</b>' })
  ]);

  // --- Application ---
  const appPanel = panel('Application', [
    el('p', { class: 'muted small', text: 'SpinYT fonctionne hors-ligne et s\'installe comme une application sur ordinateur, Android et mobile.' }),
    el('div', { class: 'row tight', style: { marginTop: '12px' } }, [
      el('button', { class: 'btn primary', html: '⬇ Installer l\'application', onclick: async () => {
        if (deferredPrompt) { deferredPrompt.prompt(); const c = await deferredPrompt.userChoice; toast(c.outcome === 'accepted' ? 'Installation lancée.' : 'Installation annulée.', c.outcome === 'accepted' ? 'good' : 'warn'); deferredPrompt = null; }
        else toast('Utilisez le menu du navigateur → « Installer l\'application » / « Ajouter à l\'écran d\'accueil ».', 'warn');
      } }),
      el('button', { class: 'btn sm', html: '↻ Vider le cache', onclick: async () => { if ('caches' in window) { const keys = await caches.keys(); await Promise.all(keys.map(k => caches.delete(k))); toast('Cache vidé. Rechargez si besoin.', 'good'); } } })
    ])
  ]);

  const about = el('div', { class: 'panel reveal center' }, [
    el('div', { class: 'brand-mark', style: { display: 'inline-block' }, html: '<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="20" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M24 4 A20 20 0 0 1 44 24 L24 24 Z" fill="var(--accent)"/><circle cx="24" cy="24" r="4.5" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"/></svg>' }),
    el('h3', { style: { marginTop: '10px' }, text: 'SpinYT v1.0' }),
    el('p', { class: 'muted small', text: 'Application 100 % gratuite et hors-ligne. Roue de la fortune programmable, générateur de personnages, bibliothèque média et studio créateur.' }),
    el('p', { class: 'small muted', html: 'Raccourcis : <span class="kbd">Alt</span>+<span class="kbd">1..7</span> changer d\'onglet, <span class="kbd">Espace</span> lancer la roue.' })
  ]);

  root.append(head, el('div', { class: 'grid cols-2 reveal' }, [soundPanel, lookPanel, creatorPanel, dataPanel]), el('div', { class: 'grid reveal' }, [appPanel]), about);

  // helpers
  function panel(title, children) {
    return el('div', { class: 'panel' }, [el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), document.createTextNode(title)]), ...children]);
  }
  function row(label, control) {
    return el('div', { class: 'spread' }, [el('span', { class: 'small', text: label }), control]);
  }
  function switchControl(on, onChange) {
    const sw = el('div', { class: 'switch' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(on) });
    sw.addEventListener('click', () => { const v = !sw.classList.contains('on'); sw.classList.toggle('on', v); sw.setAttribute('aria-checked', String(v)); onChange(v); sfx.click(); });
    return sw;
  }
  function storageUsage() {
    try { let total = 0; for (const k in localStorage) if (Object.prototype.hasOwnProperty.call(localStorage, k)) total += (localStorage[k] || '').length; return (total / 1024).toFixed(1) + ' Ko'; }
    catch (e) { return '—'; }
  }
  async function importData() {
    const input = el('input', { type: 'file', accept: '.json,application/json' });
    input.addEventListener('change', async () => {
      if (!input.files[0]) return;
      try { importAll(await readFile(input.files[0])); applyAccent(getState().settings.accent); applyScale(getState().settings.uiScale); applyReduceMotion(getState().settings.reduceMotion); toast('Sauvegarde restaurée.', 'good'); window.SpinYT.navigate('settings'); }
      catch (e) { toast('Fichier invalide.', 'bad'); }
    });
    input.click();
  }
  async function doReset() {
    if (!(await confirmDialog('Effacer TOUTES vos données locales (roues, personnages, réglages) ? Cette action est irréversible.', { okLabel: 'Tout effacer', danger: true }))) return;
    resetAll(); toast('Données réinitialisées.', 'good'); window.SpinYT.navigate('wheel');
  }
  return () => {};
}
