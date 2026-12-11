/* CASA REAL, S. A. — el Parlamento: escaños, elecciones, gobierno, presidente y la audiencia semanal con él */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const PL = (S.Parl = {});
const EV = ()=>S.Eventos;
const PA = ()=>D.PARL;

/* ── títulos y plantillas ── */
PL.cam = E=> PA().camara(E.meta.esc,E.anio);
PL.tit = E=> PA().titulo(E.meta.esc,E.anio);
PL.cargo = function(E,pm){
  pm = pm || (E.parl&&E.parl.pm);
  const ti=PL.tit(E), f=!!(pm && pm.sx==='F');
  const c=f?ti.cf:ti.cm, art=f?'la':'el';
  return {c, art, t:art+' '+c, T:U.cap(art+' '+c), del:(f?'de la ':'del ')+c, al:(f?'a la ':'al ')+c, nombre:f?ti.f:ti.m};
};
/* la cámara alta (sólo como telón de fondo de algunos sucesos): nombre según el escenario */
PL.ALTA = {
  continental:{n:'el Senado', del:'del Senado', al:'al Senado', mi:'senador', mis:'senadores'},
  atlantico:  {n:'la Cámara de los Pares', del:'de la Cámara de los Pares', al:'a la Cámara de los Pares', mi:'par', mis:'pares'},
  alpino:     {n:'el Consejo de los Cantones', del:'del Consejo de los Cantones', al:'al Consejo de los Cantones', mi:'consejero cantonal', mis:'consejeros cantonales'}
};
PL.alta = E=> PL.ALTA[E.meta.esc]||PL.ALTA.continental;
PL.tokens = function(E){
  const cam=PL.cam(E), pm=E.parl&&E.parl.pm, cg=PL.cargo(E,pm);
  const alt=PL.alta(E);
  return { camara:cam.n, Camara:U.cap(cam.n), delCamara:cam.del, alCamara:cam.al,
    alta:alt.n, Alta:U.cap(alt.n), delAlta:alt.del, alAlta:alt.al, miAlta:alt.mi, misAlta:alt.mis,
    cargoPM:cg.c, pmT:cg.t, PmT:cg.T, delPm:cg.del, alPm:cg.al,
    pm: pm?pm.n:'el presidente', pmN: pm? cg.t+' '+pm.n : 'el jefe del gobierno', delPmN: pm? cg.del+' '+pm.n : 'del jefe del gobierno',
    partidoGob: E.gob ? D.EP.nomGob(E.gob,E.anio) : '' };
};
PL.nomBloque = (E,k)=> PA().nom(k,E.anio);
PL.col = k=> PA().COL[k];
PL.ks = E=> PA().ORDEN.filter(k=>PA().disp(k,E.anio));

/* ── pesos electorales: cómo está el ánimo del país y quién lo capta ── */
PL.pesos = function(E){
  const y=E.anio, ep=D.EP, dem=ep.dem(y), r=E.rei, pil=E.pil;
  const w={
    orden:    1.0 + (r.ec>55?.5:0) + (pil.A>55?.3:0),
    reforma:  .9 + (pil.L>50?.4:0) + (r.pg>50?.3:0),
    progreso: y>=1880 ? .5 + (pil.P<45?.9:0) + dem*.6 + (r.ec<45?.5:0) : 0,
    nacion:   y>=1860 ? .3 + (pil.S<45?.3:0) + (r.pr>50?.7:0) + (r.gu>0?.6:0) : 0,
    reaccion: y<=1960 ? Math.max(0, .45 + (r.pr>55?.6:0) - dem*.5) : 0,
    rep:      y>=1840 ? .07 + .75*Math.max(0,(r.pr-35)/65) + .45*Math.max(0,(45-pil.P)/45) + (r.es>35?.2:0) : 0
  };
  /* el gobierno cobra por lo bien o mal que va el país */
  if(E.gob && w[E.gob]){
    const inc=U.clamp((r.ec-50)/100 + (pil.P-50)/100 - (r.pr-40)/100, -.3, .3);
    w[E.gob]*= (1+inc);
  }
  return w;
};

/* reparto de escaños (el reparto usa el RNG sólo si hay ruido) */
PL.repartir = function(E,w,o){
  o=o||{};
  const y=E.anio, ks=PL.ks(E).filter(k=>w[k]>0);
  if(!ks.length) return {esc:{}, votos:{}};
  const sist=U.interp(PA().SIST,y);
  const ruido=o.ruido==null?.30:o.ruido;
  const v={}; let tot=0;
  ks.forEach(k=>{
    let x=w[k]*(ruido>0?Math.exp(ruido*U.norm(E)):1);
    if(o.manip===1 && k===o.gob) x*=1.6;
    else if(o.manip===1 && (k==='rep'||k==='progreso'||k==='nacion')) x*=.7;
    if(o.manip===.5){ x*= (k==='orden'||k==='reforma') ? 1.35 : .55; }
    v[k]=x; tot+=x;
  });
  ks.forEach(k=>{ v[k]/=tot; });
  if(sist<1.3){ let t2=0; ks.forEach(k=>{ if(v[k]<.03) v[k]=0; t2+=v[k]; }); ks.forEach(k=>{ v[k]/=t2; }); }
  let t3=0; const q={};
  ks.forEach(k=>{ q[k]=v[k]>0?Math.pow(v[k],sist):0; t3+=q[k]; });
  const N=PA().N, esc={}; let asig=0; const rem=[];
  ks.forEach(k=>{ const x=q[k]/t3*N; esc[k]=Math.floor(x); asig+=esc[k]; rem.push([k,x-Math.floor(x)]); });
  rem.sort((a,b)=>b[1]-a[1]);
  for(let i=0; asig<N; i=(i+1)%rem.length){ esc[rem[i][0]]++; asig++; }
  ks.forEach(k=>{ if(!esc[k]) delete esc[k]; });
  return {esc, votos:v};
};

/* coalición de mayoría a partir de un bloque: se le suman los vecinos ideológicos hasta llegar a 51 */
PL.coalicion = function(E,k,esc){
  esc=esc||(E.parl&&E.parl.esc)||{};
  const y=E.anio, eje=PA().EJE;
  /* un partido no entra como socio de otro más pequeño que él: gobierna el que encabeza */
  const cand=PL.ks(E).filter(x=>x!==k && x!=='rep' && (esc[x]||0)>0 && (esc[x]||0)<(esc[k]||0)).sort((a,b)=>Math.abs(eje[a]-eje[k])-Math.abs(eje[b]-eje[k]));
  const bl=[k]; let tot=esc[k]||0;
  for(const x of cand){ if(tot>=PA().MAYORIA || bl.length>=3) break; bl.push(x); tot+=esc[x]; }
  return {bloques:bl, esc:tot, mayoria:tot>=PA().MAYORIA, socios:bl.length-1};
};
/* el bloque (no el actual) que podría reunir una mayoría con menos socios */
PL.alternativa = function(E,excl,esc){
  esc=esc||(E.parl&&E.parl.esc)||{};
  let mejor=null;
  PL.ks(E).filter(k=>k!=='rep' && k!==excl && (esc[k]||0)>0).forEach(k=>{
    const c=PL.coalicion(E,k,esc); if(!c.mayoria) return;
    const s=(c.socios)*10 - (esc[k]||0);
    if(!mejor || s<mejor.s) mejor={k, coal:c, s};
  });
  return mejor;
};
PL.plural = function(E,esc,sinRep){
  const ks=Object.keys(esc).filter(k=>!(sinRep&&k==='rep')).sort((a,b)=>esc[b]-esc[a]);
  return ks[0]||null;
};
PL.escTxt = function(E,esc){
  return Object.keys(esc).filter(k=>esc[k]>0).sort((a,b)=>esc[b]-esc[a]).map(k=>PL.nomBloque(E,k)+' '+esc[k]).join(', ');
};

/* ── el presidente del gobierno ── */
PL.nuevoPM = function(E,k,o){
  o=o||{};
  const y=E.anio;
  const sx=(y>=1975 && U.chance(E, y>=2005?.30:.14)) ? 'F' : 'M';
  const nac=y-U.ri(E,48,66);
  const nom=D.nombrePila(sx,nac,()=>U.r(E))+' '+U.pick(E,D.APELLIDOS);
  const R=PA().RASGOS, pool=PA().BUENOS.concat(PA().MALOS);
  const rs=[U.pick(E,pool)];
  if(U.chance(E,.7)){ const op=(R[rs[0]].b?PA().MALOS:PA().BUENOS).filter(x=>x!==rs[0]); rs.push(U.pick(E,op)); }
  let cap=50+U.norm(E)*14; rs.forEach(r=>{ cap+=(R[r].cap||0); });
  cap=U.clamp(Math.round(cap),15,95);
  const conf0 = o.modo==='corona' ? 54 : o.modo==='urnas' ? 46 : 50;
  return {n:nom, sx, k, desde:y, nac, conf:U.clamp(Math.round(conf0+U.norm(E)*8),20,80), cap, ras:rs, aud:null};
};
PL.rasgo = (pm,campo)=> (pm.ras||[]).reduce((a,r)=>a+((PA().RASGOS[r]||{})[campo]||0),0);

/* ── estabilidad del gobierno ── */
PL.estabObjetivo = function(E){
  const P=E.parl, pm=P&&P.pm; if(!pm) return 55;
  const tot=P.gobEsc||0, socios=Math.max(0,(P.coal||[]).length-1);
  let t=25+1.2*(tot-30)-5*socios;
  t+=(pm.conf-50)*.2 + PL.rasgo(pm,'estab');
  if(E.rei.pr>60) t-=8; else if(E.rei.pr<35) t+=5;
  if(E.rei.es>40) t-=5;
  if(E.reg<=1) t=Math.max(t,62);
  return U.clamp(t,5,95);
};

/* ── crear / actualizar el estado parlamentario ── */
PL.asegurar = function(E,k0){
  if(E.fase!=='reinando' || E.reg<1) return null;
  let P=E.parl;
  if(!P){ P=E.parl={mayoria:null, prox:E.anio+U.ri(E,3,5), ultima:E.anio}; }
  if(!P.hist) P.hist=[];
  if(!P.esc){
    const k=k0||E.gob||P.mayoria||'orden';
    const w=PL.pesos(E); w[k]=(w[k]||.3)+1.3;
    const r=PL.repartir(E,w,{ruido:.15});
    P.esc=r.esc; P.votos=r.votos;
    P.part=Math.round(U.clamp(36+42*D.EP.dem(E.anio),25,94));
    P.plural=PL.plural(E,P.esc,true); P.mayoria=P.mayoria||P.plural;
    if(!P.hist.length) P.hist.push({a:E.anio, esc:{...P.esc}, part:P.part, plural:P.plural});
  }
  if(!P.pm){
    const k=k0||E.gob||P.mayoria||'orden';
    PL.instalar(E,k,{modo:'carga'});
  }
  if(P.estab==null) P.estab=Math.round(PL.estabObjetivo(E));
  return P;
};
PL.crear = function(E,k){
  if(E.reg<1) { E.parl=null; return null; }
  k=k||E.gob||'orden';
  E.parl={mayoria:k, prox:E.anio+U.ri(E,3,5), ultima:E.anio, hist:[]};
  PL.asegurar(E,k);
  if(E.reg>=2){ E.gob=k; E.gobDesde=E.anio; }
  return E.parl;
};
/* pone al frente del gobierno a un presidente del bloque k */
PL.instalar = function(E,k,o){
  const P=E.parl;
  const co=PL.coalicion(E,k,P.esc);
  P.coal=co.bloques; P.gobEsc=co.esc;
  const mant=!!(o&&o.mantener&&P.pm&&P.pm.k===k);
  P.pm=mant ? P.pm : PL.nuevoPM(E,k,o);
  P.estab=Math.round(PL.estabObjetivo(E));
  if(!mant && S.Consejo) S.Consejo.alInstalar(E,k,o);   // el gabinete cambia con el presidente
  return P.pm;
};
/* un gobierno nuevo (llamado desde RG.setGob y desde los eventos de la Corona) */
PL.formar = function(E,k,o){
  if(E.reg<1) return null;
  if(!E.parl) PL.asegurar(E,k);
  const P=E.parl;
  const viejo=P.pm;
  const pm=PL.instalar(E,k,o);
  if(viejo && viejo!==pm){
    const cg=PL.cargo(E,pm);
    S.Cronica.anota(E,'gobierno',U.cap(cg.nombre.toLowerCase())+' '+pm.n+' ('+PL.nomBloque(E,k).toLowerCase()+') forma gobierno.',1);
  }
  return pm;
};

/* ── las elecciones ── */
PL.celebrar = function(E,o){
  o=o||{};
  PL.asegurar(E);
  const P=E.parl, y=E.anio, GA=S.Gaceta;
  const antes={...(P.esc||{})};
  const gobK=(P.pm&&P.pm.k)||E.gob||'orden';
  const manip=P.manip||0;
  const r=PL.repartir(E,PL.pesos(E),{manip, gob:gobK});
  P.esc=r.esc; P.votos=r.votos;
  P.part=Math.round(U.clamp(36+42*D.EP.dem(y)+U.norm(E)*3-(E.rei.pr>60?5:0)-(E.rei.es>40?3:0),25,94));
  P.plural=PL.plural(E,P.esc,true);
  P.mayoria=P.plural;
  P.ultima=y; P.prox=y+U.ri(E,4,5); P.manip=0; P.apertura=null;
  P.hist.push({a:y, esc:{...P.esc}, part:P.part, plural:P.plural, manip});
  if(P.hist.length>14) P.hist.shift();
  const txt=PL.escTxt(E,P.esc), nom=PL.nomBloque(E,P.plural);
  const rep=P.esc.rep||0;
  const res={a:y, antes, esc:{...P.esc}, part:P.part, plural:P.plural, rep, txt, manip};
  /* efectos en el reino */
  if(rep>=30){ E.rei.pr=U.clamp(E.rei.pr+5,0,100); GA.add(E,'Los republicanos, a las puertas del Parlamento','Con '+rep+' escaños, el partido que pide la república es ya una fuerza de primer orden.','politica',3); }
  else if(rep>=18) E.rei.pr=U.clamp(E.rei.pr+2,0,100);
  S.Cronica.anota(E,'eleccion','Elecciones de '+y+' ('+PL.cam(E).n+'): '+txt+'. Participación del '+P.part+' %.',2);
  /* ¿qué pasa con el gobierno? */
  const co=PL.coalicion(E,gobK,P.esc);
  res.cont = false; res.minoritario=false; res.coal=co;
  if(E.reg<=1){
    /* cámara consultiva: el gobierno es del rey y no cambia con las urnas */
    P.coal=co.bloques; P.gobEsc=co.esc;
    GA.add(E,'Elecciones: gana '+PL.nomBloque(E,P.plural).toLowerCase(),'La cámara de notables queda así: '+txt+'. El rey conserva a sus ministros.','politica',2);
    res.cont=true;
  } else if(P.plural===gobK || co.mayoria){
    /* el gobierno sigue: o tiene la mayoría o sigue siendo el más votado */
    P.coal=co.bloques; P.gobEsc=co.esc;
    res.cont=true; res.minoritario=!co.mayoria;
    GA.add(E,co.mayoria?'Las urnas confirman al gobierno':'El gobierno gana sin mayoría',(co.mayoria?'La coalición de '+PL.nomBloque(E,gobK).toLowerCase()+' revalida su mandato con '+co.esc+' escaños.':PL.nomBloque(E,gobK)+' sigue siendo la primera fuerza, pero sin mayoría propia. Habrá que negociar.')+' ('+txt+'.)','politica',2);
    if(co.mayoria) E.rei.pr=Math.max(0,E.rei.pr-2);
    P.estab=Math.round(PL.estabObjetivo(E));
  } else {
    res.cont=false;
    GA.add(E,'Elecciones: gana '+nom.toLowerCase(),'Resultado: '+txt+'. Corresponde a la Corona encargar el gobierno.','politica',3);
  }
  P.res=res;
  return res;
};

/* ¿quién debe formar gobierno si las urnas cambian de signo? (ctx para el evento) */
PL.ctxEncargo = function(E,res){
  const P=E.parl, k=res.plural, prev=(P.pm&&P.pm.k)||E.gob||'orden';
  const co=PL.coalicion(E,k,P.esc);
  const alt=co.mayoria ? null : PL.alternativa(E,k,P.esc);
  return { extra:{
    mayoria:k, gobNuevo:PL.nomBloque(E,k), gobViejo:PL.nomBloque(E,prev),
    escTxt:PL.escTxt(E,P.esc), escPlural:P.esc[k]||0, falta:Math.max(0,PA().MAYORIA-(P.esc[k]||0)),
    coalOk:co.mayoria?1:0, solo:co.bloques.length<=1?1:0, coalN:co.esc, coalTxt:co.bloques.map(b=>PL.nomBloque(E,b)).join(' + '), aliTxt:co.bloques.filter(b=>b!==k).map(b=>PL.nomBloque(E,b)).join(' y '),
    altK:alt?alt.k:'', altNom:alt?PL.nomBloque(E,alt.k):'', altTxt:alt?alt.coal.bloques.map(b=>PL.nomBloque(E,b)).join(' + '):'', altN:alt?alt.coal.esc:0,
    part:P.part, rep:res.rep||0
  }};
};

/* ── fin de año (cierre) y apertura (año nuevo) ── */
PL.cierre = function(E){
  if(E.fase!=='reinando' || E.reg<1) return;
  const P=PL.asegurar(E); if(!P || !P.pm) return;
  const pm=P.pm, y=E.anio, GA=S.Gaceta, R=PA().RASGOS;
  /* confianza: se enfría sin audiencias y tiende a la cordialidad */
  if(pm.aud!==y) pm.conf=U.clamp(pm.conf-2.5,0,100);
  pm.conf=U.clamp(pm.conf+(50-pm.conf)*.03,0,100);
  /* estabilidad hacia lo que mande la aritmética del hemiciclo */
  P.estab=U.clamp(P.estab+(PL.estabObjetivo(E)-P.estab)*.35+U.norm(E)*3,0,100);
  /* el presidente deja huella en el reino */
  E.rei.ec=U.clamp(E.rei.ec+(pm.cap-55)*.02+PL.rasgo(pm,'ec'),0,100);
  const dco=PL.rasgo(pm,'co'); if(dco) E.rei.co=U.clamp(E.rei.co+dco,0,100);
  /* sintonía o distancia con la Corona */
  if(E.reg>=2){
    if(pm.conf>=65) S.Socios.mod(E,{id:'pm_sintonia',n:'Gobierno y Corona en sintonía',a:2,t:{L:+1.5},ic:'sobre'});
    else if(pm.conf<25) S.Socios.mod(E,{id:'pm_distancia',n:'Gobierno y Corona distanciados',a:2,t:{L:-1.5,P:-.5},ic:'sobre'});
  }
  /* el escándalo del presidente */
  if(pm.ras.indexOf('corrupto')>=0 && U.chance(E,.06) && !E.ev.cola.some(c=>c.id==='par_escandalo_pm')) EV().encolar(E,'par_escandalo_pm',{},6);
  /* relevo: edad, salud o cansancio */
  const mand=y-pm.desde;
  if(mand>=3 && U.chance(E,Math.min(.5,.02+.028*Math.max(0,mand-3))) && !E.ev.cola.some(c=>c.id==='par_relevo_pm')){
    if(E.reg<=2) EV().encolar(E,'par_relevo_pm',{},6);
    else { const viejo=pm; PL.formar(E,viejo.k,{modo:'relevo'}); GA.add(E,'Relevo al frente del gobierno',viejo.n+' deja la presidencia tras '+mand+' años. Le sucede '+P.pm.n+', de su mismo partido.','politica',2); }
  }
  /* moción de censura: sólo cuando el gobierno depende de la cámara */
  if(E.reg>=2 && P.estab<50 && U.chance(E,(50-P.estab)/260) && !E.ev.cola.some(c=>c.id==='crisis_ministerial')){
    EV().encolar(E,'crisis_ministerial',{extra:{motivo:'mocion'}},6);
  }
};
PL.apertura = function(E){
  if(E.fase!=='reinando' || E.reg<1 || !E.parl) return null;
  const P=PL.asegurar(E), y=E.anio;
  /* antes de las urnas, el viejo juego del siglo XIX: ¿limpias o «preparadas»? */
  if(E.reg<=2 && y<=1930 && y===P.prox-1 && !E.ev.cola.some(c=>c.id==='par_manipulacion')) EV().encolar(E,'par_manipulacion',{},4);
  /* urnas */
  if(y>=P.prox){
    const prev=(P.pm&&P.pm.k)||'orden';
    const res=PL.celebrar(E);
    if(E.reg>=2 && !res.cont){
      const sin = (res.coal && !res.coal.mayoria) && res.esc[res.plural]<PA().MAYORIA-14 && E.reg>=3;
      if(sin) EV().encolar(E,'crisis_institucional',PL.ctxEncargo(E,res),7);
      else EV().encolar(E,'encargo_gobierno',PL.ctxEncargo(E,res),7);
    }
    return res;
  }
  return null;
};
PL.disolver = function(E){
  const P=E.parl; if(!P) return;
  P.prox=E.anio+1;
  if(E.reg<=2 && E.anio<=1930 && !E.ev.cola.some(c=>c.id==='par_manipulacion')) EV().encolar(E,'par_manipulacion',{},4);
};

/* ── encuesta: sólo la conoce quien tiene la confianza del presidente ── */
PL.encuesta = function(E){
  const P=E.parl; if(!P||!P.pm || P.pm.conf<50) return null;
  const r=PL.repartir(E,PL.pesos(E),{ruido:0, manip:0, gob:P.pm.k});
  return r.esc;
};

/* ── la audiencia semanal ── */
PL.razonAudiencia = function(E){
  if(E.fase==='fin') return 'La partida ha terminado.';
  if(E.fase!=='reinando' || !E.parl || !E.parl.pm) return 'No hay gobierno con el que despachar.';
  if(E.ev.pend || E.ev.res) return 'Resuelve primero el asunto pendiente.';
  if(E.parl.pm.aud===E.anio) return 'Ya has recibido a '+PL.cargo(E).t+' este año.';
  return null;
};
PL.probAudiencia = function(E,tk,q){
  const T=PA().TEMA[tk], op=T&&T.op[q], pos=PA().POSTURAS[q], pm=E.parl&&E.parl.pm;
  if(!op || !pos || !pm) return 0;
  let p=pos.base+.0045*(pm.conf-50)+PL.rasgo(pm,pos.k);
  p+=U.clamp(-.055*op.izq*(PA().EJE[pm.k]||0),-.14,.14);
  p+=[0,.06,.02,-.04,-.08][E.reg]||0;
  if(op.dial && !S.Regimen.controla(E,op.dial.k)) p-=.03;
  return U.clamp(p,.08,.92);
};
PL.catP = p=> p>=.7?'Muy probable':p>=.55?'Probable':p>=.4?'Incierto':'Poco probable';
/* los temas de la semana, por relevancia */
PL.temas = function(E,n){
  const lista=PA().TEMAS.filter(t=>!t.cond||t.cond(E)).map(t=>({k:t.k, nom:t.nom, ic:t.ic, ctx:t.ctx(E), sal:t.sal(E)+(U.hash(E.seed+'|'+E.anio+'|'+t.k)%100)/900, dial:t.dial||null}));
  lista.sort((a,b)=>b.sal-a.sal);
  return lista.slice(0,n||6);
};
PL.audiencia = function(E,tk,q){
  const r=PL.razonAudiencia(E); if(r) return {error:r};
  const P=E.parl, pm=P.pm, snap=EV().snap(E), cg=PL.cargo(E,pm);
  const ctx={}; const tok=n=>EV().tpl(E,n,ctx);
  let x='', elegida='', c0=pm.conf, titulo='Audiencia semanal';
  if(q==='escuchar'){
    pm.conf=U.clamp(pm.conf+2,0,100);
    EV().aplicar(E,{L:+.5},{},'Audiencia semanal');
    x=tok(U.pick(E,PA().KO.escuchar));
    elegida='Escuchar sin más';
  } else {
    const T=PA().TEMA[tk], op=T&&T.op[q], pos=PA().POSTURAS[q];
    if(!op || !pos) return {error:'Elige un tema y un derecho.'};
    const p=PL.probAudiencia(E,tk,q);
    const ok=U.chance(E,p);
    elegida=pos.nom+': '+T.nom;
    titulo=T.nom;
    if(ok){
      const gain=(pm.ras.indexOf('servil')>=0)?PA().RASGOS.servil.gain:1;   // el servil acepta todo… y lo ejecuta peor
      const e={}; for(const k in op.e) e[k]=op.e[k]*gain;
      EV().aplicar(E,e,{},'Audiencia semanal: '+T.nom);
      x=tok(op.ok);
      if(op.dial && !S.Regimen.controla(E,op.dial.k) && typeof E.prog[op.dial.k]==='number'){
        const cur=E.prog[op.dial.k], nuevo=U.clamp(cur+op.dial.d,0,2);
        if(nuevo!==cur){ E.prog[op.dial.k]=nuevo; x+=' El Gobierno fija una nueva política: «'+D.EP.POL[op.dial.k].nom+': '+D.EP.POL[op.dial.k].vals[nuevo].toLowerCase()+'».'; }
      }
      if(op.est) P.estab=U.clamp((P.estab||50)+op.est,0,100);
      if(op.fx){ const fr=op.fx(E); if(typeof fr==='string' && fr) x+=' '+fr; }
      pm.conf=U.clamp(pm.conf+pos.conf.ok,0,100);
      if(pm.ras.indexOf('ambicioso')>=0 && q==='animar') pm.conf=U.clamp(pm.conf+1,0,100);
    } else {
      x=tok(U.pick(E,PA().KO[q]));
      let dc=pos.conf.ko; if(q==='advertir' && pm.ras.indexOf('ambicioso')>=0) dc-=2;
      pm.conf=U.clamp(pm.conf+dc,0,100);
    }
    P.ult={a:E.anio, tema:tk, q, ok};
    /* el intrigante lo cuenta */
    const leak=PL.rasgo(pm,'leak');
    if(leak && U.chance(E,leak)){
      EV().aplicar(E,{es:+3,L:-1},{},'Filtración');
      x+=' Dos días después, la conversación aparece resumida (y mejorada) en los periódicos.';
      pm.conf=U.clamp(pm.conf-1,0,100);
    }
  }
  pm.aud=E.anio;
  const dc=Math.round(pm.conf-c0);
  x+=' Confianza '+cg.del+': '+Math.round(pm.conf)+(dc?' ('+(dc>0?'+':'−')+Math.abs(dc)+')':'')+'.';
  const res={ tit:titulo, ic:'sobre', x, delta:EV().delta(snap,E), accion:true, elegida, pm:true };
  E.ev.resAcc=res;
  S.Cronica.anota(E,'audiencia','Audiencia con '+cg.t+' '+pm.n+': '+elegida+'.',1);
  return res;
};

/* ── resumen para las pantallas ── */
PL.resumen = function(E){
  const P=E.parl; if(E.fase!=='reinando' || !P || !P.esc || !P.pm) return null;
  const y=E.anio, suf=PA().sufragio(y), cg=PL.cargo(E,P.pm);
  const blocs=PL.ks(E).filter(k=>(P.esc[k]||0)>0 || k===P.pm.k).map(k=>({k, nom:PL.nomBloque(E,k), esc:P.esc[k]||0, col:PL.col(k), gob:(P.coal||[]).indexOf(k)>=0}));
  return { cam:PL.cam(E), cargo:cg, pm:P.pm, blocs, suf, prox:P.prox, ultima:P.ultima, part:P.part, estab:P.estab, gobEsc:P.gobEsc||0, coal:P.coal||[],
    mayoria:(P.gobEsc||0)>=PA().MAYORIA, enc:PL.encuesta(E), hist:P.hist||[], aud:P.pm.aud===y, caracter:PA().CARACTER[E.reg]||'' };
};

/* ── compatibilidad con partidas guardadas antes del Parlamento ── */
PL.migrar = function(E){
  if(!E) return E;
  try{
    if(E.fase==='reinando' && E.reg>=1) PL.asegurar(E);
    if(E.fase==='exilio' && E.ex) S.Empresa && S.Empresa.asegurar && S.Empresa.asegurar(E);
  }catch(x){ console.error(x); }
  return E;
};
})();
