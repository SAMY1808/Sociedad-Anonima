/* CASA REAL, S. A. — la guerra: campañas con frente, movilización, ayuda exterior, tratado de paz y pactos con otras casas */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const G = (S.Guerra = {});
const EV = ()=> S.Eventos, F = ()=> S.Familia, CR = ()=> S.Crisis;
const T_ = E=> D.EP.tam(E.anio);

/* ── parámetros de calibración ── */
G.K_EDGE  = .9;      // cuánto de la ventaja se convierte en avance del frente a lo largo de toda la campaña
G.SIGMA   = 14;      // azar de la campaña entera (se reparte entre los años)
G.UMB_V   = 55;      // frente a partir del cual se gana
G.UMB_D   = 45;      // frente por debajo del cual se pierde
G.UMB_V_H = 51.5;    // las guerras históricas (las del siglo) casi no admiten tablas: venció o perdió
G.UMB_D_H = 48.5;
G.COLAPSO = 12;      // frente en el que el ejército se desmorona y la guerra termina antes de tiempo
G.TRIUNFO = 88;      // frente en el que se dicta la paz antes de tiempo
G.MOV_EDGE = 6; G.ALIADO_EDGE = 4; G.MANDO_EDGE = 5; G.PRINCIPE_EDGE = 2; G.AYUDA_EDGE = 6;
G.RIESGO_PRINCIPE = .10; G.RIESGO_REY = .05;
G.MAX_PACTOS = 2; G.DURA_PACTO = 25;

/* tipos de guerra: duración (años de campaña), magnitud de lo que se juega y si una derrota puede costar la Corona */
G.TIPOS = {
  frontera: { nom:'Conflicto fronterizo',   dur:[1,2], mag:.55, letal:false },
  colonial: { nom:'Guerra de ultramar',     dur:[2,3], mag:.9,  letal:false },
  nacional: { nom:'Guerra con un vecino',   dur:[2,3], mag:1,   letal:true  },
  coalicion:{ nom:'Guerra de coalición',    dur:[1,2], mag:.8,  letal:false },
  mundial:  { nom:'Guerra mundial',         dur:[4,6], mag:1.4, letal:true  },
  civil:    { nom:'Guerra civil dinástica', dur:[3,4], mag:1.05,letal:true  }
};

const NOMF = { frontera:r=>'Conflicto fronterizo con '+r, nacional:r=>'Guerra contra '+r, coalicion:r=>'Guerra de coalición contra '+r, colonial:()=>'Guerra de ultramar', mundial:()=>'Guerra mundial', civil:r=>'Guerra civil contra '+r };
G.migrar = function(E){
  if(E.guerra===undefined) E.guerra=null;
  if(!E.guerras) E.guerras=[];
  if(!E.pactos) E.pactos=[];
  return E;
};
G.activa = E=> (E.guerra && E.fase==='reinando') ? E.guerra : null;

/* ── el enemigo ── */
const casaPor = (E,id)=> (E.casas||[]).find(h=>h.id===id);
G.fuerzaCasa = h=> 36 + 9*h.pod;
/* un vecino al que enfrentarse: las casas con peor relación tienen más posibilidades de ser el enemigo */
G.vecino = function(E,minPod){
  const pool=(E.casas||[]).filter(h=>h.est==='rei' && !h.rama && h.pod>=(minPod||1) && !(E.pactos||[]).some(p=>p.casa===h.id));
  const lista = pool.length ? pool : (E.casas||[]).filter(h=>h.est==='rei' && !h.rama);
  if(!lista.length) return null;
  return U.pesada(E,lista,h=>1+Math.max(0,30-(h.relacion||0))/15);
};
G.rivalDe = function(E,tipo){
  if(tipo==='colonial') return { nom:'los rebeldes de ultramar', fuerza:40+(E.rei.col>40?4:0)+U.ri(E,-3,3) };
  const h=G.vecino(E, tipo==='coalicion'?2:1);
  if(!h) return { nom:'un vecino sin nombre', fuerza:55 };
  return { nom:h.reino, casa:h.id, fuerza:G.fuerzaCasa(h)+U.ri(E,-3,3) };
};

/* ── la ventaja del momento: lo que decide hacia dónde se mueve el frente ── */
G.extras = function(E,w){
  return G.MOV_EDGE*(w.mov||0) + G.ALIADO_EDGE*((w.aliados||[]).length) + (w.mando?G.MANDO_EDGE:0) + (w.pri!=null?G.PRINCIPE_EDGE:0) + (w.ayuda?G.AYUDA_EDGE:0) + (w.bono||0);
};
G.edge = function(E,w){
  const r=E.rei;
  let base;
  const def = w.defId && D.EVID[w.defId];
  if(def && CR()) base = CR().fuerza(E,def,{bono:w.bono0||0}) - CR().amenaza(E,def,null);
  else base = (.40*r.ej + .30*E.pil.S + .12*r.ec + 8) - (w.rival ? w.rival.fuerza : 55);
  return base + G.extras(E,w);
};

/* ── declarar la guerra ── */
G.declarar = function(E,o){
  if(E.fase!=='reinando') return null;
  G.migrar(E);
  if(E.guerra){ E.guerra.bono=(E.guerra.bono||0)+2; return E.guerra; }     // ya había una: ésta se suma al esfuerzo común
  const t=G.TIPOS[o.tipo]||G.TIPOS.frontera;
  const dur = o.fin ? Math.max(1,o.fin-E.anio) : (o.dur || U.ri(E,t.dur[0],t.dur[1]));
  const rival = o.rival || G.rivalDe(E,o.tipo);
  const aliados = (E.pactos||[]).filter(p=>p.casa!==rival.casa && casaPor(E,p.casa) && casaPor(E,p.casa).est==='rei').map(p=>p.casa);
  const w = { id:(o.id||o.tipo)+'_'+E.anio, tipo:o.tipo, nom:o.nom||(NOMF[o.tipo]||NOMF.nacional)(rival.nom), rival, ini:E.anio, dur, fin:o.fin||null, prog:50, anios:0,
    mov:0, bono:0, pri:null, mando:false, ayuda:false, bajas:0, aliados, defId:o.defId||null, opIx:o.opIx!=null?o.opIx:null, bono0:o.bono0||0,
    letal:o.letal!=null?o.letal:t.letal, mag:o.mag||t.mag, hist:[], umb:o.defId?[G.UMB_D_H,G.UMB_V_H]:[G.UMB_D,G.UMB_V] };
  E.guerra=w;
  E.rei.gu=Math.max(E.rei.gu||0,2);
  w.ed0=Math.round(G.edge(E,w));
  const al = aliados.length ? ' Combaten a tu lado '+aliados.map(id=>'la Casa de '+casaPor(E,id).n).join(' y ')+'.' : '';
  S.Cronica.anota(E,'guerra','Comienza la guerra: '+w.nom+'.',4);
  S.Gaceta.add(E,'Estalla la guerra','«'+w.nom+'». '+(o.txt||'')+al,'politica',4);
  if(rival.casa){ const h=casaPor(E,rival.casa); if(h) h.relacion=U.clamp((h.relacion||0)-18,-100,100); }
  return w;
};

/* mueve el frente directamente (ofensivas, refuerzos…) */
G.mueve = function(E,d){ const w=E.guerra; if(!w) return; w.prog=U.clamp(w.prog+d,0,100); };

/* ── el paso de un año de campaña ── */
G.veredicto = function(E,w,neg){
  if(neg || w.anios>=w.dur || (!w.fin && (w.prog>=G.TRIUNFO || w.prog<=G.COLAPSO))){
    return G.resultado(w);
  }
  return null;
};
G.resultado = w=>{ const u=w.umb||[G.UMB_D,G.UMB_V]; return w.prog>=u[1] ? 'victoria' : w.prog>=u[0] ? 'tablas' : 'derrota'; };
G.anio = function(E){
  G.migrar(E);
  /* los pactos caducan si la casa cae o pasan los años */
  E.pactos = E.pactos.filter(p=>{ const h=casaPor(E,p.casa); return h && h.est==='rei' && (p.fam || E.anio-p.desde<=G.DURA_PACTO); });
  const w=E.guerra;
  if(!w){ G.provocar(E); return; }
  if(E.fase!=='reinando'){ G.cancelar(E); return; }
  const r=E.rei, T=T_(E);
  w.anios++;
  const ed=G.edge(E,w);
  const d = ed*G.K_EDGE/w.dur + U.norm(E)*G.SIGMA/Math.sqrt(w.dur);
  w.prog=U.clamp(w.prog+d,0,100);
  w.ed=Math.round(ed);
  w.hist.push({a:E.anio-1, p:Math.round(w.prog)});
  /* la guerra cuesta caja y paciencia */
  r.gu=Math.max(r.gu||0,2);
  if(w.mov>0){ E.rei.te-=.10*T*w.mov; }
  r.pr=U.clamp(r.pr+(1+.8*(w.anios-1))*w.mag*.9,0,100);
  E.pil.P=U.cl100(E.pil.P-.9*w.mag*(w.anios>1?1.4:1));
  w.bajas+=Math.round((18+.35*r.ej)*w.mag*(1+.2*w.mov));
  /* los de la Casa que están en el frente */
  const msg=[];
  if(w.pri!=null){
    const p=F().P(E,w.pri);
    if(!p || !F().vivo(p)) w.pri=null;
    else if(U.chance(E,G.RIESGO_PRINCIPE)){ const nom=F().nombreCompleto(E,p); F().morir(E,p,'en combate'); F().actualizaHeredero(E); w.pri=null; w.bono-=2; msg.push(nom+' cae en el frente.'); E.rei.gl=(E.rei.gl||0)+4; E.pil.P=U.cl100(E.pil.P+3); }
    else { E.rei.gl=(E.rei.gl||0)+2.5; E.pil.P=U.cl100(E.pil.P+.8); }
  }
  if(w.mando){
    const m=F().mon(E);
    if(m && F().vivo(m) && U.chance(E,G.RIESGO_REY)){ const nom=F().nombreCompleto(E,m); F().morir(E,m,'en combate'); w.mando=false; msg.push('Muere '+nom+' al frente de sus tropas.'); E.rei.gl=(E.rei.gl||0)+6; }
    else { E.rei.gl=(E.rei.gl||0)+3; E.pil.S=U.cl100(E.pil.S+1.2); }
  }
  if(msg.length) w.msg=msg.join(' '); else delete w.msg;
  const res=G.veredicto(E,w,false);
  if(res) EV().encolar(E,'guerra_fin',{res,neg:false},9);
  else EV().encolar(E,'guerra_anio',{},8);
};

/* ── el riesgo anual de que un vecino alce la voz o un aliado llame a las armas ── */
G.ERA_BEL = [[1815,1],[1850,1.15],[1914,1],[1939,.9],[1945,.55],[1975,.2],[2026,.1]];
G.P_VECINO = .03; G.P_LLAMADA = .05;
G.provocar = function(E){
  if(E.guerra || E.fase!=='reinando' || E.anio<1816) return;
  if(E.ev.cola.some(x=>x.id==='guerra_vecino' || x.id==='pacto_llamada') || (E.ev.pend && (E.ev.pend.id==='guerra_vecino' || E.ev.pend.id==='pacto_llamada'))) return;
  const bel=U.interp(G.ERA_BEL,E.anio);
  const al=G.aliadas(E);
  if(al.length && U.chance(E,G.P_LLAMADA*bel)){ const x=U.pick(E,al); EV().encolar(E,'pacto_llamada',{casa:x.h.id},7); return; }
  const vec=(E.casas||[]).filter(h=>h.est==='rei' && (h.relacion||0)<18);
  if(!vec.length) return;
  const h=U.pesada(E,vec,x=>1+x.pod*.5);
  const prot = (E.pactos||[]).length ? .55 : 1;
  if(U.chance(E,G.P_VECINO*bel*prot*(1+Math.max(0,18-(h.relacion||0))/40))) EV().encolar(E,'guerra_vecino',{casa:h.id},7);
};

/* ── paz negociada: se firma con lo que hay ── */
G.paz = function(E){
  const w=E.guerra; if(!w) return null;
  const res = G.resultado(w);
  EV().encolar(E,'guerra_fin',{res,neg:true},9);
  return res;
};

/* ── lo que se gana y se pierde ── */
G.efectos = function(E,w,res,neg){
  const M=w.mag||1, sc = neg ? (res==='derrota'?.6:.8) : 1;
  const def = w.defId && D.EVID[w.defId], op = def && Array.isArray(def.ops) && def.ops[w.opIx];
  const b = op && (res==='victoria'?op.ok:res==='derrota'?op.ko:null);
  const esc=(e,f)=>{ const o={}; for(const k in e){ const v=e[k]; o[k]=(typeof v==='number'&&k!=='col'&&k!=='m') ? Math.round(v*f*(k==='te'||k==='de'||k==='cx'?10:1))/(k==='te'||k==='de'||k==='cx'?10:1) : v; } return o; };
  let e;
  if(w.tipo==='civil' && !(b && b.e)){
    e = res==='victoria' ? esc({S:+4*M, A:+2*M, pt:+2*M, pr:-6*M, P:-1, te:-.6*M}, sc)
      : res==='tablas'   ? esc({S:-1, P:-1, pr:+2, te:-.4*M}, 1)
      :                    esc({pt:-7*M, S:-7*M, P:-4*M, te:-1.2*M, de:+1.5*M, pr:+6*M}, sc);
    return e;
  }
  if(res==='victoria'){
    e = b && b.e ? esc(b.e,sc) : esc({pt:+8*M, S:+5*M, gl:+8*M, P:+3*M, te:+1.2*M}, sc);
    if(w.tipo==='colonial' && !(b && b.e)) e.col=(e.col||0)+8;
  } else if(res==='tablas'){
    e = esc({pt:-1*M, P:-2, te:-.4*M, S:+0}, 1);
  } else {
    e = b && b.e ? esc(b.e,sc) : esc({pt:-9*M, S:-7*M, P:-4*M, te:-1.2*M, de:+1.5*M, pr:+6*M}, sc);
    if(w.tipo==='colonial' && !(b && b.e)) e.col=-18;
  }
  return e;
};
G.textoFin = function(E,w,res,neg){
  const def = w.defId && D.EVID[w.defId], op = def && Array.isArray(def.ops) && def.ops[w.opIx];
  const b = op && (res==='victoria'?op.ok:res==='derrota'?op.ko:null);
  if(b && b.x) return b.x;
  const riv=w.rival.nom, T={
    victoria:{
      frontera:['La guarnición reconquista la línea del río y {riv} se retira «con honor». Una columna de prisioneros desfila por la capital entre aplausos.','Tres escaramuzas bien llevadas y una aduana recuperada bastan para que {riv} pida negociar.'],
      colonial:['La rebelión se aplasta con rapidez. El precio, en vidas, nunca se publica.','Las colonias vuelven a la obediencia con tres ahorcados y una amnistía. Los comerciantes pueden respirar.'],
      nacional:['El ejército de {riv} se rinde en la llanura. La paz se firma en un salón de espejos, con el nombre del soberano en el primer artículo.','La campaña termina con una victoria clara. {riv} cede territorio y paga una indemnización.'],
      coalicion:['La coalición gana. Tu contribución se menciona con elogio en el tratado.','Una campaña breve y afortunada: la coalición vence y tu reino se sienta entre los vencedores.'],
      mundial:['La guerra se gana y el reino asiste a la paz con silla propia y una lista de muertos.'],
      civil:['{riv} pierden su última partida en un valle de montaña. El pretendiente cruza la frontera con lo puesto y el trono respira, aunque nadie festeja una guerra entre parientes.','{riv} dejan las armas tras años de partidas y de plazas sitiadas. En las ciudades se cantan Te Deums; en los pueblos, se entierra.']
    },
    tablas:{
      frontera:['Después de unas semanas de escaramuzas, las dos partes se retiran a las posiciones anteriores. Cada uno dice haber ganado.'],
      colonial:['La rebelión no se vence ni se rinde: se negocia una autonomía a regañadientes.'],
      nacional:['Después de dos años de campaña, ninguno puede rematar. Se firma una paz «blanca»: las fronteras, igual; los muertos, no.'],
      coalicion:['La coalición se disuelve sin vencedores claros. Tu reino vuelve a casa sin más gloria que deudas.'],
      mundial:['La guerra termina sin que tu reino haya decidido nada. Los vencedores no te olvidan; los vencidos tampoco.'],
      civil:['{riv} y la Corona se desangran sin poder rematar. Un convenio firmado entre generales reconoce los grados de los rebeldes, les abre el ejército y manda al pretendiente al destierro. La guerra termina; el rencor, no.']
    },
    derrota:{
      frontera:['Las guarniciones se repliegan y {riv} se queda con la franja en disputa. «Un error de cálculo», concluye la prensa.'],
      colonial:['Dos años de lucha, miles de muertos y una paz que parece una derrota.'],
      nacional:['El ejército es batido y {riv} ocupa las provincias fronterizas. La paz se firma con la letra pequeña de quien ha perdido.'],
      coalicion:['La coalición se hunde y tu reino paga la cuenta de una guerra que no era del todo suya.'],
      mundial:['El frente se hunde y la paz llega con humillaciones. Quien mandaba el ejército no será perdonado.'],
      civil:['{riv} entran en la capital. El trono, que parecía eterno, descubre que también se puede perder en casa y entre parientes.']
    }
  };
  const l=(T[res]&&T[res][w.tipo])||T[res].nacional;
  const tx=U.pick(E,l).replace(/\{riv\}/g,riv.charAt(0).toUpperCase()+riv.slice(1));
  return neg ? tx+' (Paz negociada.)' : tx;
};
G.cerrar = function(E,res,neg){
  const w=E.guerra; if(!w) return;
  G.migrar(E);
  E.guerras.push({ nom:w.nom, ini:w.ini, fin:E.anio, res, rival:w.rival.nom, tipo:w.tipo, neg:!!neg, bajas:w.bajas });
  if(E.guerras.length>12) E.guerras.shift();
  E.rei.gu=0;
  E.rei.gl=(E.rei.gl||0);
  /* los pactos pesan: los aliados que combatieron mejoran su relación */
  (w.aliados||[]).forEach(id=>{ const h=casaPor(E,id); if(h) h.relacion=U.clamp((h.relacion||0)+(res==='derrota'?4:10),-100,100); });
  const riv=w.rival.casa && casaPor(E,w.rival.casa);
  if(riv){ if(res==='victoria' && U.chance(E,.3) && riv.pod>1) riv.pod--; if(res==='derrota') { riv.relacion=U.clamp((riv.relacion||0)-6,-100,100); if(U.chance(E,.25) && riv.pod<5) riv.pod++; } }
  if(res==='victoria' && E.casa.mon!=null){ E.rei.gl=(E.rei.gl||0)+4; }
  if(res==='victoria' && w.tipo!=='civil' && S.Heraldica) S.Heraldica.victoria(E,w);
  if(w.tipo==='civil' && S.Sucesion) S.Sucesion.finGuerra(E,w,res,neg);
  S.Cronica.anota(E,'guerra',(res==='victoria'?'Victoria en la ':res==='derrota'?'Derrota en la ':'Paz en la ')+w.nom+' ('+w.ini+'–'+E.anio+').',res==='tablas'?3:4);
  S.Gaceta.add(E,res==='victoria'?'Victoria':res==='derrota'?'Derrota':'Termina la guerra','«'+w.nom+'»: '+(res==='victoria'?'la paz se firma en tus términos.':res==='derrota'?'la paz se firma en los del enemigo.':'la paz se firma sin vencedores.'),'politica',4);
  E.guerra=null;
  /* una derrota que no se negoció puede costar la Corona */
  if(res==='derrota' && !neg && w.letal) E.ev.cola.push({k:'crisis', tipo:'guerra', causa:w.nom, pri:10});
};
/* si la Corona cae en plena guerra, la guerra se da por perdida sin más ceremonia */
G.cancelar = function(E){
  const w=E.guerra; if(!w) return;
  G.migrar(E);
  E.guerras.push({ nom:w.nom, ini:w.ini, fin:E.anio, res:'tablas', rival:w.rival.nom, tipo:w.tipo, neg:true, bajas:w.bajas, interrumpida:true });
  E.guerra=null; E.rei.gu=0;
};

/* ── medidas de la Corona durante la guerra ── */
G.principes = function(E){
  const f=F(); return Object.values(E.casa.p).filter(p=>f.vivo(p) && p.sx==='M' && (p.mix.propia||0)>0 && !p.nat && p.id!==E.casa.mon && f.edad(E,p)>=17 && f.edad(E,p)<=48 && !p.renuncia && !(p.rama && S.Rama && S.Rama.activa(E,p.rama)));
};
G.puedeMandar = function(E){
  const m=F().mon(E); return !!m && F().vivo(m) && m.sx==='M' && F().edad(E,m)>=20 && F().edad(E,m)<=58 && m.sa>=45;
};
G.movilizar = function(E){ const w=E.guerra; if(!w) return; w.mov=Math.min(2,(w.mov||0)+1); };
G.alFrente = function(E,id){ const w=E.guerra; if(!w) return; w.pri=id; };
G.tomaMando = function(E){ const w=E.guerra; if(!w) return; w.mando=true; };
G.ayuda = function(E){ const w=E.guerra; if(!w) return; w.ayuda=true; };

/* ── pactos: alianzas militares con otras casas ── */
G.candidatos = function(E){
  return (E.casas||[]).filter(h=>h.est==='rei' && !h.rama && h.pod>=2 && (h.relacion||0)>=20 && !(E.pactos||[]).some(p=>p.casa===h.id)).sort((a,b)=>b.pod-a.pod||b.relacion-a.relacion);
};
G.firmarPacto = function(E,id){
  G.migrar(E);
  const h=casaPor(E,id); if(!h) return null;
  /* los pactos de familia (con las ramas de la Casa) ocupan puesto y no se desplazan */
  while(E.pactos.length>=G.MAX_PACTOS){ const ix=E.pactos.findIndex(p=>!p.fam); if(ix<0) return null; E.pactos.splice(ix,1); }
  E.pactos.push({casa:id,desde:E.anio});
  h.relacion=U.clamp((h.relacion||0)+10,-100,100);
  S.Cronica.anota(E,'pacto','Pacto de defensa con la Casa de '+h.n+' ('+h.reino+').',3);
  return h;
};
G.romperPacto = function(E,id){
  G.migrar(E);
  if((E.pactos||[]).some(p=>p.casa===id && p.fam)) return null;                // con la familia no se rompe
  const h=casaPor(E,id); E.pactos=E.pactos.filter(p=>p.casa!==id);
  if(h){ h.relacion=U.clamp((h.relacion||0)-25,-100,100); }
  return h;
};
G.aliadas = E=> (E.pactos||[]).map(p=>({p, h:casaPor(E,p.casa)})).filter(x=>x.h);

/* ── texto del frente ── */
G.frente = function(w){
  const p=w.prog;
  return p>=75?'avanza con claridad':p>=60?'avanza con trabajo':p>=45?'se mantiene estable':p>=30?'cede terreno':'se hunde';
};
})();
