/* Economía por épocas: la moneda de cada tiempo (reales → pesetas → euros), series históricas
   aproximadas (renta media, fertilidad, mortalidad, tipos, rentabilidades) y el relato de cada época.
   Las cifras son estilizadas: sirven para que el juego se parezca a su tiempo, no como dato histórico. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U;
  const D = C.DATA = C.DATA || {};

  /* Renta media anual por habitante, en pesetas corrientes (1 € = 166,386 pts; 1 peseta = 4 reales). */
  const ING = [[1800, 240], [1820, 215], [1840, 250], [1868, 340], [1880, 380], [1900, 500], [1914, 680], [1920, 1300], [1930, 1400],
    [1936, 1600], [1940, 2600], [1950, 6000], [1960, 22000], [1970, 72000], [1975, 150000], [1980, 345000], [1985, 640000],
    [1990, 1150000], [1995, 1750000], [2000, 2600000], [2002, 3000000], [2008, 4000000], [2013, 3650000], [2019, 4400000],
    [2020, 3900000], [2025, 5490738]];

  const SERIES = {
    /* hijos por mujer casada que completa su vida fértil (marcado por la época) */
    fert: [[1800, 5.8], [1900, 5.2], [1920, 4.7], [1936, 4.0], [1950, 3.4], [1965, 3.3], [1975, 3.0], [1985, 2.1], [1995, 1.7], [2005, 1.7], [2025, 1.6]],
    /* peso de la curva de mortalidad moderna frente a la de 1800 (0 = 1800, 1 = hoy) */
    modernidad: [[1800, .02], [1860, .01], [1900, .056], [1920, .108], [1930, .215], [1940, .22], [1950, .40], [1960, .58], [1970, .65], [1980, .75], [1990, .81], [2000, .89], [2010, 1], [2025, 1]],
    mortMaterna: [[1800, .012], [1900, .008], [1936, .005], [1960, .0012], [1980, .0001], [2000, .00002]],
    /* edad media al primer matrimonio */
    casarH: [[1800, 26], [1900, 27.5], [1950, 28], [1975, 25.5], [1990, 28], [2025, 35]],
    casarM: [[1800, 24], [1900, 24.5], [1950, 25.5], [1975, 23.5], [1990, 26.5], [2025, 33]],
    /* proporción que nunca se casa */
    solteria: [[1800, .10], [1950, .10], [1980, .08], [2000, .20], [2025, .38]],
    /* crecimiento real de la renta por habitante: los capitales «pierden» ese ritmo frente a la renta media, que es nuestra unidad */
    crec: [[1800, .003], [1850, .006], [1880, .008], [1900, .01], [1914, .01], [1935, .008], [1936, 0], [1945, .012], [1950, .03], [1955, .045], [1960, .05], [1967, .065],
      [1973, .06], [1974, .015], [1985, .012], [1986, .035], [1991, .03], [1992, .0], [1995, .025], [2007, .028], [2008, .0], [2013, 0], [2014, .025], [2019, .02], [2025, .018]],
    /* coste real del dinero (tipo de interés menos inflación) */
    tipoReal: [[1800, .065], [1850, .06], [1900, .045], [1930, .04], [1950, .03], [1960, .02], [1970, -.01], [1975, -.045], [1980, -.01],
      [1985, .06], [1990, .075], [1995, .06], [2000, .025], [2005, .0], [2010, .012], [2015, .012], [2020, .0], [2023, .02], [2025, .025]],
    /* renta bruta de un inmueble urbano alquilado (la «renta antigua» congelada hasta 1985 la hunde) */
    rentaUrb: [[1800, .05], [1900, .05], [1936, .05], [1940, .035], [1985, .035], [1986, .05], [2000, .045], [2008, .035], [2015, .04], [2025, .05]],
    /* renta neta de una finca arrendada */
    rentaRus: [[1800, .038], [1900, .04], [1950, .035], [1975, .03], [2000, .03], [2025, .032]],
    /* rentabilidad directa de explotar la tierra (muy variable según cosecha) */
    rendAgro: [[1800, .075], [1900, .075], [1950, .07], [1975, .06], [2000, .055], [2025, .06]],
    /* rentabilidad media y volatilidad de la bolsa (no existe antes de 1831) */
    bolsaMu: [[1831, .06], [1900, .05], [1950, .04], [1985, .12], [2000, .05], [2025, .06]],
    bolsaSd: [[1831, .20], [1900, .16], [1950, .15], [1985, .24], [2025, .19]],
    /* impuesto sobre la renta: tipo efectivo a 1 renta media, ritmo con el ingreso y techo */
    irpf0: [[1800, .06], [1900, .045], [1932, .05], [1960, .07], [1978, .10], [1990, .14], [2025, .15]],
    irpfK: [[1800, .004], [1900, .004], [1932, .012], [1960, .025], [1978, .06], [1990, .075], [2025, .07]],
    irpfMax: [[1800, .10], [1900, .06], [1932, .20], [1960, .30], [1978, .50], [1990, .56], [2008, .43], [2012, .52], [2025, .47]],
    /* impuesto de sociedades / utilidades */
    is: [[1800, .04], [1900, .08], [1960, .15], [1978, .33], [1995, .35], [2007, .30], [2015, .25]],
    /* base de las cuotas de sucesión (ver impuestos.js) */
    sucBase: [[1800, .006], [1900, .012], [1940, .02], [1987, .0765], [2025, .0765]]
  };

  const MONEDAS = {
    reales: { largo: 'reales', corto: 'rs.' },
    pesetas: { largo: 'pesetas', corto: 'pts' },
    euros: { largo: '€', corto: '€' }
  };

  D.econ = {
    ING,
    serie(nombre, anio) { return U.interp(SERIES[nombre], anio, false); },
    /* unidades internas → cantidad en la moneda del año */
    nominal(x, anio) {
      const pta = x * U.interp(ING, anio, true) / U.RHO;
      if (anio < 1868) return { v: pta * 4, u: MONEDAS.reales };
      if (anio < 2002) return { v: pta, u: MONEDAS.pesetas };
      return { v: pta / 166.386, u: MONEDAS.euros };
    },
    moneda(anio) { return anio < 1868 ? MONEDAS.reales : anio < 2002 ? MONEDAS.pesetas : MONEDAS.euros; }
  };

  /* ── Épocas: el relato de cada tiempo y su régimen político. ── */
  D.epocas = [
    { desde: 1800, id: 'carlosiv', n: 'Carlos IV y Godoy', reg: 'Monarquía absoluta',
      t: 'El Antiguo Régimen sigue en pie: mayorazgos, diezmos, señoríos y la Mesta. La Hacienda está quebrada por las guerras y los vales reales se devalúan. El 80 % de los españoles vive de la tierra.' },
    { desde: 1808, id: 'independencia', n: 'La Guerra de la Independencia', reg: 'Ocupación francesa y Cortes de Cádiz',
      t: 'Napoleón invade España, el pueblo se levanta el 2 de mayo y las Cortes reunidas en Cádiz aprueban en 1812 la primera Constitución liberal.' },
    { desde: 1814, id: 'fernando', n: 'El reinado de Fernando VII', reg: 'Absolutismo y Trienio Liberal',
      t: 'Fernando VII restaura el absolutismo, el Trienio Liberal (1820-1823) lo interrumpe y los Cien Mil Hijos de San Luis lo devuelven. Las colonias americanas se pierden.' },
    { desde: 1833, id: 'regencias', n: 'Regencias y guerra carlista', reg: 'Monarquía liberal',
      t: 'Muere Fernando VII y estalla la primera guerra carlista. Los gobiernos liberales desamortizan los bienes de la Iglesia, acaban con el diezmo y con los mayorazgos.' },
    { desde: 1843, id: 'isabel', n: 'Isabel II', reg: 'Monarquía constitucional (moderados y progresistas)',
      t: 'Gobiernan generales y pronunciamientos. Se crea la Guardia Civil, la reforma fiscal de Mon ordena los impuestos, llegan el ferrocarril, la bolsa y los bancos.' },
    { desde: 1868, id: 'sexenio', n: 'El Sexenio Democrático', reg: 'Revolución, monarquía de Amadeo y Primera República',
      t: 'La Gloriosa derriba a Isabel II. Nace la peseta, se libera la creación de sociedades, y entre la guerra carlista y la rebelión cantonal cae la Primera República (1873).' },
    { desde: 1875, id: 'restauracion', n: 'La Restauración', reg: 'Monarquía de Alfonso XII y Alfonso XIII',
      t: 'Cánovas y Sagasta pactan el turno de partidos y el caciquismo gobierna los pueblos. La filoxera arruina viñedos, la minería vasca y la industria catalana despegan.' },
    { desde: 1898, id: 'regeneracion', n: 'Del Desastre del 98 a la Gran Guerra', reg: 'Monarquía de Alfonso XIII',
      t: 'Se pierden Cuba, Puerto Rico y Filipinas y vuelven capitales y soldados. España es neutral en la Gran Guerra: exporta mucho, se enriquecen unos y crece la conflictividad obrera.' },
    { desde: 1923, id: 'primo', n: 'La dictadura de Primo de Rivera', reg: 'Dictadura militar',
      t: 'Orden y obras públicas: carreteras, embalses, CAMPSA y Telefónica. Las Exposiciones de Barcelona y Sevilla de 1929 coinciden con el desplome de la peseta.' },
    { desde: 1931, id: 'republica', n: 'La Segunda República', reg: 'República',
      t: 'Reforma agraria, estatutos de autonomía, divorcio y sufragio femenino (1933). La polarización política y social crece hasta 1936.' },
    { desde: 1936, id: 'guerracivil', n: 'La Guerra Civil', reg: 'España dividida en dos zonas',
      t: 'El golpe de julio divide el país. Incautaciones, exilio, violencia en la retaguardia de ambos bandos y miseria. Dura casi tres años.' },
    { desde: 1939, id: 'posguerra', n: 'Posguerra y autarquía', reg: 'Dictadura de Franco',
      t: 'Cartillas de racionamiento, estraperlo, aislamiento internacional y el Instituto Nacional de Industria. Poco a poco, con los pactos con Estados Unidos, el país sale del bloqueo.' },
    { desde: 1959, id: 'desarrollo', n: 'El desarrollismo', reg: 'Dictadura de Franco',
      t: 'El Plan de Estabilización de 1959 abre la economía: turismo, emigración a Europa, el Seat 600 y el éxodo del campo a la ciudad. España crece como casi nadie.' },
    { desde: 1975, id: 'transicion', n: 'La Transición', reg: 'Monarquía parlamentaria',
      t: 'Muere Franco, se legalizan los partidos, los Pactos de la Moncloa, la Constitución de 1978 y las autonomías. La crisis industrial y el paro aprietan; el 23-F casi lo tumba todo.' },
    { desde: 1982, id: 'europa', n: 'España en Europa', reg: 'Monarquía parlamentaria',
      t: 'Mayoría socialista, reconversión industrial, entrada en la CEE en 1986, IVA, y el año 1992 de las Olimpiadas y la Expo de Sevilla, seguido de una dura crisis.' },
    { desde: 1996, id: 'ladrillo', n: 'El euro y el ladrillo', reg: 'Monarquía parlamentaria',
      t: 'Privatizaciones, tipos de interés bajos, inmigración y un boom inmobiliario sin precedentes. En 2002 llegan los euros.' },
    { desde: 2008, id: 'crisis', n: 'Crisis y recortes', reg: 'Monarquía parlamentaria',
      t: 'Estalla la burbuja, quiebran las cajas de ahorros, el paro llega al 26 %. Después, 15-M, rescate bancario, el procés catalán y una lenta recuperación.' },
    { desde: 2020, id: 'pandemia', n: 'Pandemia y después', reg: 'Monarquía parlamentaria',
      t: 'La covid-19 paraliza el país, llegan los fondos europeos, la inflación y los tipos suben. Es el presente.' }
  ];
  D.epoca = anio => { let e = D.epocas[0]; for (const x of D.epocas) if (anio >= x.desde) e = x; return e; };
  D.epocaSiguiente = anio => D.epocas.find(x => x.desde > anio) || null;
})(window.ESPANA);
