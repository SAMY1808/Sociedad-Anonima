/* Historia: dispara los hitos de data/historia.js año a año y define las decisiones históricas
   (desamortización, ferrocarril, filoxera, Guerra Civil, burbuja inmobiliaria, covid…).
   Las decisiones se resuelven con el año ya cerrado, así que cada una cierra sus cuentas con Patrimonio.cubrirDeficit. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Pat = () => C.Patrimonio, Efx = () => C.Efx, Dec = () => C.Decisiones, Imp = () => C.Impuestos;
  const RHO = U.RHO;

  /* ── Ayudas ── */
  const neto = E => Math.max(0, Pat().neto(E));
  const liq = E => Math.max(0, Pat().liquidez(E));
  const ciudad = E => { const c = D().ciudad(E.casa.ciudad); return c ? c.n : 'tu ciudad'; };
  const cierre = E => Pat().cubrirDeficit(E);
  const necesita = (E, x) => liq(E) >= x ? true : 'Te falta liquidez (' + U.din(x) + ')';
  /* Una cantidad proporcional al patrimonio, sin pasar del 80 % de lo líquido (si no llega al mínimo, la opción queda cerrada) */
  const coste = (E, frac, min) => Math.max(min == null ? .3 * RHO : min, Math.min(liq(E) * .8, neto(E) * frac));
  const pagar = (E, x, concepto) => { Pat().sacar(E, x); Efx().gasto(E, concepto, x); };
  const res = (E, msg, tipo) => { Efx().log(E, msg, tipo || 'neu'); return msg; };
  /* Beneficio extraordinario de una decisión: llega con el año ya cerrado, así que se grava aquí mismo al tipo de la renta */
  const ganar = (E, concepto, x) => {
    if (!(x > 0)) return 0;
    const I = E.informe, base = Math.max(0, ((I && I.base) || 0) - ((I && I.deducible) || 0));
    const imp = Math.max(0, Imp().irpf(E, base + x) - Imp().irpf(E, base));
    Efx().ingreso(E, concepto, x, true);
    if (imp > 0) { Efx().gasto(E, 'Impuesto sobre ese beneficio', imp); if (I) I.impuestos = (I.impuestos || 0) + imp; }
    return x - imp;
  };
  const esRural = b => D().sub(b.sub).tipo === 'finca';
  const valorBienes = (E, f) => E.bienes.filter(f || (() => true)).reduce((s, b) => s + Pat().valor(E, b), 0);
  const deudaLibre = E => E.deudas.filter(d => d.tipo !== 'legitimas').reduce((s, d) => s + d.principal, 0);
  /* Quita bienes al azar (embargo, requisa, confiscación) hasta sumar la fracción del valor de los que cumplan el filtro; la vivienda de la casa se respeta */
  const quitar = (E, frac, filtro, verbo) => {
    const ok = b => b.id !== E.casa.vivienda && (!filtro || filtro(b));
    const lista = U.barajar(E.bienes.filter(ok)), meta = valorBienes(E, ok) * frac;
    let hecho = 0; const nombres = [];
    for (const b of lista) {
      if (hecho >= meta) break;
      hecho += Pat().valor(E, b); nombres.push(b.nombre);
      E.bienes.splice(E.bienes.indexOf(b), 1);
      for (let j = E.deudas.length - 1; j >= 0; j--) if (E.deudas[j].bien === b.id) E.deudas.splice(j, 1);
    }
    if (nombres.length) Efx().log(E, `${verbo || 'Pierdes'}: ${U.lista(nombres.slice(0, 4))}${nombres.length > 4 ? ' y otros ' + (nombres.length - 4) : ''} (${U.din(hecho)}).`, 'mal');
    return hecho;
  };
  /* Paga deuda con el dinero disponible, empezando por la más cara; no toca lo que se debe a los hermanos por las legítimas */
  const amortizar = (E, x) => {
    x = Math.min(x, liq(E), deudaLibre(E));
    if (!(x > 0)) return 0;
    Pat().sacar(E, x);
    let falta = x, pagado = 0;
    for (const d of E.deudas.filter(d => d.tipo !== 'legitimas').sort((a, b) => b.tasa - a.tasa)) {
      const t = Math.min(d.principal, falta); d.principal -= t; falta -= t; pagado += t;
      if (d.principal < 1) E.deudas.splice(E.deudas.indexOf(d), 1);
      if (falta <= 0) break;
    }
    Efx().cash(E, -pagado);
    return pagado;
  };
  const elegir = (E, ids) => { const l = ids.map(id => D().sector(id)).filter(s => s && E.anio >= s.desde && E.anio < s.hasta); return l.length ? U.pick(l) : D().sector('comercio'); };
  const indice = (E, k) => E.mundo.idx[k] || 1;

  const Historia = {
    /* Efectos económicos de un hito sobre el mundo y sobre la cartera de la casa */
    efectos(E, h) {
      const fx = h.fx || {}, rend = E.informe && E.informe.rend;
      if (fx.ciclo) Efx().ciclo(E, fx.ciclo);
      if (fx.shock) Efx().shock(E, fx.shock);
      if (fx.bolsa) {
        const d = E.cartera.bolsa * fx.bolsa; E.cartera.bolsa += d;
        E.mundo.idx.bolsa = U.clamp(E.mundo.idx.bolsa * (1 + fx.bolsa), .1, 30);
        if (rend) rend.cartera = (rend.cartera || 0) + d;
      }
      if (fx.deuda) { const d = E.cartera.deuda * (fx.deuda - 1); E.cartera.deuda += d; if (rend) rend.cartera = (rend.cartera || 0) + d; }
      if (fx.sector) for (const k of Object.keys(fx.sector)) Efx().shockSector(E, k, fx.sector[k]);
    },
    /* Dispara los hitos de un año. Al empezar la partida («inicio») solo se cuentan y abren su decisión: la economía de ese año ya está en los datos de partida. */
    disparar(E, anio, inicio) {
      for (const h of D().hitosEn(anio)) {
        if (E.mundo.hitos[h.id]) continue;
        E.mundo.hitos[h.id] = anio;
        Efx().log(E, `${h.t}. ${h.txt}`, 'hito', { h: h.id });
        if (!inicio) {
          Historia.efectos(E, h);
          if (h.mayorazgos && E.casa.mayorazgo) { E.casa.mayorazgo = null; Efx().log(E, 'Los bienes vinculados de tu casa quedan libres: podrás dividirlos, venderlos o dejarlos a quien quieras.', 'hito'); }
          if (h.afrancesados) Historia.afrancesados(E);
          if (h.vergara) Historia.vergara(E);
          if (h.posguerra) Historia.posguerra(E);
        }
        if (h.dec && (!h.si || h.si(E))) Dec().crear(E, h.dec, Object.assign({ h: h.id }, h.ctx || {}));
      }
    },
    inicializar(E) {
      E.mundo.estres = D().hayEstres(E.anio) ? 1 : 0;
      if (E.anio >= 1841) E.casa.mayorazgo = null;
      Historia.disparar(E, E.anio, true);
    },
    turno(E) {
      E.mundo.estres = D().hayEstres(E.anio) ? 1 : 0;
      Historia.disparar(E, E.anio, false);
    },

    /* 1814: lo que cuesta haber estado con José Bonaparte */
    afrancesados(E) {
      const m = E.casa.marcas;
      if (m.afrancesado) {
        if (U.chance(.7)) {
          Efx().prestigio(E, -8); Efx().influencia(E, -8);
          quitar(E, .25, esRural, 'Te confiscan');
          Efx().log(E, 'Eres «afrancesado»: tu apellido cae en desgracia y la Corona te confisca parte de las tierras.', 'mal');
        } else Efx().log(E, 'Eres «afrancesado», pero un pariente bien colocado intercede por ti y te libras del destierro.', 'neu');
      } else if (m.patriota) {
        Efx().prestigio(E, 3); Efx().influencia(E, 3);
        Efx().log(E, 'Tu casa se había señalado en la resistencia: el rey restaurado no lo olvida.', 'bien');
      }
    },
    /* 1840: lo que cuesta haber estado en el bando perdedor y lo que vale haber estado en el ganador */
    vergara(E) {
      const m = E.casa.marcas;
      if (m.carlista) {
        if (U.chance(.45)) { Efx().prestigio(E, -4); Efx().influencia(E, -5); quitar(E, .2, esRural, 'Te embargan'); Efx().log(E, 'Los carlistas pierden la guerra y a tu casa se la acusa de haberlos ayudado.', 'mal'); }
        else Efx().log(E, 'Aunque habías apoyado a los carlistas, el Convenio de Vergara te deja a salvo.', 'neu');
      } else if (m.isabelino) { Efx().influencia(E, 3); Efx().prestigio(E, 1); Efx().log(E, 'Tu apoyo a la causa liberal te abre las puertas del nuevo Estado.', 'bien'); }
    },
    /* 1939: lo que ocurre a cada casa tras la guerra, según la zona en que le tocó y lo que hizo */
    posguerra(E) {
      const m = E.casa.marcas, z = D().zona1936[E.casa.region];
      if (m.apoyoGuerra) {
        if (z === 'S') { Efx().influencia(E, 8); Efx().prestigio(E, 3); Efx().log(E, 'Tu ayuda a los sublevados te abre las puertas del nuevo régimen: negocios, cargos y buenos amigos.', 'bien'); }
        else if (U.chance(.65)) {
          pagar(E, Math.min(liq(E) * .5, Math.max(.3 * RHO, neto(E) * .1)), 'Multa por responsabilidades políticas');
          Efx().prestigio(E, -6); Efx().influencia(E, -10);
          if (U.chance(.5)) quitar(E, .1, null, 'Te incautan');
          Efx().log(E, 'Los vencedores abren a tu casa un expediente de responsabilidades políticas por haber ayudado a la República: multa, embargos y mala fama.', 'mal');
        } else Efx().log(E, 'Aunque ayudaste a la República, nadie te denuncia y sales sin castigo.', 'neu');
      } else if (z === 'R' && !m.exilio1936 && U.chance(.2)) {
        pagar(E, Math.min(liq(E) * .4, Math.max(.2 * RHO, neto(E) * .04)), 'Multa y depuración');
        Efx().prestigio(E, -2);
        Efx().log(E, 'Pese a no haberte significado, te denuncian y pagas una multa para cerrar el expediente.', 'mal');
      } else if (m.exilio1936) {
        Efx().log(E, 'Vuelves a casa tras la guerra y reconstruyes lo que puedes.', 'neu');
      }
    }
  };
  Historia.ayudas = { neto, liq, ciudad, cierre, necesita, coste, pagar, res, ganar, esRural, valorBienes, deudaLibre, quitar, amortizar, indice };
  C.Historia = Historia;
  C.Tiempo.registrar('historia', Historia, 70);

  /* ══ Decisiones históricas ══
     El número y el orden de las opciones no cambian entre que se abre la decisión y se resuelve (se vuelven a calcular al resolver):
     lo que ya no se puede hacer se cierra con «ok», no se quita de la lista. */
  const def = (clave, d) => Dec().definir(clave, Object.assign({ tipo: 'historia' }, d));

  def('independencia', {
    icono: '⚔️', titulo: () => 'Napoleón en España',
    texto: E => `Las tropas francesas ocupan España y el Dos de Mayo Madrid se levanta. En ${ciudad(E)} nadie se queda sin decir de qué lado está: la resistencia, el nuevo rey José Bonaparte o la cabeza baja hasta que pase la tormenta.`,
    opciones: E => {
      const c = coste(E, .03);
      return [
        { t: 'Apoyar a la resistencia', d: `Partidas, hospitales y víveres: ${U.din(c)}. Tu apellido gana respeto, pero te conviertes en blanco de las requisas francesas.`, ok: E => necesita(E, c),
          f: E => { pagar(E, c, 'Apoyo a la resistencia'); Efx().prestigio(E, 6); Efx().influencia(E, 3); Efx().marca(E, 'patriota', E.anio); if (U.chance(.3)) quitar(E, .1, esRural, 'Te requisan'); cierre(E); return res(E, 'Tu casa se alinea con la resistencia contra los franceses.', 'bien'); } },
        { t: 'Colaborar con el gobierno de José I', d: 'Aceptas cargos y contratos de los afrancesados. Ganas influencia y dinero ahora; si los franceses se van, lo pagarás.',
          f: E => { Efx().influencia(E, 6); ganar(E, 'Contratos con el gobierno josefino', Math.max(.4 * RHO, neto(E) * .02)); Efx().marca(E, 'afrancesado', E.anio); cierre(E); return res(E, 'Colaboras con el gobierno de José Bonaparte. Hay quien no te lo perdonará.', 'neu'); } },
        { t: 'Mantenerte al margen', auto: true, d: 'Ni con unos ni con otros. Pagarás las requisas como todos, pero tu apellido no figura en ningún bando.',
          f: E => { pagar(E, Math.min(liq(E) * .5, neto(E) * .01), 'Requisas de guerra'); cierre(E); return res(E, 'Capeas la guerra sin significarte, pagando las requisas de unos y de otros.', 'neu'); } }
      ];
    }
  });

  def('carlista', {
    icono: '🏔️', titulo: () => 'Carlistas e isabelinos',
    texto: E => `La guerra entre carlistas e isabelinos llega a ${D().region(E.casa.region).n}: partidas armadas, contribuciones forzosas y vecinos que ya no se saludan. Tienes que decidir con quién estás.`,
    opciones: E => {
      const c = coste(E, .025);
      return [
        { t: 'Apoyar al pretendiente Carlos', d: `Donativos para la causa (${U.din(c)}). Ganas prestigio entre los tuyos y el campo te respeta; si pierden, lo pagarás.`, ok: E => necesita(E, c),
          f: E => { pagar(E, c, 'Donativos a la causa carlista'); Efx().prestigio(E, 4); Efx().marca(E, 'carlista', E.anio); cierre(E); return res(E, 'Tu casa apoya la causa carlista.', 'neu'); } },
        { t: 'Apoyar a Isabel y a los liberales', d: `Suscribes la deuda del Estado liberal y ayudas a su ejército (${U.din(c)}). Ganas influencia en el nuevo Estado.`, ok: E => necesita(E, c),
          f: E => { pagar(E, c, 'Ayuda al ejército liberal'); Efx().influencia(E, 4); Efx().marca(E, 'isabelino', E.anio); cierre(E); return res(E, 'Tu casa se alinea con la causa liberal.', 'bien'); } },
        { t: 'Alejarte hasta que pase', auto: true, d: 'Te marchas con tu familia a un lugar tranquilo y esperas. Cuesta dinero y algo de prestigio.',
          f: E => { pagar(E, Math.min(liq(E) * .6, neto(E) * .02), 'Gastos de ausencia'); Efx().prestigio(E, -1); cierre(E); return res(E, 'Esperas a que pase la guerra lejos de los combates.', 'neu'); } }
      ];
    }
  });

  def('desamortizacion', {
    icono: '🏛', titulo: (E, c) => c.ley === 'madoz' ? 'La desamortización de Madoz' : 'La desamortización de Mendizábal',
    texto: (E, c) => c.ley === 'madoz'
      ? 'El Estado vende en subasta los bienes de los pueblos y los baldíos. Hay tierra barata para quien tenga dinero: tú decides cuánto quieres pujar.'
      : 'El Estado vende en subasta los bienes de las órdenes religiosas: conventos, huertas, olivares y dehesas. Hay gangas a la vista, pero la Iglesia no lo perdonará y los devotos de tu casa tampoco.',
    opciones: (E, c) => {
      const L = liq(E);
      const niv = [['Pujar por un lote pequeño', .12, 1], ['Pujar por varios lotes', .3, 2], ['Pujar a lo grande', .6, 4]];
      const ops = niv.map(([t, f, n0]) => {
        const x = L * f, n = Math.max(1, Math.min(n0, Math.floor(x / .65 / (1.5 * RHO))));
        return { t, d: `Gastas ${U.din(x)} y te quedas con ${n} ${n === 1 ? 'finca' : 'fincas'} que valen en el mercado unos ${U.din(x / .65)}.`, ok: E => x >= 1.2 * RHO ? necesita(E, x) : 'Con tan poco no se puede pujar',
          f: E => {
            const pag = Math.min(x, liq(E)), vm = pag / .65 / n, idx = indice(E, 'tierra'); Pat().sacar(E, pag); Efx().cash(E, -pag);
            const nombres = [];
            for (let i = 0; i < n; i++) {
              const r = C.Mundo.nuevaFinca(E, vm / idx, { compra: { anio: E.anio, precio: pag / n } });
              r.b.base = Math.min(r.b.base, vm / idx);       // nunca vale más de lo que se pagó entre el descuento
              Pat().anadirBien(E, r.b); nombres.push(r.b.nombre);
            }
            Efx().marca(E, 'desamortizacion', E.anio);
            if (c.ley !== 'madoz') {
              const devotos = P().vivos(E).filter(p => p.rama === 'casa' && p.rasgos.includes('devoto')).length;
              if (devotos) Efx().prestigio(E, -2 * Math.min(2, devotos));
            }
            Efx().prestigio(E, .5 * n);
            cierre(E);
            return res(E, `Compras en subasta ${U.lista(nombres)} por ${U.din(pag)}.`, 'bien');
          } };
      });
      ops.push({ t: 'No comprar', auto: true, d: 'Dejas pasar la ocasión.', f: E => res(E, 'Dejas pasar las subastas de la desamortización.', 'neu') });
      return ops;
    }
  });

  def('ferrocarril', {
    icono: '🚂', titulo: () => 'La fiebre del ferrocarril',
    texto: () => 'Se reparten concesiones de líneas por toda España y las acciones ferroviarias se venden como rosquillas. Quien entra a tiempo puede ganar mucho; quien entra tarde, perderlo todo.',
    opciones: E => {
      const L = liq(E), niv = [['Comprar algunas acciones', .1, .04], ['Entrar con una participación importante', .3, .12]];
      const ops = niv.map(([t, f, part]) => {
        const x = L * f;
        return { t, d: `Pones ${U.din(x)} para una participación del ${U.pct(part)} en una compañía ferroviaria.`, ok: E => x >= 1.5 * RHO ? necesita(E, x) : 'Tienes muy poco dinero para entrar',
          f: E => {
            const pag = Math.min(x, liq(E)); Pat().sacar(E, pag); Efx().cash(E, -pag);
            const ls = D().ciudades, a = U.chance(.5) ? D().ciudad(E.casa.ciudad) : U.pick(ls), b = U.pick(ls.filter(z => z.id !== a.id));
            const em = C.Empresas.crear(E, { sector: 'ferrocarril', forma: 'sa', region: a.r, ciudad: a.id, valor: pag / part, part, director: 'gerente', nombre: `Ferrocarril de ${a.n} a ${b.n}, S.A.` });
            E.empresas.push(em); cierre(E);
            return res(E, `Compras acciones de «${em.nombre}» por ${U.din(pag)}.`, 'bien');
          } };
      });
      ops.push({ t: 'Mantenerte lejos', auto: true, d: 'El dinero está mejor guardado.', f: E => res(E, 'Desconfías del ferrocarril y no compras acciones.', 'neu') });
      return ops;
    }
  });

  def('turno', {
    icono: '🗳️', titulo: () => 'El turno y el cacique',
    texto: E => `En ${D().region(E.casa.region).n} las elecciones se arreglan en el casino y en la sacristía. Quien quiera influencia tiene que contar con el cacique de la comarca, que a su vez cuenta con los dos partidos. ¿A quién te arrimas?`,
    opciones: E => {
      const c = coste(E, .012);
      return [
        { t: 'Con los conservadores', d: `Pagas cuotas y favores (${U.din(c)}). Ganas influencia.`, ok: E => necesita(E, c), f: E => { pagar(E, c, 'Cuotas y favores políticos'); Efx().influencia(E, 4); Efx().marca(E, 'partido', 'conservador'); cierre(E); return res(E, 'Tu casa se arrima a los conservadores.', 'neu'); } },
        { t: 'Con los liberales', d: `Pagas cuotas y favores (${U.din(c)}). Ganas influencia.`, ok: E => necesita(E, c), f: E => { pagar(E, c, 'Cuotas y favores políticos'); Efx().influencia(E, 4); Efx().marca(E, 'partido', 'liberal'); cierre(E); return res(E, 'Tu casa se arrima a los liberales.', 'neu'); } },
        { t: 'Mantenerte independiente', auto: true, d: 'Sin favores no hay enemigos, pero tampoco puertas abiertas.', f: E => res(E, 'Te mantienes al margen del turno de partidos.', 'neu') }
      ];
    }
  });

  def('filoxera', {
    icono: '🍇', titulo: () => 'La plaga de la filoxera',
    texto: () => 'El pulgón americano ha llegado a tus viñedos. Las cepas se secan año tras año y nada de lo que se hace parece detenerlo. Hay una salida cara —replantar con vid americana— y otras más baratas, que cuestan la viña.',
    opciones: E => {
      const vs = E.bienes.filter(b => b.sub === 'vina'), V = valorBienes(E, b => b.sub === 'vina'), c = V * .3, sin = vs.length ? true : 'Ya no tienes viñedos';
      return [
        { t: 'Replantar con vid americana', d: `Cuesta ${U.din(c)} (el 30 % de lo que valen tus viñedos), pero salvas la viña.`, ok: E => vs.length ? necesita(E, c) : sin,
          f: E => { pagar(E, c, 'Replantación de viñedos'); Efx().prestigio(E, 1); cierre(E); return res(E, `Replantas tus viñedos con cepa americana por ${U.din(c)}.`, 'bien'); } },
        { t: 'Arrancar las viñas y vender', d: 'Las vendes con la plaga encima, a un precio muy bajo.', ok: () => sin,
          f: E => { let t = 0; for (const b of E.bienes.filter(b => b.sub === 'vina')) { b.base *= .75; const r = Pat().vender(E, b.id, { forzoso: true }); if (r) t += r.neto; } cierre(E); return res(E, `Vendes tus viñedos enfermos por ${U.din(t)}.`, 'mal'); } },
        { t: 'Esperar a ver qué pasa', auto: true, d: 'Es una apuesta: una de cada tres veces la plaga se salta tus viñas; si no, pierden casi la mitad de su valor.',
          f: E => {
            const vs = E.bienes.filter(b => b.sub === 'vina');
            if (!vs.length) return res(E, 'La filoxera arrasa los viñedos de la región.', 'neu');
            if (U.chance(.35)) return res(E, 'La filoxera arrasa la comarca, pero se salta tus viñas: de momento tienes suerte.', 'bien');
            for (const b of vs) b.base *= .55;
            return res(E, 'La filoxera arrasa tus viñedos: la tierra pierde casi la mitad de su valor.', 'mal'); } }
      ];
    }
  });

  def('granguerra', {
    icono: '⚓', titulo: () => 'Una guerra ajena que lo cambia todo',
    texto: () => 'Los ejércitos de Europa compran todo lo que España produce: mineral, conservas, tejidos, mulas, fletes. Las fortunas se hacen en meses; los precios suben para todos, y también la inquietud social.',
    opciones: E => {
      const c = coste(E, .1);
      return [
        { t: 'Invertir en exportación y fletes', d: `Pones ${U.din(c)} en lo que pide la guerra. Lo normal es que se multiplique, pero la guerra no durará siempre y los fletes son un riesgo.`, ok: E => necesita(E, c),
          f: E => {
            if (U.chance(.12)) { pagar(E, c * .4, 'Pérdidas en el comercio de guerra'); cierre(E); return res(E, 'Un cargamento no llega a su destino: pierdes buena parte de lo invertido.', 'mal'); }
            const g = c * U.rf(.3, .9); ganar(E, 'Beneficios de las exportaciones de guerra', g); Efx().influencia(E, 1); cierre(E);
            return res(E, `Tu inversión en el comercio de guerra te deja ${U.din(g)} de beneficio.`, 'bien'); } },
        { t: 'Prudencia: guardar liquidez', auto: true, d: 'Con tanta inflación y tanta incertidumbre, no mueves el dinero.', f: E => res(E, 'Dejas pasar la fiebre de la guerra y guardas tu liquidez.', 'neu') }
      ];
    }
  });

  def('dictadura', {
    icono: '🎖️', titulo: () => 'Primo de Rivera',
    texto: () => 'El general Primo de Rivera disuelve las Cortes. Muchos respiran aliviados; otros se echan a temblar. Las obras públicas y los contratos del régimen llegan a quien se arrima a la Unión Patriótica.',
    opciones: () => [
      { t: 'Arrimarte a la Unión Patriótica', d: 'Ganas influencia y contratos; el día que el régimen caiga, también la desconfianza de los demás.',
        f: E => { Efx().influencia(E, 4); ganar(E, 'Contratos de obras públicas', Math.max(.3 * RHO, neto(E) * .01)); Efx().marca(E, 'primorriverista', E.anio); cierre(E); return res(E, 'Tu casa se arrima al régimen de Primo de Rivera.', 'neu'); } },
      { t: 'Tomar distancia', auto: true, d: 'Ni aplaudes ni te opones. Dejas que pasen los años.', f: E => res(E, 'Mantienes distancia con la dictadura.', 'neu') },
      { t: 'Oponerte abiertamente', d: 'Escribes, firmas manifiestos y te señalas. Pierdes influencia hoy y ganas respeto entre los demócratas.', f: E => { Efx().influencia(E, -3); Efx().prestigio(E, 2); return res(E, 'Tu casa se opone abiertamente a la dictadura.', 'neu'); } }
    ]
  });

  def('reformaagraria', {
    icono: '🌾', titulo: () => 'La Reforma Agraria',
    texto: E => {
      const t = E.casa.titulo, grande = t && ['marques', 'duque'].includes(t.rango);
      return 'El Instituto de Reforma Agraria ha incluido tus tierras en el inventario de fincas expropiables.' + (grande ? ' Como «grande de España», la ley no te reconoce indemnización.' : ' Te corresponde una indemnización parcial.');
    },
    opciones: E => {
      const g = E.bienes.filter(esRural).sort((a, b) => Pat().valor(E, b) - Pat().valor(E, a))[0], nom = g ? `«${g.nombre}»` : 'la finca';
      const t = E.casa.titulo, sin = !!(t && ['marques', 'duque'].includes(t.rango));
      const v = g ? Pat().valor(E, g) : 0, c = valorBienes(E, esRural) * .02;
      const nada = E => res(E, 'No queda ninguna finca que te puedan expropiar.', 'neu');
      /* La finca sale de tu patrimonio: se paga primero su hipoteca y se cobra la indemnización */
      const perder = (E, k) => {
        const i = E.bienes.indexOf(g); if (i < 0) return;
        E.bienes.splice(i, 1);
        let hip = 0; for (let j = E.deudas.length - 1; j >= 0; j--) if (E.deudas[j].bien === g.id) { hip += E.deudas[j].principal; E.deudas.splice(j, 1); }
        if (E.casa.vivienda === g.id) E.casa.vivienda = null;
        Efx().cash(E, v * k - hip);
      };
      return [
        { t: 'Resistir con abogados y amigos', d: `Gastas ${U.din(c)} en recursos y favores. Con influencia (la tuya es ${Math.round(E.casa.influencia)}) puedes salvar la finca; si no, la pierdes sin indemnización.`, ok: E => necesita(E, c),
          f: E => { if (!g) return nada(E); pagar(E, c, 'Abogados y gestiones contra la expropiación'); if (U.chance(.3 + E.casa.influencia / 120)) { cierre(E); return res(E, `Consigues sacar ${nom} del inventario de expropiables.`, 'bien'); } perder(E, 0); cierre(E); return res(E, `Pierdes ${nom}: expropiada, sin indemnización.`, 'mal'); } },
        { t: 'Aceptar la expropiación', d: sin ? 'No cobrarás indemnización alguna: perderías la finca sin nada a cambio.' : `Cobras un 55 % del valor de ${nom} (${U.din(v * .55)}).`,
          f: E => { if (!g) return nada(E); perder(E, sin ? 0 : .55); cierre(E); return res(E, `${nom[0].toUpperCase() + nom.slice(1)} es expropiada${sin ? '' : ', con una indemnización parcial'}.`, 'mal'); } },
        { t: 'Vender antes de que te la quiten', auto: true, d: `Vendes ${nom} deprisa, con un descuento por las prisas.`,
          f: E => { if (!g) return nada(E); g.base *= .82; const r = Pat().vender(E, g.id, { forzoso: true }); cierre(E); return res(E, `Vendes ${nom} a toda prisa${r ? ' por ' + U.din(r.precio) : ''}.`, 'neu'); } }
      ];
    }
  });

  def('guerracivil', {
    icono: '🕯️', titulo: () => 'Estalla la guerra',
    texto: E => {
      const z = D().zona1936[E.casa.region];
      return `El golpe de julio de 1936 y la respuesta del Gobierno parten España en dos. ${ciudad(E)} queda en la zona ${z === 'S' ? 'que controlan los sublevados' : 'que sigue leal a la República'}. En una guerra así hasta quedarse quieto es una decisión, y todos los bandos tienen sus violencias.`;
    },
    opciones: E => {
      const z = D().zona1936[E.casa.region], cEx = coste(E, .08, .5 * RHO), cAp = coste(E, .05);
      const riesgo = ayuda => (z === 'R' ? (E.casa.titulo || neto(E) > 60 * RHO ? .35 : .15) : (neto(E) > 150 * RHO ? .15 : .1)) * (ayuda ? .5 : 1);
      const golpe = E => quitar(E, U.rf(.2, .4), null, 'Pierdes');
      return [
        { t: 'Poner a salvo a la familia en el extranjero', d: `Os vais a Francia, a Portugal o a América con lo que se pueda llevar (${U.din(cEx)}). Los tuyos corren muchísimo menos riesgo; vuestros bienes, en cambio, quedan sin dueño.`, ok: E => necesita(E, cEx),
          f: E => { pagar(E, cEx, 'Salida al extranjero'); Efx().marca(E, 'exilio1936', E.anio); if (U.chance(riesgo(false) * 1.4)) golpe(E); cierre(E); return res(E, 'Tu familia pasa la guerra fuera de España.', 'neu'); } },
        { t: 'Quedarte y no significarte', auto: true, d: `Cierras las puertas y procuras que nadie te vea ni en un sitio ni en otro. El riesgo de que te señalen existe (≈ ${Math.round(riesgo(false) * 100)} %).`,
          f: E => { if (U.chance(riesgo(false))) { golpe(E); Efx().prestigio(E, -2); cierre(E); return res(E, 'Te señalan y pagas por ello: la guerra se lleva parte de lo que tenías.', 'mal'); } return res(E, 'Pasas la guerra sin que nadie te moleste, a fuerza de silencio.', 'neu'); } },
        { t: 'Ayudar a las autoridades de tu zona', d: `Das dinero y medios (${U.din(cAp)}) a quienes mandan donde vives. Reduces a la mitad el riesgo de que te señalen; si ese bando pierde, lo pagarás.`, ok: E => necesita(E, cAp),
          f: E => { pagar(E, cAp, 'Ayuda a las autoridades de la zona'); Efx().marca(E, 'apoyoGuerra', E.anio); Efx().influencia(E, 3); if (U.chance(riesgo(true))) golpe(E); cierre(E); return res(E, 'Ayudas con tus bienes a las autoridades de tu zona.', 'neu'); } }
      ];
    }
  });

  def('estraperlo', {
    icono: '🍞', titulo: () => 'Hambre y estraperlo',
    texto: () => 'Las cartillas de racionamiento no llegan a nadie. El trigo, el aceite, el tabaco y la penicilina se venden bajo cuerda a precios imposibles. Quien tiene dinero y contactos puede hacer fortuna con el estraperlo; quien lo hace, se arriesga a una multa y al desprecio de los vecinos.',
    opciones: E => {
      const c = coste(E, .03);
      return [
        { t: 'Entrar en el mercado negro', d: `Pones ${U.din(c)} en una partida de mercancía. Lo normal es ganar mucho, pero una de cada cuatro veces te pillan.`, ok: E => necesita(E, c),
          f: E => {
            if (U.chance(.25)) { pagar(E, c * .6, 'Multa por estraperlo'); Efx().prestigio(E, -4); cierre(E); return res(E, 'Te sorprenden con la mercancía: multa, decomiso y mala fama.', 'mal'); }
            const g = c * U.rf(.4, 1.2); ganar(E, 'Beneficios del estraperlo', g); Efx().prestigio(E, -1); cierre(E); return res(E, `El estraperlo te deja ${U.din(g)}.`, 'neu'); } },
        { t: 'Cumplir con el racionamiento', auto: true, d: 'Pasas hambre con los demás, pero con la conciencia tranquila.', f: E => res(E, 'Te limitas al racionamiento oficial.', 'neu') },
        { t: 'Repartir comida entre los necesitados', d: `Compras y repartes víveres a tu costa (${U.din(c * .6)}). Tu apellido gana prestigio entre los vecinos.`, ok: E => necesita(E, c * .6),
          f: E => { pagar(E, c * .6, 'Reparto de víveres'); Efx().prestigio(E, 3); cierre(E); return res(E, 'Repartes víveres entre los vecinos que pasan hambre.', 'bien'); } }
      ];
    }
  });

  def('estabilizacion', {
    icono: '📈', titulo: () => 'Se abre la economía',
    texto: () => 'El Plan de Estabilización acaba con la autarquía. Hay crédito, hay turistas, hay emigrantes que mandan divisas, y hay oportunidades para quien sepa verlas. Hay que decidir dónde poner el dinero.',
    opciones: E => {
      const c = coste(E, .15);
      return [
        { t: 'Invertir en una industria que despega', d: `Pones ${U.din(c)} en una empresa de un sector que crece con el desarrollo (automoción, química, construcción, turismo…).`, ok: E => necesita(E, c),
          f: E => {
            const s = elegir(E, ['automocion', 'quimica', 'siderurgia', 'construccion', 'turismo']), part = .7;
            Pat().sacar(E, c); Efx().cash(E, -c);
            const em = C.Empresas.crear(E, { sector: s.id, forma: C.Mundo.formaEra(E.anio, 'sociedad'), valor: c / part, part });
            E.empresas.push(em); cierre(E);
            return res(E, `Inviertes ${U.din(c)} en «${em.nombre}».`, 'bien'); } },
        { t: 'Comprar suelo para las ciudades que crecen', d: `Compras suelo urbanizable por ${U.din(c)}. Si se recalifica, el suelo se encarece mucho durante años; si no, queda como un solar sin salida. Sin renta mientras tanto.`, ok: E => necesita(E, c * 1.07),
          f: E => {
            const costa = D().ciudades.filter(z => z.t.includes('costa') || z.t.includes('capital')), z = U.chance(.5) ? D().ciudad(E.casa.ciudad) : U.pick(costa);
            Pat().sacar(E, c * 1.07); Efx().cash(E, -c * 1.07);
            const b = Pat().crearBien(E, 'urbanizable', { base: c / indice(E, 'inmueble'), region: z.r, ciudad: z.id, uso: 'vacia', compra: { anio: E.anio, precio: c } });
            /* Tres de cada cuatro veces el suelo se recalifica y se encarece durante años; si no, queda como un solar sin salida */
            if (U.chance(.75)) b.crece = { hasta: E.anio + U.ri(7, 14), tasa: U.rf(.04, .09) };
            Pat().anadirBien(E, b); cierre(E);
            return res(E, `Compras «${b.nombre}» por ${U.din(c)}.`, 'bien'); } },
        { t: 'Seguir como hasta ahora', auto: true, d: 'Lo que tienes ya es bastante.', f: E => res(E, 'No tocas nada y esperas a ver cómo evoluciona el país.', 'neu') }
      ];
    }
  });

  def('burbuja', {
    icono: '🏗️', titulo: () => 'El ladrillo no baja nunca',
    texto: () => 'Los bancos regalan hipotecas al 100 %, el precio de la vivienda lleva diez años subiendo y todo el mundo conoce a alguien que se ha hecho rico con un piso. Los economistas serios hablan de burbuja; los demás, de oportunidad.',
    opciones: E => {
      const T = Math.max(8 * RHO, Math.min(neto(E) * .5, 250 * RHO)), eq = T * .3, hip = T * .8;
      const urb = E.bienes.filter(b => b.id !== E.casa.vivienda && ['casa', 'piso', 'local', 'solar'].includes(D().sub(b.sub).tipo));
      return [
        { t: 'Apalancarte para comprar más pisos', d: `Compras tres inmuebles por ${U.din(T)} con una hipoteca del 80 %. Si el precio sigue subiendo, ganas mucho; si baja, la deuda sigue ahí.`,
          ok: E => liq(E) < eq ? 'Te falta liquidez (' + U.din(eq) + ')' : (Pat().capacidadCredito(E) < hip ? 'El banco no te concede tanta hipoteca' : true),
          f: E => {
            const n = 3, idx = indice(E, 'inmueble'), subs = T > 80 * RHO ? ['piso_senorial', 'piso_senorial', 'atico'] : ['piso', 'piso', 'piso_senorial'];
            Pat().sacar(E, T * .27); Efx().cash(E, -T * .27);
            for (let i = 0; i < n; i++) {
              const b = Pat().crearBien(E, subs[i], { base: T / n / idx, uso: 'alquilada', compra: { anio: E.anio, precio: T / n } });
              Pat().anadirBien(E, b);
              Pat().anadirDeuda(E, { tipo: 'hipoteca', bien: b.id, principal: hip / n, plazo: 25, tasa: Pat().tasaCredito(E, 'hipoteca'), n: 'Hipoteca sobre ' + b.nombre });
            }
            cierre(E); return res(E, `Compras tres inmuebles por ${U.din(T)} con una hipoteca de ${U.din(hip)}.`, 'neu'); } },
        { t: 'Vender y recoger beneficios', d: urb.length ? 'Vendes cerca de la mitad de tus inmuebles que no son vivienda habitual, a los precios actuales.' : 'No tienes inmuebles que vender.', ok: () => urb.length ? true : 'No tienes inmuebles que vender',
          f: E => {
            const ls = E.bienes.filter(b => b.id !== E.casa.vivienda && ['casa', 'piso', 'local', 'solar'].includes(D().sub(b.sub).tipo));
            let t = 0, n = 0; for (const b of U.barajar(ls).slice(0, Math.max(1, Math.round(ls.length / 2)))) { const r = Pat().vender(E, b.id); if (r) { t += r.neto; n++; } }
            cierre(E); return res(E, `Vendes ${n} ${n === 1 ? 'inmueble' : 'inmuebles'} por ${U.din(t)} y sales del mercado.`, 'bien'); } },
        { t: 'Seguir como estás', auto: true, d: 'Ni compras ni vendes.', f: E => res(E, 'No te subes a la burbuja ni te bajas.', 'neu') }
      ];
    }
  });

  def('crisis2008', {
    icono: '🏚️', titulo: () => 'El banco reclama',
    texto: () => 'La crisis ha cortado el crédito y los bancos llaman a sus clientes. Tus deudas ya no se refinancian solas y el valor de lo que tienes ha caído por debajo de lo que debes sobre ello. Es la hora de decidir cómo se sale.',
    opciones: E => {
      const d0 = deudaLibre(E);
      return [
        { t: 'Vender patrimonio para pagar deuda', d: `Rebajas un 30 % la deuda (${U.din(d0 * .3)}) con tu liquidez y, si no basta, vendiendo bienes a precios de crisis.`, ok: () => d0 > .05 * RHO ? true : 'Apenas tienes deudas',
          f: E => {
            const d1 = deudaLibre(E), objetivo = d1 * .7;
            for (const b of E.bienes.filter(b => b.id !== E.casa.vivienda).sort((a, b) => Pat().valor(E, b) - Pat().valor(E, a))) {
              amortizar(E, Math.max(0, liq(E) - .3 * RHO));
              if (deudaLibre(E) <= objetivo) break;
              Pat().vender(E, b.id, { forzoso: true });
            }
            amortizar(E, deudaLibre(E) - objetivo);
            cierre(E); return res(E, `Vendes patrimonio a precios de crisis: la deuda baja de ${U.din(d1)} a ${U.din(deudaLibre(E))}.`, 'mal'); } },
        { t: 'Refinanciar con el banco', auto: true, d: 'Alargas los plazos cinco años a cambio de dos puntos más de interés. Ganas tiempo, pagas más.',
          f: E => { for (const d of E.deudas) if (d.tipo === 'hipoteca' || d.tipo === 'prestamo') { d.plazo += 5; d.tasa += .02; } Efx().prestigio(E, -1); return res(E, 'Refinancias tus deudas con el banco: más plazo y más intereses.', 'neu'); } },
        { t: 'Aguantar como puedas', d: 'No haces nada. Si las cuentas no cuadran, el banco decidirá por ti.', f: E => res(E, 'Aguantas la crisis sin tocar nada.', 'neu') }
      ];
    }
  });

  def('cataluna', {
    icono: '🏢', titulo: () => 'La fuga de sedes sociales',
    texto: () => 'La incertidumbre política en Cataluña hace que las empresas con sede allí se planteen irse. Un traslado de la sede social cuesta dinero; mantenerla donde estaba puede dañar tu negocio en el resto de España durante unos años.',
    opciones: E => {
      const ems = E.empresas.filter(e => e.region === 'CAT' && !e.sede), v = ems.reduce((s, e) => s + e.valor * e.part, 0), c = v * .02;
      return [
        { t: 'Trasladar las sedes sociales fuera de Cataluña', d: `Cuesta cerca del 2 % de lo que valen tus empresas catalanas (${U.din(c)}). No cambia dónde trabajas, solo dónde figura la sociedad.`, ok: E => ems.length ? necesita(E, c) : 'No tienes empresas con sede en Cataluña',
          f: E => { const ls = E.empresas.filter(e => e.region === 'CAT' && !e.sede); pagar(E, c, 'Traslado de sedes sociales'); for (const e of ls) e.sede = 'Madrid'; cierre(E); return res(E, 'Trasladas la sede social de tus empresas catalanas a Madrid.', 'neu'); } },
        { t: 'Mantener las sedes donde están', auto: true, d: 'Aceptas el riesgo de boicot y de ventas más débiles unos años.',
          f: E => { for (const e of E.empresas.filter(e => e.region === 'CAT' && !e.sede)) e.efecto = { hasta: E.anio + 3, d: -.03, t: 'Boicot a los productos catalanes' }; return res(E, 'Mantienes la sede social de tus empresas en Cataluña.', 'neu'); } }
      ];
    }
  });

  def('covid', {
    icono: '😷', titulo: () => 'El confinamiento',
    texto: () => 'España se detiene. Las tiendas, los hoteles, las fábricas… todo cierra de un día para otro. El Gobierno ofrece créditos con aval del ICO y suspensiones temporales de empleo (ERTE), pero tú tienes que decidir cómo capeas el parón.',
    opciones: E => {
      const base = C.Casa ? C.Casa.balance(E).gasto : RHO, c = Math.max(.5 * RHO, base * .6), tiene = E.empresas.length > 0;
      return [
        { t: 'Pedir un crédito ICO', d: `Un crédito de ${U.din(c)} a seis años y un interés bajísimo para tener un colchón de liquidez.`,
          f: E => { Efx().cash(E, c); Pat().anadirDeuda(E, { tipo: 'prestamo', principal: c, plazo: 6, tasa: .015, n: 'Crédito ICO' }); return res(E, `Pides un crédito ICO de ${U.din(c)}.`, 'din'); } },
        { t: 'Acogerte a un ERTE', d: 'El Estado paga buena parte de los sueldos de tus empresas mientras dure el parón: sufren menos, pero no podrás repartir dividendos en dos años.', ok: () => tiene ? true : 'No tienes empresas',
          f: E => { for (const e of E.empresas) e.efecto = { hasta: E.anio + 1, d: .05, payout: 0, t: 'ERTE' }; return res(E, 'Acoges tus empresas a un ERTE: menos pérdidas, pero sin dividendos por ahora.', 'neu'); } },
        { t: 'Aguantar con tus ahorros', auto: true, d: 'Tiras de lo que tienes hasta que se levanten las restricciones.', f: E => res(E, 'Capeas la pandemia con tus propios ahorros.', 'neu') }
      ];
    }
  });
})(window.ESPANA);
