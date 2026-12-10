/* Prueba del modo sin conexión en Chromium (Playwright):  node tools/offline.js
   Carga el juego, espera a que el service worker guarde todos los archivos, corta la red, recarga y comprueba que
   la portada sale y que se puede empezar a fundar una casa. No sustituye a probar la instalación en un dispositivo real. */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const esperar = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const { chromium } = require('playwright');
  const srv = require('./servidor.js').crear(raiz);
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const fallos = [];
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ serviceWorkers: 'allow', viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) fallos.push(`consola ${m.type()}: ${m.text()}`); });
    page.on('pageerror', e => fallos.push('excepción: ' + e.message));
    await page.goto(base + '/index.html');
    await page.waitForSelector('.inicio');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await esperar(500);

    /* ¿Está en caché todo lo que lista sw.js? */
    const swTxt = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8');
    const lista = JSON.parse(swTxt.match(/const ARCHIVOS = (\[.*?\]);/s)[1]);
    const nombreCache = swTxt.match(/const CACHE = '([^']+)'/)[1];
    const enCache = await page.evaluate(async nombre => { const c = await caches.open(nombre); return (await c.keys()).map(r => new URL(r.url).pathname); }, nombreCache);
    const faltan = lista.filter(a => a !== './' && !enCache.some(p => p.endsWith('/' + a)));
    console.log(`caché ${nombreCache}: ${enCache.length} entradas, ${lista.length} esperadas`);
    if (faltan.length) fallos.push('faltan en la caché: ' + faltan.join(', '));
    const caches = await page.evaluate(async () => caches.keys());
    if (caches.length !== 1) fallos.push('debería haber una sola caché y hay: ' + caches.join(', '));

    /* Sin red */
    await ctx.setOffline(true);
    await page.reload();
    await page.waitForSelector('.inicio', { timeout: 8000 });
    console.log('sin conexión: la portada carga');
    await page.click('#i-nueva');
    await page.waitForSelector('.creacion', { timeout: 8000 });
    await page.click('#c-sig'); await page.waitForSelector('.origenes');
    console.log('sin conexión: se puede empezar a fundar una casa');
    await ctx.close();
  } catch (e) { fallos.push('Fallo: ' + e.message); }
  await browser.close(); srv.close();
  console.log(fallos.length ? '\n✗ ' + fallos.length + ' problemas:\n' + fallos.join('\n') : '\n✓ Modo sin conexión correcto (Chromium).');
  process.exit(fallos.length ? 1 : 0);
})();
