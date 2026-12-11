/* CASA REAL, S. A. — gráficos: radar de los cinco socios, series históricas, anillo de cotización y árbol genealógico */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI;
const h=UI.svg, K=['A','S','B','L','P'];
const COL={A:'#A58AD8',S:'#D96A5B',B:'#D9B257',L:'#6AA3DC',P:'#E89868'};
UI.COLSOC=COL;

/* ── radar: lo que tienes (oro) frente a lo que exige la época (trazo claro) ── */
UI.radar = function(o){
  const W=o.size||300, cx=W/2, cy=W/2+4, R=W*.34;
  const svg=h('svg',{viewBox:'0 0 '+W+' '+W,width:'100%',style:'max-width:'+W+'px;display:block;margin:0 auto',role:'img','aria-label':'Radar de los cinco socios'});
  const ang=i=>-Math.PI/2+i*2*Math.PI/5;
  const pt=(i,v,r)=>[cx+Math.cos(ang(i))*(r||R)*v/100, cy+Math.sin(ang(i))*(r||R)*v/100];
  const poly=(vals)=>vals.map((v,i)=>pt(i,Math.max(2,v)).map(n=>n.toFixed(1)).join(',')).join(' ');
  [25,50,75,100].forEach(g=>{ svg.appendChild(h('polygon',{points:poly([g,g,g,g,g]),fill:'none',stroke:'#2A3558','stroke-width':g===100?1.4:1})); });
  K.forEach((k,i)=>{ const [x,y]=pt(i,100); svg.appendChild(h('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:'#2A3558','stroke-width':1})); });
  if(o.req) svg.appendChild(h('polygon',{points:poly(o.req),fill:'rgba(192,72,93,.10)',stroke:'#E8A0AE','stroke-width':1.8,'stroke-dasharray':'5 4'}));
  if(o.tgt) svg.appendChild(h('polygon',{points:poly(o.tgt),fill:'none',stroke:'#97A1BE','stroke-width':1.2,'stroke-dasharray':'1 3'}));
  if(o.vals) svg.appendChild(h('polygon',{points:poly(o.vals),fill:'rgba(217,178,87,.26)',stroke:'#D9B257','stroke-width':2.4,'stroke-linejoin':'round'}));
  if(o.vals) K.forEach((k,i)=>{ const [x,y]=pt(i,Math.max(2,o.vals[i])); svg.appendChild(h('circle',{cx:x,cy:y,r:4.6,fill:COL[k],stroke:'#0B101D','stroke-width':1.5})); });
  K.forEach((k,i)=>{
    const [x,y]=pt(i,100,R+22), so=D.EP.SOC[k];
    const g=h('g',{transform:'translate('+x.toFixed(1)+' '+y.toFixed(1)+')',style:'cursor:pointer',onclick:o.onSocio?()=>o.onSocio(k):null});
    g.appendChild(h('circle',{r:15,fill:'#0B101D',stroke:COL[k],'stroke-width':1.6}));
    const ic=UI.ic(so.ic,17); ic.setAttribute('x',-8.5); ic.setAttribute('y',-8.5); ic.style.color=COL[k]; g.appendChild(ic);
    const tx=h('text',{x:0,y:28,'text-anchor':'middle',fill:COL[k],style:"font:600 11px 'Barlow Semi Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase"},so.nom);
    g.appendChild(tx);
    svg.appendChild(g);
  });
  return svg;
};

/* ── anillo de cotización ── */
UI.anillo = function(v,size,o){
  o=o||{}; const W=size||90, r=W/2-7, c=2*Math.PI*r, pc=Math.max(0,Math.min(100,v))/100;
  const col = v>=75?'#74C69A':v>=50?'#D9B257':v>=30?'#E89868':'#E5736A';
  const svg=h('svg',{viewBox:'0 0 '+W+' '+W,width:W,height:W,role:'img','aria-label':(o.sub||'Cotización')+' '+Math.round(v)});
  svg.appendChild(h('circle',{cx:W/2,cy:W/2,r,fill:'none',stroke:'#1A2440','stroke-width':8}));
  svg.appendChild(h('circle',{cx:W/2,cy:W/2,r,fill:'none',stroke:col,'stroke-width':8,'stroke-linecap':'round','stroke-dasharray':(c*pc).toFixed(1)+' '+c.toFixed(1),transform:'rotate(-90 '+W/2+' '+W/2+')'}));
  svg.appendChild(h('text',{x:W/2,y:W/2+(o.sub?2:8),'text-anchor':'middle',fill:'#F3ECDA',style:"font:700 "+(W*.3).toFixed(0)+"px 'Old Standard TT',serif"},Math.round(v)));
  if(o.sub) svg.appendChild(h('text',{x:W/2,y:W/2+16,'text-anchor':'middle',fill:'#97A1BE',style:"font:600 9px 'Barlow Semi Condensed',sans-serif;letter-spacing:.14em;text-transform:uppercase"},o.sub));
  return svg;
};
UI.colCot = v=> v>=75?'var(--bien)':v>=50?'var(--oro)':v>=30?'var(--P)':'var(--mal)';

/* ── series históricas ── */
UI.lineas = function(ser,o){
  o=o||{};
  const W=o.w||340, H=o.h||170, L=30, Rr=8, T=10, B=22;
  const svg=h('svg',{viewBox:'0 0 '+W+' '+H,width:'100%',style:'display:block',role:'img','aria-label':o.etiqueta||'Serie histórica'});
  if(!ser||ser.length<2){ svg.appendChild(h('text',{x:W/2,y:H/2,'text-anchor':'middle',fill:'#97A1BE',style:"font:13px 'Barlow Semi Condensed',sans-serif"},'La serie empieza al cerrar el primer año.')); return svg; }
  const y0=ser[0].a, y1=ser[ser.length-1].a;
  const max=o.max!=null?o.max:100, min=o.min!=null?o.min:0;
  const X=a=>L+(a-y0)/Math.max(1,y1-y0)*(W-L-Rr), Y=v=>T+(1-(v-min)/(max-min))*(H-T-B);
  /* actos de la historia (bandas alternas) */
  D.ACTOS.forEach((ac,i)=>{ const a=Math.max(y0,ac.a), b=Math.min(y1,ac.fin); if(b<=a) return; if(i%2===0) svg.appendChild(h('rect',{x:X(a),y:T,width:Math.max(1,X(b)-X(a)),height:H-T-B,fill:'rgba(255,255,255,.025)'})); });
  [0,25,50,75,100].filter(v=>v>=min&&v<=max).forEach(v=>{ svg.appendChild(h('line',{x1:L,x2:W-Rr,y1:Y(v),y2:Y(v),stroke:'#2A3558','stroke-width':.8})); svg.appendChild(h('text',{x:L-4,y:Y(v)+3,'text-anchor':'end',fill:'#97A1BE',style:"font:10px 'Barlow Semi Condensed',sans-serif"},v)); });
  const paso=(y1-y0)<=8?1:(y1-y0)<=20?5:(y1-y0)<=60?10:(y1-y0)<=120?20:25;
  for(let a=Math.ceil(y0/paso)*paso;a<=y1;a+=paso){ svg.appendChild(h('text',{x:X(a),y:H-6,'text-anchor':'middle',fill:'#97A1BE',style:"font:10px 'Barlow Semi Condensed',sans-serif"},a)); }
  /* exilio */
  let ini=null; ser.forEach((s,i)=>{ if(s.x && ini==null) ini=s.a; if((!s.x||i===ser.length-1) && ini!=null){ const fin=s.a; svg.appendChild(h('rect',{x:X(ini),y:T,width:Math.max(2,X(fin)-X(ini)),height:H-T-B,fill:'rgba(142,43,58,.22)'})); ini=null; } });
  /* cambios de régimen */
  for(let i=1;i<ser.length;i++) if(ser[i].r>ser[i-1].r){ svg.appendChild(h('line',{x1:X(ser[i].a),x2:X(ser[i].a),y1:T,y2:H-B,stroke:'#D9B257','stroke-width':1,'stroke-dasharray':'2 3'})); }
  (o.claves||[{k:'c',col:'#F3ECDA',w:2.4}]).forEach(cl=>{
    const pts=ser.map(s=>[X(s.a),Y(Math.max(min,Math.min(max,s[cl.k]==null?0:s[cl.k])))]);
    let d='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
    if(cl.area){ svg.appendChild(h('path',{d:d+'L'+pts[pts.length-1][0].toFixed(1)+' '+Y(min)+'L'+pts[0][0].toFixed(1)+' '+Y(min)+'Z',fill:cl.col,opacity:.12})); }
    svg.appendChild(h('path',{d,fill:'none',stroke:cl.col,'stroke-width':cl.w||1.6,'stroke-linejoin':'round','stroke-linecap':'round',opacity:cl.op||1}));
    const p=pts[pts.length-1]; svg.appendChild(h('circle',{cx:p[0],cy:p[1],r:3,fill:cl.col}));
  });
  return svg;
};

/* grado de parentesco (pasos padre-hijo) respecto del soberano actual (o del último rey): {id:grado} hasta `max` */
UI.cercanos = function(E,max){
  const P=E.casa.p, hijos={};
  Object.keys(P).forEach(k=>{ const q=P[k]; [q.pa,q.ma].forEach(a=>{ if(a!=null && P[a]) (hijos[a]=hijos[a]||[]).push(q.id); }); });
  const reyes=E.casa.reyes||[];
  const raiz = (E.casa.mon!=null && P[E.casa.mon]) ? E.casa.mon : (reyes.length ? reyes[reyes.length-1].id : null);
  const d={}; if(raiz==null || !P[raiz]) return d;
  d[raiz]=0; const cola=[raiz];
  while(cola.length){
    const id=cola.shift(), q=P[id]; if(!q || d[id]>=max) continue;
    [q.pa,q.ma].concat(hijos[id]||[]).forEach(v=>{ if(v!=null && P[v] && d[v]==null){ d[v]=d[id]+1; cola.push(v); } });
  }
  return d;
};

/* ── árbol genealógico de la Casa ── */
UI.arbol = function(E,opt){
  opt=opt||{};
  const F=S.Familia, P=E.casa.p;
  const ids=Object.keys(P).map(Number);
  const dyn=p=>(p.mix.propia||0)>0;
  const monarcas={}; E.casa.reyes.forEach(r=>{ monarcas[r.id]=true; });
  /* qué personas se muestran: vivos de la sangre, reyes y sus antepasados, y los cónyuges que dieron hijos */
  const keep={};
  const sube=id=>{ const p=P[id]; if(!p||keep[id]) return; keep[id]=1; if(p.pa!=null && P[p.pa] && dyn(P[p.pa])) sube(p.pa); if(p.ma!=null && P[p.ma] && dyn(P[p.ma])) sube(p.ma); };
  const cerca=UI.cercanos(E,6), sinRaiz=!Object.keys(cerca).length;
  ids.forEach(id=>{ const p=P[id]; if(dyn(p) && ((F.vivo(p) && (sinRaiz || cerca[id]!=null)) || monarcas[id])) sube(id); });
  const kids={};
  ids.forEach(id=>{
    const p=P[id]; if(!keep[id]||!dyn(p)) return;
    const bp=[p.pa,p.ma].map(i=>P[i]).filter(x=>x && dyn(x) && keep[x.id]);
    if(!bp.length) return;
    const par = bp.length===1?bp[0]:(bp[0].mix.propia>=bp[1].mix.propia?bp[0]:bp[1]);
    (kids[par.id]=kids[par.id]||[]).push(id);
  });
  Object.keys(kids).forEach(k=>kids[k].sort((a,b)=>P[a].nac-P[b].nac));
  const roots=ids.filter(id=>keep[id] && dyn(P[id]) && ![P[id].pa,P[id].ma].some(i=>P[i] && dyn(P[i]) && keep[i]));
  const esposos=id=>{
    const p=P[id], s=[];
    (kids[id]||[]).forEach(c=>{ const o=P[c]; [o.pa,o.ma].forEach(x=>{ if(x!=null && x!==id && P[x] && s.indexOf(x)<0) s.push(x); }); });
    if(p.co!=null && P[p.co] && s.indexOf(p.co)<0 && (F.vivo(p)||monarcas[id])) s.push(p.co);
    return s.slice(0,2);
  };
  const NW=64, NH=44, GX=10, GY=40;
  const nodos=[], lineas=[]; let maxD=0;
  const anchoU=id=>(1+esposos(id).length)*NW+esposos(id).length*6;
  const memo={};
  const ancho=id=>{ if(memo[id]!=null) return memo[id]; const ks=kids[id]||[]; const w=ks.length? ks.reduce((a,c)=>a+ancho(c),0)+(ks.length-1)*GX : 0; return (memo[id]=Math.max(anchoU(id),w)); };
  const coloca=(id,x0,d)=>{
    const w=ancho(id), ks=kids[id]||[], sp=esposos(id), uw=anchoU(id);
    maxD=Math.max(maxD,d);
    let xs=x0; ks.forEach(c=>{ coloca(c,xs,d+1); xs+=ancho(c)+GX; });
    let kx0=null,kx1=null; ks.forEach(c=>{ const n=nodos.find(z=>z.id===c&&z.principal); if(n){ if(kx0==null||n.x<kx0) kx0=n.x; if(kx1==null||n.x+NW>kx1) kx1=n.x+NW; } });
    const ux = ks.length ? ((kx0+kx1)/2 - uw/2) : x0 + (w-uw)/2;
    const y=d*(NH+GY);
    nodos.push({id,x:ux,y,principal:true});
    sp.forEach((s,i)=>{ nodos.push({id:s,x:ux+(i+1)*(NW+6),y,principal:false,ux:ux+i*(NW+6)}); });
    ks.forEach(c=>{ const n=nodos.find(z=>z.id===c&&z.principal); lineas.push({x1:ux+uw/2, y1:y+NH, x2:n.x+NW/2, y2:n.y}); });
  };
  let xr=0; roots.sort((a,b)=>P[a].nac-P[b].nac).forEach(r=>{ coloca(r,xr,0); xr+=ancho(r)+GX*2; });
  const Wd=Math.max(300,xr), Hd=(maxD+1)*(NH+GY)+8;
  const svg=h('svg',{viewBox:'0 0 '+Wd+' '+Hd,width:Wd,height:Hd,role:'img','aria-label':'Árbol genealógico'});
  lineas.forEach(l=>{ const my=(l.y1+l.y2)/2; svg.appendChild(h('path',{d:'M'+l.x1+' '+l.y1+'V'+my+'H'+l.x2+'V'+l.y2,fill:'none',stroke:'#3C4975','stroke-width':1.4})); });
  nodos.filter(n=>!n.principal).forEach(n=>{ svg.appendChild(h('line',{x1:n.ux+NW,x2:n.x,y1:n.y+NH/2,y2:n.y+NH/2,stroke:'#D9B257','stroke-width':1.2,'stroke-dasharray':'3 2'})); });
  nodos.forEach(n=>{
    const p=P[n.id]; if(!p) return;
    const vivo=F.vivo(p), esMon=n.id===E.casa.mon, esRey=!!monarcas[n.id], esHer=n.id===E.casa.her;
    const g=h('g',{transform:'translate('+n.x+' '+n.y+')',style:'cursor:pointer',onclick:opt.onPersona?()=>opt.onPersona(n.id):null});
    const borde = esMon?'#D9B257':esRey?'#9C7C34':esHer?'#6AA3DC':'#3C4975';
    g.appendChild(h('rect',{width:NW,height:NH,rx:7,fill:vivo?(p.sx==='F'?'#2b1c3a':'#16223f'):'#161a24',stroke:borde,'stroke-width':esMon?2.4:1.4,opacity:vivo?1:.7}));
    g.appendChild(h('text',{x:NW/2,y:16,'text-anchor':'middle',style:"font:600 11px 'Old Standard TT',serif",fill:vivo?'#F3ECDA':'#97A1BE'},U.cortar?U.cortar(F.nombreCompleto(E,p),10):F.nombreCompleto(E,p).slice(0,11)));
    g.appendChild(h('text',{x:NW/2,y:30,'text-anchor':'middle',style:"font:10px 'Barlow Semi Condensed',sans-serif",fill:'#97A1BE'},p.nac+'–'+(p.mue!=null?p.mue:'')));
    if(esRey) g.appendChild(h('path',{d:'M'+(NW/2-7)+' 40l-1-6 4 3 3-5 3 5 4-3-1 6z',fill:esMon?'#D9B257':'#9C7C34'}));
    if(p.dol) g.appendChild(h('circle',{cx:NW-7,cy:7,r:3.4,fill:'#C0485D'}));
    if(p.casa && p.casa!=='propia' && !dyn(p)) g.appendChild(h('text',{x:NW/2,y:42,'text-anchor':'middle',style:"font:8px 'Barlow Semi Condensed',sans-serif",fill:'#97A1BE'},''));
    svg.appendChild(g);
  });
  const foco = nodos.find(n=>n.id===E.casa.mon && n.principal) || nodos.find(n=>monarcas[n.id] && n.principal) || nodos[0];
  if(foco){ svg.setAttribute('data-fx',String(foco.x+NW/2)); svg.setAttribute('data-fy',String(foco.y+NH/2)); }
  return svg;
};

/* ── hemiciclo: un escaño por punto, de izquierda a derecha; con anillo los del gobierno ── */
UI.hemiciclo = function(esc,o){
  o=o||{};
  const PA=D.PARL, N=PA.N;
  const W=o.w||340, H=Math.round(W*.58), cx=W/2, cy=H-12;
  const filas=5, R0=W*.2, R1=W*.455;
  const radios=[]; for(let i=0;i<filas;i++) radios.push(R0+(R1-R0)*i/(filas-1));
  const tr=radios.reduce((a,b)=>a+b,0);
  const nf=radios.map(r=>Math.round(N*r/tr));
  let dif=N-nf.reduce((a,b)=>a+b,0); for(let i=filas-1; dif!==0; i=(i+filas-1)%filas){ nf[i]+=dif>0?1:-1; dif+=dif>0?-1:1; }
  const pts=[];
  radios.forEach((r,ri)=>{ const n=nf[ri]; for(let j=0;j<n;j++){ const a=Math.PI*(1-(n===1?.5:j/(n-1))); pts.push({a, r, x:cx+r*Math.cos(a), y:cy-r*Math.sin(a)}); } });
  pts.sort((p,q)=> (q.a-p.a) || (p.r-q.r));
  const seq=[]; PA.ORDEN.forEach(k=>{ for(let i=0;i<(esc[k]||0);i++) seq.push(k); });
  while(seq.length<pts.length) seq.push(null);
  const dr=Math.min(7.5,(R1-R0)/(filas-1)*.36);
  const svg=h('svg',{viewBox:'0 0 '+W+' '+H,width:'100%',style:'max-width:'+W+'px;display:block;margin:0 auto',role:'img','aria-label':o.aria||'Reparto de escaños'});
  const gob=o.gob||[];
  pts.forEach((p,i)=>{
    const k=seq[i];
    svg.appendChild(h('circle',{cx:p.x.toFixed(1),cy:p.y.toFixed(1),r:dr,fill:k?PA.COL[k]:'#1A2440',stroke:(k&&gob.indexOf(k)>=0)?'#F3ECDA':'none','stroke-width':1.6,opacity:k?1:.4}));
  });
  /* línea de mayoría */
  svg.appendChild(h('line',{x1:cx,y1:cy-R0+dr*1.8,x2:cx,y2:cy-R1-dr*1.6,stroke:'rgba(243,236,218,.35)','stroke-width':1,'stroke-dasharray':'2 3'}));
  svg.appendChild(h('text',{x:cx,y:cy-12,'text-anchor':'middle',fill:'#F3ECDA',style:"font:700 26px 'Old Standard TT',serif"},o.centro!=null?o.centro:N));
  svg.appendChild(h('text',{x:cx,y:cy+3,'text-anchor':'middle',fill:'#97A1BE',style:"font:600 9.5px 'Barlow Semi Condensed',sans-serif;letter-spacing:.14em;text-transform:uppercase"},o.sub||'escaños'));
  return svg;
};
})();
