/* Negocios: las empresas de la casa, sus formas legales y las gestiones para fundarlas, ampliarlas o venderlas. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, Comp = () => C.Comp, esc = U.esc, D = () => C.DATA, P = () => C.Personas;
  C.Pantallas = C.Pantallas || {};

  const esperado = (E, em) => {
    const s = D().sector(em.sector), reg = D().region(em.region);
    let m = s.roe * (1 + s.beta * E.mundo.ciclo) * ((reg && reg.voc[s.id]) || 1) * (em.gestion || 1);
    m += (E.mundo.shocks && E.mundo.shocks[s.id]) || 0;
    if (em.efecto && em.efecto.hasta >= E.anio) m += em.efecto.d || 0;
    return m;
  };

  C.Pantallas.negocios = {
    render(el) {
      const E = C.E, ems = E.empresas.slice().sort((a, b) => b.valor * b.part - a.valor * a.part);
      const total = C.Empresas.valorTotal(E), fam = C.Empresas.familiares(E);
      const ben = U.suma(ems.map(em => em.valor * em.part * Math.max(0, esperado(E, em))));
      const card = em => {
        const s = D().sector(em.sector), f = D().forma(em.forma), dir = em.director && em.director !== 'gerente' ? E.personas[em.director] : null;
        const roe = esperado(E, em), mantener = em.mantener && em.mantener.hasta >= E.anio;
        const eff = em.efecto && em.efecto.hasta >= E.anio;
        return `<div class="tarjeta"><div class="fila" style="gap:12px;align-items:flex-start;margin-bottom:8px"><span style="font-size:34px;line-height:1">${s.ic}</span><div style="flex:1;min-width:0"><div style="font-family:var(--display);font-size:20px;line-height:1.15">${esc(em.nombre)}</div>
            <div class="fila" style="gap:5px;margin-top:5px">${Comp().etq(esc(f.corto), 'oro', esc(f.t))}${Comp().etq(esc(s.n))}${Comp().etq(esc(Comp().nombreCiudad(em.ciudad)))}${em.part >= .2 && em.director !== 'gerente' && E.anio >= C.Impuestos.ANIO_EMPRESA ? Comp().etq('empresa familiar', 'verde', `Desde ${C.Impuestos.ANIO_EMPRESA}, con al menos un 20 % y gestión de la familia, la herencia puede reducirse hasta un 95 %.`) : ''}${eff ? Comp().etq(em.efecto.t ? esc(em.efecto.t) : 'efecto temporal', em.efecto.d < 0 ? 'rojo' : 'verde') : ''}</div></div></div>
          <table class="tabla"><tbody>
            <tr><td class="tenue">Valor de la empresa</td><td class="r">${esc(U.din(em.valor))}</td></tr>
            <tr><td class="tenue">Tu participación</td><td class="r">${U.pct(em.part)} · <b>${esc(U.din(em.valor * em.part))}</b></td></tr>
            <tr><td class="tenue">Rentabilidad esperada</td><td class="r ${roe >= 0 ? '' : 'mal'}">${U.d1(roe * 100)} % al año</td></tr>
            <tr><td class="tenue">Reparto de beneficios</td><td class="r">${U.pct(em.payout)}</td></tr>
            <tr><td class="tenue">Dirección</td><td class="r">${em.director === 'gerente' ? 'Gerente contratado' : dir ? esc(P().nombre(dir)) : 'El jefe de la casa'}</td></tr>
            <tr><td class="tenue">Fundada</td><td class="r">${em.fundada} (${E.anio - em.fundada} años)</td></tr>
            ${mantener ? `<tr><td class="tenue">Compromiso familiar</td><td class="r">hasta ${em.mantener.hasta}</td></tr>` : ''}</tbody></table>
          <div class="fila" style="gap:6px;margin-top:10px">${UI.botonGestion('ampliar', { empresa: em.id }, '➕ Capital', 'chico')}${UI.botonGestion('dividendos', { empresa: em.id }, '💶 Dividendos', 'chico')}${UI.botonGestion('director', { empresa: em.id }, '🧑‍💼 Dirección', 'chico')}${UI.botonGestion('forma', { empresa: em.id }, '⚖ Forma legal', 'chico')}${UI.botonGestion('vender_empresa', { empresa: em.id }, '💱 Vender', 'chico')}</div></div>`;
      };
      el.innerHTML = `<div class="cab"><div><h1>Negocios</h1><div class="sub">Las empresas de la casa. Dan renta, pero también riesgo; y su forma legal decide quién responde si salen mal y cuánto se paga al heredarlas.</div></div><div>${UI.botonGestion('fundar', {}, '🏭 Fundar una empresa', 'prim')}</div></div>
        <div class="grid g4 compacto" style="margin-bottom:14px">
          <div class="tarjeta">${Comp().kpi('Valor de tus empresas', esc(U.din(total)), ems.length + (ems.length === 1 ? ' empresa' : ' empresas'))}</div>
          <div class="tarjeta">${Comp().kpi('Beneficio esperado', esc(U.din(ben)), 'al año, antes de impuestos')}</div>
          <div class="tarjeta">${Comp().kpi('Empresa familiar', esc(U.din(fam)), E.anio >= C.Impuestos.ANIO_EMPRESA ? 'puede heredarse con un 95 % de reducción' : `la reducción llega en ${C.Impuestos.ANIO_EMPRESA}`)}</div>
          <div class="tarjeta">${Comp().kpi('Formas legales', String(D().formasEn(E.anio).length), 'disponibles en ' + E.anio)}</div>
        </div>
        ${ems.length ? `<div class="grid g2">${ems.map(card).join('')}</div>` : `<div class="tarjeta"><div class="vacio">La casa no tiene empresas. ${E.anio < 1829 ? 'Antes de 1829 solo cabe el negocio personal.' : 'Funda una y decide con qué forma legal.'}</div></div>`}
        <div class="tarjeta" style="margin-top:14px"><div class="t-cab"><h3>Formas legales en ${E.anio}</h3></div><div class="lista">${D().formasEn(E.anio).map(f => `<div class="it"><div class="cuerpo"><b>${esc(f.n)}</b><span class="d">${esc(f.t)}</span></div><div class="der">${Comp().etq(f.resp === 'limitada' ? 'responsabilidad limitada' : f.resp === 'mixta' ? 'responsabilidad mixta' : 'responde todo tu patrimonio', f.resp === 'limitada' ? 'verde' : 'amar')}</div></div>`).join('')}</div></div>`;
    }
  };
})(window.ESPANA);
