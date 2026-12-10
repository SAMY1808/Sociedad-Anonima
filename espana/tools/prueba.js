/* Simulaciones de prueba en Node:  node tools/prueba.js [anio=1900] [origen] [anios=60] [semilla=1] [-v]
   Crea una casa, avanza los años resolviendo las decisiones al azar y comprueba invariantes. */
const { cargar } = require('./headless.js');
const { jugarAnio, rng } = require('./jugador.js');

const vistos = new Set();
function invariantes(C, E, txt) {
  const fallos = [];
  const num = (v, n) => { if (typeof v !== 'number' || !isFinite(v)) fallos.push(`${n} = ${v}`); };
  num(E.efectivo, 'efectivo');
  for (const k of ['deuda', 'bolsa', 'ext']) { num(E.cartera[k], 'cartera.' + k); if (E.cartera[k] < -1) fallos.push('cartera negativa ' + k); }
  for (const b of E.bienes) { num(b.base, 'bien.base ' + b.nombre); if (!(b.base > 0)) fallos.push('bien sin valor ' + b.nombre); }
  for (const e of E.empresas) { num(e.valor, 'empresa.valor ' + e.nombre); num(e.part, 'empresa.part'); }
  for (const d of E.deudas) num(d.principal, 'deuda.principal');
  num(E.casa.prestigio, 'prestigio'); num(E.casa.influencia, 'influencia');
  if (E.casa.prestigio < 0 || E.casa.prestigio > 100) fallos.push('prestigio fuera de rango');
  const J = E.personas[E.casa.jefe];
  if (!E.meta.fin && (!J || !J.vivo)) fallos.push('el jefe no existe o está muerto');
  for (const p of Object.values(E.personas)) {
    for (const k of ['salud', 'talento', 'patri', 'nac']) num(p[k], `${p.n} ${k}`);
    if (p.vivo && p.conyuge && !E.personas[p.conyuge]) fallos.push('cónyuge inexistente: ' + p.n);
  }
  if (E.efectivo < -1 && !E.meta.fin) fallos.push('efectivo negativo tras el cierre: ' + Math.round(E.efectivo));
  const nuevos = fallos.filter(f => !vistos.has(f.replace(/[0-9-]+/g, '#')));
  nuevos.forEach(f => vistos.add(f.replace(/[0-9-]+/g, '#')));
  if (nuevos.length) console.log(`  ✗ ${txt}: ` + nuevos.slice(0, 6).join(' | '));
  return fallos.length;
}

function simular(C, o) {
  const E = C.Mundo.nueva(o);
  C.Tiempo.estricto = true;
  let fallos = 0, años = 0;
  const maxA = o.anios || 60, azar = rng((o.semilla || 1) * 7919 + 13), errAcc = o.erroresAcciones || [];
  for (let i = 0; i < maxA; i++) {
    let guard = 0;
    while (E.pendientes.length && guard++ < 20) C.Decisiones.resolverAuto(E);
    if (E.pendientes.length) { C.Decisiones.resolver(E, E.pendientes[0].id, 0); }
    jugarAnio(C, E, o.politica || 'pasivo', azar, errAcc);
    while (E.pendientes.length && !o.noResolver) C.Decisiones.resolverAuto(E);
    if (!C.Tiempo.avanzar()) break;
    años++;
    fallos += invariantes(C, E, 'año ' + E.anio);
    if (o.verbose) {
      const J = C.Personas.jefe(E);
      console.log(E.anio, J ? C.Personas.nombre(J) + ' ' + C.Personas.edad(E, J) : '—', 'neto', Math.round(C.Patrimonio.neto(E) / C.U.RHO * 10) / 10, 'ρ', 'efectivo', Math.round(E.efectivo / C.U.RHO * 10) / 10);
    }
  }
  return { E, años, fallos };
}

if (require.main === module) {
  const args = process.argv.slice(2).filter(a => !a.startsWith('-'));
  const C = cargar();
  const anio = +args[0] || 1900, origen = args[1] && isNaN(+args[1]) ? args[1] : undefined, anios = +args[2] || 60, semilla = +args[3] || 1;
  const pol = (process.argv.find(a => a.startsWith('--politica=')) || '').split('=')[1] || 'pasivo';
  const r = simular(C, { anio, origen, anios, semilla, politica: pol, verbose: process.argv.includes('-v') });
  const E = r.E, U = C.U;
  console.log(`\n${E.casa.nombre} (${E.casa.origen}) ${E.anio}: ${r.años} años, ${r.fallos} fallos de invariantes, errores de sistema: ${C.Tiempo.errores.length}`);
  console.log('Generación', E.casa.generacion, '· neto', Math.round(C.Patrimonio.neto(E) / U.RHO), 'ρ · personas vivas', C.Personas.vivos(E).length, '· crónica', E.cronica.length);
  for (const e of C.Tiempo.errores.slice(0, 3)) console.log(e.sistema, e.anio, e.msg);
}
module.exports = { simular, invariantes };
