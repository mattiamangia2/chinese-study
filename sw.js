// Bump VERSION whenever app files change so phones pick up the new version.
const VERSION = 'v10';
// Pictures and stroke data almost never change, so they live in their own cache that survives updates.
// Bump this one only when existing pictures are redrawn.
const ASSETS = 'assets-1';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'write.js', 'families.js', 'lib/hanzi-writer.min.js'];
const DATA = ['data/words.json', 'data/sentences.json', 'data/rules.json', 'data/pictures.json', 'data/families.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.concat(DATA))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== ASSETS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const isData = url.pathname.includes('/data/') && !url.pathname.endsWith('dict.json') && !url.pathname.includes('/strokes/');
  const isAsset = url.pathname.includes('/strokes/') || url.pathname.includes('/img/');
  if (isData) {
    // network first so new words arrive; fall back to cache offline
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
  } else {
    // cache first (dictionary is cached the first time the Add tab opens)
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(isAsset ? ASSETS : VERSION).then(c => c.put(e.request, cp)); } return r; })));
  }
});
