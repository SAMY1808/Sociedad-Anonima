/* Calibración de la gestión de empresas (Monte Carlo sobre partidas completas): cuánto rinde cada rumbo y cada política de sueldos.
   Uso:  node tools/calibra-empresas.js [partidas=50] [años=20] [épocas=1830,1900,1950,1990] [sectores=textil,comercio] [políticas] [rendimiento_alternativo=.04]
   «mult» = (valor final + dividendos cobrados) / valor inicial; «mult4» reinvierte los dividendos al rendimiento alternativo. El jefe acepta siempre lo de siempre.
   Con pocas partidas el ruido tapa las diferencias: para comparar de verdad, 200 o más. */
const { cargar } = require('./headless.js');
const C = cargar();
const U = C.U, P = C.Personas, Em = C.Empresas, D = C.DATA, RHO = U.RHO;
C.Tiempo.estricto = true;
const N = +process.argv[2] || 50, AÑOS = +process.argv[3] || 20;
const eras = (process.argv[4] || '1830,1900,1950,1990').split(',').map(Number);
const sectores = (process.argv[5] || 'textil,comercio').split(',');
const pols = (process.argv[6] || 'normal,prudente,expansion,exprimir,bajos,altos').split(',');
const ALT = +process.argv[7] || .04;   // lo que rinde el dinero cobrado si se invierte fuera de la empresa

function sim(era, sector, pol, seed) {
  const E = C.Mundo.nueva({ semilla: seed, anio: era, origen: 'rico', sexo: 'H', edad: 28, casado: true }); C.E = E;
  E.efectivo += 8000 * RHO;
  const s = D.sector(sector);
  const em = Em.crear(E, { sector, forma: era < 1829 ? 'autonomo' : 'sa', valor: Math.max(30 * RHO, s.cap * RHO * 2), part: 1, director: 'gerente' });
  E.empresas.push(em);
  if (['prudente', 'expansion', 'exprimir', 'normal'].includes(pol)) em.estr = pol; else em.sal = pol;
  const v0 = em.valor; let divs = 0, fvd = 0, huelgas = 0, neg = 0, quiebra = 0, climaSum = 0, n = 0, rSum = 0;
  for (let i = 0; i < AÑOS; i++) {
    if (C.Tiempo.bloqueo()) {
      for (const p of E.pendientes) if (p.clave === 'obreros') neg++;
      C.Decisiones.resolverAuto(E);
    }
    if (E.meta.fin) break;
    const n0 = E.cronica.length;
    C.Tiempo.avanzar();
    huelgas += E.cronica.slice(n0).filter(x => /^Huelga en «/.test(x.t)).length;
    if (!E.empresas.includes(em)) { quiebra = 1; break; }
    fvd *= 1 + ALT;
    if (em.ultimo) { divs += em.ultimo.div; fvd += em.ultimo.div; rSum += em.ultimo.r; }
    climaSum += em.clima; n++;
  }
  const fin = E.empresas.includes(em) ? em.valor : 0;
  return { mult: (fin + divs) / v0, mult4: (fin + fvd) / v0, fin: fin / v0, divs: divs / v0, huelgas, neg, quiebra, clima: n ? climaSum / n : 0, r: n ? rSum / n : 0, anios: n };
}
const media = a => a.reduce((x, y) => x + y, 0) / a.length;
const sd = a => { const m = media(a); return Math.sqrt(media(a.map(x => (x - m) ** 2))); };
console.log(`N=${N} partidas por celda · ${AÑOS} años · «mult» = (valor final + dividendos) / valor inicial; «mult4» = ídem con los dividendos reinvertidos al ${ALT * 100} %`);
for (const era of eras) for (const sec of sectores) {
  console.log(`\n── ${era} · ${sec} ──`);
  console.log('política      mult   mult4  ±EE   valor fin  dividendos  rent.  huelgas  clima  quiebras');
  const filas = [];
  for (const pol of pols) {
    const R = []; for (let k = 0; k < N; k++) R.push(sim(era, sec, pol, 1000 + k * 7 + (era % 50)));
    const m = R.map(r => r.mult4);
    filas.push({ pol, mult: media(R.map(r => r.mult)), m4: media(m), ee: sd(m) / Math.sqrt(N), fin: media(R.map(r => r.fin)), divs: media(R.map(r => r.divs)), r: media(R.map(r => r.r)), h: media(R.map(r => r.huelgas)), c: media(R.map(r => r.clima)), q: media(R.map(r => r.quiebra)) });
  }
  for (const f of filas) console.log(`${f.pol.padEnd(12)} ${f.mult.toFixed(2).padStart(6)} ${f.m4.toFixed(2).padStart(6)} ${f.ee.toFixed(2).padStart(5)} ${f.fin.toFixed(2).padStart(10)} ${f.divs.toFixed(2).padStart(10)} ${(f.r * 100).toFixed(1).padStart(5)}% ${f.h.toFixed(2).padStart(7)} ${f.c.toFixed(0).padStart(6)} ${(f.q * 100).toFixed(0).padStart(7)}%`);
}
