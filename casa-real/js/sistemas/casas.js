/* CASA REAL, S. A. — el Almanaque: las demás casas reinantes, su caída y el mercado de matrimonios */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const A = (S.Casas = {});
const F = ()=> S.Familia;

const slug = s=> s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-');

A.generar = function(E){
  const pool = D.CASAS.filter(c=> c.n!==E.meta.casa && c.reino!==E.meta.reino);
  const barajado = U.baraja(E,pool);
  const n = Math.min(barajado.length, U.ri(E,24,27));
  const usadas = barajado.slice(0,n);
  const sup = D.VENTANAS.map(v=>v[2]).reduce((a,b)=>a+b,0);
  E.casas = usadas.map((c,i)=>{
    const pod = U.pesada(E,[1,2,3,4,5],x=> [0,30,30,20,12,8][x]);
    const sobrevive = U.chance(E,pod>=4?.30:.10);
    let caida=null, causa='';
    if(!sobrevive){
      const v = U.pesada(E,D.VENTANAS,x=>x[2]);
      caida = U.ri(E,v[0],v[1]);
      if(caida<1818) caida=1818;
    }
    return { id:slug(c.n), n:c.n, reino:c.reino, rel:c.rel, reg:c.reg, pod, relacion:U.ri(E,-10,14)+(c.rel===D.ESC[E.meta.esc].rel?8:0),
             est:'rei', caida, dolP: 0.025, lazos:0, nacida:1815 };
  });
  /* tres casas con la dolencia en la sangre (si es hereditaria de verdad) */
  if(E.casa.dolK!=='degeneracion'){
    U.baraja(E,E.casas).slice(0,3).forEach(h=>{ h.dolP=.42; });
  }
  E.ali = {};
  E.pot = {};
  D.EP.POTENCIAS.forEach(p=>{ E.pot[p.k]={rel: p.k===D.ESC[E.meta.esc].patron ? 62 : 38 + U.ri(E,-8,10)}; });
  E.rei.patron = D.ESC[E.meta.esc].patron;
};

/* casas que caen este año y casas que nacen */
A.anio = function(E){
  const caen=[], nacen=[];
  E.casas.forEach(h=>{
    if(h.est==='rei' && h.caida===E.anio){
      h.est='dep';
      h.causa = A.causaCaida(E);
      caen.push(h);
    }
  });
  D.NUEVAS.forEach(n=>{
    if(n.a===E.anio && !E.casas.find(h=>h.id===slug(n.n))){
      const h={id:slug(n.n), n:n.n, reino:n.reino, rel:n.rel, reg:n.reg, pod:2, relacion:U.ri(E,-5,15), est:'rei', caida:null, dolP:.02, lazos:0, nacida:E.anio, nueva:true};
      /* los reinos nuevos que nacen suelen durar o no */
      if(U.chance(E,.55)){ h.caida = Math.min(2020, E.anio + U.ri(E,25,95)); }
      E.casas.push(h); nacen.push({h,txt:n.txt});
    }
  });
  return {caen,nacen};
};
A.causaCaida = function(E){
  const y=E.anio;
  const t = y<1835?['una revolución de julio','una insurrección en la capital']:
            y<1852?['las barricadas de 1848','una revuelta urbana','una abdicación forzada']:
            y<1872?['una guerra de unificación','una anexión por plebiscito','la derrota ante un vecino']:
            y<1900?['un golpe militar','una revolución','una bancarrota']:
            y<1913?['una revolución','un regicidio','un golpe de oficiales']:
            y<1925?['la derrota en la guerra','una revolución','la caída del imperio']:
            y<1940?['un referéndum','un golpe militar','una insurrección']:
            y<1950?['la ocupación y la posguerra','un referéndum','la llegada de un partido único']:
            y<1980?['un golpe de coroneles','un referéndum','una revolución']:
            ['un referéndum perdido','una disolución de la monarquía por la vía legal'];
  return U.pick(E,t);
};
A.reinantes = E=> E.casas.filter(h=>h.est==='rei');
A.contar = E=> A.reinantes(E).length + (E.fase==='reinando' ? 1 : 0);
A.casa = (E,id)=> E.casas.find(h=>h.id===id)||null;
A.nombreCasa = (E,id)=>{ if(id==='propia') return E.meta.casa; if(id==='local') return 'nobleza del reino'; const h=A.casa(E,id); return h? h.n : '—'; };

/* ── mercado de matrimonios ── */
A.mercado = function(E,p,n,auto){
  const sx = p.sx==='M'?'F':'M';
  const Fm = F();
  const ed = Fm.edad(E,p);
  const aut = U.interp(D.EP.AUTONOMIA,E.anio);
  const pLocal = Math.min(.75, aut*.85) * (auto?1:.8);
  const hs = E.casas.filter(h=> !h.rama && (h.est==='rei' || (h.est==='dep' && U.chance(E,.35))));
  const relMia = D.ESC[E.meta.esc].rel;
  const out=[];
  let guard=0;
  while(out.length<n && guard++<40){
    let casa=null, local=false;
    if(U.chance(E,pLocal) || !hs.length){ local=true; }
    else { casa = U.pesada(E,hs,h=> (h.pod+1) * (1 + (h.rel===relMia?.7:0)) * (h.est==='rei'?1:.4) * (out.some(c=>c.casa&&c.casa.id===h.id)?.15:1)); }
    const edad = U.clamp(ed + U.ri(E,-5,4), Fm.edadCasar(E)-1, 38);
    const nac = E.anio - edad;
    const mix = local ? {local:1} : {[casa.id]:1};
    const q = {id:null, n:Fm.pila(E,sx,nac), sx, nac, mue:null, causa:'', casa: local?'local':casa.id, mix,
      pa:null, ma:null, co:null, hi:[], sa:U.clamp(72+U.ri(E,-14,14),30,98), ca:U.clamp(50+U.ri(E,-20,24),10,95), cp:U.clamp(50+U.ri(E,-18,18),10,95),
      pi:U.clamp(50+U.ri(E,-24,24),5,95), vi:U.clamp(25+U.ri(E,-12,22),3,90), mar:U.clamp(sx==='M'?50+U.ri(E,-20,26):28+U.ri(E,-12,14),3,95),
      ras:Fm.rasgosAzar(E,U.ri(E,1,2)), dol:0, est:'vivo', ed:null, nat:false, F:0, num:0, ult:null, div:false};
    Fm.ajustes(q);
    /* dolencia */
    let rumor=false;
    if(E.casa.dolK==='hemofilia'){
      const pp = local?.01:(casa.dolP||.02);
      if(sx==='F' && U.chance(E,pp)) { q.dol=1; rumor = U.chance(E,.55); }
      if(sx==='M' && U.chance(E,pp*.35)) { q.dol=2; rumor=true; }
    } else if(E.casa.dolK==='melancolia'){
      const pp = local?.01:(casa.dolP||.02);
      if(U.chance(E,pp)) { q.dol=1; rumor = U.chance(E,.5); }
    }
    const par = Fm.parentesco(p,q);
    const F_ = Math.min(.5,.25*par);
    if(E.f && E.f.sangreNueva!=null && E.anio-E.f.sangreNueva<=15 && F_>=.06 && U.chance(E,.75)) continue;   // «sangre nueva»: se rehúyen los parientes
    const dote = local ? (U.chance(E,.4)? U.ri(E,0,12)/10 : 0) : (.4 + casa.pod*(.5+U.r(E)*.6)) * (casa.est==='rei'?1:.4);
    const ali = local ? Math.round(6 + (aut>.5?8:0)) : Math.round(U.clamp(18 + casa.pod*13 + casa.relacion*.22 + (casa.est==='dep'?-20:0),0,100));
    const clase = local ? (U.chance(E,aut>.5?.6:.15) ? (sx==='F'?'una plebeya':'un plebeyo') : (sx==='F'?'hija de un duque del reino':'hijo de un duque del reino')) : null;
    out.push({p:q, casa, local, ali, dote, par:F_, parNiv: F_>=.12?'muy cercano':F_>=.06?'primos':F_>=.02?'lejano':'ninguno', rumor, clase, conv: !local && casa.rel!==relMia, dolReal:q.dol});
  }
  return out;
};
A.boda = function(E,p,cand,via){
  const q = F().casar(E,p,cand,via);
  const deltas={};
  const antes = E.anio<1900;
  if(cand.local){
    if(/plebey/.test(cand.clase||'')){
      if(antes){ deltas.A=-4; deltas.P=-3; deltas.L=-1; }
      else { deltas.P=+4; deltas.S=-1; }
    } else { deltas.P=+1; }
  } else if(cand.casa){
    if(cand.casa.pod>=4) deltas.S=(deltas.S||0)+1;
    if(cand.ali>=55) deltas.B=(deltas.B||0)+1;
  }
  if(cand.conv && E.reg<3){ deltas.A=(deltas.A||0)-3; deltas.P=(deltas.P||0)-1; }
  /* casarse entre parientes cercanos pide dispensa: Roma la concede a cambio de una limosna generosa */
  const disp = S.Sangre ? S.Sangre.dispensa(E,cand) : null;
  if(disp){ E.casa.caja -= disp.coste*D.EP.tam(E.anio); deltas.A=(deltas.A||0)+1; }
  /* la boda dentro de la Casa: cierra filas, sin alianza que cobrar */
  if(cand.intra && S.Sangre){ const df=S.Sangre.bodaFamilia(E,p,q,cand); for(const k in df) deltas[k]=(deltas[k]||0)+df[k]; }
  /* la boda que une las dos ramas de la Casa cierra la cuestión sucesoria */
  if(cand.reconcilia && S.Sucesion) S.Sucesion.reconcilia(E,p,q);
  /* los hijos de la Casa se casan con quien traen a palacio: ¿bodas televisadas? */
  const lujo = U.interp(D.EP.MED,E.anio);
  if(lujo>.5 && !cand.local && cand.casa){ deltas.P=(deltas.P||0)+2; }
  if(lujo>.5 && cand.local){ deltas.P=(deltas.P||0)+1; }
  S.Socios.golpe(E,deltas);
  return {q, deltas, dispensa:disp};
};
})();
