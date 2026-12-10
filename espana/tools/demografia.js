/* Calibración demográfica:  node tools/demografia.js
   Esperanza de vida, hijos por matrimonio y supervivencia infantil frente a los objetivos históricos (estilizados). */
const { cargar } = require('./headless.js');
const C = cargar(); const U = C.U, P = C.Personas, F = C.Familia;
const E = C.Estado.vacio(5, 1900); C.E = E; U.sembrar(5);
E.casa.region = 'CYL'; E.casa.ciudad = 'valladolid';
const vida = (nac, sexo, salud, periodo) => {
  const p = { id: 'x', sexo, nac, salud, rasgos: [], region: 'CYL', oficio: null };
  for (let y = nac + 1; y < nac + 120; y++) { E.anio = periodo ? nac : y; if (U.r() < P.mortalidad(E, p, y - nac)) return y - nac; }
  return 120;
};
console.log('Esperanza de vida del periodo (tabla de ese año; objetivo: 1900≈36 · 1930≈50 · 1950≈62 · 1970≈72 · 1990≈77 · 2020≈82):');
for (const y0 of [1801, 1861, 1901, 1921, 1931, 1951, 1961, 1971, 1981, 1991, 2001, 2011, 2021]) {
  const N = 4000; let e0 = 0, e25 = 0, n25 = 0, inf = 0;
  for (let i = 0; i < N; i++) { const a = vida(y0, i % 2 ? 'H' : 'M', 72, true); e0 += a; if (a < 5) inf++; if (a >= 25) { e25 += a; n25++; } }
  console.log(`  ${y0}: al nacer ${(e0 / N).toFixed(1)} · a los 25 años vivirá hasta ${(e25 / n25).toFixed(1)} · muertos antes de los 5: ${(inf / N * 100).toFixed(0)} %`);
}
console.log('\nHijos por matrimonio completado, sin contar muertes (la madre se casa a la edad media del año; objetivo: serie fert):');
for (const y0 of [1800, 1850, 1900, 1930, 1950, 1970, 1985, 2000, 2020]) {
  let tot = 0, vivos5 = 0, N = 1500;
  for (let i = 0; i < N; i++) {
    E.anio = y0; E.personas = {}; E.meta.sigId = 0;
    const edM = Math.round(U.serie('casarM', y0)), edH = Math.round(U.serie('casarH', y0));
    const m = P.crear(E, { sexo: 'M', nac: y0 - edM, n: 'M', fertF: Math.exp(U.gauss(0, .35)), salud: 78, boda: y0, orient: 'otro' });
    const h = P.crear(E, { sexo: 'H', nac: y0 - edH, n: 'H', fertF: 1, salud: 78, boda: y0, orient: 'otro' });
    m.conyuge = h.id; h.conyuge = m.id;
    let n = 0;
    for (let y = y0; y < y0 + 30; y++) {
      E.anio = y;
      if (m.nac + 50 < y) break;
      if (U.r() < F.pNacer(E, m, h)) { n += U.chance(.011) ? 2 : 1; m.ultimoHijo = y; }
    }
    tot += n;
  }
  console.log(`  ${y0}: ${(tot / N).toFixed(2)} hijos nacidos (objetivo ${U.serie('fert', y0).toFixed(1)})`);
}
