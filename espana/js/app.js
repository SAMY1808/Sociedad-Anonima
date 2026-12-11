/* Aplicación: armazón visual, navegación, paso de los años y modales de decisión, herencia y final. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, esc = U.esc, D = () => C.DATA;
  C.Pantallas = C.Pantallas || {};
  const NAV = [
    ['casa', '🏛', 'Casa'], ['familia', '👪', 'Familia'], ['patrimonio', '💰', 'Patrimonio'], ['negocios', '🏭', 'Negocios'],
    ['sucesion', '⚖', 'Sucesión'], ['mundo', '🗺', 'España'], ['cronica', '📜', 'Crónica'], null, ['partidas', '💾', 'Partidas']
  ];

  const App = {
    iniciar() {
      UI.initTooltip(); UI.initAcciones();
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape') { const m = UI.pila[UI.pila.length - 1]; if (m && !m.sinCerrar) m.cerrar(); return; }
        if (!C.E || !document.getElementById('vista') || e.target.matches('input,textarea,select') || UI.pila.length) return;
        if (e.key === 'n' || e.key === 'N') App.avanzar(1);
      });
      C.Pantallas.inicio.render(document.getElementById('app'));
    },

    /* Arranca la vista de juego con el estado cargado en C.E */
    comenzar() {
      UI.cerrarModales();
      const E = C.E; E.ui = E.ui || {};
      document.getElementById('app').innerHTML = `<div class="shell"><header class="barra" id="barra"></header><nav class="nav" id="nav" aria-label="Secciones"></nav><main class="vista" id="vista"></main></div>`;
      App.ir(E.ui.pantalla || 'casa', E.ui.params);
      App.revisarPendientes();
    },

    ir(pantalla, params) {
      const E = C.E;
      if (!C.Pantallas[pantalla] || !C.Pantallas[pantalla].render) pantalla = 'casa';
      E.ui.pantalla = pantalla; E.ui.params = params || null;
      App.refrescar(true);
    },

    refrescar(nuevo) {
      const E = C.E; if (!E || !document.getElementById('vista')) return;
      App.barra(); App.nav();
      const v = document.getElementById('vista'), scroll = v.scrollTop;
      try { C.Pantallas[E.ui.pantalla].render(v, E.ui.params || {}); }
      catch (e) { console.error(e); v.innerHTML = `<div class="tarjeta"><h3>Error de interfaz</h3><pre class="mono" style="white-space:pre-wrap;font-size:12px">${esc(e.stack || e.message)}</pre></div>`; }
      v.scrollTop = nuevo ? 0 : scroll;
      document.title = `${E.casa.nombre} · ${E.anio} · Sociedad Anónima: España`;
    },

    barra() {
      const E = C.E, cs = E.casa, fin = E.meta.fin;
      const pips = Array.from({ length: cs.ptsMax }, (_, i) => `<span class="pip ${i < cs.pts ? 'lleno' : ''}"></span>`).join('');
      const bloq = C.Tiempo.bloqueo();
      document.getElementById('barra').innerHTML = `
        <div class="marca" data-ir="casa" role="button" tabindex="0" aria-label="Ir a la casa"><span class="esc">${C.Escudo.deCasa(E, 34)}</span><div class="txt"><b>${esc(cs.nombre)}</b><span>${esc(C.Comp.lugar(E))}</span></div></div>
        <div class="anio"${UI.tt(`<div class="tt-t">${esc(D().epoca(E.anio).n)}</div><div class="tt-f"><span>Moneda</span><b>${esc(U.moneda(E.anio))}</b></div><div class="tt-f"><span>Crónica hasta</span><b>${C.ANIO_FIN}</b></div>`)}><b class="num" id="b-anio">${E.anio}</b><span>${esc(U.moneda(E.anio))}</span></div>
        <div class="espacio"></div>
        ${fin ? '' : `<div class="pips"${UI.tt('<b>Gestiones del año</b><br>Cada gestión importante (una boda, una compra, un testamento…) gasta una. Se renuevan al empezar cada año.')} aria-label="${cs.pts} gestiones disponibles">${pips}</div>`}
        <div class="tiempo">
          ${fin ? '<button class="btn prim" id="b-fin">🏁 Ver el final</button>' : `<button class="btn prim" id="b-1"${UI.tt('Pasar un año (tecla N)')}>▶ Un año</button><button class="btn" id="b-5"${UI.tt('Pasar cinco años; se detiene ante cualquier decisión o herencia')}>⏩ Cinco años</button>`}
          <button class="btn fant" id="b-ayuda" aria-label="Cómo se juega"${UI.tt('Cómo se juega')}>?</button>
        </div>`;
      const b1 = document.getElementById('b-1'); if (b1) { b1.onclick = () => App.avanzar(1); document.getElementById('b-5').onclick = () => App.avanzar(5); }
      const bf = document.getElementById('b-fin'); if (bf) bf.onclick = () => C.Pantallas.final.modal();
      document.getElementById('b-ayuda').onclick = () => App.ayuda();
      const marca = document.querySelector('#barra .marca'); marca.onkeydown = e => { if (e.key === 'Enter') App.ir('casa'); };
      if (bloq === 'decision') { const b = document.getElementById('b-1'); if (b) b.innerHTML = '⚖ Decidir'; }
    },

    nav() {
      const E = C.E;
      const badges = { casa: E.pendientes.length || '' };
      document.getElementById('nav').innerHTML = NAV.map(n => n ? `<button data-p="${n[0]}" class="${E.ui.pantalla === n[0] ? 'activo' : ''}" aria-label="${n[2]}"><span class="ic">${n[1]}</span><span>${n[2]}</span>${badges[n[0]] ? `<span class="badge">${badges[n[0]]}</span>` : ''}</button>` : '<div class="sep"></div>').join('');
      UI.$$('#nav button').forEach(b => b.onclick = () => App.ir(b.dataset.p));
    },

    /* ── Tiempo ── */
    avanzar(n) {
      const E = C.E;
      if (E.meta.fin) { C.Pantallas.final.modal(); return; }
      if (C.Tiempo.bloqueo()) { App.revisarPendientes(); return; }
      for (let i = 0; i < n; i++) {
        if (!C.Tiempo.avanzar()) break;
        if (E.ajustes.auto && E.pendientes.length) C.Decisiones.resolverAuto(E);
        if (C.Tiempo.bloqueo() || E.ui.herencia) break;
      }
      App.refrescar();
      App.revisarPendientes();
    },

    /* Lo que hay que atender antes de seguir: final, herencia y decisiones, por ese orden */
    revisarPendientes() {
      const E = C.E; if (!E) return;
      if (UI.pila.length) return;
      if (E.ui.herencia && E.casa.ultimaHerencia) { C.Pantallas.sucesion.modalHerencia(E.casa.ultimaHerencia); return; }
      if (E.pendientes.length) { App.modalDecision(E.pendientes[0]); return; }
      if (E.meta.fin && !E.ui.finVisto) { E.ui.finVisto = true; C.Pantallas.final.modal(); }
    },

    modalDecision(p) {
      const E = C.E;
      const hito = p.tipo === 'historia';
      const ops = C.Decisiones.vivas(E, p);                      // con el dinero y la familia de ahora, no con los de cuando se abrió
      const botones = os => os.map((o, i) => `<button class="btn dec-op" data-op="${i}" ${o.ok ? '' : 'disabled'}><b>${esc(o.t)}</b>${o.d ? `<span>${esc(o.d)}</span>` : ''}${!o.ok && o.why ? `<span class="why">${esc(o.why)}</span>` : ''}</button>`).join('');
      const campo = C.Decisiones.campo(E, p);                    // casilla de texto (p. ej. el nombre de un hijo), si la decisión la pide
      const cuerpo = `${hito ? `<div class="hito-cab"><span class="anio num">${p.fecha}</span><span class="tenue">${esc(D().epoca(p.fecha).n)}</span></div>` : ''}
        <div class="decision-cab"><div class="decision-ic">${esc(p.icono || '📜')}</div><div style="min-width:0">${hito ? '' : `<div class="decision-fecha">${p.fecha}</div>`}<div class="serif" style="font-size:15.5px;line-height:1.6">${UI.parrafos(p.texto)}</div></div></div>
        ${campo ? `<div class="campo" style="margin:14px 0 0"><label for="d-campo">${esc(campo.etiqueta || '')}</label><input type="text" id="d-campo" maxlength="${campo.max || 30}" autocomplete="off" placeholder="${esc(campo.ph || '')}"></div>` : ''}
        <h3 style="margin:16px 0 8px;font-size:11.5px;letter-spacing:.14em;color:var(--humo);text-transform:uppercase">${p.opciones.length > 1 ? (campo ? 'Elige' : '¿Qué haces?') : ''}</h3>
        <div class="col" id="d-ops">${botones(ops)}</div>`;
      const m = UI.modal({ titulo: esc(p.titulo), icono: hito ? '🏛' : null, cuerpo, sinCerrar: true, clase: 'medio' });
      const casilla = () => UI.$('#d-campo', m.el);
      if (campo) casilla().addEventListener('keydown', e => {      // Intro en la casilla elige la opción que usa el texto
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const i = C.Decisiones.vivas(E, p).findIndex(o => o.texto && o.ok);
        const b = i >= 0 ? UI.$(`[data-op="${i}"]`, m.el) : null; if (b) b.click();
      });
      m.cuerpo.addEventListener('click', e => {
        const b = e.target.closest('[data-op]'); if (!b || b.disabled) return;
        const op = C.Decisiones.vivas(E, p)[+b.dataset.op];
        const escrito = campo && casilla() ? casilla().value : undefined;
        if (op && op.texto && !String(escrito || '').trim()) { UI.toast('Escribe primero el nombre.', 'mal'); if (casilla()) casilla().focus(); return; }
        const r = C.Decisiones.resolver(E, p.id, +b.dataset.op, escrito);
        if (r.ok === false) { UI.toast(esc(r.msg), 'mal'); const d = UI.$('#d-ops', m.el); if (d) d.innerHTML = botones(C.Decisiones.vivas(E, p)); return; }
        const sigue = () => { m.cerrar(); App.refrescar(); App.revisarPendientes(); };
        if (!r.msg) { sigue(); return; }
        m.cuerpo.innerHTML = `<div class="decision-cab"><div class="decision-ic">✒</div><div class="serif" style="font-size:15.5px;line-height:1.6">${UI.parrafos(r.msg)}</div></div>`;
        m.pie = m.pie || null;
        const pie = document.createElement('div'); pie.className = 'm-pie'; pie.innerHTML = '<button class="btn prim" id="d-sigue">Continuar</button>';
        m.el.querySelector('.modal').appendChild(pie);
        pie.querySelector('#d-sigue').onclick = sigue; pie.querySelector('#d-sigue').focus();
        App.refrescar();
      });
    },

    ayuda() {
      const cuerpo = `<div class="col serif" style="gap:12px;font-size:14.5px;color:var(--marfil2);line-height:1.6">
        <div><b style="color:var(--marfil)">🏛 Objetivo.</b> Fundas una casa en el año que elijas y la llevas de generación en generación hasta 2025 sin perder el apellido ni la fortuna. Gana quien deja una casa grande, con herederos, buen nombre y un legado detrás.</div>
        <div><b style="color:var(--marfil)">⏩ El tiempo.</b> Cada turno es un año. Cuando ocurre algo que exige tu decisión —una guerra, una oferta, un pleito—, el año se detiene hasta que respondas. Atajo: <b>N</b> pasa un año.</div>
        <div><b style="color:var(--marfil)">◆ Gestiones.</b> Cada año puedes hacer unas pocas gestiones importantes (casar a un hijo, comprar una finca, fundar un negocio, otorgar testamento…). Se ven en <i>Casa</i>, <i>Familia</i>, <i>Patrimonio</i>, <i>Negocios</i> y <i>Sucesión</i>.</div>
        <div><b style="color:var(--marfil)">⚖ Herencias.</b> Aquí está el corazón del juego. La ley española reserva a los hijos una parte (la «legítima»), distinta según el derecho civil de cada territorio y la época; además hay impuesto de sucesiones —muy distinto según la comunidad—, usufructo para el viudo o la viuda, títulos que siguen su propio orden y, hasta 1841, mayorazgos. Usa el <i>simulador</i> en <i>Sucesión</i> para ver qué pasaría si murieras hoy, y prepara la casa: testamento, donaciones, seguro de vida, liquidez.</div>
        <div><b style="color:var(--marfil)">💰 Dinero.</b> Las cifras se dan en la moneda de cada época —reales, pesetas, euros— y se ajustan para que una «renta media» pese siempre igual. El patrimonio se mide también en rentas medias (ρ).</div>
        <div><b style="color:var(--marfil)">📜 Historia.</b> España no es un decorado: desamortizaciones, guerras carlistas, la filoxera, la Guerra Civil, el desarrollismo, la burbuja… pasan por la casa con sus propias decisiones.</div>
        <div><b style="color:var(--marfil)">💾 Guardado.</b> La partida se guarda sola cada dos años en este navegador. En <i>Partidas</i> puedes exportarla a un archivo.</div>
        <div class="tenue" style="font-size:12.5px">Todo es ficción. Las leyes y los impuestos están simplificados para jugar; no son asesoramiento jurídico ni fiscal.</div></div>`;
      UI.modal({ titulo: 'Cómo se juega', icono: '❓', cuerpo, clase: 'medio' });
    }
  };
  C.App = App;
  document.addEventListener('DOMContentLoaded', App.iniciar);
})(window.ESPANA);
