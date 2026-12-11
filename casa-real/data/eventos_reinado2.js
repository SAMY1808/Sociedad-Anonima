/* CASA REAL, S. A. — sucesos del reinado, segundo tomo: epidemias, calle, cámara alta, Casa y hitos del siglo */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const ev=D.ev, H=D.H;

/* ═════════ SALUD Y DESASTRES ═════════ */
ev({ id:'colera', tit:'El cólera llega al puerto', tipo:'est', ic:'hospital', a:[1830,1895], w:1, cd:18,
  txt:'Un barco con la patente sucia ha desembarcado algo más que especias. En una semana mueren doscientos al día en los barrios del puerto, y en la capital hay quien culpa a los médicos, quien a los frailes y quien a los extranjeros, según el barrio. {vP} avisa de que el miedo se contagia más deprisa que la enfermedad. {vL} pide hospitales; {vS}, cordones; {vA}, rogativas.',
  ops:[
    {t:'Cordón sanitario y cuarentena estricta para el puerto y la capital.', v:'S', e:{ec:-3,B:-3,pr:-1,P:-1},
     az:[{p:.3,e:{P:-3,pr:+4,es:+2},x:'El cordón se rompe por dos sitios y hay motines por el pan. Mueren más de los que se salvan.'}],
     x:'Las calles quedan vacías, los muelles desiertos y el cólera, contenido a medias.'},
    {t:'Fundar hospitales de campaña y pagar a los médicos con dinero de la Corona.', v:'L', e:{cx:-.4,te:-.4,P:+3,L:+3,pg:+2,af:+2},
     x:'Se levantan barracones y se imprimen carteles que dicen «hervid el agua». La epidemia remite con el invierno.'},
    {t:'Rogativas, procesiones y confianza en la Providencia.', v:'A', e:{A:+4,L:-2,P:-1},
     az:[{p:.5,e:{P:-4,pr:+4,es:+3},x:'La procesión reúne a diez mil devotos en la plaza más estrecha de la ciudad. A la semana, el cólera, también.'}],
     x:'El arzobispo encabeza el cortejo, descalzo. Los fieles rezan; los que no, se lavan las manos.'},
    {t:'Visitar a los enfermos en persona, para dar ejemplo.', v:'P', e:{af:+5,P:+4,es:-2,pt:+1},
     az:[{p:.1,e:{mon:{sa:-18},es:+3},x:'{Rey} cae enfermo a la semana. Se salva, pero el reino contiene el aliento durante un mes.'}],
     x:'La visita ocupa las portadas durante semanas. Nadie recuerda las cifras; todos, la mano tendida.'}
  ]});

ev({ id:'gripe_1918', tit:'Una gripe de nombre inocente', tipo:'est', ic:'hospital', forzado:true, fase:'reinando',
  txt:'Una gripe de nombre inocente y pulmones culpables recorre cuarteles, fábricas y salones. Hay hospitales sin camas y cementerios sin sepultureros. La censura de guerra prohíbe publicar las cifras «para no desmoralizar a las tropas». {vL} cree que es un error. {vS} cree que es una orden.',
  ops:[
    {t:'Informar con claridad y cerrar teatros, iglesias y escuelas.', v:'L', e:{L:+3,P:+2,B:-3,A:-2,ec:-3,pg:+2},
     x:'Las campanas callan tres semanas y los pañuelos blancos se imponen. Es impopular y salva miles de vidas.'},
    {t:'Mantener la censura: la guerra no admite pánico.', v:'S', e:{S:+3,L:-3,P:-3,pr:+3},
     az:[{p:.4,e:{P:-4,es:+4,pr:+3},x:'Cuando la verdad aparece, aparece de golpe: en las esquelas de los periódicos.'}],
     x:'Los parte médicos hablan de «un catarro de estación». Los ataúdes, no.'},
    {t:'Poner a la Casa al frente de una campaña de socorro y beneficencia.', v:'P', e:{cx:-.5,P:+4,af:+4,es:-2},
     az:[{p:.08,e:{mon:{sa:-15}},x:'{Rey} contrae la gripe visitando una sala de enfermos. Se recupera, pero tarda en volver a la agenda.'}],
     x:'Se instala un comedor en el patio de armas. Las fotos de las damas de la Casa con delantal dan la vuelta al reino.'}
  ]});

ev({ id:'inundacion', tit:'El río se sale de madre', tipo:'est', ic:'tormenta', a:[1815,2026], w:.9, cd:14,
  txt:'Tres días de lluvia y el río ha ocupado las calles bajas de dos ciudades. Hay familias en los tejados, ganado flotando y un puente que nadie volverá a cruzar. {vP} propone visitar la zona antes de que lo haga la oposición. {vB} propone esperar a que baje el agua… y a que suban los impuestos de los que no se mojaron.',
  ops:[
    {t:'Visitar la zona en botas de agua y repartir socorros.', v:'P', e:{af:+4,P:+3,cx:-.2,es:-1},
     az:[{p:.25,e:{es:+4,P:-2},x:'Esa misma tarde circula una fotografía en la que {rey} salta un charco con cara de asco.'}],
     x:'La visita dura cuatro horas y se recuerda cuatro años.'},
    {t:'Declarar zona catastrófica y abrir un crédito extraordinario.', v:'L', e:{te:-.8,de:+.5,P:+2,L:+2,pr:-2},
     x:'El crédito llega a tiempo a unos y tarde a otros. Se levantan diques que, esta vez, aguantan.'},
    {t:'Movilizar al ejército para evacuar y reconstruir.', v:'S', e:{S:+3,P:+2,te:-.4,ej:+2},
     x:'Los ingenieros militares tienden un puente de barcas en dos noches. La fotografía de los soldados con los niños en brazos vale más que un manifiesto.'},
    {t:'Dejar el socorro a las diputaciones y a la caridad.', v:'B', e:{B:+1,P:-3,pr:+2,af:-1},
     x:'Los vecinos se organizan solos y recuerdan, con razón, quién no estuvo.'}
  ]});

ev({ id:'incendio_palacio', tit:'Fuego en palacio', tipo:'dom', ic:'fuego', a:[1815,2026], w:.5, cd:40,
  txt:(E)=>'A las tres de la madrugada, '+(E.anio<1885?'una chimenea sin deshollinar':'un cable de la nueva luz eléctrica')+' incendia el ala este del palacio. Se salvan las personas y buena parte de las pinturas; se pierden dos salones, una biblioteca y la mitad de la colección de tapices. {vB} ya tiene el presupuesto de la reconstrucción. A nadie le gusta.',
  ops:[
    {t:'Reconstruirlo a costa del patrimonio de la Casa.', v:'A', e:{cx:-.8,af:+3,pt:+2,es:-1},
     x:'La Casa paga y los operarios trabajan con una escolta de curiosos. Se reabre en dos años, idéntico y mucho más caro.'},
    {t:'Pedir al Estado que lo reconstruya como patrimonio nacional.', v:'B', e:{te:-1.2,P:-3,es:+4,L:-1,pr:+2},
     x:'Los diarios hacen cuentas: «el techo del rey, pagado por el panadero».'},
    {t:'Aprovechar para modernizar: calefacción, baños y un ascensor.', v:'L', e:{cx:-.5,te:-.4,pg:+2,es:+3,af:+1},
     x:'La Casa se queda con los salones más modernos del continente y con la fama de haber sacado partido a una desgracia.'}
  ]});

/* ═════════ LA CALLE Y EL SIGLO ═════════ */
ev({ id:'sufragismo', tit:'Las mujeres piden el voto', tipo:'pol', ic:'plaza', a:[1890,1945], w:1.8, cd:12,
  txt:'Una marcha de mujeres con pancartas llega hasta las verjas del palacio. Piden el voto y que dejen de llamarlas «el bello sexo» cuando las ignoran. Los periódicos conservadores hablan de «histeria colectiva»; los otros, de «una cuestión de justicia». {vA} las compara con una plaga bíblica. {vL}, con una oportunidad histórica.',
  ops:[
    {t:'Respaldar el voto femenino desde el trono.', v:'L', e:{L:+3,P:+4,A:-4,pg:+4,pt:+1,m:+1}, cr:'La Corona respalda el sufragio femenino.',
     x:'Una frase en el discurso del trono y el voto se ensancha hasta el doble. En las iglesias se predica contra «el rey de las sufragistas».'},
    {t:'Estudiarlo con una comisión, sin comprometerse.', v:'B', e:{P:-1,L:-1,es:+1},
     az:[{p:.35,e:{P:-3,es:+4},x:'Las manifestantes se encadenan a la verja del palacio. La policía no sabe si cortar las cadenas o aplaudir.'}],
     x:'La comisión se reúne seis veces y recibe a once expertos. De ellas, ni una.'},
    {t:'Rechazar la petición y calmar a los conservadores.', v:'A', e:{A:+3,S:+1,P:-4,L:-3,pr:+4,pt:-1},
     x:'Los salones respiran; las plazas, no. La causa se vuelve, de golpe, la más popular del reino.'}
  ]});

ev({ id:'sindicatos_ley', tit:'El derecho de asociación obrera', tipo:'pol', ic:'ley', a:[1870,1950], w:1, cd:15,
  txt:'Los obreros llevan años reuniéndose en trastiendas, cofradías y «sociedades de socorro mutuo» que se parecen sospechosamente a sindicatos. El gobierno presenta una ley de asociaciones. Los patronos amenazan con cerrar. {vP} advierte de que la ley que no se hace desde arriba se hace desde abajo. {vS} recuerda que los sindicatos no suelen ser fáciles de disolver.',
  ops:[
    {t:'Legalizar los sindicatos con registro y huelga regulada.', v:'L', e:{P:+4,B:-3,L:+2,pr:-3},
     x:'Los sindicatos se inscriben en un registro con un sello. Algunos se sienten engañados; la mayoría, reconocidos.'},
    {t:'Tolerarlos de hecho, sin reconocerlos.', v:'B', e:{P:-1,B:+1},
     az:[{p:.35,e:{P:-3,pr:+4},x:'Un sindicato «que no existe» convoca una huelga de cuatro mil personas.'}],
     x:'La policía mira hacia otro lado y la patronal, hacia la policía.'},
    {t:'Prohibirlos y perseguir a sus dirigentes.', v:'S', e:{S:+2,B:+3,P:-5,pr:+5,es:+2},
     x:'Las reuniones se trasladan a un sótano que huele a tinta y a cebolla. En él se escriben los programas del año próximo.'}
  ]});

ev({ id:'escuela_obligatoria', tit:'La escuela para todos', tipo:'est', ic:'diploma', a:[1830,1925], w:1, cd:20,
  txt:'El ministro de Instrucción presenta un plan: escuela obligatoria hasta los doce años, maestros pagados por el Estado y un manual único de historia. {vA} dice que la educación es cosa de la Iglesia y de las familias. {vL} dice que un país que no sabe leer no sabe votar, y ni siquiera pagar impuestos. {vB} calcula cuánto cuesta un maestro y cuánto vale un obrero que sepa leer.',
  ops:[
    {t:'Escuela pública, obligatoria y gratuita.', v:'L', e:{te:-.8,L:+4,P:+3,pg:+5,A:-4,pr:-2},
     x:'Se abren cuatro mil aulas en una década. En las sacristías se habla de «la escuela sin Dios».'},
    {t:'Dejar la enseñanza a la Iglesia, con subvención del Estado.', v:'A', e:{te:-.3,A:+5,L:-3,pg:+1,P:-1},
     x:'Las escuelas parroquiales crecen y los maestros civiles se emplean en las capitales de provincia.'},
    {t:'Escuelas técnicas y de oficios, pagadas por los empresarios.', v:'B', e:{B:+3,ec:+2,pg:+3,te:-.2},
     x:'Salen oficiales de torno y delineantes antes que ciudadanos. La Bolsa lo agradece.'}
  ]});

ev({ id:'seguro_social', tit:'Un seguro contra accidentes y vejez', tipo:'est', ic:'corazon', a:[1880,1965], w:1, cd:20,
  txt:'Cada año, miles de obreros mutilados por las máquinas pasan de una nómina a la limosna. Un diputado propone un seguro obligatorio de accidentes y de vejez, pagado a medias por patronos y Estado. Los patronos hablan de «la ruina de la industria»; los obreros, de «una limosna con sello». {vP} cree que es el tipo de ley que se agradece cuarenta años.',
  ops:[
    {t:'Apoyar el seguro obligatorio, pagado a medias.', v:'P', e:{te:-.6,P:+4,B:-3,L:+1,pr:-3,af:+1},
     x:'La ley se aprueba por escasa mayoría. Los primeros subsidios llegan con una carta con el sello de la Corona.'},
    {t:'Un seguro sólo para funcionarios, militares y marinería.', v:'S', e:{te:-.3,S:+2,P:-1,pr:+1},
     x:'Un modesto paso para los uniformados; ninguno para el resto.'},
    {t:'Dejarlo a las cajas de socorro mutuo y a la caridad.', v:'B', e:{B:+2,P:-2,pr:+2},
     x:'Las cajas se multiplican, y la mitad quiebran en la primera crisis.'}
  ]});

ev({ id:'periodista_incomodo', tit:'Un periodista incómodo', tipo:'dom', ic:'sobre', a:[1860,2026], w:1, cd:9,
  txt:'Un periodista de los que no tienen jefe ni cena de gala ha conseguido las cuentas de la Casa: cuatro coches, dos criados por sombrero y una partida llamada «gastos de representación varios». Quiere publicarlo el domingo. {vP} sugiere recibirlo. {vL}, que se publique todo antes que él. {vB}, que se compre el periódico.',
  ops:[
    {t:'Recibirlo y darle acceso a las cuentas. A todas.', v:'P', e:{es:-3,P:+3,L:+2,B:-1,cx:-.1},
     az:[{p:.25,e:{es:+6},x:'Entre los papeles aparece una partida que nadie recordaba y que ahora recuerdan todos.'}],
     x:'El reportaje sale con un título decente: «Una Casa con las cuentas sobre la mesa». Las cuentas, también.'},
    {t:'Demandar al periódico por injurias.', v:'L', e:{es:+4,P:-2,L:-2,pr:+2},
     az:[{p:.4,e:{es:+6,P:-3},x:'El juicio dura ocho meses y en cada vista se lee la lista de gastos en voz alta.'}],
     x:'El periódico retira el reportaje… y publica el juicio entero.'},
    {t:'Comprar el periódico a través de un banquero amigo.', v:'B', e:{cx:-.5,B:+2,es:+2,L:-2,m:-1},
     az:[{p:.3,e:{es:+9,pr:+3},x:'El periodista cuenta ahora dos historias en lugar de una: las cuentas, y la compra.'}],
     x:'El nuevo director es un hombre prudente que descubre que «el país tiene asuntos más urgentes».'}
  ]});

ev({ id:'juegos_olimpicos', tit:'Unos juegos en la capital', tipo:'dom', ic:'medalla', a:[1896,2026], w:.9, cd:25,
  txt:'La capital ha sido elegida sede de unos juegos deportivos internacionales. Hay que construir un estadio, hospedar a miles de visitantes y decidir quién da la medalla. {vP} ve una ocasión para que la Casa deje de salir sólo en los retratos. {vB} ve una ocasión para vender entradas. {vS}, un desfile.',
  ops:[
    {t:'Presidir la inauguración y apadrinar el estadio.', v:'P', e:{pt:+3,af:+2,P:+2,cx:-.3},
     x:'El estadio se llena y una orquesta toca un himno que nadie se sabe. La Casa saluda desde el palco con la mano abierta.'},
    {t:'Enviar a un miembro joven de la Casa a competir.', v:'P', e:{af:+2,P:+2},
     az:[{p:.35,e:{P:+3,af:+3,pt:+2},x:'Gana una medalla de plata en una prueba cuyo reglamento nadie en palacio entiende.'},{p:.15,e:{es:+4,P:-1},x:'Queda último y lo cuenta con demasiada sinceridad. Los titulares lo adoran.'}],
     x:'Entrena a las seis de la mañana, con un equipo de ministros que lo observan con cara de preocupación.'},
    {t:'Dejar el protagonismo a los atletas y al gobierno.', v:'L', e:{L:+1,pt:+1},
     x:'Los Juegos transcurren sin sobresaltos y sin la Casa. Lo uno se agradece; lo otro, también.'}
  ]});

ev({ id:'gira_provincias', tit:'Una gira por el reino', tipo:'dom', ic:'mapa', a:[1815,2026], w:1.1, cd:7,
  txt:'Hace tiempo que la Corona no sale de la capital, y se nota: en las provincias ya se habla de «el rey de las postales». {vP} propone una gira de tres semanas. Hay para elegir: el campo y sus iglesias, las ciudades industriales, las guarniciones de la frontera o una provincia que lleva años sin ver a la Corona… por algo.',
  ops:[
    {t:'El interior agrario: ferias, iglesias y banquetes.', v:'A', e:{A:+3,P:+2,af:+3,cx:-.2},
     x:'Siete banquetes, tres misas y un toro regalado. {Rey} vuelve con el estómago maltrecho y la lealtad del campo intacta.'},
    {t:'Las ciudades industriales: fábricas, puertos y una huelga a la vista.', v:'B', e:{B:+3,P:+1,pg:+2},
     az:[{p:.25,e:{P:-3,es:+3},x:'Un obrero rompe el cordón y entrega una petición a gritos. Los fotógrafos no se lo pierden.'}],
     x:'Se recorren talleres y muelles, se corta una cinta y se prometen cuatro obras.'},
    {t:'Las guarniciones de la frontera.', v:'S', e:{S:+4,pr:-1,cx:-.1},
     x:'Los soldados presentan armas bajo la lluvia. Un coronel lloró, o eso se cuenta.'},
    {t:'La provincia más díscola, sin escolta ni discursos.', v:'P', e:{P:+3,af:+3},
     az:[{p:.35,e:{P:-4,es:+4,pr:+3},x:'La plaza lo abuchea. No es peor que lo esperado, pero se retrata mejor.'}],
     x:'Se pasea por el mercado y se come lo que hay. En la plaza, un abuelo le dice: «Hacía falta».'}
  ]});

ev({ id:'visita_papal', tit:'Una visita del Papa', tipo:'ext', ic:'cruz', a:[1950,2026], w:.9, cd:30,
  txt:'El Papa anuncia una visita al reino. Será la primera de un pontífice en un siglo y medio. {vA} está exultante y ya ha mandado repintar las sacristías. {vL} prefiere recordar que el reino es de todos y la Iglesia, sólo de algunos. {vP} calcula cuántos van a creer, y cuántos a fotografiar.',
  ops:[
    {t:'Recibimiento de Estado y misa multitudinaria.', v:'A', e:{A:+5,L:-2,cx:-.3,P:+1},
     x:'Un millón de personas en las calles y un altar al aire libre. La Casa, en primera fila; el gobierno, discretamente en segunda.'},
    {t:'Un recibimiento digno, pero sin liturgias de Estado.', v:'L', e:{A:+1,L:+1,pt:+1},
     x:'Todo el mundo queda un poco decepcionado y nadie, ofendido.'},
    {t:'Aprovechar la visita para pedir apoyo a una causa social.', v:'P', e:{P:+2,A:+2,m:+1},
     x:'El Papa habla de los pobres y de los refugiados. La Casa sale en la foto, junto a ambos.'}
  ]});

/* ═════════ EL SIGLO, A SALTOS: HITOS CON FECHA ═════════ */
ev({ id:'aviacion', tit:'Un aviador pide permiso', tipo:'est', ic:'flecha', forzado:true, fase:'reinando',
  txt:'Un aviador con bigote de pirata ha aterrizado dos veces seguidas sin romperse la crisma y pide a la Corona una bendición, un permiso y, ya puestos, una subvención. {vS} lo ve como el futuro de la guerra. {vA} lo ve como una burla a las leyes de Dios. {vP} tiene ya el titular: «El rey vuela».',
  ops:[
    {t:'Volar con él: ser el primer soberano que pisa las nubes.', v:'P', e:{af:+5,pt:+3,P:+3},
     az:[{p:.12,e:{mon:{sa:-25},es:+6,P:-2},x:'El aterrizaje es algo más contundente que el despegue. {Rey} sale caminando, pero con un cuello de papel de periódico.'}],
     x:'El vuelo dura doce minutos y vale tres años de popularidad. Las fotos se venden como estampas.'},
    {t:'Bendecir el aeródromo y los aparatos desde tierra.', v:'A', e:{A:+2,S:+1,pg:+2},
     x:'El obispo rocía de agua bendita el motor, que se cala. Es considerado un buen augurio.'},
    {t:'Financiar una escuadrilla militar de reconocimiento.', v:'S', e:{S:+3,cx:-.5,pg:+3,ej:+3,pt:+1},
     x:'Nacen la primera escuadrilla y la primera disputa entre el Ejército y la Marina sobre quién manda en el aire.'}
  ]});

ev({ id:'soldado_desconocido', tit:'Una tumba para el soldado sin nombre', tipo:'dom', ic:'medalla', forzado:true, fase:'reinando',
  txt:'Tras la guerra, millares de familias no tienen una tumba donde llorar. El gobierno propone enterrar a un soldado sin nombre bajo un arco monumental en la plaza mayor, como símbolo de todos los demás. {vS} quiere un desfile. {vL} quiere un acto sobrio. {vP} quiere que las viudas vayan en primera fila.',
  ops:[
    {t:'Presidir un funeral de Estado con toda la pompa.', v:'S', e:{S:+3,A:+1,P:+2,cx:-.3},
     x:'El féretro cruza la ciudad sobre un cañón. Hay cien mil personas en silencio y un clarín.'},
    {t:'Un homenaje sobrio, sin discursos, con las familias en primera fila.', v:'P', e:{P:+3,L:+1,S:+1},
     x:'La ceremonia dura veinte minutos. Nadie habla. Se recuerda como «el funeral más corto y más largo».'},
    {t:'Dejar que lo presida el ministro de Defensa, sin la Corona.', v:'L', e:{L:+2,S:-1,P:-1},
     x:'El acto es correcto. La ausencia de la Casa es comentada, por si no lo había sido ya.'}
  ]});

ev({ id:'radio_mensaje', tit:'La voz de la Corona en las ondas', tipo:'dom', ic:'micro', forzado:true, fase:'reinando',
  txt:'Una emisora acaba de instalar un micrófono en palacio. Por primera vez, {rey} podrá hablar a todo el reino a la vez: en cocinas, tabernas y casinos. {vP} lleva un discurso. {vA} duda de que un trono pueda salir de una caja de madera. {vB} ya ha preguntado quién pagará los derechos de emisión.',
  ops:[
    {t:'Un mensaje solemne y escrupulosamente redactado.', v:'L', e:{L:+2,A:+1,P:+1},
     mod:{id:'radio_solemne',n:'La voz de la Corona',a:3,t:{L:+1,A:+.5},ic:'micro'},
     x:'La voz suena grave, un poco temblorosa. En las tabernas, los clientes se ponen de pie al oír el himno.'},
    {t:'Hablar con sencillez, casi como en una charla de sobremesa.', v:'P', e:{P:+4,af:+3},
     mod:{id:'radio_cercana',n:'La voz de la Corona',a:3,t:{P:+1.5},ic:'micro'},
     az:[{p:.2,e:{es:+3,A:-1},x:'Se le escapa un comentario sobre «los señores de la Bolsa» que se cita durante meses.'}],
     x:'El discurso se repite en las cocinas durante semanas. «Hablaba como uno de nosotros».'},
    {t:'No hablar: la voz de la Corona no es para el éter.', v:'A', e:{A:+2,P:-2},
     x:'Un ministro lee un texto en su nombre. Se oye como un trámite.'}
  ]});

/* ═════════ LA CORTE Y EL EXTERIOR ═════════ */
ev({ id:'pretendiente_falso', tit:'Un impostor reclama el trono', tipo:'dom', ic:'cetro', a:[1815,1935], w:.8, cd:25,
  txt:'Un hombre de barba cuidada y anillo dudoso ha aparecido en una capital extranjera asegurando ser el hijo mayor de la Casa, dado por muerto en la cuna. Tiene una cicatriz, una nodriza dispuesta a jurarlo y tres periódicos de provincias de su parte. {vL} pide serenidad. {vS} pide pruebas. {vB} pide, sobre todo, un abogado.',
  ops:[
    {t:'Recibirlo en privado, para mirarlo a los ojos.', v:'L', e:{es:+2},
     az:[{p:.6,e:{es:-1,L:+1,pt:+1},x:'Se delata en la tercera pregunta: no sabe quién fue su nodriza.'},{p:.4,e:{es:+7,pr:+3,L:-2},x:'La entrevista se filtra con título de folletín: «El rey y su doble».'}],
     x:'Una audiencia de dos horas. {Rey} no dice a nadie lo que se habló.'},
    {t:'Desenmascararlo ante los tribunales.', v:'S', e:{S:+1,es:+3,L:-1},
     az:[{p:.3,e:{es:+5,P:-2},x:'El juicio lo convierte en héroe de novela por entregas: un millón de postales.'}],
     x:'Se prueba que es hijo de un sastre de provincias. Se le condena a seis meses y a mucha fama.'},
    {t:'Comprar su silencio y su pasaje a ultramar.', v:'B', e:{cx:-.3,m:-1,es:+1},
     az:[{p:.35,e:{es:+6},x:'Vuelve, con otra historia y un abogado más caro.'}],
     x:'Un barco sale de madrugada con un pasajero feliz y una cláusula de silencio.'}
  ]});

ev({ id:'duelo', tit:'Un duelo entre oficiales', tipo:'est', ic:'espada', a:[1815,1900], w:1, cd:12,
  txt:'Dos oficiales de la guardia se baten a pistola por una frase dicha en un baile. Uno ha muerto; el otro, hijo de una casa ilustre, está arrestado. Los periódicos lo llaman «el honor». {vS} llama a eso «la disciplina». {vL} lo llama «un homicidio con testigos». {vA} reza por las dos almas.',
  ops:[
    {t:'Prohibir el duelo y castigar al superviviente como a cualquier homicida.', v:'L', e:{L:+3,S:-3,A:+2,m:+1},
     x:'El oficial es condenado a doce años. En los casinos, la medida se interpreta como «una afrenta del Estado al honor».'},
    {t:'Indultar al oficial: la ley no es lo mismo que el honor.', v:'S', e:{S:+3,L:-2,P:-1,m:-1},
     x:'El oficial es indultado en una ceremonia discreta. En el cuartel suenan copas.'},
    {t:'Mediar entre las familias y apartar al oficial del servicio.', v:'B', e:{S:+1,A:+1,L:+1},
     az:[{p:.3,e:{es:+3,S:-2},x:'Las familias se baten, otra vez, a la semana siguiente. Los periódicos ya conocen el procedimiento.'}],
     x:'Una cena larga, una tregua firmada y un traslado a una guarnición remota.'}
  ]});

ev({ id:'espia_embajada', tit:'Un espía en la antecámara', tipo:'ext', ic:'sobre', a:[1870,1990], w:.9, cd:20,
  txt:(E)=>{ const p=D.EP.POTENCIAS.find(x=>x.k===E.rei.patron); return 'El contraespionaje ha reunido un expediente: el agregado militar '+(p?'de la potencia protectora, '+p.n+',':'de una gran potencia')+' lleva dos años pagando a un ujier de palacio por copias de las audiencias. {vS} quiere detenerlo; {vB} quiere ignorarlo, porque molestar a esa potencia cuesta caro; {vL} quiere saber primero qué se ha filtrado. El ujier ya ha pedido un aumento.'; },
  ops:[
    {t:'Expulsar al agregado y protestar por escrito.', v:'S', e:{S:+2,rel:-8,pt:+1},
     x:'El agregado hace la maleta con una sonrisa. La nota de protesta se lee en tres embajadas con mucha atención.'},
    {t:'Alimentar al espía con informes falsos.', v:'L', e:{L:+1},
     az:[{p:.55,e:{pt:+3,rel:+2,S:+2},x:'El otro bando actúa sobre las informaciones falsas y se estrella. En la cancillería de esa potencia se cambia de agregado, y de actitud.'},{p:.45,e:{es:+3,rel:-4},x:'El espía descubre el engaño y lo cuenta, a sus jefes y a la prensa.'}],
     x:'Se redactan seis informes bonitos y falsos que el espía copia con dedicación.'},
    {t:'Cambiar de ujier y no hablar del asunto.', v:'B', e:{B:+1,rel:+1},
     x:'El ujier se jubila con una paga extraordinaria. El agregado, también, un año después.'}
  ]});

ev({ id:'cumbre_soberanos', tit:'Una cumbre de soberanos', tipo:'ext', ic:'corona', a:[1815,1935], w:.9, cd:18,
  txt:'Los soberanos de cuatro reinos se citan en un balneario de aguas termales para «conversar sobre asuntos comunes». Los asuntos comunes suelen ser tres: la hora de la cena, el reparto de una colonia y el matrimonio de un primo. {vL} cree que hay que ir. {vB} cree que hay que ir barato. {vA} cree que hay que ir con el séquito completo.',
  ops:[
    {t:'Asistir con toda la pompa y un séquito de cien.', v:'A', e:{cx:-.5,pt:+4,rel:+5,af:+1},
     x:'Dos semanas de bailes, tres tratados que nadie lee y un retrato de grupo en el que {rey} sale favorecido.'},
    {t:'Ir sin ceremonias y hablar de negocios.', v:'B', e:{cx:-.15,pt:+2,B:+3,rel:+2},
     x:'Los banqueros acompañan a los soberanos en las aguas. De ahí salen más contratos que protocolos.'},
    {t:'Enviar a un delegado y quedarse a gobernar.', v:'L', e:{pt:-1,L:+1,rel:-2},
     x:'La silla de la Casa queda vacía en la fotografía. El delegado envía un telegrama diario con los chismes.'}
  ]});

ev({ id:'ayuda_exterior', tit:'Una catástrofe en el extranjero', tipo:'ext', ic:'barco', a:[1815,2026], w:.9, cd:15,
  txt:'Un terremoto ha devastado una ciudad portuaria de un país amigo. Piden ayuda a todas las cortes. {vL} cree que es una cuestión de humanidad y de prestigio, por ese orden. {vB} cree que es una cuestión de prestigio, y de humanidad en segundo lugar. {vP} sólo ve a los niños de la fotografía.',
  ops:[
    {t:'Enviar una escuadra con víveres, médicos y tiendas.', v:'S', e:{te:-.6,pt:+4,S:+1,rel:+3},
     x:'Los barcos llegan a los cuatro días. La Marina vuelve con una banda de música… y con sobrinos adoptivos.'},
    {t:'Abrir una suscripción nacional encabezada por la Casa.', v:'P', e:{cx:-.3,P:+3,af:+2,pt:+2},
     x:'Las listas de donantes se publican en los periódicos. Alguien da un anillo; otro, su gallina.'},
    {t:'Un telegrama de pésame y una donación simbólica.', v:'B', e:{cx:-.05,B:+1,pt:-1},
     x:'El telegrama es muy correcto. La donación, apenas.'}
  ]});

/* ═════════ LA CÁMARA ALTA (luz de fondo, sin escaños) ═════════ */
ev({ id:'alta_veta_presupuesto', tit:'{Alta} bloquea el presupuesto', tipo:'pol', ic:'ley', a:[1845,2000], rg:[1,3], w:1, cd:12,
  cond:E=>!!E.parl,
  txt:'En {camara}, el presupuesto se aprobó por una mayoría ajustada. {Alta}, donde se sientan los grandes propietarios, los obispos y los generales retirados, lo ha rechazado: «Sin una reforma del impuesto sobre la tierra, ni un céntimo». El gobierno se queda sin ley de presupuestos y la caja del Estado, con el último trimestre. {vL} recuerda que la Corona puede nombrar nuevos {misAlta}. {vA} recuerda que la Corona también puede dejar que el asunto se enfríe.',
  ops:[
    {t:'Nombrar una hornada de nuevos {misAlta} para romper el bloqueo.', v:'L', e:{L:+2,P:+2,A:-3,es:+3,pr:+2,pt:-1},
     x:'Cincuenta nombramientos en una tarde. Los antiguos {misAlta} lo llaman «una fornada»; el gobierno, «una corrección democrática».'},
    {t:'Mediar: pedir al gobierno que ceda en el impuesto sobre la tierra.', v:'B', e:{B:+2,A:+2,P:-2,L:+1},
     az:[{p:.3,e:{pr:+4,L:-2,es:+2},x:'Los ministros dimiten con un portazo que se oye en dos provincias. Hay que encargar otro gobierno.'}],
     x:'Se pacta una reforma a medias, que se aplicará con calma, y con una nueva palabra: «gradualidad».'},
    {t:'Prorrogar el presupuesto anterior y esperar a que escampe.', v:'S', e:{te:-.4,ec:-2,pr:+2,B:-1},
     x:'La administración funciona a trompicones tres meses, con un presupuesto del año pasado y las deudas de este.'}
  ]});

ev({ id:'alta_pares_ofrece', tit:'Un {miAlta} ofrece su bloque', tipo:'pol', ic:'sobre', a:[1845,1995], rg:[1,3], w:1.3, cd:14,
  cond:E=>!!E.parl,
  txt:'Un veterano {delAlta} pide una audiencia. Lleva cuarenta años en la cámara y controla once escaños, un banco de provincias y dos periódicos. Ofrece sus votos al gobierno… y a la Casa, si la Corona recompensa su lealtad con un título de duque para su yerno, que además es un hombre excelente, salvo en lo que hace. {vB} pondera el valor de once escaños. {vL} pondera el de un título.',
  ops:[
    {t:'Conceder el título: los favores se pagan.', v:'B', e:{B:+3,A:+1,L:-1,es:+3,pr:-2,m:-1},
     x:'El yerno estrena corona ducal y el suegro, la cámara. En {alta}, once votos pasan a ser un solo bloque sin nombre.'},
    {t:'Rechazar con cortesía: los títulos no se negocian.', v:'L', e:{L:+2,A:-1,pr:+2},
     x:'El veterano se retira con una reverencia que dura demasiado. Dos semanas después, el banco de provincias deja de renovar un crédito.'},
    {t:'Aceptar su apoyo a cambio de un servicio concreto, y sin título.', v:'S', e:{B:+1,S:+1,te:+.2},
     az:[{p:.25,e:{es:+4,L:-1},x:'El favor «concreto» resulta ser un contrato de suministros. Alguien lo cuenta en un periódico.'}],
     x:'Se acuerda un convenio que no incluye títulos, aunque sí algunas obras en la finca del veterano.'}
  ]});

ev({ id:'alta_reforma', tit:'Reformar {alta}', tipo:'pol', ic:'urna', a:[1895,2026], rg:[2,4], w:1.3, cd:25,
  cond:E=>!!E.parl,
  txt:'Los escaños hereditarios {delAlta} empiezan a parecer una rareza incluso a quienes los ocupan. Los partidos de izquierda piden suprimirlos o convertir la cámara en una asamblea electiva; los conservadores hablan de «la experiencia de los mayores» y recuerdan que una cámara que frena no es una cámara que estorba. {vL} sugiere que la Corona no se pronuncie. {vA} prefiere pronunciarse en favor de la tradición.',
  ops:[
    {t:'Apoyar la reforma: una cámara electiva y renovada.', v:'L', e:{L:+3,P:+3,A:-4,pr:-2,pg:+1},
     x:'Los escaños hereditarios se extinguen con el último de sus ocupantes. En el funeral de uno de ellos se oyen discursos sobre «el fin de una era».'},
    {t:'No pronunciarse y dejar la cuestión a los partidos.', v:'B', e:{L:+1},
     az:[{p:.3,e:{pr:+3,L:-1},x:'La falta de pronunciamiento se interpreta como un respaldo tácito a los conservadores.'}],
     x:'La reforma va y viene tres legislaturas. {Alta} se queda, de momento, tal como está.'},
    {t:'Defender la cámara: «Un contrapeso útil para todos».', v:'A', e:{A:+3,S:+1,P:-3,L:-2,pr:+3},
     x:'Los {misAlta} la defienden con elocuencia. Las encuestas dicen que se defienden mejor de lo que son defendidos.'}
  ]});

ev({ id:'alta_vitalicio', tit:'Un escaño vitalicio en {alta}', tipo:'pol', ic:'pluma', a:[1850,2026], rg:[1,4], w:.9, cd:12,
  cond:E=>!!E.parl,
  txt:'Queda vacante uno de los escaños que la Corona puede cubrir a su gusto: vitalicio, sin elecciones y con voz en {alta}. Cada voz de la Casa trae a su candidato: un obispo con muchos años de púlpito, un general con muchas condecoraciones, un banquero con muchas fundaciones, un científico con muchos libros. {vP} propone, para sorpresa de todos, a una mujer que dirigió una huelga.',
  ops:[
    {t:'Un obispo con medio siglo de púlpito.', v:'A', e:{A:+4,L:-1},
     x:'El obispo jura el cargo con la mano en el pecho. El discurso inaugural dura cuarenta minutos y se cita durante dos.'},
    {t:'Un general retirado, héroe de la última campaña.', v:'S', e:{S:+4,P:-1},
     x:'Entra con todas sus condecoraciones y se queda dormido, con ellas, durante los debates.'},
    {t:'Un banquero filántropo.', v:'B', e:{B:+4,P:-1,es:+1},
     x:'Dona un hospital en su primer mes. Dona otro en el segundo, y una ley en el tercero.'},
    {t:'Un científico o escritor de fama.', v:'L', e:{L:+3,pg:+2,A:-1},
     x:'Presenta tres proyectos de ley en el primer año, ninguno de los cuales se vota, y todos se citan.'},
    {t:'Una dirigente obrera, veterana de una huelga.', v:'P', e:{P:+4,A:-2,B:-1,es:+1}, cond:E=>E.anio>=1890,
     x:'La primera mujer en ocupar un escaño vitalicio. En el pasillo, dos colegas dejan de hablarle. Otros, de hablar de otra cosa.'}
  ]});

/* ═════════ HITOS: SUCESOS CON FECHA QUE SALEN SIEMPRE ═════════ */
D.HITOS = [
  { anio:1910, id:'aviacion' },
  { anio:1918, id:'gripe_1918' },
  { anio:1921, id:'soldado_desconocido' },
  { anio:1926, id:'radio_mensaje' }
];
})();
