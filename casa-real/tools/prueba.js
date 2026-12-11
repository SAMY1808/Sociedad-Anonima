/* humo: una partida con elecciones al azar, para cazar errores */
'use strict';
const {cargar}=require('./headless.js');
const C=cargar(); const S=C.S, U=C.U, D=C.D;
const seed=+(process.argv[2]||1), esc=process.argv[3]||'continental', fu=process.argv[4]||'ilustrado', dif=process.argv[5]||'historica';
const E=S.Estado.nueva({casa:'Valdemar',reino:'Alvernia',esc,fundador:fu,dif,seed});
const rnd=U.mulberry(seed*7+3);
let guard=0;
function resolverPendiente(){
  let n=0;
  while((E.ev.pend||E.ev.res) && n++<40){
    if(E.ev.res){ S.Eventos.continuar(E); continue; }
    const p=E.ev.pend; const op=Math.floor(rnd()*p.ops.length);
    let o=p.ops[op]; if(o.dis){ const l=p.ops.map((x,i)=>x.dis?-1:i).filter(i=>i>=0); if(!l.length) throw new Error('sin opciones: '+p.id); const j=l[Math.floor(rnd()*l.length)]; S.Eventos.resolver(E,j); } else S.Eventos.resolver(E,op);
  }
}
try{
  while(E.fase!=='fin' && guard++<400){
    resolverPendiente();
    // acciones al azar
    let k=0; while(E.aud>0 && k++<3){
      const l=S.Acciones.lista(E).filter(a=>!a.dis && !a.conOpciones);
      if(!l.length) break; const a=l[Math.floor(rnd()*l.length)];
      const r=S.Acciones.hacer(E,a.id); if(r.error) break;
    }
    resolverPendiente();
    if(E.fase==='fin') break;
    const r=S.Tiempo.cerrar(E); if(r.error) throw new Error(r.error);
  }
  console.log('FIN', E.anio, E.fase, E.fin&&E.fin.tipo, 'reg',E.reg,'cot',Math.round(E.cot),'casas',S.Casas.contar(E));
}catch(e){ console.log('ERROR en',E.anio,e.stack); process.exit(1); }
