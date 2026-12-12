/* CASA REAL, S. A. — el patrimonio privado de la Casa: tierras, empresas, bonos de la Corona, cuenta exterior y arte */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const PA = (S.Patri = {});

PA.CLASES = [
  {k:'tierras',  nom:'Tierras y palacios', fee:.04, d:'Rinde poco, se ve mucho y es lo primero que se confisca.'},
  {k:'empresas', nom:'Empresas y acciones', fee:.01, d:'Rinde más y sube y baja con el siglo; en una crisis se evapora.'},
  {k:'bonos',    nom:'Bonos de la Corona',  fee:.01, d:'Prestas al Estado. Si el Estado cae, no cobras.'},
  {k:'exterior', nom:'Cuenta exterior',     fee:.01, d:'Casi no se toca si caes… y es un escándalo si se descubre.'},
  {k:'arte',     nom:'Joyas y arte',        fee:.02, d:'Rinde poco, pero cabe en una maleta.'}
];
PA.total = E=> PA.CLASES.reduce((a,c)=>a+(E.casa.pat[c.k]||0),0);
PA.neto = E=> PA.total(E) + E.casa.caja;
PA.reparto = function(E){ const t=Math.max(.001,PA.total(E)); const o={}; PA.CLASES.forEach(c=>o[c.k]=(E.casa.pat[c.k]||0)/t); return o; };

/* rendimiento esperado (sin ruido) para mostrar en la interfaz */
PA.esperado = function(E){
  const y=E.anio, cy=D.EP.ciclo(y), ec=E.rei.ec;
  return { tierras:.021+.004*cy, empresas:.045+.05*cy+(ec-50)*.0006, bonos:S.Reino.tasa(E)*(S.Reino.quiebra(E)?.4:.95), exterior:.028, arte:.006+(y>=1980&&y<=2008?.02:0) };
};
PA.rendimientos = function(E){
  const y=E.anio, ex=PA.esperado(E);
  const r={};
  r.tierras = ex.tierras + U.norm(E)*.012;
  r.empresas= ex.empresas + U.norm(E)*.09;
  r.bonos   = ex.bonos;
  r.exterior= ex.exterior + U.norm(E)*.02;
  r.arte    = ex.arte + U.norm(E)*.025;
  return r;
};

/* cierre anual: rentas, lista civil y gastos de la Casa.
   La renta esperada de cada activo se cobra en efectivo; el azar del mercado cambia su valor (no su renta). Así la fortuna
   no se compone sola a ritmo de siglo: crece con lo que sobra de la lista civil y se resiente cuando falta. */
PA.TECHO = 4;     // × ingreso base del Estado: por encima de esa fortuna, la Casa empieza a gastar más de lo que ingresa…
PA.DRAG  = .08;   // …y cada año se le va esta fracción del exceso en obras, mecenazgo, pensiones y parientes pobres
PA.CERCA = 1/8;   // fracción de sangre propia a partir de la cual alguien cuenta como «familia de casa» para los gastos
PA.anio = function(E){
  const T=D.EP.tam(E.anio), F=S.Familia;
  const r=PA.rendimientos(E), ex=PA.esperado(E);
  let renta=0, cap=0;
  PA.CLASES.forEach(c=>{
    const v=E.casa.pat[c.k]||0;
    const y=v*ex[c.k], dv=v*(r[c.k]-ex[c.k]);
    E.casa.pat[c.k]=Math.max(0,v+dv);
    renta+=y; cap+=dv;
  });
  const mon=F.mon(E), coId=mon?mon.co:null;
  const viven = Object.values(E.casa.p).filter(p=>F.vivo(p) && F.edad(E,p)>=0 && (p.casa==='propia' || (p.mix.propia||0)>=PA.CERCA || p.id===coId) && !(p.rama && S.Rama && S.Rama.activa(E,p.rama))).length;
  const esp=E.prog.esplendor;
  const exil = E.fase==='exilio';
  const lista = E.fase==='reinando' ? (E.casa.lista||0) : (exil ? S.Exilio.ayuda(E) : 0);   // lista civil, o la ayuda de los leales en el destierro
  /* el coste de una corte crece con la familia, pero cada primo extra cuesta menos que el anterior */
  const gasto = T*D.ESC[E.meta.esc].cs*(exil ? (.08+.045*Math.sqrt(viven)) : (.25+.12*Math.sqrt(viven)))*[.8,1,1.3][exil?1:esp];
  /* las fortunas grandes atraen obligaciones: obras, fundaciones, pensiones y la parentela pobre */
  const mant = Math.max(0, PA.neto(E) - PA.TECHO*S.Reino.base(E)) * PA.DRAG;
  E.casa.caja += renta + lista - gasto - mant;
  E.casa.rend = renta; E.casa.cap = cap; E.casa.gasto=gasto; E.casa.mant=mant; E.casa.cobro=lista; E.casa.cobroTipo=exil?'ayuda':'lista'; E.casa.vivos=viven; E.casa.rets=r;
  /* si la caja se agota se venden activos con descuento */
  if(E.casa.caja<0){
    for(const k of ['arte','empresas','tierras','bonos','exterior']){
      if(E.casa.caja>=0) break;
      const hay=E.casa.pat[k]||0; if(hay<=0) continue;
      const need=-E.casa.caja/.9; const vende=Math.min(hay,need);
      E.casa.pat[k]-=vende; E.casa.caja+=vende*.9;
    }
  }
  if(E.casa.caja<0){ E.casa.deuda = (E.casa.deuda||0) - E.casa.caja; E.casa.caja=0; E.casa.ruina=(E.casa.ruina||0)+1; }
  else E.casa.ruina = Math.max(0,(E.casa.ruina||0)-1);
  return {rend:renta,cap,lista,gasto,mant};
};

/* mover el patrimonio a un reparto objetivo (fracciones) pagando comisiones */
PA.rebalancear = function(E,obj){
  const tot=PA.total(E); if(tot<=0) return {coste:0};
  let coste=0; const nuevo={}; const suma=Object.values(obj).reduce((a,b)=>a+b,0)||1;
  PA.CLASES.forEach(c=>{ nuevo[c.k]=tot*(obj[c.k]||0)/suma; });
  PA.CLASES.forEach(c=>{ const d=nuevo[c.k]-(E.casa.pat[c.k]||0); coste += Math.abs(d)*c.fee*.5; });
  const nuevoTot=tot-coste;
  PA.CLASES.forEach(c=>{ E.casa.pat[c.k]=nuevo[c.k]*(nuevoTot/tot); });
  return {coste};
};
PA.mover = function(E,de,a,cant){
  const d=PA.CLASES.find(c=>c.k===de), t=PA.CLASES.find(c=>c.k===a);
  const x=Math.min(cant,E.casa.pat[de]||0); if(x<=0) return 0;
  const fee=(d.fee+t.fee)*.5*x;
  E.casa.pat[de]-=x; E.casa.pat[a]=(E.casa.pat[a]||0)+x-fee;
  return fee;
};

/* qué se pierde cuando cae la Corona */
PA.CONFISCA = { // tierras, empresas, bonos, exterior, arte, caja
  revolucion:[.85,.55,.9,.03,.4,.6], golpe:[.7,.4,.8,.03,.3,.5], bancarrota:[.35,.5,.95,.03,.2,.3],
  deposicion:[.4,.2,.5,.03,.1,.2], guerra:[.6,.5,.9,.03,.35,.5], huida:[.9,.6,.95,.02,.2,.1], plebiscito:[.45,.2,.6,.03,.1,.15]
};
PA.confiscar = function(E,tipo,huida){
  const f=PA.CONFISCA[tipo]||PA.CONFISCA.revolucion; let perdido=0; const antes=PA.neto(E);
  ['tierras','empresas','bonos','exterior','arte'].forEach((k,i)=>{ const x=(E.casa.pat[k]||0)*f[i]; E.casa.pat[k]-=x; perdido+=x; });
  const x=E.casa.caja*f[5]; E.casa.caja-=x; perdido+=x;
  return {perdido, queda:PA.neto(E), antes};
};

/* el escándalo de la cuenta exterior */
PA.pEscandalo = function(E){
  const tot=PA.total(E); if(tot<=0) return 0;
  const share=(E.casa.pat.exterior||0)/tot;
  if(share<.12) return 0;
  return Math.min(.12, .06*share*(.3+D.EP.med(E.anio)));
};
})();
