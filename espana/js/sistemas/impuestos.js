/* Impuestos: renta, IBI, patrimonio, sociedades, plusvalías y, sobre todo, sucesiones y donaciones.
   Las tarifas están estilizadas a partir de las reales (Ley 29/1987 para sucesiones) con fines de juego; no son asesoría fiscal.
   Antes de 1987 los tipos eran mucho más bajos y se escalan con la serie «sucBase». */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Efx = () => C.Efx;
  const RHO = U.RHO;
  /* Cuándo entran las reducciones por empresa familiar (estilizado): exención en Patrimonio con la ley de 1991 y reducción del 95 % en Sucesiones con las reformas de 1996-97. */
  const ANIO_EMPRESA_PAT = 1991, ANIO_EMPRESA = 1997;

  /* Tarifa progresiva de sucesiones y donaciones en rentas medias (ρ): [límite superior, tipo marginal] */
  const TARIFA = [[.242, .0765], [.484, .085], [.726, .0935], [.969, .102], [1.21, .1105], [1.453, .119], [1.696, .1275], [1.94, .136],
    [2.18, .1445], [2.42, .153], [3.63, .1615], [4.84, .187], [7.27, .2125], [9.69, .255], [12.08, .2975], [24.17, .34], [Infinity, .365]];
  const cuotaTarifa = x => {
    let t = 0, prev = 0;
    for (const [lim, r] of TARIFA) { if (x > prev) t += (Math.min(x, lim) - prev) * r; prev = lim; if (x <= lim) break; }
    return t;
  };
  /* Coeficientes multiplicadores por patrimonio previo del heredero y grupo de parentesco */
  const COEF = [[1, 1.05, 1.1, 1.2], [1.5882, 1.6676, 1.7471, 1.9059], [2, 2.1, 2.2, 2.4]];
  /* Impuesto sobre el patrimonio: [tope en ρ sobre el mínimo exento, tipo] */
  const TAR_PAT = [[5, .002], [20, .003], [60, .005], [160, .009], [400, .015], [900, .02], [Infinity, .025]];
  const TAR_SOL = [[90, 0], [150, .017], [300, .021], [Infinity, .035]];     // Impuesto de solidaridad de las grandes fortunas (desde 2022): 3 M€ exentos
  const IBI = [[1800, .009], [1900, .007], [1960, .004], [1990, .0035], [2025, .0035]];

  const Impuestos = {
    cuotaTarifa,
    tipoAhorro: y => y < 1978 ? 0 : y < 2007 ? .15 : y < 2013 ? .19 : .21,
    nombreRenta: y => y < 1845 ? 'Diezmos y contribuciones' : y < 1932 ? 'Contribución y utilidades' : y < 1978 ? 'Impuesto sobre las rentas' : 'IRPF',
    /* Cuota del impuesto sobre la renta sobre una base (unidades) */
    irpf(E, base) {
      const x = base / RHO; if (x <= 0) return 0;
      const y = E.anio, t0 = U.serie('irpf0', y), k = U.serie('irpfK', y), mx = U.serie('irpfMax', y);
      let t = Math.min(mx, Math.max(0, t0 + k * Math.log2(Math.max(x, .001))));
      if (x < .4) t *= x / .4;
      return base * t;
    },
    ibiTipo: y => U.interp(IBI, y),
    /* Impuesto sobre transmisiones (lo paga el comprador) */
    itp(E, precio, sub) {
      const s = typeof sub === 'string' ? D().sub(sub) : sub;
      if (s && s.tipo === 'arte') return 0;
      const y = E.anio;
      return precio * (y < 1900 ? .04 : y < 1986 ? .06 : .07);
    },
    /* Ganancia nominal de una venta, comparada con lo que costó (moneda corriente de cada año) */
    gananciaNominal(E, compra, precio) {
      if (!compra) return 0;
      const f = U.interp(D().econ.ING, compra.anio, true) / U.interp(D().econ.ING, E.anio, true);
      return Math.max(0, precio - compra.precio * f);
    },
    plusvalia(E, compra, precio, exenta) {
      if (exenta || E.anio < 1979) return 0;
      return Impuestos.gananciaNominal(E, compra, precio) * Impuestos.tipoAhorro(E.anio);
    },
    sociedades: y => U.serie('is', y),
    /* Impuesto sobre el patrimonio y, desde 2022, impuesto de solidaridad de las grandes fortunas */
    patrimonio(E, neto, o) {
      o = o || {};
      const y = E.anio, region = o.region || E.casa.region;
      let total = 0, pat = 0, sol = 0;
      if (y >= 1978 && !(y >= 2008 && y <= 2010)) {
        const exento = y < 1991 ? 12 : y < 2011 ? 5 : 21;
        const vivienda = Math.min(o.vivienda || 0, y < 1991 ? 20 * RHO : 9 * RHO);
        const empresa = y >= ANIO_EMPRESA_PAT ? (o.empresa || 0) * .95 : 0;
        let base = Math.max(0, neto - vivienda - empresa) / RHO - exento;
        if (base > 0) {
          let prev = 0, t = 0;
          for (const [lim, r] of TAR_PAT) { if (base > prev) t += (Math.min(base, lim) - prev) * r; prev = lim; if (base <= lim) break; }
          pat = t * RHO * (1 - D().bonifPat(region, y));
        }
      }
      if (y >= 2022) {
        const base = Math.max(0, neto - Math.min(o.vivienda || 0, 9 * RHO) - (o.empresa || 0) * .95) / RHO;
        if (base > 90) {
          let prev = 0, t = 0;
          for (const [lim, r] of TAR_SOL) { if (base > prev) t += (Math.min(base, lim) - prev) * r; prev = lim; if (base <= lim) break; }
          sol = Math.max(0, t * RHO - pat);
        }
      }
      total = pat + sol;
      return { total, pat, sol };
    },

    /* Impuesto de sucesiones o de donaciones de un heredero.
       o = { valor, grupo (1-4), edad, previo (patrimonio previo), region, anio, vivienda, empresa, donacion } */
    sucesion(E, o) {
      const y = o.anio || E.anio;
      const fam = o.grupo <= 2;
      let red = 0;
      const detalle = [];
      if (y >= 1987) {
        if (fam) {
          const parent = o.grupo === 1 ? (.483 + Math.min(.1208 * Math.max(0, 21 - (o.edad || 30)), .967)) * RHO : .483 * RHO;
          red += parent; detalle.push(['Reducción por parentesco', parent]);
        }
        if (y >= ANIO_EMPRESA && fam && o.vivienda) { const v = Math.min(o.vivienda * .95, 3.715 * RHO); red += v; detalle.push(['Vivienda habitual (95 %)', v]); }
        if (y >= ANIO_EMPRESA && o.empresa && fam) { const v = o.empresa * .95; red += v; detalle.push(['Empresa familiar (95 %)', v]); }
      } else if (fam) { red = .2 * RHO; detalle.push(['Mínimo exento', red]); }
      const bl = Math.max(0, o.valor - red);
      const k = U.serie('sucBase', y) / .0765;
      const intima = cuotaTarifa(bl / RHO) * RHO * k;
      const prev = (o.previo || 0) / RHO;
      const tramo = prev <= 12.2 ? 0 : prev <= 60.8 ? 1 : prev <= 121.8 ? 2 : 3;
      const fila = o.grupo <= 2 ? 0 : o.grupo === 3 ? 1 : 2;
      const coef = y >= 1987 ? COEF[fila][tramo] : [1, 1, 1.4, 1.9][o.grupo - 1];
      let cuota = intima * coef;
      let bonif = 0;
      if (y >= 1997 && fam) bonif = D().bonifSuc(o.region, y);
      const bruta = cuota;
      cuota *= 1 - bonif;
      return { valor: o.valor, reduccion: red, detalle, baseLiquidable: bl, bruta, bonif, coef, cuota, tipo: o.valor > 0 ? cuota / o.valor : 0 };
    },

    /* Tributos anuales de la casa */
    turno(E) {
      const y = E.anio, I = E.informe;
      const base = Math.max(0, (I.base || 0) - (I.deducible || 0));
      const renta = Impuestos.irpf(E, base);
      let total = 0;
      if (renta > 0) { Efx().gasto(E, Impuestos.nombreRenta(y), renta); total += renta; }
      /* IBI y contribución territorial */
      let val = 0, viv = 0;
      for (const b of E.bienes) {
        const t = D().sub(b.sub).tipo;
        if (t === 'arte') continue;
        const v = C.Patrimonio.valor(E, b);
        val += v;
        if (E.casa.vivienda === b.id) viv = v;
      }
      const ibi = val * Impuestos.ibiTipo(y);
      if (ibi > 0) { Efx().gasto(E, y < 1900 ? 'Contribución territorial' : 'IBI y contribuciones', ibi, true); total += ibi; }
      /* Patrimonio */
      if (y >= 1978) {
        const neto = C.Patrimonio.neto(E);
        const emp = C.Empresas ? C.Empresas.familiares(E) : 0;
        const r = Impuestos.patrimonio(E, neto, { vivienda: viv, empresa: emp });
        if (r.pat > 0) { Efx().gasto(E, 'Impuesto sobre el Patrimonio', r.pat); total += r.pat; }
        if (r.sol > 0) { Efx().gasto(E, 'Impuesto de Solidaridad de las Grandes Fortunas', r.sol); total += r.sol; }
      }
      I.impuestos = total + (I.impuestos || 0);
    }
  };
  Impuestos.ANIO_EMPRESA = ANIO_EMPRESA; Impuestos.ANIO_EMPRESA_PAT = ANIO_EMPRESA_PAT;
  C.Impuestos = Impuestos;
  C.Tiempo.registrar('impuestos', Impuestos, 60);
})(window.ESPANA);
