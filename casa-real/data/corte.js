/* CASA REAL, S. A. — la Corte: sucesos de palacio y medidas del soberano con sus cortesanos */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, CT=S.Corte;
const ev=D.ev, acc=D.acc;
const K=CT.K;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const toca=(E,k,f)=>{ const v=CT.dato(E,k); if(v) f(v); };
const lea=(E,k,d)=>toca(E,k,v=>{ v.lea=cl(v.lea+d,3,98); });
const amb=(E,k,d)=>toca(E,k,v=>{ v.amb=cl(v.amb+d,3,98); });

/* ═════════ el color de cada socio en la Corte ═════════ */
const FL = {
  conjura:{
    A:'En las sacristías se prepara una pastoral que «aclara dudas» sobre a quién debe obediencia el fiel.',
    S:'En el casino de oficiales se habla de «regeneración» y de las deudas de honor que el trono tiene sin pagar.',
    B:'En la trastienda del Banco se calcula quién pondría el crédito si el trono cambiara de manos.',
    L:'En el bufete de un cuñado se redacta, «por pura curiosidad académica», un proyecto de constitución sin rey.',
    P:'En tres periódicos amigos ha empezado una campaña de «preguntas razonables» sobre la Casa.'
  },
  escandalo:{
    A:'una dama de la parroquia, una cuenta de la mitra a su nombre y un sacristán demasiado hablador.',
    S:'las cuentas del regimiento no cuadran y las del casino, todavía menos.',
    B:'un préstamo a un pariente, sin garantías, con un dinero que no era suyo.',
    L:'un dictamen que casualmente favorecía a su suegro en un pleito de tierras.',
    P:'una columna con seudónimo en la que se ajustan cuentas con media Corte.'
  },
  pretension:{
    A:'quiere el capelo y un palacio episcopal a la altura de su ministerio.',
    S:'reclama la capitanía general y el bastón que «le prometió su padre».',
    B:'pide un título de marqués para que sus hijos se casen mejor que sus cuentas.',
    L:'aspira a presidir el Alto Tribunal y a que se hable de él en pasado.',
    P:'desea un título nobiliario que le permita firmar con algo más que un apellido.'
  },
  consejo:{
    A:{t:'una obra pía que reconciliaría a la Casa con las parroquias más díscolas.', e:{A:+3,P:+1}},
    S:{t:'una reorganización de las guarniciones que ahorra dinero y mejora la instrucción.', e:{S:+3,te:+.3}},
    B:{t:'una emisión de bonos con un tipo de interés que nadie esperaba conseguir.', e:{B:+3,te:+.4}},
    L:{t:'un proyecto de reforma judicial que ordena veinte años de leyes contradictorias.', e:{L:+3,pr:-1}},
    P:{t:'una campaña de cercanía: visitas, fotografías y alguna lágrima bien administrada.', e:{P:+3,af:+2}}
  },
  metedura:{
    A:'bendijo, en nombre de la Casa, una procesión que acabó en reyerta con la parroquia vecina.',
    S:'ordenó unas maniobras en pleno mercado de ganado y ha tenido que pedir disculpas a un alcalde y a cuarenta vacas.',
    B:'garantizó a un acreedor extranjero un pago que el Tesoro no puede hacer.',
    L:'firmó un dictamen que contradice la Constitución en tres artículos y la lógica en cuatro.',
    P:'confundió una nota «para conocimiento» con otra «para publicación».'
  }
};

/* ═════════ SUCESOS ═════════ */
ev({ id:'corte_conjura', tit:'Se conspira en palacio', tipo:'cor', ic:'llave', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{cv} se ha reunido tres veces esta semana con gente con la que no debería. '+FL.conjura[c.k]+' Nadie ha dicho una palabra contra {rey}, y es lo que más inquieta.',
  ops:(E,c)=>{
    const k=c.k;
    return [
      { t:'Destituirle sin contemplaciones y nombrar a otro.', v:k, e:{es:+2}, x:'Se le comunica el cese por la mañana, con una carta cortés y una escolta que no lo es. En palacio se respira mejor; fuera, se murmura.', fx:E=>{ CT.cambiar(E,k,{}); } },
      { t:'Comprar su lealtad con honores y una pensión generosa.', v:k, e:{cx:-.4}, x:'{cv} recibe una condecoración, un sueldo mayor y una larga explicación sobre «los malentendidos». Las reuniones se acaban de golpe.', fx:E=>{ CT.comprar(E,k); } },
      { t:'Dejar hacer… y vigilar de cerca.', v:k, e:{},
        az:[{ p:.40, e:{[k]:-4,pr:+4,es:+3,pt:-1}, x:'La conjura estalla: filtraciones, un manifiesto con doce firmas respetables y media Corte pidiendo cabezas.',
              fx:E=>{ if(k==='S' && U.chance(E,.22)) E.ev.cola.push({k:'crisis',tipo:'golpe',causa:'la conjura '+CT.del(E,k),pri:9}); amb(E,k,-6); } }],
        x:'Los informes llegan a diario. Por ahora todo es conversación y, en palacio, la conversación también es un arma.' }
    ];
  } });

ev({ id:'corte_escandalo', tit:'Un escándalo en la Corte', tipo:'cor', ic:'sobre', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{cv} da que hablar: '+FL.escandalo[c.k]+' En palacio ya lo comentan; la prensa, todavía no.',
  ops:(E,c)=>{
    const k=c.k;
    return [
      { t:'Taparlo con discreción.', v:k, e:{cx:-.3}, az:[{p:.30,e:{es:+5,pr:+2},x:'Se filtra igualmente, ahora con el añadido de «encubrimiento».'}],
        x:'Un sobre, un traslado y un silencio: el asunto no sale de palacio.', fx:E=>{ lea(E,k,+6); } },
      { t:'Sacrificarle: cese inmediato y comunicado oficial.', v:k, e:{es:+2}, x:'Se acepta su dimisión «por motivos personales». Nadie lo cree y todos lo agradecen.', fx:E=>{ CT.cambiar(E,k,{}); } },
      { t:'Mirar hacia otro lado.', v:null, e:{es:+6,L:-1}, x:'La Corona no ha visto nada. El escándalo, sí la ha visto a ella.', fx:E=>{ lea(E,k,-3); amb(E,k,+3); } }
    ];
  } });

ev({ id:'corte_pretension', tit:'Una petición delicada', tipo:'cor', ic:'medalla', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{cv} ha pedido audiencia para «un asunto delicado»: '+FL.pretension[c.k]+' Insiste en que lo pide «por el bien de la Corona», lo que suele querer decir lo contrario.',
  ops:(E,c)=>{
    const k=c.k;
    return [
      { t:'Concederlo: honores y un sueldo mayor.', v:k, e:{cx:-.25}, x:'La ceremonia es larga y el agradecimiento, más.', fx:E=>{ CT.honrar(E,k); } },
      { t:'Negarlo con buenas palabras.', v:k, e:{}, x:'Se va con una sonrisa que no le llega a los ojos.', fx:E=>{ lea(E,k,-8); amb(E,k,+5); } },
      { t:'Ofrecerle algo más pequeño: una condecoración y un título honorífico.', v:k, e:{cx:-.08},
        az:[{p:.55,e:{},x:'Acepta con una reverencia. Los honores pequeños, bien dados, valen más que los grandes mal pedidos.',fx:E=>{ lea(E,k,+7); amb(E,k,-3); }},
            {p:.45,e:{},x:'Lo toma como una afrenta. «Una limosna», dice, aunque sólo lo dice a media Corte.',fx:E=>{ lea(E,k,-10); amb(E,k,+6); }}],
        x:'Se prepara un decreto breve, con muchas fórmulas de cortesía.' }
    ];
  } });

ev({ id:'corte_consejo', tit:'Un consejo valioso', tipo:'cor', ic:'libro', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{cv} presenta ante {sup} un memorial escrito de su puño: '+FL.consejo[c.k].t+' «Es una oportunidad», dice. «Si me lo permite, la aprovecharía antes de que lo haga otro.»',
  ops:(E,c)=>{
    const k=c.k, v=CT.dato(E,k), cap=v?v.cap:50, f=FL.consejo[k];
    const p=cl(.5+(cap-60)/100,.45,.85);
    return [
      { t:'Seguir su consejo.', v:k, e:{cx:-.1},
        az:[{p, e:f.e, x:'Sale tan bien como prometía. {cn} lo recordará, con modestia, en sus memorias.', fx:E=>{ lea(E,k,+3); }},
            {p:1-p, e:{pt:-1,es:+1}, x:'Sale mal, aunque no tan mal como podía. «Una buena idea con mala suerte», dice {cn}.', fx:E=>{ lea(E,k,-1); }}],
        x:'Se firman los decretos esa misma tarde.' },
      { t:'Agradecérselo y guardar el memorial en un cajón.', v:k, e:{}, x:'El memorial se archiva con todos los honores y ninguna consecuencia.', fx:E=>{ amb(E,k,+2); } }
    ];
  } });

ev({ id:'corte_metedura', tit:'Un error de bulto', tipo:'cor', ic:'tormenta', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{cv} ha cometido un error de bulto: '+FL.metedura[c.k]+' En palacio, todos esperan a ver quién carga con ello.',
  ops:(E,c)=>{
    const k=c.k;
    return [
      { t:'Asumir la culpa en nombre de la Corona.', v:k, e:{pt:-1,es:+1}, x:'El comunicado habla de «un malentendido de la Corona». {cn} no olvidará el favor.', fx:E=>{ lea(E,k,+5); } },
      { t:'Dejarle caer: cesarle y nombrar a otro.', v:k, e:{es:+1}, x:'Los periódicos lo dan por cesado antes de que lo sepa él.', fx:E=>{ CT.cambiar(E,k,{}); } },
      { t:'Corregirlo discretamente.', v:k, e:{cx:-.15}, az:[{p:.35,e:{es:+3,pr:+1},x:'La rectificación llega tarde y se nota.'}], x:'Se corrige el entuerto con cartas, favores y una cena larga.' }
    ];
  } });

ev({ id:'corte_rivalidad', tit:'Pugna en palacio', tipo:'cor', ic:'ley', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'{cv} y {cv2} se disputan el oído de {sup}. Cada uno asegura que el otro «no entiende de qué va esto»; los dos tienen parte de razón, y esa es la parte difícil.',
  ops:(E,c)=>{
    const a=c.k, b=c.k2;
    const lado=(g,p)=>({ t:'Dar la razón '+(g===a?'{ca}':'{ca2}')+'.', v:g, e:{[g]:+2,[p]:-2},
      x:'El fallo se comunica por escrito, con todas las cortesías. El que pierde las lee tres veces.', fx:E=>{ lea(E,g,+8); lea(E,p,-10); amb(E,p,+4); } });
    return [
      lado(a,b), lado(b,a),
      { t:'Obligarles a hacer las paces en público.', v:null, e:{},
        az:[{p:.5,e:{P:+1},x:'Se estrechan la mano ante la prensa; luego, cada uno se limpia la suya.',fx:E=>{ lea(E,a,+4); lea(E,b,+4); }},
            {p:.5,e:{es:+1},x:'La reconciliación acaba peor que el pleito: los dos salen más enfadados.',fx:E=>{ amb(E,a,+3); amb(E,b,+3); lea(E,a,-3); lea(E,b,-3); }}],
        x:'Se les cita juntos en el salón de espejos, que no es el sitio más prudente.' }
    ];
  } });

ev({ id:'corte_memorias', tit:'Memorias de un cesado', tipo:'cor', ic:'pluma', forzado:true, fase:'reinando', cd:0,
  txt:(E,c)=>'Se anuncia para la primavera la publicación de las memorias de {xn}, que fue {xa} {xr} de palacio: «Treinta años a la sombra del trono». '+(CT.rencor(E,c.exn)>=55?'Quienes han leído las galeradas dicen que no deja títere con cabeza.':'Se dice que no hay en ellas nada que no se supiera, pero que está contado con mucho gusto.'),
  ops:(E,c)=>{
    const r=CT.rencor(E,c.exn), pub=cl(r/100,.15,.8);
    return [
      { t:'Comprar el manuscrito.', v:'B', e:{cx:-.5},
        az:[{p:.7,e:{},x:'El manuscrito cambia de manos por una cifra que el autor llamará «un justo reconocimiento» y quedará en un cajón.',fx:E=>{ CT.quitaEx(E,c.exn); }},
            {p:.3,e:{es:+4},x:'Alguien ya había hecho copias. El libro sale igual, con un prólogo sobre «los intentos de censura».',fx:E=>{ CT.quitaEx(E,c.exn); }}],
        x:'Un abogado, un maletín y una conversación sobre «lo que el país no necesita».' },
      { t:'Dejar que se publique.', v:'P', e:{},
        az:[{p:pub,e:{es:+5,P:-2},x:'El libro se agota en una semana. Hay capítulos que se citan de memoria en el Parlamento.',fx:E=>{ CT.quitaEx(E,c.exn); }},
            {p:1-pub,e:{},x:'Se vende poco y se lee menos. Unas memorias son más peligrosas en la imaginación que en la imprenta.',fx:E=>{ CT.quitaEx(E,c.exn); }}],
        x:'La Corona no comenta: lo que no se desmiente, se diluye.' },
      { t:'Encargar una réplica a otro autor.', v:'L', e:{cx:-.2,pr:+1},
        az:[{p:.5,e:{},x:'La réplica es más aburrida que las memorias, así que nadie sale perjudicado.',fx:E=>{ CT.quitaEx(E,c.exn); }},
            {p:.5,e:{es:+3},x:'La polémica dobla las ventas de las memorias.',fx:E=>{ CT.quitaEx(E,c.exn); }}],
        x:'Se contrata a un académico con buena pluma y mala memoria.' }
    ];
  } });

/* ═════════ AUDIENCIAS CON LA CORTE ═════════ */
acc({ id:'corte_honrar', cat:'casa', ic:'medalla', aud:1, cd:2, a:[1815,2026],
  nom:'Honrar a un cortesano',
  d:'Una condecoración, una pensión, una cena en palacio. La lealtad se compra y se conserva; no es barata, pero sale más cara perderla.',
  cond:E=>E.fase==='reinando' ? true : 'Sólo se honra desde el trono.',
  opciones:E=>K.map(k=>{
    const v=CT.dato(E,k);
    return { k, t:U.cap(CT.completo(E,k))+' · talento '+CT.palTalento(v.cap).toLowerCase()+' · '+CT.palLealtad(v.lea).toLowerCase(), e:{cx:-.15},
      x:S.Eventos.tpl(E,'Una cena para doce, un collar para él y un discurso sobre «los servicios prestados». {cn} sale de palacio más ligero de espíritu y más pesado de joyas.',{extra:CT.tokens(E,k)}),
      fx:E=>{ CT.honrar(E,k); } };
  }) });

acc({ id:'corte_nombrar', cat:'casa', ic:'pluma', aud:1, cd:0, a:[1815,2026],
  vis:E=>!!(E.cte && E.cte.sel && E.fase==='reinando'),
  nom:E=>{ const k=E.cte&&E.cte.sel; return k ? 'Relevar '+CT.a(E,k) : 'Relevar a un cortesano'; },
  d:E=>{ const k=E.cte&&E.cte.sel; if(!k) return ''; const v=CT.dato(E,k);
    return 'Cesar a '+CT.nombre(E,k)+' (talento «'+CT.palTalento(v.cap).toLowerCase()+'», lealtad «'+CT.palLealtad(v.lea).toLowerCase()+'») y nombrar a uno de tres candidatos. Un cese deja sombras; un relevo, lealtades nuevas.'; },
  cond:E=>(E.cte&&E.cte.sel) ? true : 'Elige a quién relevar desde la pestaña de la Corte.',
  opciones:E=>{
    const k=E.cte&&E.cte.sel; if(!k) return [];
    return CT.candidatos(E,k).map(c=>({ k:c.tag,
      t:c.nom+': '+c.v.pila+' '+c.v.n+', '+CT.edad(E,c.v)+' años · talento '+CT.palTalento(c.v.cap).toLowerCase()+' · '+CT.palLealtad(c.v.lea).toLowerCase()+(c.v.amb>=68?' · ambicioso':''),
      e: c.tag==='par' ? {[k]:+3} : {},
      x:c.d, fx:E=>{ CT.relevar(E,k,c); } }));
  } });
})();
