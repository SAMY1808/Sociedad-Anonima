/* Las 17 comunidades autónomas: carácter, derecho civil que las rige, vocación económica,
   ciudades y la fiscalidad (estilizada) de sucesiones y patrimonio. Los años de las bonificaciones son aproximados. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const D = C.DATA = C.DATA || {};

  /* vocación: multiplicador de la rentabilidad de cada sector en la región (1 = normal) */
  const R = [
    { id: 'AND', n: 'Andalucía', de: 'de', der: 'comun', cap: 'Sevilla', grupo: 'cas',
      car: 'Latifundios y olivares, las viñas de Jerez y los puertos que miraron a América. Tierra de cacique, señorito y sol.',
      voc: { aceite: 1.3, vino: 1.2, agro: 1.1, ganaderia: 1.05, turismo: 1.25, minas: 1.15, ultramar: 1.25, naviera: 1.05, toros: 1.3 },
      fincas: { olivar: 4, cereal: 3, vina: 2, cortijo: 1.5, dehesa: 1, huerta: 1 },
      suc: [[1997, 0], [2022, .99]], pat: [[2022, 1]] },
    { id: 'ARA', n: 'Aragón', de: 'de', der: 'ara', cap: 'Zaragoza', grupo: 'cas',
      car: 'Tierra de fueros y de «casas» que no se parten. Secano, regadío del Ebro, energía hidráulica y una industria discreta.',
      voc: { agro: .95, electricidad: 1.15, automocion: 1.1, ganaderia: 1.05, vino: 1.05 },
      fincas: { cereal: 4, huerta: 2, vina: 1, dehesa: .5 },
      suc: [[1997, 0], [2008, .5], [2018, .65]], pat: [] },
    { id: 'AST', n: 'Asturias', de: 'de', der: 'comun', cap: 'Oviedo', grupo: 'nor',
      car: 'Carbón, acero y astilleros; prados verdes, sidra e indianos que volvieron de Cuba y México con fortuna.',
      voc: { minas: 1.3, siderurgia: 1.15, naviera: 1.1, ganaderia: 1.05, conservas: 1.05 },
      fincas: { prado: 4, monte: 2, caserio: 1 },
      suc: [[1997, 0], [2008, .15]], pat: [] },
    { id: 'BAL', n: 'Baleares', de: 'de las', der: 'bal', cap: 'Palma', grupo: 'bal',
      car: 'Islas de mar y de visitantes. Del calzado y el comercio marítimo al turismo, el negocio de toda una época.',
      voc: { turismo: 1.5, construccion: 1.1, hosteleria: 1.2, comercio: 1.05 },
      fincas: { huerta: 2, cereal: 2, vina: 1, monte: 2 },
      suc: [[1997, 0], [2008, .5], [2023, .99]], pat: [[2008, .5]] },
    { id: 'CAN', n: 'Canarias', de: 'de', der: 'comun', cap: 'Las Palmas y Santa Cruz', grupo: 'can',
      car: 'Puertos francos, plátano, tomate y emigración a Cuba y Venezuela. Un régimen fiscal propio y mucho Atlántico.',
      voc: { turismo: 1.3, comercio: 1.1, naviera: 1.1, agro: 1.0, hosteleria: 1.15 },
      fincas: { huerta: 4, naranjos: 1, monte: 1, vina: 1 },
      suc: [[1997, 0], [2008, .99]], pat: [[2008, .5]] },
    { id: 'CNT', n: 'Cantabria', de: 'de', der: 'comun', cap: 'Santander', grupo: 'nor',
      car: 'Puerto de salida de la harina castellana, indianos, anchoas, química y aristocracia veraneante.',
      voc: { ultramar: 1.15, naviera: 1.1, conservas: 1.2, quimica: 1.1, banca: 1.05 },
      fincas: { prado: 4, monte: 2, caserio: 1 },
      suc: [[1997, 0], [2008, .5], [2019, .99]], pat: [[2008, .5]] },
    { id: 'CYL', n: 'Castilla y León', de: 'de', der: 'comun', cap: 'Valladolid', grupo: 'cas',
      car: 'El granero de España: trigo, ovejas y vino de Ribera y Toro. Universidades antiguas, fábricas de automoción.',
      voc: { agro: .95, ganaderia: 1.1, vino: 1.15, automocion: 1.15, textil: 1.0 },
      fincas: { cereal: 5, vina: 2, dehesa: 1.5, monte: 1 },
      suc: [[1997, 0], [2008, .99]], pat: [[2008, .5]] },
    { id: 'CLM', n: 'Castilla-La Mancha', de: 'de', der: 'comun', cap: 'Toledo', grupo: 'cas',
      car: 'Llanura de cereal, viñedo y ganado; el mercurio de Almadén y el queso manchego.',
      voc: { vino: 1.15, agro: .9, minas: 1.2, ganaderia: 1.05 },
      fincas: { cereal: 4, vina: 3, olivar: 2, dehesa: 1 },
      suc: [[1997, 0], [2018, .6]], pat: [] },
    { id: 'CAT', n: 'Cataluña', de: 'de', der: 'cat', cap: 'Barcelona', grupo: 'cat',
      car: 'Fábricas de textil y de todo, comercio, banca y una burguesía con ánimo industrial. Tierra de «hereus» y de masías.',
      voc: { textil: 1.25, comercio: 1.1, quimica: 1.15, automocion: 1.1, banca: 1.1, vino: 1.1, turismo: 1.1, moda: 1.1, medios: 1.1, tecnologia: 1.1 },
      fincas: { masia: 3, vina: 3, cereal: 2, olivar: 1, huerta: 1 },
      suc: [[1997, 0], [2011, .3]], pat: [] },
    { id: 'VAL', n: 'Comunitat Valenciana', de: 'de la', der: 'comun', cap: 'Valencia', grupo: 'val',
      car: 'Naranjos, arroz, seda, cerámica, calzado y juguete; después, playas y rascacielos en Benidorm.',
      voc: { agro: 1.2, conservas: 1.15, turismo: 1.2, textil: 1.05, construccion: 1.1, naviera: 1.05 },
      fincas: { naranjos: 4, huerta: 3, cereal: 1, vina: 1, olivar: 1 },
      suc: [[1997, 0], [2008, .5], [2022, .9]], pat: [[2008, .5]] },
    { id: 'EXT', n: 'Extremadura', de: 'de', der: 'comun', cap: 'Mérida', grupo: 'cas',
      car: 'Dehesas de encinas y cerdos ibéricos, grandes fincas y emigración. De aquí salieron conquistadores y de aquí se marcharon los hijos.',
      voc: { ganaderia: 1.2, agro: .9, minas: 1.05 },
      fincas: { dehesa: 5, cereal: 3, olivar: 1, cortijo: 1 },
      suc: [[1997, 0], [2008, .2]], pat: [] },
    { id: 'GAL', n: 'Galicia', de: 'de', der: 'gal', cap: 'Santiago de Compostela', grupo: 'gal',
      car: 'Minifundio, rías y emigración a América. Pazos, conservas de pescado, astilleros, y una moda que sale de A Coruña.',
      voc: { conservas: 1.25, naviera: 1.15, ganaderia: 1.0, agro: .85, moda: 1.2, automocion: 1.1, minas: 1.1 },
      fincas: { prado: 4, monte: 3, pazo: 1, vina: 1, huerta: 1 },
      suc: [[1997, 0], [2011, .99]], pat: [[2008, .5]] },
    { id: 'RIO', n: 'La Rioja', de: 'de', der: 'comun', cap: 'Logroño', grupo: 'cas',
      car: 'Bodegas, viñas y conservas de verdura. La fiebre del vino de 1860, cuando Francia se quedó sin cepas.',
      voc: { vino: 1.5, conservas: 1.15, agro: 1.05 },
      fincas: { vina: 6, cereal: 1, huerta: 2 },
      suc: [[1997, 0], [2008, .99]], pat: [[2008, .5]] },
    { id: 'MAD', n: 'Comunidad de Madrid', de: 'de la', der: 'comun', cap: 'Madrid', grupo: 'cas',
      car: 'La Corte: ministerios, banca, medios y contratos. Donde está el poder y, desde hace unos años, donde se pagan menos impuestos.',
      voc: { banca: 1.2, medios: 1.3, telecom: 1.15, construccion: 1.1, seguros: 1.15, comercio: 1.05, tecnologia: 1.2 },
      fincas: { cereal: 3, olivar: 1, vina: 1, huerta: 1 },
      suc: [[1997, 0], [2004, .5], [2006, .99]], pat: [[2008, 1]] },
    { id: 'MUR', n: 'Región de Murcia', de: 'de la', der: 'comun', cap: 'Murcia', grupo: 'cas',
      car: 'Huerta, conservas, las minas de La Unión y el arsenal de Cartagena.',
      voc: { agro: 1.2, conservas: 1.3, minas: 1.15, naviera: 1.05 },
      fincas: { huerta: 4, naranjos: 2, cereal: 2, olivar: 1 },
      suc: [[1997, 0], [2008, .99]], pat: [[2008, .5]] },
    { id: 'NAV', n: 'Navarra', de: 'de', der: 'nav', cap: 'Pamplona', grupo: 'nav',
      car: 'Reino con fueros propios y hacienda foral, carlismo, agricultura del Ebro y una industria moderna.',
      voc: { agro: 1.1, automocion: 1.2, renovables: 1.35, conservas: 1.15, vino: 1.05 },
      fincas: { cereal: 3, huerta: 3, vina: 2, monte: 1, caserio: 1 },
      suc: [[1900, 0], [1990, .5], [2011, 1]], pat: [] },
    { id: 'PVA', n: 'País Vasco', de: 'del', der: 'pva', cap: 'Vitoria-Gasteiz', grupo: 'eus',
      car: 'Hierro, acero, astilleros y bancos. Concierto económico propio desde 1878, caseríos y cooperativas.',
      voc: { siderurgia: 1.3, naviera: 1.3, minas: 1.25, banca: 1.25, electricidad: 1.2, conservas: 1.1, quimica: 1.05, renovables: 1.2 },
      fincas: { caserio: 5, monte: 2, vina: 1, cereal: 1, prado: 1 },
      suc: [[1900, 0], [1990, .5], [2005, 1]], pat: [] }
  ];
  D.regiones = R;
  D.region = id => R.find(r => r.id === id);

  /* Cartograma de la península en una cuadrícula (cada tile = una comunidad). */
  D.mapaAreas = [
    'GAL AST CNT PVA NAV CAT CAT',
    'GAL CYL CYL RIO ARA CAT CAT',
    'EXT CYL CYL MAD ARA VAL BAL',
    'EXT CLM CLM CLM CLM VAL .',
    'EXT AND AND AND MUR MUR .',
    '. AND AND AND . . .',
    'CAN CAN . . . . .'
  ];

  /* Ciudades jugables: w = peso al sortear, t = etiquetas. */
  const Ci = (id, n, r, w, t) => ({ id, n, r, w, t: t || [] });
  D.ciudades = [
    Ci('sevilla', 'Sevilla', 'AND', 10, ['capital', 'rio', 'ultramar']), Ci('malaga', 'Málaga', 'AND', 6, ['puerto', 'costa']),
    Ci('cordoba', 'Córdoba', 'AND', 4), Ci('granada', 'Granada', 'AND', 4), Ci('cadiz', 'Cádiz', 'AND', 4, ['puerto', 'ultramar']),
    Ci('jerez', 'Jerez de la Frontera', 'AND', 3, ['vino']), Ci('almeria', 'Almería', 'AND', 2, ['puerto']),
    Ci('jaen', 'Jaén', 'AND', 2, ['olivar']), Ci('huelva', 'Huelva', 'AND', 2, ['puerto', 'minas']),
    Ci('zaragoza', 'Zaragoza', 'ARA', 8, ['capital']), Ci('huesca', 'Huesca', 'ARA', 1.5), Ci('teruel', 'Teruel', 'ARA', 1),
    Ci('oviedo', 'Oviedo', 'AST', 4, ['capital']), Ci('gijon', 'Gijón', 'AST', 4, ['puerto']), Ci('aviles', 'Avilés', 'AST', 2, ['puerto', 'minas']),
    Ci('palma', 'Palma', 'BAL', 6, ['capital', 'puerto', 'costa']), Ci('ibiza', 'Ibiza', 'BAL', 1.5, ['puerto', 'costa']), Ci('mahon', 'Mahón', 'BAL', 1, ['puerto']),
    Ci('laspalmas', 'Las Palmas de Gran Canaria', 'CAN', 5, ['puerto', 'costa']), Ci('santacruz', 'Santa Cruz de Tenerife', 'CAN', 4, ['puerto']),
    Ci('laguna', 'La Laguna', 'CAN', 1.5),
    Ci('santander', 'Santander', 'CNT', 5, ['capital', 'puerto', 'ultramar']), Ci('comillas', 'Comillas', 'CNT', 1, ['puerto']), Ci('torrelavega', 'Torrelavega', 'CNT', 1.5),
    Ci('valladolid', 'Valladolid', 'CYL', 5, ['capital']), Ci('burgos', 'Burgos', 'CYL', 3), Ci('salamanca', 'Salamanca', 'CYL', 3, ['univ']),
    Ci('leon', 'León', 'CYL', 3), Ci('segovia', 'Segovia', 'CYL', 1.5),
    Ci('toledo', 'Toledo', 'CLM', 2.5), Ci('albacete', 'Albacete', 'CLM', 2), Ci('ciudadreal', 'Ciudad Real', 'CLM', 2, ['minas']), Ci('cuenca', 'Cuenca', 'CLM', 1),
    Ci('barcelona', 'Barcelona', 'CAT', 14, ['capital', 'puerto', 'industria', 'ultramar']), Ci('girona', 'Girona', 'CAT', 1.5), Ci('tarragona', 'Tarragona', 'CAT', 2, ['puerto']),
    Ci('lleida', 'Lleida', 'CAT', 1.5), Ci('sabadell', 'Sabadell', 'CAT', 2.5, ['industria']), Ci('reus', 'Reus', 'CAT', 1.5),
    Ci('valencia', 'Valencia', 'VAL', 10, ['capital', 'puerto']), Ci('alicante', 'Alicante', 'VAL', 5, ['puerto', 'costa']), Ci('castellon', 'Castellón de la Plana', 'VAL', 2),
    Ci('elche', 'Elche', 'VAL', 3, ['industria']), Ci('alcoy', 'Alcoy', 'VAL', 1.5, ['industria']),
    Ci('badajoz', 'Badajoz', 'EXT', 3), Ci('caceres', 'Cáceres', 'EXT', 2), Ci('merida', 'Mérida', 'EXT', 1), Ci('trujillo', 'Trujillo', 'EXT', .8),
    Ci('acoruna', 'A Coruña', 'GAL', 5, ['puerto']), Ci('vigo', 'Vigo', 'GAL', 6, ['puerto', 'industria']), Ci('santiago', 'Santiago de Compostela', 'GAL', 3, ['univ']),
    Ci('lugo', 'Lugo', 'GAL', 1.5), Ci('ourense', 'Ourense', 'GAL', 1.5), Ci('pontevedra', 'Pontevedra', 'GAL', 1.5, ['puerto']), Ci('ferrol', 'Ferrol', 'GAL', 1.5, ['puerto']),
    Ci('logrono', 'Logroño', 'RIO', 3, ['capital', 'vino']), Ci('haro', 'Haro', 'RIO', 1, ['vino']),
    Ci('madrid', 'Madrid', 'MAD', 30, ['capital', 'corte', 'univ']), Ci('alcala', 'Alcalá de Henares', 'MAD', 1.5, ['univ']), Ci('aranjuez', 'Aranjuez', 'MAD', 1),
    Ci('murcia', 'Murcia', 'MUR', 4), Ci('cartagena', 'Cartagena', 'MUR', 3, ['puerto', 'minas']), Ci('lorca', 'Lorca', 'MUR', 1.5),
    Ci('pamplona', 'Pamplona', 'NAV', 4, ['capital']), Ci('tudela', 'Tudela', 'NAV', 1),
    Ci('bilbao', 'Bilbao', 'PVA', 9, ['capital', 'puerto', 'industria', 'minas']), Ci('sansebastian', 'San Sebastián', 'PVA', 4, ['puerto', 'costa']),
    Ci('vitoria', 'Vitoria-Gasteiz', 'PVA', 3), Ci('getxo', 'Getxo', 'PVA', 1.5, ['costa'])
  ];
  D.ciudad = id => D.ciudades.find(c => c.id === id);
  D.ciudadesDe = rid => D.ciudades.filter(c => c.r === rid);

  /* Bonificación fiscal vigente de una comunidad en un año: tabla de escalones [[año, valor],…] */
  const escalon = (tabla, anio) => { let v = 0; for (const [a, x] of (tabla || [])) if (anio >= a) v = x; return v; };
  D.bonifSuc = (rid, anio) => { const r = D.region(rid); return r ? escalon(r.suc, anio) : 0; };
  D.bonifPat = (rid, anio) => { const r = D.region(rid); return r ? escalon(r.pat, anio) : 0; };
})(window.ESPANA);
