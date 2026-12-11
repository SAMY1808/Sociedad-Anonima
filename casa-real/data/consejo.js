/* CASA REAL, S. A. — el Consejo de Ministros: las carteras de cada época, las propuestas del Consejo, sus sucesos y sus audiencias */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, CN=S.Consejo;
const ev=D.ev, acc=D.acc;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const toca=(E,k,f)=>{ const v=CN.dato(E,k); if(v) f(v); };
const lea=(E,k,d)=>toca(E,k,v=>{ v.lea=cl(v.lea+d,3,98); });
const amb=(E,k,d)=>toca(E,k,v=>{ v.amb=cl(v.amb+d,3,98); });
const hon=(E,k,d)=>toca(E,k,v=>{ v.hon=cl(v.hon+d,3,98); });
const pmDe=(E,d,est)=>{ const pm=E.parl&&E.parl.pm; if(!pm) return; pm.conf=cl(pm.conf+d,0,100); if(est) E.parl.estab=cl((E.parl.estab||50)+est,0,100); };

/* ═════════ cómo se llama el Consejo en cada escenario ═════════ */
D.CONSEJO = {
  continental:{ n:'el Consejo de Ministros', del:'del Consejo de Ministros', al:'al Consejo de Ministros', min:'ministro', mina:'ministra', mins:'los ministros' },
  atlantico:  { n:'el Gabinete',             del:'del Gabinete',             al:'al Gabinete',             min:'ministro', mina:'ministra', mins:'los ministros' },
  alpino:     { n:'el Consejo Federal',      del:'del Consejo Federal',      al:'al Consejo Federal',      min:'consejero federal', mina:'consejera federal', mins:'los consejeros federales' }
};

/* apellidos de ministros (se suman a los de D.APELLIDOS para que no se repitan en un mismo gabinete) */
D.APE2 = ['Abarca','Alcántara','Arriaga','Balmaseda','Bustamante','Carvajal','Castañeda','Covarrubias','Dávila','Elorza','Espinosa','Figueroa',
  'Galván','Gamboa','Guardiola','Haro','Ibarra','Laguna','Lizárraga','Maldonado','Mondragón','Obregón','Olazábal','Palacios','Pedraza','Quesada',
  'Rebolledo','Roldán','Soriano','Tejada','Toledano','Ugarte','Valdés','Valverde','Vergara','Villalba','Yáñez','Zaldívar','Aranda','Barrientos',
  'Cárdenas','Dueñas','Egaña','Fajardo','Gallardo','Henares','Ledesma','Mansilla','Núñez','Ocampo','Peralta','Quijano','Rosales','Salcedo','Tapia',
  'Uribe','Varela','Altmann','Brenner','Dietrich','Eberhardt','Faber','Gruber','Hofmann','Lindner','Reinhardt','Sauer','Vogel','Weiss','Bellini',
  'Conti','Donati','Ferrante','Galli','Marchetti','Pellegrini','Ricci','Sorrentino','Valenti','Baudin','Chevalier','Fournier','Girard','Marchand','Vasseur'];

/* ═════════ LAS CARTERAS ═════════
   k · ic · pil (el socio a quien da o quita confianza) · n (nombre por época) · desde/hasta · gasta (disputa el presupuesto)
   ef(E,q): lo que su gestión mueve en el Estado cada año (q de −1 a +1 según su talento) · mueve: rótulo para la ficha */
D.CART = [
  { k:'exterior',    ic:'bandera',  pil:null, desde:1815, n:[[1815,'Estado'],[1900,'Asuntos Exteriores']],
    d:'Las embajadas, los tratados y la cara del reino ante las demás cortes.', mueve:'Prestigio',
    ef:(E,q)=>{ E.rei.pt=cl(E.rei.pt+q*.5,0,100); } },
  { k:'guerra',      ic:'espada',   pil:'S',  desde:1815, gasta:true, n:[[1815,'Guerra'],[1946,'Defensa']],
    d:'El ejército, las guarniciones y el Estado Mayor.', mueve:'Ejército',
    ef:(E,q)=>{ E.rei.ej=cl(E.rei.ej+q*.7,5,100); } },
  { k:'marina',      ic:'barco',    pil:'S',  desde:1815, hasta:1938, noEsc:['alpino'], gasta:true, n:[[1815,'Marina']],
    d:'La escuadra, los arsenales y los puertos.', mueve:'Prestigio naval',
    ef:(E,q)=>{ E.rei.pt=cl(E.rei.pt+q*.25,0,100); } },
  { k:'hacienda',    ic:'moneda',   pil:'B',  desde:1815, n:[[1815,'Hacienda'],[1980,'Economía y Hacienda']],
    d:'Las cuentas del reino: impuestos, deuda y presupuesto.', mueve:'Tesoro',
    ef:(E,q)=>{ E.rei.te+=q*.03*Math.max(.5,E.rei.ing||S.Reino.base(E)); } },
  { k:'gobernacion', ic:'llave',    pil:'P',  desde:1815, gasta:true, n:[[1815,'Gobernación'],[1950,'Interior']],
    d:'La policía, los gobernadores y el orden público.', mueve:'Presión social',
    ef:(E,q)=>{ E.rei.pr=cl(E.rei.pr-q*.6,0,100); } },
  { k:'justicia',    ic:'ley',      pil:'L',  desde:1815, n:[[1815,'Justicia']],
    d:'Los tribunales, los códigos y las prisiones.', mueve:'Corrupción',
    ef:(E,q)=>{ E.rei.co=cl(E.rei.co-q*.6,0,100); } },
  { k:'culto',       ic:'altar',    pil:'A',  desde:1815, hasta:1978, n:[[1815,'Asuntos Eclesiásticos']],
    d:'Las relaciones con la Iglesia, las diócesis y los cultos.', mueve:'Relación con la Iglesia', ef:null },
  { k:'fomento',     ic:'tren',     pil:'B',  desde:1832, gasta:true, n:[[1832,'Fomento'],[1930,'Obras Públicas'],[1990,'Fomento']],
    d:'Los caminos, los puertos, los ferrocarriles y el comercio.', mueve:'Economía y progreso',
    ef:(E,q)=>{ E.rei.ec=cl(E.rei.ec+q*.9,5,100); if(q>0) E.rei.pg=cl(E.rei.pg+q*.12,0,100); } },
  { k:'educacion',   ic:'libro',    pil:'P',  desde:1880, gasta:true, n:[[1880,'Instrucción Pública'],[1945,'Educación'],[1980,'Educación y Ciencia']],
    d:'Las escuelas, las universidades y la ciencia.', mueve:'Progreso',
    ef:(E,q)=>{ if(q>0) E.rei.pg=cl(E.rei.pg+q*.12,0,100); E.rei.af=cl(E.rei.af+q*.05,0,40); } },
  { k:'trabajo',     ic:'plaza',    pil:'P',  desde:1910, gasta:true, n:[[1910,'Trabajo'],[1980,'Trabajo y Seguridad Social']],
    d:'Los obreros, los patronos y los seguros sociales.', mueve:'Paz social',
    ef:(E,q)=>{ E.rei.pr=cl(E.rei.pr-q*.5,0,100); } },
  { k:'sanidad',     ic:'hospital', pil:'P',  desde:1935, gasta:true, n:[[1935,'Sanidad']],
    d:'Los hospitales, las vacunas y la salud pública.', mueve:'Afecto popular',
    ef:(E,q)=>{ E.rei.af=cl(E.rei.af+q*.12,0,40); } },
  { k:'cultura',     ic:'pluma',    pil:null, desde:1975, n:[[1975,'Cultura']],
    d:'Los museos, los archivos y el patrimonio.', mueve:'Prestigio',
    ef:(E,q)=>{ E.rei.pt=cl(E.rei.pt+q*.2,0,100); } },
  { k:'colonias',    ic:'mapa',     pil:'B',  desde:1815, hasta:1959, cond:E=>E.rei.col>1, n:[[1815,'Colonias']],
    d:'Los territorios de ultramar, sus gobernadores y sus aduanas.', mueve:'Colonias',
    ef:(E,q)=>{ E.rei.col=cl(E.rei.col+q*.3,0,100); } }
];
D.CARTID = {}; D.CART.forEach(c=>{ D.CARTID[c.k]=c; });

/* ═════════ EL COLOR DE CADA CARTERA EN LOS SUCESOS ═════════ */
const FL = {
  escandalo:{
    exterior:'unas cartas reservadas que han acabado, nadie sabe cómo, sobre la mesa de una embajada vecina.',
    guerra:'unos contratos de fusiles y uniformes que costaron el doble de lo que valían, con un proveedor que resulta ser primo suyo.',
    marina:'un astillero que cobró tres veces un casco que aún no ha tocado el agua.',
    hacienda:'una operación de deuda adjudicada a un banquero amigo, con una comisión que nadie sabe explicar.',
    gobernacion:'unos fondos reservados que han ido a parar a periódicos amigos, a un casino y a una dama.',
    justicia:'un sumario que se perdió convenientemente, otro que se aceleró con demasiado celo y un juez con dos casas.',
    culto:'la venta de unas dignidades eclesiásticas que no estaban en venta.',
    fomento:'una concesión de ferrocarril repartida entre cuñados, con un puente que nadie ha visto.',
    educacion:'unas cátedras otorgadas a quienes no las habían opositado y unas escuelas que sólo existen en el papel.',
    trabajo:'un fondo de seguros que se transformó, en tres ejercicios, en una villa en la costa.',
    sanidad:'un contrato de medicinas con un laboratorio que resulta ser una tienda de ultramarinos.',
    cultura:'una adquisición artística pagada con dinero público a un marchante que nunca había vendido nada.',
    colonias:'unas concesiones en ultramar otorgadas a la sociedad de un pariente.'
  },
  estrella:{
    exterior:{t:'un tratado que otras cancillerías llevaban diez años intentando', e:{pt:+2,B:+1}},
    guerra:{t:'una reorganización de las guarniciones que ahorra dinero y mejora la instrucción', e:{S:+2,ej:+2}},
    marina:{t:'la botadura de un buque que hace asomarse, por una vez, a los almirantes extranjeros', e:{pt:+2,S:+1}},
    hacienda:{t:'una operación de deuda a un tipo de interés que nadie esperaba conseguir', e:{B:+3,te:+.3}},
    gobernacion:{t:'tres años sin una sola huelga grave en la capital', e:{P:+1,pr:-3}},
    justicia:{t:'un proyecto de reforma judicial que ordena veinte años de leyes contradictorias', e:{L:+3,co:-2}},
    culto:{t:'un entendimiento con la mitra que pacifica las parroquias más díscolas', e:{A:+3,P:+1}},
    fomento:{t:'la inauguración de una línea que une dos provincias que se miraban de reojo', e:{ec:+2,pg:+2,B:+1}},
    educacion:{t:'un plan de escuelas que recorta el analfabetismo en una generación', e:{pg:+3,P:+1}},
    trabajo:{t:'un arbitraje que evita una huelga general a última hora', e:{P:+2,pr:-3}},
    sanidad:{t:'una campaña de vacunación que corta una epidemia antes de que llegue a la capital', e:{af:+3,P:+2}},
    cultura:{t:'una exposición que trae visitantes de media Europa', e:{pt:+3,P:+1}},
    colonias:{t:'un pacto con los notables de ultramar que calma las islas', e:{col:+4,B:+1}}
  },
  complot:{
    exterior:'cuenta con la simpatía de dos embajadores y con una correspondencia que no conviene que se lea.',
    guerra:'cuenta con el cariño de media oficialidad y con la ambición de la otra media.',
    marina:'cuenta con el almirantazgo y con una escuadra que no se mueve sin su orden.',
    hacienda:'cuenta con los banqueros, que le adoran, y con la llave del Tesoro, que le adora más.',
    gobernacion:'cuenta con la policía, que lo sabe todo, y con los gobernadores, que lo callan todo.',
    justicia:'cuenta con los jueces, que le deben el cargo, y con los fiscales, que le deben más.',
    culto:'cuenta con los obispos, que le deben la mitra, y con el nuncio, que le debe el silencio.',
    fomento:'cuenta con los contratistas, que le deben las concesiones, y con los periódicos, que le deben los anuncios.',
    educacion:'cuenta con los catedráticos y con una generación de estudiantes que repite sus discursos.',
    trabajo:'cuenta con los sindicatos y con un público que le aplaude más que a nadie.',
    sanidad:'cuenta con los médicos y con la gratitud de un país que enfermó menos con él.',
    cultura:'cuenta con los intelectuales, que le adoran, y con los periódicos, que le adoran más.',
    colonias:'cuenta con los notables de ultramar y con una red de intereses que cruza el océano.'
  }
};
const MOT = {
  cansancio:'{mn} lleva años en la cartera y dice estar «agotado»; el médico, curiosamente, no ha firmado nada.',
  desacuerdo:'{mn} presenta su dimisión por «discrepancias de fondo» con la línea del Gobierno, que es la forma educada de dar un portazo.',
  ambicion:'{mn} presenta su dimisión y deja caer que, con un puesto mejor, seguiría sirviendo a la Corona con idéntico entusiasmo.'
};

/* ═════════ LAS PROPUESTAS DEL CONSEJO ═════════
   Cada año la Corona oye tres. La que elige sale bien con probabilidad  base + .35·q  (q: talento del ministro, −1…+1).
   e: efectos seguros · costo: Tesoro · ok / ko: lo que ocurre si sale bien o mal · w: relevancia del año */
D.PROP = []; D.PROPID = {};
const prop = def=>{ D.PROP.push(def); D.PROPID[def.id]=def; return def; };
const ing = E=> Math.max(.5, E.rei.ing||S.Reino.base(E));

/* — Hacienda — */
prop({ id:'hac_ajuste', cart:'hacienda', base:.60,
  w:E=>1+Math.max(0,-(E.rei.bal||0)/ing(E)*8),
  t:'{Mv} propone un ajuste del gasto: congelar obras, recortar plantillas y pagar con retraso a quien mejor lo soporte.',
  ok:{e:{te:+.5,B:+3,P:-2}, x:'Las cuentas cuadran. La Plaza lo llama «austeridad» y no lo dice con cariño.'},
  ko:{e:{te:+.15,P:-4,pr:+3,es:+2}, x:'Los recortes se anuncian antes de calcularse. El ahorro es la mitad; la protesta, el doble.'} });
prop({ id:'hac_emprestito', cart:'hacienda', base:.58, e:{te:+.7,de:+.7},
  w:E=>1+(E.rei.te<.4*S.Reino.base(E)?1.2:0),
  t:'{Mv} propone un empréstito exterior, con las aduanas por garantía y una comisión que prefiere no detallar.',
  ok:{e:{B:+2,pt:+1}, x:'Los banqueros ponen el dinero a un tipo razonable y piden, a cambio, una cena con el soberano.'},
  ko:{e:{B:-3,pt:-1,de:+.2,es:+2}, x:'El préstamo llega caro y tarde. Los acreedores quedan encantados; el Tesoro, bastante menos.'} });
prop({ id:'hac_reforma', cart:'hacienda', base:.52, cond:E=>E.anio>=1840,
  t:'{Mv} propone una reforma fiscal: catastro, contribución directa y el fin de las exenciones de siempre.',
  ok:{e:{te:+.45,L:+2,P:+1,A:-2,B:-1}, x:'El nuevo reparto de la carga sale adelante. Los privilegiados descubren, de pronto, su amor por la patria.'},
  ko:{e:{te:+.1,es:+3,A:-2,B:-2}, x:'La reforma se aprueba a medias y se aplica a menos. Los privilegiados la entierran en comisiones.'} });

/* — Guerra y Marina — */
prop({ id:'gue_modernizar', cart:'guerra', base:.58, costo:{te:.30},
  w:E=>1+(E.rei.ej<45?1:0)+(E.rei.gu>0?1:0),
  t:'{Mv} propone modernizar el ejército: fusiles nuevos, escuelas de oficiales y un Estado Mayor que lea mapas.',
  ok:{e:{ej:+7,S:+3}, x:'Los cuarteles se renuevan y la instrucción mejora. Los viejos coroneles murmuran sobre «las modas».'},
  ko:{e:{ej:+2,S:+1,es:+2}, x:'Llegan los fusiles, pero no las municiones. En el desfile nadie lo nota; en la guerra, sí.'} });
prop({ id:'gue_reclutas', cart:'guerra', base:.55, cond:E=>E.anio<1990, e:{P:-2},
  t:'{Mv} propone una nueva ley de reclutamiento: más quintos, menos exenciones y un servicio que alcance a las familias acomodadas.',
  ok:{e:{ej:+6,S:+2}, x:'La ley sale adelante. Las madres de media nación la recordarán largo tiempo.'},
  ko:{e:{ej:+2,pr:+4,P:-2}, x:'El sorteo provoca motines en tres provincias. Los exentos pagan; los demás, no.'} });
prop({ id:'gue_ascensos', cart:'guerra', base:.65,
  w:E=>1+(E.pil.S<50?.9:0),
  t:'{Mv} propone una hornada de ascensos y condecoraciones para calmar a una oficialidad inquieta.',
  ok:{e:{S:+4,te:-.1}, x:'Las charreteras se multiplican y los sables se envainan. En el casino de oficiales se brinda por Su Majestad.'},
  ko:{e:{S:+1,es:+2}, x:'Los ascendidos no dan las gracias; los que se quedaron fuera, sí toman nota.'} });
prop({ id:'mar_flota', cart:'marina', base:.58, costo:{te:.35}, cond:E=>E.anio<1939,
  t:'{Mv} propone botar una escuadra nueva que proteja el comercio y dé a la bandera algo que mostrar.',
  ok:{e:{pt:+3,S:+1,B:+1,ej:+2}, x:'Se bota el primer buque con champán, himno y un discurso demasiado largo. Los ingleses, por una vez, miran.'},
  ko:{e:{pt:+1,es:+3}, x:'El astillero entrega con retraso y sobreprecio. El buque flota, que ya es algo.'} });

/* — Exterior — */
prop({ id:'ext_tratado', cart:'exterior', base:.58,
  t:'{Mv} propone un tratado de amistad y comercio con una potencia vecina.',
  ok:{e:{pt:+3,B:+2,rel:+4}, x:'El tratado se firma en un salón dorado, con tinta de varias plumas. Las aduanas lo notarán enseguida.'},
  ko:{e:{pt:-1,B:-1,es:+2,rel:-2}, x:'La potencia vecina interpreta una coma de otra manera. El tratado se firma y se discute a la vez.'} });
prop({ id:'ext_cumbre', cart:'exterior', base:.55, cond:E=>E.anio>=1850, costo:{cx:.12},
  t:'{Mv} propone una cumbre de soberanos para asentar alianzas y comprometer a quien convenga.',
  ok:{e:{pt:+4,rel:+5,S:+1}, x:'Los soberanos se abrazan en el andén y sus ministros, en privado, se desconfían con muchísima educación.'},
  ko:{e:{pt:-2,es:+2}, x:'La cumbre se salda con muchas fotografías y un malentendido memorable sobre el protocolo.'} });

/* — Gobernación — */
prop({ id:'gob_orden', cart:'gobernacion', base:.58, cond:E=>E.rei.pr>=30, e:{P:-2},
  w:E=>1+E.rei.pr/50,
  t:'{Mv} propone reforzar la policía y la guardia rural, con más plazas y mejores armas.',
  ok:{e:{pr:-6,S:+1}, x:'Las calles están más tranquilas. Quien salga de noche lo notará.'},
  ko:{e:{pr:-1,es:+3,P:-2}, x:'Los nuevos agentes se estrenan con una carga en la plaza equivocada. El orden público tiene ya nombres y apellidos.'} });
prop({ id:'gob_provincias', cart:'gobernacion', base:.55,
  t:'{Mv} propone reorganizar las provincias y los gobernadores para que el Estado llegue hasta el último pueblo.',
  ok:{e:{te:+.2,L:+2,pr:-2,pg:+1}, x:'Las provincias se redibujan con regla y escuadra. Los pueblos, que no se dejan dibujar, protestan.'},
  ko:{e:{es:+2,P:-1,co:+2}, x:'Los nuevos gobernadores llegan con maletas y parientes. La reforma se queda en un organigrama.'} });

/* — Justicia y Culto — */
prop({ id:'jus_codigo', cart:'justicia', base:.55, cond:E=>E.anio<=1960,
  t:'{Mv} propone un código civil y penal que ordene siglos de leyes contradictorias.',
  ok:{e:{L:+4,co:-2,A:-1}, x:'El código se aprueba en un volumen que pesa más que el Estado. Los abogados lo celebran; los pleitos, también.'},
  ko:{e:{L:+1,es:+1}, x:'El código llega con tres contradicciones y una errata que cambia el sentido de un artículo.'} });
prop({ id:'jus_causa', cart:'justicia', base:.52, cond:E=>E.rei.co>=30,
  w:E=>1+E.rei.co/45,
  t:'{Mv} propone abrir una causa general contra la corrupción administrativa, caiga quien caiga.',
  ok:{e:{co:-6,L:+3,es:+3}, x:'Caen tres directores generales y un primo de alguien importante. La prensa se pone a taquigrafiar.'},
  ko:{e:{co:-2,es:+5,L:-1}, x:'La causa se empantana. Los acusados prescriben, los testigos olvidan y el escándalo, no.'} });
prop({ id:'jus_garantias', cart:'justicia', base:.56, cond:E=>E.anio>=1850,
  t:'{Mv} propone una ley de garantías procesales y de jurado, con un habeas corpus bien redactado.',
  ok:{e:{L:+3,P:+2,S:-1}, x:'La ley limita lo que podía hacer un comisario con una noche libre. Los comisarios, claro, la critican.'},
  ko:{e:{L:+1,es:+2}, x:'La ley se aprueba con más excepciones que reglas. Los jurados absuelven por costumbre, y los jueces, por cansancio.'} });
prop({ id:'cul_concordato', cart:'culto', base:.58, cond:E=>E.anio<=1978,
  t:'{Mv} propone negociar un concordato con Roma: parroquias, escuelas y nombramiento de obispos.',
  ok:{e:{A:+5,L:-2}, x:'El concordato se firma. Roma obtiene las escuelas y el reino, una larga lista de obispos de su gusto.'},
  ko:{e:{A:+2,L:-2,es:+2}, x:'El nuncio acepta casi todo… menos lo único que importaba. El concordato queda en borrador.'} });
prop({ id:'cul_desamortizacion', cart:'culto', base:.50, cond:E=>E.anio>=1830 && E.anio<=1940,
  t:'{Mv} propone desamortizar parte de los bienes de la Iglesia y sacarlos a subasta.',
  ok:{e:{te:+.6,B:+3,A:-5,L:+1}, x:'Se subastan conventos y tierras de manos muertas. La Bolsa, que no es creyente, ofrece misas por el Tesoro.'},
  ko:{e:{te:+.2,A:-5,es:+3,pr:+2}, x:'La subasta la ganan cuatro familias que ya tenían tierras. La Iglesia protesta; el país, también.'} });

/* — Fomento, Educación, Trabajo, Sanidad, Cultura — */
prop({ id:'fom_ferrocarril', cart:'fomento', base:.58, costo:{te:.10}, cond:E=>E.anio>=1840 && E.anio<=1975,
  t:'{Mv} propone una ley de ferrocarriles con concesiones a compañías privadas.',
  ok:{e:{ec:+4,pg:+3,B:+3}, x:'Se tienden los primeros raíles. La locomotora se inaugura con bendición, discursos y un retraso razonable.'},
  ko:{e:{ec:+1,B:+1,co:+4,es:+3}, x:'Las concesiones se reparten entre cuñados. El tren llega, sí, pero con un largo rastro de comisiones.'} });
prop({ id:'fom_obras', cart:'fomento', base:.58, costo:{te:.30},
  w:E=>1+(E.rei.ec<48?.8:0),
  t:'{Mv} propone un plan de caminos, puertos y canales para unir el reino.',
  ok:{e:{ec:+3,pg:+2,af:+2}, x:'Se abren caminos donde sólo había mulas. Los alcaldes bautizan puentes con su apellido.'},
  ko:{e:{ec:+1,es:+2}, x:'Las obras avanzan al ritmo de las licencias. Se inaugura un puente… y, tres años después, su acceso.'} });
prop({ id:'fom_energia', cart:'fomento', base:.58, costo:{te:.30}, cond:E=>E.anio>=1900 && E.anio<=2000,
  t:'{Mv} propone un plan de electrificación y de redes de agua y saneamiento.',
  ok:{e:{ec:+3,pg:+4,af:+2}, x:'Los pueblos tienen, por fin, luz y agua corriente. Hay quien jura que se ve mejor la cara de la gente.'},
  ko:{e:{ec:+1,pg:+1,es:+2}, x:'La electrificación llega a la mitad de los pueblos que debía y a todas las casas de los concejales.'} });
prop({ id:'edu_escuelas', cart:'educacion', base:.58, costo:{te:.25},
  t:'{Mv} propone abrir escuelas primarias en cada pueblo, con maestros que cobren a su hora.',
  ok:{e:{pg:+4,P:+2,A:-1,af:+2}, x:'Se abren escuelas con pizarra, mapa y, en el mejor de los casos, maestro. El futuro empieza a leerse.'},
  ko:{e:{pg:+1,es:+1}, x:'Las escuelas se abren… y los maestros, sin cobrar, se van. Quedan los edificios y las inauguraciones.'} });
prop({ id:'edu_universidad', cart:'educacion', base:.55, costo:{te:.30}, cond:E=>E.anio>=1900,
  t:'{Mv} propone reformar la universidad y fundar centros de ciencia e investigación.',
  ok:{e:{pg:+4,L:+2,pt:+1}, x:'La universidad se airea y los laboratorios, por primera vez, tienen financiación. Un premio extranjero, algún día, lo agradecerá.'},
  ko:{e:{pg:+1,es:+3}, x:'La reforma universitaria provoca una huelga de catedráticos y un debate eterno sobre los planes de estudio.'} });
prop({ id:'tra_seguro', cart:'trabajo', base:.56, costo:{te:.30},
  t:'{Mv} propone un seguro de accidentes, enfermedad y jubilación para los trabajadores.',
  ok:{e:{P:+4,pr:-4,B:-2}, x:'Nace el seguro obrero. Los patronos auguran la ruina; los obreros, la dignidad. Ambos tienen su parte de razón.'},
  ko:{e:{P:+1,pr:-1,B:-1,es:+1}, x:'El seguro nace con fondos escasos y trámites eternos. Se cobra… a veces.'} });
prop({ id:'tra_arbitraje', cart:'trabajo', base:.58,
  w:E=>1+E.rei.pr/70,
  t:'{Mv} propone una ley de arbitraje en los conflictos laborales, con tribunales mixtos de patronos y obreros.',
  ok:{e:{pr:-4,P:+1,B:+1}, x:'Los tribunales mixtos evitan tres huelgas en su primer año. Patronos y obreros se saludan, aunque sea con la mano izquierda.'},
  ko:{e:{pr:+2,P:-1}, x:'El arbitraje es rechazado por ambos lados por motivos opuestos, lo que prueba, según el ministro, su equilibrio.'} });
prop({ id:'san_hospitales', cart:'sanidad', base:.58, costo:{te:.30},
  t:'{Mv} propone una red de hospitales y una campaña de vacunación en todo el reino.',
  ok:{e:{af:+3,P:+3,pg:+2}, x:'Se abren hospitales y se vacuna a los niños. Las enfermedades de siempre, por primera vez, pierden terreno.'},
  ko:{e:{af:+1,es:+2}, x:'La red de hospitales se queda en los planos y en tres inauguraciones. La campaña de vacunación, en cambio, funciona.'} });
prop({ id:'cul_museo', cart:'cultura', base:.60, costo:{te:.20},
  t:'{Mv} propone un gran museo nacional y un plan de patrimonio que recupere castillos, archivos y bibliotecas.',
  ok:{e:{pt:+3,P:+1,af:+1}, x:'El nuevo museo abre con colas y discursos. Es lo que el reino quería enseñar al mundo.'},
  ko:{e:{pt:+1,es:+2}, x:'El museo se inaugura con goteras y un cuadro colgado al revés.'} });

/* — Colonias — */
prop({ id:'col_reforma', cart:'colonias', base:.52, cond:E=>E.rei.col>2,
  t:'{Mv} propone una reforma colonial: más autonomía a las élites locales a cambio de lealtad.',
  ok:{e:{col:+5,pr:-1,pt:+1}, x:'Las élites locales se sienten escuchadas, que en política colonial es mucho. La lealtad, de momento, se mantiene.'},
  ko:{e:{col:-2,es:+3}, x:'Las autonomías se conceden demasiado tarde y se reclaman demasiado pronto.'} });
prop({ id:'col_refuerzo', cart:'colonias', base:.55, costo:{te:.30}, cond:E=>E.rei.col>2,
  t:'{Mv} propone enviar refuerzos y fortificar los puertos de ultramar.',
  ok:{e:{col:+4,S:+1,ej:+1}, x:'Los refuerzos llegan con la banda tocando. Los notables de ultramar toman nota de quién manda.'},
  ko:{e:{col:+1,es:+2}, x:'Los refuerzos llegan enfermos, tarde y con el uniforme de otra estación.'} });

/* ═════════ LAS AUDIENCIAS ═════════ */
const NOMK={A:'Altar',S:'Espada',B:'Bolsa',L:'Ley',P:'Plaza',te:'Tesoro',ej:'ejército',ec:'economía',pg:'progreso',pt:'prestigio',af:'afecto',co:'corrupción',pr:'presión social',es:'escándalo',col:'colonias',rel:'la protectora'};
const INV={co:1,pr:1,es:1};
/* lo que promete una propuesta, en símbolos: ▲ lo que mejora · ▼ lo que cuesta */
const pista = e=>{
  const b=[],m=[];
  Object.keys(e||{}).forEach(k=>{ if(!NOMK[k]) return; const v=e[k]; if(!v) return; ((INV[k]?v<0:v>0)?b:m).push({n:NOMK[k],a:Math.abs(v)}); });
  const f=(l)=>l.sort((x,y)=>y.a-x.a).slice(0,3).map(x=>x.n).join(', ');
  return (b.length?'▲ '+f(b):'')+(m.length?(b.length?' · ':'')+'▼ '+f(m):'');
};
const catP = p=> p>=.75?'muy probable': p>=.6?'probable': p>=.45?'incierto':'arriesgado';
/* escala los números de un efecto (los de las propuestas pesan según CN.PROP_OK / CN.PROP_KO) */
const escala = (e,f)=>{ if(!e) return e; const o={}; for(const k in e){ const v=e[k]; o[k]=(typeof v==='number' && k!=='m') ? Math.round(v*f*100)/100 : v; } return o; };

acc({ id:'cons_presidir', cat:'gob', ic:'ley', aud:1, cd:2, a:[1815,2026], rg:[0,2],
  vis:E=>E.fase==='reinando' && !!E.cons && CN.ks(E).length>0,
  nom:E=>'Presidir '+CN.lex(E).n,
  d:E=>'Los ministros llegan con sus carpetas y cada uno defiende la suya. Eliges una propuesta: la Corona la impulsa y su ministro responde con su talento. A los que no eliges, no se les olvida.'+(E.reg===2?' Es una monarquía constitucional: el presidente tolera la visita siempre que no se acostumbre.':''),
  cond:E=>CN.propuestas(E).length ? true : 'Hoy no hay propuestas sobre la mesa.',
  opciones:E=>{
    const props=CN.propuestas(E), T=D.EP.tam(E.anio);
    const out=props.map(p=>{
      const k=p.cart, v=CN.dato(E,k), q=CN.q(v);
      const pr=cl((p.base||.58)+.35*q,.1,.9);
      const ex={extra:CN.tokens(E,k)}, tpl=s=>S.Eventos.tpl(E,s,ex);
      const dis=(p.costo&&p.costo.te&&p.costo.te*T>E.rei.te+1e-9)?'El Tesoro no alcanza.':null;
      const okE=escala(p.ok.e,CN.PROP_OK), koE=escala(p.ko.e,CN.PROP_KO);
      const ps=pista(okE);
      return { k:p.id, dis, costo:p.costo||null, e:p.e||{},
        t:tpl(p.t)+' Salida «'+catP(pr)+'»'+(ps?' · '+ps:''),
        az:[
          {p:pr,   e:okE, x:tpl(p.ok.x), fx:E=>CN.tras(E,k,props,true)},
          {p:1-pr, e:koE, x:tpl(p.ko.x), fx:E=>CN.tras(E,k,props,false)}
        ],
        cr:null };
    });
    out.push({ k:'nada', t:'Escuchar los informes y levantar la sesión sin decidir nada.', e:{},
      x:'Los ministros se van con la sensación de haber sido escuchados, que es casi lo mismo que haber sido atendidos.',
      fx:E=>{ CN.ks(E).forEach(k=>lea(E,k,+1.5)); E.cons.n++; } });
    return out;
  } });

acc({ id:'cons_relevar', cat:'gob', ic:'pluma', aud:1, cd:0, a:[1815,2026], rg:[0,2],
  vis:E=>!!(E.cons && E.cons.sel && E.fase==='reinando'),
  nom:E=>{ const k=E.cons&&E.cons.sel; return k&&CN.dato(E,k) ? 'Relevar '+CN.cargo(E,k,CN.dato(E,k)).al+' '+CN.dato(E,k).n : 'Relevar a un ministro'; },
  d:E=>{ const k=E.cons&&E.cons.sel; if(!k||!CN.dato(E,k)) return ''; const v=CN.dato(E,k);
    return 'Cesar '+CN.cargo(E,k,v).al+' '+v.n+' (talento «'+CN.palTalento(v.cap).toLowerCase()+'», lealtad «'+CN.palLealtad(v.lea).toLowerCase()+'») y nombrar a uno de tres candidatos.'+
      (E.reg===2?' En una monarquía constitucional el presidente propone: imponerle un ministro le cuesta confianza y estabilidad.':' Un cese deja sombras; un relevo, lealtades nuevas.'); },
  cond:E=>(E.cons&&E.cons.sel&&CN.dato(E,E.cons.sel)) ? true : 'Elige a quién relevar desde la pestaña del Consejo.',
  opciones:E=>{
    const k=E.cons&&E.cons.sel; if(!k||!CN.dato(E,k)) return [];
    return CN.candidatos(E,k).map(c=>({ k:c.tag,
      t:c.nom+': '+c.v.pila+' '+c.v.n+', '+CN.edad(E,c.v)+' años · talento '+CN.palTalento(c.v.cap).toLowerCase()+' · '+CN.palLealtad(c.v.lea).toLowerCase()+(c.v.amb>=68?' · ambicioso':'')+(c.v.par?' · '+CN.partido(E,c.v).toLowerCase():''),
      e:{}, x:c.d, fx:E=>{ CN.relevar(E,k,c); } }));
  } });

/* ═════════ SUCESOS ═════════ */
ev({ id:'cons_escandalo', tit:'Un escándalo en el Gobierno', tipo:'gab', ic:'sobre', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{Mv} está en el centro de un escándalo: '+FL.escandalo[c.k]+' La prensa ya lo tiene y la oposición, también.',
  ops:(E,c)=>{
    const k=c.k, aut=CN.autoridad(E), pm=E.parl&&E.parl.pm;
    const pmOk=pm?cl(.38+.005*(pm.conf-50),.15,.7):.4;
    if(aut>=2) return [
      { t:'Exigir su cese inmediato.', v:null, e:{es:+2,L:+2}, x:'El decreto de cese se publica a primera hora. {mn} agradece «el honor de haber servido» y recoge sus papeles… los que quedan.',
        fx:E=>{ CN.escandalo(E); CN.cesar(E,k,'escándalo'); } },
      { t:'Defenderle y echar tierra sobre el asunto.', v:null, e:{cx:-.2}, az:[{p:.35,e:{es:+5,pr:+2,L:-2},x:'Se sabe todo, y se sabe además que se intentó tapar.'}],
        x:'Una llamada, un favor y una nota de prensa sobre «campañas de desprestigio».',
        fx:E=>{ CN.escandalo(E); toca(E,k,v=>{ v.lea=cl(v.lea+5,3,98); v.hon=cl(v.hon-3,3,98); v.amb=cl(v.amb+1,3,98); }); } },
      { t:'Abrir una investigación independiente.', v:'L', e:{es:+2,L:+1},
        az:[{p:.55,e:{co:-3,L:+2},x:'La investigación concluye que hubo irregularidades. {mn} dimite antes de que se lo pidan.',fx:E=>{ CN.cesar(E,k,'culpable'); }},
            {p:.45,e:{es:-2,L:+1},x:'La investigación lo exculpa, con reservas y una nota al pie muy larga.',fx:E=>{ hon(E,k,+6); lea(E,k,+3); }}],
        x:'Un magistrado de prestigio recibe el sumario y tres meses de plazo.', fx:E=>{ CN.escandalo(E); } }
    ];
    return [
      { t:'Sugerir al presidente que le cese.', v:null, e:{}, x:'La conversación es breve, cortés y poco concluyente.',
        az:[{p:pmOk,e:{L:+1},x:'{pmT} lo entiende, o lo aparenta. {mn} abandona el Gobierno «para atender asuntos familiares».',fx:E=>{ pmDe(E,-2); CN.cesar(E,k,'escándalo'); }},
            {p:1-pmOk,e:{es:+2},x:'{pmT} defiende a su ministro y sugiere que la Corona no se meta en lo que no le corresponde.',fx:E=>{ pmDe(E,-4); }}],
        fx:E=>{ CN.escandalo(E); } },
      { t:'No intervenir: es un asunto del Gobierno.', v:null, e:{es:+3}, x:'La Corona no ha visto nada. Esta vez la prensa, sorprendentemente, tampoco la mira a ella.',
        fx:E=>{ CN.escandalo(E); lea(E,k,-1); } }
    ];
  } });

ev({ id:'cons_dimision', tit:'Una dimisión en el Consejo', tipo:'gab', ic:'carta', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{Mv} ha pedido audiencia con una carta en el bolsillo. '+(MOT[c.mot]||MOT.cansancio)+' En la antesala ya se comenta quién le podría suceder.',
  ops:(E,c)=>{
    const k=c.k, v=CN.dato(E,k)||{lea:50,amb:50};
    const pStay=cl(.30+(v.lea-45)/110-(v.amb>=60?.10:0),.10,.80);
    const ops=CN.candidatos(E,k).map(cd=>({ t:'Aceptar y nombrar a '+cd.v.pila+' '+cd.v.n+' ('+cd.nom.toLowerCase()+', '+CN.edad(E,cd.v)+' años · talento '+CN.palTalento(cd.v.cap).toLowerCase()+' · '+CN.palLealtad(cd.v.lea).toLowerCase()+').',
      v:null, e:{}, x:'{mn} sale con una reverencia y el decreto de su sucesor sobre la mesa. '+cd.d, fx:E=>{ CN.relevar(E,k,cd,{libre:true}); } }));
    ops.push({ t:'Rogarle que reconsidere.', v:null, e:{},
      az:[{p:pStay,e:{es:-1},x:'Cede con un suspiro de hombre que cumple con su deber. La carta se queda en un cajón.',fx:E=>{ lea(E,k,+4); amb(E,k,-4); }},
          {p:1-pStay,e:{es:+2},x:'No hay manera: la dimisión es «irrevocable» y el relevo, inmediato.',fx:E=>{ CN.deja(E,k,'dimite'); }}],
      x:'Se le sirve un té y se le recuerda lo mucho que el reino le debe.' });
    return ops;
  } });

ev({ id:'cons_pugna', tit:'Pugna por el presupuesto', tipo:'gab', ic:'moneda', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{Mv} y {mv2} se disputan una partida del presupuesto: cada uno la quiere entera para lo suyo y los dos aseguran que «el reino no puede esperar». {Consejo} ha enmudecido y todas las miradas van hacia el soberano.',
  ops:(E,c)=>{
    const a=c.k, b=c.k2, da=CN.def(a), db=CN.def(b);
    const lado=(g,p,dg,dp,tk)=>{ const e={te:-.15}; if(dg.pil) e[dg.pil]=+2; if(dp.pil && dp.pil!==dg.pil) e[dp.pil]=-1.5;
      return { t:'Dar la partida {'+tk+'}.', v:null, e, x:'La decisión se comunica por escrito y con todas las cortesías. El que pierde la lee tres veces.', fx:E=>{ lea(E,g,+7); lea(E,p,-9); amb(E,p,+3); } }; };
    return [
      lado(a,b,da,db,'alM'), lado(b,a,db,da,'alM2'),
      { t:'Repartirla a medias y que se arreglen entre ellos.', v:null, e:{te:-.2},
        az:[{p:.5,e:{},x:'Ambos salen descontentos, pero civilizados: el equilibrio de los presupuestos bien hechos.',fx:E=>{ lea(E,a,+1); lea(E,b,+1); }},
            {p:.5,e:{es:+1},x:'El arreglo les deja a los dos más enfadados que antes.',fx:E=>{ lea(E,a,-3); lea(E,b,-3); amb(E,a,+2); amb(E,b,+2); }}],
        x:'Se corta la partida con un cuchillo de papel.' }
    ];
  } });

ev({ id:'cons_estrella', tit:'Un éxito ministerial', tipo:'gab', ic:'estrella', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{Mv} ha cosechado un éxito notable: '+FL.estrella[c.k].t+'. Los periódicos lo celebran y, en palacio, empiezan a hacerse preguntas sobre cuánto tiempo seguirá siendo «sólo un ministro».',
  ops:(E,c)=>{
    const k=c.k, logro=E=>{ S.Eventos.aplicar(E,FL.estrella[k].e,{},'Un éxito ministerial'); toca(E,k,v=>{ v.est=true; }); };
    return [
      { t:'Felicitarle en público y repartir el mérito con todo el Gobierno.', v:null, e:{es:-1,P:+1}, x:'La felicitación llega con un apretón de manos para la fotografía. {mn} sonríe con la discreción de los que se saben observados.',
        fx:E=>{ logro(E); lea(E,k,+4); amb(E,k,-1); } },
      { t:'Condecorarle y, de paso, atarle a la Corona.', v:null, e:{cx:-.12}, x:'La condecoración se impone en el salón del trono. {mn} la lleva puesta con mucho gusto y la lealtad de quien sabe lo que le debe a quién.',
        fx:E=>{ logro(E); lea(E,k,+7); amb(E,k,-5); } },
      { t:'Atribuirse el mérito: «el soberano inspiró el proyecto».', v:null, e:{pt:+1},
        az:[{p:.45,e:{P:-1,es:+2},x:'Los periódicos recuerdan, con cierta crueldad, quién hizo el trabajo.'}],
        x:'En palacio se redacta una nota que reparte los laureles con generosidad hacia arriba.',
        fx:E=>{ logro(E); lea(E,k,-2); amb(E,k,+4); } }
    ];
  } });

ev({ id:'cons_complot', tit:'Se conspira en el Consejo', tipo:'gab', ic:'llave', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{Mv} ha empezado a reunirse con gente con la que no debería. Se dice que '+FL.complot[c.k]+' Nadie ha dicho una palabra contra {rey}, y es lo que más inquieta.',
  ops:(E,c)=>{
    const k=c.k;
    return [
      { t:'Cesarle sin contemplaciones.', v:null, e:{es:+2}, x:'Se le comunica el cese por la mañana, con una carta cortés y una escolta que no lo es. En palacio se respira mejor; fuera, se murmura.',
        fx:E=>{ CN.cesar(E,k,'conspiración'); } },
      { t:'Comprar su lealtad con honores y una pensión generosa.', v:null, e:{cx:-.4}, x:'{mn} recibe un título honorífico, un sueldo mayor y una larga explicación sobre «los malentendidos». Las reuniones se acaban de golpe.',
        fx:E=>{ lea(E,k,+12); amb(E,k,-10); } },
      { t:'Dejar hacer… y vigilar de cerca.', v:null, e:{},
        az:[{p:.40,e:{pr:+4,es:+3,pt:-1},x:'La conjura estalla: filtraciones, un manifiesto con doce firmas respetables y medio Consejo pidiendo cabezas.',
              fx:E=>{ if(k==='guerra' && U.chance(E,.25)) E.ev.cola.push({k:'crisis',tipo:'golpe',causa:'la conjura '+CN.cargo(E,k,CN.dato(E,k)).del+' '+CN.nombre(E,k),pri:9}); amb(E,k,-6); }}],
        x:'Los informes llegan a diario. Por ahora todo es conversación y, en palacio, la conversación también es un arma.' }
    ];
  } });

ev({ id:'cons_remodelacion', tit:'Una remodelación del Gobierno', tipo:'gab', ic:'pluma', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{pmT} quiere remodelar el Gobierno y ha traído un decreto con los cambios: saldrían {mv}'+(c.k2?' y {mv2}':'')+'. Todo está, dice, «en interés del servicio».',
  ops:(E,c)=>{
    const k=c.k, k2=c.k2||null, aut=CN.autoridad(E), pm=E.parl&&E.parl.pm;
    const pOk=pm?cl(.40+.005*(pm.conf-50),.15,.75):.4;
    const cambia=E=>{ CN.cesar(E,k,'remodelación'); if(k2) CN.cesar(E,k2,'remodelación'); };
    if(aut>=2) return [
      { t:'Firmar el decreto.', v:null, e:{}, x:'La remodelación se publica y la Gaceta le dedica una columna. {pmT} sale reforzado.', fx:E=>{ cambia(E); pmDe(E,+3); } },
      { t:'Vetar los cambios: son ministros de mi confianza.', v:null, e:{L:-1}, x:'El decreto vuelve al presidente con una nota amable y un NO que se oye desde la antesala.',
        fx:E=>{ pmDe(E,-6,-3); lea(E,k,+6); if(k2) lea(E,k2,+6); } },
      { t:'Pedir que entre un hombre de palacio en una de las carteras.', v:null, e:{}, az:[{p:pOk,e:{},x:'El presidente cede la cartera. A cambio, espera favores.',fx:E=>{ const c3=CN.candidatos(E,k,true).find(x=>x.tag==='fie')||CN.candidatos(E,k)[0]; CN.relevar(E,k,c3,{libre:true}); if(k2) CN.cesar(E,k2,'remodelación'); pmDe(E,-2); }},
          {p:1-pOk,e:{es:+1},x:'El presidente se niega con sonrisa tensa y mantiene el decreto tal cual.',fx:E=>{ cambia(E); pmDe(E,-3); }}], x:'Se deja caer el nombre de alguien «muy de la casa».' }
    ];
    return [
      { t:'Dar el visto bueno: es una decisión del presidente.', v:null, e:{}, x:'La remodelación sale adelante. La Corona, correctamente, no ha dicho nada.', fx:E=>{ cambia(E); pmDe(E,+2); } },
      { t:'Aconsejar prudencia: un ministro es la memoria del Gobierno.', v:null, e:{},
        az:[{p:pOk,e:{L:+1},x:'{pmT} lo piensa y retira el decreto. «Nadie ha rectificado, simplemente se ha madurado el asunto.»',fx:E=>{ pmDe(E,+1); }},
            {p:1-pOk,e:{},x:'{pmT} agradece el consejo con una sonrisa fría y firma de todos modos.',fx:E=>{ cambia(E); pmDe(E,-3); }}], x:'Se escucha, se asiente y se matiza.' }
    ];
  } });

/* ═════════ LA AUDIENCIA SEMANAL: el gabinete como tema ═════════ */
{
  const P=D.PARL; if(P && P.TEMAS){
    const t={k:'gabinete', nom:'El gabinete', ic:'ley', cond:E=>E.reg>=2 && !!E.cons && CN.ks(E).length>0,
      ctx:E=>{ const p=CN.peor(E); return 'Talento medio del gabinete: '+CN.palTalento(CN.mediaTalento(E)).toLowerCase()+(p?' · el más flojo, '+CN.completo(E,p):''); },
      sal:E=>.16+(CN.mediaTalento(E)<48?.35:0)+((E.cons&&E.cons.sinEsc<3)?.25:0)+(CN.peligroso(E)?.2:0),
      op:{
        aconsejar:{t:'Aconsejar al presidente que sustituya a su ministro más flojo.', izq:0, e:{L:+1}, ok:'{pmT} toma nota con un lápiz y poca expresión.',
          fx:E=>{ const k=CN.peor(E); if(!k) return ''; const r=CN.presionar(E,k); return r? 'Se produce un relevo en el Gobierno.' : ''; }},
        animar:{t:'Animar a abrir el gabinete a técnicos independientes de prestigio.', izq:0, e:{B:+1,L:+1}, est:-2, ok:'{pmT} promete «aire fresco» y, en efecto, entra alguien con otro estilo.',
          fx:E=>{ const ks=CN.ks(E).sort((a,b)=>E.cons.m[a].cap-E.cons.m[b].cap).slice(0,2); ks.forEach(k=>CN.presionar(E,k)); return ks.length? 'Dos carteras cambian de manos.' : ''; }},
        advertir:{t:'Advertir de que un ministro ambicioso juega por su cuenta.', izq:0, e:{es:-1}, ok:'{pmT} promete «vigilar» al aludido, lo que significa que se lo contará todo.',
          fx:E=>{ const k=CN.peligroso(E); if(!k) return ''; toca(E,k,v=>{ v.amb=cl(v.amb-12,3,98); v.lea=cl(v.lea+5,3,98); }); return 'El aludido, vigilado, modera sus ambiciones.'; }}
      }};
    P.TEMAS.push(t); P.TEMA[t.k]=t;
  }
}
})();
