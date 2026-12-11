/* CASA REAL, S. A. — la Heráldica: el blasón de la Casa y cómo cambia con las bodas, las victorias, las dinastías y los exilios */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const HE = (S.Heraldica = {});

/* ── esmaltes y metales ── */
HE.METAL = [{k:'oro',n:'oro',c:'#E7C65C'},{k:'plata',n:'plata',c:'#EFEBDD'}];
HE.COLOR = [{k:'gules',n:'gules',c:'#B3202F'},{k:'azur',n:'azur',c:'#1F4F9E'},{k:'sinople',n:'sinople',c:'#1F7A4A'},{k:'sable',n:'sable',c:'#2A2A2E'},{k:'purpura',n:'púrpura',c:'#6A2C7A'},{k:'naranja',n:'anaranjado',c:'#B8561A'}];

/* ── particiones (las doce primeras son las de siempre; las nueve últimas, la riqueza nueva) ── */
const DIV  = ['liso','partido','cortado','tronchado','cuartelado','jefe','palo','banda','cruz','aspa','faja','cheuron'];
const DIV2 = ['fajado','palado','ajedrezado','losanjado','terciado','gironado','sembrado','campana','pila'];
HE.PARTICIONES = DIV.concat(DIV2);

/* ── cargas: el orden es el del dibujo (js/ui/heraldica.js) ── */
HE.CARGAS = [
  null,
  {k:'corona',   un:'una corona',             pl:'coronas'},
  {k:'estrella', un:'una estrella',           pl:'estrellas'},
  {k:'lis',      un:'una flor de lis',        pl:'flores de lis'},
  {k:'castillo', un:'un castillo',            pl:'castillos'},
  {k:'cruz',     un:'una cruz',               pl:'cruces'},
  {k:'luna',     un:'una luna creciente',     pl:'lunas crecientes'},
  {k:'sol',      un:'un sol',                 pl:'soles'},
  {k:'rosa',     un:'una rosa',               pl:'rosas'},
  {k:'leon',     un:'un león rampante',       pl:'leones rampantes'},
  {k:'aguila',   un:'un águila',              pl:'águilas'},
  {k:'llaves',   un:'dos llaves cruzadas',    pl:'llaves cruzadas'},
  {k:'ancla',    un:'un ancla',               pl:'anclas'},
  {k:'espada',   un:'una espada',             pl:'espadas'},
  {k:'arbol',    un:'una encina',             pl:'encinas'},
  {k:'montes',   un:'tres montes',            pl:'montes'},
  {k:'nao',      un:'una nao',                pl:'naos'},
  {k:'gavilla',  un:'una gavilla de espigas', pl:'gavillas'}
];
HE.IX = {}; HE.CARGAS.forEach((c,i)=>{ if(c) HE.IX[c.k]=i; });
const TRIPLE_OK = [1,2,3,4,5,6,8,9,10];       // cargas que pueden ir de tres en tres
const SEMBRADO  = [2,3,5,8];                  // cargas con las que se siembra un campo
const CANTON_OK = [1,2,3,6,8];                // cargas pequeñas que pueden ir cantonando una cruz

/* ── el descriptor de unas armas: función pura de la semilla (la misma semilla, las mismas armas) ── */
HE.armas = function(seed){
  const rnd=U.mulberry((seed|0)+7);
  const pick=l=>l[Math.floor(rnd()*l.length)];
  const metalA=HE.METAL[rnd()<.6?0:1], colA=pick(HE.COLOR);
  const colB=pick(HE.COLOR.filter(c=>c!==colA));
  const campo = rnd()<.5 ? colA : metalA;
  const otro  = campo===colA ? metalA : colA;
  let div=pick(DIV);
  let ix=1+Math.floor(rnd()*8);
  /* una segunda tirada añade particiones y cargas nuevas sin cambiar las armas antiguas más de lo necesario */
  const r2=U.mulberry((seed|0)+4231), t=[r2(),r2(),r2(),r2(),r2(),r2(),r2()];
  if(t[0]<.4) div=DIV2[Math.floor(t[1]*DIV2.length)];
  if(t[2]<.5) ix=9+Math.floor(t[3]*9);
  const bord = t[5]<.13 ? colB : null;
  /* k = escala de la carga; cada partición deja un hueco distinto y la figura se adapta a él */
  let n=1, cx=50, cy=64, k=1.5, sobre='campo', esc=false, sem=0;
  switch(div){
    case 'partido': cx=31; break;
    case 'cortado': cy=46; break;
    case 'tronchado': cx=34; cy=84; break;
    case 'jefe': cy=78; break;
    case 'palo': k=.8; sobre='otro'; break;
    case 'banda': k=.75; sobre='otro'; break;
    case 'faja': k=.85; sobre='otro'; break;
    case 'cruz': if(CANTON_OK.indexOf(ix)>=0){ n=4; k=.85; } else ix=0; break;   // las figuras pequeñas van en los cuatro cantones
    case 'cheuron': cy=30; k=1.1; break;                                          // sobre el campo, en jefe
    case 'cuartelado': case 'aspa': ix=0; break;
    case 'fajado': case 'palado': case 'ajedrezado': case 'losanjado': case 'gironado': esc=true; break;
    case 'terciado': k=1.1; sobre='otro'; break;
    case 'campana': cy=46; break;
    case 'pila': cy=34; k=1.0; sobre='otro'; break;
    case 'sembrado': sem=SEMBRADO[Math.floor(t[4]*SEMBRADO.length)]; ix=0; break;
  }
  if(div==='liso' && ix && TRIPLE_OK.indexOf(ix)>=0 && t[4]<.2) n=3;
  /* el color de la carga contrasta con el fondo sobre el que va (el esmalte con el metal) */
  const sobreOtro = sobre==='otro' && !esc;
  const col = esc ? metalA : (sobreOtro ? campo : otro);
  return { seed:seed|0, campo, otro, metalA, colA, colB, div, ix, n, cx, cy, k, col, sobre, esc, sem, bord, escCampo: esc?colB:null };
};

/* ── el blasón escrito (en el lenguaje, más o menos, de los reyes de armas) ── */
const UNA = c=> c? (c.un) : '';
HE.cargaTxt = function(A){
  const car=HE.CARGAS[A.ix]; if(!car) return '';
  return (A.n===4 ? 'cuatro '+car.pl : A.n===3 ? 'tres '+car.pl : car.un)+' de '+A.col.n;
};
HE.blason = function(A){
  const cN=A.campo.n, oN=A.otro.n, car=HE.CARGAS[A.ix], ct=HE.cargaTxt(A);
  let t;
  switch(A.div){
    case 'liso':       t='De '+cN+(ct?', '+ct:''); break;
    case 'partido':    t='Partido de '+cN+' y '+oN+(ct?'; en el primero, '+ct:''); break;
    case 'cortado':    t='Cortado de '+cN+' y '+oN+(ct?'; en el primero, '+ct:''); break;
    case 'tronchado':  t='Tronchado de '+cN+' y '+oN+(ct?'; en el primero, '+ct:''); break;
    case 'cuartelado': t='Cuartelado en cruz, de '+cN+' y '+oN; break;
    case 'jefe':       t='De '+cN+', jefe de '+oN+(ct?'; en campo, '+ct:''); break;
    case 'palo':       t='De '+cN+', un palo de '+oN+(ct?', cargado de '+ct:''); break;
    case 'banda':      t='De '+cN+', una banda de '+oN+(ct?', cargada de '+ct:''); break;
    case 'cruz':       t='De '+cN+', una cruz de '+oN+(ct?', cantonada de '+ct:''); break;
    case 'aspa':       t='De '+cN+', un aspa de '+oN; break;
    case 'faja':       t='De '+cN+', una faja de '+oN+(ct?', cargada de '+ct:''); break;
    case 'cheuron':    t='De '+cN+', un cheurón de '+oN+(ct?'; en jefe, '+ct:''); break;
    case 'fajado':     t='Fajado de seis piezas, de '+cN+' y '+oN+(ct?'; escusón de '+A.escCampo.n+', con '+ct:''); break;
    case 'palado':     t='Palado de seis piezas, de '+cN+' y '+oN+(ct?'; escusón de '+A.escCampo.n+', con '+ct:''); break;
    case 'ajedrezado': t='Ajedrezado de '+cN+' y '+oN+(ct?'; escusón de '+A.escCampo.n+', con '+ct:''); break;
    case 'losanjado':  t='Losanjado de '+cN+' y '+oN+(ct?'; escusón de '+A.escCampo.n+', con '+ct:''); break;
    case 'gironado':   t='Gironado de ocho piezas, de '+cN+' y '+oN+(ct?'; escusón de '+A.escCampo.n+', con '+ct:''); break;
    case 'terciado':   t='Terciado en palo, de '+cN+', '+oN+' y '+cN+(ct?'; en el centro, '+ct:''); break;
    case 'campana':    t='De '+cN+', campaña de '+oN+(ct?'; en campo, '+ct:''); break;
    case 'pila':       t='De '+cN+', una pila de '+oN+(ct?', cargada de '+ct:''); break;
    case 'sembrado':   { const s=HE.CARGAS[A.sem]; t='De '+cN+', sembrado de '+(s?s.pl:'estrellas')+' de '+oN; break; }
    default:           t='De '+cN;
  }
  if(A.bord) t+=', bordura de '+A.bord.n;
  return t+'.';
};
HE.nombreCarga = ix=> { const c=HE.CARGAS[ix]; return c?c.un:''; };

/* ── el estado: las armas de la Casa y su historia ── */
HE.asegura = function(E){
  if(!E.arm) E.arm = { base:E.meta.escudo, cuarteles:[], previa:null, aum:[], hist:[], estilo:null, fase:E.fase, vic:0, ref:null, lemaViejo:null, bandera:null, moneda:null, ult:null, usados:{} };
  const A=E.arm;
  if(!A.cuarteles) A.cuarteles=[]; if(!A.aum) A.aum=[]; if(!A.hist) A.hist=[]; if(!A.usados) A.usados={};
  if(A.base==null) A.base=E.meta.escudo;
  return A;
};
HE.migrar = function(E){ return HE.asegura(E); };
HE.nota = function(E,txt,imp){
  const A=HE.asegura(E);
  A.hist.push({a:E.anio,t:txt}); if(A.hist.length>16) A.hist.shift();
  S.Cronica && S.Cronica.anota(E,'heraldica',txt,imp||2);
};

/* el estilo con el que se pintan las armas: el que eligió la Corona o el de la época */
HE.ESTILOS = {
  clasico: {n:'Clásico',  d:'El escudo de siempre, con su corona y su forma regional. Soportes y manto en las ocasiones solemnes.'},
  sobrio:  {n:'Sobrio',   d:'Líneas más limpias: el escudo se estiliza, la corona se simplifica y desaparecen los adornos.'},
  barroco: {n:'Barroco',  d:'Todo el aparato: manto, soportes, collar y lema. El escudo más vistoso de la Corte.'},
  moderno: {n:'Moderno',  d:'Un rectángulo, dos colores y una figura. Lo que se imprime sin esfuerzo en un sello de goma.'}
};
HE.estiloAuto = E=> E.anio<1890 ? 'clasico' : E.anio<1965 ? 'sobrio' : 'moderno';
HE.estilo = E=> { const A=HE.asegura(E); return A.estilo || HE.estiloAuto(E); };
const FORMA = {
  clasico:{continental:'iberico',atlantico:'ingles',alpino:'gotico'},
  sobrio:{continental:'gotico',atlantico:'ingles',alpino:'ovalado'},
  barroco:{continental:'ovalado',atlantico:'ovalado',alpino:'ovalado'},
  moderno:{continental:'cuadrilongo',atlantico:'cuadrilongo',alpino:'cuadrilongo'}
};
HE.forma = function(E){ const f=FORMA[HE.estilo(E)]||FORMA.clasico; return f[E.meta.esc]||'iberico'; };
HE.FORMAS = {iberico:'Escudo ibérico',ingles:'Escudo de punta',gotico:'Escudo gótico',ovalado:'Escudo ovalado',cuadrilongo:'Cuadrilongo moderno',losange:'Losange'};
/* la corona sobre el escudo: ninguna en el exilio, cerrada con régimen absoluto o carta, abierta después */
HE.corona = function(E){
  if(E.fase!=='reinando') return null;
  const st=HE.estilo(E);
  return (E.reg<=1 && st!=='moderno') ? 'cerrada' : 'abierta';
};
HE.soportes = E=> E.meta.esc==='alpino' ? 'aguilas' : 'leones';
HE.ornatos = function(E){
  const st=HE.estilo(E);
  return {manto: st==='barroco' || (st==='clasico' && E.reg<=1), soportes: st==='barroco' || st==='clasico', lema: st!=='moderno'};
};

/* lo que ven las pantallas */
HE.vista = function(E){
  const A=HE.asegura(E);
  const aum=A.aum.length ? A.aum[A.aum.length-1].car : null;
  return { seed:A.base, cuarteles:A.cuarteles.map(c=>c.seed), previa:A.previa?A.previa.seed:null, aum, forma:HE.forma(E), corona:HE.corona(E), luto:E.fase==='exilio', estilo:HE.estilo(E) };
};

/* ── cómo cambian las armas ── */
/* el máximo de cuarteles ajenos que caben en el escudo (la dinastía anterior ocupa uno) */
HE.maxCuarteles = E=> HE.asegura(E).previa ? 2 : 3;
/* una boda de la Corona con una casa de peso abre la cuestión de los cuarteles: lo decide la Corona, con el rey de armas */
HE.boda = function(E,p,q,casa){
  if(!casa || !p || !E.ev || E.fase!=='reinando') return;
  const A=HE.asegura(E);
  if(p.id!==E.casa.mon && p.id!==E.casa.her) return;          // sólo el rey y su heredero aportan alianzas al escudo
  const ya=A.cuarteles.find(c=>c.id===casa.id);
  if(ya){ ya.anio=E.anio; return; }
  if((casa.pod||1)<3) return;                                  // las casas pequeñas no cuartelan
  S.Eventos.encolar(E,'her_cuartel',{k:casa.id,suj:p.id,extra:{hcasa:casa.n,hreino:casa.reino||'su reino'}},4);
};
HE.cuartelar = function(E,casaId,quien){
  const A=HE.asegura(E), casa=E.casas.find(h=>h.id===casaId); if(!casa) return false;
  if(A.cuarteles.some(c=>c.id===casa.id)) return false;
  A.cuarteles.push({id:casa.id, nom:casa.n, seed:U.hash(String(casa.n)), anio:E.anio});
  while(A.cuarteles.length>HE.maxCuarteles(E)) A.cuarteles.shift();
  HE.nota(E,'Con la boda '+(quien?'de '+quien+' ':'')+'el escudo de la Casa '+(A.cuarteles.length>1?'suma un cuartel más: ':'se parte con las armas de ')+'la Casa de '+casa.n+'.',2);
  return true;
};
HE.dinastia = function(E,h,viejo){
  const A=HE.asegura(E);
  A.previa={seed:A.base, nom:viejo};
  A.base=U.hash(String(h.n));
  A.cuarteles=[];
  HE.nota(E,'Nueva dinastía: la Casa de '+h.n+' toma sus propias armas y guarda, en un cuartel, las de '+viejo+'.',3);
};
const AUM = {
  victoria:    {n:'Cantón de victoria',          car:'espada',   d:'Dos victorias de las armas de la Corona le valen un cantón con la espada vencedora.'},
  ultramar:    {n:'La nao de ultramar',          car:'nao',      d:'La campaña de ultramar se premia con una nao en el cantón del escudo.'},
  mundial:     {n:'La estrella de la gran guerra', car:'estrella', d:'Haber ganado una guerra mundial se escribe en el escudo con una estrella.'},
  restauracion:{n:'La corona recobrada',         car:'corona',   d:'La Casa volvió del exilio: una corona en el cantón lo recuerda.'}
};
HE.AUM = AUM;
HE.aumento = function(E,k,txt){
  const A=HE.asegura(E), a=AUM[k]; if(!a || A.aum.some(x=>x.k===k)) return false;
  A.aum.push({k, anio:E.anio, car:HE.IX[a.car], n:a.n});
  HE.nota(E,(txt||a.n)+': el escudo gana un aumento de honor.',3);
  return true;
};
HE.victoria = function(E,w){
  const A=HE.asegura(E);
  A.vic=(A.vic||0)+1;
  if(w && w.tipo==='mundial') return HE.aumento(E,'mundial','Victoria en la guerra mundial');
  if(w && w.tipo==='colonial' && !A.aum.some(x=>x.k==='ultramar')) return HE.aumento(E,'ultramar','Victoria en ultramar');
  if(A.vic>=2) return HE.aumento(E,'victoria','Dos victorias en campaña');
  return false;
};
/* el observador: cae el trono (el escudo pierde la corona) o se recupera */
HE.anio = function(E){
  const A=HE.asegura(E);
  if(A.fase!==E.fase){
    if(E.fase==='exilio' && A.fase==='reinando') HE.nota(E,'La Casa parte al exilio: sus armas siguen intactas, pero ya sin corona sobre el escudo.',2);
    else if(E.fase==='reinando' && A.fase==='exilio'){ HE.nota(E,'La Casa recupera sus armas y su corona.',3); HE.aumento(E,'restauracion','Restauración'); }
    A.fase=E.fase;
  }
  /* los pequeños sucesos de las armas: nunca más de uno cada ocho años */
  if(E.fase==='reinando' && E.anio>=1820 && E.ev && (A.ult==null || E.anio-A.ult>=8)){
    const casas=E.casas.filter(h=>h.est==='rei');
    const cand=[];
    if(E.reg>=2 && !A.bandera && E.anio>=1840) cand.push(['her_bandera',.05]);
    if(casas.length) cand.push(['her_pleito',.035]);
    if(!A.moneda || E.anio-A.moneda.a>=30) cand.push(['her_moneda',.03]);
    for(let i=0;i<cand.length;i++){
      if(!U.chance(E,cand[i][1])) continue;
      const x=casas.length?U.pick(E,casas):null;
      S.Eventos.encolar(E,cand[i][0],{k:x?x.id:null,extra:{hcasa:x?x.n:'',hreino:x?(x.reino||''):''}},3);
      A.ult=E.anio; break;
    }
  }
};

/* ── reformar las armas: el estilo (y, a veces, el lema) ── */
HE.LEMAS = ['Servir es reinar','Con la ley y con la espada','Antes la Casa que el rey','Firmes en la tormenta','Lo que se hereda se merece','Por el pueblo y con el pueblo','Sin prisa y sin descanso','Lo escrito, escrito está','Paciencia y constancia','Fe en lo que viene','Quien resiste, reina','Honor antes que corona'];
/* tres lemas para elegir, distintos del actual y fijos para cada año (así la lista no cambia al recargar) */
HE.lemasDe = function(E){
  const act=E.casa.lema, l=HE.LEMAS.filter(x=>x!==act), n=l.length, off=(U.hash('lema'+E.anio+E.meta.casa)>>>0)%n;
  return [l[off%n],l[(off+4)%n],l[(off+8)%n]];
};
HE.reformar = function(E,estilo,lema){
  const A=HE.asegura(E);
  if(estilo && !HE.ESTILOS[estilo]) return false;
  if(estilo){ A.estilo=estilo; A.usados[estilo]=true; }
  A.ref=E.anio;
  if(lema){ A.lemaViejo=E.casa.lema; E.casa.lema=lema; }
  HE.nota(E,'La Corona reforma las armas de la Casa:'+(estilo?' estilo '+HE.ESTILOS[estilo].n.toLowerCase():'')+(estilo&&lema?' y':'')+(lema?' nuevo lema, «'+lema+'»':'')+'.',2);
  return true;
};
/* los símbolos del reino que decide el Parlamento */
HE.fijaBandera = function(E,tipo){ const A=HE.asegura(E); A.bandera=tipo; HE.nota(E,'El Parlamento fija la bandera del reino: '+({real:'la enseña de la Casa',nacional:'la bandera nacional, sin armas de la Casa',mixta:'la bandera nacional con el escudo de la Casa'})[tipo]+'.',3); };
HE.fijaMoneda = function(E,tipo){ const A=HE.asegura(E); A.moneda={t:tipo,a:E.anio}; HE.nota(E,'La Casa de la Moneda cambia el cuño: '+({efigie:'el perfil del rey',escudo:'el escudo de armas',alegoria:'una alegoría de la Patria'})[tipo]+'.',2); };
/* el blasón completo, con los cuarteles y la dinastía anterior */
HE.blasonCompleto = function(E){
  const A=HE.asegura(E), base=HE.armas(A.base);
  const lc=t=>t.charAt(0).toLowerCase()+t.slice(1).replace(/\.$/,'');
  const ex=[]; if(A.previa) ex.push({nom:A.previa.nom, seed:A.previa.seed, d:'armas de la dinastía anterior'}); A.cuarteles.forEach(c=>ex.push({nom:c.nom, seed:c.seed, d:'alianza'}));
  const b=HE.blason(base);
  if(!ex.length) return b;
  const ord=['2.º','3.º','4.º'];
  const nom=x=>lc(HE.blason(HE.armas(x.seed)))+' (Casa de '+x.nom+')';
  if(ex.length===1) return 'Partido: 1.º, '+lc(b)+'; 2.º, '+nom(ex[0])+'.';
  let t='Cuartelado: 1.º y 4.º, '+lc(b)+'; 2.º, '+nom(ex[0])+'; 3.º, '+nom(ex[1]);
  if(ex[2]) t+='; sobre el todo, escusón de '+lc(HE.blason(HE.armas(ex[2].seed)))+' (Casa de '+ex[2].nom+')';
  return t+'.';
};
HE.resumen = function(E){
  const A=HE.asegura(E);
  return {estilo:HE.estilo(E), forma:HE.forma(E), cuarteles:A.cuarteles.length, aumentos:A.aum.length, reformada:A.ref};
};
})();
