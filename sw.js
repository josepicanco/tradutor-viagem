// Service worker: deixa o app e as frases rápidas funcionando offline.
// Ao mudar qualquer arquivo do app, suba a versão abaixo.
const VERSAO = 'tradutor-v4';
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
  // App: busca a versão nova primeiro (até 3 s); sem rede, usa a guardada.
  e.respondWith(
    caches.open(VERSAO).then(async (cache) => {
      try {
        const resp = await Promise.race([
          fetch(e.request, { cache: 'no-cache' }),
          new Promise((_, falha) => setTimeout(() => falha(new Error('lento')), 3000))
        ]);
        if (resp && resp.ok) { cache.put(e.request, resp.clone()); return resp; }
        throw new Error('http');
      } catch (err) {
        const salvo = await cache.match(e.request, { ignoreSearch: true });
        if (salvo) return salvo;
        if (e.request.mode === 'navigate') return cache.match('index.html');
        return Response.error();
      }
    })
  );
});
