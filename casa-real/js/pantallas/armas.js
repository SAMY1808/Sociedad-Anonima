/* CASA REAL, S. A. — el Armorial: las armas de la Casa, su blasón, sus alianzas, sus aumentos y los símbolos del reino */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const HE=S.Heraldica, AC=S.Acciones, F=S.Familia;

const pl = (n,s,p)=> n+' '+(n===1?s:p);
const CORONAS = { cerrada:'Corona real cerrada', abierta:'Corona real abierta' };

function pieza(titulo,nodo,sub){
  return h('div',{style:{display:'flex',flexDirection:'column',alignItems:'center',gap:'4px',minWidth:'0'}},
    h('div',{style:{minHeight:'74px',display:'flex',alignItems:'center',justifyContent:'center'}},nodo),
    h('div.sc.muted',{style:{textAlign:'center'}},titulo),
    sub?h('div.muted.ui',{style:{fontSize:'.74rem',textAlign:'center',lineHeight:1.2}},sub):null);
}

P.armas = function(E){
  const A=HE.asegura(E), V=HE.vista(E), est=HE.ESTILOS[V.estilo];
  const reina=E.fase==='reinando';
  const el=h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic('escudo',24)),h('div.sp',h('small','Armorial de la Casa'),h('h2','Casa de '+E.meta.casa))));
  /* el escudo grande, con sus adornos */
  el.appendChild(h('div.card.papel',{style:{textAlign:'center',padding:'14px 10px'}},
    UI.armasCasa(E,210,{ornatos:true}),
    h('div',{style:{fontFamily:'var(--disp)',fontSize:'1.02rem',fontStyle:'italic',marginTop:'6px'}},'«'+E.casa.lema+'»'),
    h('div.chips',{style:{justifyContent:'center',marginTop:'8px'}},
      h('span.chip.neu',{title:est.d},'Estilo '+est.n.toLowerCase()),
      h('span.chip.neu',HE.FORMAS[V.forma]),
      V.corona?h('span.chip.neu',CORONAS[V.corona]):h('span.chip.mal','Sin corona: en el exilio'),
      A.cuarteles.length?h('span.chip.az',pl(A.cuarteles.length,'alianza','alianzas')):null,
      A.aum.length?h('span.chip.bien',pl(A.aum.length,'aumento','aumentos')):null)));
  el.appendChild(h('div.card',h('h3',UI.ic('pluma',15),'Blasón'),
    h('div.txt',h('p',{style:{fontStyle:'italic'}},HE.blasonCompleto(E))),
    h('div.muted.ui',{style:{fontSize:'.8rem'}},est.d)));
  /* alianzas, dinastía anterior y aumentos */
  if(A.cuarteles.length || A.previa || A.aum.length){
    const c=h('div.card',h('h3',UI.ic('anillo',15),'Lo que el escudo guarda'));
    if(A.previa) c.appendChild(h('div.row',{style:{gap:'10px',padding:'4px 0'}},UI.escudo(A.previa.seed,30),h('div.sp',h('b','Armas de la dinastía anterior'),h('div.muted.ui',{style:{fontSize:'.82rem'}},'Casa de '+A.previa.nom+'. Se conservan en un cuartel por respeto a lo reinado.'))));
    A.cuarteles.forEach(q=>c.appendChild(h('div.row',{style:{gap:'10px',padding:'4px 0'}},UI.escudo(q.seed,30),h('div.sp',h('b','Casa de '+q.nom),h('div.muted.ui',{style:{fontSize:'.82rem'}},'Alianza de '+q.anio+', escrita en el escudo.')))));
    A.aum.forEach(a=>c.appendChild(h('div.row',{style:{gap:'10px',padding:'4px 0'}},h('span',{style:{flex:'0 0 30px',display:'inline-flex',justifyContent:'center'}},UI.ic('medalla',20)),h('div.sp',h('b',a.n),h('div.muted.ui',{style:{fontSize:'.82rem'}},'Concedido en '+a.anio+'. '+(HE.AUM[a.k]?HE.AUM[a.k].d:''))))));
    el.appendChild(c);
  }
  /* los símbolos del reino */
  const mon=F.mon(E), rey=mon?{nombre:F.nombreCompleto(E,mon)}:null;
  const bandTxt = A.bandera==='nacional' ? 'Bandera nacional' : A.bandera==='mixta' ? 'Bandera con el escudo' : 'Enseña de la Casa';
  const monTxt = A.moneda ? ({efigie:'El perfil del Rey',escudo:'El escudo',alegoria:'La Patria'})[A.moneda.t] : 'El perfil del Rey';
  el.appendChild(h('div.card',h('h3',UI.ic('bandera',15),'Los símbolos del reino'),
    h('div',{style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px 10px',marginTop:'6px'}},
      pieza(bandTxt,UI.bandera(E,118,{luto:!reina})),
      pieza('Estandarte de la Casa',UI.bandera(E,118,{estandarte:true,luto:!reina})),
      pieza('Sello',UI.sello(E,84)),
      pieza('Moneda',UI.moneda(E,84,rey),monTxt))));
  /* la historia de las armas */
  if(A.hist.length) el.appendChild(h('div.card',h('h3',UI.ic('reloj',15),'La historia del escudo'),
    A.hist.slice(-8).reverse().map(x=>h('div.kv',h('span',{style:{fontSize:'.86rem'}},x.t),h('b.muted',{style:{fontSize:'.82rem'}},String(x.a))))));
  /* reformar */
  if(reina){
    const a=AC.lista(E).find(x=>x.id==='her_reforma');
    if(a) el.appendChild(h('div.card',h('h3',UI.ic('ajustes',15),'Reformar las armas'),
      h('div.muted.ui',{style:{fontSize:'.86rem'}},'Otro estilo, otra forma de escudo, otro lema. Cada cambio gusta a unos socios y desconcierta a otros, y sólo se puede repetir pasados unos años.'),
      h('button.btn.sm',{style:{marginTop:'10px'},disabled:!!a.dis,onclick:()=>UI.hoja(P.accion(E,a))},UI.ic('escudo',14),'Reformar las armas'),
      a.dis?h('div.muted.ui',{style:{fontSize:'.78rem',marginTop:'4px'}},a.dis):null));
  } else {
    el.appendChild(h('div.card',h('div.muted.ui',{style:{fontSize:'.86rem'}},'En el exilio las armas siguen siendo las de la Casa, pero ya sin corona ni adornos de reino. Si la Casa vuelve, las recobrará.')));
  }
  el.appendChild(h('button.btn.ghost.blk',{style:{marginTop:'8px'},onclick:()=>UI.cerrarHoja()},'Cerrar'));
  return el;
};
})();
