/* CASA REAL, S. A. — la cuestión sucesoria y la sangre: audiencias y sucesos */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const ev=D.ev, acc=D.acc;
const F=()=>S.Familia, SU=()=>S.Sucesion, SG=()=>S.Sangre;

/* ═════════ AUDIENCIAS ═════════ */

/* tratar con el pretendiente: lo que cuesta, a cambio de enfriar su causa */
acc({ id:'cuestion_negociar', cat:'casa', ic:'pluma', aud:1, cd:3, a:[1815,1990],
  vis:E=>!!E.cues && SU().activo(E),
  nom:E=>{ const p=SU().persona(E); return 'Tratar con '+(p?p.n:'el pretendiente'); },
  d:E=>{ const pr=E.cues.pret, p=SU().persona(E); return (p?F().ctx(E,p).El:'El pretendiente')+' reclama la sucesión y sus '+pr.bando+' le dan un apoyo de '+Math.round(pr.apoyo)+' sobre 100. Un buen trato puede enfriar la causa; un mal gesto, encenderla.'; },
  opciones:E=>{
    const pr=E.cues.pret;
    return [
      {k:'renta', t:'Ofrecerle una renta y un ducado a cambio de su silencio.', costo:{cx:.5}, e:{},
       x:'Los abogados redactan una escritura con más adjetivos que cifras.', fx:E=>SU().trato(E,'renta')},
      {k:'cortes', t:'Pedir a las Cortes que ratifiquen la reforma.', e:{L:+2}, dis:E.reg<1?'Todavía no hay cámara que ratifique nada.':null,
       az:[{p:.3,e:{L:-2,P:-1},x:'Las Cortes se dividen y el debate alimenta a los partidarios del pretendiente.',fx:E=>{ E.cues.cf=1; }}],
       x:'La reforma se lleva a las Cortes.', fx:E=>{ const f=E.cues.cf; E.cues.cf=0; return SU().trato(E,'cortes',!f); }},
      {k:'vigilar', t:'Ponerlo bajo vigilancia: policía, cartas abiertas y criados a sueldo.', e:{S:+1,P:-1},
       x:'La policía abre una carpeta nueva y la rotula «Asuntos de familia».', fx:E=>SU().trato(E,'vigilar')},
      {k:'destierro', t:'Desterrarlo con honores a una corte amiga.', e:{L:-1,S:+1}, dis:pr.est==='exiliado'?'Ya vive en el extranjero.':null,
       x:'Parte con una escolta de honor, que por supuesto no es una escolta.', fx:E=>SU().trato(E,'destierro')}
    ];
  } });

/* una junta de médicos y genealogistas: los informes antes de cada boda */
acc({ id:'junta_medica', cat:'casa', ic:'hospital', aud:1, cd:30, a:[1815,1949],
  vis:E=>(E.casa.dolK==='hemofilia' || E.casa.dolK==='melancolia') && !E.f.vigiladoDol,
  nom:'Crear una junta médica de la Casa',
  d:'Médicos y genealogistas estudian el árbol de la familia y emiten un informe sobre cada candidato antes de cada boda. Cuesta dinero, pero casarse deja de ser una lotería.',
  costo:{cx:.4}, e:{L:+1}, fx:E=>{ SG().junta(E); },
  x:'Se crea la junta. Desde hoy, cada candidato llegará con un informe reservado y una lista de apellidos «sospechosos».', cr:'Se crea una junta médica y genealógica de la Casa.' });

/* ═════════ LA CUESTIÓN SUCESORIA ═════════ */

ev({ id:'suc_hijas', tit:'Una hija y ningún varón', tipo:'fam', ic:'cuna', a:[1815,1960], rg:[0,2], w:1, cd:25,
  suj:E=>{ const c=SU().casoHijas(E); return c?c.hija.id:null; },
  cond:E=>!!SU().casoHijas(E),
  txt:(E,ctx)=>{
    const c=SU().casoHijas(E);
    if(!c) return '{M.El} no tiene hijos varones y la ley sálica deja el trono en el aire. {vA} recuerda «la ley de nuestros padres». {vL} recuerda que las leyes se hicieron para los reyes y no al revés.';
    const h=c.heredero;
    const quien = h ? 'pasaría '+F().ctx(E,h).al+(h.pa!=null && h.pa===c.mon.pa?', hermano del soberano,':',')+' cuando {M.n} muera' : 'se extinguiría con {M.n}: no queda ningún varón con derecho';
    return '{M.El} tiene una hija, {S.n}, y ningún hijo varón. Con la ley sálica, el trono '+quien+'. {vA} recuerda «la ley de nuestros padres». {vL} recuerda que las leyes se hicieron para los reyes y no al revés. {vS} recuerda, sin venir a cuento, a qué regimientos escucha '+(h?'el heredero':'la Corte')+'.';
  },
  ops:(E,ctx)=>{
    const c=SU().casoHijas(E), h=c&&c.heredero;
    return [
      {t:'Promulgar una pragmática: reinará {S.n}.', v:'L', e:{L:+1,P:+1,A:-1,S:-1},
       x:'El texto se redacta en secreto y se publica una mañana de domingo, cuando los embajadores se supone que están en misa.',
       fx:E=>{ const c2=SU().casoHijas(E); return SU().reformar(E,c2?c2.ley:'cognaticia'); }},
      {t:h?'Respetar la ley sálica: reinará '+h.n+'.':'Dejar la ley como está y confiar en el futuro.', v:'A', e:{A:+2,S:+1,L:-1,P:-1},
       x:'La ley se queda como está. {S.n} será princesa toda su vida, que no es poco, aunque no sea lo que se esperaba.'},
      {t:'Esperar: aún puede nacer un hijo varón.', v:'B', e:{}, x:'El tiempo lo arregla casi todo… cuando no lo estropea.'}
    ];
  }});

ev({ id:'pret_agravio', tit:'{S.n} no se resigna', tipo:'fam', ic:'sobre', forzado:true, pri:6,
  txt:(E,ctx)=>{
    const ex=ctx.extra||{}, nino=(+ex.edadp||30)<14;
    const voz = E.anio<1914 ? '{vS} cuenta, sin que se lo pidan, cuántos oficiales le deben favores.' : E.anio<1990 ? '{vP} cuenta, sin que se lo pidan, cuántos periódicos le abren sus páginas.' : '{vP} cuenta, sin que se lo pidan, cuántos seguidores tiene en las redes.';
    return (nino ? '{S.El} es todavía un niño, pero su familia, sus tutores y media corte no lo son.' : '{S.El} ha recibido la reforma con una calma que no tranquiliza a nadie.')
      +' Según la ley de siempre, el trono habría sido suyo; con la reforma, pasa a {benef}. Ya hay quien habla en los salones de «los {bando}» y alguien ha empezado a reunir firmas y favores. {vL} recuerda que las leyes se escriben en un día y se discuten durante un siglo. '+voz;
  },
  ops:[
    {t:'Compensarlo con un ducado, una renta y un puesto en palacio.', v:'B', e:{cx:-.6},
     x:'Se redacta una escritura generosa y una carta todavía más generosa en adjetivos.', fx:E=>SU().trato(E,'renta')},
    {t:'Pedir a las Cortes que ratifiquen la reforma.', v:'L', e:{L:+2}, cond:E=>E.reg>=1,
     az:[{p:.3,e:{L:-2,P:-1},x:'Las Cortes se dividen y el debate alimenta a los partidarios del agraviado.',fx:E=>{ E.cues.cf=1; }}],
     x:'La reforma sube al pleno de las Cortes.', fx:E=>{ const f=E.cues.cf; E.cues.cf=0; return SU().trato(E,'cortes',!f); }},
    {t:'Vigilarlo de cerca: policía, cartas abiertas y criados a sueldo.', v:'S', e:{S:+1,P:-1},
     x:'La policía abre una carpeta nueva y la rotula «Asuntos de familia».', fx:E=>SU().trato(E,'vigilar')},
    {t:'Hacer como si nada.', v:'P', e:{},
     x:'El silencio es una forma de política. No siempre una buena.', fx:E=>SU().trato(E,'nada')}
  ]});

ev({ id:'pret_alza', tit:'{S.n} reclama la corona', tipo:'fam', ic:'bandera', forzado:true, pri:9,
  txt:(E,ctx)=>{
    const medios = E.anio<1914 ? 'Ya se levantan partidas en las montañas y se piden dineros en las embajadas.' : 'Ya hay oficiales dispuestos a seguirlo y embajadas dispuestas a mirar hacia otro lado.';
    return 'Con el cambio de reinado, {S.el} ha roto el silencio: se proclama legítimo soberano ante sus partidarios, los {bando}, y llama a desconocer a {M.n}. '+medios+' {vL} recuerda que la reforma fue legal y que a los fusiles eso les importa poco. {vS} pide permiso para marchar. {vB} pregunta, con prudencia, cuánto cuesta una guerra entre parientes.';
  },
  ops:(E,ctx)=>{
    const ops=[
      {t:'Que marche el ejército: aplastar la rebelión antes de que crezca.', v:'S', e:{S:+2,P:-2,pr:+2},
       x:'Los regimientos salen de los cuarteles con la orden de no dejar un solo campamento en pie. Empieza una guerra entre parientes.',
       fx:E=>{ SU().guerra(E,{mov:1}); return ''; }},
      {t:'Ofrecer un convenio: grados, rentas y una amnistía.', v:'B', e:{cx:-.5},
       az:[{p:.5,e:{A:-1},x:'{S.El} acepta el convenio y un destierro dorado. La guerra no llega a empezar.',fx:E=>{ E.cues.cf=1; SU().pacifica(E); }},
           {p:.5,e:{pt:-1,S:-1},x:'{S.El} rechaza la oferta como una prueba de debilidad. Habrá guerra.'}],
       x:'Un enviado discreto cruza la frontera con las propuestas en la bota.',
       fx:E=>{ if(E.cues.cf){ E.cues.cf=0; return ''; } SU().guerra(E,{bono:-1}); return ''; }}
    ];
    ops.push({t:'Pedir el auxilio de {patron} y marchar con su apoyo.', v:'A', e:{pt:-3,ac:+5}, cond:E=>!!E.rei.patron,
      x:'{patron} envía oficiales, fusiles y una factura con intereses.',
      fx:E=>{ SU().guerra(E,{ayuda:true}); if(E.rei.patron && E.pot[E.rei.patron]) E.pot[E.rei.patron].rel=U.clamp(E.pot[E.rei.patron].rel+4,0,100); return ''; }});
    return ops;
  }});

/* ═════════ LA SANGRE ═════════ */

ev({ id:'sangre_primos', tit:'Una boda entre primos', tipo:'fam', ic:'anillo', a:[1815,1985], w:.8, cd:14,
  suj:E=>{ const x=SG().parejaPrimos(E); return x?x.p.id:null; },
  cond:(E,ctx)=>!!SG().parejaPrimos(E,ctx.suj),
  txt:(E,ctx)=>{
    const x=SG().parejaPrimos(E,ctx.suj);
    if(!x) return 'Dos primos de la Casa, criados juntos, han pedido permiso para casarse. {vA} recuerda que la Iglesia tiene dispensas «para casi todo». {vB} calcula lo que se ahorra en dotes. El médico de cámara, a quien nadie ha consultado, tose con significado.';
    return '{S.El} y '+F().ctx(E,x.q).el+' se han criado juntos, comparten abuelos y, según el servicio, algo más. Han pedido permiso para casarse. {vA} recuerda que la Iglesia tiene dispensas «para casi todo». {vB} calcula lo que se ahorra en dotes. El médico de cámara, a quien nadie ha consultado, tose con significado: «Los hijos de primos, majestad, no siempre salen al padre».';
  },
  ops:[
    {t:'Dar la dispensa y celebrar la boda.', v:'A', e:{A:+1,P:+1},
     x:'La dispensa llega de Roma con un sobre aparte. La boda se celebra en la capilla de palacio, con los retratos de los abuelos mirando desde las paredes.',
     fx:(E,c)=>{ const x=SG().parejaPrimos(E,c.suj); if(x) SG().casarPrimos(E,x.p,x.q); }},
    {t:'Prohibirlo: la Casa necesita sangre nueva.', v:'L', e:{L:+1,suj:{ca:-3}},
     x:'Los primos aprenden a mirarse sólo en las fiestas. En palacio se empieza a hablar de «sangre nueva».',
     fx:E=>{ E.f.sangreNueva=E.anio; }},
    {t:'Pedir antes un informe a los médicos y a los genealogistas.', v:'P', e:{cx:-.15},
     az:[{p:.55,e:{},x:'El informe es favorable —«con las debidas cautelas»— y la boda se celebra.',fx:E=>{ E.cues.cf=1; }}],
     x:'Los médicos tardan tres semanas y un árbol genealógico del tamaño de un mantel.',
     fx:(E,c)=>{
       SG().junta(E);
       const f=E.cues.cf; E.cues.cf=0;
       if(f){ const x=SG().parejaPrimos(E,c.suj); if(x) SG().casarPrimos(E,x.p,x.q); return ''; }
       E.f.sangreNueva=E.anio;
       return 'El informe desaconseja la boda y recomienda buscar sangre nueva.';
     }}
  ]});

ev({ id:'sangre_heredero', tit:'El heredero sangra', tipo:'fam', ic:'cruz', a:[1815,1960], w:1.1, cd:15,
  suj:E=>{ const h=F().her(E); return (h && F().vivo(h) && h.dol===2 && E.casa.dolK==='hemofilia' && F().edad(E,h)<20 && !h.cuidado) ? h.id : null; },
  txt:'{S.El} se ha hecho un rasguño jugando y no deja de sangrar. Los médicos le cambian los vendajes, le prohíben el caballo y miran al soberano con la expresión de quien conoce la historia de la familia. {vA} propone novenas. {vL} propone, en voz baja, pensar en la línea de sucesión.',
  ops:[
    {t:'Rodearlo de médicos, algodones y vigilantes.', v:'L', e:{cx:-.3,P:-1},
     x:'{S.El} crece entre algodones. Su carácter, también.',
     fx:(E,c)=>{ const p=F().P(E,c.suj); if(p){ p.cuidado=true; p.ca=U.clamp(p.ca-4,3,100); } }},
    {t:'Criarlo como a cualquier otro: la sangre se templa con el aire libre.', v:'S', e:{S:+1},
     az:[{p:.1,e:{es:+6,P:-3},x:'Una caída del caballo y una hemorragia que ningún médico logra detener. La Casa viste de luto.',
          fx:(E,c)=>{ const p=F().P(E,c.suj); if(p && F().vivo(p)){ F().morir(E,p,'de una hemorragia'); F().actualizaHeredero(E); } }}],
     x:'Aprende a montar con tres médicos detrás.'},
    {t:'Encargar novenas y exvotos: «Dios proveerá».', v:'A', e:{A:+2,cx:-.1},
     x:'Las campanas suenan, los exvotos se acumulan y el príncipe, por ahora, sigue vivo.'}
  ]});

ev({ id:'sangre_cansada', tit:'La sangre cansada', tipo:'fam', ic:'cruz', a:[1815,2026], w:.9, cd:25,
  cond:E=>{ const i=SG().indice(E); return i>=.045 || (E.casa.dolK==='degeneracion' && i>=.03); },
  txt:E=>{
    const r=SG().resumen(E);
    return 'El médico de cámara pide hablar en privado. Dice que en la Casa «se repiten demasiado los mismos apellidos»: los niños nacen más débiles, se mueren más pronto y '
      +(r.mandibulas?'ya se ve en los retratos, en esa mandíbula que se agranda de generación en generación. ':'los rostros de los retratos se parecen demasiado entre sí. ')
      +'{vL} pide un informe por escrito. {vA} dice que la Iglesia tiene dispensas. {vP} pregunta si se puede decir en voz alta.';
  },
  ops:[
    {t:'Casar a los jóvenes lejos de los linajes de siempre: sangre nueva.', v:'P', e:{cx:-.2},
     x:'En los próximos años se mirarán cortes lejanas. «Más caras, pero más sanas», resume el médico.', fx:E=>{ E.f.sangreNueva=E.anio; }},
    {t:'Crear una junta médica y genealógica de la Casa.', v:'L', e:{cx:-.4,L:+1},
     x:'Una junta de médicos y genealogistas empieza a estudiar el árbol y a informar antes de cada boda.', fx:E=>{ SG().junta(E); E.f.sangreNueva=E.anio; }},
    {t:'Mantener las tradiciones: la sangre no se discute.', v:'A', e:{A:+2,P:-1},
     x:'El médico se retira con una reverencia. En los retratos del año siguiente, la mandíbula es un poco más grande.'}
  ]});

/* ═════════ BODAS EN LA FAMILIA ═════════ */

ev({ id:'fam_propuesta', tit:'Una propuesta de la propia familia', tipo:'fam', ic:'anillo', a:[1815,1985], w:.9, cd:14,
  suj:E=>{ const x=SG().propuestaFamilia(E); return x?x.p.id:null; },
  cond:(E,ctx)=>!!SG().propuestaFamilia(E,ctx.suj),
  txt:(E,ctx)=>{
    const x=SG().propuestaFamilia(E,ctx.suj), f=F();
    if(!x) return 'Un pariente ha pedido audiencia para hablar «de familia»: ofrece a un hijo suyo para {S.el}. {vL} lo ve con buenos ojos. {vB} echa de menos una dote de verdad.';
    const q=x.q, quien=x.prop ? f.ctx(E,x.prop).El : 'La familia de '+q.n;
    const oferta=x.prop ? (q.sx==='F'?'a su hija ':'a su hijo ') : 'a ';
    return quien+' ha pedido audiencia para hablar «de familia». Ofrece '+oferta+q.n+', '+x.c.vinculo+' de {S.n}, como '+(q.sx==='F'?'esposa':'esposo')+' para {S.el}: «Los patrimonios se quedan donde estaban, las rentas no salen del reino y nadie tiene que traducir los brindis». {vL} lo ve con buenos ojos. {vB} echa de menos una dote de verdad. Al fondo, el médico de cámara consulta el árbol genealógico en voz baja.';
  },
  ops:[
    {t:'Aceptar: la Casa se queda unida.', v:'L', e:{L:+1},
     x:'El contrato se firma en el salón de familia, con más antepasados en las paredes que invitados en la mesa.',
     fx:(E,c)=>{ const x=SG().propuestaFamilia(E,c.suj); if(x) SG().casarFamilia(E,x.p,x.q); }},
    {t:'Agradecer la oferta y buscar fuera: la Casa necesita aliados.', v:'B', e:{pt:+1},
     az:[{p:.3,e:{L:-1,S:-1},x:'La familia lo toma como un desaire y se nota en las recepciones: los primos dejan de saludar.'}],
     x:'La respuesta es muy cortés y no compromete a nada. Se pide al embajador que presente candidaturas.',
     fx:(E,c)=>{ const p=F().P(E,c.suj); if(p) E.mercado={pid:c.suj, lista:S.Casas.mercado(E,p,3,false), anio:E.anio}; }},
    {t:'Aceptar, pero sólo después de que los médicos estudien el árbol.', v:'P', e:{cx:-.15},
     az:[{p:.55,e:{},x:'El informe es favorable —«con las debidas cautelas»— y la boda se celebra.',fx:E=>{ E.cues.cf=1; }}],
     x:'Los médicos tardan tres semanas y un árbol genealógico del tamaño de un mantel.',
     fx:(E,c)=>{
       SG().junta(E);
       const f=E.cues.cf; E.cues.cf=0;
       if(f){ const x=SG().propuestaFamilia(E,c.suj); if(x) SG().casarFamilia(E,x.p,x.q); return ''; }
       return 'El informe desaconseja la boda y la oferta se rechaza «con todo el cariño de la familia».';
     }}
  ]});

ev({ id:'fam_viudo', tit:'El rey viudo y la sucesión', tipo:'fam', ic:'cuna', a:[1815,1960], w:1.1, cd:20,
  suj:E=>{ const x=SG().reyViudo(E); return x?x.m.id:null; },
  cond:E=>!!SG().reyViudo(E),
  txt:(E,ctx)=>{
    const x=SG().reyViudo(E), f=F();
    if(!x) return '{M.El} sigue viudo y la sucesión pende de un hilo. {vL} saca el árbol genealógico.';
    const hijos=(x.m.hi||[]).map(i=>f.P(E,i)).filter(h=>h && f.vivo(h) && !h.nat).length;
    return '{M.El} sigue viudo y '+(hijos?'con un solo hijo vivo':'sin un solo hijo')+'. En palacio nadie lo dice en voz alta, pero todos lo piensan. {vL} despliega el árbol genealógico: la candidata más conveniente es su '+x.c.vinculo+', '+x.q.n+', que vive en la corte y conoce el protocolo. {vA} recuerda que Roma concede dispensas «cuando el bien de la Corona lo exige». {vS} preferiría una princesa extranjera con un buen ejército detrás.';
  },
  ops:[
    {t:'Casarse con la pariente: la sucesión no puede esperar.', v:'L', e:{L:+1},
     x:'La dispensa llega de Roma con una carta cortés y una factura. La corte comenta, con voz muy baja, que el árbol genealógico de los hijos tendrá menos ramas de las que se dice.',
     fx:(E,c)=>{ const x=SG().reyViudo(E); if(x) SG().casarFamilia(E,x.m,x.q); }},
    {t:'Pedir la mano de una princesa extranjera.', v:'S', e:{pt:+1},
     x:'Se intercambian retratos, cartas y regalos. La boda se anuncia para la primavera.',
     fx:(E,c)=>{ const m=F().P(E,c.suj); const l=m?S.Casas.mercado(E,m,3,false):[]; const c2=l.filter(x=>!x.local)[0]||l[0]; if(c2) S.Casas.boda(E,m,c2,'propuesta'); }},
    {t:'Seguir viudo: la Casa saldrá adelante.', v:'A', e:{A:+1},
     x:'El rey se encoge de hombros. La corte, no.'}
  ]});
/* ═════════ RAMAS HERMANAS ═════════ */
const RM=()=>S.Rama;

ev({ id:'rama_trono', tit:'Se busca rey', tipo:'ext', ic:'corona', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>{
    const h=RM().casa(E,c.casa), p=F().P(E,c.suj); if(!h||!p) return 'Una delegación extranjera busca un rey.';
    const firme=RM().firme(E,c.caida);
    const intro = c.modo==='nueva'
      ? 'Una delegación llega a palacio con un baúl de documentos y un mapa recién dibujado: '+h.reino+' acaba de nacer a la vida independiente y necesita un rey.'
      : 'Una delegación de '+h.reino+' llega a palacio: tras la caída de la Casa de '+h.n+', los notables quieren seguir siendo una monarquía y buscan un príncipe de fuera.';
    return intro+' Las potencias han puesto los ojos en la Casa y proponen {S.al}, de {S.edad} años. «Está bien educado, habla tres idiomas y no estorba a nadie», resume el embajador, sin aclarar cuál de las tres cosas es la que más importa. '
      +'{vL} presume ya de una corona más en el árbol genealógico. {vS} calcula lo que cuesta una escolta. {vB} pregunta por la deuda pública del nuevo reino. '
      +(F().linea(E,3).map(x=>x.id).indexOf(c.suj)===1 ? '{S.El} es el segundo en la línea de sucesión: si se va, la Casa queda más expuesta. ' : '')
      +(firme?'Los observadores creen que el trono es firme.':'Los observadores creen que el trono es inestable: no le dan más allá de unas décadas.');
  },
  ops:(E,c)=>{
    const h=RM().casa(E,c.casa), reino=h?h.reino:'aquel reino';
    if(!h || !RM().elegible(E,F().P(E,c.suj))) return [];            // si desde que se encoló el infante ha pasado a ser heredero, regente… la oferta ya no se hace
    return [
      {t:'Aceptar: el infante será rey de '+reino+'.', v:'L', e:{pt:+3,L:+1,cx:-RM().COSTE},
       x:'El infante sale de palacio con una corona en el equipaje, tras un banquete y tres discursos. La Casa tiene, desde hoy, una rama hermana en '+reino+' y un pacto de familia sin plazo.',
       fx:(E,c)=>{ const r=RM().acepta(E,c); if(!r) return 'Pero las cartas se cruzan y la corona termina en otras manos.'; }},
      {t:'Rechazar: los príncipes de la Casa se quedan en casa.', v:'S', e:{},
       x:'La delegación se despide con mucha cortesía. En los pasillos se comenta que otra casa pondrá a otro rey y que «a la familia le ha faltado ambición».'}
    ];
  }});

ev({ id:'rama_apuros', tit:'La rama pide ayuda', tipo:'ext', ic:'sobre', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>{
    const h=RM().casa(E,c.casa), r=RM().de(E,c.casa), rey=r?F().P(E,r.rey):null;
    return 'Llega un correo cifrado de '+(h?h.reino:'la rama')+': '+(rey?F().ctx(E,rey).El:'el rey, pariente de la Casa')+' informa de que la situación es grave —ministros dimitidos, regimientos dudosos y una capital empapelada de panfletos— y pide, «como miembro de la familia», dinero, consejeros y, si fuera posible, soldados. '
      +'{vB} recuerda que las ramas de la familia no se heredan: se pagan. {vS} cree que el reino aguanta un año más, no dos.';
  },
  ops:(E,c)=>[
    {t:'Enviar dinero y consejeros.', v:'B', e:{cx:-.6},
     az:[{p:.8, e:{pt:+1}, x:'Los consejeros cambian de ministros, el dinero cambia de bolsillo y el humor de la capital cambia a mejor. El trono respira.', fx:(E,c)=>RM().salva(E,c.casa)}],
     x:'El dinero sale en un coche cerrado, con escolta y un recibo.'},
    {t:'Enviar tropas y oficiales.', v:'S', e:{S:-2,pt:+1,te:-.1},
     az:[{p:.92, e:{pt:+2}, x:'Los regimientos desfilan por la capital de la rama y el pueblo, por una vez, aplaude. El trono se salva.', fx:(E,c)=>RM().salva(E,c.casa)}],
     x:'Los regimientos embarcan entre banderas y comentarios de los generales, que preferirían una guerra propia.'},
    {t:'Dejarlos a su suerte: «Cada trono defiende lo suyo».', v:'L', e:{L:-1,pt:-1},
     x:'La respuesta es una carta cariñosa y vacía. En la capital de la rama se la guarda para la historia.'}
  ]});

ev({ id:'rama_cae', tit:'Una rama sin trono', tipo:'fam', ic:'cruz', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{rReino} ha perdido su trono por {rCausa}. {S.El} y los suyos ({rN} personas, con niñeras y baúles) llegan a la Corte sin entender muy bien qué ha pasado. En el árbol genealógico vuelven a contar como herederos, y {vL} lo hace notar con una satisfacción que no se molesta en disimular.',
  ops:[
    {t:'Recibirlos en palacio con todos los honores.', v:'L', e:{L:+1,cx:-.1}, x:'Los recibe {rey} en persona. «La familia es la familia», dice, y el protocolo hace el resto.'},
    {t:'Alojarlos discretamente en una finca del campo.', v:'B', e:{}, x:'La finca tiene buena caza y mala calefacción. Los exiliados escriben cartas muy corteses al periódico, que no las publica.'}
  ]});

ev({ id:'rama_hereda', tit:'La rama hereda la Corona', tipo:'fam', ic:'corona', forzado:true, fase:'reinando', cd:0, pri:9,
  txt:(E,c)=>'La línea principal de la Casa se ha extinguido, pero la Casa no. El telegrama llega de {rReino} el mismo día en que se abre el testamento: {S.el}, de la rama hermana, es llamad{S.o} a ocupar el trono'+(c.extra&&c.extra.rRey?', y deja en otras manos el de allí':'')+'. «Un rey criado en otro reino», murmuran en los cafés. {vL} respira aliviado: es peor lo que habría traído una dinastía extraña.',
  ops:[
    {t:'Recibir al nuevo soberano con todos los honores.', v:'L', e:{L:+1,pt:+1}, x:'La coronación se celebra con el ceremonial de siempre y un intérprete discreto en el fondo.'},
    {t:'Que el Consejo le dé lecciones de historia y costumbres antes de la coronación.', v:'P', e:{P:+1,cx:-.1}, x:'El nuevo rey aprende, en tres semanas, lo que el reino tardó tres siglos en olvidar.'}
  ]});

ev({ id:'rama_propuesta', tit:'La rama propone una boda', tipo:'fam', ic:'anillo', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>{
    const x=RM().propuesta(E,c.suj), f=F();
    if(!x) return 'Llega un correo de la rama hermana: la familia propone una boda entre las dos cortes, pero cuando se abre el sobre las circunstancias han cambiado y la oferta ya no tiene objeto.';
    const q=x.q, cd=x.c;
    const intro=x.prop ? f.ctx(E,x.prop).El+' escribe desde '+cd.reino+': ofrece '+(q.sx==='F'?'a su hija ':'a su hijo ')+q.n : 'Llega una carta de la corte de '+cd.reino+': ofrecen a '+q.n;
    const mueve=cd.sentido==='va' ? '{S.El} se trasladaría a la corte de '+cd.reino+' y dejaría la línea de sucesión mientras la rama reine allí.' : (q.sx==='F'?'La novia':'El novio')+' vendría a vivir a palacio.';
    return intro+', '+cd.vinculo+' de {S.n}, como '+(q.sx==='F'?'esposa':'esposo')+' para {S.el}. «Un pacto de familia con anillo no necesita intérpretes», dice la carta. '+mueve+' '
      +'{vL} calcula que los árboles genealógicos de las dos cortes cabrían por fin en un solo pergamino. {vS} apunta que dos coronas emparentadas son una frontera menos que vigilar. {vB} echa de menos una dote de verdad.';
  },
  ops:(E,c)=>{
    const x=RM().propuesta(E,c.suj); if(!x) return [];                  // si desde que se encoló ha dejado de ser posible, no se hace la oferta
    return [
      {t:'Aceptar: las dos cortes se casan.', v:'L', e:{L:+1},
       x:'El contrato viaja con los lacres de las dos casas y un séquito de dos cortes. «Era cuestión de tiempo», comenta alguien en el salón, con razón.',
       fx:(E,c)=>{ const y=RM().propuesta(E,c.suj); if(y) RM().casar(E,y.p,y.c); }},
      {t:'Declinar con todo el cariño: cada corte buscará fuera.', v:'B', e:{pt:+1},
       az:[{p:.3,e:{L:-1},x:'La rama lo toma como un desaire y la correspondencia entre las dos cortes se vuelve de pronto muy protocolaria.'}],
       x:'La carta de respuesta es larga, afectuosa y no compromete a nada. Se pide al embajador que busque candidaturas en otras casas.'}
    ];
  }});
})();
