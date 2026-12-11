/* CASA REAL, S. A. — la Empresa de la Restauración: la conjura descubierta, la campaña militar y el plebiscito de la república */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const ev=D.ev;
const EM=()=>S.Empresa;
const T=E=>D.EP.tam(E.anio);
const EXI={fase:'exilio'};

/* ═════════ la policía descubre la conjura ═════════ */
ev({ id:'exilio_descubierta', tit:'La policía descubre la conjura', tipo:'exi', ic:'llave', ...EXI, forzado:true, pri:7,
  txt:E=>'Un oficial detenido en la frontera ha hablado —o lo han hecho hablar— y la policía de la república tiene ya una lista con nombres, fechas y un pagador. «{periodico}» publicará mañana una parte. {vS} cree que aún hay tiempo. {vB} cree que es hora de quemar papeles. {vL} recuerda que la mejor defensa es que no haya delito.',
  ops:(E)=>[
    {t:'Negarlo todo: «una calumnia de la república».', v:'A', e:{},
     az:[{p:.5,e:{},x:'Sin pruebas, la república no puede ir más lejos. La red aguanta, aunque ya nadie duerme tranquilo.'},
         {p:.5,e:{ex:{apoyo:-6,memoria:-3}},fx:E=>{ const m=EM().asegurar(E); m.co=m.co*.4; },x:'Esa misma noche aparece la segunda lista, con firmas. La red queda en cenizas y el nombre de la Casa, en los periódicos.'}]},
    {t:'Sacrificar a los oficiales señalados y salvar el resto de la red.', v:'B', e:{ex:{apoyo:-2}},
     fx:E=>{ const m=EM().asegurar(E); m.co=m.co*.6; },
     x:'Cinco oficiales «piden el retiro» en una semana, y dos desaparecen del escalafón sin que nadie pregunte. La Casa, siempre, «no sabía nada».'},
    {t:'Adelantar el golpe: es ahora o nunca.', v:'S', e:{cx:-EM().COSTE_GOLPE},
     cond:E=>EM().razonGolpe(E) || (E.casa.caja<EM().COSTE_GOLPE*T(E)?'La caja de la Casa no alcanza.':true),
     fx:E=>EM().golpe(E,.8)}
  ]});

/* ═════════ la campaña militar: cada año hay que decidir ═════════ */
function estadoFrente(p){
  return p<25?'se ha hundido en el centro y pide refuerzos a gritos' : p<45?'resiste a duras penas' : p<65?'se mantiene con trabajo' : p<85?'avanza hacia la capital' : 'está a las puertas de la capital';
}
const camp = E=> E.ex && E.ex.emp && E.ex.emp.camp;
ev({ id:'exilio_campana', tit:E=>{ const c=camp(E); if(!c) return 'La campaña'; return c.prog>=100?'La capital está al alcance' : c.prog<=0?'El frente se ha roto' : 'Año '+c.anios+' de la campaña'; },
  tipo:'exi', ic:'espada', ...EXI, forzado:true, pri:9, vista:'campana',
  txt:E=>{
    const c=camp(E); if(!c) return '';
    const m=E.ex.emp;
    if(c.prog>=100) return 'La Legión ha roto el último frente y las torres de la capital se ven desde el campamento. Los ministros de la república han huido o negocian su rendición, y una columna pide permiso para entrar con la bandera de la Casa. {vS} no recuerda haber estado nunca tan seguro. {vL} recuerda que ahora empieza lo difícil.';
    if(c.prog<=0) return 'Esta mañana el frente se ha roto: la Legión se desbanda, el campamento arde y los oficiales piden una orden que ya no hay. {vS} se niega a hablar. {vB} cuenta, con voz muy baja, lo que queda en la caja.';
    return 'Año '+c.anios+' de la campaña. El frente '+estadoFrente(c.prog)+'. La Legión (fuerza '+Math.round(m.ej)+') acampa lejos de casa y '+(c.sinPaga?'lleva meses sin cobrar: se vende todo menos la bandera. ':'recibe su paga con puntualidad de milagro. ')+'{vS} pide más hombres. {vB} recuerda que en la caja de la Casa quedan '+U.M(E.casa.caja)+'. {vL} susurra la palabra «armisticio», que nadie quiere oír.';
  },
  ops:E=>{
    const c=camp(E); if(!c) return [];
    const m=E.ex.emp, t0=T(E);
    if(c.prog>=100) return [{t:'Entrar en la capital y recobrar la corona.', v:'S', fx:E=>EM().victoria(E)}];
    if(c.prog<=0) return [{t:'Cruzar la frontera, contar los muertos y empezar de nuevo.', v:'B', fx:E=>EM().derrota(E)}];
    return [
      {t:'Reforzar el frente ('+U.M(EM().REFUERZO*t0)+'): más hombres y más munición.', v:'S',
       cond:E=>E.casa.caja>=EM().REFUERZO*T(E)-1e-9 ? true : 'La caja de la Casa no alcanza.',
       fx:E=>EM().refuerzo(E)},
      {t:'Mantener las posiciones y esperar a que cambie el viento.', v:'B', e:{}, x:'El frente aguanta un año más. Los soldados escriben a casa; los generales, a la Casa.'},
      {t:c.prog>=EM().ARMISTICIO?'Pedir un armisticio desde la fuerza: volver con garantías.':'Pedir un armisticio: salir de la guerra con lo que se pueda.', v:'L', fx:E=>EM().armisticio(E)},
      {t:'Ordenar la retirada y salvar lo que quede de la Legión.', v:'P', fx:E=>EM().retirada(E)}
    ];
  }});

/* ═════════ la república convoca un plebiscito ═════════ */
ev({ id:'exilio_consulta', tit:'La república pregunta al país', tipo:'exi', ic:'urna', ...EXI, a:[1850,2026], w:.9, cd:20,
  cond:E=>{ const m=E.ex&&E.ex.emp; return !!(m && m.pa>=22 && E.ex.rep<48 && E.ex.anios>=4 && E.anio>=(m.noRef||0) && !m.camp); },
  txt:E=>'La república, acorralada por las huelgas y los escándalos, anuncia un plebiscito sobre la forma de Estado. El partido monárquico (fuerza '+Math.round(E.ex.emp.pa)+') pide a la Casa que se pronuncie: «Ésta es la hora». {vP} calcula el voto casa por casa. {vB} calcula lo que cuesta. {vA} calcula lo que cuesta no ir.',
  ops:E=>{
    const t0=T(E), ps=b=>Math.round(EM().pVoto(E,b)*100);
    return [
      {t:'Campaña a fondo ('+U.M(EM().CAMPS.fondo.t*t0)+'): mítines, prensa y dinero. Probabilidad de ganar ≈'+ps(EM().CAMPS.fondo.b)+' %.', v:'S', e:{cx:-EM().CAMPS.fondo.t},
       cond:E=>E.casa.caja>=EM().CAMPS.fondo.t*T(E)-1e-9 ? true : 'La caja de la Casa no alcanza.',
       fx:E=>EM().votar(E,EM().CAMPS.fondo.b)},
      {t:'Campaña modesta ('+U.M(EM().CAMPS.modesta.t*t0)+'). Probabilidad de ganar ≈'+ps(EM().CAMPS.modesta.b)+' %.', v:'B', e:{cx:-EM().CAMPS.modesta.t},
       cond:E=>E.casa.caja>=EM().CAMPS.modesta.t*T(E)-1e-9 ? true : 'La caja de la Casa no alcanza.',
       fx:E=>EM().votar(E,EM().CAMPS.modesta.b)},
      {t:'Dejar que el partido haga la campaña solo. Probabilidad de ganar ≈'+ps(0)+' %.', v:'P', e:{},
       fx:E=>EM().votar(E,0)}
    ];
  }});

/* ═════════ la junta general de accionistas ═════════ */
ev({ id:'exilio_junta', tit:'Junta general de accionistas', tipo:'exi', ic:'bolsa', ...EXI, w:.9, cd:8,
  cond:E=>{ const m=E.ex&&E.ex.emp; return !!(m && m.acc>=3 && !m.camp && E.ex.anios>=3); },
  txt:E=>{
    const m=E.ex.emp, y=E.anio, t0=T(E);
    const sala = y<1880 ? 'la trastienda de una casa de banca' : y<1960 ? 'un salón alquilado en el hotel más discreto de la ciudad' : 'una sala de juntas de alquiler, con conexión para los accionistas minoritarios';
    return 'Los tenedores de títulos de la Empresa se reúnen en '+sala+'. La Casa les debe '+U.M(m.acc*t0)+' y quieren saber una sola cosa: cuándo se vuelve. {vB} lee la memoria del ejercicio sin levantar la vista. Alguien pregunta, en voz alta, por qué no se vendieron los títulos a la república, que ofrecía un buen precio.';
  },
  ops:E=>{
    const t0=T(E);
    return [
      {t:'Pagar un dividendo simbólico ('+U.M(t0)+'): rescatar títulos con dinero de la caja.', v:'B', e:{cx:-1, ex:{apoyo:+3}},
       cond:E=>E.casa.caja>=T(E)-1e-9 ? true : 'La caja de la Casa no alcanza.',
       fx:E=>{ const m=EM().asegurar(E), a0=m.acc; m.acc=Math.max(0,m.acc-1.3); return {delta:[{k:'acc',t:'Deuda con los accionistas',txt:'−'+U.M((a0-m.acc)*T(E)),bien:true}]}; },
       x:'Los accionistas aplauden, el banquero anota el gasto en rojo y la deuda baja un poco. En el exilio, la puntualidad es una forma de lealtad.'},
      {t:'Prometerles cargos, concesiones y contratos del futuro reinado.', v:'S', e:{ex:{apoyo:+4}, emp:{pa:+5}},
       fx:E=>{ const m=EM().asegurar(E), a0=m.acc; m.acc=Math.min(EM().TOPE_ACC, m.acc+1.5); return {delta:[{k:'acc',t:'Deuda con los accionistas',txt:'+'+U.M((m.acc-a0)*T(E)),bien:false}]}; },
       x:'En una sola tarde se reparten los ministerios, las aduanas y la mitad de la lista civil de un reinado que no ha empezado. Todos salen de muy buen humor. Todos.'},
      {t:'Pedirles paciencia y no prometer nada.', v:'P', e:{},
       az:[{p:.6,e:{},x:'La junta se resigna entre protestas. «Paciencia» es la palabra que más se oye en el exilio.'},
           {p:.4,e:{ex:{apoyo:-4,memoria:-2}},x:'Un accionista abandona la sala dando un portazo y cuenta la junta, con todo detalle, a los periódicos. «La Casa no tiene plan», titula uno.'}]}
    ];
  }});
})();
