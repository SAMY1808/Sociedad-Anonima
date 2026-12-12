/* CASA REAL, S. A. — Casa → Familia: la cuestión sucesoria (quién heredaría con cada ley, el pretendiente) y la sangre de la Casa */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const F=S.Familia, SU=S.Sucesion, SG=S.Sangre, AC=S.Acciones;
const LEY={salica:'Ley sálica', cognaticia:'Preferencia del varón', absoluta:'Primogenitura vigente: ambos sexos'};
const NOMLEY={salica:'Ley sálica', cognaticia:'Preferencia del varón', absoluta:'Primogenitura absoluta'};
const pc=x=>(Math.round(x*1000)/10).toFixed(1).replace('.',',')+' %';

function hojaAccion(E,id){
  const a=AC.lista(E).find(x=>x.id===id); if(!a) return;
  UI.hoja(P.accion(E,a));
}
const filaPersona=(E,p,etq,vigente)=>h('div.row',{style:{padding:'5px 0',gap:'10px',cursor:'pointer'},onclick:()=>UI.hoja(P.persona(E,p.id))},
  UI.retrato(p,30,{edad:F.edad(E,p)}),
  h('span.sp',h('b.ui',{style:{fontWeight:600}},etq),h('div.muted.ui',{style:{fontSize:'.82rem'}},F.nombreCompleto(E,p)+' · '+F.edad(E,p)+' años')),
  vigente?h('span.tag.oro','vigente'):null);

/* ── la cuestión sucesoria ── */
P.cuestion = function(E){
  if(E.fase!=='reinando' || !SU) return null;
  const v=SU.vista(E), pr=v.pret;
  if(!pr && !v.divergen) return null;
  const el=h('div.card',h('h3',UI.ic('ley',15),'La cuestión sucesoria'));
  if(pr){
    const p=v.persona, viva=SU.viva(pr);
    el.appendChild(h('div.row.top',{style:{gap:'10px',cursor:p?'pointer':'default'},onclick:p?()=>UI.hoja(P.persona(E,p.id)):null},
      p?UI.retrato(p,46,{edad:F.edad(E,p)}):null,
      h('div.sp',h('b.ui',{style:{fontFamily:'var(--disp)',fontSize:'1.05rem'}},p?F.nombreCompleto(E,p):'—'),
        h('div.muted.ui',{style:{fontSize:'.84rem'}},p?(viva?'Pretendiente · ':'Fue pretendiente · ')+F.edad(E,p)+' años':'')),
      h('span.tag'+(pr.est==='alzado'?'.claret':viva?'.oro':''),SU.estadoTxt(pr))));
    const reclama = 'Reclama el trono con '+(NOMLEY[pr.ley]||pr.ley).toLowerCase()+', la ley que la Casa cambió en '+pr.desde+'.';
    el.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem',margin:'8px 0 6px',lineHeight:1.45}},reclama));
    if(viva){
      el.appendChild(h('div.barr',h('span',{style:{width:'110px',fontSize:'.86rem'}},'Apoyo de los '+pr.bando),UI.meter(pr.apoyo,{color:pr.apoyo>=55?'var(--mal)':pr.apoyo>=30?'var(--oro)':'var(--tenue)'}),h('b',Math.round(pr.apoyo))));
      if(v.patron) el.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem',margin:'2px 0 4px'}},'Respaldado por '+v.patron.reino+' (Casa de '+v.patron.n+').'));
      const fila=h('div.row.wrap',{style:{gap:'6px',margin:'8px 0 2px'}});
      const neg=AC.lista(E).find(x=>x.id==='cuestion_negociar');
      if(neg && (pr.est==='latente'||pr.est==='exiliado')) fila.appendChild(h('button.btn.sm'+(neg.dis?'.ghost':''),{onclick:()=>{ if(neg.dis){ UI.toast(neg.dis); return; } hojaAccion(E,'cuestion_negociar'); }},UI.ic('pluma',14),'Tratar con '+(p?p.n:'él')));
      if(pr.est==='alzado') fila.appendChild(h('span.chip.mal','Guerra civil en curso'));
      el.appendChild(fila);
      if(v.boda) el.appendChild(h('div.info',{style:{marginTop:'8px'}},'Una boda entre las dos ramas de la Casa sellaría la paz: busca cónyuge para un hijo o heredero y aparecerán sus parientes.'));
    }
    if(v.hist.length) el.appendChild(h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'6px'}},v.hist[0].a+': '+v.hist[0].t));
    el.appendChild(h('hr.f'));
  }
  /* quién heredaría con cada ley */
  el.appendChild(h('div.sc.muted',{style:{margin:'2px 0 2px'}},'Quién heredaría según la ley'));
  ['salica','cognaticia','absoluta'].forEach(k=>{
    const p=v.quien[k];
    if(p) el.appendChild(filaPersona(E,p,NOMLEY[k],E.suc===k));
    else el.appendChild(h('div.row',{style:{padding:'5px 0',gap:'10px'}},h('span.sp',h('b.ui',{style:{fontWeight:600}},NOMLEY[k]),h('div.muted.ui',{style:{fontSize:'.82rem'}},'Nadie en la línea')),E.suc===k?h('span.tag.oro','vigente'):null));
  });
  return el;
};

/* ── la sangre de la Casa ── */
P.sangre = function(E){
  if(!SG) return null;
  const r=SG.resumen(E);
  if(!r.n) return null;
  const dk=D.DOLENCIAS.find(d=>d.k===E.casa.dolK);
  const el=h('div.card',h('h3',UI.ic('cuna',15),'La sangre de la Casa'));
  const col = r.indice>=.045?'var(--mal)':r.indice>=.02?'var(--oro)':'var(--bien)';
  el.appendChild(h('div.barr',h('span',{style:{width:'88px',fontSize:'.9rem'}},'Endogamia'),UI.meter(Math.min(100,r.indice/.12*100),{color:col}),h('b',{style:{whiteSpace:'nowrap',minWidth:'3.6em',textAlign:'right'}},pc(r.indice))));
  const chips=h('div.chips',{style:{margin:'6px 0'}});
  chips.appendChild(h('span.chip.'+r.nivel.c,r.nivel.t));
  if(E.fase==='reinando' && (E.f.limpios||0)>=5) chips.appendChild(h('span.chip.bien',E.f.limpios+' años de sangre limpia'+(E.f.limpios>=SG.LIMPIA?' ✓':'')));
  if(r.enfermos) chips.appendChild(h('span.chip.mal',r.enfermos+(r.enfermos>1?' enfermos':' enfermo')+(dk?' de '+dk.nom.replace(/^(el|la) /,''):'')));
  if(r.portadores) chips.appendChild(h('span.chip.mal',r.portadores+(r.portadores>1?' portadoras':' portadora')));
  if(r.mandibulas) chips.appendChild(h('span.chip.neu',r.mandibulas+' con la mandíbula de la Casa'));
  if(E.f.bodasFam) chips.appendChild(h('span.chip.neu',E.f.bodasFam+(E.f.bodasFam>1?' bodas':' boda')+' dentro de la Casa'));
  el.appendChild(chips);
  el.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem',lineHeight:1.45}},'La endogamia mide cuánta sangre se repite en la familia cercana del soberano (hijos, hermanos, sobrinos, primos…). Con parientes cercanos (primos, sobrinas) los hijos nacen más frágiles y mueren antes; con sangre nueva, no. Al buscar cónyuge aparecen también los parientes de la Casa: la Casa cierra filas y se sabe todo de ellos, pero no traen aliados.'));
  if(r.mas) el.appendChild(h('div.row',{style:{padding:'6px 0 0',gap:'8px',cursor:'pointer'},onclick:()=>UI.hoja(P.persona(E,r.mas.id))},UI.retrato(r.mas,26,{edad:F.edad(E,r.mas)}),h('span.sp.muted.ui',{style:{fontSize:'.84rem'}},'La sangre más repetida: '+F.nombreCompleto(E,r.mas)+' ('+Math.round(r.mas.F*100)+' %).')));
  const dis=E.fase==='reinando' && (E.casa.dolK==='hemofilia'||E.casa.dolK==='melancolia');
  if(dis){
    if(SG.sabe(E)) el.appendChild(h('div.chips',{style:{marginTop:'8px'}},h('span.chip.bien',E.f.vigiladoDol?'Junta médica desde '+E.f.vigiladoDol:'Informes médicos disponibles')));
    else { const a=AC.lista(E).find(x=>x.id==='junta_medica'); if(a) el.appendChild(h('button.btn.sm.ghost',{style:{marginTop:'8px'},onclick:()=>{ if(a.dis){ UI.toast(a.dis); return; } hojaAccion(E,'junta_medica'); }},UI.ic('cruz',14),'Crear una junta médica')); }
  }
  return el;
};
/* ── las ramas hermanas ── */
P.ramas = function(E){
  const RM=S.Rama; if(!RM) return null;
  const lista=RM.resumen(E);
  if(!lista.length) return null;
  const vivas=lista.filter(x=>x.activa), caidas=lista.filter(x=>!x.activa);
  const el=h('div.card',h('h3',UI.ic('corona',15),'Ramas de la Casa'));
  vivas.forEach(x=>{
    const rey=x.rey && F.vivo(x.rey) ? x.rey : null;
    el.appendChild(h('div.row',{style:{padding:'6px 0',gap:'10px',cursor:rey?'pointer':'default'},onclick:()=>{ if(rey) UI.hoja(P.persona(E,rey.id)); }},
      rey?UI.retrato(rey,34,{edad:F.edad(E,rey)}):null,
      h('span.sp',h('b.ui',{style:{fontWeight:600}},'Rama de '+x.r.reino),
        h('div.muted.ui',{style:{fontSize:'.82rem'}},(rey?F.nombreCompleto(E,rey)+' · '+F.edad(E,rey)+' años · ':'')+'desde '+x.r.desde+' · '+x.gente.length+(x.gente.length===1?' persona':' personas')+' de la Casa allí'+(x.bodas?' · '+x.bodas+(x.bodas>1?' bodas':' boda')+' con la Casa':''))),
      x.tambalea?h('span.tag.mal','trono inestable'):h('span.tag','pacto de familia')));
  });
  if(caidas.length) el.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem',margin:'4px 0'}},'Ramas que cayeron: '+caidas.map(x=>x.r.reino+' ('+x.r.fin+')').join(', ')+'.'));
  const res=RM.reserva(E);
  if(res) el.appendChild(h('div.chips',{style:{margin:'6px 0'}},h('span.chip.mal','Sin heredero por ley: la Corona pasaría a '+F.nombreCompleto(E,res.p)+', de la rama de '+res.r.reino)));
  el.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem',lineHeight:1.45,marginTop:'6px'}},'Quienes reinan en otra corte no heredan la Corona mientras la rama reine allí; si la línea principal se extinguiera, la Corona pasaría a ellos antes que a una dinastía extraña. El pacto de familia no caduca: sus tropas acuden a tu lado en la guerra, y se espera lo mismo de ti. Las bodas con ellos (Buscar cónyuge) lo estrechan aún más.'));
  return el;
};
})();
