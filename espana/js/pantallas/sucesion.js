/* Sucesión: el derecho que rige la herencia, el testamento, el simulador «si murieras hoy» y el modal de herencia real. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, Comp = () => C.Comp, esc = U.esc, D = () => C.DATA, P = () => C.Personas, S = () => C.Sucesion;
  C.Pantallas = C.Pantallas || {};

  const ROL = { sucesor: 'Sucesor', legitimario: 'Legitimario', heredero: 'Heredero' };
  const PARTE = { legitima: 'legítima', mejora: 'mejora', libre: 'libre disposición', 'mejora y libre': 'mejora y libre disposición', legal: 'por ley', mayorazgo: 'mayorazgo' };

  const ttHeredero = h => `<div class="tt-t">${esc(h.nombre)}</div><div class="tt-f"><span>Recibe (bruto)</span><b>${esc(U.din(h.bruto))}</b></div>${(h.detalle || []).map(d => `<div class="tt-f"><span>− ${esc(d[0])}</span><b>${esc(U.din(d[1]))}</b></div>`).join('')}<div class="tt-f"><span>Parentesco fiscal</span><b>grupo ${h.grupo}</b></div>${h.bonif ? `<div class="tt-f"><span>Bonificación autonómica</span><b>${U.pct(h.bonif)}</b></div>` : ''}<div class="tt-f"><span>Coeficiente por patrimonio previo</span><b>×${U.d2(h.coef)}</b></div><div class="tt-f"><span>Impuesto</span><b>${esc(U.din(h.impuesto))} (${U.pct(h.tipo, 1)})</b></div>`;

  /* El plan de una herencia (real o simulada) en HTML. o: { simulador } */
  const planHTML = (E, plan, o) => {
    o = o || {};
    if (plan.extincion) return '<div class="nota mal"><b>Sin herederos.</b> No queda nadie a quien pueda pasar la casa: se extinguiría y sus bienes irían al Estado.</div>';
    const m = plan.masa, L = plan.liquidez, r = plan.reglas;
    const deud = m.deudas > 0 ? `<tr><td>− Deudas</td><td class="r mal">${esc(U.din(m.deudas))}</td></tr>` : '';
    const her = plan.herederos.map(h => {
      const p = E.personas[h.id];
      const partes = Object.keys(h.partes || {}).map(k => `${PARTE[k] || k} ${U.din(h.partes[k])}`).join(' · ');
      return `<div class="heredero">${p ? Comp().avatar(p, 36) : '<span></span>'}<div><span class="nombre">${esc(h.nombre)}</span> <span class="etq ${h.rol === 'sucesor' ? 'oro' : ''}">${ROL[h.rol] || h.rol}</span>${h.menor ? ' <span class="etq">menor</span>' : ''}
        <div class="d">${esc(U.cap(h.parentesco))} · ${h.edad} años${partes ? ' · ' + esc(partes) : ''}${h.donado > 1 ? ` · ya recibió ${esc(U.din(h.donado))}` : ''}</div></div>
        <div class="cifras"${UI.tt(ttHeredero(h))}><b>${esc(U.din(h.neto))}</b><small>${esc(U.din(h.bruto))} − ${esc(U.din(h.impuesto))} (${U.pct(h.tipo, 1)})</small></div></div>`;
    }).join('');
    const pct = L.necesaria > 0 ? U.clamp(L.disponible / L.necesaria * 100, 0, 100) : 100;
    const alt = o.simulador && plan.alternativas ? (() => {
      const lista = plan.alternativas, max = Math.max(1, ...lista.map(a => a.impuestos)), act = lista.find(a => a.region === plan.region);
      return `<div class="sub-h" style="color:var(--tinta2)">Lo que pagarían los herederos según la comunidad de residencia</div><div class="col" style="gap:5px">${lista.slice(0, 17).map(a => `<div class="fila" style="gap:8px;flex-wrap:nowrap"><span style="width:140px;font-size:12.5px;${a.region === plan.region ? 'font-weight:700' : ''}">${esc(a.nombre)}${a.region === plan.region ? ' ◂' : ''}</span><div class="barra-h" style="flex:1"><i style="width:${(a.impuestos / max * 100).toFixed(1)}%;background:${a.region === plan.region ? '#a07a1e' : '#8a7a55'}"></i></div><span class="num" style="width:96px;text-align:right;font-size:12.5px">${esc(U.din(a.impuestos))}</span></div>`).join('')}</div>
        ${act && lista[0].region !== plan.region ? `<p class="tenue" style="font-size:12.5px;margin:6px 0 0">Residiendo en ${esc(lista[0].nombre)}, la factura sería ${esc(U.din(act.impuestos - lista[0].impuestos))} menor. Mudarte cuesta años: la vecindad civil y la residencia fiscal tardan en cambiar.</p>` : ''}`;
    })() : '';
    return `<div class="grid g2" style="gap:18px;align-items:start">
        <div><div class="sub-h" style="margin-top:0;color:var(--tinta2)">Qué se hereda</div>
          <table class="tabla"><tbody>
            <tr><td>Efectivo y cartera</td><td class="r">${esc(U.din(m.efectivo + m.cartera))}</td></tr>
            <tr><td>Bienes (${plan.bienes.length})</td><td class="r">${esc(U.din(m.bienes))}</td></tr>
            <tr><td>Empresas (${plan.empresas.length})</td><td class="r">${esc(U.din(m.empresas))}</td></tr>
            ${plan.seguro ? `<tr><td>Seguro de vida</td><td class="r">${esc(U.din(plan.seguro))}</td></tr>` : ''}${deud}
          </tbody><tfoot><tr><td>Caudal neto</td><td class="r">${esc(U.din(m.neto))}</td></tr></tfoot></table>
          ${r ? `<p style="font-size:13px;margin:10px 0 0"><b>${esc(plan.derechoNombre)}.</b> ${plan.nLineas ? `Hay ${plan.nLineas} ${plan.nLineas === 1 ? 'línea de descendientes' : 'líneas de descendientes'}: ` : ''}${U.pct(r.total, 0)} del caudal es legítima${r.libre > 0 ? `, ${U.pct(r.libre, 0)} de libre disposición` : ''}${r.mejora > 0 ? `; ${U.pct(r.mejora, 0)} se puede mejorar a favor de un descendiente` : ''}.</p>` : `<p style="font-size:13px;margin:10px 0 0"><b>${esc(plan.derechoNombre)}.</b></p>`}
          ${plan.mayorazgo ? `<p style="font-size:13px;margin:6px 0 0"><b>Mayorazgo.</b> ${esc(U.din(plan.mayorazgo.vinculado))} (${U.pct(plan.mayorazgo.frac)}) están vinculados y pasan íntegros al sucesor.</p>` : ''}</div>
        <div><div class="sub-h" style="margin-top:0;color:var(--tinta2)">Dinero a pagar</div>
          <table class="tabla"><tbody>
            <tr><td>Impuesto de sucesiones${plan.region ? ` <span class="tenue">(${esc(Comp().nombreRegion(plan.region))})</span>` : ''}</td><td class="r">${esc(U.din(plan.impuestos))}</td></tr>
            <tr><td>Notaría, registro y gestión</td><td class="r">${esc(U.din(plan.gastos))}</td></tr>
            ${plan.pagosOtros > 0 ? `<tr><td>Parte de los demás herederos</td><td class="r">${esc(U.din(plan.pagosOtros))}</td></tr>` : ''}
          </tbody><tfoot><tr><td>A pagar al heredar</td><td class="r">${esc(U.din(L.necesaria))}</td></tr></tfoot></table>
          <div style="margin-top:10px"><div class="fila" style="justify-content:space-between;font-size:12.5px"><span>Liquidez disponible</span><b class="num ${L.falta > 0 ? 'mal' : 'bien'}">${esc(U.din(L.disponible))}</b></div><div class="barra-h alta"><i style="width:${pct.toFixed(1)}%;background:${L.falta > 0 ? 'var(--lacre)' : '#2e7a4b'}"></i></div>
          <p style="font-size:12.5px;margin:6px 0 0" class="${L.falta > 0 ? 'mal' : 'bien'}">${L.falta > 0 ? `Faltan ${esc(U.din(L.falta))}: habría que vender bienes, pedir un crédito o aplazar la parte de los hermanos.` : 'Hay liquidez de sobra para pagarlo todo sin vender nada.'}</p></div>
          ${plan.ahorroEmpresa ? `<p style="font-size:12.5px;margin:6px 0 0" class="bien">La empresa familiar se hereda con una reducción del 95 % (≈ ${esc(U.din(plan.ahorroEmpresa))} de base), a cambio de mantenerla diez años.</p>` : ''}</div></div>
      <div class="sub-h" style="color:var(--tinta2)">Quién hereda</div>
      <div>${her}</div>
      ${plan.usufructo ? `<p style="font-size:13px"><b>Usufructo del cónyuge viudo.</b> ${esc(plan.usufructo.nombre)} conserva el usufructo de ${U.pct(plan.usufructo.fraccion)} del caudal (valorado en ${esc(U.din(plan.usufructo.valor))}); mientras viva, esa parte de las rentas no es de los herederos.</p>` : ''}
      ${plan.titulo ? `<p style="font-size:13px"><b>Título de ${esc(plan.titulo.nombre)}.</b> ${plan.titulo.haciaNombre ? `Pasaría a <b>${esc(plan.titulo.haciaNombre)}</b>${plan.titulo.conflicto ? ', que no coincide con quien heredaría la casa' : ''}.` : 'Quedaría vacante.'}</p>` : ''}
      ${plan.avisos.length ? plan.avisos.map(a => `<div class="nota ${/Faltan|vacante|menor/.test(a) ? 'mal' : ''}">${esc(a)}</div>`).join('') : ''}
      ${plan.riesgos.length ? `<div class="sub-h" style="color:var(--tinta2)">Riesgo de pleito entre herederos</div><div class="fila" style="gap:6px">${plan.riesgos.map(x => `<span class="etq ${x.prob > .15 ? 'rojo' : ''}">${esc(x.nombre)} · ${U.pct(x.prob)}</span>`).join('')}</div>` : ''}
      ${alt}`;
  };

  C.Pantallas.sucesion = {
    planHTML,
    render(el) {
      const E = C.E, J = P().jefe(E), cs = E.casa;
      if (!J || cs.extinta) { el.innerHTML = '<div class="cab"><h1>Sucesión</h1></div><div class="tarjeta"><div class="vacio">La casa no tiene jefe.</div></div>'; return; }
      const der = S().derecho(E), regF = S().regionFiscal(E), test = cs.testamento || {}, otorgado = test.otorgado != null;
      const cand = S().candidatos(E);
      const sim = E.ui.simTest || null;
      const prev = S().sucesorPrevisto(E);
      const nH = Math.max(1, P().hijos(E, J).length);
      const r = der.reglas(E.anio, nH);
      const bs = D().bonifSuc(regF, E.anio);
      let plan; try { plan = S().calcular(E, J.id, sim ? { testamento: { sucesor: sim.sucesor, modelo: sim.modelo, otorgado: E.anio } } : undefined); } catch (e) { console.error(e); plan = { extincion: true, avisos: [], riesgos: [] }; }
      const selSucesor = `<select id="s-suc"><option value="">Sin testamento (rige la ley)</option>${cand.map(c => `<option value="${c.id}" ${sim && sim.sucesor === c.id ? 'selected' : ''}>${esc(P().nombre(c))} (${P().parentesco(E, J, c)}, ${P().edad(E, c)} años)</option>`).join('')}</select>`;
      el.innerHTML = `<div class="cab"><div><h1>Sucesión</h1><div class="sub">Quién heredará la casa, cuánto recibirá cada uno y qué pagará la familia. Todo cambia con el derecho civil, la comunidad donde vives y el año.</div></div></div>
        <div class="grid g-dash">
          <div class="col">
            <div class="tarjeta"><div class="t-cab"><h3>Si murieras hoy</h3><span class="tenue" style="font-size:12px">simulación al instante: ${esc(P().nombre(J))}, ${P().edad(E, J)} años</span></div>
              <div class="fila" style="margin-bottom:10px;gap:8px"><span class="tenue" style="font-size:12.5px">Probar un testamento:</span>${selSucesor}
                <div class="seg" id="s-mod">${Object.keys(S().NOMBRES_MODELO).map(k => `<button data-m="${k}" class="${(sim ? sim.modelo : test.modelo || 'mejora') === k ? 'activo' : ''}">${esc(S().NOMBRES_MODELO[k])}</button>`).join('')}</div>
                ${sim ? `<button class="btn chico" id="s-otorgar">📜 Otorgarlo</button><button class="btn chico fant" id="s-limpiar">Descartar</button>` : ''}</div>
              <div class="pergamino">${planHTML(E, plan, { simulador: true })}</div></div>
          </div>
          <div class="col">
            <div class="tarjeta"><div class="t-cab"><h3>${esc(der.n)}</h3></div><p class="serif" style="font-size:14px;line-height:1.55;margin:0 0 8px">${esc(der.t)}</p>
              <table class="tabla"><tbody>
                <tr><td class="tenue">Reservado a los hijos</td><td class="r">${U.pct(r.total)} (con ${nH} ${nH === 1 ? 'hijo' : 'hijos'})</td></tr>
                <tr><td class="tenue">Libre disposición</td><td class="r">${U.pct(r.libre)}</td></tr>
                <tr><td class="tenue">Viudedad / usufructo</td><td class="r">${U.pct(der.usufructo)}</td></tr>
                <tr><td class="tenue">Pactos sucesorios</td><td class="r">${der.pactos ? 'permitidos' : 'no permitidos'}</td></tr>
                <tr><td class="tenue">Impuesto de sucesiones</td><td class="r">${esc(Comp().nombreRegion(regF))}: ${bs >= .985 ? 'casi exento' : bs > 0 ? 'bonifica el ' + U.pct(bs) : 'sin bonificación'}</td></tr></tbody></table></div>
            <div class="tarjeta"><div class="t-cab"><h3>Tu testamento</h3></div>
              ${otorgado ? `<p style="margin:0 0 6px">Otorgado en <b>${test.otorgado}</b>. Sucesor: <b>${esc(test.sucesor && E.personas[test.sucesor] ? P().nombre(E.personas[test.sucesor]) : 'según la ley')}</b>. ${esc(S().NOMBRES_MODELO[test.modelo] || '')}.</p>` : `<p class="mal" style="margin:0 0 6px"><b>Sin testamento.</b> Hoy heredaría ${prev ? '<b>' + esc(P().nombre(prev)) + '</b>' : 'nadie'}, por orden de la ley.</p>`}
              <div class="fila">${UI.botonGestion('testamento', {}, '📜 ' + (otorgado ? 'Cambiar el testamento' : 'Otorgar testamento'), 'prim')}</div></div>
            <div class="tarjeta"><div class="t-cab"><h3>Preparar la herencia</h3><span class="tenue" style="font-size:12px">${cs.pts} de ${cs.ptsMax} ◆</span></div>${Comp().gestiones('sucesion', { excluir: ['simulador', 'testamento'] })}</div>
            ${cs.ultimaHerencia ? `<div class="tarjeta clic" id="s-ult"><div class="t-cab"><h3>Última herencia</h3><span class="tenue" style="font-size:12px">${cs.ultimaHerencia.anio}</span></div><p style="margin:0">${esc(cs.ultimaHerencia.difunto.nombre)}: ${esc(U.din(cs.ultimaHerencia.masa.neto))} de caudal${cs.ultimaHerencia.impuestos ? `, ${esc(U.din(cs.ultimaHerencia.impuestos))} de impuestos` : ''}. <span class="laton">Ver el reparto →</span></p></div>` : ''}
          </div></div>`;
      const ss = UI.$('#s-suc', el);
      const cambiar = () => { const id = ss.value; const m = E.ui.simTest ? E.ui.simTest.modelo : (test.modelo || 'mejora'); E.ui.simTest = id ? { sucesor: id, modelo: m } : null; C.App.refrescar(); };
      ss.onchange = cambiar;
      UI.$$('#s-mod button', el).forEach(b => b.onclick = () => { const id = ss.value || (cand[0] && cand[0].id); if (!id) return; E.ui.simTest = { sucesor: id, modelo: b.dataset.m }; C.App.refrescar(); });
      const ot = UI.$('#s-otorgar', el); if (ot) ot.onclick = () => UI.gestion('testamento', { sucesor: sim.sucesor, modelo: sim.modelo });
      const li = UI.$('#s-limpiar', el); if (li) li.onclick = () => { E.ui.simTest = null; C.App.refrescar(); };
      const ul = UI.$('#s-ult', el); if (ul) ul.onclick = () => C.Pantallas.sucesion.modalHerencia(cs.ultimaHerencia, true);
    },

    /* Vista a pantalla completa del simulador (la usa la gestión «simulador») */
    simulador() {
      const E = C.E, J = P().jefe(E); if (!J) return;
      const plan = S().calcular(E, J.id);
      UI.modal({ titulo: 'Si murieras hoy', icono: '⚖', clase: 'ancho', cuerpo: `<div class="pergamino">${planHTML(E, plan, { simulador: true })}</div>` });
    },

    /* La herencia que acaba de ocurrir. revision: solo repaso, sin efectos al cerrar */
    modalHerencia(plan, revision) {
      const E = C.E;
      const cuerpo = `<div class="pergamino"><div style="font-family:var(--display);font-size:24px;line-height:1.15;margin-bottom:2px">${esc(plan.difunto.nombre)}</div>
        <div class="tenue" style="margin-bottom:10px">Murió con ${plan.difunto.edad} años · ${plan.anio}${plan.sucesor ? ` · hereda la casa <b>${esc(plan.sucesor.nombre)}</b>${plan.sucesor.porTestamento ? ' (por testamento)' : ''}` : ''}</div>
        ${plan.insolvente ? '<div class="nota mal"><b>Herencia en ruina.</b> Las deudas se lo llevan todo.</div>' : ''}${planHTML(E, plan, {})}</div>`;
      const m = UI.modal({ titulo: revision ? 'Herencia de ' + esc(plan.difunto.nombre) : 'Muere ' + esc(plan.difunto.nombre), icono: '🕯', cuerpo, clase: 'ancho', sinCerrar: !revision,
        pie: `<button class="btn prim" id="h-ok">${revision ? 'Cerrar' : 'La casa sigue'}</button>`, alCerrar: () => { if (!revision) { E.ui.herencia = null; setTimeout(() => { C.App.refrescar(); C.App.revisarPendientes(); }, 0); } } });
      UI.$('#h-ok', m.el).onclick = () => m.cerrar();
    }
  };
})(window.ESPANA);
