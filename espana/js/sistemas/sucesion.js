/* Sucesión: lo que de verdad distingue a este juego. Cuando muere el jefe, la herencia se reparte según el derecho civil de su territorio
   (legítimas del Código Civil, derecho foral, mayorazgos hasta 1841), tributa según su comunidad (impuesto de sucesiones) y exige dinero:
   a los hermanos hay que pagarles su parte, y si no hay liquidez se malvende patrimonio. Todo el cálculo es una función pura, así el
   simulador «si muriera hoy» y la herencia real dan exactamente el mismo resultado.
   Reglas estilizadas con fines de juego; no constituyen asesoramiento jurídico ni fiscal. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Efx = () => C.Efx, Pat = () => C.Patrimonio, Imp = () => C.Impuestos, Dec = () => C.Decisiones;
  const RHO = U.RHO;
  const NOMBRES_MODELO = { igualitario: 'Igualitario', mejora: 'Con mejora para el sucesor', todo: 'Todo lo posible para el sucesor' };
  const FAV = { igualitario: 0, mejora: .4, todo: 1 };

  /* descendientes vivos que representan a un hijo fallecido */
  const reps = (E, h) => {
    const out = [];
    for (const c of P().hijos(E, h, false)) { if (c.apartado) continue; if (c.vivo) out.push(c.id); else out.push.apply(out, reps(E, c)); }
    return out;
  };

  const Sucesion = {
    NOMBRES_MODELO, FAV,

    /* Región cuyo impuesto de sucesiones se aplica: donde más se ha vivido en los últimos cinco años */
    regionFiscal(E) {
      const h = (E.casa.residHist || []).slice(-D().ANIOS_RESIDENCIA_FISCAL);
      if (!h.length) return E.casa.region;
      const n = {}; for (const r of h) n[r] = (n[r] || 0) + 1;
      return Object.keys(n).sort((a, b) => n[b] - n[a] || (a === E.casa.region ? -1 : 1))[0];
    },
    derecho: E => D().derechos[E.casa.vecindad] || D().derechos.comun,

    /* Líneas de descendencia con derecho a heredar: cada hijo, o sus representantes si ya murió */
    lineas(E, dif) {
      const out = [];
      for (const h of P().hijos(E, dif, false)) {
        if (h.apartado || (h.natural && !h.reconocido)) continue;
        const w = h.natural && E.anio < 1981 ? .5 : 1;
        if (h.vivo) out.push({ raiz: h.id, w, vivos: [h.id] });
        else { const r = reps(E, h); if (r.length) out.push({ raiz: h.id, w, vivos: r }); }
      }
      return out;
    },
    ascendientes(E, dif) {
      const padres = P().padres(E, dif).filter(p => p.vivo);
      if (padres.length) return padres;
      const abuelos = []; for (const p of P().padres(E, dif)) for (const a of P().padres(E, p)) if (a.vivo) abuelos.push(a);
      return abuelos;
    },
    lineasHermanos(E, dif) {
      const out = [];
      for (const h of P().hermanos(E, dif)) {
        const w = dif.padre && dif.madre && h.padre === dif.padre && h.madre === dif.madre ? 2 : 1;
        if (h.vivo) out.push({ raiz: h.id, w, vivos: [h.id] });
        else { const r = reps(E, h); if (r.length) out.push({ raiz: h.id, w, vivos: r }); }
      }
      return out;
    },
    masCercanos(E, dif) {
      let best = 99, list = [];
      for (const p of P().vivos(E)) {
        if (p.id === dif.id) continue;
        const d = P().distancia(E, dif, p); if (!d || d[0] === 0) continue;
        const g = d[0] + d[1]; if (g > 4) continue;
        if (g < best) { best = g; list = [p]; } else if (g === best) list.push(p);
      }
      return list;
    },
    ordenar(E, arr) {
      const pref = E.anio < 1978;
      return arr.slice().sort((a, b) => (pref ? ((a.sexo === 'H' ? 0 : 1) - (b.sexo === 'H' ? 0 : 1)) : 0) || a.nac - b.nac);
    },
    /* El sucesor que fija la ley si no hay testamento válido */
    sucesorLegal(E, J) {
      const ls = Sucesion.lineas(E, J);
      if (ls.length) {
        const raices = Sucesion.ordenar(E, ls.map(l => E.personas[l.raiz]));
        const l = ls.find(x => x.raiz === raices[0].id);
        return Sucesion.ordenar(E, l.vivos.map(i => E.personas[i]))[0];
      }
      const asc = Sucesion.ascendientes(E, J); if (asc.length) return Sucesion.ordenar(E, asc)[0];
      const c = P().conyuge(E, J); if (c) return c;
      const hs = Sucesion.lineasHermanos(E, J);
      if (hs.length) {
        const raices = Sucesion.ordenar(E, hs.map(l => E.personas[l.raiz]));
        const l = hs.find(x => x.raiz === raices[0].id);
        return Sucesion.ordenar(E, l.vivos.map(i => E.personas[i]))[0];
      }
      const cer = Sucesion.masCercanos(E, J);
      return cer.length ? Sucesion.ordenar(E, cer)[0] : null;
    },
    /* Quién heredaría hoy la casa: el del testamento si es válido, o el que marca la ley */
    sucesorPrevisto(E, jefeId, test) {
      const J = E.personas[jefeId || E.casa.jefe]; if (!J) return null;
      const t = test || E.casa.testamento;
      if (E.casa.mayorazgo && E.anio < 1841) { const m = Sucesion.sucesorMayorazgo(E, J); if (m) return m; }
      if (t && t.sucesor) { const s = E.personas[t.sucesor]; if (s && s.vivo && s.id !== J.id) return s; }
      return Sucesion.sucesorLegal(E, J);
    },
    sucesorMayorazgo(E, J) {
      const hs = P().hijos(E, J, false).filter(h => !(h.natural && !h.reconocido));
      hs.sort((a, b) => ((a.sexo === 'H' ? 0 : 1) - (b.sexo === 'H' ? 0 : 1)) || a.nac - b.nac);
      const busca = p => { for (const h of P().hijos(E, p, false).filter(x => !(x.natural && !x.reconocido)).sort((a, b) => ((a.sexo === 'H' ? 0 : 1) - (b.sexo === 'H' ? 0 : 1)) || a.nac - b.nac)) { if (h.vivo) return h; const r = busca(h); if (r) return r; } return null; };
      return busca(J);
    },
    /* Posibles sucesores que se pueden nombrar en el testamento */
    candidatos(E) {
      const J = P().jefe(E); if (!J) return [];
      return P().vivos(E).filter(p => {
        if (p.id === J.id || p.apartado) return false;
        if (J.conyuge === p.id) return true;
        const d = P().distancia(E, J, p);
        return d && (d[0] + d[1]) <= 4;
      }).sort((a, b) => P().edad(E, b) - P().edad(E, a));
    },

    /* ══ El cálculo de la herencia (puro) ══
       opts: { testamento: {sucesor, modelo, otorgado}, anio, region } */
    calcular(E, difId, opts) {
      opts = opts || {};
      const dif = E.personas[difId], y = opts.anio || E.anio;
      const der = Sucesion.derecho(E), region = opts.region || Sucesion.regionFiscal(E);
      const test = opts.testamento || E.casa.testamento || {};
      const hayTest = !!opts.testamento || test.otorgado != null;
      const plan = { anio: y, difunto: { id: dif.id, nombre: P().nombre(dif, true), edad: P().edad(E, dif) }, derecho: der.id, derechoNombre: der.n, region, hayTest, riesgos: [], avisos: [] };

      /* 1. Masa hereditaria */
      const bienes = E.bienes.map(b => ({ id: b.id, nombre: b.nombre, ic: D().sub(b.sub).ic, valor: Pat().valor(E, b), vivienda: E.casa.vivienda === b.id }));
      const empresas = E.empresas.map(em => ({ id: em.id, nombre: em.nombre, ic: D().sector(em.sector).ic, valor: em.valor * em.part,
        familiar: y >= C.Impuestos.ANIO_EMPRESA && em.part >= .2 && em.director !== 'gerente' && (!em.director || em.director === difId) }));
      const efectivo = Math.max(0, E.efectivo), cartera = Pat().valorCartera(E);
      const sBienes = U.suma(bienes.map(b => b.valor)), sEmp = U.suma(empresas.map(e => e.valor));
      const bruto = efectivo + sBienes + sEmp + cartera, deudas = Pat().deudaTotal(E);
      const neto = bruto - deudas;
      plan.masa = { efectivo, cartera, bienes: sBienes, empresas: sEmp, deudas, bruto, neto };
      plan.bienes = bienes; plan.empresas = empresas;
      if (neto <= 0) { plan.insolvente = true; }
      let N = Math.max(0, neto);

      /* 2. Quién hereda */
      const lineas = Sucesion.lineas(E, dif);
      const cony = P().conyuge(E, dif);
      const asc = lineas.length ? [] : Sucesion.ascendientes(E, dif);
      let sucesor = Sucesion.sucesorPrevisto(E, difId, opts.testamento);
      const sucesorEsDesc = !!sucesor && lineas.some(l => l.vivos.includes(sucesor.id));
      const modelo = hayTest && lineas.length ? (test.modelo || 'mejora') : 'igualitario';
      plan.modelo = modelo; plan.nLineas = lineas.length;
      if (!sucesor) { plan.extincion = true; plan.herederos = []; plan.sucesor = null; plan.impuestos = 0; plan.gastos = 0; plan.liquidez = { disponible: 0, necesaria: 0, falta: 0 }; return plan; }
      plan.sucesor = { id: sucesor.id, nombre: P().nombre(sucesor), esDescendiente: sucesorEsDesc, porTestamento: !!(test.sucesor && test.sucesor === sucesor.id && hayTest), menor: !P().esMayor(E, sucesor) };

      /* 3. Reparto del patrimonio entre herederos (valores brutos, antes de impuestos) */
      const shares = {};
      const add = (id, v, k) => { if (v <= 0) return; const s = shares[id] || (shares[id] = { id, bruto: 0, partes: {} }); s.bruto += v; s.partes[k] = (s.partes[k] || 0) + v; };
      let vinculado = 0;
      if (E.casa.mayorazgo && y < 1841) {
        vinculado = N * (E.casa.mayorazgo.frac || .7);
        add(sucesor.id, vinculado, 'mayorazgo'); N -= vinculado;
        plan.mayorazgo = { vinculado, frac: E.casa.mayorazgo.frac || .7 };
      }
      const donadoDe = l => (E.personas[l.raiz].donado || 0);
      const donaciones = U.suma(lineas.map(donadoDe));
      let reglas = null;
      if (lineas.length) {
        reglas = der.reglas(y, lineas.length);
        const M = N + donaciones, W = U.suma(lineas.map(l => l.w));
        let paraS = 0;
        if (hayTest && modelo !== 'igualitario') {
          if (sucesorEsDesc) paraS += reglas.mejora * M;
          paraS += reglas.libre * M * FAV[modelo];
        }
        const eq = M - paraS;
        for (const l of lineas) {
          const don = donadoDe(l), cuota = eq * l.w / W;
          // lo ya recibido en vida se descuenta de lo que le corresponde a su línea
          for (const id of l.vivos) { if (id !== sucesor.id) add(id, Math.max(0, (cuota - don) / l.vivos.length), 'legitima'); }
          if (don) plan.avisos.push(`${P().nombre(E.personas[l.raiz])} ya recibió ${U.din(don)} en vida: se descuenta de su parte.`);
        }
        plan.reglas = { total: reglas.total, mejora: reglas.mejora, estricta: reglas.estricta, libre: reglas.libre };
        plan.ficticia = M; plan.donaciones = donaciones;
        // el sucesor se queda con lo que quede: así cuadran las donaciones en vida y los redondeos
        const otros = U.suma(Object.values(shares).filter(x => x.id !== sucesor.id).map(x => x.bruto));
        const may = shares[sucesor.id] ? (shares[sucesor.id].partes.mayorazgo || 0) : 0;
        const propio = Math.max(0, N - otros);
        const partes = {}; if (may) partes.mayorazgo = may;
        if (propio > 0) { if (paraS > 0) { partes.legitima = Math.max(0, propio - paraS); partes[sucesorEsDesc ? 'mejora y libre' : 'libre'] = Math.min(propio, paraS); } else partes.legitima = propio; }
        shares[sucesor.id] = { id: sucesor.id, bruto: propio + may, partes };
      } else if (asc.length) {
        const res = (der.id === 'comun' ? .5 : der.reglas(y, 1).total) * N;
        const resEfectiva = hayTest ? res : N;
        for (const a of asc) add(a.id, resEfectiva / asc.length, 'legitima');
        plan.reglas = { total: res / Math.max(N, 1), mejora: 0, estricta: res / Math.max(N, 1), libre: 1 - res / Math.max(N, 1) };
        if (hayTest && N - res > 0) add(sucesor.id, N - res, 'libre');
        if (!hayTest) { /* sin testamento: heredan los ascendientes; el sucesor es el de más edad */ }
      } else if (cony && (!hayTest || sucesor.id === cony.id)) {
        add(cony.id, N, 'legal');
      } else if (hayTest) {
        add(sucesor.id, N, 'libre');
      } else {
        const hs = Sucesion.lineasHermanos(E, dif);
        if (hs.length) { const W = U.suma(hs.map(l => l.w)); for (const l of hs) for (const id of l.vivos) add(id, N * l.w / W / l.vivos.length, 'legal'); }
        else { const cer = Sucesion.masCercanos(E, dif); for (const p of cer) add(p.id, N / cer.length, 'legal'); }
      }
      if (!shares[sucesor.id] && !plan.insolvente) shares[sucesor.id] = { id: sucesor.id, bruto: 0, partes: {} };

      /* 4. Usufructo del cónyuge viudo */
      let usuf = null;
      if (cony && (!shares[cony.id] || shares[cony.id].bruto < N * .5)) {
        let fr = der.usufructo;
        if (der.id === 'comun') fr = lineas.length ? .33 : asc.length ? .5 : .67;
        if (!(sucesor.id === cony.id)) {
          const coef = U.clamp((89 - P().edad(E, cony)) / 100, .1, .7);
          usuf = { id: cony.id, nombre: P().nombre(cony), fraccion: fr, valor: fr * N * coef };
          plan.usufructo = usuf;
        }
      }

      /* 5. Impuesto de sucesiones y pagos a cada heredero */
      const seguro = E.casa.seguro ? E.casa.seguro.suma : 0; plan.seguro = seguro;
      const viv = bienes.find(b => b.vivienda), vivVal = viv ? viv.valor : 0;
      const empFam = U.suma(empresas.filter(e => e.familiar).map(e => e.valor));
      const herederos = [];
      let taxOtros = 0, taxSuc = 0, pagosOtros = 0, aplazables = 0;
      const calcImp = (p, valor, esSuc, reg) => {
        const g = P().grupoSucesion(E, dif, p), fam = g <= 2;
        return { g, r: Imp().sucesion(E, { valor, grupo: g, edad: P().edad(E, p), previo: p.patri || 0, region: reg || region, anio: y,
          vivienda: esSuc && fam ? vivVal : 0, empresa: esSuc && fam ? empFam : 0 }) };
      };
      for (const s of Object.values(shares)) {
        const p = E.personas[s.id], esSuc = s.id === sucesor.id;
        const valor = s.bruto + (esSuc ? seguro : 0);
        const { g, r } = calcImp(p, valor, esSuc);
        const don = lineas.length ? (() => { const l = lineas.find(x => x.vivos.includes(s.id)); return l ? donadoDe(l) / l.vivos.length : 0; })() : 0;
        const h = { id: p.id, nombre: P().nombre(p), sexo: p.sexo, edad: P().edad(E, p), menor: !P().esMayor(E, p), parentesco: P().parentesco(E, dif, p),
          grupo: g, rol: esSuc ? 'sucesor' : (s.partes.legitima ? 'legitimario' : 'heredero'), partes: s.partes, donado: don,
          bruto: valor, aCobrar: valor, impuesto: r.cuota, neto: valor - r.cuota, tipo: valor > 0 ? r.cuota / valor : 0, bonif: r.bonif, reduccion: r.reduccion, coef: r.coef, detalle: r.detalle };
        if (esSuc) taxSuc = r.cuota; else { taxOtros += r.cuota; pagosOtros += valor; aplazables += valor - r.cuota; }
        herederos.push(h);
      }
      herederos.sort((a, b) => (a.rol === 'sucesor' ? -1 : 0) - (b.rol === 'sucesor' ? -1 : 0) || b.bruto - a.bruto);
      let taxUsuf = 0;
      if (usuf) { const p = E.personas[usuf.id]; const { r } = calcImp(p, usuf.valor, false); taxUsuf = r.cuota; usuf.impuesto = r.cuota; usuf.bonif = r.bonif; }
      plan.herederos = herederos; plan.usufructo = usuf;

      /* 6. Costes y liquidez */
      const notario = P().vivos(E).some(p => p.rama === 'casa' && p.oficio && p.oficio.id === 'notario');
      const gastos = N * (y < 1900 ? .02 : .012) * (notario ? .4 : 1);
      plan.gastos = gastos;
      plan.impuestos = taxSuc + taxOtros + taxUsuf;
      const disponible = efectivo + cartera + seguro;
      const necesaria = pagosOtros + taxSuc + taxUsuf + gastos;
      const necesariaAplazada = taxSuc + taxOtros + taxUsuf + gastos;
      plan.liquidez = { disponible, necesaria, necesariaAplazada, falta: Math.max(0, necesaria - disponible), faltaAplazada: Math.max(0, necesariaAplazada - disponible), aplazable: aplazables };
      plan.pagosOtros = pagosOtros;
      plan.tipoEfectivo = N > 0 ? plan.impuestos / N : 0;
      if (empFam > 0 && y >= C.Impuestos.ANIO_EMPRESA) plan.ahorroEmpresa = empFam * .95;

      /* 7. Título nobiliario, que sigue su propio orden */
      const t = E.casa.titulo;
      if (t && t.poseedor === difId) {
        const hacia = C.Titulos.sucesor(E, dif, y);
        plan.titulo = { nombre: C.Titulos.etiqueta(E), hacia: hacia ? hacia.id : null, haciaNombre: hacia ? P().nombre(hacia) : null, conflicto: !!hacia && hacia.id !== sucesor.id };
        if (plan.titulo.conflicto) plan.avisos.push(`El título irá a ${plan.titulo.haciaNombre}, por orden de sucesión, aunque la casa la herede ${P().nombre(sucesor)}.`);
        if (!hacia) plan.avisos.push('El título quedaría vacante: no hay a quién le corresponda.');
      }

      /* 8. Riesgos: pleitos y tutela */
      const nl = Math.max(1, lineas.length), igual = N / nl;
      for (const l of lineas) {
        for (const id of l.vivos) {
          if (id === sucesor.id) continue;
          const p = E.personas[id], sh = shares[id] ? shares[id].bruto : 0;
          let pr = .03 + .25 * Math.max(0, 1 - sh * l.vivos.length / (igual * l.w || 1));
          if (p.rasgos.includes('ambicioso')) pr += .04;
          if (p.rasgos.includes('avaro')) pr += .04;
          if (!hayTest) pr += .02;
          if (y < 1978 && p.sexo === 'H' && sucesor.sexo === 'M') pr += .05;
          if (E.casa.protocolo) pr -= .04;
          if (der.pactos && E.casa.pacto && E.casa.pacto.heredero === sucesor.id) pr = 0;
          pr = U.clamp(pr, 0, .5);
          if (pr >= .05) plan.riesgos.push({ tipo: 'pleito', id, nombre: P().nombre(p), prob: pr });
        }
      }
      if (plan.sucesor.menor) plan.avisos.push(`${P().nombre(sucesor)} es menor de edad: la casa estará bajo tutela hasta que cumpla ${P().mayoria(y)} años.`);
      if (plan.liquidez.falta > 0) plan.avisos.push(`Faltan ${U.din(plan.liquidez.falta)} de liquidez: habría que vender patrimonio o aplazar las legítimas.`);
      plan.alternativas = D().regiones.map(r => {
        let tot = 0;
        for (const h of herederos) { const p = E.personas[h.id]; tot += calcImp(p, h.bruto, h.rol === 'sucesor', r.id).r.cuota; }
        if (usuf) tot += calcImp(E.personas[usuf.id], usuf.valor, false, r.id).r.cuota;
        return { region: r.id, nombre: r.n, impuestos: tot };
      }).sort((a, b) => a.impuestos - b.impuestos);
      return plan;
    },

    /* ══ Aplicar la herencia ══ */
    abrir(E, difunto) {
      // si aún hay una sucesión anterior pendiente de pagar, se resuelve por la vía rápida
      for (const d of E.pendientes.slice()) if (d.clave === 'sucesion_pago') Dec().resolver(E, d.id, 0);
      const plan = Sucesion.calcular(E, difunto.id);
      if (plan.extincion) { Sucesion.extinguir(E, difunto, plan); return plan; }
      const suc = E.personas[plan.sucesor.id];
      /* La casa pasa al sucesor desde este momento */
      E.casa.linaje.push(difunto.id);
      E.casa.jefe = suc.id; E.casa.generacion += 1;
      suc.rama = 'casa';
      const viuda = P().conyugeAny(E, difunto);
      if (viuda && viuda.vivo) viuda.rama = 'casa';
      const sc = P().conyuge(E, suc); if (sc) sc.rama = 'casa';
      for (const h of P().hijos(E, suc)) h.rama = 'casa';
      E.casa.testamento = { sucesor: null, modelo: 'mejora', otorgado: null };
      E.casa.pacto = null;
      E.casa.heredado = { anio: E.anio, de: difunto.id };
      if (E.casa.mayorazgo && E.anio >= 1841) E.casa.mayorazgo = null;
      if (plan.sucesor.menor) {
        const tutor = viuda && viuda.vivo && viuda.id !== suc.id ? viuda : P().vivos(E).filter(p => p.rama === 'casa' && p.id !== suc.id && P().esMayor(E, p))[0];
        E.casa.tutela = { tutor: tutor ? tutor.id : null, hasta: suc.nac + P().mayoria(E.anio) };
        E.casa.pts = E.casa.ptsMax = 2;
      }
      Efx().log(E, `Muere ${plan.difunto.nombre}, a los ${plan.difunto.edad} años. ${plan.sucesor.esDescendiente || plan.sucesor.porTestamento ? 'Hereda la casa' : 'La casa pasa a'} ${P().nombre(suc, true)}.`, 'hito', { p: difunto.id });
      if (plan.liquidez.falta > 0 && plan.pagosOtros > 0) {
        Dec().crear(E, 'sucesion_pago', { plan });
      } else {
        Sucesion.ejecutar(E, plan, 'inmediato');
      }
      return plan;
    },
    /* Última fase: mueve el dinero, aplica los efectos y reparte la herencia */
    ejecutar(E, plan, modo) {
      const dif = E.personas[plan.difunto.id], suc = E.personas[plan.sucesor.id];
      if (plan.insolvente) {
        Pat().ruina(E);
        Efx().log(E, 'La herencia está llena de deudas: los acreedores se lo quedan todo y solo queda el apellido.', 'mal');
        E.casa.ultimaHerencia = plan; Sucesion.avisoHerencia(E, plan);
        return 'insolvente';
      }
      if (plan.seguro) { Efx().cash(E, plan.seguro); E.casa.seguro = null; }
      if (plan.gastos > 0) Efx().gasto(E, 'Gastos de la herencia', plan.gastos);
      let imp = 0;
      for (const h of plan.herederos) {
        const p = E.personas[h.id]; if (!p) continue;
        if (h.rol === 'sucesor') { Efx().gasto(E, 'Impuesto de sucesiones', h.impuesto); imp += h.impuesto; continue; }
        if (modo === 'aplazado') {
          Efx().gasto(E, 'Impuesto de sucesiones de los hermanos', h.impuesto); imp += h.impuesto;
          Pat().anadirDeuda(E, { tipo: 'legitimas', acreedor: p.id, principal: h.neto, plazo: 5, tasa: Math.max(.01, U.serie('tipoReal', E.anio) + .005), n: 'Legítima de ' + h.nombre });
        } else {
          Efx().cash(E, -h.aCobrar);
          p.patri = (p.patri || 0) + h.neto; imp += h.impuesto;
        }
        p.donado = 0;
      }
      if (plan.usufructo) {
        Efx().gasto(E, 'Impuesto del usufructo del cónyuge', plan.usufructo.impuesto); imp += plan.usufructo.impuesto;
        E.usufructos.push({ id: U.id('u'), titular: plan.usufructo.id, fraccion: plan.usufructo.fraccion, desde: E.anio });
      }
      if (E.informe) E.informe.impuestos += imp;
      suc.donado = 0;
      /* empresa familiar: compromiso de mantenerla diez años */
      if (plan.ahorroEmpresa) for (const em of E.empresas) if (em.part >= .2 && em.director !== 'gerente') em.mantener = { hasta: E.anio + 10, ahorro: plan.ahorroEmpresa * (em.valor * em.part) / Math.max(1, plan.masa.empresas) * .3 };
      if (plan.titulo) C.Titulos.sucede(E, dif);
      /* el dinero que falte se obtiene vendiendo cartera, pidiendo crédito o malvendiendo bienes */
      Pat().cubrirDeficit(E);
      /* pleitos */
      for (const r of plan.riesgos) {
        if (E.pendientes.some(d => d.clave === 'pleito_herencia')) break;
        if (U.chance(r.prob)) Dec().crear(E, 'pleito_herencia', { id: r.id, cuantia: Math.max(.04 * plan.masa.neto, .5 * RHO) });
      }
      Efx().log(E, `Se reparte la herencia: ${U.din(plan.masa.neto)} de caudal, ${U.din(imp)} de impuestos${plan.region ? ' (' + D().region(plan.region).n + ')' : ''}${plan.pagosOtros > 0 ? `, ${U.din(plan.pagosOtros)} para los demás herederos${modo === 'aplazado' ? ' (aplazados a cinco años)' : ''}` : ''}.`, 'din');
      E.casa.ultimaHerencia = plan;
      Sucesion.avisoHerencia(E, plan);
      C.Familia.limpiar(E);
      return 'ok';
    },
    avisoHerencia(E, plan) { E.ui.herencia = plan.anio; C.Bus.emit('herencia', plan); },
    extinguir(E, difunto, plan) {
      E.casa.extinta = true; E.casa.linaje.push(difunto.id);
      E.meta.fin = { tipo: 'extincion', anio: E.anio, motivo: 'La casa se queda sin herederos.' };
      Efx().log(E, `Muere ${plan.difunto.nombre} sin nadie que herede. La casa se extingue y sus bienes pasan al Estado.`, 'mal');
      C.Bus.emit('fin', E.meta.fin);
    },

    /* ── Muertes ── */
    alMorir(E, p) {
      if (E.usufructos.length) E.usufructos = E.usufructos.filter(u => u.titular !== p.id);
      if (E.meta.fin || E.casa.extinta) return;
      if (p.id === E.casa.jefe) { Sucesion.abrir(E, p); return; }
      Sucesion.legarPatri(E, p);
    },
    /* Los ahorros personales de un miembro de la familia pasan a sus herederos */
    legarPatri(E, p) {
      const cant = p.patri || 0; if (cant <= 0.01) return;
      p.patri = 0;
      const hijos = P().hijos(E, p).filter(h => h.vivo);
      let her = [];
      if (hijos.length) her = hijos;
      else { const c = P().conyuge(E, p); if (c) her = [c]; else { const padres = P().padres(E, p).filter(x => x.vivo); if (padres.length) her = padres; else { const hs = P().hermanos(E, p).filter(x => x.vivo); if (hs.length) her = hs; } } }
      if (!her.length) { if (p.rama === 'casa' && p.id !== E.casa.jefe) Efx().cash(E, cant); return; }
      const parte = cant / her.length;
      for (const h of her) {
        const g = P().grupoSucesion(E, p, h);
        const r = Imp().sucesion(E, { valor: parte, grupo: g, edad: P().edad(E, h), previo: h.patri || 0, region: h.region || E.casa.region, anio: E.anio });
        h.patri = (h.patri || 0) + parte - r.cuota;
      }
    },

    turno(E) {
      const t = E.casa.tutela, J = P().jefe(E);
      if (t && J && P().esMayor(E, J)) {
        delete E.casa.tutela; E.casa.ptsMax = 4; E.casa.pts = 4;
        Efx().log(E, `${P().nombre(J)} alcanza la mayoría de edad y toma las riendas de la casa.`, 'hito');
      }
      E.usufructos = E.usufructos.filter(u => { const p = E.personas[u.titular]; return p && p.vivo; });
    }
  };
  C.Sucesion = Sucesion;
  C.Tiempo.registrar('sucesion', Sucesion, 25);

  /* ══ Decisiones propias de la sucesión ══ */
  Dec().definir('sucesion_pago', {
    icono: '⚖', tipo: 'sucesion',
    titulo: (E, c) => 'Herencia de ' + c.plan.difunto.nombre,
    texto: (E, c) => `La caja no alcanza para pagar a los demás herederos y a Hacienda: faltan ${U.din(c.plan.liquidez.falta)}. Puedes pagarlo todo ya, vendiendo lo necesario, o aplazar las legítimas cinco años, con interés.`,
    opciones: (E, c) => [
      { t: 'Pagar ahora, vendiendo lo que haga falta', d: 'Los hermanos cobran ya; si no hay liquidez se malvende patrimonio.', auto: false,
        f: (E2, c2) => { Sucesion.ejecutar(E2, c2.plan, 'inmediato'); return 'Se paga la herencia.'; } },
      { t: 'Aplazar las legítimas a cinco años', d: 'Solo se pagan ahora los impuestos y los gastos; a los herederos se les debe su parte, con interés.', auto: true,
        ok: (E2, c2) => E2.anio >= 1830 && c2.plan.liquidez.aplazable > 0 ? true : 'No hay nada que aplazar',
        f: (E2, c2) => { Sucesion.ejecutar(E2, c2.plan, 'aplazado'); return 'Las legítimas quedan aplazadas.'; } }
    ]
  });
  Dec().definir('pleito_herencia', {
    icono: '⚔', tipo: 'sucesion',
    titulo: (E, c) => 'Pleito por la herencia',
    texto: (E, c) => { const p = E.personas[c.id]; return `${p ? P().nombre(p) : 'Un heredero'} no acepta el reparto y amenaza con llevar la herencia a los tribunales. Un pleito entre hermanos suele alargarse años, cuesta una fortuna y deja heridas que no cierran. Se reclaman unos ${U.din(c.cuantia)}.`; },
    opciones: (E, c) => [
      { t: 'Llegar a un acuerdo', d: 'Pagas la cantidad reclamada, pero se acaba el conflicto.', auto: true,
        f: (E2, c2) => { const x = c2.cuantia * .6; Efx().gasto(E2, 'Acuerdo en el pleito hereditario', x); const p = E2.personas[c2.id]; if (p) p.patri = (p.patri || 0) + x; Pat().cubrirDeficit(E2); return `Pagas ${U.din(x)} y la familia hace las paces.`; } },
      { t: 'Ir a juicio', d: 'Puedes ganar y no pagar nada, o perder y pagar el doble con costas.',
        f: (E2, c2) => {
          if (U.chance(.55)) { Efx().gasto(E2, 'Costas del pleito', c2.cuantia * .08); Efx().prestigio(E2, -1); Pat().cubrirDeficit(E2); return 'Ganas el pleito, pero las costas y el escándalo cuestan dinero y prestigio.'; }
          const x = c2.cuantia * 1.2; Efx().gasto(E2, 'Sentencia y costas del pleito', x); Efx().prestigio(E2, -3); const p = E2.personas[c2.id]; if (p) p.patri = (p.patri || 0) + x * .7; Pat().cubrirDeficit(E2);
          return `Pierdes el pleito: ${U.din(x)} entre sentencia y costas, y la fama de familia dividida.`; } }
    ]
  });

  /* ══ Gestiones ══ */
  const A = C.Acciones;
  const pct = x => U.pct(x, 0);

  A.registrar({
    id: 'testamento', nombre: 'Hacer testamento', icono: '📜', grupo: 'sucesion', costo: 1,
    desc: 'Decide quién hereda la casa y cuánto se le favorece. Sin testamento, el patrimonio se reparte a partes iguales y la ley elige al sucesor.',
    disponible(E) { return Sucesion.candidatos(E).length ? true : 'No tienes a nadie a quien nombrar'; },
    campos(E, a) {
      const J = P().jefe(E), cs = Sucesion.candidatos(E);
      const suc = a.sucesor && cs.find(c => c.id === a.sucesor) ? a.sucesor : (Sucesion.sucesorPrevisto(E) || cs[0] || {}).id;
      const campos = [{ id: 'sucesor', tipo: 'tarjetas', etiqueta: 'Sucesor', def: suc, opciones: cs.map(p => {
        const pl = Sucesion.calcular(E, J.id, { testamento: { sucesor: p.id, modelo: a.modelo || 'mejora', otorgado: E.anio } });
        const h = pl.herederos && pl.herederos.find(x => x.id === p.id);
        return { v: p.id, ic: p.sexo === 'M' ? '👩' : '👨', t: P().nombre(p), d: `${P().parentesco(E, J, p)} · ${P().edad(E, p)} años · talento ${p.talento}${h ? ' · recibiría ' + pct(h.bruto / Math.max(1, pl.masa.neto)) : ''}` };
      }) }];
      const sucP = E.personas[suc];
      const lineas = Sucesion.lineas(E, J).length;
      if (lineas) {
        campos.push({ id: 'modelo', tipo: 'tarjetas', etiqueta: 'Cuánto se le favorece', def: a.modelo || 'mejora', opciones: Object.keys(NOMBRES_MODELO).map(k => {
          const pl = sucP ? Sucesion.calcular(E, J.id, { testamento: { sucesor: suc, modelo: k, otorgado: E.anio } }) : null;
          const h = pl && pl.herederos && pl.herederos.find(x => x.id === suc);
          const otros = pl && pl.herederos ? pl.herederos.filter(x => x.id !== suc && x.rol !== 'sucesor') : [];
          return { v: k, ic: k === 'igualitario' ? '⚖' : k === 'mejora' ? '➕' : '👑', t: NOMBRES_MODELO[k],
            d: h ? `El sucesor se queda con ${pct(h.bruto / Math.max(1, pl.masa.neto))}${otros.length ? '; cada uno de los otros ' + pct(U.prom(otros.map(o => o.bruto)) / Math.max(1, pl.masa.neto)) : ''}. Pleitos: ${pct(Math.min(.9, U.suma(pl.riesgos.map(r => r.prob))))}.` : '' };
        }) });
      }
      return campos;
    },
    previa(E, a) {
      const J = P().jefe(E), suc = a.sucesor; if (!suc) return '';
      const pl = Sucesion.calcular(E, J.id, { testamento: { sucesor: suc, modelo: a.modelo || 'mejora', otorgado: E.anio } });
      if (pl.extincion) return '';
      return `<p>Impuestos si murieras hoy: <b>${U.din(pl.impuestos)}</b> (${U.pct(pl.tipoEfectivo, 1)}). Liquidez que faltaría: <b>${U.din(pl.liquidez.falta)}</b>.</p>`;
    },
    ejecutar(E, a) {
      const s = E.personas[a.sucesor]; if (!s || !s.vivo) return { ok: false, msg: 'Elige a quién nombras sucesor' };
      Efx().gasto(E, 'Notario (testamento)', .004 * RHO);
      E.casa.testamento = { sucesor: s.id, modelo: Sucesion.lineas(E, P().jefe(E)).length ? (a.modelo || 'mejora') : 'mejora', otorgado: E.anio };
      return { ok: true, msg: `Dejas dicho que ${P().nombre(s)} heredará la casa.` };
    }
  });

  A.registrar({
    id: 'simulador', nombre: 'Si murieras hoy…', icono: '🔮', grupo: 'sucesion', costo: 0,
    desc: 'Calcula, con tu testamento actual, cómo se repartiría tu herencia hoy: impuestos, pagos a los hermanos y liquidez necesaria.',
    ejecutar(E) { E.ui.verSimulador = E.anio; return { ok: true, msg: '' }; }
  });

  A.registrar({
    id: 'donar', nombre: 'Donar en vida a un hijo', icono: '🎁', grupo: 'sucesion', costo: 1,
    desc: 'Entregar dinero a un descendiente mientras vives. Paga impuesto de donaciones (que algunas comunidades bonifican casi del todo) y se descuenta luego de su parte de la herencia.',
    disponible(E) { return P().hijos(E, P().jefe(E)).length ? true : 'No tienes hijos vivos'; },
    campos(E, a) {
      const J = P().jefe(E), hs = P().hijos(E, J);
      const liq = Math.max(1, Math.round(Pat().liquidez(E) * .9));
      return [{ id: 'persona', tipo: 'select', etiqueta: '¿A quién?', opciones: hs.map(h => ({ v: h.id, t: `${P().nombre(h)} (${P().edad(E, h)} años)` })) },
        { id: 'monto', tipo: 'rango', etiqueta: 'Cantidad', min: 0, max: liq, paso: Math.max(100, Math.round(liq / 60)), def: Math.round(liq / 10), fmt: 'din' }];
    },
    previa(E, a) {
      const p = E.personas[a.persona]; if (!p || !(+a.monto > 0)) return '';
      const r = Imp().sucesion(E, { valor: +a.monto, grupo: P().grupoSucesion(E, P().jefe(E), p), edad: P().edad(E, p), previo: p.patri || 0, region: E.casa.region, donacion: true });
      return `<p>Impuesto de donaciones en ${D().region(E.casa.region).n}: <b>${U.din(r.cuota)}</b> (${U.pct(r.tipo, 1)}). Lo paga el que recibe.</p>`;
    },
    ejecutar(E, a) {
      const p = E.personas[a.persona], m = +a.monto || 0; if (!p || m <= 0) return { ok: false, msg: 'Elige a quién y cuánto' };
      if (!Pat().sacar(E, m)) return { ok: false, msg: 'No tienes liquidez' };
      const r = Imp().sucesion(E, { valor: m, grupo: P().grupoSucesion(E, P().jefe(E), p), edad: P().edad(E, p), previo: p.patri || 0, region: E.casa.region, donacion: true });
      Efx().cash(E, -m);
      p.patri = (p.patri || 0) + m - r.cuota; p.donado = (p.donado || 0) + m;
      return { ok: true, msg: `Das ${U.din(m)} a ${P().nombre(p)}; él paga ${U.din(r.cuota)} de impuesto. Se descontará de su parte en la herencia.` };
    }
  });

  A.registrar({
    id: 'apartar', nombre: 'Pactar con un hijo su renuncia a la legítima', icono: '🤝', grupo: 'sucesion', costo: 1,
    desc: 'En el derecho foral se permite pactar con un hijo que, a cambio de una cantidad hoy, renuncie a su herencia. Evita pleitos y fragmentaciones. En el Código Civil común está prohibido.',
    disponible(E) {
      if (!Sucesion.derecho(E).pactos) return 'Tu derecho civil no permite pactos sobre la herencia futura';
      return P().hijos(E, P().jefe(E)).some(h => P().esMayor(E, h) && !h.apartado) ? true : 'No tienes hijos mayores sin pactar';
    },
    campos(E, a) {
      const J = P().jefe(E), hs = P().hijos(E, J).filter(h => P().esMayor(E, h) && !h.apartado);
      const h = E.personas[a.persona] || hs[0];
      let esperado = 0;
      if (h) { const pl = Sucesion.calcular(E, J.id); const x = pl.herederos && pl.herederos.find(y => y.id === h.id); esperado = x ? x.bruto : 0; }
      return [{ id: 'persona', tipo: 'select', etiqueta: '¿Con quién?', opciones: hs.map(x => ({ v: x.id, t: `${P().nombre(x)} (${P().edad(E, x)} años)` })) },
        { id: 'monto', tipo: 'rango', etiqueta: `Cantidad (hoy le correspondería ≈ ${U.din(esperado)})`, min: 0, max: Math.max(1, Math.round(Math.max(esperado * 1.5, Pat().liquidez(E) * .3))), paso: Math.max(100, Math.round(esperado / 40)), def: Math.round(esperado * .8), fmt: 'din' }];
    },
    ejecutar(E, a) {
      const J = P().jefe(E), h = E.personas[a.persona], m = +a.monto || 0; if (!h || m <= 0) return { ok: false, msg: 'Elige a quién y cuánto' };
      const pl = Sucesion.calcular(E, J.id), x = pl.herederos && pl.herederos.find(y => y.id === h.id);
      if (x && x.rol === 'sucesor') return { ok: false, msg: 'No puedes apartar a tu sucesor' };
      const esperado = x ? x.bruto : 0;
      if (m < esperado * .7) return { ok: false, msg: `${P().nombre(h)} no acepta por tan poco: pide al menos ${U.din(esperado * .7)}.` };
      if (!Pat().sacar(E, m)) return { ok: false, msg: 'No tienes liquidez' };
      const r = Imp().sucesion(E, { valor: m, grupo: P().grupoSucesion(E, J, h), edad: P().edad(E, h), previo: h.patri || 0, region: E.casa.region, donacion: true });
      Efx().cash(E, -m);
      h.patri = (h.patri || 0) + m - r.cuota; h.apartado = true; h.donado = 0;
      return { ok: true, msg: `${P().nombre(h)} renuncia a su legítima a cambio de ${U.din(m)}.` };
    }
  });

  A.registrar({
    id: 'protocolo', nombre: 'Protocolo familiar', icono: '📘', grupo: 'sucesion', costo: 1,
    desc: 'Un pacto escrito de la familia sobre quién dirige las empresas, cómo se reparte y qué se hace en los conflictos. Reduce los pleitos entre herederos.',
    disponible(E) { return E.anio < 1985 ? 'El protocolo familiar es una figura moderna (desde los años noventa)' : E.casa.protocolo ? 'Ya tenéis un protocolo familiar' : true; },
    ejecutar(E) {
      const x = .4 * RHO + .002 * Pat().valorEmpresas(E);
      if (!Pat().sacar(E, x)) return { ok: false, msg: 'No tienes liquidez' };
      Efx().gasto(E, 'Protocolo familiar', x);
      E.casa.protocolo = { anio: E.anio };
      return { ok: true, msg: 'La familia firma su protocolo.' };
    }
  });

  A.registrar({
    id: 'seguro', nombre: 'Seguro de vida', icono: '🛡', grupo: 'sucesion', costo: 1,
    desc: 'Un capital que cobrará tu sucesor al morir tú, fuera de la herencia: el mejor remedio contra la falta de liquidez.',
    disponible(E) { return E.anio < 1880 ? 'Los seguros de vida llegaron a España hacia 1880' : true; },
    campos(E, a) {
      const J = P().jefe(E), e = P().edad(E, J);
      const prima = suma => suma * (.004 + Math.max(0, e - 30) * .0006);
      return [{ id: 'suma', tipo: 'rango', etiqueta: `Capital asegurado (prima anual ≈ ${U.din(prima(+a.suma || 5 * RHO))})`, min: 0, max: Math.round(60 * RHO), paso: Math.round(.5 * RHO), def: E.casa.seguro ? E.casa.seguro.suma : Math.round(5 * RHO), fmt: 'din' }];
    },
    ejecutar(E, a) {
      const J = P().jefe(E), e = P().edad(E, J), suma = +a.suma || 0;
      if (suma <= 0) { E.casa.seguro = null; return { ok: true, msg: 'Cancelas el seguro.' }; }
      E.casa.seguro = { suma, prima: suma * (.004 + Math.max(0, e - 30) * .0006), desde: E.anio };
      return { ok: true, msg: `Contratas un seguro de ${U.din(suma)} (prima ${U.din(E.casa.seguro.prima)} al año).` };
    }
  });
})(window.ESPANA);
