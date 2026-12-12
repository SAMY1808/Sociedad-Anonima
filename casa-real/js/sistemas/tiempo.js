/* CASA REAL, S. A. — el reloj: cierre anual, audiencias y desenlace */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const T = (S.Tiempo = {});

/* audiencias de que dispone la Corona este año */
T.audiencias = function(E){
  if(E.fase==='exilio') return 2;
  if(E.fase!=='reinando') return 0;
  const M=S.Familia.mon(E);
  let n=D.EP.REG[E.reg].aud;
  if(M && M.cp>=70) n++;
  if(M && M.sa<28) n--;
  if(E.casa.reg) n--;
  if(S.Plan && S.Plan.bonoAud(E)) n++;
  return U.clamp(n,1,4);
};

/* ¿se puede cerrar el año? → null si sí, o el motivo */
T.bloqueo = function(E){
  if(E.fase==='fin') return 'La partida ha terminado.';
  if(E.ev.pend) return 'Hay un asunto sin resolver.';
  if(E.ev.res) return 'Lee el resultado y continúa.';
  return null;
};

/* ¿importa a la Casa esta persona? (sangre propia o consorte de alguien con sangre propia) */
T.relevante = function(E,p){
  if(!p) return false;
  if((p.mix.propia||0)>0) return true;
  const c=S.Familia.P(E,p.co);
  return !!(c && (c.mix.propia||0)>0);
};

T.tipoFinal = function(E){
  if(E.fase==='exilio') return 'pretendiente';
  return (E.f.restaurada>0) ? 'restaurada' : 'reinante';
};
T.final = function(E,tipo){ return S.Cronica.final(E, tipo || T.tipoFinal(E)); };

/* ── lo que ocurrió en la familia durante el año (gaceta + crónica + eventos) ── */
function digerirFamilia(E,out,inf,monAntes,herAntes,rotuloMon){
  const F=S.Familia, GA=S.Gaceta, CO=S.Cronica, EV=S.Eventos;
  const nota=(tipo,tit,txt,imp)=>{ GA.add(E,tit,txt,'casa',imp||2); inf.fam.push({t:tipo, x:tit}); };
  out.muertes.forEach(p=>{
    if(!T.relevante(E,p)) return;
    const a=F.edad(E,p);
    const esMon = monAntes && p.id===monAntes.id;
    const c=F.ctx(E,p);
    const quien = esMon ? rotuloMon : c.el;
    const nom = esMon ? F.nombreCompleto(E,p) : c.nombre;
    nota('muerte','Muere '+quien, U.cap(nom)+' falleció '+(p.causa||'')+' a los '+a+' años.', esMon?4:(p.id===herAntes?3:2));
    if(esMon || p.id===herAntes || (p.mix.propia||0)>=.5 && a<40) CO.anota(E,'muerte','Muere '+quien+' '+(p.causa||'')+' ('+a+' años).', esMon?4:(p.id===herAntes?3:2));
  });
  out.nacidos.forEach(h=>{
    const c=F.ctx(E,h), m=F.P(E,h.ma);
    nota('nace', h.sx==='M'?'Nace un príncipe':'Nace una princesa', U.cap(c.nombre)+', '+(h.sx==='M'?'hijo':'hija')+' de '+(m?F.ctx(E,m).el:'la Casa')+'.', 2);
    if(h.dol===2 && E.casa.dolK==='hemofilia') CO.anota(E,'salud','Nace '+c.nombre+' con «'+D.DOLENCIAS.find(d=>d.k==='hemofilia').tec+'».',3);
    else CO.anota(E,'nace','Nace '+c.nombre+'.',1);
  });
  out.bodas.forEach(b=>{
    if(!b.auto) return;
    const c=F.ctx(E,b.p), q=F.ctx(E,b.q);
    nota('boda','Boda en la familia', U.cap(c.nombre)+' se casa con '+q.nombre+(b.cand&&b.cand.casa?' (Casa de '+b.cand.casa.n+')':b.cand&&b.cand.local?' ('+(b.cand.clase||'del reino')+')':'')+'.', 2);
  });
  out.graduados.forEach(p=>{
    if(!T.relevante(E,p)) return;
    const c=F.ctx(E,p), r=D.RASGOS[p.edGraduado];
    nota('estudios','Terminan los estudios de '+c.n, r? U.cap(c.nombre)+' sale de sus estudios con fama de «'+r.nom+'».' : U.cap(c.nombre)+' termina sus estudios sin pena ni gloria.', 1);
  });
  out.dolencias.forEach(p=>{
    if(!T.relevante(E,p)) return;
    const c=F.ctx(E,p);
    if(monAntes && p.id===monAntes.id && F.mon(E) && F.mon(E).id===p.id){ EV.encolar(E,'melancolia',{suj:p.id},6); }
    else nota('salud','Se agrava el mal de '+c.n, U.cap(c.nombre)+' sufre otra vez '+(D.DOLENCIAS.find(d=>d.k===E.casa.dolK)||{nom:'el mal'}).nom+'.', 2);
  });
  /* sucesión */
  const s=out.sucesion;
  if(s){
    if(s.tipo==='extinta'){ CO.anota(E,'extincion','Se extingue la sangre de la Casa.',5); return 'extinta'; }
    const nu=s.nuevo;
    if(s.tipo==='normal'){
      CO.anota(E,'sucesion','Sube al trono '+F.nombreCompleto(E,nu)+' ('+F.edad(E,nu)+' años).',4);
      GA.add(E,'Sube al trono '+F.nombreCompleto(E,nu),'Con '+F.edad(E,nu)+' años, '+F.ctx(E,nu).el+' toma el cetro'+(E.casa.reg?'. Habrá regencia hasta que cumpla la mayoría de edad.':'.'),'casa',4);
      EV.encolar(E,'coronacion',{suj:nu.id},6);
    } else if(s.tipo==='disputa'){
      CO.anota(E,'sucesion','Sucesión discutida: reina '+F.nombreCompleto(E,nu)+'.',5);
      GA.add(E,'Sucesión discutida','Nadie tiene derecho claro al trono. Reina '+F.ctx(E,nu).el+' y media Europa tiene opinión.','casa',4);
    } else if(s.tipo==='dinastia'){
      CO.anota(E,'sucesion','Cambio de dinastía: reina la Casa de '+E.meta.casa+'.',5);
      GA.add(E,'Nueva dinastía','Se extingue la línea masculina. El trono pasa a la Casa de '+E.meta.casa+'.','casa',5);
    }
  } else if(herAntes!=null && monAntes && E.casa.mon===monAntes.id){
    const h=F.P(E,herAntes);
    if(h && !F.vivo(h) && T.relevante(E,h) && E.fase==='reinando') EV.encolar(E,'heredero_muerto',{suj:h.id},6);
  }
  return null;
}

/* ejecuta un paso que no es imprescindible; si falla, lo anota en T.errores (las herramientas de prueba los cuentan) */
T.errores = [];
T.seguro = function(nom,fn){
  try{ fn(); }
  catch(x){ if(T.errores.length<50) T.errores.push(nom+': '+(x&&x.stack?x.stack.split('\n').slice(0,3).join(' | '):String(x))); if(typeof console!=='undefined') console.error('[Casa Real] fallo en '+nom, x); }
};

/* ── el cierre del año ── */
T.cerrar = function(E){
  const b=T.bloqueo(E); if(b) return {error:b};
  const F=S.Familia, GA=S.Gaceta, CO=S.Cronica, EV=S.Eventos;
  const y=E.anio, rein=E.fase==='reinando', ultimo=y>=E.finAnio;
  const monAntes=F.mon(E), herAntes=E.casa.her;
  const rotuloMon = monAntes ? F.ctx(E,monAntes).el : 'el rey';
  const inf={ a:y, fase:E.fase, reg:E.reg, pil0:{...E.pil}, cot0:E.cot||0, te0:E.rei.te, de0:E.rei.de, caja0:E.casa.caja, neto0:S.Patri.neto(E), pr0:E.rei.pr, golpes:(E.golpes||[]).slice(), fam:[] };
  E.golpesPrev=inf.golpes; E.golpes=[];

  /* ── 1. el balance del año que termina ── */
  if(rein) S.Reino.anio(E);
  const pa=S.Patri.anio(E);
  if(rein){
    S.Regimen.deriva(E);
    if(S.Parl) S.Parl.cierre(E);
    S.Socios.presion(E);
    S.Socios.anio(E);
    if(S.Plan) S.Plan.cierre(E);
    if(E.reg>=0 && U.chance(E,S.Patri.pEscandalo(E))) EV.encolar(E,'cuenta_exterior',{},7);
    const ult=E.casa.reyes[E.casa.reyes.length-1];
    if(ult && ult.hasta==null){
      if(ult.de0==null) ult.de0=inf.de0;
      ult.gu=(ult.gu||0)+(E.rei.gu>0?1:0);
      ult.esMax=Math.max(ult.esMax||0,E.rei.es);
      ult.deFin=E.rei.de;
      ult.cotMax=Math.max(ult.cotMax||0,E.cot||0);
    }
  } else if(E.fase==='exilio'){
    S.Exilio.anio(E);
    if(E.fase==='fin') return {ok:true, informe:inf, fin:E.fin};
  }
  Object.assign(inf,{ pil1:{...E.pil}, cot1:E.cot||0, te1:E.rei.te, de1:E.rei.de, caja1:E.casa.caja, neto1:S.Patri.neto(E), pr1:E.rei.pr,
    bal:E.rei.bal||0, ing:E.rei.ing||0, gas:E.rei.gas||0, rend:pa.rend, lista:pa.lista, gasto:pa.gasto, mant:pa.mant, tgt:{...(E.tgt||{})}, tr:E.tr||null });
  /* serie histórica para los gráficos */
  const pil=E.pil;
  E.ser.push({a:y, c:Math.round((E.cot||0)*10)/10, A:Math.round(pil.A), S:Math.round(pil.S), B:Math.round(pil.B), L:Math.round(pil.L), P:Math.round(pil.P),
    pr:Math.round(E.rei.pr), te:Math.round(E.rei.te*10)/10, de:Math.round(E.rei.de*10)/10, ec:Math.round(E.rei.ec), pt:Math.round(E.rei.pt),
    n:Math.round(S.Patri.neto(E)*10)/10, r:E.reg, x:E.fase==='exilio'?1:0});
  if(E.ser.length>230) E.ser.shift();
  E.informe=inf;

  if(ultimo){ const fin=T.final(E); return {ok:true, informe:inf, fin}; }

  /* ── 2. el año nuevo ── */
  E.anio=y+1;
  GA.nueva(E);
  E.mercado=null; E.ev.resAcc=null;
  const fam=F.anio(E);
  const ext=digerirFamilia(E,fam,inf,monAntes,herAntes,rotuloMon);
  if(ext==='extinta'){ T.final(E,'extinta'); return {ok:true, informe:inf, fin:E.fin}; }
  if(E.casa.reg && E.anio>=E.casa.reg.hasta){
    const inc=!!E.casa.reg.inc;
    E.casa.reg=null;
    if(inc){
      GA.add(E,'El soberano recobra la razón','Los médicos lo declaran restablecido y vuelve a firmar los despachos. En palacio se habla de «un feliz restablecimiento»; en los cafés, de lo que durará.','casa',3);
      CO.anota(E,'regencia','Termina la regencia: el soberano recobra la razón.',2);
      if(S.Sangre) S.Sangre.recobro(E);
    } else {
      GA.add(E,'Fin de la regencia','El soberano cumple la mayoría de edad y toma las riendas del reino.','casa',3);
      CO.anota(E,'regencia','Termina la regencia.',2);
    }
  }
  if(E.fase==='reinando' && E.casa.reg) E.f.regencia=true;
  /* las demás casas del Almanaque */
  const al=S.Casas.anio(E);
  al.caen.forEach(h=>{
    GA.add(E,'Cae la Casa de '+h.n,'El trono de '+h.reino+' se pierde por '+h.causa+'. '+(S.Casas.contar(E)+' casas reinan aún.'),'mundo',3);
    CO.anota(E,'almanaque','Cae la Casa de '+h.n+' ('+h.reino+') por '+h.causa+'.',2);
    if(E.fase==='reinando' && E.reg<3) S.Socios.mod(E,{id:'contagio',n:'El ejemplo de los reinos vecinos',a:3,t:{P:-1.5},e:{pr:+3},ic:'barricada'});
    h.vistoEn=E.anio;
  });
  al.nacen.forEach(n=>{ GA.add(E,'Nace la Casa de '+n.h.n,n.txt+' ('+n.h.reino+').','mundo',2); });
  /* gobierno y urnas */
  if(E.fase==='reinando' && E.reg>=1 && S.Parl) S.Parl.apertura(E);
  /* los sistemas secundarios nunca bloquean el cierre del año: si uno falla, se anota y el año sigue */
  if(S.Plan) T.seguro('Plan',()=>S.Plan.anio(E));
  if(S.Guerra) T.seguro('Guerra',()=>S.Guerra.anio(E));
  if(S.Corte) T.seguro('Corte',()=>S.Corte.anio(E));
  if(S.Consejo) T.seguro('Consejo',()=>S.Consejo.anio(E));
  if(S.Nobleza) T.seguro('Nobleza',()=>S.Nobleza.anio(E));
  if(S.Heraldica) T.seguro('Heráldica',()=>S.Heraldica.anio(E));
  if(S.Sucesion) T.seguro('Sucesión',()=>S.Sucesion.anio(E));
  if(S.Sangre) T.seguro('Sangre',()=>S.Sangre.anio(E));
  if(S.Rama) T.seguro('Ramas',()=>S.Rama.anio(E,al));
  if(S.Logros) T.seguro('Logros',()=>S.Logros.anio(E));
  /* el mundo, los colores y la bolsa */
  GA.mundo(E); GA.economia(E); GA.color(E);
  /* pruebas del siglo programadas */
  if(E.fase==='reinando'){
    (D.PRU||[]).forEach(p=>{ if(p.anio===E.anio && (!p.esc || p.esc.indexOf(E.meta.esc)>=0) && (!p.cond || p.cond(E))) EV.encolar(E,p.id,{},8); });
    (D.HITOS||[]).forEach(h=>{ if(h.anio===E.anio && (!h.esc || h.esc.indexOf(E.meta.esc)>=0) && (!h.cond || h.cond(E))) EV.encolar(E,h.id,{},h.pri||5); });
    S.Crisis.revisar(E);
  }
  /* el azar del año */
  EV.sorteo(E).forEach(e=>E.ev.cola.push(e));
  E.aud=T.audiencias(E);
  S.Familia.actualizaHeredero(E);
  EV.siguiente(E);
  return {ok:true, informe:inf, ev:E.ev.pend||null};
};

/* arranque de una partida nueva: primer año, primera gaceta, primer asunto */
T.inicioPartida = function(E){
  S.Gaceta.nueva(E);
  S.Gaceta.mundo(E); S.Gaceta.color(E);
  E.aud=T.audiencias(E);
  S.Eventos.encolar(E,'inicio',{},10);
  S.Eventos.siguiente(E);
  S.Cronica.anota(E,'inicio','Comienza el reinado de '+S.Familia.nombreCompleto(E,S.Familia.mon(E))+' en '+E.meta.reino+'.',4);
};
})();
