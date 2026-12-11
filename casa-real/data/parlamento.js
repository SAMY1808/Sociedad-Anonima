/* CASA REAL, S. A. — el Parlamento y el Gobierno: bloques, sufragio, títulos, rasgos del presidente y los temas de la audiencia semanal */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D;
const PA = (D.PARL = {});

PA.N = 100;          // escaños del hemiciclo
PA.MAYORIA = 51;     // mayoría absoluta

/* ── bloques: de izquierda a derecha ── */
PA.ORDEN = ['rep','progreso','reforma','orden','nacion','reaccion'];
PA.EJE   = {rep:-3, progreso:-2, reforma:-1, orden:1, nacion:1.7, reaccion:2.6};
PA.COL   = {rep:'#D4568F', progreso:'#D9534F', reforma:'#E8B64C', orden:'#4F86C6', nacion:'#3FA7A0', reaccion:'#8F6BC4'};
PA.nom   = (k,y)=> k==='rep' ? 'Republicanos' : D.EP.nomGob(k,y);
PA.disp  = (k,y)=> k==='rep' ? y>=1840 : (y>=D.EP.GOB[k].desde && y<=D.EP.GOB[k].hasta);
PA.gobiernan = k=> k!=='rep';

/* ── sufragio según la época (pob = % de la población con voto) ── */
PA.SUF = [
  [1815,{n:'Voto censitario',     pob:1.5, corto:'sólo votan los propietarios'}],
  [1848,{n:'Censo ampliado',      pob:5,   corto:'votan los propietarios y las profesiones liberales'}],
  [1890,{n:'Sufragio masculino',  pob:22,  corto:'votan todos los varones'}],
  [1920,{n:'Sufragio universal',  pob:60,  corto:'votan hombres y mujeres'}],
  [1945,{n:'Sufragio universal',  pob:72,  corto:'vota toda la población adulta'}]
];
PA.sufragio = y=> U.paso(PA.SUF,y);
/* sistema electoral: cuánto premia al más votado (exponente sobre el reparto de votos) */
PA.SIST = [[1815,1.5],[1900,1.3],[1945,1.1],[1975,1.0]];

/* ── el jefe del gobierno y la cámara, según el escenario y la época ── */
PA.TIT = {
  continental:[[1815,{m:'Presidente del Consejo de Ministros',f:'Presidenta del Consejo de Ministros',cm:'presidente del Consejo',cf:'presidenta del Consejo'}],
               [1978,{m:'Presidente del Gobierno',f:'Presidenta del Gobierno',cm:'presidente del Gobierno',cf:'presidenta del Gobierno'}]],
  atlantico:  [[1815,{m:'Primer ministro',f:'Primera ministra',cm:'primer ministro',cf:'primera ministra'}]],
  alpino:     [[1815,{m:'Canciller',f:'Canciller',cm:'canciller',cf:'canciller'}]]
};
PA.CAM = {
  continental:[[1815,{n:'las Cortes',del:'de las Cortes',al:'a las Cortes',gen:'f'}]],
  atlantico:  [[1815,{n:'el Parlamento',del:'del Parlamento',al:'al Parlamento',gen:'m'}]],
  alpino:     [[1815,{n:'la Dieta',del:'de la Dieta',al:'a la Dieta',gen:'f'}],[1919,{n:'el Consejo Nacional',del:'del Consejo Nacional',al:'al Consejo Nacional',gen:'m'}]]
};
PA.titulo = (esc,y)=> U.paso(PA.TIT[esc]||PA.TIT.continental,y);
PA.camara = (esc,y)=> U.paso(PA.CAM[esc]||PA.CAM.continental,y);

/* la cámara según el régimen: la Carta crea una cámara consultiva de notables */
PA.CARACTER = [null,
  'Una cámara de notables que aconseja. Las leyes las firma la Corona.',
  'Un parlamento que vota el presupuesto. Los ministros los nombra el rey, pero deben contar con la mayoría.',
  'El gobierno nace del parlamento y responde ante él. La Corona encarga, pero no impone.',
  'El parlamento manda y la Corona representa. El rey no nombra: registra.'
];

/* ── rasgos del jefe del gobierno ──
   cons / anim / adv: cuánto acepta ser aconsejado, animado o advertido · cap: capacidad · ec / co: efecto anual en economía y corrupción
   estab: estabilidad de su gobierno · P: efecto en la Plaza · leak: probabilidad de que cuente la audiencia a la prensa · gain: eficacia de lo que acepta */
PA.RASGOS = {
  estadista:  {nom:'estadista',   b:1, d:'Piensa a diez años y sabe escuchar a quien sabe más.',     cons:+.12, anim:+.05, adv:+.10, cap:+14, estab:+6},
  tecnico:    {nom:'tecnócrata',  b:1, d:'Cifras, informes y poca simpatía.',                         cons:+.04, anim:+.04, adv:+.06, cap:+10, ec:+.25, P:-1},
  carismatico:{nom:'carismático', b:1, d:'Domina el hemiciclo y las portadas.',                       cons:-.05, anim:+.04, adv:-.06, P:+2, estab:+8},
  prudente:   {nom:'prudente',    b:1, d:'No dice sí ni no hasta tener tres informes.',               cons:+.06, anim:-.08, adv:+.14, estab:+4},
  honesto:    {nom:'honesto',     b:1, d:'Devuelve los regalos y lo cuenta en voz baja.',             cons:+.02, anim:+.02, adv:+.04, co:-.6, P:+1},
  ambicioso:  {nom:'ambicioso',   b:0, d:'Ya piensa en el puesto de después.',                         cons:-.04, anim:+.10, adv:-.14, estab:+2},
  servil:     {nom:'servil',      b:0, d:'Todo le parece bien a Su Majestad… y luego hace lo que quiere.', cons:+.20, anim:+.20, adv:+.14, cap:-12, gain:.6},
  corrupto:   {nom:'corrupto',    b:0, d:'Los contratos le caen en el bolsillo.',                      co:+.9, cap:-4},
  ideologo:   {nom:'ideólogo',    b:0, d:'Tiene un programa, un libro y pocas ganas de cambiar ambos.', cons:-.10, anim:+.02, adv:-.10, estab:-2},
  intrigante: {nom:'intrigante',  b:0, d:'Lo hablado en palacio acaba, tarde o temprano, en la prensa.', leak:.20, cap:+2}
};
PA.BUENOS = ['estadista','tecnico','carismatico','prudente','honesto'];
PA.MALOS  = ['ambicioso','servil','corrupto','ideologo','intrigante'];

/* ── los tres derechos de Bagehot ── */
PA.POSTURAS = {
  aconsejar:{nom:'Aconsejar', ic:'sobre',  lema:'El derecho a ser consultado', d:'Dar una opinión sin presionar: lo que más escucha un gobierno.', base:.64, k:'cons', conf:{ok:+3,ko:-3}},
  animar:   {nom:'Animar',    ic:'estrella',lema:'El derecho a animar',        d:'Empujar al gobierno hacia un camino. Si no va, se nota.',         base:.50, k:'anim', conf:{ok:+3,ko:-3}},
  advertir: {nom:'Advertir',  ic:'candado', lema:'El derecho a advertir',      d:'Frenar un error a tiempo. Hay presidentes a los que no les gusta.', base:.52, k:'adv',  conf:{ok:+3,ko:-6}}
};

PA.KO = {
  aconsejar:[
    '«Tomo nota, Majestad», dice {pmT}. La carpeta no se abre. Se cierra con mucha amabilidad.',
    '{pmT} escucha con atención y promete estudiarlo. En los archivos esa promesa tiene un nombre: «vía muerta».',
    'La opinión de la Corona se agradece, se anota y se guarda donde se guardan las opiniones de la Corona.'
  ],
  animar:[
    '{pmT} sonríe, asiente… y habla de otra cosa. El Gobierno tiene «otras prioridades».',
    '«Una idea excelente, Majestad. Para otra legislatura». La audiencia termina diez minutos antes.',
    'El presidente no está en contra. Sencillamente no está a favor, que en política es una forma más lenta de estar en contra.'
  ],
  advertir:[
    '{pmT} se pone rígido: «Con todos mis respetos, Majestad, el Gobierno responde de sus actos». La temperatura de la sala baja varios grados.',
    '«Su Majestad reina; el Gobierno gobierna». La frase es correcta, está bien dicha y se recordará.',
    'El presidente escucha la advertencia con la cara de quien oye una factura. Se despide con una reverencia muy exacta.'
  ],
  escuchar:[
    'La audiencia se alarga: {pmT} habla de las comisiones, de los suyos y de las ganas que tiene de descansar. Se despide más tranquilo de lo que llegó.',
    'Sin temas ni carpetas. Dos tazas de té y una hora de confidencias de pasillo. Al salir, {pmT} ya considera a la Corona un confidente.'
  ]
};
PA.INTROS = [
  'Los jueves, a las seis, {pmT} cruza el patio de palacio con una carpeta bajo el brazo. Nadie sabe qué se dice en esa hora; todos fingen saberlo.',
  'Es la audiencia semanal: un té, una carpeta y los tres derechos que el soberano conserva incluso cuando no manda. Elige tu tema.',
  '{pmT} espera en la antesala con la puntualidad de quien sabe que el tiempo del rey cuesta más que el suyo.',
  'Cada semana, la misma sala y la misma silla. Lo que cambia es lo que se dice… y lo que se calla.'
];

/* ── los temas de la audiencia: contexto, relevancia y, para cada derecho, la propuesta ──
   izq: dirección política de la propuesta (−1 izquierda, 0 centro, +1 derecha) · dial: política que mueve si el gobierno la acepta */
const ing = E=> Math.max(.5, E.rei.ing||1);
const val = (k,E)=> (D.EP.POL[k].vals[E.prog[k]]||'').toLowerCase();
PA.TEMAS = [
  {k:'hacienda', nom:'Hacienda y presupuesto', ic:'bolsa', dial:'impuestos',
   ctx:E=>{ const b=(E.rei.bal||0)/ing(E), r=E.rei.de/ing(E); return (b<0?'Déficit del '+Math.round(-b*100)+' % de los ingresos':'Superávit del '+Math.round(b*100)+' %')+' · deuda de '+U.fmt(r,1)+' años de ingresos'; },
   sal:E=>{ const b=(E.rei.bal||0)/ing(E), r=E.rei.de/ing(E); return .2+Math.max(0,-b*5)+Math.max(0,(r-2)*.25); },
   op:{
    aconsejar:{t:'Aconsejar prudencia: un presupuesto equilibrado y sin sorpresas.', izq:0, e:{B:+2,L:+1}, ok:'El ministro de Hacienda anota algo en una libreta. Esta vez, sin sonreír por cortesía.'},
    animar:   {t:'Animar una reforma fiscal que reparta mejor la carga.', izq:-1, dial:{k:'impuestos',d:+1}, e:{P:+1,L:+1,B:-1}, ok:'El Gobierno presenta una reforma fiscal con un nombre largo y un efecto inmediato en todas las nóminas.'},
    advertir: {t:'Advertir del coste político de subir los impuestos.', izq:+1, dial:{k:'impuestos',d:-1}, e:{B:+2,P:+1,pr:-1}, ok:'Los impuestos se congelan y el ministro de Hacienda recorta, por fin, en sus partidas favoritas.'}
   }},
  {k:'ejercito', nom:'El ejército', ic:'espada', dial:'ejercito',
   ctx:E=> E.rei.gu>0 ? 'Hay una guerra en curso' : 'Ejército '+val('ejercito',E)+((E.rei.ac||0)>60?', con las soldadas atrasadas':''),
   sal:E=> .22+(E.rei.gu>0?.7:0)+((E.rei.ac||0)>60?.3:0),
   op:{
    aconsejar:{t:'Aconsejar una reforma militar: menos generales y más instrucción.', izq:0, e:{S:+1,B:+1}, ok:'El Estado Mayor se resigna a perder tres despachos y una banda de música.'},
    animar:   {t:'Animar a reforzar el ejército: reclutas, cuarteles y presupuesto.', izq:+1, dial:{k:'ejercito',d:+1}, e:{S:+3,P:-1}, ok:'El presupuesto de Defensa crece. Los desfiles, también.'},
    advertir: {t:'Advertir de que un ejército caro acaba siendo un ejército político.', izq:-1, dial:{k:'ejercito',d:-1}, e:{S:-2,P:+1,B:+1}, ok:'Se recortan plazas, se jubilan generales y se cierra un cuartel que sólo servía para quejarse.'}
   }},
  {k:'iglesia', nom:'La Iglesia y el Estado', ic:'altar', dial:'iglesia',
   ctx:E=>'Política religiosa: '+val('iglesia',E),
   sal:E=> .22+.25*(1-D.EP.lai(E.anio))+(E.prog.iglesia===2?.1:0),
   op:{
    aconsejar:{t:'Aconsejar un entendimiento con la Iglesia que evite batallas inútiles.', izq:0, e:{A:+1,L:+1}, ok:'Un nuncio y un ministro se reúnen en una sala sin ventanas. Salen sin declaraciones y sin heridos.'},
    animar:   {t:'Animar a favorecer a la Iglesia: escuelas, capellanías y concordato.', izq:+1, dial:{k:'iglesia',d:+1}, e:{A:+3,L:-1,P:-1}, ok:'El Gobierno concede escuelas y exenciones. Los obispos lo celebran con un Te Deum largo.'},
    advertir: {t:'Advertir contra el clericalismo: las leyes civiles, para todos.', izq:-1, dial:{k:'iglesia',d:-1}, e:{A:-3,L:+2,P:+1}, ok:'El Gobierno aprueba una ley civil sin consultar al nuncio. Un obispo se retira a su diócesis a rezar por todos.'}
   }},
  {k:'prensa', nom:'La prensa', ic:'pluma', dial:'prensa',
   ctx:E=>'Prensa: '+val('prensa',E)+(E.rei.es>35?' · escándalos en portada':''),
   sal:E=> .2+E.rei.es/110+(E.prog.prensa===0?.12:0),
   op:{
    aconsejar:{t:'Aconsejar paciencia con los periódicos: contestar sin censurar.', izq:0, e:{L:+1,P:+1}, ok:'El Gobierno aprende a desmentir con datos. El gesto sorprende a todos, empezando por los periodistas.'},
    animar:   {t:'Animar a una ley de prensa más liberal.', izq:-1, dial:{k:'prensa',d:+1}, e:{L:+2,P:+2,es:+3}, ok:'Cae la censura previa. A la semana siguiente, los periódicos descubren seis escándalos que llevaban tiempo guardados.'},
    advertir: {t:'Advertir de lo que puede una prensa sin freno.', izq:+1, dial:{k:'prensa',d:-1}, e:{A:+1,S:+1,L:-2,P:-1}, ok:'Se endurece el control de impresos. Los periódicos más audaces publican, de pronto, mucha poesía.'}
   }},
  {k:'exterior', nom:'Política exterior', ic:'tierra', dial:'exterior',
   ctx:E=>'Política exterior: '+val('exterior',E)+(E.rei.gu>0?' · en guerra':''),
   sal:E=> .22+(E.rei.gu>0?.5:0)+D.EP.rev(E.anio)*.3,
   op:{
    aconsejar:{t:'Aconsejar una diplomacia discreta: amigos sin compromisos.', izq:0, e:{pt:+2}, ok:'Embajadas y cancillerías toman nota: el reino empieza a ser previsible, que es un elogio entre diplomáticos.'},
    animar:   {t:'Animar a una política exterior ambiciosa: prestigio, aliados y colonias.', izq:+1, dial:{k:'exterior',d:+1}, e:{S:+2,pt:+3,pr:+1}, ok:'El reino habla alto en conferencias donde antes callaba. Los generales sueñan con mapas.'},
    advertir: {t:'Advertir contra aventuras exteriores que no podemos pagar.', izq:-1, dial:{k:'exterior',d:-1}, e:{S:-1,B:+2,pr:-1}, ok:'El Gobierno renuncia a una expedición. La Bolsa suspira de alivio; el Estado Mayor, de lo contrario.'}
   }},
  {k:'fomento', nom:'Economía y obras', ic:'tren',
   ctx:E=>'Economía '+(E.rei.ec>=60?'en auge':E.rei.ec>=45?'estable':'en apuros')+' · progreso '+Math.round(E.rei.pg),
   sal:E=> .25+(E.rei.ec<45?.45:0)+(E.rei.pg<35?.15:0),
   op:{
    aconsejar:{t:'Aconsejar inversiones sensatas, empezando por lo que más rinde.', izq:0, e:{ec:+2,B:+1}, ok:'El Gobierno prioriza tres obras y abandona una cuarta que sólo servía para inaugurarla.'},
    animar:   {t:'Animar un gran plan de obras y modernización del país.', izq:-1, e:{ec:+3,pg:+3,B:+1,te:-.25}, ok:'Se aprueba un plan de caminos, escuelas y puertos. El Tesoro sufre; el paisaje, no.'},
    advertir: {t:'Advertir contra las burbujas y los negocios de amigos.', izq:+1, e:{B:+1,co:-3,es:-2}, ok:'El Gobierno revisa tres adjudicaciones que olían mal. Dos se anulan. La tercera era de un primo, y se disculpa.'}
   }},
  {k:'social', nom:'La cuestión social', ic:'plaza',
   ctx:E=>'Presión social '+(E.rei.pr>=60?'alta':E.rei.pr>=40?'moderada':'baja')+' · Plaza en '+Math.round(E.pil.P),
   sal:E=> .18+E.rei.pr/100+(E.pil.P<45?.25:0),
   op:{
    aconsejar:{t:'Aconsejar diálogo con los obreros antes de que sea tarde.', izq:0, e:{P:+1,pr:-2}, ok:'Una comisión de patronos y obreros se sienta, por primera vez, a la misma mesa. Se sientan lejos, pero se sientan.'},
    animar:   {t:'Animar a leyes sociales: jornada, accidentes y escuelas.', izq:-1, e:{P:+3,pr:-3,B:-2,A:-1}, ok:'Se aprueba una ley que los industriales llaman «ruinosa» y los obreros «tímida». Es, probablemente, la medida justa.'},
    advertir: {t:'Advertir de que la agitación exige mano firme, no concesiones.', izq:+1, e:{S:+1,B:+2,P:-3,pr:+2}, ok:'El Gobierno endurece el orden público. Las calles se calman… en apariencia.'}
   }},
  {k:'moral', nom:'La corrupción y el escándalo', ic:'ley',
   ctx:E=>'Corrupción '+(E.rei.co>=60?'extendida':E.rei.co>=35?'visible':'contenida')+' · escándalo en '+Math.round(E.rei.es),
   sal:E=> .12+E.rei.co/65+E.rei.es/85,
   op:{
    aconsejar:{t:'Aconsejar discreción: hay asuntos que conviene arreglar en privado.', izq:0, e:{es:-2,co:-1}, ok:'Tres nombres desaparecen de las listas de contratistas. El asunto no llega a los periódicos.'},
    animar:   {t:'Animar una investigación limpia y pública de la corrupción.', izq:-1, e:{co:-5,es:+3,L:+2}, ok:'Se abre una comisión de investigación. El primer día, el escándalo crece. El tercer día, la corrupción empieza a menguar.'},
    advertir: {t:'Advertir al presidente de que sus propios amigos le están perjudicando.', izq:0, e:{co:-3,es:-3,L:+1}, ok:'Un par de amigos del presidente dimiten «por motivos personales». La Corona no sale en la noticia, que es lo mejor.'}
   }},
  {k:'corona', nom:'La Casa y la lista civil', ic:'corona',
   ctx:E=>'Lista civil '+U.M(E.casa.lista)+' · caja de la Casa '+U.M(E.casa.caja),
   sal:E=> .25+(E.casa.caja<.5*D.EP.tam(E.anio)?.4:0),
   op:{
    aconsejar:{t:'Pedir que la lista civil se revise con realismo.', izq:0, e:{cx:+.3,P:-1}, ok:'El ministro de Hacienda «ajusta» una partida. La Casa respira; los periódicos de oposición, por una vez, no se enteran.'},
    animar:   {t:'Pedir un aumento de la lista civil.', izq:+1, e:{cx:+.8,P:-2,L:-1}, ok:'El Parlamento aprueba el aumento sin debate. Alguien filtra la cifra al día siguiente.'},
    advertir: {t:'Ofrecer renunciar a parte de la lista civil como gesto de ejemplaridad.', izq:-1, e:{cx:-.4,P:+3,B:+1}, ok:'La Corona renuncia a una parte de su asignación en un año de apreturas. Los editoriales hablan de «ejemplaridad». La administradora, de otra cosa.'}
   }},
  {k:'parlamento', nom:'El Parlamento y los partidos', ic:'urna',
   ctx:E=> E.parl ? 'Estabilidad del gobierno: '+Math.round(E.parl.estab||0)+' · mayoría de '+Math.round(E.parl.gobEsc||0)+' escaños' : '',
   sal:E=> .22+(E.parl&&E.parl.estab<45?.45:0)+((E.parl&&E.parl.esc&&E.parl.esc.rep>20)?.25:0),
   op:{
    aconsejar:{t:'Aconsejar al presidente que cuide a su mayoría: más diálogo y menos decretos.', izq:0, e:{L:+2}, est:+8, ok:'{pmT} reúne a los suyos y escucha, por primera vez en meses, sin mirar el reloj. La mayoría respira.'},
    animar:   {t:'Animar a pactar con la oposición una reforma de fondo.', izq:-1, e:{L:+2,P:+1,pr:-2}, est:-3, ok:'Gobierno y oposición firman un pacto sobre un asunto grave. Los de siempre lo llaman «traición»; el resto, «un milagro».'},
    advertir: {t:'Advertir de que forzar la mayoría en el Parlamento sale caro.', izq:+1, e:{L:+1,pr:-1}, est:+4, ok:'El Gobierno retira un decreto polémico. La oposición lo celebra como una victoria y la prensa lo atribuye a «presiones».'}
   }}
];
PA.TEMA = {}; PA.TEMAS.forEach(t=>{ PA.TEMA[t.k]=t; });

/* ── discurso de apertura de la legislatura: el tono ── */
PA.DISCURSOS = [
  {k:'inst',  t:'Un discurso institucional: constitución, concordia y servicio.',  e:{L:+2,P:+1}, afin:['orden','reforma'], x:'Las frases son sobrias y los aplausos, medidos. Los diputados lo llaman «correcto»; los periódicos, «largo».'},
  {k:'soc',   t:'Un discurso social: pobreza, trabajo y escuelas.',                e:{P:+3,B:-1,L:+1}, afin:['progreso','reforma'], x:'Por primera vez en años, los bancos de la izquierda aplauden de pie. Los de la derecha miran los techos.'},
  {k:'trad',  t:'Un discurso tradicional: familia, fe y patria.',                  e:{A:+3,S:+1,P:-1}, afin:['reaccion','orden','nacion'], x:'El discurso tiene eco en el campo y en la sacristía. En la ciudad nadie lo cita.'},
  {k:'prog',  t:'Un discurso de reformas: modernización, ciencia y obras.',        e:{L:+2,B:+1,A:-1,P:+1}, afin:['reforma','progreso'], x:'El Gobierno recibe un guion con muchas promesas. El Tesoro lo recibirá, más tarde, como una factura.'}
];

/* ── nombres de la tabla de resultados electorales ── */
PA.noche = [
  'La noche electoral se alarga hasta el amanecer.',
  'Los escrutinios llegan con retraso y sin sorpresas… o con muchas.',
  'La participación se convierte en la primera noticia.',
  'Los líderes salen a los balcones antes de que acabe el recuento.'
];
})();
