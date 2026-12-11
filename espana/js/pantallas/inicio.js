/* Pantalla de título: continuar, nueva casa, cargar e importar. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, esc = U.esc;
  C.Pantallas = C.Pantallas || {};

  C.Pantallas.inicio = {
    render(el) {
      C.E = null;
      const partidas = C.Guardado.listar();
      const u = partidas[0];
      const fondo = [11, 29, 47, 5, 83, 61, 19, 71, 37].map((s, i) => `<div style="margin:0 -6px;opacity:${(.45 + (i % 3) * .15).toFixed(2)};transform:translateY(${(i % 2) * 14}px)">${C.Escudo.svg(s * 7919, { tam: 92, corona: ['conde', 'marques', null, 'duque', 'vizconde'][i % 5] })}</div>`).join('');
      el.innerHTML = `<div class="inicio">
        <div class="inicio-fondo" style="align-items:flex-end;padding-bottom:18px;flex-wrap:nowrap;overflow:hidden">${fondo}</div>
        <div class="inicio-caja">
          ${C.Escudo.svg(2025, { tam: 86, corona: 'conde' })}
          <h1>SOCIEDAD ANÓNIMA</h1>
          <div class="pais">ESPAÑA</div>
          <p class="inicio-lema">Una casa, un apellido, doscientos años de historia</p>
          <div class="franja"><i></i><i></i><i></i></div>
          <div class="col" style="gap:10px;margin-top:24px;width:min(380px,100%)">
            ${u ? `<button class="btn prim" id="i-cont" style="padding:12px">▶ Continuar: ${esc(u.nombre)} <span style="opacity:.7">· ${u.anio}</span></button>` : ''}
            <button class="btn ${u ? '' : 'prim'}" id="i-nueva" style="padding:12px">✦ Fundar una casa</button>
            ${partidas.length ? `<button class="btn" id="i-cargar" style="padding:12px">📂 Cargar partida (${partidas.length})</button>` : ''}
            <label class="btn" style="padding:12px">⬆ Importar partida (.json)<input type="file" accept=".json,application/json" id="i-imp" hidden></label>
          </div>
          <p class="tenue" style="font-size:11.5px;margin-top:26px;max-width:540px;text-align:center;line-height:1.55">Funda una casa en cualquier año entre 1800 y hoy y haz que su apellido sobreviva: reparte herencias entre legítimas y mayorazgos, defiende la fortuna de las guerras y las crisis, y lleva la casa de generación en generación. Los personajes, fincas y títulos son inventados; las reglas legales y fiscales están simplificadas para jugar y no son asesoramiento.</p>
        </div></div>`;
      const cont = UI.$('#i-cont', el);
      if (cont) cont.onclick = () => C.Guardado.cargar(u.id).then(r => r.ok ? C.App.comenzar() : UI.toast(esc(r.msg), 'mal'));
      UI.$('#i-nueva', el).onclick = () => C.Pantallas.creacion.render(el);
      const car = UI.$('#i-cargar', el);
      if (car) car.onclick = () => C.Pantallas.partidas.modalCargar();
      UI.$('#i-imp', el).onchange = e => { const f = e.target.files[0]; if (f) C.Guardado.importar(f).then(r => r.ok ? C.App.comenzar() : UI.toast(esc(r.msg), 'mal')); };
    }
  };
})(window.ESPANA);
