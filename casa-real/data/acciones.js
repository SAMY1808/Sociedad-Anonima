/* CASA REAL, S. A. — las audiencias: lo que puede hacer la Casa cada año (el catálogo cambia con la época y el régimen) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const acc=D.acc, H=D.H;
const era=(E,a,b)=>E.anio>=a && E.anio<=b;

/* ═════════ GOBIERNO ═════════ */
acc({ id:'reforma', cat:'gob', ic:'carta', rg:[0,3], aud:1, cd:6,
  nom:E=>S.Regimen.nombreReforma(E),
  d:E=>S.Regimen.descReforma(E),
  cond:E=> (E.anio-E.regDesde>=6) || 'Acabas de reformar el régimen: espera unos años.',
  e:{L:+2,P:+3}, x:'La Corona da un paso que no tiene vuelta atrás.',
  fx:E=>{ S.Regimen.reformar(E,'por iniciativa de la Corona'); }, m:+1, cr:'La Corona decide reformar el régimen por iniciativa propia.' });

acc({ id:'gabinete', cat:'gob', ic:'sobre', rg:[0,2], aud:1, cd:3,
  nom:E=>E.reg>=2?'Cambiar de gobierno':'Cambiar de ministerio',
  d:'Pon al frente del gobierno a quienes representan otra manera de mandar.',
  opciones:E=>Object.keys(D.EP.GOB).filter(k=>E.anio>=D.EP.GOB[k].desde && E.anio<=D.EP.GOB[k].hasta).map(k=>{
    const g=D.EP.GOB[k], e={}; for(const s in g.e) e[s]=Math.round(g.e[s]*.8);
    const sch=E.reg>=2 && E.gob===k;
    return { k, t:D.EP.nomGob(k,E.anio)+': '+g.d, e, dis: sch?'Ya gobiernan ellos.':null,
      mod:{id:'gabinete',n:'Gabinete de '+D.EP.nomGob(k,E.anio).toLowerCase(),a:5,t:Object.fromEntries(Object.entries(g.e).map(([a,b])=>[a,b*.6])),e:{pr:g.pr},ic:'sobre'},
      fx:E=>{ if(E.reg>=1) S.Regimen.setGob(E,k,{modo:'corona'}); }, x:'Se forma un ministerio de '+D.EP.nomGob(k,E.anio).toLowerCase()+'.' };
  }) });

acc({ id:'ley_sucesion', cat:'gob', ic:'ley', rg:[0,3], aud:1, cd:20, a:[1815,2026],
  nom:'Cambiar la ley de sucesión',
  d:E=>{ const h=S.Familia.heredero(E); return 'La Casa decide quién puede heredar: sólo varones, varones primero o el mayor sin más.'+(h?' Hoy hereda '+h.n+'.':'')+' Una reforma puede apartar a quien ya contaba con el trono, y los apartados no suelen resignarse.'; },
  opciones:E=>[
    {k:'salica', t:'Ley sálica: sólo reinan los varones.', e:{A:+2,P:-2,L:-1}, dis:E.suc==='salica'?'Ya es la ley vigente.':null},
    {k:'cognaticia', t:'Cognaticia: los varones primero; las mujeres, si no hay varones.', e:{L:+1}, dis:E.suc==='cognaticia'?'Ya es la ley vigente.':null},
    {k:'absoluta', t:'Primogenitura absoluta: reina el mayor, sea hombre o mujer.', e:{L:+3,P:+3,A:-3}, dis:E.suc==='absoluta'?'Ya es la ley vigente.':(E.anio<1900?'Todavía impensable para la época.':null)}
  ].map(o=>({...o, chipsX:E2=>S.Sucesion.chipsLey(E2,o.k), fx:(E,arg)=>S.Sucesion.reformar(E,o.k), cr:'Se cambia la ley de sucesión a «'+o.k+'».', x:'La ley de sucesión se modifica y los genealogistas se ponen a trabajar.'})) });

acc({ id:'amnistia', cat:'gob', ic:'carta', aud:1, cd:6, a:[1815,2026],
  nom:'Decretar una amnistía', d:'Perdonar a quienes se sublevaron o protestaron. Gana corazones y pierde cuarteles.',
  e:{L:+2,P:+3,S:-3,pr:-7}, x:'La amnistía vacía las cárceles políticas. Los condenados vuelven a casa y algunos, a la política.', m:+.5, cr:'Se decreta una amnistía.' });

acc({ id:'sitio', cat:'gob', ic:'canon', rg:[0,2], aud:1, cd:5,
  nom:E=>E.anio<1900?'Declarar el estado de sitio':'Declarar el estado de excepción',
  d:'Suspende las garantías y manda la calle a casa. Cuesta Plaza y Ley.',
  e:{S:+3,P:-5,L:-3,pr:-9,es:+2}, mod:{id:'sitio',n:'Estado de excepción',a:2,t:{P:-1,L:-1},e:{pr:-4},ic:'canon'},
  x:'Los soldados toman las plazas. El toque de queda silencia la ciudad. Por un tiempo.', m:-.5 });

/* ═════════ FINANZAS ═════════ */
acc({ id:'emprestito', cat:'fin', ic:'moneda', aud:1, cd:3,
  nom:'Pedir un empréstito', d:'Caja ahora a cambio de intereses mañana.',
  opciones:E=>[
    {k:'peq', t:'Un empréstito modesto en el mercado nacional.', e:{te:+1.5,de:+1.5,ac:+2}, x:'Los ahorradores del reino suscriben la emisión.'},
    {k:'grande', t:'Un gran empréstito internacional.', e:{te:+3.2,de:+3.2,ac:+6,B:+2}, x:'Los bancos de tres capitales suscriben el préstamo.'},
    {k:'patron', t:'Un préstamo de {patron}, con aval político.', e:{te:+2.5,de:+2.5,ac:+2,pt:-2}, dis:E.rei.patron?null:'No tienes protector.', fx:E=>{ if(E.rei.patron&&E.pot[E.rei.patron]) E.pot[E.rei.patron].rel=U.clamp(E.pot[E.rei.patron].rel+5,0,100); }, x:'La embajada firma, con una sonrisa que dice «recordadlo».'}
  ] });

acc({ id:'austeridad', cat:'fin', ic:'moneda', aud:1, cd:5,
  nom:'Plan de austeridad', d:'Recortar el gasto y calmar a los acreedores.',
  e:{te:+.9,B:+3,P:-4,ec:-2,ej:-2,ac:-3}, x:'Se congelan sueldos, se recortan obras y se aprieta el cinturón. Los acreedores aplauden con dos dedos.', cr:'Se aprueba un plan de austeridad.' });

acc({ id:'obras', cat:'fin', ic:'tren', aud:1, cd:3,
  nom:E=>E.anio<1900?'Obras públicas: caminos, puentes y canales':E.anio<1990?'Obras públicas: carreteras y presas':'Infraestructuras y vivienda',
  d:'Gastar hoy para crecer mañana.', costo:{te:1.0},
  e:{ec:+3,pg:+3,P:+2,B:+1}, x:'Se abren cinco frentes de obra y se contratan dos mil trabajadores. La cinta de inaugurar se corta con tijeras de oro.' });

acc({ id:'reforma_hacienda', cat:'fin', ic:'moneda', aud:1, cd:12, a:[1830,2026],
  nom:'Reformar la Hacienda', d:'Un catastro, una oficina de recaudación y una guerra contra los corruptos.', costo:{te:.3},
  e:{co:-9,ac:-8,B:+2,P:-2}, x:'Un nuevo catastro, un nuevo cuerpo de inspectores y una veintena de funcionarios destituidos.', cr:'Se reforma la Hacienda.' });

acc({ id:'concesion', cat:'fin', ic:'tren', aud:1, cd:10, a:[1830,2026],
  nom:'Ceder una concesión de explotación', d:'Un consorcio explota minas, puertos o redes a cambio de un canon fijo.',
  e:{te:+1.2,conc:+.05,B:+3,P:-2}, x:'Un consorcio paga un buen canon por veinte años de explotación. A cambio, el Estado se queda con parte de los beneficios… y con todas las quejas.' });

acc({ id:'desamortizar', cat:'fin', ic:'palacio', aud:1, cd:15, a:[1820,1910], rg:[0,3],
  nom:'Desamortizar bienes de manos muertas', d:'Vender tierras de la Iglesia y las corporaciones para pagar la deuda.',
  e:{te:+2.2,de:-1,L:+2,A:-5,B:+2,P:+1}, x:'Las tierras eclesiásticas salen a subasta. Los compradores son banqueros, terratenientes y alguno que otro sacerdote avispado.', cr:'Se decreta la desamortización.' });

acc({ id:'reestructura', cat:'fin', ic:'moneda', aud:1, cd:10,
  nom:'Reestructurar la deuda', d:'Pactar con los acreedores una quita y plazos más largos. Cuesta crédito y vergüenza.',
  cond:E=> (E.rei.de/Math.max(1,E.rei.ing))>=2.5 || 'La deuda no es todavía insostenible.',
  e:{ac:-14,B:-6,pt:-4,P:-1}, x:'Los acreedores aceptan quitas y plazos. Las bolsas de tres capitales castigan al reino durante un tiempo.',
  fx:E=>{ E.rei.de*=.72; }, cr:'Se reestructura la deuda del Estado.' });

/* ═════════ LA CASA ═════════ */
acc({ id:'heredero_publico', cat:'casa', ic:'corona', aud:1, cd:3,
  nom:'Presentar al heredero', d:'Que el reino conozca a quien vendrá.',
  cond:E=>!!S.Familia.her(E) || 'No hay heredero.',
  e:{P:+2,af:+2,L:+1}, x:'El heredero recorre una ciudad, saluda en un balcón y acierta a medias con el discurso.' });

acc({ id:'gira', cat:'casa', ic:'plaza', aud:1, cd:3,
  nom:E=>E.anio<1900?'Gira por las provincias':'Gira por el país', d:'Dejarse ver, escuchar y firmar libros de visitas.', costo:{cx:.2},
  e:{P:+3,af:+3,pr:-3}, az:[{p:.15,e:{es:+5,P:-1},x:'Un tropiezo ante la prensa convierte la gira en comidilla.'}], x:'Tres semanas, diecisiete discursos y un resfriado.' });

acc({ id:'fiesta', cat:'casa', ic:'palacio', aud:1, cd:2, a:[1815,1940],
  nom:'Gran baile en palacio', d:'Una noche de esplendor. El fasto impresiona… mientras la época lo premie.', costo:{cx:.5},
  e:E=>({A:Math.round(2*(1-D.EP.lai(E.anio))),P:Math.round(4*D.EP.esp(E.anio)),S:+1}),
  x:'Cuatrocientos invitados, dos orquestas y mil velas. Los periódicos de la capital no hablan de otra cosa durante tres días.' });

acc({ id:'gala', cat:'casa', ic:'palacio', aud:1, cd:3, a:[1941,2026],
  nom:'Gala benéfica', d:'El fasto ya no se perdona; la solidaridad, sí.', costo:{cx:.3},
  e:{P:+3,af:+2,es:-2,m:+.5}, x:'Mesas de cuatrocientos euros por un hospital infantil. Es una forma elegante de que el dinero cambie de manos.' });

acc({ id:'fundacion', cat:'casa', ic:'hospital', aud:1, cd:8,
  nom:'Fundar un hospital o una escuela', d:'La Casa pone su nombre y parte de su fortuna al servicio de los demás.', costo:{cx:.8},
  e:{P:+3,A:+1,af:+4,m:+1,pg:+1}, x:'El nuevo centro se inaugura con la bendición del arzobispo y la presencia de la Casa. Su nombre es el de una antepasada.', cr:'La Casa funda un hospital.' });

acc({ id:'retiro', cat:'casa', ic:'reloj', aud:1, cd:4,
  nom:'Retirarse a descansar', d:'Unas semanas en el campo o en un balneario. Mejora la salud del soberano y su humor.', costo:{cx:.2},
  cond:E=>{ const m=S.Familia.mon(E); return !!m && m.sa<88 || 'El soberano está perfectamente.'; },
  e:{mon:{sa:+7,ca:+1}}, x:'Seis semanas de aire fresco y ninguna carpeta. El soberano vuelve con ánimo… y con tres ideas peligrosas.' });

acc({ id:'prensa_amiga', cat:'img', ic:'pluma', aud:1, cd:5, a:[1815,1990],
  nom:'Subvencionar a la prensa amiga', d:'Un periódico dócil cuesta menos que un escándalo.', costo:{cx:.2},
  e:{es:-6,P:+1}, az:[{p:.2,e:{es:+9,P:-3,m:-1},x:'Un competidor descubre la subvención y la publica.'}], x:'Los redactores de la oficialista recuperan el entusiasmo.' });

acc({ id:'abdicar_ahora', cat:'casa', ic:'cetro', aud:1, cd:20,
  nom:'Abdicar en el heredero', d:'Dar paso a la siguiente generación. Cierra un reinado para salvar otros.',
  cond:E=>{ const h=S.Familia.her(E); return !!h && H.edad(E,h)>=U.interp(D.EP.MAYORIA,E.anio) || 'No hay un heredero en edad de reinar.'; },
  e:{P:+3,af:+4,es:-8,pr:-6}, x:'Una ceremonia breve, un abrazo y una firma. El nuevo soberano hereda el trono y las preguntas.',
  fx:E=>{ const r=S.Familia.abdicar(E); if(r){ S.Cronica.anota(E,'abdica','Abdica '+S.Familia.nombreCompleto(E,r.viejo)+' en '+S.Familia.nombreCompleto(E,r.nuevo)+'.',4); } } });

/* ═════════ EXTERIOR ═════════ */
acc({ id:'embajada', cat:'ext', ic:'sobre', aud:1, cd:5,
  nom:'Enviar una embajada extraordinaria', d:'Presentar los respetos de la Corona en otras capitales.', costo:{te:.3},
  e:{pt:+3,B:+1}, x:'Una delegación de cuarenta personas recorre cuatro cortes con regalos y buenas palabras.' });

acc({ id:'refuerzo_alianza', cat:'ext', ic:'sobre', aud:1, cd:6,
  nom:'Reforzar la alianza con {patron}', d:'Cultivar a quien te protege. Un protector contento cuesta menos que uno descontento.',
  cond:E=>!!E.rei.patron || 'No tienes protector.',
  e:{pt:+1,S:+1,rel:+9}, x:'Una visita, una comida y un pacto ratificado. La amistad se renueva.' });

acc({ id:'cambiar_patron', cat:'ext', ic:'bandera', aud:1, cd:15,
  nom:'Buscar otro protector', d:'Cambiar de padrino. Hay que pagarlo en confianza y tiempo.',
  opciones:E=>D.EP.potenciasDisp(E.anio).map(p=>({k:p.k, t:p.n+': '+p.d, dis:E.rei.patron===p.k?'Es el actual.':null,
    e:{pt:-2,te:-.2}, fx:E=>{ E.rei.patron=p.k; if(E.pot[p.k]) E.pot[p.k].rel=U.clamp(E.pot[p.k].rel+14,0,100); const prev=E.rei.patron; }, x:'El embajador de {patron} deja de ser invitado a las cacerías; el nuevo, no.' })) });

acc({ id:'ultimatum', cat:'ext', ic:'canon', aud:1, cd:12, a:[1815,1960], esc:['continental','atlantico'],
  nom:'Presionar a un vecino', d:'Una nota dura, una concentración de tropas y una exigencia. A veces funciona.', costo:{te:.5},
  e:{S:+2,P:+2}, az:[{p:.4,e:{pt:+5,gl:+6,te:+.8,S:+3},x:'El vecino cede territorio simbólico y dos aduanas. La Plaza lo celebra.'},{p:.35,e:{pt:-4,S:-2,te:-1},x:'El vecino responde con otra concentración de tropas y las escaramuzas empiezan.',fx:E=>{ S.Guerra.declarar(E,{tipo:'frontera', txt:'El ultimátum acabó en escaramuzas.'}); }}], x:'Una nota de cuatro páginas y una frase: «Esperamos una respuesta en tres semanas».' });

acc({ id:'refuerzo_colonias', cat:'ext', ic:'barco', aud:1, cd:6, a:[1815,1960], esc:['atlantico'],
  cond:E=>E.rei.col>0 || 'Ya no te quedan colonias.',
  nom:'Reforzar las colonias', d:'Guarniciones, gobernadores y un poco de inversión. Las colonias se mantienen con presencia.', costo:{te:1.2},
  e:{col:+8,S:+1,P:-1}, x:'Cuatro nuevos regimientos y un gobernador con instrucciones tajantes.' });

acc({ id:'viaje_estado', cat:'ext', ic:'sobre', aud:1, cd:5, a:[1900,2026], rg:[2,4],
  nom:'Viaje de Estado', d:'La Corona como embajadora del país: negocios, diplomacia y cámaras.', costo:{cx:.3},
  e:{pt:+3,B:+2,P:+1}, x:'Cuatro días, un banquete y un contrato firmado. El país, de repente, es más conocido.' });

/* ═════════ IMAGEN ═════════ */
acc({ id:'discurso', cat:'img', ic:'micro', aud:1, cd:3,
  nom:E=>E.anio<1900?'Dirigir una proclama al pueblo':E.anio<1955?'Mensaje por la radio':E.anio<2005?'Mensaje televisado':'Mensaje en redes y televisión',
  d:'Hablar a la nación. Si el soberano lo hace bien, suma; si no, cada palabra cuenta.',
  e:E=>{ const m=S.Familia.mon(E)||{ca:50}; return {P:Math.round(2+(m.ca-50)/18), af:+2}; },
  az:[{p:.18,e:{P:-3,es:+4},x:'Una frase inoportuna se cita durante semanas.'}], x:'Cuatro minutos, un guion y la esperanza de que nadie escuche el temblor de la voz.' });

acc({ id:'desmentir', cat:'img', ic:'pluma', aud:1, cd:3,
  nom:'Desmentir un rumor', d:'Un comunicado, un abogado y una sonrisa. Sólo vale si hay algo que desmentir.', costo:{cx:.1},
  cond:E=>E.rei.es>=8 || 'No hay ningún escándalo que desmentir.',
  e:{es:-9}, az:[{p:.2,e:{es:+9},x:'El desmentido tiene tantas contradicciones que se convierte en un segundo escándalo.'}], x:'El comunicado se publica a las seis de la mañana. A las nueve, el rumor tiene otra cara.' });

acc({ id:'asesor_imagen', cat:'img', ic:'camara', aud:1, cd:8, a:[1950,2026],
  nom:'Contratar un asesor de imagen', d:'Un profesional que cuide cada frase y cada foto.', costo:{cx:.3},
  e:{P:+2,es:-4}, mod:{id:'imagen',n:'Imagen cuidada',a:4,t:{P:+1},ic:'camara'}, x:'Un asesor con gafas redondas y mucha lista de reglas. Las fotos mejoran.' });

/* ═════════ LA CORONA CEREMONIAL (régimen parlamentario) ═════════ */
acc({ id:'mediar', cat:'gob', ic:'ley', aud:1, cd:4, rg:[2,4],
  nom:'Mediar entre los partidos', d:'La Corona como árbitro discreto: una cena, dos llamadas y una idea. Calma {alCamara} y refuerza la mayoría del gobierno.',
  e:{L:+3,P:+1,pr:-4}, az:[{p:.25,e:{L:+3,pr:-3},x:'Los partidos aceptan un pacto que parecía imposible.'}], x:'Los líderes llegan a la cena con cara de funeral y se marchan con cara de tablas.',
  fx:E=>{ if(E.parl) E.parl.estab=U.clamp((E.parl.estab||50)+8,0,100); } });

acc({ id:'inaugurar', cat:'img', ic:'tren', aud:1, cd:2, rg:[2,4], a:[1850,2026],
  nom:'Inaugurar una obra pública', d:'Cortar cintas es una tarea menor y valiosa.',
  e:{P:+2,af:+1}, x:'Una cinta, unas tijeras y un himno. El alcalde sonríe como si la obra fuese suya.' });

/* ═════════ EXILIO ═════════ */
const EXI={fase:'exilio'};
acc({ id:'ex_corte', cat:'casa', ic:'corona', ...EXI, aud:1, cd:3,
  nom:'Mantener la corte en el exilio', d:'Protocolo, banderas y lealtades: lo que no se cuida, se olvida.', costo:{cx:.4},
  e:{ex:{memoria:+6,cuidado:+3}}, x:'Un baile, un Te Deum y una lista de invitados que sale en tres periódicos.' });
acc({ id:'ex_fieles', cat:'img', ic:'plaza', ...EXI, aud:1, cd:3,
  nom:'Visitar a los círculos monárquicos', d:'Una gira discreta por salones, casinos y parroquias.', costo:{cx:.3},
  e:{ex:{apoyo:+6,memoria:+2}}, x:'Veinte almuerzos, diez brindis y un fajo de promesas de fidelidad.' });
acc({ id:'ex_prensa', cat:'img', ic:'pluma', ...EXI, aud:1, cd:3,
  nom:'Declaraciones a la prensa extranjera', d:'Una entrevista, un artículo y un titular.',
  e:{ex:{memoria:+4,apoyo:+2}}, az:[{p:.2,e:{ex:{apoyo:-3},es:+0},x:'Una frase mal elegida irrita a la república y a media diáspora.'}], x:'Dos páginas en un periódico de prestigio, con fotografía y un título provocador.' });
acc({ id:'ex_trabajo', cat:'fin', ic:'moneda', ...EXI, aud:1, cd:6,
  nom:'Poner a trabajar a la familia', d:'Cada cual busca un empleo digno: la Casa sobrevive con su propio esfuerzo.',
  e:{cx:+.4,m:+.5,ex:{memoria:-1,apoyo:+1}}, x:'Consejos de administración, conferencias y clases. El apellido pesa menos que la competencia.' });
acc({ id:'ex_donacion', cat:'casa', ic:'hospital', ...EXI, aud:1, cd:8,
  nom:'Una gran donación benéfica', d:'Gastar lo poco que queda en lo que más luce: ayudar.', costo:{cx:.7},
  e:{m:+1,ex:{apoyo:+4,memoria:+3}}, x:'Una fundación con nombre propio, una placa discreta y una familia que paga por no hacerse olvidar.' });
acc({ id:'ex_casas', cat:'ext', ic:'sobre', ...EXI, aud:1, cd:5,
  nom:'Reunirse con otras casas sin trono', d:'Intercambiar noticias, consuelo y bodas.', costo:{cx:.2},
  e:{ex:{memoria:+3,apoyo:+2}}, x:'Una cena de Casas exiliadas. A la mesa, muchos ex y poco presupuesto.' });
acc({ id:'ex_renuncia', cat:'casa', ic:'cruz', ...EXI, aud:1, cd:100,
  nom:'Renunciar a los derechos dinásticos', d:'Poner fin a la pretensión: la Casa pasa a ser una familia como las demás.',
  cond:E=>(E.ex && E.ex.anios>=3) || 'Es demasiado pronto para rendirse.',
  e:{m:+1}, x:'Se firma un documento sobrio y se cierra un libro de seiscientos años.', fx:E=>{ S.Cronica.final(E,'ciudadanos'); } });
})();
