/* Jugadores automáticos para las pruebas.
   pasivo   → no hace nada (las decisiones se resuelven solas)
   testador → hace testamento cuando toca y poco más
   caos     → prueba gestiones al azar para encontrar errores */
const rng = seed => { let t = seed >>> 0; return () => { t = (t + 0x6D2B79F5) >>> 0; let x = t; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

const stats = {};
/* Rellena el formulario de una gestión eligiendo opciones válidas al azar */
function rellenar(C, E, a, azar) {
  const args = {};
  for (let paso = 0; paso < 6; paso++) {
    const campos = a.campos ? a.campos(E, args) : [];
    let cambio = false;
    for (const c of campos) {
      if (args[c.id] !== undefined) continue;
      if (c.tipo === 'rango') {
        const n = Math.max(0, Math.floor((c.max - c.min) / (c.paso || 1)));
        args[c.id] = azar() < .3 && c.def != null ? c.def : c.min + Math.floor(azar() * (n + 1)) * (c.paso || 1);
      } else {
        const ops = (c.opciones || []).filter(o => !o.off);
        if (!ops.length) return null;
        args[c.id] = azar() < .4 && c.def != null && ops.some(o => o.v === c.def) ? c.def : ops[Math.floor(azar() * ops.length)].v;
      }
      cambio = true;
    }
    if (!cambio) break;
  }
  return args;
}

function jugarAnio(C, E, modo, azar, errores) {
  if (modo === 'pasivo') return;
  const J = C.Personas.jefe(E);
  if (!J) return;
  const probar = (id, args) => {
    try { const r = C.Acciones.ejecutar(id, args); const st = stats[id] = stats[id] || { ok: 0, no: 0 }; if (r && r.ok !== false) st.ok++; else st.no++; return r; } catch (e) { errores.push({ accion: id, anio: E.anio, msg: e.message, stack: (e.stack || '').split('\n').slice(0, 4).join(' | ') }); return null; }
  };
  /* testamento al llegar a cierta edad o si cambió el heredero */
  if ((modo === 'testador' || modo === 'caos') && C.Personas.edad(E, J) >= 38 && !E.casa.testamento.otorgado && C.Sucesion.candidatos(E).length) {
    const s = C.Sucesion.sucesorPrevisto(E);
    if (s) probar('testamento', { sucesor: s.id, modelo: 'mejora' });
  }
  if (modo !== 'caos') return;
  const acciones = C.Acciones.lista();
  for (let k = 0; k < 4; k++) {
    const a = acciones[Math.floor(azar() * acciones.length)];
    let puede;
    try { puede = C.Acciones.puede(a.id, {}); } catch (e) { errores.push({ accion: a.id + ':puede', anio: E.anio, msg: e.message, stack: (e.stack || '').split('\n').slice(0, 4).join(' | ') }); continue; }
    if (puede !== true) continue;
    let args;
    try { args = rellenar(C, E, a, azar); } catch (e) { errores.push({ accion: a.id + ':campos', anio: E.anio, msg: e.message, stack: (e.stack || '').split('\n').slice(0, 4).join(' | ') }); continue; }
    if (!args) continue;
    try { if (a.previa) a.previa(E, args); } catch (e) { errores.push({ accion: a.id + ':previa', anio: E.anio, msg: e.message, stack: (e.stack || '').split('\n').slice(0, 4).join(' | ') }); }
    probar(a.id, args);
  }
}
module.exports = { jugarAnio, rng, rellenar, stats };
