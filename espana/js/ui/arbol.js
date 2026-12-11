/* Árbol genealógico: los descendientes de los padres del jefe actual (con sus cónyuges), en SVG. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, esc = U.esc, P = () => C.Personas;
  const NW = 124, NH = 48, GX = 14, GY = 46, GB = 10;

  const corto = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

  const Arbol = {
    /* Construye el árbol desde una persona raíz. Devuelve { svg, ancho, alto } */
    svg(E, raizId) {
      const J = P().jefe(E);
      let raiz = E.personas[raizId] || (J && E.personas[J.padre]) || J;
      if (!raiz) return '<div class="vacio">Sin familia que mostrar.</div>';
      const visto = new Set();
      let previsto = null;
      try { const s = C.Sucesion.sucesorPrevisto(E); previsto = s ? s.id : null; } catch (e) { /* sin sucesor */ }
      const unidad = p => {
        visto.add(p.id);
        let sp = P().conyugeAny(E, p);
        if (sp && visto.has(sp.id)) sp = null;
        if (sp) visto.add(sp.id);
        const ids = [...new Set([].concat(p.hijos || [], sp ? sp.hijos || [] : []))];
        const hijos = ids.map(i => E.personas[i]).filter(h => h && !visto.has(h.id)).sort((a, b) => a.nac - b.nac)
          .map(h => unidad(h));
        return { p, sp, hijos };
      };
      /* si la raíz está casada con alguien cuya otra pareja ya sale, no pasa nada: el árbol parte de ella */
      const raizU = unidad(raiz);
      const medir = u => {
        u.w = u.sp ? 2 * NW + GB : NW;
        u.hijos.forEach(medir);
        u.cw = u.hijos.length ? u.hijos.reduce((s, h) => s + h.tw, 0) + GX * (u.hijos.length - 1) : 0;
        u.tw = Math.max(u.w, u.cw);
      };
      medir(raizU);
      const nodos = [], lazos = [];
      let ymax = 0;
      const colocar = (u, x0, y) => {
        u.x = x0 + (u.tw - u.w) / 2; u.y = y; ymax = Math.max(ymax, y + NH);
        nodos.push({ p: u.p, x: u.x, y });
        if (u.sp) { nodos.push({ p: u.sp, x: u.x + NW + GB, y, enlace: true }); lazos.push(`<path class="lazo boda" d="M${u.x + NW} ${y + NH / 2} H${u.x + NW + GB}"/>`); }
        let cx = x0 + (u.tw - u.cw) / 2;
        const mx = u.x + (u.sp ? NW + GB / 2 : NW / 2), yb = y + NH + GY / 2;
        if (u.hijos.length) {
          const yb0 = u.sp ? y + NH / 2 : y + NH;
          lazos.push(`<path class="lazo" d="M${mx} ${yb0} V${yb}"/>`);
          const cs = [];
          for (const h of u.hijos) { colocar(h, cx, y + NH + GY); cs.push(h.x + NW / 2); cx += h.tw + GX; }
          lazos.push(`<path class="lazo" d="M${Math.min(mx, ...cs)} ${yb} H${Math.max(mx, ...cs)}"/>`);
          for (const c of cs) lazos.push(`<path class="lazo" d="M${c} ${yb} V${y + NH + GY}"/>`);
        }
      };
      colocar(raizU, 8, 8);
      const W = raizU.tw + 16, H = ymax + 16;
      const nodo = n => {
        const p = n.p, vivo = p.vivo, edad = P().edad(E, p);
        const nom = corto(p.n.split(' ')[0] + ' ' + p.a1.split(' ')[0], 14);
        const sub = vivo ? `${edad} años${p.oficio && !p.estudia ? ' · ' + corto(C.Carreras.nombreOficio(E, p) || '', 9) : p.estudia ? ' · estudia' : ''}` : `${p.nac}–${p.mue}`;
        const cls = ['nodo', p.id === E.casa.jefe ? 'jefe' : '', vivo ? '' : 'muerto', p.rama === 'fuera' && vivo ? 'fuera' : ''].join(' ');
        const tt = `<div class="tt-t">${esc(P().nombre(p, true))}</div><div class="tt-f"><span>${vivo ? 'Edad' : 'Vida'}</span><b>${vivo ? edad + ' años' : p.nac + '–' + p.mue}</b></div><div class="tt-f"><span>Parentesco</span><b>${esc(J ? P().parentesco(E, J, p) : '')}</b></div>${p.oficio ? `<div class="tt-f"><span>Oficio</span><b>${esc(C.Carreras.nombreOficio(E, p) || '')}</b></div>` : ''}${vivo ? '' : `<div class="tt-f"><span>Causa</span><b>${esc(p.causa || '')}</b></div>`}`;
        return `<g class="${cls}" data-persona="${p.id}" data-tt="${esc(tt)}" transform="translate(${n.x} ${n.y})" tabindex="0" role="button" aria-label="${esc(P().nombre(p, true))}">
          <rect width="${NW}" height="${NH}" rx="8"/>
          <text x="9" y="19" font-weight="600">${p.sexo === 'M' ? '♀' : '♂'} ${esc(nom)}</text>
          <text class="s" x="9" y="35">${vivo ? '' : '✝ '}${esc(sub)}</text>
          ${p.id === previsto ? `<text x="${NW - 15}" y="17" fill="#EBC97E" style="fill:#EBC97E;font-size:13px">★</text>` : ''}</g>`;
      };
      const svg = `<svg class="arbol" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Árbol genealógico de la casa">${lazos.join('')}${nodos.map(nodo).join('')}</svg>`;
      return svg;
    }
  };
  C.Arbol = Arbol;
})(window.ESPANA);
