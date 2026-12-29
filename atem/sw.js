// Atem – Service Worker: App läuft komplett offline
// Bei jeder Änderung V hier und ?v= in index.html gemeinsam hochzählen.
const V = 1;
const PREFIX = 'atem-';
const CACHE = PREFIX + 'v' + V;
const DATEIEN = [
  './', './index.html', './manifest.webmanifest',
  ...['atem.css', 'studien.js', 'methoden.js', 'speicher.js', 'figur.js', 'ton.js', 'player.js', 'app.js'].map((f) => './' + f + '?v=' + V),
  './fonts/familjen-grotesk.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

// Nur eigene alte Caches löschen: GymCoach liegt auf derselben Adresse
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const merken = (res) => {
    if (res.ok) { const kopie = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, kopie)); }
    return res;
  };
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(merken).catch(() => caches.open(CACHE).then((c) => c.match('./index.html'))));
    return;
  }
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request)).then((r) => r || fetch(e.request).then(merken)));
});
