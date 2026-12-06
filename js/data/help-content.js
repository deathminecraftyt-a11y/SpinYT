// SpinYT — Contenu du programme d'aide et des propositions.
// Données pures, en français, entièrement hors-ligne : aucune logique DOM, aucune IA.
// Ces structures alimentent la vue js/views/help.js et son générateur combinatoire.

// ---------------------------------------------------------------------------
// SECTIONS D'AIDE (blocs de types h / p / list / steps / tip / warn)
// ---------------------------------------------------------------------------
export const HELP_SECTIONS = [
  {
    id: "demarrage",
    title: "Démarrage rapide",
    icon: "🚀",
    blocks: [
      { type: "h", text: "En 5 minutes" },
      { type: "steps", items: [
        "Ouvre l'onglet « Roue » et crée ta première roue avec le bouton « Nouvelle roue ».",
        "Ajoute un segment par commentateur ou par idée de jeu.",
        "Règle la couleur et le pourcentage de chaque segment.",
        "Appuie sur « Lancer » : la roue tourne puis s'arrête sur un segment.",
        "Le personnage du gagnant est généré automatiquement (race, élément, pouvoir)."
      ]},
      { type: "p", text: "SpinYT fonctionne entièrement hors-ligne : roues, personnages, médias et réglages sont stockés dans ton navigateur." },
      { type: "tip", text: "Nomme la roue dès sa création : tu la retrouveras beaucoup plus vite quand tu en auras plusieurs." },
      { type: "warn", text: "Rien n'est envoyé sur Internet. Pour garder une sauvegarde, exporte ta configuration en JSON depuis les Réglages." }
    ]
  },
  {
    id: "roue",
    title: "La roue",
    icon: "🎡",
    blocks: [
      { type: "p", text: "La roue est le cœur de SpinYT. Chaque segment peut être un commentateur, une idée, un pouvoir ou une étape de jeu." },
      { type: "h", text: "Segments" },
      { type: "list", items: [
        "Un segment = un texte affiché sur la roue.",
        "Chaque segment possède une couleur issue de la palette néon.",
        "Tu peux réordonner, dupliquer ou supprimer un segment.",
        "Un segment peut être relié à un personnage déjà créé."
      ]},
      { type: "h", text: "Pourcentages et probabilités" },
      { type: "p", text: "Chaque segment possède un poids. Un poids élevé augmente ses chances de sortir. Les pourcentages affichés sont normalisés automatiquement." },
      { type: "tip", text: "Pour un tirage équitable, mets tous les poids à la même valeur. Pour créer un favori, double simplement son poids." },
      { type: "h", text: "Modes de jeu" },
      { type: "list", items: [
        "Classique : un commentateur, un personnage.",
        "Duel : deux tirages s'affrontent, le meilleur l'emporte.",
        "Battle Royale : tirage multiple jusqu'au dernier survivant.",
        "Évolution : chaque tirage fait évoluer un personnage existant.",
        "Chaos total : les règles changent à chaque tour.",
        "Tournoi : arbre à élimination directe (8, 16 ou 32 joueurs)."
      ]},
      { type: "h", text: "Réglages de l'animation" },
      { type: "p", text: "La durée de rotation et le nombre de tours se règlent par roue pour caler l'animation sur ton rythme de commentaire." },
      { type: "warn", text: "Ne lance pas deux tirages en même temps : attends l'arrêt complet de la roue avant de relancer." }
    ]
  },
  {
    id: "personnages",
    title: "Les personnages",
    icon: "🧬",
    blocks: [
      { type: "p", text: "Chaque tirage peut générer un personnage complet : nom, race, élément, rareté, statistiques, pouvoirs et capacité." },
      { type: "h", text: "Ce qui compose un personnage" },
      { type: "list", items: [
        "Identité : nom, titre et personnalité.",
        "Race : influe sur les statistiques de base.",
        "Élément : couleur et affinité de combat.",
        "Rareté : de Commune à Divin, plus rare rime avec plus puissant.",
        "Pouvoirs : sorts actifs avec coût et temps de recharge.",
        "Capacités : effets passifs ou actifs, jusqu'aux ultimes."
      ]},
      { type: "tip", text: "Utilise la race et l'élément tirés pour raconter une mini-histoire : un Vampire de Glace n'agit pas comme un Ange de Feu." },
      { type: "warn", text: "Un personnage « Divin » peut déséquilibrer un tournoi : garde-le pour les finales ou les événements spéciaux." }
    ]
  },
  {
    id: "medias",
    title: "Les médias",
    icon: "🎵",
    blocks: [
      { type: "p", text: "La bibliothèque média gère ta musique, tes jingles et tes sons d'ambiance, en local." },
      { type: "list", items: [
        "Ajoute des pistes depuis tes fichiers ou une URL autorisée.",
        "Organise-les en playlists (intro, combat, victoire, outro).",
        "Marque des favoris pour les retrouver instantanément.",
        "Le lecteur intégré permet de pré-écouter avant d'assigner une piste."
      ]},
      { type: "tip", text: "Prépare une playlist « montée de tension » pour les derniers tours de roue : c'est ce qui capte l'attention." },
      { type: "warn", text: "N'utilise que des musiques libres de droits : un Content ID peut démonétiser ta vidéo instantanément." }
    ]
  },
  {
    id: "studio",
    title: "Le studio YouTube / TikTok",
    icon: "📡",
    blocks: [
      { type: "p", text: "Le studio regroupe les outils pour produire ta vidéo ou ton live : overlays, minuteries, compteurs et export." },
      { type: "list", items: [
        "Overlay de roue pensé pour OBS en capture de fenêtre transparente.",
        "Scènes prêtes à l'emploi : intro, roue, classement, outro.",
        "Minuterie et compteur de tirages pour rythmer l'émission.",
        "Panneau de commentaires pour attribuer les personnages en direct."
      ]},
      { type: "h", text: "Intégration OBS" },
      { type: "steps", items: [
        "Ouvre le studio dans un second écran ou en capture de fenêtre.",
        "Dans OBS, ajoute une source « Capture de fenêtre » sur la vue studio.",
        "Active un fond transparent ou un fond plein sombre selon ton décor.",
        "Place l'overlay à côté de ta caméra pour un rendu talk-show."
      ]},
      { type: "tip", text: "Garde une fenêtre de preview sur un second moniteur : tu vois le tirage sans couper ton direct." }
    ]
  },
  {
    id: "createur",
    title: "Bonnes pratiques de créateur",
    icon: "✨",
    blocks: [
      { type: "p", text: "Quelques principes simples pour transformer la roue en rendez-vous attendu." },
      { type: "list", items: [
        "Sois régulier : même jour, même heure, même rituel d'ouverture.",
        "Donne un enjeu : que gagne le gagnant, que perd le perdant ?",
        "Raconte : chaque personnage a une histoire, pas seulement des statistiques.",
        "Implique le chat : votes, pronostics, noms suggérés.",
        "Récompense les commentateurs fidèles avec un tirage bonus.",
        "Coupe court : 6 à 8 tirages par épisode suffisent à tenir le rythme."
      ]},
      { type: "tip", text: "Termine toujours par une annonce du prochain thème : c'est ce qui fait revenir les spectateurs." },
      { type: "warn", text: "Évite le jargon de jeu sans explication : un nouveau spectateur doit comprendre en 20 secondes." }
    ]
  },
  {
    id: "depannage",
    title: "Dépannage",
    icon: "🛠️",
    blocks: [
      { type: "list", items: [
        "La roue ne tourne pas : vérifie qu'elle contient au moins 2 segments.",
        "Le tirage semble truqué : tous les poids ne sont pas égaux, remets-les à plat.",
        "Les données ont disparu : la navigation privée efface le stockage local, exporte souvent.",
        "Pas de son : vérifie le bouton « Son » dans le pied de la barre latérale.",
        "La musique ne se lance pas : le navigateur bloque l'autoplay avant une interaction.",
        "L'overlay est flou : augmente le zoom de la fenêtre studio ou la résolution de la capture."
      ]},
      { type: "warn", text: "Si une mise à jour casse l'affichage, recharge la page avec Ctrl+Maj+R pour vider le cache du service worker." }
    ]
  }
];

// ---------------------------------------------------------------------------
// TUTORIELS PAS-À-PAS
// ---------------------------------------------------------------------------
export const TUTORIALS = [
  {
    id: "premiere-roue",
    title: "Créer sa première roue",
    icon: "🎡",
    duration: "3 min",
    steps: [
      "Ouvre l'onglet « Roue » puis clique sur « Nouvelle roue ».",
      "Saisis un nom parlant, par exemple « Commentateurs du vendredi ».",
      "Ajoute un premier segment en tapant le pseudo d'un spectateur.",
      "Répète pour créer 6 à 12 segments de test.",
      "Règle la durée d'animation à 4 secondes pour commencer.",
      "Clique sur « Lancer » et vérifie que l'arrêt est net et lisible."
    ]
  },
  {
    id: "attribuer-commentateurs",
    title: "Attribuer des personnages aux commentateurs",
    icon: "🧑‍🚀",
    duration: "5 min",
    steps: [
      "Crée une roue où chaque segment est le pseudo d'un commentateur.",
      "Lance un tirage : le segment gagnant est désigné.",
      "Ouvre l'éditeur de personnage pour le gagnant.",
      "Vérifie ou modifie la race, l'élément et la rareté proposés.",
      "Sauvegarde le personnage pour le rattacher au commentateur.",
      "Répète pour chaque commentateur jusqu'à épuiser la liste."
    ]
  },
  {
    id: "regler-pourcentages",
    title: "Régler les pourcentages",
    icon: "📊",
    duration: "3 min",
    steps: [
      "Ouvre les réglages de la roue et repère la colonne « Poids ».",
      "Pour un tirage équitable, mets la même valeur partout (par exemple 10).",
      "Pour favoriser un segment, double seulement son poids.",
      "Contrôle les pourcentages affichés : ils doivent totaliser 100 %.",
      "Désactive un segment en mettant son poids à zéro si besoin.",
      "Relance un tirage de test pour vérifier le ressenti."
    ]
  },
  {
    id: "faire-un-duel",
    title: "Lancer un duel",
    icon: "⚔️",
    duration: "4 min",
    steps: [
      "Sélectionne le mode « Duel » dans les options de la roue.",
      "Prépare une roue avec un nombre pair de segments.",
      "Lance le premier tirage : le premier combattant est désigné.",
      "Lance le second tirage pour son adversaire.",
      "Compare les raretés et les statistiques pour désigner le vainqueur.",
      "Applique un gag ou une récompense au perdant pour créer l'enjeu."
    ]
  },
  {
    id: "organiser-tournoi",
    title: "Organiser un tournoi",
    icon: "🏆",
    duration: "8 min",
    steps: [
      "Choisis le mode « Tournoi » et fixe 8, 16 ou 32 participants.",
      "Vérifie que le nombre de segments correspond au nombre de joueurs.",
      "Applique la même valeur de poids à tous les segments.",
      "Laisse l'arbre à élimination se générer automatiquement.",
      "Lance les manches une par une et note les qualifiés.",
      "Annonce la finale à l'avance pour créer de l'attente."
    ]
  },
  {
    id: "ajouter-musique",
    title: "Ajouter sa musique",
    icon: "🎵",
    duration: "4 min",
    steps: [
      "Ouvre l'onglet « Médias ».",
      "Clique sur « Ajouter une piste » et choisis un fichier local ou une URL autorisée.",
      "Écoute la piste avec le lecteur intégré.",
      "Renomme-la clairement, par exemple « Tension finale ».",
      "Assigne-la au moment souhaité (intro, tirage, victoire).",
      "Baisse le volume si besoin pour garder la voix au premier plan."
    ]
  },
  {
    id: "playlists",
    title: "Créer des playlists",
    icon: "🎧",
    duration: "4 min",
    steps: [
      "Dans « Médias », ouvre la section « Playlists ».",
      "Crée une playlist « Intro » et ajoute deux pistes courtes.",
      "Crée une playlist « Combat » pour les duels.",
      "Crée une playlist « Outro » pour la clôture.",
      "Marque tes morceaux préférés en favoris pour un accès rapide.",
      "Vérifie l'enchaînement en conditions réelles avant le live."
    ]
  },
  {
    id: "exporter-config",
    title: "Exporter sa configuration",
    icon: "💾",
    duration: "2 min",
    steps: [
      "Ouvre les « Réglages ».",
      "Clique sur « Exporter » pour télécharger un fichier JSON.",
      "Renomme le fichier avec la date, par exemple « spinytt-2026-12.json ».",
      "Conserve-le dans un dossier de sauvegarde.",
      "Pour restaurer, utilise « Importer » et sélectionne le fichier.",
      "Répète l'export avant chaque gros événement."
    ]
  },
  {
    id: "preparer-live",
    title: "Préparer un live",
    icon: "🔴",
    duration: "10 min",
    steps: [
      "Crée la roue du jour et vérifie les segments.",
      "Prépare les playlists intro, combat et outro.",
      "Ouvre le studio et teste la capture de fenêtre dans OBS.",
      "Vérifie le son et le micro sur une courte répétition.",
      "Prépare 5 gags et 1 twist pour animer les creux.",
      "Écris l'annonce de fin (thème du prochain épisode)."
    ]
  },
  {
    id: "video-tiktok",
    title: "Faire une vidéo TikTok",
    icon: "📱",
    duration: "6 min",
    steps: [
      "Choisis un seul tirage marquant pour l'épisode.",
      "Place la roue et ton visage côte à côte au format vertical.",
      "Coupe tout temps mort : la vidéo doit tenir en moins de 60 secondes.",
      "Sous-titre les répliques clés pour le visionnage sans son.",
      "Termine par un cliffhanger ou une question au spectateur.",
      "Ajoute une accroche dans la première seconde."
    ]
  },
  {
    id: "studio-integre",
    title: "Utiliser le studio intégré",
    icon: "📡",
    duration: "7 min",
    steps: [
      "Ouvre l'onglet « Studio ».",
      "Active la scène « Roue » et place la caméra à côté de l'overlay.",
      "Configure la minuterie et le compteur de tirages.",
      "Ouvre le panneau de commentaires pour attribuer les personnages en direct.",
      "Teste un tirage complet comme en conditions réelles.",
      "Note les réglages qui fonctionnent pour les réutiliser la prochaine fois."
    ]
  },
  {
    id: "generer-personnage",
    title: "Générer et sauvegarder un personnage",
    icon: "🧬",
    duration: "4 min",
    steps: [
      "Lance un tirage pour déclencher la génération du personnage.",
      "Ouvre sa fiche : nom, race, élément, rareté et statistiques.",
      "Relance une partie du tirage si un résultat ne te convient pas.",
      "Ajuste un champ si tu veux guider le joueur sans tout contrôler.",
      "Clique sur « Sauvegarder » pour l'ajouter à ta galerie.",
      "Consulte l'historique pour retrouver les personnages précédents."
    ]
  }
];

// ---------------------------------------------------------------------------
// MODÈLES DE RÈGLES DE JEU
// ---------------------------------------------------------------------------
export const RULE_TEMPLATES = [
  {
    id: "duel-classique",
    name: "Duel classique",
    participants: 2,
    rules: [
      "Deux joueurs tirent chacun un personnage différent.",
      "Le meilleur total de statistiques remporte le duel.",
      "En cas d'égalité, la rareté la plus haute l'emporte.",
      "Le perdant reçoit un gag imposé par l'animateur.",
      "Le vainqueur choisit l'élément du perdant pour la revanche."
    ]
  },
  {
    id: "royale-16",
    name: "Battle Royale (16 joueurs)",
    participants: 16,
    rules: [
      "Les 16 joueurs tirent un personnage chacun au premier tour.",
      "Ils s'affrontent par paires sur le score total.",
      "Les 8 survivants tirent une nouvelle capacité bonus.",
      "Les manches suivantes éliminent la moitié des joueurs.",
      "Le dernier survivant gagne un titre honorifique.",
      "Le perdant de la finale devient le boss de l'épisode suivant."
    ]
  },
  {
    id: "tournoi-elimination",
    name: "Tournoi à élimination directe",
    participants: 8,
    rules: [
      "L'arbre est généré avec 8 participants répartis en quarts.",
      "Chaque match se joue en un seul tirage.",
      "Victoire attribuée au score de combat le plus élevé.",
      "Les pouvoirs déjà utilisés ne peuvent pas resservir deux tours de suite.",
      "La grande finale se joue en trois tirages.",
      "Le champion ouvre le prochain tournoi en tant que tenant du titre."
    ]
  },
  {
    id: "montee-puissance",
    name: "Montée en puissance",
    participants: 1,
    rules: [
      "Un seul personnage évolue au fil des tirages.",
      "Chaque nouvelle victoire augmente une statistique au choix.",
      "Tous les trois niveaux, le personnage gagne une capacité passive.",
      "Un échec réduit la rareté d'un cran au lieu d'éliminer.",
      "Au niveau maximum, le personnage affronte un boss de fin.",
      "La séquence complète forme une mini-série de 5 épisodes."
    ]
  },
  {
    id: "chaos-total",
    name: "Chaos total",
    participants: 4,
    rules: [
      "Toutes les règles de la manche sont tirées au hasard.",
      "Chaque tour ajoute une contrainte inédite à la précédente.",
      "Les pouvoirs peuvent être volés, échangés ou annulés.",
      "Une règle ne peut être réutilisée que deux fois par partie.",
      "Le chat peut forcer un re-tirage une fois par joueur.",
      "Le dernier debout hérite de toutes les règles actives."
    ]
  },
  {
    id: "draft-commentateurs",
    name: "Draft de commentateurs",
    participants: 6,
    rules: [
      "Chaque commentateur devient un segment de la roue.",
      "Les joueurs se répartissent en équipes deux par deux.",
      "Un tirage désigne quel joueur rejoint quelle équipe.",
      "Chaque équipe vote pour un capitaine et son pouvoir.",
      "Les équipes s'affrontent sur trois manches de score cumulé.",
      "L'équipe gagnante impose son style au prochain épisode."
    ]
  },
  {
    id: "guerre-factions",
    name: "Guerre des factions",
    participants: 12,
    rules: [
      "Les personnages sont répartis en trois factions élémentaires.",
      "Chaque faction possède une réserve de points commune.",
      "Un tirage rapporte des points à la faction du personnage.",
      "Les factions peuvent s'allier le temps d'une manche.",
      "La faction la plus riche en fin de partie contrôle la roue.",
      "Le joueur le plus fort de chaque faction devient son champion."
    ]
  },
  {
    id: "boss-rush",
    name: "Boss Rush",
    participants: 5,
    rules: [
      "Chaque joueur incarne un boss unique tiré au sort.",
      "Les joueurs affrontent successivement des héros générés.",
      "Le héros gagne la manche s'il dépasse le score du boss.",
      "Les boss accumulent un bonus après chaque victoire.",
      "Les joueurs peuvent échanger leur pouvoir contre de la défense.",
      "Le dernier boss en vie devient le méchant récurrent de la chaîne."
    ]
  },
  {
    id: "chasse-objectifs",
    name: "Chasse aux objectifs",
    participants: 4,
    rules: [
      "Chaque tirage attribue une quête secrète au joueur.",
      "Les objectifs vont de « survivre » à « éliminer le favori ».",
      "Un objectif accompli rapporte un point bonus.",
      "Un objectif échoué coûte un pouvoir.",
      "Tous les trois tours, un nouvel objectif est révélé.",
      "Le joueur avec le plus d'objectifs accomplis gagne."
    ]
  },
  {
    id: "roi-colline",
    name: "Roi de la colline",
    participants: 8,
    rules: [
      "Un joueur détient la colline au début de chaque manche.",
      "Les autres tirent un challenger pour tenter de le détrôner.",
      "Le vainqueur d'un duel prend la place du roi.",
      "Le roi gagne des points à chaque manche tenue.",
      "Après trois défaites consécutives, le roi perd son bonus.",
      "Le dernier roi en place remporte la couronne et le titre."
    ]
  }
];

// ---------------------------------------------------------------------------
// IDÉES DE SPINS / LIVES THÉMATIQUES
// ---------------------------------------------------------------------------
export const SPIN_IDEAS = [
  { id: "multivers", theme: "Multivers des commentateurs", desc: "Chaque commentateur devient une version alternative de lui-même.", variants: ["Mi-humain mi-démon", "Gardien d'une réalité", "Version cyberpunk", "Jumeau maléfique"] },
  { id: "anime-tournament", theme: "Tournoi d'anime", desc: "Des héros inspirés des grands récits shōnen s'affrontent.", variants: ["Puissance hurlante", "Vitesse surhumaine", "Technique secrète", "Forme éveillée"] },
  { id: "creature-guild", theme: "Guilde des créatures", desc: "Construis une guilde de monstres légendaires.", variants: ["Bête ancienne", "Esprit des bois", "Colosse de pierre", "Créature hybride"] },
  { id: "gods-championship", theme: "Championnat des dieux", desc: "Les éléments s'affrontent pour la suprématie.", variants: ["Dieu de la foudre", "Déesse des marées", "Seigneur des ombres", "Souverain du feu"] },
  { id: "magic-school", theme: "École de magie", desc: "Répartis les commentateurs dans des maisons rivales.", variants: ["Maison du Feu", "Maison du Givre", "Maison des Ombres", "Maison des Étoiles"] },
  { id: "space-pirates", theme: "Pirates de l'espace", desc: "Une flotte en quête de trésors stellaires.", variants: ["Capitaine rebelle", "Ingénieur de bord", "Chasseur de primes", "Cartographe des étoiles"] },
  { id: "final-boss", theme: "Casting de boss finaux", desc: "Chaque tirage désigne un boss de fin de jeu.", variants: ["Boss élémentaire", "Boss mécanique", "Boss spectral", "Boss cosmique"] },
  { id: "urban-wolves", theme: "Loups-garous urbains", desc: "Une meute cachée dans la ville moderne.", variants: ["Alpha discret", "Éclaireur nocturne", "Ancien sage", "Jeune impétueux"] },
  { id: "cyber-lab", theme: "Laboratoire cyberpunk", desc: "Des créatures augmentées par la technologie.", variants: ["Cyborg furtif", "Drone de combat", "Hacker neural", "Colosse blindé"] },
  { id: "cursed-pantheon", theme: "Panthéon maudit", desc: "Des divinités déchues et leurs pouvoirs interdits.", variants: ["Dieu brisé", "Prophète aveugle", "Idole dévoreuse", "Gardien du sceau"] },
  { id: "quantum-arena", theme: "Arène quantique", desc: "Des gladiateurs qui se multiplient à l'infini.", variants: ["Combattant dédoublé", "Faucheur d'intrication", "Maître du temps", "Tueur de réalités"] },
  { id: "ice-kingdom", theme: "Royaume de glace", desc: "Survis au froid éternel du grand nord.", variants: ["Seigneur du givre", "Chasseur polaire", "Esprit des neiges", "Géant gelé"] },
  { id: "neon-city", theme: "Cité néon", desc: "Une métropole où les héros sont électriques.", variants: ["Justicier fluorescent", "Mercenaire chromé", "Fantôme de données", "Chef de gang"] },
  { id: "familiar-zoo", theme: "Zoo des familiers", desc: "Chaque joueur reçoit une créature de compagnie.", variants: ["Dragonnet fidèle", "Renard rusé", "Liche savante", "Slime espiègle"] },
  { id: "dragon-council", theme: "Conseil des dragons", desc: "Des dragons anciens décident du sort du monde.", variants: ["Dragon de feu", "Dragon d'orage", "Dragon des abysses", "Dragon de lumière"] },
  { id: "undead-legion", theme: "Légion des morts-vivants", desc: "Une armée qui ne craint ni la peur ni la mort.", variants: ["Nécromancien", "Chevalier déchu", "Banshee", "Faucheur d'âmes"] },
  { id: "cosmic-chefs", theme: "Chefs cosmiques", desc: "Cuisine intergalactique et ingrédients impossibles.", variants: ["Maître du wok stellaire", "Alchimiste des saveurs", "Brasseur d'étoiles", "Pâtissier du néant"] },
  { id: "time-squad", theme: "Escouade temporelle", desc: "Des justiciers qui réparent la chronologie.", variants: ["Voyageur du futur", "Garde du passé", "Horloger félon", "Paradoxe vivant"] }
];

// ---------------------------------------------------------------------------
// GAGS / DÉFIS COURTS (inspirés de SPIN_CHALLENGES mais inédits)
// ---------------------------------------------------------------------------
export const GAGS = [
  "Le perdant doit imiter la voix de son personnage.",
  "Le gagnant invente un cri de victoire unique.",
  "Chaque personnage reçoit une réplique culte à répéter.",
  "Le dernier commentateur impose un accessoire au gagnant.",
  "Le perdant parle à la troisième personne pendant tout l'épisode.",
  "Tirage à l'envers : la roue décide ce que le personnage perd.",
  "Deux personnages échangent leur nom.",
  "Le gagnant dessine son personnage en 30 secondes.",
  "Interdiction de prononcer le mot « pouvoir » pendant un tour.",
  "Le personnage le plus faible choisit son élément.",
  "Le gagnant devient présentateur du tirage suivant.",
  "Malédiction : le prochain personnage naît sans arme.",
  "Bonus : tout le monde gagne de la chance ce tour-ci.",
  "Le perdant devine la faiblesse secrète du gagnant.",
  "Tirage double : joue deux segments et garde le meilleur.",
  "Le personnage doit être présenté en un seul hashtag.",
  "Le gagnant choisit la couleur du prochain tirage.",
  "Le commentateur le plus ancien gagne un familier.",
  "Interdiction de se répéter : chaque mot-clé reste unique.",
  "Le perdant refait son tirage les yeux fermés.",
  "Le gagnant vole une statistique à un adversaire.",
  "Le personnage raconte son origine en 15 secondes.",
  "Tirage chaotique : rareté et nom tirés séparément.",
  "Le dernier arrivé choisit la musique du tour.",
  "Le gagnant impose une faiblesse au boss suivant.",
  "Tout le monde échange de personnage pendant un tour.",
  "Le perdant trouve un slogan pour son personnage.",
  "Tirage à l'aveugle : le résultat est annoncé par le chat.",
  "Le gagnant reçoit un titre honorifique tiré au hasard.",
  "Le personnage ne peut pas utiliser son pouvoir principal pendant deux tours.",
  "Le personnage doit avoir un cri de guerre rimé.",
  "Le perdant offre un pouvoir à un autre commentateur.",
  "Le gagnant décide qui affronte qui au prochain tour.",
  "Tirage bonus pour tous les abonnés qui ont commenté.",
  "Le personnage doit être joué avec un accent imposé.",
  "Le gagnant marque un point de légende en inventant une réplique.",
  "Le perdant choisit une contrainte pour le reste de l'épisode.",
  "Interdiction de dire les statistiques à voix haute.",
  "Le gagnant reçoit une relique au prochain tirage.",
  "Le personnage n'est décrit qu'avec des adjectifs.",
  "Le perdant devient narrateur de la manche suivante.",
  "Tirage miroir : deux personnages partagent le même pouvoir.",
  "Le gagnant parie sur son propre personnage.",
  "Le perdant récupère l'élément du gagnant mais perd sa rareté.",
  "Le personnage doit avoir une catchphrase en trois mots.",
  "Le gagnant obtient un tour gratuit au prochain duel.",
  "Tout le monde vote pour le personnage le plus drôle.",
  "Le perdant annonce le tirage suivant sans spoiler."
];

// ---------------------------------------------------------------------------
// FAQ
// ---------------------------------------------------------------------------
export const FAQ = [
  { q: "SpinYT est-il vraiment gratuit ?", a: "Oui, entièrement gratuit et sans compte. Toutes les fonctionnalités, studio et médias inclus, sont accessibles immédiatement." },
  { q: "Faut-il une connexion Internet ?", a: "Non. L'application fonctionne hors-ligne une fois chargée. Seuls les liens externes, comme une musique par URL, nécessitent une connexion." },
  { q: "Mes données sont-elles envoyées quelque part ?", a: "Jamais. Roues, personnages et médias restent dans le stockage local de ton navigateur. Rien ne quitte ton appareil." },
  { q: "Comment sauvegarder mon travail ?", a: "Utilise l'export JSON dans les Réglages et conserve le fichier. L'import restaure tout à l'identique." },
  { q: "Puis-je utiliser SpinYT sur téléphone ?", a: "Oui. C'est une application installable (PWA) : ajoute-la à l'écran d'accueil pour l'ouvrir comme une application native." },
  { q: "Combien de commentateurs puis-je ajouter ?", a: "Autant que tu veux, mais au-delà de 32 segments la lisibilité de la roue baisse nettement." },
  { q: "Comment rendre un tirage équitable ?", a: "Mets le même poids à chaque segment. Les pourcentages affichés seront alors identiques." },
  { q: "Les personnages sont-ils générés par une IA ?", a: "Non. Tout repose sur des tables locales et des probabilités : le résultat est instantané et fonctionne sans réseau." },
  { q: "Puis-je choisir la race d'un commentateur ?", a: "Oui : relance le tirage, ou verrouille la race souhaitée dans l'éditeur de personnage." },
  { q: "Comment exclure un segment de la roue ?", a: "Mets son poids à zéro ou désactive-le : il reste visible mais ne sortira plus jamais." },
  { q: "Le son ne marche pas, que faire ?", a: "Le navigateur bloque souvent l'autoplay : clique une première fois sur la page, puis relance la lecture." },
  { q: "Puis-je utiliser SpinYT en direct sur Twitch ?", a: "Oui. Capture la fenêtre studio dans OBS et active un fond transparent ou sombre selon ton décor." },
  { q: "Comment créer un tournoi à élimination ?", a: "Choisis le mode Tournoi et ajoute 8, 16 ou 32 participants : l'arbre se génère automatiquement." },
  { q: "Que se passe-t-il si je vide le cache ?", a: "Le stockage local peut être effacé. Exporte régulièrement en JSON pour ne rien perdre." },
  { q: "Puis-je personnaliser les couleurs ?", a: "Oui, dans les Réglages : la couleur d'accent et la palette des segments sont modifiables." },
  { q: "Combien de temps dure un tirage ?", a: "Par défaut quelques secondes. La durée de rotation se règle par roue selon le rythme voulu." },
  { q: "Le mode Chaos est-il jouable en série ?", a: "Oui, mais prépare une liste de règles : sinon tous les épisodes finissent par se ressembler." },
  { q: "Puis-je exporter le résultat d'un tirage ?", a: "Oui depuis l'historique : chaque entrée conserve le segment gagnant et le personnage associé." }
];

// ---------------------------------------------------------------------------
// ASTUCES DE CRÉATEUR
// ---------------------------------------------------------------------------
export const TIPS = [
  "Prépare ton overlay avant d'enregistrer : un direct se joue souvent en une seule prise.",
  "Capture en 1080p minimum : la roue doit rester nette sur mobile.",
  "Éclaire ton fond d'un léger halo néon pour rester dans l'ambiance arcade.",
  "Garde la musique de tension sous la voix, autour de -18 dB.",
  "Pilote OBS avec des raccourcis : changer de scène au bon moment fait la différence.",
  "Le premier tirage décide du rythme : donne-le dans les 60 premières secondes.",
  "Donne une faiblesse à chaque personnage : c'est ce qui rend le récit intéressant.",
  "Répète une phrase signature à chaque épisode : c'est ta marque de fabrique.",
  "Coupe les temps morts entre deux tirages pour garder le rythme serré.",
  "Annonce le compteur de tirages restants pour créer de l'attente.",
  "Un titre clair vaut mieux qu'un titre énigmatique : dis ce qu'on va voir.",
  "Ta miniature doit montrer la roue et un visage réactif.",
  "Alterne plan large et zoom sur le résultat pour un effet dramatique.",
  "Réagis vraiment : une surprise sincère est irremplaçable.",
  "Invite le chat à nommer les personnages : l'engagement grimpe en flèche.",
  "Garde une réserve de cinq gags prêts à l'emploi pour combler les creux.",
  "Varie les angles : une émission entièrement au même plan fatigue le spectateur.",
  "Enregistre le chat et les réactions pour un montage de meilleurs moments.",
  "Termine sur un teasing : annonce le thème du prochain épisode.",
  "Respecte un horaire fixe : la régularité crée l'habitude de visionnage.",
  "Sous-titre tes vidéos courtes : beaucoup de spectateurs les regardent sans le son.",
  "Teste ta configuration en capture de fenêtre avant chaque live.",
  "Sauvegarde ta configuration avant un gros événement : un plantage arrive vite.",
  "Ajoute un récapitulatif écrit du tirage en description : ça aide la recherche.",
  "Limite-toi à un seul rebondissement par épisode pour ne pas perdre le public.",
  "Colore tes segments par faction : le spectateur lit la roue d'un coup d'œil.",
  "Utilise les temps de recharge des pouvoirs comme ressort narratif.",
  "Clôture chaque épisode par un mini-classement : ça donne envie de revenir."
];

// ---------------------------------------------------------------------------
// BRIQUES POUR LE GÉNÉRATEUR DE PROPOSITIONS (combinatoire locale, sans IA)
// ---------------------------------------------------------------------------
export const PROPOSALS = {
  themes: [
    "le multivers des commentateurs",
    "un tournoi de héros d'anime",
    "une guilde de créatures oubliées",
    "un championnat de dieux élémentaires",
    "une école de magie",
    "un crew de pirates de l'espace",
    "un casting de boss finaux",
    "une meute de loups-garous urbains",
    "un laboratoire de cyborgs",
    "un panthéon de divinités maudites",
    "une arène de gladiateurs quantiques",
    "un royaume de glace éternelle",
    "une cité néon cyberpunk",
    "un zoo de familiers légendaires",
    "un conseil des anciens dragons",
    "une légion de morts-vivants",
    "un tournoi de chefs cosmiques",
    "une escouade de justiciers temporels"
  ],
  ambiances: [
    "néon arcade rétro",
    "épique et cinématographique",
    "mystérieuse et nocturne",
    "colorée et cartoon",
    "sombre et menaçante",
    "solennelle et mythologique",
    "décontractée et humoristique",
    "sci-fi high-tech",
    "fantasy médiévale",
    "survivaliste et tendue",
    "kawaii et pastel",
    "horrifique et cosy",
    "sportive et compétitive",
    "festive et carnavalesque",
    "minimaliste et élégante",
    "bordélique et chaotique"
  ],
  objectifs: [
    "gagner des abonnés",
    "faire réagir le chat en direct",
    "augmenter le temps de visionnage",
    "lancer une nouvelle série régulière",
    "fidéliser une communauté existante",
    "créer du contenu court viral",
    "tester un nouveau concept",
    "récompenser les fidèles commentateurs",
    "générer des supers chats",
    "servir de rituel d'ouverture de live",
    "clôturer chaque vidéo sur un cliffhanger",
    "installer un running gag reconnaissable",
    "ramener les spectateurs d'une ancienne vidéo",
    "faire participer les abonnés au scénario",
    "donner un rendez-vous hebdomadaire",
    "transformer les commentaires en contenu"
  ],
  formats: [
    "vidéo courte verticale (TikTok / Shorts)",
    "live Twitch ou YouTube de 2 heures",
    "émission hebdomadaire format talk-show",
    "épisode de 8 minutes",
    "série de 5 épisodes courts",
    "format podcast avec roue",
    "aftermovie de communauté",
    "best-of mensuel",
    "direct interactif avec votes",
    "téléréalité de personnages",
    "tournoi en plusieurs manches",
    "format « un commentaire, un personnage »",
    "challenge 24 heures",
    "battle entre deux créateurs",
    "compilation de meilleurs moments",
    "épisode spécial palier d'abonnés"
  ],
  contraintes: [
    "chaque personnage doit tenir en 3 mots",
    "aucun pouvoir au-dessus du rang rare",
    "tirage en une seule prise, sans montage",
    "interdiction de nommer un personnage humain",
    "tout doit être expliqué en moins de 45 secondes",
    "un seul élément par tirage, choisi par le chat",
    "le gagnant élimine un personnage existant",
    "interdiction des mots « fort » et « puissant »",
    "chaque tour ajoute une nouvelle règle",
    "les personnages s'affrontent obligatoirement par paires",
    "pas plus de 6 tirages par épisode",
    "le perdant refait le tirage en aveugle",
    "toutes les raretés doivent être représentées",
    "le public vote pour le vainqueur final",
    "chaque personnage reçoit une faiblesse obligatoire",
    "un seul tirage par minute, chronomètre visible"
  ]
};
