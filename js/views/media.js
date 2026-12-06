// SpinYT — Vue « Medias » : bibliotheque libre, playlists, favoris,
// mini-lecteur et ajout de fichiers personnels (locaux ou par URL).

import { el, escapeHtml, uid, toast, openModal, closeModal, confirmDialog, clamp } from '../lib/utils.js';
import { getState, update } from '../store.js';
import { sfx } from '../lib/audio.js';
import { MEDIA, MEDIA_SOURCES } from '../data/media-manifest.js';
import { player } from '../lib/player.js';

const CAT_LABEL = { musique: 'Musique', sfx: 'SFX', ambiance: 'Ambiance', image: 'Image' };
const CAT_CLS = { musique: 'r-rare', sfx: 'r-legendaire', ambiance: 'r-epique', image: 'r-mythique' };
const CATS = [
  { id: 'tout', label: 'Tout' },
  { id: 'musique', label: 'Musique' },
  { id: 'sfx', label: 'SFX' },
  { id: 'ambiance', label: 'Ambiance' },
  { id: 'image', label: 'Images' },
  { id: 'favoris', label: 'Favoris' },
  { id: 'locaux', label: 'Mes fichiers' }
];

function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(sec / 60), s = sec % 60;
  return m + ':' + String(s).padStart(2, '0');
}

export default async function render(root) {
  // Etat local de la vue
  const localTracks = [];          // fichiers importes (objet URLs, non persistants)
  let query = '';
  let category = 'tout';
  const activeTags = new Set();

  // Acces a l'etat global
  const favorites = () => new Set(getState().favorites || []);
  const userTracks = () => (getState().settings.userTracks || []).map(t => ({
    id: t.id, title: t.title, artist: t.artist || 'Ajout personnel', category: t.category || 'musique',
    tags: t.tags || ['perso'], url: t.url, source: t.source || t.url, license: t.license || 'URL personnelle', hotlink: true, user: true
  }));
  const library = () => [...MEDIA, ...userTracks(), ...localTracks];

  function matches(item) {
    if (category === 'favoris' && !favorites().has(item.id)) return false;
    if (category === 'locaux' && !item.local) return false;
    if (['musique', 'sfx', 'ambiance', 'image'].includes(category) && item.category !== category) return false;
    if (query) {
      const hay = (item.title + ' ' + (item.artist || '') + ' ' + (item.tags || []).join(' ')).toLowerCase();
      if (!hay.includes(query)) return false;
    }
    for (const t of activeTags) if (!(item.tags || []).includes(t)) return false;
    return true;
  }
  const filtered = () => library().filter(matches);

  function frequentTags() {
    const counts = {};
    library().forEach(it => (it.tags || []).forEach(t => { counts[t] = (counts[t] || 0) + 1; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 18).map(x => x[0]);
  }

  // ---------- En-tete + barre d'outils ----------
  const head = el('div', { class: 'view-head' }, [
    el('div', {}, [
      el('div', { class: 'eyebrow', text: 'Bibliotheque' }),
      el('h1', { text: 'Medias libres' }),
      el('p', { text: 'Musiques, effets sonores, ambiances et images libres de droits, verifies et lisibles directement. Ajoutez aussi vos propres fichiers.' })
    ])
  ]);

  const searchInput = el('input', { type: 'search', placeholder: 'Rechercher un titre, un artiste, un tag...', 'aria-label': 'Recherche' });
  searchInput.addEventListener('input', () => { query = searchInput.value.trim().toLowerCase(); renderGrid(); });

  const chipsRow = el('div', { class: 'scroll-x' });
  const tagRow = el('div', { class: 'scroll-x', style: { marginTop: '10px' } });

  const toolbar = el('div', { class: 'panel' }, [
    searchInput,
    el('div', { class: 'divider' }),
    chipsRow,
    tagRow
  ]);

  // ---------- Playlists ----------
  const playlistsPanel = el('div', { class: 'panel' });
  function renderPlaylists() {
    playlistsPanel.innerHTML = '';
    const list = getState().playlists || [];
    playlistsPanel.appendChild(el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), el('span', { text: 'Playlists' })]));
    const nameInput = el('input', { placeholder: 'Nom de la nouvelle playlist' });
    playlistsPanel.appendChild(el('div', { class: 'row tight' }, [
      nameInput,
      el('button', { class: 'btn primary sm', text: 'Creer', onclick: () => {
        const n = nameInput.value.trim();
        if (!n) { toast('Saisissez un nom.', 'warn'); return; }
        createPlaylist(n); nameInput.value = '';
      } })
    ]));
    if (!list.length) { playlistsPanel.appendChild(el('p', { class: 'muted small', style: { marginTop: '12px' }, text: 'Aucune playlist pour le moment.' })); return; }
    const wrap = el('div', { class: 'row tight', style: { marginTop: '12px' } });
    list.forEach(pl => {
      wrap.appendChild(el('div', { class: 'row tight', style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '8px 10px' } }, [
        el('strong', { text: pl.name }),
        el('span', { class: 'tag', text: pl.trackIds.length + ' piste(s)' }),
        el('button', { class: 'btn sm', text: 'Lire', onclick: () => playPlaylist(pl.id) }),
        el('button', { class: 'btn sm', text: 'Renommer', onclick: () => renamePlaylist(pl.id) }),
        el('button', { class: 'btn sm danger', text: 'Suppr.', onclick: () => deletePlaylist(pl.id) })
      ]));
    });
    playlistsPanel.appendChild(wrap);
  }

  // ---------- Ajout de contenu personnalise ----------
  const fileInput = el('input', { type: 'file', multiple: 'true', accept: 'audio/*,image/*', style: { display: 'none' } });
  fileInput.addEventListener('change', onFilesChosen);

  const urlInput = el('input', { placeholder: 'URL directe (mp3, ogg, jpg...)' });
  const titleInput = el('input', { placeholder: 'Titre de la ressource' });
  const addPanel = el('div', { class: 'panel' }, [
    el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), el('span', { text: 'Ajouter vos propres medias' })]),
    el('div', { class: 'row' }, [
      el('button', { class: 'btn', text: 'Importer des fichiers', onclick: () => fileInput.click() }),
      el('span', { class: 'muted small', text: 'Fichiers locaux : conserves en memoire uniquement (perdus apres rechargement).' })
    ]),
    el('div', { class: 'divider' }),
    el('div', { class: 'row tight' }, [titleInput, urlInput,
      el('button', { class: 'btn magenta sm', text: 'Ajouter par URL', onclick: addByUrl })
    ])
  ]);

  // ---------- Grille ----------
  const gridWrap = el('div', { class: 'grid cols-3' });
  function renderGrid() {
    gridWrap.innerHTML = '';
    const items = filtered();
    if (!items.length) { gridWrap.appendChild(el('div', { class: 'empty', text: 'Aucun media ne correspond a votre recherche.' })); return; }
    items.forEach(it => gridWrap.appendChild(mediaCard(it)));
  }
  function refreshChips() {
    chipsRow.innerHTML = '';
    CATS.forEach(c => {
      if (c.id === 'locaux' && !localTracks.length) return;
      chipsRow.appendChild(el('button', { class: 'chip' + (category === c.id ? ' on' : ''), text: c.label, onclick: () => { category = c.id; refreshChips(); renderGrid(); sfx.tick(); } }));
    });
    tagRow.innerHTML = '';
    const tags = frequentTags();
    if (!tags.length) return;
    tagRow.appendChild(el('span', { class: 'muted small', style: { alignSelf: 'center' }, text: 'Tags :' }));
    tags.forEach(t => tagRow.appendChild(el('button', {
      class: 'chip' + (activeTags.has(t) ? ' on' : ''), text: t,
      onclick: () => { if (activeTags.has(t)) activeTags.delete(t); else activeTags.add(t); refreshChips(); renderGrid(); sfx.tick(); }
    })));
  }

  // ---------- Carte media ----------
  function mediaCard(item) {
    const isFav = favorites().has(item.id);
    const preview = item.category === 'image' && item.url
      ? el('img', { src: item.url, loading: 'lazy', alt: item.title, referrerpolicy: 'no-referrer',
          style: { width: '100%', height: '130px', objectFit: 'cover', borderRadius: '12px', border: '1px solid var(--line)', background: '#0b1120' } })
      : el('div', { class: 'center', style: { height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center' } },
          [el('span', { class: 'tag', text: CAT_LABEL[item.category] || 'Audio' })]);

    const tagNodes = (item.tags || []).slice(0, 5).map(t => el('span', { class: 'tag', text: t }));

    const actions = el('div', { class: 'row tight', style: { marginTop: 'auto' } });
    if (item.url) actions.appendChild(el('button', { class: 'btn sm', text: item.category === 'image' ? 'Voir' : 'Lire', onclick: () => playFrom(item) }));
    else actions.appendChild(el('span', { class: 'tag', text: 'A ouvrir sur la source' }));
    actions.appendChild(el('button', { class: 'btn sm', text: isFav ? '★ Favori' : '☆ Favori', onclick: () => toggleFav(item.id) }));
    actions.appendChild(el('button', { class: 'btn sm', text: 'Playlist', onclick: () => openAddToPlaylist(item) }));
    if (item.source) actions.appendChild(el('a', { class: 'btn sm', href: item.source, target: '_blank', rel: 'noopener', text: 'Source' }));

    return el('div', { class: 'panel reveal', style: { display: 'flex', flexDirection: 'column', gap: '10px' }, dataset: { id: item.id } }, [
      preview,
      el('div', { class: 'spread' }, [
        el('strong', { text: item.title }), el('span', { class: 'badge ' + (CAT_CLS[item.category] || ''), text: CAT_LABEL[item.category] || item.category })
      ]),
      el('div', { class: 'muted small', text: item.artist || 'Inconnu' }),
      el('div', { class: 'row tight' }, tagNodes),
      el('div', { class: 'small' }, [el('span', { class: 'muted', text: 'Licence : ' }), el('span', { class: 'mono small', text: item.license || 'voir source' })]),
      actions
    ]);
  }

  // ---------- Actions ----------
  function playFrom(item) {
    if (item.category === 'image') { if (item.url) window.open(item.url, '_blank', 'noopener'); return; }
    if (!item.url) { window.open(item.source || item.url, '_blank', 'noopener'); return; }
    const list = filtered().filter(i => i.url && i.category !== 'image');
    player.setQueue(list.length ? list : [item]);
    player.load(item);
    player.play();
    sfx.select();
  }

  function toggleFav(id) {
    update(s => {
      s.favorites = s.favorites || [];
      const i = s.favorites.indexOf(id);
      if (i >= 0) s.favorites.splice(i, 1); else s.favorites.push(id);
    });
    sfx.click();
    refreshChips(); renderGrid();
  }

  function createPlaylist(name) {
    const id = uid('pl');
    update(s => { s.playlists = s.playlists || []; s.playlists.push({ id, name, trackIds: [] }); });
    sfx.select(); renderPlaylists();
    return id;
  }

  function addTrackToPlaylist(plId, trackId) {
    update(s => {
      const pl = (s.playlists || []).find(p => p.id === plId);
      if (pl && !pl.trackIds.includes(trackId)) pl.trackIds.push(trackId);
    });
    toast('Piste ajoutee a la playlist.', 'good');
    renderPlaylists();
  }

  function playPlaylist(plId) {
    const pl = (getState().playlists || []).find(p => p.id === plId);
    if (!pl || !pl.trackIds.length) { toast('Playlist vide.', 'warn'); return; }
    const all = library();
    const tracks = pl.trackIds.map(id => all.find(t => t.id === id)).filter(t => t && t.url && t.category !== 'image');
    if (!tracks.length) { toast('Aucune piste lisible dans cette playlist.', 'warn'); return; }
    player.setQueue(tracks); player.load(tracks[0]); player.play(); sfx.select();
  }

  function renamePlaylist(plId) {
    const pl = (getState().playlists || []).find(p => p.id === plId);
    if (!pl) return;
    const input = el('input', { value: pl.name });
    openModal(el('div', {}, [
      el('h3', { text: 'Renommer la playlist' }),
      input,
      el('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '16px' } }, [
        el('button', { class: 'btn', text: 'Annuler', onclick: closeModal }),
        el('button', { class: 'btn primary', text: 'Valider', onclick: () => {
          const n = input.value.trim(); if (!n) return;
          update(s => { const p = (s.playlists || []).find(p => p.id === plId); if (p) p.name = n; });
          closeModal(); renderPlaylists();
        } })
      ])
    ]));
  }

  async function deletePlaylist(plId) {
    const ok = await confirmDialog('Supprimer cette playlist ?', { okLabel: 'Supprimer', danger: true });
    if (!ok) return;
    update(s => { s.playlists = (s.playlists || []).filter(p => p.id !== plId); });
    renderPlaylists();
  }

  function openAddToPlaylist(item) {
    const st = getState();
    const wrap = el('div', {});
    wrap.appendChild(el('h3', { text: 'Ajouter a une playlist' }));
    wrap.appendChild(el('p', { class: 'muted small', text: item.title }));
    const list = st.playlists || [];
    if (list.length) {
      const box = el('div', { class: 'grid' });
      list.forEach(pl => box.appendChild(el('button', { class: 'btn block', text: pl.name + ' (' + pl.trackIds.length + ')',
        onclick: () => { addTrackToPlaylist(pl.id, item.id); closeModal(); } })));
      wrap.appendChild(box);
      wrap.appendChild(el('div', { class: 'divider' }));
    } else {
      wrap.appendChild(el('p', { class: 'muted small', text: 'Aucune playlist : creez-en une ci-dessous.' }));
    }
    const nm = el('input', { placeholder: 'Nouvelle playlist' });
    wrap.appendChild(el('div', { class: 'row tight' }, [
      nm, el('button', { class: 'btn primary sm', text: 'Creer et ajouter', onclick: () => {
        const n = nm.value.trim(); if (!n) return;
        const id = createPlaylist(n); addTrackToPlaylist(id, item.id); closeModal();
      } })
    ]));
    openModal(wrap);
  }

  // ---------- Imports personnels ----------
  function onFilesChosen() {
    const files = Array.from(fileInput.files || []);
    if (!files.length) return;
    files.forEach(f => {
      const isImg = f.type.startsWith('image');
      localTracks.push({
        id: uid('local'), title: f.name, artist: 'Fichier local',
        category: isImg ? 'image' : 'musique', tags: ['local'],
        url: URL.createObjectURL(f), source: '', license: 'Fichier personnel', hotlink: true, local: true
      });
    });
    toast(files.length + ' fichier(s) importe(s). Ils ne sont pas persistants.', 'warn');
    fileInput.value = '';
    refreshChips(); renderGrid();
  }

  function addByUrl() {
    const url = urlInput.value.trim();
    if (!url) { toast('URL manquante.', 'warn'); return; }
    const title = titleInput.value.trim() || url.split('/').pop() || 'Ressource';
    const isImg = /\.(png|jpe?g|gif|webp|svg|avif)(\?|$)/i.test(url);
    update(s => {
      s.settings.userTracks = s.settings.userTracks || [];
      s.settings.userTracks.push({
        id: uid('user'), title, artist: 'Ajout personnel',
        category: isImg ? 'image' : 'musique', tags: ['perso'], url, source: url, license: 'URL personnelle'
      });
    });
    urlInput.value = ''; titleInput.value = '';
    toast('Ressource ajoutee.', 'good');
    renderGrid();
  }

  // ---------- Mini-lecteur ----------
  const miniTitle = el('strong', { class: 'small', text: 'Aucune lecture' });
  const miniArtist = el('div', { class: 'muted small', text: '' });
  const timeNow = el('span', { class: 'mono small', text: '0:00' });
  const timeEnd = el('span', { class: 'mono small', text: '0:00' });
  const barFill = el('i', { style: { width: '0%' } });
  const bar = el('div', { class: 'bar', style: { cursor: 'pointer', flex: '1' } }, [barFill]);
  bar.addEventListener('click', (e) => {
    const r = bar.getBoundingClientRect();
    const ratio = clamp((e.clientX - r.left) / r.width, 0, 1);
    player.seek(ratio * (player.duration || 0));
  });
  const playBtn = el('button', { class: 'btn primary sm', text: 'Lecture', onclick: () => { player.toggle(); sfx.click(); } });
  const shuffleBtn = el('button', { class: 'btn sm', text: 'Aleatoire', onclick: () => { player.setShuffle(!player.shuffle); sfx.click(); } });
  const repeatBtn = el('button', { class: 'btn sm', text: 'Repet. off', onclick: () => {
    const order = ['off', 'all', 'one'];
    player.setRepeat(order[(order.indexOf(player.repeat) + 1) % order.length]); sfx.click();
  } });
  const volSlider = el('input', { type: 'range', min: '0', max: '1', step: '0.01', value: String(player.volume), style: { maxWidth: '120px' } });
  volSlider.addEventListener('input', () => player.setVolume(parseFloat(volSlider.value)));

  const mini = el('div', { class: 'panel', style: {
    position: 'sticky', bottom: '0', zIndex: '30', marginTop: '18px',
    background: 'linear-gradient(180deg, rgba(17,25,44,.92), rgba(11,17,32,.96))', backdropFilter: 'blur(10px)'
  } }, [
    el('div', { class: 'spread' }, [
      el('div', { style: { minWidth: '0' } }, [miniTitle, miniArtist]),
      el('div', { class: 'row tight' }, [playBtn, shuffleBtn, repeatBtn])
    ]),
    el('div', { class: 'row tight', style: { marginTop: '10px' } }, [
      el('button', { class: 'btn sm', text: 'Prec.', onclick: () => { player.prev(); sfx.tick(); } }),
      el('button', { class: 'btn sm', text: 'Suiv.', onclick: () => { player.next(); sfx.tick(); } }),
      timeNow, bar, timeEnd,
      el('span', { class: 'muted small', text: 'Vol.' }), volSlider
    ])
  ]);

  function updateMini(s) {
    const t = s.currentTrack;
    miniTitle.textContent = t ? t.title : 'Aucune lecture';
    miniArtist.textContent = t ? (t.artist || '') : '';
    playBtn.textContent = s.isPlaying ? 'Pause' : 'Lecture';
    playBtn.classList.toggle('primary', !s.isPlaying);
    shuffleBtn.classList.toggle('primary', s.shuffle);
    repeatBtn.textContent = 'Repet. ' + s.repeat;
    repeatBtn.classList.toggle('primary', s.repeat !== 'off');
    timeNow.textContent = fmtTime(s.position);
    timeEnd.textContent = fmtTime(s.duration);
    const pct = s.duration ? (s.position / s.duration) * 100 : 0;
    barFill.style.width = pct.toFixed(1) + '%';
    if (document.activeElement !== volSlider) volSlider.value = String(s.volume);
  }
  const unsubscribe = player.subscribe(updateMini);

  // ---------- Sources libres ----------
  const sourcesPanel = el('div', { class: 'panel' }, [
    el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), el('span', { text: 'Sources libres' })]),
    el('p', { class: 'muted small', text: 'Bibliotheques ouvertes ou puiser d autres ressources audio et visuelles.' }),
    el('div', { class: 'grid cols-2', style: { marginTop: '12px' } }, MEDIA_SOURCES.map(s => el('div', { class: 'row tight', style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px' } }, [
      el('div', { style: { minWidth: '0' } }, [
        el('a', { href: s.url, target: '_blank', rel: 'noopener', text: s.name }),
        el('div', { class: 'muted small', text: s.license }),
        el('div', { class: 'muted small', text: s.note })
      ])
    ])))
  ]);

  // ---------- Assemblage ----------
  root.innerHTML = '';
  const stats = el('div', { class: 'row tight' }, [
    el('span', { class: 'stat' }, [el('span', { class: 'n', text: String(MEDIA.length) }), el('span', { class: 'l', text: 'Medias' })]),
    el('span', { class: 'stat' }, [el('span', { class: 'n', text: String(MEDIA_SOURCES.length) }), el('span', { class: 'l', text: 'Sources' })])
  ]);
  head.appendChild(stats);

  root.appendChild(head);
  root.appendChild(toolbar);
  root.appendChild(el('div', { class: 'grid cols-2' }, [playlistsPanel, addPanel]));
  root.appendChild(el('div', { class: 'divider' }));
  root.appendChild(gridWrap);
  root.appendChild(mini);
  root.appendChild(el('div', { class: 'divider' }));
  root.appendChild(sourcesPanel);
  root.appendChild(fileInput);

  // Rendu initial
  refreshChips();
  renderGrid();
  renderPlaylists();
  updateMini(player.state);

  // Nettoyage a la sortie de la vue
  return function cleanup() {
    unsubscribe();
    player.pause();
    localTracks.forEach(t => { try { if (t.url) URL.revokeObjectURL(t.url); } catch (e) { /* ignore */ } });
  };
}
