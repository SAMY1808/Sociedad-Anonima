/* CASA REAL, S. A. — la memoria de las dinastías: logros y panteón (Libro → Memoria) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const LG=S.Logros;

const TIPO_FIN={reinante:'Reina hoy',restaurada:'Corona recobrada',pretendiente:'Pretendiente',ciudadanos:'Ciudadanos',extinta:'Extinta',ruina:'Ruina',olvido:'Olvido'};

function fila(d,g,propio){
  const gan=!!g;
  return h('div.logro'+(gan?'.gan':''),{style:{display:'flex',gap:'10px',alignItems:'flex-start',padding:'7px 0',borderBottom:'1px solid var(--linea)',opacity:gan?1:.5}},
    h('span.sigil',{style:{color:gan?'var(--oro)':'var(--tenue)',width:'30px',height:'30px',flex:'0 0 30px'}},UI.ic(d.ic||'estrella',17)),
    h('div.sp',
      h('div.row',{style:{gap:'6px'}},h('b.ui',{style:{fontFamily:'var(--disp)',fontSize:'1rem'}},d.nom),propio?h('span.tag.oro','esta partida'):null),
      h('div.muted.ui',{style:{fontSize:'.82rem',lineHeight:1.3}},d.d),
      gan?h('div.muted.ui',{style:{fontSize:'.74rem',marginTop:'2px',color:'var(--oro2)'}},'Ganado en '+g.a+' · Casa de '+g.casa):null));
}

/* la pestaña Memoria del Libro */
P.memoria = function(E){
  const el=h('div');
  const glob=LG.global(), est=LG.estado(E);
  const tot=D.LOGROS.length, n=D.LOGROS.filter(d=>glob[d.id]).length;
  const cats=[]; D.LOGROS.forEach(d=>{ if(cats.indexOf(d.cat)<0) cats.push(d.cat); });
  el.appendChild(h('div.card',h('h3',UI.ic('medalla',15),'Logros',h('span.sp'),h('span.tag.oro',n+' de '+tot)),
    h('div',{style:{margin:'6px 0 2px'}},UI.meter(100*n/tot,{color:'var(--oro)'})),
    h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'6px'}},S.Guardado.persistente?'Se conservan entre partidas, en este dispositivo.':'Este navegador no deja guardar en el dispositivo: los logros valen mientras la página siga abierta.')));
  cats.forEach(c=>{
    const ds=D.LOGROS.filter(d=>d.cat===c);
    el.appendChild(h('div.card',h('h3',c,h('span.sp'),h('span.muted.ui',{style:{textTransform:'none',letterSpacing:0}},ds.filter(d=>glob[d.id]).length+'/'+ds.length)),
      ds.map(d=>fila(d,glob[d.id],est.ok[d.id]!=null))));
  });
  /* el panteón */
  const pan=LG.panteon();
  const card=h('div.card',h('h3',UI.ic('corona',15),'Panteón de dinastías'),
    h('div.muted.ui',{style:{fontSize:'.84rem',marginBottom:'6px'}},'Las Casas que ya terminaron su partida, de mayor a menor puntuación.'));
  if(!pan.length) card.appendChild(h('div.muted',{style:{padding:'6px 0'}},'Todavía ninguna. Cuando acabe esta partida, la Casa de '+E.meta.casa+' entrará aquí.'));
  pan.slice(0,10).forEach((p,i)=>{
    card.appendChild(h('div',{style:{padding:'7px 0',borderBottom:'1px solid var(--linea)'}},
      h('div.row',{style:{gap:'8px'}},h('b.oro',{style:{fontFamily:'var(--disp)',minWidth:'22px'}},(i+1)+'.'),
        h('div.sp',h('b.ui',{style:{fontFamily:'var(--disp)'}},'Casa de '+p.casa),h('div.muted.ui',{style:{fontSize:'.8rem'}},p.reino+' · '+(TIPO_FIN[p.tipo]||p.tipo)+' · '+p.anio)),
        h('b.tn',p.puntos+' pts')),
      h('div.muted.ui',{style:{fontSize:'.78rem',margin:'2px 0 0 30px'}},p.reyes+' reinados · '+p.caidas+(p.caidas===1?' caída':' caídas')+' · '+(p.logros||0)+' logros'+(p.top&&p.top.length?' · '+p.top.map(r=>r.n+' «'+r.apodo+'»').join(' y '):''))));
  });
  el.appendChild(card);
  return el;
};

/* en la pantalla final: lo que la Casa deja escrito esta partida */
P.logrosFin = function(E){
  const est=LG.estado(E), ids=Object.keys(est.ok).filter(id=>D.LOGROID[id]);
  if(!ids.length) return null;
  return h('div.card',h('h3',UI.ic('medalla',15),'Logros de esta partida',h('span.sp'),h('span.tag.oro',String(ids.length))),
    ids.map(id=>{ const d=D.LOGROID[id]; return h('div.kv',h('span',d.nom),h('b.oro',{style:{fontSize:'.8rem'}},String(est.ok[id]))); }));
};
})();
