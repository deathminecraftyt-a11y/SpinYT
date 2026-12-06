// SpinYT — Vue « Studio » : poste de pilotage créateur.
// Intégration web (lanceurs + aperçu iframe avec repli honnête) et suivi des commentateurs.

import {
  el, escapeHtml, uid, toast, confirmDialog, download, readFile, PALETTE, fmtDate
} from '../lib/utils.js';
import { getState, update, addWheel } from '../store.js';
import { generateCharacter, avatarDataURI, rarityClass } from '../lib/character-generator.js';

// Liens de lancement rapides : toujours ouverts dans un nouvel onglet.
const LAUNCHERS = [
  { label: 'YouTube Studio', url: 'https://studio.youtube.com', tag: 'YouTube' },
  { label: 'Commentaires YouTube', url: 'https://studio.youtube.com/channel/UC/comments', tag: 'YouTube' },
  { label: 'Chaîne YouTube', url: 'https://youtube.com/@powerofspinner', tag: 'YouTube' },
  { label: 'TikTok Studio', url: 'https://www.tiktok.com/tiktokstudio', tag: 'TikTok' },
  { label: 'Upload TikTok', url: 'https://www.tiktok.com/upload', tag: 'TikTok' },
  { label: 'Analytics TikTok', url: 'https://www.tiktok.com/creator-center', tag: 'TikTok' }
];

// Plateformes proposées dans la zone d'intégration.
const PLATFORMS = [
  { id: 'yt-studio', label: 'YouTube Studio', url: 'https://studio.youtube.com' },
  { id: 'yt-comments', label: 'Commentaires YouTube', url: 'https://studio.youtube.com/channel/UC/comments' },
  { id: 'yt-channel', label: 'Chaîne YouTube', url: 'https://youtube.com/@powerofspinner' },
  { id: 'tt-studio', label: 'TikTok Studio', url: 'https://www.tiktok.com/tiktokstudio' },
  { id: 'tt-upload', label: 'Upload TikTok', url: 'https://www.tiktok.com/upload' },
  { id: 'tt-analytics', label: 'Analytics TikTok', url: 'https://www.tiktok.com/creator-center' }
];

function sectionTitle(text) {
  return el('h2', { class: 'panel-title' }, [el('span', { class: 'dot' }), text]);
}

function newTabBtn(label, url, cls = 'btn') {
  return el('a', { class: cls, href: url, target: '_blank', rel: 'noopener noreferrer' }, [label]);
}

// --- Tableau de bord ---

function paintStats(container) {
  const s = getState();
  const rows = [
    ['Commentaires', s.comments.length],
    ['Attribués', s.comments.filter(c => c.characterId).length],
    ['À traiter', s.comments.filter(c => !c.done).length],
    ['Personnages', s.characters.length]
  ];
  container.innerHTML = '';
  rows.forEach(([label, n]) => {
    container.appendChild(el('div', { class: 'panel stat' }, [
      el('span', { class: 'n', text: String(n) }),
      el('span', { class: 'l', text: label })
    ]));
  });
}

// --- Suivi des commentaires ---

function paintComments(container, refresh) {
  const s = getState();
  container.innerHTML = '';
  if (!s.comments.length) {
    container.appendChild(el('div', { class: 'empty', text: 'Aucun commentaire. Ajoutez-en un ou importez un fichier.' }));
    return;
  }
  s.comments.forEach(c => container.appendChild(commentRow(c, refresh)));
}

function commentRow(c, refresh) {
  const char = c.characterId ? getState().characters.find(x => x.id === c.characterId) : null;
  const status = c.done
    ? el('span', { class: 'tag', style: { color: 'var(--ok)' }, text: 'Traité' })
    : el('span', { class: 'tag', text: c.characterId ? 'Attribué' : 'Non attribué' });

  const charCell = char
    ? el('div', { class: 'row tight' }, [
        el('img', {
          src: avatarDataURI(char), alt: char.name, width: 36, height: 36,
          style: { borderRadius: '8px', border: '1px solid var(--line)' }
        }),
        el('div', {}, [
          el('div', { text: char.name }),
          el('span', { class: `badge ${rarityClass(char.rarity)}`, text: char.rarityName })
        ])
      ])
    : el('span', { class: 'muted small', text: 'Aucun personnage' });

  const text = c.text || '';
  const excerpt = text.length > 140 ? `${text.slice(0, 140)}…` : text;

  return el('div', { class: 'panel', style: { marginTop: '10px' } }, [
    el('div', { class: 'spread' }, [
      el('div', { style: { minWidth: '0', flex: '1' } }, [
        el('div', { class: 'row tight' }, [
          el('strong', { text: c.author }),
          status,
          el('span', { class: 'small muted', text: fmtDate(c.ts) })
        ]),
        el('p', { class: 'muted small', style: { margin: '6px 0 0' }, text: excerpt })
      ]),
      charCell
    ]),
    el('div', { class: 'row tight', style: { marginTop: '12px' } }, [
      el('button', {
        class: 'btn sm',
        text: c.characterId ? 'Réattribuer' : 'Attribuer un personnage',
        onclick: () => attributeCharacter(c.id, refresh)
      }),
      el('button', {
        class: 'btn sm',
        text: c.done ? 'Rouvrir' : 'Marquer fait',
        onclick: () => markDone(c.id, refresh)
      }),
      el('button', {
        class: 'btn sm danger', text: 'Supprimer',
        onclick: () => removeComment(c.id, refresh)
      })
    ])
  ]);
}

function attributeCharacter(id, refresh) {
  const comment = getState().comments.find(c => c.id === id);
  if (!comment) return;
  const character = generateCharacter({ name: comment.author, creator: comment.author });
  update(s => {
    s.characters.push(character);
    s.stats.characters = s.characters.length;
    const target = s.comments.find(x => x.id === id);
    if (target) target.characterId = character.id;
  });
  toast(`Personnage attribué à ${escapeHtml(comment.author)}.`, 'good');
  refresh();
}

function markDone(id, refresh) {
  update(s => {
    const c = s.comments.find(x => x.id === id);
    if (c) c.done = !c.done;
  });
  refresh();
}

async function removeComment(id, refresh) {
  const ok = await confirmDialog('Supprimer ce commentaire ?', { okLabel: 'Supprimer', danger: true });
  if (!ok) return;
  update(s => { s.comments = s.comments.filter(c => c.id !== id); });
  toast('Commentaire supprimé.', 'warn');
  refresh();
}

function addComment(authorEl, textEl, refresh) {
  const author = authorEl.value.trim();
  const text = textEl.value.trim();
  if (!author || !text) { toast('Renseignez un auteur et un texte.', 'warn'); return; }
  update(s => s.comments.push({ id: uid('cm'), author, text, ts: Date.now(), done: false, characterId: null }));
  authorEl.value = '';
  textEl.value = '';
  toast('Commentaire ajouté.', 'good');
  refresh();
}

// Parse tolérant : JSON (tableau d'objets ou de chaînes) sinon une ligne = un commentaire.
function parseImport(text, filename = '') {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const looksJson = filename.toLowerCase().endsWith('.json') || trimmed.startsWith('[') || trimmed.startsWith('{');
  if (looksJson) {
    try {
      const data = JSON.parse(trimmed);
      const arr = Array.isArray(data) ? data : (Array.isArray(data.comments) ? data.comments : []);
      return arr.map(x => (typeof x === 'string')
        ? { author: 'Anonyme', text: x }
        : {
            author: String(x.author || x.auteur || x.user || 'Anonyme'),
            text: String(x.text || x.texte || x.comment || x.commentaire || '')
          }
      ).filter(x => x.text);
    } catch (e) {
      // repli sur l'analyse ligne à ligne
    }
  }
  return trimmed.split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const comma = line.indexOf(',');
      if (comma > 0) return { author: line.slice(0, comma).trim(), text: line.slice(comma + 1).trim() };
      return { author: 'Anonyme', text: line };
    })
    .filter(x => x.text);
}

function exportComments() {
  download('commentaires-spinytt.json', JSON.stringify(getState().comments, null, 2));
  toast('Commentaires exportés.', 'good');
}

// Crée (ou remplace) la roue « Commentateurs » avec les commentaires non traités.
function sendToWheel() {
  const pending = getState().comments.filter(c => !c.done);
  if (!pending.length) { toast('Aucun commentaire à traiter pour la roue.', 'warn'); return; }
  const segments = pending.map((c, i) => ({
    id: uid('seg'),
    label: c.author,
    color: PALETTE[i % PALETTE.length],
    weight: 1,
    charId: c.characterId || undefined
  }));
  update(s => { s.wheels = s.wheels.filter(w => w.name !== 'Commentateurs'); });
  addWheel({ id: uid('wheel'), name: 'Commentateurs', segments, settingsSpin: { duration: 5, rounds: 6 } });
  toast(`Roue « Commentateurs » prête (${segments.length} segments). Lancez-la dans l’onglet Roue.`, 'good');
}

// --- Raccourcis personnalisés ---

function paintShortcuts(container, refresh) {
  const links = getState().settings.studioLinks || [];
  container.innerHTML = '';
  if (!links.length) {
    container.appendChild(el('span', { class: 'muted small', text: 'Aucun raccourci enregistré.' }));
    return;
  }
  links.forEach(link => {
    container.appendChild(el('div', { class: 'row tight' }, [
      newTabBtn(link.label, link.url, 'chip'),
      el('button', {
        class: 'btn sm danger', text: '×', title: 'Supprimer le raccourci',
        onclick: () => removeShortcut(link.id, refresh)
      })
    ]));
  });
}

function addShortcut(label, url, refresh) {
  const value = (url || '').trim();
  if (!value) { toast('Renseignez une URL à ajouter.', 'warn'); return; }
  const clean = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  update(s => {
    if (!Array.isArray(s.settings.studioLinks)) s.settings.studioLinks = [];
    s.settings.studioLinks.push({ id: uid('slink'), label: label || clean, url: clean });
  });
  toast('Raccourci ajouté.', 'good');
  refresh();
}

function removeShortcut(id, refresh) {
  update(s => {
    s.settings.studioLinks = (s.settings.studioLinks || []).filter(l => l.id !== id);
  });
  toast('Raccourci supprimé.', 'warn');
  refresh();
}

// --- Intégration iframe avec repli explicite ---

function displayInFrame(url, container) {
  if (!url) { toast('Renseignez une URL à afficher.', 'warn'); return; }
  container.innerHTML = '';
  container.appendChild(el('iframe', {
    src: url,
    title: 'Aperçu intégré',
    loading: 'lazy',
    referrerpolicy: 'no-referrer',
    style: {
      width: '100%', height: '420px', border: '1px solid var(--line)',
      borderRadius: 'var(--r-md)', background: 'var(--surface-2)'
    }
  }));
  container.appendChild(el('div', { class: 'panel', style: { marginTop: '12px' } }, [
    sectionTitle('Intégration limitée'),
    el('p', {
      class: 'muted small',
      style: { marginTop: '-6px' },
      text: 'Certains sites bloquent l’affichage intégré (en-têtes X-Frame-Options / CSP frame-ancestors). '
        + 'Si la zone reste vide, utilisez l’ouverture dans un onglet.'
    }),
    newTabBtn('Ouvrir dans un nouvel onglet', url, 'btn primary sm')
  ]));
}

// --- Rendu de la vue ---

export default async function render(root) {
  root.innerHTML = '';
  const settings = getState().settings;

  const statsRow = el('div', { class: 'grid cols-4' });
  const shortcutsBox = el('div', { class: 'row tight' });
  const commentsBox = el('div', {});

  function refresh() {
    paintStats(statsRow);
    paintShortcuts(shortcutsBox, refresh);
    paintComments(commentsBox, refresh);
  }

  // En-tête + handle de chaîne éditable.
  const channelInput = el('input', { value: settings.channelName || '@powerofspinner' });
  channelInput.addEventListener('input', () => {
    const value = channelInput.value.trim();
    update(s => { s.settings.channelName = value || '@powerofspinner'; });
  });
  const head = el('header', { class: 'view-head' }, [
    el('div', {}, [
      el('div', { class: 'eyebrow', text: 'Poste de pilotage créateur' }),
      el('h1', { text: 'Studio' }),
      el('p', { text: 'Connectez vos studios créateur et suivez les commentateurs attribués à des personnages.' })
    ]),
    el('label', { class: 'field', style: { maxWidth: '280px' } }, ['Handle de chaîne', channelInput])
  ]);

  // Lanceurs rapides.
  const launcherPanel = el('section', { class: 'panel reveal' }, [
    sectionTitle('Lanceurs rapides'),
    el('p', {
      class: 'muted small',
      style: { marginTop: '-6px', marginBottom: '12px' },
      text: 'Ouverture dans un nouvel onglet (recommandé : ces plateformes bloquent l’intégration en iframe).'
    }),
    el('div', { class: 'row' }, LAUNCHERS.map(l => el('a', {
      class: 'btn', href: l.url, target: '_blank', rel: 'noopener noreferrer'
    }, [el('span', { class: 'tag', text: l.tag }), l.label])))
  ]);

  // Zone d'intégration.
  const frameWrap = el('div', { style: { marginTop: '14px' } });
  const platformSelect = el('select', {}, PLATFORMS.map(p => el('option', { value: p.id, text: p.label })));
  const urlInput = el('input', { type: 'url', placeholder: 'https://…', value: PLATFORMS[0].url });
  platformSelect.addEventListener('change', () => {
    const platform = PLATFORMS.find(p => p.id === platformSelect.value);
    if (platform) urlInput.value = platform.url;
  });
  const integrationPanel = el('section', { class: 'panel reveal' }, [
    sectionTitle('Intégration web'),
    el('div', { class: 'grid cols-2' }, [
      el('label', { class: 'field' }, ['Plateforme', platformSelect]),
      el('label', { class: 'field' }, ['URL à afficher', urlInput])
    ]),
    el('div', { class: 'row tight', style: { marginTop: '12px' } }, [
      el('button', { class: 'btn primary', text: 'Afficher ici', onclick: () => displayInFrame(urlInput.value.trim(), frameWrap) }),
      el('button', {
        class: 'btn', text: 'Ajouter aux raccourcis',
        onclick: () => addShortcut(
          (platformSelect.selectedOptions[0] || {}).text || urlInput.value,
          urlInput.value, refresh
        )
      })
    ]),
    frameWrap
  ]);

  const shortcutsPanel = el('section', { class: 'panel reveal' }, [
    sectionTitle('Mes raccourcis'),
    shortcutsBox
  ]);

  // Console de suivi des commentaires.
  const authorInput = el('input', { placeholder: 'Auteur (ex. @fan_1)' });
  const textInput = el('textarea', { rows: 2, placeholder: 'Texte du commentaire…' });
  const fileInput = el('input', { type: 'file', accept: '.csv,.txt,.json', style: { display: 'none' } });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    try {
      const content = await readFile(file);
      const items = parseImport(content, file.name);
      if (!items.length) { toast('Aucun commentaire reconnu dans le fichier.', 'warn'); return; }
      update(s => {
        items.forEach(it => s.comments.push({
          id: uid('cm'), author: it.author, text: it.text, ts: Date.now(), done: false, characterId: null
        }));
      });
      toast(`${items.length} commentaire(s) importé(s).`, 'good');
      refresh();
    } catch (e) {
      toast(`Import impossible : ${escapeHtml(e.message || String(e))}`, 'bad');
    }
    fileInput.value = '';
  });

  const commentsPanel = el('section', { class: 'panel reveal' }, [
    sectionTitle('Suivi des commentateurs'),
    el('div', { class: 'grid cols-2' }, [
      el('label', { class: 'field' }, ['Auteur', authorInput]),
      el('label', { class: 'field' }, ['Commentaire', textInput])
    ]),
    el('div', { class: 'row tight', style: { marginTop: '12px' } }, [
      el('button', { class: 'btn primary', text: 'Ajouter', onclick: () => addComment(authorInput, textInput, refresh) }),
      el('button', { class: 'btn', text: 'Importer (CSV/TXT/JSON)', onclick: () => fileInput.click() }),
      el('button', { class: 'btn', text: 'Exporter les commentaires', onclick: exportComments }),
      fileInput
    ]),
    el('div', { class: 'row tight', style: { marginTop: '10px' } }, [
      el('button', { class: 'btn magenta', text: 'Envoyer les commentateurs à la roue', onclick: sendToWheel })
    ]),
    el('div', { class: 'divider' }),
    commentsBox
  ]);

  // Notes de session persistées.
  const notesArea = el('textarea', { rows: 5, placeholder: 'Idées de vidéos, planning, rappels…' });
  notesArea.value = settings.studioNotes || '';
  notesArea.addEventListener('input', () => {
    update(s => { s.settings.studioNotes = notesArea.value; });
  });
  const notesPanel = el('section', { class: 'panel reveal' }, [
    sectionTitle('Notes de session'),
    notesArea
  ]);

  root.append(head, statsRow, launcherPanel, integrationPanel, shortcutsPanel, commentsPanel, notesPanel);
  refresh();

  return () => { /* aucun écouteur global à retirer */ };
}
