/* CASA REAL, S. A. — la Casa sin trono: exilio, conspiraciones, memoria y regreso */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const ev=D.ev, H=D.H;
const EXI={fase:'exilio'};

ev({ id:'exilio_inicio', tit:'El primer día sin trono', tipo:'exi', ic:'maleta', forzado:true, pri:10, fase:'exilio',
  txt:E=>'La Casa de {casa} ha cruzado la frontera. La república (o lo que sea) ha quedado atrás. En '+(E.ex?E.ex.pais:'el extranjero')+' esperan los primeros días de una vida distinta: hoteles que antes eran embajadas, cartas que ya no llegan con el sello de siempre y una pregunta pendiente: ¿qué clase de exilio quiere ser éste? {vL} propone papeles, {vB} propone cuentas, {vP} propone dignidad.',
  info:'En el exilio no hay Estado, ni presupuesto, ni pruebas del siglo. Lo que cuenta es la memoria que deja la Casa, el apoyo de los monárquicos y la estabilidad de la república: cuando la república se tambalea, la Corona puede volver. Y la Casa puede dejar de esperar: la Empresa de la Restauración permite capitalizar una Legión, una conjura de oficiales y un partido monárquico para volver por las armas, por un golpe o por las urnas.',
  ops:[
    {t:'Instalarse con dignidad: una pequeña corte, con protocolo y banderas.', v:'A', e:{cx:-.5,ex:{memoria:+8,apoyo:+5,cuidado:+3}}, x:'Un palacete alquilado, un maestro de ceremonias y cuatro banderas. La Casa se resiste a olvidarse.'},
    {t:'Vida discreta: un barrio residencial, colegios locales y poca prensa.', v:'B', e:{cx:+.1,m:+1,ex:{memoria:-3,apoyo:-2}}, x:'La Casa pasa a ser una familia como las demás, con un apellido ilustre y un buzón sin nombre.'},
    {t:'Conspirar desde el primer día: abrir una oficina de contactos con los fieles.', v:'S', e:{cx:-.3,ex:{apoyo:+8,memoria:+3}}, az:[{p:.25,e:{es:+0,ex:{memoria:-6,apoyo:-6}},x:'La policía de la república infiltra la oficina en tres semanas.'}], x:'Una dirección secreta y un archivo de cartas en clave.'}
  ]});

ev({ id:'restauracion', tit:'Vuelve la Corona', tipo:'exi', ic:'corona', forzado:true, pri:9, fase:'exilio',
  txt:E=>'La república '+(E.ex&&E.ex.rep<30?'se hunde entre huelgas, escándalos y gobiernos que duran cuatro meses':'está en horas bajas')+'. Una delegación llega hasta la casa de {casa} con una propuesta: volver. Los monárquicos llenan los cafés; los republicanos aún mandan, pero ya no mandan solos. {vL} está en la antesala con un contrato. «Si la Casa dice que sí, hay que decirlo ahora; los ofrecimientos no esperan».',
  info:'Si aceptas, regresas al trono con un régimen más limitado que el de entonces. Si esperas, otra ventana puede no llegar.',
  ops:[
    {t:'Volver sin condiciones: «La Corona es del reino».', v:'A', e:{}, x:'La Casa vuelve con banderas, campanas y ministros viejos. Los que celebran son muchos; los que callan, también.', fx:E=>{ S.Exilio.restaurar(E,'incondicional'); }, cr:'Se acepta la restauración sin condiciones.'},
    {t:'Volver con garantías: aceptar una constitución y un parlamento.', v:'L', e:{}, x:'La Casa vuelve con un contrato y un parlamento. Los constitucionalistas aplauden; los intransigentes, no.', fx:E=>{ S.Exilio.restaurar(E,'garantias'); }, cr:'Se acepta la restauración con garantías constitucionales.'},
    {t:'Rechazar: «No es el momento».', v:'S', e:{ex:{memoria:-4,apoyo:-3}}, x:'La delegación se va con la oferta intacta y el gesto fruncido. «Quizá no vuelva a presentarse».'}
  ]});

ev({ id:'exilio_conspiracion', tit:'Los oficiales llaman a la puerta', tipo:'exi', ic:'llave', ...EXI, a:[1815,2026], w:1.1, cd:22,
  cond:E=>E.ex && E.ex.rep<50 && E.ex.apoyo>28 && E.ex.anios>=6,
  txt:'Una delegación de oficiales monárquicos llega en secreto: «El ejército está harto de la república. Bastan cuatro regimientos, una radio y la firma de Su Majestad». {vS} lo ve claro. {vL} sabe que los golpes que salen bien se llaman restauraciones y los que no, errores. {vB} recuerda que no hay dinero para dos cosas a la vez.',
  ops:[
    {t:'Apoyar el golpe y poner el nombre de la Casa en la proclama.', v:'S', e:{cx:-.4,emp:{co:+8}}, az:[{p:.09,e:{},x:'Los regimientos se pronuncian y la república cae en una tarde. La Casa regresa… con los militares al lado.',fx:E=>{ S.Exilio.restaurar(E,'incondicional'); }},{p:.78,e:{ex:{memoria:-6,apoyo:-8,rep:+4},m:-1,cx:-.2},x:'El golpe se descubre en dos días. Los conspiradores acaban en las cárceles; la Casa, bajo la lupa de la policía.'}], x:'Una proclama escrita a mano, un telegrama y una espera larga.'},
    {t:'Negarse: sólo por vías legales.', v:'L', e:{m:+1,ex:{apoyo:+2,memoria:+1}}, x:'Los oficiales se van decepcionados y respetuosos. Más tarde dirán que la Casa fue honesta.'},
    {t:'Financiarlo discretamente sin firmar nada.', v:'B', e:{cx:-.5,ex:{apoyo:+3},emp:{co:+12}}, az:[{p:.03,e:{},x:'El golpe triunfa por sí solo. La Casa regresa sin haber firmado nada.',fx:E=>{ S.Exilio.restaurar(E,'garantias'); }},{p:.4,e:{ex:{memoria:-3,apoyo:-3}},x:'El golpe fracasa y las pesquisas encuentran un cheque.'}], x:'Un banquero amigo recibe un sobre; los oficiales, la bendición mudo-silenciosa de la Casa.'}
  ]});

ev({ id:'exilio_mecenas', tit:'Un mecenas monárquico', tipo:'exi', ic:'moneda', ...EXI, a:[1815,2026], w:1.1, cd:8,
  txt:'Un empresario enriquecido con acero, café o electrónica (según la década) ofrece a la Casa una renta anual. Dice que es por devoción. {vB} cree que es por inversión. {vP} cree que es por vanidad. Cada cual tendrá razón en un porcentaje.',
  ops:[
    {t:'Aceptar la renta sin condiciones.', v:'B', e:{cx:+.9,ex:{apoyo:+2}}, x:'La renta llega en la fecha prevista. Se acostumbrarán a ella.'},
    {t:'Aceptarla a cambio de un título o un favor político.', v:'A', e:{cx:+1.4,ex:{apoyo:+4,memoria:+1},m:-1}, x:'Un mecenas contento y una Casa algo menos pura.'},
    {t:'Rechazarla: «La dignidad no se compra».', v:'S', e:{m:+1,ex:{memoria:+2}}, x:'El empresario se marcha, humillado y admirado. Hay gestos que se pagan con memoria.'}
  ]});

ev({ id:'exilio_memorias', tit:'Un editor pide las memorias', tipo:'exi', ic:'libro', ...EXI, a:[1815,2026], w:1, cd:12,
  txt:'Un editor de renombre propone publicar las memorias de la Casa: la caída, el viaje, el exilio y lo que cada uno recuerda de cada palacio. Habrá dinero, lectores y enemigos. {vP} sabe cómo se escribe. {vS} sabe lo que no se debe contar.',
  ops:[
    {t:'Escribirlas con franqueza, sin esconder los errores.', v:'P', e:{cx:+.6,m:+1,ex:{memoria:+9,apoyo:+4}}, x:'El libro es un éxito de ventas y un pequeño escándalo. Los lectores empiezan a ver a la Casa como personas.'},
    {t:'Escribirlas con prudencia y nostalgia.', v:'A', e:{cx:+.4,ex:{memoria:+6,apoyo:+2}}, x:'Un libro suave y nostálgico, con mucha fotografía.'},
    {t:'No escribirlas.', v:'L', e:{ex:{memoria:-1}}, x:'Los recuerdos se quedan en los cajones. Alguien los publicará un día… sin permiso.'}
  ]});

ev({ id:'exilio_joyas', tit:'Faltan fondos', tipo:'exi', ic:'moneda', ...EXI, a:[1815,2026], w:1.4, cd:6,
  cond:E=>E.casa.caja<D.EP.tam(E.anio)*.6,
  txt:'El administrador de la Casa ha vuelto a hacer las cuentas. El resultado es el mismo: este año no alcanza. Hay joyas en la caja fuerte, deudas en la mesa y una familia que se resiste a vender lo que le queda. {vB} pone los números sobre la mesa y no los comenta.',
  ops:[
    {t:'Vender las joyas de la Casa.', v:'B', e:{pat:{arte:-.8},cx:+.7,ex:{memoria:-2}}, x:'Un joyero de renombre se las lleva en un maletín. Las fotos de las joyas circulan en los catálogos.'},
    {t:'Trabajar: la familia busca empleo en la banca, los museos o la docencia.', v:'P', e:{cx:+.35,m:+1,ex:{apoyo:+2,memoria:-1}}, x:'Un príncipe consejero en un banco y una princesa conservadora en un museo. La gente habla de ellos con respeto.'},
    {t:'Pedir un préstamo y esperar tiempos mejores.', v:'L', e:{cx:+.8}, x:'Un préstamo sin garantías es un préstamo con muchos intereses.', fx:E=>{ E.casa.deuda=(E.casa.deuda||0)+.8*D.EP.tam(E.anio); }}
  ]});

ev({ id:'exilio_republica_oferta', tit:'La república ofrece un trato', tipo:'exi', ic:'sobre', ...EXI, a:[1815,2026], w:.8, cd:15, uniq:false,
  cond:E=>E.ex && E.ex.anios>=10,
  txt:'El gobierno de la república, con elegancia y sin prisas, hace llegar una oferta: la Casa podrá regresar como familia particular, recuperar parte de sus bienes y recibir una pensión… a cambio de renunciar formalmente a toda pretensión al trono. {vL} dice que es «una paz honrosa». {vA} dice que es «una rendición con papeles».',
  ops:[
    {t:'Aceptar y renunciar: la Casa vuelve a casa como familia de ciudadanos.', v:'L', fin:true, e:{m:+1}, x:'Se firma un documento sencillo y se regresa a un país que ya no es el mismo.', fx:E=>{ S.Cronica.final(E,'ciudadanos'); }},
    {t:'Negociar: regresar sin renunciar a nada, pero sin hacer campaña.', v:'B', e:{cx:+.5,ex:{apoyo:-4}}, az:[{p:.4,e:{pat:{tierras:+1.2},cx:+.4},x:'La república devuelve unas fincas a la Casa a cambio de discreción.'}], x:'Un compromiso ambiguo: la Casa regresa y no se pronuncia.'},
    {t:'Rechazarlo: «Somos la Casa o no somos nada».', v:'A', e:{m:+1,ex:{memoria:+4,apoyo:+3}}, x:'La respuesta circula por los periódicos monárquicos como un himno.'}
  ]});

ev({ id:'exilio_visita_secreta', tit:'Una visita clandestina', tipo:'exi', ic:'maleta', ...EXI, a:[1815,2026], w:.9, cd:12,
  txt:'Un antiguo mayordomo informa de que la tumba familiar sigue intacta y que los vecinos dejan flores todos los años. Un miembro de la Casa quiere viajar a escondidas, con documentos falsos, para ver la tumba, la finca y el pueblo. {vS} ve el riesgo. {vP} ve la imagen.',
  ops:[
    {t:'Autorizar la visita, con todas las precauciones.', v:'P', e:{ex:{memoria:+4,apoyo:+3}}, az:[{p:.25,e:{ex:{memoria:-4,apoyo:-3},es:+3},x:'La policía lo detiene en la estación. La noticia da la vuelta al país… y a favor del detenido, curiosamente.'},{p:.45,e:{ex:{memoria:+4,apoyo:+3},m:+1},x:'La visita es un éxito. Una anciana le besa la mano y llora.'}], x:'Un viaje en tren, un sombrero calado y dos horas ante una tumba.'},
    {t:'Prohibirla: es demasiado peligroso.', v:'S', e:{}, x:'La visita se aplaza para una ocasión mejor, que no llegará.'}
  ]});

ev({ id:'exilio_guerra', tit:'Estalla otra guerra', tipo:'exi', ic:'canon', ...EXI, a:[1914,1918], w:3, cd:6, uniq:true,
  txt:'La Gran Guerra ha estallado y la Casa, desde el exilio, mira las noticias con la cabeza llena de uniformes que ya no son suyos. {vS} propone ofrecer los servicios de la Casa a las potencias aliadas. {vP} propone convertir un ala del palacete en hospital militar.',
  ops:[
    {t:'Servir como voluntarios en el frente.', v:'S', e:{m:+1,ex:{memoria:+8,apoyo:+6}}, az:[{p:.2,e:{},x:'Un miembro joven de la Casa muere en el frente. El reino lo llora como suyo.', fx:E=>{ const l=H.fam(E,p=>p.sx==='M' && S.Familia.edad(E,p)>=18 && S.Familia.edad(E,p)<=40 && p.id!==E.casa.mon); if(l.length) S.Familia.morir? S.Familia.morir(E,l[0],'en combate'):0; }}], x:'Los príncipes se visten de uniforme. Es un gesto que se recordará.'},
    {t:'Convertir la residencia en hospital militar.', v:'P', e:{cx:-.4,m:+1,ex:{memoria:+5,apoyo:+4}}, x:'Cuarenta camas, tres médicos y la reina entre las enfermeras. Las cartas de agradecimiento llegan por centenares.'},
    {t:'Mantenerse al margen: «Esta guerra ya no es nuestra».', v:'L', e:{ex:{memoria:-3}}, x:'La Casa no hace nada. Nadie se lo agradece; nadie se lo reprocha.'}
  ]});

ev({ id:'exilio_hijo_republicano', tit:'Un hijo se declara republicano', tipo:'exi', ic:'tormenta', ...EXI, a:[1815,2026], w:.8, cd:15,
  suj:H.sujFam((p,E)=>F_().edad(E,p)>=18 && p.id!==E.casa.mon),
  txt:'{S.El} ha escrito un artículo, en un periódico respetable, que comienza con «La república es el futuro». Recibe cartas de felicitación de los exiliados y de los vecinos. En casa, la cena se hace de pronto muy larga. {vA} no sabe cómo mirar. {vP} sonríe, en privado.',
  ops:[
    {t:'Aceptarlo con humor: «En esta Casa hay sitio para todas las opiniones».', v:'P', e:{m:+1,ex:{memoria:-2,apoyo:-3,rep:-2}}, x:'La Casa gana fama de abierta; el movimiento monárquico, un hijo menos fiable.'},
    {t:'Desautorizarlo públicamente.', v:'A', e:{ex:{memoria:+1,apoyo:+2},suj:{ca:-6}}, x:'{S.n} se va de casa y publica otro artículo, más duro.'},
    {t:'Dejar que el tiempo lo arregle.', v:'B', e:{}, x:'El artículo se olvida. El hijo, no.'}
  ]});

ev({ id:'exilio_museo', tit:'Un museo para la Casa', tipo:'exi', ic:'palacio', ...EXI, a:[1950,2026], w:.8, cd:20,
  txt:'Un ayuntamiento de la república ha tenido la idea de convertir el antiguo palacio en un museo dedicado a la Casa. Piden cartas, retratos, objetos personales y la presencia de la familia en la inauguración. {vP} cree que es «la mejor forma de que nos recuerden». {vA} cree que es «un mausoleo con tienda».',
  ops:[
    {t:'Prestar objetos y asistir a la inauguración.', v:'P', e:{ex:{memoria:+8,apoyo:+4}}, x:'La inauguración llena la plaza. La Casa recibe aplausos que no esperaba.'},
    {t:'Prestar sólo retratos y documentos, sin asistir.', v:'L', e:{ex:{memoria:+3}}, x:'Una vitrina sencilla y una placa discreta.'},
    {t:'Negarse: «Un museo es para lo que ha muerto».', v:'A', e:{m:+1,ex:{memoria:-2,apoyo:+1}}, x:'El museo se abre sin la Casa. Los visitantes se hacen fotos junto a un trono vacío.'}
  ]});

ev({ id:'exilio_boda', tit:'Una boda en el exilio', tipo:'exi', ic:'anillo', ...EXI, a:[1815,2026], w:1.1, cd:6,
  suj:H.sujFam((p,E)=>S.Familia.casable(E,p) && S.Familia.edad(E,p)<=36),
  txt:'{S.El} ha encontrado a alguien. En el exilio, las bodas son más difíciles: menos candidatos de rango, menos dinero y muchas más miradas. {vA} sugiere un matrimonio dinástico con otra Casa sin trono. {vP} sugiere que se case por amor y con alegría.',
  ops:[
    {t:'Una boda dinástica con una casa amiga.', v:'A', e:{cx:-.3,ex:{memoria:+4,apoyo:+2}}, x:'La boda reúne a doscientos nobles de seis países. El Almanaque la registra con una línea.', fx:(E,c)=>{ const p=S.Familia.P(E,c.suj); const l=S.Casas.mercado(E,p,3,false).filter(x=>!x.local); const c2=l[0]||S.Casas.mercado(E,p,3,false)[0]; if(c2) S.Casas.boda(E,p,c2,'exilio'); }},
    {t:'Una boda por amor, con un ciudadano del país de acogida.', v:'P', e:{ex:{memoria:+2,apoyo:+1}}, x:'Una boda sencilla en la iglesia del barrio.', fx:(E,c)=>{ H.casarLocal(E,c.suj,true); }},
    {t:'Aplazar el compromiso hasta que cambien las cosas.', v:'B', e:{}, x:'El compromiso espera. La edad, no.'}
  ]});

function F_(){ return S.Familia; }
})();
