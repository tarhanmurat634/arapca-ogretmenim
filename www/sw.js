// Çevrimdışı çalışma için önbellek (yalnızca web sürümü; Android uygulaması dosyaları zaten içinde taşır).
// Strateji: önce ağ, ağ yoksa önbellek. Böylece güncellemeler hemen gelir.
// CACHE adı `npm run surum` ile otomatik güncellenir.
const CACHE = 'ao-1.10.3';
const FILES = ['./', './index.html', './css/app.css', './manifest.webmanifest',
<<<<<<< HEAD
  './js/main.js', './js/util.js', './js/state.js', './js/speech.js', './js/views.js', './js/version.js', './js/quiz.js', './js/search.js', './js/course.js', './js/srs.js', './js/rewards.js', './js/fx.js', './js/share.js', './js/reminders.js', './js/notify.js', './js/prayer.js', './js/zekat.js', './js/board.js', './js/ezber.js', './js/tur.js', './js/ceviri.js', './js/harf.js', './js/defter.js', './js/hafiz.js', './js/vendor/adhan.js', './js/vendor/capacitor.js',
=======
  './js/main.js', './js/util.js', './js/state.js', './js/speech.js', './js/views.js', './js/version.js', './js/quiz.js', './js/search.js', './js/course.js', './js/srs.js', './js/rewards.js', './js/fx.js', './js/share.js', './js/reminders.js', './js/notify.js', './js/prayer.js', './js/zekat.js', './js/board.js', './js/ezber.js', './js/tur.js', './js/ceviri.js', './js/harf.js', './js/hafiz.js', './js/vendor/adhan.js', './js/vendor/capacitor.js',
>>>>>>> 09cd75e (Çocuk köşesini ana uygulamadan çıkar)
  './fonts/figtree-latin-400-normal.woff2', './fonts/figtree-latin-600-normal.woff2', './fonts/figtree-latin-800-normal.woff2', './fonts/noto-naskh-arabic-arabic-400-normal.woff2', './fonts/noto-naskh-arabic-arabic-600-normal.woff2', './fonts/noto-naskh-arabic-arabic-700-normal.woff2',
  './data/words.json', './data/letters.json', './data/topics.json', './data/lessons.json', './data/cities.json', './data/rehber/zekat.json', './data/rehber/umre.json', './data/rehber/sureler.json', './data/rehber/dualar.json', './fonts/amiri-quran-arabic-400-normal.woff2',
  './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); return r; }).catch(() => caches.match(e.request)));
});
