/* Crónica: el relato año a año de la casa, con filtros y descarga en texto. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, esc = U.esc, D = () => C.DATA;
  C.Pantallas = C.Pantallas || {};
  const FILTROS = [['todo', 'Todo'], ['hito', 'Hitos'], ['fam', 'Familia'], ['din', 'Dinero'], ['bien', 'Alegrías'], ['mal', 'Reveses']];

  C.Pantallas.cronica = {
    render(el) {
      const E = C.E, f = (E.ui.cronFiltro || 'todo'), lim = E.ui.cronLim || 160;
      const todas = E.cronica.filter(c => f === 'todo' || c.k === f);
      const vistas = todas.slice(-lim).reverse();
      let html = '', anio = null, epoca = null;
      for (const c of vistas) {
        if (c.a !== anio) {
          anio = c.a;
          const ep = D().epoca(c.a);
          const nueva = ep.id !== epoca; epoca = ep.id;
          html += `<div class="cron-anio num">${c.a}${nueva ? `<small>${esc(ep.n)}</small>` : ''}</div>`;
        }
        html += `<div class="cron-it ${c.k}"><i></i><span>${esc(c.t)}</span></div>`;
      }
      el.innerHTML = `<div class="cab"><div><h1>Crónica</h1><div class="sub">Lo que ha vivido la casa ${esc(E.casa.apellido)} desde ${E.meta.anioInicio}.</div></div><button class="btn" id="cr-txt">⬇ Descargar (.txt)</button></div>
        <div class="seg" style="margin-bottom:14px">${FILTROS.map(([k, n]) => `<button data-f="${k}" class="${f === k ? 'activo' : ''}">${n}</button>`).join('')}</div>
        <div class="tarjeta">${html || '<div class="vacio">No hay nada en esta categoría.</div>'}${todas.length > vistas.length ? '<div style="text-align:center;margin-top:12px"><button class="btn" id="cr-mas">Mostrar anteriores</button></div>' : ''}</div>`;
      UI.$$('[data-f]', el).forEach(b => b.onclick = () => { E.ui.cronFiltro = b.dataset.f; E.ui.cronLim = 160; C.App.refrescar(true); });
      const mas = UI.$('#cr-mas', el); if (mas) mas.onclick = () => { E.ui.cronLim = lim + 200; C.App.refrescar(); };
      UI.$('#cr-txt', el).onclick = () => {
        const txt = `CRÓNICA DE LA CASA ${E.casa.apellido.toUpperCase()}\n${E.meta.anioInicio}–${E.anio}\n\n` + E.cronica.map(c => `${c.a}. ${c.t}`).join('\n') + '\n';
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
        a.download = 'cronica-casa-' + E.casa.apellido.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      };
    }
  };
})(window.ESPANA);
