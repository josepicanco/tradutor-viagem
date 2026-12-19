// Service worker: deixa o app e as frases rápidas funcionando offline.
// Ao mudar qualquer arquivo do app, suba a versão abaixo.
const VERSAO = 'tradutor-v1';
const ARQUIVOS = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'rioplatense.js',
  'frases.js',
  'manifest.json',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Tradução (MyMemory) e outros domínios: sempre pela rede, sem cache.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // App: responde do cache e atualiza em segundo plano.
  e.respondWith(
    caches.open(VERSAO).then(async (cache) => {
      const salvo = await cache.match(e.request, { ignoreSearch: true });
      const daRede = fetch(e.request)
        .then((resp) => { if (resp.ok) cache.put(e.request, resp.clone()); return resp; })
        .catch(() => null);
      if (salvo) { e.waitUntil(daRede); return salvo; }
      const resp = await daRede;
      return resp || (e.request.mode === 'navigate' ? cache.match('index.html') : Response.error());
    })
  );
});
