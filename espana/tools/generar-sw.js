/* Genera sw.js (service worker) con la lista de archivos que sale de index.html:  node tools/generar-sw.js [--comprobar]
   El nombre de la caché lleva una huella del contenido de todos los archivos: si cambia cualquiera, el navegador instala
   un service worker nuevo y descarta la caché vieja. Así lo que se juega sin conexión nunca se queda desfasado.
   Con --comprobar no escribe nada: sale con error si sw.js no corresponde a los archivos actuales. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const version = (fs.readFileSync(path.join(raiz, 'js/core/estado.js'), 'utf8').match(/C\.VERSION = '([^']+)'/) || [, '0'])[1];
const archivos = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png']
  .concat([...html.matchAll(/(?:<script src|<link rel="stylesheet" href)="([^"?]+)"/g)].map(m => m[1]));
const falta = archivos.filter(a => a !== './' && !fs.existsSync(path.join(raiz, a)));
if (falta.length) { console.error('Faltan archivos:', falta.join(', ')); process.exit(1); }
const hash = crypto.createHash('sha1');
for (const a of [...new Set(archivos)].filter(a => a !== './').sort()) hash.update(a).update(fs.readFileSync(path.join(raiz, a)));
const huella = hash.digest('hex').slice(0, 8);
const sw = `/* Service worker de Sociedad Anónima: España. Funciona sin conexión (caché primero, red como respaldo).
   Generado por tools/generar-sw.js: no se edita a mano. */
const CACHE = 'sociedad-espana-v${version}-${huella}';
const ARCHIVOS = ${JSON.stringify([...new Set(archivos)])};
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sociedad-espana-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const copia = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return res; }).catch(() => caches.match('index.html'))));
});
`;
const actual = fs.existsSync(path.join(raiz, 'sw.js')) ? fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8') : '';
if (process.argv.includes('--comprobar')) {
  if (actual !== sw) { console.error('sw.js está desfasado: ejecuta  node tools/generar-sw.js'); process.exit(1); }
  console.log('sw.js al día (caché sociedad-espana-v' + version + '-' + huella + ')'); process.exit(0);
}
fs.writeFileSync(path.join(raiz, 'sw.js'), sw);
console.log('sw.js generado:', new Set(archivos).size, 'archivos, caché sociedad-espana-v' + version + '-' + huella);
