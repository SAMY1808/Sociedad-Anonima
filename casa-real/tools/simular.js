/* CASA REAL, S. A. — simulador con bots para calibrar el juego.
   uso: node tools/simular.js <bot> <n> [escenario] [fundador] [dificultad] [semilla0]
   bots: aleatorio | sabio | pasivo
   El bot sabio y el aleatorio reciben cada año al presidente del gobierno y, en el exilio, el sabio financia la Empresa de la Restauración. */
'use strict';
const {cargar}=require('./headless.js');
const C=cargar(); const S=C.S, U=C.U, D=C.D;
/* SET='S.Socios.K_BRECHA=3;S.Crisis.HZ=0.2' ajusta parámetros al vuelo (calibración) */
(process.env.SET||'').split(';').filter(Boolean).forEach(a=>{ const [k,v]=a.split('='); const ps=k.split('.'); let o=C; for(let i=0;i<ps.length-1;i++) o=o[ps[i]]; o[ps[ps.length-1]]=JSON.parse(v); });
const bot=process.argv[2]||'aleatorio', N=+(process.argv[3]||20);
const escArg=process.argv[4]||'rot', fuArg=process.argv[5]||'rot', dif=process.argv[6]||'historica', seed0=+(process.argv[7]||1);
const ESCS=['continental','atlantico','alpino'], FUS=['restaurado','soldado','ilustrado','campechano'];

function clonar(E){
  const t={libro:E.libro, ser:E.ser, gaceta:E.gaceta, informe:E.informe, golpesPrev:E.golpesPrev};
  E.libro=[]; E.ser=[]; E.gaceta=null; E.informe=null; E.golpesPrev=[];
  const c=JSON.parse(JSON.stringify(E));
  Object.assign(E,t);
  c.rs=(Math.random()*4294967295)|0;
  c.gaceta={a:c.anio,nombre:'',items:[]}; 
  return c;
}
/* el bot lee los presagios: cuánto de probable es superar las pruebas de los próximos años con los socios que se avecinan */
function valorPruebas(E,t){
  if(E.fase!=='reinando') return 0;
  t=t||S.Socios.objetivos(E).t; let v=0; const K=['A','S','B','L','P'];
  for(const def of (D.PRU||[])){
    const n=def.anio-E.anio; if(n<0||n>10) continue;
    if(def.esc && def.esc.indexOf(E.meta.esc)<0) continue;
    if(def.cond && !def.cond(E)) continue;
    const kk=1-Math.pow(.67,n+1), save=E.pil; E.pil={...save};
    K.forEach(k=>{ E.pil[k]=save[k]+(t[k]-save[k])*kk; });
    const p=S.Crisis.pPrueba(E,def,null); E.pil=save;
    v += (def.letal?1:.2) * (n<=3?1:n<=6?.75:.5) * 22*Math.log(p+.03);
  }
  return v;
}
function valor(E){
  if(E.fase==='fin') return -300;
  const T=D.EP.tam(E.anio);
  if(E.fase==='exilio'){ const x=E.ex, m=x&&x.emp; return -150 + (x? .25*x.memoria+.15*x.apoyo : 0) + (m? .05*m.ej+.08*m.co+.08*m.pa : 0) + 3*Math.log(1+Math.max(0,S.Patri.neto(E))/T); }
  let v=E.cot;
  v += 4*Math.log(1+Math.max(0,S.Patri.neto(E))/T);
  v += 2*Math.min(3,E.rei.te/T);
  const ratio=E.rei.de/Math.max(1,E.rei.ing); if(ratio>3) v-=(ratio-3)*5;
  if(E.ev.cola.some(c=>c.k==='crisis')) v-=28;
  const b2=S.Socios.brechas(E,Math.min(2026,E.anio+8)); v-=S.Socios.K_BRECHA*.5*b2.brecha;
  v+=valorPruebas(E);
  v-=34*S.Crisis.adelanto(E);
  if(E.parl && E.parl.pm) v+=.06*(E.parl.pm.conf-50);
  if(E.guerra && S.Guerra){ const w=E.guerra; v += .45*(w.prog-50) + .1*S.Guerra.edge(E,w)*Math.max(0,w.dur-w.anios); }
  return v;
}
function valorSS(E){
  const t=S.Socios.objetivos(E).t, y=Math.min(2026,E.anio+5), req=D.EP.req(y), imp=D.EP.imp(y);
  const K=['A','S','B','L','P']; let br=0; K.forEach((k,i)=>{ br+=imp[i]*Math.max(0,req[i]-t[k]); });
  const pre=S.Reino.presupuesto(E); const rb=pre.bal/Math.max(1,pre.ti);
  const ratio=E.rei.de/Math.max(1,pre.ti);
  let v=-S.Socios.K_BRECHA*br + (rb<0? 60*rb : 10*Math.min(rb,.1)) - (ratio>3?(ratio-3)*3:0);
  v+=valorPruebas(E,t);
  return v;
}
if(process.env.REFLOG){ const orig=S.Regimen.reformar; S.Regimen.reformar=function(E,m){ const r=orig.call(this,E,m); if(r) console.log('  REFORMA',E.seed,E.anio,'→reg',E.reg,'motivo:',m,'| pend:',E.ev.pend&&E.ev.pend.id,'| acc:',E.ev.resAcc&&E.ev.resAcc.id); return r; }; }
if(process.env.RESTLOG){ const orig=S.Exilio.restaurar; S.Exilio.restaurar=function(E,m){ const x=E.ex; const r=orig.call(this,E,m); if(x) console.log('@@REST '+(E.ev.pend&&E.ev.pend.id)+' '+(E.anio-x.desde)); return r; }; }
/* NORAMA=1: nadie ofrece ningún trono (mide el efecto de las ramas hermanas) */
if(process.env.NORAMA && S.Rama) S.Rama.oferta=()=>false;
/* NOBODA=1: sin bodas con las ramas ni propuestas de la rama (la v5g queda como la v5f: sirve de control del ruido del bot sabio) */
if(process.env.NOBODA && S.Rama){ S.Rama.novios=()=>[]; S.Rama.P_PROPUESTA=0; }
function pick(arr,rnd){ return arr[Math.floor(rnd()*arr.length)]; }
/* VIAS=1: anota cómo vuelve la Casa del exilio (sólo en la partida real, no en las simulaciones de previsión del bot) */
let REAL=null, VIASLOG=[], EVCNT={};
/* PLANES=1: tabla de planes ofrecidos, adoptados y cumplidos (sólo en la partida real) */
let PLST={};
if(process.env.PLANES && S.Plan){
  const r0=S.Plan.registrar, a0=S.Plan.adoptar, o0=S.Plan.oferta;
  S.Plan.registrar=function(E,c){ if(E===REAL){ const t=(PLST[c.id]=PLST[c.id]||{of:0,ad:0,ok:0,ko:0}); c.ok?t.ok++:t.ko++; } return r0.apply(this,arguments); };
  S.Plan.adoptar=function(E,id){ if(E===REAL){ const t=(PLST[id]=PLST[id]||{of:0,ad:0,ok:0,ko:0}); t.ad++; } return a0.apply(this,arguments); };
  S.Plan.oferta=function(E,n){ const r=o0.apply(this,arguments); if(E===REAL){ r.forEach(i=>{ const t=(PLST[i]=PLST[i]||{of:0,ad:0,ok:0,ko:0}); t.of++; }); } return r; };
}
if(process.env.VIAS){
  let via='natural';
  const r0=S.Exilio.restaurar, g0=S.Empresa.golpe, v0=S.Empresa.votar, e0=S.Empresa.victoria, a0=S.Empresa.armisticio;
  const env=(f,v)=>function(E){ if(E!==REAL) return f.apply(this,arguments); const old=via; via=v; try{ return f.apply(this,arguments); } finally{ via=old; } };
  const cuenta=(f,k)=>function(E){ if(E===REAL) VIASLOG.push('@'+k); return f.apply(this,arguments); };
  S.Empresa.golpe=env(cuenta(g0,'intento-golpe'),'golpe'); S.Empresa.votar=env(cuenta(v0,'intento-votar'),'referéndum'); S.Empresa.victoria=env(e0,'expedición'); S.Empresa.armisticio=env(a0,'armisticio');
  const x0=S.Empresa.expedicion, rf0=S.Empresa.referendum;
  S.Empresa.expedicion=cuenta(x0,'intento-expedición'); S.Empresa.referendum=cuenta(rf0,'intento-referéndum');
  S.Exilio.restaurar=function(E,m){ if(E===REAL && E.ex) VIASLOG.push(via+'/'+m+'@'+(E.anio-E.ex.desde)); return r0.apply(this,arguments); };
}

/* ── decidir un evento pendiente ── */
function decidir(E,rnd){
  const p=E.ev.pend;
  if(process.env.EVC && E===REAL) EVCNT[p.id]=(EVCNT[p.id]||0)+1;
  if(process.env.VIAS && E===REAL && p.id==='exilio_consulta') { VIASLOG.push('@consulta'); if(process.env.LOGC){ const x=E.ex, m=x.emp; console.log('@@REST CONSULTA y'+E.anio+' ap'+Math.round(x.apoyo)+' mem'+Math.round(x.memoria)+' rep'+Math.round(x.rep)+' pa'+Math.round(m.pa)+' pFondo'+(S.Empresa.pVoto(E,.055)*100).toFixed(0)+' pMod'+(S.Empresa.pVoto(E,.02)*100).toFixed(0)+' pNo'+(S.Empresa.pVoto(E,0)*100).toFixed(0)); } }
  const ok=p.ops.map((o,i)=>o.dis?-1:i).filter(i=>i>=0);
  if(bot==='sabio' && p.id==='junta_plan' && !process.env.NOPLAN){ const j=elegirPlan(E,p,ok); if(j!=null) return j; }
  if(bot==='aleatorio' || bot==='pasivo'){ const ok2=ok.filter(i=>!p.ops[i].fin); return pick(ok2.length?ok2:ok,rnd); }
  const muestras = (p.prueba||p.k==='crisis') ? 5 : 2;
  let mejor=ok[0], bv=-1e9;
  for(const i of ok){
    let s=0;
    for(let m=0;m<muestras;m++){
      const c=clonar(E);
      try{ S.Eventos.resolver(c,i); }catch(e){ s+=-50; continue; }
      if(c.ev.res && c.ev.res.cae) s+= -200; else s+=valor(c);
    }
    s/=muestras;
    if(s>bv){ bv=s; mejor=i; }
  }
  return mejor;
}
function resolverPendiente(E,rnd){
  let n=0;
  while((E.ev.pend||E.ev.res) && n++<40){
    if(E.ev.res){ S.Eventos.continuar(E); continue; }
    S.Eventos.resolver(E,decidir(E,rnd));
  }
}

/* ── el Plan de la Corona: el sabio elige el plan con más posibilidades (y más falta hace) y le dedica audiencias ── */
const VALE={A:1,S:1,B:1,L:1,P:1,pt:.5,af:.2,es:-.3,pr:-.3,co:-.25,ac:-.25,col:.1,ej:.2,ec:.3,pg:.2,te:4,cx:6,de:-4,rel:.1};
const valE=e=>{ let v=0; for(const k in (e||{})){ if(typeof e[k]==='number' && VALE[k]) v+=e[k]*VALE[k]; } return v; };
function elegirPlan(E,p,ok){
  const of=(p.ctx&&p.ctx.ofertas)||[]; let best=null, bs=-1e9;
  const g=S.Socios.brechas(E).g;
  for(const i of ok){
    const id=of[p.ops[i].ix]; const d=id && D.PLANID[id]; if(!d) continue;
    const p0=d.p0==null?.5:d.p0;
    const s=p0*valE(S.Plan.premioE(d)) + (1-p0)*valE(d.castigo.e) + (d.soc ? g[['A','S','B','L','P'].indexOf(d.soc)]/8 : 0);
    if(s>bs){ bs=s; best=i; }
  }
  if(best==null || bs<(process.env.PLAN_MIN!=null?+process.env.PLAN_MIN:1)) { const al=ok.find(i=>!(of[p.ops[i].ix])); return al!=null?al:null; }
  return best;
}
function planSabio(E){
  if(process.env.NOPLAN || !S.Plan || E.fase!=='reinando' || !S.Plan.activo(E)) return;
  const P=S.Plan.activo(E);
  if(P.id==='heredero'){ const h=S.Familia.her(E); if(h && !h.ed && h.edGraduado==null) S.Acciones.educar(E,h.id,E.anio>=1900?'moderna':'letrado'); }
  let k=0;
  while(E.aud>0 && k++<3 && S.Plan.activo(E) && S.Plan.impulsos(E)>0 && !E.ev.pend && !E.ev.res){
    const r=S.Plan.prog(E,S.Plan.activo(E)); if(r.ok) break;
    const quedan=P.hasta-E.anio;
    if(!(E.aud>=2 || quedan<=1)) break;
    if(S.Acciones.hacer(E,'plan_impulso').error) break;
  }
}

/* ── la Corte: relevar al torpe o al conspirador, honrar al que flaquea ── */
function corteSabio(E){
  const CT=S.Corte; if(process.env.NOCORTEBOT || !CT || E.fase!=='reinando') return;
  let n=0;
  while(E.aud>=2 && n++<2 && !E.ev.pend && !E.ev.res){
    let w=null, ws=0;
    CT.K.forEach(k=>{ const v=CT.dato(E,k); if(!v) return; const s=(v.cap<=30?30-v.cap:0)+((v.amb>=62&&v.lea<=36)?(v.amb-50)/2+(40-v.lea)/2:0); if(s>ws){ ws=s; w=k; } });
    if(w && ws>=6){
      CT.preparar(E,w);
      const c=CT.candidatos(E,w); let bi=0, bs=-1e9;
      c.forEach((x,i)=>{ const s=x.v.cap*.5+x.v.lea*.45-x.v.amb*.2; if(s>bs){ bs=s; bi=i; } });
      const r=S.Acciones.hacer(E,'corte_nombrar',c[bi].tag); if(r.error){ E.cte.sel=null; break; }
      continue;
    }
    let h=null, hs=0;
    CT.K.forEach(k=>{ const v=CT.dato(E,k); if(!v||v.cap<40) return; const s=(v.lea<48?48-v.lea:0)+(v.amb>=60?(v.amb-55)/2:0); if(s>hs){ hs=s; h=k; } });
    if(h && hs>=8){ const r=S.Acciones.hacer(E,'corte_honrar',h); if(r.error) break; continue; }
    break;
  }
}

/* ── el Consejo: el sabio releva al ministro torpe, venal o conspirador (sólo si la Corona nombra) ── */
function consejoSabio(E){
  const CN=S.Consejo; if(process.env.NOCONSBOT || !CN || E.fase!=='reinando' || CN.autoridad(E)<2) return;
  let n=0;
  while(E.aud>=2 && n++<2 && !E.ev.pend && !E.ev.res){
    let w=null, ws=0;
    CN.ks(E).forEach(k=>{ const v=CN.dato(E,k); const s=(v.cap<=32?32-v.cap:0)+((v.amb>=62&&v.lea<=38)?(v.amb-50)/2+(40-v.lea)/2:0)+(v.hon<=25?(30-v.hon)/2:0); if(s>ws){ ws=s; w=k; } });
    if(!w || ws<6) break;
    CN.preparar(E,w);
    const c=CN.candidatos(E,w); let bi=0, bs=-1e9;
    c.forEach((x,i)=>{ const s=x.v.cap*.5+x.v.lea*.4+x.v.hon*.2-x.v.amb*.2; if(s>bs){ bs=s; bi=i; } });
    const r=S.Acciones.hacer(E,'cons_relevar',c[bi].tag); if(r.error){ E.cons.sel=null; break; }
  }
}

/* ── el trato con el presidente del gobierno: la audiencia semanal ── */
const POSTURAS=['aconsejar','animar','advertir'];
function audienciaPM(E,rnd){
  const PL=S.Parl;
  if(process.env.NOPM || !PL || E.fase!=='reinando' || !E.parl || !E.parl.pm || PL.razonAudiencia(E)) return;
  if(bot==='aleatorio'){
    if(rnd()<.15){ PL.audiencia(E,null,'escuchar'); return; }
    const t=pick(PL.temas(E,6),rnd), q=pick(POSTURAS,rnd);
    PL.audiencia(E,t.k,q); return;
  }
  /* sabio: prueba con previsión los temas más relevantes y los tres derechos */
  const v0=valor(E); let best=null, bg=-1e9;
  const ops=[{k:null,q:'escuchar'}];
  PL.temas(E,4).forEach(t=>POSTURAS.forEach(q=>ops.push({k:t.k,q})));
  for(const o of ops){
    let g=0; const M=3;
    for(let m=0;m<M;m++){ const c=clonar(E); const r=PL.audiencia(c,o.k,o.q); if(r.error){ g=-99*M; break; } g+=valor(c)-v0; }
    g/=M; if(g>bg){ bg=g; best=o; }
  }
  if(best) PL.audiencia(E,best.k,best.q);
}
/* ── el exilio: la política del sabio con la Empresa de la Restauración ── */
const UMBRAL_GOLPE=+(process.env.SAGE_GOLPE||.2), UMBRAL_REF=+(process.env.SAGE_REF||.12);
function empresaSabia(E){
  if(process.env.NOEMP || E.fase!=='exilio' || !E.ex || !S.Empresa) return;
  const EM=S.Empresa, x=E.ex, m=EM.asegurar(E), T=D.EP.tam(E.anio);
  const acc=(id,arg)=>{ if(E.ev.pend||E.ev.res||E.fase!=='exilio') return false; return !S.Acciones.hacer(E,id,arg).error; };
  let k=0;
  while(E.aud>0 && k++<4 && !E.ev.pend && !E.ev.res && E.fase==='exilio'){
    if(x.memoria<40 && acc('ex_corte')) continue;
    if(!EM.razonGolpe(E) && EM.pGolpe(E)>=UMBRAL_GOLPE && acc('ex_golpe')) continue;
    if(!EM.razonRef(E) && EM.pReferendum(E,.055)>=UMBRAL_REF && acc('ex_referendum','fondo')) continue;
    if(!EM.razonExp(E) && m.ej>=60 && EM.ritmo(E)>=3 && acc('ex_expedicion')) continue;
    if(E.casa.caja<4*T && !process.env.NONOBBOT && (E.nob&&E.nob.dest||0)<4 && acc('emp_cortesia','t3')) continue;
    if(E.casa.caja<5*T && !EM.razonEmision(E,EM.EMISION[0]) && acc('emp_emision','s')) continue;
    if(m.co<65 && acc('emp_conjura','m')) continue;
    if(m.pa<55 && acc('emp_partido','m')) continue;
    if(m.ej<45 && acc('emp_legion','m')) continue;
    if(x.apoyo<45 && acc('ex_fieles')) continue;
    break;
  }
}

/* ── turno del bot ── */
function turno(E,rnd){
  if(bot==='pasivo') return;
  if(bot==='aleatorio'){
    audienciaPM(E,rnd);
    let k=0; while(E.aud>0 && k++<3){
      const l=S.Acciones.lista(E).filter(a=>!a.dis && a.id!=='ex_renuncia' && (!a.conOpciones || a.cat==='emp'));
      if(!l.length) break; const a=pick(l,rnd);
      let arg; if(a.conOpciones){ const os=S.Acciones.opciones(E,a.id).filter(o=>!o.dis); if(!os.length) continue; arg=pick(os,rnd).k; }
      if(S.Acciones.hacer(E,a.id,arg).error) break;
    }
    return;
  }
  /* sabio: familia, política, acciones con previsión */
  const F=S.Familia;
  audienciaPM(E,rnd);
  empresaSabia(E);
  planSabio(E);
  corteSabio(E);
  consejoSabio(E);
  /* un pacto de defensa con la casa más poderosa que nos mire bien */
  if(E.fase==='reinando' && !process.env.NOPACTO && S.Guerra && !E.guerra && (E.pactos||[]).filter(p=>!p.fam).length<1 && E.aud>1){ const c=S.Guerra.candidatos(E)[0]; if(c) S.Acciones.hacer(E,'dip_pacto',c.id); }
  /* educación de los niños */
  Object.values(E.casa.p).forEach(p=>{
    if(F.vivo(p) && !p.ed && F.edad(E,p)>=5 && F.edad(E,p)<=13 && (p.mix.propia||0)>0 && !p.nat && !(S.Rama && S.Rama.enRama(E,p))){
      const ks=Object.keys(D.EDUCACION).filter(k=>!D.EDUCACION[k].desde||E.anio>=D.EDUCACION[k].desde);
      const pref=E.anio>=1900?['moderna','letrado']:(p.id===E.casa.her?['letrado','militar']:['militar','piadoso','mundano']);
      S.Acciones.educar(E,p.id,pref.find(k=>ks.indexOf(k)>=0)||ks[0]);
    }
  });
  /* matrimonios: sólo uno por año */
  if(E.fase==='reinando' && E.aud>0){
    const cand=Object.values(E.casa.p).filter(p=>F.casable(E,p) && (p.mix.propia||0)>0 && !p.nat && !(S.Rama && S.Rama.enRama(E,p)) && (p.id===E.casa.mon||p.id===E.casa.her||F.edad(E,p)>=F.edadCasar(E)+1)).sort((a,b)=>(b.id===E.casa.mon?1:0)-(a.id===E.casa.mon?1:0)||F.edad(E,b)-F.edad(E,a));
    if(cand.length){
      const p=cand[0]; const m=S.Acciones.mercadoDe(E,p.id);
      if(m && m.lista.length){
        const sc=m.lista.map((c,i)=>({i,s:c.ali*.5+c.dote*8-300*c.par-(c.dolReal?60:0)-(E.casa.dolK==='hemofilia' && p.sx==='M' && c.dolReal?200:0)+(c.local?-10:0)}));
        sc.sort((a,b)=>b.s-a.s);
        let pick=sc[0].i;
        E.__mkt=(E.__mkt||0)+1; if(m.lista.some(c=>c.intra)) E.__mktFam=(E.__mktFam||0)+1; if(m.lista.some(c=>c.rama)) E.__mktRama=(E.__mktRama||0)+1;
        /* INTRA=1: siempre el pariente más cercano que haya; 2: el más lejano; 3: el más lejano si es sano y de par<.07;
           4: como 3, pero sólo una de cada cuatro bodas (un jugador que casa en familia de vez en cuando) */
        const ints=m.lista.map((c,i)=>({c,i})).filter(x=>x.c.intra);
        if(process.env.INTRA && ints.length){
          const md=process.env.INTRA;
          if(md==='1') ints.sort((a,b)=>b.c.par-a.c.par);
          else ints.sort((a,b)=>a.c.par-b.c.par);
          const el=ints[0], sano=el.c.par<.07 && !el.c.dolReal;
          if(md==='1' || md==='2' || (md==='3' && sano) || (md==='4' && sano && rnd()<.25)) pick=el.i;
        }
        /* RAMA=1: siempre el de una rama hermana, si lo hay; 2: sólo si es sano y de par<.07 (un jugador que casa con la rama cuando le conviene) */
        if(process.env.RAMA){
          const rs=m.lista.map((c,i)=>({c,i})).filter(x=>x.c.rama).sort((a,b)=>a.c.par-b.c.par);
          if(rs.length){ const el=rs[0], sano=el.c.par<.07 && !el.c.dolReal; if(process.env.RAMA==='1' || sano) pick=el.i; }
        }
        S.Acciones.casar(E,p.id,pick);
      }
    }
  }
  /* política: un cambio por año como mucho */
  if(E.fase==='reinando' && E.aud>0 && E.ev.cola.length===0){
    const base=valorSS(E); let best=null, bg=.8;
    for(const k of Object.keys(D.EP.POL)){
      if(!S.Regimen.controla(E,k)) continue;
      const vals = k==='fomento' ? D.EP.fomentosDisp(E.anio).map(f=>f.k) : [0,1,2];
      for(const v of vals){
        if(v===E.prog[k]) continue;
        const c=clonar(E); c.prog[k]=v; const g=valorSS(c)-base;
        if(g>bg){ bg=g; best={k,v}; }
      }
    }
    if(best) S.Acciones.politica(E,best.k,best.v);
  }
  /* acciones con lookahead */
  let intentos=0;
  while(E.aud>0 && intentos++<4 && E.ev.cola.length===0 && !E.ev.pend){
    const lista=S.Acciones.lista(E).filter(a=>!a.dis && a.id!=='ex_renuncia' && a.id!=='abdicar_ahora' && a.id!=='ley_sucesion' && a.id!=='cambiar_patron' && a.id!=='gabinete' && a.id!=='plan_impulso' && a.cat!=='emp' && !/^her_/.test(a.id) && !(process.env.NONOBBOT && /^nob_/.test(a.id)));   // las armas son cosa de gusto: el bot no las toca
    const v0=valor(E); let best=null, bg=.6;
    for(const a of lista){
      const args = a.conOpciones ? S.Acciones.opciones(E,a.id).filter(o=>!o.dis).map(o=>o.k) : [undefined];
      for(const arg of args){
        let g=0;
        for(let m=0;m<2;m++){ const c=clonar(E); const r=S.Acciones.hacer(c,a.id,arg); if(r.error){ g=-99; break; } g+=valor(c)-v0; }
        g/=2;
        if(g>bg){ bg=g; best={id:a.id,arg}; }
      }
    }
    if(!best) break;
    const r=S.Acciones.hacer(E,best.id,best.arg); if(r.error) break;
    if(E.ev.pend) break;
  }
  /* reforma del régimen según la época (apoyada en el valor, pero con calendario mínimo) */
  /* gabinete: sólo si la reforma ya está hecha, se deja al sistema */
}

/* WARCAL=1: al llegar a una guerra histórica, simula la campaña con copias de la partida (sin tomar decisiones) y compara con la tirada antigua */
function warcal(E,def,info){
  const op=def.ops[0]; if(!op || !op.guerra) return;
  const M=+process.env.WARCAL_M||50; let v=0,t=0,d=0;
  const pOld=S.Crisis.pPrueba(E,def,{...op,reg:0});
  for(let m=0;m<M;m++){
    const c=clonar(E); c.ev.cola=[]; c.ev.pend=null; c.ev.res=null; c.guerra=null;
    S.Crisis.resolverPrueba(c,def,op,{});
    let res=null;
    for(let k=0;k<10 && c.guerra && !res;k++){
      c.anio++; S.Guerra.anio(c);
      const q=c.ev.cola.find(x=>x.id==='guerra_fin'); if(q){ res=q.ctx.res; break; }
      c.ev.cola=[];
    }
    if(res==='victoria') v++; else if(res==='tablas') t++; else if(res==='derrota') d++;
  }
  (info.wc=info.wc||[]).push({id:def.id,pOld,v:v/M,t:t/M,d:d/M});
}

/* ── una partida ── */
function jugar(i){
  const seed=seed0+i;
  const esc = escArg==='rot' ? ESCS[i%3] : escArg;
  const fu = fuArg==='rot' ? FUS[(i>>2)%4] : fuArg;
  const E=S.Estado.nueva({casa:'Valdemar',reino:'Alvernia',esc,fundador:fu,dif,seed});
  const rnd=U.mulberry(seed*9301+49297);
  REAL=E; VIASLOG=[]; EVCNT={}; PLST={};
  const sf0=S.Tiempo.errores.length;
  let guard=0; const info={seed,esc,fu,caidas:[],regs:{},ev:0,fallas:[]};
  let ultFase=E.fase;
  while(E.fase!=='fin' && guard++<400){
    resolverPendiente(E,rnd);
    if(E.fase==='fin') break;
    turno(E,rnd);
    resolverPendiente(E,rnd);
    if(E.fase==='fin') break;
    if(E.fase!==ultFase){ if(E.fase==='exilio'){ info.caidas.push(E.anio); info.fallas.push({y:E.anio,tipo:E.ex.tipo,causa:E.ex.causa,cot:Math.round(E.cot),pr:Math.round(E.rei.pr),reg:E.ex.regCaida,pil:['A','S','B','L','P'].map(k=>Math.round(E.pil[k])).join('/'),prueba:E.ev.ultPrueba&&E.ev.ultPrueba.id}); } ultFase=E.fase; }
    for(let r=1;r<=4;r++) if(E.reg>=r && info.regs[r]==null) info.regs[r]=E.anio;
    if(process.env.LOGP && E.fase==='exilio' && E.ex && E.ex.emp){ const m=E.ex.emp, EM=S.Empresa; (info.logp=info.logp||[]).push({y:E.anio, ap:E.ex.apoyo, mem:E.ex.memoria, rep:E.ex.rep, ej:m.ej, co:m.co, pa:m.pa, ref:EM.razonRef(E)?null:EM.pReferendum(E,.055), conv:EM.pConvoca(E), voto:EM.pVoto(E,.055), golpe:EM.razonGolpe(E)?null:EM.pGolpe(E), ritmo:EM.ritmo(E), caja:E.casa.caja/D.EP.tam(E.anio)}); }
    const r=S.Tiempo.cerrar(E); if(r.error) throw new Error(r.error);
    if(process.env.LGSTAT && E.fase==='reinando'){
      const st=(info.st=info.st||{}), mx=(k,v)=>{ if(v!=null && isFinite(v) && (st[k]==null||v>st[k])) st[k]=v; };
      /* RAMADBG=1: cuántos años hay una rama viva, en cuántos de ellos algún casable de la Casa tiene candidato de la rama y en cuántos podría salir la propuesta */
      if(process.env.RAMADBG && S.Rama && S.Rama.activas(E).length){
        E.__rAn=(E.__rAn||0)+1;
        const cs=Object.values(E.casa.p).filter(p=>S.Familia.casable(E,p) && (p.mix.propia||0)>0 && !p.nat && !S.Rama.enRama(E,p));
        if(cs.length) E.__rCas=(E.__rCas||0)+1;
        if(cs.some(p=>S.Rama.novios(E,p).length)) E.__rNov=(E.__rNov||0)+1;
        if(S.Rama.propuesta(E)) E.__rProp=(E.__rProp||0)+1;
      }
      mx('fam',Object.values(E.casa.p).filter(p=>S.Familia.vivo(p)&&(p.casa==='propia'||(p.mix.propia||0)>=1/8)).length);
      mx('ali',(E.casas||[]).filter(h=>h.est==='rei'&&E.ali[h.id]!=null).length);
      mx('abd25',E.casa.reyes.filter(r=>r.motivo==='abdicación'&&r.hasta!=null&&(r.hasta-r.desde)>=25).length);
      mx('cot',E.cot); mx('pat',S.Patri.neto(E)/S.Reino.base(E)); mx('plaza',E.pil.P);
      if(E.anio>=1850) mx('sinDeuda',-E.rei.de/D.EP.tam(E.anio));
      if(E.plan) mx('racha',E.plan.racha||0);
      if(S.Corte){ const K=S.Corte.K, vs=K.map(k=>S.Corte.dato(E,k)).filter(Boolean); if(vs.length===5){ mx('minLea',Math.min(...vs.map(v=>v.lea))); mx('minCap',Math.min(...vs.map(v=>v.cap))); mx('servMax',Math.max(...vs.map(v=>E.anio-v.ent))); } }
      mx('abd',E.casa.reyes.filter(r=>r.motivo==='abdicación').length);
      mx('te',E.rei.te/D.EP.tam(E.anio)); mx('ing',(E.rei.ing||0)/D.EP.tam(E.anio)); if(E.anio>=1850) mx('deMin',-E.rei.de/D.EP.tam(E.anio));
      if(st.deAnio==null && E.rei.de<=.02*D.EP.tam(E.anio)) st.deAnio=E.anio;
      mx('ec',E.rei.ec); mx('pg',E.rei.pg); mx('pt',E.rei.pt); mx('ej',E.rei.ej); mx('af',E.rei.af);
      mx('reinoMax',Math.max(...E.casa.reyes.map(r=>(r.hasta==null?E.anio:r.hasta)-r.desde)));
      if(E.lg&&E.lg.c) mx('sd',E.lg.c.sd||0);
      mx('reyes',E.casa.reyes.length);
      if(S.Nobleza && E.nob){ const N=E.nob; mx('nobCasas',N.casas.length); mx('nobC',N.n); mx('nobV',N.vend); mx('nobRev',N.rev); mx('nobDuq',N.casas.filter(c=>c.rg===4).length); mx('nobMinH',100-N.honor); }
      if(S.Heraldica && E.arm){ mx('herCuart',E.arm.cuarteles.length); mx('herAum',E.arm.aum.length); mx('herEst',Object.keys(E.arm.usados||{}).length); }
      if(S.Sucesion && E.cues){ const cu=E.cues; mx('bodasFam',E.f.bodasFam||0); mx('famMax',(E.f.famMax||0)*100); mx('mkt',E.__mkt||0); mx('mktFam',E.__mktFam||0); mx('sucPret',cu.pret?1:0); mx('sucCambios',(cu.cambios||[]).length); mx('sucGuerras',cu.guerras||0); mx('sucConv',cu.convenios||0); mx('sucReconc',cu.reconc||0); mx('sucApoyo',cu.pret?cu.pret.apoyo:0); }
      if(S.Rama){ mx('ramas',E.f.ramas||0); mx('ramasMax',E.f.ramasMax||0); mx('ramasCaidas',E.f.ramasCaidas||0); mx('ramaHereda',E.f.ramaHereda?1:0); mx('ramaSalvada',E.f.ramaSalvada?1:0); mx('ramaOferta',E.f.ramaOf!=null?1:0); mx('bodasRama',E.f.bodasRama||0); mx('mktRama',E.__mktRama||0); if(process.env.RAMADBG){ mx('ramaAn',E.__rAn||0); mx('ramaCas',E.__rCas||0); mx('ramaNov',E.__rNov||0); mx('ramaProp',E.__rProp||0); } }
      if(S.Sangre){ const rs=S.Sangre.resumen(E); mx('endo%',rs.indice*100); mx('mandib',rs.mandibulas); mx('enfermos',rs.enfermos); mx('regInc',E.f.regenciaInc?1:0); { const vv=S.Sangre.vivos(E); info.limp=vv.some(p=>(p.F||0)>=.0625)?0:(info.limp||0)+1; mx('limpios',info.limp); mx('F≥6%',vv.filter(p=>(p.F||0)>=.0625).length); mx('mandF',vv.filter(p=>(p.ras||[]).indexOf('mandibula')>=0 && (p.F||0)>=.0625).length); mx('mandH',vv.filter(p=>(p.ras||[]).indexOf('mandibula')>=0 && (p.F||0)<.0625).length); } if(E.anio>=1950){ const v=rs.indice*100; if(st['endoMin50']==null||v<st['endoMin50']) st['endoMin50']=v; }
        if(process.env.SANGREDBG && seed===+process.env.SANGREDBG && E.anio%20===0){ const vv=S.Sangre.vivos(E); const fs=vv.map(p=>p.F||0); const todos=Object.values(E.casa.p).filter(p=>S.Familia.vivo(p)&&(p.mix.propia||0)>0&&!p.nat); console.log('SANGRE',E.anio,'círculo:',vv.length,'índice',(rs.indice*100).toFixed(2)+'%','mand',rs.mandibulas,'| todos los descendientes:',todos.length,(todos.reduce((a,p)=>a+(p.F||0),0)/Math.max(1,todos.length)*100).toFixed(2)+'%','mand',todos.filter(p=>(p.ras||[]).indexOf('mandibula')>=0).length,'| F≥.0625 en el círculo:',fs.filter(f=>f>=.0625).length,'· F≥.12:',fs.filter(f=>f>=.12).length); } }
      if(S.Consejo && E.cons){ mx('consN',E.cons.n); mx('consTal',S.Consejo.mediaTalento(E)); mx('consEsc',E.cons.esc); mx('consSinEsc',E.cons.sinEsc); }
    }
    if(process.env.CONSDUMP && E.fase==='reinando' && seed<seed0+(+process.env.CONSDUMP_N||2) && process.env.CONSDUMP.split(',').indexOf(String(E.anio))>=0 && S.Consejo){ const CN=S.Consejo; console.log('\n== seed',seed,esc.slice(0,4),E.anio,'reg',E.reg,'aut',CN.autoridad(E),'·',(CN.resumen(E)||[]).length,'carteras · talento medio',CN.mediaTalento(E)); (CN.resumen(E)||[]).forEach(r=>console.log('   '+r.def.k.padEnd(12)+r.cargo.T.padEnd(42)+(r.v.pila+' '+r.v.n).padEnd(26)+'cap '+String(r.v.cap).padStart(3)+' lea '+String(Math.round(r.v.lea)).padStart(3)+' amb '+String(Math.round(r.v.amb)).padStart(3)+' hon '+String(r.v.hon).padStart(3)+' '+(r.par||'—').padEnd(10)+' ef '+r.e)); }
    if(process.env.WARCAL && E.fase==='reinando'){ const pr=(D.PRU||[]).find(p=>p.anio===E.anio && p.tipo==='guerra' && (!p.esc||p.esc.indexOf(E.meta.esc)>=0) && (!p.cond||p.cond(E))); if(pr) warcal(E,pr,info); }
    if(process.env.TRAZA && +process.env.TRAZA===seed && E.fase!=='fin'){ const T=D.EP.tam(E.anio-1),R=E.rei; console.log(E.anio-1, E.fase.slice(0,3), 'reg',E.reg,'pil',['A','S','B','L','P'].map(k=>Math.round(E.pil[k])).join('/'),'cot',Math.round(E.cot),'pr',Math.round(R.pr),'ec',Math.round(R.ec),'te',(R.te/T).toFixed(1),'de',(R.de/T).toFixed(1),'ac',Math.round(R.ac),'bal',(R.bal/T).toFixed(1),'ing',(R.ing/T).toFixed(1),'gu',R.gu,'caja',(E.casa.caja/T).toFixed(1),'pat',(S.Patri.total(E)/T).toFixed(1),'prog',JSON.stringify(E.prog).replace(/"/g,'').slice(0,60)); }
    if(E.fase!==ultFase){ if(E.fase==='exilio') info.caidas.push(E.anio); ultFase=E.fase; }
  }
  info.sf=S.Tiempo.errores.length-sf0; if(info.sf) info.sfm=S.Tiempo.errores[S.Tiempo.errores.length-1];
  info.lg=process.env.LOGROS&&E.lg?Object.keys(E.lg.ok):undefined; if(process.env.LGSTAT&&E.lg){ info.st=info.st||{}; info.st.vic=E.lg.c.vic||0; info.st.der=E.lg.c.der||0; info.st.paz=E.lg.c.paz||0; info.st.planes=E.plan?E.plan.exitos:0; info.st.regF=E.reg; } info.evc=process.env.EVC?EVCNT:undefined; info.plst=process.env.PLANES?PLST:undefined; info.exiliosLen=(E.exilios||[]).map(x=>x.hasta-x.desde); info.vias=VIASLOG.slice();
  info.fin=E.fin?E.fin.tipo:'(sin)'; if(S.Rama && info.fin==='extinta'){ const vivas=(E.ramas||[]).filter(r=>!r.fin).length; if(vivas) info.extRama=vivas; } info.anio=E.anio; info.reg=E.reg; info.cot=E.cot; info.pts=E.fin?E.fin.puntos.total:0; info.casas=S.Casas.contar(E);
  info.reyes=E.casa.reyes.length; info.exilios=(E.exilios||[]).length+(E.fase==='exilio'?1:0); info.dolK=E.casa.dolK;
  info.neto=S.Patri.neto(E); info.libro=E.libro.length;
  /* VOLCAR=<carpeta> [FINTIPO=reinante]: guarda la partida terminada (para abrirla en el navegador con «Importar») */
  if(process.env.VOLCAR && (!process.env.FINTIPO || info.fin===process.env.FINTIPO)){ try{ require('fs').writeFileSync(process.env.VOLCAR+'/'+info.fin+'_'+seed+'.json', JSON.stringify(E)); }catch(x){} }
  return info;
}
const mean=a=>a.length? a.reduce((x,y)=>x+y,0)/a.length : 0;
function resumen(res,t0){
  const cnt={}; res.forEach(r=>{ cnt[r.fin]=(cnt[r.fin]||0)+1; });
  console.log('bot',bot,'n',res.length,'dif',dif,'tiempo',((Date.now()-t0)/1000).toFixed(1)+'s', process.env.SET?('| SET '+process.env.SET):'');
  console.log('finales',JSON.stringify(cnt));
  /* PORSEMILLA=1: una línea por partida (para comparar dos versiones semilla a semilla) */
  if(process.env.PORSEMILLA) res.slice().sort((a,b)=>a.seed-b.seed).forEach(r=>console.log('SEMILLA',r.seed,r.fin,r.anio,'caídas',(r.caidas||[]).length,'ramas',(r.st&&r.st.ramas)||0,'bodasRama',(r.st&&r.st.bodasRama)||0,'ramaAn',(r.st&&r.st.ramaAn)||0));
  { const er=res.filter(r=>r.extRama); if(er.length) console.log('extintas con una rama viva:',er.length); }
  { const sf=res.filter(r=>r.sf); if(sf.length) console.log('¡FALLOS SILENCIOSOS (T.seguro)!',sf.length+' partidas;',sf.reduce((a,r)=>a+r.sf,0),'fallos · ejemplo:',sf[0].sfm); }
  const cay=res.filter(r=>r.caidas.length);
  console.log('con alguna caída:',cay.length+'/'+res.length,'| primera caída (años):',cay.map(r=>r.caidas[0]).sort((a,b)=>a-b).join(' '));
  const vivas=res.filter(r=>r.fin==='reinante'||r.fin==='restaurada'||r.fin==='pretendiente');
  const surv=res.filter(r=>r.fin==='reinante'||r.fin==='restaurada');
  console.log('Casa viva en 2026:',vivas.length+'/'+res.length,'| reinan:',surv.length+'/'+res.length,'| reg medio:',mean(surv.map(r=>r.reg)).toFixed(2),'| reinados medios:',mean(res.map(r=>r.reyes)).toFixed(1),'| casas vivas medias:',mean(res.map(r=>r.casas)).toFixed(1));
  ['continental','atlantico','alpino'].forEach(e=>{ const g=res.filter(r=>r.esc===e); if(g.length) console.log(' ',e,'reinan',g.filter(r=>r.fin==='reinante'||r.fin==='restaurada').length+'/'+g.length,'caídas',g.filter(r=>r.caidas.length).length); });
  const rg={}; res.forEach(r=>{ for(const k in r.regs){ (rg[k]=rg[k]||[]).push(r.regs[k]); } });
  console.log('año medio de reforma →',Object.keys(rg).map(k=>'reg'+k+':'+Math.round(mean(rg[k]))+' ('+rg[k].length+')').join('  '));
  const fall=res.filter(r=>r.caidas.length).map(r=>r.caidas[0]);
  if(process.env.FALLAS){ res.forEach(r=>r.fallas.forEach(f=>console.log('  caída',r.seed,r.esc.slice(0,4),r.fu.slice(0,4),'→',r.fin,r.anio,JSON.stringify(f)))); const ex=[].concat(...res.map(r=>r.exiliosLen||[])); console.log('  exilios con restauración:',ex.join(',')); }
  const bins={}; fall.forEach(y=>{ const b=Math.floor(y/25)*25; bins[b]=(bins[b]||0)+1; });
  if(process.env.VIAS){
    const nEx=res.reduce((a,r)=>a+r.caidas.length,0), vv={}, at={}; res.forEach(r=>(r.vias||[]).forEach(v=>{ if(v[0]==='@'){ const k=v.slice(1); at[k]=(at[k]||0)+1; return; } const k=v.split('@')[0]; vv[k]=(vv[k]||0)+1; }));
    const tot=Object.values(vv).reduce((a,b)=>a+b,0);
    console.log('exilios:',nEx,'| restauraciones:',tot,'('+Math.round(100*tot/Math.max(1,nEx))+' %) por vía →',JSON.stringify(vv));
    console.log('  intentos →',JSON.stringify(at));
    console.log('  años de exilio hasta volver:',[].concat(...res.map(r=>(r.vias||[]).filter(v=>v[0]!=='@').map(v=>+v.split('@')[1]))).sort((a,b)=>a-b).join(' '));
  }
  if(process.env.LOGP){
    const L=[].concat(...res.map(r=>r.logp||[])); const q=(a,f)=>{ a=a.filter(v=>v!=null).sort((x,y)=>x-y); return a.length? a[Math.min(a.length-1,Math.floor(f*a.length))] : NaN; };
    const f=(k,sc)=>{ const a=L.map(l=>l[k]); const n=a.filter(v=>v!=null).length; return k.padEnd(6)+'n='+String(n).padEnd(5)+[.1,.5,.9,.99].map(z=>(q(a,z)*(sc||1)).toFixed(sc?0:2)).join(' / ')+'  máx '+(Math.max(...a.filter(v=>v!=null))*(sc||1)).toFixed(sc?0:2); };
    console.log('EXILIO (años-exilio '+L.length+'): percentiles 10/50/90/99'); ['ap','mem','rep','ej','co','pa','caja','ritmo'].forEach(k=>console.log('  '+f(k))); ['conv','voto','ref','golpe'].forEach(k=>console.log('  '+f(k,100)+' %'));
  }
  if(process.env.EVC){
    const tot={}, jug={}; res.forEach(r=>{ const e=r.evc||{}; Object.keys(e).forEach(k=>{ tot[k]=(tot[k]||0)+e[k]; jug[k]=(jug[k]||0)+1; }); });
    const lista=D.EV.filter(d=>d.k==='def').map(d=>d.id);
    const f=k=>k+' '+((tot[k]||0)/res.length).toFixed(2)+'('+(jug[k]||0)+'p)';
    const orden=lista.slice().sort((a,b)=>(tot[b]||0)-(tot[a]||0));
    console.log('EVENTOS por partida (y partidas donde salió) · eventos totales/partida:',(Object.values(tot).reduce((a,b)=>a+b,0)/res.length).toFixed(0),'· distintos/partida:',(Object.values(jug).reduce((a,b)=>a+b,0)/res.length).toFixed(0)+'/'+lista.length);
    console.log('  más vistos:',orden.slice(0,12).map(f).join(' · '));
    console.log('  menos vistos:',orden.slice(-26).map(f).join(' · '));
    if(S.Rama) console.log('  ramas:',['rama_trono','rama_apuros','rama_cae','rama_hereda','rama_propuesta'].map(f).join(' · '));
  }
  if(process.env.WARCAL){
    const a={}; res.forEach(r=>(r.wc||[]).forEach(x=>{ const q=(a[x.id]=a[x.id]||{n:0,p:0,v:0,t:0,d:0}); q.n++; q.p+=x.pOld; q.v+=x.v; q.t+=x.t; q.d+=x.d; }));
    Object.keys(a).forEach(k=>{ const q=a[k]; console.log('WARCAL',k.padEnd(7),'n',String(q.n).padEnd(3),'p viejo',(q.p/q.n).toFixed(2),'→ ahora vic',(q.v/q.n).toFixed(2),'tablas',(q.t/q.n).toFixed(2),'derrota',(q.d/q.n).toFixed(2),'(derrota vieja',(1-q.p/q.n).toFixed(2)+')'); });
  }
  if(process.env.LGSTAT){
    const ks={}; res.forEach(r=>Object.keys(r.st||{}).forEach(k=>{ (ks[k]=ks[k]||[]).push(r.st[k]); }));
    const q=(a,f)=>{ a=a.slice().sort((x,y)=>x-y); return a[Math.min(a.length-1,Math.floor(f*a.length))]; };
    console.log('LGSTAT  (por partida: máximos mientras reina)  p10 / p50 / p90 / máx');
    Object.keys(ks).forEach(k=>{ const a=ks[k]; console.log('  '+k.padEnd(9),'n='+String(a.length).padEnd(5),[.1,.5,.9].map(f=>(+q(a,f)).toFixed(1)).join(' / '),'/',(+Math.max(...a)).toFixed(1)); });
    if(ks.ramaAn){
      const g=res.filter(r=>r.st && r.st.ramaAn>0);
      if(g.length){
        const sm=k=>g.reduce((a,r)=>a+(r.st[k]||0),0);
        console.log('RAMADBG  partidas con rama viva:',g.length+'/'+res.length,'· por partida con rama, años con rama:',(sm('ramaAn')/g.length).toFixed(1),'· con casable en la Casa:',(sm('ramaCas')/g.length).toFixed(1),'· con candidato de la rama:',(sm('ramaNov')/g.length).toFixed(1),'· con propuesta posible:',(sm('ramaProp')/g.length).toFixed(1),'· partidas con algún año de candidato:',g.filter(r=>r.st.ramaNov>0).length,'· con algún año de propuesta posible:',g.filter(r=>r.st.ramaProp>0).length);
      }
    }
  }
  if(process.env.LOGROS && D.LOGROS){
    const c={}; res.forEach(r=>(r.lg||[]).forEach(k=>{ c[k]=(c[k]||0)+1; }));
    console.log('LOGROS  desbloqueados por partida (de '+D.LOGROS.length+'):',(res.reduce((a,r)=>a+(r.lg||[]).length,0)/res.length).toFixed(1));
    const cat={}; D.LOGROS.forEach(d=>{ (cat[d.cat]=cat[d.cat]||[]).push(d); });
    Object.keys(cat).forEach(k=>console.log('  '+k.padEnd(10),cat[k].map(d=>d.id+' '+Math.round(100*(c[d.id]||0)/res.length)+'%').join(' · ')));
  }
  if(process.env.PLANES){
    const tot={}; res.forEach(r=>{ for(const k in (r.plst||{})){ const t=(tot[k]=tot[k]||{of:0,ad:0,ok:0,ko:0}); for(const q in r.plst[k]) t[q]+=r.plst[k][q]; } });
    console.log('PLANES','plan'.padEnd(18),'ofrec adopt  ok  ko  éxito');
    let to=0,tk=0; D.PLANES.forEach(d=>{ const t=tot[d.id]||{of:0,ad:0,ok:0,ko:0}; to+=t.ok; tk+=t.ko; console.log('       ',d.id.padEnd(18),String(t.of).padEnd(5),String(t.ad).padEnd(5),String(t.ok).padEnd(3),String(t.ko).padEnd(3),(t.ok+t.ko)?Math.round(100*t.ok/(t.ok+t.ko))+'%':'-'); });
    console.log('        total planes resueltos',to+tk,'· éxito',Math.round(100*to/Math.max(1,to+tk))+'%');
  }
  console.log('caídas por cuarto de siglo →',Object.keys(bins).sort().map(b=>b+':'+bins[b]).join('  '));
  console.log('puntos medios',Math.round(mean(res.map(r=>r.pts))),'| cot media final',Math.round(mean(res.map(r=>r.cot))));
}
const WK=process.env.WORKER_K, WN=+(process.env.WORKER_N||1);
if(WK!==undefined){
  /* trabajador: juega su parte y la imprime en JSON */
  for(let i=+WK;i<N;i+=WN){
    try{ console.log('@@'+JSON.stringify(jugar(i))); }catch(e){ console.log('@@ERR '+(seed0+i)+' '+e.stack.split('\n').slice(0,5).join(' | ')); }
  }
} else if(process.env.PAR==='0' || N<4){
  const t0=Date.now(); const res=[];
  for(let i=0;i<N;i++){ try{ res.push(jugar(i)); }catch(e){ console.log('ERROR partida',i,'seed',seed0+i,e.stack.split('\n').slice(0,6).join('\n')); } }
  resumen(res,t0);
} else {
  /* director: reparte las partidas entre los núcleos */
  const {spawn}=require('child_process'); const t0=Date.now();
  const nw=Math.min(N, +(process.env.NW||require('os').cpus().length)); const res=[]; let vivos=nw;
  for(let k=0;k<nw;k++){
    const ch=spawn(process.execPath,[__filename,...process.argv.slice(2)],{env:{...process.env,WORKER_K:String(k),WORKER_N:String(nw)}});
    let buf='';
    ch.stdout.on('data',d=>{ buf+=d; let j; while((j=buf.indexOf('\n'))>=0){ const l=buf.slice(0,j); buf=buf.slice(j+1); if(l.startsWith('@@REST')) console.log(l); else if(l.startsWith('@@ERR')) console.log(l); else if(l.startsWith('@@')) res.push(JSON.parse(l.slice(2))); } });
    ch.stderr.on('data',d=>process.stderr.write(d));
    ch.on('close',()=>{ if(--vivos===0){ res.sort((a,b)=>a.seed-b.seed); resumen(res,t0); } });
  }
}
