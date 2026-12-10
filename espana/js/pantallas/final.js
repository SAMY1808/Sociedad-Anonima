/* Final de la crónica: puntuación, grado alcanzado y epitafio de la casa. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, esc = U.esc;
  C.Pantallas = C.Pantallas || {};

  C.Pantallas.final = {
    modal() {
      const E = C.E, f = E.meta.fin; if (!f) return;
      const s = C.Puntuacion.calcular(E), ext = f.tipo === 'extincion';
      const maxPts = Math.max(1, ...s.partes.map(p => Math.abs(p.pts)));
      const cuerpo = `<div class="final">
        <div style="line-height:0;display:flex;justify-content:center;margin-bottom:6px">${C.Escudo.deCasa(E, 84)}</div>
        <div class="tenue" style="letter-spacing:.2em;text-transform:uppercase;font-size:11px">${ext ? 'La casa se extingue' : 'La crónica llega al presente'} · ${f.anio}</div>
        <div class="grado">${esc(s.grado)}</div>
        <div class="total num">${s.total}<span class="tenue" style="font-size:16px;font-family:var(--ui)"> puntos</span></div>
        <p class="epitafio serif">${esc(C.Puntuacion.epitafio(E))}</p>
        <div class="partes">${s.partes.map(p => `<span>${esc(p.t)} <span class="tenue">· ${esc(p.v)}</span></span><b class="num ${p.pts < 0 ? 'mal' : ''}">${p.pts > 0 ? '+' : ''}${p.pts}</b><div class="barra-h"><i style="width:${Math.abs(p.pts) / maxPts * 100}%;${p.pts < 0 ? 'background:var(--lacre)' : ''}"></i></div>`).join('')}</div></div>`;
      const m = UI.modal({ titulo: ext ? 'Fin de la casa' : 'Fin de la crónica', icono: ext ? '🕯' : '🏛', cuerpo, clase: 'medio',
        pie: `<button class="btn" id="f-ver">📜 Leer la crónica</button><button class="btn" id="f-guardar">💾 Guardar</button><button class="btn prim" id="f-nueva">✦ Fundar otra casa</button>` });
      UI.$('#f-ver', m.el).onclick = () => { m.cerrar(); C.App.ir('cronica'); };
      UI.$('#f-guardar', m.el).onclick = () => C.Guardado.guardar(E.meta.slot || null).then(r => UI.toast(esc(r.msg), r.ok ? 'bien' : 'mal'));
      UI.$('#f-nueva', m.el).onclick = () => { m.cerrar(); C.Guardado.guardar(E.meta.slot || null).then(() => C.Pantallas.creacion.render(document.getElementById('app'))); };
    }
  };
})(window.ESPANA);
