/* CASA REAL, S. A. — la Junta general: el plan en curso (Despacho) y el historial de planes (Corona) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const PL=S.Plan, AC=S.Acciones;

/* tarjeta del Despacho */
P.plan = function(E){
  if(E.fase!=='reinando' || !E.plan) return null;
  const A=PL.activo(E);
  if(!A){
    if(E.plan.prox>E.anio) return h('div.card',h('h3',UI.ic('escudo',15),'La Junta general'),h('div.muted.ui',{style:{fontSize:'.86rem'}},'Sin plan en curso. La Junta volverá a reunirse en '+E.plan.prox+'.'));
    return null;
  }
  const d=PL.def(A), r=PL.prog(E,A), left=Math.max(1,A.hasta-E.anio+1);
  const lista=AC.lista(E).find(a=>a.id==='plan_impulso');
  const el=h('div.card.plan',
    h('h3',UI.ic('escudo',15),'Plan de la Corona',h('span.sp'),h('span.tag.oro',left+(left>1?' años':' año'))),
    h('div.row.top',{style:{gap:'10px'}},
      d.soc?UI.sigilo(d.soc,34):h('span.sigil',{style:{color:'var(--oro)',width:'34px',height:'34px'}},UI.ic('escudo',18)),
      h('div.sp',h('b',{style:{fontFamily:'var(--disp)',fontSize:'1.05rem'}},d.nom),h('div.muted.ui',{style:{fontSize:'.82rem',marginTop:'2px'}},r.corto))),
    h('div',{style:{margin:'8px 0 4px'}},UI.meter(r.frac*100,{color:r.ok?'var(--bien)':'var(--oro)'})),
    h('div.muted.ui',{style:{fontSize:'.84rem'}},r.txt),
    h('div.chips',{style:{marginTop:'8px'}},
      h('span.chip.'+(r.ok?'bien':'neu'),r.ok?'Meta cumplida hoy':'Meta por cumplir'),
      h('span.chip.bien','Premio: '+PL.txtE(E,d.premio.e)),
      h('span.chip.mal','Si falla: '+PL.txtE(E,d.castigo.e))));
  if(lista){
    el.appendChild(h('button.btn.sm.ghost',{style:{marginTop:'10px'},disabled:!!lista.dis,onclick:()=>UI.hoja(P.accion(E,lista))},UI.ic('escudo',14),'Impulsar el plan'+(PL.impulsos(E)>0?' · quedan '+PL.impulsos(E):'')));
  }
  el.appendChild(h('div.muted.ui',{style:{fontSize:'.78rem',marginTop:'6px'}},'Pista: '+d.pista));
  return el;
};

/* tarjeta de la Corona: cómo le va a la Casa con la Junta */
P.planCorona = function(E){
  if(E.fase!=='reinando' || !E.plan) return null;
  const pl=E.plan;
  const el=h('div.card',h('h3',UI.ic('escudo',15),'La Junta general',h('span.sp'),h('span.tag','✓ '+pl.exitos+' · ✗ '+pl.fracasos)),
    h('div.muted.ui',{style:{fontSize:'.84rem',marginBottom:'6px'}},'Cada cinco años, los cinco socios aprueban un plan con meta, premio y reproche. Dos planes cumplidos seguidos dan a la Corona una audiencia extra durante '+PL.BONO+' años.'));
  if(PL.bonoAud(E)) el.appendChild(h('div.chips',{style:{marginBottom:'6px'}},h('span.chip.bien','Confianza de la Junta: una audiencia extra hasta '+pl.bono)));
  const hist=pl.hist.slice(-6).reverse();
  if(hist.length) hist.forEach(x=>{ const d=D.PLANID[x.id]; if(!d) return; el.appendChild(h('div.kv',h('span',(x.ok?'✓ ':'✗ ')+d.nom),h('b.'+(x.ok?'bien':'mal'),{style:{fontSize:'.82rem'}},x.a0+'–'+x.a1))); });
  else el.appendChild(h('div.muted',{style:{fontSize:'.86rem'}},'Aún no ha habido ningún plan.'));
  return el;
};
})();
