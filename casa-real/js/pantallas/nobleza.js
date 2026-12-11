/* CASA REAL, S. A. — la nobleza: pestaña «Nobleza» de la Casa y aviso del Despacho */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const NB=S.Nobleza, AC=S.Acciones;

const col = v=> v>=62?'var(--bien)': v>=40?'var(--oro)':'var(--mal)';
const pl = (n,s,p)=> n+' '+(n===1?s:p);
const fmt = x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');

/* ¿se puede retirar un título ahora? → null si sí, o el motivo */
function razonRetirar(E,c){
  if(E.fase!=='reinando') return 'Sin trono no hay mercedes que retirar.';
  if(E.reg>2) return 'Sólo un poder casi absoluto puede retirar un título: ahora lo impide el régimen.';
  if(E.ev.pend || E.ev.res) return 'Resuelve primero el asunto pendiente.';
  if(E.aud<1) return 'No te quedan audiencias este año.';
  if(c.lea>=50 && c.amb<70) return 'Es '+NB.palLealtad(c.lea).toLowerCase()+': no hay motivo para quitarle el título.';
  return null;
}
function hojaAccion(E,id,pre){
  if(pre) pre();
  const a=AC.lista(E).find(x=>x.id===id); if(!a) return;
  UI.hoja(P.accion(E,a));
}

/* la ficha de una casa */
function ficha(E,c){
  const g=NB.cargo(c), R=NB.RANGOS[c.rg];
  const peligro = c.lea<40 && c.amb>=55 && c.fort>=40;
  const dis = razonRetirar(E,c);
  const e = NB.efecto(c)*NB.EFECTO;
  const puede = E.fase==='reinando' && E.reg<=2, reinaAhora = E.fase==='reinando';
  return h('div.card.voz'+(peligro?'.claret':''),
    h('div.row.top',{style:{gap:'12px'}},
      h('span',{style:{flex:'0 0 auto',display:'inline-flex'}},UI.escudo(c.esc,44,{corona:R.k,forma:c.jefe&&c.jefe.sx==='F'?'losange':undefined,brisura:c.orig==='real'?'lambel':undefined,aum:c.aum||undefined})),
      h('div.sp',
        h('div.sc.muted',U.cap(R.N)+(c.pid?' real':'')+' · '+D.EP.SOC[c.sec].nom),
        h('div',{style:{fontFamily:'var(--disp)',fontSize:'1.12rem',fontWeight:700,lineHeight:1.2}},U.cap(g.t)),
        h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'1px'}},'Casa '+c.ap+' · '+U.cap(g.jefe)+(c.pid?'':', '+NB.edad(E,c)+' años')))),
    h('div',{style:{marginTop:'8px'}},
      h('div.kv',h('span','Fortuna'),h('b',{style:{fontSize:'.86rem'}},NB.palFortuna(c.fort))),
      UI.meter(c.fort,{color:col(c.fort)})),
    h('div',{style:{marginTop:'6px'}},
      h('div.kv',h('span','Lealtad'),h('b',{style:{fontSize:'.86rem'}},NB.palLealtad(c.lea))),
      UI.meter(c.lea,{color:col(c.lea)})),
    h('div.chips',{style:{marginTop:'8px'}},
      h('span.chip.'+(e>0.05?'bien':e<-0.05?'mal':'neu'),{title:'Lo que esta casa suma o resta a '+D.EP.SOC[c.sec].nom},UI.sigiloMini(c.sec),' '+(e>=0?'+':'−')+Math.abs(e).toFixed(1).replace('.',',')+' a su socio'),
      h('span.chip.neu',{title:'Desde '+c.desde},NB.ORIG[c.orig]||c.orig),
      c.amb>=70?h('span.chip.mal',{title:'Quiere más de lo que tiene'},'Ambiciosa'):null),
    peligro?h('div.mal.ui',{style:{fontSize:'.84rem',marginTop:'6px'}},'Esta casa se siente maltratada y tiene medios para hacerlo notar. Conviene un gesto —un favor, una cacería, un honor— antes de que lo haga ella.'):null,
    reinaAhora?h('div.row',{style:{gap:'8px',marginTop:'10px',flexWrap:'wrap'}},
      !c.aum?h('button.btn.sm.ghost',{onclick:()=>hojaAccion(E,'nob_aumento',()=>NB.preparar(E,c.id))},UI.ic('escudo',14),'Aumento de armas'):null,
      puede?h('button.btn.sm.ghost',{disabled:!!dis,onclick:()=>hojaAccion(E,'nob_retirar',()=>NB.preparar(E,c.id))},UI.ic('candado',14),'Retirar el título'):null):null,
    (puede&&dis)?h('div.muted.ui',{style:{fontSize:'.78rem',marginTop:'4px'}},dis):null);
}

/* la pestaña «Nobleza» de la Casa */
P.nobleza = function(E){
  const el=h('div');
  NB.migrar(E,true);
  const N=E.nob, rs=NB.resumen(E), reina=E.fase==='reinando';
  const cab=h('div.card',h('h3',UI.ic('medalla',15),'La nobleza del reino'),
    h('div.muted.ui',{style:{fontSize:'.86rem'}},'Las grandes casas tienen tierras, clientela y memoria. Si las atiendes, sostienen a su socio; si las olvidas o las humillas, empiezan a hablar de «consejos de familia». Los títulos son tu moneda: cada uno que das gana un amigo y devalúa a los demás.'),
    h('div.kv',{style:{marginTop:'6px'}},h('span','Honor de los títulos'),h('b',{style:{fontSize:'.86rem'}},NB.palHonor(N.honor))),
    UI.meter(N.honor,{color:col(N.honor)}),
    h('div.kv',{style:{marginTop:'6px'}},h('span','Casas con título'),h('b',{style:{fontSize:'.86rem'}},String(rs.total))),
    h('div.chips',{style:{marginTop:'4px'}},NB.RANGOS.map((R,i)=>rs.por[i]?h('span.chip.neu',pl(rs.por[i],R.n,R.n==='marqués'?'marqueses':R.n==='duque'?'duques':R.n+'es')):null)),
    N.veda>=E.anio?h('div.muted.ui',{style:{fontSize:'.82rem',marginTop:'6px'}},'Veda de concesiones hasta '+N.veda+'.'):null);
  if(reina){
    const ma=AC.lista(E).find(a=>a.id==='nob_merced'), va=AC.lista(E).find(a=>a.id==='nob_vender');
    const fila=h('div.row',{style:{gap:'8px',marginTop:'10px',flexWrap:'wrap'}});
    if(ma) fila.appendChild(h('button.btn.sm',{disabled:!!ma.dis,onclick:()=>hojaAccion(E,'nob_merced')},UI.ic('medalla',14),'Conceder un título'));
    if(va) fila.appendChild(h('button.btn.sm.ghost',{disabled:!!va.dis,onclick:()=>hojaAccion(E,'nob_vender')},UI.ic('moneda',14),'Vender un título'));
    cab.appendChild(fila);
    const dis=(ma&&ma.dis)||(va&&va.dis&&!ma?va.dis:null);
    if(dis) cab.appendChild(h('div.muted.ui',{style:{fontSize:'.78rem',marginTop:'4px'}},dis));
  } else {
    const ca=AC.lista(E).find(a=>a.id==='emp_cortesia');
    cab.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem',marginTop:'8px'}},'En el destierro la Casa no concede títulos de verdad, pero sí «de cortesía»: dinero hoy, pergaminos que reclamar mañana. '+(N.dest?'Hay '+pl(N.dest,'título vendido','títulos vendidos')+' en circulación.':'Todavía no se ha vendido ninguno.')));
    if(ca) cab.appendChild(h('div.row',{style:{gap:'8px',marginTop:'10px'}},h('button.btn.sm',{disabled:!!ca.dis,onclick:()=>hojaAccion(E,'emp_cortesia')},UI.ic('medalla',14),'Vender títulos de cortesía')));
  }
  el.appendChild(cab);
  N.casas.forEach(c=>el.appendChild(ficha(E,c)));
  if(N.vac.length){
    el.appendChild(h('div.card',h('h3',UI.ic('escudo',15),'Títulos vacantes'),
      h('div.muted.ui',{style:{fontSize:'.82rem',marginBottom:'4px'}},'Casas extinguidas cuyo título puede volver a concederse, con el prestigio de lo antiguo.'),
      N.vac.slice().reverse().map(v=>h('div.kv',h('span',U.cap(NB.RANGOS[v.rg].N)+' de '+v.lugar+' · casa '+v.ap),h('b.muted',{style:{fontSize:'.82rem'}},v.hasta+(v.quitado?' (retirado)':''))))));
  }
  if(N.hist.length){
    el.appendChild(h('div.card',h('h3',UI.ic('pluma',15),'Sucesos recientes'),
      N.hist.slice(-6).reverse().map(x=>h('div.kv',h('span',{style:{fontSize:'.86rem'}},x.t),h('b.muted',{style:{fontSize:'.82rem'}},String(x.a))))));
  }
  return el;
};

/* aviso del Despacho cuando varias casas poderosas están descontentas */
P.nobAviso = function(E){
  if(E.fase!=='reinando' || !E.nob) return null;
  const rs=NB.resumen(E); if(rs.odio<2) return null;
  return h('div.card.claret',
    h('h3',UI.ic('escudo',15),'Murmullos entre los grandes'),
    h('div.muted.ui',{style:{fontSize:'.86rem'}},'Hay '+rs.odio+' casas poderosas que se sienten maltratadas y se visitan más de lo habitual. Un gesto a tiempo —una merced, una cacería— sale más barato que una conjura.'),
    h('button.btn.sm.ghost',{style:{marginTop:'8px'},onclick:()=>{ UI.subCasa='nobleza'; C.App.ir('casa'); }},UI.ic('medalla',14),'Ir a la Nobleza'));
};
})();
