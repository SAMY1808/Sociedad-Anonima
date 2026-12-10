/* Efectos: lo único que deberían tocar los sistemas para mover dinero, prestigio o crónica,
   así el informe del año, la crónica y los límites quedan siempre al día. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U;
  const Efx = {
    /* Una línea de la crónica de la casa. tipo: bien | mal | fam | hito | din | neu */
    log(E, texto, tipo, extra) {
      const e = Object.assign({ a: E.anio, t: texto, k: tipo || 'neu' }, extra || {});
      E.cronica.push(e);
      if (E.cronica.length > 2600) E.cronica.splice(0, 600);
      if (E.informe && E.informe.anio === E.anio) E.informe.sucesos.push({ t: texto, k: e.k });
      return e;
    },
    /* Ingreso o gasto «corriente»: quedan en el informe del año. */
    /* noTributa: no entra en la base del impuesto sobre la renta (p. ej. dividendos, que se gravan aparte) */
    ingreso(E, concepto, x, noTributa) {
      if (!(x > 0)) return 0;
      E.efectivo += x;
      if (E.informe) {
        E.informe.ingresos[concepto] = (E.informe.ingresos[concepto] || 0) + x;
        if (!noTributa) E.informe.base = (E.informe.base || 0) + x;
      }
      return x;
    },
    /* deducible: se resta de la base del impuesto (intereses, mantenimiento de lo que da renta) */
    gasto(E, concepto, x, deducible) {
      if (!(x > 0)) return 0;
      E.efectivo -= x;
      if (E.informe) {
        E.informe.gastos[concepto] = (E.informe.gastos[concepto] || 0) + x;
        if (deducible) E.informe.deducible = (E.informe.deducible || 0) + x;
      }
      return x;
    },
    /* Renta que tributa sin haber entrado en caja (beneficio retenido en un negocio propio) */
    sujeto(E, x) { if (E.informe && x > 0) E.informe.base = (E.informe.base || 0) + x; },
    /* Choque temporal de rentabilidad en un sector (se va disipando) */
    shockSector(E, sector, d) { const m = E.mundo.shocks = E.mundo.shocks || {}; m[sector] = (m[sector] || 0) + d; },
    /* Movimiento de capital (compra, venta, premio): no es renta del año. */
    cash(E, d) { E.efectivo += d; return d; },
    prestigio(E, d) { const a = E.casa.prestigio; E.casa.prestigio = U.clamp(a + d, 0, 100); return E.casa.prestigio - a; },
    influencia(E, d) { const a = E.casa.influencia; E.casa.influencia = U.clamp(a + d, 0, 100); return E.casa.influencia - a; },
    marca(E, k, v) { E.casa.marcas[k] = v === undefined ? true : v; },
    tiene(E, k) { return !!E.casa.marcas[k]; },
    /* Choque de mercado: multiplica los índices de precios (p. ej. {tierra:.8, inmueble:.7, bolsa:.5}). */
    shock(E, o) {
      for (const k of Object.keys(o)) if (E.mundo.idx[k] != null) E.mundo.idx[k] = U.clamp(E.mundo.idx[k] * o[k], 0.2, 5);
    },
    ciclo(E, d) { E.mundo.ciclo = U.clamp(E.mundo.ciclo + d, -1, 1); },
    /* Cambio de salud de una persona (puede matar si cae a cero: lo resuelve el sistema de personas). */
    salud(E, p, d) { if (p) p.salud = U.clamp(p.salud + d, 0, 100); },
    texto(E, p) { return p ? C.Personas.nombre(p) : 'alguien'; }
  };
  C.Efx = Efx;
})(window.ESPANA);
