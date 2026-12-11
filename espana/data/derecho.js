/* Derecho de sucesiones de cada territorio civil. Estilizado para jugar: las cifras reflejan la lógica de cada
   régimen (cuánto está reservado a los hijos y cuánto es libre), no son un dictamen jurídico. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const D = C.DATA = C.DATA || {};

  /* reglas(anio, nHijos) → { total: reservado a los descendientes, mejora: parte de esa reserva que se puede
     dar libremente a uno de ellos, estricta: parte que se reparte a partes iguales, libre: libre disposición } */
  const mk = (total, mejora) => ({ total, mejora, estricta: Math.max(0, total - mejora), libre: 1 - total });

  D.derechos = {
    comun: {
      id: 'comun', n: 'Derecho común (Código Civil)', corto: 'Común', usufructo: .33, pactos: false, troncal: false,
      reglas: anio => anio < 1889 ? mk(4 / 5, 1 / 3) : mk(2 / 3, 1 / 3),
      t: 'Los hijos tienen reservada la «legítima»: dos tercios de la herencia. Un tercio se reparte a partes iguales; otro tercio, el de «mejora», lo puedes dar a quien quieras entre tus descendientes; el último tercio es de libre disposición. Antes del Código Civil de 1889, con las Leyes de Toro, la reserva era de cuatro quintos. El viudo o la viuda conserva el usufructo de un tercio y los pactos sobre una herencia futura están prohibidos.'
    },
    cat: {
      id: 'cat', n: 'Derecho civil de Cataluña', corto: 'Catalán', usufructo: .15, pactos: true, troncal: false,
      reglas: () => mk(1 / 4, 0),
      t: 'La legítima es solo una cuarta parte del caudal y se paga en dinero: el resto lo dejas a quien quieras. Es la tierra del «hereu», el heredero único que conserva la casa y la empresa, y de los pactos sucesorios (heretaments).'
    },
    ara: {
      id: 'ara', n: 'Derecho civil de Aragón', corto: 'Aragonés', usufructo: .5, pactos: true, troncal: false,
      reglas: () => mk(1 / 2, 1 / 2),
      t: 'La legítima es colectiva: la mitad del caudal debe quedar entre los descendientes, pero puedes repartirla entre ellos como quieras, incluso dejándola toda a uno. Tradición de «casa» y viudedad foral: el cónyuge usufructúa gran parte de los bienes.'
    },
    nav: {
      id: 'nav', n: 'Fuero Nuevo de Navarra', corto: 'Navarro', usufructo: .5, pactos: true, troncal: false,
      reglas: () => mk(0, 0),
      t: 'La mayor libertad de testar de España: la legítima navarra es meramente formal (cinco sueldos y una robada de tierra). El viudo o la viuda tiene el usufructo de fidelidad sobre los bienes.'
    },
    pva: {
      id: 'pva', n: 'Derecho civil vasco (Fuero de Bizkaia)', corto: 'Vasco', usufructo: .33, pactos: true, troncal: true,
      reglas: () => mk(1 / 3, 1 / 3),
      t: 'La legítima es colectiva y de un tercio: la puedes dejar a un solo descendiente. Los bienes troncales (el caserío) deben conservarse en la línea de la familia de la que proceden.'
    },
    gal: {
      id: 'gal', n: 'Derecho civil de Galicia', corto: 'Gallego', usufructo: .25, pactos: true, troncal: false,
      reglas: () => mk(1 / 4, 0),
      t: 'La legítima es una cuarta parte, que se paga en dinero. Existe la «mejora de labrar y poseer» y la «apartación» para que la explotación de la casa no se parta entre los hijos.'
    },
    bal: {
      id: 'bal', n: 'Derecho civil de las Baleares', corto: 'Balear', usufructo: .5, pactos: true, troncal: false,
      reglas: (anio, n) => mk(n > 4 ? 1 / 2 : 1 / 3, 0),
      t: 'La legítima es de un tercio del caudal (de la mitad si hay más de cuatro hijos). Existe la «definición»: un hijo renuncia a su legítima a cambio de una cantidad en vida.'
    }
  };

  /* Cuánto cuesta el cambio de vecindad y cómo se pierde: 10 años de residencia en otro territorio civil. */
  D.ANIOS_VECINDAD = 10;
  D.ANIOS_RESIDENCIA_FISCAL = 5;
})(window.ESPANA);
