/* La casa: panel principal con las cuentas del año, las gestiones y la evolución del patrimonio. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, Comp = () => C.Comp, esc = U.esc, D = () => C.DATA, P = () => C.Personas, Pat = () => C.Patrimonio;
  C.Pantallas = C.Pantallas || {};

  const alertas = (E, J, plan) => {
    const a = [];
    const edad = J ? P().edad(E, J) : 0;
    const test = E.casa.testamento && E.casa.testamento.otorgado != null;
    if (J && !test && (edad >= 45 || P().hijos(E, J).length >= 2)) a.push({ t: 'Sin testamento', d: 'Si mueres ahora, la herencia se reparte como dice la ley y quizá no como querrías.', ir: 'sucesion', cl: 'mal' });
    if (plan && plan.liquidez && plan.liquidez.falta > 0) a.push({ t: 'Herencia sin liquidez', d: `Si murieras hoy faltarían ${U.din(plan.liquidez.falta)} para pagar legítimas e impuestos: habría que vender o endeudarse.`, ir: 'sucesion', cl: edad >= 55 ? 'mal' : 'alerta' });
    const b = C.Casa.balance(E);
    if (b.saldo < -.05 * U.RHO) a.push({ t: 'Gastos por encima de los ingresos', d: `La casa gasta unos ${U.din(b.gasto)} al año y le entran unos ${U.din(b.ingreso)}. Revisa el modo de vida o busca nuevos ingresos.`, ir: null, cl: 'alerta' });
    if (J && J.salud != null && J.salud < 35 && edad >= 40) a.push({ t: 'Salud delicada', d: `${P().nombre(J)} anda mal de salud: conviene tener la sucesión preparada.`, ir: 'sucesion', cl: 'alerta' });
    if (E.casa.tutela) { const t = E.personas[E.casa.tutela.tutor]; a.push({ t: 'Casa bajo tutela', d: `El jefe es menor de edad: ${t ? P().nombre(t) + ' la administra' : 'la casa se administra con un tutor'} hasta ${E.casa.tutela.hasta}. Solo hay dos gestiones al año.`, ir: null, cl: 'alerta' }); }
    const tensas = E.empresas.filter(em => em.clima != null && em.clima < 40);
    if (tensas.length) a.push({ t: 'Plantilla descontenta', d: `${tensas.slice(0, 2).map(em => '«' + em.nombre + '»').join(' y ')}${tensas.length > 2 ? ' y otras' : ''}: el clima laboral es malo y puede acabar en huelga. Revisa los sueldos o el rumbo de la empresa.`, ir: 'negocios', cl: 'alerta' });
    const novios = E.ajustes.bodasSolas ? [] : C.Familia.casables(E).filter(p => P().edad(E, p) >= 18);
    if (novios.length) a.push({ t: 'Bodas por concertar', d: `${novios.slice(0, 3).map(p => P().nombre(p)).join(', ')}${novios.length > 3 ? ' y otros' : ''} ${novios.length === 1 ? 'está' : 'están'} en edad de casarse. Puedes buscarles pareja ahora o esperar a que lleguen propuestas.`, gestion: 'casar', args: { persona: novios[0].id }, boton: '💍 Concertar boda', cl: '' });
    return a.slice(0, 4);
  };

  C.Pantallas.casa = {
    render(el) {
      const E = C.E, cs = E.casa, J = P().jefe(E), I = E.informe;
      const neto = Pat().neto(E), liq = Pat().liquidez(E), d = Pat().desglose(E);
      const delta = I ? neto - I.pat0 : 0;
      const sinAnios = E.anio === E.meta.anioInicio;
      let plan = null; try { plan = J ? C.Sucesion.calcular(E, J.id) : null; } catch (e) { plan = null; }
      const al = E.meta.fin ? [] : alertas(E, J, plan);
      const marcas = cs.linaje.map(id => E.personas[id]).filter(p => p && p.mue).map((p, i) => ({ x: p.mue, t: `<div class="tt-t">Muere ${esc(P().nombre(p))}</div><div class="tt-f"><span>Generación</span><b>${i + 1}.ª</b></div>` }));
      const serie = E.serie.map(s => [s.a, s.n]);
      const titulo = Comp().titulo(E);
      const ult = E.cronica.slice(-9).reverse();

      el.innerHTML = `
        <div class="casa-cab"><div class="esc">${C.Escudo.deCasa(E, 78)}</div><div style="min-width:0"><h1>${esc(cs.nombre)}</h1>
          <div class="sub">${J ? `${esc(P().nombre(J, true))} · ${P().edad(E, J)} años${J.oficio && !J.estudia ? ' · ' + esc((C.Carreras.nombreOficio(E, J) || '').toLowerCase()) : ''}` : 'Sin jefe'}</div>
          <div class="etqs">${Comp().etq(esc(Comp().clase(E)), 'oro')}${titulo ? Comp().etq(esc(titulo), 'oro') : ''}${Comp().etq(esc(cs.generacion + '.ª generación'))}${Comp().etq(esc(Comp().lugar(E)))}${Comp().etq(esc(D().derechos[cs.vecindad].corto), '', esc(D().derechos[cs.vecindad].t))}${cs.mayorazgo && E.anio < 1841 ? Comp().etq('Mayorazgo', 'azul', 'Una parte del patrimonio está vinculada: pasa íntegra al sucesor.') : ''}</div></div></div>
        ${E.meta.fin ? `<div class="nota ${E.meta.fin.tipo === 'extincion' ? 'mal' : 'bien'}"><b>${E.meta.fin.tipo === 'extincion' ? 'La casa se ha extinguido.' : 'La crónica ha llegado al presente.'}</b> <button class="btn chico" id="c-fin" style="margin-left:8px">🏁 Ver el final</button></div>` : ''}
        ${al.map(a => `<div class="nota ${a.cl}"><b>${esc(a.t)}.</b> ${esc(a.d)} ${a.ir ? `<button class="btn chico" data-ir="${a.ir}" style="margin-left:6px">Ir a ${({ sucesion: 'Sucesión', negocios: 'Negocios' })[a.ir] || a.ir}</button>` : ''}${a.gestion ? `<span style="margin-left:6px">${UI.botonGestion(a.gestion, a.args || {}, a.boton || '', 'chico')}</span>` : ''}</div>`).join('')}
        <div class="grid g4 compacto" style="margin-bottom:14px">
          <div class="tarjeta">${Comp().kpi('Patrimonio neto', esc(U.din(neto)), `${Comp().rhoTxt(neto)} rentas medias${I && !sinAnios ? ' · ' + Comp().delta(delta) : ''}`, `<div class="tt-t">Patrimonio neto</div><div class="tt-f"><span>Bienes</span><b>${esc(U.din(d.bienes))}</b></div><div class="tt-f"><span>Empresas</span><b>${esc(U.din(d.empresas))}</b></div><div class="tt-f"><span>Cartera</span><b>${esc(U.din(d.cartera))}</b></div><div class="tt-f"><span>Efectivo</span><b>${esc(U.din(d.efectivo))}</b></div><div class="tt-f"><span>Deudas</span><b>−${esc(U.din(d.deudas))}</b></div>`)}</div>
          <div class="tarjeta">${Comp().kpi('Liquidez', esc(U.din(liq)), `efectivo ${esc(U.din(d.efectivo))}`, '<div class="tt-t">Liquidez</div>Efectivo más cartera de valores: lo que puedes gastar sin vender bienes.')}</div>
          <div class="tarjeta">${Comp().medida('Prestigio', cs.prestigio, '<div class="tt-t">Prestigio</div>Cuánto vale tu apellido en sociedad: fortuna, título, obras, modo de vida y fama.', 'var(--laton)')}<div style="height:12px"></div>${Comp().medida('Influencia', cs.influencia, '<div class="tt-t">Influencia</div>Peso político y de relaciones: cargos, títulos, amigos bien situados.', 'var(--azur)')}</div>
          <div class="tarjeta"><div class="kpi"><span class="l">Familia</span><span class="v">${P().vivos(E).filter(p => p.rama === 'casa').length}</span><span class="d">en la casa · ${P().vivos(E).filter(p => p.rama !== 'casa').length} fuera</span></div></div>
        </div>
        <div class="grid g-dash">
          <div class="col">
            <div class="tarjeta"><div class="t-cab"><h3>El año ${I ? I.anio : E.anio}</h3>${I && !sinAnios ? `<span class="tenue" style="font-size:12px">patrimonio ${Comp().delta(delta)}</span>` : ''}</div>
              ${sinAnios ? '<p class="tenue" style="margin:0">Todavía no ha pasado ningún año. Pon la casa en orden —casa a los tuyos, revisa el patrimonio, otorga testamento— y pulsa <b>▶ Un año</b>.</p>' : `<div class="informe-t"><div><div class="sub-h" style="margin-top:0">Ingresos</div>${Comp().filasInforme(I.ingresos, 'Sin ingresos.')}</div><div><div class="sub-h" style="margin-top:0">Gastos</div>${Comp().filasInforme(Object.assign({}, I.gastos, I.impuestos ? { Impuestos: I.impuestos } : {}), 'Sin gastos.')}</div></div>
              ${I.sucesos.length ? `<div class="sub-h">Sucesos</div><div class="sucesos">${I.sucesos.slice(0, 10).map(s => `<div class="suceso ${s.k}"><i></i><span>${esc(s.t)}</span></div>`).join('')}</div>` : ''}`}</div>
            <div class="tarjeta"><div class="t-cab"><h3>Evolución del patrimonio</h3><span class="tenue" style="font-size:11.5px">en rentas medias · escala logarítmica</span></div>
              ${C.Graf.linea({ series: [{ nombre: 'Patrimonio neto', color: '#D6A648', datos: serie, grosor: 2.2, area: true, fmt: (v, x) => `${U.d1(v)} ρ · ${U.din(v * U.RHO, { anio: x })}` }], log: true, alto: 190, marcas, etiqueta: 'Evolución del patrimonio' })}</div>
          </div>
          <div class="col">
            <div class="tarjeta"><div class="t-cab"><h3>Gestiones de la casa</h3><span class="tenue" style="font-size:12px">${cs.pts} de ${cs.ptsMax} ◆ este año</span></div><div>${Comp().gestiones('casa')}</div></div>
            <div class="tarjeta"><div class="t-cab"><h3>Lo último de la crónica</h3><button class="btn chico fant" data-ir="cronica">Toda la crónica →</button></div>
              <div class="sucesos">${ult.map(c => `<div class="suceso ${c.k}"><i></i><span><b class="tenue num">${c.a}</b> ${esc(c.t)}</span></div>`).join('') || '<div class="tenue">Aún no hay nada escrito.</div>'}</div></div>
          </div>
        </div>`;
      const bf = UI.$('#c-fin', el); if (bf) bf.onclick = () => C.Pantallas.final.modal();
    }
  };
})(window.ESPANA);
