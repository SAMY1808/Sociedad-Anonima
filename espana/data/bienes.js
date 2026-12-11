/* Catálogo de propiedades. v = [mín, máx] en rentas medias anuales (ρ) con los precios en su nivel normal.
   El mercado (índices de tierra, inmuebles y arte) los mueve después. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const D = C.DATA = C.DATA || {};
  const w = s => s.split(/\s*,\s*/);

  D.tiposBien = {
    casa: { n: 'Casa', ic: '🏠', idx: 'inmueble' },
    piso: { n: 'Piso', ic: '🏢', idx: 'inmueble' },
    local: { n: 'Local o edificio de rentas', ic: '🏬', idx: 'inmueble' },
    solar: { n: 'Solar y suelo', ic: '📐', idx: 'inmueble' },
    finca: { n: 'Finca rústica', ic: '🌾', idx: 'tierra' },
    arte: { n: 'Joyas y obras de arte', ic: '🖼', idx: 'arte' }
  };

  /* rf: factor sobre la renta de referencia · desde/hasta: años en que existe en el mercado */
  const S = (id, tipo, n, ic, v, o) => Object.assign({ id, tipo, n, ic, v, rf: 1, desde: 1800, hasta: 9999 }, o || {});
  D.subBien = [
    S('casa_humilde', 'casa', 'Casa humilde', '🏚', [1.5, 4]),
    S('casa_familia', 'casa', 'Casa de familia', '🏠', [5, 12]),
    S('casa_solariega', 'casa', 'Casa solariega', '🏡', [15, 40], { rf: .8 }),
    S('palacete', 'casa', 'Palacete', '🏛', [45, 130], { rf: .7, desde: 1830 }),
    S('palacio', 'casa', 'Palacio', '🏰', [140, 480], { rf: .55 }),
    S('piso', 'piso', 'Piso', '🏢', [2.5, 9], { desde: 1860 }),
    S('piso_senorial', 'piso', 'Piso señorial', '🏢', [9, 28], { desde: 1860, rf: .9 }),
    S('atico', 'piso', 'Ático', '🌆', [22, 70], { desde: 1960, rf: .8 }),
    S('tienda', 'local', 'Tienda o taller con vivienda', '🏪', [2, 7]),
    S('vecindad', 'local', 'Casa de vecindad (pisos de alquiler)', '🏘', [18, 70], { desde: 1850, rf: 1.1 }),
    S('oficinas', 'local', 'Edificio de oficinas', '🏙', [60, 300], { desde: 1900, rf: 1.05 }),
    S('solar', 'solar', 'Solar en el ensanche', '📐', [2, 18], { desde: 1850, rf: 0 }),
    S('urbanizable', 'solar', 'Suelo urbanizable', '🏗', [8, 80], { desde: 1956, rf: 0 }),
    S('cereal', 'finca', 'Tierras de cereal', '🌾', [4, 35]),
    S('olivar', 'finca', 'Olivar', '🫒', [6, 55]),
    S('vina', 'finca', 'Viñedo', '🍇', [6, 60]),
    S('huerta', 'finca', 'Huerta de regadío', '🥬', [8, 70]),
    S('dehesa', 'finca', 'Dehesa', '🌳', [15, 140]),
    S('naranjos', 'finca', 'Naranjal', '🍊', [10, 80]),
    S('monte', 'finca', 'Monte y pinar', '🌲', [3, 25]),
    S('prado', 'finca', 'Prados y ganado', '🐄', [3, 22]),
    S('cortijo', 'finca', 'Cortijo (gran latifundio)', '🏜', [60, 380]),
    S('masia', 'finca', 'Masía', '🏡', [10, 60]),
    S('caserio', 'finca', 'Caserío con tierras', '🏠', [10, 45]),
    S('pazo', 'finca', 'Pazo con tierras', '🏰', [25, 140]),
    S('joyas', 'arte', 'Joyas de la familia', '💍', [1, 15]),
    S('coleccion', 'arte', 'Colección de arte', '🖼', [10, 200])
  ];
  D.sub = id => D.subBien.find(s => s.id === id);

  D.calles = anio => w('calle Mayor, calle Real, calle del Carmen, calle de la Paz, calle San Pedro, plaza del Ayuntamiento, paseo de la Alameda, calle de la Amargura, calle del Pozo, calle Ancha, calle de los Mesones, calle de San Miguel').concat(
    anio >= 1812 && anio < 1814 ? ['plaza de la Constitución'] : [],
    anio >= 1814 && anio < 1931 ? ['calle del Rey'] : [],
    anio >= 1931 && anio < 1939 ? ['calle de la República', 'avenida de Pablo Iglesias'] : [],
    anio >= 1939 && anio < 1976 ? ['avenida del Generalísimo', 'calle de José Antonio'] : [],
    anio >= 1978 ? ['avenida de la Constitución', 'calle de Cervantes'] : []);
})(window.ESPANA);
