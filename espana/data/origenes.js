/* Orígenes sociales: de dónde viene la casa a la que perteneces. riq = fortuna inicial en rentas medias (ρ).
   La composición (mix) la reparte el generador de mundo.js entre dinero, casa, tierras, negocios y valores. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const D = C.DATA = C.DATA || {};
  const O = (id, ic, desde, hasta, riq, o) => Object.assign({ id, ic, desde, hasta: hasta || 9999, riq, educ: 1, tren: 'medio', pres: 30, inf: 10, oficios: [] }, o);

  D.origenes = [
    O('jornalero', '⛏', 1800, 0, [1.2, 3.5], { tren: 'frugal', pres: 12, inf: 4, oficios: ['jornalero'], educ: 0,
      n: a => a < 1860 ? 'Jornalero' : a < 1990 ? 'Obrero' : 'Trabajador asalariado',
      t: a => a < 1900 ? 'Vives de tu jornal: sol a sol, sin tierra propia y con la esperanza de un golpe de suerte, de emigrar o de que tus hijos suban un peldaño.' : 'Vives de tu sueldo. Un ahorro, una casa pequeña y la ambición de que la siguiente generación llegue más lejos.',
      mix: { cash: .35, casa: [.65, ['casa_humilde']] } }),
    O('labrador', '🌱', 1800, 0, [8, 26], { tren: 'frugal', pres: 22, inf: 8, oficios: ['hacendado'], educ: 1,
      n: a => a < 1980 ? 'Labrador' : 'Agricultor',
      t: () => 'Trabajas tu propia tierra, poca pero tuya: la casa, un par de fincas y los animales. Orgullo de propietario y miedo a las malas cosechas.',
      mix: { cash: .1, casa: [.2, ['casa_familia']], rural: [.7, [1, 3]] } }),
    O('artesano', '🔨', 1800, 0, [9, 30], { tren: 'frugal', pres: 25, inf: 10, oficios: ['artesano', 'comercio'], educ: 1,
      n: a => a < 1950 ? 'Artesano y menestral' : 'Autónomo y pequeño comerciante',
      t: a => a < 1950 ? 'Un taller con tu nombre en la puerta, aprendices y una clientela de barrio: el orgullo del oficio bien hecho.' : 'Tu propio negocio: un bar, un taller, una tienda o un despacho. Libre, pero sin vacaciones.',
      mix: { cash: .2, casa: [.4, ['tienda', 'casa_familia']], empresa: [.4, ['comercio', 'hosteleria', 'textil'], 'autonomo'] } }),
    O('comerciante', '🏪', 1800, 0, [35, 120], { pres: 38, inf: 22, oficios: ['empresario', 'comercio'], educ: 2,
      n: a => a < 1950 ? 'Comerciante' : 'Empresario',
      t: () => 'Tu familia lleva una casa de comercio con nombre en la plaza. Tienes crédito, clientes y proveedores, y algo que perder.',
      mix: { cash: .2, cartera: .05, casa: [.15, ['casa_familia', 'piso_senorial']], urbano: [.1, ['tienda', 'vecindad']], empresa: [.5, ['comercio', 'hosteleria', 'conservas', 'vino', 'textil'], 'sociedad'] } }),
    O('profesional', '🎓', 1830, 0, [22, 70], { pres: 40, inf: 25, oficios: ['jurista', 'medico', 'ingeniero', 'notario', 'catedratico', 'periodista', 'artista'], educ: 3,
      n: () => 'Profesional liberal',
      t: () => 'Abogado, médico, ingeniero, notario… Tu fortuna es tu cabeza y tu apellido. La casa depende de tu oficio y de tus relaciones.',
      mix: { cash: .2, cartera: .3, casa: [.3, ['casa_familia', 'piso_senorial']], arte: .05 } }),
    O('funcionario', '📋', 1800, 0, [14, 45], { pres: 38, inf: 32, oficios: ['funcionario', 'militar', 'politico'], educ: 2,
      n: () => 'Funcionario o militar',
      t: () => 'Tu casa vive del Estado: un sueldo seguro, un uniforme o unas oposiciones ganadas, y una red de favores que pesa más que el dinero.',
      mix: { cash: .2, cartera: .2, casa: [.4, ['casa_familia', 'piso']], urbano: [.2, ['tienda']] } }),
    O('hidalgo', '🌳', 1800, 0, [100, 320], { tren: 'senorial', pres: 58, inf: 40, oficios: ['hacendado', 'rentista'], educ: 2,
      n: a => a < 1960 ? 'Hidalgo o terrateniente' : 'Gran propietario agrícola',
      t: a => a < 1960 ? 'Una casa solariega con escudo, tierras que dan renta y un apellido de los de toda la vida. Cuesta aparentar lo que se es.' : 'Fincas heredadas de generaciones, en manos de arrendatarios y aparceros, y una casa con historia.',
      mix: { cash: .08, cartera: .07, casa: [.2, ['casa_solariega', 'palacete']], rural: [.65, [2, 5]] } }),
    O('industrial', '🏭', 1840, 0, [150, 520], { tren: 'senorial', pres: 55, inf: 45, oficios: ['empresario'], educ: 2,
      n: () => 'Industrial',
      t: () => 'Tu familia levantó una fábrica, una mina o un astillero y la hizo crecer. Eres nueva potencia: te falta el apellido que tienen los de arriba.',
      mix: { cash: .1, cartera: .1, casa: [.1, ['palacete', 'casa_solariega']], empresa: [.7, ['textil', 'minas', 'siderurgia', 'naviera', 'conservas', 'quimica', 'construccion', 'electricidad', 'automocion'], 'sociedad'] } }),
    O('banquero', '🏦', 1830, 0, [250, 800], { tren: 'senorial', pres: 62, inf: 60, oficios: ['empresario'], educ: 3,
      n: () => 'Banquero y financiero',
      t: () => 'Tu casa presta a particulares, empresas y a veces al propio Estado. Se dice que quien debe te debe también un favor.',
      mix: { cash: .1, cartera: .2, casa: [.1, ['palacio', 'palacete']], arte: .05, empresa: [.55, ['banca'], 'sociedad'] } }),
    O('indiano', '🌴', 1810, 0, [90, 380], { pres: 40, inf: 25, oficios: ['empresario', 'rentista'], educ: 1,
      desdeHasta: [[1810, 1935], [1955, 1985]],
      n: a => a < 1940 ? 'Indiano de vuelta' : 'Emigrante retornado',
      t: a => a < 1940 ? 'Hiciste «las Américas» en Cuba, México o Argentina y has vuelto al pueblo con una fortuna y un palacete que desafía a los de siempre.' : 'Volviste de Alemania, Suiza o Venezuela con los ahorros de media vida y la idea de montar algo propio.',
      mix: { cash: .4, cartera: .1, casa: [.25, ['palacete', 'casa_solariega']], empresa: [.2, ['comercio', 'hosteleria', 'turismo', 'construccion'], 'sociedad'] } }),
    O('noble', '👑', 1800, 0, [350, 1400], { tren: 'senorial', pres: 80, inf: 55, oficios: ['rentista', 'hacendado', 'militar', 'diplomatico', 'politico'], educ: 2, titulo: true,
      n: () => 'Casa noble titulada',
      t: a => a < 1841 ? 'Tu casa tiene título, palacio y un mayorazgo que pasa al primogénito sin dividirse. La Historia ha sido buena con tus antepasados, y no sabe si lo será contigo.' : 'Tu casa tiene título, palacio y siglos de apellido. Tienes más prestigio que liquidez y un patrimonio muy heterogéneo.',
      mix: { cash: .12, cartera: .1, arte: .1, casa: [.18, ['palacio']], rural: [.5, [3, 6]] } }),
    O('emprendedor', '🚀', 1990, 0, [12, 45], { pres: 40, inf: 22, oficios: ['empresario', 'ingeniero'], educ: 3,
      n: () => 'Emprendedor',
      t: () => 'Una idea, un socio y una sociedad limitada recién registrada. El mercado es global y el riesgo, también.',
      mix: { cash: .25, casa: [.3, ['piso']], empresa: [.45, ['tecnologia', 'moda', 'distribucion', 'renovables', 'turismo'], 'srl'] } })
  ];
  D.origen = id => D.origenes.find(o => o.id === id);
  D.origenDisponible = (o, anio) => {
    if (o.desdeHasta) return o.desdeHasta.some(([a, b]) => anio >= a && anio <= b);
    return anio >= o.desde && anio < o.hasta;
  };
  D.origenesEn = anio => D.origenes.filter(o => D.origenDisponible(o, anio));
})(window.ESPANA);
