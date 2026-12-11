/* Prueba cada decisión (históricas y de sucesos) con cada una de sus opciones, en casas de todos los orígenes:  node tools/decisiones.js [semillas=3] [clave]
   Comprueba que ninguna opción lanza una excepción, que tras resolverla las cuentas siguen cuadrando (invariantes), que la partida
   se puede seguir jugando dos años más y enseña cuánto mueve cada opción el patrimonio neto de la casa. También ejecuta los sucesos directos. */
const { cargar } = require('./headless.js');
const { invariantes } = require('./prueba.js');

const C = cargar();
const U = C.U, RHO = U.RHO, Pat = C.Patrimonio, F = C.Familia, P = C.Personas;
const semillas = +process.argv[2] || 3, solo = process.argv[3];
const origenes = C.DATA.origenes.map(o => o.id);
const clon = E => JSON.parse(JSON.stringify(E));
const neto = E => Pat.neto(E) / RHO;
const mediana = a => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const finca = (E, sub, v) => Pat.anadirBien(E, Pat.crearBien(E, sub, { base: v * RHO / (E.mundo.idx.tierra || 1), uso: 'arriendo' }));
const piso = (E, v) => Pat.anadirBien(E, Pat.crearBien(E, 'piso', { base: v * RHO / (E.mundo.idx.inmueble || 1), uso: 'alquilada' }));

/* Escenarios preparados para decisiones históricas: sin ellos casi ninguna casa generada tiene a la vez deudas, viñedos, latifundios o empresas catalanas */
const PREPARA = {
  reformaagraria: E => { finca(E, 'cortijo', 120); finca(E, 'dehesa', 60); },
  filoxera: E => { finca(E, 'vina', 30); finca(E, 'vina', 30); E.efectivo += 8 * RHO; },
  crisis2008: E => {
    const b = E.bienes.find(x => x.id !== E.casa.vivienda) || piso(E, 20);
    const p = Math.max(5, neto(E) * .3) * RHO;
    E.efectivo = 0; E.cartera.deuda = E.cartera.bolsa = E.cartera.ext = 0;       // lo prestado se ha ido en comprar inmuebles: hay deuda y no hay liquidez
    Pat.anadirDeuda(E, { tipo: 'hipoteca', bien: b.id, principal: p, plazo: 15, tasa: .04, n: 'Hipoteca de prueba' });
    Pat.anadirDeuda(E, { tipo: 'prestamo', principal: p / 3, plazo: 6, tasa: .06, n: 'Préstamo de prueba' });
    for (let i = 0; i < 3; i++) piso(E, p * 4 / 9 / RHO);
  },
  cataluna: E => { E.empresas.push(C.Empresas.crear(E, { sector: 'textil', forma: 'sa', region: 'CAT', ciudad: 'barcelona', valor: 40 * RHO, part: .8 })); },
  covid: E => { E.empresas.push(C.Empresas.crear(E, { sector: 'hosteleria', forma: 'srl', valor: 10 * RHO, part: 1 })); },
  burbuja: E => { for (let i = 0; i < 3; i++) piso(E, 10); E.efectivo += 15 * RHO; }
};
/* Lo que hay que darle a una casa para que se cumpla la condición de cada suceso */
const PREP_EV = {
  divorcio: E => { const J = P.jefe(E); J.boda = E.anio - 6; },
  pleito: E => { finca(E, 'cereal', 30); },
  amor_desigual: E => { const J = P.jefe(E), h = F.nuevaPersona(E, { sexo: 'H', nac: E.anio - 24, rama: 'casa' }); h.padre = J.id; J.hijos.push(h.id); },
  cargo: E => { E.casa.influencia = 60; },
  oportunidad: E => { E.efectivo += 10 * RHO; },
  expropiacion: E => { finca(E, 'cereal', 30); },
  apuros: E => { const e = C.Empresas.crear(E, { sector: 'comercio', forma: 'colectiva', valor: 20 * RHO, part: 1 }); e.ultimo = { r: -.12, ben: -1, div: 0 }; E.empresas.push(e); },
  pariente_pobre: E => { E.efectivo += 30 * RHO; }
};
const CASADO = { divorcio: true };
const ANIOS_EV = { divorcio: [1935, 1985, 2012], expropiacion: [1860, 1955, 1995], hijo_natural: [1830, 1900, 1960, 2000] };

let excepciones = 0, fallos = 0, resueltas = 0, cerradas = 0, abiertas = 0;

/* Resuelve cada opción de la decisión pendiente en una copia de E0 */
function probar(E0, clave, etiqueta, filas) {
  const pend = E0.pendientes.find(p => p.clave === clave);
  if (!pend) return false;
  abiertas++;
  const n = pend.opciones.length, n0 = neto(E0);
  for (let k = 0; k < n; k++) {
    const E = clon(E0); C.E = E;
    const f = filas[k] = filas[k] || { t: pend.opciones[k].t, ok: 0, cerrada: 0, d: [] };
    try {
      const r = C.Decisiones.resolver(E, pend.id, k);
      if (!r.ok) { f.cerrada++; cerradas++; continue; }
      resueltas++; f.ok++;
      f.d.push(neto(E) / Math.max(n0, .01) - 1);
      fallos += invariantes(C, E, `${etiqueta} opción ${k}`);
      if (E.pendientes.some(p => p.id === pend.id)) { fallos++; console.log(`  ✗ ${etiqueta}/${k}: la decisión sigue pendiente tras resolverla`); }
      C.Tiempo.estricto = true;
      for (let a = 0; a < 2 && !C.Tiempo.bloqueo(); a++) { C.Tiempo.avanzar(); C.Decisiones.resolverAuto(E); fallos += invariantes(C, E, `${etiqueta} opción ${k} +${a + 1}`); }
    } catch (e) { excepciones++; console.log(`✗ ${etiqueta} opción ${k}: ${e.message}\n${(e.stack || '').split('\n').slice(1, 4).join('\n')}`); }
  }
  return true;
}
const imprimir = (clave, anios, filas) => {
  console.log(`\n${(C.Decisiones.def(clave) || {}).icono || ''} ${clave}  (${anios})`);
  for (const k of Object.keys(filas)) {
    const f = filas[k], m = mediana(f.d);
    console.log(`   ${+k + 1}. ${f.t.padEnd(46)} resuelta ${String(f.ok).padStart(3)} · cerrada ${String(f.cerrada).padStart(3)} · Δ neto mediano ${isNaN(m) ? '—' : (m >= 0 ? '+' : '') + (m * 100).toFixed(1) + ' %'}`);
  }
};
const nueva = (o, etiqueta) => { try { return C.Mundo.nueva(o); } catch (e) { excepciones++; console.log(`✗ ${etiqueta}: la partida no se crea → ${e.message}\n${(e.stack || '').split('\n').slice(1, 4).join('\n')}`); return null; } };

/* 1. Decisiones de los hitos históricos */
for (const clave of Object.keys(C.Decisiones.defs).filter(k => (!solo || k === solo))) {
  const hitos = C.DATA.hitos.filter(h => h.dec === clave);
  if (!hitos.length) continue;
  const filas = {};
  for (const h of hitos) origenes.forEach((origen, io) => {
    for (let s = 1; s <= semillas * (PREPARA[clave] ? 2 : 1); s++) {
      const E0 = nueva({ semilla: s * 977 + io * 31 + h.a, anio: h.a, origen }, `${clave} ${h.a} ${origen}`); if (!E0) continue;
      if (s > semillas) PREPARA[clave](E0);
      E0.pendientes.length = 0;
      C.Decisiones.crear(E0, clave, Object.assign({ h: h.id }, h.ctx || {}));
      probar(E0, clave, `${clave} ${h.a} ${origen}`, filas);
    }
  });
  imprimir(clave, hitos.map(h => h.a).join(', '), filas);
}

/* 2. Sucesos: los que abren una decisión se prueban opción por opción; los directos se ejecutan y se comprueban las cuentas */
const directos = {};
for (const ev of C.Eventos.lista) {
  if (solo && ev.id !== solo) continue;
  const anios = ANIOS_EV[ev.id] || [1830, 1900, 1960, 2005], filas = {};
  let abre = null;
  for (const a of anios) origenes.forEach((origen, io) => {
    if ((ev.desde && a < ev.desde) || (ev.hasta && a >= ev.hasta)) return;
    for (let s = 1; s <= semillas; s++) {
      const E0 = nueva({ semilla: s * 1303 + io * 17 + a, anio: a, origen, sexo: ev.id === 'hijo_natural' ? 'H' : undefined, casado: !!CASADO[ev.id] }, `suceso ${ev.id} ${a} ${origen}`); if (!E0) continue;
      if (PREP_EV[ev.id]) PREP_EV[ev.id](E0);
      E0.pendientes.length = 0;
      let cumple = true;
      try { cumple = !ev.si || ev.si(E0); } catch (e) { excepciones++; console.log(`✗ suceso ${ev.id}: la condición falla → ${e.message}`); continue; }
      if (!cumple) continue;
      const E = clon(E0); C.E = E;
      try { ev.f(E); } catch (e) { excepciones++; console.log(`✗ suceso ${ev.id} ${a} ${origen}: ${e.message}\n${(e.stack || '').split('\n').slice(1, 4).join('\n')}`); continue; }
      if (E.pendientes.length) {
        abre = E.pendientes[0].clave;
        probar(E, abre, `suceso ${ev.id} ${a} ${origen}`, filas);
      } else {
        directos[ev.id] = (directos[ev.id] || 0) + 1;
        fallos += invariantes(C, E, `suceso ${ev.id} ${a} ${origen}`);
      }
    }
  });
  if (abre) imprimir(abre, `suceso «${ev.id}»`, filas);
}
console.log('\nSucesos directos ejecutados: ' + Object.entries(directos).map(([k, v]) => `${k} ${v}`).join(' · '));

/* 3. La familia: las propuestas de boda del jefe soltero y el nombre de un hijo del jefe */
if (!solo || solo === 'boda' || solo === 'bautizo') {
  const filas = { boda: {}, bautizo: {} };
  for (const a of [1810, 1870, 1920, 1960, 2005]) origenes.forEach((origen, io) => {
    for (let s = 1; s <= semillas; s++) {
      if (!solo || solo === 'boda') {
        const E0 = nueva({ semilla: s * 7001 + io * 13 + a, anio: a, origen, casado: false }, `boda ${a} ${origen}`);
        if (E0) {
          E0.pendientes.length = 0;
          const J = P.jefe(E0);
          if (F.puedeCasar(E0, J) && F.propuesta(E0, J)) probar(E0, 'boda', `boda ${a} ${origen}`, filas.boda);
        }
      }
      if (!solo || solo === 'bautizo') {
        const E1 = nueva({ semilla: s * 7013 + io * 19 + a, anio: a, origen, casado: true }, `bautizo ${a} ${origen}`);
        const J = E1 && P.jefe(E1), c = J && P.conyuge(E1, J);
        if (c) {
          E1.pendientes.length = 0;
          const m = J.sexo === 'M' ? J : c, h = J.sexo === 'M' ? c : J;
          const b = F.nacer(E1, m, h); F.bautizo(E1, b, [b], m, h);
          probar(E1, 'bautizo', `bautizo ${a} ${origen}`, filas.bautizo);
        }
      }
    }
  });
  for (const k of Object.keys(filas)) if (Object.keys(filas[k]).length) imprimir(k, 'familia', filas[k]);
}
/* 4. Las empresas: la plantilla se queja, un socio quiere vender y alguien ofrece comprar */
const DE_EMPRESA = ['obreros', 'socio_vende', 'oferta_compra'];
if (!solo || DE_EMPRESA.includes(solo)) {
  const filas = { obreros: {}, socio_vende: {}, oferta_compra: {} };
  for (const a of [1860, 1920, 1975, 2010]) origenes.forEach((origen, io) => {
    for (let s = 1; s <= semillas; s++) for (const clave of DE_EMPRESA) {
      if (solo && solo !== clave) continue;
      const E0 = nueva({ semilla: s * 7027 + io * 23 + a + clave.length, anio: a, origen, casado: true }, `${clave} ${a} ${origen}`);
      if (!E0 || !P.jefe(E0)) continue;
      E0.pendientes.length = 0;
      E0.efectivo += 20 * RHO;
      const sector = clave === 'obreros' ? 'textil' : 'comercio';
      if (!C.DATA.sector(sector) || a < C.DATA.sector(sector).desde || a >= C.DATA.sector(sector).hasta) continue;
      const em = C.Empresas.crear(E0, { sector, forma: a < 1886 ? 'colectiva' : 'sa', valor: 30 * RHO, part: .6 });
      em.clima = 30; em.ultimo = { r: C.DATA.sector(sector).roe * 1.4, ben: 1 * RHO, div: .5 * RHO };
      E0.empresas.push(em);
      C.Decisiones.crear(E0, clave, clave === 'obreros' ? { e: em.id } : clave === 'socio_vende' ? { e: em.id, d: .15 } : { e: em.id, k: 1.2 });
      probar(E0, clave, `${clave} ${a} ${origen}`, filas[clave]);
    }
  });
  for (const k of Object.keys(filas)) if (Object.keys(filas[k]).length) imprimir(k, 'empresas', filas[k]);
}
console.log(`\nResumen: ${abiertas} decisiones abiertas, ${resueltas} opciones resueltas, ${cerradas} cerradas por falta de medios, ${excepciones} excepciones, ${fallos} fallos de invariantes.`);
process.exitCode = excepciones || fallos ? 1 : 0;
