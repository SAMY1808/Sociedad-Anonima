/* Cartograma de España: cada comunidad es una casilla de una cuadrícula (la forma recuerda a la península).
   Modos: derecho civil, bonificación del impuesto de sucesiones del año, o dónde tiene bienes la casa. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, esc = U.esc;
  const COL = { comun: '#C9B48A', cat: '#D49A74', ara: '#A9BE8C', nav: '#8DB3CF', pva: '#B7A2D6', gal: '#8CBFB1', bal: '#D3A1BB' };

  const Mapa = {
    COL,
    /* Rampa de rojo (se paga todo) a verde (casi exento) según la bonificación */
    colorFiscal(b) { const t = U.clamp(b, 0, 1); const a = [190, 92, 80], z = [112, 190, 143]; return `rgb(${a.map((v, i) => Math.round(v + (z[i] - v) * t)).join(',')})`; },
    svg(E, modo) {
      modo = modo || 'derecho';
      const filas = D().mapaAreas.map(f => f.split(' '));
      const T = 56, G = 4, W = filas[0].length * T, H = filas.length * T;
      const bienes = {};
      for (const b of E.bienes) bienes[b.region] = (bienes[b.region] || 0) + C.Patrimonio.valor(E, b);
      for (const em of E.empresas) if (em.region) bienes[em.region] = (bienes[em.region] || 0) + em.valor * em.part;
      const maxB = Math.max(1, ...Object.values(bienes));
      let g = '';
      filas.forEach((fila, y) => fila.forEach((id, x) => {
        if (id === '.') return;
        const r = D().region(id); if (!r) return;
        const casa = E.casa.region === id;
        let col = COL[r.der] || '#999', extra = '';
        if (modo === 'fiscal') col = Mapa.colorFiscal(D().bonifSuc(id, E.anio));
        if (modo === 'bienes') { const v = bienes[id] || 0; const t = v ? .25 + .75 * Math.sqrt(v / maxB) : 0; col = v ? `rgba(214,166,72,${t.toFixed(2)})` : '#2b241b'; }
        const bs = D().bonifSuc(id, E.anio);
        const tt = `<div class="tt-t">${esc(r.n)}</div><div class="tt-f"><span>Derecho civil</span><b>${esc(D().derechos[r.der].corto)}</b></div><div class="tt-f"><span>Sucesiones</span><b>${bs >= .985 ? 'casi exento' : bs > 0 ? 'bonifica el ' + U.pct(bs) : 'sin bonificación'}</b></div>${bienes[id] ? `<div class="tt-f"><span>Tus bienes aquí</span><b>${esc(U.din(bienes[id]))}</b></div>` : ''}${casa ? '<div class="tt-f"><span>Residencia de la casa</span><b>' + esc(D().ciudad(E.casa.ciudad) ? D().ciudad(E.casa.ciudad).n : '') + '</b></div>' : ''}`;
        const px = x * T + G / 2, py = y * T + G / 2, s = T - G;
        extra = bienes[id] && modo !== 'bienes' ? `<circle class="pt" cx="${px + s - 8}" cy="${py + 8}" r="3.4"/>` : '';
        g += `<g class="tile ${casa ? 'casa' : ''}" data-region="${id}" data-tt="${esc(tt)}"><rect x="${px}" y="${py}" width="${s}" height="${s}" rx="7" fill="${col}"/><text x="${px + s / 2}" y="${py + s / 2 + 4}">${id}</text>${extra}</g>`;
      }));
      return `<svg class="mapa" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa esquemático de las comunidades autónomas">${g}</svg>`;
    },
    /* Mapa para elegir comunidad al fundar la casa (sin partida todavía) */
    seleccion(anio, sel) {
      const filas = D().mapaAreas.map(f => f.split(' '));
      const T = 56, G = 4, W = filas[0].length * T, H = filas.length * T;
      let g = '';
      filas.forEach((fila, y) => fila.forEach((id, x) => {
        const r = D().region(id); if (id === '.' || !r) return;
        const px = x * T + G / 2, py = y * T + G / 2, s = T - G, bs = D().bonifSuc(id, anio);
        const tt = `<div class="tt-t">${esc(r.n)}</div><div class="tt-f"><span>Derecho civil</span><b>${esc(D().derechos[r.der].corto)}</b></div><div class="tt-f"><span>Capital</span><b>${esc(r.cap)}</b></div><div class="tt-f"><span>Sucesiones en ${anio}</span><b>${bs >= .985 ? 'casi exento' : bs > 0 ? 'bonifica el ' + U.pct(bs) : 'sin bonificación'}</b></div>`;
        g += `<g class="tile ${sel === id ? 'casa' : ''}" data-region="${id}" data-tt="${esc(tt)}" tabindex="0" role="button" aria-label="${esc(r.n)}"><rect x="${px}" y="${py}" width="${s}" height="${s}" rx="7" fill="${COL[r.der] || '#999'}"/><text x="${px + s / 2}" y="${py + s / 2 + 4}">${id}</text></g>`;
      }));
      return `<svg class="mapa" viewBox="0 0 ${W} ${H}" role="img" aria-label="Elige una comunidad autónoma">${g}</svg>`;
    },
    leyenda(modo, E) {
      if (modo === 'fiscal') return `<div class="derechos-leyenda"><span><i style="background:${Mapa.colorFiscal(0)}"></i>Se paga el impuesto</span><span><i style="background:${Mapa.colorFiscal(.5)}"></i>Bonificado a medias</span><span><i style="background:${Mapa.colorFiscal(.99)}"></i>Casi exento</span></div>`;
      if (modo === 'bienes') return '<div class="derechos-leyenda"><span><i style="background:rgba(214,166,72,.9)"></i>Más bienes de la casa</span><span><i style="background:#2b241b"></i>Ninguno</span></div>';
      const usados = [...new Set(D().regiones.map(r => r.der))];
      return `<div class="derechos-leyenda">${usados.map(d => `<span><i style="background:${COL[d]}"></i>${esc(D().derechos[d].corto)}</span>`).join('')}</div>`;
    }
  };
  C.Mapa = Mapa;
})(window.ESPANA);
