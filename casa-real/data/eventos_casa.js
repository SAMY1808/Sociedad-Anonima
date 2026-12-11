/* CASA REAL, S. A. — eventos de la familia y del patrimonio de la Casa */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const ev=D.ev, H=D.H;
const F=()=>S.Familia;

/* casar a una persona de la Casa con alguien «del reino» (plebeyo o noble local) */
H.casarLocal = function(E,id,plebeyo){
  const p=F().P(E,id); if(!p) return null;
  let c=null;
  for(let i=0;i<4 && !c;i++){ c=S.Casas.mercado(E,p,6,true).find(x=>x.local); }
  if(!c) return null;
  if(plebeyo) c.clase = p.sx==='M' ? 'una plebeya' : 'un plebeyo';
  return S.Casas.boda(E,p,c,'amor');
};
H.renuncia = function(E,id){ const p=F().P(E,id); if(p){ p.renuncia=true; F().actualizaHeredero(E); } };

/* ═════════ AMORES Y BODAS ═════════ */
ev({ id:'plebeya', fase:'ambas', tit:'{S.n} quiere casarse por amor', tipo:'fam', ic:'anillo', a:[1815,2026], w:1, cd:12,
  suj:H.sujFam((p,E)=>F().casable(E,p) && F().edad(E,p)<=36),
  txt:(E,ctx)=>{ const p=F().P(E,ctx.suj); return '{S.El} ha anunciado que quiere casarse con '+(p&&p.sx==='M'?'una plebeya':'un plebeyo')+'. Se conocieron en un hospital, en una biblioteca o en un baile benéfico (según la fuente). {vA} propone una conversación en privado. {vP} dice que la gente lo va a querer. {vL} dice que la ley no dice nada.'; },
  ops:[
    {t:'Dar el consentimiento y celebrar la boda.', v:'P', e:{}, x:'La boda se celebra con aplausos de la calle y ceños fruncidos de los salones.', fx:(E,c)=>{ H.casarLocal(E,c.suj,true); }},
    {t:'Consentir, a condición de que renuncie a sus derechos dinásticos.', v:'L', e:{L:+1}, x:'Firma la renuncia con una sonrisa de enamorado y una mano temblorosa.', fx:(E,c)=>{ H.renuncia(E,c.suj); H.casarLocal(E,c.suj,true); }},
    {t:'Prohibirlo: «La Casa no se casa fuera de su rango».', v:'A', e:{A:+2,P:-2,suj:{ca:-6}}, x:'Una conversación difícil, una puerta cerrada y un viaje largo a un balneario.',
     az:[{p:.3,e:{es:+10,P:-4},x:'La pareja se fuga y la noticia llega al día siguiente a las portadas.'}]}
  ]});

ev({ id:'propuesta_matrimonio', fase:'ambas', tit:'Una propuesta de matrimonio', tipo:'fam', ic:'anillo', a:[1815,1990], w:1.1, cd:8,
  suj:H.sujFam((p,E)=>F().casable(E,p) && F().edad(E,p)<=34),
  txt:'Una casa reinante amiga ha hecho llegar, por medio de su embajador, una propuesta de matrimonio para {S.el}. Se habla de «consolidar lazos» y de dotes que no se mencionan en voz alta. {vL} hojea el Almanaque. {vB} calcula los números de la dote.',
  ops:[
    {t:'Aceptar la propuesta.', v:'L', e:{pt:+2}, x:'Se intercambian retratos, cartas y regalos. La boda se anuncia para la primavera.', fx:(E,c)=>{ const p=F().P(E,c.suj); const c2=S.Casas.mercado(E,p,3,false).filter(x=>!x.local)[0]||S.Casas.mercado(E,p,3,false)[0]; if(c2) S.Casas.boda(E,p,c2,'propuesta'); }},
    {t:'Rechazar con cortesía y guardar la mano de {S.n} para otra ocasión.', v:'B', e:{}, x:'La respuesta es amable. La casa que propuso toma nota.', fx:E=>{ /* sin efecto mecánico */ }},
    {t:'Pedir al embajador que presente varias candidaturas.', v:'S', e:{cx:-.1}, x:'En dos semanas hay tres retratos en el despacho del soberano.', fx:(E,c)=>{ E.mercado={pid:c.suj, lista:S.Casas.mercado(E,F().P(E,c.suj),3,false), anio:E.anio}; }}
  ]});

ev({ id:'tutor', fase:'ambas', tit:'La educación de {S.n}', tipo:'fam', ic:'libro', a:[1815,2026], w:1.2, cd:7,
  suj:H.sujFam((p,E)=>!p.ed && !p.edGraduado && F().edad(E,p)>=5 && F().edad(E,p)<=13),
  txt:'{S.El} tiene ya edad de empezar una educación en serio. {vA} propone un colegio religioso. {vS} propone una academia militar. {vP} propone el mundo de afuera. Entre todos hay una pila de folletos y un presupuesto.',
  ops:(E,ctx)=>{
    const ops=[]; const ks=Object.keys(D.EDUCACION).filter(k=>!D.EDUCACION[k].desde || E.anio>=D.EDUCACION[k].desde);
    const v={militar:'S',letrado:'L',piadoso:'A',mundano:'P',moderna:'P'};
    ks.forEach(k=>{ const ed=D.EDUCACION[k]; ops.push({t:ed.nom+': '+ed.d, v:v[k]||'L', e:{cx:-.15}, x:'La educación de {S.n} queda decidida.', fx:(E,c)=>{ const p=F().P(E,c.suj); if(p) p.ed=k; }}); });
    return ops;
  }});

/* ═════════ SALUD Y MUERTE ═════════ */
ev({ id:'salud_rey', tit:'La salud del soberano', tipo:'fam', ic:'hospital', a:[1815,2026], w:1, cd:8,
  cond:E=>{ const m=H.mon(E); return !!m && (m.sa<62 || H.edad(E,m)>=62); },
  txt:'{M.El} ha pasado cinco semanas con fiebres, dolores y médicos. Los boletines hablan de «ligera indisposición»; las cocinas, de «los últimos días». {vS} insiste en que hay que mantener la compostura. {vP} cree que hay que decir la verdad.',
  ops:(E,ctx)=>{
    const med=D.EP.med(E.anio);
    return [
      {t:'Reposo completo: delegar la agenda en el heredero y los ministros.', v:'L', e:{L:+1,mon:{sa:+7}}, x:'Tres meses de silencio y cuidados. El soberano reaparece más delgado, pero con voz.'},
      {t:'Viaje a un balneario o a un clima mejor.', v:'B', e:{cx:-.4,mon:{sa:+5}}, x:'Seis semanas de aguas, baños y partidas de cartas. El médico lo califica de «excelente».'},
      {t:'Negar la enfermedad y seguir con la agenda.', v:'S', e:{mon:{sa:-6}}, az:[{p:.3+.3*med,e:{es:+10,P:-4},x:'El soberano se desploma durante un acto. Las cámaras lo recogen.'}], x:'El soberano aparece, saluda y desaparece. El pueblo cuchichea.'}
    ];
  }});

ev({ id:'caza_accidente', tit:'La pasión por la caza', tipo:'fam', ic:'cruz', a:[1815,1990], w:.9, cd:10,
  cond:E=>H.tiene(H.mon(E),'cazador'),
  txt:'Esta temporada el soberano ha organizado cuatro monterías y se ha caído de caballo dos veces. {vS} insiste en que «un rey que no caza no es rey». El médico de cámara anota los moratones con inquietud creciente.',
  ops:[
    {t:'Pedirle que reduzca las cacerías.', v:'L', e:{S:-1,mon:{sa:+2}}, x:'Una promesa vaga y una cacería de despedida.'},
    {t:'Dejarle disfrutar: «Es su única alegría».', v:'S', e:{}, az:[{p:.11,e:{},fx:(E)=>{ const m=H.mon(E); if(m){ F().morir(E,m,'en un accidente de caza'); } },x:'Un tiro mal dirigido, una caída de caballo y un cuerpo inmóvil entre los helechos.'}], x:'Otra temporada de cacerías, con ciervos y sin heridos.'}
  ]});

ev({ id:'rey_viejo', tit:'El peso de los años', tipo:'fam', ic:'reloj', a:[1900,2026], w:1.1, cd:7,
  cond:E=>{ const m=H.mon(E), h=F().her(E); return !!m && !!h && H.edad(E,m)>=68 && H.edad(E,h)>=25 && E.fase==='reinando'; },
  txt:'{M.El} cumple {M.edad} años. Se le olvidan nombres, se queda dormido en las ceremonias y ya no lee los informes. {H.El} está preparado y esperando. En los pasillos de palacio se discute si es mejor que la Casa se renueve o que el soberano muera en el trono, como mandan los usos.',
  ops:[
    {t:'Abdicar en {H.n}: «El reinado ha terminado».', v:'P', abd:true, e:{P:+4,af:+4,es:-8,pr:-6}, x:'Una breve ceremonia y una frase: «Es hora de que otros sigan». Las cámaras captan una lágrima.', cr:'{M.El} abdica con {M.edad} años.'},
    {t:'Delegar las funciones de representación en el heredero.', v:'L', e:{P:+1,L:+1}, x:'El heredero asume la agenda pública. El soberano conserva el título y la firma.'},
    {t:'Seguir hasta el final: «Se reina hasta que se muere».', v:'A', e:{A:+2,P:-2,es:+3}, az:[{p:.25,e:{es:+8,P:-4},x:'Un tropiezo ante las cámaras. «¿Quién decide ya?», pregunta un periódico.'}], x:'El soberano sigue. La Casa se acostumbra al silencio de las audiencias.'}
  ]});

ev({ id:'mal_de_la_casa', fase:'ambas', tit:'El secreto de la sangre', tipo:'fam', ic:'cruz', a:[1815,2026], w:1.3, cd:20,
  cond:E=>E.casa.dolK!=='degeneracion' && Object.values(E.casa.p).some(p=>F().vivo(p) && p.dol>=1 && (p.mix.propia||0)>0 && p.nac>=E.anio-30),
  txt:'El médico de cámara pide una audiencia reservada. Ha visto en la familia {dolencia}: un mal que lleva dos generaciones apareciendo, cuyo nombre se dice en susurros y que parece dirigirse a ciertos linajes más que a otros. «Es hereditario, majestad, y la sangre que se repite lo empeora».',
  ops:[
    {t:'Encargar estudios discretos y vigilar los matrimonios de la Casa.', v:'L', e:{cx:-.3,L:+1}, x:'Una comisión de médicos y genealogistas estudia el árbol. Habrá una lista de candidatos «sanos» y otra de «sospechosos».', fx:E=>{ E.f.vigiladoDol=E.anio; }},
    {t:'Mantenerlo en secreto absoluto.', v:'S', e:{}, az:[{p:.25,e:{es:+12,P:-3},x:'El secreto se filtra: un criado vende la historia a un periódico.'}], x:'El secreto queda entre cuatro personas. Una de ellas habla en sueños.'},
    {t:'Consultar con los mejores especialistas europeos.', v:'P', e:{cx:-.5,pt:+1}, x:'Los especialistas coinciden: es hereditario y sin cura. Pero afinan un listado de precauciones.', fx:E=>{ E.f.vigiladoDol=E.anio; }}
  ]});

/* ═════════ ESCÁNDALOS Y AMORES ═════════ */
ev({ id:'amante', tit:'Una amante en palacio', tipo:'fam', ic:'sobre', a:[1815,2026], w:1, cd:12,
  cond:E=>{ const m=H.mon(E); return !!m && !!F().cons(E) && (m.vi>=50 || H.tiene(m,'libertino')); },
  txt:'Se sabe en la corte desde hace dos años; en los periódicos, desde hace dos días. La amante del soberano es famosa, discreta o inconveniente (según la fuente). {C.El} lo sabía. {vA} la compadece. {vP} pide una decisión. {vL} pide un abogado.',
  ops:(E,ctx)=>{
    const med=D.EP.med(E.anio);
    return [
      {t:'Asignarle una pensión y alejarla de la corte.', v:'B', e:{cx:-.3,es:+4}, x:'La amante viaja a un país cálido con un baúl y un fideicomiso.'},
      {t:'Negarlo todo y desmentir a la prensa.', v:'S', e:{}, az:[{p:.4+.3*med,e:{es:+16,P:-5,m:-1},x:'Un periódico publica cartas. La negación es el segundo escándalo.'},{p:.6-.3*med,e:{es:+4},x:'El rumor se disuelve entre otros más recientes.'}], x:'Un comunicado seco y tres demandas.'},
      {t:'Reconocer a un hijo natural y asegurarle un título menor.', v:'L', e:{es:+6,cx:-.2,m:+1,A:-2,P:+Math.round(2*med)}, x:'Un hijo natural con un título de barón. «Honrado» y discreto, de momento.', fx:E=>{ const m=H.mon(E); if(m){ const sx=U.chance(E,.5)?'M':'F'; const h=F().nuevo(E,{n:F().pila(E,sx,E.anio-U.ri(E,2,15)),sx,nac:E.anio-U.ri(E,2,15),casa:'propia',mix:{propia:.5,local:.5},pa:m.id,nat:true,ras:F().rasgosAzar(E,1)}); m.hi.push(h.id); } }}
    ];
  }});

ev({ id:'escandalo_principe', fase:'ambas', tit:'Las andanzas de {S.n}', tipo:'fam', ic:'sobre', a:[1815,2026], w:1, cd:12,
  suj:H.sujFam((p,E)=>p.id!==E.casa.mon && F().edad(E,p)>=18 && (H.tiene(p,'libertino')||H.tiene(p,'jugador')||p.vi>=62)),
  txt:'{S.El} ha vuelto a ser noticia. Esta vez, con deudas de juego, un duelo, un lance nocturno o una fotografía en una playa equivocada (según la década). {vP} lo sabe antes de que el periódico se imprima. {vA} habla de «mala educación»; {vS} sugiere un cuartel.',
  ops:[
    {t:'Pagar las deudas y callar al acreedor.', v:'B', e:{cx:-.4,es:+3,m:-1}, x:'Un cheque, un silencio y un acuerdo. La próxima vez costará más.'},
    {t:'Apartarlo de la vida pública una temporada.', v:'L', e:{es:+2,L:+1,suj:{ca:-4}}, x:'{S.n} se retira a una finca de provincias. Las revistas del corazón lo echarán de menos.'},
    {t:'Dejar que afronte las consecuencias.', v:'P', e:{es:+9,m:+1,P:+1}, az:[{p:.35,e:{es:+8,P:-3},x:'Las consecuencias son peores de lo esperado.'}], x:'{S.n} da la cara ante la prensa. Las críticas son duras; la Casa parece, por lo menos, honesta.'}
  ]});

ev({ id:'hijo_rebelde', fase:'ambas', tit:'{S.n}, la oveja negra', tipo:'fam', ic:'tormenta', a:[1815,2026], w:1, cd:14,
  suj:H.sujFam((p,E)=>p.id!==E.casa.mon && F().edad(E,p)>=16 && F().edad(E,p)<=38 && (H.tiene(p,'reformista')||H.tiene(p,'ilustrado')||H.tiene(p,'intrigante')||p.cp>=65)),
  txt:'{S.El} ha dejado de asistir a la misa, frecuenta cafés donde se lee la prensa extranjera y ha dicho, en voz demasiado alta, que «la Casa debería escuchar a su siglo». {vA} ve a un hereje. {vP} ve a un aliado. {vS} ve a un problema.',
  ops:[
    {t:'Enviarlo a una academia militar lejana para «templar el carácter».', v:'S', e:{S:+1,suj:{mar:+8,ca:-3}}, x:'{S.n} regresa más recto y más callado. Nunca será como antes.'},
    {t:'Escucharle: invitarle a un consejo y ofrecerle una responsabilidad.', v:'L', e:{L:+2,P:+2,A:-1,suj:{cp:+3}}, x:'{S.n} propone cinco cosas sensatas, tres difíciles y una descabellada. La Casa aprende a escuchar.'},
    {t:'Enviarlo al extranjero «a completar su educación».', v:'B', e:{cx:-.3,A:+1}, az:[{p:.25,e:{es:+7,L:-2},x:'En el extranjero escribe un libro polémico.'}], x:'Cuatro años de capitales extranjeras, bibliotecas y malas compañías.'}
  ]});

ev({ id:'tio_conspira', tit:'Un pariente conspira', tipo:'fam', ic:'llave', a:[1815,1914], rg:[0,2], w:.9, cd:10,
  suj:H.sujFam((p,E)=>p.id!==E.casa.mon && p.sx==='M' && F().edad(E,p)>=21 && E.casa.her!==p.id),
  txt:'La policía ha interceptado una carta: {S.el} se reúne cada noche con un círculo de oficiales y diputados descontentos. Hablan de «reformar la Corona», de «relevarla» o de «aconsejarla» (según el que firme). {vS} tiene la lista de nombres. {vL} sabe que la lista incluye a gente que no conviene detener.',
  ops:[
    {t:'Confinarlo en una residencia lejana.', v:'S', e:{S:+2,L:-2,es:+2}, x:'{S.n} pasa a una finca de provincias, con dos criados y un guardia.'},
    {t:'Reconciliarse: ofrecerle un cargo importante.', v:'L', e:{L:+1,P:+1,cx:-.1}, az:[{p:.25,e:{es:+6,L:-2},x:'{S.n} acepta el cargo y sigue conspirando desde él.'}], x:'{S.n} acepta un ministerio. Los conspiradores se dispersan, desconcertados.'},
    {t:'Desterrarlo y denunciar a los oficiales.', v:'A', e:{S:-2,A:+1,pr:+3}, x:'Tres oficiales fusilados y un príncipe desterrado. En los cuarteles, nadie sonríe.'}
  ]});

ev({ id:'regente_ambicioso', tit:'La regencia se alarga', tipo:'fam', ic:'cetro', a:[1815,2026], w:2, cd:6,
  cond:E=>!!E.casa.reg && E.casa.reg.id!=null && !E.casa.reg.inc,
  txt:'El soberano es aún menor de edad y quien actúa como regente se ha acostumbrado a mandar. Ha propuesto «extender la regencia hasta que el rey tenga mayor madurez». Los ministros asienten, los periódicos preguntan y {vL} saca el texto de la ley.',
  ops:[
    {t:'Ceder: permitir que la regencia se prolongue unos años.', v:'S', e:{L:-3,P:-1}, x:'Una prórroga de dos años, sin gran debate. El regente, satisfecho, se enamora de su propio poder.', fx:E=>{ if(E.casa.reg) E.casa.reg.hasta+=2; }},
    {t:'Exigir el cumplimiento de la ley: la mayoría de edad es la mayoría de edad.', v:'L', e:{L:+3,P:+1,es:+2}, x:'El regente hace una reverencia con el ceño fruncido. La ley se cumple.'},
    {t:'Pedir al regente que comparta decisiones con un consejo.', v:'P', e:{L:+2,P:+1}, x:'Un consejo de regencia de tres miembros. Nadie queda contento, que es la señal de un buen compromiso.'}
  ]});

ev({ id:'jubileo', tit:'Jubileo del reinado', tipo:'fam', ic:'corona', a:[1840,2026], w:3, cd:20,
  cond:E=>{ const r=H.reinado(E); return r>0 && r%25===0 && E.fase==='reinando'; },
  txt:E=>'{M.El} cumple '+H.reinado(E)+' años en el trono. El gobierno propone celebrar un jubileo, con desfiles, un Te Deum y una moneda conmemorativa. {vP} propone que se sepa cuánto han cambiado las cosas. {vB} propone que no cueste demasiado.',
  ops:(E,ctx)=>{
    const esp=D.EP.esp(E.anio);
    return [
      {t:'Una gran fiesta nacional.', v:'A', e:{A:+3,P:Math.round(5*esp),af:+4,cx:-.4,te:-.6}, x:'Fuegos artificiales, un Te Deum y banquetes públicos. El país entero lo celebra o lo sufre.'},
      {t:'Un acto sobrio y un homenaje a la gente corriente.', v:'P', e:{P:Math.round(3-2*esp)+1,af:+3,cx:-.1}, x:'Una ceremonia sencilla en la que la Casa homenajea a cien ciudadanos anónimos.'},
      {t:'Dejarlo pasar sin ceremonias.', v:'B', e:{P:-1}, x:'El día se pasa sin más. Un periódico lo recuerda con una columna.'}
    ];
  }});

/* ═════════ PATRIMONIO ═════════ */
ev({ id:'inversion_empresa', tit:'Una oportunidad de negocio', tipo:'pat', ic:'moneda', a:[1830,2026], w:1, cd:6,
  txt:'Un banquero amigo de la Casa ofrece participaciones en una compañía de navegación, minas o tecnología (según la época). «Rendimientos del veinte por ciento», murmura con voz seductora. {vB} asiente. {vL} pregunta si esto es lo que debe hacer una Casa reinante.',
  ops:[
    {t:'Invertir con fuerza: comprar participaciones.', v:'B', e:{cx:-.8,pat:{empresas:+.7}}, az:[{p:.4,e:{cx:+1.4,B:+1},x:'La compañía prospera y la inversión se duplica.'},{p:.25,e:{pat:{empresas:-.7},es:+3,P:-1},x:'La compañía quiebra y la inversión se pierde. Los periódicos lo notan.'}], x:'La Casa pasa a ser accionista. Las comisiones se pagan con puntualidad.'},
    {t:'Invertir con prudencia: una participación pequeña.', v:'L', e:{cx:-.3,pat:{empresas:+.3}}, x:'Se compra una participación discreta.'},
    {t:'Rechazar: «La Corona no se mezcla en negocios».', v:'A', e:{A:+1,m:+1}, x:'El banquero se marcha con una sonrisa que dice «ya volveré».'}
  ]});

ev({ id:'venta_tierras', tit:'Tierras en venta', tipo:'pat', ic:'palacio', a:[1815,2026], w:1, cd:8,
  txt:'Una finca contigua a las de la Casa sale a la venta. Un vecino, también interesado, ofrece una cifra más alta. {vB} calcula rendimientos del cuatro por ciento. {vA} calcula la influencia territorial. {vP} calcula que la prensa dirá: «La Casa vuelve a engrosar sus terrenos».',
  ops:[
    {t:'Comprar la finca.', v:'B', e:{cx:-.7,pat:{tierras:+.65}}, x:'La finca pasa a formar parte del patrimonio. Los guardabosques estrenan uniforme.'},
    {t:'Vender una finca de la Casa para equilibrar las cuentas.', v:'L', e:{cx:+.7,pat:{tierras:-.75},P:+1}, cond:E=>(E.casa.pat.tierras||0)>2*D.EP.tam(E.anio)||false, x:'Una subasta discreta y un comprador muy satisfecho.'},
    {t:'No hacer nada.', v:'S', e:{}, x:'La finca la compra otro.'}
  ]});

ev({ id:'subasta_arte', tit:'Una subasta de arte', tipo:'pat', ic:'palacio', a:[1850,2026], w:.9, cd:12,
  txt:'Sale a subasta una pinacoteca de un noble arruinado. Entre los cuadros hay un retrato de un antepasado de la Casa y, según los expertos, una obra mayor de un maestro. {vP} cree que es una ocasión para recuperar el patrimonio histórico. {vB} cree que los cuadros son un activo líquido… con el tiempo.',
  ops:[
    {t:'Pujar con fuerza por la colección.', v:'B', e:{cx:-.8,pat:{arte:+.75},P:+1}, az:[{p:.3,e:{pat:{arte:+.8}},x:'La obra mayor resulta ser auténtica y multiplica su valor.'}], x:'La Casa gana la subasta y los cuadros ocupan una galería nueva.'},
    {t:'Pujar sólo por el retrato familiar.', v:'A', e:{cx:-.1,pat:{arte:+.1},A:+1}, x:'El retrato vuelve a la Casa y queda colgado donde debe.'},
    {t:'No pujar.', v:'L', e:{}, x:'Otra casa compra la colección y la expone en un museo.'}
  ]});

ev({ id:'fondo_inversion', tit:'El fondo de inversión', tipo:'pat', ic:'moneda', a:[1990,2026], w:1, cd:12,
  txt:'Un fondo de inversión de renombre propone gestionar el patrimonio de la Casa con un estilo moderno: diversificado, global y confidencial. {vB} se frota las manos. {vL} advierte de que lo confidencial, en una casa reinante, es sinónimo de «cuenta exterior».',
  ops:[
    {t:'Aceptar el fondo: diversificar con prudencia.', v:'B', e:{cx:-.1,pat:{empresas:+.6,exterior:+.3}}, x:'El patrimonio se gestiona desde un edificio de cristal. Los rendimientos mejoran.'},
    {t:'Aceptar con transparencia total y supervisión {delCamara}.', v:'L', e:{L:+2,P:+1,pat:{empresas:+.4}}, x:'Las cuentas se publican cada trimestre. Los asesores se aburren.'},
    {t:'Rechazar: el patrimonio se queda donde está.', v:'A', e:{}, x:'La Casa mantiene su gestión clásica. Un poco menos rentable, un poco más tranquila.'}
  ]});

ev({ id:'patrimonio_nacional', tit:'Un patrimonio nacional', tipo:'pat', ic:'palacio', a:[1900,2026], rg:[2,4], w:1, cd:30, uniq:true,
  txt:'El gobierno propone que los palacios, colecciones y bosques históricos de la Corona pasen a formar un «Patrimonio Nacional»: propiedad del Estado, uso de la Casa. Es una vieja idea liberal que ahora huele a justicia. {vL} la apoya. {vB} la llama «expropiación con buenos modales».',
  ops:[
    {t:'Aceptar: la Casa entrega sus tierras a cambio de una dotación fija.', v:'L', e:{P:+4,L:+3,m:+1,cx:+1.2,pat:{tierras:-3.5,arte:-1}}, x:'La Casa pierde el título de propiedad y gana una asignación y algo de paz.'},
    {t:'Negociar: entregar los palacios y conservar el patrimonio privado.', v:'P', e:{P:+2,L:+2,pat:{tierras:-1.5}}, x:'Un acuerdo que deja contentos a los juristas y descontentos a los abogados de la Casa.'},
    {t:'Rechazar: es patrimonio histórico de la Casa.', v:'A', e:{A:+2,P:-3,L:-2,es:+3}, x:'La proposición se archiva. Los periódicos lo recordarán.'}
  ]});

ev({ id:'herencia', fase:'ambas', tit:'Una herencia inesperada', tipo:'pat', ic:'sobre', a:[1815,2026], w:.7, cd:15,
  txt:'Muere una duquesa soltera, sin hijos, y deja a la Casa un palacete, un monte y una renta. El testamento tiene la cláusula «en reconocimiento a los servicios prestados al reino». {vB} mide el valor. {vP} aconseja un gesto público.',
  ops:[
    {t:'Aceptar la herencia.', v:'B', e:{cx:+.5,pat:{tierras:+1.0}}, x:'Los notarios llegan, firman y se van. El patrimonio crece.'},
    {t:'Aceptarla y donar la mitad a un hospital.', v:'P', e:{cx:+.2,pat:{tierras:+.5},P:+3,m:+1}, x:'La Casa, de nuevo, queda como una familia generosa.'},
    {t:'Donarla íntegra al Estado.', v:'L', e:{P:+4,L:+2,m:+1}, x:'La herencia pasa a un fondo público. Los periódicos aplauden a una Casa que no necesita aplausos.'}
  ]});

/* ═════════ MEDIOS Y VIDA PÚBLICA (época moderna) ═════════ */
ev({ id:'biografia', tit:'Una biografía incómoda', tipo:'fam', ic:'libro', a:[1950,2026], w:.9, cd:12,
  txt:'Un periodista de prestigio prepara una biografía del soberano con fuentes, cartas y testimonios de antiguos criados. {vP} ha leído un borrador: «Dos tercios son aceptables. Un tercio, no». {vL} quiere un abogado. {vB}, un editor amigo.',
  ops:[
    {t:'Colaborar y entregar archivos a cambio de revisar los hechos.', v:'P', e:{es:+2,P:+3,m:+1}, x:'El libro se publica como «equilibrado». Se vende bien.'},
    {t:'Intentar bloquear la publicación.', v:'S', e:{es:+8,P:-3}, az:[{p:.4,e:{es:+10,P:-3},x:'El efecto Streisand multiplica las ventas.'}], x:'Un abogado, un editor y un juez. El libro se retrasa seis meses.'},
    {t:'Ignorarlo y que cada cual lea lo que quiera.', v:'B', e:{es:+4}, x:'El libro sale, tiene cuatro reseñas y ninguna sorpresa.'}
  ]});

ev({ id:'entrevista_tv', tit:'Una entrevista en televisión', tipo:'fam', ic:'micro', a:[1955,2026], w:1, cd:8,
  txt:'Un presentador de máxima audiencia pide una entrevista con el soberano: sesenta minutos, un sofá y una pregunta sobre cada escándalo del último lustro. {vP} dice que es una oportunidad. {vL} dice que es un riesgo. Los dos tienen razón.',
  ops:(E,ctx)=>{
    const m=H.mon(E)||{ca:50};
    return [
      {t:'Aceptar y prepararla con el equipo de comunicación.', v:'P', e:{P:+3,af:+2}, az:[{p:.3+(m.ca<45?.2:0),e:{P:-4,es:+7},x:'Un titular fuera de contexto arruina el esfuerzo.'},{p:.3+(m.ca>=60?.2:0),e:{P:+5,af:+4},x:'La entrevista es un éxito.'}], x:'La entrevista dura una hora y la gente habla de ella una semana.'},
      {t:'Rechazar: «La Corona no da entrevistas».', v:'A', e:{A:+1,P:-1}, x:'El presentador entrevista a un historiador. Es menos entretenido.'},
      {t:'Enviar al heredero en su lugar.', v:'L', e:{P:+1}, cond:E=>!!F().her(E)||false, x:'El heredero cumple, sin brillo ni desastre.'}
    ];
  }});

ev({ id:'tabloides', fase:'ambas', tit:'Los tabloides persiguen a {S.n}', tipo:'fam', ic:'camara', a:[1975,2026], w:1, cd:8,
  suj:H.sujFam((p,E)=>F().edad(E,p)>=15 && p.id!==E.casa.mon),
  txt:'Seis fotógrafos acampan frente a la casa {S.del}. Cada gesto, cada paso, cada cena, cada amigo: nada escapa. {vP} pide un pacto con la prensa. {vL} pide una ley. {vA} pide misa.',
  ops:[
    {t:'Acordar una «ventana de acceso»: fotos autorizadas a cambio de respeto a la intimidad.', v:'P', e:{P:+1,es:-2}, x:'Una sesión de fotos oficial y un acuerdo que sólo dura hasta el primer descuido.'},
    {t:'Denunciar el acoso ante los tribunales.', v:'L', e:{L:+1,es:+1,P:+1,cx:-.2}, x:'Un juez impone una orden de alejamiento. Los fotógrafos se alejan… veinte metros.'},
    {t:'Ignorar la presión: «Es el precio de ser quienes somos».', v:'B', e:{}, x:'La vida pública de {S.n} continúa bajo una lluvia de flashes.'}
  ]});
})();
