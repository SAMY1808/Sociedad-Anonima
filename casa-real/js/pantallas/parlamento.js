/* CASA REAL, S. A. — pantallas del Parlamento: hemiciclo, presidente del gobierno y audiencia semanal */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const PL = ()=>S.Parl, PA = ()=>D.PARL;

const iniciales = n=>{ const p=String(n).split(' '); return ((p[0]||'')[0]||'')+((p[p.length-1]||'')[0]||''); };
const colConf = v=> v>=60?'var(--bien)':v>=35?'var(--oro)':'var(--mal)';
const colEst  = v=> v>=60?'var(--bien)':v>=40?'var(--oro)':'var(--mal)';

P.avatarPM = function(pm,size){
  size=size||46;
  return h('div.pmav',{style:{width:size+'px',height:size+'px',background:PA().COL[pm.k]||'#888',fontSize:Math.round(size*.36)+'px'},'aria-hidden':'true'},iniciales(pm.n));
};

/* el presidente: quién es, cuánto confía en la Corona y cuán firme está su gobierno */
P.presidente = function(E){
  const R=PL().resumen(E); if(!R) return null;
  const pm=R.pm, cg=R.cargo, anios=E.anio-pm.desde;
  const rasgos=pm.ras.map(r=>{ const x=PA().RASGOS[r]; return h('span.rasgo.'+(x.b?'b':'m'),{title:x.d},x.nom); });
  return h('div.pm',
    h('div.row.top',{style:{gap:'12px'}},
      P.avatarPM(pm,50),
      h('div.sp',
        h('div',{style:{fontFamily:'var(--disp)',fontWeight:700,fontSize:'1.12rem',lineHeight:1.2}},pm.n),
        h('div.muted.ui',{style:{fontSize:'.84rem'}},cg.nombre+' · '+PL().nomBloque(E,pm.k)+' · '+(anios>0?anios+(anios>1?' años':' año')+' en el cargo':'recién nombrad'+(pm.sx==='F'?'a':'o'))),
        h('div.rasgos',rasgos))),
    h('div.barr',h('span','Confianza'),UI.meter(pm.conf,{color:colConf(pm.conf)}),h('b',Math.round(pm.conf))),
    h('div.barr',h('span','Estabilidad'),UI.meter(R.estab,{color:colEst(R.estab)}),h('b',Math.round(R.estab))));
};

/* la audiencia semanal: tarjeta del Despacho */
P.semanal = function(E){
  const R=PL().resumen(E); if(!R) return null;
  const cg=R.cargo, hecho=R.aud;
  const ult=E.parl.ult;
  const card=h('div.card',
    h('h3',UI.ic('sobre',15),'La audiencia semanal',h('span.sp'),h('span.tag'+(hecho?'':'.oro'),hecho?'hecha':'sin gastar audiencia')),
    P.presidente(E));
  if(hecho && ult && ult.a===E.anio){
    const T=PA().TEMA[ult.tema];
    if(T) card.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem',margin:'6px 0'}},'Este año: '+PA().POSTURAS[ult.q].nom.toLowerCase()+' sobre «'+T.nom.toLowerCase()+'» · '+(ult.ok?'aceptado':'rechazado')+'.'));
  }
  card.appendChild(h('button.btn.blk'+(hecho?'.ghost':''),{style:{marginTop:'8px'},disabled:hecho,onclick:()=>UI.hoja(P.audienciaPM(E))},UI.ic('sobre',17),hecho?'Ya has recibido '+cg.al+' este año':'Recibir '+cg.al));
  if(!hecho && R.pm.conf<35) card.appendChild(h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'6px'}},'La confianza está baja: conviene escuchar antes de pedir.'));
  return card;
};

/* hoja de la audiencia: tema + derecho (aconsejar, animar, advertir) */
P.audienciaPM = function(E){
  const R=PL().resumen(E);
  const el=h('div.fade-in');
  if(!R){ el.appendChild(h('div.card','No hay gobierno con el que despachar.')); return el; }
  const cg=R.cargo, pm=R.pm;
  const intro=EVtpl(E,PA().INTROS[U.hash(E.seed+'|'+E.anio+'|pm')%PA().INTROS.length]);
  el.appendChild(h('div.cab',h('div.ico',UI.ic('sobre',24)),h('div.sp',h('small','Audiencia semanal · no gasta audiencias'),h('h2','Despachar con '+cg.t)),
    h('button.btn.ghost.sm',{onclick:()=>UI.cerrarHoja()},'Cerrar')));
  el.appendChild(h('div.card.papel',h('div.txt',h('p',intro))));
  el.appendChild(P.presidente(E));
  const cuerpo=h('div'); el.appendChild(cuerpo);
  const temas=PL().temas(E,6);
  if(!UI.pmTema || !temas.some(t=>t.k===UI.pmTema)) UI.pmTema=temas[0].k;
  const pinta=()=>{
    UI.vaciar(cuerpo);
    cuerpo.appendChild(h('div.sec',{style:{margin:'12px 0 6px'}},'Tema de la semana'));
    cuerpo.appendChild(h('div.temas',temas.map(t=>h('button.tema'+(t.k===UI.pmTema?'.on':''),{onclick:()=>{ UI.pmTema=t.k; pinta(); }},
      UI.ic(t.ic,19),h('div',h('b',t.nom),h('small',t.ctx))))));
    const T=PA().TEMA[UI.pmTema];
    cuerpo.appendChild(h('div.sec',{style:{margin:'14px 0 2px'}},'Tus tres derechos'));
    ['aconsejar','animar','advertir'].forEach(q=>{
      const op=T.op[q], pos=PA().POSTURAS[q], p=PL().probAudiencia(E,T.k,q);
      const chips=S.Eventos.chips(E,op.e,null);
      if(op.dial){
        const pol=D.EP.POL[op.dial.k], ctrl=S.Regimen.controla(E,op.dial.k);
        chips.push({k:'pol',t:pol.nom,a:ctrl?'(la decides tú)':(op.dial.d>0?'▲':'▼'),bien:null});
      }
      if(op.est) chips.push({k:'est',t:'Estabilidad',a:op.est>0?'▲':'▼',bien:op.est>0});
      cuerpo.appendChild(h('button.op',{onclick:()=>{ UI.cerrarHoja(); C.App.audienciaPM(T.k,q); }},
        h('span.sigil',{style:{color:'var(--oro)',width:'34px',height:'34px'}},UI.ic(pos.ic,18)),
        h('div.t',
          h('small.lema',pos.nom+' · '+pos.lema),
          h('span.q',op.t),
          h('div.prob',h('div.meter',h('i',{style:{width:Math.round(p*100)+'%',background:p>=.6?'var(--bien)':p>=.4?'var(--oro)':'var(--mal)'}})),h('b',PL().catP(p))),
          chips.length?UI.chips(chips):null)));
    });
    cuerpo.appendChild(h('button.btn.ghost.blk',{style:{marginTop:'10px'},onclick:()=>{ UI.cerrarHoja(); C.App.audienciaPM(null,'escuchar'); }},UI.ic('corazon',16),'Escuchar sin más: +2 de confianza, sin riesgo'));
  };
  pinta();
  return el;
};
function EVtpl(E,s){ return S.Eventos.tpl(E,s,{}); }

/* ── el Parlamento: hemiciclo, gobierno, presidente y resultados anteriores ── */
P.hemiciclo = function(E,esc,gob,o){
  o=o||{};
  const bl=PA().ORDEN.filter(k=>(esc[k]||0)>0);
  return h('div',
    UI.hemiciclo(esc,{gob:gob||[], w:o.w||340}),
    h('div.leyenda',bl.map(k=>h('span',h('i',{style:{background:PA().COL[k]}}),PL().nomBloque(E,k)+' ',h('b',esc[k])))));
};

P.parlamento = function(E){
  const R=PL().resumen(E); if(!R) return null;
  const P_=E.parl;
  const card=h('div.card',
    h('h3',UI.ic('urna',15),U.cap(R.cam.n),h('span.sp'),h('span.tag.oro','Elecciones '+R.prox)));
  card.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem',margin:'-2px 0 6px'}},R.caracter));
  card.appendChild(P.hemiciclo(E,P_.esc,R.coal));
  const nGob=R.blocs.filter(b=>b.gob).map(b=>b.nom).join(' + ');
  card.appendChild(h('div.muted.ui',{style:{fontSize:'.78rem',textAlign:'center',margin:'2px 0 8px'}},'Con anillo: los partidos del gobierno.'));
  card.appendChild(h('div.kv',h('span','Gobierno'),h('b',nGob||PL().nomBloque(E,R.pm.k))));
  card.appendChild(h('div.kv',h('span','Escaños del gobierno'),h('b.'+(R.mayoria?'bien':'mal'),R.gobEsc+' de '+PA().N+(R.mayoria?' · mayoría':' · sin mayoría'))));
  card.appendChild(h('div.kv',h('span','Sufragio'),h('b',R.suf.n+' · '+R.suf.pob+' %')));
  card.appendChild(h('div.kv',h('span','Última participación'),h('b',R.part+' %')));
  const rep=P_.esc.rep||0;
  if(rep>0) card.appendChild(h('div.kv',h('span','Republicanos en el hemiciclo'),h('b.'+(rep>=20?'mal':''),rep+(rep===1?' escaño':' escaños'))));
  card.appendChild(h('hr.f'));
  card.appendChild(P.presidente(E));
  if(R.enc){
    card.appendChild(h('div.muted.ui',{style:{fontSize:'.82rem',marginTop:'8px'}},UI.ic('info',13),' Las encuestas que te pasa '+R.cargo.t+': '+PL().escTxt(E,R.enc)+'.'));
  } else {
    card.appendChild(h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'8px'}},'Sin la confianza del presidente no recibes sus encuestas.'));
  }
  /* resultados anteriores */
  const hist=(R.hist||[]).slice().reverse().slice(0,6);
  if(hist.length){
    const abierto=!!UI.parlHist;
    card.appendChild(h('button.mas',{onclick:()=>{ UI.parlHist=!abierto; C.App.refrescar(); }},abierto?'Ocultar elecciones anteriores':'Ver elecciones anteriores'));
    if(abierto){
      hist.forEach(x=>{
        const pl=x.plural?PL().nomBloque(E,x.plural):'—';
        card.appendChild(h('div.hist',
          h('b',x.a),
          h('div.apilada',PA().ORDEN.filter(k=>(x.esc[k]||0)>0).map(k=>h('i',{style:{width:x.esc[k]+'%',background:PA().COL[k]},title:PL().nomBloque(E,k)+' '+x.esc[k]}))),
          h('small',pl+' · '+x.part+' %'+(x.manip?(x.manip===1?' · preparadas':' · pactadas'):''))));
      });
    }
  }
  /* audiencia semanal */
  if(!R.aud) card.appendChild(h('button.btn.blk',{style:{marginTop:'10px'},onclick:()=>UI.hoja(P.audienciaPM(E))},UI.ic('sobre',17),'Recibir '+R.cargo.al));
  return card;
};

/* vista del hemiciclo dentro de un asunto (noche electoral, crisis de gobierno) */
P.vistaHemiciclo = function(E){
  const P_=E.parl; if(!P_||!P_.esc) return null;
  const R=PL().resumen(E);
  return h('div.card',
    h('h3',UI.ic('urna',15),'El hemiciclo',h('span.sp'),h('span.muted.ui',{style:{textTransform:'none',letterSpacing:0}},'mayoría: '+PA().MAYORIA)),
    P.hemiciclo(E,P_.esc,R?R.coal:[]));
};
})();
