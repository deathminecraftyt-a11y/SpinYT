// SpinYT — Générateur de personnages (100% local, aucune IA).
import { uid, pick, pickMany, randInt, weightedPick, clamp, shuffle } from './utils.js';
import {
  RARITIES, RACES, ELEMENTS, POWERS, ABILITIES, PERSONALITIES, TITLES,
  NAME_PARTS, WEAPON_TYPES, WEAPON_TRAITS, FAMILIARS
} from '../data/taxonomy.js';

const STAT_KEYS = ['force', 'agilite', 'magie', 'defense', 'vitesse', 'chance'];
export const STAT_LABELS = { force: 'Force', agilite: 'Agilité', magie: 'Magie', defense: 'Défense', vitesse: 'Vitesse', chance: 'Chance' };

export function makeName() {
  return pick(NAME_PARTS.prefixes) + pick(NAME_PARTS.roots) + pick(NAME_PARTS.suffixes);
}

export function pickRarity(forcedId) {
  if (forcedId) return RARITIES.find(r => r.id === forcedId) || RARITIES[0];
  return weightedPick(RARITIES, r => r.weight);
}

function statBlock(rarity, race) {
  const [lo, hi] = rarity.statRange;
  const stats = {};
  STAT_KEYS.forEach(k => {
    const base = randInt(lo, hi);
    const bias = (race && race.bias && race.bias[k]) || 0;
    stats[k] = clamp(Math.round(base + bias * 0.6 + randInt(-4, 4)), 1, 100);
  });
  return stats;
}

function makePower(element, rarity) {
  const pool = POWERS.filter(p => p.element === element.id);
  const byRarity = pool.filter(p => p.rarity === rarity.id);
  const chosen = byRarity.length ? pick(byRarity) : (pool.length ? pick(pool) : pick(POWERS));
  return { ...chosen };
}

function makeAbilities(count) {
  const shuffled = shuffle(ABILITIES);
  const out = [];
  // garantir au moins une capacité ultime pour les hautes raretés
  const ult = shuffled.find(a => a.type === 'ultimate');
  if (ult) out.push(ult);
  for (const a of shuffled) {
    if (out.length >= count) break;
    if (!out.includes(a)) out.push(a);
  }
  return out;
}

export function makeBio(c) {
  const tpl = [
    `${c.name} ${c.title}, un ${c.raceName.toLowerCase()} lié à l'élément ${c.elementName}, ${c.personality.toLowerCase()}. Il manie ${c.power.name} et traque ses ennemis sans relâche.`,
    `Né ${pick(['dans les cendres d\'un volcan', 'au fond d\'un océan gelé', 'parmi les nuages d\'un orage éternel', 'dans une forêt oubliée', 'au cœur d\'une cité flottante', 'dans le ventre d\'une bête cosmique'])} , ${c.name} ${c.title} a forgé sa légende autour de ${c.power.name}. Sa devise : « ${pick(['vaincre ou périr', 'le pouvoir se mérite', 'rien n\'est impossible', 'je suis la tempête', 'aucune chaîne ne me retient'])} ».`,
    `${c.name} ${c.title} ${c.personality.toLowerCase()}. Sa race, ${c.raceName.toLowerCase()}, lui confère un lien particulier avec ${c.elementName}. On raconte que ${c.power.name} est né de sa seule volonté.`
  ];
  return pick(tpl);
}

export function generateCharacter(opts = {}) {
  const rarity = pickRarity(opts.rarity);
  const race = opts.race ? (RACES.find(r => r.id === opts.race) || pick(RACES)) : pick(RACES);
  const element = opts.element ? (ELEMENTS.find(e => e.id === opts.element) || pick(ELEMENTS)) : pick(ELEMENTS);
  const name = opts.name || makeName();
  const title = opts.title || pick(TITLES);
  const personality = pick(PERSONALITIES);
  const stats = statBlock(rarity, race);
  const total = STAT_KEYS.reduce((s, k) => s + stats[k], 0);

  const c = {
    id: opts.id || uid('char'),
    name, title, personality,
    race: race.id, raceName: race.name, raceEmoji: race.emoji,
    element: element.id, elementName: element.name, elementEmoji: element.emoji, elementColor: element.color,
    rarity: rarity.id, rarityName: rarity.name, points: rarity.points,
    stats, total,
    power: makePower(element, rarity),
    abilities: makeAbilities(rarity.id === 'commune' ? 2 : rarity.id === 'divin' ? 5 : randInt(3, 4)),
    weapon: { name: pick(WEAPON_TYPES), trait: pick(WEAPON_TRAITS) },
    familiar: Math.random() < 0.45 ? pick(FAMILIARS) : null,
    hp: 100 + Math.round(total / 5),
    creator: opts.creator || null,
    seed: Math.floor(Math.random() * 1e9),
    createdAt: Date.now()
  };
  c.bio = makeBio(c);
  return c;
}

export function evolveCharacter(c, steps = 1) {
  const order = RARITIES.map(r => r.id);
  let idx = order.indexOf(c.rarity) + steps;
  idx = clamp(idx, 0, order.length - 1);
  const newRarity = RARITIES[idx];
  const clone = JSON.parse(JSON.stringify(c));
  clone.rarity = newRarity.id; clone.rarityName = newRarity.name; clone.points = newRarity.points;
  STAT_KEYS.forEach(k => { clone.stats[k] = clamp(clone.stats[k] + randInt(2, 8), 1, 100); });
  clone.total = STAT_KEYS.reduce((s, k) => s + clone.stats[k], 0);
  clone.hp = 100 + Math.round(clone.total / 5);
  // nouvelle capacité si possible
  const extra = shuffle(ABILITIES).find(a => !clone.abilities.some(x => x.name === a.name));
  if (extra && clone.abilities.length < 6) clone.abilities.push(extra);
  return clone;
}

// Combat simple basé sur les stats et le hasard — pour animer duels & tournois.
export function battle(a, b) {
  const score = (c) => (c.stats.force * 1.2 + c.stats.magie * 1.1 + c.stats.vitesse + c.stats.agilite * 0.8 + c.stats.defense * 0.9 + c.stats.chance * 0.6);
  const sa = score(a) * (0.75 + Math.random() * 0.5);
  const sb = score(b) * (0.75 + Math.random() * 0.5);
  const winner = sa >= sb ? a : b;
  const loser = winner === a ? b : a;
  return {
    winner, loser,
    scoreA: Math.round(sa), scoreB: Math.round(sb),
    margin: Math.round(Math.abs(sa - sb)),
    log: `${winner.name} ${winner.title} l'emporte sur ${loser.name} (${Math.round(Math.max(sa, sb))} vs ${Math.round(Math.min(sa, sb))}).`
  };
}

// Avatar léger en SVG data-URI (aucune image externe requise).
export function avatarDataURI(c) {
  const col = c.elementColor || '#22e0ff';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs><radialGradient id="g" cx="50%" cy="35%" r="75%">
      <stop offset="0" stop-color="${col}" stop-opacity=".95"/>
      <stop offset="1" stop-color="#0a1020"/>
    </radialGradient></defs>
    <rect width="120" height="120" rx="24" fill="#0b1224"/>
    <rect width="120" height="120" rx="24" fill="url(#g)"/>
    <text x="60" y="74" font-size="56" text-anchor="middle">${c.raceEmoji || '🧑'}</text>
    <text x="96" y="34" font-size="26" text-anchor="middle">${c.elementEmoji || ''}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

export function rarityClass(id) {
  const r = RARITIES.find(x => x.id === id);
  return r ? r.cls : 'r-commune';
}
export function rarityColor(id) {
  const r = RARITIES.find(x => x.id === id);
  return r ? r.color : '#b9c6e4';
}
export { RARITIES, RACES, ELEMENTS, POWERS, ABILITIES, PERSONALITIES, TITLES, WEAPON_TYPES, WEAPON_TRAITS, FAMILIARS, STAT_KEYS };
