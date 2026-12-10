/* Casa: la vida de la familia. Gastos, prestigio, influencia, usufructos, vecindad civil, inversión automática del excedente
   y el cierre del año (déficit, récords, serie histórica y fin de la crónica en el presente). */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Efx = () => C.Efx, Pat = () => C.Patrimonio;
  const RHO = U.RHO;
  C.ANIO_FIN = 2025;
  const peso = e => e < 4 ? .2 : e < 14 ? .45 : e < 18 ? .7 : .85;
  const PERFILES = {
    caja: { n: 'Todo en caja', t: 'No inviertas nada por tu cuenta: el dinero parado pierde frente a la inflación.', mix: {} },
    conservador: { n: 'Conservador', t: 'Deuda pública y valores en el extranjero. Poco riesgo, poca ganancia.', mix: { deuda: .8, ext: .2 } },
    equilibrado: { n: 'Equilibrado', t: 'Mitad deuda, mitad bolsa y algo fuera de España.', mix: { deuda: .4, bolsa: .4, ext: .2 } },
    audaz: { n: 'Audaz', t: 'Casi todo a la bolsa. Altos y bajos.', mix: { bolsa: .8, ext: .2 } }
  };

  const Casa = {
    PERFILES,
    unidades(E) {
      let u = 0;
      for (const p of P().vivos(E)) if (p.rama === 'casa') u += p.id === E.casa.jefe ? 1 : peso(P().edad(E, p));
      return Math.max(1, u);
    },
    gastoVida(E, trenId) {
      const y = E.anio, tr = D().trenes[trenId || E.casa.tren], J = P().jefe(E);
      const vida = Casa.unidades(E) * tr.u * RHO * (E.casa.vivienda ? .88 : 1) * (J ? P().rasgoMod(J, 'gasto', 1) : 1);
      const nCr = tr.criados * (y < 1950 ? 1 : y < 1975 ? .7 : y < 2000 ? .4 : .25);
      const criados = nCr * .24 * RHO * (y >= 1975 ? 1.5 : 1);
      return { vida, criados };
    },
    /* Ingresos de un año normal (después de impuestos y mantenimiento), para decidir si el tren de vida es sostenible */
    ingresoEsperado(E) {
      const y = E.anio, reg = D().region(E.casa.region);
      let x = 0;
      for (const b of E.bienes) {
        const sb = D().sub(b.sub), v = Pat().valor(E, b);
        if (b.uso === 'alquilada' || b.uso === 'arriendo' || b.uso === 'directa') x += Pat().rentaEsperada(E, sb, v, b.uso);
        x -= v * .004;
      }
      x += E.cartera.deuda * (U.serie('tipoReal', y) * .8 + .012) + E.cartera.bolsa * .05 + E.cartera.ext * .025;
      for (const em of E.empresas) {
        const s = D().sector(em.sector), f = D().forma(em.forma);
        const ben = em.valor * em.part * s.roe * ((D().region(em.region) || reg).voc[s.id] || 1) * .9;
        x += f.fisc === 'sociedad' ? ben * (1 - C.Impuestos.sociedades(y)) * em.payout * (1 - C.Impuestos.tipoAhorro(y)) : ben * em.payout;
      }
      for (const p of P().vivos(E)) {
        if (p.rama !== 'casa') continue;
        const n = C.Carreras.nivelDe(p);
        if (n && !p.estudia) x += n.r * U.RHO;
        else if (p.retirado) x += C.Carreras.pension(E, p) || 0;
      }
      return Math.max(0, x * .9);
    },
    balance(E, tren) {
      const g = Casa.gastoVida(E, tren), prima = E.casa.seguro ? E.casa.seguro.prima || 0 : 0;
      const ingreso = Casa.ingresoEsperado(E), gasto = g.vida + g.criados + prima;
      return { ingreso, gasto, saldo: ingreso - gasto };
    },
    /* El administrador de la casa ajusta el tren de vida a las cuentas: lo recorta si no hay liquidez para aguantar el déficit
       y lo sube un escalón cuando sobra holgura. Solo actúa si el jefe no ha fijado un tren a mano (ajustes.trenAuto). */
    recorte(E, silencio, forzar) {
      if (E.ajustes.trenAuto === false && !forzar) return false;
      const orden = ['frugal', 'medio', 'senorial', 'fastuoso'];
      let i = orden.indexOf(E.casa.tren); const i0 = i;
      const liq = Pat().liquidez(E);
      while (i > 0) {
        const b = Casa.balance(E, orden[i]);
        if (b.saldo >= -.02 * RHO || liq + Math.max(0, E.efectivo) > -b.saldo * 3) break;
        i--;
      }
      if (i === i0 && i < 3 && !forzar && E.ajustes.trenAuto !== false) {
        const b = Casa.balance(E, orden[i + 1]);
        if (b.gasto <= b.ingreso * .55 && liq > b.gasto * 2) i++;
      }
      if (i === i0) return false;
      E.casa.tren = orden[i];
      if (!silencio) Efx().log(E, i < i0 ? `Las cuentas no salen: la casa recorta gastos y pasa a vivir al estilo ${D().trenes[orden[i]].n.toLowerCase()}.`
        : `Con los ingresos que entran, la casa se permite un tren de vida más alto: ahora vivís al estilo ${D().trenes[orden[i]].n.toLowerCase()}.`, i < i0 ? 'mal' : 'neu');
      return true;
    },
    /* Prestigio y influencia tienden a lo que merecen la fortuna, el título, el modo de vida y la carrera */
    objetivos(E) {
      const neto = Math.max(.1, Pat().neto(E) / RHO), tr = D().trenes[E.casa.tren];
      const ap = C.Carreras.aporte(E);
      const J = P().jefe(E);
      const rasgos = J ? P().rasgoMod(J, 'pres', 0) : 0;
      let pres = 10 + 15 * Math.log10(neto + 1) + C.Titulos.prestigio(E) + tr.pres * 6 + ap.pres * .6 + E.casa.linajePres + rasgos * 4;
      if (E.casa.legado) pres += Math.min(8, (E.casa.legado.obras || 0) * .8);
      const inf = 5 + 8 * Math.log10(neto + 1) + ap.inf * .8 + (E.casa.titulo && E.casa.titulo.poseedor ? D().rango(E.casa.titulo.rango).pres * .5 : 0) + (J ? P().rasgoMod(J, 'inf', 0) * 4 : 0);
      return { pres: U.clamp(pres, 0, 100), inf: U.clamp(inf, 0, 100) };
    },
    turnoVida(E) {
      const y = E.anio, I = E.informe;
      Casa.recorte(E);
      /* Gastos de la casa */
      const g = Casa.gastoVida(E);
      Efx().gasto(E, 'Gastos de la casa', g.vida);
      if (g.criados > 0) Efx().gasto(E, 'Servicio doméstico', g.criados);
      if (E.casa.seguro) Efx().gasto(E, 'Prima del seguro de vida', E.casa.seguro.prima);
      /* Usufructos: parte de las rentas del capital va a la viuda o el viudo */
      if (E.usufructos.length) {
        const cap = ['Alquileres', 'Rentas de las fincas', 'Dividendos de las empresas', 'Beneficios de los negocios'].reduce((s, k) => s + (I.ingresos[k] || 0), 0);
        for (const u of E.usufructos) {
          const p = E.personas[u.titular]; if (!p || !p.vivo) continue;
          const x = cap * u.fraccion;
          if (x > 0) { Efx().gasto(E, 'Usufructo del cónyuge viudo', x); if (p.rama !== 'casa') p.patri = (p.patri || 0) + x; }
        }
      }
      /* Prestigio e influencia */
      const o = Casa.objetivos(E);
      Efx().prestigio(E, (o.pres - E.casa.prestigio) * .16 + U.gauss(0, .4));
      Efx().influencia(E, (o.inf - E.casa.influencia) * .14 + U.gauss(0, .3));
      E.casa.linajePres *= .97;
      /* Residencia fiscal y vecindad civil */
      const h = E.casa.residHist; h.push(E.casa.region); if (h.length > 14) h.shift();
      const n = D().ANIOS_VECINDAD;
      if (h.length >= n) {
        const ult = h.slice(-n), reg = D().region(ult[0]);
        if (reg && ult.every(r => D().region(r).der === reg.der) && reg.der !== E.casa.vecindad) {
          E.casa.vecindad = reg.der;
          Efx().log(E, `Tras diez años en ${reg.n}, adquieres su vecindad civil: ahora os rige el ${D().derechos[reg.der].n.toLowerCase()}.`, 'hito');
        }
      }
      /* Los hijos mayores sin oficio de la casa piden pronto su sitio: nada que hacer aquí, solo la nómina de la casa */
    },
    barrido(E) {
      const perf = PERFILES[E.ajustes.perfil || 'equilibrado'];
      if (!perf || !Object.keys(perf.mix).length) return;
      const gastos = E.informe ? U.suma(Object.values(E.informe.gastos)) : RHO;
      const colchon = Math.max(.6 * RHO, gastos * .8);
      const sobra = E.efectivo - colchon;
      if (sobra < .3 * RHO) return;
      for (const k of Object.keys(perf.mix)) {
        const dest = k === 'bolsa' && E.anio < 1831 ? 'deuda' : k;
        E.cartera[dest] += sobra * perf.mix[k];
      }
      E.efectivo -= sobra;
    },
    turnoCierre(E) {
      Pat().cubrirDeficit(E);
      Casa.barrido(E);
      const neto = Pat().neto(E), r = E.casa.records;
      if (neto > r.maxPatri) { r.maxPatri = neto; r.maxAnio = E.anio; }
      r.hijos = Math.max(r.hijos || 0, P().hijos(E, P().jefe(E), false).length);
      E.serie.push({ a: E.anio, n: Math.round(neto / RHO * 10) / 10, p: Math.round(E.casa.prestigio), i: Math.round(E.casa.influencia) });
      if (E.serie.length > 260) E.serie.shift();
      if (E.anio >= C.ANIO_FIN && !E.meta.fin) { E.meta.fin = { tipo: 'presente', anio: E.anio, motivo: 'La crónica llega a nuestros días.' }; Efx().log(E, 'Llegamos al presente: la crónica de la casa se cierra aquí.', 'hito'); C.Bus.emit('fin', E.meta.fin); }
    }
  };
  C.Casa = Casa;
  C.Tiempo.registrar('vida', { turno: Casa.turnoVida }, 80);
  C.Tiempo.registrar('cierre', { turno: Casa.turnoCierre }, 90);

  /* ── Gestiones ── */
  const A = C.Acciones;
  A.registrar({
    id: 'tren', nombre: 'Modo de vida', icono: '🎩', grupo: 'casa', costo: 0,
    desc: 'Cuánto gasta la casa en vivir y en aparentar. Un tren de vida alto da prestigio, pero se come la renta.',
    campos(E) {
      const n = Casa.unidades(E);
      return [{ id: 'tren', tipo: 'tarjetas', etiqueta: 'Estilo de vida', def: E.ajustes.trenAuto === false ? E.casa.tren : 'auto', opciones: [{ v: 'auto', ic: '🧾', t: 'Que lo decida el administrador', d: 'El tren de vida sube cuando sobra holgura y baja cuando las cuentas no dan, sin que tengas que vigilarlo.' }].concat(Object.values(D().trenes).map(t => ({ v: t.id, ic: t.id === 'frugal' ? '🥖' : t.id === 'medio' ? '🍲' : t.id === 'senorial' ? '🎻' : '👑', t: t.n,
        d: (() => { const b = Casa.balance(E, t.id); return `${t.t} Gasto ≈ ${U.din(b.gasto)} al año frente a unos ingresos de ≈ ${U.din(b.ingreso)}.`; })(), off: t.id === E.casa.tren && E.ajustes.trenAuto === false ? 'Es el actual' : null }))) }];
    },
    ejecutar(E, a) {
      if (a.tren === 'auto') { E.ajustes.trenAuto = true; return { ok: true, msg: 'El administrador ajustará el tren de vida a las cuentas.' }; }
      if (!D().trenes[a.tren]) return { ok: false, msg: 'Elige un estilo' };
      E.ajustes.trenAuto = false; E.casa.tren = a.tren;
      return { ok: true, msg: 'Ahora vivís al estilo ' + D().trenes[a.tren].n.toLowerCase() + '.' };
    }
  });
  A.registrar({
    id: 'perfil', nombre: 'Inversión del excedente', icono: '🧮', grupo: 'patrimonio', costo: 0,
    desc: 'Qué hace la casa con el dinero que sobra al terminar el año: guardarlo en caja o invertirlo.',
    campos(E) { return [{ id: 'perfil', tipo: 'tarjetas', etiqueta: 'Perfil', def: E.ajustes.perfil || 'equilibrado', opciones: Object.keys(PERFILES).map(k => ({ v: k, ic: k === 'caja' ? '🗄' : k === 'conservador' ? '🐢' : k === 'equilibrado' ? '⚖' : '🚀', t: PERFILES[k].n, d: PERFILES[k].t })) }]; },
    ejecutar(E, a) { if (!PERFILES[a.perfil]) return { ok: false, msg: 'Elige un perfil' }; E.ajustes.perfil = a.perfil; return { ok: true, msg: 'Inversión del excedente: ' + PERFILES[a.perfil].n.toLowerCase() + '.' }; }
  });
  A.registrar({
    id: 'mecenazgo', nombre: 'Mecenazgo y obras pías', icono: '🏛', grupo: 'casa', costo: 1,
    desc: 'Dinero para la Iglesia, las artes, la beneficencia o la enseñanza: da prestigio duradero a tu apellido.',
    campos(E, a) {
      const neto = Math.max(RHO, Pat().neto(E)), max = Math.max(RHO, Math.round(Math.min(Pat().liquidez(E) * .8, neto * .1)));
      const era = E.anio;
      return [{ id: 'causa', tipo: 'tarjetas', etiqueta: 'Causa', def: a.causa || 'iglesia', opciones: [
        { v: 'iglesia', ic: '⛪', t: 'La Iglesia', d: 'Capillas, retablos, misas y cofradías.' + (era < 1931 || (era >= 1939 && era < 1976) ? ' Muy bien visto en esta época.' : '') },
        { v: 'arte', ic: '🎨', t: 'Las artes', d: 'Pintores, músicos, museos y la Academia.' },
        { v: 'beneficencia', ic: '🤲', t: 'La beneficencia', d: 'Hospitales, asilos y casas de misericordia.' },
        { v: 'escuela', ic: '📚', t: 'La enseñanza', d: 'Escuelas, becas y bibliotecas.' + (era >= 1870 ? ' Muy apreciado desde la Institución Libre de Enseñanza.' : '') }] },
        { id: 'monto', tipo: 'rango', etiqueta: 'Cantidad', min: Math.round(.1 * RHO), max, paso: Math.max(100, Math.round(max / 60)), def: Math.round(max / 4), fmt: 'din' }];
    },
    ejecutar(E, a) {
      const x = +a.monto || 0; if (x <= 0) return { ok: false, msg: 'Indica una cantidad' };
      if (!Pat().sacar(E, x)) return { ok: false, msg: 'No tienes liquidez' };
      Efx().gasto(E, 'Mecenazgo', x);
      const rel = x / Math.max(RHO, Pat().neto(E) * .03);
      const J = P().jefe(E);
      let ganar = U.clamp(1.6 * Math.sqrt(rel), 0, 8) * (J && J.rasgos.includes('caritativo') ? 1.2 : 1);
      const y = E.anio;
      if (a.causa === 'iglesia' && (y < 1931 || (y >= 1939 && y < 1976))) ganar *= 1.25;
      if (a.causa === 'escuela' && y >= 1870) ganar *= 1.15;
      Efx().prestigio(E, ganar);
      E.casa.legado.obras = (E.casa.legado.obras || 0) + (rel >= .4 ? 1 : .5);
      Efx().log(E, `Mecenazgo: dedicas ${U.din(x)} a ${({ iglesia: 'la Iglesia', arte: 'las artes', beneficencia: 'la beneficencia', escuela: 'la enseñanza' })[a.causa] || 'una buena causa'}.`, 'bien');
      return { ok: true, msg: `Tu apellido gana prestigio (+${U.d1(ganar)}).` };
    }
  });
  A.registrar({
    id: 'politica', nombre: 'Influir en la política', icono: '🗳', grupo: 'casa', costo: 1,
    desc: 'Financiar partidos, comités o caciques locales a cambio de favores. Da influencia, pero un escándalo puede costarte caro.',
    campos(E) {
      const max = Math.max(RHO, Math.round(Math.min(Pat().liquidez(E) * .6, Math.max(RHO, Pat().neto(E) * .05))));
      return [{ id: 'monto', tipo: 'rango', etiqueta: 'Cantidad', min: Math.round(.1 * RHO), max, paso: Math.max(100, Math.round(max / 60)), def: Math.round(max / 3), fmt: 'din' }];
    },
    ejecutar(E, a) {
      const x = +a.monto || 0; if (x <= 0) return { ok: false, msg: 'Indica una cantidad' };
      if (!Pat().sacar(E, x)) return { ok: false, msg: 'No tienes liquidez' };
      Efx().gasto(E, 'Contribuciones políticas', x);
      const rel = x / Math.max(RHO, Pat().neto(E) * .03);
      const g = U.clamp(2 * Math.sqrt(rel), 0, 9);
      Efx().influencia(E, g);
      if (U.chance(.07 + (E.anio >= 1980 ? .03 : 0))) {
        Efx().prestigio(E, -3);
        Efx().gasto(E, 'Multa y abogados por una financiación irregular', x * .4);
        Efx().log(E, 'Sale a la luz tu financiación irregular a un partido: escándalo en la prensa.', 'mal');
        return { ok: true, msg: 'Ganas influencia, pero estalla el escándalo.' };
      }
      return { ok: true, msg: `Ganas influencia (+${U.d1(g)}).` };
    }
  });
})(window.ESPANA);
