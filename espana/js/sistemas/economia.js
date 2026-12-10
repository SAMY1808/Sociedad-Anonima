/* Economía general: el ciclo, los precios de la tierra, los inmuebles, el arte y la bolsa.
   Todo se mide frente a la renta media de cada época, así que solo se mueve lo que cambia respecto a ella:
   burbujas, crisis, guerras y sus resacas. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U;

  /* Ánimo de la economía por tramos: [desde, hasta, nivel -1..1] */
  const CICLO = [
    [1800, 1807, -.15], [1808, 1814, -.7], [1815, 1832, -.2], [1833, 1840, -.4], [1841, 1865, .1], [1866, 1868, -.4], [1869, 1875, -.3], [1876, 1897, .05],
    [1898, 1899, -.35], [1900, 1913, .2], [1914, 1919, .4], [1920, 1929, .25], [1930, 1935, -.3], [1936, 1939, -.85], [1940, 1949, -.5], [1950, 1958, -.05],
    [1959, 1959, -.3], [1960, 1973, .5], [1974, 1985, -.3], [1986, 1991, .55], [1992, 1994, -.55], [1995, 2007, .45], [2008, 2013, -.7], [2014, 2019, .3],
    [2020, 2020, -.8], [2021, 2023, .25], [2024, 2200, .15]
  ];
  /* Deriva anual (logaritmo) del precio de cada activo frente a la renta media */
  const TEND = {
    tierra: [[1800, 1835, -.004], [1836, 1860, .006], [1861, 1890, .004], [1891, 1935, 0], [1936, 1950, -.02], [1951, 1975, -.012], [1976, 2000, 0], [2001, 2007, .04], [2008, 2013, -.03], [2014, 2200, .015]],
    inmueble: [[1800, 1859, 0], [1860, 1913, .003], [1914, 1935, 0], [1936, 1939, -.08], [1940, 1959, -.025], [1960, 1973, .045], [1974, 1984, -.02], [1985, 1991, .09],
      [1992, 1996, -.03], [1997, 2007, .075], [2008, 2013, -.07], [2014, 2019, .03], [2020, 2200, .03]],
    arte: [[1800, 2200, .004]]
  };
  const BETA = { tierra: .02, inmueble: .05, arte: .02 };
  const SD = { tierra: .025, inmueble: .04, arte: .06 };
  const tramo = (tabla, y) => { for (const t of tabla) if (y >= t[0] && y <= t[1]) return t[2]; return 0; };

  const Economia = {
    nivelCiclo: y => tramo(CICLO, y),
    tendencia: (k, y) => tramo(TEND[k], y),
    epoca: y => C.DATA.epoca(y),
    init(E) {
      E.mundo.ciclo = Economia.nivelCiclo(E.anio) * .6;
      E.mundo.idx = { tierra: 1, inmueble: 1, bolsa: 1, arte: 1 };
      E.mundo.retBolsa = 0; E.mundo.shockBolsa = 0;
    },
    turno(E) {
      const y = E.anio, M = E.mundo;
      M.ciclo = U.clamp(.55 * M.ciclo + .45 * Economia.nivelCiclo(y) + U.gauss(0, .12), -1, 1);
      for (const k of ['tierra', 'inmueble', 'arte']) {
        let ln = Math.log(M.idx[k] || 1);
        ln += Economia.tendencia(k, y) + BETA[k] * M.ciclo + U.gauss(0, SD[k]);
        if (ln > .8) ln -= .08 * (ln - .8);       // los precios no suben para siempre
        if (ln < -.7) ln += .08 * (-.7 - ln);
        M.idx[k] = U.clamp(Math.exp(ln), .35, 4.5);
      }
      if (y >= 1831) {
        const r = U.serie('bolsaMu', y) + .22 * M.ciclo + U.gauss(0, U.serie('bolsaSd', y)) + (M.shockBolsa || 0);
        M.shockBolsa = (M.shockBolsa || 0) * .25;
        M.retBolsa = U.clamp(r, -.7, 1.2);
        M.idx.bolsa = U.clamp(M.idx.bolsa * (1 + M.retBolsa), .1, 30);
      } else { M.retBolsa = 0; }
    }
  };
  C.Economia = Economia;
  C.Tiempo.registrar('economia', Economia, 10);
})(window.ESPANA);
