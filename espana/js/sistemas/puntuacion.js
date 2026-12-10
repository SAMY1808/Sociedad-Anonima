/* Puntuación: lo que vale una casa al final de su crónica (o en cualquier momento, como balance provisional).
   No premia solo el dinero: cuentan el linaje, el nombre, la gente y lo que se deja hecho. Las cifras son de juego. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Pat = () => C.Patrimonio;
  const RHO = U.RHO, log = x => Math.log10(1 + Math.max(0, x));

  const GRADOS = [
    [0, 'Un apellido más', 'Los archivos apenas guardan memoria de esta casa.'],
    [120, 'Casa modesta', 'Una casa honrada que fue manteniéndose como pudo.'],
    [220, 'Casa respetada', 'En su ciudad, el apellido se pronuncia con respeto.'],
    [320, 'Casa de linaje', 'Varias generaciones dejaron huella en su tierra.'],
    [430, 'Gran casa de España', 'Un apellido que se reconoce más allá de su región.'],
    [560, 'Dinastía de leyenda', 'Pocas casas atraviesan dos siglos de historia de España con tanto brillo.']
  ];

  const Puntuacion = {
    GRADOS,
    calcular(E) {
      const c = E.casa, neto = Math.max(0, Pat().neto(E)) / RHO, max = Math.max(neto, (c.records.maxPatri || 0) / RHO);
      const vivos = P().vivos(E).filter(p => p.rama === 'casa').length;
      const anios = Math.max(0, E.anio - (E.meta.anioInicio || E.anio));
      const t = c.titulo && D().rango(c.titulo.rango);
      const emp = (C.Empresas ? C.Empresas.valorTotal(E) : 0) / RHO;
      const ruinas = c.records.ruinas || 0;
      const partes = [
        { id: 'fortuna', t: 'Fortuna', v: U.din(neto * RHO), pts: 45 * log(neto) },
        { id: 'record', t: 'Mejor momento', v: U.din(max * RHO), pts: 14 * log(max) },
        { id: 'linaje', t: 'Generaciones', v: String(c.generacion), pts: Math.min(150, 22 * c.generacion) },
        { id: 'gente', t: 'Familia viva', v: `${vivos} ${vivos === 1 ? 'persona' : 'personas'}`, pts: Math.min(60, 2 * vivos) },
        { id: 'nombre', t: 'Prestigio e influencia', v: `${Math.round(c.prestigio)} y ${Math.round(c.influencia)}`, pts: .8 * c.prestigio + .5 * c.influencia },
        { id: 'titulo', t: 'Título nobiliario', v: t ? t.n : '—', pts: t ? 1.2 * t.pres : 0 },
        { id: 'empresas', t: 'Negocios', v: U.din(emp * RHO), pts: 12 * log(emp) },
        { id: 'legado', t: 'Obras y mecenazgo', v: String(Math.round((c.legado.obras || 0) * 10) / 10), pts: Math.min(60, 6 * (c.legado.obras || 0)) + 10 * (c.legado.premios || []).length },
        { id: 'tiempo', t: 'Años de crónica', v: String(anios), pts: Math.min(80, .4 * anios) },
        { id: 'ruinas', t: 'Ruinas', v: String(ruinas), pts: -25 * ruinas }
      ];
      let total = partes.reduce((s, x) => s + x.pts, 0);
      if (c.extinta) { partes.push({ id: 'extincion', t: 'Casa extinguida', v: 'sin herederos', pts: -total * .4 }); total *= .6; }
      total = Math.max(0, Math.round(total));
      partes.forEach(x => { x.pts = Math.round(x.pts); });
      const g = GRADOS.reduce((a, x) => total >= x[0] ? x : a, GRADOS[0]);
      return { total, partes, grado: g[1], texto: g[2], anios, neto: neto * RHO };
    },
    /* Una línea para el final de la crónica */
    epitafio(E) {
      const c = E.casa, s = Puntuacion.calcular(E), f = E.meta.fin;
      const cuando = `Entre ${E.meta.anioInicio} y ${E.anio}`;
      const gen = c.generacion === 1 ? 'una sola generación' : `${c.generacion} generaciones`;
      if (f && f.tipo === 'extincion') return `${cuando}, la casa ${c.apellido} pasó por ${gen} y se extinguió sin herederos. ${s.texto}`;
      return `${cuando}, la casa ${c.apellido} vivió ${gen} y llegó al presente con ${U.din(s.neto)}. ${s.texto}`;
    }
  };
  C.Puntuacion = Puntuacion;
})(window.ESPANA);
