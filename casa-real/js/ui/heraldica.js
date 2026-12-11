/* CASA REAL, S. A. — heráldica y retratos procedurales (cada Casa tiene su escudo, cada persona su rostro) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI;
const h=UI.svg;

const METAL=['#E7C65C','#EFEBDD'];
const COLOR=['#B3202F','#1F4F9E','#1F7A4A','#2A2A2E','#6A2C7A','#B8561A'];
const DIV=['liso','partido','cortado','tronchado','cuartelado','jefe','palo','banda','cruz','aspa','faja','cheuron'];
const SHIELD='M12 20h76v50c0 22-17 34-38 42C29 104 12 92 12 70z';

function estrella(cx,cy,r,pts){
  const p=[]; for(let i=0;i<pts*2;i++){ const a=-Math.PI/2+i*Math.PI/pts, rr=i%2?r*.42:r; p.push((cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1)); }
  return 'M'+p.join('L')+'Z';
}
const CARGAS = [
  null,
  (g,c)=> g.appendChild(h('path',{d:'M-10 8l-1-11 5 4 6-9 6 9 5-4-1 11z M-10 10h22v3h-22z',fill:c,stroke:'#0003','stroke-width':.8})),
  (g,c)=> g.appendChild(h('path',{d:estrella(0,0,11,5),fill:c,stroke:'#0003','stroke-width':.8})),
  (g,c)=> { g.appendChild(h('path',{d:'M0-12C5-8 5-2 0 4C-5-2-5-8 0-12Z M-2 1C-9-3-14 2-10 6C-8 8-4 7-2 4Z M2 1C9-3 14 2 10 6C8 8 4 7 2 4Z M-6 6h12v3h-12z M-3 9L-5 13 M3 9L5 13',fill:c,stroke:'#0003','stroke-width':.8})); },
  (g,c)=> g.appendChild(h('path',{d:'M-8 11V-3h-2v-6h4v3h3v-3h4v3h3v-3h4v6h-2v14z M-2 11V5a3 3 0 016 0v6z',fill:c,'fill-rule':'evenodd',stroke:'#0003','stroke-width':.8})),
  (g,c)=> g.appendChild(h('path',{d:'M-3-12h6v8h8v6h-8v14h-6V2h-8v-6h8z',fill:c,stroke:'#0003','stroke-width':.8})),
  (g,c)=> g.appendChild(h('path',{d:'M4-11A11 11 0 104 11 8.5 8.5 0 114-11z',fill:c,stroke:'#0003','stroke-width':.8})),
  (g,c)=> { for(let i=0;i<8;i++){ const a=i*Math.PI/4; g.appendChild(h('path',{d:'M0 0L'+(Math.cos(a)*13).toFixed(1)+' '+(Math.sin(a)*13).toFixed(1),stroke:c,'stroke-width':2.4,'stroke-linecap':'round'})); } g.appendChild(h('circle',{r:6,fill:c,stroke:'#0003','stroke-width':.8})); },
  (g,c)=> { [[0,-8],[7.6,-2.5],[4.7,6.5],[-4.7,6.5],[-7.6,-2.5]].forEach(p=>g.appendChild(h('circle',{cx:p[0],cy:p[1],r:5,fill:c,stroke:'#0003','stroke-width':.7}))); g.appendChild(h('circle',{r:3.2,fill:'#0006'})); }
];

/* escudo de armas determinista a partir de una semilla */
UI.escudo = function(seed,size,opt){
  opt=opt||{};
  const rnd=U.mulberry((seed|0)+7);
  const pick=l=>l[Math.floor(rnd()*l.length)];
  const metalA=METAL[rnd()<.6?0:1], colA=pick(COLOR);
  const colB=pick(COLOR.filter(c=>c!==colA));
  const campo = rnd()<.5 ? colA : metalA;
  const otro  = campo===colA ? metalA : colA;
  const div=pick(DIV);
  const cargaIx=1+Math.floor(rnd()*(CARGAS.length-1));
  const cargaCol = (campo===metalA||otro===metalA) ? (campo===metalA?colA:metalA) : metalA;
  const uid='cl'+((seed>>>0)%99991)+'_'+Math.floor(Math.random()*1e5);
  const W=size||40;
  const svg=h('svg',{viewBox:'0 0 100 120',width:W,height:W*1.2,class:'escudo','aria-hidden':'true'});
  svg.appendChild(h('defs',null,h('clipPath',{id:uid},h('path',{d:SHIELD}))));
  const g=h('g',{'clip-path':'url(#'+uid+')'});
  g.appendChild(h('rect',{x:0,y:0,width:100,height:120,fill:campo}));
  const R=(x,y,w,hh)=>g.appendChild(h('rect',{x,y,width:w,height:hh,fill:otro}));
  const P=(d)=>g.appendChild(h('path',{d,fill:otro}));
  let cx=50,cy=64;
  switch(div){
    case 'partido': R(50,0,50,120); cx=31; break;
    case 'cortado': R(0,66,100,60); cy=46; break;
    case 'tronchado': P('M0 0L100 0L100 120Z'); cx=34; cy=84; break;
    case 'cuartelado': R(0,0,50,66); R(50,66,50,60); cx=50; cy=66; break;
    case 'jefe': R(0,0,100,44); cy=78; break;
    case 'palo': R(38,0,24,120); break;
    case 'banda': P('M0 20L0 44L100 112L100 88Z'); break;
    case 'cruz': R(40,0,20,120); R(0,52,100,20); break;
    case 'aspa': P('M0 12L12 0L100 100L88 120Z M88 0L100 12L12 120L0 108Z'); break;
    case 'faja': R(0,50,100,26); break;
    case 'cheuron': P('M0 96L50 50L100 96L100 114L50 68L0 114Z'); cy=40; break;
  }
  svg.appendChild(g);
  /* carga */
  const carga=CARGAS[cargaIx];
  if(carga && div!=='cuartelado' && div!=='aspa'){
    const cg=h('g',{transform:'translate('+cx+' '+cy+') scale(1.5)'});
    let col=cargaCol;
    if(div==='palo'||div==='banda'||div==='faja'||div==='cruz'||div==='cheuron') col=(otro===metalA)?colA:metalA;
    if(div==='partido'||div==='cortado') col=cargaCol;
    carga(cg,col); svg.appendChild(cg);
  }
  svg.appendChild(h('path',{d:SHIELD,fill:'none',stroke:'#D9B257','stroke-width':3.2,'stroke-linejoin':'round'}));
  /* corona de la Casa */
  if(opt.corona!==false){
    svg.appendChild(h('path',{d:'M26 17l-3-14 11 7 8-9 8 9 8-9 8 9 11-7-3 14z M26 19h48v3H26z',transform:'translate(0 0)',fill:'#D9B257',stroke:'#7a5f1f','stroke-width':1,'stroke-linejoin':'round'}));
  }
  return svg;
};
/* escudo de otra Casa del Almanaque */
UI.escudoDe = (texto,size)=> UI.escudo(U.hash(String(texto)),size);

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
