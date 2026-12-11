/* Familia: bodas, hijos, viudez, huérfanos y la poda de ramas lejanas del árbol.
   Todos los miembros se simulan como personas; las bodas las puedes concertar tú o suceden por su cuenta. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Efx = () => C.Efx;

  /* Perfil de fertilidad por edad de la madre */
  const perfil = e => e < 16 ? 0 : e < 20 ? .85 : e < 25 ? 1 : e < 30 ? .95 : e < 35 ? .8 : e < 40 ? .5 : e < 45 ? .18 : e < 48 ? .02 : 0;
  const FAMILIA_TXT = ['humilde', 'modesta', 'acomodada', 'de grandes propietarios', 'de la alta burguesía', 'de gran fortuna', 'de potentados'];
  const EXCLUYE = [['prudente', 'audaz'], ['ahorrador', 'derrochador', 'avaro'], ['enfermizo', 'robusto'], ['caritativo', 'avaro'], ['devoto', 'mujeriego']];

  const sortearRasgos = (heredados) => {
    const r = [];
    const ok = id => !r.includes(id) && !EXCLUYE.some(g => g.includes(id) && g.some(x => r.includes(x)));
    for (const id of heredados || []) if (U.chance(.5) && ok(id)) r.push(id);
    const n = U.pesado([0, 1, 2], k => k === 0 ? .25 : k === 1 ? .45 : .3);
    let guard = 0;
    while (r.length < n && guard++ < 20) { const x = U.pick(D().rasgos).id; if (ok(x)) r.push(x); }
    return r.slice(0, 3);
  };
  const ciudadDe = region => { const l = D().ciudadesDe(region); const c = l.length ? U.pesado(l, x => x.w) : null; return c ? c.id : E_ciudad(); };
  const E_ciudad = () => C.E.casa.ciudad;

  const Familia = {
    FAMILIA_TXT,
    dote(E, rho) {
      const k = U.interp([[1800, .08], [1900, .06], [1950, .035], [1975, .015], [1990, 0]], E.anio);
      return Math.max(0, rho * k * U.RHO);
    },
    textoOrigen(E, rho, sexo, noble, ciudad, anio) {
      const i = D().clases.reduce((a, c, k) => rho >= c[0] ? k : a, 0);
      const c = D().ciudad(ciudad);
      return (sexo === 'M' ? 'Hija' : 'Hijo') + ' de una familia ' + (noble ? 'noble' : FAMILIA_TXT[i]) + (c ? ' de ' + c.n : '');
    },
    /* Atributos de una persona nueva (sin id): nombre, rasgos, salud, talento… */
    atributos(E, o) {
      const sexo = o.sexo, nac = o.nac, region = o.region || E.casa.region, reg = D().region(region);
      const rasgos = o.rasgos || sortearRasgos(o.heredados);
      let salud = o.salud != null ? o.salud : U.clamp(U.gauss(78, 9), 25, 100);
      let talento = o.talento != null ? o.talento : U.clamp(U.gauss(50, 15), 5, 98);
      for (const id of rasgos) { const r = D().rasgo(id); salud += r.salud || 0; talento += r.talento || 0; }
      const rho = o.rho != null ? o.rho : 10;
      return {
        n: o.n || P().nuevoNombre(sexo, nac, region),
        a1: o.a1 || P().nuevoApellido(region, o.noble), a2: o.a2 || P().nuevoApellido(region, false),
        sexo, nac, region, ciudad: o.ciudad || ciudadDe(region), vecindad: o.vecindad || (reg ? reg.der : 'comun'),
        talento: Math.round(U.clamp(talento, 3, 99)), salud: Math.round(U.clamp(salud, 10, 100)), rasgos,
        educ: o.educ != null ? o.educ : C.Carreras.educInicial(E, rho, sexo, nac + 14),
        orient: nac >= 1945 && U.chance(.035) ? 'mismo' : 'otro',
        fertF: sexo === 'M' ? Math.exp(U.gauss(0, .35)) : 1,
        patri: o.patri || 0, rama: o.rama || 'fuera', noble: !!o.noble
      };
    },
    nuevaPersona(E, o) { return P().crear(E, Familia.atributos(E, o)); },

    /* ── Bodas ── */
    puedeCasar(E, p) {
      if (!p.vivo || p.celibe || p.archivado) return false;
      const e = P().edad(E, p);
      if (e < 16 || e > 58 || P().conyuge(E, p)) return false;
      if (p.estudia && e < 21) return false;
      return true;
    },
    hazardBoda(E, p) {
      const y = E.anio, e = P().edad(E, p), viudo = !!p.conyuge;
      const mu = U.serie(p.sexo === 'H' ? 'casarH' : 'casarM', y), sol = U.serie('solteria', y);
      let h;
      if (viudo) h = (p.sexo === 'H' ? .11 : .05) * (y < 1950 ? 1 : .8) * Math.exp(-Math.pow((e - (mu + 8)) / 11, 2) / 2);
      else h = (-Math.log(Math.max(.05, sol)) / 11.3) * Math.exp(-Math.pow((e - mu) / 4.5, 2) / 2);
      if (p.orient === 'mismo' && y < 2005) h *= .3;
      if (p.id === E.casa.jefe) h *= .55;
      return h;
    },
    /* Dónde se busca pareja: el «círculo» que elige quien concierta la boda. */
    CIRCULOS: [
      { id: 'igual', n: 'Nuestro círculo', t: 'Familias parecidas a la tuya en fortuna y condición.' },
      { id: 'arriba', n: 'Casar por arriba', t: 'Familias de más fortuna o rango: dan prestigio y mejores dotes, pero se avienen menos.' },
      { id: 'noble', n: 'La nobleza', t: 'Casas con apellido y, a veces, título. Solo mientras la nobleza pese en sociedad.', hasta: 2000 },
      { id: 'tierra', n: 'De nuestra tierra', t: 'Gente de la misma región, de costumbres y derecho conocidos.' },
      { id: 'fuera', n: 'De fuera', t: 'De otra región y con otro derecho civil: abre horizontes y alianzas.' },
      { id: 'abajo', n: 'Por amor, sin mirar la cuna', t: 'Familias más modestas: buenas avenencias, poca dote y algo de murmuración.' }
    ],
    circulosEn: anio => Familia.CIRCULOS.filter(c => !c.hasta || anio < c.hasta),
    /* Un posible cónyuge para p (no es todavía una persona del juego). o.circulo: dónde se busca (ver CIRCULOS). */
    candidato(E, p, o) {
      o = o || {};
      const y = E.anio, mismo = p.orient === 'mismo' && y >= 2005;
      const circ = o.circulo || 'igual';
      const sexo = mismo ? p.sexo : (p.sexo === 'H' ? 'M' : 'H');
      const gap = y < 1950 ? 3 : y < 1990 ? 2.5 : 1.5;
      let edad = P().edad(E, p) + (mismo ? 0 : (p.sexo === 'H' ? -gap : gap)) + U.gauss(0, 2.6);
      if (p.conyuge) edad += p.sexo === 'H' ? -4 : 3;     // viudos y viudas se casan con gente algo mayor
      edad = Math.round(U.clamp(edad, 16, 62));
      const rhoP = Math.max(1, C.Carreras.rhoFamilia(E, p) + (p.patri || 0) / U.RHO);
      const sesgo = { arriba: [.95, .5], abajo: [-1.1, .5], noble: [.55, .6] }[circ] || [-.1, .85];     // media y dispersión (log) de la fortuna de la otra familia
      const rho = o.rho && circ === 'igual' ? o.rho : U.clamp((o.rho || rhoP) * Math.exp(U.gauss(sesgo[0], sesgo[1])), .6, 4000);
      const noble = circ === 'noble' ? true : y < 1975 && ((rho > 150 && U.chance(.45)) || (rho > 600 && U.chance(.5)));
      let region;
      if (circ === 'tierra') region = p.region;
      else if (circ === 'fuera') {
        const der = p.vecindad || (D().region(p.region) || {}).der, otras = D().regiones.filter(r => r.der !== der && r.id !== p.region);
        region = U.pick(otras.length ? otras : D().regiones).id;
      } else region = U.chance(.72) ? p.region : U.pick(D().regiones).id;
      const attrs = Familia.atributos(E, { sexo, nac: y - edad, region, rho, noble, a2: undefined });
      /* el candidato no comparte primer apellido con la persona ni con su madre (evita bodas que parecen entre primos por casualidad) */
      for (let k = 0; k < 8 && (attrs.a1 === p.a1 || attrs.a1 === p.a2); k++) attrs.a1 = P().nuevoApellido(region, noble);
      attrs.ciudad = region === p.region && U.chance(circ === 'tierra' ? .75 : .5) ? p.ciudad : ciudadDe(region);
      // oficio del candidato
      if (edad >= 18 && U.chance(C.Carreras.pTrabaja(E, sexo, rho))) {
        const tmp = { id: null, sexo, rasgos: attrs.rasgos, talento: attrs.talento, rama: 'fuera', padre: null, madre: null, nac: attrs.nac };
        const c = C.Carreras.sugerir(E, tmp, { rho, maxEduc: attrs.educ >= 2 ? 4 : 1, minPeso: .3 });
        if (c && edad >= c.ini) { attrs.oficio = { id: c.id, nivel: Math.min(c.niveles.length - 1, Math.floor((edad - c.ini) / 9)), desde: y - 1 }; attrs.camino = true; attrs.educ = Math.max(attrs.educ, c.educ); if (c.celibe) attrs.oficio = null; }
      }
      attrs.camino = true;
      const dote = sexo === 'M' && y < 1985 ? Familia.dote(E, rho) : 0;
      const prestigio = U.clamp(14 + 13 * Math.log10(rho + 1) + (noble ? 12 : 0), 5, 92);
      const afin = Math.round(U.clamp(88 - Math.abs(edad - P().edad(E, p)) * 2.2 - Math.abs(Math.log10(rho / rhoP)) * 12 + U.gauss(0, 9), 25, 98));
      return { cid: U.id('c'), attrs, rho, prestigio, dote, noble, afin, edad, sexo, circ, txt: Familia.textoOrigen(E, rho, sexo, noble, attrs.ciudad) };
    },
    /* Candidatos de una tanda (circulo + número de tanda). Se guardan el resto del año para que no cambien al reabrir el formulario. */
    candidatos(E, p, circulo, tanda, n) {
      circulo = circulo || 'igual'; tanda = tanda || 0;
      let k = E.ofertas.novios[p.id];
      if (!k || k.anio !== E.anio || !k.c) k = E.ofertas.novios[p.id] = { anio: E.anio, c: {} };
      const clave = circulo + ':' + tanda;
      if (!k.c[clave]) k.c[clave] = Array.from({ length: n || 4 }, () => Familia.candidato(E, p, { circulo }));
      return k.c[clave];
    },
    /* Un candidato ya propuesto (de cualquier tanda de este año) */
    buscarCandidato(E, p, cid) {
      const k = E.ofertas.novios[p.id];
      if (!k || !k.c) return null;
      for (const l of Object.values(k.c)) { const c = l.find(x => x.cid === cid); if (c) return c; }
      return null;
    },
    /* Cuánto sabe la familia de un candidato: sirve a la gestión y a la decisión de boda */
    describir(c, donde) {
      const a = c.attrs, t = [];
      t.push(c.txt + '.');
      if (c.dote > 0 && donde !== 'fuera') t.push('Dote para la casa: ' + U.din(c.dote) + '.');
      t.push('Afinidad ' + (c.afin >= 80 ? 'muy buena' : c.afin >= 62 ? 'buena' : c.afin >= 45 ? 'regular' : 'escasa') + ' (' + c.afin + ' %).');
      t.push(a.talento >= 70 ? 'Muy capaz.' : a.talento < 35 ? 'De pocas luces.' : '');
      t.push(a.salud < 50 ? 'De salud delicada.' : a.salud >= 88 ? 'Fuerte como un roble.' : '');
      if (a.rasgos.length) t.push(a.rasgos.map(r => D().rasgo(r).n).join(', ') + '.');
      if (a.oficio) t.push('Trabaja de ' + D().carrera(a.oficio.id).n.toLowerCase() + '.');
      return t.filter(Boolean).join(' ');
    },
    /* ¿Dónde vivirá la pareja? 'casa' (el cónyuge entra en la casa) o 'fuera' (se van) */
    dondeVivir(E, p) {
      if (p.id === E.casa.jefe) return 'casa';
      if (p.rama !== 'casa') return 'fuera';
      const sucesor = C.Sucesion && C.Sucesion.sucesorPrevisto ? C.Sucesion.sucesorPrevisto(E) : null;
      return sucesor && sucesor.id === p.id ? 'casa' : 'fuera';
    },
    /* Lo que la casa suele dar a quien se va al casarse (el jefe puede cambiarlo en la gestión) */
    ayuda(E, p) {
      const rhoCasa = C.Patrimonio ? Math.max(0, C.Patrimonio.neto(E)) / U.RHO : 10;
      return Familia.dote(E, rhoCasa) * (p.sexo === 'M' ? 1 : .6);
    },
    /* Casa a p con el candidato c. o = { dote, auto } */
    casar(E, p, c, o) {
      o = o || {};
      const y = E.anio;
      const s = P().crear(E, Object.assign({}, c.attrs, { rama: 'fuera', patri: 0 }));
      s.conyuge = p.id; s.boda = y; p.conyuge = s.id; p.boda = y;
      s.afin = p.afin = c.afin;                                  // cuánto se avienen: pesa un poco en los hijos que tendrán
      const donde = Familia.dondeVivir(E, p);
      const deLaCasa = p.rama === 'casa';
      s.rama = donde; p.rama = donde;
      s.vecindad = p.vecindad; s.region = p.region;
      if (donde === 'casa' || p.id === E.casa.jefe) { s.ciudad = E.casa.ciudad; s.rama = 'casa'; }
      let linea = '';
      const E_ = E;
      if (s.rama === 'casa' && c.dote > 0) {
        Efx().cash(E_, c.dote);
        linea = ` Aporta una dote de ${U.din(c.dote)}.`;
        if (E_.informe) E_.informe.sucesos.push({ t: 'Dote recibida: ' + U.din(c.dote), k: 'din' });
      }
      if (deLaCasa && donde === 'fuera') {
        // la casa ayuda a establecerse a quien se va
        let ayuda = o.dote != null ? o.dote : Familia.ayuda(E, p);
        const tope = Math.max(0, E.efectivo + (E.cartera.deuda + E.cartera.bolsa + E.cartera.ext) * .6);
        ayuda = Math.min(ayuda, tope);
        if (ayuda > 0) {
          Efx().gasto(E, 'Dotes y ayudas a las bodas', ayuda);
          p.patri = (p.patri || 0) + ayuda; p.donado = (p.donado || 0) + ayuda;
          linea += ` La casa le entrega ${U.din(ayuda)} para establecerse.`;
        }
      }
      if (deLaCasa || p.id === E.casa.jefe || s.rama === 'casa') {
        const boda = U.RHO * (.04 + .12 * D().trenes[E.casa.tren].u);
        Efx().gasto(E, 'Bodas', boda);
        const dp = U.clamp((c.prestigio - E.casa.prestigio) * .08, -2, 4);
        Efx().prestigio(E, dp);
        if (c.noble) Efx().influencia(E, 1.5);
        const nom = P().nombre(p);
        Efx().log(E, `Boda: ${nom} se casa con ${P().nombre(s)} (${c.txt.charAt(0).toLowerCase() + c.txt.slice(1)}).${linea}`, 'fam', { p: p.id });
      }
      P().vida(E, p, 'Se casa con ' + P().nombre(s)); P().vida(E, s, 'Se casa con ' + P().nombre(p));
      delete E.ofertas.novios[p.id];
      C.Bus.emit('boda', { a: p.id, b: s.id });
      return s;
    },
    casarAuto(E, p) { return Familia.casar(E, p, Familia.candidato(E, p), { auto: true }); },
    /* Les llegan ofertas para casar a p: una de su círculo y otras dos de círculos distintos. Abre la decisión «boda»; null si no procede. */
    propuesta(E, p) {
      if (E.pendientes.some(d => d.clave === 'boda' && d.ctx && d.ctx.pid === p.id)) return null;
      if (p.rechazo != null && E.anio - p.rechazo < 2) return null;              // dijo «todavía no»: no se le insiste enseguida
      const segundo = U.pick(['arriba', 'tierra'].concat(E.anio < 2000 ? ['noble'] : []));
      const tercero = U.pick(['fuera', 'abajo']);
      const cands = ['igual', segundo, tercero].map(circulo => Familia.candidato(E, p, { circulo }));
      let mejor = cands[0];
      for (const c of cands) if (c.afin > mejor.afin) mejor = c;
      return C.Decisiones.crear(E, 'boda', { pid: p.id, cands, mejor: mejor.cid });
    },

    /* ── Hijos ── */
    nombreHijo(E, padre, madre, sexo) {
      const reg = padre.region || madre.region;
      const prueba = () => {
        const r = U.r();
        if (r < .30) { const x = sexo === 'H' ? padre : madre; return x.n; }
        if (r < .52) {
          const ab = P().padres(E, sexo === 'H' ? padre : madre).filter(a => a.sexo === sexo);
          if (ab.length) return ab[0].n;
        }
        return P().nuevoNombre(sexo, E.anio, reg);
      };
      const hnos = padre.hijos.map(i => E.personas[i]).filter(x => x && x.vivo).map(x => x.n);
      let n = prueba(), k = 0;
      while (hnos.includes(n) && k++ < 5) n = prueba();
      return n;
    },
    /* Nombres que se barajan para un recién nacido: los de la familia (padre o madre, abuelos del mismo sexo), el que ya llevaba y los de moda. */
    sugerirNombres(E, padre, madre, sexo, bebe) {
      const reg = padre.region || madre.region, vistos = new Set(), r = [];
      const hnos = padre.hijos.map(i => E.personas[i]).filter(x => x && x.vivo && (!bebe || x.id !== bebe.id)).map(x => x.n);
      const add = (n, why) => { if (n && !vistos.has(n) && !hnos.includes(n)) { vistos.add(n); r.push({ n, why }); } };
      add(sexo === 'H' ? padre.n : madre.n, sexo === 'H' ? 'Como su padre.' : 'Como su madre.');
      const abuelo = (x, lado) => { const a = P().padres(E, x).find(q => q.sexo === sexo); if (a) add(a.n, (sexo === 'H' ? 'Como su abuelo ' : 'Como su abuela ') + lado + '.'); };
      abuelo(padre, 'paterno'); abuelo(madre, 'materno');
      if (bebe) add(bebe.n, 'El que ya se barajaba en la casa.');
      for (let k = 0; k < 16 && r.length < 6; k++) add(P().nuevoNombre(sexo, E.anio, reg), 'Un nombre muy de su tiempo.');
      return r.slice(0, 6);
    },
    /* La línea de la crónica con que se anuncia un parto */
    lineaNacimiento(bebes, padre, madre) {
      const b0 = bebes[0];
      return `Nace ${bebes.length > 1 ? 'una pareja de gemelos' : (b0.sexo === 'H' ? 'un niño' : 'una niña')}: ${bebes.map(b => P().nombre(b)).join(' y ')}, ${bebes.length > 1 ? 'hijos' : (b0.sexo === 'H' ? 'hijo' : 'hija')} de ${P().nombre(padre)} y ${P().nombre(madre)}.`;
    },
    /* Abre la decisión de ponerle nombre a un recién nacido del jefe */
    bautizo(E, bebe, grupo, madre, padre) {
      bebe.pendBautizo = true;
      return C.Decisiones.crear(E, 'bautizo', { bid: bebe.id, grupo: grupo.map(b => b.id), pad: padre.id, mad: madre.id, def: bebe.n, sug: Familia.sugerirNombres(E, padre, madre, bebe.sexo, bebe) });
    },
    /* Le pone nombre al bebé; cuando todos los de ese parto lo tienen, se anuncia en la crónica */
    poner(E, x, nombre) {
      const b = E.personas[x.bid]; if (!b) return '';
      b.n = U.limpia(nombre, 30) || x.def || b.n;
      delete b.pendBautizo;
      const grupo = (x.grupo || [x.bid]).map(id => E.personas[id]).filter(Boolean);
      const pad = E.personas[x.pad], mad = E.personas[x.mad];
      if (pad && mad && grupo.length && !grupo.some(g => g.pendBautizo)) Efx().log(E, Familia.lineaNacimiento(grupo, pad, mad), 'fam', { p: grupo[0].id });
      return `${b.sexo === 'H' ? 'El niño' : 'La niña'} se llamará ${P().nombre(b)}.`;
    },
    /* Cambia el nombre de pila de alguien de la casa (desde su ficha) */
    renombrar(E, p, nombre) {
      const n = U.limpia(nombre, 30);
      if (!p || !p.vivo) return { ok: false, msg: 'Solo se puede cambiar el nombre de quien vive' };
      if (!n) return { ok: false, msg: 'Escribe un nombre' };
      if (n === p.n) return { ok: true, msg: `Sigue llamándose ${n}.` };
      const antes = p.n; p.n = n;
      P().vida(E, p, `Pasa a llamarse ${n} (antes, ${antes})`);
      return { ok: true, msg: `${antes} pasa a llamarse ${n}.` };
    },
    nacer(E, madre, padre) {
      const sexo = U.chance(.512) ? 'H' : 'M';
      const casaRama = madre.rama === 'casa' || padre.rama === 'casa';
      const J = P().jefe(E);
      const jefaDeCasa = J && (J.id === madre.id) ;
      const regional = padre.region || madre.region;
      const talento = U.clamp(((padre.talento + madre.talento) / 2) * .6 + 50 * .4 + U.gauss(0, 12), 5, 98);
      const salud = U.clamp(U.gauss(78, 8) + (madre.salud - 70) * .15, 25, 100);
      const hered = U.dedup((padre.rasgos || []).concat(madre.rasgos || []));
      const at = Familia.atributos(E, { sexo, nac: E.anio, region: regional, ciudad: madre.ciudad, talento, salud, heredados: hered, educ: 0,
        a1: jefaDeCasa ? madre.a1 : padre.a1, a2: jefaDeCasa ? padre.a1 : madre.a1, vecindad: padre.vecindad });
      at.n = Familia.nombreHijo(E, padre, madre, sexo);
      at.rama = casaRama ? 'casa' : 'fuera';
      const h = P().crear(E, at);
      h.padre = padre.id; h.madre = madre.id; h.natural = false;
      padre.hijos.push(h.id); madre.hijos.push(h.id);
      madre.ultimoHijo = E.anio;
      return h;
    },
    /* Años fértiles que quedan, en «perfil», a una mujer que se casa a la edad típica de la época: da la escala de los nacimientos */
    ventana(y) {
      if (!Familia._ventana) Familia._ventana = {};
      const k = Math.round(y);
      if (Familia._ventana[k] == null) { const mu = Math.round(U.serie('casarM', k)); let s = 0; for (let a = mu; a < 48; a++) s += perfil(a); Familia._ventana[k] = Math.max(3.5, s); }
      return Familia._ventana[k];
    },
    /* Probabilidad de que una pareja tenga un hijo este año */
    pNacer(E, m, h) {
      const e = P().edad(E, m), y = E.anio;
      if (m.orient === 'mismo' && h.orient === 'mismo') return 0;
      let p = U.serie('fert', y) * perfil(e) / Familia.ventana(y) * U.interp([[1.6, .96], [2.1, 1.09], [3.1, 1.23], [4.3, 1.3], [6, 1.3]], U.serie('fert', y)) * (m.fertF || 1);
      p *= P().rasgoMod(m, 'fert', 1) * P().rasgoMod(h, 'fert', 1);
      p *= .6 + .4 * U.clamp(m.salud, 0, 100) / 80;
      p *= 1 + .003 * ((m.afin != null ? m.afin : 77) - 77);             // las parejas bien avenidas tienen algo más de hijos (77 es la afinidad media: no cambia el total)
      if (m.ultimoHijo != null && y - m.ultimoHijo < 2) p *= .3;
      const casados = y - (m.boda || y);
      if (casados <= 0 && e < 18) p *= .5;
      return U.clamp(p, 0, .6);
    },

    /* ── Poda: ramas muy lejanas dejan de interesar a la casa ── */
    cercania(E, J, p) {
      const d = P().distancia(E, J, p);
      if (!d) return 99;
      return d[0] + d[1];
    },
    limpiar(E) {
      const J = P().jefe(E); if (!J) return;
      const guardar = new Set(E.casa.linaje || []);
      guardar.add(J.id);
      const todos = Object.values(E.personas);
      for (const p of todos) { if (Familia.cercania(E, J, p) <= 4) guardar.add(p.id); }
      for (const p of todos) if (p.conyuge && guardar.has(p.conyuge)) guardar.add(p.id);
      for (const p of todos) {
        if (guardar.has(p.id)) continue;
        if (p.vivo && P().edad(E, p) < 12 && p.rama === 'casa') continue;
        delete E.personas[p.id];
      }
    },
    /* Menores sin padres que son parientes cercanos del jefe se crían en la casa */
    huerfanos(E) {
      const J = P().jefe(E); if (!J) return;
      for (const p of P().vivos(E)) {
        if (p.rama === 'casa' || P().esMayor(E, p)) continue;
        const padres = P().padres(E, p).filter(x => x.vivo);
        if (padres.length) continue;
        if (Familia.cercania(E, J, p) <= 4) {
          p.rama = 'casa';
          Efx().log(E, `${P().nombre(p)}, huérfano${p.sexo === 'M' ? 'a' : ''}, se cría en tu casa.`, 'fam');
        }
      }
    },

    turno(E) {
      const y = E.anio;
      E.ofertas.novios = {};
      /* Bodas */
      for (const p of U.barajar(P().vivos(E).filter(x => Familia.puedeCasar(E, x)))) {
        if (!Familia.puedeCasar(E, p)) continue;
        if (U.r() >= Familia.hazardBoda(E, p)) continue;
        /* los de la casa se casan con quien tú elijas; los demás parientes, por su cuenta */
        if (p.rama === 'casa' && !E.ajustes.bodasSolas && !E.casa.extinta) Familia.propuesta(E, p);
        else Familia.casarAuto(E, p);
      }
      /* Nacimientos */
      for (const m of Object.values(E.personas)) {
        if (!m.vivo || m.sexo !== 'M' || !m.conyuge) continue;
        const h = P().conyuge(E, m); if (!h || m.celibe || m.archivado) continue;
        if (U.r() >= Familia.pNacer(E, m, h)) continue;
        const n = U.chance(.011) ? 2 : 1;
        const muereMadre = U.chance(U.serie('mortMaterna', y));
        const bebes = [];
        for (let i = 0; i < n; i++) bebes.push(Familia.nacer(E, m, h));
        const J = P().jefe(E);
        const cerca = J && (m.id === J.id || h.id === J.id || (J.hijos.includes(m.id) || J.hijos.includes(h.id)) || m.rama === 'casa');
        if (cerca) {
          const hijoDelJefe = m.id === J.id || h.id === J.id;
          if (hijoDelJefe) E.casa.records.hijos = Math.max(E.casa.records.hijos, J.hijos.length);
          /* a los hijos del jefe les pones tú el nombre (la decisión escribe la crónica con el nombre elegido); a los demás los bautiza la familia */
          if (hijoDelJefe && E.ajustes.bautizo !== false && !E.casa.extinta && !(muereMadre && m.id === J.id)) bebes.forEach(b => Familia.bautizo(E, b, bebes, m, h));
          else Efx().log(E, Familia.lineaNacimiento(bebes, h, m), 'fam', { p: bebes[0].id });
        }
        if (muereMadre) P().morir(E, m, 'parto');
      }
      Familia.huerfanos(E);
      /* Los ahorros personales de la familia que vive fuera rinden algo */
      const r = U.clamp(U.serie('tipoReal', y) * .7 + .01, -.02, .06);
      for (const p of Object.values(E.personas)) if (p.vivo && p.patri > 0) p.patri *= 1 + r;
      if (y % 5 === 0) Familia.limpiar(E);
    }
  };
  C.Familia = Familia;
  C.Tiempo.registrar('familia', Familia, 30);

  /* ── Gestión: concertar una boda ── */
  C.Acciones.registrar({
    id: 'casar', nombre: 'Concertar una boda', icono: '💍', grupo: 'familia', costo: 1,
    desc: 'Busca pareja a un miembro de la casa: tú eliges en qué círculo buscar y con quién se casa, con su familia, su dote, su carácter y lo bien que se avienen. Si no haces nada, te irán llegando propuestas.',
    disponible(E) { return Familia.casables(E).length ? true : 'Nadie de la casa está en edad ni en situación de casarse'; },
    campos(E, a) {
      const cs = Familia.casables(E);
      const campos = [{ id: 'persona', tipo: 'select', etiqueta: '¿Quién se casa?', opciones: cs.map(p => ({ v: p.id, t: `${P().nombre(p)} (${P().edad(E, p)} años)` })) }];
      const p = E.personas[a.persona || (cs[0] && cs[0].id)];
      if (p) {
        const circs = Familia.circulosEn(E.anio), circ = circs.find(x => x.id === a.circulo) || circs[0];
        campos.push({ id: 'circulo', tipo: 'select', etiqueta: '¿Dónde buscarle pareja?', opciones: circs.map(x => ({ v: x.id, t: x.n })) });
        campos.push({ id: 'tanda', tipo: 'select', etiqueta: 'Candidatos', opciones: [{ v: 0, t: 'Los primeros que se presentan' }, { v: 1, t: 'Otra tanda' }, { v: 2, t: 'Otra más' }] });
        const donde = Familia.dondeVivir(E, p), tanda = [0, 1, 2].includes(+a.tanda) ? +a.tanda : 0;
        const cand = Familia.candidatos(E, p, circ.id, tanda);
        campos.push({ id: 'cand', tipo: 'tarjetas', etiqueta: circ.t, opciones: cand.map(c => ({
          v: c.cid, ic: c.sexo === 'M' ? '👩' : '👨',
          t: `${c.attrs.n} ${c.attrs.a1} ${c.attrs.a2} · ${c.edad} años`, d: Familia.describir(c, donde) }))
        });
        if (donde === 'fuera' && p.id !== E.casa.jefe) {
          const base = Familia.ayuda(E, p);
          if (base > 0) campos.push({ id: 'dote', tipo: 'rango', etiqueta: 'Lo que la casa le da para establecerse', min: 0, max: Math.round(base * 3), paso: Math.max(100, Math.round(base / 20)), def: Math.round(base), fmt: 'din' });
        }
      }
      return campos;
    },
    previa(E, a) {
      const p = E.personas[a.persona]; if (!p) return '';
      const c = Familia.buscarCandidato(E, p, a.cand); if (!c) return '';
      const donde = Familia.dondeVivir(E, p), coste = U.RHO * (.04 + .12 * D().trenes[E.casa.tren].u);
      const dp = U.clamp((c.prestigio - E.casa.prestigio) * .08, -2, 4);
      return `<p>${donde === 'casa' ? `${c.attrs.n} entrará en la casa.` : `La pareja se establecerá fuera de la casa.`} La boda costará ≈ <b>${U.din(coste)}</b>` +
        `${donde === 'casa' && c.dote > 0 ? ` y la dote traerá <b>${U.din(c.dote)}</b>` : ''}. Peso en sociedad: <b>${dp >= 0 ? '+' : '−'}${U.d1(Math.abs(dp))}</b> de prestigio${c.noble ? ' y algo de influencia' : ''}.</p>`;
    },
    ejecutar(E, a) {
      const p = E.personas[a.persona]; if (!p) return { ok: false, msg: 'Elige quién se casa' };
      if (!Familia.puedeCasar(E, p)) return { ok: false, msg: 'No puede casarse ahora' };
      const c = Familia.buscarCandidato(E, p, a.cand);
      if (!c) return { ok: false, msg: 'Elige un candidato' };
      const s = Familia.casar(E, p, c, { dote: a.dote != null ? +a.dote : undefined });
      return { ok: true, msg: `${P().nombre(p)} se casa con ${P().nombre(s)}.` };
    }
  });
  Familia.casables = E => P().vivos(E).filter(p => p.rama === 'casa' && Familia.puedeCasar(E, p) && P().edad(E, p) >= 16);

  /* ── Decisión: llegan propuestas para casar a alguien de la casa ── */
  const quien = (E, p) => {
    const J = P().jefe(E);
    if (!J || p.id === J.id) return { yo: true, rel: 'tú' };
    return { yo: false, rel: P().parentesco(E, J, p) };
  };
  C.Decisiones.definir('boda', {
    icono: '💍', tipo: 'familia',
    titulo: (E, x) => { const p = E.personas[x.pid]; return !p ? 'Propuestas de boda' : quien(E, p).yo ? 'Te buscan pareja' : `Propuestas de boda para ${P().nombre(p)}`; },
    texto: (E, x) => {
      const p = E.personas[x.pid]; if (!p) return 'Llegaron propuestas, pero ya no hay a quién casar.';
      const q = quien(E, p), ed = P().edad(E, p);
      const sujeto = q.yo ? `Tienes ${ed} años y es hora de pensar en casarte` : `${P().nombre(p)}, ${q.rel === 'allegado' || q.rel === 'pariente' ? 'pariente tuyo' : 'tu ' + q.rel}, tiene ${ed} años y está en edad de casarse`;
      return `${sujeto}: varias familias se han movido. ` +
        (E.anio < 1975 ? 'Casar bien a los tuyos es la forma más vieja de hacer casa.' : 'Te piden consejo, y lo que digas pesará en la familia.') + ' ¿Con quién ' + (q.yo ? 'te casas' : 'se casa') + '?';
    },
    opciones: (E, x) => {
      const p = E.personas[x.pid];
      const ok = () => (p && C.Familia.puedeCasar(E, p) ? true : 'Ya no puede casarse');
      const donde = p ? C.Familia.dondeVivir(E, p) : 'casa';
      const ops = (x.cands || []).map(c => ({
        t: `${c.sexo === 'M' ? '👩' : '👨'} ${c.attrs.n} ${c.attrs.a1} ${c.attrs.a2} · ${c.edad} años`,
        d: C.Familia.describir(c, donde) + (donde === 'fuera' && p && p.id !== E.casa.jefe ? ` Vivirán aparte; la casa les daría ≈ ${U.din(C.Familia.ayuda(E, p))}.` : ' Vivirán en la casa.'),
        ok, auto: c.cid === x.mejor,
        f: E_ => {
          const s = C.Familia.casar(E_, E_.personas[x.pid], c, {});
          return `${P().nombre(E_.personas[x.pid])} se casa con ${P().nombre(s)}.`;
        }
      }));
      ops.push({
        t: '🎲 Que decida por su cuenta', d: 'Se casará con quien se le presente, sin que intervengas.', ok,
        f: E_ => { const q = E_.personas[x.pid]; const s = C.Familia.casarAuto(E_, q); return `${P().nombre(q)} se casa con ${P().nombre(s)}.`; }
      });
      ops.push({
        t: '⏳ Todavía no', d: 'Que espere: se volverá a hablar del asunto dentro de un tiempo.',
        f: E_ => { const q = E_.personas[x.pid]; if (q) q.rechazo = E_.anio; return q ? `${P().nombre(q)} deja pasar las ofertas por ahora.` : ''; }
      });
      return ops;
    }
  });

  /* ── Decisión: el nombre de un hijo del jefe ── */
  C.Decisiones.definir('bautizo', {
    icono: '👶', tipo: 'familia',
    titulo: (E, x) => { const b = E.personas[x.bid]; return !b ? 'Un nombre para el recién nacido' : b.sexo === 'H' ? 'Ha nacido un niño' : 'Ha nacido una niña'; },
    texto: (E, x) => {
      const b = E.personas[x.bid], pad = E.personas[x.pad], mad = E.personas[x.mad];
      if (!b || !pad || !mad) return 'Hay que ponerle nombre al recién nacido.';
      const gemelo = (x.grupo || []).length > 1 ? ', uno de los gemelos,' : '';
      return `${b.sexo === 'H' ? 'Un niño' : 'Una niña'}${gemelo} hij${b.sexo === 'H' ? 'o' : 'a'} de ${P().nombre(pad)} y ${P().nombre(mad)}${mad.vivo ? '' : ', que ha muerto en el parto'}. ¿Cómo se llamará? Elige uno de los nombres que se barajan en la familia o escribe el que prefieras.`;
    },
    campo: () => ({ etiqueta: 'O el nombre que tú quieras', ph: 'Escríbelo aquí', max: 30 }),
    opciones: (E, x) => {
      const ok = () => (E.personas[x.bid] ? true : 'Ya no hay a quién ponérselo');
      const ops = (x.sug || []).map(s => ({ t: s.n, d: s.why, ok, auto: s.n === x.def, f: E_ => Familia.poner(E_, x, s.n) }));
      ops.push({ t: '✎ El nombre que he escrito', d: 'El de la casilla de arriba.', texto: true, ok, f: (E_, _c, extra) => Familia.poner(E_, x, extra) });
      return ops;
    }
  });
})(window.ESPANA);
