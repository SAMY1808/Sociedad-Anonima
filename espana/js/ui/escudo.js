/* Escudo heráldico procedural: cada apellido y región dan siempre el mismo escudo.
   Campo y partición con esmaltes y metales, figuras sencillas y, si la casa tiene título, su corona. Todo inventado. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U;
  const TINT = { oro: '#D8A93E', plata: '#EDE8DC', gules: '#A92E28', azur: '#2B58A0', sinople: '#2C7A4B', sable: '#231F1B', purpura: '#6E3E82' };
  const METALES = ['oro', 'plata'], ESMALTES = ['gules', 'azur', 'sinople', 'sable', 'purpura'];
  const FORMA = 'M8 4 H92 V62 C92 92 72 107 50 113 C28 107 8 92 8 62 Z';
  const TINTA = '#14100C';
  let contador = 0;

  const estrella = (R, r, n) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(2) + ' ' + (Math.sin(a) * q).toFixed(2); } return d + 'Z'; };
  /* Figuras: se dibujan centradas en (0,0) dentro de una caja de unos 30 × 30 */
  const CARGAS = {
    torre: () => '<path fill-rule="evenodd" d="M-9 13 V-4 H-11 V-13 H-7 V-9.5 H-3 V-13 H3 V-9.5 H7 V-13 H11 V-4 H9 V13 Z M-3 13 V4 A3 3 0 0 1 3 4 V13 Z M-1.6 -4 h3.2 v5 h-3.2 Z"/>',
    estrella: () => `<path d="${estrella(14.5, 6, 5)}"/>`,
    estrella8: () => `<path d="${estrella(14.5, 6.4, 8)}"/>`,
    creciente: () => '<path d="M4 -14 A14 14 0 1 0 4 14 A10.5 10.5 0 1 1 4 -14 Z"/>',
    flor: () => '<path d="M0 -15 C6 -8 6 -2 0 3 C-6 -2 -6 -8 0 -15 Z M-2 1 C-8 -6 -16 -3 -14 4 C-12 9 -6 9 -3 6 C-6 5 -7 3 -2 1 Z M2 1 C8 -6 16 -3 14 4 C12 9 6 9 3 6 C6 5 7 3 2 1 Z M-8 7 H8 V10.5 H-8 Z M-3 10.5 H3 L4 15 H-4 Z"/>',
    concha: () => '<path d="M0 12 L-14 -3 A15 15 0 0 1 14 -3 Z"/><path d="M-4.5 12 h9 v3.5 h-9 z"/><path fill="none" d="M0 12 L-8 -9 M0 12 L0 -12 M0 12 L8 -9" stroke-width="1.1"/>',
    arbol: () => '<path d="M0 -15 A7.5 7.5 0 0 1 10 -5 A7.5 7.5 0 0 1 8.5 6 H-8.5 A7.5 7.5 0 0 1 -10 -5 A7.5 7.5 0 0 1 0 -15 Z M-2.2 6 H2.2 V15 H-2.2 Z"/>',
    cruz: () => '<path d="M-3.5 -15 H3.5 V-3.5 H15 V3.5 H3.5 V15 H-3.5 V3.5 H-15 V-3.5 H-3.5 Z"/>',
    llave: () => '<path fill-rule="evenodd" d="M0 -15 a5.5 5.5 0 1 1 0 11 a5.5 5.5 0 1 1 0 -11 Z M0 -12.2 a2.7 2.7 0 1 0 0 5.4 a2.7 2.7 0 1 0 0 -5.4 Z M-1.7 -4.5 H1.7 V14 H-1.7 Z M1.7 8 H7 V11 H1.7 Z M1.7 11.8 H5 V14 H1.7 Z"/>',
    rueda: () => { let r = ''; for (let i = 0; i < 6; i++) r += `<rect x="-1.5" y="-12" width="3" height="24" transform="rotate(${i * 30})"/>`; return `<path fill-rule="evenodd" d="M0 -14 a14 14 0 1 1 0 28 a14 14 0 1 1 0 -28 Z M0 -10.5 a10.5 10.5 0 1 0 0 21 a10.5 10.5 0 1 0 0 -21 Z"/>${r}<circle r="3.6"/>`; },
    lobo: () => '<path d="M-13 12 L-13 -2 L-8 -12 L-5 -5 L5 -5 L8 -12 L13 -2 L13 12 L6 7 L0 13 L-6 7 Z"/>',
    ancla: () => '<path fill-rule="evenodd" d="M-1.6 -15 h3.2 v4 h5 v3 h-5 v14 c5 -1 8 -4 8.5 -8 l-3 .3 l4.6 -5 l4.6 5 l-3.2 -.3 c-.6 6.5 -6 11.5 -13 12 v0 c-7 -.5 -12.4 -5.5 -13 -12 l-3.2 .3 l4.6 -5 l4.6 5 l-3 -.3 c.5 4 3.5 7 8.5 8 v-14 h-5 v-3 h5 z"/>'
  };
  const NOMBRES = Object.keys(CARGAS);

  const corona = (rango, id) => {
    if (!rango || rango === 'senor') return '';
    const oro = TINT.oro, f = `fill="${oro}" stroke="${TINTA}" stroke-width=".9" stroke-linejoin="round"`;
    const band = `<rect x="26" y="-5" width="48" height="7" rx="2" ${f}/><path d="M30 -2.5 H70" stroke="${TINTA}" stroke-opacity=".5" stroke-width=".7"/>`;
    const perlas = (n, y, r) => Array.from({ length: n }, (_, i) => { const x = 31 + i * (38 / Math.max(1, n - 1)); return `<circle cx="${x.toFixed(1)}" cy="${y}" r="${r}" fill="${TINT.plata}" stroke="${TINTA}" stroke-width=".7"/>`; }).join('');
    const hojas = n => Array.from({ length: n }, (_, i) => { const x = 31 + i * (38 / Math.max(1, n - 1)); return `<path d="M${(x - 3.6).toFixed(1)} -5 L${x.toFixed(1)} -14 L${(x + 3.6).toFixed(1)} -5 Z" ${f}/>`; }).join('');
    const tallos = (n, h) => Array.from({ length: n }, (_, i) => { const x = 31 + i * (38 / Math.max(1, n - 1)); return `<path d="M${x.toFixed(1)} -5 V${-5 - h}" stroke="${oro}" stroke-width="1.4"/>`; }).join('');
    if (rango === 'baron') return `<g>${band}${perlas(6, -8.2, 1.6)}<path d="M28 -4 Q40 -12 52 -4 Q62 -11 72 -4" fill="none" stroke="${TINT.plata}" stroke-width="1.1"/></g>`;
    if (rango === 'vizconde') return `<g>${tallos(5, 7)}${perlas(5, -13, 2.3)}${band}</g>`;
    if (rango === 'conde') return `<g>${tallos(7, 6)}${perlas(7, -12, 2)}${band}</g>`;
    if (rango === 'marques') return `<g>${hojas(3)}<path d="M40.5 -5 V-9 M59.5 -5 V-9" stroke="${oro}" stroke-width="1.4"/><circle cx="40.5" cy="-11" r="2" fill="${TINT.plata}" stroke="${TINTA}" stroke-width=".7"/><circle cx="59.5" cy="-11" r="2" fill="${TINT.plata}" stroke="${TINTA}" stroke-width=".7"/>${band}</g>`;
    return `<g>${hojas(5)}${band}</g>`;
  };

  /* Contraste entre dos colores (para que las figuras se lean sobre su campo) */
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const mejorTinta = (fondos, rr) => {
    const cand = Object.keys(TINT).filter(t => !fondos.includes(t)).map(t => ({ t, c: Math.min(...fondos.map(f => contraste(TINT[t], TINT[f]))) })).sort((a, b) => b.c - a.c);
    return cand[rr() < .72 ? 0 : 1].t;
  };

  const Escudo = {
    NOMBRES,
    /* Descripción heráldica reproducible a partir de una semilla */
    diseno(semilla) {
      const r = U.rng((semilla >>> 0) || 1);
      const pick = a => a[Math.floor(r() * a.length)];
      const A = pick(r() < .55 ? ESMALTES : METALES);
      const B = METALES.includes(A) ? pick(ESMALTES) : pick(METALES);
      const part = pick(['liso', 'partido', 'cortado', 'tronchado', 'cuartelado', 'jefe', 'faja', 'palo', 'banda', 'cruz', 'aspa', 'cheuron', 'bordura', 'bordura']);
      const ca = pick(NOMBRES), cb = pick(NOMBRES.filter(n => n !== ca));
      return { A, B, part, ca, cb, tres: r() < .3, dos: r() < .5 };
    },
    /* SVG completo. o: { tam: ancho en px, corona: id de rango, titulo } */
    svg(semilla, o) {
      o = o || {};
      const d = Escudo.diseno(semilla), k = 'esc' + (++contador);
      const A = TINT[d.A], B = TINT[d.B];
      const reg = {
        partido: `<rect x="50" y="0" width="60" height="130" fill="${B}"/>`,
        cortado: `<rect x="0" y="58" width="110" height="70" fill="${B}"/>`,
        tronchado: `<polygon points="0,0 110,0 110,125" fill="${B}"/>`,
        cuartelado: `<rect x="50" y="0" width="60" height="58" fill="${B}"/><rect x="0" y="58" width="50" height="70" fill="${B}"/>`,
        jefe: `<rect x="0" y="0" width="110" height="34" fill="${B}"/>`,
        faja: `<rect x="0" y="44" width="110" height="26" fill="${B}"/>`,
        palo: `<rect x="38" y="0" width="24" height="130" fill="${B}"/>`,
        banda: `<rect x="-30" y="46" width="170" height="24" fill="${B}" transform="rotate(42 50 58)"/>`,
        cruz: `<rect x="42" y="0" width="16" height="130" fill="${B}"/><rect x="0" y="48" width="110" height="16" fill="${B}"/>`,
        aspa: `<rect x="-30" y="48" width="170" height="14" fill="${B}" transform="rotate(48 50 58)"/><rect x="-30" y="48" width="170" height="14" fill="${B}" transform="rotate(-48 50 58)"/>`,
        cheuron: `<polygon points="4,74 50,34 96,74 96,92 50,52 4,92" fill="${B}"/>`,
        bordura: `<path d="${FORMA}" fill="none" stroke="${B}" stroke-width="15"/>`,
        liso: ''
      }[d.part];
      const rr = U.rng(Math.imul((semilla >>> 0) || 1, 2654435761) >>> 0);
      const fig = (n, x, y, s, fondos) => { const col = mejorTinta(fondos, rr); return `<g transform="translate(${x} ${y}) scale(${s})" fill="${TINT[col]}" stroke="${TINTA}" stroke-opacity=".75" stroke-width="${(1 / s).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round">${CARGAS[n]()}</g>`; };
      let cargas = '';
      switch (d.part) {
        case 'cuartelado': cargas = fig(d.ca, 30, 33, .8, [d.A]) + fig(d.ca, 70, 82, .8, [d.A]) + fig(d.cb, 70, 33, .8, [d.B]) + fig(d.cb, 30, 82, .8, [d.B]); break;
        case 'jefe': cargas = fig(d.cb, 26, 19, .5, [d.B]) + fig(d.cb, 50, 19, .5, [d.B]) + fig(d.cb, 74, 19, .5, [d.B]) + fig(d.ca, 50, 70, 1.15, [d.A]); break;
        case 'cruz': case 'aspa': cargas = fig(d.ca, 50, 56, .9, [d.B]); break;
        case 'cheuron': cargas = fig(d.ca, 50, 92, .75, [d.A]) + fig(d.cb, 27, 36, .55, [d.A]) + fig(d.cb, 73, 36, .55, [d.A]); break;
        default:
          const sf = ['liso', 'bordura'].includes(d.part) ? [d.A] : [d.A, d.B];
          if (d.tres) cargas = fig(d.ca, 31, 38, .7, sf) + fig(d.ca, 69, 38, .7, sf) + fig(d.ca, 50, 78, .7, sf);
          else if (d.dos && ['faja', 'palo', 'banda', 'liso', 'bordura'].includes(d.part)) cargas = fig(d.ca, 50, 40, .8, sf) + fig(d.cb, 50, 82, .8, sf);
          else cargas = fig(d.ca, 50, 58, 1.35, ['faja', 'palo', 'banda'].includes(d.part) ? [d.B] : sf);
      }
      const cor = corona(o.corona, k);
      const vb = cor ? '0 -17 100 133' : '0 0 100 116';
      const ancho = o.tam || 64, alto = Math.round(ancho * (cor ? 133 : 116) / 100);
      return `<svg class="escudo-svg" xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${ancho}" height="${alto}" role="img" aria-label="${U.esc(o.titulo || 'Escudo de la casa')}">
        <defs><clipPath id="${k}"><path d="${FORMA}"/></clipPath></defs>
        ${cor}
        <path d="${FORMA}" fill="${A}"/>
        <g clip-path="url(#${k})">${reg}${cargas}</g>
        <path d="${FORMA}" fill="none" stroke="${TINTA}" stroke-width="2.4"/>
        <path d="${FORMA}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1" transform="translate(0 .8)"/></svg>`;
    },
    /* Escudo de la casa actual */
    deCasa(E, tam) {
      const c = E.casa;
      return Escudo.svg(c.escudo ? c.escudo.semilla : 1, { tam, corona: c.titulo && c.titulo.poseedor ? c.titulo.rango : null, titulo: 'Escudo de la ' + c.nombre });
    }
  };
  C.Escudo = Escudo;
})(window.ESPANA);
