// SpinYT — Service Worker (cache applicatif + hors-ligne).
const CACHE = 'spinytt-v3';
const CORE = [
  './', './index.html', './manifest.webmanifest', './css/styles.css',
  './js/main.js', './js/store.js',
  './js/lib/utils.js', './js/lib/audio.js', './js/lib/theme.js',
  './js/lib/character-generator.js', './js/lib/player.js',
  './js/data/taxonomy.js', './js/data/media-manifest.js', './js/data/help-content.js',
  './js/views/home.js', './js/views/wheel.js', './js/views/characters.js',
  './js/views/media.js', './js/views/studio.js', './js/views/help.js', './js/views/settings.js',
  './assets/icons/icon.svg', './assets/icons/icon-192.png', './assets/icons/icon-512.png',
  './assets/icons/icon-180.png', './assets/icons/icon-maskable-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(CORE.map(u => c.add(u).catch(() => {})))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Ressources externes (polices, médias en ligne) : réseau d'abord, cache de secours.
  if (url.origin !== location.origin) {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  // Ressources locales : cache d'abord, réseau en secours.
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
