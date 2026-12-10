/* Gráficos SVG sin dependencias: líneas con escala lineal o logarítmica y barras apiladas. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, esc = U.esc;

  const Graf = {
    /* o: { series:[{nombre,color,datos:[[x,y]],grosor,fmt}], log, min, max, alto, fmtY, marcas:[{x,t}], etiqueta } */
    linea(o) {
      const series = (o.series || []).filter(s => s.datos && s.datos.length);
      if (!series.length) return '<div class="vacio">Aún no hay datos.</div>';
      const W = 640, H = o.alto || 210, m = { l: o.log || o.fmtY ? 46 : 34, r: 10, t: 10, b: 24 };
      const xs = series.flatMap(s => s.datos.map(d => d[0]));
      let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x1 === x0) x1 = x0 + 1;
      const ys = series.flatMap(s => s.datos.map(d => d[1]));
      let y0, y1;
      if (o.log) {
        const v = ys.filter(y => y > 0), lo = Math.min(...v), hi = Math.max(...v);
        y0 = Math.floor(Math.log10(lo) - .02); y1 = Math.ceil(Math.log10(hi) + .02); if (y1 <= y0) y1 = y0 + 1;
      } else {
        y0 = o.min != null ? o.min : Math.min(0, ...ys); y1 = o.max != null ? o.max : Math.max(...ys); if (y1 <= y0) y1 = y0 + 1;
      }
      const X = x => m.l + (x - x0) / (x1 - x0) * (W - m.l - m.r);
      const Y = y => { const t = o.log ? (Math.log10(Math.max(y, 1e-9)) - y0) / (y1 - y0) : (y - y0) / (y1 - y0); return H - m.b - U.clamp(t, -.05, 1.05) * (H - m.t - m.b); };
      let g = '';
      /* rejilla horizontal */
      const ticks = [];
      if (o.log) for (let k = y0; k <= y1; k++) ticks.push(Math.pow(10, k));
      else { const n = 4; for (let i = 0; i <= n; i++) ticks.push(y0 + (y1 - y0) * i / n); }
      for (const t of ticks) g += `<line class="rejilla" x1="${m.l}" x2="${W - m.r}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}"/><text x="${m.l - 6}" y="${(Y(t) + 3.5).toFixed(1)}" text-anchor="end">${esc(o.fmtY ? o.fmtY(t) : U.n(t))}</text>`;
      /* eje x */
      const paso = [1, 2, 5, 10, 20, 25, 50, 100].find(p => (x1 - x0) / p <= 7) || 100;
      for (let x = Math.ceil(x0 / paso) * paso; x <= x1; x += paso) g += `<line class="rejilla" x1="${X(x).toFixed(1)}" x2="${X(x).toFixed(1)}" y1="${m.t}" y2="${H - m.b}" opacity=".5"/><text x="${X(x).toFixed(1)}" y="${H - 7}" text-anchor="middle">${x}</text>`;
      /* marcas verticales (cambios de generación, hitos…) */
      for (const mk of o.marcas || []) if (mk.x >= x0 && mk.x <= x1) g += `<line x1="${X(mk.x).toFixed(1)}" x2="${X(mk.x).toFixed(1)}" y1="${m.t}" y2="${H - m.b}" stroke="${mk.color || '#D6A648'}" stroke-opacity=".5" stroke-dasharray="3 3"${mk.t ? ` data-tt="${esc(mk.t)}"` : ''}/>`;
      /* series */
      for (const s of series) {
        const pts = s.datos.map(d => `${X(d[0]).toFixed(1)},${Y(d[1]).toFixed(1)}`);
        if (s.area) g += `<polygon points="${X(s.datos[0][0]).toFixed(1)},${Y(y0 <= 0 ? Math.max(y0, 1e-9) : Math.pow(10, y0)).toFixed(1)} ${pts.join(' ')} ${X(s.datos[s.datos.length - 1][0]).toFixed(1)},${Y(y0 <= 0 ? Math.max(y0, 1e-9) : Math.pow(10, y0)).toFixed(1)}" fill="${s.color}" opacity=".10"/>`;
        g += `<polyline points="${pts.join(' ')}" fill="none" stroke="${s.color}" stroke-width="${s.grosor || 2}" stroke-linejoin="round" stroke-linecap="round"/>`;
        /* punto en el último dato (con un solo dato es lo único que se ve) */
        const ult = s.datos[s.datos.length - 1];
        g += `<circle cx="${X(ult[0]).toFixed(1)}" cy="${Y(ult[1]).toFixed(1)}" r="${s.datos.length === 1 ? 4 : 3}" fill="${s.color}" stroke="#14100C" stroke-width="1.5"/>`;
      }
      /* columnas sensibles para el tooltip (una por abscisa de la primera serie) */
      const base = series[0].datos, ancho = Math.max(2, (W - m.l - m.r) / Math.max(1, base.length));
      for (let i = 0; i < base.length; i++) {
        const x = base[i][0];
        const filas = series.map(s => { const d = s.datos.find(q => q[0] === x); return d ? `<div class="tt-f"><span style="color:${s.color}">● ${esc(s.nombre)}</span><b>${esc(s.fmt ? s.fmt(d[1], x) : U.n(d[1]))}</b></div>` : ''; }).join('');
        g += `<rect x="${(X(x) - ancho / 2).toFixed(1)}" y="${m.t}" width="${ancho.toFixed(1)}" height="${H - m.t - m.b}" fill="transparent" data-tt="${esc(`<div class="tt-t">${x}</div>${filas}`)}"/>`;
      }
      const ley = series.length > 1 || o.leyenda ? `<div class="leyenda">${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.nombre)}</span>`).join('')}${o.marcas && o.marcas.length ? '<span><i style="background:transparent;border:1px dashed #D6A648"></i>Cambio de jefe de la casa</span>' : ''}</div>` : '';
      return `<svg class="graf" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(o.etiqueta || 'Gráfico')}">${g}</svg>${ley}`;
    },
    /* Barra apilada con leyenda. partes: [{n, v, color}] */
    apilada(partes, fmt) {
      const ps = partes.filter(p => p.v > 0), tot = U.suma(ps.map(p => p.v));
      if (!tot) return '<div class="vacio">Sin valores.</div>';
      return `<div class="apilada">${ps.map(p => `<i style="width:${(p.v / tot * 100).toFixed(2)}%;background:${p.color}"${UI().tt(`<div class="tt-t">${esc(p.n)}</div><div class="tt-f"><span>Valor</span><b>${esc((fmt || U.din)(p.v))}</b></div><div class="tt-f"><span>Parte</span><b>${U.pct(p.v / tot)}</b></div>`)}></i>`).join('')}</div>
        <div class="leyenda">${ps.map(p => `<span><i style="background:${p.color}"></i>${esc(p.n)} · ${esc((fmt || U.din)(p.v))}</span>`).join('')}</div>`;
    },
    /* Medidor de 0 a 100 */
    barra(v, color) { return `<div class="barra-h"><i style="width:${U.clamp(v, 0, 100).toFixed(1)}%;${color ? 'background:' + color : ''}"></i></div>`; }
  };
  const UI = () => C.UI;
  C.Graf = Graf;
})(window.ESPANA);
