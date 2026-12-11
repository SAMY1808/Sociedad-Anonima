/* CASA REAL, S. A. — utilidades de interfaz: DOM, iconos, fichas, hojas y avisos */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const UI = (C.UI = {});

/* ── DOM mínimo: h('div.card#id', {onclick}, hijos…) ── */
UI.h = function(sel, props, ...kids){
  if(props!=null && (props.nodeType || typeof props!=='object' || Array.isArray(props))){ kids.unshift(props); props=null; }
  const m=/^([\w-]*)((?:[.#][\w-]+)*)$/.exec(sel)||[];
  const el=document.createElement(m[1]||'div');
  (m[2]||'').replace(/([.#])([\w-]+)/g,(x,t,n)=>{ if(t==='.') el.classList.add(n); else el.id=n; return x; });
  if(props){ for(const k in props){ const v=props[k]; if(v==null||v===false) continue;
    if(k==='style' && typeof v==='object') Object.assign(el.style,v);
    else if(k==='html') el.innerHTML=v;
    else if(k.slice(0,2)==='on' && typeof v==='function') el.addEventListener(k.slice(2),v);
    else if(k==='class') el.className+=(el.className?' ':'')+v;
    else if(v===true) el.setAttribute(k,''); else el.setAttribute(k,v);
  } }
  UI.add(el,kids); return el;
};
UI.add = function(el,kids){
  for(const c of [].concat(...kids.map(k=>Array.isArray(k)?[].concat(...k.map(z=>Array.isArray(z)?[].concat(...z):z)):k))){
    if(c==null||c===false) continue;
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
};
const NS='http://www.w3.org/2000/svg';
UI.svg = function(tag, attrs, ...kids){
  const el=document.createElementNS(NS,tag);
  if(attrs) for(const k in attrs){ const v=attrs[k]; if(v==null||v===false) continue; if(k.slice(0,2)==='on' && typeof v==='function') el.addEventListener(k.slice(2),v); else el.setAttribute(k,v); }
  for(const c of [].concat(...kids)){ if(c==null||c===false) continue; el.appendChild(c.nodeType? c : document.createTextNode(String(c))); }
  return el;
};
UI.$ = (s,r)=> (r||document).querySelector(s);
UI.$$ = (s,r)=> Array.from((r||document).querySelectorAll(s));
UI.vaciar = el=>{ while(el.firstChild) el.removeChild(el.firstChild); return el; };
UI.esc = s=> String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

/* ── iconos (trazo, 24×24) ── */
UI.ICONOS = {
  corona:'M3.5 18.5l-1-10 5 4 4.5-7 4.5 7 5-4-1 10z M3.5 21.5h17',
  altar:'M12 2.5v9 M8.5 6h7 M4 21.5h16 M6 21.5v-7h12v7 M10 14.5v-3h4v3',
  espada:'M20.5 3.5l-.6 4.2L10 17.6l-3.6-3.6 9.9-9.9z M6.4 14l-2.4 2.4 M10 17.6L7.6 20 M3.5 20.5l2-2 M5 22l2.5-2.5',
  bolsa:'M9 3.5h6l-1.4 3h-3.2z M8.2 6.5C5 9 3 12.5 3 16c0 3 2 5 9 5s9-2 9-5c0-3.5-2-7-5.2-9.5 M12 11v7 M9.8 13c0-1 1-1.5 2.2-1.5s2.2.5 2.2 1.5-1 1.3-2.2 1.6-2.2.7-2.2 1.7 1 1.5 2.2 1.5 2.2-.5 2.2-1.5',
  ley:'M12 3v18 M5 21h14 M4 7h16 M4 7l-2.6 7a3.1 3.1 0 005.2 0z M20 7l-2.6 7a3.1 3.1 0 005.2 0z',
  plaza:'M8 8a3 3 0 100-6 3 3 0 000 6z M16.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5z M2.5 21c0-4 2.5-7 5.5-7s5.5 3 5.5 7z M14.5 14.6c3-.6 7 1 7 6.4h-6',
  barricada:'M3 21l3-12 M9 21l1-14 M15 21l-1-14 M21 21l-3-12 M2 14h20 M3.5 18h17 M7 6l2-3 M15 6l2-3',
  canon:'M3.5 14.5l12-6.5 3 5.5-12 6.5z M3 13l-1 5 5 1 M17 9l3-1.5 M10.5 17.5a3 3 0 100 .1',
  tren:'M6 3h12a2 2 0 012 2v11a3 3 0 01-3 3H7a3 3 0 01-3-3V5a2 2 0 012-2z M4 11h16 M8 15.5h.01 M16 15.5h.01 M8 19l-2 2 M16 19l2 2',
  libro:'M4 4.5A1.5 1.5 0 015.5 3H20v15H5.5A1.5 1.5 0 004 19.5z M4 19.5A1.5 1.5 0 005.5 21H20v-3 M9 7.5h7',
  carta:'M5 3h11l3 3v15H5z M16 3v3h3 M8.5 10h7 M8.5 13.5h7 M8.5 17h4',
  barco:'M3 15h18l-2.5 5h-13z M12 3v12 M12 4l7 8h-7 M12 6.5l-5 5.5h5',
  tormenta:'M7 15a4.5 4.5 0 010-9 5.5 5.5 0 0110.5 1.5A3.7 3.7 0 0117 15z M12 13l-2 4h3l-2 4',
  anillo:'M12 21a7 7 0 100-14 7 7 0 000 14z M9 7L7.5 3.5h9L15 7 M9.5 3.5L12 7l2.5-3.5',
  cuna:'M3 10h18 M5 10v7 M19 10v7 M3 17h18 M7 17l-1 3 M17 17l1 3 M7 10c0-3 2-5 5-5s5 2 5 5',
  cruz:'M12 3v18 M6 9h12',
  cetro:'M12 7a3 3 0 100-6 3 3 0 000 6z M12 7v15 M9.5 12h5 M10 9.5l-2 2 M14 9.5l2 2',
  bandera:'M5 21V3 M5 4h13l-3 4.5 3 4.5H5',
  sobre:'M3 6h18v13H3z M3 6l9 7 9-7',
  pluma:'M20 4C11 4 6 9 6 16l-2.5 4.5 M6 16c4 0 9-1 11.5-6.5 M10 14l5-5',
  llave:'M8 15a5 5 0 110-10 5 5 0 010 10z M12.5 10H21 M18 10v3.2 M21 10v2.2',
  reloj:'M12 21a9 9 0 100-18 9 9 0 000 18z M12 7v5.5l3.5 2',
  urna:'M4 11h16v9H4z M3 8h18v3H3z M8.5 14.5h7 M9 2h6v4H9z',
  micro:'M12 14a3.5 3.5 0 003.5-3.5v-5a3.5 3.5 0 00-7 0v5A3.5 3.5 0 0012 14z M5.5 10.5a6.5 6.5 0 0013 0 M12 17v4 M8.5 21h7',
  camara:'M3 8h4l1.5-2.5h7L17 8h4v12H3z M12 17.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z',
  moneda:'M12 21a9 9 0 100-18 9 9 0 000 18z M14.5 8.8c-.5-1-1.5-1.6-2.7-1.6-1.6 0-2.8.9-2.8 2.1s1 1.6 3 2 3 1 3 2.3-1.3 2.2-3 2.2c-1.3 0-2.4-.6-3-1.7 M12 5.5V7 M12 16.8v1.7',
  medalla:'M12 15.5a5 5 0 100-10 5 5 0 000 10z M8.7 14.3L6.5 21l5.5-3 5.5 3-2.2-6.7',
  hospital:'M4 20V6a2 2 0 012-2h12a2 2 0 012 2v14z M12 8v6 M9 11h6 M9 20v-3h6v3',
  palacio:'M3 21h18 M5 21V10 M19 21V10 M3 10l9-6 9 6 M9 21v-6h6v6 M8 13h.01 M16 13h.01 M12 4V2',
  maleta:'M4 8h16v12H4z M9 8V5a1 1 0 011-1h4a1 1 0 011 1v3 M4 13h16 M11 13h2',
  fuego:'M12 21c-4 0-6.5-2.5-6.5-6 0-3 2-5 3.5-7 .5 2 1.5 3 2.5 3.5C11 8 12 5 14 3c0 3 4.5 5 4.5 11 0 4-2.5 7-6.5 7z',
  mapa:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14',
  escudo:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  check:'M5 12.5l4.5 4.5L19 7.5',
  x:'M6 6l12 12 M18 6L6 18',
  flecha:'M5 12h14 M13 6l6 6-6 6',
  info:'M12 21a9 9 0 100-18 9 9 0 000 18z M12 11v6 M12 7.5h.01',
  dado:'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z M8 8h.01 M16 8h.01 M12 12h.01 M8 16h.01 M16 16h.01',
  candado:'M6 11h12v10H6z M8.5 11V7.5a3.5 3.5 0 017 0V11',
  estrella:'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z',
  disco:'M5 3h12l4 4v14H5z M8 3v6h8V3 M8 21v-7h8v7',
  ajustes:'M4 7h10 M18 7h2 M4 17h2 M10 17h10 M16 5v4 M8 15v4',
  subir:'M12 16V4 M7 9l5-5 5 5 M4 20h16',
  bajar:'M12 4v12 M7 11l5 5 5-5 M4 20h16',
  tierra:'M3 18l4-6 3 4 4-8 7 10z',
  sol:'M12 17a5 5 0 100-10 5 5 0 000 10z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',
  mas:'M12 5v14 M5 12h14',
  menos:'M5 12h14',
  corazon:'M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z',
  cabeza:'M12 12a4 4 0 100-8 4 4 0 000 8z M4.5 21c.7-4.5 3.5-7 7.5-7s6.8 2.5 7.5 7',
  diploma:'M3 9l9-5 9 5-9 5z M7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5 M21 9v6'
};
UI.ic = function(n,size,cls){
  const d=UI.ICONOS[n]||UI.ICONOS.corona;
  const s=size||20;
  return UI.svg('svg',{class:'ic'+(cls?' '+cls:''),viewBox:'0 0 24 24',width:s,height:s,fill:'none',stroke:'currentColor','stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},UI.svg('path',{d}));
};
/* sigilo de un socio (A S B L P) */
UI.sigilo = function(k,size){
  const so=D.EP.SOC[k]; if(!so) return UI.h('span');
  size=size||30;
  const el=UI.h('span.sigil',{style:{color:'var(--'+k+')',width:size+'px',height:size+'px'},title:so.nom},UI.ic(so.ic,Math.round(size*.58)));
  return el;
};

/* ── formato ── */
UI.dinero = v=> U.M(v);
UI.sgn = (v,dec)=> (v>0?'+':v<0?'−':'')+U.fmt(Math.abs(v),dec==null?0:dec);
UI.clase = function(v,inv){ return v===0?'':(((v>0)!==!!inv)?'bien':'mal'); };

/* ── fichas de efecto ── */
UI.chip = function(c){
  const cls = c.k==='az' ? 'az' : (c.bien==null?'neu':(c.bien?'bien':'mal'));
  const ico = D.EP.SOC[c.k] ? UI.sigiloMini(c.k) : null;
  return UI.h('span.chip.'+cls,{title:c.t||''}, ico, c.k==='az'?'Azar':(D.EP.SOC[c.k]?'':(c.t||'')+' '), c.a||'');
};
UI.sigiloMini = k=> UI.h('span',{style:{color:'var(--'+k+')',display:'inline-flex'}},UI.ic(D.EP.SOC[k].ic,13));
UI.chips = (l)=> (l&&l.length) ? UI.h('div.chips',l.map(UI.chip)) : null;
/* delta de un resultado (lista {k,v,t,bien,m,dec,txt}) */
UI.delta = function(l){
  if(!l||!l.length) return null;
  return UI.h('div.chips',l.map(d=>{
    const soc=D.EP.SOC[d.k];
    const val = d.txt ? d.txt : (d.dec ? UI.sgn(d.v,1) : (d.m ? (d.v>0?'+':'−')+U.M(Math.abs(d.v)) : UI.sgn(d.v)));
    return UI.h('span.chip.'+(d.bien?'bien':'mal'),{title:d.t}, soc?UI.sigiloMini(d.k):null, soc?'':d.t+' ', val);
  }));
};

/* ── medidor con marca de exigencia y de objetivo ── */
UI.meter = function(v,o){
  o=o||{};
  const el=UI.h('div.meter'), pct=x=>Math.max(0,Math.min(100,x))+'%';
  const fill=UI.h('i',{style:{width:pct(v),background:o.color||'var(--oro)'}}); el.appendChild(fill);
  if(o.req!=null) el.appendChild(UI.h('u',{style:{left:pct(o.req)},title:'Exige la época'}));
  if(o.tgt!=null) el.appendChild(UI.h('s',{style:{left:pct(o.tgt)},title:'Tiende a'}));
  return el;
};

/* ── hojas (modales) y avisos ── */
UI.hoja = function(contenido,opt){
  opt=opt||{};
  const cont=UI.$('#sheet'); UI.vaciar(cont);
  const cerrar=()=>{ UI.cerrarHoja(); if(opt.alCerrar) opt.alCerrar(); };
  const vel=UI.h('div.vel',{onclick:opt.fija?null:cerrar});
  const h=UI.h('div.hoja'+(opt.centro?'.centro':''),{role:'dialog','aria-modal':'true'},contenido);
  cont.appendChild(vel); cont.appendChild(h); cont.classList.add('on');
  h.scrollTop=0;
  UI._hoja={cerrar,el:h,opt};
  return {cerrar,el:h};
};
UI.cerrarHoja = function(){ const c=UI.$('#sheet'); if(c){ c.classList.remove('on'); UI.vaciar(c); } UI._hoja=null; };
UI.hojaAbierta = ()=> !!UI._hoja;
UI.toast = function(txt){
  const t=UI.$('#toast'); if(!t) return;
  t.textContent=txt; t.classList.add('on');
  clearTimeout(UI._tt); UI._tt=setTimeout(()=>t.classList.remove('on'),2400);
};
/* diálogo de confirmación */
UI.confirmar = function(titulo,txt,ok,etiqueta,cls){
  UI.hoja(UI.h('div',
    UI.h('div.cab',UI.h('h2',titulo)),
    UI.h('div.txt',UI.h('p',txt)),
    UI.h('div.row',{style:{marginTop:'12px'}},
      UI.h('button.btn.ghost.blk',{onclick:()=>UI.cerrarHoja()},'Cancelar'),
      UI.h('button.btn.blk'+(cls?'.'+cls:''),{onclick:()=>{ UI.cerrarHoja(); ok(); }},etiqueta||'Aceptar'))),{centro:true});
};

/* ── texto: párrafos ── */
UI.parrafos = t=> String(t||'').split(/\n+/).map(p=>UI.h('p',p));
UI.txt = t=> UI.h('div.txt',UI.parrafos(t));
})();
