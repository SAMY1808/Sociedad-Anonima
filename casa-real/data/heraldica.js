/* CASA REAL, S. A. — la heráldica: reformar las armas, aumentos para la nobleza y los pequeños sucesos del escudo, la bandera y la moneda */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, HE=S.Heraldica, NB=S.Nobleza;
const ev=D.ev, acc=D.acc;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const casaAl=(E,id)=>E.casas.find(h=>h.id===id)||null;
const rel=(E,id,d)=>{ const h=casaAl(E,id); if(h) h.relacion=cl((h.relacion||0)+d,-100,100); };

/* ═════════ LAS AUDIENCIAS ═════════ */
const ESTILO = {
  clasico:{ e:{A:+1.5,S:+1,P:-1},
    t:'el escudo de siempre, con su corona, su manto y sus soportes. Gusta a los que mandan despacio.',
    x:'Los reyes de armas desempolvan los moldes del siglo anterior. El escudo vuelve a llevar manto, soportes y todas las cintas de sus mejores años; en la Plaza, alguien dice que parece un bizcocho.' },
  sobrio:{ e:{B:+1,P:+1},
    t:'líneas limpias, una corona sencilla y ningún adorno. Menos oro y más claridad.',
    x:'El escudo se estiliza: se quitan los soportes, se afina la corona y el lema se escribe en letras que se leen desde lejos. A los grabadores les ahorra horas; a los cortesanos, la mitad de la conversación.' },
  barroco:{ e:{A:+1.5,S:+1.5,P:-1.5,cx:-.05},
    t:'manto, soportes, collar y lema: todo el aparato. Cuesta un buen puñado de talleres.',
    x:'Se encargan mantos de armiño, soportes de bulto y un collar de la Orden que no cabe en ninguna vitrina. El escudo es ahora tan vistoso que la propia Corte lo encuentra un poco exagerado.' },
  moderno:{ e:{P:+2,L:+1,A:-1.5},
    t:'un rectángulo, dos colores y una figura. Se imprime hasta en un sello de goma.',
    x:'Los diseñadores simplifican: un cuadrilongo, una corona abierta o ninguna, y un lema que cabe en una línea. En los salones se murmura que «esto ya no es un escudo, es una marca».' }
};
acc({ id:'her_reforma', cat:'casa', ic:'escudo', aud:1, cd:8, a:[1815,2026],
  vis:E=>E.fase==='reinando',
  nom:'Reformar las armas de la Casa',
  d:E=>{ const A=HE.asegura(E), est=HE.ESTILOS[HE.estilo(E)];
    return 'El escudo de la Casa es la cara pública de la Corona, y cada época lo quiere a su manera. Hoy se pinta con el estilo «'+est.n.toLowerCase()+'» ('+HE.FORMAS[HE.forma(E)].toLowerCase()+'). Los reyes de armas pueden reformarlo —otro estilo, otra forma, otra corona— o, sin tocarlo, buscarle un lema nuevo. Cada cambio contenta a unos socios y desconcierta a otros.'+(A.ref?' La última reforma fue en '+A.ref+'.':''); },
  opciones:E=>{
    const cur=HE.estilo(E), out=[];
    Object.keys(HE.ESTILOS).filter(k=>k!==cur).forEach(k=>{ const o=ESTILO[k];
      out.push({ k:'e_'+k, e:o.e, t:'Adoptar el estilo '+HE.ESTILOS[k].n.toLowerCase()+': '+o.t, x:o.x, fx:E=>{ HE.reformar(E,k); } }); });
    const lema=HE.lemasDe(E)[0];
    out.push({ k:'lema', e:{pt:+.5},
      t:'Dejar el escudo como está y cambiar el lema por «'+lema+'».',
      x:'El lema nuevo se graba en la cinta y en los sellos. En palacio alguien comenta que «el anterior era más corto», y alguien más, que «el anterior era más verdad».',
      fx:E=>{ HE.reformar(E,null,lema); } });
    return out;
  } });

/* un aumento de armas para una casa titulada: la Corona añade una figura al escudo (un cantón) */
const SEC_CARGAS = { A:[5,11,1], S:[13,4,9], B:[12,16,17], L:[3,2,11], P:[2,17,14] };
const RAZON = {
  1:'una corona, por haber servido a la Casa en horas difíciles', 2:'una estrella, por sus luces en el servicio público', 3:'una flor de lis, por la gracia especial de la Corona',
  4:'un castillo, por la defensa de una plaza', 5:'una cruz, por su celo en la defensa de la fe', 9:'un león rampante, por su valor',
  11:'dos llaves cruzadas, por su servicio en la cámara del Rey', 12:'un ancla, por sus empresas en el mar', 13:'una espada, por sus servicios en campaña',
  14:'una encina, por su arraigo en la tierra', 16:'una nao, por sus expediciones de ultramar', 17:'una gavilla de espigas, por haber dado de comer a la comarca'
};
const sel=E=>E.nob&&E.nob.sel&&NB.casa(E,E.nob.sel);
acc({ id:'nob_aumento', cat:'casa', ic:'medalla', aud:1, cd:0, a:[1815,2026],
  vis:E=>E.fase==='reinando' && !!sel(E),
  nom:E=>{ const c=sel(E); return c ? 'Un aumento de armas '+NB.cargo(c).al : 'Un aumento de armas'; },
  d:E=>{ const c=sel(E); if(!c) return ''; const g=NB.cargo(c);
    return 'Un aumento es el honor más barato de la Corona: ni tierras ni dinero, sólo una figura nueva en el escudo de la casa, en el cantón de la derecha. Cuesta poco honor y dura toda la vida de la familia. Si se lo concedes '+g.al+' ('+g.jefe+'), lo llevará a sus retratos, a sus carruajes y a su lápida.'; },
  cond:E=>{ const c=sel(E); if(!c) return 'Elige una casa desde la pestaña de la Nobleza.'; if(c.aum) return 'Esa casa ya lleva un aumento en su escudo.'; return true; },
  opciones:E=>{ const c=sel(E); if(!c) return [];
    return SEC_CARGAS[c.sec].map(ix=>({ k:'a'+ix, e:{[c.sec]:+1.2},
      t:'Concederle '+RAZON[ix]+'. ▼ honor −0,4',
      x:'El rey de armas dibuja el cantón a mano, el pergamino sale con el sello pequeño y la casa lo enmarca esa misma tarde. En la siguiente cacería, el escudo nuevo ya cuelga del comedor.',
      fx:E=>{ NB.aumentar(E,c.id,ix); } })); } });

/* ═════════ SUCESOS ═════════ */
ev({ id:'her_cuartel', tit:'Un cuartel para {hcasa}', tipo:'her', ic:'escudo', forzado:true, fase:'reinando', cd:0,
  txt:'El rey de armas llega a palacio con un pergamino enrollado y la expresión de quien lleva todo el día esperando este momento: con la boda {S.del}, entra en la familia la Casa de {hcasa}, de {hreino}. La tradición permite —no obliga— a que las armas de la nueva alianza pasen a un cuartel del escudo de la Casa. «Un cuartel es una alianza que se ve desde lejos», dice. {vB} observa que un escudo demasiado cargado empieza a parecerse a un inventario.',
  ops:(E,c)=>[
    { t:'Cuartelar el escudo con las armas de {hcasa}: la alianza se ve a simple vista.', v:'A', e:{A:+1,pt:+1},
      x:'El escudo se parte o se cuartela en una semana. En los palacios de {hreino} se encarga un grabado con las armas nuevas y, en el nuestro, una vitrina para enseñarlo.',
      fx:E=>{ rel(E,c.k,+6); S.Heraldica.cuartelar(E,c.k,E.casa.p[c.suj]&&E.casa.p[c.suj].n); } },
    { t:'Conservar el escudo intacto: «las armas de la Casa no se tocan».', v:'S', e:{S:+1},
      x:'El rey de armas guarda el pergamino con la dignidad de quien lo ha enrollado muchas veces. En {hreino} la noticia se recibe con una cortesía fría: se esperaba un cuartel.',
      fx:E=>{ rel(E,c.k,-3); } }
  ] });

ev({ id:'her_pleito', tit:'Dos escudos casi iguales', tipo:'her', ic:'escudo', forzado:true, fase:'reinando', cd:0,
  txt:'Un heraldista ha comparado el escudo de la Casa de {hcasa}, que reina en {hreino}, con el nuestro y ha descubierto que, según se mire, son «hermanos» o «copias». La prensa lo ha descubierto también, y dos periódicos ya discuten cuál de los dos escudos es el original. {vL} aconseja prudencia; {vP} se lo está pasando muy bien.',
  ops:(E,c)=>[
    { t:'Protestar por la vía diplomática, con una nota larga y muchos adjetivos.', v:'L', e:{pt:+1},
      az:[{p:.45, e:{pt:+1}, x:'La Casa de {hcasa} pide disculpas por escrito y se compromete a «aclarar» su escudo. Los dos reyes de armas se escriben una carta cordial que nadie más leerá.', fx:E=>{ rel(E,c.k,+4); }},
          {p:.55, e:{es:+2}, x:'La nota se publica y la Casa de {hcasa} responde con otra, más larga. Durante tres semanas, la Gaceta tiene un asunto de familia mejor que la guerra.', fx:E=>{ rel(E,c.k,-8); }}],
      x:'La nota sale a la mañana siguiente, en un papel mejor que el escudo.' },
    { t:'Proponer una amistad: «las armas parecidas son prueba de un antepasado común».', v:'A', e:{cx:-.04},
      x:'La Casa de {hcasa} contesta con entusiasmo. Se descubre un antepasado común en 1411, con un acta de bautismo inventada por los dos reyes de armas, que se llevan perfectamente.',
      fx:E=>{ rel(E,c.k,+9); } },
    { t:'Ignorarlo: «un escudo es un escudo».', v:'B', e:{},
      x:'El asunto se enfría solo, como las sopas y los pleitos de familia.',
      fx:E=>{ rel(E,c.k,-1); } }
  ] });

ev({ id:'her_bandera', tit:'La bandera de la discordia', tipo:'her', ic:'bandera', forzado:true, fase:'reinando', cd:0,
  txt:'Un diputado ha subido a la tribuna con un trapo de tres colores y la frase «la nación no es de nadie». Otro ha respondido con el estandarte de la Casa y la frase contraria. La discusión dura cuatro sesiones y se acaba entendiendo, por fin, que la pregunta es seria: ¿la bandera del reino es la enseña de la Casa, o la de la nación? {vL} propone una comisión; {vP}, un plebiscito.',
  ops:(E,c)=>[
    { t:'Conservar la bandera de la Casa: «la Corona es la nación».', v:'A', e:{A:+2,S:+1,L:-1,P:-2},
      x:'La bandera sigue siendo la de siempre: los colores de las armas y, en el centro, el escudo. Las banderas tricolores se guardan en los cajones de los que las compraron.',
      fx:E=>{ S.Heraldica.fijaBandera(E,'real'); } },
    { t:'Adoptar una bandera nacional sin las armas de la Casa.', v:'P', e:{P:+3,L:+1,A:-2,S:-1},
      x:'La enseña del reino pasa a ser un tricolor limpio, sin corona ni escudo. En los cuarteles se saluda con la misma firmeza; en los palacios, con una pequeña mueca.',
      fx:E=>{ S.Heraldica.fijaBandera(E,'nacional'); } },
    { t:'Una bandera nacional con el escudo de la Casa en el centro: el trato de siempre.', v:'L', e:{L:+1,P:+1,A:-.5},
      x:'La comisión llega a un acuerdo que no gusta a nadie por entero y no ofende a nadie por completo: tres bandas y, en el medio, el escudo. A los dos bandos les falta un poco de lo que querían, que es lo que suele pasar cuando se acuerda algo.',
      fx:E=>{ S.Heraldica.fijaBandera(E,'mixta'); } }
  ] });

ev({ id:'her_moneda', tit:'Un cuño nuevo', tipo:'her', ic:'moneda', forzado:true, fase:'reinando', cd:0,
  txt:'El director de la Casa de la Moneda ha pedido audiencia con una caja de cuños y un dibujo. El cuño actual está gastado y las monedas empiezan a parecerse unas a otras con demasiada fidelidad. ¿Quién da la cara en la próxima emisión? {vB} calcula lo que costará grabarlos; {vA}, lo que cuesta no estar en ellos.',
  ops:(E,c)=>[
    { t:'El perfil del Rey, mirando a la izquierda: «para que se vea quién manda».', v:'A', e:{A:+1,P:-1,pt:+1},
      az:[{p:.2, e:{es:+2}, x:'El grabador, que tenía un día malo, le saca al perfil una nariz que no es la del Rey. La emisión se agota en una semana, entre coleccionistas y caricaturistas.'}],
      x:'La efigie sale a la primera: el perfil del Rey, con una corona de laurel y una frase en latín. En las tiendas se le llama «el duro del Rey» y en la Bolsa, «el duro».',
      fx:E=>{ S.Heraldica.fijaMoneda(E,'efigie'); } },
    { t:'Sólo el escudo de armas y la leyenda: sobrio, barato, sin sorpresas.', v:'B', e:{B:+1},
      x:'El escudo ocupa todo el reverso. No gusta ni disgusta: es el escudo. Los tesoreros agradecen que no haya mucho que grabar.',
      fx:E=>{ S.Heraldica.fijaMoneda(E,'escudo'); } },
    { t:'Una alegoría de la Patria: una mujer con espigas y un sol naciente.', v:'P', e:{P:+1.5,L:+1,A:-1},
      x:'La Patria con espigas gusta en las plazas y en las academias. En la Corte alguien comenta que a la Patria se le ha olvidado ponerse la corona.',
      fx:E=>{ S.Heraldica.fijaMoneda(E,'alegoria'); } }
  ] });

})();
