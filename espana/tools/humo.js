/* Prueba de humo en un navegador real (Chromium de Playwright):  node tools/humo.js [carpeta_de_capturas] [--movil|--escritorio] [--semilla=N]
   Funda una casa, recorre todas las pantallas, abre gestiones, pasa los años hasta el final atendiendo decisiones y herencias,
   comprueba el guardado y recarga la partida. Falla si hay errores de consola, excepciones o peticiones fallidas. */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const args = process.argv.slice(2);
const capturas = args.find(a => !a.startsWith('--')) || null;
const soloMovil = args.includes('--movil'), soloEscritorio = args.includes('--escritorio');
const semArg = args.find(a => a.startsWith('--semilla='));
const semilla = semArg ? (+semArg.split('=')[1] >>> 0) : Math.floor(Math.random() * 1e9);   // hace reproducible el sorteo de la casa
if (capturas) fs.mkdirSync(capturas, { recursive: true });

const servidor = require('./servidor.js').crear(raiz);

const esperar = ms => new Promise(r => setTimeout(r, ms));

async function recorrido(browser, nombre, ctxOpts, base, fallos) {
  const ctx = await browser.newContext(ctxOpts);
  /* Math.random determinista: con la misma semilla se sortea la misma casa y se repite el recorrido */
  await ctx.addInitScript(s => { let t = s >>> 0; Math.random = () => { t = (t + 0x6D2B79F5) >>> 0; let x = t; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }, semilla);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const log = m => console.log(`[${nombre}] ${m}`);
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) fallos.push(`[${nombre}] consola ${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => fallos.push(`[${nombre}] excepción: ${e.message}\n${(e.stack || '').split('\n').slice(0, 4).join('\n')}`));
  page.on('requestfailed', r => fallos.push(`[${nombre}] petición fallida: ${r.url()} ${r.failure() && r.failure().errorText}`));
  page.on('response', r => { if (r.status() >= 400) fallos.push(`[${nombre}] HTTP ${r.status()}: ${r.url()}`); });
  const foto = async n => { if (capturas) await page.screenshot({ path: path.join(capturas, `${nombre}-${n}.png`), fullPage: false }); };
  const E = () => page.evaluate(() => { const E = ESPANA.E; return E ? { anio: E.anio, fin: E.meta.fin, pend: E.pendientes.length, herencia: !!E.ui.herencia, gen: E.casa.generacion, neto: Math.round(ESPANA.Patrimonio.neto(E)), extinta: E.casa.extinta } : null; });

  /* Atiende lo que haya abierto: decisiones, herencias y avisos. Devuelve cuántos modales cerró. */
  const atender = async () => {
    let n = 0;
    for (let i = 0; i < 40; i++) {
      const hay = await page.$('.modal-fondo'); if (!hay) break;
      if (await page.$('#f-nueva')) break;                                     // pantalla final: no se cierra
      if (await page.$('#d-sigue')) { await page.click('#d-sigue'); n++; await esperar(30); continue; }
      const op = await page.$('.modal-fondo [data-op]:not([disabled])');
      if (op) { await op.click(); n++; await esperar(40); continue; }
      if (await page.$('#h-ok')) { await page.click('#h-ok'); n++; await esperar(40); continue; }
      const cerrar = await page.$('.modal-fondo .cerrar');
      if (cerrar) { await cerrar.click(); n++; await esperar(30); continue; }
      await page.keyboard.press('Escape'); await esperar(30);
    }
    return n;
  };

  log('semilla ' + semilla);
  try {
  await page.goto(base + '/index.html');
  await page.waitForSelector('.inicio');
  await foto('01-titulo');

  /* ── Creación ── */
  await page.click('#i-nueva');
  await page.waitForSelector('.creacion');
  await page.evaluate(() => { const r = document.getElementById('c-rango'); r.value = 1850; r.dispatchEvent(new Event('input')); });
  await foto('02-epoca');
  await page.click('#c-sig');
  await page.waitForSelector('.origenes');
  await page.click('.origen[data-o="comerciante"]');
  await foto('03-origen');
  await page.click('#c-sig');
  await page.waitForSelector('.mapa');
  await page.click('.tile[data-region="CAT"]');
  await page.waitForSelector('.tile.casa[data-region="CAT"]');
  await foto('04-lugar');
  await page.click('#c-sig');
  await page.waitForSelector('#c-nom');
  await page.click('[data-r="prudente"]');
  await foto('05-persona');
  await page.click('#c-sig');
  await page.waitForSelector('#c-partida');
  await foto('06-resumen');
  await page.click('#c-sig');
  await page.waitForSelector('.shell', { timeout: 15000 });
  await atender();
  log('partida creada: ' + JSON.stringify(await E()));
  await foto('07-casa');

  /* ── Todas las pantallas ── */
  for (const p of ['familia', 'patrimonio', 'negocios', 'sucesion', 'mundo', 'cronica', 'partidas', 'casa']) {
    await page.click(`#nav button[data-p="${p}"]`);
    await esperar(120);
    await foto('08-' + p);
  }
  await page.click('#nav button[data-p="familia"]');
  for (const t of ['personas', 'linaje', 'arbol']) { await page.click(`.tabs button[data-t="${t}"]`); await esperar(80); await foto('09-familia-' + t); }
  await page.click('.persona-fila, [data-persona]');                              // ficha de una persona
  await page.waitForSelector('.modal');
  await foto('10-ficha');
  await page.keyboard.press('Escape');
  await page.click('#nav button[data-p="mundo"]');
  for (const m of ['fiscal', 'bienes', 'derecho']) { await page.click(`#m-modo button[data-m="${m}"]`); await esperar(60); }
  await page.click('.tile >> nth=3'); await page.waitForSelector('.modal'); await foto('11-region'); await page.keyboard.press('Escape');

  /* ── Gestiones: abre el formulario de cada una y confirma el modo de vida ── */
  await page.click('#nav button[data-p="casa"]');
  const gestiones = await page.$$eval('[data-gestion]:not([disabled])', bs => bs.map(b => b.dataset.gestion));
  log('gestiones abribles en Casa: ' + gestiones.join(', '));
  await page.click('[data-gestion="tren"]');
  await page.waitForSelector('.modal .opcion');
  await foto('12-gestion-tren');
  await page.click('.modal .opcion >> nth=1');
  await page.click('.modal [data-si]');
  await page.waitForSelector('.modal', { state: 'detached' });
  for (const pantalla of ['familia', 'patrimonio', 'negocios', 'sucesion']) {
    await page.click(`#nav button[data-p="${pantalla}"]`);
    const ids = await page.$$eval('[data-gestion]:not([disabled])', bs => [...new Set(bs.map(b => b.dataset.gestion))]);
    for (const id of ids) {
      const b = await page.$(`[data-gestion="${id}"]:not([disabled])`); if (!b) continue;
      await b.click(); await esperar(50);
      const m = await page.$('.modal');
      if (m) { if (id === 'comprar' || id === 'testamento') await foto('13-gestion-' + id); const cancel = await page.$('.modal [data-no]'); if (cancel) await cancel.click(); else await page.keyboard.press('Escape'); await esperar(30); }
    }
    log(pantalla + ': gestiones probadas ' + ids.join(', '));
  }

  /* ── El simulador de herencia con un testamento de prueba ── */
  await page.click('#nav button[data-p="sucesion"]');
  const haySel = await page.$('#s-suc option:nth-child(2)');
  if (haySel) { const v = await page.$eval('#s-suc option:nth-child(2)', o => o.value); await page.selectOption('#s-suc', v); await esperar(100); await foto('14-simulador'); }

  /* ── Pasar los años hasta el final ── */
  let vueltas = 0, modales = 0, herencias = 0, ultimaGen = 1;
  const t0 = Date.now();
  while (vueltas++ < 120) {
    const s = await E();
    if (s.fin) break;
    if (s.gen > ultimaGen) { herencias += s.gen - ultimaGen; ultimaGen = s.gen; }
    const boton = await page.$('#b-5');
    if (!boton) break;
    await boton.click();
    await esperar(20);
    modales += await atender();
    /* si tras atender sigue habiendo un modal que no es el final, el jugador se ha quedado atascado */
    if (await page.$('.modal-fondo') && !(await page.$('#f-nueva'))) throw new Error('Modal sin salida tras atender (año ' + (await E()).anio + ')');
    if (vueltas === 8) await foto('15-mitad');
  }
  const fin = await E();
  log(`fin del recorrido: ${JSON.stringify(fin)} · ${vueltas} vueltas · ${modales} modales atendidos · ${(Date.now() - t0) / 1000}s`);
  await page.waitForSelector('#f-nueva', { timeout: 8000 });
  await foto('16-final');
  await page.click('#f-ver');
  await page.waitForSelector('.cron-it');
  await foto('17-cronica');
  for (const p of ['casa', 'familia', 'patrimonio', 'sucesion']) { await page.click(`#nav button[data-p="${p}"]`); await esperar(100); await foto('18-final-' + p); }

  /* ── Guardado: la partida está en IndexedDB y se recupera al recargar ── */
  const indice = await page.evaluate(() => JSON.parse(localStorage.getItem('espana:indice') || '[]'));
  log('partidas guardadas: ' + indice.length + (indice[0] ? ` (${indice[0].nombre}, ${indice[0].anio})` : ''));
  if (!indice.length) fallos.push(`[${nombre}] no se guardó ninguna partida`);
  await page.click('#nav button[data-p="partidas"]');
  await page.click('#g-guardar'); await esperar(400);
  await page.reload();
  await page.waitForSelector('#i-cont');
  await foto('19-titulo-con-partida');
  await page.click('#i-cont');
  await page.waitForSelector('.shell', { timeout: 10000 });
  const tras = await E();
  log('tras recargar: ' + JSON.stringify(tras));
  if (!tras || tras.anio !== fin.anio) fallos.push(`[${nombre}] la partida cargada no coincide (${tras && tras.anio} vs ${fin.anio})`);
  } catch (e) {
    /* deja constancia de lo que había en pantalla cuando se atascó */
    const estado = await page.evaluate(() => ({ anio: ESPANA.E && ESPANA.E.anio, modal: [...document.querySelectorAll('.modal')].map(m => m.innerText.slice(0, 600)), botones: [...document.querySelectorAll('.modal button')].map(b => `${b.id || b.className}:${b.disabled ? 'off' : 'on'}:${b.innerText.slice(0, 40)}`) })).catch(() => null);
    log('ATASCADO: ' + JSON.stringify(estado));
    if (capturas) await page.screenshot({ path: path.join(capturas, `${nombre}-FALLO.png`) }).catch(() => {});
    throw e;
  }
  await ctx.close();
}

(async () => {
  const { chromium } = require('playwright');
  await new Promise(r => servidor.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + servidor.address().port;
  const fallos = [];
  /* el service worker debe corresponder a los archivos actuales (si no, quien lo tenga instalado vería la versión vieja) */
  const sw = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'generar-sw.js'), '--comprobar'], { encoding: 'utf8' });
  if (sw.status !== 0) fallos.push('sw.js desfasado: ejecuta  node tools/generar-sw.js');
  const browser = await chromium.launch();
  try {
    if (!soloEscritorio) await recorrido(browser, 'movil', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, base, fallos);
    if (!soloMovil) await recorrido(browser, 'escritorio', { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }, base, fallos);
  } catch (e) { fallos.push('Fallo del recorrido: ' + e.message); console.error(e); }
  await browser.close(); servidor.close();
  const unicos = [...new Set(fallos)];
  console.log(unicos.length ? `\n✗ ${unicos.length} problemas:\n` + unicos.join('\n') : '\n✓ Recorrido completo sin errores de consola ni peticiones fallidas.');
  process.exit(unicos.length ? 1 : 0);
})();
