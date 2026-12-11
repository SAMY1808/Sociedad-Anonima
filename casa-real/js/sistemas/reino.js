/* CASA REAL, S. A. — el Estado: economía, presupuesto, deuda y acreedores */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const R = (S.Reino = {});

R.K_ING = .84;
R.base = E=> E.meta.ing * D.EP.tam(E.anio);
R.negocio = y=> U.interp([[1815,0],[1863,.12],[1900,.5],[1950,.9],[2026,1.5]],y);
R.tasa = function(E){
  const ing=Math.max(.5,E.rei.ing||R.base(E)), ratio=E.rei.de/ing;
  return U.clamp(.028 + .04*(E.rei.ac/100) + .01*Math.max(0,ratio-2.5), .02, .12);
};

/* ingresos del año (según política y estado de la economía) */
R.ingresos = function(E){
  const y=E.anio, pr=E.prog, rr=E.rei, esc=D.ESC[E.meta.esc], dif=D.DIFICULTAD[E.meta.dif];
  const base=R.base(E);
  const imp=[.82,1,1.22][pr.impuestos];
  const ecF=.55+rr.ec/100*.9;
  const lineas=[];
  const p1 = base*ecF*imp*(1+.12*rr.pg/100)*dif.ing*R.K_ING*D.EP.fisco(y)*(1+.05*E.reg);
  lineas.push(['Impuestos y aduanas', p1*(1-(rr.conc||0))]);
  if(rr.col>0) lineas.push(['Colonias', base*.10*rr.col/100*dif.ing]);
  if(esc.mod.negocio) lineas.push(['Balneario, juego y banca', base*R.negocio(y)*.3*(rr.ec/50)*dif.ing]);
  if(rr.conc>0) lineas.push(['Concesiones (canon)', base*.35*rr.conc]);
  return lineas;
};
R.gastos = function(E){
  const y=E.anio, pr=E.prog, rr=E.rei, esc=D.ESC[E.meta.esc];
  const base=R.base(E);
  const l=[];
  l.push(['Administración', .46*base*(1+.06*E.reg)]);
  l.push(['Ejército', base*[.10,.19,.33][pr.ejercito]*(1+.35*rr.ej/100)*esc.mod.ejercito]);
  l.push(['Lista civil (la Casa)', base*[.03,.06,.10][pr.esplendor]]);
  l.push(['Fomento', base*.06]);
  const soc=D.EP.social(y); if(soc>.004) l.push(['Obra social', base*soc*(E.reg>=2?1:.7)]);
  if(rr.col>0) l.push(['Administración colonial', base*.05*rr.col/30]);
  if(rr.gu>0) l.push(['Guerra', base*.32]);
  l.push(['Intereses de la deuda', R.tasa(E)*rr.de]);
  return l;
};
R.sum = l=> l.reduce((a,x)=>a+x[1],0);
R.presupuesto = function(E){
  const i=R.ingresos(E), g=R.gastos(E);
  return {ing:i, gas:g, ti:R.sum(i), tg:R.sum(g), bal:R.sum(i)-R.sum(g), tasa:R.tasa(E)};
};
R.lista = E=> R.gastos(E).find(x=>/Lista civil/.test(x[0]))[1];

/* cierre anual del Estado */
R.anio = function(E){
  const y=E.anio, EP=D.EP, rr=E.rei, pr=E.prog, esc=D.ESC[E.meta.esc];
  const base=R.base(E);
  const fom=EP.FOMENTOS.find(f=>f.k===pr.fomento)||{ec:.8,pg:.5};
  const fm=(esc.mod.negocio && (pr.fomento==='servicios'||pr.fomento==='finanzas'))?1.5:1;
  let ecm=0; E.mods.forEach(m=>{ if(m.e && m.e.ec) ecm+=m.e.ec; });
  const ecT = 48 + .22*(rr.pg-30) + 7*EP.ciclo(y) + 2.2*fom.ec*fm - .22*Math.max(0,rr.pr-55) - (rr.gu>0?7:0) + ecm + (esc.mod.mar&&pr.exterior!==2?1.5:0);
  rr.ec = U.clamp(rr.ec + .3*(ecT-rr.ec) + U.norm(E)*1.1, 5, 100);
  const pgMax=U.interp([[1815,30],[1860,42],[1900,62],[1950,78],[2000,92],[2026,100]],y);
  const gain=.24 + .22*fom.pg*fm + (pr.fomento==='educacion'?.25:0);
  rr.pg = Math.min(Math.max(rr.pg,pgMax), rr.pg+gain);
  if(rr.pg>pgMax) rr.pg=Math.max(pgMax,rr.pg-.5);
  /* ejército: se queda atrás si no se renueva */
  rr.ej = U.clamp(rr.ej + (((25+22*pr.ejercito)+(rr.ejB||0)) - rr.ej)*.15 + U.norm(E)*.4, 5, 100);
  rr.ejB = (rr.ejB||0)*.96;
  /* presupuesto */
  const pre=R.presupuesto(E);
  rr.ing=pre.ti; rr.gas=pre.tg; rr.bal=pre.bal; rr.tasaAct=pre.tasa;
  E.casa.lista = R.lista(E);
  rr.te += pre.bal;
  if(rr.te<0){ rr.de += -rr.te; rr.te=0; rr.ac=Math.min(100,rr.ac+2.5); rr.forzoso=(rr.forzoso||0)+1; } else rr.forzoso=0;
  const reserva = 1.0*base;
  if(rr.te>reserva && rr.de>0){ const pay=Math.min(rr.de, rr.te-reserva); rr.de-=pay; rr.te-=pay; }
  /* el superávit que sobra se gasta (los gobiernos no guardan): obras y afecto */
  const tope=2.2*base;
  rr.sobrante=0;
  if(rr.te>tope){ const ex=rr.te-tope; rr.te=tope; rr.sobrante=ex; rr.af=Math.min(40,rr.af+Math.min(2.5,ex/base*3)); }
  const ratio=rr.de/Math.max(.5,pre.ti);
  rr.ratio=ratio;
  rr.ac = U.clamp(rr.ac + (ratio>2.5 ? (ratio-2.5)*3.5 : -2.5), 0, 100);
  /* indicadores que se amortiguan */
  rr.es = Math.max(0, rr.es*.78);
  rr.af = Math.max(0, rr.af*.94 + (E.pil.P>62?.6:0));
  rr.gl = (rr.gl||0)*.7;
  rr.co = U.clamp(rr.co + (E.reg>=2?-.4:.6) + (pr.esplendor===2?.3:0) + (pr.prensa===2?-.5:0), 0, 100);
  rr.pt = U.clamp(rr.pt + ((50 + .1*(E.pil.S-50) + .08*(rr.ec-50) + (rr.gl||0)*.2) - rr.pt)*.15, 0, 100);
  rr.conc = Math.max(0,(rr.conc||0)*.992);
  if(rr.gu>0) rr.gu--;
  /* el mundo desmonta los imperios */
  if(rr.col>0 && y>1950) rr.col = Math.max(0, rr.col-1.4);
  return pre;
};

R.quiebra = E=> E.rei.de/Math.max(.5,E.rei.ing||R.base(E)) > 9 || E.rei.ac>=97;
})();
