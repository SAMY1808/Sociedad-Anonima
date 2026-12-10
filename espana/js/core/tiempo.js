/* Motor de turnos: cada sistema registrado avanza en orden de prioridad. 1 turno = 1 año. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const sistemas = [];
  C.Tiempo = {
    errores: [],
    estricto: false,                    // en las pruebas, un fallo de un sistema se relanza
    registrar(nombre, sistema, prioridad) {
      sistemas.push({ nombre, sistema, prioridad });
      sistemas.sort((a, b) => a.prioridad - b.prioridad);
    },
    sistemas: () => sistemas.map(s => s.nombre),
    /* Un año de crónica. Devuelve false si algo lo bloquea (decisión pendiente, final de la crónica). */
    avanzar() {
      const E = C.E;
      if (C.Tiempo.bloqueo()) return false;
      E.anio += 1;
      E.casa.pts = E.casa.ptsMax;
      E.casa.hechas = [];
      E.informe = { anio: E.anio, ingresos: {}, gastos: {}, sucesos: [], base: 0, deducible: 0, impuestos: 0, rend: {}, pat0: C.Patrimonio ? C.Patrimonio.neto(E) : 0, pat1: 0 };
      for (const s of sistemas) {
        if (!s.sistema.turno) continue;
        try { s.sistema.turno(E); } catch (e) {
          C.Tiempo.errores.push({ sistema: s.nombre, anio: E.anio, msg: e.message, stack: e.stack });
          if (C.Tiempo.estricto) throw e;
          console.error('[Tiempo] fallo en', s.nombre, e);
        }
      }
      if (C.Patrimonio) E.informe.pat1 = C.Patrimonio.neto(E);
      C.Bus.emit('anio', E.anio);
      return true;
    },
    /* Una decisión sin resolver o el final de la crónica detienen el avance. */
    bloqueo() {
      const E = C.E;
      if (E.meta.fin) return 'fin';
      if (E.pendientes.length) return 'decision';
      return null;
    }
  };
})(window.ESPANA);
