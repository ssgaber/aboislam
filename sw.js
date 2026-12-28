const CACHE_VERSION = 'v21'; // ارفع الرقم عند كل إصدار جديد
const CACHE = 'diwaniya-' + CACHE_VERSION + '-fdd56da19c';
const SHELL = ["./", "covers/01.webp", "covers/02.webp", "covers/03.webp", "covers/04.webp", "covers/05.webp", "covers/06.webp", "covers/07.webp", "covers/08.webp", "covers/09.webp", "covers/10.webp", "covers/11.webp", "database.json", "fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-400-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-600-normal.woff2", "fonts/noto-naskh-arabic-arabic-wght-normal.woff2", "manifest.json", "privacy.html", "icon-192.png", "icon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('diwaniya-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // يوتيوب والوقفية يمران مباشرة
  if (u.pathname.endsWith('/tv.html')) return; // صفحة التلفزيون مستقلة، فلا تُحفظ مكان الصفحة الرئيسية
  const home = new URL('./', self.registration.scope).pathname, isHome = u.pathname === home || u.pathname === home + 'index.html';
  const key = e.request.mode === 'navigate' && isHome ? './' : e.request; // الصفحات الأخرى مثل privacy.html تُحفظ باسمها، فلا تحل محل الرئيسية
  if (e.request.mode === 'navigate' || u.pathname.endsWith('/database.json')) { // الأحدث أولًا، والمحفوظ عند انقطاع الشبكة
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(key, c))); } return r; }).catch(() => caches.match(key)));
  } else if (u.pathname.includes('/article_images/')) { // صور المقالات كثيرة، فلا تُحفظ عند التثبيت بل حين تُعرض أول مرة
    e.respondWith(caches.match(key).then(r => r || fetch(e.request).then(n => { if (n.ok) { const c = n.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(key, c))); } return n; })));
  } else e.respondWith(caches.match(key).then(r => r || fetch(e.request)));
});
