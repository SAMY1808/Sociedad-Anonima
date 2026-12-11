/* Fundar una casa: época, origen, lugar, carácter y resumen. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, esc = U.esc, D = () => C.DATA;
  C.Pantallas = C.Pantallas || {};

  const HITOS_ANIO = [[1800, 'Antiguo Régimen'], [1833, 'Regencias'], [1868, 'La Gloriosa'], [1898, 'El Desastre'], [1931, 'República'], [1950, 'Autarquía'], [1975, 'Transición'], [1996, 'El ladrillo'], [2008, 'La crisis'], [2020, 'Hoy']];
  const PASOS = ['Época', 'Origen', 'Lugar', 'Tú', 'Tu casa'];
  const nomOrigen = (o, a) => typeof o.n === 'function' ? o.n(a) : o.n;
  const txtOrigen = (o, a) => typeof o.t === 'function' ? o.t(a) : o.t;

  C.Pantallas.creacion = {
    render(el) {
      C.E = null; C.Mundo.preparar();
      const reg0 = C.Mundo.regionAleatoria();
      const S = { paso: 0, anio: 1900, origen: null, region: reg0.region, ciudad: reg0.ciudad, sexo: 'H', nombre: '', apellido: '', manual: false, edad: 30, casado: 'azar', conNombre: '', conCirculo: 'igual', rasgos: [], nombrePartida: '' };
      /* lo que se haya escrito en los campos de texto del paso 3, antes de volver a pintarlo */
      const leerTextos = () => {
        const n = UI.$('#c-nom', el), a = UI.$('#c-ape', el), c = UI.$('#c-cn', el);
        if (n) S.nombre = U.limpia(n.value, 30);
        if (a) S.apellido = U.limpia(a.value, 30);
        if (c) S.conNombre = U.limpia(c.value, 30);
      };

      const sugerir = forzar => {
        if (S.manual && !forzar) return;
        S.nombre = C.Mundo.nombreSugerido(S.sexo, S.anio, S.region);
        S.apellido = C.Mundo.apellidoSugerido(S.region, S.origen);
      };
      const edadRango = () => { const o = C.Mundo.opciones(S.anio); return [o.edadMin, o.edadMax]; };

      const cuerpo = {
        0() {
          const ep = D().epoca(S.anio), sig = D().epocaSiguiente(S.anio);
          return `<h1>¿Cuándo empieza tu historia?</h1><p class="sub">Elige el año en que heredas la casa. Cada turno es un año; la crónica llega hasta 2025. Cuanto antes empieces, más generaciones vivirás… y más guerras.</p>
            <div class="tarjeta"><div class="cuadro-anio"><div class="era-chip"><b id="c-anio">${S.anio}</b><span class="tenue" id="c-years"></span></div></div>
              <input type="range" id="c-rango" min="1800" max="2025" step="1" value="${S.anio}" style="margin:12px 0 4px" aria-label="Año de inicio">
              <div class="fila" style="gap:6px">${HITOS_ANIO.map(([a, n]) => `<button class="btn chico fant" data-a="${a}">${a} <span class="tenue">${esc(n)}</span></button>`).join('')}</div></div>
            <div class="tarjeta" style="margin-top:12px" id="c-era"></div>`;
        },
        1() {
          const os = C.Mundo.opciones(S.anio).origenes;
          if (S.origen && !os.some(o => o.id === S.origen)) S.origen = null;
          return `<h1>¿De qué casa vienes?</h1><p class="sub">Tu origen decide la fortuna con la que empiezas, tus bienes, tu oficio y tus parientes. Hay muchas más maneras de empezar en ${S.anio} que de terminar.</p>
            <div class="origenes">${os.map(o => `<button class="origen ${S.origen === o.id ? 'sel' : ''}" data-o="${o.id}"><span class="t"><span class="ic">${o.ic || '🏠'}</span>${esc(nomOrigen(o, S.anio))}</span><span class="d">${esc(txtOrigen(o, S.anio))}</span><span class="riq">Patrimonio de ${esc(D().claseSocial(o.riq[0]).toLowerCase())} a ${esc(D().claseSocial(o.riq[1]).toLowerCase())}${o.titulo ? ' · con título nobiliario' : ''}</span></button>`).join('')}</div>`;
        },
        2() {
          const r = D().region(S.region), cs = D().ciudadesDe(S.region), der = D().derechos[r.der], bs = D().bonifSuc(r.id, S.anio);
          return `<h1>¿Dónde vives?</h1><p class="sub">El lugar decide el derecho civil que rige tu herencia, los impuestos de sucesiones y qué negocios rinden más. Puedes mudarte, pero adquirir otra vecindad civil lleva diez años.</p>
            <div class="grid g2" style="align-items:start">
              <div class="tarjeta">${C.Mapa.seleccion(S.anio, S.region)}${C.Mapa.leyenda('derecho')}<div class="fila" style="margin-top:10px"><button class="btn chico" id="c-azar">🎲 Al azar</button></div></div>
              <div class="tarjeta"><h3>${esc(r.n)}</h3><p class="serif" style="font-size:14.5px;line-height:1.55">${esc(r.car)}</p>
                <div class="fila" style="margin:8px 0">${C.Comp.etq(esc(der.corto), 'oro', esc(der.t))}${C.Comp.etq(bs >= .985 ? 'Sucesiones: casi exento' : bs > 0 ? 'Sucesiones: bonifica el ' + U.pct(bs) : 'Sucesiones: sin bonificación', bs > .5 ? 'verde' : bs > 0 ? 'amar' : 'rojo')}</div>
                <div class="sub-h">Ciudad</div><div class="fila">${cs.map(c => `<button class="btn chico ${S.ciudad === c.id ? 'prim' : ''}" data-c="${c.id}">${esc(c.n)}</button>`).join('')}</div></div></div>`;
        },
        3() {
          const [e0, e1] = edadRango(); S.edad = U.clamp(S.edad, e0, e1);
          return `<h1>¿Quién eres?</h1><p class="sub">Eres la cabeza de la casa: administras la fortuna, decides con quién se casan los tuyos y dispones quién heredará.</p>
            <div class="grid g2" style="align-items:start"><div class="tarjeta">
              <div class="campo"><span class="et">Sexo</span><div class="seg" id="c-sexo"><button data-s="H" class="${S.sexo === 'H' ? 'activo' : ''}">Hombre</button><button data-s="M" class="${S.sexo === 'M' ? 'activo' : ''}">Mujer</button></div></div>
              <div class="campo"><label for="c-nom">Nombre</label><input type="text" id="c-nom" maxlength="30" value="${esc(S.nombre)}"></div>
              <div class="campo"><label for="c-ape">Apellido</label><input type="text" id="c-ape" maxlength="30" value="${esc(S.apellido)}"></div>
              <button class="btn chico" id="c-sug">🎲 Otro nombre</button>
              <div class="campo" style="margin-top:14px"><div class="rango-v"><span class="et">Edad</span><b id="c-edad-v">${S.edad} años</b></div><input type="range" id="c-edad" min="${e0}" max="${e1}" value="${S.edad}"></div>
              <div class="campo"><label for="c-cas">Estado civil</label><select id="c-cas"><option value="azar" ${S.casado === 'azar' ? 'selected' : ''}>Lo que dicte la suerte</option><option value="si" ${S.casado === 'si' ? 'selected' : ''}>Casado/a, con familia</option><option value="no" ${S.casado === 'no' ? 'selected' : ''}>Soltero/a</option></select></div>
              ${S.casado === 'si' ? (() => {
                const cs = C.Familia.circulosEn(S.anio), cir = cs.find(x => x.id === S.conCirculo) || cs[0];
                return `<div class="campo"><label for="c-cn">${S.sexo === 'H' ? 'Nombre de tu esposa' : 'Nombre de tu esposo'} (opcional)</label><input type="text" id="c-cn" maxlength="30" value="${esc(S.conNombre)}" placeholder="Si lo dejas vacío, se sortea"></div>
                <div class="campo"><label for="c-cc">¿De qué familia procede?</label><select id="c-cc">${cs.map(x => `<option value="${x.id}" ${x.id === cir.id ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select><span class="tenue" id="c-cc-t" style="font-size:12.5px">${esc(cir.t)}</span></div>`;
              })() : ''}</div>
              <div class="tarjeta"><h3>Carácter (hasta dos rasgos)</h3><div class="opciones" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${D().rasgos.map(r => `<button class="opcion ${S.rasgos.includes(r.id) ? 'sel' : ''}" data-r="${r.id}" type="button"><span class="t"><span>${r.ic}</span>${esc(r.n)}</span><span class="d">${esc(r.t)}</span></button>`).join('')}</div>
              <p class="tenue" style="font-size:12px;margin-bottom:0">Sin elegir ninguno, los rasgos se sortean.</p></div></div>`;
        },
        4() {
          const o = D().origen(S.origen), r = D().region(S.region), c = D().ciudad(S.ciudad);
          const ape = U.limpia(S.apellido) || 'Casa';
          const sem = U.hash(ape + '|' + r.id);
          if (!S.nombrePartida) S.nombrePartida = 'Casa ' + ape;
          return `<h1>Tu casa</h1><p class="sub">Todo listo. Al comenzar se sortea tu familia, tu patrimonio y tus parientes según el origen elegido.</p>
            <div class="tarjeta"><div class="resumen-ini"><div style="line-height:0">${C.Escudo.svg(sem, { tam: 110 })}</div><div class="col" style="gap:6px">
              <div style="font-family:var(--display);font-size:26px">Casa ${esc(ape)}</div>
              <div class="tenue">${esc(S.nombre || 'Nombre al azar')} ${esc(ape)} · ${S.sexo === 'M' ? 'mujer' : 'hombre'} · ${S.edad} años</div>
              <div class="fila">${C.Comp.etq(S.anio, 'oro')}${C.Comp.etq(esc(nomOrigen(o, S.anio)))}${C.Comp.etq(esc(c.n + ' (' + r.n + ')'))}${C.Comp.etq(esc(D().derechos[r.der].corto))}</div>
              <div class="tenue" style="font-size:12.5px">${esc(D().epoca(S.anio).n)} · se cuenta en ${esc(U.moneda(S.anio))}</div></div></div></div>
            <div class="campo" style="margin-top:14px;max-width:420px"><label for="c-partida">Nombre de la partida</label><input type="text" id="c-partida" maxlength="40" value="${esc(S.nombrePartida)}"></div>`;
        }
      };

      const era = () => {
        const ep = D().epoca(S.anio), sig = D().epocaSiguiente(S.anio);
        UI.$('#c-anio', el).textContent = S.anio;
        UI.$('#c-years', el).textContent = `${2025 - S.anio} años de crónica · ${U.moneda(S.anio)}`;
        UI.$('#c-era', el).innerHTML = `<h3>${esc(ep.n)}</h3><div class="tenue" style="margin:-6px 0 8px">${esc(ep.reg)}</div><p class="serif" style="font-size:15px;line-height:1.6;margin:0">${esc(ep.t)}</p>${sig ? `<p class="tenue" style="font-size:12.5px;margin:10px 0 0">Después: <b>${esc(sig.n)}</b> (${sig.desde}).</p>` : ''}`;
      };

      const pintar = () => {
        el.innerHTML = `<div class="creacion"><div class="crea-cab"><div class="logo">SOCIEDAD ANÓNIMA · ESPAÑA</div><div class="pasos">${PASOS.map((p, i) => `<span class="${i === S.paso ? 'act' : i < S.paso ? 'ok' : ''}">${i < S.paso ? '✓ ' : ''}${p}</span>`).join('')}</div></div>
          <div class="crea-cuerpo">${cuerpo[S.paso]()}</div>
          <div class="crea-pie"><button class="btn" id="c-atras">${S.paso === 0 ? '← Título' : '← Atrás'}</button><button class="btn prim" id="c-sig">${S.paso === PASOS.length - 1 ? '✦ Comenzar la crónica' : 'Siguiente →'}</button></div></div>`;
        if (S.paso === 0) era();
        enlazar();
      };

      const enlazar = () => {
        UI.$('#c-atras', el).onclick = () => { if (S.paso === 0) C.Pantallas.inicio.render(el); else { S.paso--; pintar(); } };
        UI.$('#c-sig', el).onclick = () => {
          if (S.paso === 1 && !S.origen) { UI.toast('Elige de qué casa vienes.', 'mal'); return; }
          if (S.paso === 2 && !S.manual) sugerir();
          if (S.paso === 3) { leerTextos(); S.manual = true; }
          if (S.paso === 4) { S.nombrePartida = U.limpia(UI.$('#c-partida', el).value, 40) || S.nombrePartida; comenzar(); return; }
          S.paso++;
          if (S.paso === 3 && !S.nombre) sugerir(true);
          pintar();
        };
        if (S.paso === 0) {
          const r = UI.$('#c-rango', el);
          r.oninput = () => { S.anio = +r.value; era(); };
          UI.$$('[data-a]', el).forEach(b => b.onclick = () => { S.anio = +b.dataset.a; r.value = S.anio; era(); });
        }
        if (S.paso === 1) UI.$$('[data-o]', el).forEach(b => b.onclick = () => { S.origen = b.dataset.o; UI.$$('[data-o]', el).forEach(x => x.classList.toggle('sel', x === b)); });
        if (S.paso === 2) {
          UI.$$('.tile', el).forEach(t => {
            const ir = () => { S.region = t.dataset.region; S.ciudad = C.Mundo.ciudadAleatoria(S.region); S.manual = false; pintar(); };
            t.onclick = ir; t.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(); } };
          });
          UI.$$('[data-c]', el).forEach(b => b.onclick = () => { S.ciudad = b.dataset.c; pintar(); });
          UI.$('#c-azar', el).onclick = () => { const x = C.Mundo.regionAleatoria(); S.region = x.region; S.ciudad = x.ciudad; S.manual = false; pintar(); };
        }
        if (S.paso === 3) {
          UI.$$('#c-sexo button', el).forEach(b => b.onclick = () => { leerTextos(); S.sexo = b.dataset.s; if (!S.manual) sugerir(true); else S.nombre = C.Mundo.nombreSugerido(S.sexo, S.anio, S.region); pintar(); });
          UI.$('#c-sug', el).onclick = () => { S.nombre = C.Mundo.nombreSugerido(S.sexo, S.anio, S.region); S.apellido = C.Mundo.apellidoSugerido(S.region, S.origen); UI.$('#c-nom', el).value = S.nombre; UI.$('#c-ape', el).value = S.apellido; S.manual = true; };
          const ed = UI.$('#c-edad', el); ed.oninput = () => { S.edad = +ed.value; UI.$('#c-edad-v', el).textContent = S.edad + ' años'; };
          UI.$('#c-cas', el).onchange = e => { leerTextos(); S.casado = e.target.value; pintar(); };
          const cc = UI.$('#c-cc', el);
          if (cc) cc.onchange = () => { S.conCirculo = cc.value; const x = C.Familia.circulosEn(S.anio).find(y => y.id === cc.value); UI.$('#c-cc-t', el).textContent = x ? x.t : ''; };
          UI.$$('[data-r]', el).forEach(b => b.onclick = () => {
            const id = b.dataset.r, i = S.rasgos.indexOf(id);
            if (i >= 0) S.rasgos.splice(i, 1); else { S.rasgos.push(id); if (S.rasgos.length > 2) S.rasgos.shift(); }
            leerTextos(); pintar();
          });
        }
      };

      const comenzar = () => {
        let E;
        try {
          E = C.Mundo.nueva({ anio: S.anio, origen: S.origen, sexo: S.sexo, region: S.region, ciudad: S.ciudad, edad: S.edad, nombre: S.nombre, apellido: S.apellido,
            casado: S.casado === 'si' ? true : S.casado === 'no' ? false : undefined, conyuge: S.casado === 'si' ? { nombre: S.conNombre, circulo: C.Familia.circulosEn(S.anio).some(x => x.id === S.conCirculo) ? S.conCirculo : 'igual' } : undefined,
            rasgos: S.rasgos, nombrePartida: S.nombrePartida });
        } catch (e) { console.error(e); UI.toast('No se pudo crear la partida: ' + esc(e.message), 'mal'); return; }
        C.Guardado.guardar(null, S.nombrePartida).then(() => C.App.comenzar());
      };

      sugerir(true);
      pintar();
    }
  };
})(window.ESPANA);
