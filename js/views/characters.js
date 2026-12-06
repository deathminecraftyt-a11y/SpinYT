// SpinYT — vue Personnages : génération, filtres, grille, détails, duel, évolution, import/export.
// Tout est 100% local (aucun réseau, aucune IA). DOM construit via les helpers.

import {
  el, escapeHtml, uid, toast, openModal, closeModal, confirmDialog,
  download, readFile, fmtNum, fmtDate, pickMany
} from '../lib/utils.js';
import { getState, update, removeCharacter } from '../store.js';
import {
  generateCharacter, evolveCharacter, battle, avatarDataURI,
  rarityClass, rarityColor, RARITIES, RACES, ELEMENTS, STAT_LABELS, STAT_KEYS
} from '../lib/character-generator.js';
import { sfx } from '../lib/audio.js';

// Total maximal théorique : 6 statistiques plafonnées à 100.
const MAX_TOTAL = STAT_KEYS.length * 100;
const HIGH_RARITIES = ['legendaire', 'mythique', 'divin'];

// --- Petits helpers de rendu (purs) -----------------------------------------

// Barre de progression simple (valeur déjà en pourcentage 0-100).
function statBar(pct, color) {
  const w = Math.max(0, Math.min(100, pct));
  return el('div', { class: 'bar', style: { marginTop: '6px' } }, [
    el('i', { style: { width: w + '%', background: color || 'var(--neon-cyan)' } })
  ]);
}

// Étiquette d'une capacité, colorée selon son type.
function abilityTag(ability) {
  const colors = { active: 'var(--neon-cyan)', passive: 'var(--neon-lime)', ultimate: 'var(--neon-magenta)' };
  const labels = { active: 'Active', passive: 'Passive', ultimate: 'Ultime' };
  return el('span', {
    class: 'tag',
    style: { color: colors[ability.type] || 'var(--muted)', flex: '0 0 auto' },
    text: labels[ability.type] || ability.type
  });
}

// Encadré clé/valeur (« Arme », « Familier »…).
function infoBox(label, value) {
  return el('div', { class: 'panel', style: { padding: '12px' } }, [
    el('div', { class: 'small muted', text: label }),
    el('div', { style: { fontWeight: 600, marginTop: '4px' }, text: value })
  ]);
}

// Rang d'une rareté (index dans RARITIES) pour comparer / trier.
function rarityRank(c) {
  return RARITIES.findIndex(r => r.id === c.rarity);
}

// =============================================================================
// Vue principale
// =============================================================================

export default async function render(root) {
  root.innerHTML = '';

  const state = getState();
  const filters = { rarity: 'all', search: '' };

  // --- Références aux compteurs de l'en-tête ---
  const statChars = el('span', { class: 'n', text: String(state.characters.length) });
  const statPoints = el('span', { class: 'n', text: '0' });
  const statSpins = el('span', { class: 'n', text: fmtNum(state.stats.spins || 0) });

  // --- Contrôles de génération forcée ---
  const raritySel = el('select', {}, [
    el('option', { value: '', text: 'Rareté : aléatoire' }),
    ...RARITIES.map(r => el('option', { value: r.id, text: r.name }))
  ]);
  const raceSel = el('select', {}, [
    el('option', { value: '', text: 'Race : aléatoire' }),
    ...RACES.map(r => el('option', { value: r.id, text: r.name }))
  ]);
  const elementSel = el('select', {}, [
    el('option', { value: '', text: 'Élément : aléatoire' }),
    ...ELEMENTS.map(e => el('option', { value: e.id, text: e.name }))
  ]);

  const searchInput = el('input', {
    type: 'search',
    placeholder: 'Rechercher un personnage par nom…',
    oninput: (e) => { filters.search = e.target.value; refresh(); }
  });

  // --- Zone résultats ---
  const gridEl = el('div', { class: 'grid cols-4' });
  const countEl = el('span', { class: 'muted small' });

  // --- Chips de filtre par rareté ---
  const chipDefs = [{ id: 'all', label: 'Toutes' }, ...RARITIES.map(r => ({ id: r.id, label: r.name }))];
  const chips = chipDefs.map(def => el('button', {
    class: 'chip' + (def.id === filters.rarity ? ' on' : ''),
    dataset: { rarity: def.id },
    text: def.label,
    onclick: () => {
      filters.rarity = def.id;
      chips.forEach(ch => ch.classList.toggle('on', ch.dataset.rarity === def.id));
      sfx.click();
      refresh();
    }
  }));

  // --- Champ d'import masqué ---
  const importInput = el('input', {
    type: 'file',
    accept: 'application/json,.json',
    style: { display: 'none' },
    onchange: (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) importRoster(file);
      e.target.value = '';
    }
  });

  // --- En-tête ---
  const head = el('div', { class: 'view-head' }, [
    el('div', {}, [
      el('div', { class: 'eyebrow', text: 'Générateur de héros' }),
      el('h1', { text: 'Personnages' }),
      el('p', { text: 'Créez des héros uniques 100% hors-ligne : raretés, races, éléments, pouvoirs et capacités. Faites-les évoluer, opposez-les en duel et gérez votre roster.' })
    ]),
    el('div', { class: 'row', style: { gap: '22px' } }, [
      el('div', { class: 'stat' }, [statChars, el('span', { class: 'l', text: 'Personnages' })]),
      el('div', { class: 'stat' }, [statPoints, el('span', { class: 'l', text: 'Points' })]),
      el('div', { class: 'stat' }, [statSpins, el('span', { class: 'l', text: 'Tirages' })])
    ])
  ]);

  // --- Barre d'actions ---
  const actionsPanel = el('div', { class: 'panel' }, [
    el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), 'Génération & outils']),
    el('div', { class: 'row tight', style: { marginBottom: '12px' } }, [
      el('button', { class: 'btn primary', text: 'Générer ×1', onclick: () => doGenerate(1) }),
      el('button', { class: 'btn', text: 'Générer ×10', onclick: () => doGenerate(10) }),
      el('button', { class: 'btn', text: 'Générer ×50', onclick: () => doGenerate(50) })
    ]),
    el('div', { class: 'row tight', style: { marginBottom: '12px' } }, [
      el('label', { class: 'field', style: { flex: '1 1 150px', minWidth: '140px' } }, ['Rareté forcée', raritySel]),
      el('label', { class: 'field', style: { flex: '1 1 150px', minWidth: '140px' } }, ['Race forcée', raceSel]),
      el('label', { class: 'field', style: { flex: '1 1 150px', minWidth: '140px' } }, ['Élément forcé', elementSel])
    ]),
    el('label', { class: 'field', style: { marginBottom: '12px' } }, ['Recherche par nom', searchInput]),
    el('div', { class: 'row tight' }, [
      el('button', { class: 'btn magenta', text: 'Duel', onclick: () => openDuel() }),
      el('button', { class: 'btn', text: 'Combat aléatoire', onclick: randomBattle }),
      el('button', { class: 'btn', text: 'Exporter le roster', onclick: exportRoster }),
      el('button', { class: 'btn', text: 'Importer', onclick: () => importInput.click() }),
      importInput
    ])
  ]);

  // --- Panneau de filtres ---
  const filtersPanel = el('div', { class: 'panel' }, [
    el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), 'Filtrer par rareté']),
    el('div', { class: 'row tight' }, chips)
  ]);

  // --- Panneau roster ---
  const gridPanel = el('div', { class: 'panel' }, [
    el('div', { class: 'spread', style: { marginBottom: '14px' } }, [
      el('div', { class: 'panel-title', style: { marginBottom: '0' } }, [el('span', { class: 'dot' }), 'Roster']),
      countEl
    ]),
    gridEl
  ]);

  root.appendChild(el('div', {}, [head, actionsPanel, filtersPanel, gridPanel]));

  // Premier rendu.
  refresh();

  // Nettoyage à la sortie de la vue.
  return function cleanup() {
    closeModal();
  };

  // ---------------------------------------------------------------------------
  // Fonctions (déclarations hissées, elles peuvent se référencer entre elles).
  // ---------------------------------------------------------------------------

  // Liste filtrée selon la rareté sélectionnée et la recherche par nom/titre.
  function filtered() {
    const q = filters.search.trim().toLowerCase();
    return getState().characters.filter(c => {
      if (filters.rarity !== 'all' && c.rarity !== filters.rarity) return false;
      if (q) {
        const hay = `${c.name} ${c.title} ${c.raceName} ${c.elementName} ${c.rarityName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  // Reconstruit la grille et met à jour les compteurs.
  function refresh(opts = {}) {
    const all = getState().characters;
    const list = filtered();

    statChars.textContent = String(all.length);
    statPoints.textContent = fmtNum(all.reduce((s, c) => s + (c.points || 0), 0));
    statSpins.textContent = fmtNum(getState().stats.spins || 0);
    countEl.textContent = `${list.length} affiché${list.length > 1 ? 's' : ''} · ${all.length} au total`;

    gridEl.innerHTML = '';
    if (!list.length) {
      gridEl.appendChild(el('div', {
        class: 'empty',
        style: { gridColumn: '1 / -1' },
        text: all.length
          ? 'Aucun personnage ne correspond à ces filtres.'
          : 'Aucun personnage pour le moment. Lancez une génération !'
      }));
      return;
    }

    list.forEach((c, i) => {
      const card = buildCard(c);
      if (opts.reveal) {
        card.classList.add('reveal');
        card.style.animationDelay = Math.min(i * 22, 440) + 'ms';
      }
      gridEl.appendChild(card);
    });
  }

  // Carte d'un personnage dans la grille.
  function buildCard(c) {
    const pct = Math.round((c.total / MAX_TOTAL) * 100);
    return el('div', {
      class: 'panel',
      style: {
        borderLeft: '3px solid ' + rarityColor(c.rarity),
        display: 'flex', flexDirection: 'column', gap: '12px'
      }
    }, [
      el('div', { class: 'row tight', style: { alignItems: 'flex-start', flexWrap: 'nowrap' } }, [
        el('img', {
          src: avatarDataURI(c), alt: c.name, width: 56, height: 56,
          style: { borderRadius: '14px', flex: '0 0 auto' }
        }),
        el('div', { style: { minWidth: 0, flex: 1 } }, [
          el('div', { style: { fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }, text: c.name }),
          el('div', { class: 'small muted', style: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }, text: c.title })
        ]),
        el('span', { class: `badge ${rarityClass(c.rarity)}`, style: { flex: '0 0 auto' }, text: c.rarityName })
      ]),
      el('div', { class: 'row tight' }, [
        el('span', { class: 'tag', text: `${c.raceEmoji} ${c.raceName}` }),
        el('span', { class: 'tag', text: `${c.elementEmoji} ${c.elementName}` }),
        el('span', { class: 'tag', text: `${c.points} pts` })
      ]),
      el('div', {}, [
        el('div', { class: 'spread small' }, [
          el('span', { class: 'muted', text: 'Total stats' }),
          el('span', { class: 'mono', text: `${c.total} / ${MAX_TOTAL}` })
        ]),
        statBar(pct, rarityColor(c.rarity))
      ]),
      el('div', { class: 'small' }, [
        el('span', { class: 'muted', text: 'Pouvoir : ' }),
        el('span', { style: { fontWeight: 600 }, text: c.power.name })
      ]),
      el('div', { class: 'small muted', text: `${c.abilities.length} capacité${c.abilities.length > 1 ? 's' : ''}` }),
      el('div', { class: 'row tight', style: { marginTop: 'auto' } }, [
        el('button', { class: 'btn sm', text: 'Détails', onclick: () => openDetails(c) }),
        el('button', { class: 'btn sm gold', text: 'Évoluer', onclick: () => doEvolve(c) }),
        el('button', { class: 'btn sm', text: 'Dupliquer', onclick: () => duplicate(c) }),
        el('button', { class: 'btn sm danger', text: 'Supprimer', onclick: () => removeChar(c) })
      ])
    ]);
  }

  // Options de génération lues depuis les sélecteurs.
  function readForcedOpts() {
    const st = getState();
    return {
      rarity: raritySel.value || undefined,
      race: raceSel.value || undefined,
      element: elementSel.value || undefined,
      creator: (st.settings && st.settings.creatorName) || null
    };
  }

  // Génère n personnages, les ajoute au state et rafraîchit la vue.
  function doGenerate(n) {
    const opts = readForcedOpts();
    const created = [];
    update(s => {
      for (let i = 0; i < n; i++) created.push(generateCharacter(opts));
      s.characters.unshift(...created);
      s.stats.characters = s.characters.length;
    });
    refresh({ reveal: true });
    announceGeneration(created);
  }

  // Toast de confirmation + son adapté à la meilleure rareté obtenue.
  function announceGeneration(list) {
    if (!list.length) return;
    const best = list.reduce((b, c) => (rarityRank(c) > rarityRank(b) ? c : b), list[0]);
    if (list.length === 1) {
      toast(`Personnage généré : <b>${escapeHtml(list[0].name)}</b> — ${escapeHtml(list[0].rarityName)}.`, 'good');
    } else {
      toast(`${list.length} personnages générés. Meilleur : <b>${escapeHtml(best.name)}</b> (${escapeHtml(best.rarityName)}).`, 'good');
    }
    if (HIGH_RARITIES.includes(best.rarity)) sfx.win(); else sfx.select();
  }

  // Évolution d'un personnage : remplace dans le state par son id.
  function doEvolve(c) {
    const evolved = evolveCharacter(c, 1);
    const unchanged = evolved.rarity === c.rarity;
    update(s => {
      const i = s.characters.findIndex(x => x.id === c.id);
      if (i >= 0) s.characters[i] = evolved;
      s.stats.characters = s.characters.length;
    });
    if (unchanged) {
      toast(`${escapeHtml(c.name)} est déjà au sommet de sa rareté.`, 'warn');
    } else {
      toast(`<b>${escapeHtml(c.name)}</b> évolue : ${escapeHtml(c.rarityName)} → <b>${escapeHtml(evolved.rarityName)}</b> !`, 'good');
    }
    sfx.levelUp();
    refresh();
  }

  // Duplication : copie avec un nouvel identifiant, insérée juste après l'original.
  function duplicate(c) {
    const copy = JSON.parse(JSON.stringify(c));
    copy.id = uid('char');
    copy.createdAt = Date.now();
    update(s => {
      const i = s.characters.findIndex(x => x.id === c.id);
      if (i >= 0) s.characters.splice(i + 1, 0, copy); else s.characters.unshift(copy);
      s.stats.characters = s.characters.length;
    });
    toast(`Copie de <b>${escapeHtml(c.name)}</b> créée.`, 'good');
    sfx.select();
    refresh();
  }

  // Suppression avec confirmation.
  async function removeChar(c) {
    const ok = await confirmDialog(`Supprimer « ${c.name} » ? Cette action est définitive.`, { okLabel: 'Supprimer', danger: true });
    if (!ok) return;
    removeCharacter(c.id);
    toast(`${escapeHtml(c.name)} a été supprimé.`, 'warn');
    refresh();
  }

  // Modale de détails complète.
  function openDetails(c) {
    const statsGrid = el('div', { class: 'grid cols-2', style: { marginTop: '14px' } },
      STAT_KEYS.map(k => el('div', {}, [
        el('div', { class: 'spread small' }, [
          el('span', { text: STAT_LABELS[k] }),
          el('span', { class: 'mono', text: String(c.stats[k]) })
        ]),
        statBar(c.stats[k], rarityColor(c.rarity))
      ]))
    );

    openModal(el('div', {}, [
      el('div', { class: 'row', style: { gap: '16px', alignItems: 'flex-start' } }, [
        el('img', { src: avatarDataURI(c), alt: c.name, width: 96, height: 96, style: { borderRadius: '20px', flex: '0 0 auto' } }),
        el('div', { style: { minWidth: 0, flex: 1 } }, [
          el('h3', { style: { marginBottom: '2px' }, text: c.name }),
          el('div', { class: 'muted', text: c.title }),
          el('div', { class: 'row tight', style: { marginTop: '8px' } }, [
            el('span', { class: `badge ${rarityClass(c.rarity)}`, text: c.rarityName }),
            el('span', { class: 'tag', text: `${c.raceEmoji} ${c.raceName}` }),
            el('span', { class: 'tag', text: `${c.elementEmoji} ${c.elementName}` }),
            el('span', { class: 'tag', text: `${c.points} pts` })
          ])
        ])
      ]),
      el('div', { class: 'spread', style: { marginTop: '16px' } }, [
        el('div', { class: 'stat' }, [el('span', { class: 'n', text: String(c.total) }), el('span', { class: 'l', text: 'Total stats' })]),
        el('div', { class: 'stat' }, [el('span', { class: 'n', text: String(c.hp) }), el('span', { class: 'l', text: 'PV' })]),
        el('div', { class: 'stat' }, [el('span', { class: 'n', text: String(c.abilities.length) }), el('span', { class: 'l', text: 'Capacités' })])
      ]),
      statsGrid,
      el('div', { class: 'divider' }),
      el('div', { class: 'panel-title', style: { marginBottom: '8px' } }, [el('span', { class: 'dot' }), 'Pouvoir : ' + c.power.name]),
      el('p', { class: 'muted small', text: c.power.desc }),
      el('div', { class: 'row tight', style: { marginTop: '6px' } }, [
        el('span', { class: 'tag', text: `Coût : ${c.power.cost}` }),
        el('span', { class: 'tag', text: `Rechargement : ${c.power.cooldown}` })
      ]),
      el('div', { class: 'divider' }),
      el('div', { class: 'panel-title', style: { marginBottom: '8px' } }, [el('span', { class: 'dot' }), 'Capacités']),
      el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
        c.abilities.map(a => el('div', { class: 'spread' }, [
          el('div', { style: { minWidth: 0 } }, [
            el('div', { style: { fontWeight: 600, fontSize: '13.5px' }, text: a.name }),
            el('div', { class: 'small muted', text: a.desc })
          ]),
          abilityTag(a)
        ]))),
      el('div', { class: 'divider' }),
      el('div', { class: 'grid cols-2' }, [
        infoBox('Arme', `${c.weapon.name} ${c.weapon.trait}`),
        infoBox('Familier', c.familiar || 'Aucun')
      ]),
      el('div', { class: 'divider' }),
      el('div', { class: 'panel-title', style: { marginBottom: '8px' } }, [el('span', { class: 'dot' }), 'Biographie']),
      el('p', { class: 'muted small', text: c.bio }),
      el('div', { class: 'small muted', style: { marginTop: '8px' }, text: `Créé le ${fmtDate(c.createdAt)}` }),
      el('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '18px' } }, [
        el('button', { class: 'btn', text: 'Fermer', onclick: closeModal }),
        el('button', { class: 'btn gold', text: 'Évoluer', onclick: () => { closeModal(); doEvolve(c); } }),
        el('button', { class: 'btn magenta', text: 'Combattre', onclick: () => { closeModal(); openDuel(c); } })
      ])
    ]));
  }

  // Modale de duel : sélection de deux combattants puis lancement du combat.
  function openDuel(presetA = null) {
    const chars = getState().characters;
    if (chars.length < 2) {
      toast('Il faut au moins 2 personnages pour lancer un duel.', 'warn');
      sfx.error();
      return;
    }

    let a = presetA || null;
    let b = null;

    const slotA = el('span', { class: 'tag', text: a ? `${a.name} — ${a.rarityName}` : 'Aucun' });
    const slotB = el('span', { class: 'tag', text: 'Aucun' });
    const fight = el('button', {
      class: 'btn magenta', text: 'Lancer le combat',
      onclick: () => { if (a && b) { closeModal(); runBattle(a, b); } }
    });
    const listEl = el('div', { class: 'grid cols-2', style: { maxHeight: '42vh', overflow: 'auto', marginTop: '12px' } });

    function syncFight() { fight.disabled = !(a && b); }

    function renderList() {
      listEl.innerHTML = '';
      chars.forEach(c => {
        listEl.appendChild(el('div', {
          class: 'spread',
          style: { padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', gap: '10px' }
        }, [
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 } }, [
            el('img', { src: avatarDataURI(c), alt: c.name, width: 34, height: 34, style: { borderRadius: '9px', flex: '0 0 auto' } }),
            el('div', { style: { minWidth: 0 } }, [
              el('div', { style: { fontWeight: 600, fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }, text: c.name }),
              el('span', { class: `badge ${rarityClass(c.rarity)}`, text: c.rarityName })
            ])
          ]),
          el('div', { class: 'row tight', style: { flex: '0 0 auto' } }, [
            el('button', { class: 'btn sm', text: 'A', onclick: () => { a = c; slotA.textContent = `${c.name} — ${c.rarityName}`; sfx.select(); syncFight(); } }),
            el('button', { class: 'btn sm', text: 'B', onclick: () => { b = c; slotB.textContent = `${c.name} — ${c.rarityName}`; sfx.select(); syncFight(); } })
          ])
        ]));
      });
    }

    openModal(el('div', {}, [
      el('h3', { text: 'Duel' }),
      el('p', { class: 'muted small', text: 'Choisissez deux combattants (A et B), puis lancez le combat.' }),
      el('div', { class: 'row tight', style: { marginTop: '8px' } }, [
        el('span', { class: 'muted small', text: 'Combattant A :' }), slotA,
        el('span', { class: 'muted small', text: 'Combattant B :' }), slotB
      ]),
      listEl,
      el('div', { class: 'row', style: { justifyContent: 'space-between', marginTop: '16px' } }, [
        el('button', {
          class: 'btn', text: 'Aléatoire', onclick: () => {
            const pair = pickMany(getState().characters, 2);
            a = pair[0]; b = pair[1];
            slotA.textContent = `${a.name} — ${a.rarityName}`;
            slotB.textContent = `${b.name} — ${b.rarityName}`;
            sfx.select();
            syncFight();
          }
        }),
        el('div', { class: 'row tight' }, [
          el('button', { class: 'btn', text: 'Annuler', onclick: closeModal }),
          fight
        ])
      ])
    ]));

    renderList();
    syncFight();
  }

  // Combat aléatoire entre deux personnages tirés au hasard.
  function randomBattle() {
    const chars = getState().characters;
    if (chars.length < 2) {
      toast('Il faut au moins 2 personnages pour un combat.', 'warn');
      sfx.error();
      return;
    }
    const [a, b] = pickMany(chars, 2);
    runBattle(a, b);
  }

  // Lance la bataille et affiche le résultat.
  function runBattle(a, b) {
    const res = battle(a, b);
    showResult(res, a, b);
  }

  // Modale de résultat du combat.
  function showResult(res, a, b) {
    const winnerIsA = res.winner === a;
    openModal(el('div', {}, [
      el('div', { class: 'center' }, [
        el('img', {
          src: avatarDataURI(res.winner), alt: res.winner.name, width: 96, height: 96,
          style: { borderRadius: '20px', boxShadow: '0 0 30px -6px ' + rarityColor(res.winner.rarity) }
        }),
        el('h3', { style: { marginTop: '12px' }, text: `${res.winner.name} l'emporte !` }),
        el('span', { class: `badge ${rarityClass(res.winner.rarity)}`, text: `${res.winner.rarityName} · marge ${fmtNum(res.margin)}` })
      ]),
      el('div', { class: 'divider' }),
      el('div', { class: 'grid cols-2' }, [
        fighterPanel(a, res.scoreA, winnerIsA),
        fighterPanel(b, res.scoreB, !winnerIsA)
      ]),
      el('p', { class: 'muted small center', style: { marginTop: '14px' }, text: res.log }),
      el('div', { class: 'row', style: { justifyContent: 'space-between', marginTop: '16px' } }, [
        el('button', { class: 'btn', text: 'Rejouer', onclick: () => runBattle(a, b) }),
        el('button', { class: 'btn primary', text: 'Terminer', onclick: closeModal })
      ])
    ]));
    sfx.win();
  }

  // Panneau d'un combattant dans le résultat.
  function fighterPanel(c, score, won) {
    return el('div', { class: 'panel', style: { padding: '12px', borderColor: won ? rarityColor(c.rarity) : 'var(--line)' } }, [
      el('div', { class: 'row tight' }, [
        el('img', { src: avatarDataURI(c), alt: c.name, width: 44, height: 44, style: { borderRadius: '12px' } }),
        el('div', { style: { minWidth: 0 } }, [
          el('div', { style: { fontWeight: 600 }, text: c.name }),
          el('div', { class: 'small muted', text: `Total ${c.total}` })
        ])
      ]),
      el('div', { class: 'spread', style: { marginTop: '10px' } }, [
        el('span', { class: 'muted small', text: 'Score' }),
        el('span', { class: 'mono', style: { fontSize: '18px', color: won ? 'var(--neon-gold)' : 'var(--text)' }, text: fmtNum(score) })
      ])
    ]);
  }

  // Export JSON du roster.
  function exportRoster() {
    const chars = getState().characters;
    if (!chars.length) {
      toast('Aucun personnage à exporter.', 'warn');
      sfx.error();
      return;
    }
    const name = `spinytt-roster-${new Date().toISOString().slice(0, 10)}.json`;
    download(name, JSON.stringify(chars, null, 2));
    toast(`${chars.length} personnage(s) exporté(s).`, 'good');
  }

  // Import JSON : fusionne en évitant les doublons d'id.
  async function importRoster(file) {
    try {
      const text = await readFile(file);
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : (parsed && parsed.characters) || [];
      if (!Array.isArray(list) || !list.length) {
        toast('Fichier invalide ou vide.', 'bad');
        sfx.error();
        return;
      }
      let added = 0;
      update(s => {
        const ids = new Set(s.characters.map(x => x.id));
        list.forEach(raw => {
          if (!raw || typeof raw !== 'object') return;
          const c = raw.id ? raw : { ...raw, id: uid('char') };
          if (ids.has(c.id)) return; // doublon d'id ignoré
          s.characters.push(c);
          ids.add(c.id);
          added++;
        });
        s.stats.characters = s.characters.length;
      });
      if (added) {
        toast(`${added} personnage(s) importé(s).`, 'good');
        sfx.win();
      } else {
        toast('Aucun nouveau personnage (doublons ignorés).', 'warn');
      }
      refresh({ reveal: true });
    } catch (e) {
      toast('Import impossible : fichier illisible.', 'bad');
      sfx.error();
    }
  }
}
