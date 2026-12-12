/* CASA REAL, S. A. — la guerra y la diplomacia: el parte del frente (Despacho) y los pactos y guerras pasadas (Reino) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const G=S.Guerra;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* banda del Despacho mientras dura la guerra */
P.guerra = function(E){
  const w=G.activa(E); if(!w) return null;
  const ed=Math.round(G.edge(E,w));
  const resto = w.fin ? Math.max(0,w.fin-E.anio) : Math.max(0,w.dur-w.anios);
  const col = w.prog>=(w.umb?w.umb[1]:55)?'var(--bien)':w.prog>=(w.umb?w.umb[0]:45)?'var(--oro)':'var(--mal)';
  const chips=[ h('span.chip.'+(ed>=6?'bien':ed>=-4?'neu':'mal'),'Ventaja '+(ed>=6?'favorable':ed>=-4?'pareja':'desfavorable')) ];
  if(w.mov>0) chips.push(h('span.chip.neu','Movilización '+(w.mov>1?'total':'parcial')));
  if(w.mando) chips.push(h('span.chip.bien','El soberano manda el ejército'));
  if(w.pri!=null){ const p=S.Familia.P(E,w.pri); if(p) chips.push(h('span.chip.neu',S.Familia.nombreCompleto(E,p).split(' ')[0]+' en el frente')); }
  if(w.ayuda) chips.push(h('span.chip.neu','Tropas de la protectora'));
  (w.aliados||[]).forEach(id=>{ const c=(E.casas||[]).find(x=>x.id===id); if(c) chips.push(h('span.chip.bien','Aliada: '+c.n)); });
  const med=h('button.btn.sm.ghost',{style:{marginTop:'10px'},onclick:()=>{ UI.catActiva='ext'; C.App.refrescar(); }},UI.ic('espada',14),'Medidas de guerra');
  return h('div.card.guerra',
    h('h3',UI.ic('canon',15),'En guerra',h('span.sp'),h('span.tag.mal',resto>0?(w.fin?'hasta '+w.fin:resto+(resto>1?' años':' año')):'último año')),
    h('div.row.top',{style:{gap:'10px'}},
      h('span.sigil',{style:{color:'var(--mal)',width:'34px',height:'34px'}},UI.ic('canon',18)),
      h('div.sp',h('b',{style:{fontFamily:'var(--disp)',fontSize:'1.05rem'}},w.nom),h('div.muted.ui',{style:{fontSize:'.82rem',marginTop:'2px'}},'Contra '+w.rival.nom+' · año '+(w.anios+1)))),
    h('div',{style:{margin:'8px 0 2px'}},UI.meter(w.prog,{color:col,req:w.umb?w.umb[1]:55})),
    h('div.row',{style:{fontSize:'.72rem',color:'var(--tenue)',justifyContent:'space-between'}},h('span','derrota'),h('span','tablas'),h('span','victoria')),
    h('div.muted.ui',{style:{fontSize:'.84rem',marginTop:'4px'}},'El frente '+G.frente(w)+'.'),
    h('div.chips',{style:{marginTop:'8px'}},chips),
    med);
};

/* Reino → potencias: pactos de defensa y guerras pasadas */
P.guerraReino = function(E){
  if(E.fase!=='reinando' || !G) return null;
  const pac=G.aliadas(E), gs=(E.guerras||[]).slice(-6).reverse();
  const el=h('div.card',h('h3',UI.ic('canon',15),'Pactos y guerras'));
  if(pac.length){
    el.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem',marginBottom:'4px'}},'Pactos de defensa: si te atacan, acuden; si les atacan a ellos, se espera lo mismo de ti. Los pactos de familia, con las ramas de la Casa, no caducan y ocupan puesto.'));
    pac.forEach(x=>el.appendChild(h('div.kv',h('span',x.p.fam?'Rama de '+x.h.reino+' (de la familia)':'Casa de '+x.h.n+' ('+x.h.reino+')'),h('b',{style:{fontSize:'.82rem'}},x.p.fam?'pacto de familia · desde '+x.p.desde:'desde '+x.p.desde+' · relación '+Math.round(x.h.relacion||0)))));
  } else {
    el.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem'}},'Sin pactos de defensa. Desde «Exterior» se puede negociar uno con una casa poderosa (hasta '+G.MAX_PACTOS+').'));
  }
  if(gs.length){
    el.appendChild(h('div.sc.muted',{style:{marginTop:'10px'}},'Guerras pasadas'));
    gs.forEach(g=>el.appendChild(h('div.kv',h('span',(g.res==='victoria'?'✓ ':g.res==='derrota'?'✗ ':'· ')+g.nom),h('b.'+(g.res==='victoria'?'bien':g.res==='derrota'?'mal':''),{style:{fontSize:'.82rem'}},g.ini===g.fin?String(g.ini):g.ini+'–'+g.fin))));
  }
  return el;
};
})();
