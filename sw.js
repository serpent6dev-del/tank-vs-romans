/* Offline play. Pages, scripts and styles come from the network first, so a new version shows at once; pictures and the 3D library come from the cache first. */
const CACHE = 'tvr-2', FILES = ['./', 'game.css', 'manifest.webmanifest', 'lib/three.min.js', ...['version', 'hub', 'battles', 'sim', 'text', 'story', 'faces', 'models', 'world', 'audio', 'splash', 'main'].map((f) => `js/${f}.js`), ...['p1', 'p2', 'p3', 'p4', 'p5', 'zama', 'pydna', 'silarus', 'alesia', 'watling', 'graupius', 'sarmi', 'emesa', 'argent', 'vesuvius', 'f1', 'f2', 'f3', 'f4', 'f5'].map((f) => `art/${f}.webp`), 'art/icon-192.png', 'art/serpent6.webp'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('tvr-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), own = u.origin === location.origin, font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (e.request.method !== 'GET' || (!own && !font)) return;
  const keep = (r) => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); } return r; }, first = font || /\/(art|lib)\//.test(u.pathname), net = () => fetch(e.request).then(keep), cached = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(first ? cached().then((r) => r || net()) : net().catch(() => cached().then((r) => r || caches.match('./'))));
});
