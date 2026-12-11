/* Empresas: el negocio familiar. Cada empresa tiene un sector, una forma legal española, un valor, una participación de la casa y un director.
   Los beneficios dependen del sector, el ciclo, la región, la gestión y la suerte; las sociedades pagan impuesto de sociedades y los dividendos tributan aparte.
   Además de elegir quién la dirige, el jefe fija el rumbo de cada empresa (prudencia, expansión, exprimirla), su política de sueldos, las mejoras que se financian,
   con quién se comparte la propiedad y qué empresas se compran: todo pesa en la rentabilidad, en el riesgo y en el clima de la plantilla.
   Una empresa a la que no se le toca nada rinde exactamente lo que rendía antes de existir estas palancas. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Efx = () => C.Efx, Imp = () => C.Impuestos, Dec = () => C.Decisiones, Pat = () => C.Patrimonio;
  const RHO = U.RHO;
  const SUFIJO = { autonomo: '', colectiva: ' y Hermanos', comandita: ', S. en C.', sa: ', S.A.', srl: ', S.L.', coop: ', S. Coop.' };
  const PAT = {
    agro: a => 'Explotaciones ' + a, vino: a => 'Bodegas ' + a, aceite: a => 'Almazaras ' + a, ganaderia: a => 'Ganadería ' + a, toros: a => 'Ganadería de bravo ' + a,
    hosteleria: a => U.pick(['Fonda ' + a, 'Hostal ' + a, 'Casa ' + a, 'Restaurante ' + a]), comercio: a => U.pick(['Hijos de ' + a, a + ' y Cía.', 'Almacenes ' + a]),
    ultramar: a => a + ' y Cía., Comercio de Ultramar', textil: a => 'Hilaturas ' + a, minas: a => 'Minas ' + a, siderurgia: a => U.pick(['Altos Hornos ' + a, 'Forjas ' + a]),
    naviera: a => 'Naviera ' + a, ferrocarril: a => 'Ferrocarril ' + a, banca: a => U.pick(['Banca ' + a, 'Banco ' + a]), seguros: a => 'Seguros ' + a,
    electricidad: a => 'Eléctrica ' + a, quimica: a => 'Química ' + a, construccion: a => 'Construcciones ' + a, conservas: a => 'Conservas ' + a,
    medios: a => U.pick(['Ediciones ' + a, 'Diario ' + a, 'Grupo ' + a + ' de Comunicación']), automocion: a => 'Componentes ' + a, turismo: a => 'Hoteles ' + a,
    distribucion: a => 'Supermercados ' + a, moda: a => a + ' Moda', telecom: a => a + ' Telecom', renovables: a => 'Energías ' + a, tecnologia: a => a + ' Digital'
  };

  /* ── Palancas de gestión ──
     roe: multiplica la rentabilidad · vol: multiplica su variabilidad · beta: cuánto le afecta la marcha de la economía · clima: empuja el ánimo de la plantilla (puntos sobre la base)
     tope / piso: lo máximo o lo mínimo que se reparte · deterioro: lo que pierde de valor cada año por no invertir · fracaso: probabilidad anual de que la apuesta salga mal */
  const ESTRATEGIAS = {
    normal: { id: 'normal', n: 'Línea habitual', ic: '⚖', roe: 1, vol: 1, beta: 1, clima: 0, t: 'Seguir como hasta ahora: ni apuestas ni sobresaltos.' },
    prudente: { id: 'prudente', n: 'Prudencia', ic: '🛡', roe: .97, vol: .6, beta: .6, clima: 4, t: 'Reservas, clientes de siempre y pocas aventuras: gana algo menos, pero con mucha más calma.' },
    expansion: { id: 'expansion', n: 'Expansión', ic: '🚀', roe: 1.1, vol: 1.5, beta: 1.35, clima: -2, tope: .35, fracaso: .04, t: 'Nuevos mercados, nuevas naves: puede ganar más y puede perder más. Se reinvierte casi todo.' },
    exprimir: { id: 'exprimir', n: 'Exprimirla', ic: '🍋', roe: 1.1, vol: 1.1, beta: 1, clima: -30, piso: .9, deterioro: .015, t: 'Repartirlo casi todo y no invertir en nada: más dinero ahora, pero la empresa se desgasta y la plantilla se resiente.' }
  };
  const SALARIOS = {
    bajos: { id: 'bajos', n: 'Sueldos bajos', ic: '📉', roe: 1.06, clima: 34, t: 'Pagar lo mínimo que tolere el oficio: más margen, pero la plantilla se queja y las huelgas acechan.' },
    justo: { id: 'justo', n: 'Sueldos de mercado', ic: '⚖', roe: 1, clima: 60, t: 'Lo que se paga en el sector.' },
    altos: { id: 'altos', n: 'Sueldos generosos', ic: '📈', roe: .965, clima: 78, t: 'Pagar por encima del mercado: plantilla leal y sin conflictos, con algo menos de margen.' }
  };
  /* d: fracción de la rentabilidad habitual del sector que suma durante «anios» · payback: años de ganancia que cuesta el proyecto */
  const MEJORAS = {
    maquinaria: { id: 'maquinaria', n: 'Modernizar instalaciones y maquinaria', ic: '⚙', d: .3, anios: 7, payback: 3.3, t: 'Maquinaria, talleres y procesos al día: produce más con menos.' },
    mercado: { id: 'mercado', n: 'Abrir nuevos mercados', ic: '🧭', d: .2, anios: 5, payback: 3, t: 'Viajantes, agentes y publicidad en plazas que aún no conoces.' },
    formacion: { id: 'formacion', n: 'Formación y mandos intermedios', ic: '🎓', d: .12, anios: 6, payback: 3.3, clima: 10, t: 'Capataces, contables y oficiales formados: la empresa funciona mejor y la plantilla lo agradece.' }
  };
  /* Empleados por cada ρ de valor según el sector (solo para dar escala humana a las cifras) */
  const OBREROS = { agro: 1.4, vino: .9, aceite: .8, ganaderia: .6, toros: .3, hosteleria: 1.5, comercio: .9, ultramar: .7, textil: 2.2, minas: 2.5, siderurgia: 1.6, naviera: 1.2,
    ferrocarril: 1, banca: .25, seguros: .25, electricidad: .2, quimica: .6, construccion: 1.8, conservas: 1.5, medios: .6, automocion: 1, turismo: 1.5, distribucion: 1.2,
    moda: .9, telecom: .3, renovables: .1, tecnologia: .35 };
  const MOTIVOS = ['Sus dueños se retiran y no tienen quien siga.', 'Los herederos no quieren seguir con el negocio.', 'Necesita capital para crecer y busca un socio fuerte.', 'El fundador ha muerto y la familia prefiere cobrar.'];
  const pp = x => (x >= 0 ? '+' : '−') + U.d1(Math.abs(x) * 100) + ' %';
  const mult = E => U.clamp(1 + .25 * E.mundo.ciclo, .7, 1.35);

  const Empresas = {
    SUFIJO, ESTRATEGIAS, SALARIOS, MEJORAS, MOTIVOS,
    nombreEmpresa(E, s, forma, apellido) { const a = apellido || E.casa.apellido || 'Familia'; return (PAT[s.id] ? PAT[s.id](a) : s.n + ' ' + a) + (SUFIJO[forma] || ''); },
    crear(E, o) {
      const s = D().sector(o.sector);
      return Empresas.normalizar({
        id: U.id('e'), nombre: o.nombre || Empresas.nombreEmpresa(E, s, o.forma), sector: s.id, forma: o.forma,
        region: o.region || E.casa.region, ciudad: o.ciudad || E.casa.ciudad, valor: o.valor, part: o.part != null ? o.part : 1,
        director: o.director || null, fundada: o.fundada || E.anio, gestion: 1, payout: o.payout != null ? o.payout : .55,
        compra: o.compra || { anio: E.anio, precio: o.valor * (o.part != null ? o.part : 1) }, cap0: o.valor, hist: [], mantener: null
      });
    },
    /* Completa lo que le falte a una empresa (también las de partidas guardadas antes de existir estas palancas) */
    normalizar(em) {
      const s = D().sector(em.sector);
      if (!ESTRATEGIAS[em.estr]) em.estr = 'normal';
      if (!SALARIOS[em.sal]) em.sal = 'justo';
      if (typeof em.clima !== 'number' || isNaN(em.clima)) em.clima = s ? Empresas.climaBase(s) : 60;
      em.clima = U.clamp(em.clima, 0, 100);
      if (!Array.isArray(em.mejoras)) em.mejoras = [];
      if (!Array.isArray(em.vh)) em.vh = [];
      if (!Array.isArray(em.hist)) em.hist = [];
      return em;
    },
    valorTotal(E) { let t = 0; for (const e of E.empresas) t += e.valor * e.part; return t; },
    /* Participación en empresas que cumplen lo necesario para la reducción fiscal de la empresa familiar */
    familiares(E) { let t = 0; for (const e of E.empresas) if (e.part >= .2 && e.director !== 'gerente') t += e.valor * e.part; return t; },
    precioVenta(E, em, forzoso) {
      return em.valor * em.part * mult(E) * (forzoso ? .8 : 1);
    },

    /* ── Clima laboral y plantilla ── */
    climaBase(s) { return 60 - ((s.tags || []).some(t => t === 'industria' || t === 'minas') ? 4 : 0); },
    climaObjetivo(em) {
      const s = D().sector(em.sector), sa = SALARIOS[em.sal] || SALARIOS.justo, st = ESTRATEGIAS[em.estr] || ESTRATEGIAS.normal;
      return U.clamp(sa.clima + (Empresas.climaBase(s) - 60) + st.clima, 0, 100);
    },
    climaTxt: c => c < 25 ? 'al borde del conflicto' : c < 40 ? 'tenso' : c < 55 ? 'frío' : c < 70 ? 'normal' : c < 85 ? 'bueno' : 'excelente',
    /* Lo que el clima suma o resta a la rentabilidad: solo cuenta cuando es muy malo o muy bueno */
    climaRoe: c => c < 40 ? -(40 - c) / 40 * .05 : c > 70 ? (c - 70) / 30 * .02 : 0,
    plantilla(E, em) {
      const k = OBREROS[em.sector] != null ? OBREROS[em.sector] : .8, intens = 1 / (1 + (E.anio - 1800) / 90);
      return Math.max(1, Math.round(em.valor / RHO * k * 1.2 * intens));
    },
    /* Lo que de verdad reparte este año: su política, limitada por el rumbo, y anulada si hay un efecto que lo impide (ERTE) */
    payoutReal(E, em) {
      const st = ESTRATEGIAS[em.estr] || ESTRATEGIAS.normal;
      let po = em.payout;
      if (st.tope != null) po = Math.min(po, st.tope);
      if (st.piso != null) po = Math.max(po, st.piso);
      if (em.efecto && em.efecto.hasta >= E.anio && em.efecto.payout != null) po = em.efecto.payout;
      return po;
    },
    /* Lo que rinde de media a largo plazo (sin ciclo, coyuntura ni suerte): sirve para estimar ingresos futuros */
    rentaBase(E, em) {
      const s = D().sector(em.sector), reg = D().region(em.region) || D().region(E.casa.region);
      const st = ESTRATEGIAS[em.estr] || ESTRATEGIAS.normal, sa = SALARIOS[em.sal] || SALARIOS.justo;
      return s.roe * ((reg && reg.voc[s.id]) || 1) * st.roe * sa.roe;
    },
    costeMejora(em, m) { return em.valor * D().sector(em.sector).roe * m.d * m.payback; },
    efectoMejora(em, m) { return D().sector(em.sector).roe * m.d; },

    /* Gestión del director: familia, gerente o el propio jefe */
    gestionDe(E, em) {
      const J = P().jefe(E);
      let g;
      if (em.director === 'gerente') g = .93;
      else {
        const dir = em.director ? E.personas[em.director] : J;
        if (!dir || !dir.vivo || P().edad(E, dir) < 16) g = .8;
        else {
          g = .72 + dir.talento / 170;
          if (dir.oficio && dir.oficio.id === 'empresario') g *= 1.07;
          g *= P().rasgoMod(dir, 'rend', 1);
          if (dir.estudia) g *= .85;
        }
      }
      if (J && (!em.director || em.director === J.id)) {
        const lim = J.oficio && J.oficio.id === 'empresario' ? 4 : 2;
        const dirigidas = E.empresas.filter(x => !x.director || x.director === J.id).length;
        if (dirigidas > lim) g *= Math.pow(lim / dirigidas, .5);
      }
      if (em.region !== E.casa.region) g *= .93;
      return g;
    },
    /* Qué mueve la rentabilidad de una empresa: la media de este año (m), su variabilidad (sd) y cada factor en puntos de rentabilidad (lista) */
    factores(E, em) {
      const s = D().sector(em.sector), reg = D().region(em.region);
      const dir = em.director && em.director !== 'gerente' ? E.personas[em.director] : P().jefe(E);
      const st = ESTRATEGIAS[em.estr] || ESTRATEGIAS.normal, sa = SALARIOS[em.sal] || SALARIOS.justo;
      const lista = [];
      const paso = (id, n, nuevo, ant) => { lista.push({ id, n, v: nuevo - ant }); return nuevo; };
      let m = s.roe; lista.push({ id: 'base', n: 'Rentabilidad habitual del sector', v: m });
      m = paso('ciclo', E.mundo.ciclo > .15 ? 'La economía va bien' : E.mundo.ciclo < -.15 ? 'La economía va mal' : 'El momento de la economía', m * (1 + s.beta * st.beta * E.mundo.ciclo), m);
      m = paso('region', 'El lugar' + (reg ? ' (' + reg.n + ')' : ''), m * ((reg && reg.voc[s.id]) || 1), m);
      m = paso('gestion', em.director === 'gerente' ? 'Gerente profesional' : dir && dir.vivo ? 'Quién la dirige' : 'Sin director que la lleve', m * em.gestion, m);
      m = paso('estr', 'Rumbo: ' + st.n.toLowerCase(), m * st.roe, m);
      m = paso('sal', 'Política de sueldos', m * sa.roe, m);
      const mej = (em.mejoras || []).filter(x => x.hasta >= E.anio).reduce((t, x) => t + x.d, 0);
      m = paso('mej', 'Mejoras en marcha', m + mej, m);
      m = paso('clima', 'Clima laboral', m + Empresas.climaRoe(em.clima), m);
      m = paso('shock', 'Coyuntura del sector', m + ((E.mundo.shocks && E.mundo.shocks[s.id]) || 0), m);
      if (em.efecto && em.efecto.hasta >= E.anio) m = paso('efecto', em.efecto.t || 'Efecto temporal', m + (em.efecto.d || 0), m);
      const esc = em.valor / RHO, tope = Math.max(10, s.cap * 40);
      if (esc > tope) m = paso('escala', 'Tamaño excesivo para el sector', m * Math.pow(tope / esc, .3), m);
      const sd = s.vol * .4 * (dir ? P().rasgoMod(dir, 'vol', 1) : 1) * st.vol;
      return { m, sd, lista: lista.filter(x => x.id === 'base' || Math.abs(x.v) >= .0005) };
    },
    roe(E, em) {
      const f = Empresas.factores(E, em);
      return U.clamp(f.m + U.gauss(0, f.sd), -.6, 1);
    },
    quebrar(E, em) {
      const f = D().forma(em.forma);
      let deuda = 0;
      if (f.resp !== 'limitada') { deuda = em.cap0 * .35 * em.part; Efx().gasto(E, 'Deudas de un negocio quebrado', deuda); }
      E.empresas.splice(E.empresas.indexOf(em), 1);
      Efx().prestigio(E, -2);
      Efx().log(E, `«${em.nombre}» quiebra.${deuda > 0 ? ` Como la responsabilidad era ${f.resp === 'ilimitada' ? 'ilimitada' : 'solidaria'}, la casa tiene que pagar ${U.din(deuda)} de sus deudas.` : ' Al ser una sociedad de responsabilidad limitada, la casa solo pierde lo invertido.'}`, 'mal');
    },
    /* o.forzoso: venta a la fuerza (80 %) · o.precio: un precio pactado en lugar del de mercado */
    vender(E, id, o) {
      o = o || {};
      const em = E.empresas.find(e => e.id === id); if (!em) return null;
      const precio = o.precio != null ? o.precio : Empresas.precioVenta(E, em, o.forzoso), comision = precio * .03;
      const imp = Imp().plusvalia(E, em.compra, precio, false);
      let reint = 0;
      if (em.mantener && em.mantener.hasta > E.anio) reint = em.mantener.ahorro;
      const neto = precio - comision - imp - reint;
      E.empresas.splice(E.empresas.indexOf(em), 1);
      Efx().cash(E, neto);
      if (E.informe) E.informe.impuestos += imp + reint;
      return { precio, comision, imp, reint, neto, empresa: em };
    },

    /* El ánimo de la plantilla se acerca a lo que dictan sus sueldos y el rumbo; si es malo, puede haber huelga */
    evolClima(E, em) {
      const y = E.anio;
      em.clima = U.clamp(em.clima + (Empresas.climaObjetivo(em) - em.clima) * .3, 0, 100);
      const sind = y < 1855 ? 0 : y < 1880 ? .4 : y < 1980 ? 1 : .6;           // el movimiento obrero llega con la industria
      if (em.clima < 40 && sind > 0 && !em.efecto && U.chance((40 - em.clima) / 40 * .5 * sind)) {
        em.efecto = { hasta: y + 1, d: -.07, t: 'Huelga' };
        em.clima = Math.min(100, em.clima + 8);
        Efx().log(E, `Huelga en «${em.nombre}»: la plantilla, ${em.sal === 'bajos' ? 'cansada de los sueldos' : 'harta del trato'}, para el trabajo unas semanas y los beneficios del año que viene se resentirán.`, 'mal');
      }
    },

    /* ── Ofertas de empresas en venta ── */
    generarOfertas(E) {
      const y = E.anio, O = E.ofertas;
      O.empresas = [];
      if (y < 1812) return;
      const neto = Math.max(Pat().neto(E), 4 * RHO), liq = Math.max(0, Pat().liquidez(E)), mu = mult(E);
      const n = U.pesado([0, 1, 2], k => k === 0 ? .3 : k === 1 ? .45 : .25);
      const todos = D().sectoresEn(y);
      for (let i = 0; i < n; i++) {
        const objetivo = Math.max(neto * .03, liq * U.rf(.25, .9));                  // lo que costaría la parte en venta
        const region = U.chance(.65) ? E.casa.region : U.pick(D().regiones).id, reg = D().region(region);
        const aptos = todos.filter(s => s.cap * RHO <= objetivo * 2.2);
        if (!aptos.length) continue;
        const s = U.pesado(aptos, x => (reg.voc[x.id] || 1) * Math.exp(-Math.pow(Math.log(objetivo / (x.cap * RHO * 2.5)), 2) / 2));
        if (!s) continue;
        const forma = C.Mundo.formaEra(y, U.chance(.2) ? 'autonomo' : 'sociedad');
        const part = forma === 'autonomo' ? 1 : U.pesado([1, .75, .6, .51, .35], k => k === 1 ? 2 : k === .75 ? 1.5 : 1);
        const ocasion = U.chance(.14) || (E.mundo.ciclo < -.4 && U.chance(.25));
        const mk = ocasion ? U.rf(.7, .85) : U.rf(.92, 1.12);
        const valor = objetivo / (part * mu * mk);
        const cs = D().ciudadesDe(region), c = cs.length ? U.pesado(cs, x => x.w) : null;
        O.empresas.push({
          oid: U.id('o'), sector: s.id, forma, region, ciudad: c ? c.id : E.casa.ciudad, valor, part, precio: valor * part * mu * mk, ocasion,
          nombre: Empresas.nombreEmpresa(E, s, forma, P().nuevoApellido(region, false)), fundada: y - U.ri(6, 70),
          motivo: ocasion ? 'Venta urgente: el dueño tiene deudas y necesita liquidez.' : U.pick(MOTIVOS)
        });
      }
      O.empresas.sort((a, b) => a.precio - b.precio);
    },

    /* ── Sucesos de empresa: la plantilla protesta, un socio quiere vender, alguien ofrece comprarte ── */
    sucesos(E) {
      if (!E.empresas.length || E.pendientes.length >= 2 || !P().jefe(E)) return;
      const y = E.anio;
      for (const em of U.barajar(E.empresas.filter(x => x.clima < 45 && y >= 1840))) {
        if (U.chance(.12)) { Dec().crear(E, 'obreros', { e: em.id }); return; }
      }
      const socios = E.empresas.filter(em => D().forma(em.forma).socios && em.part < .9 && y >= 1830);
      if (socios.length && U.chance(.025)) {
        const em = U.pick(socios);
        Dec().crear(E, 'socio_vende', { e: em.id, d: Math.min(1 - em.part, U.rf(.08, .25)) }); return;
      }
      const buenas = E.empresas.filter(em => em.ultimo && em.ultimo.r > D().sector(em.sector).roe * 1.1);
      if (buenas.length && U.chance(.025)) { Dec().crear(E, 'oferta_compra', { e: U.pick(buenas).id, k: U.rf(1.12, 1.35) }); }
    },

    turno(E) {
      const y = E.anio, I = E.informe;
      for (const em of E.empresas.slice()) {
        const s = D().sector(em.sector);
        /* sectores que desaparecen */
        if (y >= s.hasta) {
          if (s.id === 'ferrocarril') {
            const pago = em.valor * em.part * .85;
            Efx().cash(E, pago); E.empresas.splice(E.empresas.indexOf(em), 1);
            Efx().log(E, `Con la creación de RENFE, tu compañía ferroviaria «${em.nombre}» se nacionaliza: te indemnizan con ${U.din(pago)}.`, 'hito');
          } else if (s.id === 'ultramar') {
            em.sector = 'comercio'; em.valor *= .6;
            Efx().log(E, `Perdidas las colonias, «${em.nombre}» se queda sin su mercado ultramarino y pasa a ser una casa de comercio corriente (pierde el 40 % de su valor).`, 'mal');
          }
          continue;
        }
        Empresas.normalizar(em);
        /* si quien la dirigía ha muerto, la lleva el jefe */
        if (em.director && em.director !== 'gerente') {
          const d = E.personas[em.director];
          if (!d || !d.vivo) { em.director = null; if (d) Efx().log(E, `Con la muerte de ${P().nombre(d)}, «${em.nombre}» pasa a dirigirla el jefe de la casa.`, 'neu'); }
        }
        if (em.efecto && em.efecto.hasta < y) em.efecto = null;
        em.mejoras = em.mejoras.filter(m => m.hasta >= y);
        em.gestion = Empresas.gestionDe(E, em);
        const r = Empresas.roe(E, em);
        const ben = em.valor * r, f = D().forma(em.forma);
        if (ben > 0) {
          const impSoc = f.fisc === 'sociedad' ? ben * Imp().sociedades(y) : 0;
          const po = Empresas.payoutReal(E, em);
          const neto = ben - impSoc, div = neto * po;
          em.valor += neto - div;
          const cash = div * em.part;
          if (f.fisc === 'sociedad') {
            Efx().ingreso(E, 'Dividendos de las empresas', cash, true);
            const t = cash * Imp().tipoAhorro(y);
            Efx().gasto(E, 'Impuesto sobre dividendos', t);
            I.impuestos += t + impSoc * em.part;
          } else {
            Efx().ingreso(E, 'Beneficios de los negocios', cash);
            Efx().sujeto(E, (neto - div) * em.part);
          }
          em.ultimo = { r, ben, div: cash };
        } else {
          em.valor += ben;
          em.ultimo = { r, ben, div: 0 };
        }
        const st = ESTRATEGIAS[em.estr];
        if (st.fracaso && U.chance(st.fracaso)) {                      // no todas las apuestas salen bien
          const k = U.rf(.7, .9); em.valor *= k;
          Efx().log(E, `La expansión de «${em.nombre}» sale mal: ${U.pick(['el mercado nuevo no responde', 'las naves nuevas se quedan a medio llenar', 'un socio comercial no paga', 'los costes de la ampliación se disparan'])} y la empresa pierde un ${U.pct(1 - k)} de su valor.`, 'mal');
        }
        em.valor /= 1 + C.Patrimonio.crecimiento(E);
        if (st.deterioro) em.valor *= 1 - st.deterioro;                  // sin inversión, todo se desgasta
        Empresas.evolClima(E, em);
        em.hist.push(Math.round(r * 1000) / 1000); if (em.hist.length > 8) em.hist.shift();
        em.vh.push(Math.round(em.valor / RHO * 10) / 10); if (em.vh.length > 12) em.vh.shift();
        if (em.valor < em.cap0 * .08 || em.valor < .05 * RHO) Empresas.quebrar(E, em);
      }
      /* los choques de sector se disipan */
      if (E.mundo.shocks) for (const k of Object.keys(E.mundo.shocks)) { E.mundo.shocks[k] *= .5; if (Math.abs(E.mundo.shocks[k]) < .004) delete E.mundo.shocks[k]; }
      Empresas.sucesos(E);
      Empresas.generarOfertas(E);
    }
  };
  C.Empresas = Empresas;
  C.Tiempo.registrar('empresas', Empresas, 50);

  /* ══ Gestiones ══ */
  const A = C.Acciones;
  const opEmp = (E, em) => {
    const s = D().sector(em.sector), f = D().forma(em.forma);
    return { v: em.id, ic: s.ic, t: em.nombre, d: `${U.din(em.valor * em.part)} (${U.pct(em.part)}) · ${f.corto} · ${em.hist.length ? 'último año ' + U.pct(em.hist[em.hist.length - 1], 1) : 'recién fundada'}` };
  };
  const conDato = (E, em, extra) => Object.assign(opEmp(E, em), { d: opEmp(E, em).d + ' · ' + extra });
  /* Qué cambia un rumbo, dicho en cifras */
  const efectosRumbo = st => {
    const t = [];
    if (st.roe !== 1) t.push(`rentabilidad ${st.roe > 1 ? '+' : '−'}${Math.round(Math.abs(st.roe - 1) * 100)} %`);
    if (st.vol !== 1) t.push(`riesgo ${st.vol > 1 ? '+' : '−'}${Math.round(Math.abs(st.vol - 1) * 100)} %`);
    if (st.beta !== 1) t.push(`${st.beta < 1 ? 'aguanta mejor' : 'sufre más'} las crisis`);
    if (st.fracaso) t.push(`cada año un ${Math.round(st.fracaso * 100)} % de que una apuesta salga mal`);
    if (st.tope != null) t.push(`reparte como mucho el ${Math.round(st.tope * 100)} %`);
    if (st.piso != null) t.push(`reparte al menos el ${Math.round(st.piso * 100)} %`);
    if (st.deterioro) t.push(`pierde un ${U.d1(st.deterioro * 100)} % de valor al año`);
    return t.length ? U.cap(t.join(' · ')) + '.' : 'Sin cambios.';
  };

  A.registrar({
    id: 'fundar', nombre: 'Fundar una empresa', icono: '🏭', grupo: 'negocios', costo: 2,
    desc: 'Pon tu dinero en un negocio nuevo: eliges sector, forma legal, capital y quién lo dirige.',
    campos(E, a) {
      const y = E.anio, ss = D().sectoresEn(y);
      const sec = D().sector(a.sector) && ss.includes(D().sector(a.sector)) ? D().sector(a.sector) : null;
      const formas = D().formasEn(y);
      const reg = D().region(a.region || E.casa.region);
      const campos = [{ id: 'sector', tipo: 'tarjetas', etiqueta: 'Sector', def: sec && sec.id,
        opciones: ss.map(s => { const m = (reg.voc[s.id] || 1);
          return { v: s.id, ic: s.ic, t: s.n, d: `${s.desc} Capital mínimo ${U.din(s.cap * RHO)}. Rentabilidad habitual ${U.pct(s.roe)}${m !== 1 ? ` (×${U.d2(m)} en ${reg.n})` : ''}.`,
            off: Patrimonio_liquidez(E) < s.cap * RHO ? 'No tienes liquidez suficiente' : null }; }) }];
      if (sec) {
        campos.push({ id: 'forma', tipo: 'tarjetas', etiqueta: 'Forma legal', opciones: formas.map(f => ({ v: f.id, ic: '📜', t: f.n, d: f.t + ' Alta: ' + U.pct(f.costeAlta) + ' del capital.', off: f.capMin * RHO > Patrimonio_liquidez(E) ? 'No llegas al capital mínimo' : null })) });
        const liq = Math.max(sec.cap * RHO, Math.round(Patrimonio_liquidez(E) * .9));
        campos.push({ id: 'capital', tipo: 'rango', etiqueta: 'Capital a invertir', min: Math.round(sec.cap * RHO), max: liq, paso: Math.max(100, Math.round(liq / 60)), def: Math.round(sec.cap * RHO * 1.5), fmt: 'din' });
        const f = D().forma(a.forma);
        if (f && f.socios) campos.push({ id: 'socios', tipo: 'rango', etiqueta: 'Parte aportada por socios', min: 0, max: 49, paso: 7, def: 0, fmt: 'pct' });
        campos.push({ id: 'region', tipo: 'select', etiqueta: 'Dónde', opciones: D().regiones.map(r => ({ v: r.id, t: r.n + (r.id === E.casa.region ? ' (tu comunidad)' : '') })) });
        const fam = P().vivos(E).filter(p => p.rama === 'casa' && P().edad(E, p) >= 20 && p.id !== E.casa.jefe);
        campos.push({ id: 'director', tipo: 'select', etiqueta: 'Director', opciones: [{ v: '', t: 'Tú mismo' }].concat(y >= 1830 ? [{ v: 'gerente', t: 'Un gerente profesional (cobra una parte)' }] : [], fam.map(p => ({ v: p.id, t: `${P().nombre(p)} (talento ${p.talento})` }))) });
      }
      return campos;
    },
    previa(E, a) {
      const s = D().sector(a.sector), f = D().forma(a.forma); if (!s || !f) return '';
      const cap = +a.capital || s.cap * RHO, soc = (+a.socios || 0) / 100;
      return `<p>Tú pones <b>${U.din(cap * (1 - soc))}</b>${soc ? ` y los socios <b>${U.din(cap * soc)}</b>` : ''}; gastos de constitución <b>${U.din(cap * f.costeAlta)}</b>. ${f.resp === 'limitada' ? 'Tu responsabilidad se limita a lo invertido.' : 'Respondes con todos tus bienes de sus deudas.'}</p>`;
    },
    ejecutar(E, a) {
      const s = D().sector(a.sector), f = D().forma(a.forma);
      if (!s || !f) return { ok: false, msg: 'Elige sector y forma legal' };
      if (E.anio < s.desde || E.anio >= s.hasta) return { ok: false, msg: 'Ese sector no existe todavía en esta época' };
      const cap = Math.max(+a.capital || 0, s.cap * RHO), soc = f.socios ? (+a.socios || 0) / 100 : 0;
      if (cap < f.capMin * RHO) return { ok: false, msg: 'No llegas al capital mínimo de esa forma social' };
      const pongo = cap * (1 - soc) + cap * f.costeAlta;
      if (!C.Patrimonio.sacar(E, pongo)) return { ok: false, msg: 'No tienes liquidez' };
      Efx().cash(E, -cap * (1 - soc));
      Efx().gasto(E, 'Gastos de constitución', cap * f.costeAlta);
      const em = Empresas.crear(E, { sector: s.id, forma: f.id, region: a.region || E.casa.region, ciudad: (D().ciudadesDe(a.region || E.casa.region)[0] || {}).id || E.casa.ciudad,
        valor: cap, part: 1 - soc, director: a.director || null });
      if (em.region === E.casa.region) em.ciudad = E.casa.ciudad;
      E.empresas.push(em);
      Efx().prestigio(E, (s.pres || .05) * 2);
      Efx().log(E, `Fundas «${em.nombre}» con un capital de ${U.din(cap)}.`, 'bien');
      return { ok: true, msg: `Has fundado «${em.nombre}».` };
    }
  });
  const Patrimonio_liquidez = E => C.Patrimonio.liquidez(E);

  A.registrar({
    id: 'ampliar', nombre: 'Invertir en una empresa', icono: '➕', grupo: 'negocios', costo: 1,
    desc: 'Mete más capital en un negocio tuyo para que crezca (hasta cierto tamaño, cada euro nuevo rinde menos).',
    disponible(E) { return E.empresas.length ? true : 'No tienes empresas'; },
    campos(E) {
      const liq = Math.max(1, Math.round(C.Patrimonio.liquidez(E) * .9));
      return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿En cuál?', opciones: E.empresas.map(e => opEmp(E, e)) },
        { id: 'monto', tipo: 'rango', etiqueta: 'Cantidad', min: 0, max: liq, paso: Math.max(100, Math.round(liq / 60)), def: Math.round(liq / 4), fmt: 'din' }];
    },
    ejecutar(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa), m = +a.monto || 0;
      if (!em || m <= 0) return { ok: false, msg: 'Elige empresa y cantidad' };
      if (!C.Patrimonio.sacar(E, m)) return { ok: false, msg: 'No tienes liquidez' };
      Efx().cash(E, -m);
      const nuevo = m * .97, tot = em.valor + nuevo;
      em.part = (em.valor * em.part + nuevo) / tot; em.valor = tot; em.cap0 += nuevo;
      em.compra.precio += m;
      return { ok: true, msg: `Inviertes ${U.din(m)} en «${em.nombre}».` };
    }
  });

  A.registrar({
    id: 'director', nombre: 'Cambiar de director', icono: '🪑', grupo: 'negocios', costo: 1,
    desc: 'Quién manda en la empresa: tú, un familiar con talento o un gerente profesional. De ello depende gran parte de su rentabilidad.',
    disponible(E) { return E.empresas.length ? true : 'No tienes empresas'; },
    campos(E, a) {
      const fam = P().vivos(E).filter(p => p.rama === 'casa' && P().edad(E, p) >= 20);
      return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿Qué empresa?', opciones: E.empresas.map(e => conDato(E, e, 'dirige ' + (e.director === 'gerente' ? 'un gerente' : e.director && E.personas[e.director] ? P().nombre(E.personas[e.director]) : 'el jefe'))) },
        { id: 'director', tipo: 'select', etiqueta: 'Nuevo director', opciones: fam.map(p => ({ v: p.id, t: `${P().nombre(p)} (talento ${p.talento})` })).concat(E.anio >= 1830 ? [{ v: 'gerente', t: 'Un gerente profesional' }] : []) }];
    },
    ejecutar(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa); if (!em || !a.director) return { ok: false, msg: 'Elige empresa y director' };
      em.director = a.director === E.casa.jefe ? null : a.director;
      return { ok: true, msg: `«${em.nombre}» tiene nuevo director.` };
    }
  });

  A.registrar({
    id: 'forma', nombre: 'Cambiar la forma legal', icono: '📜', grupo: 'negocios', costo: 1,
    desc: 'Transformar un negocio en sociedad anónima o limitada protege tu patrimonio personal, pero tributa de otra manera.',
    disponible(E) { return E.empresas.length ? true : 'No tienes empresas'; },
    campos(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa) || E.empresas[0];
      return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿Cuál?', opciones: E.empresas.map(e => opEmp(E, e)) },
        { id: 'forma', tipo: 'tarjetas', etiqueta: 'Nueva forma', opciones: D().formasEn(E.anio).map(f => ({ v: f.id, ic: '📜', t: f.n, d: f.t, off: em && em.forma === f.id ? 'Es la actual' : em && em.valor < f.capMin * RHO ? 'No llegas al capital mínimo' : null })) }];
    },
    ejecutar(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa), f = D().forma(a.forma);
      if (!em || !f) return { ok: false, msg: 'Elige empresa y forma' };
      const coste = em.valor * .02;
      if (!C.Patrimonio.sacar(E, coste)) return { ok: false, msg: 'No tienes liquidez' };
      Efx().gasto(E, 'Cambio de forma social', coste);
      em.forma = f.id; em.nombre = em.nombre.replace(/,? ?(S\.A\.|S\.L\.|S\. en C\.|S\. Coop\.)$| y Hermanos$/, '') + (SUFIJO[f.id] || '');
      return { ok: true, msg: `«${em.nombre}» ahora es ${f.n.toLowerCase()}.` };
    }
  });

  A.registrar({
    id: 'dividendos', nombre: 'Política de dividendos', icono: '💶', grupo: 'negocios', costo: 0,
    desc: 'Cuánto del beneficio se reparte y cuánto se reinvierte en la empresa. El rumbo de la empresa puede limitarlo: la expansión reinvierte casi todo y exprimirla lo reparte casi todo.',
    disponible(E) { return E.empresas.length ? true : 'No tienes empresas'; },
    campos(E) { return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿Cuál?', opciones: E.empresas.map(e => conDato(E, e, 'reparte ' + U.pct(Empresas.payoutReal(E, e)))) },
      { id: 'payout', tipo: 'rango', etiqueta: 'Parte del beneficio que se reparte', min: 0, max: 100, paso: 10, def: 55, fmt: 'pct' }]; },
    ejecutar(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa); if (!em) return { ok: false, msg: 'Elige empresa' };
      em.payout = U.clamp((+a.payout || 0) / 100, 0, 1);
      const real = Empresas.payoutReal(E, em);
      return { ok: true, msg: `«${em.nombre}» repartirá el ${U.pct(real)} de sus beneficios${Math.abs(real - em.payout) > .005 ? ' (su rumbo no deja más)' : ''}.` };
    }
  });

  A.registrar({
    id: 'vender_empresa', nombre: 'Vender una empresa', icono: '🤝', grupo: 'negocios', costo: 1,
    desc: 'Vende tu parte a un comprador. El precio depende del momento de la economía.',
    disponible(E) { return E.empresas.length ? true : 'No tienes empresas'; },
    campos(E) { return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿Cuál?', opciones: E.empresas.map(e => conDato(E, e, 'te ofrecen ≈ ' + U.din(Empresas.precioVenta(E, e)))) }]; },
    previa(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa); if (!em) return '';
      const pr = Empresas.precioVenta(E, em), imp = Imp().plusvalia(E, em.compra, pr, false);
      return `<p>Te ofrecen ≈ <b>${U.din(pr)}</b>, comisión <b>${U.din(pr * .03)}</b>${imp ? `, impuesto sobre la ganancia <b>${U.din(imp)}</b>` : ''}.${em.mantener && em.mantener.hasta > E.anio ? ` <b>Cuidado:</b> te comprometiste a mantenerla hasta ${em.mantener.hasta} para conservar la reducción fiscal de la empresa familiar; si la vendes tendrás que devolver ${U.din(em.mantener.ahorro)}.` : ''}</p>`;
    },
    ejecutar(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa); if (!em) return { ok: false, msg: 'Elige empresa' };
      const r = Empresas.vender(E, em.id, {});
      Efx().log(E, `Vendes «${em.nombre}» por ${U.din(r.precio)}.`, 'din');
      return { ok: true, msg: `Vendida: ${U.din(r.neto)} netos.` };
    }
  });

  /* ── El rumbo: prudencia, expansión o exprimirla ── */
  A.registrar({
    id: 'estrategia', nombre: 'Rumbo de la empresa', icono: '🧭', grupo: 'negocios', costo: 1,
    desc: 'Cómo se lleva el negocio: con calma, apostando por crecer o exprimiéndolo. Cambia la rentabilidad, el riesgo y cuánto se reparte. No se puede cambiar de rumbo cada año.',
    disponible(E) { return E.empresas.length ? true : 'No tienes empresas'; },
    campos(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa) || E.empresas[0];
      return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿Qué empresa?', opciones: E.empresas.map(e => conDato(E, e, 'rumbo: ' + ESTRATEGIAS[e.estr].n.toLowerCase())) },
        { id: 'estr', tipo: 'tarjetas', etiqueta: 'Nuevo rumbo', opciones: Object.values(ESTRATEGIAS).map(st => ({ v: st.id, ic: st.ic, t: st.n, d: st.t + ' ' + efectosRumbo(st),
          off: em && em.estr === st.id ? 'Es el rumbo actual' : em && em.estrDesde != null && E.anio - em.estrDesde < 2 ? `Cambiaste de rumbo hace poco: podrás en ${em.estrDesde + 2}` : null })) }];
    },
    previa(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa), st = ESTRATEGIAS[a.estr]; if (!em || !st) return '';
      const antes = Empresas.factores(E, em), despues = Empresas.factores(E, Object.assign({}, em, { estr: st.id }));
      return `<p>Rentabilidad esperada: <b>${U.d1(antes.m * 100)} %</b> → <b>${U.d1(despues.m * 100)} %</b> al año. Clima laboral a largo plazo: <b>${Empresas.climaTxt(Empresas.climaObjetivo(Object.assign({}, em, { estr: st.id })))}</b>.</p>`;
    },
    ejecutar(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa), st = ESTRATEGIAS[a.estr];
      if (!em || !st) return { ok: false, msg: 'Elige empresa y rumbo' };
      if (em.estr === st.id) return { ok: false, msg: 'Ya lleva ese rumbo' };
      if (em.estrDesde != null && E.anio - em.estrDesde < 2) return { ok: false, msg: `Cambiaste de rumbo hace poco: podrás en ${em.estrDesde + 2}` };
      em.estr = st.id; em.estrDesde = E.anio;
      Efx().log(E, `«${em.nombre}» cambia de rumbo: ${st.n.toLowerCase()}.`, 'neu');
      return { ok: true, msg: `«${em.nombre}»: ${st.n.toLowerCase()}.` };
    }
  });

  /* ── Mejoras que se financian con las reservas de la empresa ── */
  A.registrar({
    id: 'modernizar', nombre: 'Mejorar la empresa', icono: '🔧', grupo: 'negocios', costo: 1,
    desc: 'Un proyecto que paga la propia empresa con sus reservas: baja su valor hoy y sube su rentabilidad durante unos años. No se repite el mismo proyecto mientras dure.',
    disponible(E) { return E.empresas.length ? true : 'No tienes empresas'; },
    campos(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa) || E.empresas[0];
      return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿Qué empresa?', opciones: E.empresas.map(e => conDato(E, e, e.mejoras.length ? e.mejoras.length + (e.mejoras.length === 1 ? ' mejora en marcha' : ' mejoras en marcha') : 'sin mejoras')) },
        { id: 'proyecto', tipo: 'tarjetas', etiqueta: 'Proyecto', opciones: Object.values(MEJORAS).map(m => {
          const activa = em && em.mejoras.find(x => x.id === m.id && x.hasta >= E.anio);
          return { v: m.id, ic: m.ic, t: m.n, d: em ? `${m.t} Cuesta ${U.din(Empresas.costeMejora(em, m))} (lo paga la empresa) y suma ${U.d1(Empresas.efectoMejora(em, m) * 100)} puntos de rentabilidad durante ${m.anios} años${m.clima ? '; además mejora el clima laboral' : ''}.` : m.t,
            off: activa ? `Ya está en marcha hasta ${activa.hasta}` : null };
        }) }];
    },
    ejecutar(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa), m = MEJORAS[a.proyecto];
      if (!em || !m) return { ok: false, msg: 'Elige empresa y proyecto' };
      if (em.mejoras.some(x => x.id === m.id && x.hasta >= E.anio)) return { ok: false, msg: 'Ese proyecto ya está en marcha' };
      const coste = Empresas.costeMejora(em, m);
      if (em.valor - coste < em.cap0 * .2) return { ok: false, msg: 'La empresa no tiene reservas para pagarlo' };
      em.valor -= coste;
      em.mejoras.push({ id: m.id, n: m.n, d: Empresas.efectoMejora(em, m), hasta: E.anio + m.anios });
      if (m.clima) em.clima = Math.min(100, em.clima + m.clima);
      Efx().log(E, `«${em.nombre}» emprende un proyecto: ${m.n.toLowerCase()} (${U.din(coste)} de sus reservas).`, 'neu');
      return { ok: true, msg: `«${em.nombre}»: ${m.n.toLowerCase()}. Cuesta ${U.din(coste)} y rendirá durante ${m.anios} años.` };
    }
  });

  /* ── Sueldos y plantilla ── */
  A.registrar({
    id: 'salarios', nombre: 'Sueldos y plantilla', icono: '👷', grupo: 'negocios', costo: 0,
    desc: 'Cuánto paga la empresa a sus trabajadores. Pagar poco da margen pero enfría el clima y atrae huelgas; pagar bien da paz y menos margen.',
    disponible(E) { return E.empresas.length ? true : 'No tienes empresas'; },
    campos(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa) || E.empresas[0];
      return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿Qué empresa?', opciones: E.empresas.map(e => conDato(E, e, `${SALARIOS[e.sal].n.toLowerCase()} · clima ${Empresas.climaTxt(e.clima)}`)) },
        { id: 'sal', tipo: 'tarjetas', etiqueta: 'Política de sueldos', opciones: Object.values(SALARIOS).map(s => ({ v: s.id, ic: s.ic, t: s.n, d: s.t, off: em && em.sal === s.id ? 'Es la política actual' : null })) }];
    },
    previa(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa), sa = SALARIOS[a.sal]; if (!em || !sa) return '';
      const nueva = Object.assign({}, em, { sal: sa.id });
      return `<p>Unos ${Empresas.plantilla(E, em)} empleados. Rentabilidad esperada: <b>${U.d1(Empresas.factores(E, em).m * 100)} %</b> → <b>${U.d1(Empresas.factores(E, nueva).m * 100)} %</b>. El clima irá acercándose a <b>${Empresas.climaTxt(Empresas.climaObjetivo(nueva))}</b> (ahora ${Empresas.climaTxt(em.clima)}).</p>`;
    },
    ejecutar(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa), sa = SALARIOS[a.sal];
      if (!em || !sa) return { ok: false, msg: 'Elige empresa y política' };
      if (em.sal === sa.id) return { ok: false, msg: 'Ya paga así' };
      em.sal = sa.id;
      Efx().log(E, `«${em.nombre}» pasa a pagar ${sa.n.toLowerCase()}.`, 'neu');
      return { ok: true, msg: `«${em.nombre}»: ${sa.n.toLowerCase()}.` };
    }
  });

  /* ── Socios: comprar o vender una parte de la empresa ── */
  const precioParte = (E, em, d, op) => em.valor * d * mult(E) * (op === 'comprar' ? 1.05 : .95);
  const conSocios = E => E.empresas.filter(e => D().forma(e.forma).socios);
  A.registrar({
    id: 'socios', nombre: 'Socios y participaciones', icono: '🤝', grupo: 'negocios', costo: 1,
    desc: 'Compra la parte de los socios para mandar más (y quedarte con más beneficio) o vende parte de la tuya para sacar dinero o repartir el riesgo. No vale para el negocio individual.',
    disponible(E) { return conSocios(E).length ? true : 'No tienes empresas con socios'; },
    campos(E, a) {
      const cs = conSocios(E), em = cs.find(e => e.id === a.empresa) || cs[0];
      const campos = [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿En cuál?', opciones: cs.map(e => opEmp(E, e)) }];
      if (!em) return campos;
      const bloqueada = em.mantener && em.mantener.hasta > E.anio;
      campos.push({ id: 'op', tipo: 'tarjetas', etiqueta: '¿Qué quieres hacer?', opciones: [
        { v: 'comprar', ic: '➕', t: 'Comprar parte de los socios', d: 'Pagas algo más que su valor (un 5 %) y ganas peso y beneficio.', off: em.part >= .995 ? 'Ya es toda tuya' : null },
        { v: 'vender', ic: '💱', t: 'Vender parte de la tuya', d: 'Cobras algo menos que su valor (un 5 %), pagas el impuesto sobre la ganancia y te quedas con menos.', off: bloqueada ? `Te comprometiste a mantenerla hasta ${em.mantener.hasta}` : em.part <= .06 ? 'Te queda muy poco que vender' : null }] });
      const op = a.op === 'vender' ? 'vender' : 'comprar';
      const max = op === 'comprar' ? Math.floor((1 - em.part) * 100 + 1e-6) : Math.floor((em.part - .05) * 100 + 1e-6);
      campos.push({ id: 'pct', tipo: 'rango', etiqueta: 'Qué parte de la empresa', min: 1, max: Math.max(1, max), paso: 1, def: Math.min(Math.max(1, max), 10), fmt: 'pct' });
      return campos;
    },
    previa(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa); if (!em) return '';
      const d = (+a.pct || 0) / 100, op = a.op === 'vender' ? 'vender' : 'comprar', pr = precioParte(E, em, d, op);
      if (op === 'comprar') return `<p>Pagarías <b>${U.din(pr)}</b> más <b>${U.din(pr * .02)}</b> de gastos. Pasarías del ${U.pct(em.part)} al <b>${U.pct(Math.min(1, em.part + d))}</b>.</p>`;
      const base = em.compra.precio * (d / em.part), imp = Imp().plusvalia(E, { anio: em.compra.anio, precio: base }, pr, false);
      return `<p>Cobrarías <b>${U.din(pr)}</b>, menos <b>${U.din(pr * .02)}</b> de gastos${imp ? ` y <b>${U.din(imp)}</b> de impuesto sobre la ganancia` : ''}. Pasarías del ${U.pct(em.part)} al <b>${U.pct(Math.max(0, em.part - d))}</b>${em.part - d < .2 && em.part >= .2 ? '; por debajo del 20 % dejaría de contar como empresa familiar' : ''}.</p>`;
    },
    ejecutar(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa); if (!em) return { ok: false, msg: 'Elige empresa' };
      if (!D().forma(em.forma).socios) return { ok: false, msg: 'Esa empresa no admite socios' };
      const d = (+a.pct || 0) / 100, op = a.op === 'vender' ? 'vender' : 'comprar';
      if (!(d > 0)) return { ok: false, msg: 'Indica qué parte' };
      const pr = precioParte(E, em, d, op), gastos = pr * .02;
      if (op === 'comprar') {
        if (d > 1 - em.part + 1e-9) return { ok: false, msg: 'Los socios no tienen tanto' };
        if (!Pat().sacar(E, pr + gastos)) return { ok: false, msg: 'No tienes liquidez' };
        Efx().cash(E, -pr); Efx().gasto(E, 'Gastos de la compra de participaciones', gastos);
        em.part = Math.min(1, em.part + d); em.compra.precio += pr;
        Efx().log(E, `Compras a los socios un ${U.pct(d)} de «${em.nombre}» por ${U.din(pr)}: ya tienes el ${U.pct(em.part)}.`, 'din');
        return { ok: true, msg: `Ahora tienes el ${U.pct(em.part)} de «${em.nombre}».` };
      }
      if (em.mantener && em.mantener.hasta > E.anio) return { ok: false, msg: `Te comprometiste a mantenerla hasta ${em.mantener.hasta}` };
      if (d > em.part - .05 + 1e-9) return { ok: false, msg: 'Tienes que quedarte con algo' };
      const base = em.compra.precio * (d / em.part), imp = Imp().plusvalia(E, { anio: em.compra.anio, precio: base }, pr, false);
      Efx().cash(E, pr - gastos - imp);
      if (E.informe) E.informe.impuestos += imp;
      em.compra.precio -= base; em.part -= d;
      Efx().log(E, `Vendes un ${U.pct(d)} de «${em.nombre}» por ${U.din(pr)}: te quedas con el ${U.pct(em.part)}.`, 'din');
      return { ok: true, msg: `Vendes un ${U.pct(d)}: cobras ${U.din(pr - gastos - imp)} netos.` };
    }
  });

  /* ── Comprar una empresa que sale a la venta ── */
  const sinDueno = (E, o) => E.ofertas.empresas.find(x => x.oid === o);
  A.registrar({
    id: 'adquirir', nombre: 'Comprar una empresa', icono: '🛒', grupo: 'negocios', costo: 2,
    desc: 'Cada año salen a la venta algunas empresas: sus dueños se retiran, no tienen herederos o necesitan capital. Mira lo que valen y lo que piden antes de comprar.',
    disponible(E) { return E.ofertas.empresas.length ? true : 'No hay empresas en venta este año'; },
    campos(E, a) {
      const liq = Pat().liquidez(E), y = E.anio;
      const campos = [{ id: 'oferta', tipo: 'tarjetas', etiqueta: 'En venta este año', opciones: E.ofertas.empresas.map(o => {
        const s = D().sector(o.sector), f = D().forma(o.forma), reg = D().region(o.region), prima = o.precio / (o.valor * o.part) - 1;
        return { v: o.oid, ic: s.ic, t: o.nombre, d: `${s.n} · ${f.corto} · ${(D().ciudad(o.ciudad) || {}).n || reg.n}. Vale ${U.din(o.valor)}; te venden el ${U.pct(o.part)} por ${U.din(o.precio)} (${prima >= 0 ? '+' : '−'}${U.pct(Math.abs(prima))} sobre su valor). Rentabilidad habitual ${U.pct(s.roe * ((reg.voc[s.id]) || 1))}. ${o.motivo}`,
          off: liq < o.precio * 1.02 ? 'No tienes liquidez suficiente' : null };
      }) }];
      const fam = P().vivos(E).filter(p => p.rama === 'casa' && P().edad(E, p) >= 20 && p.id !== E.casa.jefe);
      campos.push({ id: 'director', tipo: 'select', etiqueta: 'Quién la dirige', opciones: [{ v: '', t: 'Tú mismo' }].concat(y >= 1830 ? [{ v: 'gerente', t: 'Un gerente profesional (cobra una parte)' }] : [], fam.map(p => ({ v: p.id, t: `${P().nombre(p)} (talento ${p.talento})` }))) });
      return campos;
    },
    previa(E, a) {
      const o = sinDueno(E, a.oferta); if (!o) return '';
      return `<p>Pagarás <b>${U.din(o.precio)}</b> más <b>${U.din(o.precio * .02)}</b> de gastos${o.ocasion ? '. <b>Cuidado:</b> una venta urgente suele esconder problemas; la empresa arrancará con un par de años flojos' : ''}.</p>`;
    },
    ejecutar(E, a) {
      const o = sinDueno(E, a.oferta); if (!o) return { ok: false, msg: 'Esa empresa ya no está en venta' };
      const s = D().sector(o.sector); if (!s || E.anio >= s.hasta) return { ok: false, msg: 'Ese negocio ya no existe' };
      const gastos = o.precio * .02;
      if (!Pat().sacar(E, o.precio + gastos)) return { ok: false, msg: 'No tienes liquidez' };
      Efx().cash(E, -o.precio); Efx().gasto(E, 'Gastos de la compra de una empresa', gastos);
      const em = Empresas.crear(E, { sector: o.sector, forma: o.forma, region: o.region, ciudad: o.ciudad, valor: o.valor, part: o.part, nombre: o.nombre, fundada: o.fundada,
        director: a.director || null, compra: { anio: E.anio, precio: o.precio } });
      if (o.ocasion) em.efecto = { hasta: E.anio + 2, d: -.03, t: 'Recién comprada en apuros' };
      E.empresas.push(em);
      E.ofertas.empresas = E.ofertas.empresas.filter(x => x.oid !== o.oid);
      Efx().prestigio(E, (s.pres || .05));
      Efx().log(E, `Compras «${em.nombre}» (${U.pct(em.part)}) por ${U.din(o.precio)}.`, 'din');
      return { ok: true, msg: `Has comprado «${em.nombre}».` };
    }
  });

  /* ══ Decisiones de empresa ══ */
  const H = () => C.Historia.ayudas;
  const defE = (clave, d) => Dec().definir(clave, Object.assign({ tipo: 'evento' }, d));
  const nada = E => H().res(E, 'Esa empresa ya no es tuya: no hay nada que decidir.', 'neu');

  defE('obreros', {
    icono: '👷', titulo: () => 'La plantilla se queja',
    texto: (E, c) => {
      const em = E.empresas.find(x => x.id === c.e);
      if (!em) return 'Los trabajadores de una de tus empresas andan descontentos.';
      return `En «${em.nombre}», unos ${Empresas.plantilla(E, em)} trabajadores andan descontentos (el clima está ${Empresas.climaTxt(em.clima)}) y piden mejoras. Si no se atiende, puede acabar en huelga.`;
    },
    opciones: (E, c) => {
      const em = E.empresas.find(x => x.id === c.e), coste = em ? em.valor * .03 : 0;
      return [
        { t: 'Negociar y ceder en lo razonable', auto: true, d: `La empresa gasta ${U.din(coste)} de sus reservas (tu parte: ${U.din(coste * (em ? em.part : 0))}). El clima mejora bastante.`,
          f: E => { const e = E.empresas.find(x => x.id === c.e); if (!e) return nada(E); e.valor -= coste; e.clima = Math.min(100, e.clima + 14); return H().res(E, `Cedes en lo razonable en «${e.nombre}» y la plantilla se calma.`, 'neu'); } },
        { t: 'Subir los sueldos de forma permanente', d: 'Pagas mejor de ahora en adelante: más paz y menos margen. Equivale a pasar a una política de sueldos más generosa.', ok: E => { const e = E.empresas.find(x => x.id === c.e); return !e || e.sal !== 'altos' ? true : 'Ya paga sueldos generosos'; },
          f: E => { const e = E.empresas.find(x => x.id === c.e); if (!e) return nada(E); e.sal = e.sal === 'bajos' ? 'justo' : 'altos'; e.clima = Math.min(100, e.clima + 10); return H().res(E, `«${e.nombre}» sube los sueldos (${SALARIOS[e.sal].n.toLowerCase()}) y la plantilla vuelve al trabajo contenta.`, 'neu'); } },
        { t: 'Mano dura', d: 'No cedes nada. Se enfría más el clima y hay un riesgo alto de huelga el año que viene.',
          f: E => { const e = E.empresas.find(x => x.id === c.e); if (!e) return nada(E); e.clima = Math.max(0, e.clima - 10); if (!e.efecto && U.chance(.35)) { e.efecto = { hasta: E.anio + 1, d: -.05, t: 'Huelga' }; Efx().prestigio(E, -.5); return H().res(E, `Te plantas y los trabajadores de «${e.nombre}» se declaran en huelga.`, 'mal'); } return H().res(E, `Te plantas ante los trabajadores de «${e.nombre}»: por ahora no pasa de ahí.`, 'neu'); } },
        { t: 'No hacer nada', d: 'Esperas a que se les pase. A veces se pasa.', f: E => { const e = E.empresas.find(x => x.id === c.e); if (!e) return nada(E); e.clima = Math.max(0, e.clima - 3); return H().res(E, `No haces nada en «${e.nombre}» y el malestar sigue ahí.`, 'neu'); } }
      ];
    }
  });

  defE('socio_vende', {
    icono: '🤝', titulo: () => 'Un socio quiere vender',
    texto: (E, c) => { const em = E.empresas.find(x => x.id === c.e); return em ? `Uno de los socios de «${em.nombre}» quiere salirse y vender su parte (el ${U.pct(c.d)} de la empresa). Como socio, tienes derecho de tanteo: puedes comprársela antes de que se la ofrezca a un tercero.` : 'Un socio quiere vender su parte de una de tus empresas.'; },
    opciones: (E, c) => {
      const em = E.empresas.find(x => x.id === c.e), pr = em ? em.valor * c.d * mult(E) * .97 : 0, gastos = pr * .02;
      return [
        { t: 'Ejercer el tanteo y comprársela', d: `${U.din(pr)} (con un 3 % de descuento por ser socio) más ${U.din(gastos)} de gastos. Pasarías a tener ${em ? U.pct(Math.min(1, em.part + c.d)) : '—'} de la empresa.`, ok: E => H().necesita(E, pr + gastos),
          f: E => { const e = E.empresas.find(x => x.id === c.e); if (!e) return nada(E); const d = Math.min(c.d, 1 - e.part); H().pagar(E, pr + gastos, 'Compra de la parte de un socio'); e.part += d; e.compra.precio += pr; H().cierre(E); return H().res(E, `Compras la parte del socio de «${e.nombre}»: ya tienes el ${U.pct(e.part)}.`, 'din'); } },
        { t: 'Dejar que venda a otro', auto: true, d: 'Entra un socio nuevo: puede ser un buen aliado o un incordio.',
          f: E => { const e = E.empresas.find(x => x.id === c.e); if (!e) return nada(E); if (U.chance(.3)) { e.efecto = e.efecto || { hasta: E.anio + 2, d: -.015, t: 'Socio incómodo' }; return H().res(E, `El nuevo socio de «${e.nombre}» resulta un incordio y la empresa lo nota.`, 'mal'); } return H().res(E, `Entra un socio nuevo en «${e.nombre}» sin mayores problemas.`, 'neu'); } }
      ];
    }
  });

  defE('oferta_compra', {
    icono: '💼', titulo: () => 'Alguien quiere tu empresa',
    texto: (E, c) => { const em = E.empresas.find(x => x.id === c.e); return em ? `Un grupo inversor se interesa por «${em.nombre}», que va bien, y ofrece ${U.din(Empresas.precioVenta(E, em) * c.k)} por tu ${U.pct(em.part)}: un ${U.pct(c.k - 1)} más de lo que se pagaría hoy en el mercado.` : 'Alguien ofrece comprar una de tus empresas.'; },
    opciones: (E, c) => {
      const em = E.empresas.find(x => x.id === c.e), pr = em ? Empresas.precioVenta(E, em) * c.k : 0;
      const vende = (E, precio) => { const e = E.empresas.find(x => x.id === c.e); if (!e) return nada(E); const r = Empresas.vender(E, e.id, { precio }); H().cierre(E); return H().res(E, `Vendes «${e.nombre}» por ${U.din(r.precio)} (${U.din(r.neto)} netos).`, 'din'); };
      return [
        { t: 'Aceptar la oferta', d: `${U.din(pr)} menos comisión e impuesto sobre la ganancia. Dejas de tener la empresa.`, f: E => vende(E, pr) },
        { t: 'Pedir un poco más', d: 'La mitad de las veces aceptan un 8 % más; si no, se retiran y no vuelven.', f: E => U.chance(.5) ? vende(E, pr * 1.08) : H().res(E, 'Pides más y los inversores se retiran: la oferta ya no existe.', 'neu') },
        { t: 'Rechazarla', auto: true, d: 'La empresa sigue siendo tuya.', f: E => H().res(E, 'Rechazas la oferta: la empresa sigue siendo tuya.', 'neu') }
      ];
    }
  });
})(window.ESPANA);
