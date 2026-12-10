/* Sectores de negocio, formas legales de sociedad y dedicaciones. roe = rentabilidad habitual sobre el capital,
   vol = volatilidad, beta = sensibilidad al ciclo, cap = capital mínimo en rentas medias (ρ). */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const D = C.DATA = C.DATA || {};

  const S = (id, n, ic, desde, hasta, roe, vol, beta, cap, tags, desc, o) =>
    Object.assign({ id, n, ic, desde, hasta: hasta || 9999, roe, vol, beta, cap, tags: tags || [], desc }, o || {});
  D.sectores = [
    S('agro', 'Explotación agraria', '🌾', 1800, 0, .075, .22, .3, 2, ['campo'], 'Cultivo y arrendamiento de tus tierras: seguro, lento y a merced de la cosecha.'),
    S('vino', 'Bodega y vino', '🍷', 1800, 0, .09, .25, .35, 3, ['vino'], 'Elaboración y venta de vino. La filoxera y las modas del mercado pueden con cualquiera.'),
    S('aceite', 'Almazara y aceite', '🫒', 1800, 0, .08, .22, .3, 3, ['olivar'], 'Molino de aceite, la grasa de la cocina española durante siglos.'),
    S('ganaderia', 'Ganadería', '🐑', 1800, 0, .065, .2, .25, 3, ['campo'], 'Rebaños, dehesas y cabaña brava. Paciencia y buenos pastos.'),
    S('toros', 'Ganadería de bravo', '🐂', 1800, 0, .05, .3, .2, 4, ['campo'], 'Reses bravas para las plazas: poco dinero y mucho prestigio.', { pres: .35 }),
    S('hosteleria', 'Fonda, taberna y hostelería', '🍽', 1800, 0, .09, .25, .5, 1, [], 'Posadas, fondas, bares y restaurantes: el negocio que nunca falta en España.'),
    S('comercio', 'Casa de comercio', '🏪', 1800, 0, .10, .25, .5, 1.5, [], 'Tienda, almacén y distribución. Lo que mueve un pueblo, una ciudad o un puerto.'),
    S('ultramar', 'Comercio con Ultramar', '⛵', 1800, 1898, .14, .40, .6, 8, ['puerto', 'ultramar'], 'Azúcar, tabaco, café y esclavos hasta que se perdieron las colonias; vino y harina de vuelta.'),
    S('textil', 'Fábrica textil', '🧵', 1830, 0, .11, .30, .6, 6, ['industria'], 'Hilaturas de algodón, lana y seda. El motor de la industrialización catalana.'),
    S('minas', 'Minería', '⛏', 1840, 0, .15, .45, .9, 10, ['minas'], 'Hierro, carbón, plomo y mercurio. Fortunas enormes o ruinas a mitad de galería.'),
    S('siderurgia', 'Siderurgia y metal', '🏭', 1840, 0, .10, .30, .7, 25, ['industria', 'minas'], 'Altos hornos, forjas y talleres metalúrgicos.'),
    S('naviera', 'Naviera y astilleros', '🚢', 1840, 0, .12, .40, .8, 15, ['puerto'], 'Buques de carga y pasaje, astilleros y fletes. Los ciclos del comercio mundial al por mayor.'),
    S('ferrocarril', 'Ferrocarril', '🚂', 1848, 1941, .08, .35, .6, 80, [], 'Concesiones ferroviarias: la mayor inversión del siglo XIX y, hasta la creación de RENFE en 1941, un negocio privado.'),
    S('banca', 'Banca y casa de banca', '🏦', 1830, 0, .12, .25, .5, 40, ['corte', 'capital'], 'Prestar dinero con garantías, descontar letras y financiar a los demás.'),
    S('seguros', 'Seguros', '🛡', 1870, 0, .11, .20, .4, 15, ['corte', 'capital'], 'Seguros de vida, incendios y transportes.'),
    S('electricidad', 'Electricidad', '💡', 1890, 0, .09, .20, .4, 30, [], 'Saltos de agua, centrales y redes de distribución.'),
    S('quimica', 'Química y farmacia', '🧪', 1890, 0, .12, .25, .5, 15, ['industria'], 'Abonos, explosivos, colorantes, medicamentos.'),
    S('construccion', 'Construcción y promoción', '🏗', 1850, 0, .14, .45, 1.0, 4, [], 'Edificar y vender. Muy rentable en el boom y letal en la crisis.'),
    S('conservas', 'Conservas y alimentación', '🥫', 1850, 0, .09, .22, .35, 4, ['puerto', 'campo'], 'Conservas de pescado, verdura y embutidos para toda España y para fuera.'),
    S('medios', 'Prensa y medios', '📰', 1830, 0, .09, .30, .5, 8, ['corte', 'capital'], 'Periódicos, revistas, radio y televisión: poder, influencia y a veces pérdidas.', { pres: .2, inf: .3 }),
    S('automocion', 'Automoción y componentes', '🚗', 1950, 0, .12, .30, .7, 30, ['industria'], 'Montaje de coches y fábricas de piezas, desde que arrancó la Seat en 1950.'),
    S('turismo', 'Hoteles y turismo', '🏖', 1955, 0, .13, .30, .6, 10, ['costa'], 'Hoteles, apartamentos y servicios para los millones de visitantes que llegan a España.'),
    S('distribucion', 'Supermercados y distribución', '🛒', 1960, 0, .10, .20, .3, 12, ['capital'], 'Autoservicios, supermercados y grandes superficies.'),
    S('moda', 'Moda y textil comercial', '👗', 1975, 0, .16, .30, .5, 5, [], 'Diseñar, fabricar y vender ropa a todo el mundo.'),
    S('telecom', 'Telecomunicaciones', '📡', 1980, 0, .12, .30, .5, 30, ['capital'], 'Telefonía, cable y redes.'),
    S('renovables', 'Energías renovables', '🌬', 2000, 0, .10, .35, .5, 25, [], 'Parques eólicos y solares: España fue pionera, y también sufrió los recortes retroactivos.'),
    S('tecnologia', 'Tecnología y software', '💻', 1990, 0, .17, .50, .7, 3, ['capital'], 'Software, comercio electrónico y servicios digitales: riesgo alto y crecimiento rápido.')
  ];
  D.sector = id => D.sectores.find(s => s.id === id);
  D.sectoresEn = anio => D.sectores.filter(s => anio >= s.desde && anio < s.hasta);

  /* Formas legales. resp: quién responde de las deudas; fisc: cómo tributan los beneficios. */
  D.formas = [
    { id: 'autonomo', n: 'Empresario individual', corto: 'Autónomo', desde: 1800, resp: 'ilimitada', socios: false, capMin: 0, fisc: 'persona', costeAlta: .01,
      t: 'Tú y tu negocio sois lo mismo: si quiebra, responde todo tu patrimonio.' },
    { id: 'colectiva', n: 'Sociedad colectiva', corto: 'Colectiva', desde: 1829, resp: 'ilimitada', socios: true, capMin: 0, fisc: 'persona', costeAlta: .03,
      t: 'Varios socios responden con todo su patrimonio. La forma clásica de la casa de comercio familiar («Hijos de…»).' },
    { id: 'comandita', n: 'Sociedad comanditaria', corto: 'Comandita', desde: 1829, resp: 'mixta', socios: true, capMin: 0, fisc: 'persona', costeAlta: .04,
      t: 'Unos socios gestionan con responsabilidad ilimitada y otros solo aportan capital. Útil para captar el dinero de parientes y amigos.' },
    { id: 'sa', n: 'Sociedad Anónima', corto: 'S.A.', desde: 1829, resp: 'limitada', socios: true, capMin: 2, fisc: 'sociedad', costeAlta: .06,
      t: 'Capital en acciones y responsabilidad limitada, con acceso a socios y a la bolsa. Hasta 1869 necesitaba autorización del Gobierno.' },
    { id: 'srl', n: 'Sociedad Limitada', corto: 'S.L.', desde: 1953, resp: 'limitada', socios: true, capMin: .1, fisc: 'sociedad', costeAlta: .025,
      t: 'Responsabilidad limitada sin la rigidez de la anónima: la forma preferida de las empresas familiares desde 1953.' },
    { id: 'coop', n: 'Cooperativa', corto: 'Coop.', desde: 1931, resp: 'limitada', socios: true, capMin: .05, fisc: 'sociedad', costeAlta: .015,
      t: 'Los socios trabajadores son los dueños: reparto igualitario y poca ganancia para el fundador, pero mucha estabilidad.' }
  ];
  D.forma = id => D.formas.find(f => f.id === id);
  D.formasEn = anio => D.formas.filter(f => anio >= f.desde);

  /* Estilos de vida: gasto por unidad de hogar (en ρ), criados y efecto en prestigio. */
  D.trenes = {
    frugal: { id: 'frugal', n: 'Frugal', u: .55, criados: 0, pres: -.4, t: 'Se vive con lo justo y se ahorra todo lo posible.' },
    medio: { id: 'medio', n: 'Honesto', u: .8, criados: .4, pres: 0, t: 'Casa decente, mesa puesta y alguna ayuda en la casa.' },
    senorial: { id: 'senorial', n: 'Señorial', u: 1.5, criados: 3, pres: .5, t: 'Casa con servicio, carruaje o coche, fiestas, palco en el teatro.' },
    fastuoso: { id: 'fastuoso', n: 'Fastuoso', u: 3, criados: 10, pres: 1.1, t: 'Palacio abierto, bailes, caballerizas y secretarios: se nota, y se paga.' }
  };

  /* Etiqueta social según el patrimonio neto, en rentas medias (ρ) */
  D.clases = [
    [0, 'Humilde'], [3, 'Modesta'], [15, 'Acomodada'], [60, 'Gran propietaria'], [250, 'Alta burguesía'], [1000, 'Gran fortuna'], [5000, 'Potentados']
  ];
  D.claseSocial = rho => { let c = D.clases[0][1]; for (const [m, n] of D.clases) if (rho >= m) c = n; return c; };
})(window.ESPANA);
