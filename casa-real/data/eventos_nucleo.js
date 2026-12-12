/* CASA REAL, S. A. — eventos del núcleo: los que el motor convoca por su cuenta (inicio, coronación, sucesión, gobierno, escándalos) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const ev=D.ev;

/* ── ayudas para escribir eventos ── */
const H = (D.H = {});
H.F = ()=>S.Familia;
H.fam = (E,fn)=> Object.values(E.casa.p).filter(p=>S.Familia.vivo(p) && !p.nat && (p.mix.propia||0)>0 && !(S.Rama && S.Rama.enRama(E,p)) && fn(p,E)).sort((a,b)=>a.id-b.id);
H.det = (E,l)=> l.length ? l[(E.anio*7+l.length*3)%l.length] : null;
H.sujFam = fn=> E=>{ const p=H.det(E,H.fam(E,fn)); return p?p.id:null; };
H.edad = (E,p)=>S.Familia.edad(E,p);
H.mon = E=>S.Familia.mon(E);
H.esp = E=>D.EP.esp(E.anio);
H.med = E=>D.EP.med(E.anio);
H.lai = E=>D.EP.lai(E.anio);
H.antes = (E,y)=>E.anio<y;
H.tiene = (p,r)=> !!p && p.ras.indexOf(r)>=0;
H.reinado = E=>{ const r=E.casa.reyes[E.casa.reyes.length-1]; return r? E.anio-r.desde : 0; };
H.dial = (E,k,v)=>{ if(S.Regimen.controla(E,k)) E.prog[k]=U.clamp(typeof v==='number'?v:0,0,2); };
H.ant = (a,b)=>E=>E.anio>=a&&E.anio<=b;

/* ═════════ 1815: el acta de la sociedad ═════════ */
ev({ id:'inicio', tit:'1815: la Casa de {casa}', tipo:'dom', ic:'corona', forzado:true, uniq:true, a:[1815,1815], pri:10,
  txt:'El Congreso de Viena ha devuelto sus tronos a los reyes de Europa y les ha dejado un aviso: las coronas que no cambien con el siglo acabarán en los museos. {M.El} hereda {reino}: una familia con sus ambiciones, un tesoro con sus deudas y un país que todavía recuerda a Bonaparte. {vL} resume el negocio: «Esto es una sociedad. Cinco socios nos han prestado su confianza: el Altar, la Espada, la Bolsa, la Ley y la Plaza. Si alguno la retira, la Casa se queda sin crédito».',
  info:'Tu objetivo: que la Casa de {casa} siga en pie en 2026. Cada año tienes unas pocas audiencias. El siglo irá exigiendo una forma distinta de reinar: lo que hoy se premia, mañana se castiga.',
  ops:[
    {t:'Restaurar el Antiguo Régimen: altar y trono, sin concesiones.', v:'A', e:{A:+6,S:+3,L:-3,P:-3},
     mod:{id:'doctrina',n:'Doctrina del trono y el altar',a:6,t:{A:+3,S:+2,L:-2,P:-1},e:{pr:+1},ic:'altar'},
     x:'Se firma un concordato con Roma y se ordena a la policía «tomar nota» de los salones literarios.', fx:E=>{ E.prog.iglesia=2; }},
    {t:'Gobernar con prudencia: reformas desde arriba, sin prisa.', v:'L', e:{B:+3,L:+2,A:-1},
     mod:{id:'prudencia',n:'Gobierno prudente',a:6,t:{B:+2,L:+1},ic:'ley'},
     x:'Un consejo de ministros, un presupuesto con cuentas claras y una consigna: «Despacio, pero sin retroceder».'},
    {t:'Abrir con generosidad: amnistía y un consejo de notables.', v:'P', e:{L:+5,P:+4,A:-3,S:-2,pr:-4},
     mod:{id:'apertura',n:'Aire de apertura',a:6,t:{L:+2,P:+2},ic:'plaza'},
     x:'Se abren las cárceles políticas y se convoca un consejo de notables. Los ultras ven en eso una debilidad; los liberales, una promesa.', fx:E=>{ E.prog.prensa=1; }}
  ]});

/* ═════════ coronación ═════════ */
ev({ id:'coronacion', tit:'Coronación de {S.nombre}', tipo:'fam', ic:'corona', forzado:true, pri:6,
  txt:(E,ctx)=>{ const reg=E.casa.reg; const edad=H.edad(E,S.Familia.P(E,ctx.suj)); return '{S.El} sube al trono con '+edad+' años. '+(reg?'Dado que aún no es mayor de edad, gobernará una regencia hasta que lo sea. ':'')+'{vL} pregunta cómo desea inaugurar el reinado: el protocolo manda una cosa, la época otra.'; },
  ops:(E,ctx)=>{
    const esp=D.EP.esp(E.anio), lai=D.EP.lai(E.anio);
    return [
      {t:'Una gran ceremonia, con toda la pompa.', v:'A', e:{A:Math.round(4*(1-lai)),P:Math.round(4*esp),S:+2,cx:-.8,te:-.3},
       x: esp>0?'Las campanas suenan una hora. Medio reino se asoma a las ventanas y la otra mitad, a la procesión.':'Cuatrocientos invitados, doscientas cámaras y un titular poco amable: «¿Cuánto ha costado?»'},
      {t:'Una ceremonia sobria: juramento, misa y poco más.', v:'B', e:{P:Math.round(-2*esp)+2,B:+2,cx:-.2},
       x:'Se jura en el salón del trono, ante los ministros y los embajadores. Tres fotografías y a casa.'},
      {t:'Aplazar la ceremonia hasta que pasen los lutos y las prisas.', v:'L', e:{L:-1,A:-1,P:-1},
       x:'Se reina sin corona. Pasará un año sin que a nadie le importe.'}
    ];
  }});

/* ═════════ el heredero ha muerto ═════════ */
ev({ id:'heredero_muerto', tit:'Muere {S.n}', tipo:'fam', ic:'cruz', forzado:true, pri:6, suj:E=>null,
  txt:(E,ctx)=>{ const h=S.Familia.her(E); return 'Ha muerto {S.el}, que ocupaba el primer lugar en la sucesión. Palacio guarda luto riguroso. '+(h?'El siguiente en la línea es {H.el}.':'La línea de sucesión queda peligrosamente vacía: un solo accidente más y se abre el pleito.'); },
  ops:[
    {t:'Un funeral de Estado: que el pueblo comparta el duelo.', v:'P', e:{P:+3,A:+2,cx:-.4,af:+4}, x:'Cien mil personas ven pasar el féretro. Por unas semanas, la Casa es de todos.'},
    {t:'Un duelo privado: la Casa llora en casa.', v:'A', e:{A:+2,P:-1}, x:'Un cortejo breve, una misa y la puerta cerrada.'},
    {t:'Reorganizar la sucesión y la educación de los hijos que quedan.', v:'L', e:{L:+2,cx:-.2}, x:'El mensaje es claro: la Casa sigue. Los preceptores revisan cartillas y los abogados, testamentos.', fx:E=>{ S.Familia.actualizaHeredero(E); }}
  ]});

/* ═════════ melancolía del soberano ═════════ */
ev({ id:'melancolia', tit:'El mal de {M.n}', tipo:'fam', ic:'tormenta', forzado:true, pri:6, suj:E=>null,
  txt:'{M.El} ha vuelto a caer en «{dolencia}». Durante semanas no ha querido salir de sus habitaciones; los criados cuentan que no ha reconocido a su esposa. {vA} propone oraciones. El médico de cámara propone silencio. {vP} se muerde la lengua.',
  ops:(E,ctx)=>{
    const med=D.EP.med(E.anio);
    return [
      {t:'Nombrar una regencia temporal y retirar al soberano a un balneario.', v:'L', e:{L:-2,P:-1,mon:{sa:+4,ca:-2}},
       mod:{id:'regtemp',n:'Regencia temporal',a:2,t:{L:-1,P:-1},ic:'ley'},
       x:'El soberano se retira a un balneario de montaña. Se anuncia una «indisposición». Durante unos meses reinan los ministros.',
       fx:E=>S.Sangre.regencia(E,U.ri(E,1,2))},
      {t:'Pedir a las Cortes que declaren la incapacidad y nombren una regencia.', v:'L', e:{L:+3,P:+1,es:+4}, cond:E=>E.reg>=1,
       x:'Las Cortes votan en sesión secreta. La ley se aplica con solemnidad y, de paso, se descubre que el reino la necesitaba.',
       fx:E=>S.Sangre.regencia(E,U.ri(E,2,4))},
      {t:'Ocultarlo: que nadie sepa nada.', v:'S', e:{},
       az:[{p:.35+.3*med,e:{es:+22,P:-6,L:-4},x:'Un periodista lo descubre y lo publica. Los lectores ya no se preguntan por qué calla palacio, sino qué más calla.'},
           {p:.65-.3*med,e:{es:+2},x:'El secreto se mantiene… por ahora. En los cuarteles de invierno, los rumores corren igual.'}]},
      {t:'Reconocerlo con franqueza y pedir comprensión.', v:'P', e:{es:+6,P:Math.round(5*med)-1,L:+2,mon:{ca:+2}},
       x:med>.4?'La franqueza gusta. «Un rey humano», titulan. Llegan cartas de familias con problemas similares.':'Los cortesanos se escandalizan, los ministros se alarman. Un rey enfermo, dicen, no debe decir que lo está.'}
    ];
  }});

/* ═════════ sucesión discutida ═════════ */
ev({ id:'disputa_sucesoria', tit:'Sucesión discutida', tipo:'fam', ic:'ley', forzado:true, pri:9,
  txt:'Nadie tiene un derecho claro al trono, y todos creen tenerlo. {S.El} ha sido proclamado, pero hay tres pretendientes, dos juristas con opiniones contrarias y un embajador que no deja de mirar su reloj. {vL} advierte: «Si no cerramos esto antes de un año, otros lo cerrarán por nosotros».',
  ops:[
    {t:'Proclamar solemnemente a {S.n} y pedir el reconocimiento de las cortes vecinas.', v:'S', e:{S:+2,L:-2,pt:-1},
     az:[{p:.55,e:{pt:+4,L:+4,pr:-4},x:'Las cortes vecinas aceptan, unas por convicción y otras por no pelear. La pretensión rival se desinfla.'},
         {p:.45,e:{pt:-4,L:-3,pr:+6},x:'Las cortes se dividen y los pretendientes encuentran patrocinadores. La disputa se enquista.'}]},
    {t:'Convocar un consejo de familia y notables para zanjar el pleito.', v:'L', e:{L:+3,P:+1,cx:-.2},
     az:[{p:.7,e:{L:+3,pr:-3},x:'Tras tres sesiones y un banquete, el consejo reconoce a {S.n}. Los derrotados firman… y se reservan el derecho a quejarse.'},
         {p:.3,e:{L:-2,pr:+4},x:'El consejo se divide por mitades y la discusión se alarga.'}]},
    {t:'Pedir a {patron} que arbitre.', v:'A', e:{pt:-3,ac:+5}, cond:E=>!!E.rei.patron,
     x:'{patron} arbitra a su manera: reconoce a {S.n} y pide algo a cambio.', fx:E=>{ if(E.rei.patron && E.pot[E.rei.patron]) E.pot[E.rei.patron].rel=U.clamp(E.pot[E.rei.patron].rel+4,0,100); }}
  ]});

/* ═════════ cambio de dinastía ═════════ */
ev({ id:'cambio_dinastia', tit:'Una nueva dinastía', tipo:'fam', ic:'corona', forzado:true, pri:10,
  txt:'La línea de la Casa de {casaVieja} se ha extinguido. Tras un largo debate entre diplomáticos, el trono de {reino} pasa a un príncipe de la Casa de {casaNueva}, que llega con su esposa, dos hijos y un acento extranjero. {vL} se ocupa de las formalidades; {vP}, de que el pueblo lo acepte.',
  info:'La partida continúa con la Casa de {casaNueva}. La vieja dinastía queda en el Almanaque como «fusionada».',
  ops:[
    {t:'Dar la bienvenida con ceremonia: «un hijo más de {reino}».', v:'P', e:{P:+3,L:+2,cx:-.4,A:+1}, x:'El nuevo soberano jura sobre los textos del reino. La multitud, que esperaba un extranjero, ve a un señor cortés.'},
    {t:'Pedir al nuevo soberano que jure la constitución (o la carta) ante {camara}.', v:'L', e:{L:+5,P:+1,S:-1}, x:'El juramento ante {camara} gusta a los legalistas y cansa a los cortesanos.'},
    {t:'Naturalizar a la dinastía con bodas locales y títulos para la nobleza del reino.', v:'A', e:{A:+3,S:+1,cx:-.3}, x:'En dos años habrá cuatro bodas con familias del país. En tres, los extranjeros ya son «de aquí».'}
  ]});

/* ═════════ la cuenta exterior sale a la luz ═════════ */
ev({ id:'cuenta_exterior', tit:'La cuenta de Zúrich', tipo:'pat', ic:'llave', forzado:true, pri:7,
  txt:'«{periodico}» publica en portada una fotocopia de un extracto bancario: una cuenta en el extranjero a nombre de una sociedad pantalla con las iniciales de la Casa. Las cifras son correctas. {vP} dice que hay que decir algo hoy mismo. {vB} dice que hay que no decir nada hasta que el abogado llegue.',
  ops:[
    {t:'Repatriar el dinero, pagar lo que se deba y pedir perdón.', v:'P', e:{es:+10,P:-2,m:+1,L:+2},
     x:'La Casa traslada los fondos a cuentas del reino, regulariza su situación y pide excusas con la voz quebrada. Alguien las llama «sinceras». El resto, «tardías».',
     fx:E=>{ const x=E.casa.pat.exterior||0; E.casa.pat.exterior=0; E.casa.pat.bonos=(E.casa.pat.bonos||0)+x*.82; }},
    {t:'Negarlo todo y demandar al periódico.', v:'S', e:{es:+6,m:-1},
     az:[{p:.45,e:{es:-4,P:+1},x:'El periódico no puede probar la autenticidad del documento. El asunto se diluye… por ahora.'},
         {p:.55,e:{es:+24,P:-8,L:-4},x:'Dos semanas más tarde llega la segunda entrega, con firmas. Negar era el error.'}]},
    {t:'Entregar a un administrador como chivo expiatorio.', v:'B', e:{es:+8,m:-2,L:-2},
     x:'Un administrador que lleva treinta años en la Casa dimite «por motivos personales» y desaparece. Las cuentas siguen donde estaban.'}
  ]});

/* ═════════ el rey encarga gobierno tras las urnas ═════════ */
ev({ id:'encargo_gobierno', tit:'Tras las urnas: ¿quién gobierna?', tipo:'pol', ic:'urna', forzado:true, pri:7, vista:'hemiciclo',
  txt:(E,ctx)=>{
    const x=(ctx&&ctx.extra)||{};
    const urnas = x.escTxt ? 'Escrutinio {delCamara}: '+x.escTxt+' (participación del '+x.part+' %). ' : '';
    const mayoria = x.coalOk
      ? (x.solo ? 'Los {gobNuevo} tienen mayoría absoluta por sí solos: '+x.coalN+' escaños de 100. '
                : 'Los {gobNuevo} reúnen una mayoría con sus aliados ({coalTxt}: '+x.coalN+' escaños de 100). ')
      : 'Los {gobNuevo} son los más votados con '+(x.escPlural||0)+' escaños, pero les faltan '+(x.falta||0)+' para la mayoría. ';
    return urnas+mayoria+'El gobierno saliente ({gobViejo}) pide quedarse; la nueva mayoría pide ser llamada. '+(E.reg>=3?'{vL} recuerda que, en una monarquía parlamentaria, la Corona sólo registra lo que decide el país.':'{vL} recuerda que, en un sistema como el vuestro, el soberano aún puede inclinar la balanza.');
  },
  ops:(E,ctx)=>{
    const x=(ctx&&ctx.extra)||{};
    const ops=[
      {t:'Encargar el gobierno a la primera fuerza: {gobNuevo}'+(x.coalOk?(x.solo?', que tiene mayoría absoluta.':' (con el apoyo de {aliTxt}).'):' (sin mayoría propia: tendrán que buscar apoyos).'), v:'L', e:{L:+2,P:+1}, x:'Un ministerio nuevo jura ante el soberano. Los ministros salientes entregan carpetas con elegancia desigual.',
       fx:(E,c)=>{ S.Regimen.setGob(E,c.extra.mayoria,{modo:'urnas'}); }}
    ];
    if(x.altK){
      ops.push({t:'Encargar la formación de gobierno a {altNom}, que sí suma mayoría ({altTxt}: '+x.altN+' escaños).', v:'B', e:{L:+1,P:-1,pr:+1},
        x:'El más votado no gobierna; gobierna quien suma. La primera fuerza tarda un día entero en dejar de hablar de «golpe de despacho».',
        fx:(E,c)=>{ S.Regimen.setGob(E,c.extra.altK,{modo:'urnas'}); if(E.rei) E.rei.pr=U.clamp(E.rei.pr+2,0,100); }});
    }
    if(E.reg<=2){
      ops.push({t:'Mantener al gobierno saliente contra el resultado de las urnas.', v:'S', e:{L:-6,P:-4,S:+2,pr:+7}, oro:false,
        az:[{p:.4,e:{A:+2,S:+2},x:'El gobierno saliente consigue capear el año con apoyos prestados. Los vencedores no olvidan.'},
            {p:.6,e:{P:-4,L:-3,pr:+5},x:'La calle lo toma por un golpe de palacio. Los diputados abandonan el hemiciclo en procesión.'}],
        fx:E=>{ if(E.parl && E.parl.pm){ E.parl.pm.conf=U.clamp(E.parl.pm.conf+8,0,100); E.parl.estab=U.clamp((E.parl.estab||40)-12,0,100); } }});
      ops.push({t:'Pedir a la minoría un gabinete de coalición «de concentración».', v:'P', e:{L:+1}, x:'Un gabinete de todos los colores que no satisface a ninguno.',
        fx:E=>{ S.Regimen.setGob(E,'orden',{modo:'corona'}); }, cond:E=>E.anio>=1880});
    } else {
      ops.push({t:'Acción de oro: negarte a nombrar al jefe de la mayoría y exigir un acuerdo previo.', v:'S', oro:true, e:{L:-8,P:-6,pr:+8,es:+8},
        x:'Es una prerrogativa que existe y no debe usarse. Los diputados se ponen de pie para leer el artículo pertinente.',
        fx:(E,c)=>{ S.Regimen.setGob(E,c.extra.mayoria,{modo:'urnas'}); }});
    }
    return ops;
  }});
})();
