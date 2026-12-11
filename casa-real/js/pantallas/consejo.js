/* CASA REAL, S. A. — el Consejo de Ministros: pestaña del Reino, tarjeta de la Corona y aviso del Despacho */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const CN=S.Consejo, AC=S.Acciones;

const col = v=> v>=62?'var(--bien)': v>=40?'var(--oro)':'var(--mal)';
const sgn = e=> (e>=0?'+':'−')+Math.abs(e).toFixed(1).replace('.',',');
const pl = (n,s,p)=> n+' '+(n===1?s:p);

/* ¿se puede relevar ahora? → null si sí, o el motivo */
function razonRelevar(E){
  const aut=CN.autoridad(E);
  if(aut===1) return 'En el parlamentarismo nombra el presidente: puedes aconsejarle en la audiencia semanal.';
  if(aut===0) return 'La Corona sólo registra los nombramientos.';
  if(E.ev.pend || E.ev.res) return 'Resuelve primero el asunto pendiente.';
  if(E.aud<1) return 'No te quedan audiencias este año.';
  return null;
}
/* hoja de «relevar»: tres candidatos */
function hojaRelevar(E,k){
  CN.preparar(E,k);
  const a=AC.lista(E).find(x=>x.id==='cons_relevar'); if(!a) return;
  UI.hoja(P.accion(E,a));
}
function hojaPresidir(E){
  const a=AC.lista(E).find(x=>x.id==='cons_presidir'); if(!a) return;
  UI.hoja(P.accion(E,a));
}

/* una ficha de ministro */
function ficha(E,r){
  const v=r.v, def=r.def, k=r.k, cg=r.cargo;
  const peligro = v.amb>=62 && v.lea<=40;
  const disR = razonRelevar(E);
  const par = r.par;
  const el=h('div.card.voz'+(peligro?'.claret':''),
    h('div.row.top',{style:{gap:'12px'}},
      h('span.sigil',{style:{color:'var(--oro)',width:'38px',height:'38px'},title:def.d},UI.ic(def.ic,22)),
      h('div.sp',
        h('div.sc.muted',U.cap(cg.rol)+(def.pil?' · '+D.EP.SOC[def.pil].nom:'')),
        h('div',{style:{fontFamily:'var(--disp)',fontSize:'1.12rem',fontWeight:700,lineHeight:1.2}},v.pila+' '+v.n),
        h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'1px'}},r.edad+' años · '+pl(r.serv,'año','años')+' en el cargo'+(par?' · '+par:' · sin partido')))),
    h('div',{style:{marginTop:'8px'}},
      h('div.kv',h('span','Talento'),h('b',{style:{fontSize:'.86rem'}},CN.palTalento(v.cap))),
      UI.meter(v.cap,{color:col(v.cap)})),
    h('div',{style:{marginTop:'6px'}},
      h('div.kv',h('span','Lealtad'),h('b',{style:{fontSize:'.86rem'}},CN.palLealtad(v.lea))),
      UI.meter(v.lea,{color:col(v.lea)})),
    h('div.chips',{style:{marginTop:'8px'}},
      def.pil?h('span.chip.'+(r.e>0.05?'bien':r.e<-0.05?'mal':'neu'),{title:'Lo que su gestión suma o resta a '+D.EP.SOC[def.pil].nom},UI.sigiloMini(def.pil),' '+sgn(r.e)+' a su socio'):null,
      h('span.chip.neu',{title:def.d},'Mueve: '+def.mueve.toLowerCase()),
      v.hon<=34?h('span.chip.mal',{title:'Honradez: '+CN.palHonradez(v.hon).toLowerCase()},CN.palHonradez(v.hon)):null,
      r.ras.map(x=>h('span.chip.'+(x.mal?'mal':'bien'),{title:x.d},x.t))),
    peligro?h('div.mal.ui',{style:{fontSize:'.84rem',marginTop:'6px'}},'Se le ve cada vez más lejos de palacio y más cerca de los pasillos. Conviene atenderle, o sustituirle, antes de que decida por su cuenta.'):null,
    h('div.row',{style:{gap:'8px',marginTop:'10px'}},
      h('button.btn.sm.ghost',{disabled:!!disR,onclick:()=>hojaRelevar(E,k)},UI.ic('pluma',14),'Relevar')),
    disR?h('div.muted.ui',{style:{fontSize:'.78rem',marginTop:'4px'}},disR):null);
  return el;
}

/* la pestaña «Consejo» del Reino */
P.consejo = function(E){
  const el=h('div');
  if(E.fase!=='reinando'){
    el.appendChild(h('div.card',h('h3',UI.ic('ley',15),'El Consejo'),h('div.muted.ui',{style:{fontSize:'.88rem'}},'Sin trono no hay Consejo de Ministros: sólo quedan, a lo sumo, unos pocos nostálgicos con el uniforme guardado.')));
    return el;
  }
  CN.migrar(E,true);
  const lx=CN.lex(E), aut=CN.autoridad(E), pm=E.parl&&E.parl.pm, rs=CN.resumen(E)||[];
  const cab=h('div.card',h('h3',UI.ic('ley',15),U.cap(lx.n)),
    h('div.muted.ui',{style:{fontSize:'.86rem'}},CN.TXT_AUT[aut]+' '+(aut>=2?'Cada ministro tiene su talento, su lealtad y sus ambiciones: si es capaz y leal, mueve a su socio y a su sector a tu favor; si es venal o ambicioso, tarde o temprano habrá un disgusto.':'Los ministros siguen gobernando el reino a su manera, pero ya no son tuyos.')),
    pm?h('div.kv',{style:{marginTop:'6px'}},h('span','Al frente'),h('b',{style:{fontSize:'.86rem'}},U.cap(S.Parl.cargo(E,pm).nombre.toLowerCase())+' '+pm.n)):null,
    h('div.kv',h('span','Talento medio'),h('b',{style:{fontSize:'.86rem'}},CN.palTalento(CN.mediaTalento(E)))),
    h('div.kv',h('span','Consejos presididos'),h('b',{style:{fontSize:'.86rem'}},String(E.cons.n))),
    h('div.kv',h('span','Años sin escándalo ministerial'),h('b',{style:{fontSize:'.86rem'}},String(E.cons.sinEsc))));
  const pa=AC.lista(E).find(a=>a.id==='cons_presidir');
  if(pa) cab.appendChild(h('div.row',{style:{gap:'8px',marginTop:'10px'}},h('button.btn.sm',{disabled:!!pa.dis,onclick:()=>hojaPresidir(E)},UI.ic('ley',14),'Presidir el Consejo')));
  if(pa && pa.dis) cab.appendChild(h('div.muted.ui',{style:{fontSize:'.78rem',marginTop:'4px'}},pa.dis));
  el.appendChild(cab);
  rs.forEach(r=>el.appendChild(ficha(E,r)));
  const hist=(E.cons.hist||[]).slice(-6).reverse();
  if(hist.length){
    el.appendChild(h('div.card',h('h3',UI.ic('pluma',15),'Relevos recientes'),
      hist.map(x=>h('div.kv',h('span',U.cap(CN.rol(E,x.k))+': '+(x.de?x.de+' → ':'')+x.nu),h('b.muted',{style:{fontSize:'.82rem'}},String(x.a))))));
  }
  return el;
};

/* tarjeta compacta de la Corona */
P.consejoCard = function(E){
  if(E.fase!=='reinando' || !E.cons || !CN.ks(E).length) return null;
  const lx=CN.lex(E), aut=CN.autoridad(E);
  const pel=CN.peligroso(E);
  const pa=AC.lista(E).find(a=>a.id==='cons_presidir');
  return h('div.card',
    h('h3',UI.ic('ley',15),U.cap(lx.n)),
    h('div.muted.ui',{style:{fontSize:'.84rem'}},pl(CN.ks(E).length,'cartera','carteras')+' · talento medio '+CN.palTalento(CN.mediaTalento(E)).toLowerCase()+'. '+CN.TXT_AUT[aut]),
    pel?h('div.mal.ui',{style:{fontSize:'.84rem',marginTop:'6px'}},U.cap(CN.completo(E,pel))+' anda inquieto: ambicioso y poco leal.'):null,
    h('div.row',{style:{gap:'8px',marginTop:'8px'}},
      h('button.btn.sm.ghost',{onclick:()=>{ UI.subReino='consejo'; C.App.ir('reino'); }},UI.ic('ley',14),'Ver el Consejo'),
      (pa&&!pa.dis)?h('button.btn.sm',{onclick:()=>hojaPresidir(E)},'Presidir'):null));
};

/* aviso del Despacho cuando hay un ministro a punto de dar un disgusto */
P.consejoAviso = function(E){
  if(E.fase!=='reinando' || !E.cons || CN.autoridad(E)<2) return null;
  const k=CN.peligroso(E); if(!k) return null;
  return h('div.card.claret',
    h('h3',UI.ic('llave',15),'Inquietud en el Consejo'),
    h('div.muted.ui',{style:{fontSize:'.86rem'}},U.cap(CN.completo(E,k))+' es ambicioso y está poco satisfecho. Conviene atenderle, o relevarle, antes de que lo haga solo.'),
    h('button.btn.sm.ghost',{style:{marginTop:'8px'},onclick:()=>{ UI.subReino='consejo'; C.App.ir('reino'); }},UI.ic('ley',14),'Ir al Consejo'));
};
})();
