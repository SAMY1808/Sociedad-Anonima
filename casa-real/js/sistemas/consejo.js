/* CASA REAL, S. A. — el Consejo de Ministros: carteras por época, ministros con talento, lealtad, ambición y honradez */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const CN = (S.Consejo = {});

/* ── parámetros ── */
CN.AMPLITUD = 1.2;     // lo que un buen ministro suma (o un mal ministro resta) a su socio
CN.EFECTO = 1;         // multiplicador de los efectos anuales sobre el Estado (0 = el Consejo no pesa)
CN.P_SUCESO = .15;     // probabilidad anual de un suceso del Consejo
CN.PROP_OK = .85;       // peso de lo que se gana cuando una propuesta sale bien
CN.PROP_KO = 1.15;      // peso de lo que se pierde cuando sale mal
CN.DURA = 8;           // años en la cartera a partir de los cuales crece el cansancio
CN.RETIRO = 68;        // edad desde la que un ministro puede retirarse

const r1 = x=>Math.round(x*10)/10;
const cl = (x,a,b)=>Math.max(a,Math.min(b,x));
/* cuánto se siente en casa en palacio cada orientación */
CN.PAR_LEA = {reaccion:+16, orden:+10, nacion:+3, reforma:-1, progreso:-9};

/* ── las carteras de cada época (los datos viven en data/consejo.js) ── */
CN.defs = ()=> D.CART||[];
CN.def = k=> (D.CARTID&&D.CARTID[k]) || CN.defs().find(c=>c.k===k);
CN.activa = function(E,c){
  const y=E.anio;
  if(y<c.desde || y>(c.hasta||9999)) return false;
  if(c.esc && c.esc.indexOf(E.meta.esc)<0) return false;
  if(c.noEsc && c.noEsc.indexOf(E.meta.esc)>=0) return false;
  if(c.cond && !c.cond(E)) return false;
  return true;
};
CN.carteras = E=> CN.defs().filter(c=>CN.activa(E,c));
CN.lex = E=> D.CONSEJO[E.meta.esc]||D.CONSEJO.continental;
CN.rol = (E,k)=>{ const c=CN.def(k); return c?U.paso(c.n,E.anio):k; };
CN.cargo = function(E,k,v){
  const lx=CN.lex(E), f=!!(v&&v.sx==='F'), rol=CN.rol(E,k);
  const art=f?'la':'el', min=f?lx.mina:lx.min, de=(rol==='Interior'?' del ':' de ');
  return {rol, art, min, c:min+de+rol, t:art+' '+min+de+rol, T:U.cap(art+' '+min+de+rol),
          del:(f?'de la ':'del ')+min+de+rol, al:(f?'a la ':'al ')+min+de+rol};
};
CN.dato = (E,k)=> (E.cons && E.cons.m && E.cons.m[k]) || null;
CN.nombre = (E,k)=>{ const v=CN.dato(E,k); return v ? v.pila+' '+v.n : 'la cartera vacante'; };
CN.completo = (E,k)=>{ const v=CN.dato(E,k), c=CN.cargo(E,k,v); return c.t+(v?' '+v.n:''); };
CN.edad = (E,v)=> E.anio-v.nac;
CN.ks = E=> Object.keys((E.cons&&E.cons.m)||{}).filter(k=>E.cons.m[k]);
CN.ksOrden = E=> CN.defs().map(d=>d.k).filter(k=>CN.dato(E,k));

/* quién decide los nombramientos: 3 = la Corona nombra y cesa · 2 = la Corona nombra a propuesta del presidente
   · 1 = la Corona sólo aconseja · 0 = la Corona registra */
CN.autoridad = function(E){ return E.reg<=1?3 : E.reg===2?2 : E.reg===3?1 : 0; };
CN.TXT_AUT = ['La Corona sólo registra los nombramientos: los hace el presidente.','La Corona sólo aconseja: nombra el presidente.','La Corona nombra a los ministros que propone el presidente.','La Corona nombra y cesa a sus ministros.'];

/* palabras para las cifras */
CN.palTalento = c=> c>=78?'Brillante': c>=62?'Eficaz': c>=45?'Correcto': c>=30?'Flojo':'Un desastre';
CN.palLealtad = l=> l>=78?'Incondicional': l>=62?'Leal': l>=45?'Fiable': l>=28?'Dudoso':'Hostil';
CN.palHonradez = h=> h>=78?'Íntegro': h>=58?'Honrado': h>=40?'Discreto': h>=25?'Turbio':'Venal';
CN.rasgos = function(v){
  const r=[];
  if(v.amb>=70) r.push({t:'Ambicioso',mal:true,d:'Quiere más de lo que tiene y, tarde o temprano, lo pedirá.'});
  if(v.hon<=28) r.push({t:'Venal',mal:true,d:'Los contratos le caen en el bolsillo y los escándalos, en la mesa del soberano.'});
  else if(v.hon>=82) r.push({t:'Íntegro',mal:false,d:'Devuelve los regalos y lo cuenta en voz baja.'});
  if(v.cap>=78) r.push({t:'Brillante',mal:false,d:'El mejor cerebro del gabinete.'});
  else if(v.cap<=30) r.push({t:'Mediocre',mal:true,d:'Se mantiene en la cartera por inercia.'});
  if(v.lea>=80) r.push({t:'Palatino',mal:false,d:'Hombre de palacio hasta la médula.'});
  return r;
};
CN.partido = (E,v)=> v.par ? D.EP.nomGob(v.par,E.anio) : null;

/* ── una persona del gabinete ── */
CN.pF = y=> U.interp([[1815,0],[1915,0],[1935,.03],[1965,.06],[1980,.18],[1995,.32],[2010,.46],[2026,.5]],y);
CN.usados = function(E){
  const u={};
  Object.keys((E.cons&&E.cons.m)||{}).forEach(k=>{ const v=E.cons.m[k]; if(v&&v.n) u[v.n]=1; });
  if(E.parl&&E.parl.pm) u[String(E.parl.pm.n).split(' ').slice(-1)[0]]=1;
  Object.keys(E.corte||{}).forEach(k=>{ const v=E.corte[k]; if(v&&v.n) u[v.n]=1; });
  return u;
};
CN.nuevo = function(E,k,o){
  o=o||{};
  const y=E.anio, sx=U.chance(E,CN.pF(y))?'F':'M';
  const edad=o.edad||U.ri(E,42,62);
  const usados=Object.assign(CN.usados(E),o.evita||{});
  const pool=D.APELLIDOS.concat(D.APE2||[]);
  let n,g=0; do{ n=U.pick(E,pool); }while(usados[n] && g++<80);
  const m=(base,sd,adj)=>Math.round(cl(base+U.norm(E)*sd+(adj||0),6,97));
  const par=o.par||null;
  const leaBase=58+(par?(CN.PAR_LEA[par]||0):12);
  return { n, pila:D.nombrePila(sx,y-edad,()=>U.r(E)), sx, nac:y-edad, ent:y, par,
           cap:m(50,17,o.cap), lea:m(leaBase,15,o.lea), amb:m(42,20,o.amb), hon:m(56,20,o.hon) };
};

/* ── de qué partidos salen los ministros ── */
CN.bloques = function(E){
  const P=E.parl, pm=P&&P.pm;
  if(E.reg<1 || !pm) return [{k:null,peso:1}];
  if(E.reg===1) return [{k:null,peso:.62},{k:pm.k,peso:.38}];
  const co=(P.coal&&P.coal.length)?P.coal:[pm.k], esc=P.esc||{};
  const tot=co.reduce((a,b)=>a+Math.max(6,esc[b]||0),0);
  const bl=co.map(b=>({k:b, peso:Math.max(.14,Math.max(6,esc[b]||0)/tot)}));
  bl.forEach(x=>{ if(x.k===pm.k) x.peso=Math.max(x.peso,.55); });
  bl.push({k:null,peso:E.reg===2?.28:.14});     // siempre cabe algún independiente
  return bl;
};
CN.bloquePara = function(E,k,bl){
  bl=bl||CN.bloques(E);
  const clave=(k==='hacienda'||k==='gobernacion'||k==='guerra');
  const pm=E.parl&&E.parl.pm;
  const x=U.pesada(E,bl,b=>b.peso*((clave && pm && b.k===pm.k)?1.8:1));
  return x?x.k:null;
};

/* ── estado, migración y formación del gabinete ── */
CN.asegura = function(E){
  if(!E.cons) E.cons={ m:{}, formado:null, bloque:null, cand:{}, sel:null, prop:null, n:0, esc:0, sinEsc:0, hist:[] };
  const c=E.cons;
  if(!c.m) c.m={}; if(!c.cand) c.cand={}; if(!c.hist) c.hist=[];
  if(c.n==null) c.n=0; if(c.esc==null) c.esc=0; if(c.sinEsc==null) c.sinEsc=0;
  return c;
};
CN.migrar = function(E,silencio){
  CN.asegura(E);
  if(E.fase==='reinando' && !CN.ks(E).length) CN.formar(E,{modo:'inicio',silencio:!!silencio});
};
/* arma el gabinete: los ministros que encajan pueden seguir (continuidad); el resto, nuevos */
CN.formar = function(E,o){
  o=o||{};
  const c=CN.asegura(E), prev=c.m||{}, bl=CN.bloques(E);
  const nuevo={}; let quedan=0;
  CN.carteras(E).forEach(def=>{
    const v=prev[def.k];
    if(v && o.continuidad && (!v.par || bl.some(b=>b.k===v.par)) && U.chance(E,o.continuidad)){ nuevo[def.k]=v; quedan++; return; }
    c.m=nuevo;                       // para que los apellidos ya usados no se repitan
    nuevo[def.k]=CN.nuevo(E,def.k,{par:CN.bloquePara(E,def.k,bl)});
  });
  c.m=nuevo; c.formado=E.anio; c.cand={}; c.sel=null; c.prop=null;
  const pm=E.parl&&E.parl.pm; c.bloque=pm?pm.k:null;
  if(!o.silencio){
    const ks=CN.ksOrden(E), l=ks.slice(0,4).map(k=>CN.rol(E,k)+', '+nuevo[k].n);
    S.Gaceta && S.Gaceta.add(E,'Se forma '+CN.lex(E).n,(l.length?l.join(' · ')+'…':'')+' '+(quedan?'Continúan '+quedan+' de '+ks.length+'.':'Todo el equipo es nuevo.'),'politica',1);
    S.Cronica && S.Cronica.anota(E,'gobierno','Se forma '+CN.lex(E).n+': '+ks.length+' carteras.',1);
  }
  return nuevo;
};
/* el Parlamento instala un presidente: según de dónde venga, el equipo cambia más o menos */
CN.alInstalar = function(E,k,o){
  o=o||{};
  if(E.fase!=='reinando') return;
  const c=CN.asegura(E);
  if(!CN.ks(E).length){ CN.formar(E,{modo:'inicio',silencio:true}); return; }
  if(o.modo==='carga'){ c.bloque=k; return; }
  let cont;
  if(o.modo==='relevo') cont=.8;
  else if(c.bloque===k) cont=.6;
  else cont=.14;
  CN.formar(E,{continuidad:cont});
};

/* ── efectos de cada ministro ── */
CN.q = v=> (v.cap-50)/50;
CN.efecto = function(v){
  if(!v) return 0;
  if(v.lea<25) return -1.0;
  return r1(CN.AMPLITUD*CN.q(v)*(.4+.6*v.lea/100));
};
CN.objetivos = function(E,add){
  if(E.fase!=='reinando' || !E.cons) return;
  CN.ks(E).forEach(k=>{
    const def=CN.def(k), v=E.cons.m[k]; if(!def||!def.pil) return;
    const e=CN.efecto(v);
    if(Math.abs(e)>=.05) add(def.pil,'El Consejo: '+CN.cargo(E,k,v).c+' '+v.n,e);
  });
};
/* la mano de cada ministro sobre el Estado, año a año */
CN.aplica = function(E){
  const m=E.cons.m, R=E.rei, f=CN.EFECTO; if(!f) return;
  CN.ks(E).forEach(k=>{
    const v=m[k], q=CN.q(v)*f, def=CN.def(k);
    if(def && def.ef) def.ef(E,q,v);
    R.co=cl(R.co+(50-v.hon)/50*.08*f,0,100);
  });
};
/* bono de un ministro en una tarea concreta (otros sistemas lo consultan): −1 … +1 */
CN.bono = function(E,k){
  const v=CN.dato(E,k); if(!v || E.fase!=='reinando') return 0;
  return cl(CN.q(v)*CN.EFECTO,-1,1);
};

/* ── relevos ── */
CN.candidatos = function(E,k,forzar){
  const c=CN.asegura(E), ca=c.cand[k];
  if(ca && ca.anio===E.anio && !forzar) return ca.lista;
  const pm=E.parl&&E.parl.pm, bl=CN.bloques(E), r=E.reg;
  const parFie = r<=1 ? null : (pm?pm.k:null);
  const otros = bl.filter(b=>b.k && b.k!==(pm&&pm.k));
  const parPar = r<=1 ? (pm&&r===1?pm.k:null) : (otros.length ? U.pick(E,otros).k : (pm?pm.k:null));
  const pe=[
    { tag:'tec', nom:'El técnico',            o:{cap:+20,lea:-6,amb:0,  hon:+8, par:null},   d:'Brillante en lo suyo y sin partido: no le debe nada a nadie.' },
    { tag:'fie', nom:'El hombre de confianza',o:{cap:-6, lea:+22,amb:-14,hon:0,  par:parFie}, d:r<=1?'De toda confianza en palacio: no brilla, pero tampoco conspira.':'De la confianza del presidente y de la Corona: no brilla, pero tampoco conspira.' },
    { tag:'par', nom:r<=1?'El protegido de la camarilla':'El hombre del partido', o:{cap:+4,lea:-10,amb:+16,hon:-8,par:parPar}, d:r<=1?'Lo empuja la camarilla: gustará en los salones, pero tiene planes propios.':'Lo pide el partido: gustará en el hemiciclo, pero tiene planes propios.' }
  ];
  const evita={};
  const lista=pe.map(p=>{ const v=CN.nuevo(E,k,Object.assign({evita},p.o)); evita[v.n]=1; v.tag=p.tag; return {tag:p.tag,nom:p.nom,d:p.d,v}; });
  c.cand[k]={anio:E.anio,lista};
  return lista;
};
CN.preparar = function(E,k){ const c=CN.asegura(E); c.sel=k; CN.candidatos(E,k); return k; };
/* sustituye al ministro k (sin trámites: lo usan relevos, dimisiones y ceses) */
CN.sustituir = function(E,k,nuevo){
  const c=CN.asegura(E), viejo=c.m[k];
  const v=nuevo||CN.nuevo(E,k,{par:CN.bloquePara(E,k)});
  v.ent=E.anio; delete v.tag;
  c.m[k]=v; c.cand[k]=null; if(c.sel===k) c.sel=null;
  c.hist.push({k,a:E.anio,de:viejo?viejo.n:null,nu:v.n});
  if(c.hist.length>24) c.hist.shift();
  return {viejo,nuevo:v};
};
/* relevo decidido por la Corona (acción o suceso). o.libre: no cuesta nada con el presidente */
CN.relevar = function(E,k,cand,o){
  o=o||{};
  const viejo=CN.dato(E,k);
  const res=CN.sustituir(E,k,cand.v);
  const pm=E.parl&&E.parl.pm;
  if(pm && !o.libre){
    if(E.reg===2){ pm.conf=cl(pm.conf-6,0,100); E.parl.estab=cl((E.parl.estab||50)-3,0,100); }
    else if(E.reg===1) pm.conf=cl(pm.conf-2,0,100);
  }
  const soc={}, def=CN.def(k);
  if(!o.libre && def && def.pil && viejo && viejo.cap>=62 && viejo.lea>=55) soc[def.pil]=-2;
  S.Socios.golpe(E,soc,'Cambio en el Consejo');
  const cg=CN.cargo(E,k,res.nuevo);
  S.Gaceta && S.Gaceta.add(E,'Cambio en '+CN.lex(E).n,(viejo?'Cesa '+viejo.pila+' '+viejo.n+'. ':'')+'Nuev'+(res.nuevo.sx==='F'?'a ':'o ')+cg.c+': '+res.nuevo.pila+' '+res.nuevo.n+'.','politica',2);
  S.Cronica && S.Cronica.anota(E,'gobierno','Cambio en '+CN.lex(E).n+': '+(viejo?viejo.n+' cesa; ':'')+'entra '+res.nuevo.n+' como '+cg.c+'.',2);
  return res;
};
/* cese sin elegir sucesor: lo nombra el azar (o el presidente) */
CN.cesar = function(E,k,motivo){
  const viejo=CN.dato(E,k); if(!viejo) return null;
  const res=CN.sustituir(E,k,null);
  const serv=Math.max(1,E.anio-viejo.ent);
  S.Gaceta && S.Gaceta.add(E,'Cesa '+CN.cargo(E,k,viejo).t+' '+viejo.n,'Tras '+serv+' año'+(serv>1?'s':'')+' en la cartera'+(motivo?' (motivo: '+motivo+')':'')+'. Le sucede '+res.nuevo.pila+' '+res.nuevo.n+'.','politica',2);
  S.Cronica && S.Cronica.anota(E,'gobierno','Cesa '+CN.cargo(E,k,viejo).t+' '+viejo.n+'. Entra '+res.nuevo.n+'.',2);
  return res;
};
/* un ministro se va solo (retiro, muerte, dimisión aceptada): el presidente o la Corona buscan a otro */
CN.deja = function(E,k,motivo){
  const v=CN.dato(E,k); if(!v) return;
  const cg=CN.cargo(E,k,v);
  const res=CN.sustituir(E,k,null);
  const serv=Math.max(1,E.anio-v.ent);
  const verbo = motivo==='muere' ? 'Muere' : motivo==='dimite' ? 'Dimite' : 'Se retira';
  S.Gaceta && S.Gaceta.add(E,verbo+' '+cg.t+' '+v.n,'Le sucede '+res.nuevo.pila+' '+res.nuevo.n+'.','politica',2);
  S.Cronica && S.Cronica.anota(E,'gobierno',verbo+' '+cg.t+' '+v.n+' tras '+serv+' año'+(serv>1?'s':'')+'. Le sucede '+res.nuevo.n+'.',2);
};
/* un escándalo ministerial: lo cuenta la cuenta de la limpieza y el logro */
CN.escandalo = function(E){ const c=CN.asegura(E); c.esc++; c.sinEsc=0; };
/* en un régimen en el que la Corona no manda: aconseja un cambio y el presidente decide (la sugerencia, aceptada) */
CN.presionar = function(E,k){
  const lista=CN.candidatos(E,k,true), cand=lista.find(x=>x.tag==='tec')||lista[0];
  return CN.relevar(E,k,cand,{libre:true});
};
/* el ministro peor de todos, para sugerirlo en una audiencia */
CN.peor = function(E){
  let w=null, ws=-1e9;
  CN.ks(E).forEach(k=>{ const v=E.cons.m[k]; const s=(50-v.cap)*.6+(50-v.hon)*.7+(v.amb>=60&&v.lea<=45?(v.amb-45):0); if(s>ws){ ws=s; w=k; } });
  return w;
};
CN.peligroso = function(E){
  let m=null;
  CN.ks(E).forEach(k=>{ const v=E.cons.m[k]; const r=(v.amb-50)+(50-v.lea); if(v.amb>=62 && v.lea<=40 && (!m || r>m.r)) m={k,r}; });
  return m?m.k:null;
};
CN.mediaTalento = E=>{ const l=CN.ks(E); return l.length?Math.round(l.reduce((a,k)=>a+E.cons.m[k].cap,0)/l.length):0; };

/* ── las propuestas del Consejo (se fijan por año con un azar propio, para que no cambien al abrir la hoja) ── */
CN.propuestas = function(E){
  const c=CN.asegura(E);
  if(c.prop && c.prop.a===E.anio) return c.prop.ids.map(id=>D.PROPID[id]).filter(Boolean);
  const rnd=U.mulberry(U.hash(E.seed+'|prop|'+E.anio));
  const pool=(D.PROP||[]).filter(p=>CN.dato(E,p.cart) && (!p.cond||p.cond(E)));
  const out=[];
  while(out.length<3 && pool.length){
    const ws=pool.map(p=>Math.max(0,typeof p.w==='function'?p.w(E):(p.w==null?1:p.w)));
    const tot=ws.reduce((a,b)=>a+b,0); if(tot<=0) break;
    let r=rnd()*tot, ix=0; for(;ix<pool.length-1;ix++){ r-=ws[ix]; if(r<=0) break; }
    const p=pool.splice(ix,1)[0]; out.push(p);
    for(let j=pool.length-1;j>=0;j--) if(pool[j].cart===p.cart) pool.splice(j,1);   // una propuesta por ministro
  }
  c.prop={a:E.anio, ids:out.map(p=>p.id)};
  return out;
};
/* tras elegir una propuesta: el ministro elegido y los que se quedaron con la carpeta bajo el brazo */
CN.tras = function(E,k,props,ok){
  const c=CN.asegura(E);
  c.n++;
  const toca=(kk,f)=>{ const v=CN.dato(E,kk); if(v) f(v); };
  toca(k,v=>{ v.lea=cl(v.lea+(ok?2.5:-1),3,98); v.amb=cl(v.amb+(ok?.5:1),3,98); });
  props.forEach(p=>{ if(p.cart!==k) toca(p.cart,v=>{ v.lea=cl(v.lea-1.5,3,98); v.amb=cl(v.amb+1,3,98); }); });
};

/* ── la vida del Consejo, año a año ── */
CN.anio = function(E){
  if(E.fase!=='reinando'){
    if(E.cons){ E.cons.sel=null; if(CN.ks(E).length){ E.cons.m={}; E.cons.cand={}; E.cons.formado=null; E.cons.prop=null; } }
    return;
  }
  CN.asegura(E);
  const c=E.cons, y=E.anio;
  if(!CN.ks(E).length){ CN.formar(E,{modo:'inicio',silencio:y<=1816}); }
  /* carteras que nacen o mueren con la época */
  const act=CN.carteras(E).map(d=>d.k);
  CN.defs().forEach(d=>{
    const k=d.k;
    if(act.indexOf(k)>=0 && !c.m[k]){
      const v=CN.nuevo(E,k,{par:CN.bloquePara(E,k)}); c.m[k]=v;
      S.Gaceta && S.Gaceta.add(E,'Nueva cartera: '+CN.rol(E,k),'Se crea el ministerio y lo ocupa '+v.pila+' '+v.n+'.','politica',1);
    } else if(act.indexOf(k)<0 && c.m[k]){
      S.Gaceta && S.Gaceta.add(E,'Se suprime la cartera de '+CN.rol(E,k),'El ministerio se disuelve y '+c.m[k].n+' pasa a la reserva.','politica',1);
      delete c.m[k]; delete c.cand[k];
    }
  });
  c.sel=null; c.prop=null;
  Object.keys(c.cand).forEach(k=>{ if(!c.cand[k] || c.cand[k].anio!==y) delete c.cand[k]; });
  CN.aplica(E);
  /* lealtad y ambición siguen la suerte de la Corona y del gabinete */
  const cot=E.cot==null?80:E.cot, P=E.parl;
  CN.ks(E).forEach(k=>{
    const v=c.m[k], anios=y-v.ent;
    const leaT=60+(v.par?(CN.PAR_LEA[v.par]||0)*.6:12)+(cot-80)*.3;
    const ambT=38+Math.max(0,anios-3)*1.4+(cot<75?10:0)+((P&&P.estab<40)?6:0);
    v.lea=r1(cl(v.lea+(leaT-v.lea)*.08+U.norm(E)*1.4,3,98));
    v.amb=r1(cl(v.amb+(ambT-v.amb)*.08+U.norm(E)*1.4,3,98));
  });
  /* retiros y muertes */
  CN.ks(E).forEach(k=>{
    const v=c.m[k], ed=CN.edad(E,v), anios=y-v.ent;
    let p=0;
    if(ed>=CN.RETIRO) p+=Math.min(.7,(ed-CN.RETIRO+1)*.1);
    if(anios>=CN.DURA) p+=Math.min(.3,(anios-CN.DURA+1)*.035);
    if(p>0 && U.chance(E,p)) CN.deja(E,k,(ed>=78||U.chance(E,.10))?'muere':'retiro');
  });
  c.sinEsc=(c.sinEsc||0)+1;
  CN.sucesos(E);
};

/* ── sucesos: como mucho uno al año ── */
CN.sucesos = function(E){
  const c=E.cons, y=E.anio;
  if(E.ev.cola.some(q=>/^cons_/.test(q.id)) || (E.ev.pend && /^cons_/.test(E.ev.pend.id))) return;
  const aut=CN.autoridad(E);
  if(!U.chance(E,CN.P_SUCESO)) return;
  const ks=CN.ks(E);
  /* con una Corona que no manda nada, el escándalo ministerial es asunto del gobierno: se anota y el presidente lo resuelve */
  if(aut===0){
    const cand=ks.filter(k=>c.m[k].hon<=42);
    if(cand.length && U.chance(E,.5)){
      const k=U.pick(E,cand), v=c.m[k], cg=CN.cargo(E,k,v);
      CN.escandalo(E);
      S.Eventos.aplicar(E,{co:+2,es:+2},{},'Escándalo ministerial');
      S.Gaceta && S.Gaceta.add(E,'Escándalo en el Gobierno',U.cap(cg.t)+' '+v.n+' dimite tras las revelaciones de la prensa.','politica',2);
      CN.cesar(E,k,'escándalo');
    }
    return;
  }
  const it=[];
  ks.forEach(k=>{
    const v=c.m[k], anios=y-v.ent;
    if(v.hon<=46) it.push({id:'cons_escandalo',k,w:(50-v.hon)/7+.2});
    if(aut>=2 && (v.lea<=44 || anios>=CN.DURA)) it.push({id:'cons_dimision',k,w:Math.max(0,(48-v.lea)/9)+Math.max(0,(anios-CN.DURA+1)/7),mot:(v.lea<=44?'desacuerdo':v.amb>=60?'ambicion':'cansancio')});
    if(v.cap>=70 && anios>=2 && !v.est) it.push({id:'cons_estrella',k,w:(v.cap-64)/9});
    if(aut>=2 && v.amb>=62 && v.lea<=46) it.push({id:'cons_complot',k,w:(v.amb-56)/9+(48-v.lea)/12});
  });
  const rivs=ks.filter(k=>c.m[k].amb>=46 && (CN.def(k)||{}).gasta);
  if(aut>=2 && rivs.length>=2){
    const a=U.pick(E,rivs), b=U.pick(E,rivs.filter(x=>x!==a));
    it.push({id:'cons_pugna',k:a,k2:b,w:.9});
  }
  if(aut>=1 && E.parl && E.parl.pm && y-(c.formado||1815)>=4){
    const malos=ks.filter(k=>c.m[k].cap<=40 || c.m[k].hon<=38);
    if(malos.length>=1) it.push({id:'cons_remodelacion',k:malos[0],k2:malos[1]||null,w:.5+malos.length*.35});
  }
  if(!it.length) return;
  const e=U.pesada(E,it,x=>x.w);
  if(!e) return;
  if(e.id==='cons_dimision' || e.id==='cons_complot' || e.id==='cons_escandalo') CN.candidatos(E,e.k,true);
  if(e.id==='cons_remodelacion'){ CN.candidatos(E,e.k,true); if(e.k2) CN.candidatos(E,e.k2,true); }
  S.Eventos.encolar(E,e.id,{k:e.k,k2:e.k2||null,mot:e.mot||null,extra:CN.tokens(E,e.k,e.k2)},5);
};

/* tokens de texto para los sucesos del Consejo */
CN.tokens = function(E,k,k2){
  const t={};
  const poner=(suf,kk)=>{
    const v=CN.dato(E,kk); if(!v) return;
    const c=CN.cargo(E,kk,v), f=v.sx==='F';
    t['mv'+suf]=c.t+' '+v.n; t['Mv'+suf]=U.cap(t['mv'+suf]);
    t['mn'+suf]=v.n; t['mp'+suf]=v.pila; t['mr'+suf]=c.rol; t['mc'+suf]=c.t;
    t['delM'+suf]=c.del+' '+v.n; t['alM'+suf]=c.al+' '+v.n;
    t['mel'+suf]=f?'ella':'él'; t['mlo'+suf]=f?'la':'lo'; t['mo'+suf]=f?'a':'o';
    const par=CN.partido(E,v); t['mpar'+suf]=par?par.toLowerCase():'sin partido';
  };
  if(k) poner('',k); if(k2) poner('2',k2);
  const lx=CN.lex(E); t.consejo=lx.n; t.Consejo=U.cap(lx.n); t.delConsejo=lx.del; t.alConsejo=lx.al; t.ministros=lx.mins;
  return t;
};

/* ── resumen para las pantallas ── */
CN.resumen = function(E){
  if(E.fase!=='reinando' || !E.cons) return null;
  return CN.carteras(E).map(def=>{
    const k=def.k, v=E.cons.m[k]; if(!v) return null;
    return {k, def, v, cargo:CN.cargo(E,k,v), e:CN.efecto(v), edad:CN.edad(E,v), serv:Math.max(1,E.anio-v.ent), par:CN.partido(E,v), ras:CN.rasgos(v)};
  }).filter(Boolean);
};
})();
