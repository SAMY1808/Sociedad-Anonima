/* Empresas: una empresa sin tocar rinde lo de siempre; rumbo, sueldos y clima (huelgas), mejoras, socios, compra de empresas en venta,
   las decisiones de empresa y las partidas guardadas antes de existir estas palancas.
   Uso:  node tools/empresas.js   (sale con código 1 si algo falla) */
const { cargar } = require('./headless.js');
const C = cargar();
const U = C.U, P = C.Personas, Em = C.Empresas, D = C.DATA, RHO = U.RHO;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };
const cerca = (a, b, t) => Math.abs(a - b) <= (t || 1e-9);
C.Tiempo.estricto = true;

const nueva = (semilla, anio, o) => { const E = C.Mundo.nueva(Object.assign({ semilla, anio, origen: 'burgues', sexo: 'H', edad: 45, casado: true }, o || {})); C.E = E; return E; };
const dar = (E, k) => { E.efectivo += k; };
const empresa = (E, o) => { const em = Em.crear(E, Object.assign({ sector: 'textil', forma: 'sa', valor: 40 * RHO, part: .6 }, o)); E.empresas.push(em); return em; };
const gest = (id, E, a) => C.Acciones.get(id).ejecutar(E, a);

/* 1. Sin tocar nada, la rentabilidad es la de siempre */
console.log('1. Una empresa sin tocar rinde lo de siempre');
{
  let n = 0, mal = 0;
  for (const [semilla, anio] of [[3, 1830], [4, 1880], [5, 1935], [6, 1985], [7, 2010]]) {
    const E = nueva(semilla, anio, { origen: 'rico' });
    for (const s of D.sectoresEn(anio).slice(0, 8)) {
      const em = empresa(E, { sector: s.id, valor: Math.max(s.cap * RHO * 1.5, 3 * RHO) });
      Em.normalizar(em); em.gestion = Em.gestionDe(E, em);
      const reg = D.region(em.region), dir = P.jefe(E);
      let m = s.roe * (1 + s.beta * E.mundo.ciclo) * ((reg && reg.voc[s.id]) || 1) * em.gestion;
      m += (E.mundo.shocks && E.mundo.shocks[s.id]) || 0;
      const esc = em.valor / RHO, tope = Math.max(10, s.cap * 40); if (esc > tope) m *= Math.pow(tope / esc, .3);
      const sd = s.vol * .4 * (dir ? P.rasgoMod(dir, 'vol', 1) : 1);
      const f = Em.factores(E, em);
      n++; if (!cerca(f.m, m, 1e-12) || !cerca(f.sd, sd, 1e-12)) { mal++; console.log('    ', s.id, anio, f.m, m, f.sd, sd); }
    }
  }
  ok(mal === 0, `${n} empresas de ${n / 8 | 0}+ épocas: media y variabilidad idénticas a la fórmula anterior`);
  const E = nueva(8, 1900), em = empresa(E);
  ok(em.estr === 'normal' && em.sal === 'justo' && em.clima > 50 && em.clima <= 60 && Array.isArray(em.mejoras) && Array.isArray(em.vh), 'una empresa nueva trae rumbo normal, sueldos de mercado, clima 56–60 y listas vacías');
  ok(Em.payoutReal(E, em) === em.payout, 'sin rumbo especial reparte lo que dice su política');
  ok(Em.rentaBase(E, em) === D.sector(em.sector).roe * ((D.region(em.region) || {voc: {}}).voc[em.sector] || 1), 'rentaBase = sector × región cuando no hay palancas');
}

/* 2. Rumbo */
console.log('2. Rumbo');
{
  const E = nueva(21, 1920, { origen: 'rico' });
  const em = empresa(E); Em.normalizar(em);
  const base = Em.factores(E, em);
  const med = e => Em.factores(E, Object.assign({}, em, { estr: e }));
  const pr = med('prudente'), ex = med('expansion'), xp = med('exprimir');
  const S = Em.ESTRATEGIAS;
  ok(pr.sd / base.sd > S.prudente.vol - 1e-9 && cerca(pr.sd / base.sd, S.prudente.vol, 1e-9) && pr.m < base.m, `prudencia: variabilidad ×${S.prudente.vol} y menos rentabilidad (${U.d1(pr.m * 100)} % frente a ${U.d1(base.m * 100)} %)`);
  ok(cerca(ex.sd / base.sd, S.expansion.vol, 1e-9) && ex.m > base.m, `expansión: variabilidad ×${S.expansion.vol} y más rentabilidad (${U.d1(ex.m * 100)} %)`);
  ok(cerca(xp.sd / base.sd, S.exprimir.vol, 1e-9) && xp.m > base.m, `exprimir: variabilidad ×${S.exprimir.vol} y más rentabilidad (${U.d1(xp.m * 100)} %)`);
  /* con la economía en crisis, la prudencia amortigua y la expansión sufre más */
  const ciclo0 = E.mundo.ciclo; E.mundo.ciclo = -.6;
  const b2 = Em.factores(E, em).m, p2 = med('prudente').m, e2 = med('expansion').m;
  ok((p2 / b2) > (pr.m / base.m) && (e2 / b2) < (ex.m / base.m), 'en una crisis la prudencia pierde menos y la expansión más');
  E.mundo.ciclo = ciclo0;
  em.payout = .8; em.estr = 'expansion'; ok(Em.payoutReal(E, em) === .35, 'expansión limita el reparto al 35 % (tenía 80 %)');
  em.payout = .2; em.estr = 'exprimir'; ok(Em.payoutReal(E, em) === .9, 'exprimir reparte al menos el 90 % (tenía 20 %)');
  em.estr = 'normal'; em.payout = .55; em.efecto = { hasta: E.anio + 1, d: .05, payout: 0, t: 'ERTE' };
  ok(Em.payoutReal(E, em) === 0, 'un ERTE anula el reparto sea cual sea el rumbo');
  em.efecto = null;
  /* gestión */
  const g = C.Acciones.get('estrategia');
  ok(g.campos(E, { empresa: em.id }).length === 2, 'la gestión «estrategia» ofrece empresa y rumbo');
  const o = g.campos(E, { empresa: em.id })[1].opciones;
  ok(o.find(x => x.v === 'normal').off === 'Es el rumbo actual' && !o.find(x => x.v === 'expansion').off, 'el rumbo actual no se puede elegir y los demás sí');
  ok(/Rentabilidad esperada/.test(g.previa(E, { empresa: em.id, estr: 'expansion' })), 'la previa muestra cómo cambia la rentabilidad');
  const r = gest('estrategia', E, { empresa: em.id, estr: 'expansion' });
  ok(r.ok && em.estr === 'expansion' && em.estrDesde === E.anio, 'cambia a expansión: ' + r.msg);
  const r2 = gest('estrategia', E, { empresa: em.id, estr: 'prudente' });
  ok(r2.ok === false, 'no se puede volver a cambiar el mismo año: ' + r2.msg);
  const v0 = (() => { const e2 = empresa(E, { sector: 'comercio', valor: 20 * RHO }); e2.estr = 'exprimir'; e2.efecto = null; return e2; })();
  const val0 = v0.valor; Em.turno(E);
  ok(v0.valor < val0 * (1 + 1) , 'el turno corre sin errores con una empresa exprimida');
}

/* 3. Sueldos, clima y huelgas */
console.log('3. Sueldos y clima');
{
  const E = nueva(31, 1925, { origen: 'rico' });
  const a = empresa(E, { sector: 'textil', nombre: 'Textil bajos' }), b = empresa(E, { sector: 'textil', nombre: 'Textil altos' }), c = empresa(E, { sector: 'textil', nombre: 'Textil justo' });
  a.sal = 'bajos'; b.sal = 'altos';
  ok(Em.climaObjetivo(a) < 40 && Em.climaObjetivo(b) > 70 && Em.climaObjetivo(c) > 50 && Em.climaObjetivo(c) < 60, `climas objetivo: bajos ${Em.climaObjetivo(a)}, altos ${Em.climaObjetivo(b)}, justo ${Em.climaObjetivo(c)} (industria: −4)`);
  const fa = Em.factores(E, Object.assign({}, a, { clima: 60 })).m, fb = Em.factores(E, Object.assign({}, b, { clima: 60 })).m, fc = Em.factores(E, Object.assign({}, c, { clima: 60 })).m;
  ok(fa > fc && fc > fb, `a clima igual: bajos ${U.d1(fa * 100)} % > justo ${U.d1(fc * 100)} % > altos ${U.d1(fb * 100)} %`);
  ok(Em.climaRoe(20) < 0 && Em.climaRoe(55) === 0 && Em.climaRoe(95) > 0, 'el clima solo cuenta cuando es muy malo (resta) o muy bueno (suma un poco)');
  /* 25 años en 6 casas distintas: contamos huelgas por política de sueldos */
  const huelgas = { bajos: 0, justo: 0, altos: 0 }, climaFin = { bajos: [], justo: [], altos: [] };
  for (let s = 0; s < 6; s++) {
    const Ei = nueva(31 + s, 1925, { origen: 'rico' });
    const ems = { bajos: empresa(Ei, { sector: 'textil', nombre: 'Textil bajos' }), altos: empresa(Ei, { sector: 'textil', nombre: 'Textil altos' }), justo: empresa(Ei, { sector: 'textil', nombre: 'Textil justo' }) };
    ems.bajos.sal = 'bajos'; ems.altos.sal = 'altos';
    for (let i = 0; i < 25; i++) {
      if (C.Tiempo.bloqueo()) C.Decisiones.resolverAuto(Ei);
      if (Ei.meta.fin) break;
      const n0 = Ei.cronica.length;
      C.Tiempo.avanzar();
      for (const x of Ei.cronica.slice(n0)) {
        if (!/^Huelga en «/.test(x.t)) continue;
        if (x.t.includes('Textil bajos')) huelgas.bajos++; else if (x.t.includes('Textil altos')) huelgas.altos++; else if (x.t.includes('Textil justo')) huelgas.justo++;
      }
      for (const k of Object.keys(ems)) if (Ei.empresas.includes(ems[k]) && !(ems[k].clima >= 0 && ems[k].clima <= 100)) ok(false, 'clima fuera de rango en ' + ems[k].nombre);
    }
    for (const k of Object.keys(ems)) if (Ei.empresas.includes(ems[k])) climaFin[k].push(ems[k].clima);
  }
  const media = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
  console.log(`    huelgas en 6 casas × 25 años · bajos ${huelgas.bajos} · justo ${huelgas.justo} · altos ${huelgas.altos} · clima medio al final: bajos ${Math.round(media(climaFin.bajos))} · justo ${Math.round(media(climaFin.justo))} · altos ${Math.round(media(climaFin.altos))}`);
  ok(huelgas.bajos > huelgas.altos && huelgas.bajos >= huelgas.justo, 'con sueldos bajos hay más huelgas que con sueldos generosos');
  ok(media(climaFin.bajos) < media(climaFin.justo) && media(climaFin.justo) < media(climaFin.altos), 'y el clima queda ordenado: bajos < justo < altos');
  /* gestión */
  const g = C.Acciones.get('salarios');
  const E2 = nueva(32, 1925, { origen: 'rico' }); const e2 = empresa(E2);
  const r = gest('salarios', E2, { empresa: e2.id, sal: 'altos' });
  ok(r.ok && e2.sal === 'altos', 'la gestión «salarios» cambia la política: ' + r.msg);
  ok(/empleados/.test(g.previa(E2, { empresa: e2.id, sal: 'bajos' })), 'la previa cuenta empleados y clima: ' + g.previa(E2, { empresa: e2.id, sal: 'bajos' }).replace(/<[^>]+>/g, ''));
  ok(Em.plantilla(E2, e2) > 0, 'plantilla ≈ ' + Em.plantilla(E2, e2));
  /* antes de 1855 no hay huelgas endógenas */
  const E3 = nueva(33, 1830, { origen: 'rico' }); const e3 = empresa(E3, { sector: 'textil', forma: 'colectiva' }); e3.sal = 'bajos';
  let h = 0;
  for (let i = 0; i < 20 && E3.anio < 1850; i++) { if (C.Tiempo.bloqueo()) C.Decisiones.resolverAuto(E3); if (E3.meta.fin) break; const n0 = E3.cronica.length; C.Tiempo.avanzar(); h += E3.cronica.slice(n0).filter(x => /^Huelga en «/.test(x.t)).length; }
  ok(h === 0, 'antes de 1855 no hay huelgas por sueldos bajos (' + h + ')');
}

/* 4. Mejoras */
console.log('4. Mejoras');
{
  const E = nueva(41, 1930, { origen: 'rico' });
  const em = empresa(E, { sector: 'siderurgia', valor: 60 * RHO, part: 1 }); Em.normalizar(em);
  const g = C.Acciones.get('modernizar');
  const campos = g.campos(E, { empresa: em.id });
  ok(campos.length === 2 && campos[1].opciones.length === 3, 'tres proyectos posibles');
  const m0 = Em.factores(E, em).m, v0 = em.valor, coste = Em.costeMejora(em, Em.MEJORAS.maquinaria);
  const r = gest('modernizar', E, { empresa: em.id, proyecto: 'maquinaria' });
  ok(r.ok && cerca(em.valor, v0 - coste, 1e-6), 'paga la empresa: valor −' + U.din(coste) + ' (' + r.msg + ')');
  const m1 = Em.factores(E, em).m;
  ok(cerca(m1 - m0, Em.efectoMejora(Object.assign({}, em, { valor: v0 }), Em.MEJORAS.maquinaria), 1e-9), `suma ${U.d1((m1 - m0) * 100)} puntos de rentabilidad`);
  ok(Em.factores(E, em).lista.some(x => x.id === 'mej'), 'aparece en el desglose');
  ok(gest('modernizar', E, { empresa: em.id, proyecto: 'maquinaria' }).ok === false, 'no se repite el mismo proyecto mientras dura');
  ok(g.campos(E, { empresa: em.id })[1].opciones.find(o => o.v === 'maquinaria').off, 'y aparece desactivado en la gestión');
  const r2 = gest('modernizar', E, { empresa: em.id, proyecto: 'formacion' });
  ok(r2.ok && em.clima > Em.climaBase(D.sector(em.sector)), 'la formación mejora el clima (' + Math.round(em.clima) + ')');
  /* caduca */
  const hasta = em.mejoras.find(x => x.id === 'maquinaria').hasta;
  em.valor = 200 * RHO; // que la quiebra no interfiera
  let n = 0; while (E.anio < hasta + 1 && n++ < 12) { if (C.Tiempo.bloqueo()) C.Decisiones.resolverAuto(E); if (E.meta.fin) break; C.Tiempo.avanzar(); }
  ok(!em.mejoras.some(x => x.id === 'maquinaria'), 'la mejora caduca a los ' + Em.MEJORAS.maquinaria.anios + ' años');
  /* empresa sin reservas */
  const pobre = empresa(E, { valor: 5 * RHO }); pobre.cap0 = 100 * RHO;
  ok(gest('modernizar', E, { empresa: pobre.id, proyecto: 'mercado' }).ok === false, 'una empresa sin reservas no puede financiar mejoras');
}

/* 5. Socios */
console.log('5. Socios');
{
  const E = nueva(51, 1925, { origen: 'rico' }); dar(E, 500 * RHO);
  const em = empresa(E, { sector: 'comercio', forma: 'sa', valor: 80 * RHO, part: .6 }); em.compra = { anio: 1900, precio: 30 * RHO };
  const g = C.Acciones.get('socios');
  ok(g.disponible(E) === true, 'hay empresas con socios');
  const campos = g.campos(E, { empresa: em.id, op: 'comprar' });
  ok(campos.length === 3 && campos[2].max === 40, 'puedes comprar hasta el 40 % que tienen los socios');
  const liq0 = C.Patrimonio.liquidez(E);
  const r = gest('socios', E, { empresa: em.id, op: 'comprar', pct: 10 });
  ok(r.ok && cerca(em.part, .7, 1e-9), 'compras un 10 %: ahora tienes ' + U.pct(em.part) + ' — ' + r.msg);
  ok(C.Patrimonio.liquidez(E) < liq0 - 6 * RHO, 'y pagas ≈ ' + U.din(liq0 - C.Patrimonio.liquidez(E)));
  ok(em.compra.precio > 30 * RHO, 'el precio de compra (base de la plusvalía) sube');
  const liq1 = C.Patrimonio.liquidez(E), p1 = em.part;
  const r2 = gest('socios', E, { empresa: em.id, op: 'vender', pct: 20 });
  ok(r2.ok && cerca(em.part, p1 - .2, 1e-9) && C.Patrimonio.liquidez(E) > liq1, 'vendes un 20 %: te quedas con ' + U.pct(em.part) + ' y cobras ' + U.din(C.Patrimonio.liquidez(E) - liq1) + ' (' + r2.msg + ')');
  ok(gest('socios', E, { empresa: em.id, op: 'vender', pct: 90 }).ok === false, 'no puedes venderlo casi todo');
  ok(gest('socios', E, { empresa: em.id, op: 'comprar', pct: 90 }).ok === false, 'ni comprar más de lo que tienen los socios');
  em.mantener = { hasta: E.anio + 3, ahorro: 1 * RHO };
  ok(gest('socios', E, { empresa: em.id, op: 'vender', pct: 5 }).ok === false, 'con compromiso familiar vigente no se puede vender parte');
  ok(g.campos(E, { empresa: em.id, op: 'vender' })[1].opciones.find(o => o.v === 'vender').off, 'y la opción aparece desactivada');
  em.mantener = null;
  const aut = empresa(E, { sector: 'comercio', forma: 'autonomo', valor: 10 * RHO, part: 1 });
  ok(gest('socios', E, { empresa: aut.id, op: 'comprar', pct: 5 }).ok === false, 'el negocio individual no admite socios');
  ok(/Pagarías/.test(g.previa(E, { empresa: em.id, op: 'comprar', pct: 10 })) && /Cobrarías/.test(g.previa(E, { empresa: em.id, op: 'vender', pct: 10 })), 'la previa explica la operación');
}

/* 6. Comprar empresas */
console.log('6. Comprar empresas');
{
  let hay = 0, total = 0, ocasion = 0, a = 0;
  for (let s = 60; s < 100; s++) {
    const E = nueva(s, [1830, 1880, 1930, 1980, 2015][s % 5], { origen: 'rico' });
    for (let i = 0; i < 6; i++) { Em.generarOfertas(E); total++; if (E.ofertas.empresas.length) hay++; for (const o of E.ofertas.empresas) { if (o.ocasion) ocasion++; a++;
      if (!(o.precio > 0 && o.valor > 0 && o.part > 0 && o.part <= 1 && D.sector(o.sector) && D.forma(o.forma) && D.region(o.region) && o.nombre && o.motivo)) ok(false, 'oferta mal formada ' + JSON.stringify(o)); } }
  }
  ok(hay > total * .5 && hay < total, `salen ofertas en ${U.pct(hay / total)} de los años (${a} ofertas, ${ocasion} de ocasión = ${U.pct(ocasion / Math.max(1, a))})`);
  const E = nueva(70, 1935, { origen: 'rico' }); dar(E, 800 * RHO);
  let o = null; for (let i = 0; i < 40 && !o; i++) { Em.generarOfertas(E); o = E.ofertas.empresas.find(x => x.precio < C.Patrimonio.liquidez(E) * .8); }
  ok(!!o, 'hay una oferta asequible: ' + (o && `${o.nombre} (${U.din(o.precio)})`));
  if (o) {
    const g = C.Acciones.get('adquirir'), n0 = E.empresas.length, liq0 = C.Patrimonio.liquidez(E), nOf = E.ofertas.empresas.length;
    ok(g.disponible(E) === true && g.campos(E, {}).length === 2, 'la gestión lista las ofertas');
    ok(/Pagarás/.test(g.previa(E, { oferta: o.oid })), 'la previa explica el precio');
    const r = gest('adquirir', E, { oferta: o.oid, director: '' });
    ok(r.ok && E.empresas.length === n0 + 1 && E.ofertas.empresas.length === nOf - 1, 'compras la empresa y deja de estar en venta: ' + r.msg);
    const em = E.empresas[E.empresas.length - 1];
    ok(em.nombre === o.nombre && cerca(em.part, o.part) && cerca(em.valor, o.valor, 1e-6) && em.compra.precio === o.precio, 'trae el nombre, la parte y el precio de compra de la oferta');
    ok(liq0 - C.Patrimonio.liquidez(E) >= o.precio, 'pagas el precio más gastos');
    ok(gest('adquirir', E, { oferta: o.oid }).ok === false, 'no se puede comprar dos veces');
    if (o.ocasion) ok(em.efecto && em.efecto.d < 0, 'una ocasión arranca con un par de años flojos');
  }
  /* sin liquidez */
  const E2 = nueva(71, 1935, { origen: 'pobre' }); E2.efectivo = 0; E2.cartera.deuda = 0; E2.cartera.bolsa = 0; E2.cartera.ext = 0;
  Em.generarOfertas(E2);
  if (E2.ofertas.empresas[0]) ok(gest('adquirir', E2, { oferta: E2.ofertas.empresas[0].oid }).ok === false, 'sin dinero no se compra');
}

/* 7. Decisiones */
console.log('7. Decisiones');
{
  for (const clave of ['obreros', 'socio_vende', 'oferta_compra']) {
    let abiertas = 0, resueltas = 0, rotas = 0;
    for (let semilla = 80; semilla < 86; semilla++) {
      const E0 = nueva(semilla, [1860, 1920, 1975][semilla % 3], { origen: 'rico' });
      dar(E0, 400 * RHO);
      const em = empresa(E0, { sector: clave === 'obreros' ? 'textil' : 'comercio', forma: 'sa', valor: 50 * RHO, part: .6 });
      em.clima = 30; em.ultimo = { r: D.sector(em.sector).roe * 1.5, ben: 1, div: 1 };
      const ctx = clave === 'obreros' ? { e: em.id } : clave === 'socio_vende' ? { e: em.id, d: .15 } : { e: em.id, k: 1.2 };
      const ref = C.Decisiones.crear(E0, clave, ctx);
      const p0 = E0.pendientes.find(p => p.clave === clave); abiertas++;
      const n = C.Decisiones.vivas(E0, p0).length;
      for (let i = 0; i < n; i++) {
        const E = JSON.parse(JSON.stringify(E0)); C.E = E;
        const p = E.pendientes.find(q => q.clave === clave);
        try {
          const r = C.Decisiones.resolver(E, p.id, i);
          if (r === false || r === null) continue;
          resueltas++;
          const fin = r && r.ok === false;
          for (let k = 0; k < 2; k++) { if (C.Tiempo.bloqueo()) C.Decisiones.resolverAuto(E); if (E.meta.fin) break; C.Tiempo.avanzar(); }
          for (const x of E.empresas) if (!(isFinite(x.valor) && x.clima >= 0 && x.clima <= 100 && x.part > 0 && x.part <= 1.0000001)) { rotas++; console.log('    rota', clave, i, x.nombre, x.valor, x.clima, x.part); }
        } catch (err) { rotas++; console.log('    excepción', clave, i, err.stack.split('\n').slice(0, 3).join(' | ')); }
      }
      C.E = E0;
    }
    ok(rotas === 0 && resueltas > 0, `«${clave}»: ${abiertas} abiertas, ${resueltas} opciones resueltas, ${rotas} fallos`);
  }
  /* efectos concretos */
  const E = nueva(90, 1920, { origen: 'rico' }); dar(E, 300 * RHO);
  const em = empresa(E, { sector: 'textil', valor: 50 * RHO }); em.clima = 30; em.sal = 'justo';
  C.Decisiones.crear(E, 'obreros', { e: em.id });
  let p = E.pendientes.find(q => q.clave === 'obreros');
  const v0 = em.valor; C.Decisiones.resolver(E, p.id, 0);
  ok(em.clima >= 44 && em.valor < v0, 'negociar: el clima sube a ' + Math.round(em.clima) + ' y la empresa gasta ' + U.din(v0 - em.valor));
  C.Decisiones.crear(E, 'obreros', { e: em.id }); p = E.pendientes.find(q => q.clave === 'obreros');
  C.Decisiones.resolver(E, p.id, 1);
  ok(em.sal === 'altos', 'subir sueldos: pasa a «' + em.sal + '»');
  em.part = .6; C.Decisiones.crear(E, 'socio_vende', { e: em.id, d: .15 }); p = E.pendientes.find(q => q.clave === 'socio_vende');
  const liq = C.Patrimonio.liquidez(E); C.Decisiones.resolver(E, p.id, 0);
  ok(cerca(em.part, .75, 1e-9) && C.Patrimonio.liquidez(E) < liq, 'tanteo: compras el 15 % (' + U.pct(em.part) + ')');
  C.Decisiones.crear(E, 'oferta_compra', { e: em.id, k: 1.25 }); p = E.pendientes.find(q => q.clave === 'oferta_compra');
  const n0 = E.empresas.length; C.Decisiones.resolver(E, p.id, 0);
  ok(E.empresas.length === n0 - 1, 'aceptar la oferta: vendes la empresa');
  /* desaparece la empresa mientras la decisión está abierta */
  const em2 = empresa(E, { valor: 30 * RHO }); C.Decisiones.crear(E, 'obreros', { e: em2.id });
  E.empresas.splice(E.empresas.indexOf(em2), 1); p = E.pendientes.find(q => q.clave === 'obreros');
  let rr; try { rr = C.Decisiones.resolver(E, p.id, 0); } catch (err) { rr = err; }
  ok(!(rr instanceof Error), 'si la empresa ya no existe, resolver no falla');
}

/* 8. Partidas antiguas */
console.log('8. Partidas antiguas');
{
  const E = nueva(95, 1950, { origen: 'rico' }); const em = empresa(E);
  const viejo = JSON.parse(JSON.stringify(E));
  for (const x of viejo.empresas) { delete x.estr; delete x.sal; delete x.clima; delete x.mejoras; delete x.vh; delete x.estrDesde; }
  delete viejo.ofertas.empresas;
  const mig = C.Estado.migrar(viejo);
  ok(mig.empresas.every(x => x.estr === 'normal' && x.sal === 'justo' && x.clima >= 50 && x.clima <= 60 && Array.isArray(x.mejoras) && Array.isArray(x.vh)), 'las empresas viejas reciben rumbo, sueldos, clima y listas');
  ok(Array.isArray(mig.ofertas.empresas), 'y las ofertas de empresas');
  C.E = mig; C.Tiempo.avanzar();
  ok(mig.empresas.every(x => isFinite(x.valor) && x.vh.length >= 1), 'la partida antigua sigue jugándose');
}

console.log(fallos ? `\n✗ ${fallos} fallos` : '\nTodo bien');
process.exit(fallos ? 1 : 0);
