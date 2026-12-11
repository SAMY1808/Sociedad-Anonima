/* CASA REAL, S. A. — heráldica y retratos procedurales (cada Casa tiene su escudo, cada persona su rostro) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI;
const h=UI.svg;
const HE=()=>S.Heraldica;

const ORO='#D9B257', ORO2='#7a5f1f';
/* ── siluetas del escudo (caja 100×120; la línea de arriba, a la altura 20) ── */
const FORMAS = {
  iberico:     'M12 20h76v50c0 22-17 34-38 42C29 104 12 92 12 70z',
  ingles:      'M10 20h80v34c0 28-24 46-40 58C34 100 10 82 10 54z',
  gotico:      'M10 20h80v36c0 12-8 24-18 34-8 8-18 14-22 22-4-8-14-14-22-22C18 80 10 68 10 56z',
  ovalado:     'M50 18c24 0 40 14 40 40 0 28-16 44-40 54C26 102 10 86 10 58 10 32 26 18 50 18z',
  cuadrilongo: 'M12 20h76v70a14 14 0 0 1-14 14H26a14 14 0 0 1-14-14z',
  losange:     'M50 12L90 62L50 112L10 62z'
};
const TOPE = { iberico:20, ingles:20, gotico:20, ovalado:18, cuadrilongo:20, losange:12 };
const ESCUSON = 'M-15-18h30v21c0 11-8 17-15 20C-7 20-15 14-15 3z';

function estrella(cx,cy,r,pts){
  const p=[]; for(let i=0;i<pts*2;i++){ const a=-Math.PI/2+i*Math.PI/pts, rr=i%2?r*.42:r; p.push((cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1)); }
  return 'M'+p.join('L')+'Z';
}
const ST = (c,w)=>({fill:c,stroke:'#0004','stroke-width':w||.8,'stroke-linejoin':'round'});
/* ── las cargas: índice = HE().CARGAS ── */
const CARGAS = [
  null,
  (g,c)=> g.appendChild(h('path',{d:'M-10 8l-1-11 5 4 6-9 6 9 5-4-1 11z M-10 10h22v3h-22z',fill:c,stroke:'#0003','stroke-width':.8})),
  (g,c)=> g.appendChild(h('path',{d:estrella(0,0,11,5),fill:c,stroke:'#0003','stroke-width':.8})),
  (g,c)=> { g.appendChild(h('path',{d:'M0-12C5-8 5-2 0 4C-5-2-5-8 0-12Z M-2 1C-9-3-14 2-10 6C-8 8-4 7-2 4Z M2 1C9-3 14 2 10 6C8 8 4 7 2 4Z M-6 6h12v3h-12z M-3 9L-5 13 M3 9L5 13',fill:c,stroke:'#0003','stroke-width':.8})); },
  (g,c)=> g.appendChild(h('path',{d:'M-8 11V-3h-2v-6h4v3h3v-3h4v3h3v-3h4v6h-2v14z M-2 11V5a3 3 0 016 0v6z',fill:c,'fill-rule':'evenodd',stroke:'#0003','stroke-width':.8})),
  (g,c)=> g.appendChild(h('path',{d:'M-3-12h6v8h8v6h-8v14h-6V2h-8v-6h8z',fill:c,stroke:'#0003','stroke-width':.8})),
  (g,c)=> g.appendChild(h('path',{d:'M4-11A11 11 0 104 11 8.5 8.5 0 114-11z',fill:c,stroke:'#0003','stroke-width':.8})),
  (g,c)=> { for(let i=0;i<8;i++){ const a=i*Math.PI/4; g.appendChild(h('path',{d:'M0 0L'+(Math.cos(a)*13).toFixed(1)+' '+(Math.sin(a)*13).toFixed(1),stroke:c,'stroke-width':2.4,'stroke-linecap':'round'})); } g.appendChild(h('circle',{r:6,fill:c,stroke:'#0003','stroke-width':.8})); },
  (g,c)=> { [[0,-8],[7.6,-2.5],[4.7,6.5],[-4.7,6.5],[-7.6,-2.5]].forEach(p=>g.appendChild(h('circle',{cx:p[0],cy:p[1],r:5,fill:c,stroke:'#0003','stroke-width':.7}))); g.appendChild(h('circle',{r:3.2,fill:'#0006'})); },
  /* 9 · león rampante (mira a la izquierda): melena de volutas, cola en S con borla, garras */
  (g,c)=> { const OUT='#0005';
    /* cada pieza se dibuja dos veces: primero el borde, luego el relleno solo, para que las piezas se fundan sin rayas */
    const solido=arr=>{ arr.forEach(a=>g.appendChild(h(a[0],Object.assign({fill:c,stroke:OUT,'stroke-width':.8,'stroke-linejoin':'round'},a[1]))));
                        arr.forEach(a=>g.appendChild(h(a[0],Object.assign({},a[1],{fill:c,stroke:'none'})))); };
    const cola='M6 7C13 7 16 0 13-5C11-8 8-7 10-3';
    g.appendChild(h('path',{d:cola,fill:'none',stroke:OUT,'stroke-width':3.6,'stroke-linecap':'round'}));
    g.appendChild(h('path',{d:cola,fill:'none',stroke:c,'stroke-width':2.2,'stroke-linecap':'round'}));
    g.appendChild(h('path',{d:'M10-3C7-5 7-9 10-11C12-9 13-6 10-3Z',fill:c,stroke:OUT,'stroke-width':.8}));
    solido([['path',{d:'M3 8L0 16L5 17L8 11Z'}],['path',{d:'M6 8C9 9 12 11 14 15L10 16C8 13 6 12 4 11Z'}]]);
    solido([['path',{d:'M-8-2C-3-6 4-3 7 2C9 6 8 11 4 13L-1 12C-2 8-5 6-8 4Z'}]]);
    solido([['path',{d:'M-7-1C-10-3-13-5-16-4L-15-1C-13 0-10 1-7 3Z'}],['path',{d:'M-6 3C-8 6-9 9-11 11L-8 12C-6 9-4 6-2 4Z'}]]);
    const melena=[]; for(let i=0;i<9;i++){ const a=i*Math.PI*2/9; melena.push(['circle',{cx:(-6+Math.cos(a)*6.4).toFixed(1),cy:(-9+Math.sin(a)*6.4).toFixed(1),r:3.2}]); }
    melena.push(['circle',{cx:-6,cy:-9,r:6.6}]);
    solido(melena);
    solido([['ellipse',{cx:-9.5,cy:-9.5,rx:4.4,ry:4}],['path',{d:'M-14-10Q-14-13-11-13H-9V-7H-12Q-14-7-14-10Z'}],['circle',{cx:-5,cy:-15,r:1.9}]]);
    g.appendChild(h('circle',{cx:-9,cy:-10.6,r:.85,fill:'#000a'}));
    g.appendChild(h('path',{d:'M-14.3-9.2l2.6.4',stroke:'#000a','stroke-width':.7,fill:'none'}));
    g.appendChild(h('path',{d:'M-16-4l-1.6-.6M-15.8-2.4l-1.8.2M-8 12.2l-1.4.9M-10.5 12l-1 1M4.5 17.2l-.6 1.3M2.2 17.4l-.8 1.2',stroke:OUT,'stroke-width':.8,fill:'none','stroke-linecap':'round'})); },
  /* 10 · águila */
  (g,c)=> { const st=ST(c);
    g.appendChild(h('path',Object.assign({d:'M-3-5C-9-12-15-10-17-3C-18 1-16 4-14 6L-14 3L-11 7L-10 4L-7 8L-6 5L-3 8Z'},st)));
    g.appendChild(h('path',Object.assign({d:'M3-5C9-12 15-10 17-3C18 1 16 4 14 6L14 3L11 7L10 4L7 8L6 5L3 8Z'},st)));
    g.appendChild(h('path',Object.assign({d:'M0-9C4-9 5-4 5 2C5 6 3 9 0 12C-3 9-5 6-5 2C-5-4-4-9 0-9Z'},st)));
    g.appendChild(h('path',Object.assign({d:'M-4 10L-6 16L-2 14L0 17L2 14L6 16L4 10Z'},st)));
    g.appendChild(h('circle',Object.assign({cx:0,cy:-12,r:3.4},st)));
    g.appendChild(h('path',Object.assign({d:'M-2-13L-7-11L-2-10Z'},st)));
    g.appendChild(h('circle',{cx:1,cy:-13,r:.7,fill:'#000a'}));
    g.appendChild(h('path',{d:'M-4 9L-8 13M4 9L8 13M-8 13l-2 1M-8 13l1 2M8 13l2 1M8 13l-1 2',stroke:c,'stroke-width':1.4,fill:'none','stroke-linecap':'round'})); },
  /* 11 · llaves cruzadas */
  (g,c)=> { [-35,35].forEach(rot=>{
    const k=h('g',{transform:'rotate('+rot+')'});
    k.appendChild(h('circle',{cx:0,cy:-10,r:3.6,fill:'none',stroke:c,'stroke-width':2.2}));
    k.appendChild(h('path',{d:'M-1.2-6.4h2.4V13h-2.4z M1.2 8h5v2.4h-5z M1.2 12h4v2.4h-4z',fill:c,stroke:'#0004','stroke-width':.6}));
    g.appendChild(k); }); },
  /* 12 · ancla */
  (g,c)=> { const st=ST(c,.7);
    g.appendChild(h('circle',{cx:0,cy:-11,r:2.8,fill:'none',stroke:c,'stroke-width':1.8}));
    g.appendChild(h('path',Object.assign({d:'M-1.3-8h2.6v21h-2.6z'},st)));
    g.appendChild(h('path',Object.assign({d:'M-6-6h12v2.4h-12z'},st)));
    g.appendChild(h('path',Object.assign({d:'M-11 3C-9 11-4 14 0 14C4 14 9 11 11 3L8 5C6 9 3 11 0 11C-3 11-6 9-8 5Z'},st))); },
  /* 13 · espada */
  (g,c)=> { const st=ST(c,.7);
    g.appendChild(h('path',Object.assign({d:'M-1.9-13L0-16.5L1.9-13V6h-3.8z'},st)));
    g.appendChild(h('path',Object.assign({d:'M-7 6h14v3h-14z'},st)));
    g.appendChild(h('path',Object.assign({d:'M-1.3 9h2.6v6h-2.6z'},st)));
    g.appendChild(h('circle',Object.assign({cx:0,cy:16,r:2},st))); },
  /* 14 · encina */
  (g,c)=> { const st=ST(c,.7), cs=[[0,-7,8],[-7,0,6],[7,0,6],[-3.5,-1,6],[3.5,-1,6]];
    g.appendChild(h('path',Object.assign({d:'M-2.2 14h4.4l-.8-12h-2.8z'},st)));
    cs.forEach(a=>g.appendChild(h('circle',Object.assign({cx:a[0],cy:a[1],r:a[2]},st))));
    cs.forEach(a=>g.appendChild(h('circle',{cx:a[0],cy:a[1],r:a[2]-.5,fill:c}))); },
  /* 15 · montes */
  (g,c)=> { const st=ST(c,.7);
    g.appendChild(h('path',Object.assign({d:'M-14 12L-5-4L1 6L8-9L16 12Z'},st)));
    g.appendChild(h('path',{d:'M-5-4L-2 1L-5 .6L-7.5 2Z M8-9L11-3L8.6-3.8L6-2Z',fill:'#fffb',stroke:'none'})); },
  /* 16 · nao */
  (g,c)=> { const st=ST(c,.7);
    g.appendChild(h('path',Object.assign({d:'M-14 5H14L10 12H-10Z'},st)));
    g.appendChild(h('path',Object.assign({d:'M-.8-14h1.6V5h-1.6z'},st)));
    g.appendChild(h('path',Object.assign({d:'M1.5-13C10-10 11-3 10 3H1.5Z'},st)));
    g.appendChild(h('path',Object.assign({d:'M-1.5-11C-8-8-9-3-8 3H-1.5Z'},st)));
    g.appendChild(h('path',Object.assign({d:'M.8-14L7-12.5L.8-11Z'},st))); },
  /* 17 · gavilla de espigas */
  (g,c)=> { const st=ST(c,.6);
    [-9,-4.5,0,4.5,9].forEach(a=>{ const x2=a*1.3;
      g.appendChild(h('path',{d:'M0 14L'+x2+' -6',stroke:c,'stroke-width':1.3,fill:'none','stroke-linecap':'round'}));
      for(let k=0;k<4;k++) g.appendChild(h('ellipse',Object.assign({cx:x2,cy:-8-k*3-Math.abs(a)*.1,rx:1.7,ry:2.6},st))); });
    g.appendChild(h('path',Object.assign({d:'M-5 6h10v3h-10z'},st))); }
];

/* ── coronas por rango: se dibujan con su borde inferior sobre la línea de arriba del escudo (y = 20) ── */
function coronaDe(tipo){
  const g=h('g');
  const oro=(d,w)=>g.appendChild(h('path',{d,fill:ORO,stroke:ORO2,'stroke-width':w||1,'stroke-linejoin':'round'}));
  const perla=(x,y,r)=>g.appendChild(h('circle',{cx:x,cy:y,r:r||2.2,fill:'#F4EFE1',stroke:ORO2,'stroke-width':.7}));
  const aro='M28 22v-6h44v6z';
  switch(tipo){
    case 'cerrada':
      [['M27 11C27-5 40-9 50-9C60-9 73-5 73 11',ORO2,4,],['M27 11C27-5 40-9 50-9C60-9 73-5 73 11',ORO,2.4],['M37 11C37 0 44-4 50-4C56-4 63 0 63 11',ORO2,3],['M37 11C37 0 44-4 50-4C56-4 63 0 63 11',ORO,1.6]]
        .forEach(a=>g.appendChild(h('path',{d:a[0],fill:'none',stroke:a[1],'stroke-width':a[2],'stroke-linecap':'round'})));
      g.appendChild(h('circle',{cx:50,cy:-11,r:3,fill:ORO,stroke:ORO2,'stroke-width':.9}));
      g.appendChild(h('path',{d:'M50-14v-5M47.5-17h5',stroke:ORO2,'stroke-width':1.6,'stroke-linecap':'round'}));
      oro('M26 17l-3-8 11 4 8-6 8 6 8-6 8 6 11-4-3 8z M26 19h48v3H26z');
      break;
    case 'duque':    oro(aro); [30,40,50,60,70].forEach(x=>oro('M'+x+' 16l-3.4-6 3.4-6 3.4 6z',.8)); break;
    case 'marques':  oro(aro); [32,50,68].forEach(x=>oro('M'+x+' 16l-3.4-6 3.4-6 3.4 6z',.8));
                     [41,59].forEach(x=>{ g.appendChild(h('path',{d:'M'+x+' 16v-4',stroke:ORO2,'stroke-width':1})); perla(x,10.5,2.2); }); break;
    case 'conde':    oro(aro); [30,40,50,60,70].forEach(x=>{ g.appendChild(h('path',{d:'M'+x+' 16v-5',stroke:ORO2,'stroke-width':1})); perla(x,9,2.5); }); break;
    case 'vizconde': oro(aro); [31,37.5,44,50,56,62.5,69].forEach(x=>perla(x,13.4,2.1)); break;
    case 'baron':    oro(aro);
                     g.appendChild(h('path',{d:'M29 21L45 15M45 21L61 15M61 21L71 17M29 15L45 21M45 15L61 21M61 15L71 19',stroke:'#F4EFE1','stroke-width':2.2,'stroke-linecap':'round'})); break;
    default:         oro('M26 17l-3-14 11 7 8-9 8 9 8-9 8 9 11-7-3 14z M26 19h48v3H26z');
  }
  return g;
}
UI.coronaRango = coronaDe;

/* ── el campo y su partición, dibujados en la caja de 100×120 ── */
function campo(g,A){
  const cA=A.campo.c, cO=A.otro.c;
  g.appendChild(h('rect',{x:-2,y:-2,width:104,height:124,fill:cA}));
  const R=(x,y,w,hh)=>g.appendChild(h('rect',{x,y,width:w,height:hh,fill:cO}));
  const P=d=>g.appendChild(h('path',{d,fill:cO}));
  switch(A.div){
    case 'partido':    R(50,-2,52,124); break;
    case 'cortado':    R(-2,66,104,60); break;
    case 'tronchado':  P('M0 0L100 0L100 120Z'); break;
    case 'cuartelado': R(-2,-2,52,68); R(50,66,52,60); break;
    case 'jefe':       R(-2,-2,104,46); break;
    case 'palo':       R(38,-2,24,124); break;
    case 'banda':      P('M0 20L0 44L100 112L100 88Z'); break;
    case 'cruz':       R(40,-2,20,124); R(-2,52,104,20); break;
    case 'aspa':       P('M0 12L12 0L100 100L88 120Z M88 0L100 12L12 120L0 108Z'); break;
    case 'faja':       R(-2,50,104,26); break;
    case 'cheuron':    P('M0 96L50 50L100 96L100 114L50 68L0 114Z'); break;
    case 'fajado':     for(let i=1;i<6;i+=2) R(-2,i*20,104,20); break;
    case 'palado':     for(let i=1;i<6;i+=2) R(i*100/6,-2,100/6+.3,124); break;
    case 'ajedrezado': for(let i=0;i<5;i++) for(let j=0;j<6;j++) if((i+j)%2) R(i*20,j*20,20,20); break;
    case 'losanjado':  for(let i=-2;i<=10;i+=2) for(let j=-2;j<=8;j+=2) P('M'+(12*i)+' '+(15*j-15)+'l12 15l-12 15l-12-15z'); break;
    case 'terciado':   R(33,-2,34,124); break;
    case 'gironado':   for(let k=1;k<8;k+=2){ const a1=k*Math.PI/4, a2=(k+1)*Math.PI/4, r=140;
                         P('M50 66L'+(50+Math.cos(a1)*r).toFixed(1)+' '+(66+Math.sin(a1)*r).toFixed(1)+'L'+(50+Math.cos(a2)*r).toFixed(1)+' '+(66+Math.sin(a2)*r).toFixed(1)+'Z'); } break;
    case 'campana':    R(-2,84,104,40); break;
    case 'pila':       P('M18 -2H82L50 118Z'); break;
  }
}
const SEMBRADO_POS = [[24,34],[50,34],[76,34],[37,55],[63,55],[24,76],[50,76],[76,76],[37,97],[63,97]];
const nf = x=> (Math.round(x*10)/10).toString();
let UIDN=0;
/* unas armas dentro de una región rectangular de la caja del escudo */
function arma(parent,A,x,y,w,hh){
  const sx=w/100, sy=hh/120, su=Math.min(sx,sy);
  const id='hk'+(++UIDN)+'_'+Math.floor(Math.random()*1e5);
  parent.appendChild(h('defs',null,h('clipPath',{id},h('rect',{x,y,width:w,height:hh}))));
  const g=h('g',{'clip-path':'url(#'+id+')'});
  const f=h('g',{transform:'translate('+nf(x)+' '+nf(y)+') scale('+sx.toFixed(4)+' '+sy.toFixed(4)+')'});
  campo(f,A); g.appendChild(f);
  const M=(px,py)=>'translate('+nf(x+px*sx)+' '+nf(y+py*sy)+')';
  const He=HE();
  if(A.sem && CARGAS[A.sem]) SEMBRADO_POS.forEach(p=>{ const cg=h('g',{transform:M(p[0],p[1])+' scale('+(.42*su).toFixed(3)+')'}); CARGAS[A.sem](cg,A.otro.c); g.appendChild(cg); });
  if(A.ix && CARGAS[A.ix]){
    if(A.esc){
      const eg=h('g',{transform:M(50,64)+' scale('+(1.15*su).toFixed(3)+')'});
      eg.appendChild(h('path',{d:ESCUSON,fill:A.escCampo.c,stroke:'#0008','stroke-width':1.4}));
      const cg=h('g',{transform:'translate(0 1) scale(.78)'}); CARGAS[A.ix](cg,A.col.c); eg.appendChild(cg); g.appendChild(eg);
    } else if(A.n===3){
      [[30,46],[70,46],[50,86]].forEach(p=>{ const cg=h('g',{transform:M(p[0],p[1])+' scale('+(1.0*su).toFixed(3)+')'}); CARGAS[A.ix](cg,A.col.c); g.appendChild(cg); });
    } else if(A.n===4){
      [[20,28],[80,28],[20,96],[80,96]].forEach(p=>{ const cg=h('g',{transform:M(p[0],p[1])+' scale('+((A.k||.85)*su).toFixed(3)+')'}); CARGAS[A.ix](cg,A.col.c); g.appendChild(cg); });
    } else {
      const cg=h('g',{transform:M(A.cx,A.cy)+' scale('+((A.k||1.5)*su).toFixed(3)+')'}); CARGAS[A.ix](cg,A.col.c); g.appendChild(cg);
    }
  }
  parent.appendChild(g);
}
/* el cuerpo del escudo: las armas de la Casa solas, partidas con una alianza o cuarteladas con dos o tres */
function cuerpo(g,A,o){
  const He=HE(), ex=[];
  if(o.previa!=null) ex.push(He.armas(o.previa));
  (o.cuarteles||[]).forEach(s=>ex.push(He.armas(s)));
  const raya=(d)=>g.appendChild(h('path',{d,stroke:'#0007','stroke-width':1.4,fill:'none'}));
  if(!ex.length){ arma(g,A,0,0,100,120); return; }
  if(ex.length===1){ arma(g,A,0,0,50,120); arma(g,ex[0],50,0,50,120); raya('M50 0V120'); return; }
  arma(g,A,0,0,50,66); arma(g,ex[0],50,0,50,66); arma(g,ex[1],0,66,50,54); arma(g,A,50,66,50,54);
  raya('M50 0V120M0 66H100');
  if(ex[2]){
    const id='ek'+(++UIDN)+'_'+Math.floor(Math.random()*1e5);
    const eg=h('g',{transform:'translate(50 64) scale(1.05)'});
    eg.appendChild(h('defs',null,h('clipPath',{id},h('path',{d:ESCUSON}))));
    const ig=h('g',{'clip-path':'url(#'+id+')'}); arma(ig,ex[2],-15,-18,30,41); eg.appendChild(ig);
    eg.appendChild(h('path',{d:ESCUSON,fill:'none',stroke:'#0009','stroke-width':1.3}));
    g.appendChild(eg);
  }
}

/* ── adornos exteriores (sólo en las armas grandes) ── */
function manto(svg){
  const g=h('g');
  g.appendChild(h('path',{d:'M-18 128C-24 70-8 12 50-10C108 12 124 70 118 128Z',fill:'#7E1F2F',stroke:ORO2,'stroke-width':1}));
  g.appendChild(h('path',{d:'M-8 128C-12 74 2 22 50 2C98 22 112 74 108 128Z',fill:'#EFEBDD',stroke:'none'}));
  g.appendChild(h('path',{d:'M-2 128C-4 78 8 30 50 12C92 30 104 78 102 128Z',fill:'#8E2B3A',stroke:'none'}));
  for(let i=0;i<9;i++){ const t=i/8, x=-6+t*112, y=118-Math.sin(t*Math.PI)*64; g.appendChild(h('path',{d:'M'+nf(x)+' '+nf(y)+'l1.4 4 1.4-4z',fill:'#222',opacity:.7,transform:'translate('+(t<.5?-1:1)*1.5+' 0)'})); }
  svg.appendChild(g);
}
function soportes(svg,tipo){
  const L=tipo==='aguilas'?CARGAS[10]:CARGAS[9], esc=tipo==='aguilas'?1.5:1.6;
  [['translate(-14 84) scale(-'+esc+' '+esc+')'],['translate(114 84) scale('+esc+' '+esc+')']].forEach(t=>{
    const g=h('g',{transform:t[0]}); L(g,ORO); svg.appendChild(g);
  });
}
function lemaCinta(svg,texto){
  const id='lm'+(++UIDN)+'_'+Math.floor(Math.random()*1e5);
  const tx=String(texto||'').toUpperCase().slice(0,34), fs=Math.min(8.6, 118/(tx.length*.66+1));
  svg.appendChild(h('defs',null,h('path',{id,d:'M-14 139Q50 155 114 139'})));
  svg.appendChild(h('path',{d:'M-24 127Q50 145 124 127L131 142Q50 160 -31 142Z',fill:'#EFE3B8',stroke:ORO2,'stroke-width':1}));
  const t=h('text',{'font-size':fs.toFixed(2),'font-family':'Georgia,serif','font-weight':700,'text-anchor':'middle',fill:'#3b2c0a','letter-spacing':.4},h('textPath',{href:'#'+id,startOffset:'50%'},tx));
  svg.appendChild(t);
}

/* ── el escudo de armas: determinista a partir de una semilla ──
   opt: forma (iberico|ingles|gotico|ovalado|cuadrilongo|losange), corona (false | 'abierta' | 'cerrada' | duque|marques|conde|vizconde|baron),
        cuarteles [semillas], previa (semilla), aum (índice de carga del cantón), brisura ('lambel'), luto, ornatos, manto, soportes, lema */
UI.escudo = function(seed,size,opt){
  opt=opt||{};
  const A=HE().armas(seed);
  const forma=FORMAS[opt.forma]?opt.forma:'iberico', SH=FORMAS[forma];
  const orn=!!opt.ornatos, W=size||40;
  const cor = opt.corona===false ? null : (typeof opt.corona==='string' ? opt.corona : 'abierta');
  /* la corona cerrada sobresale más: se amplía la caja por arriba y el escudo se encoge para conservar la altura exterior */
  const alta = !orn && cor==='cerrada';
  const svg=h('svg',{viewBox:orn?'-46 -34 192 196':(alta?'0 -22 100 142':'0 0 100 120'),width:orn?W:(alta?W*1.2*100/142:W),height:orn?W*196/192:W*1.2,class:'escudo'+(orn?' ornato':''),'aria-hidden':'true'});
  if(opt.luto) svg.setAttribute('style','filter:saturate(.55) brightness(.92)');
  if(orn && opt.manto) manto(svg);
  if(orn && opt.soportes) soportes(svg,opt.soportes);
  if(orn && opt.lema) lemaCinta(svg,opt.lema);
  const uid='cl'+((seed>>>0)%99991)+'_'+Math.floor(Math.random()*1e5);
  svg.appendChild(h('defs',null,h('clipPath',{id:uid},h('path',{d:SH}))));
  const g=h('g',{'clip-path':'url(#'+uid+')'});
  cuerpo(g,A,opt);
  if(A.bord && !(opt.cuarteles&&opt.cuarteles.length) && opt.previa==null) g.appendChild(h('path',{d:SH,fill:'none',stroke:A.bord.c,'stroke-width':13}));
  if(opt.aum){
    const ce=HE().armas(seed), cg=h('g');
    cg.appendChild(h('rect',{x:8,y:TOPE[forma]-2,width:38,height:36,fill:ce.colB.c,stroke:'#0008','stroke-width':1.2}));
    const ci=h('g',{transform:'translate(27 '+(TOPE[forma]+16)+') scale(.9)'}); if(CARGAS[opt.aum]) CARGAS[opt.aum](ci,ce.metalA.c); cg.appendChild(ci);
    g.appendChild(cg);
  }
  if(opt.brisura==='lambel'){
    const lg=h('g',{fill:'#C0392B',stroke:'#0007','stroke-width':.8,'stroke-linejoin':'round'});
    lg.appendChild(h('path',{d:'M8 '+(TOPE[forma]+14)+'h84v5H8z'}));
    [26,50,74].forEach(x=>lg.appendChild(h('path',{d:'M'+(x-5)+' '+(TOPE[forma]+19)+'h10l-5 12z'})));
    g.appendChild(lg);
  }
  svg.appendChild(g);
  svg.appendChild(h('path',{d:SH,fill:'none',stroke:opt.luto?'#8a8a92':ORO,'stroke-width':3.2,'stroke-linejoin':'round'}));
  /* corona */
  if(cor){
    const cgp=coronaDe(cor), dy=TOPE[forma]-20;
    if(dy) cgp.setAttribute('transform','translate(0 '+dy+')');
    svg.appendChild(cgp);
  }
  return svg;
};
/* escudo de otra Casa del Almanaque */
UI.escudoDe = (texto,size,opt)=> UI.escudo(U.hash(String(texto)),size,opt);
/* las armas de la Casa de la partida, con todo lo que han ido sumando */
UI.armasCasa = function(E,size,opt){
  opt=opt||{};
  const He=S.Heraldica;
  if(!He) return UI.escudo(E.meta.escudo,size,opt);
  const V=He.vista(E);
  const o={forma:V.forma, cuarteles:V.cuarteles, previa:V.previa, aum:V.aum, luto:V.luto, corona:V.corona||false};
  if(opt.ornatos){ const O=He.ornatos(E); o.ornatos=true; o.manto=O.manto&&!V.luto; o.soportes=(O.soportes&&!V.luto)?He.soportes(E):null; o.lema=O.lema?E.casa.lema:null; }
  Object.keys(opt).forEach(k=>{ if(k!=='ornatos') o[k]=opt[k]; });
  return UI.escudo(V.seed,size,o);
};

/* ── los símbolos del reino: bandera, estandarte, sello y moneda, con los colores de las armas ── */
UI.bandera = function(E,size,opt){
  opt=opt||{};
  const He=HE(), V=He.vista(E), A=He.armas(V.seed);
  const c1=A.campo.c, c2=A.otro.c, c3=A.colB.c;
  const dec=HE().asegura(E).bandera;                       // lo que decidió el Parlamento: null/'real' (la enseña de la Casa), 'nacional' o 'mixta'
  const tipo = dec==='nacional' ? 2 : dec==='mixta' ? 6 : (V.seed>>>0)%5;
  const W=size||96;
  const svg=h('svg',{viewBox:'0 0 150 100',width:W,height:W*100/150,class:'bandera','aria-hidden':'true'});
  const R=(x,y,w,hh,f)=>svg.appendChild(h('rect',{x,y,width:w,height:hh,fill:f}));
  let ex=54, ey=25, es=42;
  if(opt.estandarte){
    R(0,0,150,100,c1);
    svg.appendChild(h('rect',{x:6,y:6,width:138,height:88,fill:'none',stroke:c2,'stroke-width':3}));
    es=58; ex=46; ey=21;
  } else switch(tipo){
    case 0: R(0,0,150,50,c1); R(0,50,150,50,c2); break;
    case 1: R(0,0,150,100,c1); R(0,25,150,50,c2); ex=24; break;
    case 2: R(0,0,50,100,c1); R(50,0,50,100,c2); R(100,0,50,100,c3); if(dec==='nacional') es=0; else es=38; ex=56; ey=30; break;
    case 3: R(0,0,150,100,c1); R(0,40,150,20,c2); R(40,0,20,100,c2); es=0; break;
    case 6: R(0,0,150,34,c1); R(0,34,150,33,c2); R(0,67,150,33,c3); ex=54; ey=30; es=40; break;
    default: R(0,0,150,100,c2); R(0,0,66,52,c1); ex=22; ey=5; es=34;
  }
  if(es){
    const em=UI.escudo(V.seed,es,{forma:V.forma,corona:V.corona||false,cuarteles:[]});
    em.setAttribute('x',ex); em.setAttribute('y',ey);
    svg.appendChild(em);
  }
  svg.appendChild(h('rect',{x:.75,y:.75,width:148.5,height:98.5,fill:'none',stroke:'#0006','stroke-width':1.5}));
  if(opt.luto) svg.setAttribute('style','filter:saturate(.5) brightness(.9)');
  return svg;
};
UI.sello = function(E,size){
  const He=HE(), V=He.vista(E);
  const W=size||110, id='sl'+(++UIDN)+'_'+Math.floor(Math.random()*1e5);
  const svg=h('svg',{viewBox:'0 0 120 120',width:W,height:W,class:'sello','aria-hidden':'true'});
  svg.appendChild(h('defs',null,h('path',{id,d:'M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0'})));
  svg.appendChild(h('circle',{cx:60,cy:60,r:57,fill:'#8c2433',stroke:'#5b1520','stroke-width':2.5}));
  svg.appendChild(h('circle',{cx:60,cy:60,r:53,fill:'none',stroke:'#c0586a','stroke-width':1.1}));
  svg.appendChild(h('circle',{cx:60,cy:60,r:36,fill:'#7a1e2c',stroke:'#c0586a','stroke-width':1}));
  const txt='CASA DE '+String(E.meta.casa||'').toUpperCase().slice(0,18)+' · MDCCCXV';
  svg.appendChild(h('text',{'font-size':8.2,'font-family':'Georgia,serif','font-weight':700,'text-anchor':'middle',fill:'#f3d9de','letter-spacing':.6},h('textPath',{href:'#'+id,startOffset:'25%'},txt)));
  const em=UI.escudo(V.seed,34,{forma:V.forma,corona:V.corona||false});
  em.setAttribute('x',43); em.setAttribute('y',37);
  svg.appendChild(em);
  return svg;
};
UI.moneda = function(E,size,rey){
  const W=size||110, id='mn'+(++UIDN)+'_'+Math.floor(Math.random()*1e5), gid='mg'+UIDN;
  const svg=h('svg',{viewBox:'0 0 120 120',width:W,height:W,class:'moneda','aria-hidden':'true'});
  svg.appendChild(h('defs',null,
    h('path',{id,d:'M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0'}),
    h('radialGradient',{id:gid,cx:'40%',cy:'35%',r:'75%'},h('stop',{offset:'0','stop-color':'#F6E29A'}),h('stop',{offset:'1','stop-color':'#B98A25'}))));
  svg.appendChild(h('circle',{cx:60,cy:60,r:57,fill:'url(#'+gid+')',stroke:'#7d5d14','stroke-width':2}));
  svg.appendChild(h('circle',{cx:60,cy:60,r:53,fill:'none',stroke:'#8a6a1d','stroke-width':1.6,'stroke-dasharray':'1.6 2.6'}));
  svg.appendChild(h('circle',{cx:60,cy:60,r:37,fill:'none',stroke:'#9a7620','stroke-width':.9}));
  const tipoM=(HE().asegura(E).moneda||{}).t||'efigie';
  const f=h('g',{fill:'#9a7620',stroke:'#6e5214','stroke-width':1,'stroke-linejoin':'round'});
  if(tipoM==='escudo'){
    const em=UI.escudo(HE().vista(E).seed,52,{forma:HE().vista(E).forma,corona:HE().vista(E).corona||false});
    em.setAttribute('x',34); em.setAttribute('y',30); svg.appendChild(em);
  } else if(tipoM==='alegoria'){
    for(let i=0;i<9;i++){ const a=Math.PI+i*Math.PI/8; f.appendChild(h('path',{d:'M60 82L'+(60+Math.cos(a)*30).toFixed(1)+' '+(82+Math.sin(a)*30).toFixed(1),stroke:'#9a7620','stroke-width':2.2,'stroke-linecap':'round',fill:'none'})); }
    f.appendChild(h('path',{d:'M44 82a16 16 0 0 1 32 0z'}));
    f.appendChild(h('path',{d:'M50 94C50 86 53 80 60 78C67 80 70 86 70 94Z M60 78C56 70 58 62 62 58C65 64 64 72 60 78Z',fill:'#b88e2c'}));
    svg.appendChild(f);
  } else {
    f.appendChild(h('path',{d:'M40 94C40 84 44 78 50 74C46 70 45 64 46 58C42 56 41 52 43 48C42 40 48 31 58 29C68 27 77 33 78 43L83 51L79 54L80 59L77 61L78 65C77 71 71 75 67 77L69 94Z'}));
    f.appendChild(h('path',{d:'M50 38l-2-8 6 3 4-6 4 6 6-3-2 8z',fill:'#b88e2c'}));
    svg.appendChild(f);
  }
  const nom=(rey&&rey.nombre)||'';
  svg.appendChild(h('text',{'font-size':7.6,'font-family':'Georgia,serif','font-weight':700,'text-anchor':'middle',fill:'#5b4410','letter-spacing':.5},h('textPath',{href:'#'+id,startOffset:'25%'},String(nom).toUpperCase().slice(0,30))));
  return svg;
};

/* retrato esquemático (busto) */
UI.retrato = function(p,size,o){
  o=o||{};
  const rnd=U.mulberry((p.id*7919+101)|0);
  const pickR=l=>l[Math.floor(rnd()*l.length)];
  const edad=o.edad!=null?o.edad:30;
  const vivo=p.mue==null;
  const piel=pickR(['#E8C7A2','#DDB28A','#F0D3B3','#D3A57C']);
  let pelo=pickR(['#2B1B12','#5A3A22','#A8793A','#1E1E1E','#8B3A1E','#3A2A1C']);
  if(edad>64) pelo='#D3CFC4'; else if(edad>50 && rnd()<.5) pelo='#9B978C';
  const ropa = o.rol==='mon' ? '#8E2B3A' : o.rol==='cons' ? '#3B4F8F' : (p.sx==='F'?'#6b3a6e':'#2f5b57');
  const bgc = vivo ? (o.rol==='mon' ? '#3a2d12' : '#18223c') : '#222';
  const k = edad<14 ? .78 : edad<20 ? .9 : 1;
  const W=size||56;
  const svg=h('svg',{viewBox:'0 0 60 60',width:W,height:W,class:'retrato','aria-hidden':'true'});
  svg.appendChild(h('circle',{cx:30,cy:30,r:29,fill:bgc,stroke:vivo?(o.rol==='mon'?'#D9B257':'#3C4975'):'#555','stroke-width':1.6}));
  const g=h('g',{transform:'translate(30 58) scale('+k+') translate(-30 -58)'});
  g.appendChild(h('path',{d:'M9 60c1-12 8-17 21-17s20 5 21 17z',fill:ropa}));
  g.appendChild(h('path',{d:'M26 41h8v6l-4 3-4-3z',fill:piel}));
  if(p.sx==='F' && edad>=16) g.appendChild(h('path',{d:'M16 28c-2-14 6-19 14-19s16 5 14 19c0 8 2 12 3 16-5 0-6-4-6-8H19c0 4-1 8-6 8 1-4 3-8 3-16z',fill:pelo}));
  g.appendChild(h('ellipse',{cx:30,cy:28,rx:9.4,ry:11.4,fill:piel}));
  if(p.sx==='M'||edad<16) g.appendChild(h('path',{d:'M20.5 26c-1-9 4-12.5 9.5-12.5S40.500 17 39.500 26c-1-4-3-6-9.500-6s-8.500 2-9.500 6z',fill:pelo}));
  else g.appendChild(h('path',{d:'M20.500 25c0-8 4-11 9.500-11s9.500 3 9.500 11c-3-3-5-5-9.500-5s-6.500 2-9.500 5z',fill:pelo}));
  if(p.sx==='M' && edad>=24 && (p.ras||[]).some(r=>r==='soldado'||r==='firme'||r==='testarudo')) g.appendChild(h('path',{d:'M23 33c2 4 12 4 14 0-1 6-13 6-14 0z',fill:pelo,opacity:.9}));
  g.appendChild(h('circle',{cx:26.300,cy:28,r:1,fill:'#2a2018'}));
  g.appendChild(h('circle',{cx:33.700,cy:28,r:1,fill:'#2a2018'}));
  svg.appendChild(g);
  if(o.rol==='mon') svg.appendChild(h('path',{d:'M19 14l-1.500-8 6 4 3.500-6 3.500 6 6-4L35.500 14z',fill:'#D9B257',stroke:'#7a5f1f','stroke-width':.8,'stroke-linejoin':'round'}));
  else if(o.rol==='her') svg.appendChild(h('path',{d:'M22 12l2-4 3 3 3-5 3 5 3-3 2 4z',fill:'#C9B06A',stroke:'#6f5a22','stroke-width':.7}));
  if(!vivo) svg.appendChild(h('path',{d:'M8 8L52 52M52 8L8 52',stroke:'#0000',fill:'none'}));
  return svg;
};

/* corona grande para pantallas de título */
UI.coronaHero = function(size){
  const W=size||150;
  const svg=h('svg',{viewBox:'0 0 120 90',width:W,height:W*.75,class:'corona-hero','aria-hidden':'true'});
  svg.appendChild(h('defs',null,h('linearGradient',{id:'oroG',x1:0,y1:0,x2:0,y2:1},h('stop',{offset:'0','stop-color':'#F2D98A'}),h('stop',{offset:'1','stop-color':'#B58A2B'}))));
  svg.appendChild(h('path',{d:'M14 70L6 26l26 20L60 8l28 38 26-20-8 44z',fill:'url(#oroG)',stroke:'#6e5420','stroke-width':2,'stroke-linejoin':'round'}));
  svg.appendChild(h('path',{d:'M14 70h92v12H14z',fill:'#8E2B3A',stroke:'#4d1019','stroke-width':2}));
  [[6,24],[60,6],[114,24]].forEach(c=>svg.appendChild(h('circle',{cx:c[0],cy:c[1],r:5,fill:'#F2D98A',stroke:'#6e5420','stroke-width':1.5})));
  [[34,76],[60,76],[86,76]].forEach(c=>svg.appendChild(h('circle',{cx:c[0],cy:c[1],r:3.200,fill:'#F2D98A',stroke:'#4d1019','stroke-width':1})));
  svg.appendChild(h('path',{d:'M32 62l-5-12 10 8 9-18 9 18 9-18 9 18 10-8-5 12',fill:'none',stroke:'#7a5f1f','stroke-width':1.500,'stroke-linejoin':'round',opacity:.7}));
  return svg;
};
})();
