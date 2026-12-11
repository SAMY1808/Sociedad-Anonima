/* CASA REAL, S. A. — pestañas «Reino» (el Estado), «Libro» (crónica, partidas) y la pantalla final */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const G=S.Guardado, CO=S.Cronica, RE=S.Reino;

function barra(t,v,o){ o=o||{}; return h('div.barr',h('span',t),UI.meter(v,{color:o.col||'var(--oro)',req:o.req}),h('b',o.txt!=null?o.txt:Math.round(v))); }

/* ═══════════════ REINO ═══════════════ */
P.reino = function(E){
  const el=h('div');
  const r=E.rei, T=D.EP.tam(E.anio);
  const subs=[['estado','Estado']].concat(E.fase==='reinando'&&P.consejo?[['consejo','Consejo']]:[]).concat([['historia','Historia'],['mundo','Potencias']]);
  let sub=UI.subReino||'estado'; if(!subs.some(s=>s[0]===sub)) sub='estado';
  el.appendChild(h('div.sub',subs.map(s=>h('button'+(s[0]===sub?'.on':''),{onclick:()=>{ UI.subReino=s[0]; C.App.refrescar(); }},s[1]))));
  if(sub==='estado'){
    if(E.fase!=='reinando'){
      const x=E.ex||(E.exilios&&E.exilios[E.exilios.length-1])||{};
      el.appendChild(h('div.card.claret',h('h3',UI.ic('barricada',15),'La Corona ha caído'),h('div.txt',h('p','Ya no gobiernas el Estado. Lo que queda es la Casa, su memoria y su dinero.')),
        E.ex?[h('div.kv',h('span','Caída'),h('b',E.ex.desde+' · '+E.ex.causa)),h('div.kv',h('span','Patrimonio perdido'),h('b.mal','−'+U.M(E.ex.perdido))),h('div.kv',h('span','Patrimonio que quedó'),h('b',U.M(E.ex.queda)))]:null));
      return el;
    }
    const pre=RE.presupuesto(E);
    el.appendChild(h('div.card',h('h3',UI.ic('bolsa',15),'Hacienda del año',h('span.sp'),h('span.tag.'+(pre.bal>=0?'oro':'claret'),pre.bal>=0?'superávit':'déficit')),
      h('table.tabla',h('tbody',
        h('tr',h('td',{colspan:2,style:{color:'var(--bien)',fontFamily:'var(--ui)',fontSize:'.72rem',letterSpacing:'.12em',textTransform:'uppercase'}},'Ingresos')),
        pre.ing.map(l=>h('tr',h('td',l[0]),h('td',U.M(l[1])))),
        h('tr',h('td',{colspan:2,style:{color:'var(--mal)',fontFamily:'var(--ui)',fontSize:'.72rem',letterSpacing:'.12em',textTransform:'uppercase',paddingTop:'10px'}},'Gastos')),
        pre.gas.map(l=>h('tr',h('td',l[0]),h('td',U.M(l[1])))),
        h('tr.tot',h('td','Balance'),h('td',(pre.bal<0?'−':'+')+U.M(Math.abs(pre.bal)))))),
      h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'6px'}},'La lista civil es lo que el Estado paga a la Casa. El interés de la deuda es de '+U.fmt(pre.tasa*100,1)+' % anual.')));
    const ratio=r.de/Math.max(.5,r.ing||1);
    el.appendChild(h('div.card',h('h3',UI.ic('moneda',15),'Crédito del Estado'),
      h('div.grid2',h('div',h('div.sc.muted','Tesoro'),h('div.big',U.M(r.te))),h('div',h('div.sc.muted','Deuda'),h('div.big',{style:{color:ratio>3.5?'var(--mal)':'var(--marfil)'}},U.M(r.de)))),
      h('div.muted.ui',{style:{fontSize:'.84rem',margin:'6px 0'}},'La deuda equivale a '+U.fmt(ratio,1)+' años de ingresos. Pasados 2,5, los acreedores empiezan a apretar; si pierdes su confianza, el Estado quiebra.'),
      barra('Presión de los acreedores',r.ac,{col:r.ac>60?'var(--mal)':'var(--oro)'})));
    el.appendChild(h('div.card',h('h3',UI.ic('mapa',15),'El país'),
      barra('Economía',r.ec),barra('Progreso',r.pg),barra('Ejército',r.ej),barra('Prestigio',r.pt),
      barra('Afecto popular',Math.min(100,r.af*2.5),{txt:Math.round(r.af)}),
      barra('Presión social',r.pr,{col:r.pr>65?'var(--mal)':'var(--oro)'}),barra('Escándalo',r.es,{col:r.es>30?'var(--mal)':'var(--oro)'}),barra('Corrupción',r.co,{col:r.co>50?'var(--mal)':'var(--oro)'}),
      r.gu>0?h('div.chips',{style:{marginTop:'8px'}},h('span.chip.mal','En guerra: '+r.gu+' año'+(r.gu>1?'s':'')+' más')):null,
      r.col>0?h('div.kv',h('span','Colonias'),h('b',Math.round(r.col)+' %')):null,
      r.conc>0?h('div.kv',h('span','Concesiones cedidas'),h('b',Math.round(r.conc*100)+' % de la renta')):null));
  } else if(sub==='consejo'){
    el.appendChild(P.consejo(E));
  } else if(sub==='historia'){
    const ser=E.ser||[];
    const vista=UI.serVista||'cot';
    const claves = vista==='cot' ? [{k:'c',col:'#F3ECDA',w:2.6,area:true}] : vista==='socios' ? ['A','S','B','L','P'].map(k=>({k,col:UI.COLSOC[k],w:1.7})) : [{k:'pr',col:'#E5736A',w:1.8},{k:'ec',col:'#74C69A',w:1.8},{k:'pt',col:'#6AA3DC',w:1.4}];
    el.appendChild(h('div.card',h('h3',UI.ic('reloj',15),'La serie de la Casa'),
      h('div.seg',{style:{marginBottom:'8px'}},[['cot','Cotización'],['socios','Socios'],['pais','País']].map(s=>h('button'+(s[0]===vista?'.on':''),{onclick:()=>{ UI.serVista=s[0]; C.App.refrescar(); }},s[1]))),
      UI.lineas(ser,{claves,max:vista==='cot'?110:100,etiqueta:'Serie histórica'}),
      h('div.muted.ui',{style:{fontSize:'.78rem',marginTop:'6px'}},'Rayas doradas: reformas de régimen. Fondo granate: años de exilio.'),
      vista==='socios'?h('div.row.wrap',{style:{gap:'10px',marginTop:'6px'}},['A','S','B','L','P'].map(k=>h('span.chip',{style:{color:UI.COLSOC[k]}},D.EP.SOC[k].nom))):null));
    const n=ser.map(s=>({a:s.a,c:s.n,r:s.r,x:s.x}));
    el.appendChild(h('div.card',h('h3',UI.ic('palacio',15),'Patrimonio de la Casa'),UI.lineas(n,{claves:[{k:'c',col:'#D9B257',w:2.2,area:true}],min:0,max:Math.max(10,Math.ceil(Math.max(...n.map(x=>x.c),1)/10)*10),etiqueta:'Patrimonio neto'})));
  } else {
    const pot=D.EP.potenciasDisp(E.anio);
    el.appendChild(h('div.card',h('h3',UI.ic('bandera',15),'Las grandes potencias'),
      h('div.muted.ui',{style:{fontSize:'.84rem',marginBottom:'6px'}},E.rei.patron?'Tu protectora: '+(D.EP.POTENCIAS.find(p=>p.k===E.rei.patron)||{}).n+'.':'Hoy no tienes una potencia protectora.'),
      pot.map(p=>{ const rel=(E.pot[p.k]||{rel:30}).rel; return h('div',{style:{padding:'8px 0',borderBottom:'1px solid var(--linea)'}},h('div.row',h('b',{style:{fontFamily:'var(--disp)'}},p.n),E.rei.patron===p.k?h('span.tag.oro','protectora'):null,h('span.sp'),h('b.tn',Math.round(rel))),UI.meter(rel,{color:rel>60?'var(--bien)':rel>35?'var(--oro)':'var(--mal)'}),h('div.muted',{style:{fontSize:'.82rem',marginTop:'3px'}},p.d)); })));
    { const gr=UI.P.guerraReino?UI.P.guerraReino(E):null; if(gr) el.appendChild(gr); }
  }
  return el;
};

/* ═══════════════ LIBRO ═══════════════ */
P.libro = function(E){
  const el=h('div');
  const sub=UI.subLibro||'reinados';
  el.appendChild(h('div.sub',[['reinados','Reinados'],['cronica','Crónica'],['memoria','Memoria'],['partida','Partida']].map(s=>h('button'+(s[0]===sub?'.on':''),{onclick:()=>{ UI.subLibro=s[0]; C.App.refrescar(); }},s[1]))));
  if(sub==='reinados'){
    const rs=CO.reinados(E).slice().reverse();
    el.appendChild(h('div.card',h('h3',UI.ic('corona',15),'Los reinados de la Casa de '+E.meta.casa),
      rs.map(r=>h('div.reina',UI.retrato({id:r.id,sx:r.sx,ras:r.ras,mue:r.vivo?null:1},40,{edad:50,rol:r.vivo?'mon':null}),
        h('div.sp',h('b',r.n+' «'+r.apodo+'»'),h('div.muted.ui',{style:{fontSize:'.84rem'}},r.desde+'–'+(r.vivo?'hoy':r.hasta)+' · '+r.anios+' años'+(r.rest?' · restaurado':'')),r.motivo?h('div.muted',{style:{fontSize:'.84rem'}},r.motivo):null),
        r.coti?h('div',{style:{textAlign:'right'}},h('div.sc.muted','Cotiz.'),h('b.tn',r.coti)):null))));
  } else if(sub==='cronica'){
    const todo=!!UI.cronicaTodo;
    const l=(E.libro||[]).filter(x=>todo||x.i>=2).slice().reverse().slice(0,140);
    el.appendChild(h('div.card',h('h3',UI.ic('libro',15),'Crónica de la Casa',h('span.sp'),h('button.btn.ghost.sm',{onclick:()=>{ UI.cronicaTodo=!todo; C.App.refrescar(); }},todo?'Sólo lo importante':'Verlo todo')),
      l.length?l.map(x=>h('div.lib.i'+x.i,h('span.a',x.a),h('span',x.x))):h('div.muted','Aún no hay nada escrito.')));
  } else if(sub==='memoria' && P.memoria){
    el.appendChild(P.memoria(E));
  } else {
    const idx=G.lista();
    const rec=G.records();
    const sc=h('div.card',h('h3',UI.ic('disco',15),'Guardar y cargar'),
      h('div.muted.ui',{style:{fontSize:'.84rem',marginBottom:'8px'}},G.persistente?'La partida se guarda sola cada año en este dispositivo.':'Este navegador no deja guardar en el dispositivo: usa «Exportar» para conservar la partida.'));
    [1,2,3].forEach(n=>{
      const s=idx.find(x=>x.slot==='s'+n);
      sc.appendChild(h('div.row',{style:{padding:'6px 0',borderBottom:'1px solid var(--linea)'}},
        h('div.sp',h('b.ui','Ranura '+n),h('div.muted.ui',{style:{fontSize:'.8rem'}},s?('Casa de '+s.casa+' · '+s.anio+' · cot. '+s.cot):'vacía')),
        h('button.btn.sm.ghost',{onclick:()=>{ if(G.guardar(E,'s'+n)){ UI.toast('Guardada en la ranura '+n); C.App.refrescar(true); } else UI.toast('No se pudo guardar'); }},'Guardar'),
        s?h('button.btn.sm.ghost',{onclick:()=>UI.confirmar('Cargar partida','Se abandona la partida actual (se conserva el autoguardado hasta el siguiente cierre de año).',()=>C.App.cargar('s'+n),'Cargar')},'Cargar'):null));
    });
    el.appendChild(sc);
    el.appendChild(h('div.card',h('h3',UI.ic('subir',15),'Llevarse la partida'),
      h('div.row.wrap',{style:{gap:'8px'}},h('button.btn.sm.ghost',{onclick:()=>C.App.exportar()},UI.ic('bajar',15),'Exportar'),h('button.btn.sm.ghost',{onclick:()=>C.App.importar()},UI.ic('subir',15),'Importar')),
      h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'6px'}},'La partida se copia como texto: pégala en un archivo para guardarla o en otro dispositivo para seguir jugando.')));
    el.appendChild(h('div.card',h('h3',UI.ic('medalla',15),'Récords'),
      Object.keys(rec).filter(k=>k!=='partidas').length?Object.keys(rec).filter(k=>k!=='partidas').map(k=>h('div.kv',h('span',(rec[k].titulo||k)+' · Casa de '+rec[k].casa),h('b',rec[k].puntos+' pts'))):h('div.muted','Todavía no hay finales registrados.'),
      h('div.muted.ui',{style:{fontSize:'.8rem',marginTop:'6px'}},(rec.partidas||0)+' partidas terminadas')));
    el.appendChild(h('div.row',{style:{gap:'8px',marginBottom:'14px'}},
      h('button.btn.ghost.blk',{onclick:()=>UI.hoja(P.ayuda())},UI.ic('info',16),'Cómo se juega'),
      h('button.btn.claret.blk',{onclick:()=>UI.confirmar('Abandonar la partida','Volverás a la pantalla de inicio. La partida queda en el autoguardado.',()=>C.App.salir(),'Salir','claret')},'Salir')));
  }
  return el;
};

/* ═══════════════ FINAL ═══════════════ */
P.fin = function(E){
  const f=E.fin; if(!f) return h('div');
  const el=h('div.fade-in');
  const bien=['reinante','restaurada'].indexOf(f.tipo)>=0;
  el.appendChild(h('div.card'+(bien?'.papel':'.claret'),{style:{textAlign:'center',padding:'20px 16px'}},
    h('div.sc',{style:{color:bien?'var(--claret)':'var(--oro)'}},'Fin de la partida · '+f.anio),
    UI.escudo(E.meta.escudo,60),
    h('div.fin-t',f.titulo),
    h('div.txt',{style:{maxWidth:'30em',margin:'0 auto'}},h('p',{style:{fontStyle:'italic'}},f.texto))));
  el.appendChild(h('div.card',h('h3',UI.ic('medalla',15),'Puntuación',h('span.sp'),h('span.big.oro',{style:{fontSize:'1.6rem'}},f.puntos.total)),
    [['base','Final'],['poder','Poder conservado'],['patrimonio','Patrimonio'],['popularidad','Popularidad'],['cot','Cotización'],['hermanas','Casas caídas en el Almanaque'],['moral','Conciencia'],['familia','Familia viva'],['reformas','Reformas hechas a tiempo'],['planes','Planes de la Junta cumplidos']].filter(a=>f.puntos[a[0]]).map(a=>h('div.kv',h('span',a[1]),h('b',UI.sgn(f.puntos[a[0]],0))))));
  el.appendChild(h('div.card',h('h3',UI.ic('reloj',15),'La historia de la Casa'),UI.lineas(E.ser,{claves:[{k:'c',col:'#F3ECDA',w:2.4,area:true}],max:110}),
    h('div.txt',{style:{marginTop:'8px'}},(f.lineas||[]).map(l=>h('p',l)))));
  const lf=P.logrosFin?P.logrosFin(E):null; if(lf) el.appendChild(lf);
  const rs=CO.reinados(E);
  el.appendChild(h('div.card',h('h3',UI.ic('corona',15),'Reinados ('+rs.length+')'),rs.map(r=>h('div.kv',h('span',r.n+' «'+r.apodo+'»'),h('b',r.desde+'–'+r.hasta)))));
  el.appendChild(h('div.row',{style:{gap:'8px',margin:'6px 0 16px'}},
    h('button.btn.ghost.blk',{onclick:()=>{ UI.subLibro='cronica'; C.App.ir('libro'); }},'Leer la crónica'),
    h('button.btn.blk',{onclick:()=>C.App.salir(true)},'Nueva partida')));
  return el;
};
})();
