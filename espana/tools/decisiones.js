/* Prueba cada decisión histórica con cada una de sus opciones, en casas de todos los orígenes:  node tools/decisiones.js [semillas=3] [clave]
   Comprueba que ninguna opción lanza una excepción, que tras resolverla las cuentas siguen cuadrando (invariantes)
   y enseña cuánto mueve cada opción el patrimonio neto de la casa. */
const { cargar } = require('./headless.js');
const { invariantes } = require('./prueba.js');

const C = cargar();
const U = C.U, RHO = U.RHO;
const semillas = +process.argv[2] || 3, solo = process.argv[3];
const claves = Object.keys(C.Decisiones.defs).filter(k => !solo || k === solo);
const origenes = C.DATA.origenes.map(o => o.id);
const clon = E => JSON.parse(JSON.stringify(E));
const neto = E => C.Patrimonio.neto(E) / RHO;
const mediana = a => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

/* Escenarios preparados: sin ellos casi ninguna casa generada tiene a la vez deudas, viñedos, latifundios o empresas catalanas */
const Pat = C.Patrimonio;
const PREPARA = {
  reformaagraria: E => { for (const [s, v] of [['cortijo', 120], ['dehesa', 60]]) Pat.anadirBien(E, Pat.crearBien(E, s, { base: v * RHO / (E.mundo.idx.tierra || 1), uso: 'arriendo' })); },
  filoxera: E => { for (let i = 0; i < 2; i++) Pat.anadirBien(E, Pat.crearBien(E, 'vina', { base: 30 * RHO / (E.mundo.idx.tierra || 1), uso: 'arriendo' })); E.efectivo += 8 * RHO; },
  crisis2008: E => {
    const b = E.bienes.find(x => x.id !== E.casa.vivienda) || Pat.anadirBien(E, Pat.crearBien(E, 'piso', { base: 20 * RHO, uso: 'alquilada' }));
    const p = Math.max(5, neto(E) * .3) * RHO;
    // lo prestado se ha ido en comprar inmuebles: hay deuda y no hay liquidez con que pagarla
    E.efectivo = 0; E.cartera.deuda = E.cartera.bolsa = E.cartera.ext = 0;
    Pat.anadirDeuda(E, { tipo: 'hipoteca', bien: b.id, principal: p, plazo: 15, tasa: .04, n: 'Hipoteca de prueba' });
    Pat.anadirDeuda(E, { tipo: 'prestamo', principal: p / 3, plazo: 6, tasa: .06, n: 'Préstamo de prueba' });
    for (let i = 0; i < 3; i++) Pat.anadirBien(E, Pat.crearBien(E, 'piso', { base: (p * 4 / 3) / 3 / (E.mundo.idx.inmueble || 1), uso: 'alquilada' }));
  },
  cataluna: E => { E.empresas.push(C.Empresas.crear(E, { sector: 'textil', forma: 'sa', region: 'CAT', ciudad: 'barcelona', valor: 40 * RHO, part: .8 })); },
  covid: E => { E.empresas.push(C.Empresas.crear(E, { sector: 'hosteleria', forma: 'srl', valor: 10 * RHO, part: 1 })); },
  burbuja: E => { for (let i = 0; i < 3; i++) Pat.anadirBien(E, Pat.crearBien(E, 'piso', { base: 10 * RHO / (E.mundo.idx.inmueble || 1), uso: 'alquilada' })); E.efectivo += 15 * RHO; }
};

let excepciones = 0, fallos = 0, resueltas = 0, cerradas = 0, sinDecision = 0;
for (const clave of claves) {
  const def = C.Decisiones.def(clave);
  const hitos = C.DATA.hitos.filter(h => h.dec === clave);
  if (!hitos.length) { console.log(`· ${clave}: ningún hito la usa`); continue; }
  const filas = {};
  for (const h of hitos) {
    origenes.forEach((origen, io) => {
      for (let s = 1; s <= semillas * (PREPARA[clave] ? 2 : 1); s++) {
        const prep = s > semillas;       // la segunda mitad de las semillas usa el escenario preparado
        let E0;
        try { E0 = C.Mundo.nueva({ semilla: s * 977 + io * 31 + h.a, anio: h.a, origen }); if (prep) PREPARA[clave](E0); }
        catch (e) { excepciones++; console.log(`✗ ${clave} ${h.a} ${origen}: la partida no se crea → ${e.message}\n${(e.stack || '').split('\n').slice(1, 4).join('\n')}`); continue; }
        const dePartida = E0.pendientes.some(p => p.clave === clave);
        if (h.si && !h.si(E0) && !dePartida) sinDecision++;
        E0.pendientes.length = 0;
        C.Decisiones.crear(E0, clave, Object.assign({ h: h.id }, h.ctx || {}));
        const n = E0.pendientes[0].opciones.length, n0 = neto(E0);
        for (let k = 0; k < n; k++) {
          const E = clon(E0); C.E = E;
          const f = filas[k] = filas[k] || { t: E0.pendientes[0].opciones[k].t, ok: 0, cerrada: 0, d: [] };
          try {
            const r = C.Decisiones.resolver(E, E.pendientes[0].id, k);
            if (!r.ok) { f.cerrada++; cerradas++; continue; }
            resueltas++; f.ok++;
            f.d.push(neto(E) / Math.max(n0, .01) - 1);
            fallos += invariantes(C, E, `${clave} ${h.a} ${origen} opción ${k}`);
            // la decisión no debe dejar pendientes ni números rotos
            if (E.pendientes.length) { fallos++; console.log(`  ✗ ${clave}/${k}: quedan decisiones pendientes tras resolverla`); }
            // sigue siendo una partida jugable: dos años más
            C.Tiempo.estricto = true;
            for (let a = 0; a < 2 && !C.Tiempo.bloqueo(); a++) { C.Tiempo.avanzar(); C.Decisiones.resolverAuto(E); fallos += invariantes(C, E, `${clave} ${h.a} ${origen} opción ${k} +${a + 1}`); }
          } catch (e) { excepciones++; console.log(`✗ ${clave} ${h.a} ${origen} opción ${k}: ${e.message}\n${(e.stack || '').split('\n').slice(1, 4).join('\n')}`); }
        }
      }
    });
  }
  console.log(`\n${def.icono || ''} ${clave}  (${hitos.map(h => h.a).join(', ')})`);
  for (const k of Object.keys(filas)) {
    const f = filas[k], m = mediana(f.d);
    console.log(`   ${+k + 1}. ${f.t.padEnd(46)} resuelta ${String(f.ok).padStart(3)} · cerrada ${String(f.cerrada).padStart(3)} · Δ neto mediano ${isNaN(m) ? '—' : (m >= 0 ? '+' : '') + (m * 100).toFixed(1) + ' %'}`);
  }
}
console.log(`\nResumen: ${resueltas} opciones resueltas, ${cerradas} cerradas por falta de medios, ${excepciones} excepciones, ${fallos} fallos de invariantes, ${sinDecision} partidas sin decisión de arranque por su condición.`);
process.exitCode = excepciones || fallos ? 1 : 0;
