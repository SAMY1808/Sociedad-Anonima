/* CASA REAL, S. A. — los planes de la Corona: lo que la Junta general de socios puede aprobar, con su meta, su impulso, su premio y su castigo */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, PL=S.Plan;
const plan=D.plan, ev=D.ev, acc=D.acc;
const {sube,baja,crece,acerca}=PL;
const F=()=>S.Familia;
const K5=['A','S','B','L','P'];
const brecha=(E,k)=> S.Socios.brechas(E).g[K5.indexOf(k)];
/* un impulso deja además un empujón que dura unos años (los modificadores mueven el punto al que tiende cada magnitud) y se acumula con cada impulso */
const empuje=(f)=>E=>{ const P=PL.activo(E), n=P?Math.max(1,P.imp||1):1, o=f(n); S.Socios.mod(E,Object.assign({id:'plan_imp',n:'Impulso del plan',a:3},o)); };

/* ═════════ HACIENDA (la Bolsa) ═════════ */
plan({ id:'saneamiento', nom:'Saneamiento de la Hacienda', soc:'B', ic:'moneda', p0:.30,
  urg:(E,m)=>(m.ratio-1.6)*1.2, cond:(E,m)=>m.ratio>=1.3,
  txt:'{vB} presenta las cuentas con el gesto de un médico ante un enfermo grave: la deuda pesa demasiado. Propone recortar, recaudar y no pedir ni un céntimo más a los acreedores.',
  meta:baja('ratio',.5,.8), pista:'Impuestos más altos, un ejército más barato o una economía que crezca.',
  imp:{e:{de:-.9,P:-1.5,ac:-2}, x:'Una partida que se recorta, una aduana que se cobra con más celo. La deuda baja un poco; la paciencia del reino, también.'},
  premio:{e:{B:+6,L:+2,ac:-10,pt:+2}, x:'Los acreedores respiran y la Bolsa lo agradece.'},
  castigo:{e:{B:-3,ac:+4}, x:'La deuda sigue ahí y los socios no lo olvidan.'} });

plan({ id:'superavit', nom:'Cinco balances sin déficit', soc:'B', ic:'bolsa', p0:.80,
  urg:(E,m)=>m.bal<0?.6:0, cond:()=>true,
  txt:'{vB} propone algo sencillo y casi revolucionario: que cuatro de los próximos cinco ejercicios cierren sin déficit.',
  meta:(m,ini,st)=>{ const p=st.pos||0, n=st.n||0; return {val:p, obj:4, ok:p>=4, frac:p/4, corto:'Cuatro ejercicios sin déficit de cinco', txt:'Ejercicios sin déficit: '+p+' de 4 necesarios ('+n+' cerrados)'}; },
  pista:'Que los ingresos superen a los gastos: impuestos, ejército y obras.',
  imp:{e:{te:+.8,P:-1}, x:'Una revisión de gastos, tres funcionarios menos y una caja que se cierra con llave. Hay superávit… por ahora.'},
  premio:{e:{B:+5,te:+.8,ac:-6}, x:'Cuatro años de números en azul: hasta los acreedores sonríen.'},
  castigo:{e:{B:-3,ac:+2}, x:'Los números rojos volvieron más veces de las prometidas.'} });

plan({ id:'fomento', nom:'Plan de fomento', soc:'B', ic:'tren', p0:.80,
  cond:(E,m)=>m.ec<66,
  txt:'{vB} quiere caminos, canales y fábricas —o, según la época, inversión y empleo—: un plan de fomento que levante la economía del reino.',
  meta:sube('ec',7,76), pista:'Elige el fomento adecuado, no abuses de los impuestos y evita las guerras.',
  imp:{e:{ec:+3,pg:+.5,te:-.4}, fx:empuje(n=>({n:'Impulso al fomento',e:{ec:2+1.5*n},ic:'tren'})), x:'Una concesión ferroviaria, una subvención bien dirigida. La economía respira.'},
  premio:{e:{B:+5,P:+2,pg:+3,ec:+3}, x:'El reino produce más y lo nota.'},
  castigo:{e:{B:-2,P:-1}, x:'El plan se quedó en el papel: la economía no despegó.'} });

plan({ id:'patrimonio', nom:'Engrosar el patrimonio de la Casa', soc:'B', ic:'palacio', p0:.42,
  cond:(E,m)=>m.neto>0 && E.fase==='reinando',
  txt:'{vB} recuerda que la Casa también es una empresa. Propone un plan para engrosar su patrimonio privado sin tocar el del Estado.',
  meta:crece('neto',1.10), pista:'Rentas, bodas con dote y un esplendor moderado.',
  imp:{e:{cx:+.3,B:+1,es:+1}, x:'Una venta bien tasada, una inversión discreta y un administrador con ganas.'},
  premio:{e:{B:+3,cx:+.8,P:-1}, x:'La Casa gana dinero. No todos lo celebran.'},
  castigo:{e:{B:-2,es:+2}, x:'El patrimonio no creció y alguien filtró las cuentas.'} });

/* ═════════ LA ESPADA ═════════ */
plan({ id:'modernizar', nom:'Modernización del ejército', soc:'S', ic:'canon', p0:.65,
  a:[1815,1995], cond:(E,m)=>m.ej<72,
  txt:'{vS} trae un informe: fusiles viejos, oficiales viejos y tácticas viejas. Propone modernizar el ejército de arriba abajo.',
  meta:sube('ej',9,80), pista:'Una política militar más exigente y presupuesto de defensa.',
  imp:{e:{ej:+4,te:-.4,S:+1}, x:'Un lote de fusiles nuevos, una academia reformada. Los coroneles hablan por fin de «doctrina».'},
  premio:{e:{S:+6,pt:+3,P:-1}, x:'El ejército es otra cosa. Los vecinos lo notan.'},
  castigo:{e:{S:-4,pt:-1}, x:'Los fusiles nuevos no llegaron. Los viejos, tampoco funcionan.'} });

plan({ id:'paz', nom:'Cinco años de paz', soc:'B', ic:'cruz', p0:.90, w:.6,
  a:[1816,1999], cond:(E,m)=>!m.guerra,
  txt:'{vB} lo resume en una línea: las guerras no cotizan. Propone cinco años sin una sola.',
  meta:(m,ini,st,E)=>{ const g=st.guerra||0, ok=g===0; return {ok, frac:ok?Math.min(1,(st.n||0)/5):0, corto:'Cinco años sin guerra', txt:ok?'Años en paz: '+(st.n||0)+' de 5':'Hubo guerra durante el plan'}; },
  pista:'Evita los ultimátums y las aventuras exteriores.',
  imp:{e:{pt:+1.5,B:+1,rel:+3}, x:'Una nota amistosa, una embajada discreta. Los vecinos agradecen la calma.'},
  premio:{e:{pt:+5,B:+3,P:+2}, x:'Cinco años sin cañones: el reino lo agradece con ahorros.'},
  castigo:{e:{pt:-1,B:-1}, x:'La guerra llegó. El plan, con ella, se fue.'} });

/* ═════════ LA LEY ═════════ */
plan({ id:'reforma', nom:'Prepararse para la reforma', soc:'L', ic:'ley', p0:.35,
  a:[1825,2000], cond:(E,m)=>m.reg<4 && D.EP.regIdeal(E.anio)-m.reg>=.3,
  txt:'{vL} avisa de que el siglo va más deprisa que el régimen. Propone preparar con tiempo la próxima reforma política, antes de que la hagan otros.',
  meta:(m,ini)=>({ok:m.reg>ini.reg, frac:m.reg>ini.reg?1:0, corto:'Dar el próximo paso del régimen', txt:m.reg>ini.reg?'El régimen ya ha cambiado.':'El régimen aún no ha dado el paso.'}),
  pista:'Busca la ocasión: una petición del Parlamento o una prueba superada con reforma.',
  imp:{e:{L:+2,P:+1,S:-1}, x:'Una comisión de sabios, un proyecto de ley y mucha prensa favorable. Se habla ya de «después de la reforma».'},
  premio:{e:{L:+5,P:+4,m:+1}, x:'La Corona se adelantó al siglo, que es la única forma de sobrevivirle.'},
  castigo:{e:{L:-2,pr:+3}, x:'El siglo no esperó y el régimen tampoco se movió.'} });

plan({ id:'anticorrupcion', nom:'Campaña contra la corrupción', soc:'L', ic:'pluma', p0:.90,
  cond:(E,m)=>m.co>=14,
  txt:'{vL} no se anda con rodeos: demasiados ministros, demasiados contratos y demasiados sobres. Propone una campaña contra la corrupción.',
  meta:baja('co',5,0), pista:'Prensa libre, un régimen con más control y un gobierno honrado.',
  imp:{e:{co:-2.5,es:+1,L:+1}, x:'Se despide a un jefe de negociado y se abre una investigación. La prensa pide más.'},
  premio:{e:{L:+5,P:+3,co:-3}, x:'Se limpia la casa y el país lo ve.'},
  castigo:{e:{L:-3,es:+3}, x:'Todo siguió igual, y ahora todos lo saben.'} });

plan({ id:'gobierno_estable', nom:'Un gobierno que dure', soc:'L', ic:'ley', p0:.79,
  a:[1840,2026], cond:(E,m)=>E.reg>=2 && !!(E.parl && E.parl.pm) && m.estab<70,
  txt:'{vL} propone ayudar a que el gobierno dure: mediar entre los partidos y evitar los sobresaltos.',
  meta:(m)=>({val:m.estab, obj:58, ok:m.estab>=58, frac:U.clamp(m.estab/58,0,1), corto:'Estabilidad del gobierno de 58 o más', txt:'Estabilidad del gobierno: '+Math.round(m.estab)+' (meta 58)'}),
  pista:'Audiencias semanales con el presidente y mediación entre los partidos.',
  imp:{e:{L:+1,pr:-2}, fx:E=>{ if(E.parl) E.parl.estab=U.clamp((E.parl.estab||50)+9,0,100); }, x:'Una cena discreta con los líderes de los partidos. Aparece un pacto donde no lo había.'},
  premio:{e:{L:+4,P:+2}, x:'El gobierno ha durado más de lo previsto, y se nota.'},
  castigo:{e:{L:-3}, x:'Las crisis ministeriales fueron una detrás de otra.'} });

/* ═════════ LA PLAZA ═════════ */
plan({ id:'afecto', nom:'Ganarse al pueblo', soc:'P', ic:'plaza', p0:.90,
  cond:(E,m)=>m.af<28,
  txt:'{vP} dice que el pueblo quiere ver a la Casa más cerca: visitas, hospitales, fiestas. Propone un plan de afecto popular.',
  meta:sube('af',5,36), pista:'Fiestas, galas, audiencias populares y un soberano campechano.',
  imp:{e:{af:+2.5,P:+1,cx:-.15}, x:'Una visita a un hospital, una fiesta en una plaza. Los retratos de la Casa vuelven a las tiendas.'},
  premio:{e:{P:+6,pt:+2}, x:'El pueblo ya no ve a la Casa como una extraña.'},
  castigo:{e:{P:-3}, x:'El pueblo sigue sin conocer a quienes lo reinan.'} });

plan({ id:'calma', nom:'Aplacar la calle', soc:'P', ic:'barricada', p0:.75,
  cond:(E,m)=>m.pr>=22,
  urg:(E,m)=>(m.pr-24)/12,
  txt:'{vP} habla de hambre y de agitación: las tabernas hierven. Propone un plan para aplacar la calle antes de que lo haga el ejército.',
  meta:baja('pr',8,12), pista:'Menos impuestos, más prensa y un régimen a la altura del siglo.',
  imp:{e:{pr:-4,P:+1,te:-.25}, fx:empuje(n=>({n:'Calma en la calle',e:{pr:-(2+1.5*n)},ic:'barricada'})), x:'Pan a precio de coste, una amnistía discreta y un alcalde destituido. Baja la fiebre.'},
  premio:{e:{P:+5,L:+2,pr:-5}, x:'Vuelve la calma. No es poco.'},
  castigo:{e:{P:-3}, x:'La calle no se calmó; se acostumbró.'} });

plan({ id:'imagen', nom:'Una Casa sin escándalos', soc:'P', ic:'camara', p0:.90, w:.8,
  a:[1830,2026], cond:()=>true, urg:(E,m)=>m.es>6?.6:0,
  txt:'{vP} lee los titulares con amargura. Propone limpiar la imagen de la Casa: ni un escándalo grave en cinco años.',
  meta:(m,ini,st)=>{ const mx=st.esmax||0, ok=m.es<=4 && mx<=8; return {val:m.es, obj:4, ok, frac:ok?1:U.clamp(1-(Math.max(m.es-4,mx-8,0))/16,0,1), corto:'Escándalo en 4 o menos y nunca por encima de 8', txt:'Escándalo: '+Math.round(m.es)+' (máximo del plan '+Math.round(mx)+'; meta ≤ 4, tope 8)'}; },
  pista:'Cuida a la familia, desmiente a tiempo y vigila las cuentas exteriores.',
  imp:{e:{es:-4,cx:-.1,P:+1}, x:'Un comunicado a tiempo, un abogado discreto, una exclusiva bien colocada. El rumor se desinfla.'},
  premio:{e:{P:+5,pt:+2,es:-3}, x:'Cinco años sin una mancha: la Casa recupera la compostura.'},
  castigo:{e:{P:-4,es:+2}, x:'El escándalo volvió, como siempre. Esta vez con testigos.'} });

/* ═════════ FAMILIA Y CASA ═════════ */
plan({ id:'heredero', nom:'Preparar al heredero', soc:'A', ic:'cuna', p0:.85,
  track:(m,st,E)=>{ const h=F().her(E); if(h && h.edGraduado!=null) st.grad=1; },
  cond:(E)=>{ const h=F().her(E); if(!h || h.ed || h.edGraduado!=null) return false; const a=F().edad(E,h), may=Math.round(U.interp(D.EP.MAYORIA,E.anio)); return a>=may-4 && a<may; },
  txt:'{vA} insiste en que el futuro de la Casa se juega en el aula del príncipe heredero. Propone que se le dé una educación a la altura.',
  meta:(m,ini,st,E)=>{ const h=F().her(E), ok=!!((h && h.edGraduado!=null) || st.grad); return {ok, frac:ok?1:(h&&h.ed?.6:.1), corto:'Que el heredero termine su educación', txt:ok?'El heredero ha terminado su educación.':(h&&h.ed?'El heredero estudia: aún no ha terminado.':'El heredero aún no tiene educación concertada (pestaña Casa).')}; },
  pista:'Concierta su educación en la pestaña Casa y deja que pasen los años.',
  imp:{e:{cx:-.2}, fx:E=>{ const h=F().her(E); if(h){ h.cp=U.clamp(h.cp+3,3,100); h.ca=U.clamp(h.ca+2,3,100); } }, x:'Un preceptor más, un viaje de estudios, un profesor de idiomas. El príncipe sale ganando.'},
  premio:{e:{A:+3,S:+2,L:+2,pt:+2}, x:'El heredero tiene lo que la Corona necesita: preparación.'},
  castigo:{e:{A:-1}, x:'El príncipe sigue sin saber qué hará con el reino.'} });

plan({ id:'boda_estado', nom:'Una boda que valga un tratado', soc:'L', ic:'anillo', p0:.75,
  a:[1815,1990], cond:(E)=>E.fase==='reinando' && Object.values(E.casa.p).some(p=>F().casable(E,p) && F().inmediata(E,p) && !(S.Rama && S.Rama.enRama(E,p))) && E.casas.some(h=>h.est==='rei' && h.pod>=3),
  txt:'{vL} propone convertir una boda en un tratado: casar a alguien de la familia con una casa reinante de peso.',
  meta:(m,ini,st)=>({ok:!!st.boda, frac:st.boda?1:0, corto:'Una boda con una casa reinante poderosa', txt:st.boda?'La alianza matrimonial se ha cerrado.':'Todavía no se ha concertado la boda.'}),
  pista:'Concierta una boda desde la pestaña Casa con una casa de poder 3 o más.',
  imp:{e:{pt:+1.5,cx:-.2}, fx:E=>{ E.casas.filter(h=>h.est==='rei' && h.pod>=3).forEach(h=>{ h.relacion=U.clamp((h.relacion||0)+6,-100,100); }); }, x:'Una embajada con regalos y muchas sonrisas. Las casas poderosas empiezan a hablar de «parentesco».'},
  premio:{e:{pt:+6,B:+3,S:+2}, x:'Un tratado que se bendice en una iglesia.'},
  castigo:{e:{pt:-1}, x:'Ninguna casa importante quiso entroncar con la vuestra.'} });

/* ═════════ EL EXTERIOR ═════════ */
plan({ id:'prestigio', nom:'Brillo en el exterior', soc:'L', ic:'bandera', p0:.72,
  cond:(E,m)=>m.pt<72,
  txt:'{vL} quiere que el reino se oiga en las cancillerías: congresos, embajadas, un nombre. Propone un plan de prestigio.',
  meta:sube('pt',8,82), pista:'Embajadas, viajes de Estado, mediaciones y ninguna humillación.',
  imp:{e:{pt:+4,cx:-.2}, x:'Una embajada extraordinaria, un banquete y un discurso. Los diarios extranjeros lo mencionan.'},
  premio:{e:{L:+3,S:+3,B:+3}, x:'El reino pesa más de lo que pesa.'},
  castigo:{e:{L:-2,S:-2}, x:'El reino sigue siendo el que nadie invita.'} });

plan({ id:'protector', nom:'Un protector fiable', soc:'S', ic:'sobre', p0:.90,
  cond:(E,m)=>!!E.rei.patron && m.rel<80,
  txt:'{vS} desconfía de quienes no tienen amigos poderosos. Propone cultivar al protector hasta que se pueda contar con él.',
  meta:sube('rel',12,92), pista:'Reforzar la alianza, aceptar favores y no dar disgustos.',
  imp:{e:{rel:+8,pt:-1}, x:'Una visita al embajador, un acuerdo militar menor. El protector sonríe.'},
  premio:{e:{pt:+4,ac:-6,S:+2}, x:'En el peor momento, habrá a quien llamar.'},
  castigo:{e:{pt:-2}, x:'El protector sigue sin darse cuenta de que existes.'} });

plan({ id:'colonias', nom:'Consolidar las colonias', soc:'B', ic:'barco', p0:.90,
  a:[1815,1955], esc:['atlantico'], cond:(E,m)=>m.col>=12,
  txt:'{vB} recuerda que las colonias son el negocio de la Casa: reforzar guarniciones, puertos y gobernadores. Propone un plan de consolidación.',
  meta:sube('col',4,100), pista:'Reforzar las colonias y mantener una flota creíble.',
  imp:{e:{col:+5,te:-.5}, x:'Un nuevo gobernador, cuatro compañías y un muelle de piedra. La colonia se siente más vinculada.'},
  premio:{e:{S:+4,B:+4,col:+5}, x:'El imperio se queda en el mapa un poco más.'},
  castigo:{e:{S:-3,B:-3}, x:'Las colonias miran hacia otro lado.'} });

plan({ id:'descolonizar', nom:'Descolonización ordenada', soc:'L', ic:'bandera', p0:.60,
  a:[1945,2026], cond:(E,m)=>m.col>=25,
  txt:'{vL} propone lo que el siglo pide: una descolonización ordenada, antes de que la imponga una guerra.',
  meta:(m,ini,st)=>{ const r=baja('col',20,0)(m,ini); const ok=r.ok && !st.guerra; return {...r, ok, corto:r.corto+' sin guerra', txt:r.txt+(st.guerra?' · hubo guerra':'')}; },
  pista:'Negociar la independencia por etapas; nada de aventuras militares.',
  imp:{e:{col:-6,L:+1,P:+1}, x:'Una conferencia con los líderes locales y un calendario. Sale un compromiso sensato.'},
  premio:{e:{L:+5,P:+3,pt:+4}, x:'Se salió de las colonias con dignidad. No es la regla.'},
  castigo:{e:{L:-2,es:+3}, x:'La salida fue caótica y alguien pagó las consecuencias.'} });

/* ═════════ LA ÉPOCA MODERNA ═════════ */
plan({ id:'transparencia', nom:'Una Casa transparente', soc:'P', ic:'libro', p0:.60,
  a:[1975,2026], cond:(E,m)=>m.co>15 || m.es>7,
  txt:'{vP} propone abrir las cuentas de la Casa al público: transparencia como defensa. Una monarquía que se deja ver, razona, es más difícil de odiar.',
  meta:(m)=>{ const ok=m.co<=15 && m.es<=7; return {ok, frac:U.clamp(1-(Math.max(m.co-15,0)+Math.max(m.es-7,0))/30,0,1), corto:'Corrupción ≤ 15 y escándalo ≤ 7', txt:'Corrupción '+Math.round(m.co)+' y escándalo '+Math.round(m.es)+' (meta ≤ 15 y ≤ 7)'}; },
  pista:'Cuentas públicas, familia discreta y prensa libre.',
  imp:{e:{es:-3,co:-1.5,cx:-.1}, x:'Las cuentas de la Casa se publican en la web con una nota explicativa. La oposición no encuentra nada que objetar. Aún.'},
  premio:{e:{P:+5,L:+4}, x:'La transparencia no hace populares a las monarquías, pero las hace soportables.'},
  castigo:{e:{P:-3,L:-2}, x:'La transparencia anunciada se quedó en comunicado.'} });

plan({ id:'contingencia', nom:'Plan de contingencia', soc:null, ic:'escudo', p0:.50,
  urg:(E,m)=>(60-m.cot)/15, cond:(E,m)=>m.cot<64,
  txt:'Los cinco socios coinciden por una vez: la Corona cotiza demasiado bajo y hace falta un plan de contingencia, sea cual sea.',
  meta:sube('cot',12,100), pista:'Atiende al socio que más falta hace: la Corona mira el radar.',
  imp:{e:{pt:+1,es:-2,P:+1,B:+1}, x:'Una reunión de urgencia, un comunicado serio y tres nombramientos. Hay que mostrar que se hace algo.'},
  premio:{e:{A:+2,S:+2,B:+2,L:+2,P:+2}, x:'La cotización remonta y los socios respiran, a la vez.'},
  castigo:{e:{pt:-2,es:+2}, x:'La cotización no remontó. Los socios empiezan a hablar de relevos.'} });

/* ═════════ CUBRIR LA BRECHA CON UN SOCIO ═════════ */
const BRECHA={
  A:{nom:'Reconciliación con la Iglesia', ic:'altar', txt:'{vA} lo dice sin rodeos: el clero se siente desatendido y los fieles lo notan. Propone un plan de reconciliación con la Iglesia.', pista:'Piedad, política religiosa y obras pías.', imp:'Un Te Deum solemne, una dotación para el seminario y una audiencia con el obispo.', e:{A:+3,cx:-.2}},
  S:{nom:'Plan de confianza con el ejército', ic:'espada', txt:'{vS} informa de que en los cuarteles se murmura: sueldos, ascensos y poca gloria. Propone un plan para recuperar al ejército.', pista:'Política militar, gloria reciente y un soberano que se deja ver con las tropas.', imp:'Una revista de tropas, un ascenso bien escogido y una paga extra. Los oficiales se sienten vistos.', e:{S:+3,te:-.2}},
  B:{nom:'Plan de confianza financiera', ic:'bolsa', txt:'{vB} avisa: los banqueros ya no se fían de la Corona. Propone un plan para recuperar la confianza de la Bolsa.', pista:'Deuda controlada, economía sana y seguridad jurídica.', imp:'Una reunión con los grandes banqueros, un compromiso de pagos y un cambio de ministro de Hacienda.', e:{B:+3,P:-.5}},
  L:{nom:'Plan de legalidad', ic:'ley', txt:'{vL} avisa de que los juristas, los diputados y la prensa serena empiezan a ver la Corona como un estorbo. Propone un plan para recobrar a la Ley.', pista:'Régimen a la altura del siglo, menos corrupción y respeto a las formas.', imp:'Una consulta al Consejo de Estado, un respeto escrupuloso a las formas. Los juristas toman nota.', e:{L:+3,es:-1}},
  P:{nom:'Plan de popularidad', ic:'plaza', txt:'{vP} avisa: la calle no está contenta. Propone un plan de popularidad que devuelva a la Casa a las plazas.', pista:'Fasto adecuado a la época, afecto del pueblo y ningún escándalo.', imp:'Una visita a un barrio humilde, una fiesta con entrada gratuita. Las portadas ayudan.', e:{P:+3,cx:-.15}}
};
Object.keys(BRECHA).forEach(k=>{
  const b=BRECHA[k];
  plan({ id:'brecha_'+k, nom:b.nom, soc:k, ic:b.ic, p0:({A:.80,S:.65,B:.60,L:.85,P:.75})[k], w:1.3,
    cond:(E)=>E.fase==='reinando' && brecha(E,k)>=6,
    txt:b.txt, meta:acerca(k,9), pista:b.pista,
    imp:{e:b.e, fx:empuje(n=>({n:'Impulso a '+b.nom.toLowerCase(),t:{[k]:2.5+1.5*n},ic:b.ic})), x:b.imp},
    premio:{e:{[k]:+5,pt:+1}, x:'El socio vuelve a creer en la Corona.'},
    castigo:{e:{[k]:-3}, x:'El socio da la espalda a la Casa: «Ya lo advertimos».'} });
});

/* ═════════ LA JUNTA GENERAL ═════════ */
ev({ id:'junta_plan', tit:'La Junta general de la Corona', tipo:'dom', ic:'escudo', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>(E.anio<1900?'Los cinco socios se reúnen en el salón del consejo, bajo el retrato del fundador de la Casa.':'Los cinco socios se reúnen en sesión ordinaria, con las cuentas del año sobre la mesa.')+' Toca fijar un rumbo para los próximos años: un plan con una meta que se pueda medir, un premio si se cumple y un reproche si no.\n'+(c.ofertas||[]).map(id=>D.PLANID[id].txt).join('\n'),
  ops:(E,c)=>{
    const ops=(c.ofertas||[]).filter(id=>D.PLANID[id]).map(id=>{
      const d=D.PLANID[id], m=PL.metaHoy(E,id), hasta=E.anio+d.dur-1;
      return { t:d.nom+'. '+m.corto+' antes de que acabe '+hasta+' ('+PL.dificultad(d)+'). Premio: '+PL.txtE(E,PL.premioE(d))+'. Si se incumple: '+PL.txtE(E,d.castigo.e)+'.',
        v:d.soc||null, e:{}, x:'La Junta aprueba el plan: «'+d.nom+'». '+d.pista, fx:E=>{ PL.adoptar(E,id); } };
    });
    ops.push({ t:'Gobernar al día: no aprobar ningún plan por ahora.', v:null, e:{}, x:'Los socios se encogen de hombros: sin plan no hay reproche… ni premio. Volverán a reunirse dentro de '+PL.HUECO+' años.', fx:E=>{ PL.sinPlan(E); } });
    return ops;
  } });

ev({ id:'plan_resultado', tit:(E,c)=>(c.ok?'Plan cumplido: ':'Plan incumplido: ')+D.PLANID[c.id].nom, tipo:'dom', ic:'escudo', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>{
    const d=D.PLANID[c.id], v=d.soc?'{v'+d.soc+'}':'La Junta';
    return c.ok
      ? v+' presenta el balance del «'+d.nom+'» ('+c.a0+'–'+c.a1+') y los socios lo dan por bueno: se cumplió lo prometido.\n'+(c.fin||'')
      : v+' presenta el balance del «'+d.nom+'» ('+c.a0+'–'+c.a1+') y las cuentas no salen. Los socios no disimulan.\n'+(c.fin||'');
  },
  ops:(E,c)=>{
    const d=D.PLANID[c.id], b=c.ok?{e:PL.premioE(d),x:d.premio.x}:d.castigo, pl=E.plan||{racha:0};
    const bono = c.ok && (pl.racha+1>=PL.RACHA) ? ' Dos planes seguidos cumplidos: la Junta concede a la Corona una audiencia más durante '+PL.BONO+' años.' : '';
    return [{ t:c.ok?'Recibir el reconocimiento de la Junta.':'Tomar nota del reproche.', v:d.soc||null, e:b.e, x:b.x+bono, fx:E=>{ PL.registrar(E,c); } }];
  } });

/* ═════════ AUDIENCIA: IMPULSAR EL PLAN ═════════ */
acc({ id:'plan_impulso', cat:'gob', ic:'escudo', aud:1, cd:1,
  vis:E=>!!PL.activo(E),
  nom:E=>{ const d=PL.def(PL.activo(E)); return 'Impulsar el plan: '+(d?d.nom:''); },
  d:E=>{ const d=PL.def(PL.activo(E)); return d ? d.pista+' (Quedan '+PL.impulsos(E)+' impulsos.)' : ''; },
  cond:E=>PL.impulsos(E)>0 || 'El plan ya ha recibido todo el impulso posible.',
  e:E=>{ const d=PL.def(PL.activo(E)); return d ? d.imp.e : {}; },
  x:E=>{ const d=PL.def(PL.activo(E)); return d ? d.imp.x : ''; },
  fx:E=>{ const P=PL.activo(E), d=PL.def(P); if(!P) return; P.imp=(P.imp||0)+1; if(d && d.imp.fx) d.imp.fx(E); } });
})();
