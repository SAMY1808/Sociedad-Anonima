/* España: la época, el mapa de comunidades (derecho civil, sucesiones, dónde están tus bienes) y los hitos ya vividos. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, Comp = () => C.Comp, esc = U.esc, D = () => C.DATA;
  C.Pantallas = C.Pantallas || {};
  const MODOS = [['derecho', 'Derecho civil'], ['fiscal', 'Impuesto de sucesiones'], ['bienes', 'Tus bienes']];
  const fraseCiclo = c => c < -.6 ? 'depresión' : c < -.25 ? 'recesión' : c < .15 ? 'estancamiento' : c < .5 ? 'crecimiento' : 'auge';

  const regionModal = (E, id) => {
    const r = D().region(id), der = D().derechos[r.der], bs = D().bonifSuc(id, E.anio), bp = D().bonifPat(id, E.anio);
    const bienes = E.bienes.filter(b => b.region === id), emp = E.empresas.filter(e => e.region === id);
    const voc = Object.keys(r.voc).sort((a, b) => r.voc[b] - r.voc[a]).slice(0, 4).map(k => { const s = D().sector(k); return s ? `${s.ic} ${s.n}` : ''; }).filter(Boolean);
    const cuerpo = `<p class="serif" style="font-size:15px;line-height:1.6;margin-top:0">${esc(r.car)}</p>
      <table class="tabla"><tbody>
        <tr><td class="tenue">Capital</td><td>${esc(r.cap)}</td></tr>
        <tr><td class="tenue">Derecho civil</td><td><b>${esc(der.n)}</b><br><span class="tenue" style="font-size:12.5px">${esc(der.t)}</span></td></tr>
        <tr><td class="tenue">Impuesto de sucesiones</td><td>${E.anio < 1997 ? 'Todavía sin diferencias entre comunidades (se cede a las autonomías en 1997).' : bs >= .985 ? 'Casi exento para hijos y cónyuge.' : bs > 0 ? `Bonifica el ${U.pct(bs)} de la cuota entre familiares directos.` : 'Sin bonificación: se paga la cuota estatal completa.'}</td></tr>
        ${E.anio >= 2008 ? `<tr><td class="tenue">Impuesto de patrimonio</td><td>${bp >= .985 ? 'Casi exento' : bp > 0 ? 'Bonificado el ' + U.pct(bp) : 'Se paga'}</td></tr>` : ''}
        <tr><td class="tenue">Negocios que mejor rinden</td><td>${esc(voc.join(' · ') || '—')}</td></tr>
        ${bienes.length || emp.length ? `<tr><td class="tenue">Tus bienes aquí</td><td>${bienes.map(b => esc(b.nombre)).concat(emp.map(e => esc(e.nombre))).join(', ')}</td></tr>` : ''}
        ${E.casa.region === id ? '<tr><td class="tenue">Tu casa</td><td>Resides aquí: ' + esc(Comp().nombreCiudad(E.casa.ciudad)) + '</td></tr>' : ''}</tbody></table>`;
    const cambia = E.casa.region !== id && C.Acciones.get('residir');
    UI.modal({ titulo: esc(r.n), icono: '🗺', cuerpo, clase: 'medio', pie: cambia ? UI.botonGestion('residir', { region: id }, '🧳 Trasladar la residencia aquí') : null });
  };

  C.Pantallas.mundo = {
    render(el) {
      const E = C.E, ep = D().epoca(E.anio), sig = D().epocaSiguiente(E.anio), modo = E.ui.mapaModo || 'derecho', M = E.mundo;
      const vividos = D().hitos.filter(h => h.a >= E.meta.anioInicio && h.a <= E.anio).sort((a, b) => b.a - a.a);
      el.innerHTML = `<div class="cab"><div><h1>España en ${E.anio}</h1><div class="sub">${esc(ep.n)} · ${esc(ep.reg)}</div></div></div>
        <div class="tarjeta" style="margin-bottom:14px"><p class="serif" style="font-size:15.5px;line-height:1.65;margin:0">${esc(ep.t)}</p>${sig ? `<p class="tenue" style="font-size:12.5px;margin:10px 0 0">La siguiente época empieza en ${sig.desde}.</p>` : ''}</div>
        <div class="grid g-dash">
          <div class="tarjeta"><div class="t-cab"><h3>Comunidades autónomas</h3><div class="seg" id="m-modo">${MODOS.map(([k, n]) => `<button data-m="${k}" class="${modo === k ? 'activo' : ''}">${n}</button>`).join('')}</div></div>
            ${C.Mapa.svg(E, modo)}${C.Mapa.leyenda(modo, E)}<p class="tenue" style="font-size:12px;margin:8px 0 0">Cada casilla es una comunidad (el dibujo es esquemático). ● marca dónde tienes bienes. Pulsa una para ver su carácter, su derecho y sus impuestos.</p></div>
          <div class="col">
            <div class="tarjeta"><div class="t-cab"><h3>Termómetro económico</h3></div>
              <table class="tabla"><tbody>
                <tr><td class="tenue">Coyuntura</td><td class="r"><b>${fraseCiclo(M.ciclo)}</b></td></tr>
                <tr><td class="tenue">Precio de la tierra</td><td class="r">×${U.d2(M.idx.tierra)}</td></tr>
                <tr><td class="tenue">Precio de los inmuebles</td><td class="r">×${U.d2(M.idx.inmueble)}</td></tr>
                <tr><td class="tenue">Bolsa</td><td class="r">${E.anio < 1831 ? 'aún no existe' : '×' + U.d2(M.idx.bolsa)}</td></tr>
                <tr><td class="tenue">Coste real del dinero</td><td class="r">${U.d1(U.serie('tipoReal', E.anio) * 100)} %</td></tr>
                <tr><td class="tenue">Crecimiento de la renta</td><td class="r">${U.d1(U.serie('crec', E.anio) * 100)} % anual</td></tr>
              </tbody></table><p class="tenue" style="font-size:12px;margin:8px 0 0">Los índices parten de 1,00 cuando empezaste la crónica.</p></div>
            <div class="tarjeta"><div class="t-cab"><h3>Lo que has vivido</h3></div>
              <div class="lista" style="max-height:340px;overflow:auto">${vividos.map(h => `<div class="it" data-hito="${h.id}" style="align-items:flex-start;cursor:pointer"><span class="num laton" style="font-family:var(--display);font-size:18px;min-width:44px">${h.a}</span><div class="cuerpo"><b>${esc(h.t)}</b></div></div>`).join('') || '<div class="vacio">Todavía no ha pasado nada digno de la historia.</div>'}</div></div>
          </div></div>`;
      UI.$$('#m-modo button', el).forEach(b => b.onclick = () => { E.ui.mapaModo = b.dataset.m; C.App.refrescar(); });
      UI.$$('.tile', el).forEach(t => t.onclick = () => regionModal(E, t.dataset.region));
      UI.$$('[data-hito]', el).forEach(r => r.onclick = () => { const h = D().hito(r.dataset.hito); if (h) UI.modal({ titulo: esc(h.t), icono: '📜', cuerpo: `<div class="hito-cab"><span class="anio num">${h.a}</span><span class="tenue">${esc(D().epoca(h.a).n)}</span></div><p class="serif" style="font-size:15.5px;line-height:1.65">${esc(h.txt)}</p>`, clase: 'medio' }); });
    }
  };
})(window.ESPANA);
