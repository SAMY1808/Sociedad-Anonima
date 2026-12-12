/* CASA REAL, S. A. — pestañas «Despacho» (el día a día) y «Corona» (los socios, el régimen y las políticas) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const F=S.Familia, AC=S.Acciones, K5=['A','S','B','L','P'];
const E_ = ()=>C.App.E;

const TIPO_G={mundo:'Mundo',casa:'Casa',eco:'Hacienda',color:'Sociedad',politica:'Política'};

/* resumen de los cinco socios con la exigencia de la época */
function resumenSocios(E,onclick){
  const req=D.EP.req(E.anio);
  const card=h('div.card',{style:{cursor:'pointer'},onclick,role:'button',tabindex:0,'aria-label':'Ver la Corona'},
    h('div.row.top',{style:{gap:'12px'}},
      h('div',{style:{textAlign:'center'}},UI.anillo(E.cot||0,86,{sub:'cotización'})),
      h('div.sp',K5.map((k,i)=>h('div.barr',{style:{margin:'4px 0'}},UI.sigilo(k,20),h('span',{style:{width:'52px'}},D.EP.SOC[k].nom),UI.meter(E.pil[k],{color:'var(--'+k+')',req:req[i]}),h('b',Math.round(E.pil[k])))))));
  return card;
}
function chipsEstado(E){
  const T=D.EP.tam(E.anio), r=E.rei;
  const c=(ic,t,v,cls)=>h('span.chip'+(cls?'.'+cls:''),UI.ic(ic,13),t+' ',h('b',v));
  if(E.fase==='exilio'){ const x=E.ex; return h('div.chips',{style:{marginBottom:'12px'}},c('reloj','En el exilio',x.anios+' años'),c('bolsa','Caja',U.M(E.casa.caja)),c('corona','Memoria',Math.round(x.memoria)),c('plaza','Apoyo',Math.round(x.apoyo))); }
  return h('div.chips',{style:{marginBottom:'12px'}},
    c('barricada','Presión',Math.round(r.pr),r.pr>65?'mal':''),
    c('pluma','Escándalo',Math.round(r.es),r.es>30?'mal':''),
    c('bolsa','Tesoro',U.M(r.te)),
    c('moneda','Deuda',U.M(r.de),r.de/Math.max(1,r.ing)>3.5?'mal':''),
    c('palacio','Caja',U.M(E.casa.caja)));
}

/* la gaceta del año */
function gaceta(E){
  const g=E.gaceta; if(!g) return null;
  const items=g.items.slice().sort((a,b)=>(b.i||0)-(a.i||0));
  const abierto=!!UI.gacetaAbierta;
  const ver=abierto?items:items.slice(0,4);
  const el=h('div.card.papel.gaceta',
    h('div.mast',h('b',g.nombre),h('span','Año '+E.anio+' · núm. '+U.fmt(g.num)+' · '+(E.fase==='exilio'?'edición del exilio':'edición de la mañana'))));
  ver.forEach((it,ix)=>{
    el.appendChild(h('div.it'+(ix===0?'.g':'')+(it.t==='color'?'.color':''),h('h4',it.t!=='color'?h('span.k',TIPO_G[it.t]||''):null,it.tit),it.txt?h('p',it.txt):null));
  });
  if(items.length>4) el.appendChild(h('button.mas',{onclick:()=>{ UI.gacetaAbierta=!abierto; C.App.refrescar(); }},abierto?'Ver menos':'Ver las '+items.length+' noticias'));
  return el;
}

/* asuntos de la Casa a la vista (para no olvidar bodas y estudios) */
function pendientesCasa(E){
  const out=[];
  Object.values(E.casa.p).forEach(p=>{
    if(!F.vivo(p) || p.nat || (S.Rama && S.Rama.enRama(E,p))) return;
    const e=F.edad(E,p);
    if((p.mix.propia||0)>0 && !p.ed && e>=5 && e<=13) out.push({p,t:'necesita estudios',ic:'libro'});
    else if((p.mix.propia||0)>0 && F.casable(E,p) && (p.id===E.casa.mon||p.id===E.casa.her||e>=F.edadCasar(E)+1) && !p.renuncia) out.push({p,t:'está en edad de casarse',ic:'anillo'});
  });
  return out.slice(0,3);
}

/* en el exilio los socios no puntúan: lo que cuenta es la memoria, el apoyo y la república */
function resumenExilio(E){
  const x=E.ex; if(!x) return h('div');
  const pr=S.Exilio.pRestauracion(E);
  const ventana = pr<.004?'casi nula':pr<.015?'remota':pr<.035?'posible':'real';
  const rep = x.rep>58?'La república está firme.':x.rep>40?'La república flaquea.':'La república se hunde: es tu ventana.';
  const barra=(t,v,col)=>h('div.barr',{style:{margin:'4px 0'}},h('span',{style:{width:'72px'}},t),UI.meter(v,{color:col}),h('b',Math.round(v)));
  return h('div.card.claret',{style:{cursor:'pointer'},onclick:()=>C.App.ir('corona'),role:'button',tabindex:0,'aria-label':'Ver la Corona'},
    h('div.row.top',{style:{gap:'12px'}},
      h('div',{style:{textAlign:'center'}},UI.anillo(x.apoyo,86,{sub:'apoyo'})),
      h('div.sp',barra('Memoria',x.memoria,'var(--oro)'),barra('Apoyo',x.apoyo,'var(--oro)'),barra('República',x.rep,'var(--L)'))),
    h('div.muted.ui',{style:{fontSize:'.84rem',marginTop:'8px'}},rep+' Posibilidad de volver este año: '+ventana+'.'));
}

P.despacho = function(E){
  const el=h('div');
  el.appendChild(E.fase==='exilio' ? resumenExilio(E) : resumenSocios(E,()=>C.App.ir('corona')));
  el.appendChild(chipsEstado(E));
  const g=gaceta(E); if(g) el.appendChild(g);

  /* presagios */
  if(E.fase==='reinando'){
    const pre=S.Gaceta.presagios(E);
    if(pre.length){
      el.appendChild(h('div.card',h('h3',UI.ic('reloj',15),S.Gaceta.oraculo(E.anio)),
        pre.map(p=>h('div.pres',h('div.anio',p.anio),h('div.t',h('b',{style:{fontFamily:'var(--disp)'}},p.tit),h('div.muted',{style:{fontSize:'.9rem'}},p.txt))))));
    }
  }
  /* asuntos de la familia */
  const pc=pendientesCasa(E);
  if(pc.length && E.aud>0) el.appendChild(h('div.card',h('h3',UI.ic('cuna',15),'En la familia'),pc.map(x=>h('div.row',{style:{padding:'4px 0'}},UI.ic(x.ic,16),h('span.sp',F.nombreCompleto(E,x.p)+' '+x.t),h('button.btn.ghost.sm',{onclick:()=>C.App.verPersona(x.p.id)},'Ver')))));

  /* la audiencia semanal con quien preside el gobierno */
  if(E.fase==='reinando' && P.semanal){ const sm=P.semanal(E); if(sm) el.appendChild(sm); }

  /* la guerra, si la hay */
  if(E.fase==='reinando' && P.guerra){ const gb=P.guerra(E); if(gb) el.appendChild(gb); }

  /* el plan que aprobó la Junta general */
  if(E.fase==='reinando' && P.plan){ const pn=P.plan(E); if(pn) el.appendChild(pn); }

  /* un cortesano a punto de dar un disgusto */
  if(E.fase==='reinando' && P.corteAviso){ const ca=P.corteAviso(E); if(ca) el.appendChild(ca); }
  /* un ministro a punto de dar otro */
  if(E.fase==='reinando' && P.consejoAviso){ const cv=P.consejoAviso(E); if(cv) el.appendChild(cv); }
  if(E.fase==='reinando' && P.nobAviso){ const nv=P.nobAviso(E); if(nv) el.appendChild(nv); }

  /* la Empresa de la Restauración (sólo en el exilio) */
  if(E.fase==='exilio' && P.empresa){ const em=P.empresa(E); if(em) el.appendChild(em); }

  /* audiencias */
  const max=S.Tiempo.audiencias(E);
  const cats=AC.CATS;
  const lista=AC.lista(E);
  const catsDisp=cats.filter(c=>lista.some(a=>a.cat===c.k));
  const cat=UI.catActiva&&catsDisp.some(c=>c.k===UI.catActiva)?UI.catActiva:(E.fase==='exilio'&&catsDisp.some(c=>c.k==='emp')?'emp':(catsDisp.some(c=>c.k==='gob')?'gob':(catsDisp[0]||cats[0]).k));
  const aud=h('div.aud',{'aria-label':E.aud+' audiencias'});
  for(let i=0;i<Math.max(max,E.aud);i++) aud.appendChild(h('i'+(i<E.aud?'.f':'')));
  const card=h('div.card',h('h3',UI.ic('sobre',15),'Audiencias',h('span.sp'),aud,h('span.muted.ui',{style:{textTransform:'none',letterSpacing:0,fontSize:'.82rem'}},E.aud+' de '+max)));
  card.appendChild(h('div.cats',catsDisp.map(c=>{ const n=lista.filter(a=>a.cat===c.k&&!a.dis).length; return h('button'+(c.k===cat?'.on':''),{onclick:()=>{ UI.catActiva=c.k; C.App.refrescar(); }},UI.ic(c.ic,15),c.n,n?h('span',{style:{opacity:.7}},n):null); })));
  const vis=lista.filter(a=>a.cat===cat).sort((a,b)=>(a.dis?1:0)-(b.dis?1:0));
  if(!vis.length) card.appendChild(h('div.muted',{style:{padding:'8px 0'}},'No hay audiencias de este tipo en esta época.'));
  vis.forEach(a=>{
    card.appendChild(h('button.acc'+(a.dis?'.dis':'')+(a.hecho?'.hecho':''),{onclick:()=>UI.hoja(P.accion(E,a))},
      h('div.ico',UI.ic(a.hecho?'check':a.ic,20)),
      h('div.sp',h('b',a.nom),h('small',a.dis?a.dis:a.d),a.costoTxt?h('span.cost',a.costoTxt):null),
      a.aud>1?h('span.tag',a.aud+' aud.'):null));
  });
  el.appendChild(card);

  /* cerrar el año */
  const bloq=S.Tiempo.bloqueo(E);
  el.appendChild(h('div',{style:{padding:'4px 0 10px'}},
    E.aud>0&&E.fase!=='fin'?h('div.muted.ui',{style:{textAlign:'center',marginBottom:'6px',fontSize:'.85rem'}},'Aún te quedan '+E.aud+(E.aud>1?' audiencias':' audiencia')+' sin conceder.'):null,
    h('button.btn.blk',{disabled:!!bloq,onclick:()=>C.App.cerrarAnio()},E.anio>=E.finAnio?'Cerrar el último año':'Cerrar '+E.anio+' y abrir '+(E.anio+1),UI.ic('flecha',18))));
  return el;
};

/* ═══════════════ CORONA ═══════════════ */
function tarjetaSocio(E,k,i,req){
  const so=D.EP.SOC[k], v=E.pil[k], prev=E.pilPrev?E.pilPrev[k]:v, d=v-prev, tg=E.tgt?E.tgt[k]:null;
  const abierto=UI.socioAbierto===k;
  const tr=(E.tr&&E.tr[k]||[]).slice().sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  const falta=Math.max(0,req[i]-v);
  const el=h('div.soc',
    h('div.cab2',{style:{cursor:'pointer'},onclick:()=>{ UI.socioAbierto=abierto?null:k; C.App.refrescar(); }},UI.sigilo(k,34),
      h('div.sp',h('div.nm',so.nom),h('div.muted.ui',{style:{fontSize:'.78rem'}},so.lema)),
      h('div.dl.'+UI.clase(d),Math.abs(d)>=.5?UI.sgn(d,0):''),h('div.vl',{style:{color:'var(--'+k+')'}},Math.round(v))),
    h('div',{style:{marginTop:'6px'}},UI.meter(v,{color:'var(--'+k+')',req:req[i],tgt:tg})),
    h('div.row',{style:{marginTop:'5px',fontFamily:'var(--ui)',fontSize:'.8rem',color:'var(--tenue)'}},h('span','Exige '+Math.round(req[i])+(falta>0?' · faltan '+Math.round(falta):' · cubierto')),h('span.sp'),h('span','Tiende a '+(tg!=null?Math.round(tg):'—'))));
  if(abierto){
    el.appendChild(h('div.tr',tr.length?tr.map(t=>h('div',h('span',t[0]),h('b.'+(t[1]>0?'p':'n'),UI.sgn(t[1],1)))):h('div','Sin factores relevantes.')));
  }
  return el;
}

P.corona = function(E){
  const el=h('div');
  const exilio=E.fase==='exilio';
  const caja=h('div');
  const deslizador=h('input',{type:'range',min:1815,max:2026,step:1,value:UI.anioRadar!=null?UI.anioRadar:E.anio,'aria-label':'Año de la exigencia'});
  const pinta=()=>{
    const y= UI.anioRadar!=null ? UI.anioRadar : E.anio;
    const req=D.EP.req(y), acto=D.EP.acto(y);
    UI.vaciar(caja);
    caja.appendChild(h('div.row.top',{style:{marginBottom:'2px'}},h('div.muted.sp',{style:{fontStyle:'italic',fontSize:'.95rem'}},acto.n+'. '+acto.ep),h('span.tag.oro',String(y))));
    caja.appendChild(UI.radar({vals:K5.map(k=>E.pil[k]),req:K5.map((k,i)=>req[i]),tgt:E.fase==='reinando'?K5.map(k=>E.tgt?E.tgt[k]:E.pil[k]):null,onSocio:exilio?null:(k=>{ UI.socioAbierto=k; C.App.refrescar(); })}));
    caja.appendChild(h('div.row.wrap',{style:{gap:'4px 12px',justifyContent:'center',fontFamily:'var(--ui)',fontSize:'.78rem',color:'var(--tenue)',marginBottom:'6px'}},
      h('span',{style:{color:'var(--oro)'}},'━ '+(exilio?'Tus socios al caer':'Tus socios hoy')),h('span',{style:{color:'#E8A0AE'}},'┅ Lo que exige '+y),exilio?null:h('span','··· Hacia dónde tienden')));
  };
  deslizador.addEventListener('input',()=>{ UI.anioRadar=+deslizador.value; pinta(); });
  const salta=y=>{ UI.anioRadar=y; deslizador.value=y==null?E.anio:y; pinta(); };
  pinta();
  el.appendChild(h('div.card',
    h('h3',UI.ic('escudo',15),'La forma de la época'),
    caja,deslizador,
    h('div.row',{style:{justifyContent:'space-between',marginTop:'4px'}},
      h('button.btn.ghost.sm',{onclick:()=>salta(null)},'Hoy'),
      h('button.btn.ghost.sm',{onclick:()=>salta(Math.min(2026,(UI.anioRadar!=null?UI.anioRadar:E.anio)+25))},'+25 años'),
      h('button.btn.ghost.sm',{onclick:()=>salta(2026)},'Hasta 2026'))));

  if(E.fase==='exilio'){
    const x=E.ex;
    el.appendChild(h('div.card.claret',h('h3',UI.ic('maleta',15),'La Casa en el exilio'),
      h('div.muted',{style:{marginBottom:'8px'}},'Desde '+x.desde+', en '+x.pais+'. Cayó por '+x.causa+'.'),
      [['Memoria','memoria','Cuánto se acuerda el país de la Corona'],['Apoyo','apoyo','Monárquicos dispuestos a actuar'],['Estabilidad de la república','rep','Cuando baja, se abre una ventana de restauración']].map(a=>h('div.barr',h('span',{style:{width:'110px',fontSize:'.8rem'}},a[0]),UI.meter(x[a[1]],{color:a[1]==='rep'?'var(--L)':'var(--oro)'}),h('b',Math.round(x[a[1]])))),
      h('div.muted.ui',{style:{fontSize:'.84rem',marginTop:'6px'}},'Mantén viva la memoria con audiencias de exilio y espera a que la república tropiece, o financia tú mismo el regreso con la Empresa de la Restauración.')));
    const em=P.empresa?P.empresa(E,{mini:true}):null; if(em) el.appendChild(em);
  } else {
    /* régimen */
    const R=D.EP.REG[E.reg], ideal=D.EP.regIdeal(E.anio), ad=S.Crisis.adelanto(E);
    const nat=D.EP.REG[Math.max(0,Math.min(4,Math.round(ideal)))];
    let aviso=null;
    if(ad>.3) aviso=['mal','Tu régimen va por delante de su siglo: el Altar y la Espada se resienten y la reacción conspira.'];
    else if(E.reg < ideal-.9) aviso=['mal','Tu régimen va por detrás de su siglo: la Plaza y la Ley piden reformas y las revoluciones te encontrarán expuesto.'];
    else aviso=['bien','Tu régimen está a la altura de su época.'];
    const rg=h('div.card',h('h3',UI.ic('ley',15),'El régimen',h('span.sp'),h('span.tag.oro','Poder '+R.poder+' %')),
      h('div.row',{style:{gap:'12px'}},h('div.sp',h('div',{style:{fontFamily:'var(--disp)',fontSize:'1.2rem',fontWeight:700}},R.n),h('div.muted',{style:{fontSize:'.92rem'}},R.nota))),
      h('div',{style:{margin:'8px 0 4px'}},UI.meter(R.poder,{color:'var(--oro)'})),
      h('div.muted.ui',{style:{fontSize:'.82rem'}},'Régimen natural en '+E.anio+': '+nat.n.toLowerCase()+'.'),
      h('div.chips',{style:{marginTop:'8px'}},h('span.chip.'+aviso[0],aviso[1])));
    if(E.reg>=2 && E.gob){
      rg.appendChild(h('hr.f'));
      rg.appendChild(h('div.kv',h('span','Orientación del gobierno'),h('b',D.EP.nomGob(E.gob,E.anio))));
      rg.appendChild(h('div.muted.ui',{style:{fontSize:'.84rem'}},D.EP.GOB[E.gob].d));
    }
    el.appendChild(rg);
    const pc=P.parlamento?P.parlamento(E):null; if(pc) el.appendChild(pc);
    const cj=P.consejoCard?P.consejoCard(E):null; if(cj) el.appendChild(cj);
    const pj=P.planCorona?P.planCorona(E):null; if(pj) el.appendChild(pj);
  }

  /* socios (en el exilio quedan congelados al caer y no mueven nada) */
  if(!exilio){
    const sc=h('div.card',h('h3',UI.ic('escudo',15),'Los cinco socios'));
    K5.forEach((k,i)=>sc.appendChild(tarjetaSocio(E,k,i,D.EP.req(E.anio))));
    sc.appendChild(h('div.muted.ui',{style:{fontSize:'.78rem',marginTop:'6px'}},'Pulsa un socio para ver por qué tiende a donde tiende.'));
    el.appendChild(sc);
  }

  /* políticas */
  if(E.fase==='reinando'){
    const dials=h('div.card',h('h3',UI.ic('ajustes',15),'Políticas de la Corona',h('span.sp'),h('span.muted.ui',{style:{textTransform:'none',letterSpacing:0}},'1 audiencia por cambio')));
    Object.keys(D.EP.POL).forEach(k=>{
      const pol=D.EP.POL[k], ctrl=S.Regimen.controla(E,k);
      const cur=E.prog[k];
      let control;
      if(k==='fomento'){
        const disp=D.EP.fomentosDisp(E.anio);
        control=h('select',{id:'sel-fomento',disabled:!ctrl,'aria-label':'Fomento',onchange:e=>C.App.politica(k,e.target.value)},disp.map(f=>h('option',{value:f.k,selected:f.k===cur},f.nom)));
      } else {
        control=h('div.seg',pol.vals.map((v,i)=>h('button'+(i===cur?'.on':''),{disabled:!ctrl&&i!==cur,onclick:()=>{ if(i!==cur) C.App.politica(k,i); }},v)));
      }
      dials.appendChild(h('div.dial'+(ctrl?'':'.lock'),
        h('div.hd',UI.ic(pol.ic,16),h('b',pol.nom),ctrl?null:h('small',UI.ic('candado',12),' la decide el gobierno')),
        control,h('div.muted',{style:{fontSize:'.8rem',marginTop:'5px',lineHeight:1.3}},pol.d)));
    });
    el.appendChild(dials);
  }
  /* modificadores en curso */
  if(!exilio && E.mods && E.mods.length){
    el.appendChild(h('div.card',h('h3',UI.ic('tormenta',15),'Corrientes del momento'),E.mods.map(m=>h('div.row',{style:{padding:'4px 0'}},UI.ic(m.ic||'corona',16),h('span.sp',m.n),h('span.chips',Object.keys(m.t||{}).map(k=>h('span.chip.'+(m.t[k]>0?'bien':'mal'),UI.sigiloMini(k),UI.sgn(m.t[k],1)))),h('span.muted.ui',m.a+'a')))));
  }
  return el;
};
})();
