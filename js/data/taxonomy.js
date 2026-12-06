// SpinYT — Taxonomie du multivers : raretés, races, éléments, pouvoirs, capacités.
// Toutes les données sont locales (aucune IA, aucun réseau requis).

export const RARITIES = [
  { id: 'commune',     name: 'Commune',     weight: 4200, points: 10,  statRange: [28, 52],  color: '#b9c6e4', cls: 'r-commune' },
  { id: 'rare',        name: 'Rare',        weight: 2600, points: 25,  statRange: [42, 66],  color: '#22e0ff', cls: 'r-rare' },
  { id: 'epique',      name: 'Épique',      weight: 1600, points: 50,  statRange: [56, 78],  color: '#9a6bff', cls: 'r-epique' },
  { id: 'legendaire',  name: 'Légendaire',  weight: 950,  points: 100, statRange: [68, 88],  color: '#ffcf3f', cls: 'r-legendaire' },
  { id: 'mythique',    name: 'Mythique',    weight: 500,  points: 200, statRange: [80, 95],  color: '#ff3ea5', cls: 'r-mythique' },
  { id: 'divin',       name: 'Divin',       weight: 150,  points: 500, statRange: [90, 100], color: '#ffffff', cls: 'r-divin' }
];

export const ELEMENTS = [
  { id: 'feu',       name: 'Feu',       emoji: '🔥', color: '#ff7a3d', desc: 'Brûle et régénère sa propre énergie.' },
  { id: 'glace',     name: 'Glace',     emoji: '❄️', color: '#7fdcff', desc: 'Gèle le temps de réaction des adversaires.' },
  { id: 'foudre',    name: 'Foudre',    emoji: '⚡', color: '#ffd93d', desc: 'Vitesse pure et frappes instantanées.' },
  { id: 'terre',     name: 'Terre',     emoji: '🪨', color: '#c08a5a', desc: 'Défense et endurance inébranlables.' },
  { id: 'vent',      name: 'Vent',      emoji: '🌪️', color: '#9dffcf', desc: 'Mobilité aérienne et esquive totale.' },
  { id: 'eau',       name: 'Eau',       emoji: '🌊', color: '#4da6ff', desc: 'Adaptation et soins progressifs.' },
  { id: 'lumiere',   name: 'Lumière',   emoji: '✨', color: '#fff3b0', desc: 'Purifie et soigne les alliés.' },
  { id: 'tenebres',  name: 'Ténèbres',  emoji: '🌑', color: '#8b5cf6', desc: 'Absorbe la force de ses ennemis.' },
  { id: 'poison',    name: 'Poison',    emoji: '☠️', color: '#8dff5a', desc: 'Affaiblit lentement mais sûrement.' },
  { id: 'metal',     name: 'Métal',     emoji: '⚙️', color: '#b8c4d8', desc: 'Armure vivante et armes forgées.' },
  { id: 'esprit',    name: 'Esprit',    emoji: '🔮', color: '#c792ea', desc: 'Lecture mentale et illusions.' },
  { id: 'chaos',     name: 'Chaos',     emoji: '🌀', color: '#ff3ea5', desc: 'Effets imprévisibles et dévastateurs.' },
  { id: 'temps',     name: 'Temps',     emoji: '⏳', color: '#64d8cb', desc: 'Ralentit, accélère ou rembobine.' },
  { id: 'gravite',   name: 'Gravité',   emoji: '🕳️', color: '#a78bfa', desc: 'Écrase et attire tout à soi.' },
  { id: 'son',       name: 'Son',       emoji: '🔊', color: '#22e0ff', desc: 'Ondes destructrices et contrôle.' },
  { id: 'nature',    name: 'Nature',    emoji: '🌱', color: '#7cffcb', desc: 'Contrôle la flore et le vivant.' }
];

export const RACES = [
  { id:'humain', name:'Humain', emoji:'🧑', traits:['Adaptable','Déterminé'], bias:{ chance:8, force:4 }, desc:'Polyvalent, apprend vite.' },
  { id:'elfe', name:'Elfe', emoji:'🧝', traits:['Gracieux','Longévif'], bias:{ agilite:10, magie:6 }, desc:'Vitesse et magie naturelle.' },
  { id:'nain', name:'Nain', emoji:'🧔', traits:['Robuste','Forgeron'], bias:{ defense:12, force:8 }, desc:'Endurance et forge légendaire.' },
  { id:'orc', name:'Orc', emoji:'👹', traits:['Furieux','Tenace'], bias:{ force:14, defense:6 }, desc:'Puissance brute au combat.' },
  { id:'demon', name:'Démon', emoji:'😈', traits:['Rusé','Corrupteur'], bias:{ magie:10, chance:6 }, desc:'Pactes et pouvoirs interdits.' },
  { id:'ange', name:'Ange', emoji:'😇', traits:['Protecteur','Sacré'], bias:{ defense:8, magie:10 }, desc:'Boucliers divins et soins.' },
  { id:'dragon', name:'Dragon', emoji:'🐉', traits:['Ancien','Majestueux'], bias:{ force:12, magie:10, defense:8 }, desc:'Souffle et écailles imprenables.' },
  { id:'vampire', name:'Vampire', emoji:'🧛', traits:['Nocturne','Immortel'], bias:{ agilite:12, magie:6 }, desc:'Draine la vie et régénère.' },
  { id:'loup', name:'Loup-Garou', emoji:'🐺', traits:['Instinctif','Meute'], bias:{ force:10, agilite:10 }, desc:'Transformation et instincts.' },
  { id:'sirene', name:'Sirène', emoji:'🧜', traits:['Envoûtante','Aquatique'], bias:{ magie:8, chance:10 }, desc:'Charme et contrôle de l\'eau.' },
  { id:'titan', name:'Titan', emoji:'🗿', traits:['Colossal','Inébranlable'], bias:{ force:16, defense:14 }, desc:'Force gigantesque et lenteur.' },
  { id:'fee', name:'Fée', emoji:'🧚', traits:['Malicieuse','Féérique'], bias:{ magie:14, chance:8 }, desc:'Sortilèges et illusions.' },
  { id:'golem', name:'Golem', emoji:'🤖', traits:['Gardien','Minéral'], bias:{ defense:18, force:8 }, desc:'Murs vivants et robustesse.' },
  { id:'spectre', name:'Spectre', emoji:'👻', traits:['Insaisissable','Froid'], bias:{ agilite:14, magie:6 }, desc:'Intangible et mortel.' },
  { id:'oni', name:'Oni', emoji:'👺', traits:['Redoutable','Impétueux'], bias:{ force:12, agilite:8 }, desc:'Démon guerrier des légendes.' },
  { id:'neko', name:'Neko', emoji:'🐱', traits:['Vif','Charmeur'], bias:{ agilite:12, chance:12 }, desc:'Réflexes félins et bol.' },
  { id:'cyborg', name:'Cyborg', emoji:'🦾', traits:['Augmenté','Tactique'], bias:{ force:8, defense:10, vitesse:8 }, desc:'Implants et analyse de combat.' },
  { id:'androide', name:'Androïde', emoji:'⚙️', traits:['Sans émotion','Calcul'], bias:{ defense:12, vitesse:12 }, desc:'Précision mécanique absolue.' },
  { id:'celeste', name:'Céleste', emoji:'🌟', traits:['Transcendant','Lumineux'], bias:{ magie:16, vitesse:10 }, desc:'Né parmi les étoiles.' },
  { id:'chimere', name:'Chimère', emoji:'🦁', traits:['Hybride','Évolutif'], bias:{ force:10, magie:8, defense:8 }, desc:'Fusion de plusieurs espèces.' },
  { id:'dryade', name:'Dryade', emoji:'🌳', traits:['Forestier','Régénérant'], bias:{ defense:10, magie:10 }, desc:'Force de la forêt ancestrale.' },
  { id:'phenix', name:'Phénix', emoji:'🦅', traits:['Renaissant','Ardent'], bias:{ magie:12, vitesse:12 }, desc:'Renaît de ses cendres.' },
  { id:'kraken', name:'Kraken', emoji:'🦑', traits:['Abyssal','Multiple'], bias:{ force:14, defense:12 }, desc:'Tentacules des abysses.' },
  { id:'slime', name:'Slime', emoji:'🟢', traits:['Malléable','Corrosif'], bias:{ defense:12, chance:14 }, desc:'Se reforme sans cesse.' },
  { id:'faucheur', name:'Faucheur', emoji:'💀', traits:['Inévitable','Sinistre'], bias:{ force:12, magie:14 }, desc:'Collecteur d\'âmes patient.' },
  { id:'mutant', name:'Mutant', emoji:'🧬', traits:['Instable','Évolutif'], bias:{ chance:16, force:8 }, desc:'Mutation imprévisible.' },
  { id:'gardien', name:'Gardien', emoji:'🛡️', traits:['Loyal','Protecteur'], bias:{ defense:16, force:6 }, desc:'Protège les siens coûte que coûte.' },
  { id:'erudit', name:'Érudit', emoji:'📚', traits:['Stratège','Savant'], bias:{ magie:12, chance:8, defense:6 }, desc:'La connaissance comme arme.' }
];

export const POWERS = [
  { name:'Boule de Feu', element:'feu', rarity:'rare', desc:'Projette une sphère enflammée explosive.', cost:25, cooldown:'3 tours' },
  { name:'Pluie de Météores', element:'feu', rarity:'legendaire', desc:'Invoque une averse de météores.', cost:70, cooldown:'8 tours' },
  { name:'Souffle du Dragon', element:'feu', rarity:'epique', desc:'Un torrent de flammes continues.', cost:45, cooldown:'5 tours' },
  { name:'Aura Arctique', element:'glace', rarity:'epique', desc:'Gèle une zone entière.', cost:40, cooldown:'4 tours' },
  { name:'Mur de Glace', element:'glace', rarity:'commune', desc:'Barrière défensive glacée.', cost:20, cooldown:'3 tours' },
  { name:'Zéro Absolu', element:'glace', rarity:'mythique', desc:'Fige la cible dans un bloc de glace.', cost:80, cooldown:'10 tours' },
  { name:'Éclair Fulgurant', element:'foudre', rarity:'rare', desc:'Frappe instantanée à la vitesse de l\'éclair.', cost:25, cooldown:'2 tours' },
  { name:'Tempête de Foudre', element:'foudre', rarity:'legendaire', desc:'Déchaîne un orage électrique.', cost:65, cooldown:'7 tours' },
  { name:'Champ de Force', element:'terre', rarity:'rare', desc:'Absorbe les dégâts physiques.', cost:30, cooldown:'4 tours' },
  { name:'Séisme', element:'terre', rarity:'epique', desc:'Fait trembler le sol sous l\'ennemi.', cost:50, cooldown:'6 tours' },
  { name:'Lame de Vent', element:'vent', rarity:'commune', desc:'Tranche à distance avec l\'air comprimé.', cost:18, cooldown:'2 tours' },
  { name:'Tornade', element:'vent', rarity:'epique', desc:'Aspire et projette les ennemis.', cost:45, cooldown:'5 tours' },
  { name:'Vague Écrasante', element:'eau', rarity:'rare', desc:'Submerge l\'adversaire.', cost:28, cooldown:'3 tours' },
  { name:'Soin des Marées', element:'eau', rarity:'rare', desc:'Régénère les blessures lentement.', cost:35, cooldown:'5 tours' },
  { name:'Bénédiction', element:'lumiere', rarity:'epique', desc:'Renforce les alliés et purifie.', cost:40, cooldown:'6 tours' },
  { name:'Jugement Céleste', element:'lumiere', rarity:'legendaire', desc:'Un rayon de lumière divine descends.', cost:70, cooldown:'9 tours' },
  { name:'Absorption d\'Âme', element:'tenebres', rarity:'epique', desc:'Vole la vie pour se soigner.', cost:40, cooldown:'5 tours' },
  { name:'Nuit Éternelle', element:'tenebres', rarity:'mythique', desc:'Plonge le champ de bataille dans les ténèbres.', cost:85, cooldown:'12 tours' },
  { name:'Nuage Toxique', element:'poison', rarity:'commune', desc:'Empoisonne une zone.', cost:20, cooldown:'3 tours' },
  { name:'Lèpre', element:'poison', rarity:'epique', desc:'Réduit la défense de la cible.', cost:38, cooldown:'5 tours' },
  { name:'Armure Vivante', element:'metal', rarity:'rare', desc:'Forge une carapace protectrice.', cost:30, cooldown:'4 tours' },
  { name:'Canon à Rails', element:'metal', rarity:'legendaire', desc:'Tir perforant à très longue portée.', cost:60, cooldown:'7 tours' },
  { name:'Illusion Miroir', element:'esprit', rarity:'rare', desc:'Crée des copies illusoires.', cost:32, cooldown:'4 tours' },
  { name:'Domination Mentale', element:'esprit', rarity:'mythique', desc:'Contrôle brièvement l\'esprit adverse.', cost:90, cooldown:'14 tours' },
  { name:'Distorsion', element:'chaos', rarity:'legendaire', desc:'Aléatoirement dévastateur... ou inutile.', cost:55, cooldown:'6 tours' },
  { name:'Roulette du Destin', element:'chaos', rarity:'mythique', desc:'Rejoue un effet aléatoire du combat.', cost:75, cooldown:'9 tours' },
  { name:'Ralentissement', element:'temps', rarity:'epique', desc:'Ralentit la cible au rythme du sablier.', cost:42, cooldown:'6 tours' },
  { name:'Rembobinage', element:'temps', rarity:'divin', desc:'Annule les 3 dernières secondes.', cost:100, cooldown:'1 combat' },
  { name:'Puits Gravitique', element:'gravite', rarity:'legendaire', desc:'Écrase tout dans un rayon d\'action.', cost:62, cooldown:'8 tours' },
  { name:'Onde de Choc', element:'son', rarity:'commune', desc:'Détonation assourdissante.', cost:18, cooldown:'2 tours' },
  { name:'Cri Déchirant', element:'son', rarity:'epique', desc:'Fracasse les défenses et la volonté.', cost:44, cooldown:'5 tours' },
  { name:'Roncier Vivant', element:'nature', rarity:'rare', desc:'Des ronces enlacent et étouffent.', cost:30, cooldown:'4 tours' },
  { name:'Colère de Gaïa', element:'nature', rarity:'mythique', desc:'La nature entière se soulève.', cost:88, cooldown:'12 tours' },
  { name:'Pas Éclair', element:'foudre', rarity:'commune', desc:'Déplacement fulgurant.', cost:15, cooldown:'2 tours' },
  { name:'Peau de Pierre', element:'terre', rarity:'commune', desc:'Durcit la peau comme la roche.', cost:16, cooldown:'3 tours' },
  { name:'Griffe Fantôme', element:'spectre', rarity:'rare', desc:'Ignore les armures physiques.', cost:28, cooldown:'3 tours' },
  { name:'Boule de Plasma', element:'chaos', rarity:'epique', desc:'Énergie instable à haute température.', cost:42, cooldown:'5 tours' },
  { name:'Sceau de Feu', element:'feu', rarity:'commune', desc:'Marque explosive qui explose plus tard.', cost:22, cooldown:'4 tours' },
  { name:'Épée du Jugement', element:'lumiere', rarity:'legendaire', desc:'Frappe qui purifie les pêchés.', cost:58, cooldown:'7 tours' },
  { name:'Chaînes Abyssales', element:'tenebres', rarity:'epique', desc:'Entrave et draine la cible.', cost:45, cooldown:'6 tours' },
  { name:'Brouillard Mortel', element:'poison', rarity:'rare', desc:'Voile empoisonné qui ronge.', cost:33, cooldown:'4 tours' },
  { name:'Lame Quantique', element:'metal', rarity:'epique', desc:'Traverse toute défense connue.', cost:48, cooldown:'6 tours' },
  { name:'Chant des Sirènes', element:'esprit', rarity:'epique', desc:'Hypnotise ceux qui l\'entendent.', cost:40, cooldown:'5 tours' },
  { name:'Faille Dimensionnelle', element:'chaos', rarity:'divin', desc:'Ouvre une déchirure dans l\'espace.', cost:110, cooldown:'1 combat' },
  { name:'Sablier de Verre', element:'temps', rarity:'legendaire', desc:'Accélère ou fige selon le hasard.', cost:60, cooldown:'8 tours' },
  { name:'Orbe Gravitique', element:'gravite', rarity:'epique', desc:'Compresse l\'air en une sphère écrasante.', cost:42, cooldown:'5 tours' },
  { name:'Écho Sonore', element:'son', rarity:'rare', desc:'Reproduit le dernier sort adversaire.', cost:38, cooldown:'5 tours' },
  { name:'Jardins Enchevêtrés', element:'nature', rarity:'epique', desc:'Transforme le terrain en jungle vivante.', cost:46, cooldown:'6 tours' },
  { name:'Souffle Polaire', element:'glace', rarity:'legendaire', desc:'Tempête de neige et de glace.', cost:56, cooldown:'7 tours' },
  { name:'Colère du Titan', element:'terre', rarity:'mythique', desc:'Un coup capable de fendre les montagnes.', cost:82, cooldown:'10 tours' },
  { name:'Flèche du Zéphyr', element:'vent', rarity:'rare', desc:'Projectile guidé impossible à esquiver.', cost:26, cooldown:'3 tours' },
  { name:'Déluge', element:'eau', rarity:'epique', desc:'Un raz-de-marée localisé.', cost:44, cooldown:'6 tours' },
  { name:'Sanctuaire', element:'lumiere', rarity:'divin', desc:'Zone inviolable qui annule toute magie.', cost:95, cooldown:'1 combat' },
  { name:'Vortex Noir', element:'tenebres', rarity:'legendaire', desc:'Aspire la lumière et la vie.', cost:66, cooldown:'9 tours' },
  { name:'Vigne Vorace', element:'nature', rarity:'commune', desc:'Une plante mord l\'adversaire.', cost:17, cooldown:'3 tours' },
  { name:'Hologramme', element:'metal', rarity:'commune', desc:'Leurre lumineux qui trompe l\'adversaire.', cost:19, cooldown:'4 tours' },
  { name:'Mirage', element:'esprit', rarity:'commune', desc:'Décor illusion qui perd l\'ennemi.', cost:21, cooldown:'4 tours' },
  { name:'Éclair Béni', element:'foudre', rarity:'epique', desc:'Foudre sacrée guidée par la foi.', cost:41, cooldown:'5 tours' },
  { name:'Larme du Phénix', element:'feu', rarity:'divin', desc:'Résurrection complète la prochaine fois.', cost:120, cooldown:'1 combat' },
  { name:'Gel Instantané', element:'glace', rarity:'commune', desc:'Fige un membre de la cible.', cost:18, cooldown:'3 tours' },
  { name:'Silence', element:'esprit', rarity:'rare', desc:'Empêche l\'adversaire d\'utiliser un sort.', cost:34, cooldown:'5 tours' }
];

export const ABILITIES = [
  { name:'Fureur Bestiale', type:'active', desc:'Augmente l\'attaque pendant 3 tours.', cost:20 },
  { name:'Peau de Fer', type:'passive', desc:'Réduit de 15% tous les dégâts subis.', cost:0 },
  { name:'Second Souffle', type:'active', desc:'Récupère la moitié de sa vie une fois.', cost:35 },
  { name:'Œil du Faucon', type:'passive', desc:'Ne peut jamais être surpris.', cost:0 },
  { name:'Pas de l\'Ombre', type:'active', desc:'Devient invisible un tour.', cost:25 },
  { name:'Vol de Vie', type:'active', desc:'Convertit les dégâts en soins.', cost:30 },
  { name:'Mur de Boucliers', type:'active', desc:'Protège un allié des attaques.', cost:22 },
  { name:'Cri de Guerre', type:'active', desc:'Effraie et réduit la défense ennemie.', cost:18 },
  { name:'Régénération', type:'passive', desc:'Récupère 5% de vie par tour.', cost:0 },
  { name:'Réflexes Féliens', type:'passive', desc:'+20% d\'esquive.', cost:0 },
  { name:'Berserk', type:'active', desc:'Dégâts doublés mais défense réduite.', cost:40 },
  { name:'Concentration', type:'active', desc:'Augmente la précision des sorts.', cost:15 },
  { name:'Saignée', type:'active', desc:'Inflige une hémorragie persistante.', cost:28 },
  { name:'Bouclier Mental', type:'passive', desc:'Immunisé aux contrôles mentaux.', cost:0 },
  { name:'Double Frappe', type:'active', desc:'Attaque deux fois de suite.', cost:26 },
  { name:'Frappe Aveuglante', type:'active', desc:'Réduit la précision de la cible.', cost:24 },
  { name:'Absorption', type:'passive', desc:'Convertit 10% des dégâts en bouclier.', cost:0 },
  { name:'Provocation', type:'active', desc:'Force l\'ennemi à attaquer le porteur.', cost:16 },
  { name:'Transcendance', type:'ultimate', desc:'Pendant 2 tours, toutes les stats +50%.', cost:80 },
  { name:'Invincibilité', type:'ultimate', desc:'Devient totalement invulnérable 1 tour.', cost:70 },
  { name:'Cataclysme', type:'ultimate', desc:'Dégâts massifs à tous les ennemis.', cost:90 },
  { name:'Renaissance', type:'ultimate', desc:'Revient à 100% de vie une fois par combat.', cost:100 },
  { name:'Vol de Pouvoir', type:'active', desc:'Copie temporairement un pouvoir adverse.', cost:45 },
  { name:'Purge', type:'active', desc:'Retire tous les effets négatifs.', cost:20 },
  { name:'Contre-Attaque', type:'passive', desc:'Renvoie 30% des dégâts reçus.', cost:0 },
  { name:'Marche Silencieuse', type:'passive', desc:'Aucun bruit de pas, traque impossible.', cost:0 },
  { name:'Vision Infrarouge', type:'passive', desc:'Voit à travers les murs et obscurités.', cost:0 },
  { name:'Charge Éclair', type:'active', desc:'Fonce sur la cible instantanément.', cost:25 },
  { name:'Lévitation', type:'active', desc:'Ignore les attaques de mêlée au sol.', cost:22 },
  { name:'Barrière Magique', type:'active', desc:'Bloque les prochains sorts ennemis.', cost:30 },
  { name:'Drain d\'Énergie', type:'active', desc:'Vole de la ressource à l\'adversaire.', cost:24 },
  { name:'Poigne du Néant', type:'active', desc:'Immobilise la cible un tour.', cost:32 },
  { name:'Aura de Peur', type:'passive', desc:'Réduit l\'attaque des ennemis proches.', cost:0 },
  { name:'Précision Absolue', type:'passive', desc:'Les attaques ne peuvent pas manquer.', cost:0 },
  { name:'Saignée Inversée', type:'active', desc:'Transforme ses blessures en puissance.', cost:34 },
  { name:'Écho', type:'active', desc:'Rediffuse la dernière attaque alliée.', cost:28 },
  { name:'Frénésie', type:'active', desc:'Chaque kill augmente l\'attaque.', cost:26 },
  { name:'Analyste de Combat', type:'passive', desc:'Révèle les faiblesses de la cible.', cost:0 },
  { name:'Immunité Élémentaire', type:'passive', desc:'Résiste à un élément au choix.', cost:0 },
  { name:'Méditation', type:'active', desc:'Récupère de la ressource plus vite.', cost:14 },
  { name:'Bond Acrobatique', type:'active', desc:'Se repositionne sans être touché.', cost:16 },
  { name:'Piège Runes', type:'active', desc:'Pose un piège magique au sol.', cost:27 },
  { name:'Invocation Gardien', type:'active', desc:'Appelle une créature alliée.', cost:50 },
  { name:'Fusion', type:'ultimate', desc:'Fusionne avec son invocation.', cost:85 },
  { name:'Regard Médusant', type:'active', desc:'Pétrifie brièvement un ennemi faible.', cost:38 },
  { name:'Champ de Désintégration', type:'ultimate', desc:'Détruit les projectiles ennemis.', cost:75 },
  { name:'Sang Bouillant', type:'passive', desc:'Plus la vie est basse, plus fort on frappe.', cost:0 },
  { name:'Serment Sacré', type:'active', desc:'Soigne toute l\'équipe à 40%.', cost:60 },
  { name:'Ombre Dévoreuse', type:'active', desc:'Une ombre attaque un ennemi.', cost:36 },
  { name:'Synchronisation', type:'passive', desc:'Coordonne les attaques de l\'équipe.', cost:0 }
];

export const PERSONALITIES = [
  'Froid et calculateur', 'Impulsif et passionné', 'Doux mais impitoyable', 'Loyal jusqu\'à la mort',
  'Arrogant mais brillant', 'Mystérieux et taciturne', 'Enjoué et optimiste', 'Sarcastique et cynique',
  'Noble et protecteur', 'Sauvage et imprévisible', 'Discipliné et stoïque', 'Rusé et opportuniste',
  'Bienveillant et naïf', 'Sombre et tourmenté', 'Charismatique et manipulateur', 'Timide mais déterminé',
  'Héroïque et droit', 'Chaotique et joueur', 'Sage et patient', 'Rancunier et obstiné'
];

export const TITLES = [
  'le Destructeur', 'l\'Éveillé', 'la Tempête', 'le Colosse', 'la Lame Silencieuse', 'le Rusé',
  'la Sentinelle', 'le Sans-Nom', 'l\'Immortel', 'la Furie', 'le Vénérable', 'l\'Éclipse',
  'le Prophète', 'la Comète', 'le Gardien d\'Étoiles', 'la Veuve Noire', 'le Marcheur du Vide',
  'la Flamme Éternelle', 'le Seigneur du Givre', 'l\'Ombre Furtive', 'le Briseur de Mondes',
  'la Reine du Chaos', 'le Dévoreur', 'l\'Alchimiste', 'le Traqueur', 'la Banshee', 'le Paladin',
  'l\'Assassin Royal', 'la Voyageuse', 'le Dompteur de Bêtes', 'l\'Archimage', 'la Doom Slayer'
];

export const NAME_PARTS = {
  prefixes: ['Kae', 'Vor', 'Thal', 'Zun', 'Mora', 'Ely', 'Drax', 'Sylv', 'Nyx', 'Azu', 'Corv', 'Pyr', 'Glaci', 'Fera', 'Ombr', 'Lum', 'Terra', 'Aéri', 'San', 'Kry'],
  roots: ['dan', 'rix', 'mor', 'aeth', 'gon', 'lyn', 'ar', 'essa', 'oth', 'ira', 'ux', 'anor', 'iel', 'or', 'ana', 'yn', 'oth', 'ium', 'ara', 'is'],
  suffixes: ['', '', 'us', 'a', 'os', 'ia', 'eth', 'on', 'ex', 'ah', 'iel', 'or']
};

// Modes de dé & défis (idéaux pour animer un live / une vidéo de roue).
export const SPIN_MODES = [
  { id:'classique', name:'Classique', desc:'Un commentateur = un personnage tiré au sort.' },
  { id:'duel', name:'Duel', desc:'Deux tirages s\'affrontent, le meilleur jet gagne.' },
  { id:'royal', name:'Battle Royale', desc:'Tirage multiple, le dernier survivant l\'emporte.' },
  { id:'evolution', name:'Évolution', desc:'Chaque tirage fait évoluer un personnage existant.' },
  { id:'chaos', name:'Chaos total', desc:'Toutes les règles sont aléatoires à chaque tour.' },
  { id:'tournoi', name:'Tournoi', desc:'Bracket à élimination avec 8, 16 ou 32 participants.' }
];

export const SPIN_CHALLENGES = [
  'Le gagnant doit dire son nom de héros à voix haute en 3 secondes.',
  'Le perdant gagne +1 pouvoir mais perd 20 points de défense.',
  'Échange de pouvoir avec son adversaire.',
  'Le personnage doit être recréé avec seulement 3 mots.',
  'Double rareté si le tirage tombe sur un nombre pair.',
  'Le gagnant choisit l\'élément du perdant.',
  'Interdiction d\'utiliser son pouvoir principal pendant 1 tour.',
  'Le dernier commentateur gagne un bonus de chance.',
  'Malédiction : la prochaine rareté est réduite d\'un cran.',
  'Bénédiction : la prochaine rareté est augmentée d\'un cran.',
  'Le gagnant vole un pouvoir au tirage précédent.',
  'Tirage bonus : une capacité ultime est offerte.',
  'Le perdant devient le sidekick du gagnant.',
  'Le public vote pour améliorer une statistique.',
  'Le gagnant nomme librement son arme signature.',
  'Échange complet de personnages entre deux commentateurs.',
  'Le personnage gagne un familier aléatoire.',
  'Malédiction élémentaire : nouveau tirage d\'élément obligatoire.',
  'Le gagnant devient le boss final de la prochaine vidéo.',
  'Bonus de légende : rareté divine pour un tirage.'
];

export const WEAPON_TYPES = [
  'Épée', 'Hache', 'Lance', 'Dague', 'Arc', 'Marteau', 'Faux', 'Grimoire', 'Baguette', 'Gantelets',
  'Chaînes', 'Fouet', 'Boomerang', 'Katana', 'Rapière', 'Bâton', 'Tronçonneuse', 'Pistolet', 'Bouclier', 'Orbe'
];

export const WEAPON_TRAITS = [
  'enflammée', 'gelée', 'électrique', 'toxique', 'sacrée', 'maudite', 'vivante', 'fantôme',
  'quantique', 'explosive', 'magnétique', 'cristalline', 'runique', 'vampirique', 'légendaire'
];

export const FAMILIARS = [
  'Dragonnet', 'Loup spectral', 'Corbeau messager', 'Serpent venimeux', 'Fée assistante', 'Golem mini',
  'Phénix nain', 'Chat noir', 'Kraken de poche', 'Slime loyal', 'Renard à neuf queues', 'Chouette savante',
  'Scarabée d\'or', 'Liche gardienne', 'Griffon', 'Salamandre', 'Esprit lumineux', 'Rat ninja'
];
