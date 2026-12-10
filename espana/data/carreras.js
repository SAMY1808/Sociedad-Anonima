/* Carreras y oficios. Cada nivel: n = nombre, r = renta anual en rentas medias (ρ), p = prestigio, i = influencia.
   La época y el sexo filtran quién puede ejercer: las mujeres llegaron más tarde a casi todo. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const D = C.DATA = C.DATA || {};

  /* Quién puede ejercer según el año: 'HM', 'H', 'M' o '' */
  const todos = () => 'HM';
  const desdeM = a => anio => anio >= a ? 'HM' : 'H';
  const soloH = () => 'H';
  const L = (n, r, p, i) => ({ n, r, p, i });

  D.carreras = [
    { id: 'rentista', n: 'Vivir de las rentas', ic: '🎩', desde: 1800, sexo: todos, educ: 0, ini: 18, ret: 99, niveles: [L('Rentista', 0, 0, 0)], bono: {},
      t: 'Sin oficio: tu tiempo es para la sociedad, las visitas y los negocios ajenos. Gran prestigio si hay fortuna, y mal visto si no la hay.' },
    { id: 'hacendado', n: 'Hacendado', ic: '🌾', desde: 1800, sexo: todos, educ: 0, ini: 18, ret: 99, niveles: [L('Hacendado', 0, 0, 0)], bono: { rus: 1.1 },
      t: 'Administras tus tierras en persona: mejores cosechas y mejores arrendatarios.' },
    { id: 'empresario', n: 'Empresario', ic: '🏭', desde: 1800, sexo: todos, educ: 0, ini: 18, ret: 99, niveles: [L('Empresario', 0, 0, 0)], bono: { emp: 1.1 },
      t: 'Diriges tus negocios tú mismo: más rendimiento, pero no puedes con muchas empresas a la vez.' },
    { id: 'jornalero', n: 'Jornalero y obrero', ic: '⛏', desde: 1800, sexo: todos, educ: 0, ini: 12, ret: 70, niveles: [L('Peón', .7, 0, 0), L('Oficial', 1.0, 1, 0), L('Capataz', 1.5, 3, 2)], bono: {},
      t: 'Trabajo manual en el campo, la mina o la fábrica. Sueldo escaso, pero seguro mientras haya trabajo.' },
    { id: 'artesano', n: 'Artesano y autónomo', ic: '🔨', desde: 1800, sexo: todos, educ: 1, ini: 14, ret: 75, niveles: [L('Aprendiz', .6, 0, 0), L('Oficial', 1.0, 1, 0), L('Maestro', 1.7, 3, 2)], bono: {},
      t: 'Zapatero, herrero, panadero, fontanero o electricista: oficio con taller propio.' },
    { id: 'comercio', n: 'Comerciante', ic: '🏪', desde: 1800, sexo: todos, educ: 1, ini: 16, ret: 80, niveles: [L('Dependiente', .8, 0, 0), L('Encargado', 1.4, 2, 1), L('Comerciante', 2.6, 6, 5)], bono: { emp: 1.04 },
      t: 'Del mostrador a la casa de comercio propia.' },
    { id: 'funcionario', n: 'Funcionario', ic: '📋', desde: 1800, sexo: anio => anio >= 1930 ? 'HM' : 'H', educ: 1, ini: 20, ret: 70,
      niveles: [L('Auxiliar', 1.0, 1, 1), L('Oficial', 1.6, 3, 3), L('Jefe de negociado', 2.8, 6, 8), L('Director general', 6, 14, 25)], bono: {},
      t: 'Oposiciones, trienios y un sueldo seguro. Cargos que abren puertas.' },
    { id: 'militar', n: 'Militar', ic: '🎖', desde: 1800, sexo: anio => anio >= 1988 ? 'HM' : 'H', educ: 2, ini: 16, ret: 65, riesgo: .002,
      niveles: [L('Alférez', 1.2, 3, 2), L('Capitán', 2.2, 6, 5), L('Comandante', 3.2, 8, 8), L('Coronel', 4.8, 12, 14), L('General', 8, 22, 30)], bono: {},
      t: 'Ejército y Armada. Mucho prestigio e influencia, y en el siglo XIX, pronunciamientos.' },
    { id: 'clero', n: 'Sacerdote', ic: '⛪', desde: 1800, sexo: soloH, educ: 1, ini: 18, ret: 99, celibe: true,
      niveles: [L('Sacerdote', .9, 3, 2), L('Párroco', 1.1, 5, 4), L('Canónigo', 2.5, 10, 12), L('Obispo', 7, 20, 28), L('Cardenal', 12, 32, 45)], bono: {},
      t: 'La Iglesia: de cura de aldea a prelado. No se casa ni tiene hijos legítimos, pero da prestigio, capellanías y mucha influencia.' },
    { id: 'religiosa', n: 'Religiosa', ic: '🕊', desde: 1800, sexo: () => 'M', hasta: 1990, educ: 0, ini: 17, ret: 99, celibe: true,
      niveles: [L('Novicia', 0, 1, 0), L('Monja', 0, 3, 1), L('Priora', 0, 6, 4), L('Abadesa', 0, 10, 8)], bono: {},
      t: 'El convento: una salida honrosa para una hija sin dote, que además reza por la familia.' },
    { id: 'jurista', n: 'Abogado y juez', ic: '⚖', desde: 1800, sexo: anio => anio >= 1925 ? 'HM' : 'H', educ: 3, ini: 23, ret: 72,
      niveles: [L('Pasante', .9, 1, 1), L('Abogado', 2.0, 5, 4), L('Juez o fiscal', 3.0, 8, 8), L('Magistrado', 5, 14, 16), L('Magistrado del Supremo', 8, 22, 28)], bono: {},
      t: 'Pleitos, juzgados y tribunales. Imprescindible para quien tiene propiedades.' },
    { id: 'notario', n: 'Notario y registrador', ic: '🖋', desde: 1850, sexo: anio => anio >= 1950 ? 'HM' : 'H', educ: 3, ini: 26, ret: 75, dura: true,
      niveles: [L('Notario', 5.5, 10, 8), L('Notario de gran ciudad', 11, 16, 16)], bono: { legal: .6 },
      t: 'Una de las oposiciones más duras de España y una de las mejores rentas. Ahorra gastos legales a la familia.' },
    { id: 'medico', n: 'Médico', ic: '⚕', desde: 1800, sexo: anio => anio >= 1910 ? 'HM' : 'H', educ: 3, ini: 25, ret: 72, riesgo: .0015,
      niveles: [L('Médico rural', 1.5, 4, 2), L('Médico', 2.5, 7, 5), L('Jefe de servicio', 4.5, 12, 9), L('Catedrático de Medicina', 6.5, 18, 14)], bono: { salud: 1 },
      t: 'Medicina: la salud de la familia mejora con un médico dentro.' },
    { id: 'ingeniero', n: 'Ingeniero y arquitecto', ic: '📐', desde: 1802, sexo: anio => anio >= 1930 ? 'HM' : 'H', educ: 3, ini: 25, ret: 72,
      niveles: [L('Ingeniero', 2.0, 5, 3), L('Ingeniero jefe', 3.8, 9, 7), L('Director', 7, 16, 16)], bono: { emp: 1.04 },
      t: 'Caminos, minas, industriales y arquitectura: quienes hicieron los ferrocarriles y las fábricas.' },
    { id: 'catedratico', n: 'Profesor y científico', ic: '🔬', desde: 1800, sexo: anio => anio >= 1920 ? 'HM' : 'H', educ: 4, ini: 27, ret: 70,
      niveles: [L('Auxiliar', 1.0, 3, 1), L('Profesor', 2.0, 7, 3), L('Catedrático', 4.0, 14, 8), L('Académico', 5.5, 24, 14)], bono: {},
      t: 'Universidad e investigación. Poco dinero y mucho respeto.' },
    { id: 'politico', n: 'Político', ic: '🏛', desde: 1800, sexo: anio => anio >= 1931 && !(anio >= 1939 && anio < 1976) ? 'HM' : 'H', educ: 2, ini: 25, ret: 99,
      niveles: [L('Concejal', .3, 3, 6), L('Alcalde', 1.0, 7, 14), L('Diputado', 3.0, 12, 24), L('Ministro', 6.0, 20, 40)], bono: {},
      t: 'Concejalías, alcaldías, Cortes y ministerios. Poder, contratos y riesgos.' },
    { id: 'diplomatico', n: 'Diplomático', ic: '🌍', desde: 1800, sexo: anio => anio >= 1978 ? 'HM' : 'H', educ: 3, ini: 25, ret: 70,
      niveles: [L('Agregado', 1.6, 4, 3), L('Secretario de embajada', 2.6, 8, 8), L('Embajador', 6, 16, 22)], bono: {},
      t: 'Carrera diplomática: salones, mundo y contactos.' },
    { id: 'periodista', n: 'Periodista y escritor', ic: '✒', desde: 1830, sexo: anio => anio >= 1900 ? 'HM' : 'H', educ: 2, ini: 20, ret: 80,
      niveles: [L('Redactor', 1.0, 2, 2), L('Cronista', 1.8, 6, 6), L('Director o escritor consagrado', 3.5, 14, 14)], bono: {},
      t: 'La pluma como oficio: poca renta y mucha influencia.' },
    { id: 'artista', n: 'Artista', ic: '🎨', desde: 1800, sexo: todos, educ: 1, ini: 18, ret: 99, vol: .5,
      niveles: [L('Aprendiz', .5, 1, 0), L('Artista', 1.2, 5, 2), L('Maestro reconocido', 3.5, 14, 6), L('Genio consagrado', 7, 28, 12)], bono: {},
      t: 'Pintor, músico, arquitecto o actor. Unos mueren de hambre y otros pasan a la historia.' },
    { id: 'torero', n: 'Torero', ic: '🐂', desde: 1800, sexo: anio => anio >= 1975 ? 'HM' : 'H', educ: 0, ini: 16, ret: 46, riesgo: .014, vol: .6,
      niveles: [L('Novillero', .5, 2, 0), L('Matador', 4, 12, 6), L('Figura del toreo', 15, 26, 14)], bono: {},
      t: 'Del hambre a la gloria en la plaza, con cornadas de por medio. Las mujeres no pudieron torear desde 1908 hasta 1974.' },
    { id: 'deportista', n: 'Deportista profesional', ic: '⚽', desde: 1920, sexo: anio => anio >= 1975 ? 'HM' : 'H', educ: 0, ini: 17, ret: 36, riesgo: .0006, vol: .5,
      niveles: [L('Promesa', .8, 1, 0), L('Profesional', 3, 6, 3), L('Estrella', 14, 18, 8)], bono: {},
      t: 'Fútbol, ciclismo, tenis y baloncesto: carrera corta, fama larga.' }
  ];
  D.carrera = id => D.carreras.find(c => c.id === id);
  D.carrerasPara = (sexo, anio) => D.carreras.filter(c => anio >= c.desde && anio < (c.hasta || 9999) && c.sexo(anio).includes(sexo));
  D.educacion = ['Sin letras', 'Primeras letras', 'Bachillerato', 'Estudios superiores', 'Doctorado o extranjero'];

  /* Rasgos de carácter. gasto/rend/vol/fert: multiplicadores; pres/inf: efecto anual; talento/salud: ajuste inicial. */
  D.rasgos = [
    { id: 'prudente', n: 'Prudente', ic: '🧭', vol: .8, t: 'Mide los riesgos: menos altibajos en los negocios.' },
    { id: 'audaz', n: 'Audaz', ic: '🦅', vol: 1.3, rend: 1.08, t: 'Se juega mucho: gana más o pierde más.' },
    { id: 'ahorrador', n: 'Ahorrador', ic: '🐜', gasto: .88, pres: -.15, t: 'Gasta poco; no luce tanto.' },
    { id: 'derrochador', n: 'Derrochador', ic: '🎭', gasto: 1.2, pres: .3, t: 'Vive a lo grande: gasta más y se le nota.' },
    { id: 'devoto', n: 'Devoto', ic: '⛪', pres: .12, inf: .1, esc: .7, t: 'Misa diaria y buena fama entre los curas.' },
    { id: 'estudioso', n: 'Estudioso', ic: '📚', talento: 8, t: 'Lee, aprende y se nota.' },
    { id: 'ambicioso', n: 'Ambicioso', ic: '🔥', inf: .3, vol: 1.1, rend: 1.04, t: 'Quiere subir y no descansa.' },
    { id: 'carismatico', n: 'Carismático', ic: '✨', pres: .3, inf: .15, t: 'La gente lo sigue y lo recuerda.' },
    { id: 'mujeriego', n: 'Seductor', ic: '🌹', esc: 1.8, fert: 1.12, t: 'Mucho éxito en sociedad y mucho que explicar en casa.' },
    { id: 'jugador', n: 'Jugador', ic: '🃏', gasto: 1.08, vol: 1.2, t: 'El casino y las cartas le tiran.' },
    { id: 'caritativo', n: 'Caritativo', ic: '🤲', gasto: 1.04, pres: .3, t: 'Da limosna, funda y socorre; su nombre vale más.' },
    { id: 'avaro', n: 'Avaro', ic: '🪙', gasto: .8, pres: -.3, t: 'Cuenta cada céntimo y se nota.' },
    { id: 'enfermizo', n: 'Enfermizo', ic: '🤒', salud: -12, t: 'De salud delicada.' },
    { id: 'robusto', n: 'Robusto', ic: '💪', salud: 10, t: 'Salud de hierro.' }
  ];
  D.rasgo = id => D.rasgos.find(r => r.id === id);
})(window.ESPANA);
