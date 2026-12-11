/* Mundo: el generador de partidas. Funda una casa en el año elegido: su fortuna según el origen social, el jefe o la jefa,
   los padres y hermanos que ya tiene, su matrimonio y sus hijos si los hay, el título y el mayorazgo si es noble. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Efx = () => C.Efx, Pat = () => C.Patrimonio, F = () => C.Familia, Car = () => C.Carreras;
  const RHO = U.RHO;
  const enEra = (s, y) => y >= s.desde && y < s.hasta;
  const logUnif = (a, b) => Math.exp(U.rf(Math.log(a), Math.log(b)));
  const cercano = (list, objetivo) => U.pesado(list, s => Math.exp(-Math.abs(Math.log(Math.max(.01, objetivo) / (Math.sqrt(s.v[0] * s.v[1]) * RHO))) * 1.4)) || list[0];

  const Mundo = {
    /* ── Para la pantalla de creación ── */
    opciones(anio) {
      return { origenes: D().origenesEn(anio), edadMin: P().mayoria(anio), edadMax: 55, regiones: D().regiones };
    },
    preparar() { if (!C.E) U.sembrar((Math.random() * 4294967296) >>> 0); },
    regionAleatoria() { const c = U.pesado(D().ciudades, x => x.w); return { region: c.r, ciudad: c.id }; },
    ciudadAleatoria(region) { const l = D().ciudadesDe(region); return l.length ? U.pesado(l, x => x.w).id : null; },
    nombreSugerido(sexo, anio, region) { return P().nuevoNombre(sexo, anio - 28, region); },
    apellidoSugerido(region, origenId) { return P().nuevoApellido(region, origenId === 'noble' || origenId === 'hidalgo'); },
    formaEra(anio, tipo) {
      if (tipo === 'autonomo' || anio < 1829) return 'autonomo';
      if (tipo === 'srl') return anio >= 1953 ? 'srl' : 'sa';
      const t = anio < 1870 ? [['colectiva', .5], ['comandita', .3], ['sa', .2]] : anio < 1953 ? [['colectiva', .25], ['comandita', .2], ['sa', .55]] : [['srl', .55], ['sa', .35], ['comandita', .05], ['colectiva', .05]];
      return U.pesado(t, x => x[1])[0];
    },

    /* ── Vidas que ocurrieron antes de empezar ── */
    /* Simula los años de p entre «desde» y «hasta» sin dejar rastro en la crónica; si muere, queda registrado. */
    simularVida(E, p, hasta, desde) {
      const real = E.anio;
      try {
        for (let y = (desde != null ? desde : p.nac) + 1; y <= hasta; y++) {
          E.anio = y;
          const edad = y - p.nac;
          if (U.r() < P().mortalidad(E, p, edad)) { p.vivo = false; p.mue = y; p.causa = P().causa(E, p, edad); break; }
        }
      } finally { E.anio = real; }
      return p;
    },
    /* Elige estudios u oficio a quien ya tiene edad para ello */
    camino(E, p, rho) {
      const edad = P().edad(E, p);
      if (!p.vivo || p.camino || edad < Car().edadElegir(E.anio)) return;
      const c = Car().sugerir(E, p, { rho });
      p.camino = true;
      if (!c) return;
      Car().iniciar(E, p, c.id);
      if (p.oficio && !p.estudia) {
        const ant = Math.max(0, edad - c.ini);
        p.oficio.nivel = Math.min(c.niveles.length - 1, Math.floor(ant / 9));
        p.oficio.desde = E.anio - ant;
      }
    },
    /* Los hijos que una pareja tuvo entre el año «desde» y hoy */
    hijosPrevios(E, m, h, desde, hoy) {
      const real = E.anio, nuevos = [];
      try {
        for (let y = desde; y < hoy; y++) {
          E.anio = y;
          const em = y - m.nac;
          if (em < 15 || em > 49) continue;
          if (U.r() >= F().pNacer(E, m, h)) continue;
          const n = U.chance(.011) ? 2 : 1;
          for (let i = 0; i < n; i++) { const b = F().nacer(E, m, h); b.rama = m.rama === 'casa' || h.rama === 'casa' ? 'casa' : 'fuera'; nuevos.push(b); }
        }
      } finally { E.anio = real; }
      for (const b of nuevos) Mundo.simularVida(E, b, hoy);
      return nuevos;
    },
    /* Casa a p en el año y con alguien de su entorno, sin gastos ni crónica. */
    casarPrevio(E, p, y, rho, cj) {
      const real = E.anio; E.anio = y;
      try {
        /* cj = { nombre?, circulo? }: lo que el jugador pidió al crear la partida sobre su pareja */
        cj = cj || {};
        const c = F().candidato(E, p, Object.assign(rho ? { rho } : {}, cj.circulo ? { circulo: cj.circulo } : {}));
        if (cj.nombre) c.attrs.n = U.limpia(cj.nombre, 30) || c.attrs.n;
        const casa = p.rama === 'casa';
        const s = P().crear(E, Object.assign({}, c.attrs, { rama: casa ? 'casa' : 'fuera', patri: 0 }));
        s.conyuge = p.id; p.conyuge = s.id; s.boda = p.boda = y; s.vecindad = p.vecindad; s.region = p.region; s.afin = p.afin = c.afin;
        if (casa) s.ciudad = E.casa.ciudad;
        s.vida.push([y, 'Se casa con ' + P().nombre(p)]); p.vida.push([y, 'Se casa con ' + P().nombre(s)]);
        return s;
      } finally { E.anio = real; }
    },
    /* Matrimonio e hijos de p hasta hoy. o.casado: true fuerza la boda, false la impide, undefined la deja al azar. */
    vidaPrevia(E, p, o) {
      o = o || {};
      const hoy = E.anio, edad = hoy - p.nac;
      if (edad < 17 || o.casado === false || p.celibe || p.orient === 'mismo' && hoy < 2005 && o.casado !== true) return null;
      let boda = null;
      if (o.casado === true) {
        const mu = U.serie(p.sexo === 'H' ? 'casarH' : 'casarM', hoy - 4);
        const eMax = edad - 1, eMin = Math.min(eMax, Math.max(17, edad - 14));
        boda = p.nac + Math.round(U.clamp(U.gauss(mu, 3), eMin, eMax));
      } else {
        const real = E.anio;
        try {
          for (let e = 16; e < edad && boda == null; e++) { E.anio = p.nac + e; if (U.r() < F().hazardBoda(E, p)) boda = p.nac + e; }
        } finally { E.anio = real; }
      }
      if (boda == null) return null;
      const s = Mundo.casarPrevio(E, p, boda, o.rho, o.conyuge);
      const m = p.sexo === 'M' ? p : s, h = p.sexo === 'M' ? s : p;
      Mundo.hijosPrevios(E, m, h, boda, hoy);
      return s;
    },

    /* Una finca rústica de la región, con un valor lo más cercano posible al objetivo. Devuelve { b, sobra } (sin añadirla a la casa). */
    nuevaFinca(E, objetivo, o) {
      o = o || {};
      const reg = D().region(o.region || E.casa.region), y = E.anio;
      const subs = Object.keys(reg.fincas).map(id => D().sub(id)).filter(s => s && enEra(s, y));
      const s = U.pesado(subs, x => reg.fincas[x.id] * Math.exp(-Math.abs(Math.log(Math.max(.01, objetivo) / (Math.sqrt(x.v[0] * x.v[1]) * RHO))) * 1.2)) || subs[0];
      const base = U.clamp(objetivo, s.v[0] * .5 * RHO, s.v[1] * 1.3 * RHO);
      const b = Pat().crearBien(E, s.id, { base, region: reg.id, ciudad: o.ciudad || Mundo.ciudadAleatoria(reg.id) || E.casa.ciudad, uso: o.uso || 'arriendo', compra: o.compra, heredado: !!o.heredado });
      return { b, sobra: Math.max(0, objetivo - base) };
    },

    /* ── Riqueza según el origen ── */
    riqueza(E, o, rho) {
      const W = rho * RHO, y = E.anio, reg = D().region(E.casa.region), m = o.mix || {};
      let cash = (m.cash || 0) * W;
      if (m.cartera) {
        const v = m.cartera * W;
        const mezcla = y < 1831 ? { deuda: 1 } : y < 1900 ? { deuda: .75, bolsa: .2, ext: .05 } : { deuda: .5, bolsa: .35, ext: .15 };
        for (const k of Object.keys(mezcla)) E.cartera[k] += v * mezcla[k];
      }
      if (m.casa) {
        const objetivo = m.casa[0] * W;
        const subs = (m.casa[1] || []).map(id => D().sub(id)).filter(s => s && enEra(s, y));
        const s = cercano(subs.length ? subs : [D().sub('casa_familia')], objetivo);
        const base = U.clamp(objetivo, s.v[0] * .6 * RHO, s.v[1] * 1.4 * RHO);
        cash += Math.max(0, objetivo - base);
        Pat().anadirBien(E, Pat().crearBien(E, s.id, { base, uso: 'vivienda', heredado: true }));
      }
      if (m.rural) {
        const total = m.rural[0] * W;
        let n = U.ri(m.rural[1][0], m.rural[1][1]);
        n = Math.max(1, Math.min(n, Math.floor(total / (1.8 * RHO))));
        const pesos = Array.from({ length: n }, () => Math.exp(U.gauss(0, .5))), tp = U.suma(pesos);
        for (let i = 0; i < n; i++) {
          const f = Mundo.nuevaFinca(E, total * pesos[i] / tp, { heredado: true });
          cash += f.sobra;
          Pat().anadirBien(E, f.b);
        }
      }
      if (m.urbano) {
        const objetivo = m.urbano[0] * W;
        const subs = (m.urbano[1] || []).map(id => D().sub(id)).filter(s => s && enEra(s, y));
        if (subs.length) {
          const s = cercano(subs, objetivo);
          const base = U.clamp(objetivo, s.v[0] * .6 * RHO, s.v[1] * 1.4 * RHO);
          cash += Math.max(0, objetivo - base);
          Pat().anadirBien(E, Pat().crearBien(E, s.id, { base, uso: 'alquilada', heredado: true }));
        } else cash += objetivo;
      }
      if (m.empresa) {
        const objetivo = m.empresa[0] * W;
        const sect = (m.empresa[1] || []).map(id => D().sector(id)).filter(s => s && enEra(s, y));
        const s = U.pesado(sect, x => (reg.voc[x.id] || 1)) || D().sector('comercio');
        const forma = Mundo.formaEra(y, m.empresa[2]);
        const part = forma === 'autonomo' ? 1 : U.rf(.55, 1);
        E.empresas.push(C.Empresas.crear(E, { sector: s.id, forma, valor: objetivo / part, part, fundada: y - U.ri(8, 60) }));
      }
      if (m.arte) {
        const objetivo = m.arte * W;
        const s = D().sub(objetivo > 12 * RHO ? 'coleccion' : 'joyas');
        const base = U.clamp(objetivo, s.v[0] * .5 * RHO, s.v[1] * 1.4 * RHO);
        cash += Math.max(0, objetivo - base);
        Pat().anadirBien(E, Pat().crearBien(E, s.id, { base, uso: 'guardada', heredado: true }));
      }
      E.efectivo += cash;
    },

    /* ── La casa y su gente ── */
    familiaOrigen(E, J, o, rho) {
      const y = E.anio, region = E.casa.region, noble = o.id === 'noble' || o.id === 'hidalgo';
      const oficioDe = sexo => {
        const l = o.oficios.map(id => D().carrera(id)).filter(c => c && Car().sexoPuede(c, sexo, y));
        return l.length ? U.pick(l).id : null;
      };
      const padre = F().nuevaPersona(E, { sexo: 'H', nac: J.nac - U.ri(24, 42), region, ciudad: J.ciudad, a1: J.a1, noble, rho, rama: 'fuera', educ: o.educ });
      const madre = F().nuevaPersona(E, { sexo: 'M', nac: J.nac - U.ri(21, 36), region, ciudad: J.ciudad, a1: J.a2, noble, rho, rama: 'fuera', educ: Math.max(0, o.educ - 1) });
      const of = oficioDe('H'); if (of) padre.oficio = { id: of, nivel: 1, desde: padre.nac + 20 };
      padre.conyuge = madre.id; madre.conyuge = padre.id;
      padre.boda = madre.boda = Math.max(J.nac - U.ri(1, 7), Math.max(padre.nac, madre.nac) + 17);
      /* El padre ya ha muerto: de ahí que heredes la casa */
      const muerte = Math.max(J.nac, y - U.ri(1, 9));
      padre.vivo = false; padre.mue = muerte; padre.rama = 'fuera';
      { const real = E.anio; E.anio = muerte; padre.causa = P().causa(E, padre, muerte - padre.nac); E.anio = real; }
      /* Hermanos mayores y menores */
      const fert = U.serie('fert', J.nac);
      const mayores = Math.max(0, Math.round(U.gauss((fert - 1) / 2, 1.3))), menores = Math.max(0, Math.round(U.gauss((fert - 1) / 2, 1.3)));
      const nacs = [];
      let a = J.nac;
      for (let i = 0; i < mayores; i++) { a -= U.ri(1, 4); if (a - madre.nac < 17 || a <= padre.boda - 1) break; nacs.push(a); }
      a = J.nac;
      for (let i = 0; i < menores; i++) { a += U.ri(1, 4); if (a - madre.nac > 45 || a > muerte) break; nacs.push(a); }
      J.padre = padre.id; J.madre = madre.id; padre.hijos.push(J.id); madre.hijos.push(J.id);
      const herm = [];
      for (const n of nacs) {
        const real = E.anio; E.anio = n;
        let h;
        try { h = F().nacer(E, madre, padre); } finally { E.anio = real; }
        h.rama = 'fuera'; herm.push(h);
      }
      padre.hijos.sort((x, z) => E.personas[x].nac - E.personas[z].nac); madre.hijos = padre.hijos.slice();
      Mundo.simularVida(E, madre, y, Math.max(...nacs.concat([J.nac])));
      for (const h of herm) Mundo.simularVida(E, h, y);
      /* La madre viuda vive con el jefe; los hermanos menores de edad también */
      if (madre.vivo) madre.rama = 'casa';
      for (const h of herm) {
        if (!h.vivo) continue;
        if (P().edad(E, h) < P().mayoria(y)) h.rama = 'casa';
        else {
          h.rama = 'fuera';
          h.patri = rho * RHO * .1 * Math.exp(U.gauss(0, .5)) / Math.max(1, herm.length);
        }
      }
      return { padre, madre, herm };
    },

    /* ── Crear una partida ── */
    nueva(opts) {
      opts = opts || {};
      const semilla = (opts.semilla != null ? opts.semilla : (Math.random() * 4294967296)) >>> 0;
      const anio = U.clamp(Math.round(opts.anio || 1900), 1800, 2025);
      const o = D().origen(opts.origen) && D().origenDisponible(D().origen(opts.origen), anio) ? D().origen(opts.origen) : U.pick(D().origenesEn(anio));
      const E = C.Estado.vacio(semilla, anio);
      C.E = E; U.sembrar(semilla);
      C.Economia.init(E);

      const sexo = opts.sexo === 'M' ? 'M' : 'H';
      let reg = D().region(opts.region), ciudad = opts.ciudad && D().ciudad(opts.ciudad) ? opts.ciudad : null;
      if (!reg) { const x = Mundo.regionAleatoria(); reg = D().region(x.region); ciudad = x.ciudad; }
      if (!ciudad || D().ciudad(ciudad).r !== reg.id) ciudad = Mundo.ciudadAleatoria(reg.id);
      const edad = U.clamp(Math.round(opts.edad || 28), P().mayoria(anio), 60);
      const noble = o.id === 'noble' || o.id === 'hidalgo';
      const rho = logUnif(o.riq[0], o.riq[1]);

      const cs = E.casa;
      cs.region = reg.id; cs.ciudad = ciudad; cs.vecindad = reg.der; cs.residHist = Array(10).fill(reg.id);
      cs.apellido = U.limpia(opts.apellido, 30) || Mundo.apellidoSugerido(reg.id, o.id);
      cs.nombre = 'Casa ' + cs.apellido;
      cs.origen = o.id; cs.tren = o.tren;
      cs.prestigio = U.clamp(o.pres + U.gauss(0, 3), 3, 95); cs.influencia = U.clamp(o.inf + U.gauss(0, 2.5), 1, 90);
      cs.escudo = { semilla: U.hash(cs.apellido + '|' + reg.id) };
      E.meta.nombrePartida = U.limpia(opts.nombrePartida, 40) || ('Casa ' + cs.apellido);

      /* El jefe */
      const J = F().nuevaPersona(E, { sexo, nac: anio - edad, region: reg.id, ciudad, a1: cs.apellido, noble, rho, rama: 'casa', educ: o.educ,
        n: U.limpia(opts.nombre, 30) || undefined, rasgos: opts.rasgos && opts.rasgos.length ? opts.rasgos.slice(0, 3) : undefined });
      if (opts.orient) J.orient = opts.orient;
      J.vecindad = reg.der;
      cs.jefe = J.id;

      Mundo.riqueza(E, o, rho);
      const fam = Mundo.familiaOrigen(E, J, o, rho);
      cs.linaje = [fam.padre.id];
      P().vida(E, J, 'Hereda la casa de su padre');

      /* Oficio del jefe */
      const elegibles = o.oficios.map(id => D().carrera(id)).filter(c => c && Car().sexoPuede(c, sexo, anio) && c.ini <= edad && !(c.celibe && opts.casado));
      let c = U.pick(elegibles);
      if (!c) { const alt = D().carrerasPara(sexo, anio).filter(x => x.ini <= edad && x.educ <= o.educ + 1 && !x.celibe); c = alt.length ? U.pick(alt) : null; }
      if (c) {
        Car().empezar(E, J, c.id);
        const ant = Math.max(0, edad - c.ini);
        J.oficio.nivel = Math.min(c.niveles.length - 1, Math.floor(ant / 9)); J.oficio.desde = anio - ant;
        if (c.celibe) J.celibe = true;
      }
      J.camino = true;
      cs.dedicacion = c ? c.id : 'rentista';
      if (J.oficio && J.oficio.id === 'hacendado') E.bienes.filter(b => D().sub(b.sub).tipo === 'finca').slice(0, 5).forEach(b => { b.uso = 'directa'; });

      /* Matrimonio e hijos del jefe, y vidas de los hermanos mayores */
      Mundo.vidaPrevia(E, J, { casado: opts.casado, rho, conyuge: opts.casado === true ? opts.conyuge : undefined });
      for (const h of fam.herm) {
        if (!h.vivo || h.rama === 'casa') continue;
        Mundo.camino(E, h, rho * .35);
        Mundo.vidaPrevia(E, h, { rho: rho * .35 });
      }
      for (const p of Object.values(E.personas)) {
        if (p.vivo && p.id !== J.id && P().edad(E, p) >= Car().edadElegir(anio) && !p.camino && p.rama !== 'casa') Mundo.camino(E, p, rho * .35);
        if (p.vivo && p.rama === 'casa' && p.id !== J.id && !p.conyuge && P().edad(E, p) >= Car().edadElegir(anio) && !p.camino) Mundo.camino(E, p, rho);
      }

      /* Título y mayorazgo */
      if (o.titulo) {
        const r = U.pesado(D().rangos, x => ({ senor: .15, baron: .25, vizconde: .2, conde: .3, marques: .2, duque: .05 })[x.id] * Math.min(1.6, Math.max(.4, rho / ({ senor: 350, baron: 450, vizconde: 600, conde: 800, marques: 1100, duque: 1400 })[x.id])));
        const t = C.Titulos.otorgar(E, r.id, C.Titulos.sugerirNombres(E, r.id)[0], J.id, 'herencia');
        t.desde = anio - U.ri(20, 190);
      }
      if (anio < 1841 && (o.id === 'noble' || (o.id === 'hidalgo' && U.chance(.6)))) cs.mayorazgo = { frac: .7 };

      Pat().elegirVivienda(E);
      Pat().generarOfertas(E);
      C.Empresas.generarOfertas(E);
      C.Casa.recorte(E, true, true);

      const neto = Pat().neto(E);
      cs.records.maxPatri = neto; cs.records.maxAnio = anio; cs.records.hijos = P().hijos(E, J, false).length;
      E.serie.push({ a: anio, n: Math.round(neto / RHO * 10) / 10, p: Math.round(cs.prestigio), i: Math.round(cs.influencia) });
      E.informe = { anio, ingresos: {}, gastos: {}, sucesos: [], base: 0, deducible: 0, impuestos: 0, rend: {}, pat0: neto, pat1: neto };
      const sit = P().conyuge(E, J);
      const hs = P().hijos(E, J);
      Efx().log(E, `${anio}. ${P().nombre(J, true)} ${J.sexo === 'M' ? 'hereda' : 'hereda'} la casa de su padre en ${D().ciudad(ciudad).n}. ` +
        (sit ? `Vive con ${sit.sexo === 'M' ? 'su esposa' : 'su esposo'} ${P().nombre(sit)}` + (hs.length ? ` y ${hs.length} ${hs.length === 1 ? 'hijo' : 'hijos'}.` : '.') : 'Vive sin pareja.') +
        ' ' + (typeof o.t === 'function' ? o.t(anio) : o.t), 'hito');
      if (C.Historia && C.Historia.inicializar) C.Historia.inicializar(E);
      C.Bus.emit('nueva', E);
      return E;
    },

    /* Resumen de lo que hay al empezar (para mostrarlo en la pantalla de creación) */
    resumen(E) {
      const J = P().jefe(E);
      return { jefe: J, neto: Pat().neto(E), desglose: Pat().desglose(E), personas: P().vivos(E).length, origen: D().origen(E.casa.origen) };
    }
  };
  C.Mundo = Mundo;
})(window.ESPANA);
