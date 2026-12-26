// Offline support: cache the app shell on install, serve cache-first, refresh in background.
const CACHE = 'storyland-v7';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png',
  'js/app.js', 'js/util.js', 'js/audio.js', 'js/progress.js', 'js/castle.js', 'js/parent.js', 'js/studio.js', 'js/videos.js',
  'js/video-picks.js', 'js/art/characters.js',
  'js/art/props.js', 'js/art/backgrounds.js', 'js/engine/player.js', 'js/data/curriculum.js', 'js/content/index.js', 'js/content/songs.js',
  'js/content/ep-princess.js', 'js/content/ep-lulu.js', 'js/content/ep-rainbow.js', 'js/content/ep-science.js', 'js/content/ep-sing.js',
  'js/content/ep-bedtime.js', 'js/content/ep-world.js', 'js/play/art/animals.js', 'js/play/art/extra.js', 'js/play/art/food.js',
  'js/play/art/house.js', 'js/play/art/math.js', 'js/play/art/pets.js', 'js/play/art/wardrobe.js', 'js/play/art/words.js', 'js/play/catalog.js',
  'js/play/games/animal-sounds.js', 'js/play/games/bridge-ten.js', 'js/play/games/butterfly-count.js', 'js/play/games/color-sort.js',
  'js/play/games/compare-numbers.js', 'js/play/games/cupcake-subtract.js', 'js/play/games/daily-routine.js', 'js/play/games/habitats.js',
  'js/play/games/hidden-objects.js', 'js/play/games/jigsaw.js', 'js/play/games/letter-catcher.js', 'js/play/games/light-shadow.js',
  'js/play/games/magic-clock.js', 'js/play/games/memory-cards.js', 'js/play/games/ocean-explorer.js', 'js/play/games/phonics-bubbles.js',
  'js/play/games/picture-word.js', 'js/play/games/plant-grow.js', 'js/play/games/rainbow-pattern.js', 'js/play/games/rhyme-frogs.js',
  'js/play/games/rhythm.js', 'js/play/games/sentence.js', 'js/play/games/shape-match.js', 'js/play/games/shopping.js',
  'js/play/games/sound-boxes.js', 'js/play/games/spelling.js', 'js/play/games/story-sequence.js', 'js/play/games/tens-ones.js',
  'js/play/games/tracing.js', 'js/play/games/unicorn-add.js', 'js/play/games/word-train.js', 'js/play/journey.js', 'js/play/kit.js',
  'js/play/places/art.js', 'js/play/places/bakery.js', 'js/play/places/dance.js', 'js/play/places/dollhouse.js', 'js/play/places/dressup.js',
  'js/play/places/market.js', 'js/play/places/pets.js', 'js/play/places/treasure.js', 'js/play/playground.js'];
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
