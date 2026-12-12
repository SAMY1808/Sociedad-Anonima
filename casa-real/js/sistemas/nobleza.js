/* CASA REAL, S. A. — la Nobleza: casas con título, el honor de los honores y lo que da (o quita) cada merced */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const NB = (S.Nobleza = {});

/* ── parámetros ── */
NB.EFECTO = 1;          // multiplicador del peso de la nobleza sobre sus socios (0 = no pesa)
NB.AMPLITUD = .55;      // lo que suma al socio una casa muy leal y rica
NB.P_SUCESO = .11;      // probabilidad anual de un suceso de la nobleza
NB.HONOR0 = 74;         // el honor de los títulos al comenzar
NB.REC = .45;           // lo que recupera cada año el honor si está por debajo de HONOR0

const K=['A','S','B','L','P'];
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const r1=x=>Math.round(x*10)/10;

/* ── los cinco rangos: coste de honor al concederlos, gratitud que dan a su socio y precio de venta (en T) ── */
NB.RANGOS = [
  {k:'baron',    n:'barón',    f:'baronesa',   N:'baronía',    coste:1.0, premio:.5,  precio:.15},
  {k:'vizconde', n:'vizconde', f:'vizcondesa', N:'vizcondado', coste:1.4, premio:.8,  precio:.25},
  {k:'conde',    n:'conde',    f:'condesa',    N:'condado',    coste:2.0, premio:1.3, precio:.40},
  {k:'marques',  n:'marqués',  f:'marquesa',   N:'marquesado', coste:3.2, premio:2.0, precio:.70},
  {k:'duque',    n:'duque',    f:'duquesa',    N:'ducado',     coste:5.0, premio:3.0, precio:null}
];
NB.ORIG = {antigua:'Casa antigua', merced:'Merced de la Corona', compra:'Título comprado', real:'Casa de la familia real', destierro:'Título del destierro'};

/* ── el estado ── */
NB.asegura = function(E){
  if(!E.nob) E.nob = {casas:[], vac:[], honor:NB.HONOR0, n:0, vend:0, rev:0, nid:0, veda:0, sel:null, cand:null, hist:[], dest:0, sub:0};
  const N=E.nob;
  if(!N.casas) N.casas=[]; if(!N.vac) N.vac=[]; if(!N.hist) N.hist=[];
  return N;
};
NB.rng = (E,tag)=> U.mulberry(U.hash(E.seed+'|nob|'+tag+'|'+E.anio));
NB.casa = (E,id)=> (E.nob&&E.nob.casas||[]).find(c=>c.id===id)||null;
NB.vacante = (E,id)=> (E.nob&&E.nob.vac||[]).find(c=>c.id===id)||null;
NB.pF = y=> U.interp([[1815,.06],[1900,.12],[1978,.28],[2005,.5]],y);
NB.fHonor = E=> cl(.45+.8*NB.asegura(E).honor/100,.5,1.25);
NB.palHonor = h=> h>=80?'Muy codiciados': h>=62?'Valiosos': h>=45?'Corrientes': h>=28?'Devaluados':'Por los suelos';

/* ── nombres: lugares y apellidos ── */
const PRE=['Villa','Monte','Peña','Torre','Val','Campo','Roca','Fuente','Sierra','Alba','Ribera','Pino','Costa','Cerro'];
const SUF=['verde','nueva','alta','blanca','clara','flor','real','mayor','seca','luz','sol','hermosa','dorada','fría','negra','vieja','bella','honda','larga','grande','franca','alegre'];
const SANTOS=['San Anselmo','San Bruno','San Casiano','San Dámaso','San Eugenio','San Fabián','San Gaudencio','San Honorato','San Isidoro','San Jenaro','San Lupercio','San Máximo','San Nazario','San Olegario','San Pascual','San Quirino','San Rufino','San Sabino','Santa Aurelia','Santa Brígida','Santa Clotilde','Santa Dorotea','Santa Eulalia','Santa Felisa','Santa Genoveva','Santa Hilaria','Santa Irene','Santa Leocadia','Santa Nieves','Santa Olalla','Santa Rosalía','Santa Tecla'];
let LUG=null;
NB.lugares = function(){
  if(LUG) return LUG;
  const s=new Set(D.LUGARES||[]);
  SANTOS.forEach(x=>s.add(x));
  PRE.forEach(p=>SUF.forEach(q=>{ if(p[p.length-1].toLowerCase()===q[0]) return; s.add(p+q); }));
  LUG=Array.from(s); return LUG;
};
NB.lugar = function(E,r,evita){
  const N=NB.asegura(E), lista=NB.lugares();
  const usados=new Set(N.casas.map(c=>c.lugar).concat(N.vac.map(c=>c.lugar)).concat(evita||[]));
  for(let i=0;i<60;i++){ const l=lista[Math.floor(r()*lista.length)]; if(!usados.has(l)) return l; }
  return lista[Math.floor(r()*lista.length)];
};
NB.apellido = function(E,r,evita){
  const N=NB.asegura(E), lista=(D.APELLIDOS||[]).concat(D.APE2||[]);
  const usados=new Set(N.casas.map(c=>c.ap).concat(N.vac.map(c=>c.ap)).concat(evita||[]));
  for(let i=0;i<60;i++){ const a=lista[Math.floor(r()*lista.length)]; if(!usados.has(a)) return a; }
  return lista[Math.floor(r()*lista.length)];
};

/* ── una casa con título ──
   {id, ap, lugar, rg, sec (el socio a quien da o quita confianza), orig, desde, fort, lea, amb, jefe:{pila,nac,sx}, esc (semilla del blasón), pid (persona real, si es de la familia)} */
NB.nueva = function(E,o){
  const N=NB.asegura(E), r=o.rnd||NB.rng(E,'n'+(N.nid+1));
  const ap=o.ap||NB.apellido(E,r), lugar=o.lugar||NB.lugar(E,r);
  const sx=o.sx||(r()<NB.pF(E.anio)?'F':'M');
  const nac=o.nac!=null?o.nac:E.anio-Math.round(28+r()*34);
  const pila=o.pila||D.nombrePila(sx,nac,r);
  const base=[28,40,55,68,82][o.rg], orig=o.orig||'merced';
  const lea0={antigua:58,merced:76,compra:50,real:84,destierro:68}[orig]||60;
  const c={ id:'n'+(++N.nid), ap, lugar, rg:o.rg, sec:o.sec, orig, desde:o.desde!=null?o.desde:E.anio,
    fort:cl(Math.round(base+(r()-.5)*18),5,100), lea:cl(Math.round(lea0+(r()-.5)*20),5,98), amb:cl(Math.round(30+r()*32),3,98),
    jefe:{pila,nac,sx}, esc:Math.floor(r()*1e6), pid:o.pid||null };
  N.casas.push(c); return c;
};

/* las viejas casas del reino, al empezar (o al abrir una partida antigua) */
const PESOS_SEC = [
  [{k:'B',w:3},{k:'L',w:2.5},{k:'P',w:2.5},{k:'S',w:1},{k:'A',w:1}],   // barón
  [{k:'B',w:3},{k:'L',w:2.5},{k:'P',w:2.5},{k:'S',w:1},{k:'A',w:1}],
  [{k:'S',w:2},{k:'A',w:2},{k:'L',w:2},{k:'B',w:2},{k:'P',w:2}],
  [{k:'S',w:3},{k:'A',w:2.5},{k:'L',w:1.5},{k:'B',w:1.5},{k:'P',w:1.5}],
  [{k:'S',w:4},{k:'A',w:3},{k:'L',w:1},{k:'B',w:1},{k:'P',w:1}]
];
const pesoSec = (rg,r)=>{ const l=PESOS_SEC[rg]; let t=0; l.forEach(x=>t+=x.w); let v=r()*t; for(const x of l){ v-=x.w; if(v<=0) return x.k; } return 'S'; };
NB.fundar = function(E){
  const N=NB.asegura(E), r=NB.rng(E,'fundar');
  const u=U.interp([[1815,1],[1900,.85],[1975,.6]],E.anio), cuenta=[3,1,4,3,2];
  for(let rg=4;rg>=0;rg--){
    const n=Math.max(rg>=3?1:0,Math.round(cuenta[rg]*u));
    for(let i=0;i<n;i++) NB.nueva(E,{rg, sec:pesoSec(rg,r), orig:'antigua', desde:E.anio-Math.round(25+r()*260), rnd:r});
  }
  N.casas.sort(NB.orden);
  return N;
};
NB.orden = (a,b)=> b.rg-a.rg || a.desde-b.desde;
NB.migrar = function(E,silencio){
  const N=NB.asegura(E);
  if(!N.casas.length && !N.fundada){ NB.fundar(E); N.fundada=true; }
  N.fundada=true;
  return N;
};

/* ── cómo se llama cada cosa ── */
NB.cargo = function(c){
  const R=NB.RANGOS[c.rg], f=c.jefe.sx==='F', n=f?R.f:R.n, art=f?'la':'el', tit=n+' de '+c.lugar;
  const real=!!c.pid;
  return {rg:R, n, art, tit, t:art+' '+tit, T:U.cap(art+' '+tit), del:(f?'de la ':'del ')+tit, al:(f?'a la ':'al ')+tit,
    jefe:real?((f?'la infanta ':'el infante ')+c.jefe.pila):(c.jefe.pila+' '+c.ap), casa:'la casa '+c.ap};
};
NB.edad = (E,c)=> E.anio-c.jefe.nac;
NB.palFortuna = f=> f>=78?'Inmensa': f>=58?'Grande': f>=38?'Holgada': f>=20?'Modesta':'Arruinada';
NB.palLealtad = l=> l>=78?'Incondicional': l>=62?'Leal': l>=45?'Fiable': l>=28?'Dudosa':'Hostil';
NB.tokens = function(E,c,c2){
  const t={};
  const put=(c,s)=>{ if(!c) return; const g=NB.cargo(c), R=g.rg, sig=NB.RANGOS[Math.min(4,c.rg+1)];
    t['nt'+s]=g.t; t['Nt'+s]=g.T; t['ntDel'+s]=g.del; t['ntAl'+s]=g.al; t['nrg'+s]=g.n; t['nlug'+s]=c.lugar; t['nap'+s]=c.ap;
    t['njefe'+s]=g.jefe; t['ncasa'+s]=g.casa; t['nsec'+s]=D.EP.SOC[c.sec].nom; t['nanios'+s]=String(E.anio-c.desde);
    t['nrgSig'+s]=(c.jefe.sx==='F'?sig.f:sig.n); };
  put(c,''); put(c2,'2');
  return t;
};

/* ── los efectos ── */
NB.efecto = c=> NB.AMPLITUD*((c.lea-50)/50)*(.45+c.fort/100*.8);
NB.objetivos = function(E,add){
  const N=E.nob; if(!N || !NB.EFECTO || E.fase!=='reinando') return;
  const s={}, n={};
  N.casas.forEach(c=>{ s[c.sec]=(s[c.sec]||0)+NB.efecto(c); n[c.sec]=(n[c.sec]||0)+1; });
  K.forEach(k=>{ if(!n[k]) return; const e=r1(cl(s[k]*NB.EFECTO,-1.3,1.3)); if(Math.abs(e)>=.05) add(k,'La nobleza ('+n[k]+(n[k]===1?' casa':' casas')+')',e); });
};
/* el resumen que enseñan las pantallas */
NB.resumen = function(E){
  const N=NB.asegura(E), por=[0,0,0,0,0];
  N.casas.forEach(c=>por[c.rg]++);
  const odio=N.casas.filter(c=>c.lea<40&&c.fort>=40).length;
  return {total:N.casas.length, por, honor:N.honor, pal:NB.palHonor(N.honor), odio, vac:N.vac.length};
};

/* ── la vida de las casas, año a año ── */
NB.qMuerte = function(E,a){
  const m=U.interp(D.EP.MORT,E.anio), des=U.interp(D.EP.DESP,E.anio);
  return Math.min(.95,.004*m+.00035*Math.exp(.075*(a-des)));
};
NB.anota = function(E,txt){ const N=NB.asegura(E); N.hist.push({a:E.anio,t:txt}); if(N.hist.length>14) N.hist.shift(); };
NB.sucesion = function(E,c,r,reina){
  c.pid=null;
  const pHer=E.anio<1900?.88:.82;
  if(r()>pHer){ return false; }
  const nac=Math.min(E.anio-18-Math.floor(r()*10), c.jefe.nac+24+Math.floor(r()*14));
  const sx=r()<NB.pF(E.anio)?'F':'M';
  c.jefe={pila:D.nombrePila(sx,nac,r),nac,sx};
  c.lea=cl(c.lea+(r()-.5)*14,5,98); c.amb=cl(c.amb+(r()-.5)*16,3,98);
  if(reina && c.rg>=3) S.Gaceta && S.Gaceta.add(E,'Sucesión en la casa '+c.ap,U.cap(c.jefe.pila+' '+c.ap)+' hereda el '+NB.RANGOS[c.rg].N+' de '+c.lugar+'.','politica',1);
  return true;
};
NB.extingue = function(E,c,reina){
  const N=NB.asegura(E);
  N.casas=N.casas.filter(x=>x!==c);
  const v={id:c.id,ap:c.ap,lugar:c.lugar,rg:c.rg,desde:c.desde,hasta:E.anio,fort:c.fort,sec:c.sec,jefe:{pila:c.jefe.pila,sx:c.jefe.sx},orig:c.orig};
  N.vac.push(v); if(N.vac.length>12) N.vac.shift();
  if(!reina) return null;
  NB.anota(E,'Se extingue la casa '+c.ap+' ('+NB.RANGOS[c.rg].n+' de '+c.lugar+').');
  return v;
};
NB.anio = function(E){
  const N=NB.asegura(E);
  if(E.fase==='fin') return;
  const reina=(E.fase==='reinando'), r=NB.rng(E,'a');
  /* el honor de los títulos se repone poco a poco */
  if(N.honor<NB.HONOR0) N.honor=cl(N.honor+NB.REC,0,NB.HONOR0); else N.honor=cl(N.honor-.15,NB.HONOR0,100);
  /* las casas */
  let ext=0;
  N.casas.slice().forEach(c=>{
    /* un título real sigue la vida de la persona; los demás, la de su jefe */
    const p=c.pid&&E.casa.p[c.pid];
    if(p){ c.jefe={pila:p.n,nac:p.nac,sx:p.sx}; if(S.Familia.vivo(p)) { /* sin muerte propia */ } else if(!NB.sucesion(E,c,r,reina)){ const v=NB.extingue(E,c,reina); if(v && ext<2){ ext++; S.Eventos.encolar(E,'nob_extincion',{k:v.id,extra:NB.tokens(E,v)},6); } return; } }
    else {
      const a=NB.edad(E,c);
      if(r()<NB.qMuerte(E,a)){ if(!NB.sucesion(E,c,r,reina)){ const v=NB.extingue(E,c,reina); if(v && ext<2){ ext++; S.Eventos.encolar(E,'nob_extincion',{k:v.id,extra:NB.tokens(E,v)},6); } return; } }
    }
    /* lealtad: sigue a su socio y al honor de los títulos */
    const tgt=22+.62*E.pil[c.sec]+.22*(N.honor-50)+(c.orig==='real'?14:0)+(c.orig==='merced'&&E.anio-c.desde<25?6:0)-(c.orig==='antigua'&&E.reg>=3?5:0);
    c.lea=cl(c.lea+(tgt-c.lea)*.12+(r()-.5)*3,3,98);
    /* fortuna: sigue a la economía; la tierra vieja pierde valor con el régimen liberal */
    c.fort=cl(c.fort+(E.rei.ec-55)/55*.5-(c.orig==='antigua'&&E.reg>=2?.25:0)+(r()-.5)*2.4,4,100);
    /* ambición: crece con el dinero y con el agravio */
    c.amb=cl(c.amb+(c.fort>70?.3:-.1)+(c.lea<40?.4:-.2),3,98);
  });
  /* sucesos */
  if(reina) NB.sucesos(E,r);
};

/* ── los sucesos de la nobleza: a lo sumo uno al año ── */
NB.sucesos = function(E,r){
  const N=NB.asegura(E), EV=S.Eventos;
  if(E.ev.pend || (E.ev.cola||[]).some(q=>q.id&&/^nob_/.test(q.id))) return;
  /* los títulos que se vendieron en el destierro piden, al volver, ser de verdad */
  if(N.dest>0){ EV.encolar(E,'nob_destierro',{extra:{ndest:String(N.dest)}},7); return; }
  /* el infante que cumple la edad de tener casa propia */
  const inf=(E.anio-(N.ultInf||0)>=6)?NB.infante(E):null;
  if(inf && r()<.22){ N.ultInf=E.anio; EV.encolar(E,'nob_infante',{suj:inf.id},5); return; }
  if(r()>=NB.P_SUCESO) return;
  const rr=a=>a[Math.floor(r()*a.length)];
  const mal=N.casas.filter(c=>c.lea<42&&c.fort>=38);
  const opc=[];
  if(mal.length>=2) opc.push({id:'nob_fronda',w:1.4*Math.min(3,mal.length-1)});
  const pide=N.casas.filter(c=>c.rg<4&&c.fort>=48&&c.lea>=44&&c.amb>=48);
  if(pide.length) opc.push({id:'nob_peticion',w:1.2});
  if(N.casas.length>=2) opc.push({id:'nob_pleito',w:.9});
  if(N.honor<46) opc.push({id:'nob_inflacion',w:2.4});
  const leal=N.casas.filter(c=>c.lea>=58&&c.fort>=40);
  if(leal.length) opc.push({id:'nob_homenaje',w:1.0});
  if(!opc.length) return;
  let t=0; opc.forEach(o=>t+=o.w); let v=r()*t, el=opc[0];
  for(const o of opc){ v-=o.w; if(v<=0){ el=o; break; } }
  let c=null, c2=null;
  if(el.id==='nob_fronda'){ const o=mal.slice().sort((a,b)=>(b.amb+b.fort)-(a.amb+a.fort)); c=o[0]; c2=o[1]; }
  else if(el.id==='nob_peticion') c=pide.slice().sort((a,b)=>(b.amb*b.fort)-(a.amb*a.fort))[0];
  else if(el.id==='nob_pleito'){ const o=N.casas.slice(); c=rr(o); c2=rr(o.filter(x=>x!==c)); }
  else if(el.id==='nob_homenaje') c=rr(leal);
  EV.encolar(E,el.id,{k:c&&c.id,k2:c2&&c2.id,extra:NB.tokens(E,c,c2)},4);
};
/* un infante o infanta en edad de tener casa propia (sólo mientras se reina) */
NB.infante = function(E){
  if(E.fase!=='reinando') return null;
  const mon=S.Familia.mon(E); if(!mon) return null;
  let mejor=null;
  Object.keys(E.casa.p).forEach(id=>{
    const p=E.casa.p[id];
    if(!S.Familia.vivo(p) || p.casa!=='propia' || p.dq || p.sinTit || (p.rama && S.Rama && S.Rama.activa(E,p.rama))) return;
    if(p.id===mon.id || p.id===E.casa.her || p.id===mon.co || p.id===mon.ma || p.emerito) return;
    const a=S.Familia.edad(E,p); if(a<18||a>52) return;
    if(!mejor || a<S.Familia.edad(E,mejor)) mejor=p;
  });
  return mejor;
};
NB.titularInfante = function(E,pid,rg){
  const p=E.casa.p[pid]; if(!p) return null;
  const N=NB.asegura(E), r=NB.rng(E,'inf'+pid);
  const sec=rg>=3?'S':'P';
  const lugar=NB.lugar(E,r);
  const c=NB.nueva(E,{rg, sec, orig:'real', ap:E.meta.casa, lugar, pid, pila:p.n, nac:p.nac, sx:p.sx, rnd:r});
  c.lea=cl(82+Math.round((r()-.5)*10),60,98); c.amb=cl(26+Math.round(r()*18),3,98);
  p.dq={rg,lugar,id:c.id};
  N.honor=cl(N.honor-NB.RANGOS[rg].coste*.5,0,100);
  NB.anota(E,'Se crea el '+NB.RANGOS[rg].N+' de '+lugar+' para '+p.n+'.');
  return c;
};
/* el título de una persona de la familia (para las listas) */
NB.tituloPersona = function(E,p){
  if(!p||!p.dq) return null;
  const c=NB.casa(E,p.dq.id); if(!c) return null;
  const R=NB.RANGOS[c.rg]; return (p.sx==='F'?R.f:R.n)+' de '+c.lugar;
};

/* ── candidatos al ennoblecimiento: tres cada año, siempre los mismos para un año y una semilla ── */
const MERITOS = {
  A:[['ha costeado, de su bolsillo, dos conventos y una escuela de coro',1815,1960],['viene de tres generaciones de servicios a la mitra',1815,2026],['ha defendido a la Iglesia en la tribuna con una elocuencia que sólo desmerece su paciencia',1815,2026],['sostiene casi sola la beneficencia de la diócesis',1900,2026]],
  S:[['ganó dos batallas y perdió una pierna en la tercera',1815,1925],['sofocó una revuelta sin disparar un tiro, que es lo más difícil',1815,2026],['salvó la bandera de su regimiento y a medio regimiento con ella',1815,1950],['reorganizó el Estado Mayor y sobrevivió al intento',1900,2026]],
  B:[['ha prestado a la Corona sin pedir garantías (o casi)',1815,2026],['saneó la deuda del reino y cobró la comisión justa',1815,2026],['da trabajo, con puntualidad, a media provincia',1850,2026],['sostiene la mejor flota mercante del puerto',1815,1960]],
  L:[['redactó el código que los jueces citan sin haberlo leído',1815,1930],['presidió el Alto Tribunal veinte años sin una sola sombra',1815,2026],['enseñó derecho a media Corte y a la otra mitad le dio una buena nota',1815,2026],['fue fiscal incorruptible en un país que no lo premiaba',1815,2026]],
  P:[['cortó una epidemia con vacunas y mala educación',1830,2026],['ha llenado de escuelas un valle donde antes sólo había ovejas',1850,2026],['es el tribuno más escuchado de la capital, y desde hoy, el más moderado',1850,2026],['firma los descubrimientos que honran al reino en el extranjero',1900,2026],['una artista cuya obra se estudia ya en las escuelas',1950,2026]]
};
NB.candidatos = function(E){
  const N=NB.asegura(E);
  if(N.cand && N.cand.a===E.anio && N.cand.n===N.casas.length+N.vac.length) return N.cand.l;
  const r=U.mulberry(U.hash(E.seed+'|nobcand|'+E.anio));
  const pick=l=>l[Math.floor(r()*l.length)];
  let ks=K.slice(); const l=[]; const evita=[];
  for(let i=0;i<3;i++){
    const sec=ks.splice(Math.floor(r()*ks.length),1)[0];
    const ms=MERITOS[sec].filter(m=>E.anio>=m[1]&&E.anio<=m[2]);
    const sx=r()<NB.pF(E.anio)?'F':'M', nac=E.anio-Math.round(34+r()*30);
    const ap=NB.apellido(E,r,evita); evita.push(ap);
    const pila=D.nombrePila(sx,nac,r);
    const pesos=E.anio<1900?[34,26,22,14,4]:E.anio<1975?[38,28,22,10,2]:[44,30,18,8,0];
    let t=0; pesos.forEach(w=>t+=w); let v=r()*t, rg=0; for(let j=0;j<5;j++){ v-=pesos[j]; if(v<=0){ rg=j; break; } }
    let lugar=null, vac=null;
    const vv=N.vac.filter(x=>x.rg<=rg).sort((a,b)=>b.rg-a.rg)[0];
    if(vv && r()<.4){ vac=vv.id; lugar=vv.lugar; rg=vv.rg; }
    if(!lugar) lugar=NB.lugar(E,r,l.map(x=>x.lugar));
    let voz=null;
    const cv=S.Corte&&S.Corte.dato(E,sec);
    if(i===0 && cv && cv.lea>=60 && E.anio-cv.ent>=6){ voz=sec; }
    const cd={sec,sx,nac,ap,pila,rg,lugar,vac,mer:pick(ms.length?ms:MERITOS[sec])[0],voz:null};
    if(voz){ cd.voz=voz; cd.ap=cv.n; cd.pila=cv.pila; cd.sx=cv.sx||sx; cd.nac=cv.nac; cd.mer='lleva '+(E.anio-cv.ent)+' años en palacio y ya es de la casa'; cd.rg=Math.min(cd.rg,cv.cap>=70?3:2); if(cd.vac&&NB.vacante(E,cd.vac).rg!==cd.rg){ cd.vac=null; cd.lugar=NB.lugar(E,r,l.map(x=>x.lugar)); } }
    l.push(cd);
  }
  N.cand={a:E.anio,n:N.casas.length+N.vac.length,l};
  return l;
};
/* lo que cuesta de honor y lo que da */
NB.costeHonor = (E,rg,vac,venta)=> NB.RANGOS[rg].coste*(vac?.5:1)*(venta?2.2:1)*(NB.asegura(E).honor<35?1.2:1);
NB.gratitud = (E,rg)=> r1(NB.RANGOS[rg].premio*NB.fHonor(E));
/* el precio baja con el honor y con cada venta reciente (el mercado se satura) */
NB.saturacion = function(E){ const N=NB.asegura(E); const n=(N.vent||[]).filter(a=>E.anio-a<10).length; return cl(1-.09*n,.35,1); };
NB.precio = function(E,rg){ const R=NB.RANGOS[rg]; return R.precio==null?null:Math.round(R.precio*cl(.55+.6*NB.asegura(E).honor/100,.6,1.15)*NB.saturacion(E)*100)/100; };

/* ── conceder, vender, retirar, revertir ── */
NB.conceder = function(E,cd,o){
  o=o||{};
  const N=NB.asegura(E), R=NB.RANGOS[cd.rg];
  if(cd.vac){ N.vac=N.vac.filter(x=>x.id!==cd.vac); }
  const c=NB.nueva(E,{rg:cd.rg,sec:cd.sec,orig:o.orig||'merced',ap:cd.ap,pila:cd.pila,sx:cd.sx,nac:cd.nac,lugar:cd.lugar,pid:cd.pid,rnd:NB.rng(E,'c'+N.nid+'|'+cd.ap)});
  if(o.orig==='compra'){ c.lea=cl(c.lea-6,3,98); c.amb=cl(c.amb+8,3,98); }
  N.honor=cl(N.honor-NB.costeHonor(E,cd.rg,!!cd.vac,o.orig==='compra'),0,100);
  if(o.orig==='compra') N.vend++; else N.n++;
  /* (la gratitud del socio la da quien concede, en el efecto de su opción) */
  /* las casas antiguas llevan mal que se reparta el honor */
  if(cd.rg>=2){ const m=(cd.rg-1)*.7*(N.honor<50?1.6:1); N.casas.forEach(x=>{ if(x!==c && x.orig==='antigua' && x.rg<=cd.rg) x.lea=cl(x.lea-m,3,98); }); }
  if(cd.voz && S.Corte) S.Corte.honrar(E,cd.voz);
  N.casas.sort(NB.orden); N.cand=null;
  const g=NB.cargo(c);
  NB.anota(E,(o.orig==='compra'?'Compra el título ':'Recibe el título ')+'de '+g.n+' de '+c.lugar+' '+c.jefe.pila+' '+c.ap+'.');
  S.Gaceta && S.Gaceta.add(E,(o.orig==='compra'?'Un título, a buen precio':'Una nueva merced'),U.cap(c.jefe.pila+' '+c.ap)+', '+g.n+' de '+c.lugar+'.','politica',1);
  return c;
};
NB.vender = function(E,rg){
  const N=NB.asegura(E), r=NB.rng(E,'v'+N.vend+'|'+rg);
  const sec=r()<.62?'B':K[Math.floor(r()*5)];
  const sx=r()<NB.pF(E.anio)?'F':'M', nac=E.anio-Math.round(36+r()*26);
  const cd={sec,sx,nac,ap:NB.apellido(E,r),pila:D.nombrePila(sx,nac,r),rg,lugar:NB.lugar(E,r),vac:null};
  (N.vent=N.vent||[]).push(E.anio); if(N.vent.length>24) N.vent.shift();
  return NB.conceder(E,cd,{orig:'compra'});
};
NB.retirar = function(E,id){
  const N=NB.asegura(E), c=NB.casa(E,id); if(!c) return null;
  const R=NB.RANGOS[c.rg];
  N.casas=N.casas.filter(x=>x!==c);
  N.vac.push({id:c.id,ap:c.ap,lugar:c.lugar,rg:c.rg,desde:c.desde,hasta:E.anio,fort:c.fort,sec:c.sec,jefe:{pila:c.jefe.pila,sx:c.jefe.sx},orig:c.orig,quitado:true});
  if(N.vac.length>12) N.vac.shift();
  if(c.pid){ const p=E.casa.p[c.pid]; if(p) p.dq=null; }
  N.casas.forEach(x=>{ x.lea=cl(x.lea-(1.5+c.rg*.9),3,98); x.amb=cl(x.amb+1,3,98); });
  N.honor=cl(N.honor+1,0,100); N.sel=null;
  NB.anota(E,'La Corona retira el título de '+R.n+' de '+c.lugar+' a la casa '+c.ap+'.');
  return c;
};
/* un aumento de armas: la Corona añade una figura al escudo de la casa (un cantón), a bajo precio de honor */
NB.aumentar = function(E,id,ix){
  const N=NB.asegura(E), c=NB.casa(E,id); if(!c || c.aum) return false;
  c.aum=ix; c.lea=cl(c.lea+9,3,98); c.amb=cl(c.amb-2,3,98);
  N.honor=cl(N.honor-.4,0,100);
  const car=S.Heraldica && S.Heraldica.CARGAS[ix];
  NB.anota(E,'La casa '+c.ap+' recibe un aumento de armas'+(car?': '+car.un+' en el cantón del escudo':'')+'.');
  return true;
};
/* las tierras de una casa extinguida (en T) */
NB.tierras = v=> r1([.15,.25,.40,.60,.90][v.rg]*Math.max(.4,v.fort/60)*100)/100;
NB.revertir = function(E,vid){
  const N=NB.asegura(E), v=NB.vacante(E,vid); if(!v) return 0;
  N.rev++; N.honor=cl(N.honor+2,0,100);
  return NB.tierras(v);
};
NB.rehabilitar = function(E,vid,sec,o){
  const N=NB.asegura(E), v=NB.vacante(E,vid); if(!v) return null;
  const r=NB.rng(E,'rh'+vid);
  const cd={sec,sx:r()<NB.pF(E.anio)?'F':'M',nac:E.anio-Math.round(36+r()*26),ap:NB.apellido(E,r),rg:v.rg,lugar:v.lugar,vac:v.id};
  cd.pila=D.nombrePila(cd.sx,cd.nac,r);
  return NB.conceder(E,cd,{orig:(o&&o.orig)||'merced'});
};
/* un título pasa a un rango más alto */
NB.ascender = function(E,id){
  const N=NB.asegura(E), c=NB.casa(E,id); if(!c||c.rg>=4) return null;
  c.rg++; N.honor=cl(N.honor-NB.RANGOS[c.rg].coste*.8,0,100); N.n++;
  c.lea=cl(c.lea+12,3,98); c.amb=cl(c.amb-8,3,98); c.fort=cl(c.fort+6,4,100);
  N.casas.sort(NB.orden);
  NB.anota(E,'La casa '+c.ap+' asciende a '+NB.RANGOS[c.rg].N+' de '+c.lugar+'.');
  S.Gaceta && S.Gaceta.add(E,'Un ascenso en la nobleza','La casa '+c.ap+' pasa a ser '+NB.RANGOS[c.rg].N+' de '+c.lugar+'.','politica',1);
  return c;
};
/* los títulos vendidos en el destierro piden, al volver, ser de verdad */
NB.reconocerDestierro = function(E,frac){
  const N=NB.asegura(E), l=(N.destl||[]).slice().sort((a,b)=>b-a), n=Math.round(l.length*frac), r=NB.rng(E,'dest');
  l.slice(0,n).forEach(rg=>{ NB.nueva(E,{rg, sec:r()<.55?'B':K[Math.floor(r()*5)], orig:'destierro', rnd:r}); N.honor=cl(N.honor-NB.RANGOS[rg].coste*.7,0,100); });
  N.dest=0; N.destl=[]; N.casas.sort(NB.orden);
  if(n) NB.anota(E,'La Corona reconoce '+n+' título'+(n>1?'s':'')+' del destierro.');
  return n;
};
/* lo que apacigua a una casa descontenta */
NB.apaciguar = function(E,c,d){ c.lea=cl(c.lea+d,3,98); c.amb=cl(c.amb-d*.5,3,98); };
NB.sinReparos = function(E,rg){ const N=NB.asegura(E); return N.veda>=E.anio ? 'Hay una veda de concesiones hasta '+N.veda+'.' : null; };

NB.preparar = function(E,id){ NB.asegura(E).sel=id; return id; };

/* el socio con menos confianza (para sugerir a quién agradecer) */
NB.socioFlojo = function(E){ let w=null,m=1e9; K.forEach(k=>{ if(E.pil[k]<m){ m=E.pil[k]; w=k; } }); return w; };

})();
