/* CASA REAL, S. A. — audiencias: lo que puedes hacer cada año (la caja de herramientas cambia con la época) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const AC = (S.Acciones = {});
D.ACC = D.ACC || []; D.ACCID = D.ACCID || {};
D.acc = function(def){ D.ACC.push(def); D.ACCID[def.id]=def; return def; };
const EV = ()=>S.Eventos;

AC.CATS = [
  {k:'casa', n:'La Casa',     ic:'corona'},
  {k:'gob',  n:'Gobierno',    ic:'ley'},
  {k:'fin',  n:'Finanzas',    ic:'bolsa'},
  {k:'ext',  n:'Exterior',    ic:'espada'},
  {k:'img',  n:'Imagen',      ic:'plaza'},
  {k:'emp',  n:'La Empresa',  ic:'bolsa'}
];

const EE = (E,e)=> typeof e==='function' ? e(E) : e;
AC.nom  = (E,def)=> EV().tpl(E, typeof def.nom==='function' ? def.nom(E) : def.nom, {});
AC.desc = (E,def)=> EV().tpl(E, typeof def.d==='function' ? def.d(E) : (def.d||''), {});
AC.costo = function(E,def){
  const c = typeof def.costo==='function' ? def.costo(E) : (def.costo||{});
  const T=D.EP.tam(E.anio);
  return {te:(c.te||0)*T, cx:(c.cx||0)*T};
};
AC.costoTxt = function(E,def,extra){
  const c=AC.costo(E,def), a=[];
  if(c.te) a.push(U.M(c.te)+' del Tesoro');
  if(c.cx) a.push(U.M(c.cx)+' de la Casa');
  return a.join(' · ');
};

/* ¿está en el catálogo de este año? */
AC.enCatalogo = function(E,def){
  const fase=def.fase||'reinando';
  if(fase!=='ambas' && fase!==E.fase) return false;
  if(def.a && (E.anio<def.a[0] || E.anio>def.a[1])) return false;
  if(def.rg && (E.reg<def.rg[0] || E.reg>def.rg[1])) return false;
  if(def.esc && def.esc.indexOf(E.meta.esc)<0) return false;
  if(def.vis && !def.vis(E)) return false;
  return true;
};
/* ¿se puede hacer ahora? → null si sí, o el motivo */
AC.razon = function(E,def){
  if(E.ev.pend || E.ev.res) return 'Resuelve primero el asunto pendiente.';
  const aud=def.aud||1;
  if(E.aud<aud) return 'No te quedan audiencias este año.';
  const c=AC.costo(E,def);
  if(c.te>E.rei.te+1e-9) return 'El Tesoro no alcanza ('+U.M(c.te)+').';
  if(c.cx>E.casa.caja+1e-9) return 'La caja de la Casa no alcanza ('+U.M(c.cx)+').';
  if(def.cd && E.cdAcc && E.cdAcc[def.id]!=null && E.anio-E.cdAcc[def.id]<def.cd) return 'Se hizo hace poco (espera '+(def.cd-(E.anio-E.cdAcc[def.id]))+' año'+(def.cd-(E.anio-E.cdAcc[def.id])>1?'s':'')+').';
  if(def.cond){ const r=def.cond(E); if(r===false) return 'Ahora no es posible.'; if(typeof r==='string') return r; }
  return null;
};
AC.lista = function(E){
  return D.ACC.filter(d=>AC.enCatalogo(E,d)).map(d=>({
    id:d.id, cat:d.cat, nom:AC.nom(E,d), ic:d.ic||'corona', d:AC.desc(E,d), aud:d.aud||1, costo:AC.costo(E,d), costoTxt:AC.costoTxt(E,d),
    dis:AC.razon(E,d), conOpciones:!!d.opciones, chips:EV().chips(E,EE(E,d.e),d.az), hecho:(E.cdAcc&&E.cdAcc[d.id]===E.anio)
  }));
};
AC.opciones = function(E,id){
  const def=D.ACCID[id]; if(!def || !def.opciones) return [];
  const T=D.EP.tam(E.anio);
  return def.opciones(E).map(o=>{
    const ch=EV().chips(E,EE(E,o.e),o.az);
    if(o.chipsX){ const cx=typeof o.chipsX==='function' ? o.chipsX(E) : o.chipsX; (cx||[]).forEach(c=>ch.push(c)); }
    if(o.costo){
      if(o.costo.te) ch.unshift({k:'costo',t:'Cuesta',a:U.M(o.costo.te*T)+' del Tesoro',bien:null});
      if(o.costo.cx) ch.unshift({k:'costo',t:'Cuesta',a:U.M(o.costo.cx*T)+' de la Casa',bien:null});
    }
    return {...o, t:EV().tpl(E,o.t,{}), chips:ch};
  });
};
AC.hacer = function(E,id,arg){
  const def=D.ACCID[id]; if(!def) return {error:'Acción desconocida.'};
  if(!AC.enCatalogo(E,def)) return {error:'Ya no está disponible.'};
  const r=AC.razon(E,def); if(r) return {error:r};
  const T=D.EP.tam(E.anio);
  let opt=null;
  if(def.opciones){ opt=def.opciones(E).find(o=>o.k===arg); if(!opt) return {error:'Elige una opción.'}; if(opt.dis) return {error:opt.dis}; }
  const c=AC.costo(E,def);
  const oc=opt&&opt.costo ? {te:(opt.costo.te||0)*T, cx:(opt.costo.cx||0)*T} : {te:0,cx:0};
  if(oc.te>E.rei.te-c.te+1e-9) return {error:'El Tesoro no alcanza.'};
  if(oc.cx>E.casa.caja-c.cx+1e-9) return {error:'La caja de la Casa no alcanza.'};
  E.rei.te-=c.te+oc.te; E.casa.caja-=c.cx+oc.cx;
  const snap=EV().snap(E);
  const ctx={};
  EV().aplicar(E,EE(E,def.e),ctx,AC.nom(E,def));
  if(opt && opt.e) EV().aplicar(E,EE(E,opt.e),ctx,AC.nom(E,def));
  const az = (opt&&opt.az) || def.az;
  let extra='';
  if(az && az.length){
    const roll=U.r(E); let acum=0;
    for(const b of az){ acum+=b.p; if(roll<acum){ EV().aplicar(E,b.e,ctx,AC.nom(E,def)); if(b.fx) b.fx(E,ctx); if(b.x) extra=EV().tpl(E,b.x,ctx); break; } }
  }
  let fxt='', xd=[], xref=null;
  const lee=fr=>{
    if(typeof fr==='string') fxt+=' '+fr;
    else if(fr && typeof fr==='object'){ if(fr.x) fxt+=' '+fr.x; if(fr.delta) xd=xd.concat(fr.delta); if(fr.ref) xref=fr.ref; }
  };
  if(def.fx) lee(def.fx(E,arg,opt));
  if(opt && opt.fx) lee(opt.fx(E,arg));
  if(def.mod) S.Socios.mod(E,def.mod);
  if(opt && opt.mod) S.Socios.mod(E,opt.mod);
  let x='';
  if(def.x) x=EV().tpl(E,def.x,ctx);
  if(opt && opt.x) x=(x?x+' ':'')+EV().tpl(E,opt.x,ctx);
  x=(x+(extra?' '+extra:'')+fxt).replace(/\s{2,}/g,' ').trim();
  E.moral += (def.m||0)+(opt&&opt.m||0);
  E.aud -= def.aud||1;
  E.cdAcc = E.cdAcc||{}; E.cdAcc[def.id]=E.anio;
  S.Familia.actualizaHeredero(E);
  if(def.cr || (opt&&opt.cr)) S.Cronica.anota(E,'accion',EV().tpl(E,(opt&&opt.cr)||def.cr,ctx),2);
  const res={ tit:AC.nom(E,def), ic:def.ic||'corona', x:x, delta:EV().unir(EV().delta(snap,E),xd), accion:true, elegida:opt?opt.t:null };
  if(xref) res.ref=xref;
  E.ev.resAcc=res;
  return res;
};

/* ── cambiar una política permanente (cuesta una audiencia) ── */
AC.polDisponible = function(E,k){
  if(!S.Regimen.controla(E,k)) return 'Ya no depende de la Corona: lo decide el gobierno.';
  if(E.aud<1) return 'No te quedan audiencias este año.';
  return null;
};
AC.politica = function(E,k,v){
  const razon=AC.polDisponible(E,k); if(razon) return {error:razon};
  const cur=E.prog[k];
  if(cur===v) return {error:'Ya está así.'};
  if(k==='fomento' && D.EP.fomentosDisp(E.anio).map(f=>f.k).indexOf(v)<0) return {error:'No existe todavía.'};
  const snap=EV().snap(E);
  E.prog[k]=v;
  const d = typeof v==='number' ? v-cur : 0;
  const lai=D.EP.lai(E.anio), esp=D.EP.esp(E.anio);
  const e={};
  if(k==='iglesia'){ e.A=d*5; e.P=-d*2.5*lai; e.L=-d*1.5; }
  if(k==='ejercito'){ e.S=d*3; e.P=-d*1.2; }
  if(k==='impuestos'){ e.P=-d*3; e.B=-d*2.5; e.pr=d*2; }
  if(k==='prensa'){ e.P=d*2.5; e.L=d*1.8; e.es=d>0?4:0; e.pr=d>0?-2:+2; }
  if(k==='esplendor'){ e.P=d*esp*3; e.A=d*(1-lai)*1.5; }
  if(k==='exterior'){ e.S=d*1.5; e.pt=d*2; e.pr=d>0?2:-1; }
  EV().aplicar(E,e,{},'Cambio de política');
  E.aud--;
  const pol=D.EP.POL[k];
  const lab = k==='fomento' ? (D.EP.FOMENTOS.find(f=>f.k===v)||{}).nom : pol.vals[v];
  S.Cronica.anota(E,'politica',pol.nom+': '+lab+'.',1);
  const res={ tit:pol.nom, ic:pol.ic, x:'Nueva política: '+lab+'.', delta:EV().delta(snap,E), accion:true };
  E.ev.resAcc=res;
  return res;
};

/* ── la familia: bodas y educación ── */
AC.mercadoDe = function(E,pid){
  if(E.mercado && E.mercado.pid===pid && E.mercado.anio===E.anio) return E.mercado;
  const p=S.Familia.P(E,pid); if(!p) return null;
  const rama = S.Sucesion ? S.Sucesion.candidatos(E,p) : [];
  const fam = S.Sangre ? S.Sangre.candidatosCasa(E,p).filter(c=>!rama.some(r=>r.p.id===c.p.id)) : [];      // los parientes casaderos de la propia Casa
  const hnos = S.Rama ? S.Rama.novios(E,p).filter(c=>!rama.some(r=>r.p.id===c.p.id) && !fam.some(f=>f.p.id===c.p.id)) : [];     // y los de las ramas hermanas, que reinan en otra corte
  E.mercado={pid, anio:E.anio, lista:rama.concat(fam).concat(hnos).concat(S.Casas.mercado(E,p,3,false))};
  return E.mercado;
};
AC.razonCasar = function(E,pid){
  const p=S.Familia.P(E,pid);
  if(!p || !S.Familia.vivo(p)) return 'No está entre los vivos.';
  if(S.Rama && S.Rama.enRama(E,p)) return 'Reina en otra corte: su boda no se concierta desde aquí.';
  if(!S.Familia.casable(E,p)) return 'No está en condiciones de casarse.';
  if(E.fase==='fin') return 'La partida ha terminado.';
  if(E.ev.pend || E.ev.res) return 'Resuelve primero el asunto pendiente.';
  if(E.aud<1) return 'No te quedan audiencias este año.';
  return null;
};
AC.casar = function(E,pid,ix){
  const r=AC.razonCasar(E,pid); if(r) return {error:r};
  const m=AC.mercadoDe(E,pid); const cand=m && m.lista[ix]; if(!cand) return {error:'Elige un candidato.'};
  /* un pariente de la lista (de la propia Casa o de la otra rama) puede haberse casado o haber muerto desde que se armó el mercado */
  if(cand.p.id!=null){ const vivo=S.Familia.P(E,cand.p.id); if(!vivo || !S.Familia.casable(E,vivo)){ E.mercado=null; return {error:'Ya no está disponible: ha cambiado su situación.'}; } }
  const p=S.Familia.P(E,pid), snap=EV().snap(E);
  /* los de las ramas: se vuelve a mirar quién se muda y si todavía se puede (el rey de la rama, su sucesor o quien deja hijos atrás no se van) */
  if(cand.rama){
    const sen=S.Rama ? S.Rama.vigente(E,p,cand) : null;
    if(!sen){ E.mercado=null; return {error:'Ya no está disponible: ha cambiado su situación.'}; }
    cand.sentido=sen;
  }
  const rb=S.Casas.boda(E,p,cand,'arreglada');
  E.aud--; E.mercado=null;
  S.Familia.actualizaHeredero(E);
  const mudanza = cand.rama ? (cand.sentido==='va' ? ' '+S.Familia.ctx(E,p).El+' se traslada a la corte de '+cand.reino+'.' : ' '+S.Familia.ctx(E,rb.q).El+' se instala en palacio.') : '';
  const res={ tit:'Boda concertada', ic:'anillo', x:'Se celebra la boda '+S.Familia.ctx(E,p).del+' con '+S.Familia.ctx(E,rb.q).nombre+(cand.casa?' (Casa de '+cand.casa.n+')':' ('+(cand.clase||'del reino')+')')+'.'+mudanza, delta:EV().delta(snap,E), accion:true };
  E.ev.resAcc=res;
  return res;
};
AC.educar = function(E,pid,k){
  const p=S.Familia.P(E,pid), ed=D.EDUCACION[k];
  if(!p || !ed) return {error:'Opción desconocida.'};
  if(!S.Familia.vivo(p) || p.ed) return {error:'Ya está en estudios.'};
  if(S.Rama && S.Rama.enRama(E,p)) return {error:'Se educa en otra corte.'};
  if(ed.desde && E.anio<ed.desde) return {error:'Todavía no existe.'};
  const c=.15*D.EP.tam(E.anio);
  if(E.casa.caja<c) return {error:'La caja de la Casa no alcanza.'};
  E.casa.caja-=c; p.ed=k;
  const res={ tit:'Educación de '+p.n, ic:'libro', x:ed.nom+': '+ed.d, delta:[], accion:true };
  E.ev.resAcc=res;
  return res;
};
AC.apartar = function(E,pid){
  const r=AC.razonApartar(E,pid); if(r) return {error:r};
  const p=S.Familia.P(E,pid), snap=EV().snap(E);
  p.renuncia=true; E.aud--;
  S.Familia.actualizaHeredero(E);
  EV().aplicar(E,{L:+1,es:+2},{},'Renuncia dinástica');
  S.Cronica.anota(E,'sucesion',S.Familia.ctx(E,p).El+' renuncia a sus derechos dinásticos.',2);
  const res={ tit:'Renuncia dinástica', ic:'cruz', x:S.Familia.ctx(E,p).El+' firma su renuncia a la sucesión.', delta:EV().delta(snap,E), accion:true };
  E.ev.resAcc=res;
  return res;
};
AC.razonApartar = function(E,pid){
  const p=S.Familia.P(E,pid);
  if(!p || !S.Familia.vivo(p) || p.renuncia || p.nat) return 'No procede.';
  if(S.Rama && S.Rama.enRama(E,p)) return 'Reina en otra corte: ya no está en la línea de sucesión.';
  if(p.id===E.casa.mon) return 'No puede renunciar quien reina.';
  if(E.ev.pend || E.ev.res) return 'Resuelve primero el asunto pendiente.';
  if(E.aud<1) return 'No te quedan audiencias este año.';
  return null;
};
})();
