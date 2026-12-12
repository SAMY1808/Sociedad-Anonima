/* CASA REAL, S. A. — pestañas «Casa» (familia, árbol, patrimonio) y «Almanaque» (las demás casas reinantes) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const F=S.Familia, AC=S.Acciones, PA=S.Patri;

const STATS=[['sa','Salud'],['ca','Carisma'],['cp','Capacidad'],['pi','Piedad'],['vi','Vicio'],['mar','Marcial']];
const LEY={salica:['Ley sálica','Sólo heredan los varones.'],cognaticia:['Preferencia del varón','Hereda una mujer sólo si no hay varones en su línea.'],absoluta:['Primogenitura absoluta','Hereda el primogénito, sea hombre o mujer.']};

function dolor(E,p){
  const dk=D.DOLENCIAS.find(d=>d.k===E.casa.dolK)||{nom:'el mal'};
  if(p.dol===2 || (E.casa.dolK!=='hemofilia' && p.dol>=1)) return 'Padece '+dk.nom;
  if(p.dol===1 && E.casa.dolK==='hemofilia'){
    const hijoEnfermo=(p.hi||[]).some(i=>{ const q=F.P(E,i); return q && q.dol===2; });
    if(hijoEnfermo) return 'Portadora de '+dk.nom;
  }
  return null;
}
function relaciones(E,p){
  const l=[];
  const pa=F.P(E,p.pa), ma=F.P(E,p.ma), co=F.P(E,p.co);
  if(pa||ma) l.push('Hij'+(p.sx==='F'?'a':'o')+' de '+[pa&&F.nombreCompleto(E,pa),ma&&F.nombreCompleto(E,ma)].filter(Boolean).join(' y '));
  if(co) l.push((F.vivo(co)?'Casad'+(p.sx==='F'?'a':'o')+' con ':'Viud'+(p.sx==='F'?'a':'o')+' de ')+F.nombreCompleto(E,co)+(co.casa&&co.casa!=='propia'?' ('+U.cap(S.Casas.nombreCasa(E,co.casa))+')':''));
  const hs=(p.hi||[]).map(i=>F.P(E,i)).filter(Boolean);
  if(hs.length) l.push(hs.length+' hijo'+(hs.length>1?'s':'')+': '+hs.map(x=>x.n+(F.vivo(x)?'':' †')).join(', '));
  return l;
}

/* ficha de una persona; completa=true añade acciones */
function ficha(E,p,rol,completa){
  const edad=F.edad(E,p), vivo=F.vivo(p), dk=dolor(E,p);
  const el=h('div.card.per'+(vivo?'':'.muerto'),
    h('div.av',UI.retrato(p,62,{rol,edad})),
    h('div.sp',
      h('div.row.top',h('div.sp',h('h4',F.nombreCompleto(E,p)),h('div.sb',U.cap(F.titulo(E,p))+((S.Nobleza&&S.Nobleza.tituloPersona(E,p))?' · '+S.Nobleza.tituloPersona(E,p):'')+' · '+(vivo?edad+' años':p.nac+'–'+p.mue))),
        rol==='mon'?h('span.tag.oro','reina'):(rol==='her'?h('span.tag','heredero'):null)),
      h('div.rasgos',(p.ras||[]).map(r=>{ const d=D.RASGOS[r]||{nom:r}; const mal=D.RASGOS_MALOS.indexOf(r)>=0 || !!d.mal; return h('span.rasgo.'+(mal?'m':'b'),{title:d.d||''},d.nom); }),
        dk?h('span.rasgo.m',UI.ic('cruz',12),' '+dk):null,
        (p.F>=.03 && vivo)?h('span.rasgo.m',{title:'Hij'+(p.sx==='F'?'a':'o')+' de parientes: sangre repetida'},'Consanguinidad '+Math.round(p.F*100)+' %'):null,
        p.ed?h('span.rasgo',UI.ic('libro',12),' '+(D.EDUCACION[p.ed]||{nom:p.ed}).nom+' (en estudios)'):null,
        p.renuncia?h('span.rasgo','Renunció a sus derechos'):null,
        (S.Rama && S.Rama.enRama(E,p))?h('span.rasgo',UI.ic('corona',12),' En la corte de '+((S.Rama.casa(E,p.rama)||{}).reino||'otra casa')):null),
      completa&&vivo?h('div.stats',STATS.map(s=>h('div',s[1],UI.meter(p[s[0]],{color:s[0]==='vi'?(p.vi>60?'var(--mal)':'var(--tenue)'):'var(--oro)'})))):null,
      completa?h('div.muted.ui',{style:{fontSize:'.84rem',marginTop:'8px',lineHeight:1.45}},relaciones(E,p).map(x=>h('div',x))):null,
      completa&&p.causa?h('div.muted.ui',{style:{fontSize:'.84rem'}},'Murió '+p.causa):null));
  if(completa && vivo) el.querySelector('.sp').appendChild(acciones(E,p));
  return el;
}
function acciones(E,p){
  const row=h('div.row.wrap',{style:{marginTop:'10px',gap:'6px'}});
  if(S.Rama && S.Rama.enRama(E,p)) return row;                 // vive en otra corte: ahí no se le casa, se le educa ni se le aparta desde aquí
  const edad=F.edad(E,p), propia=(p.mix.propia||0)>0;
  const rc=AC.razonCasar(E,p.id);
  if(F.casable(E,p)) row.appendChild(h('button.btn.sm'+(rc?'.ghost':''),{onclick:()=>{ if(rc){ UI.toast(rc); return; } UI.hoja(P.mercado(E,p.id)); }},UI.ic('anillo',15),'Buscar cónyuge'));
  if(!p.ed && edad>=5 && edad<=13 && propia && !p.nat){
    row.appendChild(h('button.btn.sm.ghost',{onclick:()=>UI.hoja(P.educar(E,p))},UI.ic('libro',15),'Educación'));
  }
  if(p.id!==E.casa.mon && propia && !p.renuncia && !p.nat && E.fase==='reinando'){
    const ra=AC.razonApartar(E,p.id);
    row.appendChild(h('button.btn.sm.ghost',{onclick:()=>{ if(ra){ UI.toast(ra); return; } UI.confirmar('Renuncia dinástica',F.ctx(E,p).El+' firmaría una renuncia a sus derechos al trono. Cuesta una audiencia.',()=>C.App.apartar(p.id),'Obtener la renuncia'); }},UI.ic('cruz',15),'Apartar de la sucesión'));
  }
  return row;
}
P.educar = function(E,p){
  const ks=Object.keys(D.EDUCACION).filter(k=>!D.EDUCACION[k].desde || E.anio>=D.EDUCACION[k].desde);
  const coste=.15*D.EP.tam(E.anio);
  return h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic('libro',24)),h('div.sp',h('small','Cuesta '+U.M(coste)+' de la caja'),h('h2','Educación de '+p.n))),
    h('div.info','Los años de estudio moldean el carácter: cada camino da una probabilidad distinta de desarrollar ciertos rasgos.'),
    ks.map(k=>{ const e=D.EDUCACION[k]; return h('button.op',{onclick:()=>{ UI.cerrarHoja(); C.App.educar(p.id,k); }},h('div.t',h('span.q',h('b',e.nom)),h('div.muted',{style:{fontSize:'.9rem'}},e.d),h('div.rasgos',Object.keys(e.r).map(r=>h('span.rasgo',(D.RASGOS[r]||{nom:r}).nom+' '+Math.round(e.r[r]*100)+' %'))))); }),
    h('button.btn.ghost.blk',{style:{marginTop:'10px'},onclick:()=>UI.cerrarHoja()},'Cancelar'));
};
P.persona = function(E,id){
  const p=F.P(E,id); if(!p) return h('div','—');
  const rol=p.id===E.casa.mon?'mon':p.id===E.casa.her?'her':(F.cons(E)&&F.cons(E).id===p.id?'cons':null);
  return h('div.fade-in',ficha(E,p,rol,true),h('button.btn.ghost.blk',{onclick:()=>UI.cerrarHoja()},'Cerrar'));
};

function sucesion(E){
  const ley=LEY[E.suc]||LEY.salica;
  const linea=F.linea(E,5);
  const reg=E.casa.reg;
  return h('div.card',h('h3',UI.ic('cetro',15),'Sucesión'),
    h('div.kv',h('span',ley[0]),h('b.oro',E.suc==='salica'?'varones':E.suc==='absoluta'?'ambos sexos':'varón primero')),
    h('div.muted.ui',{style:{fontSize:'.84rem',margin:'0 0 8px'}},ley[1]),
    linea.length?linea.map((p,i)=>h('div.row',{style:{padding:'4px 0',cursor:'pointer'},onclick:()=>UI.hoja(P.persona(E,p.id))},h('b.oro',{style:{minWidth:'22px',fontFamily:'var(--disp)'}},(i+1)+'.'),UI.retrato(p,28,{edad:F.edad(E,p)}),h('span.sp',F.nombreCompleto(E,p)),h('span.muted.ui',F.edad(E,p)+' años'))):h('div.mal.ui','No hay sucesor. Si el rey muere, la Casa se extingue o se discute la corona.'),
    reg?h('div.chips',{style:{marginTop:'8px'}},h('span.chip.az','Regencia hasta '+reg.hasta)):null);
}

P.casa = function(E){
  const el=h('div');
  const subs=[['familia','Familia'],['arbol','Árbol']].concat(E.fase==='reinando'&&P.corte?[['corte','Corte']]:[]).concat(P.nobleza?[['nobleza','Nobleza']]:[]).concat([['patrimonio','Patrimonio']]);
  let sub=UI.subCasa||'familia'; if(!subs.some(s=>s[0]===sub)) sub='familia';
  el.appendChild(h('div.sub',subs.map(s=>h('button'+(s[0]===sub?'.on':''),{onclick:()=>{ UI.subCasa=s[0]; C.App.refrescar(); }},s[1]))));
  if(sub==='familia'){
    /* cabecera de la Casa */
    el.appendChild(h('div.card',h('div.row',{style:{gap:'12px'}},h('button.esc-btn',{'aria-label':'Ver el Armorial de la Casa',style:{background:'none',border:'0',padding:0,cursor:'pointer',display:'inline-flex'},onclick:()=>UI.hoja(P.armas(E))},UI.armasCasa(E,46)),h('div.sp',h('div',{style:{fontFamily:'var(--disp)',fontSize:'1.25rem',fontWeight:700}},'Casa de '+E.meta.casa),h('div.muted.ui',{style:{fontSize:'.84rem',fontStyle:'italic'}},'«'+E.casa.lema+'»'),h('button.btn.sm.ghost',{style:{marginTop:'6px'},onclick:()=>UI.hoja(P.armas(E))},UI.ic('escudo',13),'Armorial'))),
      (()=>{ const dk=D.DOLENCIAS.find(d=>d.k===E.casa.dolK); return dk?h('div.info',{style:{marginTop:'8px'}},'En la sangre de la Casa corre '+dk.nom+'. '+dk.d):null; })()));
    const mon=F.mon(E), cons=F.cons(E), her=F.her(E);
    if(E.fase==='reinando') el.appendChild(sucesion(E));
    if(P.cuestion){ const c=P.cuestion(E); if(c) el.appendChild(c); }
    if(P.sangre){ const c=P.sangre(E); if(c) el.appendChild(c); }
    if(P.ramas){ const c=P.ramas(E); if(c) el.appendChild(c); }
    if(mon) el.appendChild(ficha(E,mon,'mon',true));
    if(cons) el.appendChild(ficha(E,cons,'cons',true));
    if(her && (!mon||her.id!==mon.id)) el.appendChild(ficha(E,her,'her',true));
    const gr=UI.cercanos(E,99);
    const todos=Object.values(E.casa.p).filter(p=>F.vivo(p) && p.id!==(mon&&mon.id) && p.id!==(cons&&cons.id) && p.id!==(her&&her.id) && ((p.mix.propia||0)>0) && !(S.Rama && S.Rama.enRama(E,p))).sort((a,b)=>((gr[a.id]==null?99:gr[a.id])-(gr[b.id]==null?99:gr[b.id])) || (a.nac-b.nac));
    const otros=todos.slice(0,12);
    if(otros.length){ el.appendChild(h('div.sec',{style:{margin:'14px 2px 8px'}},'El resto de la familia')); otros.forEach(p=>el.appendChild(ficha(E,p,null,true))); }
    if(todos.length>otros.length) el.appendChild(h('div.muted.ui',{style:{textAlign:'center',fontSize:'.84rem',margin:'0 0 12px'}},'… y '+(todos.length-otros.length)+' parientes más, de sangre ya lejana.'));
    const muertos=Object.values(E.casa.p).filter(p=>!F.vivo(p) && (p.mix.propia||0)>0 && (E.casa.reyes.some(r=>r.id===p.id) || (p.hi&&p.hi.length))).sort((a,b)=>b.mue-a.mue).slice(0,10);
    if(muertos.length){ el.appendChild(h('div.card',h('h3',UI.ic('cruz',15),'In memoriam'),muertos.map(p=>h('div.row',{style:{padding:'4px 0',cursor:'pointer'},onclick:()=>UI.hoja(P.persona(E,p.id))},h('span.sp',F.nombreCompleto(E,p)),h('span.muted.ui',p.nac+'–'+p.mue))))); }
  } else if(sub==='arbol'){
    const cont=h('div.arbol',{tabindex:0});
    const arb=UI.arbol(E,{onPersona:id=>UI.hoja(P.persona(E,id))});
    cont.appendChild(arb);
    el.appendChild(h('div.card',h('h3',UI.ic('cuna',15),'Árbol de la Casa'),h('div.muted.ui',{style:{fontSize:'.84rem',marginBottom:'8px'}},'Tocas a una persona para ver su ficha. Corona dorada: reyes y reinas. Punto rojo: la enfermedad de la sangre.')));
    el.appendChild(cont);
    setTimeout(()=>{ const fx=+arb.getAttribute('data-fx'), fy=+arb.getAttribute('data-fy'); cont.scrollLeft=Math.max(0,fx-cont.clientWidth/2); cont.scrollTop=Math.max(0,fy-cont.clientHeight/2); },0);
  } else if(sub==='corte'){
    el.appendChild(P.corte(E));
  } else if(sub==='nobleza'){
    el.appendChild(P.nobleza(E));
  } else {
    el.appendChild(patrimonio(E));
  }
  return el;
};

/* ── patrimonio ── */
const PRESETS={ conservador:{tierras:.45,empresas:.1,bonos:.25,exterior:.05,arte:.15}, equilibrado:{tierras:.3,empresas:.3,bonos:.15,exterior:.1,arte:.15}, audaz:{tierras:.1,empresas:.55,bonos:.1,exterior:.1,arte:.15}, maleta:{tierras:.05,empresas:.15,bonos:0,exterior:.5,arte:.3} };
function patrimonio(E){
  const T=D.EP.tam(E.anio), tot=PA.total(E), rep=PA.reparto(E), exp=PA.esperado(E);
  if(!UI.objPat) UI.objPat={...rep};
  /* lo que la Casa cobra sin trabajar: la lista civil mientras reina, la ayuda de los leales en el destierro (y, ya terminada la partida, lo del último año) */
  const exil=E.fase==='exilio', fin=E.fase==='fin';
  const cobro = exil ? S.Exilio.ayuda(E) : fin ? (E.casa.cobro||0) : (E.casa.lista||0);
  const ayuda = exil || (fin && E.casa.cobroTipo==='ayuda');
  const el=h('div');
  el.appendChild(h('div.card',h('h3',UI.ic('bolsa',15),'La caja de la Casa'),
    h('div.row',{style:{gap:'14px'}},h('div.sp',h('div.sc.muted','Caja'),h('div.big',U.M(E.casa.caja))),h('div.sp',h('div.sc.muted','Patrimonio'),h('div.big',U.M(tot)))),
    h('hr.f'),
    h('div.kv',h('span','Rentas cobradas el año pasado'),h('b.'+UI.clase(E.casa.rend||0),((E.casa.rend||0)<0?'−':'+')+U.M(Math.abs(E.casa.rend||0)))),
    (Math.abs(E.casa.cap||0)>=.05*D.EP.tam(E.anio))?h('div.kv',h('span','Variación del valor de los activos'),h('b.'+UI.clase(E.casa.cap),((E.casa.cap||0)<0?'−':'+')+U.M(Math.abs(E.casa.cap)))):null,
    (cobro>0)?h('div.kv',h('span',ayuda?'Ayuda de los leales':'Lista civil'),h('b.bien','+'+U.M(cobro))):null,
    h('div.kv',h('span','Gastos de la Casa ('+(E.casa.vivos||0)+' personas)'),h('b.mal','−'+U.M(E.casa.gasto||0))),
    ((E.casa.mant||0)>=.05*T)?h('div.kv',h('span','Obras, mecenazgo y parentela pobre'),h('b.mal','−'+U.M(E.casa.mant))):null,
    (E.casa.deuda>0)?h('div.kv',h('span','Deudas personales'),h('b.mal',U.M(E.casa.deuda))):null,
    E.casa.ruina>=2?h('div.chips',{style:{marginTop:'8px'}},h('span.chip.mal','La Casa no llega a fin de mes: vende activos')):null));
  const f=PA.CONFISCA.revolucion;
  const conf=['tierras','empresas','bonos','exterior','arte'].reduce((a,k,i)=>a+(E.casa.pat[k]||0)*f[i],0);
  const card=h('div.card',h('h3',UI.ic('maleta',15),'Cómo está repartido'));
  const barra=h('div',{style:{display:'flex',height:'12px',borderRadius:'6px',overflow:'hidden',margin:'2px 0 10px'}});
  const COLP={tierras:'#7FA66A',empresas:'#6AA3DC',bonos:'#D9B257',exterior:'#C0485D',arte:'#A58AD8'};
  PA.CLASES.forEach(c=>barra.appendChild(h('i',{style:{width:(rep[c.k]*100)+'%',background:COLP[c.k]},title:c.nom})));
  card.appendChild(barra);
  const etiquetas={};
  PA.CLASES.forEach(c=>{
    const v=UI.objPat[c.k]||0;
    const lab=h('b.tn',Math.round(v*100)+' %'); etiquetas[c.k]=lab;
    card.appendChild(h('div',{style:{padding:'7px 0',borderBottom:'1px solid var(--linea)'}},
      h('div.row',h('span',{style:{width:'10px',height:'10px',borderRadius:'50%',background:COLP[c.k],flex:'none'}}),h('b.ui',{style:{fontWeight:600}},c.nom),h('span.sp'),h('span.muted.ui',U.M((E.casa.pat[c.k]||0))+' · '+(exp[c.k]*100).toFixed(1)+' %/año'),lab),
      h('input',{type:'range',min:0,max:100,step:5,value:Math.round(v*100),'aria-label':c.nom,oninput:e=>{ UI.objPat[c.k]=e.target.value/100; const s=Object.values(UI.objPat).reduce((a,b)=>a+b,0)||1; PA.CLASES.forEach(x=>{ etiquetas[x.k].textContent=Math.round((UI.objPat[x.k]/s)*100)+' %'; }); }}),
      h('div.muted',{style:{fontSize:'.8rem',lineHeight:1.3}},c.d)));
  });
  const pres=h('div.row.wrap',{style:{gap:'6px',margin:'10px 0'}},Object.keys(PRESETS).map(k=>h('button.btn.ghost.sm',{onclick:()=>{ UI.objPat={...PRESETS[k]}; C.App.refrescar(true); }},U.cap(k))));
  card.appendChild(pres);
  card.appendChild(h('button.btn.blk',{onclick:()=>C.App.rebalancear()},'Reorganizar el patrimonio'));
  card.appendChild(h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'6px'}},'Mover activos cuesta comisiones (tierras e inmuebles, las más caras).'));
  el.appendChild(card);
  if(E.fase==='reinando') el.appendChild(h('div.card',h('h3',UI.ic('fuego',15),'Si cae la Corona'),
    h('div.muted',{style:{fontSize:'.92rem',marginBottom:'6px'}},'En una revolución se confiscaría más o menos la mitad de lo que ves. La cuenta exterior casi no se toca… pero un escándalo puede descubrirla.'),
    h('div.kv',h('span','Perderías en una revolución'),h('b.mal','≈ '+U.M(conf))),
    h('div.kv',h('span','Riesgo de escándalo exterior'),h('b'+(PA.pEscandalo(E)>.04?'.mal':''),(PA.pEscandalo(E)*100).toFixed(1)+' % al año'))));
  return el;
}

/* ═══════════════ ALMANAQUE ═══════════════ */
P.almanaque = function(E){
  const el=h('div');
  const rein=S.Casas.reinantes(E), caidas=E.casas.filter(x=>x.est!=='rei').sort((a,b)=>(b.caida||0)-(a.caida||0));
  el.appendChild(h('div.card',h('h3',UI.ic('escudo',15),'Almanaque de las Casas reinantes'),
    h('div.row',{style:{gap:'12px'}},h('div.big.oro',S.Casas.contar(E)),h('div.sp',h('div.ui','casas reinan todavía'),h('div.muted.ui',{style:{fontSize:'.84rem'}},'de '+(E.casas.length+1)+' que reinaban en 1815.'))),
    h('div',{style:{margin:'10px 0 0'}},UI.lineas(almanaqueSerie(E),{claves:[{k:'n',col:'#D9B257',w:2.2,area:true}],max:Math.max(10,E.casas.length+1),min:0,h:120,etiqueta:'Casas reinantes por año'}))));
  const fila=(x,esMia)=>h('div.casa-al'+(x.est!=='rei'&&!esMia?'.cae':''),(esMia||x.rama?UI.armasCasa(E,30):UI.escudoDe(x.n,30)),
    h('div.sp',h('b',(esMia?'Casa de '+E.meta.casa:x.rama?'Rama de la Casa de '+E.meta.casa:'Casa de '+x.n)),h('small',x.rama&&!esMia?(x.reino+(x.est==='rei'?' · rama hermana · pacto de familia':' · la rama cayó en '+x.caida+' por '+(x.causa||'las circunstancias'))):esMia?(E.fase==='reinando'?'Tú · reinas en '+E.meta.reino+' ('+D.EP.REG[E.reg].corto.toLowerCase()+')':'Tú · en el exilio'):(x.reino+(x.est==='rei'?' · reina':' · cayó en '+x.caida+' por '+(x.causa||'las circunstancias'))))),
    esMia?null:(x.est==='rei'?h('div',{style:{textAlign:'right'}},h('div.sc.muted','Relación'),h('b.tn',Math.round(x.relacion))):h('span.tag','sin trono')));
  const c1=h('div.card',h('h3','Hoy'),fila({n:E.meta.casa,reino:E.meta.reino},true),rein.sort((a,b)=>b.pod-a.pod).map(x=>fila(x)));
  el.appendChild(c1);
  if(caidas.length) el.appendChild(h('div.card',h('h3',UI.ic('barricada',15),'Han caído ('+caidas.length+')'),caidas.map(x=>fila(x))));
  return el;
};
function almanaqueSerie(E){
  const out=[];
  for(let y=1815;y<=E.anio;y++){
    const n=1+E.casas.filter(h=>h.nacida<=y && (h.caida==null||h.caida>y||h.est==='rei'&&h.caida>y)).length;
    out.push({a:y,n,r:0,x:0});
  }
  /* el cómputo anterior sólo vale para casas ya caídas; las demás siguen vivas */
  return out;
}
})();
