/* Registro de gestiones del jefe de la casa. Cada sistema registra las suyas; la interfaz las lista.
   gestion = { id, nombre, icono, grupo, costo (gestiones del año), desc,
               disponible(E, args) → true | 'motivo',
               campos(E) → [{id, tipo:'tarjetas'|'select'|'rango', etiqueta, opciones…}]   (formulario)
               previa(E, args) → html opcional (resumen antes de confirmar),
               ejecutar(E, args) → { ok, msg } } */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const reg = {}, orden = [];
  C.Acciones = {
    registrar(a) { if (!reg[a.id]) orden.push(a.id); reg[a.id] = a; },
    get: id => reg[id],
    lista: grupo => orden.map(id => reg[id]).filter(a => !grupo || a.grupo === grupo),
    costo(id, args) { const a = reg[id]; return !a ? 0 : (typeof a.costo === 'function' ? a.costo(C.E, args || {}) : (a.costo || 0)); },
    hecha: (E, id) => E.casa.hechas.filter(h => h.id === id).length,
    puede(id, args) {
      const a = reg[id], E = C.E; if (!a) return 'Gestión desconocida';
      if (E.meta.fin) return 'La crónica ha terminado';
      if (E.casa.extinta) return 'La casa se ha extinguido';
      const costo = C.Acciones.costo(id, args);
      if (E.casa.pts < costo) return 'No te quedan gestiones este año';
      if (a.disponible) { const r = a.disponible(E, args || {}); if (r !== true) return r || 'No disponible'; }
      return true;
    },
    ejecutar(id, args) {
      const E = C.E, a = reg[id];
      const p = C.Acciones.puede(id, args);
      if (p !== true) return { ok: false, msg: p };
      const costo = C.Acciones.costo(id, args);
      const r = a.ejecutar(E, args || {}) || { ok: true };
      if (r.ok !== false) {
        E.casa.pts -= costo;
        E.casa.hechas.push({ a: E.anio, id });
        if (C.Patrimonio) C.Patrimonio.cubrirDeficit(E);
        C.Bus.emit('accion', { id, args, r });
      }
      return r;
    }
  };
})(window.ESPANA);
