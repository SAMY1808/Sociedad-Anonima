/* CASA REAL, S. A. — la nobleza: audiencias de mercedes, venta de honores, sucesos de las grandes casas y títulos de cortesía en el destierro */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, NB=S.Nobleza;
const ev=D.ev, acc=D.acc;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const T=E=>D.EP.tam(E.anio);
const r1=x=>Math.round(x*10)/10;
const fmt=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
const sec=k=>D.EP.SOC[k].nom;
const casa=(E,id)=>NB.casa(E,id);
const lea=(E,id,d)=>{ const c=casa(E,id); if(c) c.lea=cl(c.lea+d,3,98); };
const amb=(E,id,d)=>{ const c=casa(E,id); if(c) c.amb=cl(c.amb+d,3,98); };
const honor=(E,d)=>{ const N=NB.asegura(E); N.honor=cl(N.honor+d,0,100); };

/* ═════════ LAS AUDIENCIAS ═════════ */
acc({ id:'nob_merced', cat:'casa', ic:'medalla', aud:1, cd:1, a:[1815,2026],
  vis:E=>E.fase==='reinando' && !!E.nob,
  nom:'Conceder un título',
  d:E=>{ const N=NB.asegura(E);
    return 'La Corona es la fuente de los honores y hoy hay tres personas que esperan una merced. Cada título da gratitud a su socio y una casa con tierras y clientela que, si está contenta, sostiene a la Corona; pero devalúa los demás. '+
      'El honor de los títulos está «'+NB.palHonor(N.honor).toLowerCase()+'» ('+Math.round(N.honor)+' de 100) y se repone despacio.'; },
  cond:E=>NB.sinReparos(E)||true,
  opciones:E=>NB.candidatos(E).map((cd,i)=>{
    const R=NB.RANGOS[cd.rg], f=cd.sx==='F', rn=f?R.f:R.n, gr=NB.gratitud(E,cd.rg);
    return { k:'c'+i, e:{[cd.sec]:gr},
      t:'Premiar a '+cd.pila+' '+cd.ap+(cd.mer.indexOf('cuya')===0?', ':', que ')+cd.mer+', con el título de '+rn+' de '+cd.lugar+(cd.vac?' (se rehabilita un título extinguido)':'')+'. ▲ '+sec(cd.sec)+' · honor −'+fmt(NB.costeHonor(E,cd.rg,!!cd.vac)),
      x:'El decreto se firma por la mañana y se publica por la tarde: '+(f?'la ':'el ')+rn+' de '+cd.lugar+' estrena título, escudo y gratitud. Las viejas casas han contado los blasones: uno más.',
      fx:E=>{ NB.conceder(E,cd,{}); } };
  }) });

acc({ id:'nob_vender', cat:'fin', ic:'moneda', aud:1, cd:1, a:[1815,2026], rg:[0,3],
  vis:E=>E.fase==='reinando' && !!E.nob,
  nom:'Vender un título',
  d:E=>{ const sat=NB.saturacion(E), n=Math.round((1-sat)/.09);
    return 'En palacio se dice «dotación» y en la plaza, «venta»: un comprador rico paga el título y la Corona recibe una suma que no pasa por el Parlamento. Los nuevos nobles son menos de fiar, las casas antiguas lo ven con asco y el honor de los títulos baja más que si los regalaras. Si la prensa se entera, hay escándalo.'+
      (sat<.95?' El mercado está saturado: en los últimos diez años se vendieron '+(n===1?'un título':n+' títulos')+' y los precios están al '+Math.round(sat*100)+' % de lo normal.':''); },
  cond:E=>NB.sinReparos(E)||true,
  opciones:E=>[0,1,2,3].map(rg=>{
    const R=NB.RANGOS[rg], p=NB.precio(E,rg), pEsc=.14+.05*rg+(E.reg>=2?.1:0);
    return { k:'v'+rg, e:{cx:+p},
      t:'Vender un título de '+R.n+': entran '+U.M(p*T(E))+' en la caja de la Casa. ▼ honor −'+fmt(NB.costeHonor(E,rg,false,true)),
      az:[{p:pEsc, e:{es:+4+rg,L:-1,P:-1}, x:'Alguien lo cuenta en un periódico con una lista de precios. «Tarifas de la gracia real», titula.'}],
      x:'El comprador firma un cheque y recibe a cambio un pergamino con el sello grande. En la lista oficial figurará como «mérito extraordinario en la agricultura, el comercio y las artes».',
      fx:E=>{ NB.vender(E,rg); } };
  }) });

acc({ id:'nob_retirar', cat:'gob', ic:'candado', aud:1, cd:0, a:[1815,2026], rg:[0,2],
  vis:E=>!!(E.nob && E.nob.sel && casa(E,E.nob.sel) && E.fase==='reinando'),
  nom:E=>{ const c=E.nob&&casa(E,E.nob.sel); return c ? 'Retirar el título '+NB.cargo(c).del : 'Retirar un título'; },
  d:E=>{ const c=E.nob&&casa(E,E.nob.sel); if(!c) return ''; const g=NB.cargo(c);
    return 'Firmar el decreto que priva '+g.al+' ('+g.jefe+') de su título: sus tierras vuelven a la Corona y el resto de la nobleza toma nota. '+
      'Es una medida de un poder absoluto: mientras reine el régimen nadie puede impedirlo, pero nadie olvida que pudo hacerse.'; },
  cond:E=>{ const c=E.nob&&casa(E,E.nob.sel); if(!c) return 'Elige una casa desde la pestaña de la Nobleza.';
    if(c.lea>=50 && c.amb<70) return 'Sólo se retira el título a quien da motivos: esta casa es '+NB.palLealtad(c.lea).toLowerCase()+'.';
    return true; },
  e:E=>{ const c=E.nob&&casa(E,E.nob.sel); if(!c) return {}; return {es:3+c.rg, [c.sec]:-(2+c.rg*.7), pat:{tierras:NB.tierras(c)}}; },
  fx:E=>{ const c=E.nob&&casa(E,E.nob.sel); if(!c) return ''; const g=NB.cargo(c); NB.retirar(E,c.id);
    return 'El decreto sale en la Gaceta con dos líneas y un sello. Los administradores de la Casa llegan a '+c.lugar+' en tres días; la familia '+c.ap+', a la oposición, en dos.'; } });

/* ═════════ EN EL DESTIERRO: LOS TÍTULOS DE CORTESÍA ═════════ */
acc({ id:'emp_cortesia', fase:'exilio', cat:'emp', ic:'medalla', aud:1, cd:1, a:[1815,2026],
  nom:'Vender títulos de cortesía',
  d:E=>'Un pretendiente no puede reinar, pero sí «honrar»: los títulos de cortesía no valen nada ante un tribunal y sí mucho en un salón de la diáspora. Entra dinero hoy y, si la Casa vuelve, todos esos «marqueses de Ninguna Parte» reclamarán que sus pergaminos se vuelvan de verdad.'+((E.nob&&E.nob.dest)?' Ya hay '+E.nob.dest+' en circulación.':''),
  opciones:E=>[[0,.05],[2,.11],[3,.19]].map(([rg,p])=>({
    k:'t'+rg, e:{cx:+p, ex:{apoyo:+.5}},
    t:'Vender un título de cortesía de '+NB.RANGOS[rg].n+': entran '+U.M(p*T(E))+'.',
    az:[{p:.12+.03*rg, e:{es:+3,ex:{apoyo:-3}}, x:'Un periodista de la república compra uno por correspondencia y lo publica con foto. «Condes por cuarenta duros», titula.'}],
    x:'El pergamino sale con el escudo de la Casa, una frase en latín que nadie ha traducido y una firma que parece auténtica. El comprador lo enmarca para su salón.',
    fx:E=>{ const N=NB.asegura(E); N.dest++; (N.destl=N.destl||[]).push(rg); }
  })) });

/* ═════════ SUCESOS ═════════ */
ev({ id:'nob_extincion', tit:'Se extingue una casa', tipo:'nob', ic:'escudo', forzado:true, fase:'reinando', cd:0,
  txt:'Muere {njefe}, {nt}, sin hijos ni sobrinos que reclamen el título, y la casa {nap} se extingue después de {nanios} años en el Almanaque del reino. Su palacio, sus tierras y sus pleitos se quedan sin dueño. {vL} recuerda que, en derecho, los bienes sin heredero vuelven a la Corona; {vA}, que el título es otra cosa: un honor que se hereda, no que se confisca.',
  ops:(E,c)=>{
    const v=NB.vacante(E,c.k);
    if(!v) return [{ t:'Dar el asunto por cerrado.', v:null, e:{}, x:'El expediente se archiva.' }];
    const tie=NB.tierras(v), sf=NB.socioFlojo(E), gr=NB.gratitud(E,v.rg), ch=NB.costeHonor(E,v.rg,true), venta=NB.costeHonor(E,v.rg,true,true), p=NB.precio(E,v.rg);
    const ops=[
      { t:'Incorporar sus tierras al patrimonio de la Casa y dejar el título vacante. ▲ honor +2,0', v:'L', e:{pat:{tierras:+tie}},
        x:'Los administradores levantan inventario: un palacio sin goteras, cuarenta cuadros de antepasados y un monte con más pleitos que árboles. El título queda en el Almanaque como «vacante» y podrá concederse de nuevo, con el prestigio de lo antiguo.',
        fx:E=>{ NB.revertir(E,c.k); } },
      { t:'Rehabilitar el título de inmediato para un servidor leal. ▲ '+sec(sf)+' · honor −'+fmt(ch), v:sf, e:{[sf]:+gr},
        x:'Se firma el decreto a la semana del funeral, con el pésame y el nombramiento en la misma página. El nuevo titular tarda poco en aprender el nombre de los antepasados que no son suyos.',
        fx:E=>{ NB.rehabilitar(E,c.k,sf,{}); } }
    ];
    if(p!=null) ops.push({ t:'Venderlo al mejor postor: entran '+U.M(p*T(E))+'. ▼ honor −'+fmt(venta), v:'B', e:{cx:+p,es:+2},
        dis:E.reg>=4?'En una monarquía ceremonial no se venden títulos.':null,
        x:'La subasta es discreta y la lista de invitados, impecable. El comprador exige que el título conserve la antigüedad: «Con el apellido me basta; el palacio me lo pago yo».',
        fx:E=>{ NB.rehabilitar(E,c.k,'B',{orig:'compra'}); } });
    return ops;
  } });

ev({ id:'nob_peticion', tit:'Un título más alto', tipo:'nob', ic:'medalla', forzado:true, fase:'reinando', cd:0,
  txt:'{Nt}, {njefe}, pide audiencia. Su casa lleva {nanios} años en el Almanaque, cuenta con tierras, clientela y un árbol genealógico bien podado, y cree que ha llegado la hora de pasar de {nrg} a {nrgSig}: «un pequeño paso para la Corona y un gran escalón para mis nietos».',
  ops:(E,c)=>{
    const cc=casa(E,c.k); if(!cc) return [{ t:'Dar el asunto por cerrado.', v:null, e:{}, x:'El expediente se archiva.' }];
    const rg=Math.min(4,cc.rg+1), ch=NB.costeHonor(E,rg)*.8, gr=NB.gratitud(E,rg)*.6;
    return [
      { t:'Concederlo: ascenderle. ▲ '+sec(cc.sec)+' · honor −'+fmt(ch), v:cc.sec, e:{[cc.sec]:+r1(gr)},
        x:'{Nt} sale de palacio con un decreto bajo el brazo y la expresión de quien siempre supo que se lo merecía. En los salones se discute si es un ascenso o un precedente.',
        fx:E=>{ NB.ascender(E,c.k); } },
      { t:'Negarlo con buenas palabras.', v:'L', e:{},
        x:'Se va con una reverencia perfecta y una sonrisa que dura hasta el rellano de la escalera.',
        fx:E=>{ lea(E,c.k,-7); amb(E,c.k,+6); } },
      { t:'Ofrecerle una gran cruz y un puesto honorífico en palacio, a cambio.', v:'A', e:{cx:-.06},
        az:[{p:.55,e:{},x:'Acepta con una reverencia. Los honores pequeños, bien dados, valen más que los grandes mal pedidos.',fx:E=>{ lea(E,c.k,+6); amb(E,c.k,-3); }},
            {p:.45,e:{},x:'Lo toma como una afrenta: «Una limosna con cinta». No lo dice más que a media Corte.',fx:E=>{ lea(E,c.k,-8); amb(E,c.k,+5); }}],
        x:'Se prepara un decreto breve, con muchas fórmulas de cortesía.' }
    ];
  } });

ev({ id:'nob_pleito', tit:'Un pleito entre casas', tipo:'nob', ic:'ley', forzado:true, fase:'reinando', cd:0,
  txt:'{Nt} y {nt2} llevan tres generaciones disputándose un monte, una acequia y la precedencia en las procesiones. El pleito ha llegado por fin a palacio, con una frase que se repite en las dos antesalas: «Que decida el soberano». {vL} advierte que cualquier fallo hará un enemigo.',
  ops:(E,c)=>[
    { t:'Dar la razón {ntAl}.', v:'L', e:{L:+1},
      x:'El fallo se lee en voz alta, con las dos partes en pie. {Nt} saluda con una inclinación; {nt2}, con la mandíbula.',
      fx:E=>{ lea(E,c.k,+8); lea(E,c.k2,-9); amb(E,c.k2,+4); } },
    { t:'Dar la razón {ntAl2}.', v:'L', e:{L:+1},
      x:'El fallo se lee en voz alta, con las dos partes en pie. {Nt2} saluda con una inclinación; {nt}, con la mandíbula.',
      fx:E=>{ lea(E,c.k2,+8); lea(E,c.k,-9); amb(E,c.k,+4); } },
    { t:'Compensar a ambos y nombrar una comisión mixta.', v:'B', e:{cx:-.15},
      az:[{p:.6,e:{},x:'La comisión se reúne cuatro años seguidos. Los dos están descontentos, pero se hablan: el equilibrio de los acuerdos bien hechos.',fx:E=>{ lea(E,c.k,+2); lea(E,c.k2,+2); }},
          {p:.4,e:{es:+1},x:'La comisión dura una tarde. El acta termina en el suelo y las dos casas, en el juzgado.',fx:E=>{ lea(E,c.k,-3); lea(E,c.k2,-3); amb(E,c.k,+2); amb(E,c.k2,+2); }}],
      x:'Se corta el monte por la mitad con un cuchillo de papel.' },
    { t:'Remitirlo a los tribunales ordinarios.', v:'L', e:{L:+2,A:-1},
      x:'Los jueces tardarán lo suyo. Mientras tanto, los abogados de las dos casas desayunan juntos en el mismo café.',
      fx:E=>{ lea(E,c.k,-2); lea(E,c.k2,-2); } }
  ] });

ev({ id:'nob_fronda', tit:'Los grandes se conjuran', tipo:'nob', ic:'llave', forzado:true, fase:'reinando', cd:0,
  txt:'{Nt} y {nt2} se han reunido en una finca de {nlug} «para una cacería». No han cazado nada. {vS} ha oído hablar de un memorial de agravios, de un «consejo de familia» y de una lista de nombres que no aparece en ningún almanaque. Los grandes están descontentos y, lo que es peor, están de acuerdo.',
  ops:(E,c)=>[
    { t:'Recibirlos y negociar: honores, un lugar en la corte y una reforma de los privilegios. ▼ honor −3,0', v:'A', e:{es:+1,L:-1},
      x:'La audiencia dura cuatro horas y acaba con un brindis. Los conjurados salen con cintas nuevas y la promesa de que todo se hará «con la debida calma».',
      fx:E=>{ NB.apaciguar(E,casa(E,c.k),+11); NB.apaciguar(E,casa(E,c.k2),+11); honor(E,-3); } },
    { t:'Mostrar firmeza: el ejército vigila sus fincas y la prensa recibe la noticia.', v:'S', e:{S:+2,pr:+2,es:+2},
      az:[{p:.30+(E.reg<=1?.06:0), e:{pr:+4,es:+3}, x:'La firmeza se toma por provocación. Dos regimientos reciben órdenes contradictorias y la conjura pasa de la cacería a la sedición.',
           fx:E=>{ if(E.reg<=2) E.ev.cola.push({k:'crisis',tipo:'golpe',causa:'la liga de los grandes',pri:9}); lea(E,c.k,-6); lea(E,c.k2,-6); }}],
      x:'Los conjurados leen los periódicos con la ceja enarcada. Nadie dispara ni tiene intención de hacerlo, pero la finca queda más vigilada que el palacio.',
      fx:E=>{ amb(E,c.k,-3); amb(E,c.k2,-3); } },
    { t:'Dividirlos: comprar a uno y humillar al otro.', v:'B', e:{cx:-.3},
      x:'Uno recibe una pensión y un puesto; el otro, la noticia de que su pleito de herencia se resuelve contra él. La conjura se disuelve con una discusión sobre quién pagó la cacería.',
      fx:E=>{ lea(E,c.k,+14); lea(E,c.k2,-10); amb(E,c.k2,+6); } }
  ] });

ev({ id:'nob_inflacion', tit:'Más barones que ovejas', tipo:'nob', ic:'sobre', forzado:true, fase:'reinando', cd:0,
  txt:'Un periódico ha contado los títulos concedidos en los últimos años y los ha comparado con el censo de ganado. «Hay más barones que ovejas», titula. Las viejas casas lo comentan con la ceja enarcada; los recién llegados, con la cabeza gacha. {vL} propone suspender las concesiones; {vB}, subir los precios.',
  ops:(E,c)=>[
    { t:'Declarar una veda: ni un título nuevo durante diez años. ▲ honor +6,0', v:'L', e:{L:+1,A:+1},
      x:'El decreto se publica con una frase solemne: «La gracia real no es moneda». Los nobles de nuevo cuño miran de reojo a los de siempre, que se dejan mirar.',
      fx:E=>{ const N=NB.asegura(E); N.veda=E.anio+10; honor(E,+6); N.casas.forEach(x=>{ x.lea=cl(x.lea+(x.orig==='antigua'?4:-3),3,98); }); } },
    { t:'Fundar una Diputación de la Nobleza que depure los títulos dudosos. ▲ honor +4,0', v:'A', e:{cx:-.2,es:-1},
      x:'La Diputación se reúne en un salón con retratos y descubre, con sorpresa, que cuatro títulos tienen documentos de segunda mano. Nadie se da por aludido.',
      fx:E=>{ honor(E,+4); } },
    { t:'Ignorarlo: los títulos se conceden porque se pueden conceder.', v:'B', e:{es:+2,A:-1},
      x:'El periódico sigue contando. Las ovejas, por el momento, no protestan.',
      fx:E=>{ honor(E,-1); } }
  ] });

ev({ id:'nob_homenaje', tit:'Una cacería en {nlug}', tipo:'nob', ic:'corona', forzado:true, fase:'reinando', cd:0,
  txt:'{Nt} ofrece en su finca de {nlug} tres días de cacería en honor de la Corona. Habrá faisanes, brindis y un baile en el que se hablará de política con más ahínco que de música. {vB} calcula lo que cuesta el viaje; {vA}, lo que cuesta no ir.',
  ops:(E,c)=>{
    const ops=[
      { t:'Asistir con toda la Corte.', v:'A', e:{cx:-.12,pt:+1,P:+1}, x:'Se cazan tres faisanes y se firman nueve favores. Al volver, el carruaje de la Casa trae más cartas que plumas.',
        fx:E=>{ lea(E,c.k,+7); amb(E,c.k,-3); } },
      { t:'Excusarse con un telegrama cordial.', v:'B', e:{}, x:'El telegrama llega a tiempo y la excusa, un poco menos. {Nt} lo lee en voz alta y no lo repite en privado.',
        fx:E=>{ lea(E,c.k,-3); } }
    ];
    if(E.casa.her) ops.push({ t:'Enviar al heredero en nombre de la Casa.', v:'L', e:{L:+1}, x:'El heredero cumple, sin brillo ni desastre, y vuelve con una opinión formada sobre el vino de {nlug}.',
        fx:E=>{ lea(E,c.k,+3); } });
    return ops;
  } });

ev({ id:'nob_infante', tit:'Un título para {S.n}', tipo:'nob', ic:'escudo', forzado:true, fase:'reinando', cd:0,
  txt:'{S.El} tiene {S.edad} años y, según la tradición, ha llegado el momento de decidir qué será: un título, una renta y una casa propia, o la vida de simple príncipe. {vB} calcula lo que cuesta la primera opción; {vP}, lo que cuesta la segunda.',
  ops:(E,c)=>{
    const p=E.casa.p[c.suj], T0=T(E);
    return [
      { t:'Un ducado con casa y dote: «un infante no se queda sin corte».', v:'A', e:{cx:-.5,af:+1,P:+1},
        dis:E.casa.caja<.5*T0?'La caja de la Casa no alcanza.':null,
        x:'Se crea el ducado con un decreto, un palacio y una renta que la Casa pagará hasta que alguien decida que es demasiado.',
        fx:E=>{ NB.titularInfante(E,c.suj,4); } },
      { t:'Un título menor con una renta modesta.', v:'B', e:{cx:-.15},
        x:'Un condado con un nombre bonito y una renta que no llega a fin de mes. El agraciado lo agradece, con una mueca.',
        fx:E=>{ NB.titularInfante(E,c.suj,2); } },
      { t:'Que se gane el apellido: sin título ni renta.', v:'P', e:{P:+1,es:+1},
        x:'La Plaza aprueba la austeridad. La familia, menos.',
        fx:E=>{ if(p) p.sinTit=true; } }
    ];
  } });

ev({ id:'nob_destierro', tit:'Los títulos del destierro', tipo:'nob', ic:'maleta', forzado:true, fase:'reinando', cd:0,
  txt:'Ahora que la Corona ha vuelto, {ndest} personas se presentan en palacio con un pergamino sellado en el destierro. «Marqués de Ninguna Parte», «conde de Lo Que Fue»: títulos de cortesía que la Casa otorgó, o vendió, cuando no tenía otra cosa que ofrecer. Todos piden lo mismo: que ahora sean de verdad.',
  ops:(E,c)=>{
    const N=NB.asegura(E), n=N.dest||0, m=Math.ceil(n/2);
    return [
      { t:'Reconocerlos todos: la palabra de la Casa vale lo mismo en el destierro que en palacio. ▼ honor', v:'A', e:{A:+1,L:-1},
        x:'La Gaceta publica una lista larga y los almanaques tienen que rehacer una página. Los nuevos nobles tienen la lealtad del que no se esperaba tanto.',
        fx:E=>{ NB.reconocerDestierro(E,1); } },
      { t:'Reconocer sólo a la mitad: los que pagaron más. ▼ honor', v:'B', e:{es:+1},
        x:'Se reconocen '+m+' títulos y se «estudian» los demás. Los excluidos prefieren decir que los estudian a decir que los han engañado.',
        fx:E=>{ NB.reconocerDestierro(E,.5); } },
      { t:'Desconocerlos: lo que se hizo en el destierro se queda en el destierro.', v:'L', e:{es:+2,B:-1},
        x:'Los pergaminos se devuelven con un oficio y una disculpa de tres líneas. Los marqueses de Ninguna Parte vuelven a ser, de nuevo, de ninguna parte.',
        fx:E=>{ NB.reconocerDestierro(E,0); } }
    ];
  } });

})();
