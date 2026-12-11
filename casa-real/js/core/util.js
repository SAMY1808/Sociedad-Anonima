/* CASA REAL, S. A. — utilidades (sin DOM). Espacio de nombres: window.CASA */
(function(){
'use strict';
const C = (window.CASA = window.CASA || {});
const U = (C.U = {});
C.D = C.D || {};   // datos
C.S = C.S || {};   // sistemas
C.UI = C.UI || {}; // interfaz

U.clamp = (x,a,b)=> x<a ? a : x>b ? b : x;
U.lerp = (a,b,t)=> a + (b-a)*t;
U.cl100 = x=> x<0 ? 0 : x>100 ? 100 : x;
U.redond = (x,d)=>{ const k=Math.pow(10,d||0); return Math.round(x*k)/k; };
U.copia = o=> JSON.parse(JSON.stringify(o));
U.logis = x=> 1/(1+Math.exp(-x));
U.signo = x=> x>0 ? 1 : x<0 ? -1 : 0;

/* interpolación lineal por tramos sobre [[x,y],…] (y número o arreglo) */
U.interp = function(tab,x){
  const n = tab.length;
  if(x<=tab[0][0]) return tab[0][1];
  if(x>=tab[n-1][0]) return tab[n-1][1];
  for(let i=1;i<n;i++){
    if(x<=tab[i][0]){
      const a=tab[i-1], b=tab[i], t=(x-a[0])/(b[0]-a[0]);
      if(Array.isArray(a[1])) return a[1].map((v,k)=> v+(b[1][k]-v)*t);
      return a[1]+(b[1]-a[1])*t;
    }
  }
  return tab[n-1][1];
};
/* valor escalonado: el último tramo cuya clave ≤ x */
U.paso = function(tab,x){ let r=tab[0][1]; for(let i=0;i<tab.length;i++){ if(x>=tab[i][0]) r=tab[i][1]; else break; } return r; };

/* ── azar con semilla (mulberry32); el estado vive en E.rs ── */
U.r = function(E){
  let t = (E.rs = (E.rs + 0x6D2B79F5) | 0);
  t = Math.imul(t ^ (t>>>15), t | 1);
  t ^= t + Math.imul(t ^ (t>>>7), t | 61);
  return ((t ^ (t>>>14)) >>> 0) / 4294967296;
};
U.ri = (E,a,b)=> a + Math.floor(U.r(E)*(b-a+1));
U.chance = (E,p)=> U.r(E) < p;
U.pick = (E,arr)=> arr[Math.floor(U.r(E)*arr.length)];
U.norm = function(E){ let u=0; while(u===0) u=U.r(E); const v=U.r(E); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
U.pesada = function(E,items,f){
  let tot=0; const w=items.map(it=>{ const x=Math.max(0, f? f(it) : (it.w==null?1:it.w)); tot+=x; return x; });
  if(tot<=0) return null;
  let r=U.r(E)*tot;
  for(let i=0;i<items.length;i++){ r-=w[i]; if(r<=0) return items[i]; }
  return items[items.length-1];
};
U.baraja = function(E,arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(U.r(E)*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; } return a; };

/* hash FNV-1a y generador independiente (para heráldica y cosas que no tocan E) */
U.hash = function(s){ s=String(s); let h=2166136261>>>0; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h>>>0; };
U.mulberry = function(seed){
  let a = seed>>>0;
  return function(){
    a = (a + 0x6D2B79F5)|0;
    let t = Math.imul(a ^ (a>>>15), 1|a);
    t = (t + Math.imul(t ^ (t>>>7), 61|t)) ^ t;
    return ((t ^ (t>>>14))>>>0)/4294967296;
  };
};

/* ── texto ── */
U.fmt = (n,d)=>{ d=d||0; const v=Number(n); if(!isFinite(v)) return '—'; return v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}); };
U.mas = (n,d)=>{ const v=Number(n); return (v>0?'+':v<0?'−':'')+U.fmt(Math.abs(v),d); };
U.M = (n,d)=> U.fmt(n, d==null? (Math.abs(n)<10?1:0) : d)+' M';
U.cap = s=> s ? s.charAt(0).toUpperCase()+s.slice(1) : s;
U.romano = function(n){
  if(n<=1) return '';
  const t=[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let r='';
  for(const [v,s] of t){ while(n>=v){ r+=s; n-=v; } }
  return r;
};
U.get = function(o,path){ let x=o; const ps=path.split('.'); for(let i=0;i<ps.length;i++){ if(x==null) return null; x=x[ps[i]]; } return x; };
/* sustituye {tokens}; si el token abre una frase (inicio, tras «. », «! », «? », «» » o «¿»), se pone en mayúscula inicial */
U.tpl = function(s,ctx){
  return String(s).replace(/\{([A-Za-z_][\w.]*)\}/g,(m,k,off,all)=>{
    let v=U.get(ctx,k); if(v==null) return m;
    v=String(v);
    if(v && /^[a-záéíóúñü]/.test(v)){
      const ant=all.slice(Math.max(0,off-3),off);
      if(off===0 || /(^|[.!?»…] ?|\n|[¿¡«"“(] ?)$/.test(ant) && !/[,;] ?$/.test(ant)) v=v.charAt(0).toUpperCase()+v.slice(1);
    }
    return v;
  });
};
/* lista con comas y «y»: ['a','b','c'] → «a, b y c» */
U.lista = function(a){ if(a.length<2) return a.join(''); return a.slice(0,-1).join(', ')+' y '+a[a.length-1]; };

/* ── elapsed helpers de era ── */
U.era = function(y){ return U.paso(C.D.ACTOS.map(a=>[a.a,a]), y); };
})();
