// Собирает sw.js со списком файлов: запускать после любого изменения сайта, npm run build
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const files = ['index.html', 'manifest.webmanifest', ...['css', 'js', 'fonts', 'img', 'img/hero', 'img/ex'].flatMap(d => readdirSync(root + d, { withFileTypes: true }).filter(f => f.isFile() && !/\.(txt|md)$/.test(f.name)).map(f => d + '/' + f.name))].sort();
const h = createHash('sha256'); for (const f of files) h.update(f).update(readFileSync(root + f));
export const source = `// Создан tools/build-sw.mjs, руками не менять
const CACHE = 'voshozhdenie-${h.digest('hex').slice(0, 12)}';
const FILES = ${JSON.stringify(['./', ...files])};
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('voshozhdenie-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
`;
if (process.argv[1].endsWith('build-sw.mjs')) writeFileSync(root + 'sw.js', source);
