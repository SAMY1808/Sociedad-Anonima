/* Patrimonio: composición, bienes, cartera, deudas y mercado. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, Comp = () => C.Comp, esc = U.esc, D = () => C.DATA, Pat = () => C.Patrimonio;
  C.Pantallas = C.Pantallas || {};
  const COL = { efectivo: '#9C8F7C', deuda: '#6C93C9', bolsa: '#A27BC2', ext: '#6CC08F', casa: '#D6A648', piso: '#E3B964', local: '#B88A2E', solar: '#8A7A55', finca: '#7FA05A', arte: '#C77D9B', empresas: '#D8745A' };
  const USOS = { alquilada: 'Alquilada', vivienda: 'Vivienda de la casa', vacia: 'Vacía', arriendo: 'En arrendamiento', directa: 'Explotación directa', guardada: 'Guardada' };

  const detalleBien = (E, b) => {
    const s = D().sub(b.sub), v = Pat().valor(E, b), plus = b.compra && b.compra.precio ? v / b.compra.precio - 1 : 0;
    const renta = Pat().rentaEsperada(E, s, v, b.uso);
    const botones = [UI.botonGestion('vender', { bien: b.id }, '💱 Vender'), UI.botonGestion('mejorar', { bien: b.id }, '🔨 Mejorar'), UI.botonGestion('uso', { bien: b.id }, '🔑 Cambiar el uso')].join('');
    const cuerpo = `<div class="fila" style="gap:14px;margin-bottom:10px"><span style="font-size:40px">${s.ic}</span><div><div style="font-family:var(--display);font-size:24px;line-height:1.1">${esc(b.nombre)}</div><div class="tenue">${esc(s.n)} · ${esc(Comp().nombreCiudad(b.ciudad))} (${esc(Comp().nombreRegion(b.region))})</div></div></div>
      <table class="tabla"><tbody>
        <tr><td class="tenue">Valor hoy</td><td class="r"><b>${esc(U.din(v))}</b></td></tr>
        <tr><td class="tenue">Comprado / heredado</td><td class="r">${b.compra ? esc(U.din(b.compra.precio, { anio: b.compra.anio })) + ' en ' + b.compra.anio : '—'}${b.heredado ? ' (heredado)' : ''}</td></tr>
        <tr><td class="tenue">Variación desde entonces</td><td class="r ${plus >= 0 ? 'bien' : 'mal'}">${plus >= 0 ? '+' : '−'}${U.pct(Math.abs(plus))}${b.compra && b.compra.anio < E.anio ? ' (en moneda corriente)' : ''}</td></tr>
        <tr><td class="tenue">Uso</td><td class="r">${esc(USOS[b.uso] || b.uso)}</td></tr>
        <tr><td class="tenue">Renta neta esperada</td><td class="r">${esc(U.din(renta))} al año${v > 0 ? ' (' + U.pct(renta / v, 1) + ')' : ''}</td></tr>
        ${b.mejora ? `<tr><td class="tenue">Mejoras hechas</td><td class="r">${U.pct(b.mejora)}</td></tr>` : ''}
        ${E.casa.vivienda === b.id ? '<tr><td class="tenue">Vivienda habitual</td><td class="r">Sí (cuenta para la reducción fiscal en sucesiones)</td></tr>' : ''}
        ${b.crece && b.crece.hasta >= E.anio ? `<tr><td class="tenue">Ciclo</td><td class="r bien">En auge hasta ${b.crece.hasta} (${U.pct(b.crece.tasa)} al año)</td></tr>` : ''}
      </tbody></table>`;
    const m = UI.modal({ titulo: esc(b.nombre), icono: s.ic, cuerpo, pie: `<div class="fila" style="gap:6px;justify-content:flex-end;width:100%">${botones}</div>`, clase: 'medio' });
    m.el.addEventListener('click', e => { if (e.target.closest('[data-gestion]')) m.cerrar(); }, true);
  };

  C.Pantallas.patrimonio = {
    render(el) {
      const E = C.E, d = Pat().desglose(E);
      const porTipo = {};
      for (const b of E.bienes) { const t = D().sub(b.sub).tipo; porTipo[t] = (porTipo[t] || 0) + Pat().valor(E, b); }
      const partes = [{ n: 'Efectivo', v: Math.max(0, d.efectivo), color: COL.efectivo }, { n: 'Deuda pública', v: E.cartera.deuda, color: COL.deuda }, { n: 'Bolsa española', v: E.cartera.bolsa, color: COL.bolsa }, { n: 'Valores extranjeros', v: E.cartera.ext, color: COL.ext }]
        .concat(Object.keys(porTipo).map(t => ({ n: D().tiposBien[t].n, v: porTipo[t], color: COL[t] }))).concat([{ n: 'Empresas', v: d.empresas, color: COL.empresas }]);
      const bienes = E.bienes.slice().sort((a, b) => Pat().valor(E, b) - Pat().valor(E, a));
      const perfil = C.Casa.PERFILES[E.ajustes.perfil || 'equilibrado'];
      const ing = C.Casa.ingresoEsperado(E);
      el.innerHTML = `<div class="cab"><div><h1>Patrimonio</h1><div class="sub">Todo lo que tiene la casa: bienes, caja, valores y deudas. Cifras en ${esc(U.moneda(E.anio))} de ${E.anio}.</div></div></div>
        <div class="grid g4 compacto" style="margin-bottom:14px">
          <div class="tarjeta">${Comp().kpi('Patrimonio neto', esc(U.din(d.neto)), Comp().rhoTxt(d.neto) + ' rentas medias')}</div>
          <div class="tarjeta">${Comp().kpi('Activos', esc(U.din(Pat().activos(E))), 'antes de deudas')}</div>
          <div class="tarjeta">${Comp().kpi('Deudas', esc(U.din(d.deudas)), E.deudas.length ? E.deudas.length + (E.deudas.length === 1 ? ' deuda' : ' deudas') : 'sin deudas')}</div>
          <div class="tarjeta">${Comp().kpi('Ingresos esperados', esc(U.din(ing)), 'al año, netos de impuestos', '<div class="tt-t">Ingresos esperados</div>Rentas, intereses, dividendos y sueldos de un año normal, ya descontados impuestos y mantenimiento.')}</div>
        </div>
        <div class="tarjeta" style="margin-bottom:14px"><div class="t-cab"><h3>Composición</h3></div>${C.Graf.apilada(partes)}</div>
        <div class="grid g-dash">
          <div class="col">
            <div class="tarjeta"><div class="t-cab"><h3>Bienes (${bienes.length})</h3></div>
              <div class="lista">${bienes.map(b => { const s = D().sub(b.sub), v = Pat().valor(E, b); return `<div class="it clic" data-bien="${b.id}" tabindex="0" role="button"><span class="ic">${s.ic}</span><div class="cuerpo"><b>${esc(b.nombre)}</b><span class="d">${esc(s.n)} · ${esc(Comp().nombreCiudad(b.ciudad))} · ${esc(USOS[b.uso] || b.uso)}${E.casa.vivienda === b.id ? ' · vivienda' : ''}</span></div><div class="der"><b>${esc(U.din(v))}</b></div></div>`; }).join('') || '<div class="vacio">La casa no tiene bienes inmuebles ni arte.</div>'}</div></div>
            <div class="tarjeta"><div class="t-cab"><h3>Mercado este año</h3><span class="tenue" style="font-size:12px">se renueva cada año</span></div>
              <div class="lista">${E.ofertas.bienes.slice(0, 7).map(o => { const s = D().sub(o.sub); return `<div class="it"><span class="ic">${s.ic}</span><div class="cuerpo"><b>${esc(o.nombre)} ${o.ganga ? Comp().etq('ocasión', 'verde') : ''}</b><span class="d">${esc(s.n)} · ${esc(Comp().nombreCiudad(o.ciudad))} (${esc(Comp().nombreRegion(o.region))})</span></div><div class="der">${esc(U.din(o.precio))}</div></div>`; }).join('') || '<div class="vacio">No hay nada a la venta.</div>'}</div>
              <div style="margin-top:8px">${UI.botonGestion('comprar', {}, '🛒 Comprar un bien', 'prim')}</div></div>
          </div>
          <div class="col">
            <div class="tarjeta"><div class="t-cab"><h3>Caja y valores</h3>${UI.botonGestion('perfil', {}, 'Perfil: ' + esc(perfil.n), 'chico')}</div>
              <table class="tabla"><tbody>
                <tr><td>Efectivo</td><td class="r">${esc(U.din(d.efectivo))}</td></tr>
                <tr><td>Deuda pública</td><td class="r">${esc(U.din(E.cartera.deuda))}</td></tr>
                <tr><td>Bolsa española${E.anio < 1831 ? ' <span class="tenue">(no existe aún)</span>' : ''}</td><td class="r">${esc(U.din(E.cartera.bolsa))}</td></tr>
                <tr><td>Valores extranjeros</td><td class="r">${esc(U.din(E.cartera.ext))}</td></tr></tbody></table>
              <p class="tenue" style="font-size:12px;margin:8px 0 0">${esc(perfil.t)} Lo que sobra a final de año se invierte así.</p></div>
            <div class="tarjeta"><div class="t-cab"><h3>Deudas</h3>${UI.botonGestion('prestamo', {}, '🏦 Crédito', 'chico')}</div>
              ${E.deudas.length ? `<div class="lista">${E.deudas.map(x => `<div class="it"><div class="cuerpo"><b>${esc(x.n || ({ hipoteca: 'Hipoteca', prestamo: 'Préstamo', descubierto: 'Descubierto', legitimas: 'Legítimas aplazadas' })[x.tipo] || x.tipo)}</b><span class="d">${x.plazo} ${x.plazo === 1 ? 'año' : 'años'} · interés real ${U.d1((x.tasa || 0) * 100)} %</span></div><div class="der">${esc(U.din(x.principal))}</div></div>`).join('')}</div>` : '<div class="vacio">La casa no debe nada.</div>'}</div>
            <div class="tarjeta"><div class="t-cab"><h3>Gestiones de patrimonio</h3></div>${Comp().gestiones('patrimonio', { excluir: ['perfil', 'prestamo', 'comprar'] })}</div>
          </div></div>`;
      UI.$$('[data-bien]', el).forEach(b => { const f = () => { const x = E.bienes.find(y => y.id === b.dataset.bien); if (x) detalleBien(E, x); }; b.onclick = f; b.onkeydown = e => { if (e.key === 'Enter') f(); }; });
    }
  };
})(window.ESPANA);
