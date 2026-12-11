/* CASA REAL, S. A. — la Corte: las cinco voces de los socios en palacio (Casa → Corte) y el aviso del Despacho */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const CT=S.Corte, AC=S.Acciones;

const col = v=> v>=62?'var(--bien)': v>=40?'var(--oro)':'var(--mal)';
const sgn = e=> (e>=0?'+':'−')+Math.abs(e).toFixed(1).replace('.',',');

/* hoja de «honrar a…» para una voz concreta */
function hojaHonrar(E,k){
  const a=AC.lista(E).find(x=>x.id==='corte_honrar'); if(!a) return;
  const o=AC.opciones(E,'corte_honrar').find(x=>x.k===k); if(!o) return;
  const v=CT.dato(E,k);
  const el=h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic('medalla',24)),h('div.sp',h('small','Audiencia · 1 audiencia'),h('h2','Honrar a '+CT.nombre(E,k)))),
    h('div.card.papel',h('div.txt',h('p',a.d),h('p','Hoy es '+CT.palLealtad(v.lea).toLowerCase()+'. Un honor bien dado lo asienta y le quita ganas de pedir más.'))));
  if(o.chips && o.chips.length) el.appendChild(h('div',{style:{marginBottom:'8px'}},UI.chips(o.chips)));
  if(a.dis) el.appendChild(h('div.card.claret',a.dis));
  el.appendChild(h('button.btn.blk',{disabled:!!a.dis,onclick:()=>{ UI.cerrarHoja(); C.App.hacerAccion('corte_honrar',k); }},'Conceder la audiencia'));
  el.appendChild(h('button.btn.ghost.blk',{style:{marginTop:'8px'},onclick:()=>UI.cerrarHoja()},'Cancelar'));
  UI.hoja(el);
}
/* hoja de «relevar»: tres candidatos */
function hojaRelevar(E,k){
  CT.preparar(E,k);
  const a=AC.lista(E).find(x=>x.id==='corte_nombrar'); if(!a) return;
  UI.hoja(P.accion(E,a));
}

/* una ficha de cortesano */
function ficha(E,k){
  const v=CT.dato(E,k), r=CT.cargo(E,k), e=CT.efecto(v), ras=CT.rasgos(v);
  const peligro = v.amb>=62 && v.lea<=40;
  const hon=AC.lista(E).find(a=>a.id==='corte_honrar'), rel=AC.lista(E).find(a=>a.id==='corte_nombrar') || null;
  const disH = hon ? hon.dis : 'No disponible.';
  const disR = (()=>{ const x=AC.razon(E,D.ACCID.corte_nombrar); return x && x!=='Elige a quién relevar desde la pestaña de la Corte.' ? x : null; })();
  const el=h('div.card.voz'+(peligro?'.claret':''),
    h('div.row.top',{style:{gap:'12px'}},
      UI.sigilo(k,38),
      h('div.sp',
        h('div.sc.muted',U.cap(r.rol)+' · '+D.EP.SOC[k].nom),
        h('div',{style:{fontFamily:'var(--disp)',fontSize:'1.12rem',fontWeight:700,lineHeight:1.2}},v.pila+' '+v.n),
        h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'1px'}},CT.edad(E,v)+' años · '+Math.max(1,E.anio-v.ent)+(E.anio-v.ent>1?' años':' año')+' en el cargo'))),
    h('div',{style:{marginTop:'8px'}},
      h('div.kv',h('span','Talento'),h('b',{style:{fontSize:'.86rem'}},CT.palTalento(v.cap))),
      UI.meter(v.cap,{color:col(v.cap)})),
    h('div',{style:{marginTop:'6px'}},
      h('div.kv',h('span','Lealtad'),h('b',{style:{fontSize:'.86rem'}},CT.palLealtad(v.lea))),
      UI.meter(v.lea,{color:col(v.lea)})),
    h('div.chips',{style:{marginTop:'8px'}},
      h('span.chip.'+(e>0.05?'bien':e<-0.05?'mal':'neu'),{title:'Lo que su gestión suma o resta a '+D.EP.SOC[k].nom},UI.sigiloMini(k),' '+sgn(e)+' a su socio'),
      ras.map(x=>h('span.chip.'+(x.mal?'mal':'bien'),{title:x.d},x.t))),
    peligro?h('div.mal.ui',{style:{fontSize:'.84rem',marginTop:'6px'}},'En palacio se dice que no está contento. Vigílale, cómpralo o sustitúyele antes de que decida por su cuenta.'):null,
    h('div.row',{style:{gap:'8px',marginTop:'10px'}},
      h('button.btn.sm.ghost',{disabled:!!disH,onclick:()=>hojaHonrar(E,k)},UI.ic('medalla',14),'Honrar'),
      h('button.btn.sm.ghost',{disabled:!!disR,onclick:()=>hojaRelevar(E,k)},UI.ic('pluma',14),'Relevar')),
    (disH && disR && disH===disR)?h('div.muted.ui',{style:{fontSize:'.78rem',marginTop:'4px'}},disH):null);
  return el;
}

/* la pestaña «Corte» de la Casa */
P.corte = function(E){
  const el=h('div');
  if(E.fase!=='reinando'){
    el.appendChild(h('div.card',h('h3',UI.ic('palacio',15),'La Corte'),h('div.muted.ui',{style:{fontSize:'.88rem'}},'Sin trono no hay Corte: sólo quedan, a lo sumo, unos pocos leales con el equipaje hecho.')));
    return el;
  }
  CT.migrar(E);
  el.appendChild(h('div.card',h('h3',UI.ic('palacio',15),'La Corte'),
    h('div.muted.ui',{style:{fontSize:'.86rem'}},'Cada socio tiene a su hombre en palacio. Si es capaz y leal, mueve a su socio a tu favor; si es ambicioso y no te debe nada, tarde o temprano conspira. Se honran con una audiencia; se relevan con otra.')));
  CT.K.forEach(k=>{ if(CT.dato(E,k)) el.appendChild(ficha(E,k)); });
  const ex=(E.cte&&E.cte.ex)||[];
  if(ex.length){
    el.appendChild(h('div.card',h('h3',UI.ic('pluma',15),'Cesados con memoria'),
      h('div.muted.ui',{style:{fontSize:'.84rem',marginBottom:'6px'}},'Quien se va con rencor acaba escribiendo. El tiempo lo enfría.'),
      ex.slice().reverse().map(x=>h('div.kv',h('span',x.n+' · '+x.rol+' hasta '+x.anio),h('b.'+(x.rencor>=55?'mal':x.rencor>=30?'':'bien'),{style:{fontSize:'.82rem'}},x.rencor>=55?'Rencor hondo':x.rencor>=30?'Resentido':'Casi olvidado')))));
  }
  return el;
};

/* aviso del Despacho cuando hay un cortesano a punto de dar un disgusto */
P.corteAviso = function(E){
  if(E.fase!=='reinando' || !CT.dato(E,'A')) return null;
  const k=CT.peligrosa(E); if(!k) return null;
  return h('div.card.claret',
    h('h3',UI.ic('llave',15),'En palacio se murmura'),
    h('div.muted.ui',{style:{fontSize:'.86rem'}},'Se oye hablar de '+CT.nombre(E,k)+', '+CT.cargo(E,k).art+' '+CT.cargo(E,k).rol+': ambicioso y poco satisfecho. Conviene atenderle antes de que lo haga solo.'),
    h('button.btn.sm.ghost',{style:{marginTop:'8px'},onclick:()=>{ UI.subCasa='corte'; C.App.ir('casa'); }},UI.ic('palacio',14),'Ir a la Corte'));
};
})();
