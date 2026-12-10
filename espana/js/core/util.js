/* Utilidades generales: RNG con semilla, matemáticas, formato y la moneda de cada época.
   Todas las cantidades del juego son «unidades internas»: 33.000 unidades = la renta media anual
   de España en cualquier época (en 2025, 1 unidad = 1 €). Así la riqueza se mide siempre frente al
   nivel de vida de su tiempo y se enseña en reales, pesetas o euros según el año. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = {};
  U.RHO = 33000;

  /* ── RNG reproducible (mulberry32). El estado vive en ESPANA.E.meta.rng para que se guarde. ── */
  let rngLocal = 123456789;
  U.sembrar = s => { rngLocal = s >>> 0; if (C.E) C.E.meta.rng = rngLocal; };
  U.r = () => {
    let t = (C.E ? C.E.meta.rng : rngLocal);
    t = (t + 0x6D2B79F5) >>> 0;
    if (C.E) C.E.meta.rng = t; else rngLocal = t;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  /* Generador independiente (no toca el estado): para escudos y cosas que solo dependen de un texto. */
  U.rng = seed => {
    let t = seed >>> 0;
    return () => {
      t = (t + 0x6D2B79F5) >>> 0;
      let x = t;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  };
  U.hash = s => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  U.ri = (a, b) => Math.floor(a + U.r() * (b - a + 1));
  U.rf = (a, b) => a + U.r() * (b - a);
  U.chance = p => U.r() < p;
  U.pick = arr => arr[Math.floor(U.r() * arr.length)];
  U.gauss = (m = 0, s = 1) => { let u = 0, v = 0; while (!u) u = U.r(); while (!v) v = U.r(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  U.pesado = (items, fPeso) => {
    let tot = 0; const w = items.map(i => { const p = Math.max(0, fPeso(i)); tot += p; return p; });
    if (tot <= 0) return null;
    let x = U.r() * tot;
    for (let i = 0; i < items.length; i++) { x -= w[i]; if (x <= 0) return items[i]; }
    return items[items.length - 1];
  };
  U.barajar = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(U.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ── Matemáticas ── */
  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.suma = arr => arr.reduce((s, x) => s + x, 0);
  U.prom = arr => arr.length ? U.suma(arr) / arr.length : 0;
  U.agrupar = (arr, f) => arr.reduce((m, x) => { const k = f(x); (m[k] = m[k] || []).push(x); return m; }, {});
  U.dedup = arr => Array.from(new Set(arr));
  /* Interpola una serie [[x,y],…]; con log=true interpola en escala logarítmica. */
  U.interp = (pts, x, log) => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (x <= pts[i][0]) {
        const a = pts[i - 1], b = pts[i], t = (x - a[0]) / (b[0] - a[0]);
        return log ? Math.exp(U.lerp(Math.log(a[1]), Math.log(b[1]), t)) : U.lerp(a[1], b[1], t);
      }
    }
    return pts[pts.length - 1][1];
  };

  /* ── Identificadores ── */
  U.id = pref => { const E = C.E; E.meta.sigId = (E.meta.sigId || 0) + 1; return pref + E.meta.sigId.toString(36); };

  /* ── Formato de números y textos ── */
  const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });
  U.n = x => nf.format(Math.round(x));
  U.d1 = x => (Math.round(x * 10) / 10).toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  U.d2 = x => (Math.round(x * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  U.pct = (x, d = 0) => (d ? U.d1(x * 100) : U.n(x * 100)) + ' %';
  U.signo = (x, f) => (x > 0 ? '+' : x < 0 ? '−' : '±') + (f ? f(Math.abs(x)) : U.n(Math.abs(x)));
  U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Nombres escritos por el jugador (o venidos de un archivo): sin marcas ni caracteres de control */
  U.limpia = (s, n) => String(s == null ? '' : s).replace(/[<>&"'`\\\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n || 40);
  U.plural = (n, s, p) => n === 1 ? s : (p || s + 's');
  U.cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  U.lista = arr => arr.length <= 1 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ' y ' + arr[arr.length - 1];
  U.romano = n => { const t = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, r] of t) while (n >= v) { s += r; n -= v; } return s; };
  U.ordinal = n => ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima'][n] || (n + '.ª');

  /* ── Dinero: de unidades internas a reales, pesetas o euros según el año ── */
  U.anio = () => (C.E ? C.E.anio : 2025);
  U.nominal = (x, anio) => C.DATA.econ.nominal(x, anio || U.anio());
  const compacto = a => {
    if (a >= 1e9) return nf.format(Math.round(a / 1e6)) + ' M';
    if (a >= 1e7) return U.d1(a / 1e6) + ' M';
    if (a >= 1e6) return U.d2(a / 1e6) + ' M';
    if (a >= 1e5) return nf.format(Math.round(a / 100) * 100);
    if (a >= 1e4) return nf.format(Math.round(a / 10) * 10);
    return nf.format(Math.round(a));
  };
  /* U.din(x) → «12.400 reales», «850.000 pts», «1,35 M €». o.anio fuerza el año; o.signo antepone +/−. */
  U.din = (x, o) => {
    o = o || {};
    const { v, u } = U.nominal(x, o.anio);
    const a = Math.abs(v), s = v < 0 ? '−' : (o.signo && v > 0 ? '+' : '');
    return s + compacto(a) + ' ' + (o.corto ? u.corto : u.largo);
  };
  /* Solo el nombre de la moneda del año: «reales», «pesetas» o «euros». */
  U.moneda = anio => C.DATA.econ.moneda(anio || U.anio()).largo;

  /* ── Series de datos del estado actual ── */
  U.serie = (nombre, anio) => C.DATA.econ.serie(nombre, anio == null ? U.anio() : anio);

  C.U = U;
})(window.ESPANA);
