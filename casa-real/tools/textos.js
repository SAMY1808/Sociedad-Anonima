/* CASA REAL, S. A. — busca textos rotos (llaves sin resolver, undefined, NaN) en todos los eventos y resultados */
'use strict';
const {cargar}=require('./headless.js');
const C=cargar(); const S=C.S, U=C.U, D=C.D, EV=S.Eventos;
const N=+(process.argv[2]||6), seed0=+(process.argv[3]||50);
const malos=new Map();
const rx=/\{[^}\s]{1,24}\}|undefined|NaN|\[object|null\b|(?<![\p{L}])[Dd]e el(?![\p{L}])|(?<![\p{L}])[Aa] el(?![\p{L}])|\bde la ministro\b|\bel ministra\b|  |\.\.(?!\.)/u;
function chk(id,campo,txt){ if(typeof txt!=='string') return; const m=txt.match(rx); if(m){ const k=id+'|'+campo; if(!malos.has(k)) malos.set(k,txt.slice(Math.max(0,m.index-40),m.index+60)); } }
function clonar(E){ const t={libro:E.libro,ser:E.ser,gaceta:E.gaceta,informe:E.informe,golpesPrev:E.golpesPrev}; E.libro=[];E.ser=[];E.gaceta=null;E.informe=null;E.golpesPrev=[]; const c=JSON.parse(JSON.stringify(E)); Object.assign(E,t); c.gaceta={a:c.anio,nombre:'',items:[]}; return c; }
let vistos=0, resueltos=0, AUCUENTA=0; const CUENTA={}, ACUENTA={};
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
/* sucesos de la sucesión que sólo existen con un pretendiente: los prueba revisarSucesion con contextos montados a mano */
PREP.pret_agravio=()=>false; PREP.pret_alza=()=>false;
/* las ramas hermanas también: las prueba revisarSucesion con una rama fundada de verdad */
PREP.rama_trono=PREP.rama_apuros=PREP.rama_cae=PREP.rama_hereda=PREP.rama_propuesta=()=>false;
/* sucesos del Consejo: contexto de prueba (la cartera gira con el año) */
const CNIDS=['cons_escandalo','cons_dimision','cons_estrella','cons_complot','cons_pugna','cons_remodelacion'];
CNIDS.forEach(id=>{
  PREP[id]=(c,ctx)=>{
    const CN=S.Consejo; if(c.fase!=='reinando'||!c.cons||!CN) return false;
    const ks=CN.ks(c); if(!ks.length) return false;
    const k=ks[c.anio%ks.length], k2=ks[(c.anio+3)%ks.length];
    if((id==='cons_pugna'||id==='cons_remodelacion') && k===k2) return false;
    if(id==='cons_remodelacion' && !(c.parl&&c.parl.pm)) return false;
    ctx.k=k; ctx.k2=(id==='cons_pugna'||id==='cons_remodelacion')?k2:null; ctx.mot=['cansancio','desacuerdo','ambicion'][c.anio%3];
    CN.candidatos(c,k,true); if(ctx.k2) CN.candidatos(c,ctx.k2,true);
    ctx.extra=CN.tokens(c,k,ctx.k2);
  };
});
/* sucesos de la nobleza: casas de prueba de cada rango y sexo */
const NBIDS=['nob_extincion','nob_peticion','nob_pleito','nob_fronda','nob_inflacion','nob_homenaje','nob_infante','nob_destierro'];
function casaPrueba(c,rg,sx,sec){ const NB=S.Nobleza; return NB.nueva(c,{rg,sec:sec||['A','S','B','L','P'][rg%5],sx,orig:'merced'}); }
NBIDS.forEach(id=>{
  PREP[id]=(c,ctx)=>{
    const NB=S.Nobleza; if(c.fase!=='reinando'||!c.nob||!NB) return false;
    const rg=c.anio%4, sx=(c.anio%2)?'F':'M';
    if(id==='nob_inflacion') return;
    if(id==='nob_destierro'){ c.nob.dest=3; c.nob.destl=[0,2,3]; ctx.extra={ndest:'3'}; return; }
    if(id==='nob_infante'){ const p=NB.infante(c)||Object.values(c.casa.p).find(x=>S.Familia.vivo(x)&&x.casa==='propia'); if(!p) return false; ctx.suj=p.id; return; }
    const a=casaPrueba(c,rg,sx), b=casaPrueba(c,(rg+2)%5,sx==='F'?'M':'F');
    if(id==='nob_extincion'){ const v=NB.extingue(c,a,true); ctx.k=v.id; ctx.extra=NB.tokens(c,v); return; }
    ctx.k=a.id; ctx.k2=(id==='nob_pleito'||id==='nob_fronda')?b.id:null; ctx.extra=NB.tokens(c,a,ctx.k2?b:null);
  };
});
/* sucesos de las armas: una casa reinante del Almanaque y el heredero (o el rey) como sujeto */
['her_cuartel','her_pleito','her_bandera','her_moneda'].forEach(id=>{
  PREP[id]=(c,ctx)=>{
    if(c.fase!=='reinando') return false;
    const h=casaRei(c); if(!h) return false;
    ctx.k=h.id; ctx.suj=c.casa.her!=null?c.casa.her:c.casa.mon; ctx.extra={hcasa:h.n,hreino:h.reino};
  };
});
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
    probar(c,id,ctx,def);
  }
}
/* presenta un suceso con un contexto y resuelve cada opción en una copia */
function probar(c,id,ctx,def,tag){
  let v=null;
  try{ v=EV.presentar(c,{k:def.k==='prueba'?'prueba':'def',id,ctx:{...ctx}}); }catch(e){ malos.set(id+'|EXC-present'+(tag||''),e.message+' '+(e.stack||'').split('\n')[1]); return; }
  if(!v) return; vistos++; (CUENTA[id]=CUENTA[id]||0); CUENTA[id]++;
  const T=id+(tag||'');
  chk(T,'tit',v.tit); chk(T,'txt',v.txt); chk(T,'info',v.info);
  v.ops.forEach((o,i)=>{ chk(T,'op'+i,o.t); (o.chips||[]).forEach(ch=>chk(T,'chip'+i,ch.t)); });
  for(let i=0;i<v.ops.length;i++){
    if(v.ops[i].dis) continue;
    const cc=clonar(c); cc.ev.pend=JSON.parse(JSON.stringify(v));
    try{ EV.resolver(cc,i); resueltos++; const r=cc.ev.res; if(r){ chk(T,'res.x'+i,r.x); chk(T,'res.el'+i,r.elegida); chk(T,'res.tit'+i,r.tit); } }
    catch(e){ malos.set(T+'|EXC-resolver'+i,e.message+' '+(e.stack||'').split('\n')[1]); }
  }
}
/* el Consejo: cada suceso con cada cartera (aunque no exista en la época), para revisar todos los textos */
function revisarConsejo(E){
  const CN=S.Consejo; if(!CN || E.fase!=='reinando' || !E.cons) return;
  D.CART.forEach((def,ix)=>{
    CNIDS.forEach(id=>{
      const dd=D.EVID[id]; if(!dd) return;
      (id==='cons_dimision'?['cansancio','desacuerdo','ambicion']:[null]).forEach(mot=>{
        if((id==='cons_remodelacion') && !(E.parl&&E.parl.pm)) return;
        const c=clonar(E);
        D.CART.forEach(d=>{ if(!c.cons.m[d.k]) c.cons.m[d.k]=CN.nuevo(c,d.k,{}); });
        const k2=D.CART[(ix+1)%D.CART.length].k;
        const ctx={k:def.k, k2:(id==='cons_pugna'||id==='cons_remodelacion')?k2:null, mot};
        CN.candidatos(c,ctx.k,true); if(ctx.k2) CN.candidatos(c,ctx.k2,true);
        ctx.extra=CN.tokens(c,ctx.k,ctx.k2);
        probar(c,id,ctx,dd,'@'+def.k+(mot?'/'+mot:'')+'/reg'+E.reg);
      });
    });
  });
}
/* las audiencias (acciones): nombre, descripción, coste y texto de cada opción; el relevo del Consejo con un ministro elegido */
function revisarAcciones(E){
  const AC=S.Acciones; if(!AC || E.fase==='fin') return;
  const c=clonar(E);
  if(c.fase==='reinando' && c.cons && S.Consejo){ const ks=S.Consejo.ks(c); if(ks.length) S.Consejo.preparar(c,ks[c.anio%ks.length]); }
  if(c.fase==='reinando' && c.nob && c.nob.casas.length && S.Nobleza) S.Nobleza.preparar(c,c.nob.casas[c.anio%c.nob.casas.length].id);   // para las audiencias sobre una casa (retirar, aumentar)
  let lista=[]; try{ lista=AC.lista(c); }catch(e){ malos.set('acc|EXC-lista',e.message+' '+(e.stack||'').split('\n')[1]); return; }
  lista.forEach(a=>{
    const T='acc:'+a.id; ACUENTA[a.id]=(ACUENTA[a.id]||0)+1;
    chk(T,'nom',a.nom); chk(T,'d',a.d); chk(T,'costo',a.costoTxt);
    if(!a.conOpciones) return;
    let ops=[]; try{ ops=AC.opciones(c,a.id)||[]; }catch(e){ malos.set(T+'|EXC-opciones',e.message+' '+(e.stack||'').split('\n')[1]); return; }
    ops.forEach((o,i)=>{ chk(T,'op'+i,o.t); (o.chips||[]).forEach(ch=>chk(T,'chip'+i,ch.t)); });
    /* y se ejecuta cada opción en una copia: el texto del resultado también cuenta */
    ops.forEach((o,i)=>{
      if(o.dis || a.dis) return;
      const cc=clonar(c); cc.aud=Math.max(cc.aud,3); cc.rei.te=Math.max(cc.rei.te,5*D.EP.tam(cc.anio)); cc.casa.caja=Math.max(cc.casa.caja,5*D.EP.tam(cc.anio));
      try{ const r=AC.hacer(cc,a.id,o.k); if(r&&r.x!=null) chk(T,'res.x'+i,r.x); if(r&&r.error) return; }
      catch(e){ malos.set(T+'|EXC-hacer'+i,e.message+' '+(e.stack||'').split('\n')[1]); }
    });
  });
}
/* la audiencia semanal con el presidente: cada tema, cada derecho, tres tiradas distintas */
function revisarAudiencias(E){
  const PLs=S.Parl; if(!PLs || E.fase!=='reinando' || !E.parl || !E.parl.pm) return;
  const c=clonar(E); let tem=[];
  try{ tem=PLs.temas(c,40); }catch(e){ malos.set('aud|EXC-temas',e.message+' '+(e.stack||'').split('\n')[1]); return; }
  tem.forEach(t=>{
    chk('aud:'+t.k,'nom',t.nom); chk('aud:'+t.k,'ctx',t.ctx);
    ['aconsejar','animar','advertir','escuchar'].forEach(q=>{
      for(let r=0;r<3;r++){
        const cc=clonar(c); for(let i=0;i<r*2+1;i++) U.r(cc);
        try{ const res=PLs.audiencia(cc,t.k,q); AUCUENTA++; if(res && res.x!=null) chk('aud:'+t.k+'/'+q,'x'+r,res.x); if(res&&res.error) break; }
        catch(e){ malos.set('aud:'+t.k+'/'+q+'|EXC',e.message+' '+(e.stack||'').split('\n')[1]); break; }
      }
    });
  });
}
/* la nobleza: cada suceso con casas de cada rango y sexo (aunque no existan en la época) */
function revisarNobleza(E){
  const NB=S.Nobleza; if(!NB || E.fase!=='reinando' || !E.nob) return;
  for(let rg=0;rg<5;rg++) for(const sx of ['M','F']) NBIDS.forEach(id=>{
    const dd=D.EVID[id]; if(!dd) return;
    const c=clonar(E); const ctx={};
    const a=casaPrueba(c,rg,sx), b=casaPrueba(c,(rg+1)%5,sx==='F'?'M':'F');
    if(id==='nob_inflacion'){ }
    else if(id==='nob_destierro'){ c.nob.dest=2; c.nob.destl=[rg,(rg+1)%5]; ctx.extra={ndest:'2'}; }
    else if(id==='nob_infante'){ const p=Object.values(c.casa.p).find(x=>S.Familia.vivo(x)&&x.casa==='propia'); if(!p) return; ctx.suj=p.id; }
    else if(id==='nob_extincion'){ const v=NB.extingue(c,a,true); ctx.k=v.id; ctx.extra=NB.tokens(c,v); }
    else { ctx.k=a.id; ctx.k2=(id==='nob_pleito'||id==='nob_fronda')?b.id:null; ctx.extra=NB.tokens(c,a,ctx.k2?b:null); }
    probar(c,id,ctx,dd,'@rg'+rg+sx+'/reg'+E.reg);
  });
}
/* la sucesión y la sangre: cada suceso con un contexto montado a mano (aunque la situación no se dé en esa época) */
const SUCIDS=['suc_hijas','pret_agravio','pret_alza','sangre_primos','sangre_heredero','sangre_cansada','melancolia','fam_propuesta','fam_viudo','rama_trono','rama_apuros','rama_cae','rama_hereda','rama_propuesta'];
function revisarSucesion(E){
  const SU=S.Sucesion, SG=S.Sangre, F=S.Familia; if(!SU||!SG||E.fase!=='reinando') return;
  const adulto=c=>Object.values(c.casa.p).find(p=>F.vivo(p)&&p.id!==c.casa.mon&&F.edad(c,p)>=21&&(p.mix.propia||0)>0);
  const conPret=(c,p,pat)=>{ SU.asegura(c); const b=SU.bando(p); c.cues.pret={id:p.id,benef:F.mon(c).id,ley:'salica',nueva:'cognaticia',desde:c.anio-2,apoyo:35,est:'latente',pat:pat||null,alzas:0,derrotas:0,bando:b.pl,adj:b.adj}; return b; };
  /* el agravio (adulto y niño) y el alzamiento (con y sin patrón) */
  ['9','40'].forEach(ed=>{
    const c=clonar(E), p=adulto(c); if(!p) return;
    const b=conPret(c,p);
    probar(c,'pret_agravio',{suj:p.id,extra:{bando:b.pl,benef:F.nombreCompleto(c,F.mon(c)),edadp:ed}},D.EVID.pret_agravio,'@ed'+ed+'/'+c.anio);
  });
  [false,true].forEach(pat=>{
    const c=clonar(E), p=adulto(c); if(!p) return;
    const rv=(c.casas||[]).find(h=>h.est==='rei');
    const b=conPret(c,p,pat&&rv?rv.id:null);
    if(pat){ const ks=Object.keys(c.pot||{}); if(ks.length) c.rei.patron=c.rei.patron||ks[0]; }
    probar(c,'pret_alza',{suj:p.id,extra:{bando:b.pl,adj:b.adj}},D.EVID.pret_alza,'@'+(pat?'patron':'solo')+'/'+c.anio);
  });
  /* la audiencia «Tratar con…» y la junta médica, con un pretendiente y con una dolencia de la sangre */
  { const c=clonar(E), p=adulto(c); if(p){ conPret(c,p); c.casa.dolK=c.casa.dolK||'hemofilia'; c.f.vigiladoDol=null; revisarAcciones(c); } }
  /* una hija y ningún varón: con hermano del rey que heredaría, y sin nadie */
  [true,false].forEach(conHermano=>{
    const c=clonar(E), m=F.mon(c), co=F.P(c,m.co); if(!m||!co) return;
    c.suc='salica'; if(c.cues) c.cues.pret=null;
    (m.hi||[]).forEach(i=>{ const h=F.P(c,i); if(h&&h.sx==='M'&&F.vivo(h)){ h.est='muerto'; h.mue=c.anio-1; } });
    let hija=(m.hi||[]).map(i=>F.P(c,i)).find(h=>h&&h.sx==='F'&&F.vivo(h));
    if(!hija){ hija=F.nuevo(c,{n:'Isabel',sx:'F',nac:c.anio-6,casa:'propia',mix:{propia:.5,local:.5},pa:m.id,ma:co.id}); m.hi.push(hija.id); co.hi.push(hija.id); }
    if(!conHermano) Object.values(c.casa.p).forEach(q=>{ if(q.sx==='M'&&q.id!==m.id&&F.vivo(q)&&(q.mix.propia||0)>0){ q.est='muerto'; q.mue=c.anio-1; } });
    F.actualizaHeredero(c);
    probar(c,'suc_hijas',{suj:hija.id},D.EVID.suc_hijas,'@'+(conHermano?'hermano':'sin_heredero')+'/'+c.anio);
  });
  /* sangre: la boda entre primos, el heredero que sangra, la sangre cansada, la melancolía con regencia */
  { const c=clonar(E), m=F.mon(c); if(m && m.pa!=null && F.P(c,m.pa)){
      /* un hijo del rey y la hija de un hermano del rey: primos hermanos por el árbol */
      const co=F.P(c,m.co);
      const hno=F.nuevo(c,{n:'Anselmo',sx:'M',nac:m.nac+2,casa:'propia',mix:Object.assign({},m.mix),pa:m.pa,ma:m.ma});
      const a=F.nuevo(c,{n:'Alberto',sx:'M',nac:c.anio-25,casa:'propia',mix:{propia:.5,local:.5},pa:m.id,ma:co?co.id:null});
      const b=F.nuevo(c,{n:'Beatriz',sx:'F',nac:c.anio-24,casa:'propia',mix:{propia:.5,otra:.5},pa:hno.id});
      m.hi.push(a.id); hno.hi.push(b.id);
      probar(c,'sangre_primos',{suj:a.id},D.EVID.sangre_primos,'@'+c.anio); } }
  /* en familia: la propuesta de un príncipe (con el padre vivo y con la prima huérfana) y el rey viudo con su sobrina */
  [true,false].forEach(conPadre=>{
    const c=clonar(E), m=F.mon(c), her=F.her(c); if(!m || !her || m.pa==null || !F.P(c,m.pa)) return;
    const hno=F.nuevo(c,{n:'Anselmo',sx:'M',nac:m.nac+2,casa:'propia',mix:Object.assign({},m.mix),pa:m.pa,ma:m.ma});
    const b=F.nuevo(c,{n:'Beatriz',sx:'F',nac:c.anio-21,casa:'propia',mix:{propia:.5,otra:.5},pa:hno.id}); hno.hi.push(b.id);
    if(!conPadre){ hno.est='muerto'; hno.mue=c.anio-3; }
    her.nac=c.anio-22; her.co=null; her.sx='M'; her.est='vivo'; her.mue=null;
    probar(c,'fam_propuesta',{suj:her.id},D.EVID.fam_propuesta,'@'+(conPadre?'padre':'huerfana')+'/'+c.anio); });
  { const c=clonar(E), m=F.mon(c); if(m && m.pa!=null && F.P(c,m.pa)){
      const co=F.P(c,m.co); if(co) F.morir(c,co,'de tisis');
      (m.hi||[]).forEach((i,k)=>{ const h=F.P(c,i); if(h && k>0 && F.vivo(h)) F.morir(c,h,'de viruela'); });
      m.nac=c.anio-40;
      const hno=F.nuevo(c,{n:'Anselmo',sx:'M',nac:m.nac+2,casa:'propia',mix:Object.assign({},m.mix),pa:m.pa,ma:m.ma});
      const sob=F.nuevo(c,{n:'Isabel',sx:m.sx==='M'?'F':'M',nac:c.anio-20,casa:'propia',mix:{propia:.5,otra:.5},pa:hno.id}); hno.hi.push(sob.id);
      probar(c,'fam_viudo',{suj:m.id},D.EVID.fam_viudo,'@'+c.anio); } }
  { const c=clonar(E), m=F.mon(c), co=F.P(c,m.co); if(m&&co){
      const h=F.nuevo(c,{n:'Rodolfo',sx:'M',nac:c.anio-8,casa:'propia',mix:{propia:.5,local:.5},pa:m.id,ma:co.id}); h.dol=2; h.F=.1; c.casa.dolK='hemofilia'; c.casa.her=h.id;
      probar(c,'sangre_heredero',{suj:h.id},D.EVID.sangre_heredero,'@'+c.anio); } }
  { const c=clonar(E); Object.values(c.casa.p).forEach(q=>{ if(F.vivo(q)) q.F=.1; });
    probar(c,'sangre_cansada',{},D.EVID.sangre_cansada,'@'+c.anio); }
  /* las ramas hermanas: la oferta (reino nuevo y trono vacante, firme e inestable), los apuros, la caída y la herencia */
  if(S.Rama){
    ['nueva','vacante'].forEach(modo=>[null,c0=>c0+5].forEach((cf,k)=>{
      const c=clonar(E), mon=F.mon(c), padre=F.P(c,mon.pa); if(!mon) return;
      const inf=F.nuevo(c,{n:'Alfonso',sx:'M',nac:c.anio-28,casa:'propia',pa:mon.pa,ma:mon.ma,mix:{propia:1}}); if(padre) padre.hi.push(inf.id);
      const rv=(c.casas||[]).find(h=>h.est==='rei'); if(!rv) return;
      /* el infante fabricado es hermano del rey y puede ser el heredero: se baja la reserva para que la oferta se presente y se pruebe el texto entero */
      const R0=S.Rama.RESERVA; S.Rama.RESERVA=0;
      try{ probar(c,'rama_trono',{suj:inf.id,casa:rv.id,modo,caida:cf?cf(c.anio):null},D.EVID.rama_trono,'@'+modo+'/'+(cf?'inestable':'firme')+'/'+c.anio); } finally { S.Rama.RESERVA=R0; } }));
    { const c=clonar(E), mon=F.mon(c), padre=F.P(c,mon.pa); if(mon){
        const inf=F.nuevo(c,{n:'Alfonso',sx:'M',nac:c.anio-28,casa:'propia',pa:mon.pa,ma:mon.ma,mix:{propia:1}}); if(padre) padre.hi.push(inf.id);
        const rv=(c.casas||[]).find(h=>h.est==='rei'); if(rv){ S.Rama.fundar(c,inf,rv);
          probar(c,'rama_apuros',{casa:rv.id},D.EVID.rama_apuros,'@'+c.anio);
          probar(c,'rama_cae',{suj:inf.id,casa:rv.id,extra:{rReino:rv.reino,rCausa:'una revolución',rN:3}},D.EVID.rama_cae,'@'+c.anio);
          [0,1].forEach(r=>probar(c,'rama_hereda',{suj:inf.id,casa:rv.id,extra:{rReino:rv.reino,rRey:r}},D.EVID.rama_hereda,'@rey'+r+'/'+c.anio)); } } }
    /* la propuesta de boda de la rama, en los dos sentidos (la princesa se queda y viene el novio; la princesa se va) y con el rey vivo o sin él */
    [['M','trae'],['F','va']].forEach(([sx,sentido])=>[true,false].forEach(conRey=>{
      const c=clonar(E), mon=F.mon(c), padre=F.P(c,mon.pa); if(!mon) return;
      const inf=F.nuevo(c,{n:'Alfonso',sx:'M',nac:c.anio-28,casa:'propia',pa:mon.pa,ma:mon.ma,mix:{propia:1}}); if(padre) padre.hi.push(inf.id);
      const rv=(c.casas||[]).find(h=>h.est==='rei'); if(!rv) return;
      const R0=S.Rama.RESERVA; S.Rama.RESERVA=0;
      try{ S.Rama.fundar(c,inf,rv); } finally { S.Rama.RESERVA=R0; }
      /* hijos de la rama, solteros (varón y mujer), y un hijo de la Casa de aquí del otro sexo */
      const rn=c.casa.p[inf.co]; const hijo=(sx2,edad,n)=>{ const x=F.nuevo(c,{n,sx:sx2,nac:c.anio-edad,casa:'propia',pa:inf.id,ma:inf.co,mix:{propia:.5,otra:.5},rama:rv.id}); inf.hi.push(x.id); if(rn) rn.hi.push(x.id); return x; };
      hijo('M',24,'Rodrigo'); hijo('F',22,'Leonor'); if(!conRey){ inf.est='muerto'; inf.mue=c.anio-1; }
      const co=F.P(c,mon.co);
      const x=F.nuevo(c,{n:sx==='M'?'Luis':'Beatriz',sx,nac:c.anio-22,casa:'propia',pa:mon.id,ma:co?co.id:null,mix:{propia:.5,local:.5}}); mon.hi.push(x.id); if(co) co.hi.push(x.id);
      F.actualizaHeredero(c);
      if(sx==='M'){ const h0=F.P(c,c.casa.her); if(h0 && h0.id===x.id){ x.nac=c.anio-17; F.actualizaHeredero(c); } }
      const pr=S.Rama.propuesta(c);
      if(!pr){ return; }
      probar(c,'rama_propuesta',{suj:pr.p.id},D.EVID.rama_propuesta,'@'+pr.c.sentido+(conRey?'/rey':'/sin_rey')+'/'+c.anio); }));
  }
  [0,1].forEach(reg=>{ const c=clonar(E), m=F.mon(c); if(!m) return;
    c.casa.dolK='melancolia'; m.dol=2; c.reg=Math.max(c.reg,reg?1:0); if(reg) c.reg=Math.max(c.reg,1);
    probar(c,'melancolia',{suj:m.id},D.EVID.melancolia,'@reg'+c.reg+'/'+c.anio); });
}
function jugar(i,esc,fu){
  const E=S.Estado.nueva({casa:'Valdemar',reino:'Alvernia',esc,fundador:fu,dif:'historica',seed:seed0+i});
  const rnd=U.mulberry(seed0+i);
  let g=0;
  while(E.fase!=='fin' && g++<400){
    let n=0; while((E.ev.pend||E.ev.res)&&n++<40){ if(E.ev.res){ EV.continuar(E); continue; } const ok=E.ev.pend.ops.map((o,i)=>(o.dis||o.fin)?-1:i).filter(i=>i>=0); EV.resolver(E,ok[Math.floor(rnd()*ok.length)]); }
    if(E.fase==='fin') break;
    if(E.anio%7===0 || E.anio===1815 || E.fase==='exilio'&&E.anio%11===0) revisar(E);
    if(E.fase==='reinando' && (E.anio%23===0 || E.anio===1900)) revisarConsejo(E);
    if(E.fase==='reinando' && (E.anio%29===0 || E.anio===1870)) revisarNobleza(E);
    if(E.anio%9===0 || E.anio===1815 || E.fase==='exilio'&&E.anio%13===0) revisarAcciones(E);
    if(E.fase==='reinando' && E.anio%11===0) revisarAudiencias(E);
    if(E.fase==='reinando' && (E.anio%31===0 || E.anio===1860 || E.anio===1815)) revisarSucesion(E);
    const r=S.Tiempo.cerrar(E); if(r&&r.error) throw new Error(r.error);
  }
}
const ESCS=['continental','atlantico','alpino'], FUS=['restaurado','soldado','ilustrado','campechano'];
for(let i=0;i<N;i++){ try{ jugar(i,ESCS[i%3],FUS[i%4]); }catch(e){ console.log('EXC partida',i,e.stack.split('\n').slice(0,4).join(' | ')); } }
console.log('presentados',vistos,'resueltos',resueltos,'problemas',malos.size);
if(process.env.CUENTA) console.log('audiencias con el presidente probadas:',AUCUENTA);
if(process.env.CUENTA) console.log('acciones revisadas:',Object.keys(ACUENTA).length,'ids ·',Object.values(ACUENTA).reduce((x,y)=>x+y,0),'listas');
if(process.env.CUENTA) console.log('sucesos de la nobleza y las armas presentados:',JSON.stringify(Object.fromEntries(Object.entries(CUENTA).filter(([k])=>/^(nob|her)_/.test(k)))));
if(process.env.CUENTA) console.log('sucesos de la sucesión y la sangre presentados:',JSON.stringify(Object.fromEntries(Object.entries(CUENTA).filter(([k])=>/^(suc_|pret_|sangre_|fam_|rama_|melancolia)/.test(k)))));
if(process.env.CUENTA) console.log('sucesos del Consejo presentados:',JSON.stringify(Object.fromEntries(Object.entries(CUENTA).filter(([k])=>/^cons_/.test(k)))));
for(const [k,v] of malos) console.log(' -',k,'→',v.replace(/\n/g,' '));
