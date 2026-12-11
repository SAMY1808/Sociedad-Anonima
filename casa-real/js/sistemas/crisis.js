/* CASA REAL, S. A. — pruebas del siglo, crisis de régimen, caída de la Corona y referéndums */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const CR = (S.Crisis = {});
const SOC=['A','S','B','L','P'];
const REF_DELTA={P:+5,L:+3,A:-4,S:-4};

/* ── pruebas ── */
CR.fuerza = function(E,def,op){
  const v={...E.pil};
  if(op){
    SOC.forEach(k=>{ if(op.e && op.e[k]) v[k]=U.cl100(v[k]+op.e[k]); });
    if(op.reg) SOC.forEach(k=>{ if(REF_DELTA[k]) v[k]=U.cl100(v[k]+REF_DELTA[k]*op.reg); });
  }
  let f=0; for(const k in def.pesos) f+=def.pesos[k]*v[k];
  return f + (op&&op.bono||0) + CR.bonoPatron(E,def,op);
};
CR.bonoPatron = function(E,def,op){
  if(!op || !op.patron || !E.rei.patron) return 0;
  const rel=(E.pot[E.rei.patron]||{rel:30}).rel;
  return op.patron*(rel-30)/70;
};
/* cuánto de la mitigación del régimen sirve contra cada tipo de amenaza:
   un parlamento calma a la calle, pero no frena a un general ni paga una deuda ni gana una guerra */
CR.MITF = { rev:1, plebiscito:.95, parlamento:1, golpe:.6, quiebra:.4, guerra:.3, sanitaria:.5 };
CR.mitEf = function(E,tipo,reg){
  const f = CR.MITF[tipo]; return D.EP.REG[reg].mit * (f==null?.6:f);
};
CR.amenaza = function(E,def,op){
  const dif=D.DIFICULTAD[E.meta.dif], esc=D.ESC[E.meta.esc];
  const reg=Math.min(4,E.reg+(op&&op.reg||0));
  const mit=CR.mitEf(E,def.tipo,reg);
  let a = def.dif*(1-mit);
  if(def.tipo==='guerra') a*=esc.mod.guerra;
  return a + .25*Math.max(0,E.rei.pr-30) + dif.umbral;
};
CR.pPrueba = function(E,def,op){
  return U.logis((CR.fuerza(E,def,op) - CR.amenaza(E,def,op))/10);
};
CR.catProb = function(E,p){
  if(E.anio<1900){ return p>.8?'Muy probable':p>.6?'Probable':p>.4?'Dudoso':p>.2?'Improbable':'Desesperado'; }
  return Math.round(p*100)+' %';
};
CR.resolverPrueba = function(E,def,op,ctx){
  if(op.reg) for(let k=0;k<op.reg;k++) S.Regimen.reformar(E,def.tit);
  EV().aplicar(E,op.e,ctx,def.tit);
  /* entrar en una guerra: no se juega a una sola tirada, se abre una campaña */
  if(op.guerra && S.Guerra){
    const ix=Array.isArray(def.ops)?def.ops.indexOf(op):-1;
    const w=S.Guerra.declarar(E,Object.assign({},op.guerra,{defId:def.id,opIx:ix,bono0:op.bono||0}));
    E.ev.ultPrueba={id:def.id, ok:null, p:null};
    S.Cronica.anota(E,'prueba','Entras en la «'+(w?w.nom:EV().tpl(E,def.tit,ctx))+'».',3);
    return {ok:null, x:op.guerra.txt||'', p:null};
  }
  const p=CR.pPrueba(E,def,{...op,reg:0});
  const ok=U.r(E)<p;
  const b = ok ? op.ok : op.ko;
  let x='';
  if(b){ EV().aplicar(E,b.e,ctx,def.tit); if(b.x) x=EV().tpl(E,b.x,ctx); if(b.f) Object.assign(E.f,b.f); if(b.mod) S.Socios.mod(E,b.mod); if(b.fx) b.fx(E,ctx); }
  E.ev.ultPrueba={id:def.id, ok, p};
  if(!ok && def.letal){ E.ev.cola.push({k:'crisis', tipo:def.tipo, causa:def.tit, pri:10}); }
  if(ok) E.crisisInm=E.anio;
  S.Cronica.anota(E,'prueba',(ok?'Superas ':'No superas ')+'«'+EV().tpl(E,def.tit,ctx)+'».',ok?2:3);
  return {ok,x,p};
};
const EV = ()=> S.Eventos;

/* ── riesgo anual de crisis ── */
CR.HZ = { c0:80, k:.25, ahead:.05 };
/* cuánto va el régimen por delante de lo que su siglo aguanta (la reacción conspira) */
CR.adelanto = E=> Math.max(0, E.reg - D.EP.regIdeal(E.anio) - .45);
CR.hazard = function(E){
  const dif=D.DIFICULTAD[E.meta.dif];
  let h = Math.max(0,(CR.HZ.c0-E.cot)/CR.HZ.c0)*CR.HZ.k*dif.crisis;
  h += CR.HZ.ahead*CR.adelanto(E)*dif.crisis;
  if(E.rei.pr>75) h += .10*dif.crisis;
  if(E.crisisInm!=null && E.anio-E.crisisInm<4) h*=.25;
  if(E.reg>=3) h*=.65;
  if(E.f.respiro && E.anio-E.f.respiro<3) h*=.5;
  return Math.min(.5,h);
};
CR.tipoDominante = function(E){
  const b=S.Socios.brechas(E);
  const [gA,gS,gB,gL,gP]=b.g;
  const hi = E.reg>=3, ad=CR.adelanto(E);
  const w = hi
    ? {parlamento:gL*1.0+gB*.4, plebiscito:gP*1.4+gL*.6+(E.rei.es>25?E.rei.es*.4:0), golpe:gS*.6+ad*9}
    : {rev:gP*1.0+gA*.2+E.rei.pr*.15, golpe:gS*1.3+(E.rei.ac>70?8:0)+ad*10, quiebra:gB*1.2+(E.rei.de/Math.max(1,E.rei.ing))*3, parlamento:gL*(E.reg>=1?.9:.15)};
  const ks=Object.keys(w);
  return U.pesada(E,ks,k=>Math.max(.5,w[k]+.5));
};
CR.revisar = function(E){
  if(E.fase!=='reinando') return null;
  if(S.Reino.quiebra(E)){
    /* con un parlamento que vota los presupuestos, la quiebra se la lleva el gobierno y se discute la Corona */
    const t = E.reg>=2 ? 'parlamento' : 'quiebra';
    E.ev.cola.push({k:'crisis',tipo:t,causa:'la quiebra del Estado',pri:10,deuda:true}); return t;
  }
  if(U.chance(E,CR.hazard(E))){
    const t=CR.tipoDominante(E);
    const rea = t==='golpe' && CR.adelanto(E)>.3;
    E.ev.cola.push({k:'crisis',tipo:t,causa:rea?'un alzamiento reaccionario':CR.TIPOS[t].causa,pri:9,reaccion:rea});
    return t;
  }
  return null;
};

/* ── crisis de régimen ── */
CR.TIPOS = {
  rev:      {nom:'Revolución en las calles',     causa:'una revolución',          pesos:{S:.45,L:.15,P:.25,B:.15}, thr:46, caida:'revolucion'},
  golpe:    {nom:'Pronunciamiento militar',      causa:'un pronunciamiento',      pesos:{S:.5,L:.2,P:.2,A:.1},     thr:50, caida:'golpe'},
  quiebra:  {nom:'Quiebra del Estado',           causa:'la quiebra del Estado',   pesos:{B:.5,L:.2,P:.2,S:.1},     thr:44, caida:'bancarrota'},
  parlamento:{nom:'Crisis constitucional',       causa:'una crisis constitucional',pesos:{L:.5,P:.3,B:.1,S:.1},    thr:48, caida:'deposicion'},
  guerra:   {nom:'Derrota militar',              causa:'una derrota militar',     pesos:{S:.5,P:.2,B:.2,L:.1},     thr:52, caida:'guerra'},
  plebiscito:{nom:'Referéndum sobre la Corona',  causa:'un referéndum',           pesos:{P:.55,L:.25,A:.05,B:.15}, thr:50, caida:'plebiscito'}
};
CR.txt = function(E,t,ent){
  const y=E.anio, T=CR.TIPOS[t], M=S.Familia.ctx(E,S.Familia.mon(E));
  if(t==='golpe' && ent && ent.reaccion) return EV().tpl(E,y<1900 ? 'Los obispos predican contra las «novedades» y los coroneles de provincias se sublevan en nombre del «verdadero rey». En las aldeas ya hay partidas armadas. {vS} dice que el ejército está dividido; {vA}, que Dios no perdonará la Carta.' : 'Un sector del ejército y de la Iglesia no acepta lo que llama «la entrega de la Corona». Hay conspiraciones en los cuarteles y misas con consignas. {vS} avisa de que el país está más a la derecha de lo que el palacio supone.',{});
  if(t==='parlamento' && ent && ent.deuda) return EV().tpl(E,'El Tesoro no puede pagar ni los intereses y los acreedores han cerrado el crédito. El Parlamento derriba al gobierno… y empieza a preguntar qué hace una Corona que cuesta tanto en un Estado que no tiene dinero. {vL} asegura que aún se puede evitar lo peor.',{});
  const base={
    rev: y<1900 ? 'Las barricadas cierran el centro de la capital. En los cafés se leen manifiestos; en los cuarteles, listas de oficiales dudosos. Los ministros preguntan si {rey} sigue en palacio o ya empaca.'
       : y<1990 ? 'Huelga general. Cientos de miles de personas llenan la avenida frente al palacio y nadie sabe si vienen a pedir pan, derechos o la cabeza de la Casa.'
       : 'La plaza frente al palacio está llena de móviles encendidos. Los noticiarios llaman «crisis de legitimidad» a lo que en otro siglo habría sido una revolución.',
    golpe: y<1900 ? 'Un general carismático ha hecho redactar un «pronunciamiento»: la Corona, dice, está rodeada de malos consejeros. Su regimiento marcha sobre la capital con la banda tocando.'
         : 'Una junta de oficiales ha ocupado la radio y exige que {rey} nombre un gobierno «de salvación». En el cuartel de la guardia real nadie contesta al teléfono.',
    quiebra: 'Los acreedores han cerrado el crédito: no hay con qué pagar sueldos, ni deuda, ni siquiera las velas del palacio. {vB} propone cuatro soluciones; las cuatro cuestan la corona o parte de ella.',
    parlamento: y<1914 ? 'La mayoría del Parlamento se niega a votar nada mientras {rey} no cambie de ministros. Se habla ya, en voz baja, de «vacante del trono».'
              : 'La cámara y el gobierno acusan {alRey} de haber traspasado los límites de su función. {vL} avisa de que, si no se resuelve, algún diputado pedirá abolir la Corona.',
    guerra: 'El ejército ha sido batido. Los vencedores ocupan las provincias del este y el gobierno ya negocia sin consultar con palacio. Una derrota no se perdona a la Casa que mandaba.',
    plebiscito: 'Los partidos han pactado un referéndum: «¿Monarquía o república?». Las encuestas dicen que el país está dividido; los periódicos, que {rey} está solo.'
  };
  return EV().tpl(E,base[t],{});
};
CR.pRes = function(E,t){
  const T=CR.TIPOS[t]; let f=0;
  for(const k in T.pesos) f+=T.pesos[k]*E.pil[k];
  const mit=CR.mitEf(E,t,E.reg);
  const thr = T.thr + .2*E.rei.pr + (t==='rev' ? 20*D.EP.rev(E.anio)*(1-mit) : 0) + D.DIFICULTAD[E.meta.dif].umbral*.5;
  return U.logis((f-thr)/9);
};
CR.pCeder = E=> U.clamp(.55 + .003*(E.pil.L+E.pil.P) - .0025*E.rei.pr + (E.reg===0?.05:0), .3, .9);
CR.pAbdicar = function(E){
  const F=S.Familia, her=F.her(E);
  if(!her) return null;
  const adulto = F.edad(E,her) >= U.interp(D.EP.MAYORIA,E.anio);
  return U.clamp(.30 + .0035*E.pil.P + (adulto?.15:-.05) + .002*(her.ca-50), .12, .85);
};
CR.pAyuda = function(E){
  if(!E.rei.patron) return null;
  const rel=(E.pot[E.rei.patron]||{rel:0}).rel;
  if(rel<35) return null;
  return U.clamp(.3+.006*rel, .3, .9);
};
CR.pPleb = function(E,bono){
  const R=E.rei;
  return U.clamp(.12 + .0046*E.pil.P + .0022*E.pil.L + .004*R.af + .0015*(R.pt-50) + (bono||0), .05, .95);
};

CR.presentar = function(E,ent){
  const t=ent.tipo, T=CR.TIPOS[t], F=S.Familia, her=F.her(E);
  const v={ k:'crisis', id:'crisis_'+t, tit:T.nom, ic:'barricada', tipo:'crisis', anio:E.anio, tipoCrisis:t, causa:ent.causa||T.causa,
            ctx:{}, txt:CR.txt(E,t,ent), ops:[], crisis:true };
  if(t==='plebiscito'){
    const c=(txt,bono,v_,e)=>({t:txt, v:v_, bono, e, chips:EV().chips(E,e)});
    v.ops=[
      {id:'camp_normal', t:'Campaña institucional: argumentos, estabilidad y discreción.', v:'L', bono:0, p:CR.pPleb(E,0), chips:[]},
      {id:'camp_calle',  t:'La Casa sale a la calle: visitas, mercados, abrazos y fotos.', v:'P', bono:.035, p:CR.pPleb(E,.035), chips:EV().chips(E,{cx:-1.5})},
      {id:'camp_miedo',  t:'Campaña del miedo: «sin la Corona, el caos».', v:'S', bono:.02, p:CR.pPleb(E,.02), chips:EV().chips(E,{P:-3,m:-1})},
      {id:'camp_nada',   t:'No hacer campaña: confiar en el prestigio de la Corona.', v:'A', bono:-.015, p:CR.pPleb(E,-.015), chips:[]}
    ];
    v.ops.forEach(o=>{ o.pcat=CR.catProb(E,o.p); });
    return v;
  }
  const pr=CR.pRes(E,t), pc=CR.pCeder(E), pa=CR.pAbdicar(E), py=CR.pAyuda(E);
  v.ops.push({id:'resistir', v:'S', p:pr, t: E.anio<1914 ? 'Resistir: ordenar al ejército que despeje la capital y declarar el estado de sitio.' : 'Resistir: estado de excepción y fuerza pública en las calles.', chips:EV().chips(E,{P:-8,L:-5,m:-1})});
  if(E.reg<4 && !ent.reaccion) v.ops.push({id:'ceder', v:'L', p:pc, t:'Ceder: '+S.Regimen.nombreReforma(E).toLowerCase()+'.', chips:EV().chips(E,{P:+6,A:-3,S:-3,pr:-20})});
  if(pa!=null) v.ops.push({id:'abdicar', v:'P', p:pa, t:'Sacrificar al titular: abdicar en '+F.ctx(E,her).nombre+' para salvar a la Casa.', chips:EV().chips(E,{pr:-18,es:-20,P:+6})});
  if(py!=null) v.ops.push({id:'ayuda', v:'B', p:py, t:'Pedir ayuda a '+EV().tokens(E,{}).patron+': que sus tropas y sus bancos nos sostengan.', chips:EV().chips(E,{P:-8,pt:-8,ac:+15,S:+4})});
  v.ops.push({id:'huir', v:'A', p:1, t:'Huir con lo puesto… y con lo que se pueda: una salida organizada, antes de que sea tarde.', chips:[], huida:true});
  v.ops.forEach(o=>{ o.pcat = o.id==='huir' ? 'Segura' : CR.catProb(E,o.p); });
  return v;
};

CR.refugio = function(E){
  const y=E.anio;
  const l = y<1860?['Inglaterra','Suiza','Bélgica','un ducado italiano']:y<1920?['Inglaterra','Suiza','Francia','Bélgica']:y<1960?['Portugal','Inglaterra','Suiza','Estados Unidos','Brasil']:['Suiza','Portugal','Inglaterra','Estados Unidos','Mónaco'];
  return U.pick(E,l);
};
CR.caida = function(E,tipo,causa,huida){
  const T=CR.TIPOS[tipo]||CR.TIPOS.rev;
  const F=S.Familia;
  const mon=F.mon(E);
  const conf=S.Patri.confiscar(E, huida?'huida':T.caida);
  const ult=E.casa.reyes[E.casa.reyes.length-1]; if(ult && ult.hasta==null){ ult.hasta=E.anio; ult.motivo='caída: '+causa; ult.coti=Math.round(E.cot||0); }
  const reg0=E.reg;
  E.fase='exilio';
  E.ex={ desde:E.anio, tipo, causa, pais:CR.refugio(E), memoria:62, apoyo:38, rep:58, anios:0, regCaida:reg0, huida:!!huida, perdido:conf.perdido, queda:conf.queda, intentos:0, hist:[] };
  E.casa.lista=0;
  E.gob=null; E.parl=null;
  if(S.Empresa) S.Empresa.asegurar(E);
  E.mods=[]; S.Socios.mod(E,{id:'exilio',n:'Exilio reciente',a:6,t:{},ic:'corona'});
  E.rei.pr=0; E.rei.es=0;
  E.f.cayo=(E.f.cayo||0)+1;
  S.Cronica.anota(E,'caida','Cae la monarquía por '+causa+'. La Casa parte al exilio ('+E.ex.pais+'). Se pierden '+U.M(conf.perdido)+' de patrimonio.',5);
  E.ev.cola=[]; E.ev.cola.push({k:'def',id:'exilio_inicio',ctx:{},pri:10});
  return conf;
};

CR.resolver = function(E,i){
  const pend=E.ev.pend, o=pend.ops[i]; if(!o) return null;
  const t=pend.tipoCrisis, T=CR.TIPOS[t], F=S.Familia;
  const snap=EV().snap(E);
  let x='', fell=false, ref=null;
  if(t==='plebiscito'){
    EV().aplicar(E,{cx:o.id==='camp_calle'?-1.5:0, P:o.id==='camp_miedo'?-3:0, m:o.id==='camp_miedo'?-1:0},{},'Referéndum');
    const apoyo=CR.pPleb(E,o.bono)+U.norm(E)*.035;
    const pct=Math.round(U.clamp(apoyo,.05,.95)*1000)/10;
    const ok=apoyo>=.5;
    ref={pct, ok};
    E.ev.ref=ref;
    if(ok){ x='Las urnas dan un '+U.fmt(pct,1)+' % a favor de la Monarquía. La Corona sigue; la pregunta, también. '; EV().aplicar(E,{P:+6,L:+4,pr:-15,af:+6},{},'Referéndum ganado'); E.crisisInm=E.anio; S.Socios.mod(E,{id:'refganado',n:'Refrendo popular',a:8,t:{P:+3,L:+2},ic:'plaza'}); }
    else { x='Las urnas dan sólo un '+U.fmt(pct,1)+' % a favor de la Monarquía. La república gana por '+U.fmt(100-2*pct+0,1).replace('-','')+' puntos. '; fell=true; CR.caida(E,'plebiscito','un referéndum perdido'); }
    S.Cronica.anota(E,'referendum','Referéndum sobre la Monarquía: '+U.fmt(pct,1)+' % a favor. '+(ok?'Gana la Corona.':'Gana la república.'),5);
  } else {
    const p=o.p;
    const ok = o.id==='huir' ? true : U.r(E)<p;
    if(o.id==='huir'){
      x='Antes del amanecer, el tren de la Casa cruza la frontera con lo que cabe en doce baúles. Nadie dispara. Nadie se despide.';
      fell=true; CR.caida(E,t,T.causa,true);
    } else if(!ok){
      x={resistir:'Las órdenes no llegan, o llegan tarde, o los soldados no las cumplen. ', ceder:'La concesión llega demasiado tarde: los que pedían una carta ya piden una república. ', abdicar:'La abdicación no basta: el pueblo ya no distingue entre el titular y la Casa. ', ayuda:'La ayuda extranjera se retrasa y, cuando llega, llega para otros. '}[o.id]||'';
      fell=true; CR.caida(E,t,T.causa);
    } else {
      E.crisisInm=E.anio;
      if(o.id==='resistir'){ EV().aplicar(E,{P:-8,L:-5,pr:-14,es:+6,m:-1},{},'Crisis'); S.Socios.mod(E,{id:'sangre',n:'La sangre derramada',a:6,t:{P:-2,L:-1},ic:'espada'}); x='La fuerza funciona: las calles se vacían, los cuarteles cumplen, las cárceles se llenan. Nadie olvidará cómo.'; }
      if(o.id==='ceder'){ S.Regimen.reformar(E,'crisis'); EV().aplicar(E,{pr:-20,P:+3},{},'Crisis'); x='La concesión se firma en una noche. La multitud canta, los ministros respiran, los viejos cortesanos susurran «traición».'; }
      if(o.id==='abdicar'){ const r=F.abdicar(E); EV().aplicar(E,{pr:-18,es:-20,P:+6,af:-100},{},'Crisis'); S.Socios.mod(E,{id:'nuevoreinado',n:'Un reinado nuevo',a:5,t:{P:+2,L:+1},ic:'corona'}); x='El rey firma la abdicación sin leerla. Con otro nombre y otro rostro, la Casa recupera algo que parecía perdido: el beneficio de la duda.'; if(r) S.Cronica.anota(E,'abdica','Abdica '+F.nombreCompleto(E,r.viejo)+' en '+F.nombreCompleto(E,r.nuevo)+' para salvar a la Casa.',4); }
      if(o.id==='ayuda'){ EV().aplicar(E,{pr:-25,P:-8,pt:-8,ac:+15,S:+4,m:-1},{},'Crisis'); E.rei.gu=Math.max(E.rei.gu||0,0); E.f.intervenida=E.anio; S.Socios.mod(E,{id:'protectorado',n:'Bajo la tutela de una potencia',a:10,t:{L:-3,P:-2},ic:'bolsa'}); x='Los regimientos extranjeros ocupan los puntos clave y el orden vuelve. «Una corona prestada», murmuran en los cafés.'; }
      S.Cronica.anota(E,'crisis','Se supera '+T.nom.toLowerCase()+' ('+o.id+').',3);
    }
  }
  E.ev.pend=null;
  F.actualizaHeredero(E);
  E.ev.res={ tit:pend.tit, ic:pend.ic, elegida:o.t, v:o.v, x:x.trim(), delta:EV().delta(snap,E), ok:!fell, crisis:true, ref, cae:fell };
  return E.ev.res;
};
})();
