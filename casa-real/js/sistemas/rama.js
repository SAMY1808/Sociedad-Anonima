/* CASA REAL, S. A. — las ramas hermanas: un infante va a reinar a otra corte y la Casa se ramifica
   (los Borbones de Nápoles, los Coburgo de Bélgica, los Glücksburg de Grecia…).
   El infante y los suyos siguen en el árbol de la Casa —así el parentesco es el de verdad— pero marcados con `p.rama = id de la casa`:
   mientras la rama reine no heredan la Corona de la línea principal, y si ésta se extingue la Corona pasa a ellos antes que a un extraño. */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const RA = (S.Rama = {});
const F = ()=> S.Familia;

RA.MAX = 2;             // ramas vivas a la vez
RA.ESPERA = 12;         // años mínimos entre dos ofertas de trono
RA.EDAD = [16,50];      // edades de un infante al que se le puede ofrecer una corona
RA.RESERVA = 1;         // cuántos de los primeros de la línea de sucesión se quedan siempre en casa (el heredero)
RA.PENDIENTE = 8;       // años que una oportunidad espera a que haya un infante disponible
RA.COSTE = .4;          // lo que cuesta poner casa a un rey (en T): séquito, joyas y dote del reino
RA.P_VACANTE = .5;      // cuando una casa extranjera cae, ¿su reino sigue siendo monarquía y busca un príncipe de fuera?
RA.HASTA = 1935;        // después ya no hay tronos vacantes que ofrecer, salvo los de reinos nuevos que escribe el calendario
RA.LIMITE_FIRME = 40;   // un trono que caerá en menos de estos años se anuncia «inestable»

RA.asegura = function(E){ if(!E.ramas) E.ramas=[]; return E.ramas; };
RA.migrar = function(E){ RA.asegura(E); return E; };
RA.casa = (E,id)=> (E.casas||[]).find(h=>h.id===id)||null;
RA.de = (E,id)=> RA.asegura(E).find(r=>r.id===id)||null;
RA.activas = E=> RA.asegura(E).filter(r=>!r.fin);
RA.activa = (E,id)=> !!id && RA.activas(E).some(r=>r.id===id);
/* ¿vive este pariente en la corte de una rama vigente? */
RA.enRama = (E,p)=> !!(p && p.rama && RA.activa(E,p.rama));

/* ── a quién se le puede ofrecer una corona: un cadete varón y adulto que la Casa pueda ceder ── */
/* ¿puede este pariente ser el infante de una oferta? Se mira al buscarlo, al presentar la oferta y al aceptarla: entre una cosa y otra el estado puede cambiar
   (muere el príncipe y el infante pasa a ser el heredero, estalla una regencia…) y el heredero nunca se va */
RA.elegible = function(E,p,linea){
  const f=F(), mon=f.mon(E);
  if(!mon || !p || E.fase!=='reinando') return false;
  if(!f.vivo(p) || p.sx!=='M' || p.nat || p.renuncia || p.claustro || p.emerito || p.rama) return false;
  if(p.id===mon.id || p.id===E.casa.her || p.casa!=='propia' || (p.mix.propia||0)<.4) return false;
  if(E.casa.reg && E.casa.reg.id===p.id) return false;                                 // el regente no se va mientras dura la regencia
  if(E.cues && E.cues.pret && E.cues.pret.id===p.id) return false;                     // ni el pretendiente (su disputa sigue aquí)
  if(E.guerra && E.guerra.pri===p.id) return false;                                    // ni el príncipe que manda las tropas
  const a=f.edad(E,p); if(a<RA.EDAD[0] || a>RA.EDAD[1]) return false;
  const ix=(linea||f.linea(E,8).map(x=>x.id)).indexOf(p.id);
  return !(ix>=0 && ix<RA.RESERVA);                      // el heredero se queda en casa (el segundo de la línea puede irse, y el texto lo avisa)
};
RA.candidato = function(E){
  if(E.fase!=='reinando') return null;
  const f=F(); if(!f.mon(E)) return null;
  const linea=f.linea(E,8).map(p=>p.id);
  let mejor=null;
  for(const id in E.casa.p){
    const p=E.casa.p[id];
    if(!RA.elegible(E,p,linea)) continue;
    if(!mejor || f.edad(E,p)>f.edad(E,mejor)) mejor=p;   // el mayor de los que sobran
  }
  return mejor;
};

/* ── ¿puede la Casa atender hoy una oferta de este reino? (sin tocar el azar: se mira antes de echar ningún dado) ── */
RA.puede = function(E,h){
  if(E.fase!=='reinando' || !h || !S.Eventos) return false;
  const act=RA.activas(E);
  if(act.length>=RA.MAX) return false;
  if(E.f.ramaOf!=null && E.anio-E.f.ramaOf<RA.ESPERA) return false;
  if(act.some(r=>{ const x=RA.casa(E,r.id); return x && x.reino===h.reino; })) return false;
  return !!RA.candidato(E);
};

/* ── la oferta: «se busca rey» ── */
RA.oferta = function(E,h,modo){
  if(!RA.puede(E,h)) return false;
  const p=RA.candidato(E);
  E.f.ramaOf=E.anio;
  /* lo que dure ese trono se decide ya (y se ve a medias: «firme» o «inestable») */
  const caida = modo==='nueva' ? h.caida : (U.chance(E,.55) ? Math.min(2020,E.anio+U.ri(E,25,95)) : null);
  S.Eventos.encolar(E,'rama_trono',{suj:p.id, casa:h.id, modo, caida},6);
  return true;
};
RA.firme = (E,caida)=> !(caida!=null && caida-E.anio<RA.LIMITE_FIRME);

/* un reino que pierde a su dinastía y quiere seguir siendo monarquía: casa nueva en el mismo reino */
RA.creaCasa = function(E,hv,caida){
  const h={ id:'rama-'+hv.id+'-'+E.anio, n:hv.n, reino:hv.reino, rel:hv.rel, reg:hv.reg, pod:Math.max(1,(hv.pod||2)-1), relacion:U.ri(E,0,12),
    est:'rei', caida:caida==null?null:caida, dolP:.02, lazos:0, nacida:E.anio, nueva:true, vacante:hv.id };
  E.casas.push(h);
  return h;
};

/* ── fundar la rama: el infante parte a reinar ── */
RA.fundar = function(E,p,h){
  const f=F(); RA.asegura(E);
  const y=E.anio, viejo=h.n;
  h.nOrig=viejo; h.n=E.meta.casa; h.rama=true; h.est='rei';
  h.relacion=Math.max(h.relacion||0,75); h.lazos=(h.lazos||0)+2;
  if(!E.ali) E.ali={};
  E.ali[h.id]=y;
  p.rama=h.id;
  /* la reina de la nueva corte (si el infante llega soltero) */
  let q=null;
  if(p.co==null || !f.vivo(f.P(E,p.co))){
    const lista=S.Casas.mercado(E,p,3,true).filter(c=>!c.casa || c.casa.id!==h.id).sort((a,b)=>b.ali-a.ali);
    const caja=E.casa.caja;
    if(lista.length) q=f.casar(E,p,lista[0],'rama');
    E.casa.caja=caja;                                      // la dote de la reina de allí se queda en aquella corte
  } else q=f.P(E,p.co);
  const r={ id:h.id, fund:p.id, rey:p.id, desde:y, fin:null, causa:null, reino:h.reino, orig:viejo };
  E.ramas.push(r);
  /* el pacto de familia: permanente, sin coste y sin que nadie lo pueda reclamar como un favor */
  if(!E.pactos) E.pactos=[];
  E.pactos=E.pactos.filter(x=>x.casa!==h.id);
  E.pactos.push({casa:h.id, desde:y, fam:true});
  E.f.ramas=(E.f.ramas||0)+1;
  E.f.ramasMax=Math.max(E.f.ramasMax||0, RA.activas(E).length);
  if(S.Cronica) S.Cronica.anota(E,'rama','Parte '+f.nombreCompleto(E,p)+' a reinar en '+h.reino+': nace la rama de la Casa en aquel trono, con un pacto de familia.',4);
  if(S.Gaceta) S.Gaceta.add(E,'Un príncipe de la Casa, rey de '+h.reino,'Con la corona de '+h.reino+', la Casa tiene ahora una rama hermana. '+(q?'Lo acompaña '+f.nombreCompleto(E,q)+'. ':'')+'Se firma un pacto de familia, sin plazo.','casa',4);
  f.actualizaHeredero(E);
  return r;
};
/* lo que ocurre cuando se acepta la oferta (ctx de «rama_trono») */
RA.acepta = function(E,ctx){
  const f=F(), p=f.P(E,ctx.suj);
  let h=RA.casa(E,ctx.casa);
  if(!p || !h || !RA.elegible(E,p) || RA.activas(E).length>=RA.MAX) return null;
  if(ctx.modo==='vacante') h=RA.creaCasa(E,h,ctx.caida);
  return RA.fundar(E,p,h);
};

/* ── el paso del año ── */
RA.anio = function(E,al){
  RA.asegura(E);
  const f=F();
  RA.activas(E).forEach(r=>{
    const h=RA.casa(E,r.id);
    if(!h || h.est!=='rei'){ RA.cae(E,r,(h&&h.causa)||'una revolución'); return; }
    h.relacion=Math.max(h.relacion||0,70);
    if(E.ali) E.ali[h.id]=E.anio;
    const rey=f.P(E,r.rey);
    if(!rey || !f.vivo(rey)){ if(!RA.relevo(E,r)) return; }
    /* la víspera de la caída, una última oportunidad de ayudar */
    if(E.fase==='reinando' && h.caida!=null && h.caida===E.anio+1 && r.apuros!==E.anio && S.Eventos){
      r.apuros=E.anio;
      S.Eventos.encolar(E,'rama_apuros',{casa:h.id},7);
    }
  });
  if(E.fase!=='reinando') return;
  /* las oportunidades que esperaban a que hubiera un infante disponible */
  if(E.f.ramaPend && E.f.ramaPend.length){
    E.f.ramaPend=E.f.ramaPend.filter(x=>{
      if(x.hasta<E.anio) return false;
      const h=RA.casa(E,x.h); if(!h || (x.modo==='nueva' && h.est!=='rei')) return false;
      return !RA.oferta(E,h,x.modo);                  // si por fin se ofrece, deja de estar pendiente
    });
  }
  /* nuevas oportunidades: un reino que nace y un reino que se queda sin dinastía */
  if(al){
    (al.nacen||[]).forEach(n=>{ if(n.h) RA.oportunidad(E,n.h,'nueva'); });
    (al.caen||[]).forEach(h=>{ if(!h.rama && E.anio<=RA.HASTA && U.chance(E,RA.P_VACANTE)) RA.oportunidad(E,h,'vacante'); });
  }
};
/* se intenta la oferta; si hoy no hay infante (o la Casa no puede atenderla), la oportunidad espera unos años */
RA.oportunidad = function(E,h,modo){
  if(RA.oferta(E,h,modo)) return true;
  if(!E.f.ramaPend) E.f.ramaPend=[];
  if(!E.f.ramaPend.some(x=>x.h===h.id)) E.f.ramaPend.push({h:h.id, modo, hasta:E.anio+RA.PENDIENTE});
  return false;
};

/* se evita la caída del trono de la rama: queda en pie otros veinte o sesenta años, o para siempre */
RA.salva = function(E,casaId){
  const h=RA.casa(E,casaId), r=RA.de(E,casaId); if(!h || !r || r.fin) return false;
  h.caida = U.chance(E,.5) ? null : Math.min(2020,E.anio+U.ri(E,20,60));
  r.salvada=(r.salvada||0)+1; E.f.ramaSalvada=E.anio;
  if(S.Cronica) S.Cronica.anota(E,'rama','La Casa salva el trono de la rama de '+r.reino+'.',3);
  return true;
};

/* muere el rey de la rama: le sucede un hijo (varones primero), o un pariente suyo de la rama; si no queda nadie, la rama se acaba */
RA.relevo = function(E,r){
  const f=F(), h=RA.casa(E,r.id);
  const vivos=Object.values(E.casa.p).filter(p=>p.rama===r.id && f.vivo(p) && !p.nat);
  const rey0=f.P(E,r.rey);
  const hijos=rey0 ? (rey0.hi||[]).map(i=>f.P(E,i)).filter(p=>p && vivos.indexOf(p)>=0) : [];
  const orden=(a,b)=>(a.sx===b.sx?0:(a.sx==='M'?-1:1)) || a.nac-b.nac;
  const sig=hijos.sort(orden)[0] || vivos.slice().sort(orden)[0] || null;
  if(!sig){
    if(h){ h.est='dep'; h.caida=E.anio; h.causa='la extinción de su línea'; }
    RA.cae(E,r,'la extinción de su línea');
    return false;
  }
  r.rey=sig.id;
  if(S.Cronica) S.Cronica.anota(E,'rama','En '+r.reino+' reina ahora '+f.nombreCompleto(E,sig)+', de la rama de la Casa.',2);
  return true;
};

/* la rama pierde el trono (o se extingue): los suyos vuelven a la línea de sucesión */
RA.cae = function(E,r,causa){
  if(r.fin) return;
  const f=F();
  r.fin=E.anio; r.causa=causa||'una revolución';
  const vuelven=[];
  Object.values(E.casa.p).forEach(p=>{ if(p.rama===r.id){ delete p.rama; if(f.vivo(p)) vuelven.push(p); } });
  E.pactos=(E.pactos||[]).filter(x=>x.casa!==r.id);
  E.f.ramasCaidas=(E.f.ramasCaidas||0)+1;
  const rey=f.P(E,r.rey);
  if(S.Cronica) S.Cronica.anota(E,'rama','Cae la rama de '+r.reino+' por '+r.causa+'.'+(vuelven.length?' '+vuelven.length+' de los suyos vuelven a la Corte.':''),3);
  if(E.fase==='reinando' && S.Eventos && vuelven.length) S.Eventos.encolar(E,'rama_cae',{suj:(rey&&f.vivo(rey)?rey.id:vuelven[0].id), casa:r.id, extra:{rReino:r.reino, rCausa:r.causa, rN:vuelven.length}},6);
  f.actualizaHeredero(E);
};

/* ── cuando la línea principal se acaba ── */
/* quién hereda la Corona de entre los de las ramas: primero los que no reinan allí, los varones, la rama más antigua y el mayor */
RA.heredero = function(E){
  const f=F(), out=[];
  RA.activas(E).forEach(r=>{
    Object.values(E.casa.p).forEach(p=>{
      if(p.rama!==r.id || !f.vivo(p) || p.nat || p.renuncia) return;
      if(p.sx==='F' && E.suc==='salica') return;
      out.push({p,r,rey:p.id===r.rey});
    });
  });
  if(!out.length) return null;
  out.sort((a,b)=>(a.rey?1:0)-(b.rey?1:0) || (a.p.sx===b.p.sx?0:(a.p.sx==='M'?-1:1)) || a.r.desde-b.r.desde || a.p.nac-b.p.nac);
  return out[0];
};
/* la Corona pasa a la rama. Si quien la hereda era el rey de allí, su reino se funde con el nuestro y los suyos vienen con él */
RA.alHeredar = function(E,x,prev){
  const f=F(), r=x.r, h=RA.casa(E,r.id), y=E.anio;
  /* quien hereda deja de contar como de la rama; si era su rey, los suyos vienen con él y la rama se funde con la Casa */
  Object.values(E.casa.p).forEach(p=>{ if(p.rama===r.id && (x.rey || p.id===x.p.id)) delete p.rama; });
  if(x.rey){
    r.fin=y; r.causa='la Corona de la Casa pasó a su rama';
    if(h){ h.est='fusion'; h.nota='su rey heredó la Corona de '+E.meta.reino; }
    E.pactos=(E.pactos||[]).filter(z=>z.casa!==r.id);
  }                                                    // si no era el rey, la rama sigue reinando sin él
  E.f.ramaHereda=y;
  if(E.fase!=='reinando'){                               // en el exilio no hay trono que heredar: sólo pasa la jefatura de la Casa
    if(S.Cronica) S.Cronica.anota(E,'rama','Se extingue la línea principal en el exilio y la jefatura de la Casa pasa a '+f.nombreCompleto(E,x.p)+', de la rama de '+r.reino+'.',4);
    return x.p;
  }
  if(S.Socios){
    S.Socios.golpe(E,{L:-2,P:-3,A:-1});
    S.Socios.mod(E,{id:'reyfuera',n:'Un rey criado en el extranjero',a:4,t:{P:-1.5,L:-.5},ic:'corona'});
  }
  if(S.Cronica) S.Cronica.anota(E,'rama','Se extingue la línea principal y la Corona pasa a '+f.nombreCompleto(E,x.p)+', de la rama de '+r.reino+'.',5);
  if(S.Eventos) S.Eventos.encolar(E,'rama_hereda',{suj:x.p.id, casa:r.id, extra:{rReino:r.reino, rRey:x.rey?1:0}},9);
  return x.p;
};

/* ── lo que ven las pantallas ── */
RA.resumen = function(E){
  const f=F();
  return RA.asegura(E).map(r=>{
    const h=RA.casa(E,r.id), rey=f.P(E,r.rey);
    const gente=Object.values(E.casa.p).filter(p=>p.rama===r.id && f.vivo(p));
    return { r, h, rey, gente, activa:!r.fin, tambalea:!!(h && !r.fin && h.caida!=null && h.caida-E.anio<=20) };
  });
};
RA.reserva = function(E){
  /* quién heredaría si hoy se acabase la línea principal (null si hay heredero por ley o ninguna rama) */
  if(F().heredero(E)) return null;
  return RA.heredero(E);
};
})();
