/* Decisiones: sucesos que detienen el año hasta que el jefe de la casa elige.
   Cada decisión pendiente guarda solo datos (clave + contexto); su lógica vive en una definición registrada aquí,
   así la partida se puede guardar y cargar sin perder funciones.
   definir(clave, { icono, tipo, titulo(E,ctx), texto(E,ctx), opciones(E,ctx) → [{ t, d?, ok?(E,ctx) → true|'motivo', f(E,ctx,texto?) → mensaje, auto?, texto? }], campo?(E,ctx) → { etiqueta, max?, ph? } })
   Si la definición tiene «campo», la ventana muestra una casilla de texto; las opciones marcadas «texto» reciben lo escrito como tercer argumento de f. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U;
  const defs = {};
  const Decisiones = {
    defs,
    definir(clave, def) { defs[clave] = def; return def; },
    def: clave => defs[clave],
    /* Crea una decisión pendiente (devuelve null si ya hay otra igual abierta con ese contexto) */
    crear(E, clave, ctx) {
      const def = defs[clave];
      if (!def) throw new Error('Decisión desconocida: ' + clave);
      ctx = ctx || {};
      const ops = (typeof def.opciones === 'function' ? def.opciones(E, ctx) : def.opciones) || [];
      const p = {
        id: U.id('d'), clave, tipo: def.tipo || 'evento', fecha: E.anio, ctx,
        icono: typeof def.icono === 'function' ? def.icono(E, ctx) : def.icono || '❓',
        titulo: typeof def.titulo === 'function' ? def.titulo(E, ctx) : def.titulo,
        texto: typeof def.texto === 'function' ? def.texto(E, ctx) : def.texto,
        opciones: ops.map(o => { const ok = o.ok ? o.ok(E, ctx) : true; return { t: o.t, d: o.d || '', ok: ok === true, why: ok === true ? '' : String(ok || ''), texto: !!o.texto }; })
      };
      E.pendientes.push(p);
      C.Bus.emit('decision', p);
      return p;
    },
    /* Las opciones tal como están ahora: el dinero o la familia pueden haber cambiado desde que se abrió la decisión
       (las opciones son funciones puras de E y del contexto, así que se pueden calcular las veces que haga falta) */
    vivas(E, p) {
      const def = defs[p.clave]; if (!def) return p.opciones;
      const ops = (typeof def.opciones === 'function' ? def.opciones(E, p.ctx) : def.opciones) || [];
      return ops.map(o => { const ok = o.ok ? o.ok(E, p.ctx) : true; return { t: o.t, d: o.d || '', ok: ok === true, why: ok === true ? '' : String(ok || ''), texto: !!o.texto }; });
    },
    /* La casilla de texto de la decisión, si tiene (o null) */
    campo(E, p) {
      const def = defs[p.clave];
      return def && def.campo ? (typeof def.campo === 'function' ? def.campo(E, p.ctx) : def.campo) : null;
    },
    /* Resuelve la decisión eligiendo la opción i: aplica sus efectos y devuelve el mensaje. «extra» es el texto escrito, si lo hay. */
    resolver(E, id, i, extra) {
      const k = E.pendientes.findIndex(p => p.id === id);
      if (k < 0) return { ok: false, msg: 'Esa decisión ya no existe' };
      const p = E.pendientes[k], def = defs[p.clave];
      const ops = (typeof def.opciones === 'function' ? def.opciones(E, p.ctx) : def.opciones) || [];
      const o = ops[i];
      if (!o) return { ok: false, msg: 'Opción inválida' };
      const ok = o.ok ? o.ok(E, p.ctx) : true;
      if (ok !== true) return { ok: false, msg: String(ok) };
      E.pendientes.splice(k, 1);
      const msg = o.f(E, p.ctx, extra);
      if (E.efectivo < 0 && C.Patrimonio) C.Patrimonio.cubrirDeficit(E);     // lo que se gaste al decidir se cubre siempre, lo haya previsto la opción o no
      C.Bus.emit('resuelta', { id, clave: p.clave, opcion: i });
      return { ok: true, msg: msg || '', clave: p.clave };
    },
    /* Elige por el jefe la opción marcada como automática (o la primera disponible) */
    auto(E, p) {
      const def = defs[p.clave];
      const ops = (typeof def.opciones === 'function' ? def.opciones(E, p.ctx) : def.opciones) || [];
      let i = ops.findIndex(o => o.auto && (!o.ok || o.ok(E, p.ctx) === true));
      if (i < 0) i = ops.findIndex(o => !o.ok || o.ok(E, p.ctx) === true);
      return i < 0 ? 0 : i;
    },
    resolverAuto(E) {
      let n = 0;
      while (E.pendientes.length && n++ < 12) { const p = E.pendientes[0]; Decisiones.resolver(E, p.id, Decisiones.auto(E, p)); }
    }
  };
  C.Decisiones = Decisiones;
})(window.ESPANA);
