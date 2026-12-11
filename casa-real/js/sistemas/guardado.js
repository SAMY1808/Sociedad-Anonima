/* CASA REAL, S. A. — guardado local (localStorage, con respaldo en memoria si el navegador lo impide) */
(function(){
'use strict';
const C=window.CASA, U=C.U, S=C.S;
const G = (S.Guardado = {});
const PREF='casareal_v1_';
const mem={};
let ls=null;
try{ if(typeof localStorage!=='undefined'){ localStorage.setItem(PREF+'t','1'); localStorage.removeItem(PREF+'t'); ls=localStorage; } }catch(x){ ls=null; }
G.persistente = !!ls;
/* lo guardado en memoria (porque el navegador no dejó escribir) manda sobre lo viejo que haya en el almacenamiento */
const get = k=> mem[k]!=null ? mem[k] : (ls ? ls.getItem(PREF+k) : null);
const set = (k,v)=>{   // devuelve true si quedó de verdad en el almacenamiento del navegador
  if(ls){ try{ ls.setItem(PREF+k,v); delete mem[k]; return true; }catch(x){ mem[k]=v; return false; } }
  mem[k]=v; return false;
};
const del = k=>{ if(ls) ls.removeItem(PREF+k); delete mem[k]; };

G.guardar = function(E,slot){
  slot=slot||'auto';
  try{
    const o={ slot, t:Date.now(), anio:E.anio, casa:E.meta.casa, reino:E.meta.reino, fase:E.fase, reg:E.reg, cot:Math.round(E.cot||0) };
    const ok=set('e_'+slot, JSON.stringify(E));
    const idx=G.indice(); idx[slot]=o; set('idx', JSON.stringify(idx));
    return ok;
  }catch(x){ return false; }
};
G.indice = function(){ try{ return JSON.parse(get('idx')||'{}'); }catch(x){ return {}; } };
G.lista = function(){ const i=G.indice(); return Object.values(i).sort((a,b)=>b.t-a.t); };
G.cargar = function(slot){
  try{ const s=get('e_'+(slot||'auto')); if(!s) return null; const E=JSON.parse(s); return E && E.v ? E : null; }catch(x){ return null; }
};
G.borrar = function(slot){ del('e_'+slot); const i=G.indice(); delete i[slot]; set('idx',JSON.stringify(i)); };
G.exportar = E=> JSON.stringify(E);
G.importar = function(txt){
  const E=JSON.parse(txt);
  if(!E || !E.v || !E.casa || !E.pil) throw new Error('El archivo no es una partida de Casa Real, S. A.');
  return E;
};

/* récords: mejor puntuación por tipo de final */
G.registrar = function(E){
  if(!E.fin) return;
  let r={}; try{ r=JSON.parse(get('rec')||'{}'); }catch(x){ r={}; }
  const k=E.fin.tipo;
  const reg={ puntos:E.fin.puntos.total, casa:E.meta.casa, reino:E.meta.reino, anio:E.fin.anio, esc:E.meta.esc, titulo:E.fin.titulo, t:Date.now() };
  if(!r[k] || r[k].puntos<reg.puntos) r[k]=reg;
  r.partidas=(r.partidas||0)+1;
  set('rec',JSON.stringify(r));
};
/* lectura y escritura genéricas de datos propios (logros, panteón…) */
G.leer = function(k){ try{ const s=get(k); return s?JSON.parse(s):null; }catch(x){ return null; } };
G.escribir = function(k,v){ try{ return set(k,JSON.stringify(v)); }catch(x){ return false; } };
G.records = function(){ try{ return JSON.parse(get('rec')||'{}'); }catch(x){ return {}; } };
})();
