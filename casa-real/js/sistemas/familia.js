/* CASA REAL, S. A. — familia: personas, sangre, nacimientos, muertes, matrimonios y sucesión */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const F = (S.Familia = {});

F.P = (E,id)=> id==null ? null : (E.casa.p[id] || null);
F.vivo = p=> !!p && p.mue==null;
F.edad = (E,p)=> ((p.mue!=null ? p.mue : E.anio) - p.nac);
F.mon  = E=> F.P(E,E.casa.mon);
F.cons = E=> { const m=F.mon(E); return m && F.vivo(F.P(E,m.co)) ? F.P(E,m.co) : null; };
F.her  = E=> F.P(E,E.casa.her);

/* ── creación de personas ── */
F.nuevo = function(E,o){
  const id = E.casa.sig++;
  const p = Object.assign({
    id, n:'?', sx:'M', nac:E.anio, mue:null, causa:'', casa:'propia', mix:{propia:1},
    pa:null, ma:null, co:null, hi:[], sa:75, ca:50, cp:50, pi:50, vi:25, mar:40,
    ras:[], dol:0, est:'vivo', ed:null, nat:false, F:0, num:0, ult:null, div:false
  }, o);
  E.casa.p[id] = p;
  return p;
};
F.ajustes = function(p){
  p.ras.forEach(r=>{ const st=(D.RASGOS[r]||{}).st||{}; for(const k in st) p[k]=U.clamp(p[k]+st[k],3,100); });
};
const INCOMP = [['devoto','libertino'],['avaro','derrochador'],['austero','derrochador'],['timido','encantador'],['timido','campechano'],['melancolico','encantador'],['melancolico','campechano'],['soldado','timido'],['jugador','avaro'],['reformista','testarudo']];
F.compatible = function(ras,r){ if(ras.indexOf(r)>=0) return false; return !INCOMP.some(([a,b])=> (a===r && ras.indexOf(b)>=0) || (b===r && ras.indexOf(a)>=0)); };
F.rasgosAzar = function(E,n,base){
  const out=(base||[]).slice();
  let guard=0;
  while(out.length<n && guard++<30){
    const lista = U.chance(E,.5) ? D.RASGOS_BUENOS : D.RASGOS_MALOS;
    const r = U.pick(E,lista);
    if(F.compatible(out,r)) out.push(r);
  }
  return out;
};
F.pila = function(E,sx,anio){ return D.nombrePila(sx, anio==null?E.anio:anio, ()=>U.r(E)); };

/* numeral dinástico: cuántos reyes del mismo nombre hubo antes */
F.nombreCompleto = function(E,p){
  if(!p) return '—';
  if(p.num>1) return p.n+' '+U.romano(p.num);
  if(p.num===1 && E.casa.reyes && E.casa.reyes.some(r=>r.n===p.n && r.num>1)) return p.n+' I';
  return p.n;
};
F.titulo = function(E,p){
  if(!p) return 'príncipe';
  const f = p.sx==='F';
  if(p.id===E.casa.mon && E.fase!=='exilio') return f?'reina':'rey';
  if(p.id===E.casa.mon && E.fase==='exilio') return f?'pretendienta':'pretendiente';
  if(p.emerito) return f?'reina emérita':'rey emérito';
  if(S.Rama){                                                    // el que reina en la rama hermana es rey allí, y su esposa, reina
    const rr=(x)=>{ const r=(x && x.rama && S.Rama.activa(E,x.rama)) ? S.Rama.de(E,x.rama) : null; return (r && r.rey===x.id) ? r : null; };
    if(rr(p)) return f?'reina':'rey';
    const co=p.co!=null ? F.P(E,p.co) : null;
    if(f && co && F.vivo(co) && rr(co)) return 'reina';
  }
  const mon=F.mon(E);
  if(mon && p.id===mon.co) return mon.sx==='M' ? 'reina' : 'príncipe consorte';
  if(E.casa.her===p.id) return f?'princesa heredera':'príncipe heredero';
  if(mon && (p.id===mon.ma) && F.vivo(p)) return 'reina madre';
  return f?'princesa':'príncipe';
};
F.ctx = function(E,p){
  if(!p) return {n:'—',nombre:'—',tit:'príncipe',el:'el príncipe',art:'el',Art:'El',o:'o',hijo:'hijo',el_:'el'};
  const f=p.sx==='F', tit=F.titulo(E,p), nom=F.nombreCompleto(E,p);
  return {n:p.n, nombre:nom, tit, el:(f?'la ':'el ')+tit+' '+nom, El:(f?'La ':'El ')+tit+' '+nom, del:(f?'de la ':'del ')+tit+' '+nom, al:(f?'a la ':'al ')+tit+' '+nom,
          art:f?'la':'el', Art:f?'La':'El', o:f?'a':'o', hijo:f?'hija':'hijo', edad:F.edad(E,p), sx:p.sx};
};

/* ── mortalidad y fertilidad ── */
F.qMuerte = function(E,p){
  const a=F.edad(E,p), m=U.interp(D.EP.MORT,E.anio), des=U.interp(D.EP.DESP,E.anio);
  let q;
  if(a<1) q=.12*m*(1+3*p.F);
  else if(a<5) q=.03*m;
  else if(a<15) q=.005*m;
  else q=.004*m + .00035*Math.exp(.075*(a-des));
  q *= (1.55 - p.sa/100);
  if(p.ras.indexOf('enfermizo')>=0) q*=1.35;
  if(p.dol===2 && E.casa.dolK==='hemofilia') q += .018*(p.cuidado?.45:1);
  if(p.dol===2 && E.casa.dolK==='melancolia') q += .006;
  return Math.min(.95,q);
};
F.pNace = function(E,m){
  if(m.sx!=='F' || !F.vivo(m) || m.co==null) return 0;
  const pa=F.P(E,m.co); if(!pa || !F.vivo(pa)) return 0;
  const a=F.edad(E,m); if(a<16 || a>43) return 0;
  if(m.ult!=null && E.anio-m.ult<1) return 0;
  const vivos = m.hi.length;
  if(vivos >= Math.round(U.interp(D.EP.MAXH,E.anio))) return 0;
  const af = a<20?.85 : a<30?1 : a<35?.8 : a<40?.45 : .15;
  const base = U.interp(D.EP.FERT,E.anio);
  const gap = (m.ult!=null && E.anio-m.ult<2) ? .55 : 1;
  const saF = (m.sa/100)*.6 + .5;
  const F_ = 1 - Math.min(.5,(m.F+pa.F)*1.2);
  return base*af*gap*saF*F_*(m.est==='vivo'?1:0);
};
F.causa = function(E,p,viol){
  const a=F.edad(E,p), y=E.anio;
  if(viol) return viol;
  const pick=l=>U.pick(E,l);
  if(a<5)  return pick(y<1900?['de viruela','de fiebres','de convulsiones','de difteria','de escarlatina']:y<1950?['de difteria','de neumonía','de fiebres']:['de una enfermedad súbita']);
  if(y<1900){
    if(a<45) return pick(['de tisis','de fiebre tifoidea','de cólera','de una pulmonía','de unas fiebres','de apoplejía']);
    if(a<65) return pick(['de apoplejía','de una pulmonía','de hidropesía','de un cáncer','de tifus']);
    return pick(['de vejez','de apoplejía','de una pulmonía','de hidropesía']);
  }
  if(y<1950){
    if(a<50) return pick(['de tuberculosis','de gripe','de una pulmonía','en un accidente de automóvil','de un cáncer']);
    return pick(['de una pulmonía','de un infarto','de un cáncer','de vejez','de una hemorragia cerebral']);
  }
  if(a<60) return pick(['de un cáncer','en un accidente','de un infarto','de una larga enfermedad']);
  return pick(['de un infarto','de un cáncer','de vejez','de un ictus','de una larga enfermedad','durante el sueño']);
};
F.morir = function(E,p,causa){
  p.mue=E.anio; p.est='muerto'; p.causa = causa || F.causa(E,p);
  const co = F.P(E,p.co); // viudez: queda el vínculo para el árbol
  if(co && F.vivo(co)) co.viudo = true;
  if(E.casa.her===p.id) E.casa.her = null;
  return p;
};

/* ── sangre y consanguinidad ── */
F.mezcla = function(a,b){
  const o={}; [a.mix,b.mix].forEach(m=>{ for(const k in m) o[k]=(o[k]||0)+m[k]/2; });
  return o;
};
F.LOCAL_W = .05;  // la nobleza del reino es una reserva enorme, no una familia: compartir «sangre local» apenas cuenta como parentesco (el resto de linajes, sí)
F.parentesco = function(a,b){ let s=0; for(const k in a.mix){ if(b.mix[k]) s+=a.mix[k]*b.mix[k]*(k==='local'?F.LOCAL_W:1); } return s; };
/* parentesco por el árbol (coeficiente de Wright): la consanguinidad que tendrían los hijos de a y b según los antepasados que se conocen
   (primos hermanos 0,0625; tío y sobrina o primos dobles 0,125; hermanos 0,25). La mezcla de sangre sólo sabe de linajes enteros: no distingue
   a dos primos de dos desconocidos del mismo reino; el árbol, sí. «memo» permite reutilizar el cálculo en un barrido. */
F.kinship = function(E,a,b,memo){
  const P=E.casa.p; memo=memo||{};
  const kin=(x,y)=>{
    if(!x || !y) return 0;
    if(x.id===y.id) return .5*(1+(x.F||0));
    if(x.id<y.id){ const t=x; x=y; y=t; }                 // se sube por el más joven: los padres siempre nacen antes que los hijos
    const k=x.id+'|'+y.id; if(k in memo) return memo[k];
    memo[k]=0;
    const pa=x.pa!=null?P[x.pa]:null, ma=x.ma!=null?P[x.ma]:null;
    return (memo[k]= (pa||ma) ? .5*(kin(pa,y)+kin(ma,y)) : 0);
  };
  return kin(a,b);
};
/* consanguinidad de los hijos de a y b: la mayor entre la que dice la mezcla de linajes y la que dice el árbol (si se pasa E) */
F.consang = function(a,b,E,memo){
  const m=.25*F.parentesco(a,b);
  return Math.min(.5, E ? Math.max(m, F.kinship(E,a,b,memo)) : m);
};

/* cómo se llaman entre sí a y b según el árbol («prima hermana», «sobrina», «tía segunda»…): lo que b es para a.
   Se busca el antepasado común más cercano; i y j son los pasos que lo separan de a y de b. */
F.vinculo = function(E,a,b){
  const P=E.casa.p;
  const subir=x=>{ const d={}; d[x.id]=0; let nivel=[x.id]; for(let g=1; g<=4; g++){ const sig=[]; nivel.forEach(id=>{ const q=P[id]; if(!q) return; [q.pa,q.ma].forEach(v=>{ if(v!=null && P[v] && d[v]==null){ d[v]=g; sig.push(v); } }); }); nivel=sig; } return d; };
  const da=subir(a), db=subir(b);
  let best=null;
  for(const id in da){ if(db[id]!=null){ const s=da[id]+db[id]; if(!best || s<best.s) best={s,i:da[id],j:db[id]}; } }
  if(!best) return {i:null,j:null,t:'pariente'};
  const f=b.sx==='F', o=f?'a':'o', i=best.i, j=best.j;
  let t;
  if(i===1 && j===1) t=((a.pa!=null && a.pa===b.pa) && (a.ma!=null && a.ma===b.ma)) ? 'herman'+o : 'medi'+o+' herman'+o;
  else if(i===0) t = j===1 ? 'hij'+o : j===2 ? 'niet'+o : 'bisniet'+o;
  else if(j===0) t = i===1 ? (f?'madre':'padre') : i===2 ? 'abuel'+o : 'bisabuel'+o;
  else if(i===1 && j===2) t='sobrin'+o;
  else if(i===2 && j===1) t=f?'tía':'tío';
  else if(i===2 && j===2) t='prim'+o+' herman'+o;
  else if(i===1 && j===3) t='sobrin'+o+' niet'+o;
  else if(i===3 && j===1) t=(f?'tía':'tío')+' abuel'+o;
  else if(i===2 && j===3) t='sobrin'+o+' segund'+o;
  else if(i===3 && j===2) t=(f?'tía':'tío')+' segund'+o;
  else if(i===3 && j===3) t='prim'+o+' segund'+o;
  else t='pariente lejan'+o;
  return {i,j,t};
};

/* herencia de la dolencia */
F.heredaDol = function(E,mad,pad,sx,F_){
  const k=E.casa.dolK;
  if(k==='hemofilia'){
    if(sx==='M'){ if(mad.dol===1 && U.chance(E,.5)) return 2; return 0; }
    if(pad.dol===2) return 1;
    if(mad.dol>=1 && U.chance(E,.5)) return 1;
    return 0;
  }
  if(k==='melancolia'){
    const a=(mad.dol>=1?1:0)+(pad.dol>=1?1:0);
    const p=(a===0?.01:a===1?.2:.42)*(1+F_*4);
    return U.chance(E,p)?1:0;
  }
  return 0;
};

/* ── nacimientos ── */
F.nacer = function(E,m){
  const pa=F.P(E,m.co);
  const sx = U.chance(E,.512)?'M':'F';
  const F_ = F.consang(m,pa,E);
  const mix = F.mezcla(m,pa);
  const ras=[];
  [m,pa].forEach(pp=>pp.ras.forEach(r=>{ if(U.chance(E, (r==='mandibula' && F_<.0625) ? .08 : .22) && F.compatible(ras,r)) ras.push(r); }));    // la mandíbula se hereda, pero sin parientes de por medio se diluye
  const extra = F.rasgosAzar(E, Math.min(2, ras.length + U.ri(E,0,1)), ras);
  if(S.Sangre) S.Sangre.mandibula(E,F_,extra);
  const casaOrigen = pa.casa;
  const h = F.nuevo(E,{
    n:F.pila(E,sx), sx, nac:E.anio, casa:casaOrigen, mix, pa:pa.id, ma:m.id, F:F_, rama:pa.rama||undefined,
    sa: U.clamp(Math.round((m.sa+pa.sa)/2 + U.norm(E)*10 - F_*60), 25, 98),
    ca: U.clamp(Math.round((m.ca+pa.ca)/2 + U.norm(E)*12),10,95),
    cp: U.clamp(Math.round((m.cp+pa.cp)/2 + U.norm(E)*12),10,95),
    pi: U.clamp(Math.round((m.pi+pa.pi)/2 + U.norm(E)*14),5,95),
    vi: U.clamp(Math.round((m.vi+pa.vi)/2 + U.norm(E)*14),5,95),
    mar:U.clamp(Math.round((m.mar+pa.mar)/2 + U.norm(E)*14),5,95),
    ras:extra, dol:F.heredaDol(E,m,pa,sx,F_)
  });
  /* una dolencia grave puede delatarse al nacer */
  h.ras.forEach(r=>{ const st=(D.RASGOS[r]||{}).st||{}; for(const k in st) h[k]=U.clamp(h[k]+st[k]*.5,3,100); });
  m.hi.push(h.id); pa.hi.push(h.id); m.ult=E.anio;
  if(S.Sangre) S.Sangre.alNacer(E,h);
  /* riesgo del parto */
  if(U.chance(E,.012*U.interp(D.EP.MORT,E.anio))){ F.morir(E,m,'de parto'); }
  return h;
};

/* ── sucesión ── */
const ordHijos = function(E,p,ley){
  const hs = p.hi.map(i=>F.P(E,i)).filter(Boolean).filter(h=>!h.nat);
  const porEdad=(a,b)=>a.nac-b.nac || a.id-b.id;
  if(ley==='absoluta') return hs.sort(porEdad);
  const m=hs.filter(h=>h.sx==='M').sort(porEdad), f=hs.filter(h=>h.sx==='F').sort(porEdad);
  return ley==='salica' ? m : m.concat(f);
};
const elegible = p=> F.vivo(p) && !p.nat && p.est==='vivo' && !p.renuncia && !p.claustro;
/* quien reina en otra corte (la rama hermana) y los suyos no heredan la Corona mientras la rama reine: se corta su subárbol */
const fuera = (E,p)=> !!(p.rama && S.Rama && S.Rama.activa(E,p.rama));
const enumera = function(E,p,ley,out,vistos){
  const hs = ordHijos(E,p,ley);
  for(const h of hs){
    if(vistos[h.id]) continue; vistos[h.id]=1;
    if(fuera(E,h)) continue;
    if(elegible(h)) out.push(h);
    enumera(E,h,ley,out,vistos);
  }
};
F.linea = function(E,max,leyX){
  const mon=F.mon(E); const out=[]; if(!mon) return out;
  const ley=leyX||E.suc, vistos={}; vistos[mon.id]=1;
  enumera(E,mon,ley,out,vistos);
  let cur=mon, guard=0;
  while(cur && guard++<12){
    const par = F.P(E,cur.pa); if(!par) break;
    vistos[par.id]=1;
    const hs=ordHijos(E,par,ley);
    for(const h of hs){
      if(vistos[h.id]) continue; vistos[h.id]=1;
      if(fuera(E,h)) continue;
      if(elegible(h)) out.push(h);
      enumera(E,h,ley,out,vistos);
    }
    cur=par;
  }
  return max ? out.slice(0,max) : out;
};
F.heredero = function(E,ley){ const l=F.linea(E,1,ley); return l[0]||null; };
/* el heredero se recalcula cada año y tras cada suceso */
F.actualizaHeredero = function(E){ const h=F.heredero(E); E.casa.her = h? h.id : null; return h; };

/* parientes vivos con sangre de la Casa (para sucesiones sin ley que valga) */
F.parientesVivos = function(E){
  return Object.values(E.casa.p).filter(p=> F.vivo(p) && !p.nat && p.est==='vivo' && (p.mix.propia||0)>0 && p.id!==E.casa.mon && !fuera(E,p));
};

/* ── ascenso de un nuevo soberano ── */
F.reinado = function(E,p,motivo){
  const prev = F.mon(E);
  const reyes = E.casa.reyes;
  if(E.fase==='exilio'){            /* en el exilio sólo cambia el jefe de la Casa */
    E.casa.mon=p.id; p.est='vivo';
    if(E.ex){ E.ex.hist.push({a:E.anio, t:'Pasa a ser jefe de la Casa '+F.nombreCompleto(E,p)+'.'}); }
    F.actualizaHeredero(E);
    return p;
  }
  const ult = reyes[reyes.length-1];
  if(ult && ult.hasta==null){ ult.hasta=E.anio; ult.motivo=motivo; ult.coti=Math.round(E.cot||0); }
  if(!p.num){ const mismos = reyes.filter(r=> r.n===p.n).length; p.num = mismos+1; }
  E.casa.mon=p.id;
  p.est='vivo';
  reyes.push({id:p.id, n:p.n, num:p.num, sx:p.sx, desde:E.anio, hasta:null, ini:{...E.pil}, rg0:E.reg});
  /* regencia */
  const mayor = U.interp(D.EP.MAYORIA,E.anio);
  E.casa.reg=null;
  if(F.edad(E,p) < mayor){
    let regente=null;
    const madre=F.P(E,p.ma);
    if(madre && F.vivo(madre) && madre.id!==p.id) regente=madre;
    if(!regente){
      /* quien reclama el trono (pretendiente vivo) no puede ser regente de quien lo ocupa */
      const pret = (S.Sucesion && E.cues && E.cues.pret && S.Sucesion.viva(E.cues.pret)) ? E.cues.pret.id : null;
      const tios = Object.values(E.casa.p).filter(q=> F.vivo(q) && q.id!==p.id && q.id!==pret && F.edad(E,q)>=21 && q.sx==='M' && q.casa==='propia' && !fuera(E,q) && (q.pa===p.pa || q.id===p.pa)).sort((a,b)=>a.nac-b.nac);
      regente=tios[0]||null;
    }
    E.casa.reg={id: regente?regente.id:null, hasta: p.nac+mayor};
    E.f.regencia=true;
  }
  /* corte nueva */
  S.Eventos && S.Eventos.nuevaCorte && S.Eventos.nuevaCorte(E);
  F.actualizaHeredero(E);
  return p;
};
/* muere el soberano o abdica: resuelve la sucesión */
F.sucede = function(E,motivo){
  const prev = F.mon(E);
  const her = F.heredero(E);
  if(her){
    F.reinado(E,her,motivo);
    if(S.Sucesion) S.Sucesion.alSuceder(E,her);
    return {tipo:'normal', nuevo:her, viejo:prev};
  }
  /* sin heredero por ley: si hay una rama hermana, la Corona pasa a ella antes que a un extraño */
  const rama = (S.Rama && E.fase==='reinando') ? S.Rama.heredero(E) : null;
  if(rama){
    S.Rama.alHeredar(E,rama,prev);                  // primero se los trae a casa (dejan de ser «de fuera»), luego reina
    F.reinado(E,rama.p,motivo);
    if(S.Sucesion) S.Sucesion.alSuceder(E,rama.p);
    return {tipo:'normal', nuevo:rama.p, viejo:prev};
  }
  /* sin heredero por ley: pariente más cercano (sucesión discutida) */
  const par = F.parientesVivos(E).sort((a,b)=> ((b.mix.propia||0)-(a.mix.propia||0)) || (a.sx==='M'?-1:1) || a.nac-b.nac)[0];
  if(par && E.fase==='exilio'){ F.reinado(E,par,motivo); return {tipo:'normal', nuevo:par, viejo:prev}; }
  if(par){
    F.reinado(E,par,motivo);
    E.f.disputa = E.anio;
    S.Socios.golpe(E,{L:-8,P:-4,A:-2});
    S.Socios.mod(E,{id:'disputa',n:'Sucesión discutida',a:5,t:{L:-4,P:-2,S:-1},ic:'ley'});
    S.Eventos.encolar(E,'disputa_sucesoria',{suj:par.id},9);
    if(S.Sucesion) S.Sucesion.alSuceder(E,par);
    return {tipo:'disputa', nuevo:par, viejo:prev};
  }
  /* en el exilio, sin nadie más: la jefatura de la Casa pasa a la rama que reina fuera (la sangre no se ha apagado) */
  const ramaEx = (S.Rama && E.fase==='exilio') ? S.Rama.heredero(E) : null;
  if(ramaEx){
    S.Rama.alHeredar(E,ramaEx,prev);
    F.reinado(E,ramaEx.p,motivo);
    return {tipo:'normal', nuevo:ramaEx.p, viejo:prev};
  }
  /* la sangre se acaba: cambio de dinastía */
  return F.dinastiaNueva(E,prev);
};
F.dinastiaNueva = function(E,prev){
  const cands = E.casas.filter(h=>h.est==='rei' && !h.rama).sort((a,b)=> (b.relacion+b.pod*5) - (a.relacion+a.pod*5));
  if(E.fase==='exilio' || !cands.length){ E.f.extinta=true; return {tipo:'extinta', viejo:prev}; }
  const h = cands[0];
  const sx='M', nac = E.anio - U.ri(E,18,45);
  const p = F.nuevo(E,{n:F.pila(E,sx,nac), sx, nac, casa:h.id, mix:{[h.id]:1}, ras:F.rasgosAzar(E,2), ca:50+U.ri(E,-12,12), cp:50+U.ri(E,-12,12), pi:50+U.ri(E,-15,15), vi:25+U.ri(E,-10,10), mar:45+U.ri(E,-15,15)});
  F.ajustes(p);
  const viejoNombre = E.meta.casa;
  E.meta.casaOrigen = E.meta.casaOrigen || viejoNombre;
  E.meta.casa = h.n;
  if(S.Heraldica) S.Heraldica.dinastia(E,h,viejoNombre);
  E.casa.mon = null;
  /* su sangre pasa a ser la «propia» de esta línea */
  p.casa='propia'; p.mix={propia:1};
  F.reinado(E,p,'extinción de la línea');
  h.est='fusion'; h.nota='dio nueva dinastía a '+E.meta.reino;
  /* cónyuge e hijos */
  const co = F.nuevo(E,{n:F.pila(E,'F',nac+3), sx:'F', nac:nac+U.ri(E,-3,5), casa:'local', mix:{local:1}, ras:F.rasgosAzar(E,1)});
  co.co=p.id; p.co=co.id;
  const nh=U.ri(E,0,2);
  for(let i=0;i<nh;i++){ const sx2=U.chance(E,.5)?'M':'F'; const hn=F.nuevo(E,{n:F.pila(E,sx2), sx:sx2, nac:p.nac+U.ri(E,20,28), casa:'propia', mix:{propia:1}, pa:p.id, ma:co.id, ras:F.rasgosAzar(E,1)}); if(hn.nac>=E.anio) hn.nac=E.anio-U.ri(E,1,10); p.hi.push(hn.id); co.hi.push(hn.id); F.ajustes(hn); }
  S.Socios.golpe(E,{L:-10,P:-8,A:-3,S:-3});
  S.Socios.mod(E,{id:'dinastia',n:'Cambio de dinastía',a:8,t:{L:-3,P:-3},ic:'corona'});
  E.f.cambioDinastia=E.anio;
  S.Eventos.encolar(E,'cambio_dinastia',{suj:p.id,casaNueva:h.n,casaVieja:viejoNombre},10);
  return {tipo:'dinastia', nuevo:p, viejo:prev, casa:h};
};

/* ── abdicación: el titular se sacrifica por la Casa ── */
F.abdicar = function(E){
  const prev=F.mon(E); const her=F.heredero(E);
  if(!prev || !her) return null;
  prev.emerito=true;
  const r=F.sucede(E,'abdicación');
  return r;
};

/* ── matrimonio ── */
F.edadCasar = E=> Math.round(U.interp(D.EP.EDAD_CASAR,E.anio));
F.casable = function(E,p){ return F.vivo(p) && !p.claustro && (p.co==null || !F.vivo(F.P(E,p.co))) && F.edad(E,p)>=F.edadCasar(E)-1 && F.edad(E,p)<=56; };
F.inmediata = (E,p)=>{ const m=E.casa.mon; return m!=null && (p.id===m || p.id===E.casa.her || p.pa===m || p.ma===m); };
F.casar = function(E,p,cand,via){
  let q = cand.p;
  if(q.id==null){ q.id=E.casa.sig++; E.casa.p[q.id]=q; }
  else if(E.casa.p[q.id]) q = E.casa.p[q.id];
  p.co=q.id; q.co=p.id; q.est='vivo';
  const hid = q.casa;
  const casa = E.casas.find(h=>h.id===hid);
  if(casa){ casa.relacion=U.clamp(casa.relacion+18,-100,100); E.ali[casa.id]=E.anio; casa.lazos=(casa.lazos||0)+1; }
  /* la dote llena la caja de la Casa entera cuando la boda es de la familia inmediata o la concertaste tú; en las bodas
     automáticas pesa lo que quede de sangre propia (así cada generación aporta, en total, unas pocas dotes completas, por
     muchos primos que haya) */
  const lazo = (via!=='auto' || F.inmediata(E,p)) ? 1 : Math.min(1, 4*((p.mix&&p.mix.propia)||0));
  E.casa.caja += (cand.dote||0) * lazo * U.interp(D.EP.TAM,E.anio);
  S.Cronica && S.Cronica.anota(E,'boda', U.cap(F.ctx(E,p).el)+' se casa con '+F.ctx(E,q).el.replace(/^el |^la /,'')+(casa? ' (Casa de '+casa.n+')':'')+'.');
  if(S.Heraldica) S.Heraldica.boda(E,p,q,casa);
  return q;
};

/* ── año nuevo ── */
F.anio = function(E){
  const out={muertes:[],nacidos:[],bodas:[],graduados:[],dolencias:[]};
  const mon0 = E.casa.mon;
  const todos = Object.values(E.casa.p);
  for(const p of todos){
    if(!F.vivo(p)) continue;
    const a=F.edad(E,p);
    /* salud con los años */
    p.sa = U.clamp(Math.round(p.sa + (a>50 ? -U.ri(E,0,3) : a<18 ? U.ri(E,0,2) : U.ri(E,-1,1))), 4, 100);
    /* expresión de la melancolía */
    if(E.casa.dolK==='melancolia' && p.dol===1 && a>=18 && a<=60 && U.chance(E,.012*(1+p.F*10))){
      p.dol=2; out.dolencias.push(p);
    }
    if(U.chance(E,F.qMuerte(E,p))){ F.morir(E,p); out.muertes.push(p); }
  }
  /* nacimientos */
  for(const p of Object.values(E.casa.p)){
    if(p.sx==='F' && F.vivo(p) && U.chance(E,F.pNace(E,p))){ out.nacidos.push(F.nacer(E,p)); }
  }
  /* educación: a la mayoría de edad se gradúan */
  for(const p of Object.values(E.casa.p)){
    if(F.vivo(p) && p.ed && F.edad(E,p)===Math.round(U.interp(D.EP.MAYORIA,E.anio)) ){ F.graduar(E,p); out.graduados.push(p); }
  }
  /* matrimonios automáticos de los hijos mayores */
  const aut = U.interp(D.EP.AUTONOMIA,E.anio);
  for(const p of Object.values(E.casa.p)){
    if(!F.casable(E,p) || p.casa==='local' && p.id!==E.casa.mon) continue;
    if(p.casa!=='propia' && !(p.mix.propia>0)) continue;
    const edad=F.edad(E,p);
    if(edad >= F.edadCasar(E)+3 && U.chance(E,.06 + .45*aut)){
      const lista = S.Casas.mercado(E,p,3,true);
      if(lista.length){
        const w = lista.map(c=> ({c, w: 1+ c.ali/50 + (c.local? aut*3:0)}));
        const el = U.pesada(E,w,x=>x.w).c;
        const q=F.casar(E,p,el,'auto'); out.bodas.push({p,q,auto:true,cand:el});
      }
    }
  }
  /* si murió el soberano, sucesión */
  const mon=F.mon(E);
  if(mon && !F.vivo(mon)){
    const r=F.sucede(E,'muerte');
    out.sucesion=r;
  }
  F.actualizaHeredero(E);
  F.podar(E);
  return out;
};
/* poda de la memoria: pasados 15 años se olvida a los muertos que no fueron reyes ni explican a nadie vivo.
   Sin esto una partida completa acumula miles de fichas y el guardado pesa más de 1 MB. No cambia ninguna regla:
   el parentesco se calcula con la mezcla de sangre (mix) y con el árbol de la dinastía, y la poda conserva los
   antepasados dinásticos de todo el que vive. */
F.PODA = 15;   // años de gracia (0 = no podar)
F.podar = function(E){
  if(!F.PODA) return 0;
  const P=E.casa.p, y=E.anio, keep={};
  const dyn=p=>(p.mix.propia||0)>0;
  const marca=id=>{ if(id!=null && P[id]) keep[id]=keep[id]||1; };
  const sube=id=>{ const p=P[id]; if(!p || keep[id]===2) return; keep[id]=2; [p.pa,p.ma].forEach(a=>{ marca(a); if(a!=null && P[a] && dyn(P[a])) sube(a); }); };
  const reyes={}; (E.casa.reyes||[]).forEach(r=>{ reyes[r.id]=1; });
  marca(E.casa.mon); marca(E.casa.her);
  for(const id in P){
    const p=P[id];
    if(p.mue==null || y-p.mue<F.PODA || reyes[id]){
      marca(id);
      if(dyn(p)) sube(id);
      if(p.mue==null || reyes[id]) marca(p.co);
    }
  }
  let n=0; for(const id in P){ if(!keep[id]){ delete P[id]; n++; } }
  return n;
};
/* graduación de la educación: aparece un rasgo */
F.graduar = function(E,p){
  const ed=D.EDUCACION[p.ed]; if(!ed) return;
  const orden=Object.keys(ed.r);
  let ganado=null;
  for(const r of orden){ if(U.chance(E,ed.r[r]) && F.compatible(p.ras,r)){ ganado=r; break; } }
  if(ganado){ p.ras.push(ganado); const st=D.RASGOS[ganado].st||{}; for(const k in st) p[k]=U.clamp(p[k]+st[k]*.6,3,100); p.cp=U.clamp(p.cp+4,3,100); }
  p.edGraduado=ganado||'';
  p.ed=null;
};

/* ── fundación de la Casa ── */
F.fundar = function(E){
  const fu=D.FUNDADORES[E.meta.fundador], esc=D.ESC[E.meta.esc];
  const hmundo = E.casas.filter(h=>h.est==='rei');
  const nac=E.anio-fu.edad;
  /* padres ya muertos (para dar hermanos y línea colateral) */
  const pad=F.nuevo(E,{n:F.pila(E,'M',nac-28), sx:'M', nac:nac-28, mue:nac+U.ri(E,10,24), est:'muerto', causa:'de apoplejía', casa:'propia'});
  const mad=F.nuevo(E,{n:F.pila(E,'F',nac-24), sx:'F', nac:nac-24, casa:'local', mix:{local:1}});
  if(U.chance(E,.45)){ mad.mue=nac+U.ri(E,40,fu.edad); mad.est='muerto'; mad.causa='de vejez'; } else { mad.nac=E.anio-U.ri(E,64,80); }
  pad.co=mad.id; mad.co=pad.id;
  const mon=F.nuevo(E,{n:F.pila(E,'M',nac), sx:'M', nac, casa:'propia', pa:pad.id, ma:mad.id, ras:fu.ras.slice(), sa:70+U.ri(E,-6,10),
    ca:fu.st.ca,cp:fu.st.cp,pi:fu.st.pi,vi:fu.st.vi,mar:fu.st.mar});
  F.ajustes(mon);
  pad.hi.push(mon.id); mad.hi.push(mon.id);
  /* hermano (siempre hay un tío con ideas) */
  const her2=F.nuevo(E,{n:F.pila(E,'M',nac+U.ri(E,-5,6)), sx:'M', nac:nac+U.ri(E,-5,6), casa:'propia', pa:pad.id, ma:mad.id, ras:F.rasgosAzar(E,2), sa:72});
  F.ajustes(her2); pad.hi.push(her2.id); mad.hi.push(her2.id);
  if(U.chance(E,.55)){ const s=F.nuevo(E,{n:F.pila(E,'F',nac+U.ri(E,-6,6)), sx:'F', nac:nac+U.ri(E,-6,6), casa:'propia', pa:pad.id, ma:mad.id, ras:F.rasgosAzar(E,1)}); F.ajustes(s); pad.hi.push(s.id); mad.hi.push(s.id); s.F=0; if(E.casa.dolK==='hemofilia'&&U.chance(E,.5)) s.dol=1; }
  /* consorte */
  const hc = U.pick(E,hmundo.filter(h=> h.rel===esc.rel) .concat(hmundo));
  const cx = U.clamp(mon.nac+U.ri(E,-3,5), mon.nac-6, mon.nac+8);
  const con=F.nuevo(E,{n:F.pila(E,'F',cx), sx:'F', nac:cx, casa:hc.id, mix:{[hc.id]:1}, ras:F.rasgosAzar(E,2), sa:72+U.ri(E,-8,8), ca:50+U.ri(E,-10,14), cp:48+U.ri(E,-10,10), pi:55+U.ri(E,-12,12)});
  F.ajustes(con);
  if(E.casa.dolK==='hemofilia' && U.chance(E,.5)) con.dol=1;
  if(E.casa.dolK==='melancolia' && U.chance(E,.35)) con.dol=1;
  mon.co=con.id; con.co=mon.id; hc.relacion+=22; E.ali[hc.id]=1815;
  /* hijos */
  const nh=U.ri(E,2,4); const edades=[];
  for(let i=0;i<nh;i++){ edades.push(U.ri(E,1,Math.min(26,Math.max(3,Math.min(F.edad(E,mon),F.edad(E,con))-18)))); }
  edades.sort((a,b)=>b-a);
  const hijos=[];
  for(let i=0;i<nh;i++){
    const sx=(i===0 && U.chance(E,.7)) ? 'M' : (U.chance(E,.5)?'M':'F');
    const h=F.nuevo(E,{n:F.pila(E,sx,E.anio-edades[i]), sx, nac:E.anio-edades[i], casa:'propia', mix:F.mezcla(mon,con), pa:mon.id, ma:con.id,
      ras:F.rasgosAzar(E,U.ri(E,1,2)), sa:70+U.ri(E,-8,12), ca:Math.round((mon.ca+con.ca)/2+U.ri(E,-12,12)), cp:Math.round((mon.cp+con.cp)/2+U.ri(E,-12,12)), pi:Math.round((mon.pi+con.pi)/2+U.ri(E,-14,14)), vi:25+U.ri(E,-10,14), mar:Math.round(mon.mar*.7+25+U.ri(E,-10,10)),
      dol:F.heredaDol(E,con,mon,sx,0)});
    F.ajustes(h); mon.hi.push(h.id); con.hi.push(h.id); hijos.push(h);
  }
  mon.num=1;
  E.casa.mon=mon.id;
  E.casa.reyes=[{id:mon.id, n:mon.n, num:1, sx:'M', desde:E.anio, hasta:null, ini:{...E.pil}, rg0:0}];
  F.actualizaHeredero(E);
  return mon;
};
})();
