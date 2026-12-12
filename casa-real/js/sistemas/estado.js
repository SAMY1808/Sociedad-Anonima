/* CASA REAL, S. A. — constructor de partidas: de las opciones del jugador al estado completo del juego */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const ES = (S.Estado = {});

/* nombres al azar para la pantalla de fundación */
ES.nombresAzar = function(rnd){
  const p=D.PROPIOS[Math.floor(rnd()*D.PROPIOS.length)];
  return {casa:p.casa, reino:p.reino};
};
ES.copiar = E=> JSON.parse(JSON.stringify(E));

ES.nueva = function(o){
  o=o||{};
  const escK=o.esc||'continental', fuK=o.fundador||'ilustrado', difK=o.dif||'historica';
  const esc=D.ESC[escK], fu=D.FUNDADORES[fuK];
  const seed=((o.seed!=null)?o.seed:Math.floor(Math.random()*2147483647))|0;
  const pro=D.PROPIOS[0];
  const casaN=(o.casa||pro.casa).trim()||pro.casa, reinoN=(o.reino||pro.reino).trim()||pro.reino;
  const T=D.EP.tam(1815);
  const E={
    v:1, rs:seed, seed,
    meta:{ casa:casaN, casaOrigen:null, reino:reinoN, esc:escK, dif:difK, fundador:fuK, ing:esc.ing, rel:esc.rel,
           creada:Date.now(), escudo:U.hash(casaN+'|'+reinoN+'|'+seed) },
    anio:1815, finAnio:2026, fase:'reinando',
    reg:0, regDesde:1815, suc:esc.suc, gob:null, gobDesde:null, parl:null,
    pil:{ A:U.cl100(esc.pil.A+(fu.pil.A||0)), S:U.cl100(esc.pil.S+(fu.pil.S||0)), B:U.cl100(esc.pil.B+(fu.pil.B||0)), L:U.cl100(esc.pil.L+(fu.pil.L||0)), P:U.cl100(esc.pil.P+(fu.pil.P||0)) },
    pilPrev:null, cot:0, tr:null, tgt:null,
    prog:{ ejercito:1, impuestos:1, iglesia:1, prensa:0, esplendor:1, fomento: escK==='atlantico'?'comercio':'campo', exterior:escK==='continental'?1:0 },
    rei:{ te:esc.te*T, de:esc.de*T, ec:esc.ec, pg:esc.pg, ej:esc.ej, ejB:0, pr:28, es:0, pt:50, ac:10, co:25, af:4, gl:0, col:esc.col, gu:0, conc:0,
          patron:null, ing:0, gas:0, bal:0, resent:0, ratio:0 },
    casa:{ p:{}, sig:1, mon:null, her:null, reg:null, reyes:[], caja:({continental:2,atlantico:3,alpino:.6})[escK]*T, pat:{...esc.pat},
           lista:0, dolK:null, lema:null, rend:0, gasto:0, vivos:0, ruina:0, deuda:0 },
    casas:[], ali:{}, pot:{}, mercado:null, mods:[], f:{}, ev:{cola:[], pend:null, res:null, resAcc:null, hechos:{}},
    libro:[], ser:[], moral:0, aud:0, golpes:[], golpesPrev:[], corte:{}, cdAcc:{}, exilios:[], ex:null, fin:null, informe:null, gaceta:null, crisisInm:null
  };
  E.casa.dolK = U.pick(E,['hemofilia','melancolia','degeneracion']);
  E.casa.lema = U.pick(E,D.LEMAS);
  S.Casas.generar(E);
  S.Eventos.nuevaCorte(E);
  S.Familia.fundar(E);
  /* las condiciones iniciales se mezclan con lo que el reino «debería» sentir ya */
  const pre=S.Reino.presupuesto(E);
  E.rei.ing=pre.ti; E.rei.gas=pre.tg; E.rei.bal=pre.bal;
  E.casa.lista=S.Reino.lista(E);
  const ob=S.Socios.objetivos(E);
  ['A','S','B','L','P'].forEach(k=>{ E.pil[k]=U.cl100(.45*E.pil[k] + .55*ob.t[k]); });
  E.pilPrev={...E.pil};
  const ob2=S.Socios.objetivos(E); E.tgt=ob2.t; E.tr=ob2.tr;
  E.cot=S.Socios.cot(E);
  if(S.Plan) S.Plan.migrar(E); if(S.Guerra) S.Guerra.migrar(E); if(S.Corte) S.Corte.migrar(E);
  if(S.Consejo) S.Consejo.migrar(E,true);
  if(S.Nobleza) S.Nobleza.migrar(E,true);
  if(S.Heraldica) S.Heraldica.migrar(E);
  if(S.Sucesion) S.Sucesion.migrar(E);
  if(S.Rama) S.Rama.migrar(E);
  S.Tiempo.inicioPartida(E);
  return E;
};
})();
