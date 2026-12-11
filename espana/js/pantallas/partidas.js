/* Partidas guardadas, ajustes y ayuda. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, esc = U.esc;
  C.Pantallas = C.Pantallas || {};

  const fecha = t => { try { return new Date(t).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const fila = (p, actual) => `<div class="it"><span class="ic">${C.Escudo.svg(U.hash(p.apellido + '|' + p.region), { tam: 26 })}</span><div class="cuerpo"><b>${esc(p.nombre)} ${actual ? '<span class="etq oro">Actual</span>' : ''} ${p.fin ? `<span class="etq">${p.fin === 'extincion' ? 'extinguida' : 'terminada'}</span>` : ''}</b><span class="d">${esc(p.jefe)} · ${p.anio} · ${p.generacion}.ª generación · ${esc(U.din(p.neto, { anio: p.anio }))} · ${fecha(p.guardado)}</span></div>
    <button class="btn chico" data-cargar="${p.id}">Cargar</button><button class="btn chico peligro" data-borrar="${p.id}" aria-label="Borrar partida">🗑</button></div>`;

  const P_ = C.Pantallas.partidas = {
    render(el) {
      const E = C.E, lista = C.Guardado.listar();
      el.innerHTML = `<div class="cab"><div><h1>Partidas</h1><div class="sub">La partida se guarda sola cada dos años en este navegador. Exporta un archivo para llevarla contigo o hacer copias.</div></div></div>
        <div class="fila" style="margin-bottom:14px;gap:8px"><button class="btn prim" id="g-guardar">💾 Guardar ahora</button><button class="btn" id="g-nueva">📄 Guardar como…</button><button class="btn" id="g-exp">⬇ Exportar (.json)</button><label class="btn">⬆ Importar<input type="file" accept=".json,application/json" id="g-imp" hidden></label><button class="btn" id="g-menu">🏠 Menú principal</button></div>
        <div class="grid g-dash">
          <div class="tarjeta"><h3>Partidas guardadas</h3><div class="lista">${lista.map(p => fila(p, p.id === E.meta.slot)).join('') || '<div class="vacio">Aún no hay partidas.</div>'}</div></div>
          <div class="col">
            <div class="tarjeta"><h3>Ajustes</h3>
              <label class="fila" style="gap:10px;align-items:flex-start;flex-wrap:nowrap;cursor:pointer"><input type="checkbox" id="a-auto" ${E.ajustes.auto ? 'checked' : ''} style="margin-top:3px"><span><b>Decisiones automáticas</b><br><span class="tenue" style="font-size:12.5px">Cuando surja un dilema, la casa lo resuelve por ti con la opción más prudente. Para avanzar rápido; pierdes el control de los momentos clave.</span></span></label>
              <label class="fila" style="gap:10px;align-items:flex-start;flex-wrap:nowrap;cursor:pointer;margin-top:10px"><input type="checkbox" id="a-bodas" ${E.ajustes.bodasSolas ? 'checked' : ''} style="margin-top:3px"><span><b>Dejar que los míos se casen solos</b><br><span class="tenue" style="font-size:12.5px">Por defecto, cuando alguien de la casa está en edad de casarse te llegan propuestas y eliges con quién. Si lo marcas, se casarán con quien se les presente.</span></span></label>
              <label class="fila" style="gap:10px;align-items:flex-start;flex-wrap:nowrap;cursor:pointer;margin-top:10px"><input type="checkbox" id="a-bautizo" ${E.ajustes.bautizo !== false ? 'checked' : ''} style="margin-top:3px"><span><b>Elegir el nombre de mis hijos</b><br><span class="tenue" style="font-size:12.5px">Cuando nace un hijo tuyo, eliges cómo se llama. Si lo desmarcas, la familia le pone el nombre que toque. (Siempre puedes cambiar el nombre de alguien de la casa desde su ficha.)</span></span></label>
            </div>
            <div class="tarjeta"><h3>Sobre el juego</h3><p class="tenue" style="font-size:12.5px;margin:0 0 8px">Sociedad Anónima: España ${esc(C.VERSION)}. Personajes, fincas, empresas y títulos son inventados. Las leyes y los impuestos están estilizados con fines de juego: no son asesoramiento jurídico ni fiscal.</p><button class="btn chico" id="g-ayuda">❓ Cómo se juega</button></div>
          </div></div>`;
      P_.enlazar(el);
    },
    enlazar(el) {
      const E = C.E;
      UI.$('#g-guardar', el).onclick = () => C.Guardado.guardar(E.meta.slot || null).then(r => { UI.toast(esc(r.msg), r.ok ? 'bien' : 'mal'); C.App.refrescar(); });
      UI.$('#g-nueva', el).onclick = () => UI.pedir({ titulo: 'Guardar como…', etiqueta: 'Nombre de la partida', valor: E.meta.nombrePartida || '', si: 'Guardar' }).then(n => {
        if (!n) return; E.meta.slot = null; E.meta.nombrePartida = U.limpia(n, 40);
        C.Guardado.guardar(null, E.meta.nombrePartida).then(r => { UI.toast(esc(r.msg), r.ok ? 'bien' : 'mal'); C.App.refrescar(); });
      });
      UI.$('#g-exp', el).onclick = () => C.Guardado.exportar();
      UI.$('#g-imp', el).onchange = e => { const f = e.target.files[0]; if (f) C.Guardado.importar(f).then(r => { if (r.ok) C.App.comenzar(); else UI.toast(esc(r.msg), 'mal'); }); };
      UI.$('#g-menu', el).onclick = () => C.Guardado.guardar(E.meta.slot || null).then(() => { UI.cerrarModales(); C.Pantallas.inicio.render(document.getElementById('app')); });
      UI.$('#a-auto', el).onchange = e => { E.ajustes.auto = e.target.checked; UI.toast(E.ajustes.auto ? 'Las decisiones se resolverán solas.' : 'Las decisiones vuelven a ser tuyas.'); };
      UI.$('#a-bodas', el).onchange = e => { E.ajustes.bodasSolas = e.target.checked; UI.toast(E.ajustes.bodasSolas ? 'Los tuyos se casarán por su cuenta.' : 'Volverás a elegir con quién se casan los tuyos.'); };
      UI.$('#a-bautizo', el).onchange = e => { E.ajustes.bautizo = e.target.checked; UI.toast(E.ajustes.bautizo ? 'Elegirás el nombre de tus hijos.' : 'Los niños recibirán el nombre que toque.'); };
      UI.$('#g-ayuda', el).onclick = () => C.App.ayuda();
      UI.$$('[data-cargar]', el).forEach(b => b.onclick = () => C.Guardado.cargar(b.dataset.cargar).then(r => r.ok ? C.App.comenzar() : UI.toast(esc(r.msg), 'mal')));
      UI.$$('[data-borrar]', el).forEach(b => b.onclick = () => UI.confirmar({ titulo: 'Borrar partida', texto: 'Se borrará para siempre. ¿Seguro?', si: 'Borrar', peligro: true }).then(ok => { if (ok) C.Guardado.borrar(b.dataset.borrar).then(() => C.App.refrescar()); }));
    },
    modalCargar() {
      const lista = C.Guardado.listar();
      const m = UI.modal({ titulo: 'Cargar partida', icono: '📂', cuerpo: `<div class="lista">${lista.map(p => fila(p, false)).join('')}</div>` });
      UI.$$('[data-cargar]', m.el).forEach(b => b.onclick = () => C.Guardado.cargar(b.dataset.cargar).then(r => { if (r.ok) { m.cerrar(); C.App.comenzar(); } else UI.toast(esc(r.msg), 'mal'); }));
      UI.$$('[data-borrar]', m.el).forEach(b => b.onclick = () => UI.confirmar({ titulo: 'Borrar partida', texto: 'Se borrará para siempre. ¿Seguro?', si: 'Borrar', peligro: true }).then(ok => { if (ok) C.Guardado.borrar(b.dataset.borrar).then(() => { m.cerrar(); C.Pantallas.partidas.modalCargar(); }); }));
    }
  };
})(window.ESPANA);
