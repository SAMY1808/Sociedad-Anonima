/* Empresas: el negocio familiar. Cada empresa tiene un sector, una forma legal española, un valor, una participación de la casa y un director.
   Los beneficios dependen del sector, el ciclo, la región, la gestión y la suerte; las sociedades pagan impuesto de sociedades y los dividendos tributan aparte. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Efx = () => C.Efx, Imp = () => C.Impuestos;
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

  const Empresas = {
    SUFIJO,
    nombreEmpresa(E, s, forma) { return (PAT[s.id] ? PAT[s.id](E.casa.apellido || 'Familia') : s.n + ' ' + E.casa.apellido) + (SUFIJO[forma] || ''); },
    crear(E, o) {
      const s = D().sector(o.sector);
      return {
        id: U.id('e'), nombre: o.nombre || Empresas.nombreEmpresa(E, s, o.forma), sector: s.id, forma: o.forma,
        region: o.region || E.casa.region, ciudad: o.ciudad || E.casa.ciudad, valor: o.valor, part: o.part != null ? o.part : 1,
        director: o.director || null, fundada: o.fundada || E.anio, gestion: 1, payout: o.payout != null ? o.payout : .55,
        compra: o.compra || { anio: E.anio, precio: o.valor * (o.part != null ? o.part : 1) }, cap0: o.valor, hist: [], mantener: null
      };
    },
    valorTotal(E) { let t = 0; for (const e of E.empresas) t += e.valor * e.part; return t; },
    /* Participación en empresas que cumplen lo necesario para la reducción fiscal de la empresa familiar */
    familiares(E) { let t = 0; for (const e of E.empresas) if (e.part >= .2 && e.director !== 'gerente') t += e.valor * e.part; return t; },
    precioVenta(E, em, forzoso) {
      const mult = U.clamp(1 + .25 * E.mundo.ciclo, .7, 1.35) * (forzoso ? .8 : 1);
      return em.valor * em.part * mult;
    },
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
    roe(E, em) {
      const s = D().sector(em.sector), reg = D().region(em.region);
      const dir = em.director && em.director !== 'gerente' ? E.personas[em.director] : P().jefe(E);
      let m = s.roe * (1 + s.beta * E.mundo.ciclo) * ((reg && reg.voc[s.id]) || 1) * em.gestion;
      m += (E.mundo.shocks && E.mundo.shocks[s.id]) || 0;
      if (em.efecto && em.efecto.hasta >= E.anio) m += em.efecto.d || 0;     // efecto temporal de una decisión o un suceso (boicot, ERTE, huelga…)
      const esc = em.valor / RHO, tope = Math.max(10, s.cap * 40);
      if (esc > tope) m *= Math.pow(tope / esc, .3);
      const sd = s.vol * .4 * (dir ? P().rasgoMod(dir, 'vol', 1) : 1);
      return U.clamp(m + U.gauss(0, sd), -.6, 1);
    },
    quebrar(E, em) {
      const f = D().forma(em.forma);
      let deuda = 0;
      if (f.resp !== 'limitada') { deuda = em.cap0 * .35 * em.part; Efx().gasto(E, 'Deudas de un negocio quebrado', deuda); }
      E.empresas.splice(E.empresas.indexOf(em), 1);
      Efx().prestigio(E, -2);
      Efx().log(E, `«${em.nombre}» quiebra.${deuda > 0 ? ` Como la responsabilidad era ${f.resp === 'ilimitada' ? 'ilimitada' : 'solidaria'}, la casa tiene que pagar ${U.din(deuda)} de sus deudas.` : ' Al ser una sociedad de responsabilidad limitada, la casa solo pierde lo invertido.'}`, 'mal');
    },
    vender(E, id, o) {
      o = o || {};
      const em = E.empresas.find(e => e.id === id); if (!em) return null;
      const precio = Empresas.precioVenta(E, em, o.forzoso), comision = precio * .03;
      const imp = Imp().plusvalia(E, em.compra, precio, false);
      let reint = 0;
      if (em.mantener && em.mantener.hasta > E.anio) reint = em.mantener.ahorro;
      const neto = precio - comision - imp - reint;
      E.empresas.splice(E.empresas.indexOf(em), 1);
      Efx().cash(E, neto);
      if (E.informe) E.informe.impuestos += imp + reint;
      return { precio, comision, imp, reint, neto, empresa: em };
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
        if (em.efecto && em.efecto.hasta < y) em.efecto = null;
        em.gestion = Empresas.gestionDe(E, em);
        const r = Empresas.roe(E, em);
        const ben = em.valor * r, f = D().forma(em.forma);
        if (ben > 0) {
          const impSoc = f.fisc === 'sociedad' ? ben * Imp().sociedades(y) : 0;
          const po = em.efecto && em.efecto.payout != null ? em.efecto.payout : em.payout;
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
        em.valor /= 1 + C.Patrimonio.crecimiento(E);
        em.hist.push(Math.round(r * 1000) / 1000); if (em.hist.length > 8) em.hist.shift();
        if (em.valor < em.cap0 * .08 || em.valor < .05 * RHO) Empresas.quebrar(E, em);
      }
      /* los choques de sector se disipan */
      if (E.mundo.shocks) for (const k of Object.keys(E.mundo.shocks)) { E.mundo.shocks[k] *= .5; if (Math.abs(E.mundo.shocks[k]) < .004) delete E.mundo.shocks[k]; }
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
      return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿Qué empresa?', opciones: E.empresas.map(e => Object.assign(opEmp(E, e), { d: opEmp(E, e).d + ' · dirige ' + (e.director === 'gerente' ? 'un gerente' : e.director && E.personas[e.director] ? P().nombre(E.personas[e.director]) : 'el jefe') })) },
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
    desc: 'Cuánto del beneficio se reparte y cuánto se reinvierte en la empresa.',
    disponible(E) { return E.empresas.length ? true : 'No tienes empresas'; },
    campos(E) { return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿Cuál?', opciones: E.empresas.map(e => Object.assign(opEmp(E, e), { d: opEmp(E, e).d + ' · reparte ' + U.pct(e.payout) })) },
      { id: 'payout', tipo: 'rango', etiqueta: 'Parte del beneficio que se reparte', min: 0, max: 100, paso: 10, def: 55, fmt: 'pct' }]; },
    ejecutar(E, a) {
      const em = E.empresas.find(e => e.id === a.empresa); if (!em) return { ok: false, msg: 'Elige empresa' };
      em.payout = U.clamp((+a.payout || 0) / 100, 0, 1);
      return { ok: true, msg: `«${em.nombre}» repartirá el ${U.pct(em.payout)} de sus beneficios.` };
    }
  });

  A.registrar({
    id: 'vender_empresa', nombre: 'Vender una empresa', icono: '🤝', grupo: 'negocios', costo: 1,
    desc: 'Vende tu parte a un comprador. El precio depende del momento de la economía.',
    disponible(E) { return E.empresas.length ? true : 'No tienes empresas'; },
    campos(E) { return [{ id: 'empresa', tipo: 'tarjetas', etiqueta: '¿Cuál?', opciones: E.empresas.map(e => Object.assign(opEmp(E, e), { d: opEmp(E, e).d + ' · te ofrecen ≈ ' + U.din(Empresas.precioVenta(E, e)) })) }]; },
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
})(window.ESPANA);
