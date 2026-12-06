# SpinYT — Roue de la Fortune Programmable

> Application **100 % gratuite**, **hors-ligne** et **installable** (PWA) inspirée du concept
> `@powerofspinner` : une roue qui tourne, et derrière chaque tirage, un **personnage dédié**
> généré avec pouvoirs, races, capacités et rareté.
>
> Fonctionne sur **ordinateur, Android et mobile** — une seule base de code, aucun compte,
> aucun serveur, aucune IA.

---

## ✨ Fonctionnalités

### 🎡 Roue programmable (`#wheel`)
- Segments **entièrement éditables** : libellé, couleur, verrouillage.
- **Réglage des pourcentages / poids** de chaque segment, avec normalisation, égalisation
  et distribution aléatoire en un clic (`Égaliser`, `Normaliser`, `Aléatoire`).
- Remplissage automatique : **races, éléments, pouvoirs, raretés, nombres, dé, mélange**.
- **6 modes de tirage** : classique, duel, royal, évolution, chaos, challenge.
- Animation fluide, résultat mis en évidence, historique des tirages, presets sauvegardables.

### 🧬 Personnages (`#characters`)
- Générateur combinatoire **local, sans IA** : **6 raretés, 16 éléments, 28 races, 62 pouvoirs,
  50 capacités**, personnalités, titres, familiers et armes.
- **Set complet de personnages livré** + génération aléatoire (×1 / ×10 / ×50).
- Cartes de personnage avec **avatar SVG généré** (couleur de rareté), statistiques,
  évolution et **modes de duel**.
- Filtres, recherche, export/import JSON.

### 🎵 Bibliothèque média (`#media`)
- **Plus de 260 ressources** (musiques, effets sonores, ambiances, images) aux **URL directes vérifiées**.
- Lecteur audio intégré (piste unique, file d'attente), **playlists** et **favoris**.
- Import de fichiers locaux et d'URL personnalisées (stockage local).

### 📺 Studio créateur (`#studio`)
- Lanceurs rapides **YouTube Studio** et **TikTok Studio** (ouverture d'un nouvel onglet).
- Console de suivi des commentateurs : attribution d'un personnage, envoi direct vers la roue.
- Raccourcis personnalisés, statistiques et notes.

### 📚 Aide & propositions (`#help`) — **sans IA**
- Guide complet : sections, tutoriels, modèles de règles prêts à l'emploi.
- Générateur combinatoire de **propositions de scénarios, gags et idées de spins**,
  directement copiables et utilisables.

### ⚙️ Réglages (`#settings`)
- Son, apparence (accents, taille, animations réduites), profil créateur.
- Export / import / réinitialisation des données, installation PWA.

---

## 🚀 Démarrage rapide (local)

L'application est 100 % statique : aucun build, aucune dépendance.

```bash
# Depuis la racine du projet, lancez un serveur local :
python3 -m http.server 5500
# puis ouvrez http://localhost:5500
```

> Un serveur local est nécessaire pour le **service worker** (hors-ligne) et les
> **modules ES**. Ouvrir `index.html` en `file://` fonctionne pour tester l'interface,
> mais désactive la mise en cache PWA.

---

## 🌐 Déploiement sur GitHub Pages

Un workflow `GitHub Actions` est fourni : [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

1. Poussez le projet sur votre dépôt GitHub.
2. `Settings → Pages → Build and deployment → Source : GitHub Actions`.
3. À chaque `push` sur `main` (ou `master`), le site est publié automatiquement.

L'application étant statique, elle peut aussi être hébergée gratuitement sur
Netlify, Vercel, Cloudflare Pages, ou tout hébergeur de fichiers statiques.

---

## 📲 Installation comme application

- **Android / Chrome** : menu ⋮ → « Installer l'application ».
- **Ordinateur (Chrome/Edge)** : icône d'installation dans la barre d'adresse.
- **iPhone / iPad (Safari)** : Partager → « Sur l'écran d'accueil ».

Une fois installée, l'application fonctionne **hors-ligne** grâce au service worker.

---

## 🗂️ Structure du projet

```
.
├── index.html                  # Coquille de l'application
├── manifest.webmanifest        # Métadonnées PWA (icônes, raccourcis)
├── sw.js                       # Service worker (cache + hors-ligne)
├── css/
│   └── styles.css              # Thème « Arcade Néon » (variables CSS)
├── assets/icons/               # Icônes SVG + PNG (192/512/180, maskable)
├── js/
│   ├── main.js                 # Routeur SPA + navigation
│   ├── store.js                # État global persistant (localStorage)
│   ├── lib/                    # utils, audio (WebAudio), theme, générateur, lecteur
│   ├── data/                   # taxonomie, manifeste média, contenu d'aide
│   └── views/                  # home, wheel, characters, media, studio, help, settings
└── .github/workflows/deploy.yml
```

---

## 🛠️ Technologies

- **HTML / CSS / JavaScript vanilla** en **ES Modules** — aucun framework, aucun build.
- **PWA** : manifeste + service worker (cache-first local, network-first externe).
- **localStorage** : persistance complète de l'état.
- **SVG dynamique** : rendu de la roue et des avatars.
- **WebAudio API** : effets sonores synthétisés (aucun fichier requis).

---

## 🔒 Sécurité

**N'inscrivez jamais de token ou secret dans le code source.** Si un token GitHub est
exposé (message, commit, fichier), **révoquez-le immédiatement** :
`GitHub → Settings → Developer settings → Personal access tokens`.

---

## 📄 Licence

Projet **gratuit et libre d'utilisation**. Les ressources média référencées appartiennent
à leurs auteurs respectifs et sont utilisées via leurs URL publiques d'origine.
