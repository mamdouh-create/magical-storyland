// Offline support: cache the app shell on install, serve cache-first, refresh in background.
const CACHE = 'storyland-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png',
  'js/app.js', 'js/util.js', 'js/audio.js', 'js/progress.js', 'js/castle.js', 'js/parent.js', 'js/studio.js',
  'js/art/characters.js', 'js/art/props.js', 'js/art/backgrounds.js', 'js/engine/player.js', 'js/data/curriculum.js',
  'js/content/index.js', 'js/content/songs.js', 'js/content/ep-princess.js', 'js/content/ep-lulu.js', 'js/content/ep-rainbow.js',
  'js/content/ep-science.js', 'js/content/ep-sing.js', 'js/content/ep-bedtime.js', 'js/content/ep-world.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.url.includes('api.anthropic.com')) return;
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((res) => { if (res.ok && (req.url.startsWith(self.location.origin) || req.url.includes('fonts.g'))) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
