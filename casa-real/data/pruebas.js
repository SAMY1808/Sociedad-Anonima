/* CASA REAL, S. A. — las pruebas del siglo: fechas fijas en que la historia examina a las coronas */
(function(){
'use strict';
const C=window.CASA, D=C.D;
const pru=D.pru;
const REFT = txt => E => E.reg===0 ? txt : ('Dar un paso más: '+C.S.Regimen.nombreReforma(E).toLowerCase()+'.');
const REFC = E => E.reg<4 || false;
const REFC2 = E => E.reg<=2 || false;

/* ═════════ 1820 ═════════ */
pru({ id:'p1820', anio:1820, tit:'Los pronunciamientos', ic:'canon', tipo:'golpe', dif:40, letal:true,
  pesos:{S:.5,L:.15,P:.15,A:.1,B:.1},
  presagio:'En los cuarteles se leen proclamas liberales a media voz. Un coronel con fama de héroe ha sido visto demasiado a menudo en la imprenta.',
  txt:'Un coronel con fama de héroe ha sublevado a su regimiento al grito de «¡Constitución!». Los demás cuarteles esperan a ver quién gana antes de decidir de qué lado estaban. {vS} pide órdenes; {vL} pide prudencia; {vA} pide misa.',
  ops:[
    {t:'Aplastar el pronunciamiento con los regimientos leales.', v:'S', bono:6, e:{S:+2,P:-3,L:-2,pr:+3},
     ok:{x:'Los leales llegan antes que los dudosos. El coronel es fusilado en el patio de armas; los demás oficiales aprenden a escribir menos.', e:{S:+3,A:+2,pr:-3}},
     ko:{x:'Los regimientos «leales» se quedan en el cuartel esperando a ver quién gana. Gana el coronel.', e:{S:-6,pr:+8}}},
    {t:REFT('Jurar una Carta antes de que sea tarde.'), cond:REFC, v:'L', reg:1, bono:0, e:{L:+2},
     ok:{x:'Juras la Carta con una sonrisa de cumpleaños. El coronel brinda a tu salud y pide ser ministro.', e:{L:+4,P:+4,S:-2}},
     ko:{x:'Juras, pero no basta: quienes pedían una Carta ya piden otra cosa.', e:{pr:+6}}},
    {t:'Comprar al regimiento: pagas atrasadas y ascensos.', v:'B', bono:3, e:{te:-1.1,S:+4},
     ok:{x:'Un regimiento con la paga al día es un regimiento que no se pronuncia. Esta vez.', e:{S:+3,ac:-2}},
     ko:{x:'Cobran… y se pronuncian igual. Es el negocio más rentable de su carrera.', e:{S:-3,te:-.5}}},
    {t:'Pedir ayuda a {patron}.', v:'A', patron:12, e:{pt:-4,ac:+8}, cond:E=>!!E.rei.patron,
     ok:{x:'Una escuadra se deja ver en el puerto. El coronel «recapacita».', e:{rel:+4}},
     ko:{x:'La ayuda llega con un despacho diplomático… y demasiado tarde.', e:{pt:-4}}}
  ]});

/* ═════════ 1830 ═════════ */
pru({ id:'p1830', anio:1830, tit:'Las Tres Gloriosas', ic:'barricada', tipo:'rev', dif:52, letal:true,
  pesos:{P:.3,S:.3,L:.2,B:.2},
  presagio:'Los periódicos de la capital vecina se vuelven más atrevidos cada semana. El ministro del Interior duerme con una pistola bajo la almohada.',
  txt:'París ha encendido el reguero: tres días de barricadas han echado a un rey que no supo leer los periódicos. En {reino}, los cafés cuentan los días y los cuarteles, los fusiles. {vL} te trae un mapa de Europa con las coronas rotas marcadas en rojo; ya hay tres.',
  ops:[
    {t:'Reforzar el orden: prohibir reuniones, doblar las guardias y vigilar la imprenta.', v:'S', bono:5, e:{S:+2,P:-5,L:-3,pr:+5},
     ok:{x:'Las barricadas no llegan a levantarse. Quedan cárceles llenas, periódicos clausurados y un clima de funeral en los cafés.', e:{S:+3,A:+2,P:-2}},
     ko:{x:'Cada prohibición enciende un panfleto. El fuego se extiende más rápido que los gendarmes.', e:{P:-5,S:-3,pr:+8}}},
    {t:REFT('Otorgar una Carta y convocar una cámara consultiva.'), cond:REFC, v:'L', reg:1, bono:2, e:{L:+3,P:+2},
     ok:{x:'La Carta sale en los periódicos al día siguiente. Los liberales celebran; los ultras recuerdan quién no la pidió.', e:{L:+4,P:+3}},
     ko:{x:'La Carta se publica, pero ya nadie la lee. Hay otras proclamas más interesantes.', e:{pr:+5}}},
    {t:'Llamar al ministerio a los liberales moderados.', v:'L', bono:4, e:{L:+5,P:+3,A:-3,S:-2},
     ok:{x:'Dos abogados de renombre asumen carteras. En la plaza se aplaude; en la sacristía, se toma nota.', e:{L:+3,P:+2}},
     ko:{x:'Los liberales aceptan los cargos y piden más. Los ultras lo toman por una rendición.', e:{S:-3,A:-2,pr:+4}}},
    {t:'Salir a la calle: recorrer la capital sin escolta y escuchar a la gente.', v:'P', bono:5, e:{P:+5,pr:+3}, cond:E=>S_ca(E)>=45||'Tu carisma no alcanza para ese riesgo.',
     ok:{x:'El rey entre la multitud es una imagen nueva. Aplausos, algún grito y un panadero que le regala un pan.', e:{P:+6,af:+4}},
     ko:{x:'Una piedra, un grito, un cordón de guardias empujando. La imagen vuelve a los periódicos al día siguiente… y no por lo mejor.', e:{P:-4,es:+6}}}
  ]});
function S_ca(E){ const m=C.S.Familia.mon(E); return m?m.ca:50; }

/* ═════════ 1848 ═════════ */
pru({ id:'p1848', anio:1848, tit:'La primavera de los pueblos', ic:'barricada', tipo:'rev', dif:66, letal:true,
  pesos:{P:.3,S:.25,L:.2,B:.15,A:.1},
  presagio:'Una crisis de la patata, un invierno cruel y una cuenta de panaderías en bancarrota. En cualquier capital europea el chispazo podría llegar mañana.',
  txt:'Febrero en París, marzo en Viena y Berlín, abril en Budapest. La oleada llega a {reino} con un retraso de dos semanas. En la plaza principal se oyen discursos y en las ventanas del palacio, el eco. {vP} lo resume: «O prometen o disparan».',
  ops:[
    {t:'Disparar primero: estado de sitio y regimientos en las plazas.', v:'S', bono:5, e:{S:+2,P:-6,L:-4,pr:+6},
     ok:{x:'Después de dos noches de fusiles la plaza queda vacía. Los muertos no se cuentan en voz alta; las listas de sospechosos, sí.', e:{S:+4,A:+3,P:-3}},
     ko:{x:'El pueblo no se dispersa y el ejército, tampoco se decide. El mando titubea y la revolución adquiere ritmo.', e:{S:-7,P:-6,pr:+10}}},
    {t:REFT('Prometer una constitución y reformar el sufragio.'), cond:REFC, v:'L', reg:1, bono:4, e:{L:+3,P:+2,A:-2},
     ok:{x:'Los manifestantes aplauden desde la plaza. Los más radicales murmuran que no basta; los moderados abren las puertas del palacio.', e:{L:+5,P:+5,S:-2}},
     ko:{x:'La promesa llega justo a tiempo para parecer un miedo. Los más radicales la queman junto a un retrato del ministro.', e:{pr:+5}}},
    {t:'Entregar la cabeza del ministro más odiado y formar un gobierno liberal.', v:'L', bono:5, e:{L:+4,P:+4,A:-3,S:-2},
     ok:{x:'El ministro es destituido ante un altavoz de multitudes. La muchedumbre aplaude a gritos; el ministro, desde su carruaje, a ti.', e:{P:+4,L:+3}},
     ko:{x:'Con la cabeza no basta: la gente quiere el trono. El gobierno nuevo se sienta sobre un volcán.', e:{pr:+5,L:-2}}},
    {t:'Pedir ayuda a {patron} y refugiar a la Casa mientras amaina.', v:'A', patron:10, e:{pt:-5,ac:+10,P:-3,cx:-.6}, cond:E=>!!E.rei.patron,
     ok:{x:'Tropas aliadas ocupan las puertas de la capital. «La corona es nuestra», dice un jefe extranjero. «Pero es vuestra», añade.', e:{S:+3,rel:+5}},
     ko:{x:'La ayuda sale tarde y llega a una capital que ya ha cambiado de mano.', e:{pt:-6}}}
  ]});

/* ═════════ 1859 / 1866 — guerras de unificación ═════════ */
pru({ id:'p1866', anio:1866, tit:'El tablero se mueve', ic:'canon', tipo:'guerra', dif:52, letal:true, esc:['continental','atlantico','alpino'],
  pesos:{S:.45,B:.2,P:.2,L:.15},
  presagio:'Un canciller sin escrúpulos prepara una guerra «corta y rentable». Todos los embajadores preguntan por la movilización de los ferrocarriles.',
  txt:E=> E.meta.esc==='alpino'
    ? 'Dos grandes vecinos van a la guerra y tu principado queda en medio, con las fronteras abiertas, un cuerpo de guardia de sesenta hombres y una fama de prudente. {vS} resume: «No podemos ganar. Podemos decidir a quién perdemos».'
    : 'Dos grandes vecinos van a la guerra. El telégrafo trae noticias cada hora y ninguna es buena para un reino mediano. {vS} despliega el mapa: «O nos mueven, o nos mueven los demás».',
  ops:[
    {t:'Movilizar el ejército y entrar con el bando que parezca más fuerte.', v:'S', bono:3, e:{S:+2,te:-1.5},
     guerra:{tipo:'nacional', nom:'La guerra de las siete semanas', dur:1, mag:1, rival:{nom:'el bando contrario',fuerza:60}, txt:'Los ferrocarriles movilizan a doscientos mil hombres en una semana.'},
     ok:{x:'Eliges ganador. La guerra dura siete semanas y la paz se firma con tu nombre en el anexo.', e:{pt:+8,S:+5,gl:+8,P:+3}},
     ko:{x:'Eliges perdedor. Siete semanas bastan para que un reino mediano descubra lo que cuesta un error de cálculo.', e:{pt:-8,S:-6,P:-3,te:-1,de:+1.5}}},
    {t:'Proclamar la neutralidad armada y reforzar las fronteras.', v:'S', bono:2, e:{te:-.6,S:+1},
     ok:{x:'Nadie te ataca porque nadie quiere abrir otro frente. Hay quien ve cobardía; casi todos, cordura.', e:{pt:+2,B:+3,P:+1}},
     ko:{x:'Tu neutralidad no resulta tan convincente como tu mapa: las tropas de ambos bandos cruzan tu territorio.', e:{pt:-4,P:-3,S:-3}}},
    {t:'Ofrecer tu capital como sede de las negociaciones.', v:'L', bono:5, e:{pt:+3,L:+2,cx:-.3},
     ok:{x:'Tu capital se llena de embajadores, periodistas y espías. La paz que se firma lleva el nombre de tu ciudad.', e:{pt:+8,L:+3,B:+3}},
     ko:{x:'Los dos bandos dan las gracias con cortesía exquisita y firman en otro sitio.', e:{pt:-1}}},
    {t:'Pedir garantías a {patron}.', v:'B', patron:12, e:{pt:-3,ac:+6}, cond:E=>!!E.rei.patron,
     ok:{x:'Una nota diplomática en tres idiomas sirve de escudo. Nadie cruza tus fronteras.', e:{rel:+3}},
     ko:{x:'La nota llega con retraso y con tinta sospechosamente suave.', e:{pt:-3}}}
  ]});

/* ═════════ 1871 ═════════ */
pru({ id:'p1871', anio:1871, tit:'La Comuna y sus ecos', ic:'barricada', tipo:'rev', dif:46, letal:true,
  pesos:{S:.4,P:.3,L:.15,B:.15},
  presagio:'Una derrota militar, una capital sitiada y el espectro de «la Internacional». Las policías de media Europa se pasan listas de agitadores.',
  txt:'París se proclama «Comuna». En diez días llegan a tu capital los primeros emisarios y los primeros panfletos. La prensa conservadora exige que se cierren las sociedades obreras; la liberal, que se escuche a quienes las forman.',
  ops:[
    {t:'Prohibir las asociaciones obreras y deportar a los agitadores.', v:'S', bono:5, e:{S:+2,P:-5,L:-3,pr:+5},
     ok:{x:'Se decreta el orden y el orden se cumple. La policía conoce ya todas las imprentas clandestinas del reino.', e:{S:+3,A:+2,B:+2}},
     ko:{x:'Las asociaciones se hacen clandestinas y se vuelven más peligrosas. Cada deportado es un mártir con imprenta.', e:{P:-4,pr:+7}}},
    {t:'Legalizar los sindicatos y abrir la mesa a los trabajadores.', v:'P', bono:3, e:{P:+4,B:-3,A:-2,L:+2},
     ok:{x:'La mesa se llena de obreros con corbata nueva. Los patronos protestan; las barricadas se quedan sin pretexto.', e:{P:+5,L:+3}},
     ko:{x:'Los obreros se sientan a la mesa… y vuelven a levantarse de ella a la semana. El experimento no gusta a nadie.', e:{B:-3,P:-1,pr:+3}}},
    {t:'Dirigir la furia hacia afuera: exaltar el patriotismo y las glorias de la Casa.', v:'A', bono:3, e:{S:+3,A:+2,pr:-2,te:-.4},
     ok:{x:'Desfiles, himnos y un enemigo conveniente. La indignación se desvía; la factura, no.', e:{P:+3,S:+3}},
     ko:{x:'La retórica suena a hueco. En la calle se leen otros panfletos.', e:{P:-2}}},
    {t:'Pedir consejo al «viejo zorro»: que {vL} negocie en la sombra.', v:'L', bono:4, e:{L:+2},
     ok:{x:'Una combinación de promesas, cargos y amenazas deja sin mando al comité de la capital. Todo sin un disparo.', e:{L:+4,pr:-4}},
     ko:{x:'{vL} negocia con quien no debía y se descubre el pastel. El escándalo es mayor que el motín.', e:{L:-4,es:+10}}}
  ]});

/* ═════════ 1873 — pánico bursátil (no letal) ═════════ */
pru({ id:'p1873', anio:1873, tit:'El pánico de la Bolsa', ic:'moneda', tipo:'quiebra', dif:46, letal:false,
  pesos:{B:.5,L:.2,P:.2,S:.1},
  presagio:'La especulación ferroviaria ha llegado al delirio: acciones que se multiplican por cuatro en un año. Cuando algo sube tan rápido, algún día baja.',
  txt:'Viena cae primero; Nueva York, después. Los bancos de {reino} cierran ventanillas y los inversores quemarán sus títulos como si fueran leña. {vB} propone tres remedios; todos cuestan dinero y uno, la fe en la Corona.',
  ops:[
    {t:'Abrir las arcas del Tesoro: rescatar los bancos grandes.', v:'B', bono:5, e:{te:-2.0,B:+4,de:+.5},
     ok:{x:'Los bancos siguen abiertos y los depositantes, tranquilos. Alguien te llama «el banquero del reino», y no es un halago.', e:{B:+4,L:+1,es:+3}},
     ko:{x:'El rescate llega tarde y se descubre que los bancos habían invertido en ferrocarriles imaginarios.', e:{B:-5,P:-3,te:-1}}},
    {t:'Dejar que el mercado se depure solo.', v:'L', bono:1, e:{B:-2,P:-2},
     ok:{x:'Quiebran los más débiles. Los demás compran sus activos a precio de saldo. Un reino sin ayudas, pero con memoria.', e:{B:+2,ec:-3}},
     ko:{x:'Quiebra una docena de bancos, la mitad de las fábricas cierra y la Plaza empieza a decir que {rey} no hizo nada.', e:{B:-7,P:-6,ec:-8,pr:+6}}},
    {t:'Un empréstito extranjero que lo cubra todo.', v:'A', patron:6, e:{de:+3,te:+3,ac:+10}, cond:E=>!!E.rei.patron,
     ok:{x:'Una casa bancaria extranjera acepta. Los intereses son altos, pero la caja está llena.', e:{B:+3,rel:+3}},
     ko:{x:'Los prestamistas ponen condiciones que parecen una tutela.', e:{de:+2,pt:-3,L:-2}}}
  ]});

/* ═════════ 1898 — el Desastre (sólo reino atlántico) ═════════ */
pru({ id:'p1898', anio:1898, tit:'El Desastre', ic:'barco', tipo:'guerra', dif:62, letal:true, esc:['atlantico'],
  pesos:{S:.45,B:.2,P:.25,L:.1},
  presagio:'Las colonias vuelven a levantarse y una potencia joven y bien armada mira el Atlántico con apetito. La flota lleva diez años sin renovación.',
  txt:'Las últimas colonias piden ya la independencia. Una potencia lejana ha enviado un telegrama de «buenos oficios» que huele a ultimátum. {vS} es franco: «Tenemos barcos viejos y generales con medallas. No son lo mismo que tener marina».',
  ops:[
    {t:'Combatir: salir a mar abierto con lo que hay.', v:'S', bono:-2, e:{te:-2.5},
     guerra:{tipo:'colonial', nom:'La guerra del Atlántico', dur:1, mag:1.1, letal:true, rival:{nom:'la potencia del otro lado del océano',fuerza:70}, txt:'La flota sale del puerto entre ovaciones y dudas.'},
     ok:{x:'Un milagro de tres batallas deja las colonias en tus manos, de momento. Hay quien lo llama victoria y quien lo llama empate.', e:{pt:+8,S:+6,gl:+10,P:+4,col:+5}},
     ko:{x:'La flota arde en dos tardes. La paz se firma con letra pequeña: las colonias, para otros; la humillación, para ti.', e:{pt:-12,S:-8,P:-6,col:-100,te:-1,de:+2}}},
    {t:'Negociar la salida: vender las colonias antes de perderlas.', v:'B', bono:5, e:{col:-100,te:+3,pt:-6,S:-3,A:-2},
     ok:{x:'Cobras un buen precio y evitas la humillación. En los cafés lo llaman «rendición con factura»; en la Bolsa, «liquidación ordenada».', e:{B:+6,P:-2,L:+2}},
     ko:{x:'El comprador paga menos de lo prometido y el pueblo te acusa de traición.', e:{P:-5,S:-4,pt:-4}}},
    {t:'Pedir la mediación de {patron}.', v:'L', patron:14, e:{pt:-4,ac:+5}, cond:E=>!!E.rei.patron,
     ok:{x:'{patron} impone una tregua. No se pierde la colonia… todavía.', e:{rel:+4,pt:+1}},
     ko:{x:'{patron} piensa que le conviene más la derrota que la tregua.', e:{pt:-7}}}
  ]});

/* ═════════ 1905 ═════════ */
pru({ id:'p1905', anio:1905, tit:'El ensayo general', ic:'barricada', tipo:'rev', dif:48, letal:true,
  pesos:{P:.3,S:.3,L:.2,B:.2},
  presagio:'Una guerra lejana ha salido mal, la hambruna ha vuelto a las ciudades y los obreros han descubierto la huelga general. La palabra «soviet» empieza a pronunciarse en voz baja.',
  txt:'Un domingo de enero una procesión de obreros pacíficos es disparada por la guardia en una capital lejana. Cinco días después, las huelgas llegan a tu reino. {vP} anota: «Las revoluciones se ensayan antes de estrenarse».',
  ops:[
    {t:'Reprimir la huelga: estado de excepción y arrestos.', v:'S', bono:4, e:{S:+2,P:-5,L:-3,pr:+5},
     ok:{x:'Los obreros regresan al trabajo. La policía registra mil quinientos nombres que no olvidará.', e:{S:+3,B:+3,P:-2}},
     ko:{x:'La represión transforma una huelga en un levantamiento. En tres días hay barricadas en cuatro barrios.', e:{P:-5,S:-3,pr:+8}}},
    {t:'Aprobar una reforma social: jornada de diez horas y seguros obreros.', v:'P', bono:4, e:{P:+5,B:-4,L:+2,te:-.8},
     ok:{x:'Una ley, una foto y un aplauso: los obreros vuelven a las fábricas y los patronos al club.', e:{P:+5,L:+3,B:-1}},
     ko:{x:'Los obreros reciben la reforma como un trofeo y piden más. Los patronos, indignados, reducen los turnos.', e:{B:-3,pr:+4}}},
    {t:REFT('Ofrecer un parlamento más amplio: ampliar el sufragio.'), cond:REFC, v:'L', reg:1, bono:3, e:{L:+3,P:+3},
     ok:{x:'Las urnas se llenan de nombres que nunca habían votado. Es el principio de un siglo de partidos.', e:{L:+4,P:+4}},
     ko:{x:'La concesión parece insuficiente: «Tarde y poco», titula {periodico}.', e:{pr:+5}}}
  ]});

/* ═════════ 1914 ═════════ */
pru({ id:'p1914', anio:1914, tit:'La Gran Guerra', ic:'canon', tipo:'guerra', dif:60, letal:true,
  pesos:{S:.4,P:.25,B:.2,L:.15},
  presagio:'Una carrera de armamentos sin precedentes, alianzas encadenadas como fichas de dominó y un archiduque que viaja en un coche descubierto. Todo está listo; sólo falta un pretexto.',
  txt:'Sarajevo, 28 de junio. Seis semanas después, Europa está en guerra. «Estará en casa por Navidad», prometen los generales, que no saben cuántas Navidades faltan. En el palacio llegan los telegramas por docenas. {vS} dice que hay que elegir bando ya; {vL}, que lo importante es elegir bien.',
  ops:[
    {t:'Entrar en la guerra del lado del bloque más fuerte.', v:'S', bono:3, e:{S:+2,te:-3.0,P:-2},
     guerra:{tipo:'mundial', nom:'La Gran Guerra', fin:1918, mag:1.4, rival:{nom:'los imperios enemigos',fuerza:70}, txt:'El reino entra en la guerra del lado del bloque más fuerte.'},
     ok:{x:'Tu ejército cumple y el bando que has escogido gana. Tu reino asiste a la paz con silla propia y una lista de cuatrocientos mil muertos.', e:{pt:+10,gl:+10,S:+3,P:-3,te:-1,de:+4}},
     ko:{x:'El frente se hunde, los obuses llegan a la capital y el pueblo exige saber por qué.', e:{pt:-8,S:-7,P:-7,te:-2,de:+4,pr:+10}}},
    {t:'Declarar la neutralidad, armada hasta los dientes.', v:'B', bono:4, e:{te:-1.2,S:+1,pt:-2},
     ok:{x:'Cuatro años de neutralidad vigilante: negocios con ambos bandos, hambre en las ciudades y una fortuna en las cuentas de unos pocos. El país no perdona ni olvida del todo.', e:{B:+5,P:-2,ec:+4,es:+4}},
     ko:{x:'La neutralidad se viola. Dos ejércitos cruzan tu frontera y ninguno pide permiso.', e:{pt:-5,S:-5,P:-4,te:-1.5}}},
    {t:'Mediar con el Papa y las demás cortes neutrales.', v:'A', bono:2, e:{A:+4,pt:+2,cx:-.3},
     ok:{x:'Una conferencia, un telegrama, una nota pontificia. La guerra sigue; pero el prestigio de la Casa sube unos puntos.', e:{A:+3,pt:+5,L:+2}},
     ko:{x:'Ningún beligerante escucha. «Cuando hay ruido de cañones, la diplomacia se queda muda».', e:{pt:-2}}},
    {t:'Renunciar al protagonismo: poner la Casa al servicio del hospital y la Cruz Roja.', v:'P', bono:3, e:{P:+4,cx:-1,pt:+3,A:+2},
     ok:{x:'La reina y las princesas visten el uniforme de enfermera. Los soldados heridos reciben visitas reales. La popularidad de la Casa sube, aunque no el frente.', e:{P:+5,af:+4,m:+1}},
     ko:{x:'La foto con el uniforme de enfermera circula junto a una lista de pérdidas. Ya no sabes si la sonrisa estuvo bien.', e:{P:+1}}}
  ]});

/* ═════════ 1917 ═════════ */
pru({ id:'p1917', anio:1917, tit:'La ola roja', ic:'barricada', tipo:'rev', dif:64, letal:true,
  pesos:{P:.35,S:.3,L:.2,B:.15},
  presagio:'Los soldados del frente leen la prensa de las trincheras y los obreros de la retaguardia, la de las fábricas. En el este, un imperio entero se tambalea.',
  txt:'El zar ha abdicado y en una estación de tren han detenido a un hombre bajito con barba. Hambre, motines en los cuarteles y una guerra que no termina: en {reino}, los consejos de soldados y obreros exigen paz, pan y tierra. {vP} dice: «Hay que escuchar. Pronto».',
  ops:[
    {t:'Reprimir con la guardia leal y cerrar los consejos.', v:'S', bono:3, e:{S:+2,P:-6,L:-4,pr:+6},
     ok:{x:'La guardia leal cumple, a un coste de sangre. La capital queda en silencio, y el silencio dura.', e:{S:+3,P:-3,A:+2}},
     ko:{x:'Los soldados se niegan a disparar. «Contra los nuestros, no». Lo demás es cuestión de horas.', e:{S:-8,P:-6,pr:+10}}},
    {t:REFT('Pactar la paz con los consejos y una constitución a medias.'), cond:REFC, v:'L', reg:1, bono:4, e:{L:+3,P:+4,S:-3},
     ok:{x:'Una constitución, un armisticio y una amnistía. Los consejos aceptan «provisionalmente» seguir bajo la Corona.', e:{L:+4,P:+5,pr:-6}},
     ko:{x:'La concesión es más pequeña que el rencor. Los consejos la rechazan con escarnio.', e:{pr:+6,L:-2}}},
    {t:'Dar tierras y pan: repartir las propiedades de la Corona.', v:'P', bono:5, e:{P:+6,cx:-2,A:-3,pat:{tierras:-4}},
     ok:{x:'La Casa se queda sin tierras y con un puñado de agradecidos. Un regalo de ese tamaño no se olvida.', e:{P:+6,af:+6,m:+1}},
     ko:{x:'Quienes recibieron la tierra piden la casa. Los que no, todo lo demás.', e:{P:-3,pr:+5}}},
    {t:'Huir hacia adelante: proclamar la nación y pedir a los soldados fidelidad.', v:'A', bono:2, e:{S:+3,A:+2},
     ok:{x:'Un discurso impecable y un uniforme limpio. Un regimiento aplaude; los demás miran al jefe de sus jefes.', e:{S:+2,P:+2}},
     ko:{x:'El discurso llega a oídos que ya no escuchan.', e:{S:-3,P:-3,pr:+5}}}
  ]});

/* ═════════ 1929 ═════════ */
pru({ id:'p1929', anio:1929, tit:'El Crac', ic:'moneda', tipo:'quiebra', dif:52, letal:true,
  pesos:{B:.4,L:.25,P:.25,S:.1},
  presagio:'Las bolsas se disparan como si el siglo fuera a durar eternamente. Los economistas más viejos tienen mala cara.',
  txt:'Jueves negro en Nueva York; viernes, en Londres; lunes, en tu capital. Los bancos cierran ventanillas, las fábricas, turnos, y las familias, cuentas. {vB} resume lo que es obvio: «Quien resista tres años, resiste cualquier cosa».',
  ops:[
    {t:'Cerrar el presupuesto: austeridad, recortes y confianza en el patrón oro.', v:'B', bono:3, e:{te:+1,B:+2,P:-5,ec:-4},
     ok:{x:'Se aprieta el cinturón y se conserva el crédito. El reino sufre, pero no quiebra.', e:{B:+4,L:+1,ec:-2}},
     ko:{x:'Con la austeridad, el paro sube y las calles se llenan de colas. La recesión se vuelve depresión.', e:{P:-6,B:-3,ec:-8,pr:+8}}},
    {t:'Gastar para salir de la crisis: obras públicas, subsidios y déficit.', v:'P', bono:4, e:{te:-2.0,de:+2,P:+4,ec:+3},
     ok:{x:'Carreteras, escuelas y embalses dan empleo a medio millón de personas. La deuda sube; el pueblo, también.', e:{P:+5,ec:+5,pg:+3}},
     ko:{x:'El gasto no basta y el déficit asusta a los acreedores.', e:{B:-4,ac:+8,de:+1}}},
    {t:'Dar poderes especiales a un gobierno de salvación y suspender el parlamento.', v:'S', bono:3, e:{S:+3,L:-6,P:-3,pr:+3},
     ok:{x:'El gobierno fuerte resuelve lo urgente y se queda con lo importante. Tendrás que decidir si vuelves a convocar elecciones.', e:{S:+3,B:+3,L:-3}},
     ko:{x:'Con los poderes especiales llegan los abusos. La crisis económica se convierte en crisis política.', e:{L:-5,P:-6,pr:+8}}},
    {t:'Pedir un préstamo a {patron}: crédito a cambio de reformas.', v:'A', patron:8, e:{te:+3,de:+2.5,ac:+6,pt:-3}, cond:E=>!!E.rei.patron,
     ok:{x:'La banca extranjera presta con condiciones exigentes. Al menos, presta.', e:{B:+3,rel:+3}},
     ko:{x:'Los banqueros extranjeros están en peor situación que los tuyos. No hay préstamo.', e:{pt:-3}}}
  ]});

/* ═════════ 1936 ═════════ */
pru({ id:'p1936', anio:1936, tit:'Camisas de colores', ic:'bandera', tipo:'golpe', dif:50, letal:true,
  pesos:{S:.4,L:.25,P:.25,A:.1},
  presagio:'Las calles se llenan de uniformes de partido, los periódicos se vuelven panfletos y los arsenales de milicias crecen a diario. El centro ya no sostiene.',
  txt:'Los camisas pardas, negras, azules y rojas se disputan las plazas. Ya no se discute en el parlamento, se discute con barras de hierro. Un general ambicioso ha mandado un mensaje cifrado: «Sólo necesito la bendición de palacio».',
  ops:[
    {t:'Bendecir al general: un gobierno fuerte que restablezca el orden.', v:'S', bono:3, e:{S:+4,A:+3,L:-5,P:-5,pr:+3,m:-1},
     ok:{x:'El orden vuelve, la ley se suspende y el general nunca pide permiso para nada. Con el tiempo se vuelve el verdadero soberano.', e:{S:+4,A:+2,L:-5,P:-4}},
     ko:{x:'El general hace su golpe, pero sin tu bendición: se nota en la calle y en las cancillerías.', e:{pt:-5,L:-3}}},
    {t:'Defender el orden constitucional: respaldar al parlamento y ordenar disolver las milicias.', v:'L', bono:4, e:{L:+4,S:-3,P:+2},
     ok:{x:'Los partidos aceptan desarmar a sus milicias a regañadientes. La Corona queda como árbitro.', e:{L:+5,P:+3,pr:-5}},
     ko:{x:'Las milicias no se disuelven. El parlamento queda paralizado y el árbitro, sin silbato.', e:{L:-4,P:-3,pr:+7}}},
    {t:'Formar un gobierno de concentración con todos los partidos moderados.', v:'P', bono:4, e:{L:+3,P:+2,S:-2},
     ok:{x:'Un gobierno gris, pero capaz. Los extremos pierden el atractivo de la protesta y la gente corriente vuelve a las urnas.', e:{L:+3,P:+3,pr:-6}},
     ko:{x:'Un gobierno de todos acaba sin ser de nadie.', e:{L:-2,P:-2,pr:+4}}},
    {t:'Pedir a {patron} que desanime a los conspiradores.', v:'A', patron:8, e:{pt:-3,ac:+4}, cond:E=>!!E.rei.patron,
     ok:{x:'Una llamada, un cónsul, un cheque. El general sale de viaje, de repente, a un balneario.', e:{rel:+2}},
     ko:{x:'{patron} está más ocupada con sus propios camisas que con los tuyos.', e:{pt:-3}}}
  ]});

/* ═════════ 1939 ═════════ */
pru({ id:'p1939', anio:1939, tit:'Otra vez la guerra', ic:'canon', tipo:'guerra', dif:62, letal:true,
  pesos:{S:.4,P:.25,B:.15,L:.2},
  presagio:'Un rearme descomunal, anexiones «pacíficas» y tratados que valen lo que el papel en que se firman. Los hombres que recuerdan 1914 miran el calendario con horror.',
  txt:'Las tropas cruzan las fronteras de madrugada, los aviones llenan el cielo y los noticieros del cine hablan de «guerra relámpago». {vS} te trae el mapa con las líneas del frente. {vL} te trae los resultados de los últimos plebiscitos. Ninguno es bueno.',
  ops:[
    {t:'Entrar en la guerra con los Aliados.', v:'S', bono:3, e:{S:+2,te:-3,P:-1},
     guerra:{tipo:'mundial', nom:'La Segunda Guerra Mundial', fin:1945, mag:1.5, rival:{nom:'el Eje',fuerza:75}, txt:'El reino entra en la guerra del lado de los Aliados.'},
     ok:{x:'Tu reino sufre, resiste y, al final, se sienta entre los vencedores. Las ruinas son reales; el prestigio también.', e:{pt:+10,gl:+10,S:+3,de:+4,P:+3}},
     ko:{x:'El frente se hunde en tres semanas. Los vencedores ocupan tu capital y nadie sabe cuánto tiempo se quedarán.', e:{pt:-8,S:-8,P:-7,te:-2,de:+4,pr:+12}}},
    {t:'Declarar la neutralidad armada.', v:'B', bono:2, e:{te:-1.5,pt:-2},
     ok:{x:'Sobrevives a la guerra a fuerza de negocios y silencios. Cuando acaba, tendrás que dar explicaciones a quienes no fueron tan afortunados.', e:{B:+4,ec:+3,P:-2,es:+5}},
     ko:{x:'Tu neutralidad es violada en el primer invierno. El invasor llega con buenos modales y malas intenciones.', e:{pt:-6,S:-6,P:-5,pr:+8}}},
    {t:'Cooperar con el vencedor: mantener la Corona a cambio de «facilidades».', v:'A', bono:5, e:{S:-3,P:-6,L:-4,pt:-6,m:-2},
     ok:{x:'La Corona sobrevive… como adorno de una ocupación. Cuando acabe la guerra, eso se pagará.', e:{S:+1,es:+10}},
     ko:{x:'La colaboración no es lo bastante valiosa para el ocupante. Te sustituye por otro.', e:{pr:+12,P:-6,es:+10}}},
    {t:'Salir al exilio con el gobierno y seguir la guerra desde el extranjero.', v:'L', bono:6, e:{S:-3,cx:-.6,P:-2,m:+1},
     ok:{x:'Desde Londres, la radio lleva tu voz a un reino ocupado. Al volver, la gente recuerda quién habló.', e:{P:+8,pt:+6,L:+4,af:+8}},
     ko:{x:'En el exilio, nadie te escucha, y en casa, nadie te echa de menos.', e:{P:-6,pt:-3}}}
  ]});

/* ═════════ 1946 ═════════ */
pru({ id:'p1946', anio:1946, tit:'El referéndum de la posguerra', ic:'urna', tipo:'plebiscito', dif:52, letal:true,
  pesos:{P:.5,L:.3,B:.1,A:.1},
  presagio:'Los vencedores prefieren un mapa político limpio, y los partidos de izquierda llegan en alza. Se han convocado referendos sobre la forma de Estado en media Europa.',
  txt:'Han vuelto las urnas. Los partidos de izquierda piden «la forma de Estado» en el mismo voto que los presupuestos. En algunas capitales los reyes ya han hecho las maletas. {vP} te entrega las encuestas: «No están mal. Ni bien. Esta vez cuenta cada gesto».',
  ops:[
    {t:'Hacer campaña a favor de la Corona: apelar a la estabilidad y la historia.', v:'A', bono:2, e:{A:+3,P:-1},
     ok:{x:'La Corona gana por once puntos. Los republicanos aceptan el resultado con la cara larga… y el mismo discurso.', e:{P:+4,L:+3,pr:-8}},
     ko:{x:'La campaña suena a pasado. Pierdes por poco, pero pierdes.', e:{P:-4,pr:+6}}},
    {t:'Comprometerse con una monarquía parlamentaria: renunciar a las prerrogativas.', cond:REFC2, v:'L', reg:2, bono:4, e:{L:+4,P:+4,A:-3,S:-4},
     ok:{x:'«Reinar sin gobernar» gana el referéndum. La Casa pierde poder y gana tiempo.', e:{L:+4,P:+5,pr:-8}},
     ko:{x:'Renunciaste a todo y aun así perdiste. Los vencedores se llevan la corona y el programa.', e:{P:-3,L:-2}}},
    {t:'Abstenerse y dejar que los partidos decidan.', v:'P', bono:-2, e:{L:+1},
     ok:{x:'El pueblo decide con sangre fría y vota Corona. Quizá por inercia, quizá por cálculo.', e:{L:+2,P:+2}},
     ko:{x:'Sin dueño, la campaña se la llevan los otros. Pierdes por goleada.', e:{P:-5,pr:+7}}},
    {t:'Presentar al heredero como símbolo de renovación.', v:'P', bono:3, e:{P:+3,A:-1},
     ok:{x:'Un príncipe joven, sonriente y sin pasado. La campaña funciona y el voto se divide en tres.', e:{P:+4,L:+2}},
     ko:{x:'El heredero no está a la altura. El electorado se queda mirando a la silla vacía.', e:{P:-3}}}
  ]});

/* ═════════ 1967 ═════════ */
pru({ id:'p1967', anio:1967, tit:'La noche de los coroneles', ic:'canon', tipo:'golpe', dif:44, letal:true,
  pesos:{S:.45,L:.25,P:.25,A:.05},
  presagio:'En el ejército se oye hablar de «reservistas patrióticos» y de «peligro rojo». El jefe de la policía política tiene una lista con tu nombre.',
  txt:'A las tres de la madrugada, tres coroneles ocupan la radio y cortan las comunicaciones. Anuncian un «gobierno de salvación nacional» y piden {alRey} que lo bendiga. En la antesala, el jefe de la guardia espera órdenes. En el patio, un tanque ya ha roto un macetero.',
  ops:[
    {t:'Aceptar el hecho consumado y jurar al «gobierno de salvación».', v:'S', bono:3, e:{S:+4,L:-8,P:-5,pt:-6,m:-2},
     ok:{x:'Los coroneles gobiernan; tú reinas, de manera decorativa. Dependerás de ellos hasta que otros los echen.', e:{S:+3,es:+8,L:-3}},
     ko:{x:'Los coroneles te necesitan menos de lo que creías. En dos años estás en un avión.', e:{pr:+10,es:+12,L:-4}}},
    {t:'Negarte: dirigir un mensaje al país y llamar a la lealtad del ejército.', v:'L', bono:5, e:{L:+4,P:+5,S:-4},
     ok:{x:'Tu voz por la radio llega a los cuarteles antes que el eco de los tanques. Los regimientos se desmarcan y los coroneles se quedan solos.', e:{L:+6,P:+8,af:+8,pr:-8}},
     ko:{x:'Los cuarteles no te escuchan. El mensaje, ni siquiera sale al aire.', e:{L:-3,P:-2,pr:+8}}},
    {t:'Pedir ayuda a {patron}: una escuadra y un telegrama.', v:'A', patron:12, e:{pt:-4,ac:+6}, cond:E=>!!E.rei.patron,
     ok:{x:'La flota se acerca a la costa y los coroneles recuerdan cuántos dólares dependen de esa flota.', e:{rel:+3,pt:+1}},
     ko:{x:'{patron} prefiere no meterse. «Un asunto interno», dice el comunicado.', e:{pt:-4}}}
  ]});

/* ═════════ 1981 ═════════ */
pru({ id:'p1981', anio:1981, tit:'La noche de los fusiles', ic:'canon', tipo:'golpe', dif:38, letal:true, cond:E=>E.reg>=3,
  pesos:{S:.4,L:.3,P:.3},
  presagio:'Rumores de «solución militar», ruidos de sables en cuarteles lejanos y un gobierno cada vez más débil. A alguien le parece buen momento.',
  txt:'Una tarde de febrero, con las cámaras de televisión encendidas, un teniente coronel entra en el parlamento con la pistola en la mano. El gobierno y los diputados se tiran al suelo; los tanques salen a las calles. Alguien de uniforme llama a palacio: «Esperamos instrucciones de Su Majestad».',
  ops:[
    {t:'Aparecer por televisión de uniforme y ordenar al ejército que respete la Constitución.', v:'L', bono:10, e:{L:+6,P:+8,S:-2},
     ok:{x:'A la una de la madrugada, el rey aparece por televisión. «La Corona no puede tolerar ninguna acción que pretenda interrumpir por la fuerza el proceso democrático». Los tanques regresan a los cuarteles. Es la noche que explica un reinado.', e:{L:+8,P:+10,af:+12,pr:-10}},
     ko:{x:'El mensaje sale tarde y los golpistas ya han pactado. Se evita el baño de sangre; no la humillación.', e:{L:-3,P:-2,pr:+6}}},
    {t:'Mantenerse neutral y esperar a que el golpe se aclare.', v:'S', bono:-4, e:{S:+1,L:-3},
     ok:{x:'El golpe se cae solo, por falta de apoyos. Quedas a salvo, pero la historia recordará que tardaste.', e:{L:-2,P:-3}},
     ko:{x:'El golpe triunfa. La Corona será, en adelante, la rehén de quien la dejó sola.', e:{S:+2,L:-8,P:-6,pr:+10}}},
    {t:'Negociar discretamente con los mandos para que se retiren.', v:'S', bono:4, e:{S:+2,L:+2},
     ok:{x:'Entre llamadas y pactos, el golpe se disuelve sin un disparo. El Parlamento retoma sus asuntos esa misma noche.', e:{S:+3,L:+4,P:+3}},
     ko:{x:'Los golpistas quieren más garantías de las que se pueden dar.', e:{L:-3,pr:+5}}}
  ]});

/* ═════════ 2008 ═════════ */
pru({ id:'p2008', anio:2008, tit:'La gran recesión', ic:'moneda', tipo:'quiebra', dif:44, letal:true, cond:E=>E.reg>=2,
  pesos:{B:.35,P:.35,L:.3},
  presagio:'Las hipotecas de alto riesgo, los bancos que no se cuentan sus pérdidas y unos indicadores que nadie se atreve a leer en voz alta.',
  txt:'Cae un banco en Nueva York y media Europa se contagia. En {reino} se hunde la construcción, sube el paro y baja la fe. En los medios se discute si la Casa, con sus gastos y sus amistades, es parte del problema. {vP} te pasa una encuesta; el titular es duro.',
  ops:[
    {t:'Dar ejemplo: recortar el presupuesto de la Casa y publicar sus cuentas.', v:'P', bono:5, e:{cx:-.5,P:+5,L:+3,m:+1},
     ok:{x:'Las cuentas se publican, y no hay trampa. La Casa pierde comodidad y gana crédito.', e:{P:+6,L:+3,af:+6}},
     ko:{x:'La transparencia revela cosas que habrías preferido no mostrar.', e:{P:-3,es:+8}}},
    {t:'Respaldar al gobierno en sus recortes y pedir sacrificio nacional.', v:'L', bono:2, e:{L:+3,B:+3,P:-4},
     ok:{x:'El mensaje a la nación llega con voz serena. «No nos irá peor por reconocer el problema».', e:{L:+3,B:+3,P:-1}},
     ko:{x:'Hablas de sacrificios desde un palacio. Alguien lo nota.', e:{P:-6,es:+6}}},
    {t:'Mantener el perfil bajo y esperar a que pase.', v:'B', bono:0, e:{},
     ok:{x:'La tormenta pasa por encima de la Casa sin mojarla demasiado.', e:{}},
     ko:{x:'Sin una palabra de la Casa, el silencio parece desdén.', e:{P:-5,es:+5}}}
  ]});

/* ═════════ 2014 ═════════ */
pru({ id:'p2014', anio:2014, tit:'La crisis de legitimidad', ic:'urna', tipo:'plebiscito', dif:44, letal:true, cond:E=>E.reg>=2,
  pesos:{P:.5,L:.3,B:.1,A:.1},
  presagio:'Las encuestas dicen que la mitad del país duda de la monarquía. Hay quien llama a una consulta oficial y los partidos jóvenes no la rechazan.',
  txt:'Un escándalo tras otro ha dejado a la Casa en un lugar poco cómodo: la tercera fuerza política pide un referéndum sobre la forma de Estado. {vP} te trae las cifras: «Hay que mover algo. Hoy».',
  ops:[
    {t:'Abdicar en el heredero: una renovación generacional.', v:'P', bono:5, e:{P:+6,es:-10,af:+4},
     ok:{x:'Un rey nuevo, una frase corta y una foto con su familia. El país suspira. Casi se puede ver cómo se disuelve la crisis.', e:{P:+8,L:+3,af:+8,pr:-8}},
     ko:{x:'El relevo llega tarde y mal. El heredero hereda también los pecados de la Casa.', e:{P:-3,pr:+6}},
     fx:E=>{ if(S_her(E)) { const r=C.S.Familia.abdicar(E); if(r){ C.S.Cronica.anota(E,'abdica','Abdica '+C.S.Familia.nombreCompleto(E,r.viejo)+' en '+C.S.Familia.nombreCompleto(E,r.nuevo)+'.',4); } } }, cond:E=>!!S_her(E)||'No hay heredero.'},
    {t:'Pedir al gobierno una auditoría independiente de las cuentas de la Casa.', v:'L', bono:4, e:{L:+3,P:+3,cx:-.4},
     ok:{x:'La auditoría descubre irregularidades menores y ninguna grave. «La Casa tiene las cuentas más limpias de la capital», dice un periodista, a regañadientes.', e:{L:+4,P:+4,es:-6}},
     ko:{x:'La auditoría encuentra cosas que nadie esperaba. El escándalo se llama «Auditoría» y se queda en portada una semana.', e:{es:+12,P:-6}}},
    {t:'Aceptar el referéndum y hacer campaña abierta.', v:'P', bono:4, e:{P:+3,L:+2},
     ok:{x:'La Corona gana con cuatro puntos de ventaja. El resultado no es una despedida; es una renovación de contrato.', e:{P:+6,L:+4,pr:-10}},
     ko:{x:'La república gana por un puñado de votos. A las doce de la noche, el heredero llama a su padre: «Hay que empezar a hacer maletas».', e:{P:-4,pr:+8}}},
    {t:'Resistir: «No hay ninguna crisis; hay una campaña».', v:'A', bono:-3, e:{A:+2,P:-3},
     ok:{x:'La crisis se agota sola, como las tormentas de verano. Aun así deja barro en las calles.', e:{P:-1}},
     ko:{x:'Negarse a ver la crisis es el camino más corto para empeorarla.', e:{P:-5,es:+6,pr:+8}}}
  ]});
function S_her(E){ return C.S.Familia.her(E); }

/* ═════════ 2020 ═════════ */
pru({ id:'p2020', anio:2020, tit:'La pandemia', ic:'hospital', tipo:'sanitaria', dif:34, letal:false, cond:E=>E.reg>=1,
  pesos:{P:.4,L:.3,B:.3},
  presagio:'Un virus nuevo, un mercado lejano y unos expertos que piden prepararse. Casi nadie está preparado.',
  txt:'Ciudades en cuarentena, hospitales desbordados y un silencio de domingo en pleno martes. Los gobiernos improvisan; las casas reales, también. {vP} propone un mensaje a la nación. {vB} advierte de que «la caída del PIB va a dejar huella durante una década».',
  ops:[
    {t:'Dirigirte a la nación: un discurso breve, sin protocolo.', v:'P', bono:4, e:{P:+4,L:+2,af:+4},
     ok:{x:'Con la voz serena y sin corbata, la frase más repetida es «No estáis solos». La encuesta de la semana sube cuatro puntos.', e:{P:+5,af:+8,L:+2}},
     ko:{x:'El discurso llega demasiado tarde y el mismo día que otro país lanza una iniciativa. Pasa sin pena ni gloria.', e:{P:-1}}},
    {t:'Donar parte del patrimonio de la Casa a la sanidad.', v:'B', bono:5, e:{cx:-1.5,P:+5,m:+1},
     ok:{x:'Los hospitales anuncian la donación, y a los dos días la emulan tres grandes fortunas del reino.', e:{P:+6,af:+6,m:+1}},
     ko:{x:'La donación es menor de lo que el pueblo esperaba y el titular lo dice.', e:{P:-2}}},
    {t:'Aislar a la familia y mantener un perfil mínimo.', v:'L', bono:0, e:{},
     ok:{x:'La Casa pasa el año sin pena ni gloria. «Los reyes también tienen derecho a no hacer nada».', e:{}},
     ko:{x:'Mientras la gente cuenta muertos, los palacios están cerrados. La desconexión se nota.', e:{P:-5,es:+5}}}
  ]});
})();
