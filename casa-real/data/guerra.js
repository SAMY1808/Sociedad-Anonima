/* CASA REAL, S. A. — la guerra y la diplomacia: el parte anual del frente, la paz, las provocaciones, los pactos y las medidas de la Corona */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, G=S.Guerra;
const ev=D.ev, acc=D.acc;
const casa=(E,id)=>(E.casas||[]).find(h=>h.id===id);
const mil=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const MULT_BAJAS={frontera:1,colonial:2,nacional:4,coalicion:3,mundial:15,civil:3};

/* ── el frente, en palabras ── */
const FRENTE = {
  alto:['Los partes llegan con buenas noticias: el frente avanza y el enemigo se repliega en desorden.','Las columnas avanzan por las carreteras. {vS} ha clavado banderitas nuevas en el mapa del despacho.','El enemigo pierde plazas y la prensa afila las trompetas.'],
  medio:['El frente apenas se mueve: una colina que cambia de manos, un río que nadie logra cruzar y muchos muertos por cuatro kilómetros.','Ni una ofensiva ni otra consiguen romper la línea. {vS} habla de «guerra de desgaste» con un deje que no gusta nada.','Las dos partes se vigilan desde posiciones que cuestan cada día más de sostener.'],
  bajo:['Los partes empeoran. El frente cede y el estado mayor pide refuerzos que no hay.','Se pierden dos plazas y un puente. {vS} repite que «no hay nada perdido todavía», que es lo que se dice cuando ya hay bastante perdido.','El enemigo avanza. En la capital empiezan a llegar los primeros refugiados.']
};
const bandaF = p=> p>=60?'alto':p>=42?'medio':'bajo';

ev({ id:'guerra_anio', tit:E=>E.guerra?('La guerra: '+E.guerra.nom):'La guerra', tipo:'ext', ic:'canon', forzado:true, fase:'reinando', cd:0,
  txt:E=>{
    const w=E.guerra; if(!w) return '';
    const b=U.pick(E,FRENTE[bandaF(w.prog)]);
    const bajas=w.bajas*(MULT_BAJAS[w.tipo]||2)*100;
    const rest = w.fin ? 'La guerra durará, a este paso, hasta '+w.fin+'.' : (w.dur-w.anios>0?'Se prevén todavía '+(w.dur-w.anios)+' año'+(w.dur-w.anios>1?'s':'')+' de campaña.':'');
    const extra=[];
    if(w.mov>0) extra.push('el país vive en '+(w.mov>1?'movilización total':'movilización parcial'));
    if(w.mando) extra.push('el soberano manda en persona al ejército');
    if(w.pri!=null){ const p=S.Familia.P(E,w.pri); if(p) extra.push(S.Familia.nombreCompleto(E,p)+' sirve en el frente'); }
    if(w.ayuda) extra.push('tropas de {patron} refuerzan la línea');
    if((w.aliados||[]).length) extra.push('combaten con vosotros '+w.aliados.map(id=>'la Casa de '+(casa(E,id)||{n:'?'}).n).join(' y '));
    return 'Año '+w.anios+' de la «'+w.nom+'» contra '+w.rival.nom+'. '+b+'\nVan ya unas '+mil(bajas)+' bajas. '+rest+(extra.length?' ('+extra.join('; ')+'.)':'')+(w.msg?'\n'+w.msg:'');
  },
  ops:E=>{
    const w=E.guerra; if(!w) return [];
    const T=D.EP.tam(E.anio), ops=[];
    ops.push({ t:'Mantener el esfuerzo de guerra, sin riesgos nuevos.', v:'S', e:{}, x:'La campaña sigue su curso. Los partes del frente siguen llegando cada mañana.' });
    ops.push({ t:'Ordenar una gran ofensiva: más hombres, más cañones y más riesgo.', v:'S', e:{te:-1.0,pr:+2},
      az:[{p:.5,e:{S:+1},x:'La ofensiva gana terreno. Hay que contar los muertos, pero hoy se cuentan los kilómetros.',fx:E=>{ G.mueve(E,+10); }},
          {p:.3,e:{S:-2,P:-1},x:'La ofensiva se estrella contra posiciones que no estaban donde decían los mapas.',fx:E=>{ G.mueve(E,-7); }}],
      x:'El estado mayor firma la orden con una mano y se persigna con la otra.' });
    ops.push({ t:'Decretar una movilización mayor y reclutar otra quinta.', v:'B', e:{te:-.8,P:-2,pr:+3}, cond:E=>(E.guerra&&E.guerra.mov<2)?true:false,
      x:'Los carteles con el llamamiento aparecen en todas las plazas. Los regimientos se llenan; los campos, se vacían.', fx:E=>{ G.movilizar(E); } });
    ops.push({ t:'Pedir a {patron} que envíe tropas y suministros.', v:'A', e:{pt:-2,ac:+6}, cond:E=>(E.rei.patron && E.pot[E.rei.patron] && E.pot[E.rei.patron].rel>=45 && E.guerra && !E.guerra.ayuda)?true:false,
      x:'Llegan oficiales extranjeros, tres trenes de municiones y una factura con intereses.', fx:E=>{ G.ayuda(E); if(E.pot[E.rei.patron]) E.pot[E.rei.patron].rel=U.clamp(E.pot[E.rei.patron].rel-4,0,100); } });
    if(!w.fin) ops.push({ t:'Sondear la paz: negociar con lo que hay sobre la mesa.', v:'L', e:{L:+1}, x:'Se abren conversaciones por intermediarios. La paz se firmará con lo que el frente dé hoy.', fx:E=>{ G.paz(E); } });
    return ops;
  } });

ev({ id:'guerra_fin', tit:(E,c)=>({victoria:'Victoria: ',tablas:'La paz: ',derrota:'Derrota: '})[c.res]+(E.guerra?E.guerra.nom:'la guerra'), tipo:'ext', ic:'canon', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>{
    const w=E.guerra; if(!w) return '';
    const bajas=w.bajas*(MULT_BAJAS[w.tipo]||2)*100;
    return G.textoFin(E,w,c.res,c.neg)+'\nEn total, unas '+mil(bajas)+' bajas en '+(w.anios||1)+' año'+((w.anios||1)>1?'s':'')+' de campaña.'+(w.msg?'\n'+w.msg:'');
  },
  ops:(E,c)=>{
    const w=E.guerra; if(!w) return [];
    const e=G.efectos(E,w,c.res,c.neg);
    return [{ t:c.res==='victoria'?'Firmar la paz de los vencedores.':c.res==='derrota'?'Firmar la paz de los vencidos.':'Firmar la paz y volver a casa.', v:'L', e,
      x:c.res==='derrota'&&!c.neg&&w.letal?'En la capital, los que perdieron la guerra empiezan a buscar a quien culpar.':'', fx:E=>{ G.cerrar(E,c.res,c.neg); } }];
  } });

/* ── provocaciones: una casa vecina exige, la Corona decide ── */
ev({ id:'guerra_vecino', tit:'El vecino alza la voz', tipo:'ext', ic:'bandera', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>{
    const h=casa(E,c.casa); const n=h?h.reino:'un vecino';
    return 'El embajador de '+n+' ha entregado en mano una nota con plazo: reclama una provincia fronteriza, un paso de montaña o una indemnización «por agravios antiguos». La prensa de '+n+' hierve; la tuya, también. {vS} dice que el ejército está listo «para lo que sea». {vL} dice que «lo que sea» es una forma muy cara de hablar.';
  },
  ops:(E,c)=>{
    const h=casa(E,c.casa); if(!h) return [];
    const fuerte=h.pod>=3;
    return [
      { t:'Resistir: rechazar el ultimátum y movilizar.', v:'S', e:{S:+2,P:+2,te:-.4}, x:'La nota se contesta con tres líneas secas. Las tropas salen de los cuarteles.',
        fx:E=>{ G.declarar(E,{tipo:fuerte?'nacional':'frontera', rival:{nom:h.reino,casa:h.id,fuerza:G.fuerzaCasa(h)+U.ri(E,-3,3)}, txt:'El ultimátum de '+h.reino+' fue rechazado.'}); } },
      { t:'Ceder: aceptar parte de lo que piden y ganar tiempo.', v:'B', e:{pt:-4,S:-3,P:-3,L:+1}, x:'Se firma un protocolo y se cede lo menos posible. En los cafés lo llaman «el pagaré».', fx:E=>{ h.relacion=U.clamp((h.relacion||0)+8,-100,100); } },
      { t:'Pedir la mediación de {patron}.', v:'L', e:{pt:-1,ac:+2}, cond:E=>(E.rei.patron && E.pot[E.rei.patron] && E.pot[E.rei.patron].rel>=35)?true:false,
        az:[{p:.55,e:{pt:+2,rel:+3},x:'{patron} impone una conferencia y el asunto se enfría. Nadie queda contento; nadie dispara.',fx:E=>{ h.relacion=U.clamp((h.relacion||0)+6,-100,100); }},
            {p:.25,e:{pt:-3,S:-1},x:'La mediación llega tarde: el vecino la interpreta como debilidad y cruza la frontera.',fx:E=>{ G.declarar(E,{tipo:fuerte?'nacional':'frontera', rival:{nom:h.reino,casa:h.id,fuerza:G.fuerzaCasa(h)+U.ri(E,-3,3)}, txt:'La mediación fracasó.'}); }}],
        x:'El embajador de {patron} pide tiempo y un mapa.' },
      { t:'Ofrecerle algo mejor: una boda, un tratado de comercio o un pacto de amistad.', v:'A', e:{cx:-.3,pt:+1}, cond:E=>Object.values(E.casa.p).some(p=>S.Familia.casable(E,p)),
        az:[{p:.5,e:{pt:+2},x:'Se negocia una boda a la sombra de la nota. El vecino «reconsidera su posición».',fx:E=>{ h.relacion=U.clamp((h.relacion||0)+14,-100,100); }}],
        x:'Se envían regalos y una lista de candidatos. El plazo del ultimátum se prolonga.' }
    ];
  } });

/* ── pactos con otras casas ── */
ev({ id:'pacto_oferta', tit:'Una casa ofrece su amistad', tipo:'ext', ic:'sobre', a:[1815,1990], w:.8, cd:12,
  cond:E=>!E.guerra && (E.pactos||[]).length<G.MAX_PACTOS && G.candidatos(E).length>0,
  txt:E=>{ const h=G.candidatos(E)[0]; if(!h) return 'Una embajada sondea un pacto de defensa, pero cuando llega ya no queda ninguna casa que quiera firmarlo.';   // el suceso se encola con candidata y puede perderla antes de verse (sin opciones, no se muestra)
    return 'La embajada de la Casa de '+h.n+' ('+h.reino+') propone un pacto de defensa: si alguien ataca a uno, el otro acudirá. {vL} ve un escudo. {vS} ve una cuerda. {vB} pregunta, sencillamente, cuánto cuesta.'; },
  ops:E=>{ const h=G.candidatos(E)[0]; if(!h) return [];
    return [
      { t:'Firmar el pacto de defensa con la Casa de '+h.n+'.', v:'S', e:{pt:+2,S:+1,cx:-.2}, x:'Un tratado de doce artículos, un brindis y dos retratos intercambiados. Las demás cortes toman nota.', fx:E=>{ G.firmarPacto(E,h.id); } },
      { t:'Aceptar sólo una declaración de amistad.', v:'L', e:{pt:+1}, x:'La declaración no compromete a nada, que era lo que se pretendía.', fx:E=>{ h.relacion=U.clamp((h.relacion||0)+6,-100,100); } },
      { t:'Rechazar cortésmente: «Cada reino defiende lo suyo».', v:'B', e:{pt:-1,m:+1}, x:'El embajador se despide con una sonrisa que dura un cuarto de hora.', fx:E=>{ h.relacion=U.clamp((h.relacion||0)-4,-100,100); } }
    ]; } });

ev({ id:'pacto_llamada', tit:'El aliado llama a las armas', tipo:'ext', ic:'canon', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>{ const h=casa(E,c.casa); return 'La Casa de '+(h?h.n:'tu aliada')+' ('+(h?h.reino:'?')+') invoca el pacto de defensa: ha sido atacada por un vecino y pide que acudas en su ayuda. {vS} dice que es el momento de cumplir la palabra dada. {vB} recuerda que la palabra dada cuesta, de media, un millón por semana.'; },
  ops:(E,c)=>{
    const h=casa(E,c.casa); if(!h) return [];
    return [
      { t:'Acudir en su ayuda: declarar la guerra al agresor.', v:'S', e:{pt:+2,S:+1}, x:'Los regimientos salen hacia la frontera con la bandera de la alianza.',
        fx:E=>{ const r=G.vecino(E,1); G.declarar(E,{tipo:'coalicion', rival:r?{nom:r.reino,casa:r.id,fuerza:G.fuerzaCasa(r)+U.ri(E,-3,3)}:undefined, bono:+3, txt:'Para cumplir el pacto con la Casa de '+h.n+'.'}); } },
      { t:'Enviar dinero, oficiales y buenas palabras, pero no tropas.', v:'B', e:{te:-.6,pt:-1}, x:'La ayuda llega, pero no es la que se esperaba. El aliado lo agradece… por escrito.', fx:E=>{ h.relacion=U.clamp((h.relacion||0)-8,-100,100); } },
      h.rama
        ? { t:'Negarse: «Cada trono defiende lo suyo».', v:'L', e:{pt:-3,L:-2}, x:'La familia no olvida: la correspondencia entre las dos cortes se vuelve de una cortesía glacial.', fx:E=>{ h.relacion=U.clamp((h.relacion||0)-25,-100,100); } }
        : { t:'Negarse: «El pacto era defensivo, no esto».', v:'L', e:{pt:-4,L:-1}, x:'El pacto se rompe sin ruido y con mucha tinta.', fx:E=>{ G.romperPacto(E,h.id); } }
    ];
  } });

/* ═════════ MEDIDAS DE LA CORONA EN GUERRA ═════════ */
acc({ id:'guerra_movilizar', cat:'ext', ic:'canon', aud:1, cd:1, vis:E=>!!G.activa(E),
  nom:'Decretar una movilización mayor',
  d:E=>'Llamar a filas a otra quinta y requisar caballos y carros. Sube la fuerza del ejército y baja la paciencia del reino. (Movilización actual: '+(E.guerra?E.guerra.mov:0)+' de 2.)',
  cond:E=>(E.guerra && E.guerra.mov<2) || 'La movilización ya es total.',
  e:{P:-2,pr:+3,te:-.8}, x:'Los carteles con el llamamiento aparecen en todas las plazas. Los regimientos se llenan; los campos, se vacían.',
  fx:E=>{ G.movilizar(E); } });

acc({ id:'guerra_principe', cat:'ext', ic:'espada', aud:1, cd:1, vis:E=>!!G.activa(E),
  nom:'Enviar a un príncipe al frente',
  d:'La Casa en primera línea: el pueblo lo agradece, el estado mayor también y la familia, no tanto. Los combates no distinguen de sangre.',
  cond:E=>{ if(!E.guerra) return false; if(E.guerra.pri!=null) return 'Ya hay un príncipe en el frente.'; if(!G.principes(E).length) return 'No hay ningún príncipe en edad de servir.'; return true; },
  opciones:E=>G.principes(E).map(p=>({k:p.id, t:S.Familia.nombreCompleto(E,p)+' ('+S.Familia.edad(E,p)+' años'+(p.id===E.casa.her?', heredero':'')+')',
    e:{P:+2,S:+1}, x:'Se despide de la familia en la estación. «Volveré antes de que acabe el verano», dice. Nadie le contesta.', fx:E=>{ G.alFrente(E,p.id); } })) });

acc({ id:'guerra_mando', cat:'ext', ic:'corona', aud:1, cd:1, vis:E=>!!G.activa(E),
  nom:'Ponerse al frente del ejército',
  d:'El soberano manda en persona. Gloria y moral, a cambio de un riesgo que ningún cronista quiere escribir.',
  cond:E=>{ if(!E.guerra) return false; if(E.guerra.mando) return 'Ya manda al ejército.'; if(!G.puedeMandar(E)) return 'El soberano no está en condiciones de mandar un ejército.'; return true; },
  e:{S:+3,P:+2}, x:'El soberano parte hacia el cuartel general con una escolta mínima y tres baúles. Los soldados sacan brillo a los botones.',
  fx:E=>{ G.tomaMando(E); } });

acc({ id:'guerra_prestamo', cat:'ext', ic:'bolsa', aud:1, cd:3, vis:E=>!!G.activa(E),
  nom:'Emitir un empréstito de guerra',
  d:'Bonos patrióticos para pagar la campaña. Alivia hoy y se paga mañana.',
  e:{te:+1.6,de:+1.9,ac:+5,B:-1}, x:'Los bonos se venden en las plazas y en las sacristías. «Patria o nada», dice el cartel. Los banqueros dicen «patria y comisión».' });

acc({ id:'dip_pacto', cat:'ext', ic:'sobre', aud:1, cd:6, a:[1815,1990],
  nom:'Negociar un pacto de defensa',
  d:'Una alianza militar con otra casa reinante: sus tropas acuden si te atacan y las tuyas, si les atacan a ellos.',
  cond:E=>{ if(E.guerra) return 'No es hora de firmar tratados con la guerra en marcha.'; if(!G.candidatos(E).length) return 'Ninguna casa poderosa te mira con simpatía.'; if((E.pactos||[]).length>=G.MAX_PACTOS && !(E.pactos||[]).some(p=>!p.fam)) return 'Los pactos de familia ocupan todos los puestos.'; return true; },
  opciones:E=>G.candidatos(E).slice(0,5).map(h=>({k:h.id, t:'Casa de '+h.n+' ('+h.reino+') · poder '+h.pod+' · relación '+Math.round(h.relacion||0)+((E.pactos||[]).length>=G.MAX_PACTOS?' · sustituye al pacto más antiguo':''),
    e:{pt:+2,cx:-.2}, x:'Un tratado de doce artículos, un brindis y dos retratos intercambiados.', fx:E=>{ G.firmarPacto(E,h.id); } })) });
})();
