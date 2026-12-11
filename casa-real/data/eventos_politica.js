/* CASA REAL, S. A. — eventos de régimen y política: cartas, sufragio, gobiernos, discursos y la acción de oro */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const ev=D.ev, H=D.H;

/* ═════════ EL TRINQUETE: CARTA, SUFRAGIO, PARLAMENTO ═════════ */
ev({ id:'peticion_carta', tit:'Una petición de Carta', tipo:'pol', ic:'carta', a:[1815,1900], rg:[0,0], w:1.5, cd:5,
  txt:'Una comisión de abogados, comerciantes y propietarios llega al palacio con un pliego de mil firmas. Piden una carta que garantice libertades civiles, una cámara consultiva y un presupuesto que se discuta antes de pagarse. {vL} cree que la petición es moderada. {vA} cree que todas las peticiones lo son hasta que dejan de serlo.',
  ops:[
    {t:'Otorgar una Carta desde el trono.', v:'L', reg:1, e:{P:+2}, x:'La Carta se promulga con campanas y un Te Deum. Algunos la llaman «regalo»; otros, «concesión».'},
    {t:'Aplazar: prometer un estudio por una comisión real.', v:'B', e:{L:-1,P:-1}, az:[{p:.35,e:{pr:+4,L:-2},x:'Los firmantes ven en el aplazamiento una burla. La siguiente petición vendrá con más firmas.'}], x:'La comisión se reúne dos veces y se disuelve por «motivos técnicos».'},
    {t:'Rechazar y vigilar a los firmantes.', v:'S', e:{S:+2,A:+2,L:-3,P:-3,pr:+4}, x:'Los firmantes salen de palacio con los nombres anotados en una libreta.'}
  ]});

ev({ id:'peticion_sufragio', tit:'Sufragio y presupuesto', tipo:'pol', ic:'urna', a:[1840,1935], rg:[1,1], w:1.5, cd:6,
  txt:'El Parlamento de propietarios ya no es suficiente. La nueva burguesía y las clases medias piden votar. Los conservadores temen el «gobierno de la multitud». {vL} propone ampliar el sufragio y que la Corona nombre ministros que cuenten con mayoría. {vS} propone que no se toque nada.',
  ops:[
    {t:'Ampliar el sufragio y hacer responsable al gobierno ante el Parlamento.', v:'L', reg:1, e:{P:+2,L:+2}, x:'Se promulga una nueva ley electoral. En las urnas aparecen por primera vez los zapateros y los tipógrafos.'},
    {t:'Una reforma limitada: censo reducido y presupuesto en común.', v:'B', e:{L:+2,P:+1,B:+2}, x:'Una concesión suficiente para calmar, insuficiente para satisfacer.'},
    {t:'Resistir: reforzar el voto censitario.', v:'S', e:{S:+2,A:+1,L:-3,P:-4,pr:+5}, x:'El censo se endurece. Los clubes políticos pasan a la clandestinidad.'}
  ]});

ev({ id:'parlamentarismo', tit:'La responsabilidad ministerial', tipo:'pol', ic:'ley', a:[1870,1950], rg:[2,2], w:1.4, cd:6,
  txt:'Los partidos reclaman que los ministros respondan ante el Parlamento y no ante la Corona. Los viejos cortesanos recuerdan que un rey que renuncia a nombrar a sus ministros es un rey que renuncia a casi todo. {vL} asegura que «una Corona que sabe retirarse a tiempo puede quedarse para siempre».',
  ops:[
    {t:'Aceptar la responsabilidad ministerial.', v:'L', reg:1, e:{L:+3,P:+2}, x:'En el discurso del trono se lee una frase nueva: «Mis ministros responden ante el Parlamento». Es una revolución, en letra pequeña.'},
    {t:'Aplazar: hacer reformas parciales sin reconocer el principio.', v:'B', e:{L:-1,P:-1}, az:[{p:.3,e:{pr:+5,L:-2},x:'La oposición presenta una moción de censura que no puedes ignorar.'}], x:'Se reforma sin reformar. La oposición se impacienta.'},
    {t:'Rechazar: la Corona nombra a sus ministros.', v:'S', e:{S:+2,A:+2,L:-4,P:-4,pr:+6}, x:'El conflicto con el Parlamento se enquista.'}
  ]});

ev({ id:'crisis_ministerial', tit:'Cae el gobierno', tipo:'pol', ic:'sobre', a:[1850,2026], rg:[2,3], w:1.3, cd:6,
  txt:'El gobierno ha perdido una votación decisiva y ha presentado la dimisión. El jefe de la oposición pide ser llamado. Los notables piden un gobierno de concentración. El jefe del gobierno saliente pide la disolución de las cámaras. {vL} te trae un listado de nombres, y todos, a su manera, tienen razón.',
  ops:(E,ctx)=>{
    const ops=[
      {t:'Llamar al líder de la oposición y encargarle el gobierno.', v:'L', e:{L:+2,P:+1}, x:'El nuevo presidente del Consejo jura. El saliente se retira con sonrisas y rencores.', fx:E=>{ const alt=Object.keys(D.EP.GOB).filter(k=>k!==E.gob && E.anio>=D.EP.GOB[k].desde && E.anio<=D.EP.GOB[k].hasta); if(alt.length) S.Regimen.setGob(E,U.pick(E,alt)); }},
      {t:'Mantener al gobierno saliente con una reorganización.', v:'S', e:{S:+1,L:-2,pr:+2}, x:'Los mismos ministros con otras carteras. La oposición se indigna.'}
    ];
    ops.push({t:'Formar un gabinete de técnicos y personalidades.', v:'B', e:{B:+3,L:-1,P:-1}, x:'Un gobierno gris, con buen currículo y poco carisma.', fx:E=>{ S.Regimen.setGob(E,'orden'); }, cond:E=>E.anio>=1900});
    if(E.reg===2) ops.push({t:'Disolver las cámaras y convocar elecciones.', v:'P', e:{L:-1,P:+1,pr:+2}, x:'Nuevas urnas, nuevas esperanzas.', fx:E=>{ if(E.parl) E.parl.prox=E.anio+1; }});
    return ops;
  }});

ev({ id:'veto_ley', tit:'Una ley que repugna a la conciencia', tipo:'pol', ic:'ley', a:[1860,2026], rg:[2,4], w:.9, cd:20,
  txt:(E)=>{
    const y=E.anio;
    const ley = y<1920 ? 'el matrimonio civil obligatorio' : y<1990 ? 'el divorcio' : 'la eutanasia y el aborto';
    return 'El Parlamento ha aprobado una ley sobre '+ley+'. A la Corona le toca sancionarla. {vA} asegura que firmarla es un pecado. {vL} asegura que no firmarla es otro, de un tipo distinto. {vP} calcula los titulares de ambas opciones.';
  },
  ops:(E,ctx)=>[
    {t:'Sancionar la ley: la Corona no se opone a la voluntad del Parlamento.', v:'L', e:{L:+3,P:+2,A:-4,m:+1}, x:'La firma se estampa con una mano que no tiembla. Un obispo cierra su sede en señal de duelo.'},
    {t:E.reg>=3?'Acción de oro: negarse a firmar «por razones de conciencia».':'Vetar la ley y devolverla al Parlamento.', v:'A', oro:E.reg>=3, e:{A:+5,L:E.reg>=3?-8:-4,P:E.reg>=3?-5:-3,S:+1,es:E.reg>=3?+6:+2,m:E.reg>=3?-1:0},
     x:E.reg>=3?'Es una prerrogativa que existe y no debe usarse. El Parlamento resuelve el problema: declara que el rey «no puede reinar» durante veinticuatro horas, firma la ley sin él y lo restituye.':'El veto se interpreta como lo que es: un aviso de que la Corona aún cuenta.'},
    {t:'Pedir una segunda lectura con enmiendas.', v:'B', e:{L:+1,A:-1}, x:'El texto se suaviza lo justo para que todos puedan decir que han ganado.'}
  ]});

ev({ id:'crisis_institucional', tit:'Un parlamento sin mayoría', tipo:'pol', ic:'urna', a:[1920,2026], rg:[3,4], w:.9, cd:12,
  txt:'Las urnas no han dado mayoría a nadie. Tres meses de negociaciones han fracasado y los líderes de los partidos se echan la culpa unos a otros. Una nueva elección parece inevitable. Los ciudadanos dudan de que el sistema funcione. {vL} te recuerda que la Constitución sólo te asigna un papel: proponer un candidato.',
  ops:[
    {t:'Proponer al líder de la lista más votada.', v:'L', e:{L:+2}, az:[{p:.5,e:{L:+3,pr:-4},x:'El candidato logra la investidura tras dos votaciones.'},{p:.3,e:{L:-2,pr:+4},x:'El candidato fracasa en la investidura. Se vuelve a empezar.'}], x:'Una ronda de consultas, una propuesta y una votación.'},
    {t:'Pedir a los partidos que busquen un candidato de consenso.', v:'P', e:{L:+2,P:+1}, az:[{p:.45,e:{L:+3},x:'Surge un candidato de consenso, discreto y capaz.'}], x:'Los partidos aceptan, a regañadientes, buscar una salida.'},
    {t:'Convocar nuevas elecciones sin proponer a nadie.', v:'S', e:{L:-1,P:-2,pr:+2}, x:'Las urnas se vuelven a abrir. La participación baja.', fx:E=>{ if(E.parl) E.parl.prox=E.anio+1; }}
  ]});

/* ═════════ DISCURSOS Y VIDA PÚBLICA ═════════ */
ev({ id:'discurso_anual', tit:'El discurso de fin de año', tipo:'pol', ic:'micro', a:[1900,2026], rg:[2,4], w:1.2, cd:3,
  txt:'Una vez al año, la Corona habla a la nación. Cuatro minutos, un guion y un país que aún no sabe si espera consuelo o reproches. {vP} lleva dos borradores. {vL} un tercero. {vA} dice que se rece antes.',
  ops:[
    {t:'Un mensaje institucional: constitución, concordia y servicio.', v:'L', e:{L:+3,pr:-2,P:+1}, mod:{id:'disc_inst',n:'Discurso institucional',a:2,t:{L:+1.5},ic:'ley'}, x:'Un discurso sobrio. Los comentaristas lo llaman «correcto»; el pueblo, «largo».'},
    {t:'Un mensaje social: pobreza, empleo y desigualdad.', v:'P', e:{P:+4,B:-2,af:+2}, mod:{id:'disc_social',n:'Discurso social',a:2,t:{P:+1.5,B:-.5},ic:'plaza'}, x:'El discurso gusta en las calles y escuece en los consejos de administración.'},
    {t:'Un mensaje tradicional: familia, fe y patria.', v:'A', e:{A:+3,S:+1,P:-1,L:-1}, mod:{id:'disc_trad',n:'Discurso tradicional',a:2,t:{A:+1.5,S:+1},ic:'altar'}, x:'Un discurso con eco en el campo y la sacristía.'},
    {t:'Un mensaje cercano y personal: la Casa habla como una familia.', v:'P', e:{P:+3,af:+4,A:-1}, mod:{id:'disc_pers',n:'Discurso cercano',a:2,t:{P:+1},ic:'corona'}, x:'Las frases improvisadas son las más citadas al día siguiente.'}
  ]});

ev({ id:'partido_republicano', tit:'Un partido republicano gana votos', tipo:'pol', ic:'urna', a:[1880,2026], rg:[2,4], w:1, cd:10,
  txt:'En las últimas elecciones, un partido que pide abiertamente «la república» ha pasado del dos al nueve por ciento. Sus líderes son jóvenes, simpáticos y ambiciosos. Cada semana lanzan una nueva encuesta sobre la monarquía. {vP} las lee en voz alta, con cara de funeral.',
  ops:[
    {t:'Reunirse con sus líderes y escuchar sus razones.', v:'L', e:{L:+2,P:+2,A:-1}, az:[{p:.25,e:{es:+6,A:-2},x:'La reunión se filtra y los monárquicos protestan.'}], x:'Una cena discreta y dos horas de conversación. Los líderes no se convierten; pero tampoco se enfurecen.'},
    {t:'Dar ejemplo de austeridad: reducir la lista civil y abrir las cuentas.', v:'P', e:{cx:-.4,P:+4,L:+2,es:-3,m:+1}, x:'Una Casa más modesta y más transparente. La encuesta mejora tres puntos.'},
    {t:'Desentenderse y confiar en la inercia institucional.', v:'A', e:{P:-2}, az:[{p:.3,e:{P:-3,pr:+4},x:'La inercia, en este caso, empuja en la dirección equivocada.'}], x:'La Casa se encoge de hombros. Las encuestas no.'}
  ]});

ev({ id:'elecciones_fraude', tit:'Fraude en las urnas', tipo:'pol', ic:'urna', a:[1850,1925], rg:[1,2], w:1, cd:8,
  txt:'Cuando abren las urnas, aparecen más votos que votantes. Los caciques provinciales reparten favores, los delegados compran papeletas y el Ministerio de la Gobernación se dedica a «orientar» a los electores. {vL} se tapa la cara. {vS} se encoge de hombros: «Es cómo se hace».',
  ops:[
    {t:'Ordenar una investigación y castigar a los responsables.', v:'L', e:{L:+3,P:+3,S:-1,co:-4}, x:'Una docena de caciques destituidos y una ley electoral reformada. Los viejos zorros recordarán el nombre.'},
    {t:'Dejarlo pasar: «Todos lo hacen».', v:'B', e:{L:-3,P:-3,co:+4}, x:'Las elecciones se «validan». Los periódicos de oposición abren con fotos de las urnas.'},
    {t:'Pedir una reforma electoral gradual.', v:'P', e:{L:+1,P:+1}, x:'Una comisión redacta una propuesta que será aprobada dentro de cinco años.'}
  ]});

ev({ id:'prensa_libertad', tit:'La prensa pide libertad', tipo:'pol', ic:'pluma', a:[1815,1930], rg:[0,2], w:1.1, cd:7,
  txt:'Los tres diarios más leídos han publicado el mismo día una editorial conjunta pidiendo el fin de la censura previa. {vP} afirma que hay veinte periódicos clandestinos y que son peores. {vS} afirma que el orden se acaba cuando el papel puede decir lo que quiera.',
  ops:[
    {t:'Levantar la censura previa y conceder libertad de imprenta.', v:'P', e:{P:+4,L:+3,A:-2,S:-1,es:+4}, x:'Dos semanas más tarde hay dieciséis periódicos nuevos y tres sátiras del soberano.', fx:E=>{ H.dial(E,'prensa',2); }},
    {t:'Mantener la censura pero relajar los criterios.', v:'B', e:{P:+1,L:+1}, x:'Los censores leen con menos entusiasmo y publican más erratas.', fx:E=>{ H.dial(E,'prensa',1); }},
    {t:'Reforzar la censura y cerrar los diarios más díscolos.', v:'S', e:{S:+2,A:+2,P:-4,L:-3,pr:+3}, x:'Los periódicos clausurados reaparecen con otro nombre.', fx:E=>{ H.dial(E,'prensa',0); }}
  ]});

ev({ id:'iglesia_concordato', tit:'La Santa Sede propone un concordato', tipo:'pol', ic:'altar', a:[1815,1950], rg:[0,2], w:1, cd:20,
  txt:'El nuncio apostólico llega con un borrador de concordato: la Iglesia conserva sus fueros, controla la enseñanza y recibe una dotación fija; el Estado nombra a los obispos con aprobación de Roma. {vA} tiene los ojos húmedos. {vL} lee el texto con lupa.',
  ops:[
    {t:'Firmar el concordato.', v:'A', e:{A:+6,L:-3,P:-2,te:+.4}, x:'Roma envía una bendición y una factura en forma de privilegios.', fx:E=>{ H.dial(E,'iglesia',2); }},
    {t:'Negociar un concordato limitado.', v:'B', e:{A:+2,L:-1}, x:'El nuncio se retira satisfecho a medias.', fx:E=>{ H.dial(E,'iglesia',1); }},
    {t:'Rechazar y subordinar la Iglesia al Estado.', v:'L', e:{A:-6,L:+3,P:+1,S:-1}, x:'El nuncio sale con la cara desencajada. Las campanas de la catedral repican esa noche en señal de protesta.', fx:E=>{ H.dial(E,'iglesia',0); }}
  ]});

ev({ id:'universidad', tit:'Revuelta en la universidad', tipo:'pol', ic:'libro', a:[1830,2026], w:1, cd:8,
  txt:'Los estudiantes han tomado la facultad. Piden libertad de cátedra, nuevas becas y la destitución de un rector que jura no haber leído nunca a los autores que prohíbe. {vP} dice que los jóvenes son siempre peores y mejores a la vez. {vS} pide acabar con los líos antes del lunes.',
  ops:[
    {t:'Enviar a la policía y restablecer el orden.', v:'S', e:{S:+2,P:-4,L:-2,pr:+3}, x:'Doscientos detenidos y una universidad en silencio.'},
    {t:'Aceptar parte de las demandas y destituir al rector.', v:'L', e:{L:+2,P:+3,A:-1,te:-.3}, x:'El rector dimite. El claustro aplaude… a medias.'},
    {t:'Visitar la universidad en persona y escuchar.', v:'P', e:{P:+3,af:+3}, cond:E=>E.anio>1900||false, az:[{p:.25,e:{es:+5,P:-2},x:'Los discursos de los estudiantes llegan a oídos poco amigos.'}], x:'Una tarde de preguntas incómodas y respuestas sinceras.'}
  ]});

ev({ id:'honores', tit:'Una lluvia de condecoraciones', tipo:'pol', ic:'medalla', a:[1815,1950], w:.8, cd:8,
  txt:'Un ministro propone conceder honores a quienes han servido bien a la Corona: dos generales, un banquero, un cardenal y un poeta. Es una práctica tan antigua como eficaz: unos honores bien repartidos valen más que veinte decretos. {vL} lleva la lista. {vB} tiene reparos con tres nombres.',
  ops:[
    {t:'Conceder honores con generosidad.', v:'A', e:{A:+2,S:+2,B:+2,cx:-.1,P:-1}, x:'Cuatro bandas, seis títulos y dos grandes cruces. Los agraciados te recordarán con cariño; los no agraciados, con memoria.'},
    {t:'Premiar sólo a los más meritorios, por criterios públicos.', v:'L', e:{L:+2,P:+1}, x:'Una lista corta, razonada y austera. Se la considera «diferente».'},
    {t:'Reservar los honores para ocasiones especiales.', v:'B', e:{}, x:'Los despachos de honores siguen sin tocar.'}
  ]});

ev({ id:'referendum_reforma', tit:'Un referéndum constitucional', tipo:'pol', ic:'urna', a:[1970,2026], rg:[3,4], w:.7, cd:20,
  txt:'El gobierno ha convocado un referéndum para reformar la Constitución. Entre las propuestas, una afecta a la sucesión (¿puede reinar una mujer antes que un hermano menor?), otra al papel de la Corona. {vL} te pide que te mantengas neutral. {vP} te pide que no.',
  ops:[
    {t:'Mantener una estricta neutralidad institucional.', v:'L', e:{L:+2}, x:'La Casa no dice nada. La reforma pasa con mayoría y sin sobresaltos.', fx:E=>{ if(E.suc!=='absoluta' && U.chance(E,.6)) { E.suc='absoluta'; S.Familia.actualizaHeredero(E); S.Cronica.anota(E,'ley','Se reforma la ley de sucesión: primogenitura absoluta.',3); } }},
    {t:'Apoyar discretamente la reforma de la sucesión.', v:'P', e:{P:+3,A:-1}, x:'Un gesto discreto y una frase: «La Casa respeta a quienes la forman».', fx:E=>{ E.suc='absoluta'; S.Familia.actualizaHeredero(E); S.Cronica.anota(E,'ley','Se reforma la ley de sucesión: primogenitura absoluta.',3); }},
    {t:'Pedir que la reforma no afecte a la Casa.', v:'A', e:{A:+1,P:-3,es:+2}, x:'La reforma se aprueba… menos para la Casa. La polémica dura un mes.'}
  ]});
})();
