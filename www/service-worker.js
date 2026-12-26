// Change ce numéro à chaque modification du site,
// sinon les téléphones gardent l'ancienne version.
const CACHE = 'reste-combien-v2';
const FICHIERS = [
  './', 'index.html', 'style.css', 'calcul.js', 'app.js', 'manifest.json',
  'icons/logo.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];

// À l'installation : on télécharge tout une fois.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

// À l'activation : on supprime les anciennes versions.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// À chaque demande : d'abord le cache, sinon internet.
self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
