/* Prueba de estrés y calibración:  node tools/estres.js [n=60] [semilla=1] [anioMin=1800] [anioMax=1990] [anios=100]
   Simula muchas dinastías y cuenta fallos, extinciones, generaciones y fortunas finales. */
const { cargar } = require('./headless.js');
const { simular } = require('./prueba.js');
const { stats } = require('./jugador.js');

const POL = (process.argv.find(a => a.startsWith('--politica=')) || '').split('=')[1] || 'pasivo';
const _args = process.argv.filter(a => !a.startsWith('--'));
const n = +_args[2] || 60, semilla0 = +_args[3] || 1, aMin = +_args[4] || 1800, aMax = +_args[5] || 1990, anios = +_args[6] || 100;
const erroresAcciones = [];
const C = cargar();
const U = C.U, D = C.DATA;
let r0 = semilla0 >>> 0;
const rnd = () => { r0 = (r0 + 0x6D2B79F5) >>> 0; let x = r0; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

const res = [], excepciones = {};
let fallosTot = 0;
for (let i = 0; i < n; i++) {
  const anio = Math.round(aMin + rnd() * (aMax - aMin));
  const og = D.origenesEn(anio);
  const origen = og[Math.floor(rnd() * og.length)].id;
  const sexo = rnd() < .5 ? 'H' : 'M';
  C.Tiempo.errores.length = 0;
  let r = null;
  try { r = simular(C, { anio, origen, sexo, anios: Math.min(anios, 2025 - anio), semilla: 1000 + i, edad: 22 + Math.floor(rnd() * 20), politica: POL, erroresAcciones }); }
  catch (e) {
    const k = (e.stack || e.message).split('\n').slice(0, 3).join(' <- ');
    excepciones[k] = (excepciones[k] || 0) + 1;
    if (excepciones[k] === 1) console.log(`✗ excepción en ${origen} ${anio} (${sexo}) semilla ${1000 + i}:\n   ${(e.stack || '').split('\n').slice(0, 5).join('\n   ')}`);
    continue;
  }
  const E = r.E;
  fallosTot += r.fallos;
  res.push({ anio, origen, sexo, años: r.años, gen: E.casa.generacion, extinta: E.casa.extinta, fin: E.meta.fin && E.meta.fin.tipo, neto: C.Patrimonio.neto(E) / U.RHO, vivos: C.Personas.vivos(E).length, ruinas: E.casa.records.ruinas || 0 });
}
const prom = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
console.log(`\n${res.length}/${n} dinastías simuladas · fallos de invariantes: ${fallosTot} · excepciones: ${Object.values(excepciones).reduce((s, x) => s + x, 0)}`);
console.log('Extinguidas:', res.filter(x => x.extinta || x.fin === 'extincion').length, '· ruinas totales:', res.reduce((s, x) => s + x.ruinas, 0));
console.log('Generaciones medias:', prom(res.map(x => x.gen)).toFixed(2), '· personas vivas medias:', prom(res.map(x => x.vivos)).toFixed(1));
const por = {};
for (const x of res) (por[x.origen] = por[x.origen] || []).push(x);
console.log('\norigen          n   neto final (mediana ρ)   gen   extinguidas');
for (const k of Object.keys(por)) {
  const l = por[k].map(x => x.neto).sort((a, b) => a - b);
  console.log(k.padEnd(14), String(por[k].length).padStart(3), String(Math.round(l[Math.floor(l.length / 2)])).padStart(14), prom(por[k].map(x => x.gen)).toFixed(1).padStart(10), String(por[k].filter(x => x.extinta || x.fin === 'extincion').length).padStart(8));
}
const errs = {};
for (const e of C.Tiempo.errores) errs[e.sistema + ': ' + e.msg] = (errs[e.sistema + ': ' + e.msg] || 0) + 1;
if (Object.keys(errs).length) console.log('\nErrores de sistema:', errs);
if (Object.keys(excepciones).length) console.log('\nExcepciones:', excepciones);
if (erroresAcciones.length) {
  const k = {};
  for (const e of erroresAcciones) { const m = e.accion + ' · ' + e.msg; (k[m] = k[m] || { n: 0, ej: e }).n++; }
  console.log('\nErrores en gestiones (' + erroresAcciones.length + '):');
  for (const m of Object.keys(k)) console.log(' ', k[m].n + '×', m, '\n     ', k[m].ej.stack);
}

if (Object.keys(stats).length) console.log('\nGestiones ejecutadas (ok/rechazadas):', Object.keys(stats).sort().map(k => k + ' ' + stats[k].ok + '/' + stats[k].no).join(' · '));
