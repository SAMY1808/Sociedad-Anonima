/* CASA REAL, S. A. — la Gaceta del año: titulares del mundo, de la Casa y de la calle */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const GA = (S.Gaceta = {});

GA.medio = y=> U.paso(D.EP.PERIODICOS,y);
GA.nombre = function(E){
  const m=GA.medio(E.anio);
  return m.art+' '+m.pre+' de '+E.meta.reino;
};
GA.horizonte = y=> Math.round(U.interp([[1815,2],[1900,4],[1960,6],[2000,8]],y));
GA.oraculo = function(y){
  return y<1860?'El astrólogo de la Corte':y<1920?'El informe del embajador':y<1975?'El gabinete de estudios':y<2005?'Las encuestas':'Los datos y las redes';
};

GA.nueva = function(E){
  const m=GA.medio(E.anio);
  E.gaceta={ a:E.anio, nombre:GA.nombre(E), medio:m.medio, num:(E.anio-1815)*312+1, items:[] };
  return E.gaceta;
};
GA.add = function(E,tit,txt,tipo,imp){
  if(!E.gaceta || E.gaceta.a!==E.anio) GA.nueva(E);
  E.gaceta.items.push({tit, txt:txt||'', t:tipo||'casa', i:imp||1});
};
GA.mundo = function(E){
  (D.MUNDO_ANIO[E.anio]||[]).forEach(m=>{
    GA.add(E, m.tit, EV().tpl(E,m.txt,{}), 'mundo', m.g||2);
    if((m.g||2)>=3) S.Cronica.anota(E,'mundo',m.tit+'.',1);
  });
};
const EV = ()=>S.Eventos;
GA.color = function(E){
  const y=E.anio;
  const lista=D.COLOR.filter(c=> y>=c.a[0] && y<=c.a[1] && (!c.esc || c.esc.indexOf(E.meta.esc)>=0) && (!c.fase || c.fase===E.fase) && (!c.rg || (E.reg>=c.rg[0] && E.reg<=c.rg[1])) && (c.fase || E.fase==='reinando'));
  const usados=E.f.colorUsado||(E.f.colorUsado={});
  const cand=lista.filter(c=>!usados[c.id] || y-usados[c.id]>12);
  const n=U.chance(E,.7)?(U.chance(E,.35)?2:1):0;
  const baraja=U.baraja(E,cand);
  for(let i=0;i<n && i<baraja.length;i++){ const c=baraja[i]; usados[c.id]=y; GA.add(E,c.tit,EV().tpl(E,c.t,{}),'color',0); }
};
GA.economia = function(E){
  const r=E.rei, T=D.EP.tam(E.anio);
  if(E.fase!=='reinando') return;
  if(r.bal<-.12*r.ing) GA.add(E,'Déficit en la Hacienda','El presupuesto cierra con un agujero de '+U.M(-r.bal)+'. Los acreedores toman nota.','eco',1);
  else if(r.bal>.15*r.ing) GA.add(E,'Superávit inesperado','La Hacienda cierra con '+U.M(r.bal)+' de sobra. Los ministros ya han inventado doce usos para ellos.','eco',1);
  const cy=D.EP.ciclo(E.anio);
  if(cy<-.6) GA.add(E,'Mercados en pánico','Quiebran bancos y cierran fábricas. En el reino se nota todavía poco; se notará.','eco',2);
};
/* presagios (sólo lo que está dentro del horizonte del oráculo de la época) */
GA.presagios = function(E){
  const h=GA.horizonte(E.anio), out=[];
  (D.PRU||[]).forEach(p=>{ if(p.anio>E.anio && p.anio-E.anio<=h && p.presagio) out.push({anio:p.anio, en:p.anio-E.anio, tit:p.tit, txt:p.presagio, ic:p.ic}); });
  out.sort((a,b)=>a.anio-b.anio);
  return out;
};
})();
