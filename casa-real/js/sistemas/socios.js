/* CASA REAL, S. A. — los cinco socios: confianza, objetivos, brecha y cotización */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const SO = (S.Socios = {});
const K = ['A','S','B','L','P'];
SO.K_BRECHA = 3.5;

/* ── choques inmediatos y modificadores temporales ── */
SO.golpe = function(E,d,et){
  for(const k of K){
    if(d && d[k]){
      E.pil[k] = U.cl100(E.pil[k] + d[k]);
      if(E.golpes) E.golpes.push({k, v:d[k], et:et||'Suceso'});
    }
  }
};
SO.mod = function(E,m){
  const ex = E.mods.find(x=>x.id===m.id);
  if(ex){ ex.a = Math.max(ex.a, m.a); ex.t = m.t||ex.t; ex.e=m.e||ex.e; return ex; }
  const nm = {id:m.id, n:m.n, a:m.a, t:m.t||{}, e:m.e||{}, ic:m.ic||'corona', desde:E.anio};
  E.mods.push(nm); return nm;
};
SO.quitaMod = (E,id)=>{ E.mods = E.mods.filter(m=>m.id!==id); };
SO.tieneMod = (E,id)=> E.mods.some(m=>m.id===id);

/* ── el valor al que tiende cada socio (con la traza de por qué) ── */
SO.objetivos = function(E){
  const y=E.anio, EP=D.EP, F=S.Familia;
  const lai=EP.lai(y), dem=EP.dem(y), esp=EP.esp(y), med=EP.med(y);
  const M=F.mon(E)||{ca:50,cp:50,pi:50,vi:25,mar:40,ras:[]}, Co=F.cons(E);
  const R=E.rei, pr=E.prog, rg=E.reg;
  const tr={A:[],S:[],B:[],L:[],P:[]}, t={A:0,S:0,B:0,L:0,P:0};
  const add=(k,l,v)=>{ t[k]+=v; if(Math.abs(v)>=.05) tr[k].push([l,Math.round(v*10)/10]); };
  const ca = M.ca*.75 + (Co? Co.ca*.25 : M.ca*.25);
  const ing = Math.max(.5,R.ing||E.meta.ing*EP.tam(y));
  const ratio = R.de/ing;
  const gob = EP.GOB[E.gob] || null;
  const fom = EP.FOMENTOS.find(f=>f.k===pr.fomento)||{};
  const anosReg = Math.min(20, y-(E.regDesde||1815));

  const ahead=Math.max(0, rg - EP.regIdeal(y) - .45);
  /* Altar */
  add('A','Punto de partida',50);
  if(ahead>0) add('A','Reforma adelantada a su siglo', -4*ahead);
  add('A','Tradición de la época', 28*(1-lai));
  add('A','Política religiosa', (pr.iglesia-1)*13);
  add('A','Piedad del soberano', .25*(M.pi-50));
  add('A','El Estado pierde aura', -3*rg);
  add('A','Fasto de la Casa', (pr.esplendor-1)*2.5*(1-lai));
  /* Espada */
  add('S','Punto de partida',22);
  if(ahead>0) add('S','Reforma adelantada a su siglo', -5*ahead);
  add('S','Política militar', 14*pr.ejercito);
  add('S','Modernización del ejército', .22*R.ej);
  add('S','Mando del soberano', .12*(M.mar-50)+.08*(M.cp-50));
  add('S','El ejército jura a la nación', -4*rg);
  add('S','Gloria reciente', .3*(R.gl||0));
  if(pr.exterior===2) add('S','Orgullo de la expansión',4);
  if(R.ac>70) add('S','Sueldos atrasados',-5);
  /* Bolsa */
  add('B','Punto de partida',20);
  add('B','Economía', .32*R.ec);
  add('B','Progreso', .12*R.pg);
  add('B','Peso de la deuda', -Math.min(28, 5*Math.max(0,ratio-1.5)));
  add('B','Impuestos', -5*(pr.impuestos-1));
  add('B','Seguridad jurídica', 3*rg);
  add('B','Prensa económica', 2*(pr.prensa-1));
  if(fom.B) add('B','Fomento: '+fom.nom, fom.B);
  add('B','Inestabilidad', -.12*Math.max(0,R.pr-45));
  add('B','Corrupción', -.15*R.co);
  /* Ley */
  add('L','Punto de partida',4);
  add('L','Régimen político', 15*rg);
  add('L','Corrupción', -.18*R.co);
  add('L','Libertad de prensa', 3*(pr.prensa-1));
  add('L','Estado laico', 3*(1-pr.iglesia));
  add('L','Capacidad del soberano', .1*(M.cp-50));
  add('L','Costumbre constitucional', Math.min(8,.4*anosReg)*(rg>0?1:0));
  add('L','Prestigio', .05*(R.pt-50));
  /* Plaza */
  add('P','Punto de partida',34);
  add('P','Carisma de la Casa', .32*(ca-50));
  add('P','Prosperidad', .22*(R.ec-50));
  add('P','Malestar social', -.28*Math.max(0,R.pr-30));
  add('P','Escándalos', -.55*R.es);
  add('P','Fasto ('+(esp>0.2?'lo premia la época':esp<-0.2?'lo castiga la época':'la época es neutral')+')', esp*(pr.esplendor-1)*6);
  add('P','Impuestos', -4*(pr.impuestos-1));
  add('P','Libertad de prensa', 2.5*(pr.prensa-1));
  add('P','Servicio militar', -(y>1850?3:1.5)*(pr.ejercito-1));
  add('P','Afecto acumulado', .45*R.af);
  if(rg>=1) add('P','Símbolo nacional', 14*dem*(rg/4));
  if(pr.iglesia===2) add('P','Concordato mal visto', -7*lai);
  /* rasgos del soberano */
  (M.ras||[]).forEach(r=>{ const x=(D.RASGOS[r]||{}).t||{}; for(const k in x) add(k,'Rasgo: '+D.RASGOS[r].nom,x[k]); });
  /* orientación del gobierno (cuando el Estado no es sólo el rey) */
  if(gob && rg>=2){ for(const k in gob.e) add(k,'Gobierno: '+EP.nomGob(E.gob,y),gob.e[k]); }
  /* la voz de cada socio en la Corte */
  if(S.Corte) S.Corte.objetivos(E,add);
  /* y la de cada ministro en el Consejo */
  if(S.Consejo) S.Consejo.objetivos(E,add);
  /* y la de las grandes casas con título */
  if(S.Nobleza) S.Nobleza.objetivos(E,add);
  /* modificadores temporales */
  E.mods.forEach(m=>{ for(const k in m.t) add(k,m.n,m.t[k]); });
  return {t,tr};
};

/* ── brecha con lo que exige la época y cotización ── */
SO.brechas = function(E,y){
  const req=D.EP.req(y==null?E.anio:y), imp=D.EP.imp(y==null?E.anio:y);
  const g=K.map((k,i)=> Math.max(0, req[i]-E.pil[k]));
  const brecha=g.reduce((a,v,i)=>a+v*imp[i],0);
  return {req,imp,g,brecha};
};
SO.cot = function(E){
  const b=SO.brechas(E);
  const R=E.rei;
  const v = 100 - SO.K_BRECHA*b.brecha - .35*Math.max(0,R.pr-35) - .5*R.es + .12*(R.pt-50) + (E.reg>=3?2:0);
  return U.clamp(v,0,120);
};

/* ── actualización anual de los socios ── */
SO.anio = function(E){
  const {t,tr} = SO.objetivos(E);
  E.tr = tr; E.tgt = t;
  const rate=.33;
  const prev = {...E.pil};
  K.forEach(k=>{ E.pil[k] = U.cl100(E.pil[k] + (t[k]-E.pil[k])*rate + U.norm(E)*.6); });
  E.pilPrev = prev;
  /* los modificadores caducan */
  E.mods.forEach(m=>{ m.a--; });
  E.mods = E.mods.filter(m=> m.a>0);
  E.cot = SO.cot(E);
  return E.cot;
};

/* ── presión social (variable rápida) ── */
SO.presion = function(E){
  const y=E.anio, EP=D.EP, R=E.rei, pr=E.prog;
  const b=SO.brechas(E);
  const gP=b.g[4], gL=b.g[3], gB=b.g[2], gS=b.g[1];
  const mit=EP.REG[E.reg].mit;
  const ahead=Math.max(0, E.reg - EP.regIdeal(y) - .45);
  let pt = 8 + 4*ahead + .45*gP + .38*gL + .18*gB + .22*gS + 38*EP.rev(y)*(1-mit) + (pr.impuestos-1)*5 + Math.max(0,-EP.ciclo(y))*8;
  if(pr.prensa===0) pt -= 3;                        // la censura calla hoy…
  if(pr.prensa===0 && (R.resent||0)>0) pt += R.resent;  // …y cobra mañana
  E.mods.forEach(m=>{ if(m.e && m.e.pr) pt+=m.e.pr; });
  if(E.gob && E.reg>=2) pt += EP.GOB[E.gob].pr;
  R.pr = U.clamp(R.pr*.55 + pt*.45, 0, 100);
  if(pr.prensa===0) R.resent = Math.min(12,(R.resent||0)+.8); else R.resent=Math.max(0,(R.resent||0)-1.2);
  return R.pr;
};

/* proyección para el radar con control de año */
SO.reqEn = y=> D.EP.req(y);
SO.lista = E=> K.map((k,i)=>({k, v:E.pil[k], req:D.EP.req(E.anio)[i], t:(E.tgt||{})[k], tr:(E.tr||{})[k]||[]}));
})();
