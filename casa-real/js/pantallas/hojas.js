/* CASA REAL, S. A. — hojas emergentes: asuntos, pruebas del siglo, crisis, resultados, informe del año, acciones y bodas */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S, UI=C.UI, h=UI.h;
const P = (UI.P = UI.P || {});
const F=S.Familia, AC=S.Acciones;

const TIPOS={dom:'Asunto de la Corona',cor:'La Corte',gab:'El Consejo',nob:'La nobleza',her:'Las armas de la Casa',fam:'La familia',pat:'El patrimonio',pol:'La política',est:'El Estado',ext:'El exterior',exi:'El exilio',rev:'Prueba del siglo',guerra:'Prueba del siglo',golpe:'Prueba del siglo',quiebra:'Prueba del siglo',plebiscito:'Prueba del siglo',sanitaria:'Prueba del siglo',crisis:'Crisis de régimen'};

/* ── un asunto pendiente (evento, prueba del siglo o crisis de régimen) ── */
P.evento = function(E,pend){
  const esCrisis=!!pend.crisis, esPrueba=!!pend.prueba;
  const etiqueta = esCrisis ? 'Crisis de régimen' : (TIPOS[pend.tipo]||'Asunto');
  const cab=h('div.cab'+(esCrisis||esPrueba?'.crisis':''),
    h('div.ico',UI.ic(pend.ic||'corona',24)),
    h('div.sp',h('small',etiqueta+' · '+pend.anio),h('h2',pend.tit)),
    h('button.btn.ghost.sm',{onclick:()=>C.App.minimizar(),title:'Consultar la situación antes de decidir'},UI.ic('mapa',16),'Consultar'));
  const nodos=[cab];
  const cuerpo=h('div.card.papel',h('div.txt',UI.parrafos(pend.txt)));
  if(pend.info) cuerpo.appendChild(h('div.info',pend.info));
  nodos.push(cuerpo);
  if(pend.vista==='hemiciclo' && P.vistaHemiciclo){ const vh=P.vistaHemiciclo(E); if(vh) nodos.push(vh); }
  if(pend.vista==='campana' && P.vistaCampana){ const vc=P.vistaCampana(E); if(vc) nodos.push(vc); }
  if(esPrueba){
    const def=D.EVID[pend.id], f=S.Crisis.fuerza(E,def,null), a=S.Crisis.amenaza(E,def,null);
    nodos.push(h('div.card',
      h('div.row',h('span.sc.muted','Tu fuerza'),h('b.tn.sp',{style:{textAlign:'right'}},Math.round(f)),h('span.sc.muted',{style:{marginLeft:'14px'}},'Amenaza'),h('b.tn',Math.round(a))),
      h('div.meter',{style:{marginTop:'6px'}},h('i',{style:{width:Math.min(100,f)+'%',background:f>=a?'var(--bien)':'var(--mal)'}}),h('u',{style:{left:Math.min(100,a)+'%'}}))));
  }
  const ops=h('div');
  pend.ops.forEach((o,i)=>{
    const b=h('button.op'+(o.oro?'.oro':''),{disabled:!!o.dis,onclick:()=>C.App.decidir(i)},
      o.v?UI.sigilo(o.v,32):h('span.sigil',{style:{color:'var(--tenue)',width:'32px',height:'32px'}},UI.ic('corona',16)),
      h('div.t',
        h('span.q',o.t),
        o.oro?h('div.chips',{style:{marginTop:'5px'}},h('span.tag.oro','Acción de oro')):null,
        o.fin?h('div.chips',{style:{marginTop:'5px'}},h('span.tag.claret','Pone fin a la partida')):null,
        (o.p!=null)?h('div.prob',h('div.meter',h('i',{style:{width:Math.round(o.p*100)+'%',background:o.p>=.6?'var(--bien)':o.p>=.35?'var(--oro)':'var(--mal)'}})),h('b',o.pcat||'')):null,
        (o.chips&&o.chips.length)?UI.chips(o.chips):null,
        o.dis?h('span.why',o.dis):null));
    ops.appendChild(b);
  });
  nodos.push(ops);
  return h('div',nodos);
};

/* ── resultado de una decisión ── */
P.resultado = function(E,res){
  const esCrisis=!!res.crisis, cae=!!res.cae;
  let titulo=null, cls='';
  if(res.prueba){ titulo = res.ok==null ? 'La suerte está echada' : (res.ok ? 'Prueba superada' : 'Prueba no superada'); cls=res.ok==null?'':(res.ok?'bien':'mal'); }
  if(esCrisis){ titulo = cae ? 'Cae la Corona' : 'La Corona resiste'; cls=cae?'mal':'bien'; }
  const el=h('div.fade-in',
    h('div.cab'+(esCrisis||res.prueba?'.crisis':''),h('div.ico',UI.ic(res.ic||'corona',24)),h('div.sp',h('small','Resultado'),h('h2',res.tit))),
    titulo?h('div.fin-t.'+cls,titulo):null,
    res.elegida?h('div.info',res.elegida):null,
    res.x?h('div.card.papel',h('div.txt',UI.parrafos(res.x))):null,
    res.ref?h('div.card',h('div.big.oro',{style:{textAlign:'center'}},U.fmt(res.ref.pct,1)+' %'),h('div.muted.ui',{style:{textAlign:'center'}},res.ref.ok?'a favor de la Monarquía':'a favor de la Monarquía: no basta')):null,
    UI.delta(res.delta),
    h('button.btn.blk',{style:{marginTop:'14px'},onclick:()=>C.App.continuar()},cae?'Hacia el exilio':'Continuar',UI.ic('flecha',18)));
  return el;
};

/* ── resultado de una acción (audiencia) ── */
P.resultadoAccion = function(E,res){
  return h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic(res.ic||'corona',24)),h('div.sp',h('small','Audiencia'),h('h2',res.tit))),
    res.elegida?h('div.info',res.elegida):null,
    res.x?h('div.card.papel',h('div.txt',UI.parrafos(res.x))):null,
    res.ref?h('div.card',h('div.big.oro',{style:{textAlign:'center'}},U.fmt(res.ref.pct,1)+' %'),h('div.muted.ui',{style:{textAlign:'center'}},res.ref.ok?'a favor de la Corona':'a favor de la Corona: no basta')):null,
    UI.delta(res.delta),
    h('button.btn.blk',{style:{marginTop:'14px'},onclick:()=>C.App.continuar()},'Aceptar'));
};

/* ── el informe del año que termina ── */
P.informe = function(E,inf,alCerrar){
  const T=D.EP.tam(inf.a);
  const dCot=inf.cot1-inf.cot0;
  const el=h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic('reloj',24)),h('div.sp',h('small','Cierre del año'),h('h2','Balance de '+inf.a)),
      h('div',{style:{textAlign:'right'}},h('div.big',{style:{color:UI.colCot(inf.cot1),fontSize:'1.7rem'}},Math.round(inf.cot1)),h('span.chip.'+(dCot>=0?'bien':'mal'),UI.sgn(dCot,1)+' cot.'))));
  if(inf.fase==='reinando'){
    const filas=h('div.card',h('h3','Los cinco socios'));
    K5.forEach(k=>{
      const a=inf.pil0[k], b=inf.pil1[k], d=b-a, so=D.EP.SOC[k], tg=inf.tgt&&inf.tgt[k];
      filas.appendChild(h('div.barr',UI.sigilo(k,22),h('span',{style:{width:'62px'}},so.nom),UI.meter(b,{color:'var(--'+k+')',req:D.EP.req(inf.a)[K5.indexOf(k)],tgt:tg}),h('b',Math.round(b)),h('b.'+UI.clase(d),{style:{width:'38px',fontSize:'.8rem'}},Math.abs(d)>=.5?UI.sgn(d,0):'·')));
    });
    filas.appendChild(h('div.muted.ui',{style:{fontSize:'.76rem',marginTop:'4px'}},'│ línea continua: lo que exige la época · punteada: hacia dónde tiende'));
    el.appendChild(filas);
    if(inf.golpes && inf.golpes.length){
      const g={}; inf.golpes.forEach(x=>{ const k=x.et||'Suceso'; (g[k]=g[k]||[]).push(x); });
      el.appendChild(h('div.card',h('h3','Qué movió a los socios'),Object.keys(g).slice(0,7).map(et=>h('div.kv',h('span',et),h('span.chips',g[et].map(x=>h('span.chip.'+(x.v>0?'bien':'mal'),UI.sigiloMini(x.k),UI.sgn(x.v,0))))))));
    }
    el.appendChild(h('div.card',h('h3','Las cuentas'),
      h('div.kv',h('span','Hacienda del Estado'),h('b.'+UI.clase(inf.bal),(inf.bal<0?'−':'+')+U.M(Math.abs(inf.bal)))),
      h('div.kv',h('span','Tesoro / Deuda'),h('b',U.M(inf.te1)+' / '+U.M(inf.de1))),
      h('div.kv',h('span','Caja de la Casa'),h('b.'+UI.clase(inf.caja1-inf.caja0),U.M(inf.caja1))),
      h('div.kv',h('span','Lista civil y rentas'),h('b',U.M(inf.lista)+' + '+U.M(inf.rend))),
      h('div.kv',h('span','Gastos de la Casa'),h('b.mal','−'+U.M(inf.gasto))),
      (inf.mant>=.05*T)?h('div.kv',h('span','Obras, mecenazgo y parentela pobre'),h('b.mal','−'+U.M(inf.mant))):null));
  } else {
    el.appendChild(h('div.card',h('h3','El año en el exilio'),h('div.kv',h('span','Caja de la Casa'),h('b.'+UI.clase(inf.caja1-inf.caja0),U.M(inf.caja1))),h('div.kv',h('span','Ayuda de los leales y rentas'),h('b',U.M(inf.lista)+' + '+U.M(inf.rend))),h('div.kv',h('span','Gastos de la Casa'),h('b.mal','−'+U.M(inf.gasto))),h('div.kv',h('span','Patrimonio neto'),h('b',U.M(inf.neto1)))));
  }
  if(inf.fam && inf.fam.length) el.appendChild(h('div.card',h('h3','En la familia'),inf.fam.slice(0,8).map(f=>h('div',{style:{padding:'3px 0',fontSize:'.95rem'}},f.x))));
  el.appendChild(h('button.btn.blk',{style:{marginTop:'6px'},onclick:()=>{ UI.cerrarHoja(); if(alCerrar) alCerrar(); }},'Abrir '+(inf.a+1),UI.ic('flecha',18)));
  return el;
};
const K5=['A','S','B','L','P'];

/* ── una acción de audiencia (con o sin opciones) ── */
P.accion = function(E,a){
  const el=h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic(a.ic,24)),h('div.sp',h('small','Audiencia · '+a.aud+(a.aud>1?' audiencias':' audiencia')),h('h2',a.nom))),
    h('div.card.papel',h('div.txt',h('p',a.d))));
  if(a.costoTxt) el.appendChild(h('div.row.wrap',{style:{marginBottom:'8px'}},h('span.tag.oro','Cuesta '+a.costoTxt)));
  if(a.chips && a.chips.length) el.appendChild(h('div',{style:{marginBottom:'8px'}},UI.chips(a.chips)));
  if(a.dis) el.appendChild(h('div.card.claret',a.dis));
  if(a.conOpciones){
    AC.opciones(E,a.id).forEach(o=>{
      el.appendChild(h('button.op',{disabled:!!(o.dis||a.dis),onclick:()=>{ UI.cerrarHoja(); C.App.hacerAccion(a.id,o.k); }},
        h('div.t',h('span.q',o.t),(o.chips&&o.chips.length)?UI.chips(o.chips):null,o.dis?h('span.why',o.dis):null)));
    });
  } else {
    el.appendChild(h('button.btn.blk',{disabled:!!a.dis,onclick:()=>{ UI.cerrarHoja(); C.App.hacerAccion(a.id); }},'Conceder la audiencia'));
  }
  el.appendChild(h('button.btn.ghost.blk',{style:{marginTop:'8px'},onclick:()=>UI.cerrarHoja()},'Cancelar'));
  return el;
};

/* ── mercado de matrimonios ── */
P.mercado = function(E,pid){
  const p=F.P(E,pid), m=AC.mercadoDe(E,pid);
  const el=h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic('anillo',24)),h('div.sp',h('small','Alianzas · 1 audiencia'),h('h2','Buscar cónyuge para '+p.n))),
    h('div.info','Las bodas de la Casa son tratados: una novia o un novio traen aliados, dote, sangre nueva… y a veces un mal escondido en la familia. Los parientes de la propia Casa no traen aliados, pero se sabe todo de ellos y la Casa cierra filas.'));
  if(m && m.lista.some(c=>c.rama)) el.appendChild(h('div.info','Los de las ramas hermanas son de la Casa, pero viven en otra corte: casarse con ellos estrecha el pacto de familia, y uno de los dos se muda a la corte del otro (las princesas siguen al marido, salvo si no pueden irse).'));
  if(!m||!m.lista.length) el.appendChild(h('div.card','No hay candidatos este año.'));
  (m?m.lista:[]).forEach((c,ix)=>{
    const q=c.p, edad=E.anio-q.nac;
    const pads=[F.P(E,q.pa),F.P(E,q.ma)].filter(Boolean).map(x=>F.nombreCompleto(E,x));
    const nombreCasa = c.intra ? U.cap(c.vinculo)+' de '+p.n+(c.rama?' · rama de '+c.reino:'')+(pads.length?' · '+(q.sx==='F'?'hija':'hijo')+' de '+pads.join(' y '):'') : c.casa ? 'Casa de '+c.casa.n : (c.clase||'Nobleza del reino');
    const avisos=[];
    if(c.rama){
      avisos.push(['bien','Estrecha el pacto de familia con '+c.reino]);
      avisos.push(c.sentido==='va' ? ['neu',(p.sx==='F'?'Ella':'Él')+' se muda a la corte de '+c.reino+' y deja la línea de sucesión mientras la rama reine'] : ['neu',(q.sx==='F'?'Ella':'Él')+' viene a vivir a palacio']);
      if(c.par>=.06 && E.anio>=1914) avisos.push(['mal',E.anio>=1950?'La Plaza lo criticará':'Algunos murmurarán']);
    } else if(c.intra){ avisos.push(['bien','La Casa cierra filas']); avisos.push(['neu','Sin alianza: el patrimonio se queda en casa']); if(E.anio>=1914) avisos.push(['mal',E.anio>=1950?'La Plaza lo criticará':'Algunos murmurarán']); }
    if(c.par>=.12) avisos.push(['mal','Parentesco muy cercano']); else if(c.par>=.06) avisos.push(['mal','Primos: sangre repetida']); else if(c.par>=.02) avisos.push(['neu','Parentesco lejano']);
    if(c.reconcilia) avisos.unshift(['bien','Une las dos ramas de la Casa']);
    const inf=S.Sangre?S.Sangre.informe(E,c):null; if(inf) avisos.push([inf.bien===true?'bien':inf.bien===false?'mal':'neu',inf.t]);
    if(c.rumor && !(inf&&!inf.nulo)) avisos.push(['mal','Rumores de enfermedad en su familia']);
    const dsp=S.Sangre?S.Sangre.dispensa(E,c):null; if(dsp) avisos.push(['neu','Dispensa de Roma ('+U.M(dsp.coste*D.EP.tam(E.anio))+')']);
    if(c.par>=.06 && S.Sangre){ const ef=S.Sangre.efectoHijos(c.par); avisos.push(['mal','Hijos: salud −'+ef.salud+' · mortalidad infantil +'+ef.mortalidad+' %']); }
    if(c.conv && E.reg<3) avisos.push(['mal','Otra religión: el Altar protestará']);
    if(c.local && /plebey/.test(c.clase||'')) avisos.push([E.anio<1900?'mal':'bien',E.anio<1900?'Boda plebeya: escándalo en la corte':'Boda plebeya: la Plaza lo celebra']);
    const rasgos=(q.ras||[]).map(r=>(D.RASGOS[r]||{nom:r}).nom);
    el.appendChild(h('div.cand',
      h('div.row.top',{style:{gap:'10px'}},UI.retrato({...q,id:ix+50,mue:null},46,{edad}),
        h('div.sp',h('b.ui',{style:{fontFamily:'var(--disp)',fontSize:'1.05rem'}},q.n+' · '+edad+' años'),
          h('div.row',{style:c.rama?{gap:'6px',marginTop:'2px',alignItems:'flex-start'}:{gap:'6px',marginTop:'2px'}},c.casa?UI.escudoDe(c.casa.n,16):(c.rama?h('span',{style:{display:'inline-flex',marginTop:'3px',color:'var(--oro)'}},UI.ic('corona',15)):null),h('span.muted.ui',nombreCasa)),
          h('div.rasgos',rasgos.map(r=>h('span.rasgo',r)))),
        h('div',{style:{textAlign:'right'}},h('div.sc.muted','Alianza'),h('b.big',{style:{fontSize:'1.3rem'}},c.intra?'—':c.ali))),
      h('div.row.wrap',{style:{gap:'6px',margin:'8px 0'}},
        h('span.chip.'+(c.dote>=.8?'bien':'neu'),UI.ic('moneda',13),'Dote '+(c.dote>0?U.M(c.dote*D.EP.tam(E.anio)):'—')),
        avisos.map(a=>h('span.chip.'+a[0],a[1]))),
      h('button.btn.blk.sm',{onclick:()=>{ UI.cerrarHoja(); C.App.casar(pid,ix); }},'Concertar esta boda')));
  });
  el.appendChild(h('button.btn.ghost.blk',{style:{marginTop:'10px'},onclick:()=>UI.cerrarHoja()},'Cerrar'));
  return el;
};

/* ── ayuda: cómo se juega ── */
P.ayuda = function(){
  const sec=(t,x)=>h('div.card',h('h3',t),h('div.txt',UI.parrafos(x)));
  return h('div.fade-in',
    h('div.cab',h('div.ico',UI.ic('info',24)),h('div.sp',h('small','Guía'),h('h2','Cómo se gobierna una Casa'))),
    sec('El objetivo','Es 1815. Tienes una corona, una familia y cinco socios. Tu trabajo es que la Casa llegue a 2026 con la Corona puesta… o, si cae, con la Casa viva. Cada turno es un año: despachas asuntos, concedes audiencias y cierras el año.'),
    sec('Los cinco socios','La Casa es una sociedad anónima. Sus socios son el Altar, la Espada, la Bolsa, la Ley y la Plaza. Su confianza va de 0 a 100. Cada época exige una forma distinta (la línea clara del radar): en 1815 mandan el Altar y la Espada; en 2026, la Plaza y la Ley. Si te quedas atrás, tu cotización baja y llegan las crisis.'),
    sec('Las pruebas del siglo','Hay fechas fijas (1820, 1830, 1848, 1914…) en que el mundo examina a las coronas. Se superan según la confianza de los socios y la amenaza del momento. Perder una prueba mortal puede acabar con tu reinado.'),
    sec('El trinquete del régimen','Puedes ceder poder: carta otorgada, monarquía constitucional, parlamentaria, ceremonial. Cada paso te protege de las revoluciones y te quita palancas, y no tiene vuelta atrás. Ir muy por delante de tu siglo enfurece a la reacción; ir por detrás alimenta a la calle.'),
    sec('La familia','La sangre importa. Cada persona tiene rasgos, salud y una educación. Las bodas traen aliados y a veces una enfermedad hereditaria que se agrava con la consanguinidad. Sin heredero se abre una disputa; sin sangre, la Casa se extingue.'),
    sec('La sucesión y la sangre','La ley de sucesión decide quién hereda: sólo varones (sálica), varones primero o el mayor (primogenitura). Reformarla puede dar el trono a tu hija, pero aparta a quien ya contaba con él: un hermano o un tío que, si no se resigna, tendrá partidarios y, a tu muerte, quizá armas. Puedes compensarlo, tratar con él, pedir a las Cortes que ratifiquen la reforma o desterrarlo; y si en la familia hay una boda que una las dos ramas, la disputa se cierra. La sangre también pesa: casarse con parientes trae dispensas, hijos más frágiles y rasgos de familia (la mandíbula); una junta médica permite ver los informes de cada candidato. Y puedes casar a los tuyos con parientes de la Casa (primos, sobrinas): no traen aliados ni gran dote y los hijos pagan la sangre repetida, pero la Casa cierra filas y de la familia se sabe todo. Todo está en Casa → Familia.'),
    sec('Las ramas de la Casa','Cuando nace un reino nuevo o una dinastía cae, las potencias buscan un príncipe y la Corte puede ofrecer a un infante: será rey allí y la Casa tendrá una rama hermana, con un pacto de familia que no caduca (ocupa un puesto de los dos posibles, pero no cuesta nada). Los de la rama no heredan la Corona mientras reinen en otra corte; si la línea principal se extinguiera, la Corona pasaría a ellos y no a una dinastía extraña. Si el trono de la rama tambalea, se puede ayudar con dinero o con tropas, y si cae los suyos vuelven a la Corte. Los príncipes y las princesas de la Casa pueden casarse con los de la rama (Buscar cónyuge → «rama de…»): estrecha el pacto de familia y uno de los dos se muda a la corte del otro; la princesa sigue al marido, salvo si es heredera, regente o madre con hijos, y el rey de la rama y su sucesor no dejan su trono. Todo está en Casa → Familia.'),
    sec('El Parlamento y el gobierno','Con la primera Carta nace una cámara; con el sufragio ampliado, un gobierno que responde ante ella. Cada cierto tiempo hay elecciones y, según cómo caigan los escaños, la Corona encarga el gobierno a la primera fuerza o a quien sume mayoría. Al frente del gobierno está una persona (presidente del Consejo, primer ministro, canciller…) con su carácter, su partido y su confianza en ti. Cada año tienes la audiencia semanal con él, y no gasta audiencias: ahí ejerces los tres derechos de la Corona según Bagehot, aconsejar, animar y advertir. Si pides demasiado a quien no te tiene confianza, te rechaza. El soberano que no escucha, se queda sin gobierno que le escuche.'),
    sec('El Plan de la Corona','Desde el tercer año de reinado la Junta general de socios te propone tres planes de cinco años: sanear la Hacienda, modernizar el ejército, preparar al heredero… Cada plan tiene una meta medible y una dificultad. Puedes darle impulsos con tus audiencias; al acabar, si se cumple hay premio y si no, castigo. Dos planes seguidos cumplidos dan la confianza de la Junta (una audiencia extra durante unos años). También puedes gobernar al día, sin plan.'),
    sec('Guerra y diplomacia','Una guerra es una campaña de varios años con un frente que avanza o retrocede según tu ejército, la Espada, la economía y la fuerza del rival. Puedes movilizar, poner al rey o a un príncipe al mando (gloria, pero también riesgo), pedir ayuda a tu protector y, cuando toque, negociar la paz. Los pactos de defensa con otras casas reinantes te dan aliados en la guerra, pero te obligan a acudir cuando te llaman.'),
    sec('La Corte','Cada socio tiene a su hombre en palacio, con talento, lealtad y ambición. Uno capaz y leal empuja a su socio; uno mediocre lo frena; uno ambicioso y descontento acabará conspirando. En Casa → Corte puedes honrarlos (más lealtad, menos ambición) o relevarlos por otro candidato. Los cesados con rencor pueden publicar sus memorias.'),
    sec('El Consejo de Ministros','Cada cartera (Guerra, Hacienda, Justicia… y las que van naciendo con el siglo: Fomento, Instrucción, Trabajo, Sanidad, Cultura) tiene su ministro, con talento, lealtad, ambición y honradez. Uno capaz y leal mueve a su socio y a su sector a tu favor; uno venal da escándalos; uno ambicioso y descontento acaba conspirando. Con poder absoluto o con carta otorgada nombras y cesas; en la monarquía constitucional el presidente propone y tú firmas; en la parlamentaria sólo aconsejas en la audiencia semanal. En Reino → Consejo ves a los ministros y puedes relevarlos; con la audiencia «Presidir el Consejo» eliges una de las propuestas del año: tu elección y el talento de quien la propone deciden si sale bien.'),
    sec('La nobleza','En Casa → Nobleza están las grandes casas con título (barón, vizconde, conde, marqués, duque), con sus tierras, su clientela y una lealtad que sube o baja según las trates. Conceder un título da gratitud a su socio y una casa fiel, pero gasta el «honor de los títulos», que se repone despacio; venderlos da dinero y gasta aún más honor. Las casas se extinguen (sus tierras vuelven a la Corona), piden ascensos, pleitean entre sí y, si se juntan descontentas, se conjuran. A los infantes puedes darles un ducado. En el destierro se pueden vender títulos de cortesía para financiar el regreso, pero al volver los compradores querrán que sean de verdad.'),
    sec('Las armas de la Casa','Toca el escudo de la ficha de la Casa para abrir el Armorial: el blasón escrito, las alianzas que el escudo guarda, los aumentos de honor, la bandera, el estandarte, el sello y la moneda. El escudo cambia con la vida de la familia: una boda con una casa de peso puede cuartelarlo (si tú quieres), una nueva dinastía conserva las armas anteriores, una victoria ilustre añade un cantón y el exilio le quita la corona. Puedes reformarlo (estilo clásico, sobrio, barroco o moderno, o sólo el lema) y concederles un aumento de armas a las casas de la nobleza. Es, sobre todo, cuestión de gusto: los efectos son pequeños.'),
    sec('El exilio y la Empresa de la Restauración','Si cae la Corona, la partida no termina: la Casa pasa a ser una pretendiente. Con memoria, apoyo y dinero puede aprovechar las crisis de la república y volver. O ser olvidada. Y puede financiar su regreso como si fuese una sociedad anónima: capitalizar una Legión, una conjura de oficiales y un partido monárquico; emitir títulos entre los leales (hoy cobras, el día de la vuelta pagas); y por fin elegir cómo volver: un golpe, un referéndum o una expedición armada. Cada operación se juega con probabilidades que ves antes de decidir, y la república tiene más puntos débiles cuando está en crisis.'),
    sec('Memoria entre partidas','Los logros y el Panteón de dinastías se guardan en este dispositivo y sobreviven a cada partida. Los encuentras en Libro → Memoria.'),
    h('button.btn.blk',{onclick:()=>UI.cerrarHoja()},'Entendido'));
};
})();
