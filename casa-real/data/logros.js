/* CASA REAL, S. A. — los logros: lo que la Casa deja escrito, partida tras partida */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const L=D.logro;
const reinando=E=>E.fase==='reinando';
const mil=E=>E.casa.reyes;
const reg=n=>E=>E.f && E.f['reg'+n]!=null;

/* ── la dinastía y su suerte ── */
L({ id:'hoy',         cat:'Dinastía', ic:'corona',  f:'fin',  nom:'Hasta hoy', d:'Llegar a 2026 con la Casa reinando.', cond:E=>E.fin&&E.fin.tipo==='reinante' });
L({ id:'siglo',       cat:'Dinastía', ic:'reloj',   f:'anio', nom:'Un siglo en el trono', d:'Seguir reinando en 1915.', cond:E=>reinando(E)&&E.anio>=1915 });
L({ id:'sin_caidas',  cat:'Dinastía', ic:'escudo',  f:'fin',  nom:'Sin una grieta', d:'Llegar a 2026 reinando sin haber perdido nunca el trono.', cond:E=>E.fin&&E.fin.tipo==='reinante'&&!(E.libro||[]).some(l=>l.t==='caida') });
L({ id:'vuelta',      cat:'Dinastía', ic:'maleta',  f:'anio', nom:'El regreso', d:'Recuperar el trono después de un exilio.', cond:E=>reinando(E)&&(E.exilios||[]).length>=1 });
L({ id:'siete_vidas', cat:'Dinastía', ic:'estrella',f:'anio', nom:'Siete vidas', d:'Caer dos veces y volver a reinar.', cond:E=>reinando(E)&&(E.exilios||[]).length>=2 });
L({ id:'pretendiente',cat:'Dinastía', ic:'cuna',    f:'fin',  nom:'El apellido sobrevive', d:'Acabar la partida como casa pretendiente, sin trono pero con apellido.', cond:E=>E.fin&&E.fin.tipo==='pretendiente' });
L({ id:'ciudadanos',  cat:'Dinastía', ic:'plaza',   f:'fin',  nom:'Ciudadanos ilustres', d:'Renunciar al trono y vivir como ciudadanos.', cond:E=>E.fin&&E.fin.tipo==='ciudadanos' });

/* ── el régimen ── */
L({ id:'carta',        cat:'Régimen', ic:'pluma', f:'anio', nom:'Una carta otorgada', d:'Dar al reino su primera carta de derechos.', cond:reg(1) });
L({ id:'constitucion', cat:'Régimen', ic:'ley',   f:'anio', nom:'Un parlamento en palacio', d:'Pasar a una monarquía constitucional.', cond:reg(2) });
L({ id:'parlamentaria',cat:'Régimen', ic:'urna',  f:'anio', nom:'Reina, no gobierna', d:'Llegar a una monarquía parlamentaria.', cond:reg(3) });
L({ id:'ornamental',   cat:'Régimen', ic:'cetro', f:'anio', nom:'Corona ornamental', d:'Llegar a una monarquía ceremonial.', cond:E=>reinando(E)&&E.reg>=4 });
L({ id:'autocrata',    cat:'Régimen', ic:'candado',f:'fin', nom:'El último autócrata', d:'Llegar a 2026 reinando con un poder que el siglo daba por muerto.', cond:E=>E.fin&&E.fin.tipo==='reinante'&&E.reg<=1 });

/* ── los reyes y la familia ── */
L({ id:'larga',     cat:'Casa', ic:'reloj',   f:'anio', nom:'Reinado largo', d:'Un mismo soberano en el trono durante cuarenta años.', cond:E=>mil(E).some(r=>((r.hasta==null?E.anio:r.hasta)-r.desde)>=40) });
L({ id:'diez',      cat:'Casa', ic:'corona',  f:'anio', nom:'Diez coronas', d:'Diez soberanos de la Casa en el trono.', cond:E=>mil(E).length>=10 });
L({ id:'abdicacion',cat:'Casa', ic:'flecha',  f:'anio', nom:'Un paso al lado', d:'Un soberano que abdica a tiempo.', cond:E=>mil(E).some(r=>r.motivo==='abdicación') });
L({ id:'casa_llena',cat:'Casa', ic:'cuna',    f:'anio', nom:'Casa llena', d:'Catorce miembros de la Casa vivos a la vez.', cond:E=>Object.values(E.casa.p).filter(p=>S.Familia.vivo(p)&&(p.mix.propia||0)>0).length>=14 });
L({ id:'alianzas',  cat:'Casa', ic:'anillo',  f:'anio', nom:'Primos de media Europa', d:'Tener lazos de boda con cuatro casas reinantes.', cond:E=>Object.keys(E.ali||{}).filter(k=>E.ali[k]).length>=4 });

/* ── la Junta de socios ── */
L({ id:'plan1',     cat:'Junta', ic:'escudo', f:'anio', nom:'Palabra cumplida', d:'Cumplir el primer plan de la Junta.', cond:E=>E.plan&&E.plan.exitos>=1 });
L({ id:'plan5',     cat:'Junta', ic:'check',  f:'anio', nom:'Planificación quinquenal', d:'Cumplir cinco planes de la Junta.', cond:E=>E.plan&&E.plan.exitos>=5 });
L({ id:'confianza', cat:'Junta', ic:'estrella',f:'anio',nom:'La confianza de la Junta', d:'Cumplir dos planes seguidos y ganar una audiencia extra.', cond:E=>reinando(E)&&S.Plan&&S.Plan.bonoAud(E) });

/* ── guerra y diplomacia ── */
L({ id:'victoria',  cat:'Guerra', ic:'espada', f:'anio', nom:'Victoria', d:'Ganar una guerra.', cond:E=>(E.lg&&E.lg.c.vic||0)>=1 });
L({ id:'veteranos', cat:'Guerra', ic:'medalla',f:'anio', nom:'Casa de veteranos', d:'Ganar tres guerras.', cond:E=>(E.lg&&E.lg.c.vic||0)>=3 });
L({ id:'gran_guerra',cat:'Guerra',ic:'canon',  f:'anio', nom:'Superviviente de la Gran Guerra', d:'Salir de la guerra de 1914 sin una derrota.', cond:E=>E.anio>=1919&&(E.guerras||[]).some(g=>/Gran Guerra/.test(g.nom)&&g.res!=='derrota') });
L({ id:'coalicion', cat:'Guerra', ic:'bandera',f:'anio', nom:'Palabra de rey', d:'Ganar una guerra de coalición en nombre de un pacto.', cond:E=>(E.guerras||[]).some(g=>g.tipo==='coalicion'&&g.res==='victoria') });
L({ id:'paz_larga', cat:'Guerra', ic:'sol',    f:'anio', nom:'Cuarenta años de paz', d:'Pasar cuarenta años seguidos sin guerra.', cond:E=>(E.lg&&E.lg.c.paz||0)>=40 });
L({ id:'pactos',    cat:'Guerra', ic:'sobre',  f:'anio', nom:'Dos escudos', d:'Tener dos pactos de defensa a la vez.', cond:E=>reinando(E)&&(E.pactos||[]).length>=2 });

/* ── la Corte ── */
L({ id:'corte_fiel', cat:'Corte', ic:'palacio',f:'anio', nom:'Palacio de fiar', d:'Que las cinco voces de la Corte te sean leales a la vez.', cond:E=>reinando(E)&&S.Corte&&S.Corte.K.every(k=>{ const v=S.Corte.dato(E,k); return v&&v.lea>=68; }) });
L({ id:'corte_vieja',cat:'Corte', ic:'llave',  f:'anio', nom:'La vieja guardia', d:'Un cortesano que sirve a la Casa treinta años seguidos.', cond:E=>reinando(E)&&S.Corte&&S.Corte.K.some(k=>{ const v=S.Corte.dato(E,k); return v&&(E.anio-v.ent)>=30; }) });
L({ id:'corte_genios',cat:'Corte',ic:'libro',  f:'anio', nom:'Los mejores cerebros', d:'Tener a las cinco voces con talento notable al mismo tiempo.', cond:E=>reinando(E)&&S.Corte&&S.Corte.K.every(k=>{ const v=S.Corte.dato(E,k); return v&&v.cap>=62; }) });

/* ── cuentas, fortuna y popularidad ── */
L({ id:'sin_deuda', cat:'Cuentas', ic:'bolsa', f:'anio', nom:'Cuentas claras', d:'Un Estado sin deuda después de 1850.', cond:E=>reinando(E)&&E.anio>=1850&&E.rei.de<=.02*D.EP.tam(E.anio) });
L({ id:'fortuna',   cat:'Cuentas', ic:'moneda',f:'anio', nom:'Una gran fortuna', d:'Reunir un patrimonio de familia que haría palidecer a un banco.', cond:E=>S.Patri.neto(E)>=3.75*S.Reino.base(E) });
L({ id:'cotizacion',cat:'Cuentas', ic:'subir', f:'anio', nom:'Cotización de récord', d:'Pasar de 105 de cotización en la Bolsa de la Corona.', cond:E=>reinando(E)&&(E.cot||0)>=105 });
L({ id:'popular',   cat:'Cuentas', ic:'corazon',f:'anio',nom:'Amada del pueblo', d:'Llevar a la Plaza por encima de 88.', cond:E=>reinando(E)&&E.pil.P>=88 });

/* ── el exilio y la Empresa ── */
L({ id:'golpe',     cat:'Exilio', ic:'canon',  f:'anio', nom:'Cuartelazo', d:'Recuperar el trono con un golpe militar financiado desde el exilio.', cond:E=>(E.exilios||[]).some(x=>x.via==='golpe') });
L({ id:'urnas',     cat:'Exilio', ic:'urna',   f:'anio', nom:'Voluntad popular', d:'Recuperar el trono en un referéndum.', cond:E=>(E.exilios||[]).some(x=>x.via==='urnas') });
L({ id:'armas',     cat:'Exilio', ic:'espada', f:'anio', nom:'Por las armas', d:'Recuperar el trono con la Legión de la Casa.', cond:E=>(E.exilios||[]).some(x=>x.via==='armas'||x.via==='armisticio') });
})();
