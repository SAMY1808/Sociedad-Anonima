/* CASA REAL, S. A. — pantallas de la Empresa de la Restauración (sólo en el exilio) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const pct = p=> Math.round(p*100)+' %';

/* el frente de una campaña militar, dentro del evento anual */
P.vistaCampana = function(E){
  const m=E.ex&&E.ex.emp, c=m&&m.camp; if(!c) return null;
  const col = c.prog>=60?'var(--bien)':c.prog>=30?'var(--oro)':'var(--mal)';
  const r=S.Empresa.ritmo(E);
  return h('div.card.empresa',
    h('h3',UI.ic('espada',15),'El frente',h('span.sp'),h('span.tag','año '+c.anios)),
    h('div.barr',h('span',{style:{width:'104px',fontSize:'.84rem'}},'Hacia la capital'),UI.meter(Math.max(0,Math.min(100,c.prog)),{color:col}),h('b',Math.round(Math.max(0,Math.min(100,c.prog))))),
    h('div.barr',h('span',{style:{width:'104px',fontSize:'.84rem'}},S.Empresa.nom('ej',E.anio)),UI.meter(m.ej,{color:'var(--S)'}),h('b',Math.round(m.ej))),
    h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'6px'}},'Ritmo previsto con las fuerzas de hoy: '+(r>=0?'+':'−')+Math.abs(Math.round(r))+' al año (con mucha niebla de guerra). Pagar la tropa cuesta '+U.M(S.Empresa.GASTO_CAMP*D.EP.tam(E.anio))+' anuales.'));
};

/* la tarjeta de la Empresa: tres divisiones, tres operaciones y lo que se debe a los accionistas */
P.empresa = function(E,o){
  o=o||{};
  const EM=S.Empresa, R=EM.resumen(E); if(!R) return null;
  const el=h('div.card.empresa',
    h('h3',UI.ic('bolsa',15),'La Empresa de la Restauración, S. A.',h('span.sp'),h('span.tag.oro','Capital '+U.M(R.inv))));
  const vacia = R.inv===0 && !R.camp && R.divs.every(d=>d.v<1);
  if(!o.mini && vacia){
    el.appendChild(h('div.muted.ui',{style:{fontSize:'.86rem',margin:'-2px 0 8px'}},'Una Casa sin trono es una sociedad sin clientes. Si quiere volver, tendrá que financiar el regreso: una fuerza armada, una conjura de oficiales y un partido monárquico.'));
  }
  R.divs.forEach(d=>el.appendChild(h('div.barr.emp',{title:d.d+' Decae un '+Math.round(d.decae*100)+' % al año si nadie la paga.'},
    UI.ic(d.ic,16),h('span.nom',d.nom),UI.meter(d.v,{color:d.col}),h('b',Math.round(d.v)))));
  const fila=(t,txt,cls,tip)=>h('div.kv',{title:tip||''},h('span',t),h('b'+(cls?'.'+cls:''),txt));
  /* el motivo, en dos palabras, para que se lea sin pasar el ratón */
  const CORTO=[['campaña','campaña en curso'],['Aún no hay conjura','falta conjura'],['Aún no hay partido','falta partido'],['apoyo es demasiado bajo','poco apoyo'],
    ['demasiado firme','república firme'],['no quiere oír','república cerrada'],['Todavía no se conocen','aún sin plebiscitos'],['Legión es demasiado pequeña','Legión pequeña'],['cosa del pasado','cosa del pasado']];
  const no=r=>{ const c=CORTO.find(k=>r.indexOf(k[0])>=0); return 'no disponible · '+(c?c[1]:'ahora no'); };
  el.appendChild(h('hr.f'));
  el.appendChild(fila('Golpe militar', R.golpe.razon?no(R.golpe.razon):'≈ '+pct(R.golpe.p)+' · '+EM.catP(R.golpe.p).toLowerCase(), R.golpe.razon?'muted':'', R.golpe.razon||''));
  el.appendChild(fila('Referéndum', R.ref.razon?no(R.ref.razon):'≈ '+pct(R.ref.pf)+' · voto previsto '+Math.round(R.ref.voto*100)+' %', R.ref.razon?'muted':'', R.ref.razon||''));
  if(R.exp.visible) el.appendChild(fila('Expedición armada', R.exp.razon?no(R.exp.razon):'pronóstico '+EM.catRitmo(R.exp.ritmo), R.exp.razon?'muted':'', R.exp.razon||''));
  if(R.acc>0) el.appendChild(fila('Deuda con los accionistas',U.M(R.acc)+' al volver','mal','Los títulos de la Empresa se pagan el día de la restauración.'));
  if(R.camp){
    const c=R.camp;
    el.appendChild(h('div.campana',
      h('div.row',{style:{marginBottom:'3px'}},h('b.ui',{style:{fontFamily:'var(--disp)'}},'Campaña en curso · año '+c.anios),h('span.sp'),h('span.muted.ui',{style:{fontSize:'.8rem'}},'ritmo '+(R.exp.ritmo>=0?'+':'−')+Math.abs(Math.round(R.exp.ritmo))+' al año')),
      h('div.barr',h('span',{style:{width:'76px',fontSize:'.8rem'}},'Hacia la capital'),UI.meter(Math.max(0,Math.min(100,c.prog)),{color:c.prog>=60?'var(--bien)':c.prog>=30?'var(--oro)':'var(--mal)'}),h('b',Math.round(Math.max(0,c.prog))))));
  }
  if(!o.mini){
    el.appendChild(h('button.btn.blk',{style:{marginTop:'10px'},onclick:()=>{ UI.catActiva='emp'; C.App.refrescar(); }},UI.ic('bolsa',17),'Capitalizar y operar'));
  }
  return el;
};
})();
