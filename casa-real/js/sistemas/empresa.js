/* CASA REAL, S. A. — la Empresa de la Restauración: la Casa sin trono convertida en una sociedad anónima del regreso.
   Tres divisiones que se capitalizan (la Legión, la Conjura de oficiales, el Partido y la prensa),
   tres operaciones (golpe, referéndum, expedición armada) y los títulos que se emiten entre los leales. */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const EM = (S.Empresa = {});
const EV = ()=>S.Eventos;
const T_ = E=> D.EP.tam(E.anio);
const era = y=> y<1900?0 : y<1945?1 : y<1990?2 : 3;

/* ── las tres divisiones ── K: lo caro que es llenar el depósito · decae: lo que se pierde cada año si nadie lo paga */
EM.DIV = {
  ej:{ K:3.2, decae:.07, ic:'espada', col:'var(--S)' },
  co:{ K:2.4, decae:.12, ic:'llave',  col:'var(--A)' },
  pa:{ K:3.0, decae:.05, ic:'pluma',  col:'var(--P)' }
};
EM.NOM = {
  ej:[ ['La Legión','Voluntarios, veteranos y mercenarios a sueldo de la Casa.'],
       ['Las milicias','Voluntarios armados, oficiales cesantes y un depósito de fusiles.'],
       ['La Guardia','Veteranos, instructores extranjeros y armas compradas por intermediarios.'],
       ['Los contratistas','Una empresa de seguridad privada: ex militares, logística y mucha discreción.'] ],
  co:[ ['La Conjura','Oficiales en activo que sólo esperan una orden.'],
       ['La Conjura','Oficiales en activo que sólo esperan una orden.'],
       ['La Conjura','Mandos en activo que sólo esperan una orden.'],
       ['La Conjura','Mandos en activo que sólo esperan una orden.'] ],
  pa:[ ['El partido y la prensa','Un periódico, unos círculos y una sociedad de socorros.'],
       ['El partido y la radio','Un diario, una emisora de onda corta y un partido con sede y estatutos.'],
       ['El partido y la editorial','Un partido legalizado, un semanario y una editorial amiga.'],
       ['El partido y las redes','Un partido con plataforma, un think tank y un canal de vídeo con mucho dinero detrás.'] ]
};
EM.nom  = (k,y)=> EM.NOM[k][era(y)][0];
EM.desc = (k,y)=> EM.NOM[k][era(y)][1];
/* inversiones: tamaño en unidades de patrimonio (T) */
EM.TAMS = [ {k:'s',t:1,nom:'Pequeña'}, {k:'m',t:2.5,nom:'Mediana'}, {k:'g',t:5,nom:'Grande'} ];
/* títulos: lo que entra en caja y lo que se debe al volver (en T) */
EM.EMISION = [ {k:'s',cash:2,due:3.4,nom:'Pequeña emisión'}, {k:'m',cash:5,due:8.75,nom:'Emisión mediana'}, {k:'g',cash:10,due:18,nom:'Gran emisión'} ];
EM.TOPE_ACC = 22;
EM.CAMPS = { modesta:{t:1.5,b:.02,nom:'Campaña modesta'}, fondo:{t:4,b:.055,nom:'Campaña a fondo'} };
EM.MIN_CO=30; EM.MIN_PA=30; EM.MIN_APOYO=28; EM.MIN_EJ=35; EM.FIN_EXP=1950; EM.INI_REF=1848; EM.MAX_REP_REF=54;
EM.COSTE_GOLPE=1.2; EM.COSTE_EXP=2.5; EM.GASTO_CAMP=.5; EM.REFUERZO=1.8;
EM.ERA_GOLPE=[[1815,1],[1945,.85],[1975,.5],[1995,.25]];
EM.SIGMA=.06; EM.ARMISTICIO=80;
/* el frente: el progreso avanza `(ej − EJ_REF)·K_EJ + (apoyo − 35)·K_AP + (46 − república)·K_REP − DESGASTE·años ± RUIDO` cada año */
EM.EJ_REF=75; EM.K_EJ=.30; EM.K_AP=.14; EM.K_REP=.14; EM.DESGASTE=1.0; EM.RUIDO=16;

EM.asegurar = function(E){
  if(!E || !E.ex) return null;
  if(!E.ex.emp) E.ex.emp={ ej:0, co:0, pa:0, inv:0, acc:0, camp:null, golpes:0, refs:0, exps:0, noRef:0 };
  return E.ex.emp;
};
EM.aplicar = function(E,v){
  const m=EM.asegurar(E); if(!m||!v) return;
  for(const k in v){ if(EM.DIV[k]) m[k]=U.clamp((m[k]||0)+v[k],0,100); }
};
const pon = (m,k,v)=>{ m[k]=U.clamp(v,0,100); };
const clampEx = (x,k,d)=>{ x[k]=U.clamp(x[k]+d,0,100); };

/* ── capitalizar una división ── */
EM.ganancia = (v,K,a)=> (100-v)*(1-Math.exp(-a/K));
EM.proyeccion = function(E,k,a){
  const m=EM.asegurar(E); return Math.round(U.clamp(m[k]+EM.ganancia(m[k],EM.DIV[k].K,a),0,100));
};
EM.invertir = function(E,k,a){
  const m=EM.asegurar(E), v0=m[k];
  m[k]=U.clamp(v0+EM.ganancia(v0,EM.DIV[k].K,a),0,100);
  m.inv+=a*T_(E);
  return {de:Math.round(v0), a:Math.round(m[k])};
};
const TXT_INV = {
  ej:[ 'Un antiguo coronel recorre los cafés de la emigración y recluta voluntarios; un armador discreto promete barcos; un depósito de fusiles cambia de manos.',
       'Un depósito de armas en un granero, tres instructores retirados y varios centenares de voluntarios con uniforme sin insignias.',
       'Instructores extranjeros, un almacén en un puerto franco y una nómina que nadie quiere llamar «ejército».',
       'Una empresa de seguridad privada, con sede en un paraíso fiscal y exmilitares con experiencia en tres continentes, firma un «contrato de consultoría».' ],
  co:[ 'Cenas con oficiales jóvenes, cartas sin firma y un fondo de ayuda a las viudas de los militares. Alguien promete: «Cuando llegue la hora».',
       'Casinos militares, tertulias de capitanes y un fondo de socorro para los oficiales cesantes. Cada sobre lleva una promesa.',
       'Cenas discretas con jefes de unidad, becas para academias extranjeras y un fondo «para viudas y huérfanos de militares».',
       'Mensajes cifrados, cenas sin fotógrafos y un fondo de becas que casualmente sólo recibe gente con galones.' ],
  pa:[ 'Un periódico, tres círculos y una sociedad de socorros: el monarquismo pasa a tener nómina.',
       'Un diario, una emisora de onda corta y un partido con sede, estatutos y comité.',
       'Un partido legalizado, un semanario con tirada decente y una editorial que descubre de pronto a la dinastía.',
       'Un partido con plataforma, un think tank y un canal de vídeo con mucho dinero detrás y poca explicación.' ]
};
EM.textoInv = (E,k)=> TXT_INV[k][era(E.anio)];

/* ── los títulos de la Empresa ── */
EM.emitir = function(E,o){
  const m=EM.asegurar(E), T=T_(E);
  E.casa.caja+=o.cash*T; m.acc+=o.due;
  clampEx(E.ex,'apoyo',2);
  return {cash:o.cash*T, due:o.due*T};
};
EM.razonEmision = function(E,o){
  const m=EM.asegurar(E);
  if(E.ex.apoyo<25) return 'Los inversores no se fían: hace falta un apoyo de 25 como mínimo.';
  if(m.acc+(o?o.due:0)>EM.TOPE_ACC+1e-9) return 'Los accionistas no aceptan más títulos: ya se les deben '+U.M(m.acc*T_(E))+'.';
  return null;
};

/* ── las ventanas y las probabilidades (todo transparente) ── */
EM.ventana = E=> E.ex ? Math.max(0,(62-E.ex.rep)/62) : 0;
EM.eraGolpe = y=> U.paso(EM.ERA_GOLPE,y);
function cdf(z){
  const t=1/(1+.2316419*Math.abs(z)), d=.3989423*Math.exp(-z*z/2);
  const p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));
  return z>0?1-p:p;
}
EM.pGolpe = function(E,pen){
  const m=EM.asegurar(E); if(!m) return 0;
  const v=EM.ventana(E);
  const p=(.015+.38*(m.co/100)*(.25+.75*v)*(.7+.3*m.ej/100))*EM.eraGolpe(E.anio)*(pen==null?1:pen);
  return U.clamp(p,0,.6);
};
EM.razonGolpe = function(E){
  const m=EM.asegurar(E); if(!m) return 'No hay Empresa.';
  if(m.camp) return 'Hay una campaña militar en curso.';
  if(m.co<EM.MIN_CO) return 'Aún no hay conjura: hace falta '+EM.MIN_CO+' como mínimo (tienes '+Math.round(m.co)+').';
  return null;
};
EM.votoBase = function(E,b){
  const x=E.ex, m=EM.asegurar(E);
  return U.clamp(.36 + .16*x.apoyo/100 + .15*m.pa/100 + .14*x.memoria/100 - .65*x.rep/100 + (b||0), .03, .95);
};
EM.pVoto = (E,b)=> 1-cdf((.5-EM.votoBase(E,b))/EM.SIGMA);
EM.pConvoca = function(E){
  const m=EM.asegurar(E), x=E.ex;
  return U.clamp(.01 + .40*EM.ventana(E) + .10*m.pa/100, .01, .60);
};
EM.pReferendum = (E,b)=> EM.pConvoca(E)*EM.pVoto(E,b);
EM.razonRef = function(E){
  const m=EM.asegurar(E), x=E.ex; if(!m) return 'No hay Empresa.';
  if(E.anio<EM.INI_REF) return 'Todavía no se conocen los plebiscitos.';
  if(m.camp) return 'Hay una campaña militar en curso.';
  if(x.rep>EM.MAX_REP_REF) return 'La república es demasiado firme para plantearle un plebiscito (estabilidad '+Math.round(x.rep)+'): hay que esperar a que se debilite.';
  if(m.pa<EM.MIN_PA) return 'Aún no hay partido: hace falta '+EM.MIN_PA+' como mínimo (tienes '+Math.round(m.pa)+').';
  if(x.apoyo<EM.MIN_APOYO) return 'El apoyo es demasiado bajo: hace falta '+EM.MIN_APOYO+' (tienes '+Math.round(x.apoyo)+').';
  if(E.anio<m.noRef) return 'La república no quiere oír hablar de plebiscitos hasta '+m.noRef+'.';
  return null;
};
EM.ritmo = function(E,n){
  const m=EM.asegurar(E), x=E.ex;
  if(n==null) n=(m.camp?m.camp.anios:0)+1;      // por defecto, el del año que viene
  return (m.ej-EM.EJ_REF)*EM.K_EJ + (x.apoyo-35)*EM.K_AP + (46-x.rep)*EM.K_REP - EM.DESGASTE*n;
};
EM.razonExp = function(E){
  const m=EM.asegurar(E); if(!m) return 'No hay Empresa.';
  if(E.anio>EM.FIN_EXP) return 'Los desembarcos son cosa del pasado: hoy se vuelve por las urnas o por los cuarteles.';
  if(m.camp) return 'Ya hay una campaña en curso.';
  if(m.ej<EM.MIN_EJ) return 'La Legión es demasiado pequeña: hace falta '+EM.MIN_EJ+' (tiene '+Math.round(m.ej)+').';
  return null;
};
EM.catP = p=> p>=.5?'Muy probable':p>=.32?'Probable':p>=.18?'Posible':p>=.08?'Improbable':'Muy improbable';
EM.catRitmo = r=> r>=5?'favorable':r>=1.5?'incierta':'desfavorable';

const MEDIO = [ 'el telégrafo','la radio','la radio','la televisión' ];
const NOMBRE_OP = [ 'el pronunciamiento','el alzamiento','el alzamiento','la operación' ];
EM.nomGolpe = y=> NOMBRE_OP[era(y)];

EM.nota = function(E,txt,imp){ S.Cronica.anota(E,'exilio',txt,imp||2); };

/* ── operación 1: el golpe ── */
EM.golpe = function(E,pen){
  const x=E.ex, m=EM.asegurar(E), y=E.anio, p=EM.pGolpe(E,pen), r=U.r(E);
  m.golpes++;
  const delta=[];
  if(r<p){
    const medio=MEDIO[era(y)];
    const t='A las seis de la mañana los regimientos se pronuncian. A mediodía '+medio+' anuncia que la república ha dejado de existir; por la tarde, la Casa recibe el mensaje que esperaba desde hace '+(y-x.desde)+' años: «Majestad, el país le espera».';
    EM.nota(E,'Triunfa '+EM.nomGolpe(y)+' militar: la Casa vuelve al trono por la fuerza.',5);
    S.Exilio.restaurar(E,'incondicional','golpe');
    S.Socios.mod(E,{id:'golpe_rest',n:'Una corona nacida de un cuartelazo',a:8,t:{S:+3,L:-3,P:-2},e:{pr:+5},ic:'espada'});
    return {x:t, delta};
  }
  if(U.chance(E,.30)){
    const d0=Math.round(m.co);
    m.co=m.co*.55; clampEx(x,'apoyo',-1);
    delta.push({k:'emp',t:EM.nom('co',y),txt:d0+' → '+Math.round(m.co),bien:false});
    EM.nota(E,'Se aborta a última hora el golpe previsto: la red de oficiales se resiente.',2);
    return {x:'La víspera, un coronel pierde el valor —o recupera la prudencia— y la fecha se aplaza para siempre. Nadie es detenido, pero los más comprometidos piden destinos lejos de la capital y las cartas dejan de llegar.', delta};
  }
  const c0=Math.round(m.co), e0=Math.round(m.ej);
  m.co=m.co*.12; m.ej=m.ej*.7;
  clampEx(x,'apoyo',-9); clampEx(x,'memoria',-5); clampEx(x,'rep',+5);
  delta.push({k:'emp',t:EM.nom('co',y),txt:c0+' → '+Math.round(m.co),bien:false},{k:'emp',t:EM.nom('ej',y),txt:e0+' → '+Math.round(m.ej),bien:false});
  EM.nota(E,'Fracasa '+EM.nomGolpe(y)+' militar: consejos de guerra y el nombre de la Casa en los sumarios.',4);
  return {x:'Dos regimientos se pronuncian; seis no. A mediodía el centro de la capital está tomado por quien debía tomarlo, y a medianoche ya hay consejos de guerra. El nombre de la Casa figura en la primera página de los sumarios. La república, de paso, sale reforzada.', delta};
};

/* ── operación 2: el referéndum ── */
EM.referendum = function(E,camp){
  const x=E.ex, m=EM.asegurar(E), b=EM.CAMPS[camp]||EM.CAMPS.modesta, y=E.anio;
  m.refs++;
  if(!U.chance(E,EM.pConvoca(E))){
    clampEx(x,'apoyo',+1.5); clampEx(x,'memoria',+2);
    m.noRef=Math.max(m.noRef||0,y+3);
    EM.nota(E,'Una campaña por un referéndum restaurador no consigue que la república lo convoque.',2);
    return {x:'Las firmas llegan a la cámara en carretillas. El gobierno las recibe con una sonrisa, las archiva con una reverencia y declara que «no hay materia». La campaña, sin embargo, ha dado que hablar.'};
  }
  return EM.votar(E,b.b);
};
/* la votación en sí (también la usa el plebiscito que convoca la república) */
EM.votar = function(E,bono){
  const x=E.ex, m=EM.asegurar(E), y=E.anio;
  const v=EM.votoBase(E,bono)+U.norm(E)*EM.SIGMA;
  const pct=Math.round(U.clamp(v,.05,.95)*1000)/10, ok=v>=.5;
  const ref={pct,ok};
  if(ok){
    EM.nota(E,'Referéndum: '+U.fmt(pct,1)+' % a favor de la Corona. La Casa vuelve por las urnas.',5);
    const t='La república, acorralada, convoca las urnas. El '+U.fmt(pct,1)+' % vota a favor de la Corona. Las campanas suenan donde hace años sólo sonaban los toques de queda, y la delegación que viaja a buscar a la Casa lleva consigo una constitución en papel de seda.';
    S.Exilio.restaurar(E,'garantias','urnas');
    S.Socios.mod(E,{id:'refrendo_rest',n:'Una corona refrendada en las urnas',a:8,t:{P:+3,L:+2},ic:'urna'});
    return {x:t, ref};
  }
  const p0=Math.round(m.pa);
  m.pa=m.pa*.6; clampEx(x,'apoyo',-8); clampEx(x,'memoria',-4); clampEx(x,'rep',+4);
  m.noRef=y+10;
  EM.nota(E,'Referéndum perdido: sólo un '+U.fmt(pct,1)+' % a favor de la Corona.',4);
  return {x:'Las urnas dan un '+U.fmt(pct,1)+' % a favor de la Corona. No basta. La república proclama que «el pueblo ha hablado» y sus periódicos titulan con una sola palabra. El partido monárquico pierde afiliados, la Casa pierde simpatías y el asunto queda cerrado, por lo menos, hasta '+m.noRef+'.',
    ref, delta:[{k:'emp',t:EM.nom('pa',y),txt:p0+' → '+Math.round(m.pa),bien:false}]};
};

/* ── operación 3: la expedición armada ── */
EM.expedicion = function(E){
  const x=E.ex, m=EM.asegurar(E), y=E.anio;
  m.exps++;
  m.camp={ prog:Math.round(U.clamp(15+.2*m.ej+.06*x.apoyo,15,40)), anios:0, ini:y, ritmo:0 };
  clampEx(x,'apoyo',+4); clampEx(x,'memoria',+4);
  EM.nota(E,'La Casa desembarca en '+E.meta.reino+' al frente de '+EM.nom('ej',y).toLowerCase()+': comienza la campaña.',5);
  return {x:'Cuatro barcos, una noche sin luna y una proclama impresa en tres idiomas. '+EM.nom('ej',y)+' desembarca en las costas de '+E.meta.reino+' y la Casa pasa de pretender a combatir. En los cafés de media Europa se discute si es el principio de una restauración o de un funeral.'};
};
EM.progreso = E=>{ const m=EM.asegurar(E); return m&&m.camp?m.camp.prog:null; };
EM.campanaAnio = function(E){
  const x=E.ex, m=EM.asegurar(E), c=m.camp; if(!c) return;
  const T=T_(E);
  c.anios++;
  const r=EM.ritmo(E,c.anios);
  c.ritmo=r;
  c.prog=U.clamp(c.prog + r + U.norm(E)*EM.RUIDO, -10, 110);
  /* la soldada de la tropa */
  const gasto=EM.GASTO_CAMP*T;
  if(E.casa.caja>=gasto) E.casa.caja-=gasto;
  else { E.casa.caja=Math.max(0,E.casa.caja-gasto); c.prog-=10; m.ej=Math.max(0,m.ej-10); c.sinPaga=true; }
  EV().encolar(E,'exilio_campana',{},9);
};
EM.refuerzo = function(E){
  const m=EM.asegurar(E), c=m.camp, T=T_(E); if(!c) return '';
  const e0=Math.round(m.ej);
  E.casa.caja-=EM.REFUERZO*T; m.inv+=EM.REFUERZO*T;
  m.ej=U.clamp(m.ej+14,0,100); c.prog=U.clamp(c.prog+6,-10,110);
  return {x:'Los refuerzos llegan en dos oleadas y la Legión pasa de '+e0+' a '+Math.round(m.ej)+'.', delta:[{k:'emp',t:EM.nom('ej',E.anio),txt:e0+' → '+Math.round(m.ej),bien:true}]};
};
EM.armisticio = function(E){
  const x=E.ex, m=EM.asegurar(E), c=m.camp, T=T_(E);
  if(c.prog>=EM.ARMISTICIO){
    EM.nota(E,'Se firma un armisticio que devuelve la corona a la Casa, con garantías constitucionales.',5);
    S.Exilio.restaurar(E,'garantias','armisticio');
    return {x:'Los dos ejércitos se detienen frente a frente y los plenipotenciarios trabajan toda la noche. A la mañana siguiente hay un texto firmado: la Casa vuelve al trono y el país recibe una constitución. Los más duros de ambos bandos hablan de traición.'};
  }
  m.camp=null; m.ej=m.ej*.5;
  E.casa.caja+=.6*T;
  clampEx(x,'apoyo',-3);
  EM.nota(E,'La campaña termina en un armisticio sin corona.',3);
  return {x:'El armisticio se firma con la Legión en retirada. La república ofrece amnistía a la tropa y una indemnización «por los daños» a la Casa; ni una palabra sobre el trono. Se cierra la guerra, no el asunto.'};
};
EM.retirada = function(E){
  const x=E.ex, m=EM.asegurar(E);
  m.camp=null; m.ej=m.ej*.4;
  clampEx(x,'apoyo',-6); clampEx(x,'memoria',-3);
  EM.nota(E,'La Legión se retira y la campaña se da por terminada.',3);
  return {x:'La orden de retirada llega en mal momento y a mal ritmo: media Legión embarca, la otra media se dispersa por los montes. La república proclama la victoria, y la Casa, que no tiene mejor argumento, repite que se trató de «un repliegue».'};
};
EM.derrota = function(E){
  const x=E.ex, m=EM.asegurar(E), F=S.Familia, H=D.H, y=E.anio;
  const e0=Math.round(m.ej), c0=Math.round(m.co);
  m.camp=null; m.ej=0; m.co=m.co*.5;
  clampEx(x,'apoyo',-14); clampEx(x,'memoria',-8); clampEx(x,'rep',+8);
  let extra='';
  if(U.chance(E,.30)){
    const l=H.fam(E,p=>p.sx==='M' && F.edad(E,p)>=18 && F.edad(E,p)<=55 && p.id!==E.casa.mon);
    if(l.length){ const p=l[0]; const nom=F.nombreCompleto(E,p); F.morir(E,p,'en combate'); F.actualizaHeredero(E); extra=' Entre los muertos está '+nom+', de la propia Casa: el telegrama llega a la familia al amanecer.'; }
  }
  EM.nota(E,'La campaña termina en un desastre: la Legión es destruida.'+(extra?' Muere un miembro de la Casa.':''),5);
  return {x:'La Legión se rompe en una sola tarde. Los supervivientes cruzan la frontera con lo puesto y la república proclama la victoria, con razón.'+extra,
    delta:[{k:'emp',t:EM.nom('ej',y),txt:e0+' → 0',bien:false},{k:'emp',t:EM.nom('co',y),txt:c0+' → '+Math.round(m.co),bien:false}]};
};
EM.victoria = function(E){
  EM.nota(E,'La Legión entra en la capital: la Casa recobra la corona por las armas.',5);
  S.Exilio.restaurar(E,'incondicional','armas');
  S.Socios.mod(E,{id:'corona_guerra',n:'Una corona ganada en la guerra',a:10,t:{S:+4,L:-3,P:-2},e:{pr:+8},ic:'espada'});
  return {x:'Después de tantos años de combate, la bandera de la Casa vuelve a ondear sobre el palacio de gobierno. Los que lloran de alegría son muchos; los que callan, también.'};
};

/* ── el paso de un año ── */
EM.anio = function(E){
  const x=E.ex; if(!x) return;
  const m=EM.asegurar(E), y=E.anio;
  /* lo que no se paga se pierde */
  m.ej = m.ej*(1-(m.camp?.10:EM.DIV.ej.decae)); if(m.ej<.5) m.ej=0;
  m.co = m.co*(1-EM.DIV.co.decae); if(m.co<.5) m.co=0;
  m.pa = m.pa*(1-EM.DIV.pa.decae); if(m.pa<.5) m.pa=0;
  if(m.camp) EM.campanaAnio(E);
  /* una conjura grande se acaba sabiendo */
  if(m.co>=20 && !E.ev.cola.some(c=>c.id==='exilio_descubierta') && U.chance(E,.02+.2*Math.pow(m.co/100,2))) EV().encolar(E,'exilio_descubierta',{},7);
};

/* ── al volver: los accionistas cobran ── */
EM.liquidar = function(E,emp){
  if(!emp || !(emp.acc>0)) return;
  const T=T_(E), deb=emp.acc*T;
  const pag=Math.min(deb, Math.max(0,E.casa.caja)*.85);
  E.casa.caja-=pag;
  const resto=deb-pag;
  let txt;
  if(resto>.05*T){
    E.casa.deuda=(E.casa.deuda||0)+resto*.6;
    E.rei.es=U.clamp(E.rei.es+Math.min(22,resto/T*2.5),0,100);
    S.Socios.mod(E,{id:'accionistas',n:'Los accionistas de la Empresa cobran su parte',a:6,t:{B:+2,P:-1.5,L:-1},ic:'bolsa'});
    txt='Los tenedores de títulos de la Empresa de la Restauración presentan la cuenta. La Casa paga '+U.M(pag)+' y firma pagarés por el resto ('+U.M(resto)+'); entre concesiones, cargos y contratos, el reparto del botín hace ruido.';
  } else {
    S.Socios.mod(E,{id:'accionistas',n:'Dividendo de la restauración',a:6,t:{B:+3},ic:'bolsa'});
    txt='La Casa salda con puntualidad los títulos de la Empresa de la Restauración ('+U.M(pag)+'). La banca recuerda quién pagó la vuelta.';
  }
  S.Cronica.anota(E,'restauracion',txt,3);
  if(S.Gaceta) S.Gaceta.add(E,'Los accionistas de la Empresa cobran',txt,'eco',3);
};

/* ── para las pantallas ── */
EM.resumen = function(E){
  if(E.fase!=='exilio' || !E.ex) return null;
  const m=EM.asegurar(E), x=E.ex, y=E.anio, T=T_(E);
  const divs=['ej','co','pa'].map(k=>({ k, nom:EM.nom(k,y), d:EM.desc(k,y), v:m[k], ic:EM.DIV[k].ic, col:EM.DIV[k].col, decae:EM.DIV[k].decae }));
  const rg=EM.razonGolpe(E), rr=EM.razonRef(E), re=EM.razonExp(E);
  return { divs, inv:m.inv, acc:m.acc*T, camp:m.camp,
    golpe:{ razon:rg, p:rg?0:EM.pGolpe(E), nom:EM.nomGolpe(y) },
    ref:{ razon:rr, conv:EM.pConvoca(E), voto:EM.votoBase(E,.02), p:rr?0:EM.pReferendum(E,.02), pf:rr?0:EM.pReferendum(E,.055) },
    exp:{ razon:re, ritmo:EM.ritmo(E), visible:y<=EM.FIN_EXP },
    ventana:EM.ventana(E) };
};
})();
