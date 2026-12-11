/* CASA REAL, S. A. — busca textos rotos (llaves sin resolver, undefined, NaN) en todos los eventos y resultados */
'use strict';
const {cargar}=require('./headless.js');
const C=cargar(); const S=C.S, U=C.U, D=C.D, EV=S.Eventos;
const N=+(process.argv[2]||6), seed0=+(process.argv[3]||50);
const malos=new Map();
const rx=/\{[^}\s]{1,24}\}|undefined|NaN|\[object|null\b/;
function chk(id,campo,txt){ if(typeof txt!=='string') return; const m=txt.match(rx); if(m){ const k=id+'|'+campo; if(!malos.has(k)) malos.set(k,txt.slice(Math.max(0,m.index-40),m.index+60)); } }
function clonar(E){ const t={libro:E.libro,ser:E.ser,gaceta:E.gaceta,informe:E.informe,golpesPrev:E.golpesPrev}; E.libro=[];E.ser=[];E.gaceta=null;E.informe=null;E.golpesPrev=[]; const c=JSON.parse(JSON.stringify(E)); Object.assign(E,t); c.gaceta={a:c.anio,nombre:'',items:[]}; return c; }
let vistos=0, resueltos=0;
/* eventos forzados que sólo existen con un contexto: se les prepara uno de prueba */
const casaRei=c=>(c.casas||[]).find(x=>x.est==='rei'&&x.pod>=1);
const PREP={
  plan_resultado:(c,ctx)=>{ ctx.id='superavit'; ctx.ok=true; ctx.a0=c.anio-4; ctx.a1=c.anio; },
  junta_plan:(c,ctx)=>{ ctx.ofertas=['superavit','fomento','paz']; },
  guerra_anio:(c,ctx)=>{ if(c.fase!=='reinando') return false; S.Guerra.declarar(c,{tipo:'nacional',dur:2}); },
  guerra_fin:(c,ctx)=>{ if(c.fase!=='reinando') return false; S.Guerra.declarar(c,{tipo:'nacional',dur:2}); ctx.res=['victoria','tablas','derrota'][c.anio%3]; ctx.neg=false; },
  guerra_vecino:(c,ctx)=>{ const h=casaRei(c); if(!h) return false; ctx.casa=h.id; },
  pacto_llamada:(c,ctx)=>{ const h=casaRei(c); if(!h) return false; ctx.casa=h.id; }
};
/* sucesos de la Corte: se les da el mismo contexto que les da S.Corte.sucesos */
const CKS=['A','S','B','L','P'];
['corte_conjura','corte_escandalo','corte_pretension','corte_consejo','corte_metedura','corte_rivalidad','corte_memorias'].forEach(id=>{
  PREP[id]=(c,ctx)=>{
    if(c.fase!=='reinando'||!c.cte) return false;
    const k=CKS[c.anio%5], k2=CKS[(c.anio+2)%5]; let ex=null;
    ctx.k=k; ctx.k2=id==='corte_rivalidad'?k2:null; ctx.exn=null;
    if(id==='corte_memorias'){ c.cte.ex.push({k,n:'Anselmo Barrada',rol:'general',art:'el',anio:c.anio-6,rencor:40}); ex=c.cte.ex.length-1; ctx.exn='Anselmo Barrada'; }
    ctx.extra=S.Corte.tokens(c,k,ctx.k2,ex);
  };
});
function revisar(E){
  const ids=Object.keys(D.EVID);
  for(const id of ids){
    const def=D.EVID[id];
    const ctx={};
    if(def.k==='prueba'){ if(def.esc&&def.esc.indexOf(E.meta.esc)<0) continue; if(E.fase!=='reinando') continue; }
    else { if(def.a && (E.anio<def.a[0]||E.anio>def.a[1])) continue; const fase=def.fase||'reinando'; if(fase!=='ambas'&&fase!==E.fase) continue; if(def.suj){ const s=def.suj(E); if(s==null) continue; ctx.suj=s; } if(def.cond){ try{ if(!def.cond(E,ctx)) continue; }catch(e){ continue; } } }
    const c=clonar(E);
    if(PREP[id] && PREP[id](c,ctx)===false) continue;
    let v=null;
    try{ v=EV.presentar(c,{k:def.k==='prueba'?'prueba':'def',id,ctx:{...ctx}}); }catch(e){ malos.set(id+'|EXC-present',e.message); continue; }
    if(!v) continue; vistos++;
    chk(id,'tit',v.tit); chk(id,'txt',v.txt); chk(id,'info',v.info);
    v.ops.forEach((o,i)=>{ chk(id,'op'+i,o.t); (o.chips||[]).forEach(ch=>chk(id,'chip'+i,ch.t)); });
    for(let i=0;i<v.ops.length;i++){
      if(v.ops[i].dis) continue;
      const cc=clonar(c); cc.ev.pend=JSON.parse(JSON.stringify(v));
      try{ EV.resolver(cc,i); resueltos++; const r=cc.ev.res; if(r){ chk(id,'res.x'+i,r.x); chk(id,'res.el'+i,r.elegida); chk(id,'res.tit'+i,r.tit); } }
      catch(e){ malos.set(id+'|EXC-resolver'+i,e.message+' '+(e.stack||'').split('\n')[1]); }
    }
  }
}
function jugar(i,esc,fu){
  const E=S.Estado.nueva({casa:'Valdemar',reino:'Alvernia',esc,fundador:fu,dif:'historica',seed:seed0+i});
  const rnd=U.mulberry(seed0+i);
  let g=0;
  while(E.fase!=='fin' && g++<400){
    let n=0; while((E.ev.pend||E.ev.res)&&n++<40){ if(E.ev.res){ EV.continuar(E); continue; } const ok=E.ev.pend.ops.map((o,i)=>(o.dis||o.fin)?-1:i).filter(i=>i>=0); EV.resolver(E,ok[Math.floor(rnd()*ok.length)]); }
    if(E.fase==='fin') break;
    if(E.anio%7===0 || E.anio===1815 || E.fase==='exilio'&&E.anio%11===0) revisar(E);
    const r=S.Tiempo.cerrar(E); if(r&&r.error) throw new Error(r.error);
  }
}
const ESCS=['continental','atlantico','alpino'], FUS=['restaurado','soldado','ilustrado','campechano'];
for(let i=0;i<N;i++){ try{ jugar(i,ESCS[i%3],FUS[i%4]); }catch(e){ console.log('EXC partida',i,e.stack.split('\n').slice(0,4).join(' | ')); } }
console.log('presentados',vistos,'resueltos',resueltos,'problemas',malos.size);
for(const [k,v] of malos) console.log(' -',k,'→',v.replace(/\n/g,' '));
