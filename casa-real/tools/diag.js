/* diagnóstico: línea de tiempo de una partida con bot aleatorio (rápido) */
'use strict';
const {cargar}=require('./headless.js');
const C=cargar(); const S=C.S, U=C.U, D=C.D;
const seed=+(process.argv[2]||1), esc=process.argv[3]||'continental', fu=process.argv[4]||'ilustrado', paso=+(process.argv[5]||5), noAcc=process.argv[6]==='pasivo';
const E=S.Estado.nueva({casa:'Valdemar',reino:'Alvernia',esc,fundador:fu,dif:'historica',seed});
const rnd=U.mulberry(seed*77+5);
const reformas=process.argv[7]!=='sin-reforma';
function rp(){ let n=0; while((E.ev.pend||E.ev.res)&&n++<40){ if(E.ev.res){ S.Eventos.continuar(E); continue; } const p=E.ev.pend; const ok=p.ops.map((o,i)=>o.dis?-1:i).filter(i=>i>=0); const i=ok[Math.floor(rnd()*ok.length)]; if(p.prueba||p.k==='crisis') console.log('   >> '+E.anio+' '+p.tit+' → '+p.ops[i].t.slice(0,50)+(p.ops[i].p!=null?' (p='+p.ops[i].p.toFixed(2)+')':'')); S.Eventos.resolver(E,i); if(E.ev.res && (E.ev.res.cae||E.ev.res.prueba)) console.log('      resultado ok='+E.ev.res.ok+(E.ev.res.cae?' CAE':'')); } }
let g=0;
while(E.fase!=='fin' && g++<300){
  rp();
  if(!noAcc){ let k=0; while(E.aud>0&&k++<3){ const l=S.Acciones.lista(E).filter(a=>!a.dis&&!a.conOpciones&&a.id!=='ex_renuncia'&&(reformas||a.id!=='reforma')); if(!l.length) break; const a=l[Math.floor(rnd()*l.length)]; if(S.Acciones.hacer(E,a.id).error) break; } rp(); }
  if(E.fase==='fin') break;
  if(E.anio%paso===0 || E.fase!=='reinando'&&E.anio%paso===0){
    const p=E.pil, q=D.EP.req(E.anio).map(Math.round);
    const R=E.rei, T=D.EP.tam(E.anio);
    console.log(E.anio, E.fase[0], 'R'+E.reg, 'pil', [p.A,p.S,p.B,p.L,p.P].map(Math.round).join('/'), 'req', q.join('/'), 'cot', Math.round(E.cot), 'pr', Math.round(R.pr), 'es', Math.round(R.es), 'ec', Math.round(R.ec), 'te', (R.te/T).toFixed(1), 'de/ing', (R.de/Math.max(1,R.ing)).toFixed(1), 'neto', (S.Patri.neto(E)/T).toFixed(1), 'caja', (E.casa.caja/T).toFixed(1), E.ex?('mem '+Math.round(E.ex.memoria)+' ap '+Math.round(E.ex.apoyo)+' rep '+Math.round(E.ex.rep)):'', 'haz', S.Crisis.hazard(E).toFixed(2));
  }
  const r=S.Tiempo.cerrar(E); if(r.error) throw new Error(r.error);
}
console.log('FIN',E.anio,E.fin&&E.fin.tipo);
