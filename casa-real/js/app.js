/* CASA REAL, S. A. — controlador de la aplicación: navegación, flujo del año, guardado y arranque */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P=UI.P, G=S.Guardado;
const App = (C.App = {});

App.E=null;            // la partida en curso
App.vista='titulo';    // titulo | fundacion | juego
App.tab='despacho';
App.minim=false;       // el asunto pendiente está «minimizado» para consultar el reino
App.fund=null;         // opciones de la fundación en curso
App.reset=false;       // la próxima pintura empieza arriba del todo

const TABS=[['despacho','Despacho','corona'],['corona','Corona','cetro'],['casa','Casa','palacio'],['reino','Reino','mapa'],['almanaque','Almanaque','tierra'],['libro','Libro','libro']];
const TABS_FIN=[['fin','Final','medalla'],['casa','Casa','palacio'],['reino','Reino','mapa'],['almanaque','Almanaque','tierra'],['libro','Libro','libro']];
const $=UI.$;

/* ── pintura ── */
function cabecera(E){
  const top=$('#top'); UI.vaciar(top);
  const exilio=E.fase==='exilio', fin=E.fase==='fin';
  const reg=(D.EP.REG[E.reg]||{}).corto||'';
  top.appendChild(h('div.esc',{role:'button',tabindex:0,'aria-label':'Ver la Corona',onclick:()=>App.ir(fin?'fin':'corona'),onkeydown:e=>{ if(e.key==='Enter') App.ir(fin?'fin':'corona'); }},UI.armasCasa(E,38)));
  top.appendChild(h('div.nom',h('b','Casa de '+E.meta.casa),h('span',exilio?'En el exilio · '+(E.ex&&E.ex.pais||''):fin?'Partida terminada':E.meta.reino+' · '+reg)));
  top.appendChild(h('div.anio',E.anio));
  if(exilio && E.ex) top.appendChild(h('div.cot',h('small','Apoyo'),h('b',{style:{color:UI.colCot(E.ex.apoyo)}},Math.round(E.ex.apoyo))));
  else if(!fin) top.appendChild(h('div.cot',h('small','Cotiz.'),h('b',{style:{color:UI.colCot(E.cot||0)}},Math.round(E.cot||0))));
}
function pestanas(E){
  const nav=$('#tabs'); UI.vaciar(nav);
  const tabs=E.fase==='fin'?TABS_FIN:TABS;
  tabs.forEach(t=>{
    const b=h('button'+(App.tab===t[0]?'.on':''),{'aria-label':t[1],'aria-current':App.tab===t[0]?'page':null,onclick:()=>App.ir(t[0])},UI.ic(t[2],21),h('span',t[1]));
    if(t[0]==='despacho' && E.ev.pend) b.appendChild(h('i.dot'));
    nav.appendChild(b);
  });
}
function pastilla(E){
  const viejo=$('#pill'); if(viejo) viejo.remove();
  if(E.fase==='fin' || !E.ev.pend || E.ev.res || !App.minim || UI.hojaAbierta()) return;
  const b=h('button.btn.min#pill',{onclick:()=>{ App.minim=false; App.mostrar(); }},UI.ic('sobre',17),'Asunto pendiente: '+E.ev.pend.tit);
  $('#app').appendChild(b);
}

App.refrescar = function(keep){
  const E=App.E; if(!E || App.vista!=='juego') return;
  const main=$('#main');
  const y = (keep!==false && !App.reset) ? main.scrollTop : 0;
  App.reset=false;
  UI.vaciar($('#pant'));
  const fin=E.fase==='fin';
  if(fin && App.tab==='despacho') App.tab='fin';
  if(!fin && App.tab==='fin') App.tab='despacho';
  if(fin && (App.tab==='corona')) App.tab='fin';
  cabecera(E); pestanas(E);
  const fn=P[App.tab]||P.despacho;
  let el;
  try{ el=fn(E); }
  catch(x){ console.error(x); el=h('div.card.claret',h('b','Error al pintar esta pestaña.'),h('div.muted.ui',String(x&&x.message||x))); }
  UI.vaciar(main); main.appendChild(el);
  main.scrollTop=y;
  pastilla(E);
};

App.ir = function(tab){
  if(App.tab!==tab){ App.tab=tab; App.reset=true; }
  App.refrescar(false);
};

/* ── qué hay que resolver ahora: resultado → asunto pendiente → nada ── */
App.mostrar = function(){
  const E=App.E; if(!E || App.vista!=='juego') return;
  if(E.fase==='fin'){ App.alFin(); return; }
  if(E.ev.res){ UI.hoja(P.resultado(E,E.ev.res),{fija:true}); return; }
  if(E.ev.pend && !App.minim){ UI.hoja(P.evento(E,E.ev.pend),{fija:true}); return; }
  UI.cerrarHoja();
  pastilla(E);
};
App.minimizar = function(){
  const E=App.E; if(!E) return;
  App.minim=true; UI.cerrarHoja(); App.refrescar(true);
};
App.alFin = function(){
  const E=App.E; if(!E || E.fase!=='fin') return;
  if(!E.finReg){ E.finReg=true; G.guardar(E,'auto'); }
  UI.cerrarHoja();
  App.tab='fin'; App.reset=true; App.refrescar(false);
};

/* ── decisiones ── */
App.decidir = function(i){
  const E=App.E; if(!E || !E.ev.pend) return;
  let r=null;
  try{ r=S.Eventos.resolver(E,i); }catch(x){ console.error(x); UI.toast('Algo falló al resolver el asunto.'); return; }
  if(!r){ UI.toast('Esa opción no está disponible.'); return; }
  App.minim=false;
  App.guardar();
  App.refrescar(true);
  UI.hoja(P.resultado(E,r),{fija:true});
};
App.continuar = function(){
  const E=App.E; if(!E) return;
  if(E.ev.res){
    S.Eventos.continuar(E);
  } else {
    E.ev.resAcc=null;
    if(!E.ev.pend && E.ev.cola.length) S.Eventos.siguiente(E);
  }
  App.guardar();
  if(E.fase==='fin'){ App.refrescar(false); App.alFin(); return; }
  if(E.ev.pend){ App.refrescar(true); UI.hoja(P.evento(E,E.ev.pend),{fija:true}); return; }
  UI.cerrarHoja();
  App.refrescar(true);
};

/* ── avisos de logros ── */
App.avisosLogros = function(){
  const E=App.E; if(!E || !S.Logros) return;
  const l=S.Logros.avisos(E); if(!l.length) return;
  l.slice(0,4).forEach((d,i)=>setTimeout(()=>UI.toast('Logro: '+d.nom),i*2600));
};

/* ── el año ── */
App.cerrarAnio = function(){
  const E=App.E; if(!E) return;
  let r=null;
  try{ r=S.Tiempo.cerrar(E); }catch(x){ console.error(x); UI.toast('Algo falló al cerrar el año.'); return; }
  if(!r || r.error){ UI.toast((r&&r.error)||'No se puede cerrar el año.'); return; }
  App.minim=false; App.reset=true; UI.anioRadar=null;
  App.guardar();
  App.refrescar(false);
  App.avisosLogros();
  const alCerrar=()=>{ if(E.fase==='fin') App.alFin(); else App.mostrar(); };
  if(r.informe) UI.hoja(P.informe(E,r.informe,alCerrar),{fija:true});
  else alCerrar();
};

/* ── audiencias y acciones de la Casa ── */
function resultadoAccion(r){
  const E=App.E;
  if(!r) return;
  if(r.error){ UI.toast(r.error); return; }
  App.guardar();
  App.refrescar(true);
  UI.hoja(P.resultadoAccion(E,r),{fija:true});
}
App.hacerAccion = function(id,arg){ resultadoAccion(S.Acciones.hacer(App.E,id,arg)); };
/* la audiencia semanal con el presidente del gobierno (no gasta audiencias) */
App.audienciaPM = function(tema,postura){ resultadoAccion(S.Parl.audiencia(App.E,tema,postura)); };
App.casar = function(pid,ix){ resultadoAccion(S.Acciones.casar(App.E,pid,ix)); };
App.educar = function(pid,k){ resultadoAccion(S.Acciones.educar(App.E,pid,k)); };
App.apartar = function(pid){ resultadoAccion(S.Acciones.apartar(App.E,pid)); };
App.politica = function(k,v){
  const r=S.Acciones.politica(App.E,k,v);
  if(r && r.error){ UI.toast(r.error); App.refrescar(true); return; }
  App.guardar(); App.refrescar(true);
  UI.toast((r&&r.x)||'Hecho.');
};
App.rebalancear = function(){
  const E=App.E; if(!E) return;
  const obj=UI.objPat; if(!obj) return;
  const r=S.Patri.rebalancear(E,obj);
  UI.objPat=null;
  App.guardar(); App.refrescar(true);
  UI.toast('Patrimonio reorganizado'+(r&&r.coste>0?' · comisiones '+U.M(r.coste):''));
};
App.verPersona = function(id){ UI.hoja(P.persona(App.E,id)); };

/* ── guardado ── */
App.guardar = function(){
  if(!App.E) return;
  if(!G.guardar(App.E,'auto') && !App.avisoGuardado){ App.avisoGuardado=true; UI.toast('El navegador no deja guardar partidas: usa Libro → Partida para exportar la tuya.'); }
};
App.exportar = function(){
  const E=App.E; if(!E) return;
  const txt=G.exportar(E);
  const ta=h('textarea',{readonly:true,rows:7,'aria-label':'Partida exportada',style:{width:'100%',fontFamily:'monospace',fontSize:'.72rem',background:'var(--noche)',color:'var(--marfil)',border:'1px solid var(--linea2)',borderRadius:'8px',padding:'8px'}},txt);
  UI.hoja(h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic('bajar',24)),h('div.sp',h('small','Exportar'),h('h2','Tu partida, como texto'))),
    h('div.info','Copia este texto y guárdalo donde quieras. Para seguir jugando, usa «Importar» y pégalo.'),
    ta,
    h('div.row',{style:{marginTop:'10px'}},
      h('button.btn.ghost.blk',{onclick:()=>UI.cerrarHoja()},'Cerrar'),
      h('button.btn.blk',{onclick:()=>{
        ta.focus(); ta.select();
        let ok=false;
        try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(()=>UI.toast('Copiado'),()=>{ try{ document.execCommand('copy'); UI.toast('Copiado'); }catch(x){ UI.toast('Selecciona el texto y cópialo'); } }); ok=true; } }catch(x){}
        if(!ok){ try{ document.execCommand('copy'); UI.toast('Copiado'); }catch(x){ UI.toast('Selecciona el texto y cópialo'); } }
      }},UI.ic('check',16),'Copiar'))));
};
App.importar = function(){
  const ta=h('textarea',{rows:7,placeholder:'Pega aquí la partida exportada…','aria-label':'Partida a importar',style:{width:'100%',fontFamily:'monospace',fontSize:'.72rem',background:'var(--noche)',color:'var(--marfil)',border:'1px solid var(--linea2)',borderRadius:'8px',padding:'8px'}});
  UI.hoja(h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic('subir',24)),h('div.sp',h('small','Importar'),h('h2','Recuperar una partida'))),
    ta,
    h('div.row',{style:{marginTop:'10px'}},
      h('button.btn.ghost.blk',{onclick:()=>UI.cerrarHoja()},'Cancelar'),
      h('button.btn.blk',{onclick:()=>{
        try{ const E=G.importar(ta.value.trim()); UI.cerrarHoja(); App.abrir(E); UI.toast('Partida recuperada'); }
        catch(x){ UI.toast(x&&x.message&&x.message.length<90?x.message:'El texto no es una partida válida.'); }
      }},'Cargar'))));
};

/* ── entrada y salida de partidas ── */
App.abrir = function(E){
  if(S.Plan && S.Plan.migrar) S.Plan.migrar(E); if(S.Guerra) S.Guerra.migrar(E); if(S.Corte) S.Corte.migrar(E);
  if(S.Parl && S.Parl.migrar) S.Parl.migrar(E);   // partidas anteriores al Parlamento: escaños y presidente, sin gastar azar al dibujar
  if(S.Consejo) S.Consejo.migrar(E,true);          // partidas anteriores al Consejo: se forma el gabinete
  if(S.Nobleza) S.Nobleza.migrar(E,true);          // y a la Nobleza: se fundan las viejas casas
  if(S.Heraldica) S.Heraldica.migrar(E);           // y a la Heráldica: las armas empiezan a llevar su historia
  if(S.Sucesion) S.Sucesion.migrar(E);             // y a la cuestión sucesoria: sin pretendiente, con la ley que traía
  if(S.Rama) S.Rama.migrar(E);                     // y a las ramas hermanas: ninguna
  $('#app').classList.remove('solo-pant');
  App.E=E; App.vista='juego'; App.tab=E.fase==='fin'?'fin':'despacho'; App.minim=false; App.reset=true;
  UI.anioRadar=null; UI.objPat=null; UI.socioAbierto=null; UI.subCasa=null; UI.subReino=null; UI.subLibro=null;
  UI.cerrarHoja(); UI.vaciar($('#pant'));
  App.refrescar(false);
  App.mostrar();
};
App.cargar = function(slot){
  const E=G.cargar(slot);
  if(!E){ UI.toast('No se pudo leer esa partida.'); return; }
  App.abrir(E);
};
App.fundar = function(){
  const n=S.Estado.nombresAzar(Math.random);
  if(!App.fund) App.fund={ casa:n.casa, reino:n.reino, esc:'continental', fundador:'ilustrado', dif:'historica', seed:Math.floor(Math.random()*2147483647) };
  App.vista='fundacion';
  $('#app').classList.add('solo-pant');
  const pant=$('#pant'); UI.vaciar(pant); pant.appendChild(P.fundacion(App,App.fund));
};
App.titulo = function(){
  App.vista='titulo'; App.E=null;
  $('#app').classList.add('solo-pant');
  const rp=$('#pill'); if(rp) rp.remove();
  const pant=$('#pant'); UI.vaciar(pant); pant.appendChild(P.titulo(App));
};
App.nuevo = function(f){
  const casa=(f.casa||'').trim(), reino=(f.reino||'').trim();
  if(!casa||!reino){ UI.toast('Pon nombre a la Casa y al reino.'); return; }
  let E=null;
  try{ E=S.Estado.nueva({casa,reino,esc:f.esc,fundador:f.fundador,dif:f.dif,seed:f.seed}); }
  catch(x){ console.error(x); UI.toast('No se pudo fundar la Casa.'); return; }
  App.fund=null;
  App.abrir(E);
  App.guardar();
};
App.salir = function(nueva){
  UI.cerrarHoja();
  if(App.E) G.guardar(App.E,'auto');
  App.titulo();
  if(nueva){ App.fund=null; App.fundar(); }
};

/* ── arranque ── */
App.iniciar = function(){
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && UI._hoja && !(UI._hoja.opt&&UI._hoja.opt.fija)) UI._hoja.cerrar();
  });
  App.titulo();
  /* sin conexión: sólo cuando la página se abre sola (no dentro de otra, como en un visor de artefactos) */
  try{
    if('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.top===window){
      navigator.serviceWorker.register('sw.js').catch(()=>{});
    }
  }catch(x){}
};
window.addEventListener('DOMContentLoaded',App.iniciar);
})();
