/* Casa Real, S. A. — service worker (red primero; sin conexión, la última copia guardada) */
const CACHE='casareal-v5g1';
const CORE=[
  './','./index.html','./css/casa.css','./manifest.webmanifest','./icon-192.png','./icon-512.png',
  './js/core/util.js','./data/epocas.js','./data/nombres.js','./data/escenarios.js','./data/mundo.js','./data/parlamento.js',
  './js/sistemas/familia.js','./js/sistemas/casas.js','./js/sistemas/socios.js','./js/sistemas/reino.js','./js/sistemas/patrimonio.js','./js/sistemas/regimen.js','./js/sistemas/parlamento.js',
  './js/sistemas/eventos.js','./js/sistemas/corte.js','./js/sistemas/consejo.js','./js/sistemas/nobleza.js','./js/sistemas/heraldica.js','./js/sistemas/sucesion.js','./js/sistemas/sangre.js','./js/sistemas/rama.js','./js/sistemas/crisis.js','./js/sistemas/exilio.js','./js/sistemas/empresa.js','./js/sistemas/plan.js','./js/sistemas/guerra.js','./js/sistemas/cronica.js','./js/sistemas/gaceta.js','./js/sistemas/guardado.js','./js/sistemas/logros.js',
  './js/sistemas/acciones.js','./js/sistemas/tiempo.js','./js/sistemas/estado.js',
  './data/eventos_nucleo.js','./data/eventos_estado.js','./data/eventos_casa.js','./data/eventos_politica.js','./data/eventos_parlamento.js','./data/eventos_exilio.js','./data/eventos_empresa.js','./data/eventos_reinado2.js','./data/pruebas.js',
  './data/acciones.js','./data/acciones_parlamento.js','./data/acciones_empresa.js','./data/planes.js','./data/guerra.js','./data/corte.js','./data/consejo.js','./data/nobleza.js','./data/heraldica.js','./data/sucesion.js','./data/logros.js',
  './js/ui/ui.js','./js/ui/heraldica.js','./js/ui/graficos.js',
  './js/pantallas/hojas.js','./js/pantallas/parlamento.js','./js/pantallas/empresa.js','./js/pantallas/plan.js','./js/pantallas/guerra.js','./js/pantallas/corte.js','./js/pantallas/consejo.js','./js/pantallas/nobleza.js','./js/pantallas/armas.js','./js/pantallas/sucesion.js','./js/pantallas/memoria.js','./js/pantallas/despacho.js','./js/pantallas/casa.js','./js/pantallas/reino.js','./js/pantallas/entrada.js','./js/app.js'
];

self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>null)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x.startsWith('casareal-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url); if(u.origin!==self.location.origin) return;
  e.respondWith(fetch(r).then(res=>{ if(res&&res.ok&&res.type==='basic'){ const c=res.clone(); caches.open(CACHE).then(x=>x.put(r,c)).catch(()=>{}); } return res; }).catch(()=>caches.match(r).then(x=>x||caches.match('./index.html'))));
});
