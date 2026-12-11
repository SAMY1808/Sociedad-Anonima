/* Patrimonio: inmuebles, fincas, arte, cartera, deudas, rentas, ofertas del mercado y gestiones de compra, venta y crédito.
   Las cantidades son «unidades internas»: 33.000 = la renta media anual (ρ). El valor de un bien es su valor base por el índice del mercado. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Efx = () => C.Efx, Imp = () => C.Impuestos;
  const RHO = U.RHO;
  const MANT = { casa: .006, piso: .006, local: .006, solar: .001, finca: .003, arte: .002 };
  const PRIO = { arte: 0, solar: 1, local: 2, finca: 3, piso: 4, casa: 5 };
  const BASEW = { casa_humilde: 1, casa_familia: 2, casa_solariega: .8, palacete: .4, palacio: .15, piso: 2, piso_senorial: 1, atico: .3, tienda: 1.2, vecindad: .8,
    oficinas: .4, solar: 1, urbanizable: .5, joyas: .6, coleccion: .4 };
  const USOS = {
    alquilada: 'Alquilada', vivienda: 'Vivienda de la casa', vacia: 'Vacía', arriendo: 'En arrendamiento', directa: 'Explotación directa', guardada: 'Guardada'
  };
  const usosDe = s => s.tipo === 'finca' ? ['arriendo', 'directa'] : s.tipo === 'solar' ? ['vacia'] : s.tipo === 'arte' ? ['guardada'] : ['alquilada', 'vivienda', 'vacia'];
  const topo = () => { const suf = U.pick(D().topoSufijos); return U.pick(D().topoPrefijos) + ' ' + (/^de/.test(suf) ? suf : U.cap(suf)); };

  const Patrimonio = {
    USOS, usosDe,
    idxDe(E, b) { return E.mundo.idx[D().tiposBien[D().sub(b.sub).tipo].idx] || 1; },
    valor(E, b) { return b.base * Patrimonio.idxDe(E, b) * (1 + (b.mejora || 0)); },
    valorBienes(E) { let t = 0; for (const b of E.bienes) t += Patrimonio.valor(E, b); return t; },
    valorCartera: E => E.cartera.deuda + E.cartera.bolsa + E.cartera.ext,
    /* Lo que crece la renta media en el año: todo lo que no crezca igual se queda atrás frente a ella (nuestra unidad de cuenta) */
    crecimiento: E => U.clamp(U.serie('crec', E.anio), 0, .07),
    deudaTotal(E) { let t = 0; for (const d of E.deudas) t += d.principal; return t; },
    valorEmpresas: E => C.Empresas ? C.Empresas.valorTotal(E) : 0,
    activos(E) { return Math.max(0, E.efectivo) + Patrimonio.valorBienes(E) + Patrimonio.valorEmpresas(E) + Patrimonio.valorCartera(E); },
    neto(E) { return E.efectivo + Patrimonio.valorBienes(E) + Patrimonio.valorEmpresas(E) + Patrimonio.valorCartera(E) - Patrimonio.deudaTotal(E); },
    liquidez: E => E.efectivo + Patrimonio.valorCartera(E),
    desglose(E) {
      return { efectivo: E.efectivo, cartera: Patrimonio.valorCartera(E), bienes: Patrimonio.valorBienes(E), empresas: Patrimonio.valorEmpresas(E), deudas: Patrimonio.deudaTotal(E), neto: Patrimonio.neto(E) };
    },

    /* ── Bienes ── */
    nombreBien(E, s, region, ciudad) {
      const c = D().ciudad(ciudad), cn = c ? c.n : '';
      const fn = D().nombresFinca[s.id];
      if (s.tipo === 'finca') return (s.id === 'pazo' || s.id === 'masia' || s.id === 'caserio' ? '' : s.n.split(' ')[0] + ' ') + (fn ? U.pick(fn) : topo()) + (cn ? ` (${cn})` : '');
      const calle = U.pick(D().calles(E.anio));
      if (s.id === 'palacio') return 'Palacio de ' + U.pick(D().apellidos.noble) + (cn ? `, ${cn}` : '');
      if (s.id === 'palacete') return 'Palacete ' + U.pick(D().apellidos.noble) + (cn ? `, ${cn}` : '');
      if (s.id === 'joyas') return 'Joyas de la familia';
      if (s.id === 'coleccion') return U.pick(['Colección de pintura', 'Colección de arte antiguo', 'Colección de cerámicas', 'Biblioteca y manuscritos', 'Colección de armas y armaduras']);
      if (s.id === 'solar') return 'Solar en el ensanche' + (cn ? ` de ${cn}` : '');
      if (s.id === 'urbanizable') return 'Suelo urbanizable' + (cn ? ` en ${cn}` : '');
      const art = s.n === 'Casa de vecindad (pisos de alquiler)' ? 'Casa de vecindad' : s.n === 'Tienda o taller con vivienda' ? 'Tienda y vivienda' : s.n;
      return `${art} en ${calle}${cn ? ', ' + cn : ''}`;
    },
    crearBien(E, sub, o) {
      o = o || {};
      const s = D().sub(sub);
      const region = o.region || E.casa.region, ciudad = o.ciudad || E.casa.ciudad;
      const base = o.base != null ? o.base : Math.exp(U.rf(Math.log(s.v[0]), Math.log(s.v[1]))) * RHO;
      return {
        id: U.id('b'), sub: s.id, nombre: o.nombre || Patrimonio.nombreBien(E, s, region, ciudad), region, ciudad, base, mejora: o.mejora || 0,
        uso: o.uso || usosDe(s)[0], compra: o.compra || { anio: E.anio, precio: base * (E.mundo.idx[D().tiposBien[s.tipo].idx] || 1) },
        heredado: !!o.heredado
      };
    },
    anadirBien(E, b) { E.bienes.push(b); if (!E.casa.vivienda && b.uso === 'vivienda') E.casa.vivienda = b.id; return b; },
    bien: (E, id) => E.bienes.find(b => b.id === id),
    /* Bonus del jefe por llevar él las fincas */
    bonoRus(E) { const J = P().jefe(E); return J && J.oficio && J.oficio.id === 'hacendado' ? 1.1 : 1; },
    renta(E, b, s, v, nDir) {
      s = s || D().sub(b.sub); v = v == null ? Patrimonio.valor(E, b) : v;
      const y = E.anio, ciclo = E.mundo.ciclo;
      if (b.uso === 'alquilada') return v * U.serie('rentaUrb', y) * s.rf * (1 - (.06 + .12 * Math.max(0, -ciclo)));
      if (b.uso === 'arriendo') return v * U.serie('rentaRus', y) * s.rf * Patrimonio.bonoRus(E);
      if (b.uso === 'directa') {
        const J = P().jefe(E), cap = J && J.oficio && J.oficio.id === 'hacendado' ? 5 : 2, k = Math.min(1, cap / Math.max(1, nDir || 1));
        return v * U.serie('rendAgro', y) * s.rf * Patrimonio.bonoRus(E) * k * Math.exp(U.gauss(-.025, .22)) * (1 + .15 * ciclo);
      }
      return 0;
    },
    /* Renta esperada de un bien en condiciones normales (para enseñar al comprar) */
    rentaEsperada(E, sub, precio, uso) {
      const s = typeof sub === 'string' ? D().sub(sub) : sub, y = E.anio;
      if (s.tipo === 'finca') return precio * (uso === 'directa' ? U.serie('rendAgro', y) * .95 : U.serie('rentaRus', y)) * s.rf;
      if (s.tipo === 'arte' || s.tipo === 'solar') return 0;
      return uso === 'alquilada' || !uso ? precio * U.serie('rentaUrb', y) * s.rf * .92 : 0;
    },
    /* Vivienda de la casa: la mejor casa que se tenga en la ciudad de residencia, o ninguna */
    elegirVivienda(E) {
      const cand = E.bienes.filter(b => ['casa', 'piso'].includes(D().sub(b.sub).tipo));
      if (E.casa.vivienda && cand.some(b => b.id === E.casa.vivienda)) return;
      const aqui = cand.filter(b => b.ciudad === E.casa.ciudad).sort((a, b) => Patrimonio.valor(E, b) - Patrimonio.valor(E, a));
      const b = aqui[0] || cand.filter(x => x.region === E.casa.region).sort((a, b) => Patrimonio.valor(E, b) - Patrimonio.valor(E, a))[0];
      E.casa.vivienda = b ? b.id : null;
      if (b) b.uso = 'vivienda';
    },

    /* ── Efectivo, crédito y deudas ── */
    /* Reúne al menos «monto» en efectivo vendiendo cartera; falso si no llega */
    sacar(E, monto) {
      if (E.efectivo >= monto) return true;
      for (const k of ['bolsa', 'ext', 'deuda']) {
        const t = Math.min(E.cartera[k], monto - E.efectivo);
        if (t > 0) { E.cartera[k] -= t; E.efectivo += t; }
        if (E.efectivo >= monto) return true;
      }
      return E.efectivo >= monto;
    },
    tasaCredito(E, tipo) {
      const y = E.anio;
      return Math.max(.012, U.serie('tipoReal', y) + (tipo === 'hipoteca' ? .015 : tipo === 'descubierto' ? .08 : .035) + (y < 1861 ? .03 : 0));
    },
    anadirDeuda(E, o) {
      const d = Object.assign({ id: U.id('d'), tipo: 'prestamo', principal: 0, tasa: Patrimonio.tasaCredito(E, 'prestamo'), plazo: 8, desde: E.anio, n: 'Préstamo' }, o);
      /* Lo que se debe a los hermanos por las legítimas devenga solo el interés legal, cercano al tipo real del dinero */
      if (o.tipo === 'legitimas' && o.tasa == null) d.tasa = Math.max(.01, U.serie('tipoReal', E.anio) + .005);
      E.deudas.push(d);
      return d;
    },
    capacidadCredito(E) {
      const act = Patrimonio.valorBienes(E) + Patrimonio.valorEmpresas(E) + Patrimonio.valorCartera(E);
      const ing = (E.informe && E.informe.base) || 0;
      const pandemia = E.mundo.estres > 0 ? .8 : 1;
      return Math.max(0, (act * .55 - Patrimonio.deudaTotal(E)) * pandemia);
    },

    /* Si falta dinero en caja: vende cartera, pide un préstamo, malvende bienes y empresas, y en último caso la casa se arruina. */
    cubrirDeficit(E) {
      if (E.efectivo >= 0) return;
      // 1. cartera
      if (Patrimonio.sacar(E, 0)) return;
      // 2. crédito bancario
      let falta = -E.efectivo;
      const cap = Patrimonio.capacidadCredito(E);
      if (cap > 0 && E.anio >= 1830) {
        const m = Math.min(cap, falta * 1.15);
        if (m > 0) {
          Patrimonio.anadirDeuda(E, { tipo: 'prestamo', principal: m, plazo: 8, n: 'Préstamo bancario' });
          E.efectivo += m;
          Efx().log(E, `Pides un préstamo de ${U.din(m)} para cubrir los gastos.`, 'din');
          if (E.efectivo >= 0) return;
        }
      }
      // 3. ventas forzosas
      const orden = () => E.bienes.map(b => ({ b, s: D().sub(b.sub) })).sort((x, y) => {
        const px = (E.casa.vivienda === x.b.id ? 9 : PRIO[x.s.tipo]), py = (E.casa.vivienda === y.b.id ? 9 : PRIO[y.s.tipo]);
        return px - py || Patrimonio.valor(E, y.b) - Patrimonio.valor(E, x.b);
      });
      let guard = 0;
      while (E.efectivo < 0 && E.bienes.length && guard++ < 40) {
        const lista = orden(), prio0 = (E.casa.vivienda === lista[0].b.id ? 9 : PRIO[lista[0].s.tipo]);
        const grupo = lista.filter(x => (E.casa.vivienda === x.b.id ? 9 : PRIO[x.s.tipo]) === prio0);
        const falta2 = -E.efectivo;
        const cubre = grupo.filter(x => Patrimonio.valor(E, x.b) * .85 >= falta2).sort((a, b) => Patrimonio.valor(E, a.b) - Patrimonio.valor(E, b.b))[0];
        const elegido = cubre || grupo[0];
        const r = Patrimonio.vender(E, elegido.b.id, { forzoso: true });
        if (r) Efx().log(E, `Te ves obligado a malvender «${elegido.b.nombre}» por ${U.din(r.precio)} para pagar lo que debes.`, 'mal');
      }
      // 4. empresas
      guard = 0;
      while (E.efectivo < 0 && E.empresas.length && guard++ < 20) {
        const em = E.empresas.slice().sort((a, b) => a.valor * a.part - b.valor * b.part)[0];
        const r = C.Empresas.vender(E, em.id, { forzoso: true });
        if (r) Efx().log(E, `Vendes «${em.nombre}» a toda prisa para pagar deudas: ${U.din(r.neto)}.`, 'mal');
      }
      if (E.efectivo >= 0) return;
      // 5. descubierto o ruina
      if (-E.efectivo <= .3 * RHO) {
        Patrimonio.anadirDeuda(E, { tipo: 'descubierto', n: 'Descubierto y deudas menores', principal: -E.efectivo, plazo: 3, tasa: Patrimonio.tasaCredito(E, 'descubierto') });
        E.efectivo = 0;
        return;
      }
      /* Si la casa ya se arruinó hace poco, parientes y vecinos la sostienen en lugar de arruinarla otra vez */
      const m = E.casa.marcas;
      if (m.ruina != null && E.anio - m.ruina <= 5) {
        E.efectivo = 0;
        Efx().prestigio(E, -1);
        if (!m.ayuda || E.anio - m.ayuda >= 4) Efx().log(E, 'La casa sobrevive gracias a la ayuda de parientes, vecinos y párrocos.', 'mal');
        m.ayuda = E.anio;
        return;
      }
      Patrimonio.ruina(E);
    },
    ruina(E) {
      E.bienes = []; E.empresas = []; E.cartera = { deuda: 0, bolsa: 0, ext: 0 }; E.deudas = []; E.usufructos = [];
      E.efectivo = .35 * RHO; E.casa.vivienda = null;
      Efx().prestigio(E, -22); Efx().influencia(E, -10);
      E.casa.marcas.ruina = E.anio; E.casa.records.ruinas = (E.casa.records.ruinas || 0) + 1;
      Efx().log(E, 'La casa cae en la ruina: los acreedores se llevan todo lo que tenías y empiezas de cero, con el apellido por toda herencia.', 'mal');
    },

    /* ── Compra y venta ── */
    comprar(E, oid, o) {
      o = o || {};
      const of = E.ofertas.bienes.find(x => x.oid === oid);
      if (!of) return { ok: false, msg: 'Esa oferta ya no está disponible' };
      const s = D().sub(of.sub);
      const itp = Imp().itp(E, of.precio, s);
      const lim = E.anio >= 2005 && E.anio <= 2007 ? .8 : .7;
      const hipFrac = Math.min(lim, (o.hipoteca || 0) / 100);
      const hip = hipFrac * of.precio;
      if (hip > 0 && hip > Patrimonio.capacidadCredito(E)) return { ok: false, msg: 'El banco no te concede tanta hipoteca' };
      const necesito = of.precio + itp - hip;
      if (!Patrimonio.sacar(E, necesito)) return { ok: false, msg: 'No tienes liquidez para esta compra' };
      const uso = o.uso && usosDe(s).includes(o.uso) ? o.uso : usosDe(s)[0];
      const b = Patrimonio.crearBien(E, of.sub, { region: of.region, ciudad: of.ciudad, base: of.base, nombre: of.nombre, uso, compra: { anio: E.anio, precio: of.precio } });
      Efx().cash(E, -(of.precio - hip));
      if (itp > 0) Efx().gasto(E, 'Impuestos de la compra', itp);
      if (hip > 0) Patrimonio.anadirDeuda(E, { tipo: 'hipoteca', bien: b.id, principal: hip, plazo: 20, tasa: Patrimonio.tasaCredito(E, 'hipoteca'), n: 'Hipoteca sobre ' + b.nombre });
      if (uso === 'vivienda') { Patrimonio.cambiarUso(E, b, 'vivienda'); }
      E.bienes.push(b);
      E.ofertas.bienes = E.ofertas.bienes.filter(x => x.oid !== oid);
      Efx().log(E, `Compras «${b.nombre}» por ${U.din(of.precio)}.`, 'din');
      return { ok: true, msg: `Has comprado «${b.nombre}».`, bien: b };
    },
    cambiarUso(E, b, uso) {
      if (uso === 'vivienda') {
        const ant = E.bienes.find(x => x.id === E.casa.vivienda && x.id !== b.id);
        if (ant) ant.uso = 'alquilada';
        E.casa.vivienda = b.id;
      } else if (E.casa.vivienda === b.id) E.casa.vivienda = null;
      b.uso = uso;
    },
    vender(E, id, o) {
      o = o || {};
      const i = E.bienes.findIndex(b => b.id === id); if (i < 0) return null;
      const b = E.bienes[i], v = Patrimonio.valor(E, b);
      const precio = v * (o.forzoso ? (E.mundo.ciclo < -.4 ? .8 : .88) : U.rf(.97, 1.03));
      const comision = precio * (o.forzoso ? .035 : .02);
      const exenta = E.casa.vivienda === b.id;
      const imp = Imp().plusvalia(E, b.compra, precio, exenta);
      let neto = precio - comision - imp;
      const j = E.deudas.findIndex(d => d.bien === b.id);
      if (j >= 0) { neto -= E.deudas[j].principal; E.deudas.splice(j, 1); }
      E.bienes.splice(i, 1);
      if (E.casa.vivienda === b.id) E.casa.vivienda = null;
      Efx().cash(E, neto);
      if (E.informe) E.informe.impuestos += imp;
      return { precio, comision, imp, neto, bien: b };
    },
    mejorar(E, id, pct) {
      const b = Patrimonio.bien(E, id); if (!b) return { ok: false, msg: 'Bien desconocido' };
      const v = Patrimonio.valor(E, b), x = v * pct;
      if (!Patrimonio.sacar(E, x)) return { ok: false, msg: 'No tienes liquidez para la obra' };
      const ef = U.rf(.85, 1.45);
      const antes = b.mejora || 0;
      b.mejora = Math.min(.6, antes + (x / (b.base * Patrimonio.idxDe(E, b))) * ef);
      Efx().cash(E, -x);
      return { ok: true, msg: `Reformas en «${b.nombre}»: ${U.din(x)}. Su valor sube un ${U.pct(b.mejora - antes)}.` };
    },

    /* ── Ofertas del mercado ── */
    generarOfertas(E) {
      const O = E.ofertas;
      O.anio = E.anio; O.bienes = [];
      const neto = Math.max(Patrimonio.neto(E) / RHO, 2), target = Math.max(1.5, neto * .12);
      const subs = D().subBien.filter(s => E.anio >= s.desde && E.anio < s.hasta);
      const crisis = E.mundo.ciclo < -.4;
      for (let i = 0; i < 7; i++) {
        const region = U.chance(.72) ? E.casa.region : U.pick(D().regiones).id, reg = D().region(region);
        const s = U.pesado(subs, s => {
          let w = BASEW[s.id] != null ? BASEW[s.id] : 1;
          if (s.tipo === 'finca') w = (reg.fincas[s.id] || 0) * .8;
          const vm = Math.sqrt(s.v[0] * s.v[1]);
          return w * Math.exp(-Math.pow(Math.log(vm / target), 2) / (2 * 1.2 * 1.2));
        });
        if (!s) continue;
        const cs = D().ciudadesDe(region), c = U.pesado(cs, x => x.w), ciudad = c ? c.id : E.casa.ciudad;
        const base = Math.exp(U.rf(Math.log(s.v[0]), Math.log(s.v[1]))) * RHO;
        const idx = E.mundo.idx[D().tiposBien[s.tipo].idx] || 1;
        let precio = base * idx * U.rf(.93, 1.1), ganga = false;
        if (U.chance(.1) || (crisis && U.chance(.3))) { precio *= .82; ganga = true; }
        O.bienes.push({ oid: U.id('o'), sub: s.id, nombre: Patrimonio.nombreBien(E, s, region, ciudad), region, ciudad, base, precio, ganga });
      }
      O.bienes.sort((a, b) => a.precio - b.precio);
    },

    /* ── Turno anual ── */
    turno(E) {
      const y = E.anio, I = E.informe, ciclo = E.mundo.ciclo;
      let rUrb = 0, rRus = 0, mRenta = 0, mViv = 0;
      const nDir = E.bienes.filter(b => b.uso === 'directa').length;
      /* Revalorizaciones propias de un bien (suelo que se recalifica, una zona que se pone de moda…) */
      for (const b of E.bienes) if (b.crece) { if (b.crece.hasta >= y) b.base *= 1 + b.crece.tasa; else delete b.crece; }
      for (const b of E.bienes) {
        const s = D().sub(b.sub), v = Patrimonio.valor(E, b);
        const r = Patrimonio.renta(E, b, s, v, nDir);
        if (s.tipo === 'finca') rRus += r; else rUrb += r;
        const m = v * MANT[s.tipo] * (b.uso === 'arriendo' ? .6 : 1);
        if (b.uso === 'vivienda' || b.uso === 'vacia' || s.tipo === 'arte') mViv += m; else mRenta += m;
      }
      Efx().ingreso(E, 'Alquileres', rUrb);
      Efx().ingreso(E, 'Rentas de las fincas', rRus);
      Efx().gasto(E, 'Mantenimiento de lo que rinde', mRenta, true);
      Efx().gasto(E, 'Mantenimiento de la casa y el arte', mViv);
      /* Cartera */
      const tr = U.serie('tipoReal', y), K = E.cartera;
      const rd = Math.max(-.04, tr * .8 + .012), rb = y >= 1831 ? E.mundo.retBolsa : 0, re = .025 + U.gauss(0, .06) + (ciclo < -.4 ? .03 : 0);
      const g0 = Patrimonio.valorCartera(E), gd = Patrimonio.crecimiento(E);
      K.deuda *= (1 + rd) / (1 + gd); K.bolsa *= (1 + rb) / (1 + gd); K.ext *= (1 + re) / (1 + gd);
      I.rend.cartera = Patrimonio.valorCartera(E) - g0;
      /* El dinero parado pierde frente a la inflación */
      if (E.efectivo > 0) { const drag = Math.max(0, .02 - tr) + gd; if (drag > 0) { I.rend.efectivo = -E.efectivo * drag; E.efectivo *= 1 - drag; } }
      /* Deudas */
      for (const d of E.deudas.slice()) {
        const interes = d.principal * d.tasa;
        const amort = d.plazo > 1 ? d.principal / d.plazo : d.principal;
        const acre = d.acreedor ? E.personas[d.acreedor] : null;
        Efx().gasto(E, d.tipo === 'legitimas' ? 'Intereses de las legítimas' : 'Intereses de las deudas', interes, d.tipo !== 'legitimas');
        E.efectivo -= amort;
        d.principal -= amort; d.plazo -= 1;
        if (acre) acre.patri = (acre.patri || 0) + interes + amort;
        if (d.principal < 1 || d.plazo <= 0) E.deudas.splice(E.deudas.indexOf(d), 1);
      }
      Patrimonio.elegirVivienda(E);
      Patrimonio.generarOfertas(E);
    }
  };
  C.Patrimonio = Patrimonio;
  C.Tiempo.registrar('patrimonio', Patrimonio, 40);

  /* ══ Gestiones ══ */
  const A = C.Acciones;
  const opBien = (E, b) => {
    const s = D().sub(b.sub), v = Patrimonio.valor(E, b);
    const hip = E.deudas.find(d => d.bien === b.id);
    return { v: b.id, ic: s.ic, t: b.nombre, d: `${U.din(v)} · ${USOS[b.uso]}${hip ? ' · hipoteca ' + U.din(hip.principal) : ''}${E.casa.vivienda === b.id ? ' · vivienda' : ''}` };
  };

  A.registrar({
    id: 'comprar', nombre: 'Comprar un bien', icono: '🏠', grupo: 'patrimonio', costo: 1,
    desc: 'Casas, pisos, fincas, solares y obras de arte que salen al mercado este año. Puedes pagar al contado o con hipoteca.',
    disponible(E) { return E.ofertas.bienes.length ? true : 'No hay nada en venta este año'; },
    campos(E, a) {
      const of = E.ofertas.bienes;
      const sel = of.find(x => x.oid === a.oferta) || of[0];
      const campos = [{ id: 'oferta', tipo: 'tarjetas', etiqueta: 'En venta este año', def: sel && sel.oid,
        opciones: of.map(x => { const s = D().sub(x.sub), itp = Imp().itp(E, x.precio, s), re = Patrimonio.rentaEsperada(E, s, x.precio, usosDe(s)[0]);
          return { v: x.oid, ic: s.ic, t: x.nombre, d: `${U.din(x.precio)}${x.ganga ? ' · ¡ocasión!' : ''}${re ? ' · renta ≈ ' + U.din(re) + '/año' : ''}`,
            off: Patrimonio.liquidez(E) + Patrimonio.capacidadCredito(E) < x.precio + itp ? 'Fuera de tu alcance' : null }; }) }];
      if (sel) {
        const s = D().sub(sel.sub);
        if (usosDe(s).length > 1) campos.push({ id: 'uso', tipo: 'select', etiqueta: 'Destino', opciones: usosDe(s).map(u => ({ v: u, t: USOS[u] })) });
        if (s.tipo !== 'arte') campos.push({ id: 'hipoteca', tipo: 'rango', etiqueta: 'Parte financiada con hipoteca', min: 0, max: E.anio >= 2005 && E.anio <= 2007 ? 80 : 70, paso: 5, def: 0, fmt: 'pct' });
      }
      return campos;
    },
    previa(E, a) {
      const x = E.ofertas.bienes.find(o => o.oid === a.oferta) || E.ofertas.bienes[0]; if (!x) return '';
      const s = D().sub(x.sub), itp = Imp().itp(E, x.precio, s), hip = x.precio * Math.min(.8, (+a.hipoteca || 0) / 100);
      return `<p>Precio <b>${U.din(x.precio)}</b> + impuestos <b>${U.din(itp)}</b>${hip ? ` − hipoteca <b>${U.din(hip)}</b> a ${U.d1(Patrimonio.tasaCredito(E, 'hipoteca') * 100)} % real` : ''}.</p><p>Saldrán de caja <b>${U.din(x.precio + itp - hip)}</b>.</p>`;
    },
    ejecutar(E, a) {
      const x = E.ofertas.bienes.find(o => o.oid === a.oferta) || E.ofertas.bienes[0];
      if (!x) return { ok: false, msg: 'Elige qué comprar' };
      return Patrimonio.comprar(E, x.oid, { hipoteca: +a.hipoteca || 0, uso: a.uso });
    }
  });

  A.registrar({
    id: 'vender', nombre: 'Vender un bien', icono: '🏷', grupo: 'patrimonio', costo: 1,
    desc: 'Pon a la venta una de tus propiedades. Si no hay urgencia, la vendes al precio de mercado menos las comisiones y las plusvalías.',
    disponible(E) { return E.bienes.length ? true : 'No tienes bienes que vender'; },
    campos(E) { return [{ id: 'bien', tipo: 'tarjetas', etiqueta: '¿Cuál?', opciones: E.bienes.map(b => opBien(E, b)) }]; },
    previa(E, a) {
      const b = Patrimonio.bien(E, a.bien) || E.bienes[0]; if (!b) return '';
      const v = Patrimonio.valor(E, b), imp = Imp().plusvalia(E, b.compra, v, E.casa.vivienda === b.id);
      const hip = E.deudas.find(d => d.bien === b.id);
      return `<p>Precio estimado <b>${U.din(v)}</b>, comisión <b>${U.din(v * .02)}</b>${imp ? `, impuesto sobre la ganancia <b>${U.din(imp)}</b>` : ''}${hip ? `, hipoteca pendiente <b>${U.din(hip.principal)}</b>` : ''}.</p>${E.casa.vivienda === b.id ? '<p>Es la vivienda de la casa: tendrás que alquilar o comprar otra.</p>' : ''}`;
    },
    ejecutar(E, a) {
      const b = Patrimonio.bien(E, a.bien); if (!b) return { ok: false, msg: 'Elige qué vender' };
      const r = Patrimonio.vender(E, b.id, {});
      Efx().log(E, `Vendes «${b.nombre}» por ${U.din(r.precio)}.`, 'din');
      return { ok: true, msg: `Vendido por ${U.din(r.precio)}; en caja quedan ${U.din(r.neto)}.` };
    }
  });

  A.registrar({
    id: 'mejorar', nombre: 'Hacer obras y mejoras', icono: '🔨', grupo: 'patrimonio', costo: 1,
    desc: 'Reformas, riegos, naves y pintura: gastas hoy para que el bien valga y rinda más. El resultado nunca está garantizado.',
    disponible(E) { return E.bienes.some(b => !['arte', 'solar'].includes(D().sub(b.sub).tipo) && (b.mejora || 0) < .6) ? true : 'Nada que mejorar'; },
    campos(E) {
      return [{ id: 'bien', tipo: 'tarjetas', etiqueta: '¿Qué mejoras?', opciones: E.bienes.filter(b => !['arte', 'solar'].includes(D().sub(b.sub).tipo) && (b.mejora || 0) < .6).map(b => Object.assign(opBien(E, b), { d: `${U.din(Patrimonio.valor(E, b))} · mejoras hechas ${U.pct(b.mejora || 0)}` })) },
        { id: 'pct', tipo: 'rango', etiqueta: 'Inversión (sobre el valor)', min: 5, max: 30, paso: 5, def: 10, fmt: 'pct' }];
    },
    ejecutar(E, a) { return Patrimonio.mejorar(E, a.bien, (+a.pct || 10) / 100); }
  });

  A.registrar({
    id: 'uso', nombre: 'Cambiar el destino de un bien', icono: '🔑', grupo: 'patrimonio', costo: 1,
    desc: 'Alquilar o dejar vacía una casa, vivir en ella, arrendar una finca o explotarla tú mismo.',
    disponible(E) { return E.bienes.some(b => usosDe(D().sub(b.sub)).length > 1) ? true : 'No tienes bienes con otro posible uso'; },
    campos(E, a) {
      const cand = E.bienes.filter(b => usosDe(D().sub(b.sub)).length > 1);
      const b = Patrimonio.bien(E, a.bien) || cand[0];
      const campos = [{ id: 'bien', tipo: 'select', etiqueta: '¿Cuál?', opciones: cand.map(x => ({ v: x.id, t: `${x.nombre} (${USOS[x.uso]})` })) }];
      if (b) campos.push({ id: 'uso', tipo: 'tarjetas', etiqueta: 'Destino', opciones: usosDe(D().sub(b.sub)).map(u => ({ v: u, ic: u === 'vivienda' ? '🏠' : u === 'alquilada' ? '🔑' : u === 'directa' ? '🚜' : u === 'arriendo' ? '📜' : '⬜', t: USOS[u], off: u === b.uso ? 'Es el destino actual' : null })) });
      return campos;
    },
    ejecutar(E, a) {
      const b = Patrimonio.bien(E, a.bien); if (!b || !a.uso) return { ok: false, msg: 'Elige bien y destino' };
      Patrimonio.cambiarUso(E, b, a.uso);
      return { ok: true, msg: `«${b.nombre}»: ${USOS[a.uso].toLowerCase()}.` };
    }
  });

  A.registrar({
    id: 'invertir', nombre: 'Mover dinero entre inversiones', icono: '📈', grupo: 'patrimonio', costo: 1,
    desc: 'Pasa dinero de la caja a deuda pública, bolsa o valores en el extranjero, o al revés.',
    campos(E, a) {
      const nombres = { efectivo: 'Caja', deuda: 'Deuda pública y bonos', bolsa: 'Bolsa', ext: 'Valores en el extranjero' };
      const disp = E.anio >= 1831 ? ['efectivo', 'deuda', 'bolsa', 'ext'] : ['efectivo', 'deuda', 'ext'];
      const de = a.de || 'efectivo';
      const max = de === 'efectivo' ? Math.max(0, E.efectivo) : E.cartera[de] || 0;
      return [{ id: 'de', tipo: 'select', etiqueta: 'Sacar de', opciones: disp.map(k => ({ v: k, t: `${nombres[k]} (${U.din(k === 'efectivo' ? E.efectivo : E.cartera[k])})` })) },
        { id: 'a', tipo: 'select', etiqueta: 'Poner en', opciones: disp.filter(k => k !== de).map(k => ({ v: k, t: nombres[k] })) },
        { id: 'monto', tipo: 'rango', etiqueta: 'Cantidad', min: 0, max: Math.max(1, Math.round(max)), paso: Math.max(100, Math.round(max / 50)), def: Math.round(max / 2), fmt: 'din' }];
    },
    ejecutar(E, a) {
      const de = a.de || 'efectivo', para = a.a; if (!para || para === de) return { ok: false, msg: 'Elige origen y destino distintos' };
      const disp = de === 'efectivo' ? Math.max(0, E.efectivo) : E.cartera[de];
      const m = Math.min(+a.monto || 0, disp); if (m <= 0) return { ok: false, msg: 'Indica una cantidad' };
      if (de === 'efectivo') E.efectivo -= m; else E.cartera[de] -= m;
      if (para === 'efectivo') E.efectivo += m; else E.cartera[para] += m;
      return { ok: true, msg: `Mueves ${U.din(m)}.` };
    }
  });

  A.registrar({
    id: 'prestamo', nombre: 'Pedir o devolver un préstamo', icono: '🏦', grupo: 'patrimonio', costo: 1,
    desc: 'Crédito de un banco o de un prestamista, con su interés. Devolverlo antes de tiempo ahorra intereses.',
    campos(E, a) {
      const op = a.op || 'pedir';
      const cap = Patrimonio.capacidadCredito(E), prest = E.deudas.filter(d => d.tipo === 'prestamo' || d.tipo === 'descubierto');
      const deuda = U.suma(prest.map(d => d.principal));
      const max = op === 'pedir' ? cap : Math.min(deuda, Patrimonio.liquidez(E));
      return [{ id: 'op', tipo: 'select', etiqueta: 'Qué quieres hacer', opciones: [{ v: 'pedir', t: `Pedir (puedes obtener hasta ${U.din(cap)})` }, { v: 'devolver', t: `Devolver (debes ${U.din(deuda)})` }] },
        { id: 'monto', tipo: 'rango', etiqueta: 'Cantidad', min: 0, max: Math.max(1, Math.round(max)), paso: Math.max(100, Math.round(max / 50)), def: Math.round(max / 3), fmt: 'din' }];
    },
    previa(E, a) { return (a.op || 'pedir') === 'pedir' ? `<p>Interés real: <b>${U.d1(Patrimonio.tasaCredito(E, 'prestamo') * 100)} %</b> al año, a ocho años.</p>` : ''; },
    ejecutar(E, a) {
      const m = +a.monto || 0; if (m <= 0) return { ok: false, msg: 'Indica una cantidad' };
      if ((a.op || 'pedir') === 'pedir') {
        if (m > Patrimonio.capacidadCredito(E)) return { ok: false, msg: 'El banco no te presta tanto' };
        Patrimonio.anadirDeuda(E, { tipo: 'prestamo', principal: m, plazo: 8, n: 'Préstamo' });
        E.efectivo += m;
        return { ok: true, msg: `Recibes ${U.din(m)} del banco.` };
      }
      let resto = m;
      if (!Patrimonio.sacar(E, m)) return { ok: false, msg: 'No tienes tanto líquido' };
      for (const d of E.deudas.filter(d => d.tipo === 'prestamo' || d.tipo === 'descubierto').sort((a, b) => b.tasa - a.tasa)) {
        const t = Math.min(resto, d.principal); d.principal -= t; resto -= t; E.efectivo -= t;
        if (d.principal < 1) E.deudas.splice(E.deudas.indexOf(d), 1);
        if (resto <= 0) break;
      }
      return { ok: true, msg: `Devuelves ${U.din(m - resto)}.` };
    }
  });

  A.registrar({
    id: 'residir', nombre: 'Cambiar de residencia', icono: '🧳', grupo: 'casa', costo: 2,
    desc: 'Traslada a la familia a otra ciudad. Cambia el derecho que te rige a la larga (diez años) y el impuesto de sucesiones (cinco años de residencia).',
    campos(E, a) {
      const region = a.region || E.casa.region;
      const campos = [{ id: 'region', tipo: 'select', etiqueta: 'Comunidad', opciones: D().regiones.map(r => ({ v: r.id, t: r.n })) },
        { id: 'ciudad', tipo: 'select', etiqueta: 'Ciudad', opciones: D().ciudadesDe(region).map(c => ({ v: c.id, t: c.n })) }];
      return campos;
    },
    previa(E, a) {
      const r = D().region(a.region || E.casa.region); if (!r) return '';
      const d = D().derechos[r.der], b = D().bonifSuc(r.id, E.anio);
      return `<p><b>${r.n}</b>: ${d.n}. ${b > 0 ? `Bonificación autonómica en sucesiones: ${U.pct(b)}.` : 'Sin bonificación especial en sucesiones.'}</p>`;
    },
    ejecutar(E, a) {
      const reg = D().region(a.region), c = D().ciudad(a.ciudad);
      if (!reg || !c || c.r !== reg.id) return { ok: false, msg: 'Elige una comunidad y una ciudad de ella' };
      if (c.id === E.casa.ciudad) return { ok: false, msg: 'Ya vivís ahí' };
      E.casa.region = reg.id; E.casa.ciudad = c.id;
      for (const p of P().vivos(E)) if (p.rama === 'casa') { p.region = reg.id; p.ciudad = c.id; }
      E.casa.vivienda = null; Patrimonio.elegirVivienda(E);
      Efx().gasto(E, 'Mudanza', .05 * RHO);
      Efx().log(E, `La casa se traslada a ${c.n} (${reg.n}).`, 'hito');
      return { ok: true, msg: `Os mudáis a ${c.n}.` };
    }
  });
})(window.ESPANA);
