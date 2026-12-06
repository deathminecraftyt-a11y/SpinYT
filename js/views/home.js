// SpinYT — Vue Accueil : tableau de bord et accès rapide.
import { el, $, uid, toast, pick, fmtNum } from '../lib/utils.js';
import { getState, update, getCurrentWheel, addWheel } from '../store.js';
import { sfx } from '../lib/audio.js';
import { generateCharacter, avatarDataURI, rarityClass, RACES, ELEMENTS, POWERS, ABILITIES } from '../lib/character-generator.js';
import { MEDIA } from '../data/media-manifest.js';

export default async function render(root) {
  const state = getState();
  root.innerHTML = '';

  const head = el('div', { class: 'view-head reveal' }, [
    el('div', {}, [
      el('div', { class: 'eyebrow', text: 'Bienvenue sur SpinYT' }),
      el('h1', { text: 'Roue de la fortune & multivers de personnages' }),
      el('p', { text: 'Une seule application, gratuite et hors-ligne, pour animer vos lives : roue programmable, personnages à pouvoirs, bibliothèque média et studio créateur.' })
    ]),
    el('div', { class: 'row tight' }, [
      el('button', { class: 'btn primary', html: '🎡 Lancer la roue', onclick: () => go('wheel') }),
      el('button', { class: 'btn magenta', html: '🧬 Créer un personnage', onclick: quickCharacter })
    ])
  ]);

  const stats = el('div', { class: 'grid cols-4 reveal' }, [
    statCard(getState().stats.spins, 'Tirages effectués', '--neon-cyan'),
    statCard(getState().characters.length, 'Personnages créés', '--neon-magenta'),
    statCard(getState().wheels.length, 'Roues enregistrées', '--neon-gold'),
    statCard(MEDIA.length, 'Pistes & médias', '--neon-lime')
  ]);

  const actions = el('div', { class: 'grid cols-3 reveal' }, [
    actionCard('Roue programmable', 'Segments, pourcentages, poids et six modes de tirage.', '🎡', () => go('wheel')),
    actionCard('Personnages', 'Races, pouvoirs, capacités et combats. Générateur aléatoire.', '🧬', () => go('characters')),
    actionCard('Bibliothèque média', 'Musiques, sons et images libres, plus vos propres fichiers.', '🎵', () => go('media')),
    actionCard('Studio créateur', 'Lanceurs YouTube/TikTok Studio et suivi des commentateurs.', '📡', () => go('studio')),
    actionCard('Aide & propositions', 'Tutoriels, modèles de règles et générateur d\'idées, sans IA.', '📚', () => go('help')),
    actionCard('Réglages', 'Son, thème, sauvegarde et installation de l\'application.', '⚙️', () => go('settings'))
  ]);

  const recent = el('div', { class: 'grid cols-2 reveal' }, [
    el('div', { class: 'panel' }, [
      el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), document.createTextNode('Vos derniers personnages')]),
      renderRecent()
    ]),
    el('div', { class: 'panel' }, [
      el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), document.createTextNode('Comment démarrer en 3 étapes')]),
      el('div', { class: 'steps-list' }, [
        step(1, 'Configurez la roue', 'Ajoutez vos segments et réglez les pourcentages selon vos règles.'),
        step(2, 'Lancez le tirage', 'Chaque tirage attribue un personnage avec race, pouvoir et capacités.'),
        step(3, 'Animez votre live', 'Utilisez le studio pour suivre les commentateurs et publier votre vidéo.')
      ])
    ])
  ]);

  const universe = el('div', { class: 'panel reveal' }, [
    el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), document.createTextNode('Un univers sans limites')]),
    el('p', { class: 'muted small', text: 'Le générateur combine localement ces briques pour produire des milliers de personnages uniques :' }),
    el('div', { class: 'row', style: { marginTop: '10px' } }, [
      bigStat(RACES.length, 'races'), bigStat(ELEMENTS.length, 'éléments'), bigStat(POWERS.length, 'pouvoirs'),
      bigStat(ABILITIES.length, 'capacités'), bigStat(getState().wheels.length, 'roues')
    ])
  ]);

  root.append(head, stats, actions, recent, universe);

  function statCard(n, label, color) {
    return el('div', { class: 'panel stat-card' }, [
      el('div', { class: 'stat' }, [el('span', { class: 'n', style: { color: `var(${color})` }, text: fmtNum(n) }), el('span', { class: 'l', text: label })])
    ]);
  }
  function actionCard(title, desc, icon, onclick) {
    return el('button', { class: 'panel action-card', onclick: () => { sfx.click(); onclick(); } }, [
      el('span', { class: 'action-ico', text: icon }),
      el('span', { class: 'action-title', text: title }),
      el('span', { class: 'action-desc', text: desc })
    ]);
  }
  function step(n, t, d) {
    return el('div', { class: 'step-item' }, [el('span', { class: 'step-num', text: String(n) }), el('div', {}, [el('b', { text: t }), el('p', { class: 'small muted', style: { margin: '2px 0 0' }, text: d })])]);
  }
  function bigStat(n, l) {
    return el('div', { class: 'stat', style: { flex: '1', minWidth: '90px' } }, [el('span', { class: 'n', text: fmtNum(n) }), el('span', { class: 'l', text: l })]);
  }
  function renderRecent() {
    const chars = getState().characters.slice(0, 4);
    if (!chars.length) return el('div', { class: 'empty', html: 'Aucun personnage encore.<br>Cliquez sur « Créer un personnage » pour commencer.' });
    return el('div', { class: 'scroll-x' }, chars.map(c => el('div', { class: 'mini-char' }, [
      el('img', { src: avatarDataURI(c), alt: '', class: 'mini-avatar' }),
      el('div', { class: 'small' }, [el('b', { text: c.name }), el('div', { class: 'muted', text: c.raceEmoji + ' ' + c.raceName }), el('span', { class: 'badge ' + rarityClass(c.rarity), text: c.rarityName })])
    ])));
  }

  function quickCharacter() {
    const c = generateCharacter();
    update(s => { s.characters.unshift(c); s.stats.characters = s.characters.length; });
    sfx.win();
    toast(`Nouveau personnage : <b>${c.name} ${c.title}</b> (${c.rarityName}).`, 'good');
    const box = root.querySelector('.panel .panel-title');
    const holder = root.querySelectorAll('.panel')[4];
    if (holder) { holder.innerHTML = ''; holder.append(el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), document.createTextNode('Vos derniers personnages')]), renderRecent()); }
  }

  function go(id) { window.SpinYT ? window.SpinYT.navigate(id) : (location.hash = '#' + id); }
  return () => {};
}
