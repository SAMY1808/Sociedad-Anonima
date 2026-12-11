/* Negocios: las empresas de la casa, su ficha de gestión (rumbo, sueldos, mejoras, socios), las empresas en venta y las formas legales. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, Comp = () => C.Comp, esc = U.esc, D = () => C.DATA, P = () => C.Personas, Em = () => C.Empresas;
  const RHO = U.RHO;
  C.Pantallas = C.Pantallas || {};

  const pts = v => (v >= 0 ? '+' : '−') + U.d1(Math.abs(v) * 100) + ' puntos';
  /* Eje del gráfico de valor: cifras sin la moneda repetida en cada marca */
  const cifra = v => { const n = U.nominal(v * RHO).v; return Math.abs(n) >= 1e6 ? U.d1(n / 1e6) + ' M' : U.n(n); };
  const colorClima = c => c < 40 ? 'var(--lacre2)' : c < 55 ? 'var(--alerta)' : 'var(--jade)';
  const dirDe = (E, em) => em.director === 'gerente' ? 'Gerente contratado' : em.director && E.personas[em.director] ? P().nombre(E.personas[em.director]) : 'El jefe de la casa';
  /* Etiquetas de estado: forma legal, sector, ciudad, rumbo, clima, efectos temporales */
  const etiquetas = (E, em, mas) => {
    const s = D().sector(em.sector), f = D().forma(em.forma), st = Em().ESTRATEGIAS[em.estr] || Em().ESTRATEGIAS.normal;
    const eff = em.efecto && em.efecto.hasta >= E.anio;
    return [Comp().etq(esc(f.corto), 'oro', esc(f.t)), Comp().etq(esc(s.n)), Comp().etq(esc(Comp().nombreCiudad(em.ciudad))),
      em.estr !== 'normal' ? Comp().etq(st.ic + ' ' + esc(st.n), em.estr === 'exprimir' ? 'rojo' : 'verde', esc(st.t)) : '',
      em.clima < 40 ? Comp().etq('👷 plantilla descontenta', 'rojo', 'El clima laboral es malo: hay riesgo de huelga.') : '',
      em.part >= .2 && em.director !== 'gerente' && E.anio >= C.Impuestos.ANIO_EMPRESA ? Comp().etq('empresa familiar', 'verde', `Desde ${C.Impuestos.ANIO_EMPRESA}, con al menos un 20 % y gestión de la familia, la herencia puede reducirse hasta un 95 %.`) : '',
      eff ? Comp().etq(em.efecto.t ? esc(em.efecto.t) : 'efecto temporal', em.efecto.d < 0 ? 'rojo' : 'verde') : '',
      mas || ''].filter(Boolean).join('');
  };
  const ultimoAnio = (E, em) => em.ultimo ? `${em.ultimo.ben >= 0 ? 'ganó' : 'perdió'} ${U.din(Math.abs(em.ultimo.ben))} (${U.pct(em.ultimo.r, 1)})` : 'recién fundada';

  C.Pantallas.negocios = {
    render(el) {
      const E = C.E, ems = E.empresas.slice().sort((a, b) => b.valor * b.part - a.valor * a.part);
      ems.forEach(Em().normalizar);
      const total = Em().valorTotal(E), fam = Em().familiares(E);
      const m = new Map(ems.map(em => [em.id, Em().factores(E, em).m]));
      const ben = U.suma(ems.map(em => em.valor * em.part * Math.max(0, m.get(em.id))));
      const card = em => {
        const s = D().sector(em.sector), roe = m.get(em.id), mantener = em.mantener && em.mantener.hasta >= E.anio;
        return `<div class="tarjeta"><div class="fila" style="gap:12px;align-items:flex-start;margin-bottom:8px"><span style="font-size:34px;line-height:1">${s.ic}</span><div style="flex:1;min-width:0"><div style="font-family:var(--display);font-size:20px;line-height:1.15">${esc(em.nombre)}</div>
            <div class="fila" style="gap:5px;margin-top:5px;flex-wrap:wrap">${etiquetas(E, em)}</div></div></div>
          <table class="tabla"><tbody>
            <tr><td class="tenue">Valor de la empresa</td><td class="r">${esc(U.din(em.valor))}</td></tr>
            <tr><td class="tenue">Tu participación</td><td class="r">${U.pct(em.part)} · <b>${esc(U.din(em.valor * em.part))}</b></td></tr>
            <tr><td class="tenue">Rentabilidad esperada</td><td class="r ${roe >= 0 ? '' : 'mal'}">${U.d1(roe * 100)} % al año</td></tr>
            <tr><td class="tenue">Último año</td><td class="r">${esc(ultimoAnio(E, em))}</td></tr>
            <tr><td class="tenue">Plantilla</td><td class="r">unos ${U.n(Em().plantilla(E, em))} · clima ${esc(Em().climaTxt(em.clima))}</td></tr>
            <tr><td class="tenue">Dirección</td><td class="r">${esc(dirDe(E, em))}</td></tr>
            ${mantener ? `<tr><td class="tenue">Compromiso familiar</td><td class="r">hasta ${em.mantener.hasta}</td></tr>` : ''}</tbody></table>
          <div class="fila" style="gap:6px;margin-top:10px;flex-wrap:wrap"><button class="btn prim chico" data-ficha="${esc(em.id)}">📋 Gestionar</button>${UI.botonGestion('estrategia', { empresa: em.id }, '🧭 Rumbo', 'chico')}${UI.botonGestion('ampliar', { empresa: em.id }, '➕ Capital', 'chico')}${UI.botonGestion('vender_empresa', { empresa: em.id }, '💱 Vender', 'chico')}</div></div>`;
      };
      const venta = E.ofertas.empresas.map(o => {
        const s = D().sector(o.sector), f = D().forma(o.forma), reg = D().region(o.region), prima = o.precio / (o.valor * o.part) - 1;
        return `<div class="it"><span class="ic">${s.ic}</span><div class="cuerpo"><b>${esc(o.nombre)} ${o.ocasion ? Comp().etq('ocasión', 'amar', 'Venta urgente: el precio está por debajo de su valor, pero suele haber problemas detrás.') : ''}</b>
            <span class="d">${esc(s.n)} · ${esc(f.corto)} · ${esc(Comp().nombreCiudad(o.ciudad) || reg.n)} · te venden el ${U.pct(o.part)} de una empresa que vale ${esc(U.din(o.valor))}. ${esc(o.motivo)}</span></div>
          <div class="der"><div><b>${esc(U.din(o.precio))}</b></div><div class="tenue" style="font-size:12px">${prima >= 0 ? '+' : '−'}${U.pct(Math.abs(prima))} sobre su valor</div><div style="margin-top:6px">${UI.botonGestion('adquirir', { oferta: o.oid }, '🛒 Comprar', 'chico')}</div></div></div>`;
      });
      el.innerHTML = `<div class="cab"><div><h1>Negocios</h1><div class="sub">Las empresas de la casa. Dan renta, pero también riesgo; y su forma legal decide quién responde si salen mal y cuánto se paga al heredarlas. Entra en cada una para decidir su rumbo, los sueldos, las mejoras y los socios.</div></div><div>${UI.botonGestion('fundar', {}, '🏭 Fundar una empresa', 'prim')}</div></div>
        <div class="grid g4 compacto" style="margin-bottom:14px">
          <div class="tarjeta">${Comp().kpi('Valor de tus empresas', esc(U.din(total)), ems.length + (ems.length === 1 ? ' empresa' : ' empresas'))}</div>
          <div class="tarjeta">${Comp().kpi('Beneficio esperado', esc(U.din(ben)), 'al año, antes de impuestos')}</div>
          <div class="tarjeta">${Comp().kpi('Empresa familiar', esc(U.din(fam)), E.anio >= C.Impuestos.ANIO_EMPRESA ? 'puede heredarse con un 95 % de reducción' : `la reducción llega en ${C.Impuestos.ANIO_EMPRESA}`)}</div>
          <div class="tarjeta">${Comp().kpi('Empresas en venta', String(E.ofertas.empresas.length), E.ofertas.empresas.length ? 'este año, para comprar' : 'no hay ninguna este año')}</div>
        </div>
        ${ems.length ? `<div class="grid g2">${ems.map(card).join('')}</div>` : `<div class="tarjeta"><div class="vacio">La casa no tiene empresas. ${E.anio < 1829 ? 'Antes de 1829 solo cabe el negocio personal.' : 'Funda una y decide con qué forma legal.'}</div></div>`}
        <div class="tarjeta" style="margin-top:14px"><div class="t-cab"><h3>Empresas en venta</h3><span class="tenue" style="font-size:12px">cambian cada año</span></div>
          ${venta.length ? `<div class="lista">${venta.join('')}</div>` : '<div class="vacio">Este año no hay ninguna empresa a la venta. Cada año salen unas pocas: dueños que se retiran, herederos que no quieren seguir o negocios con apuros.</div>'}</div>
        <div class="tarjeta" style="margin-top:14px"><div class="t-cab"><h3>Formas legales en ${E.anio}</h3></div><div class="lista">${D().formasEn(E.anio).map(f => `<div class="it"><div class="cuerpo"><b>${esc(f.n)}</b><span class="d">${esc(f.t)}</span></div><div class="der">${Comp().etq(f.resp === 'limitada' ? 'responsabilidad limitada' : f.resp === 'mixta' ? 'responsabilidad mixta' : 'responde todo tu patrimonio', f.resp === 'limitada' ? 'verde' : 'amar')}</div></div>`).join('')}</div></div>`;
      el.onclick = e => {
        const b = e.target.closest('[data-ficha]');
        if (b) C.Pantallas.negocios.ficha(b.dataset.ficha);
      };
    },

    /* La ficha de una empresa: cómo va, qué mueve su rentabilidad y todas las palancas para gestionarla */
    ficha(id) {
      const E = C.E, em = E.empresas.find(e => e.id === id); if (!em) return;
      Em().normalizar(em);
      const s = D().sector(em.sector), f = D().forma(em.forma), reg = D().region(em.region);
      const fx = Em().factores(E, em), st = Em().ESTRATEGIAS[em.estr], sa = Em().SALARIOS[em.sal];
      const y = E.anio, mantener = em.mantener && em.mantener.hasta >= y;
      const mejoras = em.mejoras.filter(x => x.hasta >= y);
      const poReal = Em().payoutReal(E, em);
      /* gráficos */
      const dv = em.vh.map((v, i) => [y - (em.vh.length - 1 - i), v]);
      const dr = em.hist.map((v, i) => [y - (em.hist.length - 1 - i), v]);
      const gValor = dv.length >= 2 ? C.Graf.linea({ series: [{ nombre: 'Valor de la empresa', color: '#D6A648', area: true, datos: dv, fmt: v => U.din(v * RHO) }], alto: 150, fmtY: cifra, etiqueta: 'Valor de la empresa en los últimos años' }) : '<div class="vacio">Aún no hay historia: con un par de años aparecerá aquí.</div>';
      const gRoe = dr.length >= 2 ? C.Graf.linea({ series: [{ nombre: 'Rentabilidad', color: '#6CC08F', datos: dr, fmt: v => U.pct(v, 1) }], alto: 150, fmtY: v => U.pct(v), etiqueta: 'Rentabilidad de los últimos años' }) : '<div class="vacio">Aún no hay historia.</div>';
      const filas = fx.lista.map(x => x.id === 'base'
        ? `<tr><td class="tenue">${esc(x.n)}</td><td class="r">${U.d1(x.v * 100)} %</td></tr>`
        : `<tr><td class="tenue">${esc(x.n)}</td><td class="r ${x.v >= 0 ? 'bien' : 'mal'}">${pts(x.v)}</td></tr>`).join('');
      const cuerpo = `<div class="fila" style="gap:12px;align-items:center;margin-bottom:10px"><span style="font-size:38px;line-height:1">${s.ic}</span><div style="min-width:0"><div style="font-family:var(--display);font-size:22px;line-height:1.15">${esc(em.nombre)}</div>
          <div class="fila" style="gap:5px;margin-top:5px;flex-wrap:wrap">${etiquetas(E, em)}</div></div></div>
        <div class="grid g4 compacto" style="gap:8px">
          <div class="tarjeta">${Comp().kpi('Tu parte', esc(U.din(em.valor * em.part)), `${U.pct(em.part)} de ${esc(U.din(em.valor))}`)}</div>
          <div class="tarjeta">${Comp().kpi('Rentabilidad esperada', U.d1(fx.m * 100) + ' %', `oscila ±${Math.round(fx.sd * 100)} puntos al año`)}</div>
          <div class="tarjeta">${Comp().kpi('Último año', em.ultimo ? esc(U.din(em.ultimo.ben)) : '—', em.ultimo ? `cobraste ${esc(U.din(em.ultimo.div))}` : 'recién fundada')}</div>
          <div class="tarjeta">${Comp().kpi('Plantilla', 'unos ' + U.n(Em().plantilla(E, em)), 'clima ' + esc(Em().climaTxt(em.clima)))}</div>
        </div>
        <div class="sub-h">Cómo ha ido</div>
        <div class="grid g2" style="gap:10px"><div><div class="tenue" style="font-size:12px;margin-bottom:2px">Valor de la empresa (en ${esc(U.moneda(y))} de hoy)</div>${gValor}</div><div><div class="tenue" style="font-size:12px;margin-bottom:2px">Rentabilidad de cada año</div>${gRoe}</div></div>
        <div class="sub-h">Qué mueve su rentabilidad este año</div>
        <table class="tabla"><tbody>${filas}<tr><td><b>Rentabilidad esperada</b></td><td class="r"><b>${U.d1(fx.m * 100)} %</b></td></tr></tbody></table>
        <p class="tenue" style="font-size:12px;margin:6px 0 0">Sobre eso, cada año se suma o se resta una dosis de suerte de unos ±${U.d1(fx.sd * 100)} puntos (más con la expansión, menos con la prudencia).</p>
        <div class="sub-h">Cómo la llevas</div>
        <table class="tabla"><tbody>
          <tr><td class="tenue">Rumbo</td><td class="r"><b>${st.ic} ${esc(st.n)}</b><div class="tenue" style="font-size:12px;white-space:normal">${esc(st.t)}</div></td></tr>
          <tr><td class="tenue">Sueldos</td><td class="r"><b>${sa.ic} ${esc(sa.n)}</b><div class="tenue" style="font-size:12px;white-space:normal">${esc(sa.t)}</div></td></tr>
          <tr><td class="tenue">Clima laboral</td><td class="r" style="min-width:140px"><b>${esc(U.cap(Em().climaTxt(em.clima)))}</b> (${Math.round(em.clima)}/100)<div class="barra-h" style="margin-top:4px"><i style="width:${U.clamp(em.clima, 0, 100).toFixed(1)}%;background:${colorClima(em.clima)}"></i></div></td></tr>
          <tr><td class="tenue">Mejoras en marcha</td><td class="r">${mejoras.length ? mejoras.map(x => `${esc(x.n)} (${pts(x.d)} hasta ${x.hasta})`).join('<br>') : 'ninguna'}</td></tr>
          <tr><td class="tenue">Dirección</td><td class="r">${esc(dirDe(E, em))} · gestión ×${U.d2(em.gestion || 1)}</td></tr>
          <tr><td class="tenue">Reparto de beneficios</td><td class="r">${U.pct(poReal)}${Math.abs(poReal - em.payout) > .005 ? ` <span class="tenue">(tu política: ${U.pct(em.payout)})</span>` : ''}</td></tr>
          <tr><td class="tenue">Propiedad</td><td class="r">tú ${U.pct(em.part)}${em.part < .999 ? ` · socios ${U.pct(1 - em.part)}` : ''}</td></tr>
          <tr><td class="tenue">Forma legal y lugar</td><td class="r">${esc(f.n)} · ${esc(Comp().nombreCiudad(em.ciudad) || (reg ? reg.n : ''))}</td></tr>
          <tr><td class="tenue">Fundada</td><td class="r">${em.fundada} (${y - em.fundada === 0 ? 'este año' : y - em.fundada + (y - em.fundada === 1 ? ' año' : ' años')})${em.compra.anio !== em.fundada ? ` · la compraste en ${em.compra.anio}` : ''}</td></tr>
          ${mantener ? `<tr><td class="tenue">Compromiso familiar</td><td class="r">hasta ${em.mantener.hasta}</td></tr>` : ''}</tbody></table>`;
      const b = (g, t) => UI.botonGestion(g, { empresa: id }, t, 'chico');
      const botones = [b('estrategia', '🧭 Rumbo'), b('salarios', '👷 Sueldos'), b('modernizar', '🔧 Mejorar'), b('dividendos', '💶 Reparto'), b('director', '🪑 Director'),
        f.socios ? b('socios', '🤝 Socios') : '', b('ampliar', '➕ Capital'), b('forma', '📜 Forma'), b('vender_empresa', '💱 Vender')].filter(Boolean);
      const m = UI.modal({ titulo: esc(em.nombre), icono: s.ic, cuerpo: cuerpo, pie: `<div class="pie-gestiones">${botones.join('')}</div>`, clase: 'medio' });
      /* Al pulsar una gestión se cierra la ficha y, al terminar (o cancelar), se vuelve a abrir con los datos nuevos */
      m.el.addEventListener('click', e => {
        const g = e.target.closest('[data-gestion]'); if (!g || g.disabled) return;
        e.stopPropagation(); e.preventDefault();
        let args = {}; try { args = JSON.parse(g.dataset.args || '{}'); } catch (x) {}
        m.cerrar();
        UI.gestion(g.dataset.gestion, args, { alCerrar: () => setTimeout(() => { if (C.E.empresas.some(x => x.id === id)) C.Pantallas.negocios.ficha(id); }, 0) });
      }, true);
    }
  };
})(window.ESPANA);
