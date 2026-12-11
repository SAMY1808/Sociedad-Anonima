/* CASA REAL, S. A. — pantalla de título, partidas guardadas y fundación de la Casa */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const G=S.Guardado;

function fecha(t){ try{ return new Date(t).toLocaleDateString('es',{day:'numeric',month:'short'}); }catch(x){ return ''; } }

/* lista de partidas guardadas (para «Cargar») */
P.cargar = function(App){
  const idx=G.lista();
  const el=h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic('disco',24)),h('div.sp',h('small','Partidas guardadas'),h('h2','Cargar una partida'))));
  if(!idx.length) el.appendChild(h('div.card','No hay ninguna partida guardada en este dispositivo.'));
  idx.forEach(s=>{
    const nom = s.slot==='auto' ? 'Autoguardado' : 'Ranura '+s.slot.replace('s','');
    el.appendChild(h('button.op',{onclick:()=>{ UI.cerrarHoja(); App.cargar(s.slot); }},
      h('span.sigil',{style:{color:'var(--oro)',width:'34px',height:'34px'}},UI.ic(s.fase==='exilio'?'maleta':s.fase==='fin'?'medalla':'corona',17)),
      h('div.t',h('span.q',h('b',nom+' · Casa de '+s.casa)),
        h('div.muted.ui',{style:{fontSize:'.84rem'}},s.reino+' · año '+s.anio+(s.fase==='exilio'?' · en el exilio':s.fase==='fin'?' · terminada':' · cotización '+s.cot)+' · '+fecha(s.t)))));
  });
  el.appendChild(h('button.btn.ghost.blk',{style:{marginTop:'10px'},onclick:()=>UI.cerrarHoja()},'Cerrar'));
  return el;
};

/* récords */
P.records = function(){
  const rec=G.records();
  const ks=Object.keys(rec).filter(k=>k!=='partidas');
  return h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic('medalla',24)),h('div.sp',h('small',(rec.partidas||0)+' partidas terminadas'),h('h2','Récords de las Casas'))),
    ks.length ? ks.sort((a,b)=>rec[b].puntos-rec[a].puntos).map(k=>h('div.card',h('div.row',h('b',{style:{fontFamily:'var(--disp)'}},rec[k].titulo||k),h('span.sp'),h('b.big.oro',{style:{fontSize:'1.25rem'}},rec[k].puntos)),
      h('div.muted.ui',{style:{fontSize:'.84rem'}},'Casa de '+rec[k].casa+' · '+rec[k].reino+' · año '+rec[k].anio)))
      : h('div.card','Todavía no has cerrado ninguna partida. Los mejores finales de cada tipo se guardan aquí.'),
    h('button.btn.ghost.blk',{onclick:()=>UI.cerrarHoja()},'Cerrar'));
};

/* ── título ── */
P.titulo = function(App){
  const idx=G.lista(), auto=idx.find(x=>x.slot==='auto'), otras=idx.filter(x=>x.slot!=='auto');
  const rec=G.records();
  const menu=h('div.menu');
  if(auto){
    menu.appendChild(h('button.btn.blk',{onclick:()=>App.cargar('auto')},UI.ic('flecha',18),'Continuar'));
    menu.appendChild(h('div.muted.ui',{style:{textAlign:'center',fontSize:'.84rem',margin:'-4px 0 4px'}},'Casa de '+auto.casa+' · '+auto.reino+' · '+auto.anio+(auto.fase==='exilio'?' · en el exilio':auto.fase==='fin'?' · terminada':'')));
  }
  menu.appendChild(h('button.btn.blk'+(auto?'.ghost':''),{onclick:()=>App.fundar()},UI.ic('corona',18),'Nueva partida'));
  if(otras.length||auto) menu.appendChild(h('button.btn.ghost.blk',{onclick:()=>UI.hoja(P.cargar(App))},UI.ic('disco',18),'Cargar partida'));
  menu.appendChild(h('button.btn.ghost.blk',{onclick:()=>UI.hoja(P.ayuda())},UI.ic('info',18),'Cómo se juega'));
  if(rec.partidas) menu.appendChild(h('button.btn.ghost.blk',{onclick:()=>UI.hoja(P.records())},UI.ic('medalla',18),'Récords'));
  menu.appendChild(h('button.btn.ghost.blk',{onclick:()=>App.importar()},UI.ic('subir',18),'Importar partida'));
  return h('div.pantalla.fade-in',
    h('div.hero',UI.coronaHero(138),
      h('h1',h('small','Una sociedad anónima con corona'),'Casa Real, S. A.'),
      h('p','1815. Tienes una corona, una familia y cinco socios que esperan dividendos. Hay que llegar a 2026… con trono o sin él.')),
    menu,
    h('div.muted.ui',{style:{textAlign:'center',fontSize:'.8rem',margin:'auto 0 0',paddingTop:'18px'}},
      'Cada turno es un año. Pocas casas llegaron a 2026 reinando.'+(G.persistente?'':' · Este navegador no guarda partidas: usa Exportar.')));
};

/* ── fundación de la Casa ── */
P.fundacion = function(App,f){
  const pintaEsc=()=>{ const c=UI.$('#escprev'); if(!c) return; UI.vaciar(c); c.appendChild(UI.escudo(U.hash((f.casa||'').trim()+'|'+(f.reino||'').trim()+'|'+f.seed),64)); };
  const grupo=(titulo,items,actual,onSel,render)=>{
    const g=h('div');
    const nodos={};
    items.forEach(it=>{
      const b=h('button.opc'+(it.k===actual?'.on':''),{'aria-pressed':it.k===actual?'true':'false',onclick:()=>{ onSel(it.k); Object.keys(nodos).forEach(k=>{ nodos[k].classList.toggle('on',k===it.k); nodos[k].setAttribute('aria-pressed',k===it.k?'true':'false'); }); }},render(it));
      nodos[it.k]=b; g.appendChild(b);
    });
    return h('div',h('span.lbl',titulo),g);
  };
  const escs=Object.keys(D.ESC).map(k=>({k,...D.ESC[k]}));
  const fus=Object.keys(D.FUNDADORES).map(k=>({k,...D.FUNDADORES[k]}));
  const difs=Object.keys(D.DIFICULTAD).map(k=>({k,...D.DIFICULTAD[k]}));
  const inCasa=h('input',{type:'text',value:f.casa,maxlength:26,autocomplete:'off',spellcheck:'false','aria-label':'Nombre de la Casa',oninput:e=>{ f.casa=e.target.value; pintaEsc(); }});
  const inReino=h('input',{type:'text',value:f.reino,maxlength:30,autocomplete:'off',spellcheck:'false','aria-label':'Nombre del reino',oninput:e=>{ f.reino=e.target.value; pintaEsc(); }});
  const el=h('div.pantalla.fade-in',
    h('div.row',{style:{marginBottom:'4px'}},
      h('button.btn.ghost.sm',{onclick:()=>App.titulo(),'aria-label':'Volver'},UI.ic('flecha',16),'Volver')),
    h('div.hero',{style:{padding:'4px 0 6px'}},h('h1',{style:{fontSize:'1.9rem'}},h('small','1815 · Congreso de Viena'),'Funda tu Casa'),
      h('p','Napoleón ha caído y las potencias vencedoras reponen tronos en Viena. El tuyo, también. Ahora hay que conservarlo.')),
    h('div.card',
      h('div.row.top',{style:{gap:'12px'}},
        h('div.sp',
          h('span.lbl',{style:{marginTop:0}},'Nombre de la Casa'),inCasa,
          h('span.lbl',{style:{marginTop:'12px'}},'Nombre del reino'),inReino,
          h('button.btn.ghost.sm',{style:{marginTop:'10px'},onclick:()=>{ const n=S.Estado.nombresAzar(Math.random); f.casa=n.casa; f.reino=n.reino; inCasa.value=n.casa; inReino.value=n.reino; f.seed=Math.floor(Math.random()*2147483647); pintaEsc(); }},UI.ic('dado',16),'Otros nombres')),
        h('div#escprev',{style:{flex:'none',marginTop:'6px'}}))),
    grupo('El reino',escs,f.esc,k=>{ f.esc=k; },it=>h('div',h('b',it.nom+' · '+it.sub),h('small',it.d),h('div.claves',it.claves.map(c=>h('span',c))))),
    grupo('El primer soberano',fus,f.fundador,k=>{ f.fundador=k; },it=>h('div',h('b',it.nom),h('small',it.d),h('div.claves',h('span',it.edad+' años')))),
    grupo('La dificultad',difs,f.dif,k=>{ f.dif=k; },it=>h('div',h('b',it.nom),h('small',it.d))),
    h('button.btn.blk',{style:{margin:'18px 0 6px'},onclick:()=>App.nuevo(f)},UI.ic('corona',18),'Subir al trono en 1815'),
    h('div.muted.ui',{style:{textAlign:'center',fontSize:'.78rem'}},'Cada partida es un siglo distinto: el trono lo escribes tú, pero el mundo tiene sus propias fechas.'));
  setTimeout(pintaEsc,0);
  return el;
};
})();
