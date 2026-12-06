// SpinYT — Vue Roue : roue de la fortune programmable (segments, pourcentages, modes, tirages).
import {
  el, $, $$, uid, toast, openModal, closeModal, confirmDialog, download, readFile,
  PALETTE, weightedPick, byWeight, pick, shuffle, randInt, clamp, fmtNum, fmtDate, escapeHtml
} from '../lib/utils.js';
import { getState, update, addWheel, getWheel, getCurrentWheel, logSpin, saveCharacter } from '../store.js';
import { sfx } from '../lib/audio.js';
import { generateCharacter, evolveCharacter, battle, avatarDataURI, rarityClass, RACES, ELEMENTS, POWERS, RARITIES } from '../lib/character-generator.js';
import { SPIN_MODES, SPIN_CHALLENGES } from '../data/taxonomy.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
let spinDurationPref = 4200;

function svg(tag, attrs = {}) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) n.setAttribute(k, v);
  return n;
}

function ensureWheel() {
  let w = getCurrentWheel();
  if (w) return w;
  const segs = [
    { label: 'Feu', color: '#ff7a3d' },
    { label: 'Glace', color: '#7fdcff' },
    { label: 'Foudre', color: '#ffd93d' },
    { label: 'Terre', color: '#c08a5a' },
    { label: 'Vent', color: '#9dffcf' },
    { label: 'Eau', color: '#4da6ff' },
    { label: 'Lumière', color: '#fff3b0' },
    { label: 'Ténèbres', color: '#8b5cf6' }
  ].map((s, i) => ({ id: uid('seg'), label: s.label, color: s.color, weight: 1, locked: false }));
  const wheel = { id: uid('wheel'), name: 'Roue des éléments', segments: segs, mode: 'classique', createdAt: Date.now() };
  addWheel(wheel);
  return wheel;
}

function percentInfo(segments) {
  const total = segments.reduce((s, x) => s + Math.max(0, x.weight || 0), 0) || 1;
  return segments.map(s => ({ ...s, pct: (Math.max(0, s.weight || 0) / total) * 100 }));
}

export default async function render(root) {
  let wheel = ensureWheel();
  let spinning = false;
  let rotation = 0;
  let selectedId = null;
  let lastResult = null;
  let showPct = true;

  root.innerHTML = '';
  const head = el('div', { class: 'view-head reveal' }, [
    el('div', {}, [
      el('div', { class: 'eyebrow', text: 'Roue programmable' }),
      el('h1', { text: wheel.name }),
      el('p', { text: 'Segments, pourcentages, poids et modes de jeu 100 % personnalisables. Espace pour lancer le tirage.' })
    ]),
    el('div', { class: 'row tight' }, [
      el('button', { class: 'btn sm', html: '＋ Nouvelle roue', onclick: createNewWheel }),
      el('button', { class: 'btn sm', html: '⧉ Dupliquer', onclick: duplicateWheel }),
      el('button', { class: 'btn sm danger', html: '🗑 Supprimer', onclick: deleteWheel })
    ])
  ]);

  const presetsStrip = el('div', { class: 'chips-strip scroll-x', id: 'wheelTabs' });

  // ---- Colonne gauche : la roue ----
  const wheelWrap = el('div', { class: 'wheel-wrap' });
  const wheelSvg = svg('svg', { viewBox: '0 0 420 420', class: 'wheel-svg', role: 'img', 'aria-label': 'Roue de la fortune' });
  const gSeg = svg('g', { class: 'wheel-g' });
  wheelSvg.appendChild(gSeg);
  const hub = el('div', { class: 'wheel-hub' }, [
    el('button', { class: 'hub-btn', id: 'spinBtn', html: 'SP<span>IN</span>', onclick: spin, title: 'Lancer la roue (Espace)' })
  ]);
  const pointer = el('div', { class: 'wheel-pointer', html: '▼' });
  wheelWrap.appendChild(pointer);
  wheelWrap.appendChild(wheelSvg);
  wheelWrap.appendChild(hub);

  const resultBox = el('div', { class: 'panel result-box', id: 'resultBox' });

  const left = el('div', { class: 'col-left' }, [
    el('div', { class: 'panel' }, [el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), document.createTextNode('Tirage')]), wheelWrap]),
    resultBox
  ]);

  // ---- Colonne droite : contrôles ----
  const modeSelect = el('select', {}, SPIN_MODES.map(m => el('option', { value: m.id, text: m.name, selected: (wheel.mode || 'classique') === m.id })));
  modeSelect.value = wheel.mode || 'classique';
  modeSelect.addEventListener('change', () => { update(s => { const w = s.wheels.find(x => x.id === wheel.id); if (w) w.mode = modeSelect.value; }); wheel.mode = modeSelect.value; renderModeHelp(); sfx.select(); });
  const modeHelp = el('p', { class: 'small muted', id: 'modeHelp' });

  const segmentList = el('div', { class: 'seg-list', id: 'segList' });
  const autoSelect = el('select', {}, [
    el('option', { value: '', text: '— choisir —' }),
    el('option', { value: 'races', text: 'Races (' + RACES.length + ')' }),
    el('option', { value: 'elements', text: 'Éléments (' + ELEMENTS.length + ')' }),
    el('option', { value: 'powers', text: 'Pouvoirs (' + POWERS.length + ')' }),
    el('option', { value: 'rarity', text: 'Raretés (' + RARITIES.length + ')' }),
    el('option', { value: 'numbers', text: 'Nombres…' }),
    el('option', { value: 'dice', text: 'Dé à 6' }),
    el('option', { value: 'shuffle', text: 'Mélanger l\'ordre' })
  ]);

  const controls = el('div', { class: 'col-right' }, [
    el('div', { class: 'panel' }, [
      el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), document.createTextNode('Roue')]),
      el('label', { class: 'field' }, ['Roues enregistrées', presetsStrip]),
      el('div', { class: 'row', style: { marginTop: '10px' } }, [
        el('button', { class: 'btn sm', html: '✎ Renommer', onclick: renameWheel }),
        el('button', { class: 'btn sm', html: '⬇ Exporter', onclick: () => download('roue-' + wheel.id + '.json', JSON.stringify(wheel, null, 2)) }),
        el('button', { class: 'btn sm', html: '⬆ Importer', onclick: importWheel })
      ])
    ]),
    el('div', { class: 'panel' }, [
      el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), document.createTextNode('Mode de tirage')]),
      el('label', { class: 'field' }, ['Mode', modeSelect]),
      modeHelp
    ]),
    el('div', { class: 'panel' }, [
      el('div', { class: 'spread' }, [
        el('div', { class: 'panel-title', style: { margin: '0' } }, [el('span', { class: 'dot' }), document.createTextNode('Segments & pourcentages')]),
        el('button', { class: 'btn sm', html: '⇄ %', title: 'Basculer poids / pourcentage', onclick: () => { showPct = !showPct; refresh(); sfx.click(); } })
      ]),
      el('div', { class: 'row tight', style: { margin: '10px 0' } }, [
        autoSelect,
        el('button', { class: 'btn sm', html: 'Remplir', onclick: runAutoFill }),
        el('button', { class: 'btn sm', html: '≡ Égaliser', onclick: equalize }),
        el('button', { class: 'btn sm', html: '⚖ Normaliser', onclick: normalize }),
        el('button', { class: 'btn sm', html: '🎲 Aléatoire', onclick: randomizeWeights })
      ]),
      segmentList,
      el('button', { class: 'btn block', style: { marginTop: '10px' }, html: '＋ Ajouter un segment', onclick: addSegment })
    ]),
    el('div', { class: 'panel' }, [
      el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), document.createTextNode('Historique des tirages')]),
      el('div', { class: 'history-list', id: 'historyList' })
    ])
  ]);

  const grid = el('div', { class: 'wheel-grid reveal' }, [left, controls]);
  root.append(head, grid);

  // ==================== Rendu SVG ====================
  function drawWheel() {
    gSeg.innerHTML = '';
    const segs = percentInfo(wheel.segments);
    const cx = 210, cy = 210, r = 186, inner = 34;
    let a = 0;
    const showText = segs.length <= 34;
    segs.forEach((s, i) => {
      const ang = (Math.max(0.0001, s.weight || 0) / 100) * 360;
      if (ang <= 0) return;
      const a0 = (a - 90) * Math.PI / 180;
      const a1 = (a + ang - 90) * Math.PI / 180;
      const large = ang > 180 ? 1 : 0;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const path = svg('path', {
        d: `M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`,
        fill: s.color || PALETTE[i % PALETTE.length],
        stroke: 'rgba(7,11,22,.65)', 'stroke-width': '1.5',
        class: s.id === selectedId ? 'seg-path selected' : 'seg-path'
      });
      path.addEventListener('click', () => { selectedId = s.id; drawWheel(); });
      gSeg.appendChild(path);

      if (showText && ang > 8) {
        const mid = (a + ang / 2 - 90) * Math.PI / 180;
        const tx = cx + (r - 22) * Math.cos(mid);
        const ty = cy + (r - 22) * Math.sin(mid);
        const label = s.label.length > 14 ? s.label.slice(0, 13) + '…' : s.label;
        const rot = a + ang / 2 + 90;
        const flip = rot > 90 && rot < 270 ? 180 : 0;
        const t = svg('text', {
          x: tx.toFixed(2), y: ty.toFixed(2), fill: '#050a14', 'font-size': '13',
          'font-family': 'Sora, sans-serif', 'font-weight': '700', 'text-anchor': 'end',
          transform: `rotate(${rot.toFixed(2)} ${tx.toFixed(2)} ${ty.toFixed(2)})`
        });
        t.textContent = label;
        gSeg.appendChild(t);
      }
      a += ang;
    });
    // contour + moyeu
    gSeg.appendChild(svg('circle', { cx, cy, r, fill: 'none', stroke: 'rgba(126,166,255,.5)', 'stroke-width': '3' }));
    gSeg.appendChild(svg('circle', { cx, cy, r: inner, fill: '#0a0f1e', stroke: '#22e0ff', 'stroke-width': '2' }));
    gSeg.setAttribute('transform', `rotate(${rotation} ${cx} ${cy})`);
  }

  // ==================== Éditeur de segments ====================
  function drawSegments() {
    segmentList.innerHTML = '';
    const segs = percentInfo(wheel.segments);
    if (!segs.length) { segmentList.appendChild(el('div', { class: 'empty', text: 'Aucun segment. Ajoutez-en un.' })); return; }
    segs.forEach((s, i) => {
      const colorInput = el('input', { type: 'color', value: s.color || PALETTE[i % PALETTE.length], title: 'Couleur', style: { width: '40px', padding: '2px', height: '36px' } });
      colorInput.addEventListener('input', () => { s.color = colorInput.value; commit(); });
      const labelInput = el('input', { type: 'text', value: s.label, placeholder: 'Nom du segment', dataset: { role: 'label' } });
      labelInput.addEventListener('input', () => { s.label = labelInput.value; commit(false); });
      const val = showPct ? Math.round(s.pct) : (s.weight || 0);
      const valInput = el('input', { type: 'number', min: '0', step: showPct ? '0.1' : '0.1', value: val, style: { width: '86px' }, title: showPct ? 'Pourcentage' : 'Poids' });
      valInput.addEventListener('input', () => {
        const v = parseFloat(valInput.value) || 0;
        if (showPct) {
          const totalOthers = wheel.segments.filter(x => x.id !== s.id).reduce((a, x) => a + Math.max(0, x.weight || 0), 0);
          const target = clamp(v, 0, 100);
          const remaining = 100 - target;
          wheel.segments.forEach(x => { if (x.id !== s.id) x.weight = totalOthers > 0 ? (remaining * (x.weight / totalOthers)) : 0; });
          s.weight = target === 100 ? 1 : target;
        } else {
          s.weight = v;
        }
        commitAuto();
      });
      const lock = el('button', { class: 'ghost-btn' + (s.locked ? '' : ' off'), text: s.locked ? '🔒' : '🔓', title: 'Verrouiller (exclu du hasard)', style: { padding: '6px 9px' } });
      lock.addEventListener('click', () => { s.locked = !s.locked; commit(); });
      const pctLabel = el('span', { class: 'mono small', html: `<b>${s.pct.toFixed(1)}%</b>`, dataset: { role: 'pct' }, style: { width: '62px', textAlign: 'right' } });
      const del = el('button', { class: 'btn sm danger', text: '✕', title: 'Supprimer' });
      del.addEventListener('click', () => {
        if (wheel.segments.length <= 2) { toast('Une roue doit garder au moins 2 segments.', 'warn'); return; }
        wheel.segments = wheel.segments.filter(x => x.id !== s.id); commit();
      });
      segmentList.appendChild(el('div', { class: 'seg-row' }, [colorInput, labelInput, valInput, pctLabel, lock, del]));
    });
  }

  function commit(redraw = true) {
    update(s => { const w = s.wheels.find(x => x.id === wheel.id); if (w) { w.segments = wheel.segments; w.mode = wheel.mode; } });
    if (redraw) drawWheel();
    refreshPercents();
  }
  // maj légère : on ne reconstruit pas les lignes pour ne pas perdre le focus
  function commitAuto() {
    update(s => { const w = s.wheels.find(x => x.id === wheel.id); if (w) w.segments = wheel.segments; });
    drawWheel();
    refreshPercents();
  }
  function refreshPercents() {
    const segs = percentInfo(wheel.segments);
    const rows = segmentList.querySelectorAll('.seg-row');
    rows.forEach((row, i) => {
      const p = row.querySelector('[data-role=pct]');
      const v = row.querySelector('input[type=number]');
      if (p && segs[i]) p.innerHTML = `<b>${segs[i].pct.toFixed(1)}%</b>`;
      if (v && showPct && segs[i]) v.value = Math.round(segs[i].pct * 10) / 10;
    });
  }

  // ==================== Actions segments ====================
  function addSegment() {
    wheel.segments.push({ id: uid('seg'), label: 'Segment ' + (wheel.segments.length + 1), color: PALETTE[wheel.segments.length % PALETTE.length], weight: 1, locked: false });
    commit(); drawSegments(); sfx.click();
  }
  function equalize() { wheel.segments.forEach(s => s.weight = 1); commit(); drawSegments(); toast('Poids égalisés.', 'good'); }
  function normalize() {
    const total = wheel.segments.reduce((a, x) => a + Math.max(0, x.weight || 0), 0) || 1;
    wheel.segments.forEach(s => s.weight = Math.round((Math.max(0, s.weight || 0) / total) * 1000) / 10);
    commit(); drawSegments(); toast('Pourcentages normalisés à 100 %.', 'good');
  }
  function randomizeWeights() {
    wheel.segments.forEach(s => { if (!s.locked) s.weight = randInt(1, 20); });
    commit(); drawSegments(); sfx.whoosh();
  }
  function runAutoFill() {
    const kind = autoSelect.value;
    if (!kind) { toast('Choisis une source de remplissage.', 'warn'); return; }
    if (kind === 'shuffle') { wheel.segments = shuffle(wheel.segments); commit(); drawSegments(); toast('Ordre mélangé.', 'good'); return; }
    if (kind === 'numbers') {
      const input = el('div', {}, [
        el('p', { class: 'muted small', text: 'Saisis des valeurs séparées par des virgules, ou une plage type « 1-20 ».' }),
        el('input', { type: 'text', value: '1, 2, 3, 4, 5, 6, 7, 8', id: 'numInput' })
      ]);
      openModal(el('div', {}, [el('h3', { text: 'Remplir avec des nombres' }), input,
        el('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '14px' } }, [
          el('button', { class: 'btn', text: 'Annuler', onclick: closeModal }),
          el('button', { class: 'btn primary', text: 'Remplir', onclick: () => {
            const raw = $('#numInput').value.trim();
            let values = [];
            const range = raw.match(/^(\d+)\s*-\s*(\d+)$/);
            if (range) { const a = +range[1], b = +range[2]; for (let i = a; i <= b && i <= a + 200; i++) values.push(String(i)); }
            else values = raw.split(',').map(x => x.trim()).filter(Boolean);
            if (!values.length) { toast('Aucune valeur reconnue.', 'warn'); return; }
            wheel.segments = values.map((v, i) => ({ id: uid('seg'), label: v, color: PALETTE[i % PALETTE.length], weight: 1, locked: false }));
            closeModal(); commit(); drawSegments(); toast(values.length + ' segments générés.', 'good');
          } })
        ])]));
      return;
    }
    let items = [];
    if (kind === 'races') items = RACES.map(r => ({ label: r.emoji + ' ' + r.name, color: pick(PALETTE) }));
    if (kind === 'elements') items = ELEMENTS.map(e => ({ label: e.emoji + ' ' + e.name, color: e.color }));
    if (kind === 'powers') items = POWERS.slice(0, 60).map(p => ({ label: p.name, color: pick(PALETTE) }));
    if (kind === 'rarity') items = RARITIES.map(r => ({ label: r.name, color: r.color }));
    if (kind === 'dice') items = ['1','2','3','4','5','6'].map((v, i) => ({ label: v, color: PALETTE[i] }));
    if (!items.length) { toast('Source vide.', 'warn'); return; }
    wheel.segments = items.map(it => ({ id: uid('seg'), label: it.label, color: it.color, weight: 1, locked: false }));
    commit(); drawSegments(); toast(items.length + ' segments générés.', 'good');
  }

  // ==================== Tirages ====================
  function setSpinDisabled(d) { const b = document.getElementById('spinBtn'); if (b) { b.disabled = d; b.classList.toggle('busy', d); } }

  function computeTarget(segIndex) {
    const segs = percentInfo(wheel.segments);
    let start = 0;
    for (let i = 0; i < segIndex; i++) start += segs[i].pct / 100 * 360;
    const width = segs[segIndex].pct / 100 * 360;
    const center = start + width / 2;
    const jitter = (Math.random() - 0.5) * width * 0.6;
    const desired = -center - jitter; // rotation négative ramène le centre en haut
    const turns = 5 + randInt(0, 3);
    const base = rotation;
    let final = desired + 360 * Math.ceil((base + 360 * turns - desired) / 360);
    return { final, index: segIndex, label: segs[segIndex].label, weight: segs[segIndex].weight, charId: segs[segIndex].charId };
  }

  function animateTo(target, duration, onDone) {
    const start = performance.now();
    const from = rotation;
    const delta = target - from;
    let lastTick = -1;
    const step = (now) => {
      const t = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      rotation = from + delta * eased;
      gSeg.setAttribute('transform', `rotate(${rotation} 210 210)`);
      const segsCount = Math.max(1, wheel.segments.length);
      const tickIndex = Math.floor(eased * segsCount * 6);
      if (tickIndex !== lastTick) { lastTick = tickIndex; if (t < 0.985) sfx.tick(); }
      if (t < 1) requestAnimationFrame(step);
      else { rotation = ((target % 360) + 360) % 360; gSeg.setAttribute('transform', `rotate(${rotation} 210 210)`); onDone(); }
    };
    requestAnimationFrame(step);
  }

  function spinOnce(duration = spinDurationPref) {
    return new Promise(resolve => {
      const chosen = weightedPick(wheel.segments, x => Math.max(0, x.weight || 0));
      const realIdx = Math.max(0, wheel.segments.indexOf(chosen));
      const target = computeTarget(realIdx);
      sfx.spinStart();
      animateTo(target.final, duration, () => { selectedId = wheel.segments[target.index]?.id; drawWheel(); resolve([target.label, chosen]); });
    });
  }

  async function spin() {
    if (spinning) return;
    if (wheel.segments.length < 2) { toast('Ajoute au moins 2 segments.', 'warn'); return; }
    spinning = true; setSpinDisabled(true);
    const mode = wheel.mode || 'classique';
    try {
      if (mode === 'duel') {
        const [, a] = await spinOnce();
        await wait(400);
        const [, b] = await spinOnce(spinDurationPref * 0.8);
        const res = battle({ ...segCharFor(a) }, { ...segCharFor(b) });
        sfx.win();
        showResult({
          title: 'Duel', winner: res.winner, loser: res.loser,
          lines: [`Score A : ${res.scoreA}`, `Score B : ${res.scoreB}`, `Marge : ${res.margin}`],
          character: res.winner
        });
      } else if (mode === 'royal') {
        const n = clamp(wheel.segments.length, 2, 16);
        const contestants = [];
        for (let i = 0; i < n; i++) { const [, c] = await spinOnce(1400); contestants.push(segCharFor(c)); }
        let pool = contestants.slice();
        while (pool.length > 1) {
          const next = [];
          for (let i = 0; i < pool.length; i += 2) {
            if (i + 1 < pool.length) next.push(battle(pool[i], pool[i + 1]).winner); else next.push(pool[i]);
          }
          pool = next;
        }
        sfx.win();
        showResult({ title: 'Battle Royale', winner: pool[0], lines: [`${n} participants`, 'Élimination directe'], character: pool[0] });
      } else if (mode === 'evolution') {
        const char = getState().characters[0] ? getState().characters[0] : generateCharacter();
        const [, c] = await spinOnce();
        const evolved = evolveCharacter(segCharFor(c), 1);
        evolved.name = char.name; evolved.creator = char.creator;
        saveCharacter(evolved); sfx.levelUp();
        showResult({ title: 'Évolution', character: evolved, lines: ['Nouvelle rareté : ' + evolved.rarityName], });
      } else {
        const [, chosen] = await spinOnce();
        const char = segCharFor(chosen);
        if (mode === 'chaos') { const gag = pick(SPIN_CHALLENGES); sfx.win(); showResult({ title: 'Chaos total', character: char, lines: ['Défi : ' + gag] }); }
        else { sfx.win(); showResult({ title: 'Résultat', character: char }); }
      }
      logSpin({ ts: Date.now(), wheel: wheel.name, label: lastResult?.character?.name || '—', character: lastResult?.character?.name || null });
      drawHistory();
    } catch (e) {
      console.error(e); sfx.error(); toast('Erreur pendant le tirage.', 'bad');
    } finally {
      spinning = false; setSpinDisabled(false);
    }
  }

  function segCharFor(seg) {
    // Si le segment est déjà associé à un personnage enregistré, le réutiliser ; sinon en générer un.
    const state = getState();
    if (seg && typeof seg === 'object' && seg.charId) {
      const found = state.characters.find(c => c.id === seg.charId);
      if (found) return found;
    }
    const label = typeof seg === 'string' ? seg : (seg?.label || 'Anonyme');
    const existing = state.characters.find(c => c.name === label);
    if (existing) return existing;
    const created = generateCharacter({ name: label, creator: label });
    saveCharacter(created);
    return created;
  }

  function showResult({ title, character, winner, loser, lines = [] }) {
    lastResult = { title, character };
    resultBox.innerHTML = '';
    const c = character;
    const card = el('div', { class: 'result-card reveal' }, [
      el('img', { src: avatarDataURI(c), alt: '', class: 'result-avatar' }),
      el('div', { class: 'result-main' }, [
        el('div', { class: 'row tight' }, [
          el('span', { class: 'badge ' + rarityClass(c.rarity), text: c.rarityName }),
          el('span', { class: 'tag', text: c.raceEmoji + ' ' + c.raceName }),
          el('span', { class: 'tag', text: c.elementEmoji + ' ' + c.elementName })
        ]),
        el('h3', { style: { marginTop: '8px' }, text: c.name + ' ' + c.title }),
        el('p', { class: 'small muted', text: c.power ? ('Pouvoir : ' + c.power.name + ' — ' + c.power.desc) : '' }),
        lines.length ? el('div', { class: 'row tight', style: { marginTop: '6px' } }, lines.map(l => el('span', { class: 'tag mono', text: l }))) : null
      ])
    ]);
    resultBox.append(
      el('div', { class: 'panel-title' }, [el('span', { class: 'dot' }), document.createTextNode('Résultat — ' + title)]),
      card,
      el('div', { class: 'row tight', style: { marginTop: '12px' } }, [
        el('button', { class: 'btn sm primary', html: '↻ Relancer', onclick: spin }),
        el('button', { class: 'btn sm', html: '★ Voir la fiche', onclick: () => { window.location.hash = '#characters'; } }),
        el('button', { class: 'btn sm', html: '⤓ Copier le texte', onclick: () => copyText(c.name + ' ' + c.title + ' — ' + c.rarityName + ' — ' + c.power.name) })
      ])
    );
  }

  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  // ==================== Historique ====================
  function drawHistory() {
    const list = document.getElementById('historyList');
    if (!list) return;
    const h = getState().history.slice(0, 12);
    list.innerHTML = '';
    if (!h.length) { list.appendChild(el('div', { class: 'empty small', text: 'Aucun tirage pour l\'instant.' })); return; }
    h.forEach(x => list.appendChild(el('div', { class: 'history-row' }, [
      el('span', { class: 'mono small muted', text: new Date(x.ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }),
      el('span', { class: 'small', text: x.label }),
      el('span', { class: 'tag', text: x.wheel })
    ])));
  }

  // ==================== Roues (presets) ====================
  function drawTabs() {
    const strip = document.getElementById('wheelTabs');
    strip.innerHTML = '';
    getState().wheels.forEach(w => {
      const chip = el('button', { class: 'chip' + (w.id === wheel.id ? ' on' : ''), text: w.name, onclick: () => { if (w.id === wheel.id) return; wheel = getWheel(w.id); update(s => s.currentWheelId = w.id); hardRefresh(); sfx.select(); } });
      strip.appendChild(chip);
    });
  }
  function createNewWheel() {
    const name = prompt('Nom de la nouvelle roue :', 'Roue ' + (getState().wheels.length + 1));
    if (name === null) return;
    const segs = Array.from({ length: 6 }, (_, i) => ({ id: uid('seg'), label: 'Segment ' + (i + 1), color: PALETTE[i % PALETTE.length], weight: 1, locked: false }));
    const w = { id: uid('wheel'), name: name || 'Nouvelle roue', segments: segs, mode: 'classique', createdAt: Date.now() };
    addWheel(w); wheel = getWheel(w.id); hardRefresh(); toast('Roue créée.', 'good');
  }
  function duplicateWheel() {
    const copy = JSON.parse(JSON.stringify(wheel));
    copy.id = uid('wheel'); copy.name = wheel.name + ' (copie)'; copy.segments = copy.segments.map(s => ({ ...s, id: uid('seg') }));
    addWheel(copy); wheel = getWheel(copy.id); hardRefresh(); toast('Roue dupliquée.', 'good');
  }
  async function deleteWheel() {
    if (getState().wheels.length <= 1) { toast('Impossible de supprimer la dernière roue.', 'warn'); return; }
    if (!(await confirmDialog('Supprimer définitivement « ' + wheel.name + ' » ?', { okLabel: 'Supprimer', danger: true }))) return;
    const id = wheel.id;
    update(s => { s.wheels = s.wheels.filter(w => w.id !== id); s.currentWheelId = s.wheels[0]?.id || null; });
    wheel = getCurrentWheel(); hardRefresh(); toast('Roue supprimée.', 'good');
  }
  function renameWheel() {
    const name = prompt('Nouveau nom de la roue :', wheel.name);
    if (name === null) return;
    wheel.name = name || wheel.name;
    update(s => { const w = s.wheels.find(x => x.id === wheel.id); if (w) w.name = wheel.name; });
    hardRefresh();
  }
  function importWheel() {
    const input = el('input', { type: 'file', accept: '.json,application/json' });
    input.addEventListener('change', async () => {
      if (!input.files[0]) return;
      try {
        const txt = await readFile(input.files[0]);
        const w = JSON.parse(txt);
        w.id = uid('wheel');
        w.segments = (w.segments || []).map(s => ({ id: uid('seg'), label: s.label || 'Segment', color: s.color || pick(PALETTE), weight: s.weight || 1, locked: !!s.locked }));
        addWheel(w); wheel = getWheel(w.id); hardRefresh(); toast('Roue importée.', 'good');
      } catch (e) { toast('Fichier invalide.', 'bad'); }
    });
    input.click();
  }

  // ==================== Divers ====================
  function renderModeHelp() {
    const m = SPIN_MODES.find(x => x.id === (wheel.mode || 'classique'));
    modeHelp.textContent = m ? m.desc : '';
  }
  function refresh() { drawWheel(); drawSegments(); drawTabs(); drawHistory(); renderModeHelp(); }
  function hardRefresh() {
    head.querySelector('h1').textContent = wheel.name;
    modeSelect.value = wheel.mode || 'classique';
    refresh();
  }
  function copyText(t) {
    navigator.clipboard?.writeText(t).then(() => toast('Copié !', 'good')).catch(() => toast('Copie impossible.', 'warn'));
  }

  // Init
  refresh();
  return () => { /* aucune ressource globale à nettoyer ici */ };
}
