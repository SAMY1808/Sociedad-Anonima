/* CASA REAL, S. A. — la cuestión sucesoria: quién heredaría según cada ley, el agraviado que no se resigna,
   el alzamiento al morir el rey, la guerra civil y la boda que cose las dos ramas */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const SU = (S.Sucesion = {});
const F = ()=> S.Familia;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));

/* ── parámetros (se pueden tocar desde las simulaciones con SET=) ── */
SU.EFECTO  = 1;        // multiplicador del riesgo de alzamiento (0 = nunca se alza nadie)
SU.APOYO0  = 16;       // apoyo mínimo de un pretendiente agraviado (0–100)
SU.DERIVA  = -1.3;     // lo que el tiempo enfría una causa cada año
SU.P_ALZA0 = .10;      // probabilidad base de alzamiento al morir el rey (antes de sumar el apoyo)
SU.ERA_BEL = [[1815,1],[1870,1],[1914,.55],[1950,.15],[1975,0],[2026,0]];   // cuánto de belicosa es la época
SU.LEYES = {salica:'ley sálica', cognaticia:'preferencia del varón', absoluta:'primogenitura absoluta'};
SU.NIVEL = {salica:0, cognaticia:1, absoluta:2};
SU.VIVOS = ['latente','exiliado','alzado'];

/* ── el estado ── */
SU.asegura = function(E){
  if(!E.cues) E.cues = {pret:null, hist:[], cambios:[], guerras:0, victorias:0, reconc:0, convenios:0, alza:null};
  const c=E.cues;
  if(!c.hist) c.hist=[]; if(!c.cambios) c.cambios=[];
  return c;
};
SU.migrar = function(E){ SU.asegura(E); return E; };
SU.rng = (E,tag)=> U.mulberry(U.hash(E.seed+'|suc|'+tag+'|'+E.anio));
SU.anota = function(E,t){ const c=SU.asegura(E); c.hist.push({a:E.anio,t}); if(c.hist.length>14) c.hist.shift(); };
SU.bel = E=> U.interp(SU.ERA_BEL,E.anio);

/* el bando de un pretendiente: «Carlos» → carlistas; «Fernando» → fernandistas; «Miguel» → miguelistas */
const sinTildes = s=> String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'');
SU.bando = function(p){
  const w=(sinTildes(p&&p.n).toLowerCase().trim().split(/\s+/)[0])||'rey';
  let st=w.replace(/(os|o|a|e)$/,'');
  if(st.length<3) st=w;
  return {pl:st+'istas', adj:st+'ista'};
};

/* ── quién heredaría con cada ley ── */
SU.quien = function(E){
  const o={}; ['salica','cognaticia','absoluta'].forEach(l=>{ o[l]=F().heredero(E,l); });
  return o;
};
SU.divergen = function(E){
  const q=SU.quien(E), ids=new Set(Object.keys(q).map(k=>q[k]?q[k].id:0));
  return ids.size>1;
};
SU.prevision = function(E,ley){
  const actual=F().heredero(E,E.suc), nuevo=F().heredero(E,ley);
  const distinto = (!!actual!==!!nuevo) || (actual && nuevo && actual.id!==nuevo.id);
  return {actual, nuevo, cambia:!!distinto};
};
/* chips de una opción de la ley de sucesión: a quién pone en la línea y a quién aparta */
SU.chipsLey = function(E,ley){
  const f=F(), pv=SU.prevision(E,ley), out=[];
  if(pv.nuevo) out.push({k:'suc',t:'Heredaría',a:pv.nuevo.n+' ('+f.edad(E,pv.nuevo)+')',bien:null});
  else out.push({k:'suc',t:'Heredaría',a:'nadie de la línea',bien:false});
  if(pv.cambia && pv.actual) out.push({k:'suc',t:'Aparta a',a:pv.actual.n+' ('+f.edad(E,pv.actual)+')',bien:false});
  return out;
};

/* ── el pretendiente ── */
SU.viva = pr=> !!pr && SU.VIVOS.indexOf(pr.est)>=0;
SU.activo = E=>{ const pr=E.cues&&E.cues.pret; return !!pr && (pr.est==='latente'||pr.est==='exiliado') && E.fase==='reinando'; };
SU.persona = E=>{ const pr=E.cues&&E.cues.pret; return pr?F().P(E,pr.id):null; };

/* cambio de la ley (acción, suceso o referéndum): si aparta a alguien que iba a heredar, nace un agravio */
SU.reformar = function(E,ley){
  const v=E.suc; E.suc=ley; F().actualizaHeredero(E);
  return SU.cambioLey(E,v,ley);
};
SU.cambioLey = function(E,vieja,nueva){
  const c=SU.asegura(E);
  if(vieja===nueva || E.fase!=='reinando') return '';
  c.cambios.push({a:E.anio,de:vieja,k:nueva}); if(c.cambios.length>8) c.cambios.shift();
  SU.anota(E,'Cambia la ley de sucesión: '+(SU.LEYES[nueva]||nueva)+'.');
  if(S.Cronica) S.Cronica.anota(E,'ley','Cambia la ley de sucesión: '+(SU.LEYES[nueva]||nueva)+'.',3);
  const pr=c.pret;
  if(pr && SU.viva(pr) && pr.ley===nueva){          // se restablece la ley antigua: el viejo pretendiente tenía la razón
    pr.est='reconciliado'; pr.apoyo=0;
    SU.anota(E,'Se restablece la ley de siempre: la causa de '+(F().P(E,pr.id)||{n:'su pretendiente'}).n+' pierde su razón de ser.');
  }
  const antes=F().heredero(E,vieja), despues=F().heredero(E,nueva);
  if(!antes || !despues || antes.id===despues.id) return '';
  return SU.agravio(E,antes,despues,vieja,nueva);
};
SU.agravio = function(E,pers,benef,vieja,nueva){
  const c=SU.asegura(E);
  if(c.pret && SU.viva(c.pret)){ c.pret.apoyo=cl(c.pret.apoyo+8,0,100); return ''; }
  const rng=SU.rng(E,'agr'), f=F();
  const inclu = SU.NIVEL[nueva]>SU.NIVEL[vieja];                      // la reforma abre la sucesión a las mujeres…
  const bando = inclu ? ['A','S'] : ['L','P'];                        // …y entonces protestan el Altar y la Espada (si no, la Ley y la Plaza)
  const desc = bando.reduce((a,k)=>a+(100-((E.pil&&E.pil[k])||50)),0)/2;
  let ap = SU.APOYO0 + .28*desc;
  const ed=f.edad(E,pers);
  if(pers.sx==='M' && ed>=18) ap+=6;
  if(ed<14) ap-=8;
  const mon=f.mon(E);
  if(mon && pers.pa===mon.id) ap*=.6;                                  // el hijo del propio rey no se levanta contra su padre
  if(E.reg>=2) ap-=6;
  ap=cl(Math.round(ap),6,70);
  let pat=null;
  const rv=(E.casas||[]).filter(h=>h.est==='rei' && (h.relacion||0)<35);
  if(rv.length && rng()<.4){ pat=rv[Math.floor(rng()*rv.length)].id; ap+=5; }
  const b=SU.bando(pers);
  c.pret = {id:pers.id, benef:benef.id, ley:vieja, nueva, desde:E.anio, apoyo:ap, est:'latente', pat, alzas:0, derrotas:0, bando:b.pl, adj:b.adj};
  SU.anota(E,f.nombreCompleto(E,pers)+' queda apartado de la sucesión: nacen los '+b.pl+'.');
  if(S.Cronica) S.Cronica.anota(E,'sucesion',f.nombreCompleto(E,pers)+' queda apartado de la sucesión.',3);
  if(S.Eventos) S.Eventos.encolar(E,'pret_agravio',{suj:pers.id,extra:{bando:b.pl,benef:f.nombreCompleto(E,benef),edadp:String(ed)}},6);
  return f.ctx(E,pers).El+' queda apartado de la línea: ya hay quien susurra que no se resignará.';
};

/* ── tratos con el pretendiente (los usan los sucesos y la audiencia) ── */
SU.trato = function(E,k,ok){
  const c=SU.asegura(E), pr=c.pret; if(!pr || !SU.viva(pr)) return '';
  const rng=SU.rng(E,'trato'+k);
  const n=(F().P(E,pr.id)||{n:'el pretendiente'}).n;
  if(k==='renta'){
    if(rng()<.75){ pr.apoyo=cl(pr.apoyo-22,0,100); SU.anota(E,n+' acepta una renta y un título: de momento, calla.'); return 'Acepta la renta y el título. De momento, calla.'; }
    pr.apoyo=cl(pr.apoyo-8,0,100); SU.anota(E,n+' toma la renta… y sigue hablando.'); return 'Toma la renta, pero no el silencio.';
  }
  if(k==='cortes'){
    if(ok===false){ pr.apoyo=cl(pr.apoyo+6,0,100); return ''; }
    pr.apoyo=cl(pr.apoyo-14,0,100); SU.anota(E,'Las Cortes ratifican la reforma sucesoria.'); return '';
  }
  if(k==='vigilar'){ pr.apoyo=cl(pr.apoyo-5,0,100); return ''; }
  if(k==='destierro'){
    pr.est='exiliado'; pr.apoyo=cl(pr.apoyo-3,0,100);
    if(!pr.pat && rng()<.3){ const rv=(E.casas||[]).filter(h=>h.est==='rei' && (h.relacion||0)<45); if(rv.length){ pr.pat=rv[Math.floor(rng()*rv.length)].id; pr.apoyo=cl(pr.apoyo+4,0,100); } }
    SU.anota(E,n+' parte al destierro.'); return '';
  }
  if(k==='nada'){ pr.apoyo=cl(pr.apoyo+8,0,100); return ''; }
  return '';
};

/* el caso de la pragmática: el soberano sólo tiene hijas y la ley sálica llamaría a un pariente varón */
SU.casoHijas = function(E){
  const f=F(), m=f.mon(E);
  if(!m || E.fase!=='reinando' || E.suc!=='salica' || SU.activo(E)) return null;
  const hs=(m.hi||[]).map(i=>f.P(E,i)).filter(h=>h && f.vivo(h) && !h.nat && !h.renuncia && !h.claustro);
  if(hs.some(h=>h.sx==='M')) return null;
  const hija=hs.filter(h=>h.sx==='F').sort((a,b)=>a.nac-b.nac)[0];
  if(!hija) return null;
  const ley=E.anio>=1900?'absoluta':'cognaticia';
  const her=f.heredero(E,'salica'), nueva=f.heredero(E,ley);
  if(!nueva || nueva.id!==hija.id || (her && her.id===hija.id)) return null;
  return {mon:m, hija, heredero:her, ley};
};

/* ── el paso de los años ── */
SU.anio = function(E){
  const c=SU.asegura(E);
  if(E.fase!=='reinando') return;
  if(c.alza && !E.guerra){ SU.alzar(E); return; }
  const pr=c.pret; if(!pr || (pr.est!=='latente' && pr.est!=='exiliado')) return;
  const p=F().P(E,pr.id);
  if(!p || !F().vivo(p)){ SU.hereda(E,.8); return; }
  let d = SU.DERIVA + .035*((E.rei.pr||0)-40) + .022*(50-(E.pil.P||50));
  if(pr.est==='exiliado') d-=.8;
  if(E.reg>=3) d-=1.2;
  pr.apoyo=cl(pr.apoyo+d,0,100);
  if(pr.apoyo<=3){
    pr.est='olvidado'; pr.apoyo=0;
    SU.anota(E,'La causa de '+p.n+' se apaga: ya nadie la recuerda.');
    if(S.Cronica) S.Cronica.anota(E,'sucesion','Se apaga la causa de '+F().nombreCompleto(E,p)+'.',2);
  }
};
/* la causa pasa a un hijo cuando el pretendiente muere */
SU.hereda = function(E,factor){
  const c=SU.asegura(E), pr=c.pret; if(!pr) return;
  const f=F(), p=f.P(E,pr.id);
  const hs=(p?p.hi:[]).map(i=>f.P(E,i)).filter(h=>h && f.vivo(h) && !h.nat && !h.renuncia && (h.mix.propia||0)>0);
  hs.sort((a,b)=> (pr.ley==='absoluta'?0:((a.sx==='M'?0:1)-(b.sx==='M'?0:1))) || (a.nac-b.nac));
  const h=hs[0];
  if(!h){ pr.est='extinto'; pr.apoyo=0; SU.anota(E,'Con '+(p?p.n:'el pretendiente')+' se extingue su causa.'); return; }
  const b=SU.bando(h);
  pr.id=h.id; pr.apoyo=Math.round(pr.apoyo*(factor||.8)); pr.est=(pr.est==='alzado')?'exiliado':pr.est; pr.bando=b.pl; pr.adj=b.adj;
  if(pr.apoyo<=3){ pr.est='olvidado'; pr.apoyo=0; return; }
  SU.anota(E,'La causa pasa a '+f.nombreCompleto(E,h)+'.');
  if(S.Cronica) S.Cronica.anota(E,'sucesion','La causa del pretendiente pasa a '+f.nombreCompleto(E,h)+'.',2);
};

/* ── al subir al trono un nuevo soberano: ¿se alza el pretendiente? ── */
SU.alSuceder = function(E,nuevo){
  const c=SU.asegura(E), pr=c.pret;
  if(!pr || E.fase!=='reinando' || !nuevo) return;
  const f=F();
  if(nuevo.id===pr.id && SU.viva(pr)){                              // el pretendiente acaba heredando (incluso en armas): la disputa se cierra sola
    if(pr.est==='alzado' && E.guerra && E.guerra.tipo==='civil' && S.Guerra) S.Guerra.cancelar(E);
    pr.est='reconciliado'; pr.apoyo=0;
    SU.anota(E,f.nombreCompleto(E,nuevo)+' acaba reinando: la cuestión sucesoria se cierra sola.');
    return;
  }
  if(pr.est!=='latente' && pr.est!=='exiliado') return;
  const p=f.P(E,pr.id);
  if(!p || !f.vivo(p)) return;
  if(E.suc===pr.ley) return;                                      // la ley antigua rige otra vez: no hay agravio que vengar
  const bel=SU.bel(E)*SU.EFECTO;
  let pa=(SU.P_ALZA0 + pr.apoyo/110);
  if(E.casa.reg) pa+=.12;                                          // una minoría anima a los pretendientes
  if(nuevo.sx==='F') pa+=.05;
  if(pr.pat) pa+=.08;
  pa*= (1-.3*(pr.derrotas||0));
  pa=cl(pa*bel,0,.9);
  if(bel>0 && SU.rng(E,'alza')()<pa){ SU.alzar(E); return; }
  pr.apoyo=Math.round(pr.apoyo*.7);
  SU.anota(E,p.n+' acepta, a regañadientes, el nuevo reinado.');
  if(S.Cronica) S.Cronica.anota(E,'sucesion',f.nombreCompleto(E,p)+' acepta, a regañadientes, el nuevo reinado.',2);
};
/* se pone en marcha el alzamiento (o se aplaza hasta que acabe la guerra que haya) */
SU.alzar = function(E){
  const c=SU.asegura(E), pr=c.pret; if(!pr || !S.Eventos) return;
  if(E.guerra){ c.alza={desde:c.alza?c.alza.desde:E.anio}; return; }
  c.alza=null;
  const p=F().P(E,pr.id); if(!p || !F().vivo(p)){ SU.hereda(E,.8); return; }
  pr.alzas=(pr.alzas||0)+1;
  S.Eventos.encolar(E,'pret_alza',{suj:pr.id,extra:{bando:pr.bando,adj:pr.adj}},9);
};
/* la guerra civil: el rival son los partidarios del pretendiente */
SU.guerra = function(E,o){
  o=o||{};
  const c=SU.asegura(E), pr=c.pret, f=F(); if(!pr || !S.Guerra) return null;
  if(E.guerra && E.guerra.tipo!=='civil'){ c.alza={desde:E.anio}; return null; }      // otra guerra en curso: el alzamiento espera
  const p=f.P(E,pr.id);
  const fuerza=38+.24*pr.apoyo+(pr.pat?6:0)+U.ri(E,-3,3);
  const rival={nom:'los '+pr.bando, fuerza};
  if(pr.pat && (E.casas||[]).some(h=>h.id===pr.pat && h.est==='rei')) rival.casa=pr.pat;
  const w=S.Guerra.declarar(E,{tipo:'civil', nom:'Guerra '+pr.adj, rival, dur:U.ri(E,3,4), txt:(p?f.nombreCompleto(E,p):'El pretendiente')+' se ha proclamado rey y sus partidarios han tomado las armas.'});
  if(w && w.tipo==='civil'){
    pr.est='alzado'; c.guerras=(c.guerras||0)+1;
    w.bono=(w.bono||0)+(o.bono||0);
    if(o.mov) w.mov=Math.min(2,Math.max(w.mov||0,o.mov));
    if(o.ayuda) w.ayuda=true;
    SU.anota(E,'Estalla la '+w.nom.toLowerCase()+'.');
  }
  return w;
};
/* un convenio antes de que haya sangre: el pretendiente se aplaca (de momento) */
SU.pacifica = function(E){
  const c=SU.asegura(E), pr=c.pret; if(!pr) return;
  pr.est='exiliado'; pr.apoyo=Math.round(pr.apoyo*.4);
  c.convenios=(c.convenios||0)+1; E.f.convenio=E.anio;
  const p=F().P(E,pr.id);
  SU.anota(E,'Convenio con '+(p?p.n:'el pretendiente')+': la guerra no llega a empezar.');
  if(S.Cronica) S.Cronica.anota(E,'sucesion','Convenio con el pretendiente: se evita la guerra civil.',3);
};
/* la guerra civil termina */
SU.finGuerra = function(E,w,res,neg){
  const c=SU.asegura(E), pr=c.pret; if(!pr) return;
  const f=F(), p=f.P(E,pr.id);
  if(res==='victoria'){
    pr.derrotas=(pr.derrotas||0)+1; c.victorias=(c.victorias||0)+1; E.f.civilVictoria=E.anio;
    if(p && f.vivo(p) && SU.rng(E,'fin')()<.3){
      f.morir(E,p,'en la guerra civil'); SU.anota(E,'Muere '+f.nombreCompleto(E,p)+' en la guerra: su causa queda huérfana.'); pr.est='alzado'; SU.hereda(E,.35);
    } else {
      pr.est='exiliado'; pr.apoyo=Math.round(pr.apoyo*.35);
      SU.anota(E,(p?f.nombreCompleto(E,p):'El pretendiente')+' huye al extranjero. Su causa sobrevive, pero maltrecha.');
    }
    if(pr.apoyo<=3 && SU.viva(pr)){ pr.est='olvidado'; pr.apoyo=0; }
  } else if(res==='tablas'){
    pr.est='exiliado'; pr.apoyo=Math.round(pr.apoyo*.5); c.convenios=(c.convenios||0)+1; E.f.convenio=E.anio;
    SU.anota(E,'Un convenio pone fin a la guerra: el pretendiente acepta el exilio y sus oficiales entran en el ejército.');
  } else {
    pr.est='triunfante';
    SU.anota(E,'Los '+pr.bando+' ganan la guerra.');
  }
};

/* ── la boda de reconciliación: las dos ramas se cosen ── */
SU.rama = (pr,x)=> !!pr && !!x && (x.id===pr.id || x.pa===pr.id || x.ma===pr.id);
SU.candidatos = function(E,p){
  const c=SU.asegura(E), pr=c.pret, f=F();
  if(!pr || !SU.viva(pr) || !p || E.fase!=='reinando') return [];
  const out=[];
  Object.keys(E.casa.p).forEach(id=>{
    const q=E.casa.p[id];
    if(!q || q.id===p.id || !f.vivo(q) || q.sx===p.sx || !SU.rama(pr,q) || !f.casable(E,q) || (q.rama && S.Rama && S.Rama.activa(E,q.rama))) return;
    if(q.id===p.pa || q.id===p.ma || p.id===q.pa || p.id===q.ma) return;                               // ni padres ni hijos
    if((p.pa!=null && p.pa===q.pa) || (p.ma!=null && p.ma===q.ma)) return;                              // ni hermanos
    if(Math.abs(f.edad(E,p)-f.edad(E,q))>22) return;
    const F_=f.consang(p,q,E);
    out.push({p:q, casa:null, local:false, ali:60, dote:0, par:F_, parNiv:F_>=.12?'muy cercano':F_>=.06?'primos':F_>=.02?'lejano':'ninguno',
      rumor:false, clase:'de la otra rama de la Casa', conv:false, dolReal:q.dol, reconcilia:true});
  });
  return out;
};
SU.reconcilia = function(E,p,q){
  const c=SU.asegura(E), pr=c.pret;
  if(!pr || !SU.viva(pr) || !(SU.rama(pr,p) || SU.rama(pr,q))) return false;
  const f=F(), enGuerra = pr.est==='alzado' && E.guerra && E.guerra.tipo==='civil';
  pr.est='reconciliado'; pr.apoyo=0; c.reconc=(c.reconc||0)+1; E.f.reconc=E.anio;
  SU.anota(E,'La boda de '+f.nombreCompleto(E,p)+' con '+f.nombreCompleto(E,q)+' une las dos ramas de la Casa.');
  if(S.Cronica) S.Cronica.anota(E,'sucesion','La boda de '+f.nombreCompleto(E,p)+' con '+f.nombreCompleto(E,q)+' une las dos ramas y cierra la cuestión sucesoria.',4);
  if(S.Gaceta) S.Gaceta.add(E,'Las dos ramas de la Casa, unidas','La boda de '+f.nombreCompleto(E,p)+' con '+f.nombreCompleto(E,q)+' pone fin a la disputa por la sucesión.','casa',4);
  if(S.Socios) S.Socios.golpe(E,{A:+3,S:+3,L:+1,P:+3});
  if(enGuerra){ S.Guerra.mueve(E,+25); E.guerra.bono=(E.guerra.bono||0)+4; }
  return true;
};

/* ── lo que ve la tarjeta de la Casa ── */
SU.vista = function(E){
  const c=SU.asegura(E), pr=c.pret, f=F();
  const v={pret:null, persona:null, benef:null, quien:SU.quien(E), divergen:SU.divergen(E), hist:c.hist.slice(-5).reverse(), cambios:c.cambios, guerras:c.guerras||0, reconc:c.reconc||0, boda:false};
  if(pr && (SU.viva(pr) || E.fase==='reinando')){
    v.pret=pr; v.persona=f.P(E,pr.id); v.benef=f.P(E,pr.benef);
    v.patron=pr.pat?(E.casas||[]).find(h=>h.id===pr.pat)||null:null;
    if(SU.viva(pr) && E.fase==='reinando'){ v.boda=Object.values(E.casa.p).some(q=>f.vivo(q) && f.casable(E,q) && SU.rama(pr,q)); }
  }
  return v;
};
SU.estadoTxt = function(pr){
  return ({latente:'en la corte, resentido', exiliado:'en el extranjero', alzado:'en armas', reconciliado:'reconciliado', olvidado:'olvidado', extinto:'su causa se extinguió', triunfante:'ha vencido'})[pr.est]||pr.est;
};
})();
