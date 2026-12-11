/* CASA REAL, S. A. — logros y panteón: la memoria que sobrevive a cada partida */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const LG = (S.Logros = {});
D.LOGROS = D.LOGROS || []; D.LOGROID = D.LOGROID || {};
D.logro = function(def){ D.LOGROS.push(def); D.LOGROID[def.id]=def; return def; };

const G = ()=>S.Guardado;
LG.MAX_PANTEON = 24;

/* estado por partida: qué logros se han ganado y cuáles son nuevos (para el aviso) */
LG.estado = function(E){
  if(!E.lg) E.lg={ ok:{}, nuevos:[], c:{ paz:0 }, vistas:{} };
  if(!E.lg.c) E.lg.c={ paz:0 };
  if(!E.lg.ok) E.lg.ok={};
  if(!E.lg.nuevos) E.lg.nuevos=[];
  if(!E.lg.vistas) E.lg.vistas={};
  return E.lg;
};
/* lo ganado en todas las partidas (localStorage, o memoria si el navegador no deja) */
LG.global = function(){ const g=G()&&G().leer?G().leer('logros'):null; return g||{}; };
LG.nGlobal = ()=>Object.keys(LG.global()).filter(id=>D.LOGROID[id]).length;

LG.ganar = function(E,id){
  const st=LG.estado(E), d=D.LOGROID[id];
  if(!d || st.ok[id]!=null) return false;
  st.ok[id]=E.anio;
  const g=LG.global();
  const nuevo = !g[id];
  if(nuevo){
    g[id]={ a:E.anio, casa:E.meta.casa, reino:E.meta.reino, t:Date.now() };
    if(G()&&G().escribir) G().escribir('logros',g);
    st.nuevos.push(id);
  }
  return true;
};

/* contadores que sólo se pueden llevar año a año */
LG.contar = function(E){
  const st=LG.estado(E), c=st.c;
  if(E.fase==='reinando'){
    c.paz = (E.guerra || (E.rei && E.rei.gu>0)) ? 0 : (c.paz||0)+1;
    /* años seguidos con la deuda pública a cero (o casi) */
    c.sd = (E.rei && E.rei.de<=.02*D.EP.tam(E.anio)) ? (c.sd||0)+1 : 0;
  }
  (E.guerras||[]).forEach(g=>{
    const key=g.nom+'|'+g.ini+'|'+g.fin;
    if(st.vistas[key]) return; st.vistas[key]=1;
    if(g.res==='victoria') c.vic=(c.vic||0)+1;
    if(g.res==='derrota') c.der=(c.der||0)+1;
  });
};

LG.revisa = function(E,fin){
  const st=LG.estado(E);
  LG.contar(E);
  D.LOGROS.forEach(d=>{
    if(st.ok[d.id]!=null) return;
    if(d.f==='fin' && !fin) return;
    let ok=false; try{ ok=!!d.cond(E); }catch(x){ ok=false; }
    if(ok) LG.ganar(E,d.id);
  });
};
LG.anio = function(E){ if(E.fase==='fin') return; LG.revisa(E,false); };

/* los logros nuevos de este momento (y se vacía la lista) */
LG.avisos = function(E){
  const st=LG.estado(E), l=st.nuevos.slice(); st.nuevos=[];
  return l.map(id=>D.LOGROID[id]).filter(Boolean);
};

/* el panteón: las dinastías que ya terminaron */
LG.panteon = function(){ const p=G()&&G().leer?G().leer('pan'):null; return Array.isArray(p)?p:[]; };
LG.fin = function(E){
  LG.revisa(E,true);
  try{
    const CO=S.Cronica, F=S.Familia;
    const reyes=CO.reinados(E).map(r=>({n:r.n,apodo:r.apodo,desde:r.desde,hasta:r.hasta,anios:r.anios,coti:r.coti||0})).sort((a,b)=>(b.anios*Math.max(20,b.coti)) - (a.anios*Math.max(20,a.coti)));
    const ent={ casa:E.meta.casa, reino:E.meta.reino, esc:E.meta.esc, anio:E.fin.anio, tipo:E.fin.tipo, titulo:E.fin.titulo, puntos:E.fin.puntos.total,
      reyes:E.casa.reyes.length, caidas:(E.libro||[]).filter(l=>l.t==='caida').length, logros:Object.keys(E.lg.ok).length, top:reyes.slice(0,2), t:Date.now() };
    const l=LG.panteon(); l.push(ent);
    l.sort((a,b)=>b.puntos-a.puntos);
    if(l.length>LG.MAX_PANTEON) l.length=LG.MAX_PANTEON;
    if(G()&&G().escribir) G().escribir('pan',l);
    E.lg.panteon=true;
  }catch(x){}
};
})();
