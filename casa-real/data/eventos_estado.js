/* CASA REAL, S. A. — eventos del Estado: economía, orden público, exterior y los tres escenarios */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const ev=D.ev, H=D.H;

/* ═════════ ECONOMÍA Y HACIENDA ═════════ */
ev({ id:'cosecha_mala', tit:'Mala cosecha', tipo:'est', ic:'fuego', a:[1815,1914], w:1.1,
  txt:'Un verano de tormentas y un otoño de plagas han dejado los graneros a medias. El precio del pan se ha doblado en dos semanas y en los mercados hay mujeres con palos. {vP} avisa: «Con hambre no hay lealtad que dure».',
  ops:[
    {t:'Abrir los graneros reales y repartir pan.', v:'P', e:{te:-.5,P:+4,pr:-4,af:+3}, x:'Colas ordenadas, panaderos tranquilos y un par de elogios escritos en la pared.'},
    {t:'Importar grano y dejar actuar al mercado.', v:'B', e:{te:-.25,B:+2,P:-2,pr:+2}, x:'Llegan barcos con grano caro. Los comerciantes ganan, el pueblo aprieta.'},
    {t:'Fijar precios máximos y perseguir a los especuladores.', v:'S', e:{P:+2,B:-4,ec:-2,pr:-2}, x:'Se detiene a ocho acaparadores y se cuelga a uno. La escasez continúa, pero la rabia tiene destinatario.'},
    {t:'Organizar rogativas y procesiones.', v:'A', e:{A:+5,P:-1}, cond:E=>E.anio<1890, az:[{p:.5,e:{P:-3,pr:+3},x:'La lluvia llega, pero en otra provincia.'}], x:'El arzobispo encabeza la procesión descalzo. Los fieles rezan; los no tan fieles, también.'}
  ]});

ev({ id:'banqueros_prestamo', tit:'Los banqueros llaman a la puerta', tipo:'est', ic:'moneda', a:[1815,1990], w:1,
  txt:'Una casa bancaria con sucursales en cuatro capitales ofrece un empréstito generoso: tres millones a un interés que «sólo» parecerá usura a quien no mire las condiciones. {vB} lo tiene claro: «Con ese dinero nos arreglamos un lustro. Con esa deuda, nos arreglan ellos el siguiente».',
  ops:[
    {t:'Aceptar el empréstito: más caja hoy, más intereses mañana.', v:'B', e:{te:+3,de:+3,ac:+5,B:+3}, x:'Se firma en una notaría con muchos testigos. La caja queda llena y el balance, endeudado.'},
    {t:'Negociar un préstamo menor y con garantías.', v:'L', e:{te:+1.4,de:+1.4,ac:+2,B:+1},
     az:[{p:.35,e:{te:+1.6,de:+1.6},x:'Los banqueros ceden y duplican la cifra a un tipo mejor.'}], x:'Se acuerda un préstamo prudente con la renta de aduanas como garantía.'},
    {t:'Rechazar: «El reino se financia con sus propios impuestos».', v:'A', e:{B:-3,P:+1,pt:+1,m:+1}, x:'El banquero sale con las manos vacías… y con una excelente memoria.'}
  ]});

ev({ id:'ferrocarril', tit:'El ferrocarril pide paso', tipo:'est', ic:'tren', a:[1830,1914], w:1, cd:12,
  txt:'Un consorcio de ingenieros y banqueros propone tender la primera línea de ferrocarril entre la capital y el puerto. El ejército la quiere para mover tropas, los comerciantes para mover mercancías y el clero, para que no se mueva nadie en domingo. {vB} lleva el plano enrollado bajo el brazo.',
  ops:[
    {t:'Conceder la obra a un consorcio extranjero a cambio de un canon.', v:'B', e:{B:+4,pg:+4,ec:+3,te:+.8,conc:+.04,P:-1}, x:'La línea se inaugura en dos años. Los ingenieros extranjeros lo cobran todo, incluso las fotos.'},
    {t:'Construirla el Estado, con deuda y paciencia.', v:'L', e:{te:-1.5,de:+1.0,pg:+6,ec:+4,S:+2,P:+2}, x:'El Estado se endeuda, pero la red es suya. Los soldados llegan a la frontera en una tarde.'},
    {t:'Rechazar la «máquina del demonio» por motivos de orden y moralidad.', v:'A', e:{A:+4,B:-4,pg:-2,P:-2}, x:'Se escribe una pastoral contra el «caballo de hierro». Los comerciantes aplauden a regañadientes que la competencia no lo construya primero.', cond:E=>E.anio<1870}
  ]});

ev({ id:'huelga', tit:'Huelga en las fábricas', tipo:'est', ic:'fuego', a:[1855,1990], w:1.2, cd:6,
  txt:'Cuatro mil obreros han abandonado las fábricas de la capital. Piden jornada de diez horas, un salario que alcance y que dejen de multarlos por llegar tarde cuando el reloj de la fábrica va atrasado. Los patronos piden que el ejército «restablezca la libertad de trabajo». {vP} traduce: «Quieren hablar. Hablar es mucho más barato que disparar».',
  ops:[
    {t:'Mediar: sentar a obreros y patronos con un arbitraje del Estado.', v:'L', e:{P:+3,B:-1,L:+2,pr:-3}, x:'Tras cuatro semanas se firma un acuerdo que no satisface a nadie… y por eso funciona.'},
    {t:'Enviar al ejército a «garantizar la libertad de trabajo».', v:'S', e:{S:+2,B:+3,P:-6,pr:+6,m:-1}, az:[{p:.25,e:{P:-5,pr:+8,es:+8},x:'Un disparo mal dirigido deja doce muertos. Se les llamará «los mártires de la plaza».'}], x:'La fábrica reabre bajo vigilancia militar.'},
    {t:'Dejar que las partes se arreglen entre ellas.', v:'B', e:{B:+1,P:-2,pr:+3}, az:[{p:.4,e:{P:-3,pr:+5},x:'La huelga se extiende a cuatro ciudades.'}], x:'La huelga dura un mes y cede por agotamiento.'}
  ]});

ev({ id:'escandalo_ministro', tit:'Un ministro salpicado', tipo:'est', ic:'sobre', a:[1815,2026], w:1, cd:6,
  txt:'«{periodico}» publica que un ministro ha adjudicado contratos públicos a su cuñado, a su suegro y a un primo con el apellido cambiado. Las cartas son auténticas. {vL} da por cierto que el ministro no sobrevivirá a la semana y quiere saber si lo hará la Casa.',
  ops:[
    {t:'Destituirlo de inmediato y abrir una investigación.', v:'L', e:{es:+2,L:+3,P:+3,co:-4,m:+1}, x:'El ministro sale por la puerta de servicio. La investigación revela otros tres nombres; dos son de la oposición.'},
    {t:'Cubrir al ministro: «Una campaña de prensa».', v:'S', e:{es:+8,co:+4,L:-3,P:-4,m:-1}, az:[{p:.35,e:{es:+12,P:-4},x:'El periodista resulta tener más cartas.'}], x:'El ministro sobrevive… hasta que otro periodista encuentre otra carta.'},
    {t:'Aceptar su dimisión «por motivos de salud» y pasar la página.', v:'B', e:{es:+3,co:+1,L:+1}, x:'Un ministro con la salud quebrada y las cuentas suizas intactas.'}
  ]});

ev({ id:'exposicion', tit:'La Exposición Universal', tipo:'est', ic:'palacio', a:[1851,1930], w:.9, cd:14,
  txt:'Una gran exposición internacional abrirá sus puertas en la capital de un país vecino. Todas las casas reales enviarán a sus mejores productos, sus mejores uniformes y sus mejores diplomáticos. {vB} cree que el pabellón del reino será una vitrina inigualable. {vS} calcula lo que cuesta.',
  ops:[
    {t:'Construir un pabellón monumental con las glorias del reino.', v:'A', e:{te:-1.2,pt:+6,A:+2,P:+2,B:+2}, x:'El pabellón resulta ser el más fotografiado de la exposición. «Impresionante y un poco anticuado», anota un crítico.'},
    {t:'Mostrar la industria: máquinas, telas y cañones.', v:'B', e:{te:-.9,pt:+4,B:+4,pg:+3,ec:+2}, x:'Las máquinas del reino reciben una medalla de oro. Los pedidos extranjeros llegan en tres meses.'},
    {t:'Enviar una modesta representación y ahorrar.', v:'L', e:{te:-.2,pt:-1}, x:'El pabellón del reino queda entre un puesto de relojes y otro de sombreros.'}
  ]});

ev({ id:'reforma_ejercito', tit:'Un ejército que se queda atrás', tipo:'est', ic:'canon', a:[1850,1960], w:1, cd:10, rg:[0,3],
  txt:'Las maniobras de este año han sido un desastre: fusiles antiguos, oficiales que cabalgan con un mapa de la guerra anterior y una intendencia que todavía carga forrajes en carros. {vS} pide una reforma «seria y cara». {vB} tiene el presupuesto en la mano y no lo suelta.',
  ops:[
    {t:'Reformar a fondo: fusiles modernos, servicio obligatorio y academia.', v:'S', e:{te:-2.0,ej:+14,S:+5,P:-3,pt:+3}, x:'Cinco años de reforma convierten un ejército de operetas en uno de verdad.'},
    {t:'Una modernización parcial: sólo fusiles y artillería.', v:'B', e:{te:-.9,ej:+7,S:+2}, x:'Se compran fusiles nuevos que se guardan en almacenes. Los coroneles quieren más.'},
    {t:'Dejarlo como está: «Lo que nos cuesta la guerra, lo ahorramos en paz».', v:'L', e:{te:+.3,S:-4,ej:-3,B:+1}, x:'Los generales murmuran; los ministros de Hacienda sonríen.'}
  ]});

ev({ id:'huelga_general', tit:'Huelga general', tipo:'est', ic:'fuego', a:[1900,1990], w:.8, cd:10, rg:[0,4],
  txt:'Los sindicatos han convocado la huelga general. Las fábricas se detienen, los tranvías no circulan y los periódicos salen con una sola hoja. En la capital, la gente está en las calles sin saber si es fiesta o presagio. {vL} te pide que hables; {vS} te pide que no.',
  ops:[
    {t:'Pedir a las partes una tregua y ofrecer los buenos oficios de la Corona.', v:'L', e:{L:+3,P:+2,pr:-4,af:+2}, az:[{p:.35,e:{L:+2,P:+2,pr:-4},x:'La tregua funciona; las dos partes agradecen al árbitro la salida honrosa.'},{p:.2,e:{P:-2,pr:+4},x:'Ninguna de las partes escucha.'}], x:'Una mesa, una mediación y una huelga que se acaba a la semana.'},
    {t:'Declarar el estado de excepción y movilizar al ejército.', v:'S', e:{S:+3,P:-6,L:-4,pr:+5,m:-1}, x:'Los tanques en la plaza detienen la huelga y empeoran el humor.'},
    {t:'Dejar la crisis en manos del gobierno.', v:'B', e:{pr:+2}, x:'La huelga se prolonga un mes. Cuando acaba nadie recuerda por qué empezó, pero todos recuerdan quién no dijo nada.'}
  ]});

ev({ id:'inflacion', tit:'Se disparan los precios', tipo:'est', ic:'moneda', a:[1920,2000], w:.9, cd:12,
  txt:'La moneda se desploma y los precios suben cada semana. Los salarios se pagan en maletas, los ahorros se evaporan y las colas de los bancos dan la vuelta a la manzana. {vB} propone una reforma monetaria y {vP} propone no pagarla con los jubilados.',
  ops:[
    {t:'Reforma monetaria ortodoxa: estabilizar la moneda y recortar el gasto.', v:'B', e:{B:+4,P:-5,ec:+3,te:+.6}, x:'En un año la inflación cede. El coste es paro y colas de otra clase.'},
    {t:'Controlar precios y salarios y subsidiar lo básico.', v:'P', e:{P:+4,B:-3,ec:-2,te:-1}, x:'La inflación se contiene en los estantes y se desborda en el mercado negro.'},
    {t:'Pedir un crédito a {patron} para respaldar la moneda.', v:'A', e:{te:+2.5,de:+2.5,pt:-3,ac:+5}, cond:E=>!!E.rei.patron, x:'La moneda se estabiliza con ayuda extranjera… y vigilancia extranjera.'}
  ]});

ev({ id:'privatizar', tit:'Privatizar las empresas del Estado', tipo:'est', ic:'moneda', a:[1980,2015], w:.9, cd:15, rg:[2,4],
  txt:'El gobierno propone vender las grandes empresas públicas para reducir la deuda. Los economistas llaman a eso «sanear»; los sindicatos, «malvender»; los asesores de la Casa, «una oportunidad para que la Casa compre acciones antes que nadie». {vB} sonríe de un modo muy poco ético.',
  ops:[
    {t:'Apoyar al gobierno en público y no comprar nada.', v:'L', e:{L:+2,B:+3,te:+1.5,P:-2}, x:'La operación se aprueba y la Casa queda al margen. Al menos nadie podrá decir que se benefició.'},
    {t:'Aprovechar para invertir discretamente en las empresas privatizadas.', v:'B', e:{cx:-.3,B:+1,pat:{empresas:+.5}}, az:[{p:.35,e:{es:+14,P:-5,m:-1},x:'Un fiscal descubre las acciones. El escándalo se llama «Privatizaciones».'}], x:'La Casa compra títulos sin hacer ruido. Rinden bien.'},
    {t:'Pedir al gobierno que mantenga las empresas estratégicas.', v:'P', e:{P:+4,B:-3,L:-1}, x:'El gobierno recibe tu sugerencia con un silencio incómodo y la discute. Parte del paquete se retira.'}
  ]});

ev({ id:'separatismo', tit:'Una provincia exige autonomía', tipo:'est', ic:'bandera', a:[1900,2026], w:.9, cd:12,
  txt:'En la provincia del norte se ha multiplicado el número de banderas, de asociaciones culturales y de pegatinas en los coches. Piden un estatuto propio, una lengua oficial y una parte mayor de los impuestos. {vL} dice que lo razonable es hablar. {vS}, que lo razonable es no empezar a hacerlo.',
  ops:[
    {t:'Ofrecer un estatuto de autonomía.', v:'L', e:{L:+3,P:+2,S:-3,A:-2}, x:'El estatuto se aprueba con aplausos en el norte y silbidos en el sur. Medio reino cree que es demasiado; el otro medio, que es poco.'},
    {t:'Rechazar toda concesión: la unidad no se negocia.', v:'S', e:{S:+4,A:+2,L:-3,P:-3,pr:+5}, x:'Los carteles de «unidad» tapan los carteles de «libertad».'},
    {t:'Una visita de la Casa al norte, hablando la lengua local.', v:'P', e:{P:+4,af:+3,cx:-.2}, az:[{p:.3,e:{S:-3,A:-2},x:'Los sectores centralistas lo toman como una concesión.'}], x:'La visita es breve, calurosa y mucho más comentada de lo que la Casa esperaba.'}
  ]});

ev({ id:'terrorismo', tit:'Atentado en la capital', tipo:'est', ic:'tormenta', a:[1970,2015], w:.8, cd:10,
  txt:'Una bomba ha estallado en un mercado concurrido. Hay veintiún muertos y cien heridos. Un grupo armado reivindica el atentado con un comunicado lleno de sintaxis y de odio. Todo el país mira a palacio. {vS} pide poderes especiales. {vL} pide serenidad.',
  ops:[
    {t:'Acudir al hospital y al funeral: la Casa junto a las víctimas.', v:'P', e:{P:+4,af:+5,A:+1}, x:'Una familia entera abraza a quien le tiende la mano. Las imágenes dan la vuelta al país.'},
    {t:'Aprobar una ley antiterrorista con poderes extraordinarios.', v:'S', e:{S:+4,L:-3,P:-1,pr:-3}, x:'La ley se vota en una noche. Los jueces ponen reparos, que se ignorarán.'},
    {t:'Pedir al país serenidad y unidad ante el terror.', v:'L', e:{L:+3,P:+2}, x:'Un mensaje breve, sobrio, sin adjetivos. La calma, de momento, se queda.'}
  ]});

ev({ id:'turismo', tit:'El turismo llama a la puerta', tipo:'est', ic:'palacio', a:[1950,2026], w:.9, cd:12,
  txt:'Una agencia de viajes propone abrir al público los palacios, jardines y colecciones reales, con entradas, tiendas de recuerdos y una cafetería «con encanto». {vB} ya ha calculado: «Seis millones de visitantes. Una mina». {vA} ha preguntado si habrá un lugar para rezar.',
  ops:[
    {t:'Abrir los palacios al público.', v:'B', e:{cx:+.5,B:+2,P:+3,A:-1,pt:+2,ec:+2}, x:'Las colas se ven desde la plaza. El palacio gana dinero; la Casa, privacidad perdida.'},
    {t:'Abrir sólo una parte: lo mejor para el público, lo demás para la Casa.', v:'L', e:{cx:+.2,P:+2,B:+1,pt:+1}, x:'El compromiso satisface a casi todos.'},
    {t:'Mantener los palacios cerrados: la Casa es la Casa.', v:'A', e:{A:+2,P:-3,B:-2}, x:'Las verjas siguen cerradas. Las encuestas dicen que a la gente le parece muy bien… mientras puedan ver las fotos.'}
  ]});

ev({ id:'redes_polemica', tit:'Una polémica en las redes', tipo:'est', ic:'micro', a:[2010,2026], w:1.1, cd:5,
  txt:'Una frase de la Casa, sacada de contexto, es trending topic desde hace cuatro horas. La oposición la usa, la prensa la analiza y los jóvenes hacen memes. {vP} te enseña una gráfica que no entiende nadie y que, por lo visto, es muy mala.',
  ops:[
    {t:'Pedir disculpas públicas y aclarar el contexto.', v:'P', e:{P:+2,es:+2,m:+1}, x:'Una nota de cuatro líneas, sin adjetivos. La polémica se apaga sola en dos días.'},
    {t:'Ignorarlo: «Esto pasará».', v:'S', e:{P:-1}, az:[{p:.4,e:{P:-4,es:+7},x:'No pasó. Dos semanas más tarde seguía siendo noticia.'}], x:'La polémica dura dos días y se difumina.'},
    {t:'Responder con humor y una foto distendida.', v:'P', e:{P:+3,af:+2}, az:[{p:.3,e:{P:-3,es:+5},x:'El chiste no se entiende. La mitad lo toma por burla.'}], x:'La Casa se vuelve, por una semana, «cercana».'}
  ]});

ev({ id:'cambio_climatico', tit:'Calor extremo y sequía', tipo:'est', ic:'fuego', a:[2000,2026], w:.9, cd:8,
  txt:'Un verano tan seco como no se recordaba. Los embalses al treinta por ciento, los incendios en tres provincias y un debate público sobre quién tiene la culpa: los políticos, los agricultores, los turistas o el cielo. {vP} cree que es el momento de que la Casa se pronuncie.',
  ops:[
    {t:'Visitar las zonas afectadas y apoyar a los voluntarios.', v:'P', e:{P:+4,af:+3,cx:-.2}, x:'Una gorra, unas botas y un abrazo a un bombero. La imagen funciona.'},
    {t:'Pedir un pacto de Estado por el clima.', v:'L', e:{L:+3,P:+2,B:-1}, x:'El mensaje tiene eco. Los partidos prometen un pacto; los pactos, por su parte, se hacen esperar.'},
    {t:'No intervenir: es un asunto del gobierno.', v:'B', e:{P:-2}, x:'La Casa no dice nada. Nada de lo que dijera sería recordado.'}
  ]});

ev({ id:'inmigracion', tit:'Llegan barcos y también discursos', tipo:'est', ic:'barco', a:[1985,2026], w:.9, cd:10,
  txt:'Una embarcación con doscientos migrantes aparece frente a la costa. En el puerto hay voluntarios con mantas y manifestantes con pancartas. Los partidos de siempre van a lo suyo; los partidos nuevos, también. {vP} advierte: «Lo que la Casa diga hoy lo repetirán durante diez años».',
  ops:[
    {t:'Pedir humanidad con los recién llegados y respeto a la ley.', v:'L', e:{L:+3,P:+1,S:-2}, x:'Una declaración equilibrada que irrita por igual a los dos extremos.'},
    {t:'Pedir al gobierno que refuerce las fronteras.', v:'S', e:{S:+3,P:-1,L:-2}, x:'El discurso agrada a una parte del país; a la otra, la ofende.'},
    {t:'No pronunciarse en un asunto tan divisivo.', v:'B', e:{}, x:'La Casa evita el avispero.'}
  ]});

ev({ id:'mision_cientifica', tit:'Una expedición científica', tipo:'est', ic:'libro', a:[1850,2026], w:.7, cd:15,
  txt:'Una sociedad geográfica pide el patrocinio de la Casa para una expedición que cruzará un desierto, una selva o un hielo (según la década). Habrá mapas, ejemplares, muertos honrosos y, con suerte, el nombre del reino impreso en un atlas que se leerá muchos años.',
  ops:[
    {t:'Patrocinarla con fondos de la Casa.', v:'P', e:{cx:-.6,pt:+4,P:+2,pg:+1}, az:[{p:.25,e:{pt:+5,P:+3},x:'La expedición regresa con un descubrimiento que sale en los periódicos de seis países.'}], x:'El nombre de la Casa figura ahora en el mapa, sobre un trozo de nada.'},
    {t:'Que la financie el Estado.', v:'L', e:{te:-.5,pt:+3,pg:+2}, x:'La expedición se hace con el Estado de patrocinador y la Casa en el discurso.'},
    {t:'Declinar: hay prioridades más urgentes.', v:'B', e:{te:+.1}, x:'La sociedad geográfica busca otro mecenas. Lo encuentra.'}
  ]});

/* ═════════ EXTERIOR ═════════ */
ev({ id:'visita_estado', tit:'Visita de Estado', tipo:'ext', ic:'sobre', a:[1815,2026], w:1.1, cd:7,
  txt:'Un soberano extranjero (o un jefe de Estado, según la época) anuncia una visita oficial. Tres días de protocolo, cuatro banquetes y una lista de regalos que ya ha llegado a la prensa. {vL} quiere cuidar cada detalle. {vB} quiere saber qué se firma.',
  ops:[
    {t:'Recibirle con todos los honores y firmar un acuerdo comercial.', v:'B', e:{cx:-.4,pt:+3,B:+3,ec:+2}, x:'Una firma, dos brindis y una cesta de botellas. El acuerdo comercial se publica en el periódico oficial.'},
    {t:'Recibirle con sobriedad y centrarse en lo político.', v:'L', e:{pt:+2,L:+2}, x:'Un viaje breve y sin espectáculo. La prensa dice «correcto».'},
    {t:'Aprovechar la ocasión para una boda: presentar a un hijo o hija casadero.', v:'A', e:{pt:+2,cx:-.3}, cond:E=>H.fam(E,p=>S.Familia.casable(E,p)).length>0||false, x:'La visita incluye una cena discreta con fines matrimoniales. Se hablará de ello en seis cortes.'}
  ]});

ev({ id:'incidente_frontera', tit:'Incidente en la frontera', tipo:'ext', ic:'bandera', a:[1815,1960], w:.9, cd:8,
  txt:'Una patrulla vecina ha cruzado la frontera, ha disparado a un pastor y ha plantado una bandera donde no debía. Los periódicos hablan de «afrenta»; el ministro de Exteriores, de «malentendido»; el comandante de la guarnición, de «oportunidad». {vS} aguarda tus órdenes.',
  ops:[
    {t:'Exigir una disculpa formal y movilizar la guarnición.', v:'S', e:{S:+3,P:+2,te:-.4,pt:+1}, az:[{p:.25,e:{te:-1,P:-3},x:'La movilización se vuelve contra ti: el vecino responde con otra, y el incidente se convierte en guerra.',fx:E=>{ S.Guerra.declarar(E,{tipo:'frontera', txt:'El incidente de la frontera se les fue de las manos.'}); }}], x:'La disculpa llega en tres idiomas. El pastor sigue muerto.'},
    {t:'Resolverlo por vía diplomática.', v:'L', e:{L:+2,pt:+1,S:-1}, x:'Una nota, una comisión y un mapa. Sale un acuerdo que no satisface a nadie.'},
    {t:'Ignorarlo y esperar a que el asunto se enfríe.', v:'B', e:{S:-3,P:-2,pt:-2}, x:'Nadie te lo agradece. En las tabernas se habla de debilidad.'}
  ]});

ev({ id:'alianza_oferta', tit:'Una alianza en la mesa', tipo:'ext', ic:'sobre', a:[1815,2026], w:.9, cd:10,
  txt:'La embajada de {patron} ha pedido audiencia. Ofrece un tratado de alianza: garantías de seguridad, un préstamo en condiciones favorables y la presencia de asesores militares. A cambio, les gustaría contar con tu voz en las próximas votaciones. {vL} ve oportunidades. {vS} ve condiciones.',
  ops:[
    {t:'Firmar la alianza.', v:'S', e:{pt:+4,S:+2,te:+1,ac:+4,P:-1}, x:'La firma se celebra con una cena y dos desfiles. Las demás cortes toman nota.', fx:E=>{ if(E.rei.patron&&E.pot[E.rei.patron]) E.pot[E.rei.patron].rel=U.clamp(E.pot[E.rei.patron].rel+8,0,100); }},
    {t:'Aceptar sólo una declaración de amistad.', v:'L', e:{pt:+1}, x:'La declaración de amistad no compromete a nada, que es lo que se pretendía.'},
    {t:'Rechazar cortésmente: «Reino pequeño, política propia».', v:'B', e:{pt:+1,S:-1,m:+1}, x:'La embajada sonríe sin ganas. «Lamentamos que Su Majestad lo vea así».', fx:E=>{ if(E.rei.patron&&E.pot[E.rei.patron]) E.pot[E.rei.patron].rel=U.clamp(E.pot[E.rei.patron].rel-6,0,100); }}
  ], cond:E=>!!E.rei.patron });

ev({ id:'patron_favor', tit:'{patron} pide un favor', tipo:'ext', ic:'sobre', a:[1815,2026], w:.7, cd:10, cond:E=>!!E.rei.patron,
  txt:'Un embajador entra en palacio sin pedir audiencia y deja sobre la mesa una nota: {patron} necesita que el reino vote como le conviene, que ceda un puerto para sus buques o que firme un tratado de comercio asimétrico. Con una sonrisa: «Los amigos se piden favores». {vL} aprieta los labios.',
  ops:[
    {t:'Concederlo: «Para eso están los amigos».', v:'B', e:{pt:-2,B:+1,ac:+2}, x:'La nota se firma y se archiva. El embajador sonríe, de nuevo.', fx:E=>{ if(E.pot[E.rei.patron]) E.pot[E.rei.patron].rel=U.clamp(E.pot[E.rei.patron].rel+6,0,100); }},
    {t:'Negociar una contrapartida: una rebaja de intereses y un permiso de exportación.', v:'L', e:{te:+.5,pt:-1}, az:[{p:.5,e:{te:+.7,B:+3,ec:+2},x:'El embajador acepta. «Los amigos también piden recibos».'}], x:'Sale una contrapartida decente, aunque no tan buena como la que querías.'},
    {t:'Negarse: la soberanía no se vende.', v:'S', e:{P:+3,S:+2,pt:+1,m:+1}, x:'El embajador sonríe más tiempo de lo cómodo. «Lo tendremos presente».', fx:E=>{ if(E.pot[E.rei.patron]) E.pot[E.rei.patron].rel=U.clamp(E.pot[E.rei.patron].rel-12,0,100); }}
  ]});

ev({ id:'mediacion', tit:'Una mediación internacional', tipo:'ext', ic:'sobre', a:[1950,2026], w:.7, cd:15, rg:[2,4],
  txt:'Dos países vecinos de la región se han enzarzado en una disputa por unas aguas territoriales. Ambos han pedido, con apenas una semana de diferencia, que la Casa medie. Es un honor, es un riesgo y es una ocasión. {vL} lo sabe: «El prestigio se mide en las crisis que otros no pudieron resolver».',
  ops:[
    {t:'Aceptar la mediación en persona, con la discreción de la Casa.', v:'L', e:{pt:+4,L:+2}, az:[{p:.55,e:{pt:+6,P:+3},x:'Después de tres semanas, las partes firman. Los periódicos hablan de «Acuerdo de {reino}».'},{p:.3,e:{pt:-4,es:+3},x:'La mediación fracasa y una de las partes culpa a la Casa.'}], x:'Los dos jefes de Estado llegan con una sonrisa fingida.'},
    {t:'Ofrecer el palacio como sede, pero dejar la negociación a los diplomáticos.', v:'B', e:{pt:+2,cx:-.2}, x:'Se firma un comunicado y se hace una foto. Es suficiente.'},
    {t:'Declinar con elegancia: «Nuestra neutralidad es nuestra riqueza».', v:'P', e:{pt:-1}, x:'La neutralidad sigue intacta. Su rentabilidad, también.'}
  ]});

/* ═════════ ESCENARIO CONTINENTAL ═════════ */
ev({ id:'union_aduanera', tit:'La unión aduanera', tipo:'est', ic:'moneda', a:[1830,1870], esc:['continental'], w:1.2, cd:25, uniq:true,
  txt:'El mayor de tus vecinos ha reunido a una docena de principados en una unión aduanera: un solo arancel, una sola moneda, una sola cuenta. Los comerciantes de tu capital dicen que quedarse fuera es la ruina. Los militares dicen que entrar es la anexión con otro nombre. {vB} tiene los dos mapas sobre la mesa.',
  ops:[
    {t:'Entrar en la unión aduanera.', v:'B', e:{B:+6,ec:+6,pg:+3,te:+1,S:-3,pt:-2,A:-1}, x:'En dos años el comercio se duplica. En cinco, el reino se parece más a sus vecinos que a sí mismo.', fx:E=>{ E.f.aduanera=E.anio; }},
    {t:'Mantener tu propio arancel y negociar tratados bilaterales.', v:'L', e:{B:-2,ec:-1,P:+1,pt:+1}, x:'La independencia comercial se mantiene… con un coste en las aduanas.'},
    {t:'Fortificar las fronteras y apelar al patriotismo.', v:'S', e:{S:+4,te:-.6,B:-4,P:+2}, x:'Se levantan fortines y se multiplican los himnos. La economía de contrabando florece.'}
  ]});

ev({ id:'bismarck', tit:'El canciller de hierro', tipo:'ext', ic:'canon', a:[1862,1890], esc:['continental','alpino'], w:1, cd:12,
  txt:'Un canciller sin escrúpulos y con mucho cálculo ha invitado a tu soberano a cazar jabalíes. Habrá tres días de bosque y, entre una pieza y otra, una conversación sobre «el futuro del continente». {vS} está seguro de que el invitado volverá con un compromiso. {vL}, de que volverá con una dentadura menos.',
  ops:[
    {t:'Ir a la cacería y escuchar sus ofertas.', v:'S', e:{pt:+2,S:+2,B:+1}, az:[{p:.4,e:{pt:+3,te:+1},x:'La conversación termina en un tratado con ventajas.'},{p:.25,e:{pt:-3,S:-2},x:'El canciller exige más de lo que se ofrece.'}], x:'Tres días de bosque y una promesa verbal.'},
    {t:'Excusarte con fiebre diplomática.', v:'L', e:{pt:-1}, x:'El canciller prefiere esperar. Eso lo hace más peligroso.'},
    {t:'Enviar al heredero con instrucciones precisas.', v:'A', e:{pt:+1,L:+1}, cond:E=>!!S.Familia.her(E)||false, x:'El joven vuelve con fama de buen cazador y mala memoria para los compromisos.'}
  ]});

ev({ id:'rearme', tit:'La carrera de armamentos', tipo:'est', ic:'canon', a:[1890,1913], esc:['continental'], w:1, cd:8,
  txt:'El vecino ha puesto en servicio un nuevo cañón; el otro vecino ha respondido con un nuevo fusil. Los generales de tu reino hablan sin parar de «brecha de poder». {vS} trae una lista de pedidos que cuesta una vigésima parte del presupuesto. {vB} trae otra lista: las deudas ya pendientes.',
  ops:[
    {t:'Aprobar el rearme completo.', v:'S', e:{te:-2.2,ej:+10,S:+4,B:-3,P:-1,pt:+2}, x:'Se firman los pedidos. Los fabricantes de acero brindan por la paz.'},
    {t:'Rearmar a medias y confiar en las alianzas.', v:'B', e:{te:-1,ej:+5,S:+1}, x:'Un compromiso aburrido y caro.'},
    {t:'Proponer una conferencia de desarme.', v:'L', e:{L:+2,pt:+3,S:-3,P:+1}, az:[{p:.2,e:{pt:+5,L:+2},x:'La conferencia se celebra. Nadie desarma, pero se habla de «espíritu».'}], x:'La propuesta se acoge con aplausos corteses y un olvido total.'}
  ]});

/* ═════════ ESCENARIO ATLÁNTICO ═════════ */
ev({ id:'colonias_rebelion', tit:'La colonia se rebela', tipo:'est', ic:'barco', a:[1815,1914], esc:['atlantico'], w:1.1, cd:9, cond:E=>E.rei.col>5,
  txt:'Una colonia de ultramar ha proclamado la independencia. El gobernador pide refuerzos; los comerciantes piden que no se corte el azúcar; los criollos piden que se corten los impuestos. {vS} tiene tres regimientos disponibles y ninguna flota. {vB} tiene una calculadora.',
  ops:[
    {t:'Enviar tropas y flota: reconquistar por la fuerza.', v:'S', e:{te:-1.4,S:+2,pt:+1}, x:'Una expedición cruza el Atlántico: comienza una campaña de ultramar.', fx:E=>{ S.Guerra.declarar(E,{tipo:'colonial', nom:'La guerra de ultramar', rival:{nom:'los rebeldes de ultramar',fuerza:42}, txt:'Una expedición cruza el Atlántico.'}); }},
    {t:'Negociar una autonomía amplia.', v:'L', e:{col:-6,L:+3,P:+1,S:-2,pt:-1}, x:'La autonomía calma a las élites locales… hasta que pidan más.'},
    {t:'Dejarla ir y firmar un tratado comercial ventajoso.', v:'B', e:{col:-20,B:+3,te:+1,pt:-3,S:-3,P:-2}, x:'La colonia es independiente de nombre y dependiente de hecho. El comercio mejora más de lo previsto.'}
  ]});

ev({ id:'abolicion', tit:'La abolición de la esclavitud', tipo:'est', ic:'cruz', a:[1830,1890], esc:['atlantico'], w:1.4, cd:60, uniq:true,
  txt:'En Londres, en París, en Washington: todos hablan de abolir. En las colonias, los plantadores amenazan con levantarse; los esclavos, con lo mismo. {vA} predica que todos son hijos de Dios. {vB} calcula que no son iguales ante el balance.',
  ops:[
    {t:'Abolir de inmediato con indemnización a los dueños.', v:'L', e:{L:+4,P:+3,A:+2,te:-2,de:+2,B:-3,m:+2,col:-4}, x:'La ley se promulga en un día de lluvia. Los plantadores reciben una compensación; los esclavos, la libertad.'},
    {t:'Abolir gradualmente, con un periodo de «aprendizaje».', v:'B', e:{L:+1,P:+1,B:-1,m:-1}, x:'Una abolición con letra pequeña: «aprendices» que trabajan igual por un salario que no ven.'},
    {t:'Posponer: «Todavía no es el momento».', v:'S', e:{B:+3,L:-3,P:-3,pt:-3,m:-2}, x:'La presión internacional se acumula. Se dirá luego que la Casa no estuvo a la altura.'}
  ]});

/* ═════════ ESCENARIO ALPINO ═════════ */
ev({ id:'casino_licencia', tit:'Una licencia de juego', tipo:'est', ic:'moneda', a:[1850,2026], esc:['alpino'], w:1, cd:10,
  txt:'Un empresario con acento dudoso y un maletín de diamantes propone abrir un casino en la capital del principado: «Un gran hotel, una ruleta y una orquesta». {vB} calcula los ingresos y los llama «estratosféricos». {vA} calcula los pecados y los llama «también estratosféricos».',
  ops:[
    {t:'Conceder la licencia con un canon elevado.', v:'B', e:{conc:+.12,B:+4,ec:+4,A:-3,P:+1,es:+3}, x:'El casino abre un invierno de nieve y de visitantes. La Hacienda del principado respira por primera vez en décadas.'},
    {t:'Reservar la licencia a una sociedad de la Casa.', v:'P', e:{cx:+.6,B:+2,A:-2,es:+4}, az:[{p:.3,e:{es:+14,P:-4,L:-3},x:'Un periódico titula: «El casino es de la Casa».'}], x:'La Casa tiene ahora una ruleta. Los ingresos son buenos y la ética, discutible.'},
    {t:'Rechazar: «Un principado serio».', v:'A', e:{A:+3,m:+1,B:-3,ec:-1}, x:'El empresario se va a otro valle. Se llevará el negocio y sus diamantes.'}
  ]});

ev({ id:'banca_secreta', tit:'Dinero extranjero, secreto y discreción', tipo:'est', ic:'llave', a:[1890,2026], esc:['alpino'], w:1, cd:12,
  txt:'Los bancos del principado reciben depósitos de fortunas de media Europa. El secreto bancario protege la clientela y el negocio; a ti te protege la modestia con que lo mencionas. Pero llegan presiones desde fuera: las grandes potencias quieren «transparencia». {vB} calcula el valor del secreto. {vL} calcula su coste.',
  ops:[
    {t:'Mantener el secreto bancario con firmeza.', v:'B', e:{B:+4,ec:+3,te:+.8,pt:-3,L:-1,es:+3,m:-1}, x:'El secreto se mantiene, y el negocio florece. A cambio, el principado tiene fama de refugio de truhanes.'},
    {t:'Aceptar un intercambio de información fiscal.', v:'L', e:{B:-3,L:+3,pt:+3,te:-.3,m:+1}, x:'El intercambio de datos asusta a una parte de la clientela y tranquiliza a todos los demás.'},
    {t:'Negociar con las potencias un régimen de transición.', v:'S', e:{B:-1,pt:+1,L:+1}, x:'Una transición de cinco años. Todo el mundo sabrá aprovecharla.'}
  ]});

ev({ id:'anexion_oferta', tit:'Una oferta de anexión', tipo:'ext', ic:'bandera', a:[1815,1990], esc:['alpino'], w:.8, cd:25,
  txt:'Un enviado del vecino mayor lleva una carta cortés: Su Majestad desea «consolidar los lazos» entre ambos pueblos mediante un acuerdo de unión aduanera, monetaria, militar y, en tiempos futuros, política. Es la forma elegante de decir «os anexionamos». {vL} sugiere cortesía. {vS} sugiere cortesía armada.',
  ops:[
    {t:'Agradecer, aplazar y mover discretamente las piezas diplomáticas.', v:'L', e:{pt:+1,L:+1}, az:[{p:.55,e:{pt:+3},x:'La maniobra funciona; el vecino se distrae con otras prioridades.'},{p:.25,e:{pt:-3,S:-2,P:-2},x:'El vecino se impacienta y las presiones aumentan.'}], x:'Un banquete, dos brindis y mil frases vacías.'},
    {t:'Rechazar con firmeza y reunir a las potencias garantes.', v:'S', e:{pt:+2,S:+2,P:+2}, az:[{p:.35,e:{pt:+4,P:+3},x:'Las potencias garantes recuerdan sus tratados.'},{p:.25,e:{pt:-4,S:-3,pr:+5},x:'Las potencias, ocupadas, no responden.'}], x:'El rechazo se publica y la Plaza lo aplaude.'},
    {t:'Aceptar una unión monetaria y aduanera sin tocar la soberanía.', v:'B', e:{B:+3,ec:+3,te:+.5,S:-3,pt:-2}, x:'La moneda cambia. El pasaporte, no.'}
  ]});
})();
