/* CASA REAL, S. A. — el trinquete del régimen y el gobierno de turno */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const RG = (S.Regimen = {});

RG.info = E=> D.EP.REG[E.reg];
RG.poder = E=> D.EP.REG[E.reg].poder;
RG.nombreReforma = function(E){
  return ['Otorgar una Carta','Ampliar el sufragio y compartir el presupuesto','Responsabilidad ministerial ante el Parlamento','Renunciar a las últimas prerrogativas'][E.reg] || null;
};
RG.descReforma = function(E){
  return [
    'Una carta con derechos y una cámara que aconseja. Conservas el veto, el ejército y la última palabra.',
    'Un parlamento de propietarios vota el presupuesto. El rey nombra ministros, pero deben contar con mayoría.',
    'El gobierno responde ante el Parlamento, no ante ti. Reinas, aconsejas, adviertes y no firmas lo que repugne a tu conciencia.',
    'El rey ya no nombra ni disuelve: representa. Te queda la acción de oro, un poder que sólo se usa una vez.'
  ][E.reg] || '';
};

/* dials que controla la Corona en cada régimen */
RG.CONTROLA = [
  ['ejercito','impuestos','iglesia','prensa','esplendor','fomento','exterior'],
  ['ejercito','impuestos','iglesia','prensa','esplendor','fomento','exterior'],
  ['ejercito','iglesia','esplendor','exterior'],
  ['esplendor'],
  ['esplendor']
];
RG.controla = (E,k)=> RG.CONTROLA[E.reg].indexOf(k)>=0;

RG.reformar = function(E,motivo){
  if(E.reg>=4) return false;
  E.reg++; E.regDesde=E.anio;
  const ur=E.casa.reyes[E.casa.reyes.length-1]; if(ur && ur.hasta==null) ur.refs=(ur.refs||0)+1;
  E.f['reg'+E.reg] = E.anio;
  /* la Carta crea una cámara; con el régimen constitucional nace un gobierno responsable de verdad */
  if(E.reg>=1 && S.Parl){
    if(!E.parl) S.Parl.crear(E);
    else S.Parl.asegurar(E);
  }
  if(E.reg>=2 && !E.gob){ E.gob=(E.parl&&E.parl.pm&&E.parl.pm.k)||'orden'; E.gobDesde=E.anio; if(!E.parl) E.parl={mayoria:E.gob, prox:E.anio+U.ri(E,4,6)}; }
  if(E.reg===3) E.f.respMin=E.anio;
  S.Socios.golpe(E,{P:+5,L:+3,A:-4,S:-4},'Reforma del régimen');
  E.rei.pr = Math.max(0, E.rei.pr-10);
  S.Socios.mod(E,{id:'reaccion',n:'Reacción a la reforma',a:4,t:{S:-1.5,A:-1.5},ic:'espada'});
  S.Cronica.anota(E,'regimen',(['','Se otorga la primera Carta','Se amplía el sufragio: nace el régimen constitucional','El gobierno responde ante el Parlamento','La Corona renuncia a sus últimas prerrogativas'][E.reg])+(motivo?' ('+motivo+')':'')+'.',3);
  return true;
};

/* los dials que no controla la Corona se mueven según el gobierno */
RG.PREF = {
  reaccion:{ejercito:2,impuestos:1,prensa:0,exterior:0,iglesia:2,fomento:'campo'},
  orden:   {ejercito:1,impuestos:1,prensa:1,exterior:1,iglesia:1},
  reforma: {ejercito:1,impuestos:1,prensa:2,exterior:1,iglesia:0,fomento:'comercio'},
  progreso:{ejercito:0,impuestos:2,prensa:2,exterior:0,iglesia:0,fomento:'educacion'},
  nacion:  {ejercito:2,impuestos:1,prensa:1,exterior:2,iglesia:2}
};
RG.deriva = function(E){
  if(E.reg<2 || !E.gob) return;
  const pref=RG.PREF[E.gob]; if(!pref) return;
  for(const k in pref){
    if(RG.controla(E,k)) continue;
    if(!U.chance(E,.35)) continue;
    const v=pref[k], cur=E.prog[k];
    if(typeof v==='number'){ if(cur<v) E.prog[k]=cur+1; else if(cur>v) E.prog[k]=cur-1; }
    else if(k==='fomento'){ const disp=D.EP.fomentosDisp(E.anio).map(f=>f.k); if(disp.indexOf(v)>=0) E.prog.fomento=v; }
  }
  /* los parlamentos cuidan el presupuesto: si hay déficit o deuda alta, el gobierno ajusta lo que la Corona no controla */
  const ing=Math.max(.5,E.rei.ing||1), def=-(E.rei.bal||0)/ing, ratio=E.rei.de/ing;
  if((def>.05 || ratio>3.2) && U.chance(E,.7)){
    if(!RG.controla(E,'impuestos') && E.prog.impuestos<2) E.prog.impuestos++;
    else if(!RG.controla(E,'ejercito') && E.prog.ejercito>0 && !(E.rei.gu>0)) E.prog.ejercito--;
  } else if(def<-.03 && ratio<1.4 && E.prog.impuestos>1 && !RG.controla(E,'impuestos') && U.chance(E,.4)) E.prog.impuestos--;
  /* si la política de fomento ya no existe en esta época, cambia */
  const disp=D.EP.fomentosDisp(E.anio).map(f=>f.k);
  if(disp.indexOf(E.prog.fomento)<0) E.prog.fomento = disp.indexOf('educacion')>=0?'educacion':disp[0];
};

RG.nombreGob = (E,k)=> D.EP.nomGob(k||E.gob, E.anio);
RG.setGob = function(E,k,o){
  if(!D.EP.GOB[k]) return;
  if(E.reg>=2){ E.gob=k; E.gobDesde=E.anio; }
  /* con Parlamento, el gobierno tiene presidente, coalición y estabilidad */
  if(S.Parl && E.reg>=1) S.Parl.formar(E,k,o);
  if(E.reg>=2) S.Cronica.anota(E,'gobierno','Gobierno de '+RG.nombreGob(E,k).toLowerCase()+'.',1);
};

/* ¿cómo se llama el año de gobierno? para la ficha del Reino */
RG.participacion = function(E){
  const p=RG.poder(E);
  const rest=100-p;
  /* reparto del resto según la época */
  const dem=D.EP.dem(E.anio), lai=D.EP.lai(E.anio);
  const noble = Math.max(0, rest*(.55*(1-dem)*(1-.4*E.reg/4)));
  const burg = rest*(.22+.1*dem);
  const pueblo = Math.max(0, rest-noble-burg);
  return [
    {k:'Corona', v:p, c:'#D9B257'},
    {k:'Nobleza y Clero', v:noble, c:'#9B7BD0'},
    {k:'Burguesía', v:burg, c:'#5B97D6'},
    {k:'Pueblo', v:pueblo, c:'#E58F5E'}
  ];
};
})();
