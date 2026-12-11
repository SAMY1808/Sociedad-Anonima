/* CASA REAL, S. A. — crónica de la Casa y desenlace (puntuación y epílogo) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const CO = (S.Cronica = {});

CO.anota = function(E,tipo,txt,imp){
  if(!E.libro) E.libro=[];
  E.libro.push({a:E.anio, t:tipo, x:txt, i:imp||1});
  if(E.libro.length>900) E.libro.splice(0,E.libro.length-900);
};

CO.apodo = function(E,r){
  const dur=(r.hasta==null?E.anio:r.hasta)-r.desde;
  const ap=D.APODOS;
  const rnd=U.mulberry(U.hash('apodo|'+(E.meta.escudo||0)+'|'+r.id));
  const pick=l=>l[Math.floor(rnd()*l.length)];
  if(r.rest) return pick(ap.exilio);
  if(dur<=4) return pick(ap.corto);
  if((r.gu||0)>=4) return pick(ap.guerra);
  if(r.de0!=null && r.deFin!=null && r.deFin>Math.max(r.de0,1)*1.7 && r.deFin>3*D.EP.tam(E.anio)) return pick(ap.deuda);
  if((r.esMax||0)>=45) return pick(ap.escandalo);
  if(dur>=38) return pick(ap.largo);
  if((r.refs||0)>=1) return pick(ap.reformas);
  const c=r.coti||r.cotMax||50;
  if(c>=82) return pick(ap.amado);
  if(c<=42) return pick(ap.odiado);
  return pick(ap.neutro);
};

/* ── puntuación de la partida ── */
CO.puntuar = function(E,tipo){
  const F=S.Familia, A=S.Casas;
  const reinando = tipo==='reinante' || tipo==='restaurada';
  const res={};
  const base = {reinante:520, restaurada:430, pretendiente:260, extinta:90, ruina:110, olvido:150, ciudadanos:210}[tipo]||100;
  res.base=base;
  res.poder = reinando ? Math.round(D.EP.REG[E.reg].poder*.8) : 0;
  res.patrimonio = Math.round(Math.min(120, S.Patri.neto(E)/(S.Reino.base(E)*.25)*8));
  res.popularidad = reinando ? Math.round(E.pil.P*.8) : 0;
  res.cot = reinando ? Math.round(Math.min(100,E.cot)*.5) : 0;
  const hermanas = E.casas.filter(h=>h.est!=='rei').length, total=E.casas.length;
  res.hermanas = Math.round(hermanas*3);
  res.moral = Math.round(E.moral*8);
  res.familia = Math.min(60, Object.values(E.casa.p).filter(p=>F.vivo(p) && p.mix.propia>0).length*5);
  res.reformas = (E.f.reg1?15:0)+(E.f.reg2?15:0)+(E.f.reg3?15:0);
  res.planes = Math.min(45, 15*((E.plan&&E.plan.exitos)||0));
  res.total = Object.values(res).reduce((a,b)=>a+b,0);
  return res;
};
CO.titulo = function(E,tipo){
  const reg=E.reg;
  if(tipo==='reinante'){
    if(reg===4) return {n:'La Corona ornamental', d:'Llegaste a hoy con una monarquía que ya no manda y todavía importa. No es poco: es todo lo que quedaba por salvar.'};
    if(reg===3) return {n:'Monarquía parlamentaria', d:'Reinas sin gobernar, arbitras sin mandar. La Casa aprendió a decir «no firmo» sólo una vez por siglo.'};
    if(reg===2) return {n:'Una Corona anacrónica', d:'Llegaste a hoy con un régimen que debió cambiar hace cien años. Un milagro de inercia, o de caprichos de la suerte.'};
    return {n:'El último autócrata', d:'Contra toda estadística, la Casa conserva un poder que el siglo había declarado extinto. Todo el mundo espera a que alguien pregunte por qué.'};
  }
  if(tipo==='restaurada') return {n:'La Corona recobrada', d:'La Casa cayó, esperó y volvió. El trono es el mismo; la Casa, otra.'};
  if(tipo==='pretendiente') return {n:'La Casa sin trono', d:'Ya no hay corona, pero queda la Casa: apellido, patrimonio y una colección de retratos que nadie se atreve a vender.'};
  if(tipo==='ciudadanos') return {n:'Ciudadanos ilustres', d:'Renunciaron al trono y a la nostalgia. Sus nietos trabajan, votan y aparecen en las revistas sólo cuando se casan.'};
  if(tipo==='extinta') return {n:'Se apagó la sangre', d:'No quedó nadie con derecho a la corona. El apellido pasa a los archivos y a las calles.'};
  if(tipo==='ruina') return {n:'Ruina y olvido', d:'Sin trono ni dinero, la Casa se disolvió en la gente corriente.'};
  return {n:'El olvido', d:'Nadie recordaba ya para qué servía una corona.'};
};
CO.pasaje = function(E,tipo){
  const F=S.Familia;
  const reyes=E.casa.reyes;
  const L=[];
  const anios = (E.ex? E.ex.desde : E.anio) - 1815;
  L.push('La Casa de '+E.meta.casa+' llegó a '+E.anio+' tras '+reyes.length+' reinado'+(reyes.length>1?'s':'')+'.');
  const rt=(E.libro||[]).filter(l=>l.t==='regimen');
  if(rt.length) L.push('Primer paso hacia el régimen constitucional: '+rt[0].a+'.');
  const cr=(E.libro||[]).filter(l=>l.t==='caida');
  if(cr.length) L.push('Cayó '+cr.length+' vez'+(cr.length>1?'es':'')+'.');
  const hermanas=E.casas.filter(h=>h.est!=='rei').length;
  L.push('De '+E.casas.length+' casas del Almanaque, '+hermanas+' perdieron la corona durante tu partida.');
  return L;
};

/* fin de la partida */
CO.final = function(E,tipo){
  if(E.fin) return E.fin;
  const pts=CO.puntuar(E,tipo), ti=CO.titulo(E,tipo);
  E.fin = {tipo, anio:E.anio, puntos:pts, titulo:ti.n, texto:ti.d, lineas:CO.pasaje(E,tipo)};
  E.fase = 'fin';
  CO.anota(E,'fin',ti.n+' ('+tipo+') en '+E.anio+'.',5);
  /* récords locales */
  try{ S.Guardado.registrar(E); }catch(x){}
  try{ if(S.Logros) S.Logros.fin(E); }catch(x){}
  return E.fin;
};

/* resumen de reinados para el libro */
CO.reinados = function(E){
  const F=S.Familia;
  return E.casa.reyes.map(r=>{
    const p=F.P(E,r.id);
    const hasta=r.hasta==null?E.anio:r.hasta;
    return {id:r.id, n:p?F.nombreCompleto(E,p):r.n, apodo:CO.apodo(E,r), sx:r.sx, desde:r.desde, hasta, vivo:r.hasta==null, anios:hasta-r.desde, motivo:r.motivo||'', coti:r.coti, rest:!!r.rest, ras:p?p.ras:[]};
  });
};
})();
