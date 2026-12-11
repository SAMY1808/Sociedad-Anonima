/* CASA REAL, S. A. — la Casa sin trono: exilio, memoria, apoyo monárquico y restauración */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const EX = (S.Exilio = {});

/* épocas en que las repúblicas se desangran (ventanas de restauración): [desde, hasta, caída de estabilidad] */
EX.CRISIS = [[1871,1876,28],[1923,1927,12],[1931,1937,32],[1944,1951,18],[1967,1976,24],[1989,1997,28],[2008,2016,14]];
EX.K_REST = .05; EX.BASE = .001;
EX.estabilidadObj = function(y){
  let d=0; EX.CRISIS.forEach(c=>{ if(y>=c[0] && y<=c[1]) d+=c[2]; });
  return 66-d;
};
EX.pRestauracion = function(E){
  const x=E.ex; if(!x) return 0;
  const ventana=Math.max(0,(62-x.rep)/62);
  const apoyo=x.apoyo/100;
  const mem=x.memoria>18?1:.35;
  const dinero = S.Patri.neto(E) > 2*D.EP.tam(E.anio) ? 1 : .6;
  const heredero = S.Familia.mon(E) ? 1 : 0;
  /* un partido monárquico y una red de oficiales hacen que, cuando se abra la ventana, haya quien la aproveche */
  const emp=x.emp, empresa = emp ? 1 + .5*emp.pa/100 + .5*emp.co/100 : 1;
  return U.clamp(EX.BASE + EX.K_REST*ventana*apoyo*mem*dinero*heredero*empresa, 0, .35);
};

/* en el destierro la lista civil la sustituye la generosidad de los leales: crece con el apoyo y se apaga con el olvido */
EX.AYUDA = .55;
EX.ayuda = E=> E.ex ? D.EP.tam(E.anio)*D.ESC[E.meta.esc].cs*EX.AYUDA*(E.ex.apoyo/100) : 0;

/* cierre anual del exilio */
EX.anio = function(E){
  const x=E.ex; if(!x) return;
  const y=E.anio;
  x.anios++;
  /* la memoria se apaga sola; la gente olvida */
  const cuidado = x.cuidado||0, pa = (x.emp&&x.emp.pa)||0;
  x.memoria = U.clamp(x.memoria - 1.15 + cuidado*.35 + pa*.006, 0, 100);
  x.cuidado = Math.max(0,cuidado-1.2);
  x.apoyo = U.clamp(x.apoyo + ((.42*x.memoria + 10 + E.moral*1.2 + .12*pa) - x.apoyo)*.2 + U.norm(E)*1.2, 0, 100);
  /* la república va y viene */
  const obj=EX.estabilidadObj(y);
  x.rep = U.clamp(x.rep + (obj-x.rep)*.25 + U.norm(E)*2.2, 4, 100);
  /* la Empresa de la Restauración: lo que no se paga se pierde, y las campañas avanzan */
  if(S.Empresa) S.Empresa.anio(E);
  /* finanzas de la familia (sin lista civil) ya las calcula Patri.anio */
  E.rei.pr=0; E.rei.es=0;
  if(E.casa.ruina>=6){ S.Cronica.final(E,'ruina'); return; }
  if(x.memoria<=4 && x.anios>25 && !(E.ev.cola.length)){ S.Cronica.final(E,'olvido'); return; }
  /* ¿se abre una ventana? */
  if(!E.ev.cola.some(c=>c.id==='restauracion') && U.chance(E,EX.pRestauracion(E))){
    E.ev.cola.push({k:'def',id:'restauracion',ctx:{},pri:9});
  }
  x.hist.push({a:y, m:Math.round(x.memoria), ap:Math.round(x.apoyo), r:Math.round(x.rep)});
  if(x.hist.length>240) x.hist.shift();
};

/* regreso al trono: modo = 'incondicional' | 'garantias' */
EX.restaurar = function(E,modo,via){
  if(!E.ex) return E.reg;
  const x=E.ex, F=S.Familia, y=E.anio, emp=x.emp;
  const mon=F.mon(E);
  const era = y<1900?0 : y<1945?1 : 2;
  /* el régimen con el que se vuelve */
  let reg = modo==='garantias' ? (era===0?2:3) : (era===0?1:era===1?2:3);
  reg = Math.max(reg, Math.min(3, x.regCaida));
  if(era===2) reg = Math.max(3, reg);
  E.reg=reg; E.regDesde=y; E.fase='reinando';
  E.exilios=(E.exilios||[]); E.exilios.push({desde:x.desde, hasta:y, pais:x.pais, causa:x.causa, via:via||modo});
  E.ex=null;
  E.f.restaurada=(E.f.restaurada||0)+1;
  /* socios: arranque frágil pero abierto */
  const a=x.apoyo/100;
  E.pil={A:U.cl100(26+14*a), S:U.cl100(24+10*a), B:U.cl100(46+6*a), L:U.cl100(40+8*reg), P:U.cl100(40+30*a)};
  E.rei.pr=22; E.rei.es=0; E.rei.af=2;
  E.mods=[]; S.Socios.mod(E,{id:'restaurada',n:'Una corona recobrada',a:8,t:{P:+3,L:+1},ic:'corona'});
  S.Socios.mod(E,{id:'fragil',n:'Los republicanos no se han ido',a:10,t:{S:-2},e:{pr:+3},ic:'plaza'});
  /* parte del patrimonio vuelve (tierras devueltas, indemnización) */
  const dev=.25*x.perdido;
  E.casa.pat.tierras=(E.casa.pat.tierras||0)+dev*.6; E.casa.pat.arte=(E.casa.pat.arte||0)+dev*.1; E.casa.caja+=dev*.3;
  E.rei.te=Math.max(E.rei.te, 1.0*S.Reino.base(E));
  E.crisisInm=y;
  /* los accionistas de la Empresa de la Restauración cobran */
  if(S.Empresa) S.Empresa.liquidar(E,emp);
  E.gob = null; E.parl = null;
  if(reg>=1 && S.Parl) S.Parl.crear(E,'orden');
  else if(reg>=2){ E.gob='orden'; E.parl={mayoria:'orden',prox:y+U.ri(E,3,5)}; }
  F.reinado(E,mon,'restauración');
  E.casa.reyes[E.casa.reyes.length-1].rest=true;
  S.Cronica.anota(E,'restauracion','La Casa regresa al trono tras '+(y-x.desde)+' años de exilio ('+D.EP.REG[reg].n.toLowerCase()+').',5);
  E.f.ultRest=y;
  return reg;
};
})();
