/* CASA REAL, S. A. — el Plan de la Corona: la Junta general de socios aprueba un objetivo a medio plazo, con premio y castigo */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const PL = (S.Plan = {});
D.PLANES = D.PLANES || []; D.PLANID = D.PLANID || {};
D.plan = function(def){ def.dur=def.dur||5; if(def.w==null) def.w=1; D.PLANES.push(def); D.PLANID[def.id]=def; return def; };
const EV = ()=>S.Eventos, F = ()=>S.Familia;
const K5=['A','S','B','L','P'];

PL.PRIMERA = 2;      // años de reinado antes de la primera Junta
PL.HUECO   = 3;      // años sin plan si se decide gobernar al día
PL.MAX_IMP = 4;      // impulsos (audiencias) que admite un plan
PL.RACHA   = 2;      // planes seguidos que dan «confianza de la Junta»
PL.BONO    = 3;      // años de audiencia extra con esa confianza

PL.migrar = function(E){
  if(!E.plan) E.plan = { act:null, prox:Math.max(E.anio+1,1815+PL.PRIMERA), exitos:0, fracasos:0, racha:0, hist:[], bono:0 };
  return E;
};
PL.activo = E=> (E.plan && E.plan.act && !E.plan.act.listo) ? E.plan.act : null;
PL.def = P=> P ? D.PLANID[P.id] : null;
PL.bonoAud = E=> !!(E.plan && E.plan.bono>=E.anio && E.fase==='reinando');

/* ── magnitudes que miden los planes ── */
PL.M = function(E){
  const r=E.rei, pat=r.patron && E.pot && E.pot[r.patron];
  return { ratio:r.de/Math.max(.5,r.ing||1), ec:r.ec, pg:r.pg, ej:r.ej, pt:r.pt, pr:r.pr, es:r.es, co:r.co, af:r.af, col:r.col||0, gl:r.gl||0,
    neto:S.Patri.neto(E), caja:E.casa.caja, cot:E.cot||0, reg:E.reg, guerra:(r.gu>0 || E.guerra) ? 1 : 0,
    A:E.pil.A, S:E.pil.S, B:E.pil.B, L:E.pil.L, P:E.pil.P, rel:pat?pat.rel:0, linea:F().linea(E,6).length,
    estab:(E.parl && E.parl.estab!=null) ? E.parl.estab : 50, bal:r.bal||0,
    her:(function(){ const h=F().her(E); return h ? (h.cp+h.ca)/2 : 0; })(), req:D.EP.req(E.anio) };
};

/* constructores de metas: devuelven (m,ini,st,E)→{obj,val,ok,frac,corto,txt} */
const ETQ={ratio:'Deuda',ec:'Economía',pg:'Progreso',ej:'Ejército',pt:'Prestigio',pr:'Presión social',es:'Escándalo',co:'Corrupción',af:'Afecto popular',col:'Colonias',cot:'Cotización',rel:'Relación con el protector',A:'Altar',S:'Espada',B:'Bolsa',L:'Ley',P:'Plaza',neto:'Patrimonio'};
const fv=(k,v)=> k==='ratio' ? U.fmt(v,1)+' años de ingresos' : k==='neto' ? U.M(v) : String(Math.round(v));
const mejor=(st,k,dir,cur)=>{ const b=st && (dir>0 ? (st.mx||{})[k] : (st.mn||{})[k]); return b==null ? cur : (dir>0 ? Math.max(b,cur) : Math.min(b,cur)); };
const mk=(k,obj,m,ini,dir,st)=>{
  const base=ini[k], cur=m[k], v=mejor(st,k,dir,cur), ok = dir>0 ? v>=obj-1e-9 : v<=obj+1e-9, span=Math.abs(obj-base)||1;
  const fr = dir>0 ? (v-base)/span : (base-v)/span;
  const hoy = fv(k,cur) + (Math.abs(v-cur)>=.5 ? ', lo mejor '+fv(k,v) : '');
  return { obj, val:v, ok, frac:U.clamp(fr,0,1), corto:ETQ[k]+' de '+fv(k,base)+' a '+fv(k,obj), txt:ETQ[k]+': '+hoy+' (meta '+fv(k,obj)+', al empezar '+fv(k,base)+')' };
};
PL.sube = (k,inc,tope)=> (m,ini,st)=> mk(k, Math.min(tope==null?1e9:tope, ini[k]+inc), m, ini, +1, st);
PL.baja = (k,dec,suelo)=> (m,ini,st)=> mk(k, Math.max(suelo==null?-1e9:suelo, ini[k]-dec), m, ini, -1, st);
PL.crece = (k,f)=> (m,ini,st)=> mk(k, ini[k]*f, m, ini, +1, st);
/* acercarse a lo que exige la época a un socio: como mucho `max` puntos de golpe (la brecha puede ser mayor) */
PL.acerca = (k,max)=> (m,ini,st,E)=>{
  const i=K5.indexOf(k), req=Math.round((ini.req||D.EP.req(E.anio))[i]), base=ini[k], obj=Math.min(req, base+(max||9)), r=mk(k,obj,m,ini,+1,st);
  const nota = obj<req ? ' (la época exige '+req+')' : '';
  r.corto = ETQ[k]+' de '+fv(k,base)+' a '+fv(k,obj)+nota;
  r.txt = ETQ[k]+': '+fv(k,m[k])+(Math.abs(r.val-m[k])>=.5?', lo mejor '+fv(k,r.val):'')+' (meta '+fv(k,obj)+nota.replace(/^ \(/,', ').replace(/\)$/,'')+')';
  return r;
};

/* ── resumen en palabras de un efecto (para las propuestas de la Junta) ── */
const NOMK={A:'Altar',S:'Espada',B:'Bolsa',L:'Ley',P:'Plaza',pt:'prestigio',te:'Tesoro',cx:'caja de la Casa',ac:'presión de los acreedores',pr:'presión social',es:'escándalo',co:'corrupción',af:'afecto',ec:'economía',pg:'progreso',ej:'ejército',m:'conciencia',col:'colonias',gl:'gloria',de:'deuda',rel:'relación con el protector',conc:'concesiones'};
PL.txtE = function(E,e){
  if(!e) return '';
  const T=D.EP.tam(E.anio), out=[];
  Object.keys(e).forEach(k=>{
    const v=e[k]; if(typeof v!=='number' || !NOMK[k]) return;
    if(k==='te'||k==='cx'||k==='de') out.push(NOMK[k]+' '+(v>0?'+':'−')+U.M(Math.abs(v)*T));
    else out.push(NOMK[k]+' '+(v>0?'+':'−')+Math.abs(Math.round(v*10)/10));
  });
  return out.join(', ');
};

/* ── qué se puede proponer ── */
PL.disponibles = function(E){
  const m=PL.M(E), h=E.plan.hist, ult=h.length?h[h.length-1].id:null;
  return D.PLANES.filter(d=>{
    if(d.a && (E.anio<d.a[0]||E.anio>d.a[1])) return false;
    if(d.rg && (E.reg<d.rg[0]||E.reg>d.rg[1])) return false;
    if(d.esc && d.esc.indexOf(E.meta.esc)<0) return false;
    if(d.id===ult) return false;
    try{ if(d.cond && !d.cond(E,m)) return false; }catch(x){ return false; }
    return true;
  });
};
PL.oferta = function(E,n){
  const m=PL.M(E), b=S.Socios.brechas(E);
  let pool=PL.disponibles(E); const out=[], pen={};
  while(out.length<(n||3) && pool.length){
    const d=U.pesada(E,pool,x=>{
      let w=x.w; const i=x.soc?K5.indexOf(x.soc):-1;
      if(i>=0) w*=1+b.g[i]/16;
      if(x.urg) w*=1+Math.max(0,x.urg(E,m));
      if(x.soc) w*=(pen[x.soc]||1);
      return w;
    });
    if(!d) break;
    out.push(d.id); if(d.soc) pen[d.soc]=(pen[d.soc]||1)*.35;
    pool=pool.filter(x=>x.id!==d.id);
  }
  return out;
};
/* la meta tal como se vería si el plan empezase hoy */
PL.metaHoy = function(E,id){ const d=D.PLANID[id], m=PL.M(E); return d.meta(m,m,{},E); };
/* dificultad que se muestra al jugador, según lo observado en las partidas simuladas */
PL.dificultad = function(d){ const p=d.p0==null?.5:d.p0; return p>=.8?'asequible':p>=.55?'exigente':'arriesgado'; };
/* los planes fáciles dan menos premio y los difíciles más: p0 es lo que se observó en las partidas simuladas con una dedicación razonable */
PL.escala = function(d){ const p=d.p0==null?.5:d.p0; return p>=.85?.55:p>=.7?.8:p>=.5?1:1.3; };
PL.premioE = function(d){
  const f=PL.escala(d), o={};
  Object.keys(d.premio.e).forEach(k=>{
    const v=d.premio.e[k];
    if(typeof v!=='number' || k==='m'){ o[k]=v; return; }
    if(k==='te'||k==='cx'||k==='de') o[k]=Math.round(v*f*10)/10;                         // dinero: fracciones de T
    else { const r=Math.round(v*f); o[k]= r!==0 ? r : (v>0?1:-1); }                       // lo demás, enteros (nunca cero)
  });
  return o;
};

/* ── ciclo de un plan ── */
PL.adoptar = function(E,id){
  const d=D.PLANID[id]; if(!d) return null;
  PL.migrar(E);
  E.plan.act = { id, desde:E.anio, hasta:E.anio+d.dur-1, ini:PL.M(E), st:{}, imp:0 };
  E.plan.prox = E.anio + d.dur;
  S.Cronica.anota(E,'plan','La Junta aprueba el «'+d.nom+'», hasta '+E.plan.act.hasta+'.',2);
  S.Gaceta.add(E,'La Junta aprueba un plan','«'+d.nom+'»: '+PL.metaHoy(E,id).corto.toLowerCase()+' antes de que acabe '+E.plan.act.hasta+'.','politica',2);
  return E.plan.act;
};
PL.sinPlan = function(E){
  PL.migrar(E);
  E.plan.act=null; E.plan.prox=E.anio+PL.HUECO;
  S.Cronica.anota(E,'plan','La Junta decide gobernar al día, sin plan.',1);
};
PL.prog = function(E,P){
  P=P||PL.activo(E); if(!P) return null;
  const d=D.PLANID[P.id], r=d.meta(PL.M(E),P.ini,P.st||{},E,P);
  r.frac=U.clamp(r.frac==null?(r.ok?1:0):r.frac,0,1);
  return r;
};
/* cierre de ejercicio: lleva las cuentas del plan y, en el último año, lo juzga */
PL.cierre = function(E){
  const pl=E.plan, P=pl && pl.act; if(!P || P.listo) return;
  const m=PL.M(E), st=(P.st=P.st||{});
  st.n=(st.n||0)+1;
  if(m.bal>=-1e-9) st.pos=(st.pos||0)+1;
  st.esmax=Math.max(st.esmax||0,m.es);
  st.mx=st.mx||{}; st.mn=st.mn||{};
  Object.keys(m).forEach(k=>{ if(typeof m[k]!=='number') return; st.mx[k]=Math.max(st.mx[k]==null?-1e9:st.mx[k],m[k]); st.mn[k]=Math.min(st.mn[k]==null?1e9:st.mn[k],m[k]); });
  const dp=D.PLANID[P.id]; if(dp && dp.track) dp.track(m,st,E,P);
  if(m.guerra) st.guerra=(st.guerra||0)+1;
  /* bodas de Estado: alianzas matrimoniales cerradas con una casa reinante de peso */
  E.casas.forEach(h=>{ if(E.ali[h.id]!=null && E.ali[h.id]>=P.desde && h.pod>=3) st.boda=1; if(E.ali[h.id]!=null && E.ali[h.id]>=P.desde) st.bodaAny=1; });
  if(E.anio>=P.hasta){
    const r=PL.prog(E,P);
    P.listo=true; P.ok=!!r.ok; P.fin=r;
  }
};
/* apertura de año: balance del plan que terminó y nueva Junta si toca */
PL.anio = function(E){
  PL.migrar(E);
  if(E.fase!=='reinando') return;
  const pl=E.plan;
  if(pl.act && !pl.act.listo && E.anio>pl.act.hasta+1) { pl.act=null; pl.prox=E.anio+1; }      // plan huérfano (la Corona cayó y volvió)
  if(pl.act && pl.act.listo){
    const P=pl.act; pl.act=null;
    pl.hist.push({id:P.id,a0:P.desde,a1:P.hasta,ok:!!P.ok}); if(pl.hist.length>24) pl.hist.shift();
    EV().encolar(E,'plan_resultado',{id:P.id,ok:!!P.ok,a0:P.desde,a1:P.hasta,fin:P.fin&&P.fin.txt,imp:P.imp},7);
    pl.prox=E.anio;
  }
  if(!pl.act && E.anio>=pl.prox && !E.ev.cola.some(x=>x.id==='junta_plan') && !(E.ev.pend && E.ev.pend.id==='junta_plan')){
    const of=PL.oferta(E,3);
    if(of.length) EV().encolar(E,'junta_plan',{ofertas:of},6); else pl.prox=E.anio+1;
  }
};
/* el resultado se anota cuando el jugador lo lee (sus efectos los aplica el propio suceso) */
PL.registrar = function(E,ctx){
  const pl=E.plan, d=D.PLANID[ctx.id]; if(!pl||!d) return;
  if(ctx.ok){
    pl.exitos++; pl.racha++;
    if(pl.racha>=PL.RACHA){ pl.bono=E.anio+PL.BONO; }
    S.Cronica.anota(E,'plan','Se cumple el «'+d.nom+'» ('+ctx.a0+'–'+ctx.a1+').',3);
    S.Gaceta.add(E,'La Junta aprueba las cuentas','El «'+d.nom+'» se da por cumplido.','politica',3);
  } else {
    pl.fracasos++; pl.racha=0;
    S.Cronica.anota(E,'plan','No se cumple el «'+d.nom+'» ('+ctx.a0+'–'+ctx.a1+').',2);
    S.Gaceta.add(E,'La Junta reprocha a la Corona','El «'+d.nom+'» no llegó a buen puerto.','politica',2);
  }
};
PL.impulsos = E=>{ const P=PL.activo(E); return P ? PL.MAX_IMP-(P.imp||0) : 0; };
})();
