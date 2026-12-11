/* CASA REAL, S. A. — sucesos del Parlamento y del gobierno: antes de las urnas, relevos, escándalos y disoluciones */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const ev=D.ev;
const pm = E=> E.parl && E.parl.pm;
const conf = (E,d)=>{ const p=pm(E); if(p) p.conf=U.clamp(p.conf+d,0,100); };

/* ═════════ antes de las urnas: el viejo juego del siglo XIX ═════════ */
ev({ id:'par_manipulacion', tit:'Antes de las urnas', tipo:'pol', ic:'urna', forzado:true, pri:4,
  txt:E=>{
    const v=['Se acercan las elecciones. {vL} trae el parte del ministro de la Gobernación: en cada distrito hay un cacique que «responde» de los votos y un gobernador que «sabe cómo vota la gente». {pmT} no dice nada, lo que en política suele ser decirlo todo.',
             'Las urnas se abren dentro de un año. {vL} te enseña una lista de distritos «de confianza»: allí el cura, el alcalde y el notario saben de antemano quién va a ganar. {pmT} pregunta si Su Majestad desea ser informado… o preservado.',
             'El ministro de la Gobernación pide audiencia con una carpeta de actas «ya redactadas» para tres provincias. {vL} frunce el ceño. {pmT} mira al techo con una paciencia que le ha costado años.'];
    return v[U.hash(E.seed+'|'+E.anio)%v.length]+' La Corona puede dejar que las urnas hablen… o que hablen quienes saben escribirlas.';
  },
  info:'Las elecciones «preparadas» dan ventaja al gobierno, pero el fraude, cuando se descubre, salpica a quien lo toleró.',
  ops:[
    {t:'Garantizar elecciones limpias: que cada voto cuente.', v:'L', e:{L:+3,P:+2}, x:'El ministro de la Gobernación recibe la orden por escrito y la lee dos veces. Los caciques de provincias no la leen.',
     fx:E=>{ if(E.parl){ E.parl.manip=0; conf(E,-3); } }},
    {t:'Dejar hacer al Gobierno: «cada distrito sabe lo que le conviene».', v:'S', e:{L:-3,P:-2,co:+3},
     az:[{p:.28,e:{es:+10,L:-3,pr:+4},x:'Un periódico de oposición publica las actas de un distrito con el 112 % de participación. La Corona aparece en los comentarios.'}],
     x:'El Gobierno «prepara» el resultado con la discreción habitual: muertos que votan, urnas que viajan y un escrutinio que se hace en una taberna.',
     fx:E=>{ if(E.parl){ E.parl.manip=1; conf(E,+3); } }},
    {t:'Pactar un reparto de escaños entre los dos grandes partidos (el turno pacífico).', v:'B', e:{L:-1,pr:-3,co:+1},
     az:[{p:.15,e:{es:+6,L:-2},x:'Se filtra el pacto de reparto. Los excluidos hablan de «farsa» y de «dos hermanos jugando a las cartas».'}],
     x:'Dos jefes de partido y un ministro firman, en una sala sin ventanas, quién gobernará dentro de cuatro años y quién después.',
     fx:E=>{ if(E.parl) E.parl.manip=.5; }, cond:E=>E.anio<=1925}
  ]});

/* ═════════ el presidente del gobierno ═════════ */
ev({ id:'par_escandalo_pm', tit:'El escándalo del presidente', tipo:'pol', ic:'sobre', forzado:true, pri:6,
  txt:'«{periodico}» publica que una empresa del cuñado {delPmN} ha recibido tres contratos del Estado en dos años. {vL} pide cautela. {vP} pide una decisión antes del mediodía. {PmT} solicita audiencia: «Majestad, es una campaña».',
  ops:[
    {t:'Pedir su dimisión y nombrar a otro de su partido.', v:'L', e:{L:+2,es:-6,co:-4}, x:'El presidente dimite con una carta digna y un abogado a su lado. Su sucesor, de su partido, promete «una nueva etapa».',
     fx:E=>{ if(pm(E)) S.Parl.formar(E,pm(E).k,{modo:'relevo'}); }},
    {t:'Respaldarlo públicamente: «Tiene toda mi confianza».', v:'S', e:{es:+4,L:-2}, az:[{p:.4,e:{es:+8,P:-3},x:'Aparecen más documentos, con firmas. La Corona queda salpicada.'}],
     x:'La Corona sostiene al presidente contra el viento. Él lo recordará mucho tiempo… y sus enemigos también.', fx:E=>{ conf(E,+7); }},
    {t:'Pedir una investigación parlamentaria independiente.', v:'B', e:{L:+1,es:+2,co:-2}, x:'Se abre una comisión. El presidente aparece en ella con cara de mártir y un cuñado en cada pasillo.',
     fx:E=>{ conf(E,-5); if(E.parl) E.parl.estab=U.clamp((E.parl.estab||50)-10,0,100); }}
  ]});

ev({ id:'par_relevo_pm', tit:'El presidente se retira', tipo:'pol', ic:'sobre', forzado:true, pri:6,
  txt:'{PmT} {pm} presenta su dimisión por cansancio y por salud. «Tantos años son suficientes», dice. {vL} propone tres nombres. Hay quien dice que ésta es la oportunidad de cambiar el color del gobierno, y quien dice que no se cambia de caballo en mitad de la tormenta.',
  ops:(E,ctx)=>{
    const ops=[
      {t:'Aceptar su sugerencia: que le suceda un compañero de su partido.', v:'L', e:{L:+1}, x:'El nuevo presidente jura ante la Corona con los mismos ministros y una corbata distinta.',
       fx:E=>{ if(pm(E)) S.Parl.formar(E,pm(E).k,{modo:'relevo'}); }},
      {t:'Llamar al líder de otro partido para que forme gobierno.', v:'P', e:{L:+1,P:+1,pr:+1}, x:'La Corona aprovecha la ocasión para abrir el juego. Los recién llegados lo agradecen; los salientes lo recordarán.',
       fx:E=>{ const a=E.parl&&S.Parl.alternativa(E,pm(E)&&pm(E).k); const alt=Object.keys(D.EP.GOB).filter(k=>k!==E.gob && E.anio>=D.EP.GOB[k].desde && E.anio<=D.EP.GOB[k].hasta);
         if(a) S.Regimen.setGob(E,a.k,{modo:'corona'}); else if(alt.length) S.Regimen.setGob(E,U.pick(E,alt),{modo:'corona'}); }}
    ];
    ops.push({t:'Formar un gabinete de técnicos y personalidades.', v:'B', e:{B:+2,L:-1}, x:'Un gobierno gris, con buen currículum y poco carisma.', fx:E=>{ S.Regimen.setGob(E,'orden',{modo:'corona'}); }, cond:E=>E.anio>=1900});
    return ops;
  }});

ev({ id:'par_pide_disolucion', tit:'El presidente pide elecciones anticipadas', tipo:'pol', ic:'urna', a:[1900,2026], rg:[3,4], w:.8, cd:10,
  cond:E=>!!(E.parl && E.parl.pm && E.parl.prox-E.anio>=2 && E.anio-E.parl.ultima>=2 && E.parl.estab>=40 && E.parl.pm.conf>=35),
  txt:'{PmT} {pm} solicita audiencia urgente: las encuestas le son favorables y quiere adelantar las elecciones. La oposición clama contra la «maniobra». {vL} recuerda que, en teoría, la última palabra es de la Corona; y que, en la práctica, no lo es.',
  ops:[
    {t:'Conceder la disolución: la Corona no se opone a lo que pide el gobierno.', v:'L', e:{L:+1,pr:+1}, x:'El decreto se firma esa misma tarde. La campaña empieza antes de que se enfríe la tinta.', fx:E=>{ S.Parl.disolver(E); conf(E,+4); }},
    {t:'Pedir al presidente que agote la legislatura: «El país necesita calma».', v:'P', e:{L:+1,P:+1}, x:'{pmT} sale algo contrariado, pero sin pronunciar palabra. Anuncia que seguirá gobernando «con responsabilidad».', fx:E=>{ conf(E,-4); }},
    {t:'Acción de oro: negarse a disolver y proponer una mesa de partidos.', v:'S', oro:true, e:{L:-4,P:-2,es:+4}, x:'Es una prerrogativa que casi nunca se usa. La oposición aplaude; el Gobierno habla de «injerencia»; los juristas se reúnen.', fx:E=>{ conf(E,-12); }, cond:E=>E.reg>=3}
  ]});

/* ═════════ caída del gobierno y parlamentos sin mayoría ═════════ */
ev({ id:'crisis_ministerial', tit:'Cae el gobierno', tipo:'pol', ic:'sobre', a:[1850,2026], rg:[2,3], w:.5, cd:6, vista:'hemiciclo',
  cond:E=>!!(E.parl && E.parl.pm),
  txt:(E,ctx)=>{
    const mocion=ctx&&ctx.extra&&ctx.extra.motivo==='mocion';
    const e=E.parl&&E.parl.esc?S.Parl.escTxt(E,E.parl.esc):'';
    return (mocion?'La moción de censura ha prosperado: ':'El gobierno ha perdido una votación decisiva en {camara} y ')+'{pmN} ha puesto su cargo a disposición de la Corona. '+(e?'El reparto de escaños es: '+e+'. ':'')+'El jefe de la oposición pide ser llamado. Los notables piden un gobierno de concentración. {PmT} saliente pide la disolución {delCamara}. {vL} te trae un listado de nombres, y todos, a su manera, tienen razón.';
  },
  ops:(E,ctx)=>{
    const ops=[
      {t:'Llamar al líder de la oposición y encargarle el gobierno.', v:'L', e:{L:+2,P:+1}, x:'El nuevo presidente jura. El saliente se retira con sonrisas y rencores.',
       fx:E=>{ const a=S.Parl.alternativa(E,E.gob); const alt=Object.keys(D.EP.GOB).filter(k=>k!==E.gob && E.anio>=D.EP.GOB[k].desde && E.anio<=D.EP.GOB[k].hasta);
         if(a) S.Regimen.setGob(E,a.k,{modo:'corona'}); else if(alt.length) S.Regimen.setGob(E,U.pick(E,alt),{modo:'corona'}); }},
      {t:'Mantener al gobierno saliente con una reorganización.', v:'S', e:{S:+1,L:-2,pr:+2}, x:'Los mismos ministros con otras carteras. La oposición se indigna.',
       fx:E=>{ if(E.parl){ E.parl.estab=Math.max(E.parl.estab||0,56); conf(E,-2); } }}
    ];
    ops.push({t:'Formar un gabinete de técnicos y personalidades.', v:'B', e:{B:+3,L:-1,P:-1}, x:'Un gobierno gris, con buen currículum y poco carisma.', fx:E=>{ S.Regimen.setGob(E,'orden',{modo:'corona'}); }, cond:E=>E.anio>=1900});
    if(E.reg<=3) ops.push({t:'Disolver {camara} y convocar elecciones.', v:'P', e:{L:-1,P:+1,pr:+2}, x:'Nuevas urnas, nuevas esperanzas.', fx:E=>{ S.Parl.disolver(E); }});
    return ops;
  }});

ev({ id:'crisis_institucional', tit:'Un parlamento sin mayoría', tipo:'pol', ic:'urna', a:[1920,2026], rg:[3,4], w:.9, cd:12, vista:'hemiciclo',
  cond:E=>!!E.parl,
  txt:(E,ctx)=>{
    const x=(ctx&&ctx.extra)||{};
    return 'Las urnas no han dado mayoría a nadie'+(x.escTxt?' ('+x.escTxt+')':'')+'. Tres meses de negociaciones han fracasado y los líderes de los partidos se echan la culpa unos a otros. Una nueva elección parece inevitable. Los ciudadanos dudan de que el sistema funcione. {vL} te recuerda que la Constitución sólo te asigna un papel: proponer un candidato.';
  },
  ops:[
    {t:'Proponer al líder de la lista más votada.', v:'L', e:{L:+2}, az:[{p:.5,e:{L:+3,pr:-4},x:'El candidato logra la investidura tras dos votaciones.'},{p:.3,e:{L:-2,pr:+4},x:'El candidato fracasa en la investidura. Se vuelve a empezar.'}], x:'Una ronda de consultas, una propuesta y una votación.',
     fx:(E,c)=>{ const k=(c&&c.extra&&c.extra.mayoria)||(E.parl&&E.parl.plural)||'orden'; S.Regimen.setGob(E,k,{modo:'urnas'}); }},
    {t:'Pedir a los partidos que busquen un candidato de consenso.', v:'P', e:{L:+2,P:+1}, az:[{p:.45,e:{L:+3},x:'Surge un candidato de consenso, discreto y capaz.'}], x:'Los partidos aceptan, a regañadientes, buscar una salida.',
     fx:(E,c)=>{ const a=S.Parl.alternativa(E,null); const k=a?a.k:((c&&c.extra&&c.extra.mayoria)||'orden'); S.Regimen.setGob(E,k,{modo:'urnas'}); }},
    {t:'Convocar nuevas elecciones sin proponer a nadie.', v:'S', e:{L:-1,P:-2,pr:+2}, x:'Las urnas se vuelven a abrir. La participación baja.', fx:E=>{ S.Parl.disolver(E); }}
  ]});
})();
