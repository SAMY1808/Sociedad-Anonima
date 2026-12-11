/* CASA REAL, S. A. — la Corte: las cinco voces de los socios, con talento, lealtad y ambición */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const CT = (S.Corte = {});
const K = CT.K = ['A','S','B','L','P'];

/* ── parámetros ── */
CT.RETIRO = 66;          // edad desde la que un cortesano puede retirarse
CT.P_SUCESO = .17;       // probabilidad anual de que ocurra algo en la Corte
CT.MAX_EX = 6;           // cesados que se recuerdan
CT.AMPLITUD = 3.0;       // efecto máximo de un buen cortesano sobre su socio

const r1 = x=>Math.round(x*10)/10;
const cl = (x,a,b)=>Math.max(a,Math.min(b,x));

/* ── una persona de la Corte ── */
CT.nuevo = function(E,k,o){
  o=o||{};
  const y=E.anio, r=D.EP.voz(k,y), sx=r.sx||'M';
  const usados={}; K.forEach(x=>{ const v=E.corte && E.corte[x]; if(v && v.n) usados[v.n]=1; });
  let n,g=0; do{ n=U.pick(E,D.APELLIDOS); }while(usados[n] && g++<40);
  const edad=o.edad||U.ri(E,38,60);
  const m=(base,sd,adj)=>Math.round(cl(base+U.norm(E)*sd+(adj||0),8,97));
  return { n, pila:D.nombrePila(sx,y-edad,()=>U.r(E)), sx, nac:y-edad, ent:y,
           cap:m(50,17,o.cap), lea:m(55,18,o.lea), amb:m(42,22,o.amb), hon:0 };
};
/* la voz de cada socio con su cargo de la época: «el confesor Quiroga» */
CT.cargo = (E,k)=>D.EP.voz(k,E.anio);
CT.dato = (E,k)=> (E.corte && E.corte[k] && E.corte[k].cap!=null) ? E.corte[k] : null;
CT.nombre = (E,k)=>{ const v=CT.dato(E,k); return v ? v.pila+' '+v.n : 'el cargo vacante'; };
CT.completo = (E,k)=>{ const r=CT.cargo(E,k), v=CT.dato(E,k); return r.art+' '+r.rol+(v?' '+v.n:''); };
CT.edad = (E,v)=>E.anio-v.nac;
CT.del = (E,k)=>{ const r=CT.cargo(E,k), v=CT.dato(E,k); return (r.art==='la'?'de la':'del')+' '+r.rol+(v?' '+v.n:''); };
CT.a = (E,k)=>{ const r=CT.cargo(E,k), v=CT.dato(E,k); return (r.art==='la'?'a la':'al')+' '+r.rol+(v?' '+v.n:''); };
CT.quitaEx = (E,n)=>{ if(E.cte) E.cte.ex=E.cte.ex.filter(x=>x.n!==n); };
CT.rencor = (E,n)=>{ const x=(E.cte&&E.cte.ex||[]).find(z=>z.n===n); return x?x.rencor:0; };
/* el jugador va a relevar a una voz: se fijan los tres candidatos del año */
CT.preparar = function(E,k){
  E.cte=E.cte||{ex:[],sel:null,cand:{},hist:0};
  E.cte.sel=k; CT.candidatos(E,k); return k;
};
/* ¿hay alguien peligroso en palacio? (lo que avisa el Despacho) */
CT.peligrosa = function(E){
  let m=null;
  K.forEach(k=>{ const v=CT.dato(E,k); if(!v) return; const r=(v.amb-50)+(50-v.lea); if(v.amb>=62 && v.lea<=40 && (!m || r>m.r)) m={k,r}; });
  return m?m.k:null;
};

/* palabras para las cifras (el jugador ve «Eficaz», no un 63) */
CT.palTalento = c=> c>=78?'Brillante': c>=62?'Eficaz': c>=45?'Correcto': c>=30?'Flojo':'Un desastre';
CT.palLealtad = l=> l>=78?'Incondicional': l>=62?'Leal': l>=45?'Fiable': l>=28?'Dudoso':'Hostil';
CT.rasgos = function(v){
  const r=[];
  if(v.amb>=70) r.push({t:'Ambicioso',mal:true,d:'Quiere más de lo que tiene y, tarde o temprano, lo pedirá.'});
  else if(v.amb<=25) r.push({t:'Sin ambiciones',mal:false,d:'Le basta con el cargo: no conspira por aburrimiento.'});
  if(v.cap>=78) r.push({t:'Brillante',mal:false,d:'El mejor cerebro de la Corte.'});
  else if(v.cap<=30) r.push({t:'Mediocre',mal:true,d:'Se mantiene en el cargo por inercia.'});
  if(v.hon>=2) r.push({t:'Condecorado',mal:false,d:'Colmado de honores por la Corona.'});
  return r;
};

/* ── estado: migración y puesta en marcha ── */
CT.migrar = function(E){
  if(!E.corte) E.corte={};
  K.forEach(k=>{
    let v=E.corte[k];
    if(!v){ v=E.corte[k]=CT.nuevo(E,k); return; }
    if(v.cap==null){ /* una partida antigua sólo guardaba el apellido */
      const n=v.n, nu=CT.nuevo(E,k); nu.n=n||nu.n; E.corte[k]=nu;
    }
  });
  if(!E.cte) E.cte={ ex:[], sel:null, cand:{}, hist:0 };
  if(!E.cte.ex) E.cte.ex=[];
  if(!E.cte.cand) E.cte.cand={};
};
/* una Corte nueva con cada reinado: parte de la vieja guardia sigue; el resto, no */
CT.renovar = function(E){
  const prev=E.corte||{}, y=E.anio;
  const nuevo={}; E.corte=nuevo;
  K.forEach(k=>{
    const v=prev[k];
    if(v && v.cap!=null && (y-v.nac)<CT.RETIRO-3 && U.chance(E,.5)){
      v.lea=Math.round(cl(v.lea*.55+55*.45+U.norm(E)*6,10,95));   // la lealtad se empieza de nuevo
      nuevo[k]=v;
    } else nuevo[k]=CT.nuevo(E,k);
  });
  if(!E.cte) E.cte={ ex:[], sel:null, cand:{}, hist:0 };
  E.cte.sel=null; E.cte.cand={};
};
/* el motor de eventos pedía «nuevaCorte»: ahora es esto */
S.Eventos.nuevaCorte = CT.renovar;

/* ── lo que cada cual aporta (o resta) a su socio ── */
CT.efecto = function(v){
  if(!v || v.cap==null) return 0;
  if(v.lea<25) return -1.4;                         // desde dentro, sabotea
  const q=(v.cap-50)/50, l=v.lea/100;
  return r1(CT.AMPLITUD*q*(.4+.6*l));
};
CT.objetivos = function(E,add){
  K.forEach(k=>{
    const v=CT.dato(E,k); if(!v) return;
    const e=CT.efecto(v);
    if(Math.abs(e)>=.05) add(k,'La Corte: '+CT.cargo(E,k).rol+' '+v.n,e);
  });
};

/* ── relevos, honores y cesantías ── */
CT.sustituir = function(E,k,nuevo){
  const viejo=E.corte[k];
  E.corte[k]=nuevo||CT.nuevo(E,k);
  if(E.cte){ E.cte.cand[k]=null; if(E.cte.sel===k) E.cte.sel=null; }
  return {viejo,nuevo:E.corte[k]};
};
CT.honrar = function(E,k){
  const v=CT.dato(E,k); if(!v) return;
  v.lea=Math.round(cl(v.lea+14*(1-v.lea/130),3,98));
  v.amb=Math.round(cl(v.amb-6,3,98));
  v.hon=(v.hon||0)+1;
};
CT.comprar = function(E,k){
  const v=CT.dato(E,k); if(!v) return;
  v.lea=Math.round(cl(v.lea+26,3,98)); v.amb=Math.round(cl(v.amb-8,3,98));
};
CT.cambiar = function(E,k,o,v2){ /* o: cese con rencor; v2: persona elegida (o una al azar) */
  o=o||{};
  const v=CT.dato(E,k), r=CT.cargo(E,k);
  if(v){
    const rencor=Math.round(cl((v.amb-30)*.9+(50-v.lea)*.45-(v.hon?8*v.hon:0)+(o.digno?-12:0),0,95));
    if(rencor>=18 && !o.sinRencor){
      E.cte.ex.push({k, n:v.pila+' '+v.n, rol:r.rol, art:r.art, anio:E.anio, rencor});
      if(E.cte.ex.length>CT.MAX_EX) E.cte.ex.shift();
    }
  }
  return CT.sustituir(E,k,v2||null);
};
CT.deja = function(E,k,motivo){          // retiro o muerte: no deja rencor
  const v=CT.dato(E,k), r=CT.cargo(E,k);
  if(!v) return;
  const res=CT.sustituir(E,k,null);
  const nom=r.art+' '+r.rol+' '+v.n;
  const txt=motivo==='muere' ? 'Muere '+nom+' tras '+Math.max(1,E.anio-v.ent)+' años de servicio.' : 'Se retira '+nom+' tras '+Math.max(1,E.anio-v.ent)+' años de servicio.';
  S.Gaceta && S.Gaceta.add(E,motivo==='muere'?'Muere '+r.art+' '+r.rol+' '+v.n:'Se retira '+r.art+' '+r.rol+' '+v.n,'Le sucede '+res.nuevo.pila+' '+res.nuevo.n+(res.nuevo.cap>=70?', de muy buena fama':'')+'.','casa',2);
  S.Cronica && S.Cronica.anota(E,'corte',txt+' Le sucede '+res.nuevo.pila+' '+res.nuevo.n+'.',2);
};

/* ── candidatos al relevo: el técnico, el fiel y el hombre del partido ── */
CT.candidatos = function(E,k,forzar){
  E.cte=E.cte||{ex:[],sel:null,cand:{},hist:0};
  const c=E.cte.cand[k];
  if(c && c.anio===E.anio && !forzar) return c.lista;
  const pe=[
    { tag:'tec', nom:'El técnico',        o:{cap:+22,lea:-8, amb:+2},   d:'Brillante en lo suyo, pero no le debe nada a nadie.' },
    { tag:'fie', nom:'El hombre de confianza', o:{cap:-7,lea:+24,amb:-16}, d:'De toda confianza: no brilla, pero tampoco conspira.' },
    { tag:'par', nom:'El hombre del socio', o:{cap:+6,lea:-14,amb:+22}, d:'Lo propone '+D.EP.SOC[k].nom+': le gustará, pero tiene planes propios.' }
  ];
  const lista=pe.map(p=>{ const v=CT.nuevo(E,k,p.o); v.tag=p.tag; return {tag:p.tag,nom:p.nom,d:p.d,v}; });
  E.cte.cand[k]={anio:E.anio,lista};
  return lista;
};
CT.relevar = function(E,k,cand){  // el jugador cesa a la voz y nombra a uno de los candidatos
  const viejo=CT.dato(E,k);
  const res=CT.cambiar(E,k,{},cand.v);
  /* el socio nota quién entra y quién sale */
  const soc={};
  if(viejo && viejo.cap>=62 && viejo.lea>=55) soc[k]=-2;
  S.Socios.golpe(E,soc,'Cambio en la Corte');
  S.Gaceta && S.Gaceta.add(E,'Cambio en la Corte: '+CT.cargo(E,k).art+' '+CT.cargo(E,k).rol,(viejo?'Cesa '+viejo.pila+' '+viejo.n+'. ':'')+'Le sucede '+res.nuevo.pila+' '+res.nuevo.n+'.','casa',2);
  S.Cronica && S.Cronica.anota(E,'corte','Cambio en la Corte: '+(viejo?viejo.n+' cesa;':'')+' entra '+res.nuevo.n+' como '+CT.cargo(E,k).rol+'.',2);
  return res;
};

/* ── la vida de la Corte, año a año ── */
CT.anio = function(E){
  if(E.fase!=='reinando') return;
  CT.migrar(E);
  E.cte.sel=null;
  const y=E.anio, req=D.EP.req(y), cot=E.cot==null?80:E.cot;
  K.forEach((k,i)=>{
    const v=E.corte[k];
    /* la lealtad sigue la suerte del socio y de la Corona */
    const g=E.pil[k]-req[i];
    let d = g>=0 ? +1.0 : g<-12 ? -2.0 : -.5;
    if(cot<70) d-=.8; else if(cot>=95) d+=.4;
    v.lea=Math.round(cl(v.lea+d+U.norm(E)*1.3,3,98)*10)/10;
    /* la ambición se alimenta de las debilidades de la Corona */
    v.amb=Math.round(cl(v.amb+(cot<75?+1.3:cot>95?-.8:-.1)+U.norm(E)*1.4,3,98)*10)/10;
  });
  /* retiros y muertes */
  K.forEach(k=>{
    const v=E.corte[k], ed=CT.edad(E,v);
    if(ed>=CT.RETIRO && U.chance(E,Math.min(.7,(ed-CT.RETIRO+1)*.09))) CT.deja(E,k,(ed>=76||U.chance(E,.15))?'muere':'retiro');
  });
  /* los cesados no olvidan: la rabia se enfría con los años */
  E.cte.ex.forEach(x=>{ x.rencor=Math.max(0,x.rencor-3); });
  E.cte.ex=E.cte.ex.filter(x=>x.rencor>0 && y-x.anio<30);
  CT.sucesos(E);
};

/* ── sucesos: como mucho uno al año ── */
CT.sucesos = function(E){
  if(!U.chance(E,CT.P_SUCESO)) return;
  const it=[];
  K.forEach(k=>{
    const v=E.corte[k];
    if(v.amb>=60 && v.lea<=50) it.push({id:'corte_conjura',k,w:(v.amb-52)/9+(54-v.lea)/12});
    if(v.lea<=54 && v.amb>=32) it.push({id:'corte_escandalo',k,w:.5+(56-v.lea)/18});
    if(v.amb>=52) it.push({id:'corte_pretension',k,w:(v.amb-46)/12});
    if(v.cap>=66 && v.lea>=42) it.push({id:'corte_consejo',k,w:(v.cap-60)/8});
    if(v.cap<=38) it.push({id:'corte_metedura',k,w:(44-v.cap)/8});
  });
  /* pugna entre dos voces, si alguna es ambiciosa */
  const amb=K.filter(k=>E.corte[k].amb>=50);
  if(amb.length){
    const a=U.pick(E,amb), otros=K.filter(k=>k!==a);
    const b=U.pick(E,otros);
    it.push({id:'corte_rivalidad',k:a,k2:b,w:.8+(E.corte[a].amb-50)/40});
  }
  /* un cesado con rencor publica sus memorias */
  E.cte.ex.forEach((x,i)=>{ if(x.rencor>=25) it.push({id:'corte_memorias',k:x.k,ex:i,exn:x.n,w:x.rencor/35}); });
  if(!it.length) return;
  const e=U.pesada(E,it,x=>x.w);
  S.Eventos.encolar(E,e.id,{k:e.k,k2:e.k2||null,exn:e.exn||null,extra:CT.tokens(E,e.k,e.k2,e.ex)},5);
};

/* tokens de texto para los sucesos de la Corte */
CT.tokens = function(E,k,k2,ex){
  const t={};
  const poner=(suf,kk)=>{
    const v=CT.dato(E,kk), r=CT.cargo(E,kk); if(!v) return;
    t['cv'+suf]=r.art+' '+r.rol+' '+v.n; t['Cv'+suf]=U.cap(t['cv'+suf]);
    t['cn'+suf]=v.n; t['cp'+suf]=v.pila; t['cr'+suf]=r.rol; t['cso'+suf]=D.EP.SOC[kk].nom;
    t['ca'+suf]=(r.art==='la'?'a la':'al')+' '+r.rol+' '+v.n;
    t['cel'+suf]=(v.sx==='F'?'ella':'él');
  };
  poner('',k); if(k2) poner('2',k2);
  if(ex!=null && E.cte && E.cte.ex[ex]){ const x=E.cte.ex[ex]; t.xn=x.n; t.xr=x.rol; t.xa=x.art; t.xanio=x.anio; t.xcuando=E.anio-x.anio; }
  return t;
};

/* consejos que la Corte da a la gaceta y a la crónica: la «hoja de servicios» */
CT.resumen = function(E){
  const l=[];
  K.forEach(k=>{ const v=CT.dato(E,k); if(!v) return; l.push({k, v, e:CT.efecto(v), ed:CT.edad(E,v), serv:E.anio-v.ent}); });
  return l;
};
})();
