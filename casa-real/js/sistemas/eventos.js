/* CASA REAL, S. A. — motor de eventos: cola, plantillas, efectos, azar y pruebas del siglo */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const EV = (S.Eventos = {});
D.EV = D.EV || []; D.EVID = D.EVID || {};
D.ev  = function(def){ def.k = def.k||'def'; D.EV.push(def); D.EVID[def.id]=def; return def; };
D.pru = function(def){ def.k='prueba'; D.EVID[def.id]=def; (D.PRU=D.PRU||[]).push(def); return def; };
const SOC=['A','S','B','L','P'];

/* ── cortesanos: cinco voces que cambian con cada reinado ── */
EV.nuevaCorte = function(E){
  const usados={}; E.corte={};
  SOC.forEach(k=>{
    let n, g=0; do{ n=U.pick(E,D.APELLIDOS); }while(usados[n] && g++<20);
    usados[n]=1; E.corte[k]={n};
  });
};
EV.voz = function(E,k){
  const r=D.EP.voz(k,E.anio), c=(E.corte&&E.corte[k])||{n:'Anónimo'};
  return {k, n:c.n, rol:r.rol, art:r.art, sx:r.sx, completo:r.art+' '+r.rol+' '+c.n, Completo:U.cap(r.art+' '+r.rol+' '+c.n), corto:U.cap(r.rol)};
};

/* ── plantillas ── */
EV.tokens = function(E,ctx){
  const F=S.Familia, mon=F.mon(E), con=F.cons(E), her=F.her(E);
  const suj = ctx && ctx.suj!=null ? F.P(E,ctx.suj) : null;
  const t={ anio:E.anio, reino:E.meta.reino, casa:E.meta.casa,
    M:F.ctx(E,mon), C:F.ctx(E,con), H:F.ctx(E,her), S:F.ctx(E,suj),
    rey:(mon&&mon.sx==='F')?'la reina':'el rey', Rey:(mon&&mon.sx==='F')?'La reina':'El rey', delRey:(mon&&mon.sx==='F')?'de la reina':'del rey', alRey:(mon&&mon.sx==='F')?'a la reina':'al rey',
    sup:(mon&&mon.sx==='F')?'Su Majestad':'Su Majestad', consorte:(mon&&mon.sx==='F')?'su esposo':'su esposa',
    patron:(D.EP.POTENCIAS.find(p=>p.k===E.rei.patron)||{n:'una potencia amiga'}).n,
    periodico:S.Gaceta?S.Gaceta.nombre(E):'La Gaceta', dolencia:(D.DOLENCIAS.find(d=>d.k===E.casa.dolK)||{nom:'el mal'}).nom
  };
  SOC.forEach(k=>{ const v=EV.voz(E,k); t['v'+k]=v.completo; t['V'+k]=v.Completo; t['v'+k+'n']=v.n; t['v'+k+'r']=v.rol; });
  if(ctx && ctx.casaVieja) t.casaVieja=ctx.casaVieja;
  if(ctx && ctx.casaNueva) t.casaNueva=ctx.casaNueva;
  t.casaOrigen=E.meta.casaOrigen||E.meta.casa;
  if(S.Parl && S.Parl.tokens) Object.assign(t,S.Parl.tokens(E));
  if(ctx && ctx.extra) Object.assign(t,ctx.extra);
  return t;
};
EV.tpl = (E,s,ctx)=> U.tpl(typeof s==='function'? s(E,ctx) : s, EV.tokens(E,ctx));

/* ── efectos ── */
EV.persona = function(E,id,d){
  const p=S.Familia.P(E,id); if(!p||!d) return;
  for(const k in d){ if(k==='sa'||k==='ca'||k==='cp'||k==='pi'||k==='vi'||k==='mar') p[k]=U.clamp(p[k]+d[k],3,100); }
};
EV.aplicar = function(E,e,ctx,et){
  if(!e) return;
  if(typeof et==='function' || (et && et.indexOf('{')>=0)) et=EV.tpl(E,et,ctx);
  const T=D.EP.tam(E.anio), r=E.rei, soc={}, F=S.Familia;
  for(const k in e){
    const v=e[k];
    switch(k){
      case 'A':case 'S':case 'B':case 'L':case 'P': soc[k]=v; break;
      case 'pr': r.pr=U.clamp(r.pr+v,0,100); break;
      case 'es': r.es=U.clamp(r.es+v,0,100); break;
      case 'te': r.te+=v*T; break;
      case 'de': r.de=Math.max(0,r.de+v*T); break;
      case 'cx': E.casa.caja+=v*T; break;
      case 'ec': r.ec=U.clamp(r.ec+v,0,100); break;
      case 'pg': r.pg=U.clamp(r.pg+v,0,100); break;
      case 'pt': r.pt=U.clamp(r.pt+v,0,100); break;
      case 'ej': r.ejB=(r.ejB||0)+v; r.ej=U.clamp(r.ej+v*.6,0,100); break;
      case 'ac': r.ac=U.clamp(r.ac+v,0,100); break;
      case 'co': r.co=U.clamp(r.co+v,0,100); break;
      case 'af': r.af=U.clamp(r.af+v,0,40); break;
      case 'gl': r.gl=(r.gl||0)+v; break;
      case 'col': r.col=U.clamp(r.col+v,0,100); break;
      case 'gu': r.gu=Math.max(r.gu||0,v); break;
      case 'conc': r.conc=U.clamp((r.conc||0)+v,0,.4); break;
      case 'm': E.moral+=v; break;
      case 'rel': if(r.patron && E.pot[r.patron]) E.pot[r.patron].rel=U.clamp(E.pot[r.patron].rel+v,0,100); break;
      case 'pat': for(const c in v){ E.casa.pat[c]=Math.max(0,(E.casa.pat[c]||0)+v[c]*T); } break;
      case 'mon': EV.persona(E,E.casa.mon,v); break;
      case 'suj': EV.persona(E,ctx&&ctx.suj,v); break;
      case 'her': EV.persona(E,E.casa.her,v); break;
      case 'ex': if(E.ex){ for(const c in v) E.ex[c]=U.clamp((E.ex[c]||0)+v[c],0,100); } break;
      case 'emp': if(E.ex && S.Empresa) S.Empresa.aplicar(E,v); break;
      case 'log': S.Cronica.anota(E,'suceso',EV.tpl(E,v,ctx),1); break;
    }
  }
  S.Socios.golpe(E,soc,et);
};

/* fotografía para mostrar qué cambió */
EV.snap = function(E){
  const x=E.fase==='exilio' && E.ex, em=x && x.emp;
  return { A:E.pil.A,S:E.pil.S,B:E.pil.B,L:E.pil.L,P:E.pil.P, pr:E.rei.pr, es:E.rei.es, te:E.rei.te, de:E.rei.de, cx:E.casa.caja,
           af:E.rei.af, reg:E.reg, cot:S.Socios.cot(E), mor:E.moral, pt:E.rei.pt, ec:E.rei.ec,
           xm:x?x.memoria:null, xa:x?x.apoyo:null, xr:x?x.rep:null, ej:em?em.ej:null, co:em?em.co:null, pa:em?em.pa:null };
};
/* los cambios de un asunto a chips; `xd` son los chips propios de la acción (si traen la Empresa, se descartan los genéricos) */
EV.unir = function(base,xd){
  if(!xd || !xd.length) return base;
  const emp=xd.some(c=>c.k==='emp');
  return (emp ? base.filter(c=>String(c.k).indexOf('emp_')!==0) : base).concat(xd);
};
EV.delta = function(a,E){
  const b=EV.snap(E), d=[];
  SOC.forEach(k=>{ const v=Math.round(b[k]-a[k]); if(v) d.push({k, v, t:D.EP.SOC[k].nom, bien:v>0}); });
  const T=D.EP.tam(E.anio);
  const m=(k,t,sc,inv)=>{ const v=(b[k]-a[k]); if(Math.abs(v)>=(sc?.05*T:1)){ d.push({k, v:sc?Math.round(v*10)/10:Math.round(v), t, bien:inv? v<0 : v>0, m:!!sc}); } };
  m('te','Tesoro',true); m('de','Deuda',true,true); m('cx','Caja de la Casa',true); m('pr','Presión',false,true); m('es','Escándalo',false,true);
  const dc=b.cot-a.cot; if(Math.abs(dc)>=1) d.push({k:'cot', v:Math.round(dc*10)/10, t:'Cotización', bien:dc>0, dec:true});
  /* el exilio: memoria, apoyo, la república y las divisiones de la Empresa */
  if(a.xm!=null && b.xm!=null){
    const x=(k,t,inv)=>{ const v=Math.round(b[k]-a[k]); if(v) d.push({k:'ex_'+k, v, t, bien:inv? v<0 : v>0}); };
    x('xm','Memoria'); x('xa','Apoyo'); x('xr','Estabilidad república',true);
    if(a.ej!=null && b.ej!=null && S.Empresa) ['ej','co','pa'].forEach(k=>{ const v=Math.round(b[k]-a[k]); if(v) d.push({k:'emp_'+k, v, t:S.Empresa.nom(k,E.anio), bien:v>0}); });
  }
  if(b.reg!==a.reg) d.push({k:'reg', v:b.reg-a.reg, t:'Régimen', bien:true, txt:D.EP.REG[b.reg].corto});
  return d;
};

/* chips con el efecto prometido de una opción (lo seguro; lo incierto se marca con ⚄) */
EV.chips = function(E,e,az){
  const out=[], T=D.EP.tam(E.anio);
  if(e){
    SOC.forEach(k=>{ if(e[k]){ const v=e[k]; out.push({k, t:D.EP.SOC[k].nom, a:(v>0?'▲':'▼').repeat(Math.min(3,Math.ceil(Math.abs(v)/4))), bien:v>0}); } });
    const mo=(k,t,inv)=>{ if(e[k]){ const v=e[k]*T; out.push({k, t, a:(v>0?'+':'−')+U.fmt(Math.abs(v), Math.abs(v)<10?1:0)+' M', bien:inv? v<0 : v>0}); } };
    mo('te','Tesoro'); mo('cx','Caja'); mo('de','Deuda',true);
    const fl=(k,t,inv)=>{ if(e[k]){ const v=e[k]; out.push({k,t,a:(v>0?'▲':'▼').repeat(Math.min(3,Math.ceil(Math.abs(v)/6))), bien:inv? v<0 : v>0}); } };
    fl('pr','Presión',true); fl('es','Escándalo',true); fl('af','Afecto'); fl('ec','Economía'); fl('pg','Progreso'); fl('pt','Prestigio'); fl('co','Corrupción',true);
    if(e.m) out.push({k:'m', t:'Conciencia', a:(e.m>0?'▲':'▼'), bien:e.m>0});
  }
  if(az && az.length) out.push({k:'az', t:'Azar', a:'⚄', bien:null});
  return out;
};

/* ── elegibilidad y sorteo ── */
EV.elegible = function(E,def,ctxOut){
  const fase = def.fase||'reinando';
  if(fase!=='ambas' && fase!==E.fase) return false;
  if(def.a && (E.anio<def.a[0] || E.anio>def.a[1])) return false;
  if(def.esc && def.esc.indexOf(E.meta.esc)<0) return false;
  if(def.rg && (E.reg<def.rg[0] || E.reg>def.rg[1])) return false;
  if(def.uniq && E.ev.hechos[def.id]!=null) return false;
  const cd = def.cd==null ? 8 : def.cd;
  if(cd>0 && E.ev.hechos[def.id]!=null && E.anio-E.ev.hechos[def.id] < cd) return false;
  const ctx={};
  if(def.suj){ const id=def.suj(E); if(id==null) return false; ctx.suj=id; }
  if(def.cond && !def.cond(E,ctx)) return false;
  if(ctxOut) Object.assign(ctxOut,ctx);
  return true;
};
EV.pool = function(E){
  return D.EV.filter(d=>d.k==='def' && !d.forzado && EV.elegible(E,d));
};
EV.encolar = function(E,id,ctx,pri){
  const def=D.EVID[id]; if(!def){ return false; }
  E.ev.cola.push({k:def.k==='prueba'?'prueba':'def', id, ctx:ctx||{}, pri:pri||def.pri||3});
  return true;
};
/* fatiga: cada vez que sale un suceso pesa menos en el sorteo; los que aún no han salido pesan algo más */
EV.FAT = .40;
EV.NOVEDAD = 1.30;
EV.sorteo = function(E){
  const pool=EV.pool(E); if(!pool.length) return [];
  const dif=D.DIFICULTAD[E.meta.dif];
  const out=[], usados={};
  const p1 = .46*(E.fase==='exilio'?1.1:1), p2=.15;
  const n = U.chance(E,p1) ? (U.chance(E,p2)?2:1) : 0;
  for(let i=0;i<n;i++){
    const cand=pool.filter(d=>!usados[d.id] && !(out.length && d.tipo===out[0].tipo && d.tipo!=='fam'));
    const def=U.pesada(E,cand,d=>{ const ctx={}; if(d.suj){ const id=d.suj(E); if(id==null) return 0; ctx.suj=id; } const w=typeof d.w==='function'? d.w(E,ctx):(d.w==null?1:d.w); const n=(E.ev.cuenta&&E.ev.cuenta[d.id])||0; return w*(n? 1/(1+EV.FAT*n) : EV.NOVEDAD); });
    if(!def) break;
    const ctx={}; if(def.suj) ctx.suj=def.suj(E);
    usados[def.id]=1;
    out.push({k:'def', id:def.id, ctx, pri:def.pri||3, tipo:def.tipo});
  }
  return out;
};

/* ── presentar y resolver ── */
EV.opsDe = (E,def,ctx)=> typeof def.ops==='function' ? def.ops(E,ctx) : def.ops;
EV.presentar = function(E,ent){
  if(ent.k==='crisis') return S.Crisis.presentar(E,ent);
  const def=D.EVID[ent.id]; if(!def) return null;
  /* un suceso encolado en otra fase (p. ej. un evento del exilio cuando la Casa ya ha vuelto) se descarta */
  if(ent.k==='prueba' ? E.fase!=='reinando' : (def.fase ? (def.fase!=='ambas' && def.fase!==E.fase) : (!def.forzado && E.fase!=='reinando'))) return null;
  const ctx=ent.ctx||{};
  const ops=EV.opsDe(E,def,ctx);
  const vista={ k:ent.k, id:def.id, tit:EV.tpl(E,def.tit,ctx), ic:def.ic||'corona', tipo:def.tipo||'dom', anio:E.anio, ctx,
    txt:EV.tpl(E,def.txt,ctx), info:def.info?EV.tpl(E,def.info,ctx):null, vista:def.vista||null, ops:[] };
  ops.forEach((op,ix)=>{
    let dis=null;
    if(op.cond){ const c=op.cond(E,ctx); if(c===false) return; if(typeof c==='string') dis=c; }
    const o={ ix, t:EV.tpl(E,op.t,ctx), v:op.v||null, chips:EV.chips(E,op.e,op.az), dis, azar:!!(op.az&&op.az.length), oro:!!op.oro, fin:!!op.fin };
    if(ent.k==='prueba'){ o.p=S.Crisis.pPrueba(E,def,op); o.pcat=S.Crisis.catProb(E,o.p); }
    vista.ops.push(o);
  });
  if(ent.k==='prueba'){ vista.prueba=true; vista.amenaza=Math.round(S.Crisis.amenaza(E,def)); }
  return vista;
};
EV.siguiente = function(E){
  if(E.ev.pend) return E.ev.pend;
  while(E.ev.cola.length){
    let bi=0; E.ev.cola.forEach((x,i)=>{ if((x.pri||3)>(E.ev.cola[bi].pri||3)) bi=i; });
    const ent=E.ev.cola.splice(bi,1)[0];
    let v=null;
    /* un suceso cuyo texto falla (porque el estado cambió entre encolarlo y verlo) se descarta y se anota en T.errores: la partida no se atasca */
    try{ v=EV.presentar(E,ent); }
    catch(x){
      const T=S.Tiempo; if(T && T.errores && T.errores.length<50) T.errores.push('presentar '+(ent&&ent.id)+': '+(x&&x.stack?x.stack.split('\n').slice(0,3).join(' | '):String(x)));
      if(typeof console!=='undefined') console.error('[Casa Real] no se pudo presentar '+(ent&&ent.id), x);
    }
    if(v && v.ops.length){ E.ev.pend=v; return v; }
  }
  return null;
};
EV.resolver = function(E,i){
  const pend=E.ev.pend; if(!pend) return null;
  if(pend.k==='crisis') return S.Crisis.resolver(E,i);
  const def=D.EVID[pend.id], ctx=pend.ctx||{};
  const ops=EV.opsDe(E,def,ctx);
  const vo=pend.ops[i]; if(!vo) return null;
  const op=ops[vo.ix]; if(!op) return null;
  const snap=EV.snap(E);
  let x = op.x ? EV.tpl(E,op.x,ctx) : '';
  let ok=null;
  if(pend.k==='prueba'){
    const r=S.Crisis.resolverPrueba(E,def,op,ctx);
    ok=r.ok; if(r.x) x=(x?x+' ':'')+r.x;
  } else {
    EV.aplicar(E,op.e,ctx,def.tit);
    if(op.az && op.az.length){
      const roll=U.r(E); let acum=0;
      for(const b of op.az){
        acum+=b.p;
        if(roll<acum){ EV.aplicar(E,b.e,ctx,def.tit); if(b.x) x=(x?x+' ':'')+EV.tpl(E,b.x,ctx); if(b.f) Object.assign(E.f,b.f); if(b.fx) b.fx(E,ctx); if(b.sig) EV.encolar(E,b.sig,ctx); ok=!!b.ok; break; }
      }
    }
  }
  if(op.f) Object.assign(E.f,op.f);
  if(op.mod) S.Socios.mod(E,op.mod);
  if(op.reg && pend.k!=='prueba') for(let k=0;k<op.reg;k++) S.Regimen.reformar(E,def.tit);
  if(op.abd) { const r=S.Familia.abdicar(E); if(r){ S.Cronica.anota(E,'abdica','Abdica '+S.Familia.nombreCompleto(E,r.viejo)+' en '+S.Familia.nombreCompleto(E,r.nuevo)+'.',3); } }
  if(op.sig) EV.encolar(E,op.sig,ctx);
  let xd=[], xref=null;
  if(op.fx){
    const fr=op.fx(E,ctx);
    if(typeof fr==='string') x=(x?x+' ':'')+fr;
    else if(fr && typeof fr==='object'){ if(fr.x) x=(x?x+' ':'')+fr.x; if(fr.delta) xd=xd.concat(fr.delta); if(fr.ref) xref=fr.ref; }
  }
  if(def.cr || op.cr) S.Cronica.anota(E,'decision',EV.tpl(E,op.cr||def.cr,ctx),2);
  E.ev.hechos[def.id]=E.anio;
  E.ev.cuenta=E.ev.cuenta||{}; E.ev.cuenta[def.id]=(E.ev.cuenta[def.id]||0)+1;
  E.moral += (op.m||0);
  E.ev.pend=null;
  S.Familia.actualizaHeredero(E);
  E.ev.res = { tit:pend.tit, ic:pend.ic, elegida:vo.t, v:vo.v, x, delta:EV.unir(EV.delta(snap,E),xd), ok, prueba:pend.k==='prueba' };
  if(xref) E.ev.res.ref=xref;
  return E.ev.res;
};
EV.continuar = function(E){
  E.ev.res=null;
  return EV.siguiente(E);
};
})();
