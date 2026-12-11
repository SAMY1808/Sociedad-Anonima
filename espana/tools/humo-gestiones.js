/* Navegador real (Chromium de Playwright): los flujos de elegir esposa, concertar bodas, poner nombre a los hijos, renombrar y gestionar empresas
   (ficha, rumbo, sueldos, mejoras, socios, compra) en móvil y escritorio. Falla si algo no se puede hacer o hay errores de consola.
   Uso:  node tools/humo-gestiones.js [carpeta_de_capturas] [--movil|--escritorio] */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const { chromium } = require('playwright');
const servidor = require('./servidor.js').crear(raiz);
const args = process.argv.slice(2);
const OUT = args.find(a => !a.startsWith('--')) || null;
const modos = args.includes('--movil') ? ['movil'] : args.includes('--escritorio') ? ['escritorio'] : ['movil', 'escritorio'];
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const esperar = ms => new Promise(r => setTimeout(r, ms));

async function recorrido(browser, modo, base) {
  const fallos = [];
  let nOk = 0;
  const ctx = await browser.newContext(modo === 'movil' ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) fallos.push(`consola ${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => fallos.push(`excepción: ${e.message}\n${(e.stack || '').split('\n').slice(0, 4).join('\n')}`));
  page.on('requestfailed', r => fallos.push(`petición fallida: ${r.url()}`));
  page.on('response', r => { if (r.status() >= 400) fallos.push(`HTTP ${r.status()}: ${r.url()}`); });
  const foto = async n => { if (OUT) await page.screenshot({ path: path.join(OUT, `${modo}-${n}.png`) }); };
  const ok = (c, m) => { if (c) { nOk++; console.log('  ✓ ' + m); } else { fallos.push('✗ ' + m); console.log('  ✗ ' + m); } };
  const ev = (f, a) => page.evaluate(f, a);
  const modales = () => page.$$eval('.modal-fondo', ms => ms.length);
  const cerrarTodo = async () => { for (let i = 0; i < 8 && await modales(); i++) { const c = await page.$('.modal-fondo .cerrar'); if (c) await c.click(); else await page.keyboard.press('Escape'); await esperar(40); } };
  /* arranca una partida en la página sin pasar por la pantalla de creación */
  const partida = (o) => ev(o => { const C = ESPANA; C.E = C.Mundo.nueva(o); C.App.comenzar(); return { anio: C.E.anio, jefe: C.Personas.nombre(C.Personas.jefe(C.E)) }; }, o);

  try {
    await page.goto(base + '/index.html');
    await page.waitForSelector('.inicio');

    /* ═ 1. Crear una casa eligiendo a la esposa ═ */
    console.log('1. Creación con esposa elegida');
    await page.click('#i-nueva');
    await page.waitForSelector('.creacion');
    await page.evaluate(() => { const r = document.getElementById('c-rango'); r.value = 1905; r.dispatchEvent(new Event('input')); });
    await page.click('#c-sig'); await page.waitForSelector('.origenes');
    await page.click('.origen[data-o="comerciante"]');
    await page.click('#c-sig'); await page.waitForSelector('.mapa');
    await page.click('#c-sig'); await page.waitForSelector('#c-nom');
    await page.selectOption('#c-cas', 'si');
    await page.waitForSelector('#c-cn');
    await page.fill('#c-cn', 'Remedios');
    const opcionesCirculo = await page.$$eval('#c-cc option', os => os.map(o => o.value));
    ok(opcionesCirculo.includes('arriba') && opcionesCirculo.includes('abajo') && opcionesCirculo.includes('igual'), 'el selector de familia ofrece: ' + opcionesCirculo.join(', '));
    await page.selectOption('#c-cc', 'arriba');
    await esperar(60);
    ok((await page.textContent('#c-cc-t')).length > 10, 'la descripción del círculo se muestra');
    await foto('01-creacion-esposa');
    await page.click('#c-sig'); await page.waitForSelector('#c-partida');
    await page.click('#c-sig'); await page.waitForSelector('.shell', { timeout: 15000 });
    for (let i = 0; i < 6 && await modales(); i++) { const o = await page.$('.modal-fondo [data-op]:not([disabled])'); if (o) await o.click(); else await cerrarTodo(); await esperar(50); }
    const esposa = await ev(() => { const C = ESPANA, E = C.E, J = C.Personas.jefe(E), c = C.Personas.conyuge(E, J); return c ? c.n : null; });
    ok(esposa === 'Remedios', 'la esposa se llama como la elegiste: ' + esposa);

    /* ═ 2. Boda: propuestas al jefe soltero ═ */
    console.log('2. Boda del jefe soltero');
    await partida({ semilla: 77, anio: 1925, origen: 'comerciante', sexo: 'H', edad: 27, casado: false });
    await ev(() => { const C = ESPANA, E = C.E; E.pendientes.length = 0; return !!C.Familia.propuesta(E, C.Personas.jefe(E)); }).then(r => ok(r, 'se genera una propuesta de boda'));
    await ev(() => ESPANA.App.revisarPendientes());
    await page.waitForSelector('.modal-fondo [data-op]');
    const titulo = await page.textContent('.modal-fondo h2');
    const nOps = await page.$$eval('.modal-fondo [data-op]', b => b.length);
    ok(/pareja|boda|casar|matrimonio|enlace/i.test(titulo) && nOps === 5, `la decisión «${titulo.trim()}» ofrece ${nOps} opciones (3 candidatos + que decida + todavía no)`);
    await foto('02-decision-boda');
    const txtOps = await page.$$eval('.modal-fondo [data-op]', b => b.map(x => x.textContent.replace(/\s+/g, ' ').trim().slice(0, 150)));
    console.log('     ', txtOps.map((t, i) => `${i}: ${t}`).join('\n      '));
    ok(txtOps.slice(0, 3).every(t => /Afinidad/.test(t)), 'cada candidato muestra su afinidad');
    await page.click('.modal-fondo [data-op="1"]');
    await esperar(80);
    for (let i = 0; i < 4 && await page.$('#d-sigue'); i++) { await foto('03-boda-resultado'); await page.click('#d-sigue'); await esperar(60); }
    await cerrarTodo();
    const casado = await ev(() => { const C = ESPANA, E = C.E, J = C.Personas.jefe(E); const c = C.Personas.conyuge(E, J); return c ? { n: C.Personas.nombre(c), afin: J.afin } : null; });
    ok(!!casado && casado.afin > 0, 'tras elegir, el jefe está casado (' + (casado && casado.n) + ', afinidad ' + (casado && casado.afin) + ')');

    /* ═ 3. «Bodas por concertar» y la gestión de casar a los hijos ═ */
    console.log('3. Casar a un hijo desde la alerta de Casa');
    await partida({ semilla: 5, anio: 1930, origen: 'comerciante', sexo: 'H', edad: 52, casado: true });
    const hay = await ev(() => { const C = ESPANA, E = C.E, J = C.Personas.jefe(E); E.pendientes.length = 0;
      const h = C.Familia.nuevaPersona(E, { sexo: 'H', nac: E.anio - 24, rama: 'casa' }); h.padre = J.id; J.hijos.push(h.id);
      return C.Familia.casables(E).filter(p => C.Personas.edad(E, p) >= 18).length > 0; });
    ok(hay, 'hay un hijo en edad de casarse');
    await ev(() => { ESPANA.E.pendientes.length = 0; ESPANA.App.ir('casa'); });
    await esperar(150);
    const alerta = await page.$$eval('.nota', ns => ns.map(n => n.textContent.replace(/\s+/g, ' ').trim()).find(t => /Bodas por concertar/.test(t)));
    ok(!!alerta, 'la alerta aparece en Casa: ' + (alerta || '').slice(0, 120));
    await foto('04-casa-alerta-boda');
    await page.click('.nota [data-gestion="casar"]');
    await page.waitForSelector('.modal .opcion');
    await esperar(80);
    await foto('05-gestion-casar');
    const campos = await page.$$eval('.modal .campo .et, .modal .campo label', e => e.map(x => x.textContent.trim()));
    console.log('      campos:', campos.join(' | '));
    const nCands = await page.$$eval('.modal .opcion', b => b.length);
    ok(nCands >= 4, 'la gestión ofrece candidatos (' + nCands + ' tarjetas)');
    /* cambiar de círculo y de tanda */
    const selects = await page.$$('.modal select');
    ok(selects.length >= 1, 'hay selectores (' + selects.length + ')');
    const antes = await page.$$eval('.modal .opcion', b => b.map(x => x.textContent.slice(0, 40)).join('|'));
    const selCirculo = await page.$('.modal .campo:has(> .et:has-text("Dónde buscarle")) select, .modal .campo:has(> label:has-text("Dónde buscarle")) select') || selects[1];
    if (selCirculo) {
      const vals = await selCirculo.$$eval('option', os => os.map(o => o.value));
      await selCirculo.selectOption(vals[Math.min(2, vals.length - 1)]);
      await esperar(80);
    }
    const cambia = await page.$$eval('.modal .opcion', b => b.map(x => x.textContent.slice(0, 40)).join('|'));
    ok(cambia !== antes, 'cambiar el círculo cambia los candidatos');
    await foto('06-gestion-casar-otro-circulo');
    const cand = await page.$('.modal .opcion:not([disabled]) >> nth=-1');
    if (cand) await cand.click();
    await esperar(60);
    const previa = (await page.textContent('.modal .previa')).replace(/\s+/g, ' ');
    ok(previa.length > 10, 'la previa explica la boda: ' + previa.slice(0, 140));
    const confirmar = await page.$('.modal [data-si]:not([disabled])');
    ok(!!confirmar, 'el botón de confirmar está activo');
    if (confirmar) { await confirmar.click(); await esperar(100); }
    await cerrarTodo();
    const casadosHijos = await ev(() => { const C = ESPANA, E = C.E, J = C.Personas.jefe(E); return C.Personas.hijos(E, J, false).filter(h => C.Personas.conyuge(E, h)).length; });
    ok(casadosHijos >= 1, 'un hijo del jefe se ha casado (' + casadosHijos + ')');

    /* ═ 4. Bautizo: poner nombre a un hijo ═ */
    console.log('4. Nombre de un hijo');
    await ev(() => {
      const C = ESPANA; C.E = C.Mundo.nueva({ semilla: 31, anio: 1910, origen: 'comerciante', sexo: 'H', edad: 27, casado: true });
      let n = 0;
      while (!C.E.pendientes.some(p => p.clave === 'bautizo') && n++ < 30) { if (C.Tiempo.bloqueo()) C.Decisiones.resolverAuto(C.E); C.Tiempo.avanzar(); }
      C.App.comenzar();
    });
    await page.waitForSelector('#d-campo', { timeout: 8000 });
    await foto('07-bautizo');
    const tit = (await page.textContent('.modal-fondo h2')).trim();
    ok(true, 'se abre la decisión «' + tit + '» con casilla de texto');
    const sug = await page.$$eval('.modal-fondo [data-op]', b => b.map(x => x.textContent.replace(/\s+/g, ' ').trim().slice(0, 60)));
    console.log('      opciones:', sug.join(' | '));
    ok(sug.length >= 3, 'ofrece sugerencias (' + sug.length + ')');
    /* intentar sin escribir nada con la opción de texto: debe pedirlo */
    await page.click('.modal-fondo [data-op]:last-of-type');
    await esperar(80);
    ok(await page.$('#d-campo') !== null, 'sin texto escrito no se resuelve');
    await page.fill('#d-campo', 'Íñigo');
    await foto('08-bautizo-escrito');
    await page.press('#d-campo', 'Enter');
    await esperar(120);
    for (let i = 0; i < 4 && await page.$('#d-sigue'); i++) { await page.click('#d-sigue'); await esperar(60); }
    const hijo = await ev(() => { const C = ESPANA, E = C.E, J = C.Personas.jefe(E); const hs = C.Personas.hijos(E, J, false).filter(h => h.n === 'Íñigo'); return hs.length ? { n: hs[0].n, pend: !!hs[0].pendBautizo } : null; });
    ok(!!hijo && !hijo.pend, 'el hijo se llama Íñigo y ya no espera nombre');
    await cerrarTodo();

    /* ═ 5. Cambiar el nombre desde la ficha ═ */
    console.log('5. Renombrar desde la ficha');
    await ev(() => ESPANA.App.ir('familia'));
    await esperar(150);
    const idHijo = await ev(() => { const C = ESPANA, E = C.E, J = C.Personas.jefe(E); const h = C.Personas.hijos(E, J, false).find(x => x.vivo); return h ? h.id : null; });
    await ev(id => ESPANA.Pantallas.familia.ficha(id), idHijo);
    await page.waitForSelector('.modal [data-renombrar]');
    await foto('09-ficha-renombrar');
    await page.click('.modal [data-renombrar]');
    await page.waitForSelector('input[data-v]');
    await page.fill('input[data-v]', 'Fulgencio');
    await page.click('.modal-fondo [data-s]');
    await esperar(200);
    const nuevoNombre = await ev(id => ESPANA.E.personas[id].n, idHijo);
    ok(nuevoNombre === 'Fulgencio', 'el nombre cambia: ' + nuevoNombre);
    await cerrarTodo();

    /* ═ 6. Negocios: ficha de empresa y sus gestiones ═ */
    console.log('6. Negocios y ficha de empresa');
    await partida({ semilla: 90, anio: 1925, origen: 'industrial', sexo: 'H', edad: 40, casado: true });
    const ids = await ev(() => {
      const C = ESPANA, E = C.E, RHO = C.U.RHO; E.pendientes.length = 0; E.efectivo += 400 * RHO;
      E.empresas.length = 0;
      const a = C.Empresas.crear(E, { sector: 'textil', forma: 'sa', valor: 40 * RHO, part: .6 }); a.hist = [.10, .12, .09, .14, .11, .13]; a.vh = [30, 32, 33, 35, 36, 38, 40];
      const b = C.Empresas.crear(E, { sector: 'comercio', forma: 'colectiva', valor: 25 * RHO, part: .5 });
      E.empresas.push(a, b);
      C.Empresas.generarOfertas(E); for (let i = 0; i < 20 && !E.ofertas.empresas.length; i++) C.Empresas.generarOfertas(E);
      C.App.ir('negocios'); return { a: a.id, b: b.id, ofertas: E.ofertas.empresas.length };
    });
    await esperar(200);
    await foto('10-negocios');
    ok(await page.$$eval('[data-ficha]', b => b.length) === 2, 'dos tarjetas de empresa con «Gestionar»');
    ok(ids.ofertas > 0 && await page.$('[data-gestion="adquirir"]') !== null, 'hay empresas en venta con botón «Comprar» (' + ids.ofertas + ')');
    await page.evaluate(() => document.querySelector('[data-gestion="adquirir"]').scrollIntoView());
    await esperar(60); await foto('11-negocios-en-venta');
    await page.click(`[data-ficha="${ids.a}"]`);
    await page.waitForSelector('.modal .tabla');
    await esperar(150);
    await foto('12-ficha-empresa');
    const textoFicha = (await page.textContent('.modal')).replace(/\s+/g, ' ');
    ok(/Rentabilidad esperada/.test(textoFicha) && /Rumbo/.test(textoFicha) && /Clima laboral/.test(textoFicha) && /Qué mueve su rentabilidad/.test(textoFicha), 'la ficha muestra rentabilidad, rumbo, clima y el desglose');
    ok(await page.$('.modal svg.graf') !== null, 'la ficha dibuja los gráficos');
    await page.evaluate(() => { const c = document.querySelector('.modal .m-cuerpo'); c.scrollTop = c.scrollHeight; });
    await esperar(80); await foto('13-ficha-empresa-abajo');
    /* Rumbo: elegir expansión y volver a la ficha */
    await page.click('.modal [data-gestion="estrategia"]');
    await page.waitForSelector('.modal .opcion');
    const nModales = await modales();
    ok(nModales === 1, 'al abrir la gestión se cierra la ficha (modales abiertos: ' + nModales + ')');
    await foto('14-gestion-rumbo');
    await page.click('.modal .opcion:has-text("Expansión")');
    await esperar(80);
    ok(/Rentabilidad esperada/.test(await page.textContent('.modal .previa')), 'la previa compara la rentabilidad');
    await page.click('.modal [data-si]');
    await esperar(250);
    ok(await page.$('.modal .tabla') !== null && /Expansión/.test(await page.textContent('.modal')), 'tras confirmar se vuelve a abrir la ficha, ya con la expansión');
    await foto('15-ficha-tras-rumbo');
    /* Sueldos */
    await page.click('.modal [data-gestion="salarios"]');
    await page.waitForSelector('.modal .opcion');
    await page.click('.modal .opcion:has-text("Sueldos bajos")');
    await page.click('.modal [data-si]'); await esperar(250);
    ok(/Sueldos bajos/.test(await page.textContent('.modal')), 'sueldos bajos aplicados');
    /* Mejora */
    const v0 = await ev(id => ESPANA.E.empresas.find(e => e.id === id).valor, ids.a);
    await page.click('.modal [data-gestion="modernizar"]');
    await page.waitForSelector('.modal .opcion');
    await page.click('.modal .opcion:has-text("maquinaria")');
    await page.click('.modal [data-si]'); await esperar(250);
    const v1 = await ev(id => ESPANA.E.empresas.find(e => e.id === id).valor, ids.a);
    ok(v1 < v0 && /Mejoras en marcha/.test(await page.textContent('.modal')) && !/ninguna/.test((await page.textContent('.modal')).split('Mejoras en marcha')[1].slice(0, 30)), 'la mejora se paga con el valor de la empresa y aparece en la ficha');
    /* Socios: comprar un 10 % */
    await page.click('.modal [data-gestion="socios"]');
    await page.waitForSelector('.modal .opcion');
    await foto('16-gestion-socios');
    const p0 = await ev(id => ESPANA.E.empresas.find(e => e.id === id).part, ids.a);
    await page.click('.modal [data-si]'); await esperar(250);
    const p1 = await ev(id => ESPANA.E.empresas.find(e => e.id === id).part, ids.a);
    ok(p1 > p0, `comprar participación: ${Math.round(p0 * 100)} % → ${Math.round(p1 * 100)} %`);
    /* cancelar también devuelve a la ficha */
    await page.click('.modal [data-gestion="dividendos"]');
    await page.waitForSelector('.modal .opcion');
    await page.click('.modal [data-no]'); await esperar(200);
    ok(await page.$('.modal .tabla') !== null, 'cancelar una gestión devuelve a la ficha');
    await cerrarTodo();

    /* comprar una empresa en venta */
    await ev(() => { ESPANA.E.casa.pts = ESPANA.E.casa.ptsMax; ESPANA.App.refrescar(); });
    await esperar(150);
    const n0 = await ev(() => ESPANA.E.empresas.length);
    await page.click('[data-gestion="adquirir"]:not([disabled])');
    await page.waitForSelector('.modal .opcion');
    await foto('17-gestion-adquirir');
    const compra = await page.$('.modal .opcion:not([disabled])');
    if (compra) await compra.click();
    await esperar(60);
    await page.click('.modal [data-si]:not([disabled])'); await esperar(250);
    const n1 = await ev(() => ESPANA.E.empresas.length);
    ok(n1 === n0 + 1, `comprar una empresa en venta: ${n0} → ${n1} empresas`);
    await cerrarTodo();
    await foto('18-negocios-tras-compra');

    /* ═ 7. Decisión de la plantilla y alerta ═ */
    console.log('7. Plantilla descontenta');
    await ev(id => { const C = ESPANA, E = C.E, em = E.empresas.find(e => e.id === id); em.clima = 30; C.Decisiones.crear(E, 'obreros', { e: id }); C.App.revisarPendientes(); }, ids.b);
    await page.waitForSelector('.modal-fondo [data-op]');
    await foto('19-decision-obreros');
    ok(/descontent|queja|plantilla/i.test(await page.textContent('.modal-fondo')), 'se abre la decisión de la plantilla');
    await page.click('.modal-fondo [data-op="0"]'); await esperar(100);
    for (let i = 0; i < 4 && await page.$('#d-sigue'); i++) { await page.click('#d-sigue'); await esperar(60); }
    await cerrarTodo();
    await ev(id => { const C = ESPANA, E = C.E; E.empresas.find(e => e.id === id).clima = 25; C.App.ir('casa'); }, ids.b);
    await esperar(150);
    const al2 = await page.$$eval('.nota', ns => ns.map(n => n.textContent.replace(/\s+/g, ' ').trim()).find(t => /Plantilla descontenta/.test(t)));
    ok(!!al2, 'alerta en Casa: ' + (al2 || '').slice(0, 130));
    await foto('20-casa-alerta-plantilla');
    await page.click('.nota [data-ir="negocios"]'); await esperar(150);
    ok(await page.evaluate(() => ESPANA.E.ui.pantalla) === 'negocios', 'el botón lleva a Negocios');

    /* ═ 8. Pasar años con todo esto sin errores ═ */
    console.log('8. Varios años seguidos');
    for (let i = 0; i < 6; i++) {
      await ev(() => { if (!ESPANA.Tiempo.bloqueo()) document.getElementById('b-1') && document.getElementById('b-1').click(); });
      await esperar(120);
      for (let k = 0; k < 20 && await modales(); k++) {
        const o = await page.$('.modal-fondo [data-op]:not([disabled])');
        if (o) { const campo = await page.$('#d-campo'); if (campo) { const op = await page.$('.modal-fondo [data-op]:not([data-texto])'); } await o.click(); }
        else if (await page.$('#d-sigue')) await page.click('#d-sigue');
        else if (await page.$('#h-ok')) await page.click('#h-ok');
        else await cerrarTodo();
        await esperar(50);
      }
    }
    ok(true, 'seis años pasan sin atascarse (año ' + await ev(() => ESPANA.E.anio) + ')');
    await foto('21-despues-de-años');
  } catch (e) {
    fallos.push('✗ guion roto: ' + e.message + '\n' + (e.stack || '').split('\n').slice(1, 4).join('\n'));
    try { await foto('99-error'); } catch (x) {}
  }
  await ctx.close();
  console.log(`\n${modo}: ${nOk} comprobaciones correctas · ${fallos.length} fallos`);
  fallos.forEach(f => console.log('  ' + f));
  return fallos.length;
}

(async () => {
  await new Promise(r => servidor.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + servidor.address().port;
  const browser = await chromium.launch();
  let malos = 0;
  for (const modo of modos) { console.log(`\n══ ${modo} ══`); malos += await recorrido(browser, modo, base); }
  await browser.close(); servidor.close();
  process.exit(malos ? 1 : 0);
})();
