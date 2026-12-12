/* CASA REAL, S. A. — la sangre: cuánto se repite en la Casa, informes médicos, dispensas, la mandíbula de familia
   y la regencia cuando al soberano lo vence la razón */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const SG = (S.Sangre = {});
const F = ()=> S.Familia;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const fuera=(E,p)=> !!(p && p.rama && S.Rama && S.Rama.activa(E,p.rama));      // reina en otra corte (rama hermana)

SG.DISPENSA = .12;        // lo que cuesta una dispensa de la Santa Sede (en T) cuando la boda es entre parientes cercanos
SG.INFORME_DESDE = 1950;  // desde esta fecha la genética deja de ser un secreto de familia: los informes están al alcance de todos
SG.PAR_MIN = .015;        // desde los primos segundos (0,0156) alguien «es de la familia» para casarse con él
SG.PAR_MAX = .13;         // hasta tío y sobrina (0,125): más cerca, ni se ofrece
SG.DOTE_FAMILIA = .3;     // una boda dentro de la Casa reúne dos patrimonios: una dote modesta, la tercera parte de una extranjera (en T)

SG.rng = (E,tag)=> U.mulberry(U.hash(E.seed+'|san|'+tag+'|'+E.anio));
SG.migrar = function(E){ return E; };

/* ── cuánto se ha repetido la sangre ── */
/* «la Casa», para la sangre: los vivos de la dinastía a cuatro pasos (padre–hijo) del soberano —hijos, hermanos, sobrinos, tíos, primos…—.
   Con el tiempo la rama de cada soberano se ha cruzado con media nobleza y los descendientes lejanos son cientos: no cuentan, o diluirían lo que importa. */
SG.PASOS = 4;
SG.circulo = function(E,pasos){
  const f=F(), P=E.casa.p, hijos={};
  const propio=q=>f.vivo(q) && (q.mix.propia||0)>0 && !q.nat;
  const reyes=E.casa.reyes||[];
  const raiz=(E.casa.mon!=null && P[E.casa.mon]) ? E.casa.mon : (reyes.length ? reyes[reyes.length-1].id : null);
  if(raiz==null || !P[raiz]) return Object.values(P).filter(propio);
  for(const k in P){ const q=P[k]; [q.pa,q.ma].forEach(a=>{ if(a!=null && P[a]) (hijos[a]=hijos[a]||[]).push(q.id); }); }
  const d={}, out=[], max=pasos==null?SG.PASOS:pasos; d[raiz]=0;
  const cola=[raiz];
  while(cola.length){
    const id=cola.shift(), q=P[id]; if(!q) continue;
    if(propio(q)) out.push(q);
    if(d[id]>=max) continue;
    [q.pa,q.ma].concat(hijos[id]||[]).forEach(v=>{ if(v!=null && P[v] && d[v]==null){ d[v]=d[id]+1; cola.push(v); } });
  }
  return out;
};
SG.vivos = E=> SG.circulo(E);
/* cada año reinando: ¿sigue limpia la sangre del círculo del trono? (nadie nacido de primos o de parientes más cercanos) */
SG.LIMPIA = 100;  // años seguidos así que premia «Sangre nueva» (un siglo: el bot sabio lo logra en una de cada cinco partidas, el aleatorio en una de cada diez)
SG.limpia = E=> !SG.vivos(E).some(p=>(p.F||0)>=.0625);
SG.anio = function(E){
  if(E.fase!=='reinando'){ if(E.f.limpios) E.f.limpios=0; return; }       // perder el trono corta la racha
  E.f.limpios = SG.limpia(E) ? (E.f.limpios||0)+1 : 0;
};
SG.indice = function(E){
  const v=SG.vivos(E); if(!v.length) return 0;
  return v.reduce((a,p)=>a+(p.F||0),0)/v.length;
};
SG.nivel = function(x){
  return x<.01?{t:'Sangre bien mezclada',c:'bien'} : x<.03?{t:'Parentescos moderados',c:'neu'} : x<.06?{t:'Sangre muy repetida',c:'mal'} : {t:'Sangre agotada',c:'mal'};
};
SG.resumen = function(E){
  const v=SG.vivos(E), k=E.casa.dolK;
  const enfermos=v.filter(p=> p.dol===2 || (k!=='hemofilia' && p.dol>=1)).length;
  const portadores=v.filter(p=> p.dol===1 && k==='hemofilia').length;
  const mandibulas=v.filter(p=>(p.ras||[]).indexOf('mandibula')>=0).length;
  const mas=v.slice().sort((a,b)=>(b.F||0)-(a.F||0))[0]||null;
  return {indice:SG.indice(E), n:v.length, enfermos, portadores, mandibulas, mas:(mas&&mas.F>=.03)?mas:null, nivel:SG.nivel(SG.indice(E))};
};

/* ── lo que se sabe antes de casar ── */
SG.sabe = E=> !!(E.f && E.f.vigiladoDol) || E.anio>=SG.INFORME_DESDE;
SG.junta = function(E){ E.f.vigiladoDol=E.anio; };
SG.informe = function(E,cand){
  const k=E.casa.dolK; if(k!=='hemofilia' && k!=='melancolia') return null;
  if(!cand.intra && !SG.sabe(E)) return {t:'Sin informe médico', bien:null, nulo:true};
  const q=cand.p, pre=cand.intra?'En familia se sabe: ':'Informe: ';       // de los parientes se sabe todo, sin junta ni médicos
  if(k==='hemofilia'){
    if(q.sx==='M') return q.dol===2 ? {t:'Padece el mal de la sangre',bien:false} : {t:pre+'sano',bien:true};
    return q.dol>=1 ? {t:pre+'portadora del mal',bien:false} : {t:pre+'sana',bien:true};
  }
  return q.dol>=1 ? {t:pre+'melancolía en la familia',bien:false} : {t:pre+'sin antecedentes',bien:true};
};
/* lo que cuesta casarse entre parientes: dispensa de Roma */
SG.dispensa = function(E,cand){
  if(!cand || (cand.par||0)<.06) return null;
  const rel=D.ESC[E.meta.esc].rel;
  if(rel==='p') return null;                               // en las casas protestantes no hay dispensa que pedir
  if(E.anio>=1960 && E.reg>=3) return null;
  return {coste:SG.DISPENSA};
};
/* lo que esperan los hijos de un matrimonio con ese parentesco: la salud que pierden y lo que sube la mortalidad infantil */
SG.efectoHijos = function(F_){
  return {salud:Math.round(F_*60), mortalidad:Math.round(300*F_)};
};

/* ── la boda entre primos: ¿hay una pareja así en la Casa? (parientes de verdad, según el árbol: primos, tío y sobrina…) ── */
SG.parejaPrimos = function(E,pid){
  const f=F(), memo={};
  const ps=Object.values(E.casa.p).filter(p=>f.vivo(p) && f.casable(E,p) && f.inmediata(E,p) && !fuera(E,p) && (pid==null || p.id===pid));
  if(!ps.length) return null;
  const qs=Object.values(E.casa.p).filter(q=>f.vivo(q) && f.casable(E,q) && (q.mix.propia||0)>0 && !q.nat && !fuera(E,q));
  for(const p of ps){
    for(const q of qs){
      if(q.id===p.id || q.sx===p.sx) continue;
      if(q.id===p.pa || q.id===p.ma || p.id===q.pa || p.id===q.ma) continue;                  // ni padres ni hijos
      if((p.pa!=null && p.pa===q.pa) || (p.ma!=null && p.ma===q.ma)) continue;                // ni hermanos
      if(Math.abs(f.edad(E,p)-f.edad(E,q))>12) continue;
      const par=f.kinship(E,p,q,memo); if(par<.06 || par>.13) continue;                      // de primos hermanos (0,0625) a tío y sobrina (0,125)
      return {p,q,par};
    }
  }
  return null;
};
/* el candidato «de la propia Casa»: un pariente del árbol, sin alianza y con una dote modesta (los patrimonios de las dos ramas se reúnen) */
SG.candidato = function(E,p,q,memo){
  const f=F(), F_=f.consang(p,q,E,memo);
  return {p:q, casa:null, local:false, ali:0, dote:SG.DOTE_FAMILIA, par:F_, parNiv:F_>=.12?'muy cercano':F_>=.06?'primos':'lejano',
    rumor:false, clase:'de la propia Casa', conv:false, dolReal:q.dol, intra:true, vinculo:f.vinculo(E,p,q).t};
};
/* los parientes casaderos de p: hasta dos muy cercanos (primos hermanos, tío y sobrina) y los más lejanos que quepan, de edad parecida */
SG.candidatosCasa = function(E,p,max){
  const f=F(), memo={}, out=[], P=E.casa.p;
  if(!p || !f.vivo(p) || (p.mix.propia||0)<=0 || p.nat || fuera(E,p)) return out;
  const gap = p.id===E.casa.mon ? 26 : 14, ep=f.edad(E,p);
  for(const id in P){
    const q=P[id];
    if(!q || q.id===p.id || !f.vivo(q) || q.sx===p.sx || (q.mix.propia||0)<=0 || q.nat || !f.casable(E,q) || fuera(E,q)) continue;
    if(q.id===p.pa || q.id===p.ma || p.id===q.pa || p.id===q.ma) continue;                  // ni padres ni hijos
    if((p.pa!=null && p.pa===q.pa) || (p.ma!=null && p.ma===q.ma)) continue;               // ni hermanos ni medio hermanos
    const d=Math.abs(ep-f.edad(E,q)); if(d>gap) continue;
    const par=f.kinship(E,p,q,memo); if(par<SG.PAR_MIN || par>SG.PAR_MAX) continue;
    out.push({q,par,d});
  }
  out.sort((a,b)=>a.d-b.d || b.par-a.par || a.q.id-b.q.id);
  const n=max==null?3:max, cerca=out.filter(x=>x.par>=.06).slice(0,2), lejos=out.filter(x=>x.par<.06).slice(0,Math.max(0,n-cerca.length));
  return cerca.concat(lejos).slice(0,n).map(x=>SG.candidato(E,p,x.q,memo));
};
/* lo que trae una boda dentro de la Casa: la Casa cierra filas, la Bolsa echa de menos un tratado y, con los siglos, la Plaza murmura */
SG.bodaFamilia = function(E,p,q,cand){
  const y=E.anio;
  E.f.bodasFam=(E.f.bodasFam||0)+1; E.f.ultFam=y;
  E.f.famMax=Math.max(E.f.famMax||0, cand.par||0);
  if(p.id===E.casa.mon && /^(sobrin|tí[oa])[oa]?$/.test(cand.vinculo||'')) E.f.tioSobrina=y;
  if(cand.rama && S.Rama) return S.Rama.boda(E,p,q,cand);       // con una rama hermana: otra crónica, el pacto de familia y el traslado de corte (la Casa no cierra filas: se abre a la rama)
  const d={S:+1,L:+1,B:-1};
  if(y>=1950) d.P=-2; else if(y>=1914) d.P=-1;
  const pr=E.cues && E.cues.pret;
  if(pr && S.Sucesion && S.Sucesion.viva(pr) && pr.est!=='alzado') pr.apoyo=Math.max(0,pr.apoyo-5);      // los partidarios del agraviado ven a la Casa unida
  const f=F();
  if(S.Cronica) S.Cronica.anota(E,'boda','La boda de '+f.nombreCompleto(E,p)+' con '+(cand.vinculo?'su '+cand.vinculo+' ':'')+f.nombreCompleto(E,q)+' cierra filas dentro de la Casa'+(cand.par>=.06?': los hijos serán de parientes cercanos.':'.'),cand.par>=.06?3:2);
  return d;
};
/* celebra esa boda sin pasar por el mercado */
SG.casarFamilia = function(E,p,q){ return S.Casas.boda(E,p,SG.candidato(E,p,q),'amor'); };
SG.casarPrimos = function(E,p,q){ return SG.casarFamilia(E,p,q); };

/* ── la propuesta de la familia: un príncipe ofrece a su hijo o a su hija para alguien de la familia inmediata ── */
SG.propuestaFamilia = function(E,pid){
  const f=F();
  const ps=Object.values(E.casa.p).filter(p=>f.vivo(p) && f.casable(E,p) && f.inmediata(E,p) && p.id!==E.casa.mon && !p.nat && !fuera(E,p) && (pid==null || p.id===pid))
    .sort((a,b)=>(b.id===E.casa.her?1:0)-(a.id===E.casa.her?1:0) || a.nac-b.nac);
  for(const p of ps){
    const cs=SG.candidatosCasa(E,p,3).filter(c=>c.par>=.03);
    for(const c of cs){
      const q=c.p, prop=[q.pa,q.ma].map(i=>f.P(E,i)).filter(x=>x && f.vivo(x) && (x.mix.propia||0)>0).sort((a,b)=>(a.sx==='M'?0:1)-(b.sx==='M'?0:1))[0]||null;
      return {p,c,q,prop};
    }
  }
  return null;
};
/* el rey viudo con la sucesión en el aire: ¿hay en la familia una prima o una sobrina con quien casarse? */
SG.reyViudo = function(E){
  const f=F(), m=f.mon(E);
  if(!m || E.fase!=='reinando' || !f.casable(E,m) || f.edad(E,m)>52) return null;
  const hijos=(m.hi||[]).map(i=>f.P(E,i)).filter(x=>x && f.vivo(x) && !x.nat);
  if(hijos.length>=2) return null;
  const c=SG.candidatosCasa(E,m,3).filter(x=>x.par>=.06)[0];
  return c?{m,c,q:c.p}:null;
};

/* ── cuando al soberano lo vence la razón ── */
SG.regente = function(E){
  const f=F(), m=f.mon(E); if(!m) return null;
  const pr=(S.Sucesion && E.cues && E.cues.pret && S.Sucesion.viva(E.cues.pret)) ? E.cues.pret.id : null;     // quien reclama el trono no gobierna en nombre del rey
  const co=f.cons(E);
  if(co && co.id!==pr && f.edad(E,co)>=21) return co;
  const h=f.her(E);
  if(h && h.id!==m.id && h.id!==pr && f.edad(E,h)>=21) return h;
  const par=Object.values(E.casa.p).filter(p=>f.vivo(p) && p.id!==m.id && p.id!==pr && f.edad(E,p)>=21 && (p.mix.propia||0)>0 && !p.nat && !fuera(E,p)).sort((a,b)=>a.nac-b.nac)[0];
  return par||null;
};
SG.regencia = function(E,anios){
  const r=SG.regente(E), m=F().mon(E);
  if(!m) return '';
  E.casa.reg={id:r?r.id:null, hasta:E.anio+(anios||U.ri(E,2,4))+1, inc:true};      // «anios» = años con audiencias de menos (la regencia termina en el cierre del año siguiente)
  E.f.regencia=true; E.f.regenciaInc=E.anio;
  return r ? 'Gobernará en su nombre '+F().ctx(E,r).el+'.' : 'Gobernarán los ministros en su nombre.';
};
/* termina la regencia por incapacidad: el rey vuelve… hasta la próxima crisis */
SG.recobro = function(E){
  const m=F().mon(E); if(!m) return;
  if(m.dol===2 && E.casa.dolK==='melancolia') m.dol=1;      // la melancolía remite, pero sigue en la sangre
  E.f.recobro=E.anio;
};

/* ── cada nacimiento: la mandíbula de la Casa ── */
SG.alNacer = function(E,h){
  if(!h || (h.mix.propia||0)<=0) return;
  if((h.ras||[]).indexOf('mandibula')>=0 && S.Cronica) S.Cronica.anota(E,'salud','Nace '+h.n+' con «la mandíbula de la Casa».',2);
};
SG.mandibula = function(E,F_,ras,r){
  if(F_>=.0625 && (r?r():U.r(E))<Math.min(.8,F_*5) && F().compatible(ras,'mandibula')) ras.push('mandibula');
};
})();
