/* CASA REAL, S. A. — los logros: lo que la Casa deja escrito, partida tras partida */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const L=D.logro;
const reinando=E=>E.fase==='reinando';
const mil=E=>E.casa.reyes;
const reg=n=>E=>E.f && E.f['reg'+n]!=null;

/* ── la dinastía y su suerte ── */
L({ id:'hoy',         cat:'Dinastía', ic:'corona',  f:'fin',  nom:'Hasta hoy', d:'Llegar a 2026 con la Casa reinando.', cond:E=>E.fin&&(E.fin.tipo==='reinante'||E.fin.tipo==='restaurada') });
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
L({ id:'autocrata',    cat:'Régimen', ic:'candado',f:'fin', nom:'Una Corona que aún pesa', d:'Llegar a 2026 reinando sin que la monarquía haya quedado en puro adorno: régimen parlamentario como mucho, nunca ceremonial.', cond:E=>E.fin&&(E.fin.tipo==='reinante'||E.fin.tipo==='restaurada')&&E.reg<=3 });

/* ── los reyes y la familia ── */
L({ id:'larga',     cat:'Casa', ic:'reloj',   f:'anio', nom:'Reinado largo', d:'Un mismo soberano en el trono durante cuarenta y cinco años.', cond:E=>mil(E).some(r=>((r.hasta==null?E.anio:r.hasta)-r.desde)>=45) });
L({ id:'diez',      cat:'Casa', ic:'corona',  f:'anio', nom:'Diez coronas', d:'Diez soberanos de la Casa en el trono.', cond:E=>mil(E).length>=10 });
L({ id:'abdicacion',cat:'Casa', ic:'flecha',  f:'anio', nom:'Un paso al lado', d:'Un soberano que abdica, por su pie, después de reinar más de veinticinco años.', cond:E=>mil(E).some(r=>r.motivo==='abdicación'&&r.hasta!=null&&(r.hasta-r.desde)>=25) });
L({ id:'casa_llena',cat:'Casa', ic:'cuna',    f:'anio', nom:'Casa llena', d:'Noventa parientes de la Casa vivos a la vez.', cond:E=>Object.values(E.casa.p).filter(p=>S.Familia.vivo(p)&&(p.casa==='propia'||(p.mix.propia||0)>=1/8)).length>=90 });
L({ id:'alianzas',  cat:'Casa', ic:'anillo',  f:'anio', nom:'Primos de media Europa', d:'Tener lazos de boda con veinte casas reinantes a la vez.', cond:E=>(E.casas||[]).filter(h=>h.est==='rei'&&E.ali&&E.ali[h.id]!=null).length>=20 });

/* ── la Junta de socios ── */
L({ id:'plan1',     cat:'Junta', ic:'escudo', f:'anio', nom:'Palabra cumplida', d:'Cumplir el primer plan de la Junta.', cond:E=>E.plan&&E.plan.exitos>=1 });
L({ id:'plan5',     cat:'Junta', ic:'check',  f:'anio', nom:'Planificación quinquenal', d:'Cumplir veinticinco planes de la Junta.', cond:E=>E.plan&&E.plan.exitos>=25 });
L({ id:'confianza', cat:'Junta', ic:'estrella',f:'anio',nom:'La confianza de la Junta', d:'Cumplir ocho planes seguidos.', cond:E=>E.plan&&E.plan.racha>=8 });

/* ── guerra y diplomacia ── */
L({ id:'victoria',  cat:'Guerra', ic:'espada', f:'anio', nom:'Victoria', d:'Ganar una guerra.', cond:E=>(E.lg&&E.lg.c.vic||0)>=1 });
L({ id:'veteranos', cat:'Guerra', ic:'medalla',f:'anio', nom:'Casa de veteranos', d:'Ganar seis guerras.', cond:E=>(E.lg&&E.lg.c.vic||0)>=6 });
L({ id:'gran_guerra',cat:'Guerra',ic:'canon',  f:'anio', nom:'Superviviente de la Gran Guerra', d:'Salir de la guerra de 1914 sin una derrota.', cond:E=>E.anio>=1919&&(E.guerras||[]).some(g=>/Gran Guerra/.test(g.nom)&&g.res!=='derrota') });
L({ id:'coalicion', cat:'Guerra', ic:'bandera',f:'anio', nom:'Palabra de rey', d:'Ganar una guerra de coalición en nombre de un pacto.', cond:E=>(E.guerras||[]).some(g=>g.tipo==='coalicion'&&g.res==='victoria') });
L({ id:'paz_larga', cat:'Guerra', ic:'sol',    f:'anio', nom:'Setenta años de paz', d:'Pasar setenta años seguidos sin guerra.', cond:E=>(E.lg&&E.lg.c.paz||0)>=70 });
L({ id:'pactos',    cat:'Guerra', ic:'sobre',  f:'anio', nom:'Dos escudos', d:'Tener dos pactos de defensa a la vez.', cond:E=>reinando(E)&&(E.pactos||[]).length>=2 });

/* ── la Corte ── */
L({ id:'corte_fiel', cat:'Corte', ic:'palacio',f:'anio', nom:'Palacio de fiar', d:'Que las cinco voces de la Corte te sean leales a la vez.', cond:E=>reinando(E)&&S.Corte&&S.Corte.K.every(k=>{ const v=S.Corte.dato(E,k); return v&&v.lea>=68; }) });
L({ id:'corte_vieja',cat:'Corte', ic:'llave',  f:'anio', nom:'La vieja guardia', d:'Un cortesano que sirve a la Casa treinta y dos años seguidos.', cond:E=>reinando(E)&&S.Corte&&S.Corte.K.some(k=>{ const v=S.Corte.dato(E,k); return v&&(E.anio-v.ent)>=32; }) });
L({ id:'corte_genios',cat:'Corte',ic:'libro',  f:'anio', nom:'Los mejores cerebros', d:'Tener a las cinco voces con talento notable al mismo tiempo.', cond:E=>reinando(E)&&S.Corte&&S.Corte.K.every(k=>{ const v=S.Corte.dato(E,k); return v&&v.cap>=56; }) });

/* ── el Consejo de Ministros ── */
L({ id:'gabinete_genios',  cat:'Gobierno', ic:'libro',  f:'anio', nom:'Un gabinete de talentos', d:'Reunir un Consejo de al menos seis ministros cuyo talento medio sea excepcional.', cond:E=>reinando(E)&&S.Consejo&&S.Consejo.ks(E).length>=6&&S.Consejo.mediaTalento(E)>=70 });
L({ id:'gabinete_mesa',    cat:'Gobierno', ic:'ley',    f:'anio', nom:'La cabecera de la mesa', d:'Presidir veinticinco consejos de ministros.', cond:E=>!!E.cons&&E.cons.n>=25 });
L({ id:'gabinete_limpio',  cat:'Gobierno', ic:'escudo', f:'anio', nom:'Manos limpias', d:'Cuarenta y cinco años seguidos sin un solo escándalo ministerial.', cond:E=>reinando(E)&&!!E.cons&&E.cons.sinEsc>=45 });

/* ── la nobleza y sus títulos ── */
L({ id:'nob_libro_oro', cat:'Nobleza', ic:'libro',   f:'anio', nom:'El Libro de Oro', d:'Tener veinte casas con título a la vez.', cond:E=>reinando(E)&&!!E.nob&&E.nob.casas.length>=20 });
L({ id:'nob_honor',     cat:'Nobleza', ic:'medalla', f:'anio', nom:'El honor, intacto', d:'Entrar en el siglo XX reinando, con ocho mercedes repartidas y el honor de la Corona por encima de 70.', cond:E=>reinando(E)&&E.anio>=1900&&!!E.nob&&E.nob.n>=8&&E.nob.honor>=70 });
L({ id:'nob_venta',     cat:'Nobleza', ic:'moneda',  f:'anio', nom:'Un título, a buen precio', d:'Vender diez títulos a quien pueda pagarlos.', cond:E=>!!E.nob&&E.nob.vend>=10 });
L({ id:'nob_reversion', cat:'Nobleza', ic:'corona',  f:'anio', nom:'A la Corona', d:'Incorporar al patrimonio de la Casa las tierras de cuatro casas extinguidas.', cond:E=>!!E.nob&&E.nob.rev>=4 });
L({ id:'nob_ramas',     cat:'Nobleza', ic:'cuna',    f:'anio', nom:'Ramas de la Casa', d:'Tener a la vez dos casas con título nacidas de infantes de la propia familia.', cond:E=>reinando(E)&&!!E.nob&&E.nob.casas.filter(c=>c.orig==='real').length>=2 });

/* ── las armas de la Casa ── */
L({ id:'her_cuarteles', cat:'Heráldica', ic:'escudo',  f:'anio', nom:'Un escudo de familia', d:'Llevar a la vez tres alianzas escritas en un escudo cuartelado.', cond:E=>!!E.arm&&E.arm.cuarteles.length>=3 });
L({ id:'her_honores',   cat:'Heráldica', ic:'medalla', f:'anio', nom:'Honores de guerra', d:'Tener dos aumentos de honor en el escudo, ganados en campaña o en ultramar.', cond:E=>!!E.arm&&E.arm.aum.length>=2 });
L({ id:'her_estilos',   cat:'Heráldica', ic:'pluma',   f:'anio', nom:'Rey de armas', d:'Reformar el escudo de la Casa con tres estilos distintos a lo largo de los siglos.', cond:E=>!!E.arm&&Object.keys(E.arm.usados||{}).length>=3 });
L({ id:'her_corona',    cat:'Heráldica', ic:'corona',  f:'anio', nom:'La corona recobrada', d:'Volver del exilio y recuperar el escudo con su corona.', cond:E=>reinando(E)&&!!E.arm&&E.arm.aum.some(a=>a.k==='restauracion') });

/* ── sucesión y sangre ── */
L({ id:'suc_pragmatica', cat:'Sucesión', ic:'ley',    f:'anio', nom:'La pragmática', d:'Reformar la ley de sucesión y ver reinar a una mujer sin que por ello estalle una guerra civil.', cond:E=>reinando(E)&&!!E.cues&&E.cues.cambios.length>=1&&!(E.cues.guerras>0)&&!!S.Familia.mon(E)&&S.Familia.mon(E).sx==='F' });
L({ id:'suc_civil',      cat:'Sucesión', ic:'espada', f:'anio', nom:'Pretendiente vencido', d:'Ganar una guerra civil por la sucesión.', cond:E=>!!E.cues&&E.cues.victorias>=1 });
L({ id:'suc_convenio',   cat:'Sucesión', ic:'pluma',  f:'anio', nom:'Un convenio a tiempo', d:'Evitar o terminar una guerra por la sucesión con un convenio y no con una batalla.', cond:E=>!!E.cues&&E.cues.convenios>=1 });
L({ id:'suc_abrazo',     cat:'Sucesión', ic:'anillo', f:'anio', nom:'El abrazo de las dos ramas', d:'Cerrar una disputa dinástica con una boda que une a las dos ramas de la Casa.', cond:E=>!!E.cues&&E.cues.reconc>=1 });
L({ id:'suc_razon',      cat:'Sucesión', ic:'corona', f:'anio', nom:'El rey que recobró la razón', d:'Ver volver al soberano al trono después de una regencia por incapacidad.', cond:E=>reinando(E)&&E.f.recobro!=null });
L({ id:'suc_sangre',     cat:'Sucesión', ic:'cuna',   f:'anio', nom:'Sangre nueva', d:'Reinar un siglo entero sin que nadie en la familia cercana del soberano sea hijo de primos o de parientes más cercanos.', cond:E=>reinando(E)&&(E.f.limpios||0)>=S.Sangre.LIMPIA });
L({ id:'fam_primos',     cat:'Sucesión', ic:'anillo', f:'anio', nom:'Entre primos', d:'Celebrar dentro de la Casa una boda entre primos hermanos o parientes aún más cercanos.', cond:E=>(E.f.famMax||0)>=.06 });
L({ id:'fam_unida',      cat:'Sucesión', ic:'cuna',   f:'anio', nom:'Todo queda en familia', d:'Celebrar cuatro bodas dentro de la Casa en una misma partida.', cond:E=>(E.f.bodasFam||0)>=4 });
L({ id:'rama_fundada',   cat:'Sucesión', ic:'corona', f:'anio', nom:'Una rama en otro trono', d:'Enviar a un infante de la Casa a reinar en otra corte.', cond:E=>(E.f.ramas||0)>=1 });
L({ id:'rama_doble',     cat:'Sucesión', ic:'corona', f:'anio', nom:'Dos coronas, una familia', d:'Tener dos ramas hermanas reinando a la vez.', cond:E=>(E.f.ramasMax||0)>=2 });
L({ id:'rama_salva',     cat:'Sucesión', ic:'corona', f:'anio', nom:'La rama que salvó la Corona', d:'Que la Corona pase a una rama hermana cuando la línea principal se extingue.', cond:E=>E.f.ramaHereda!=null });
L({ id:'rama_boda',      cat:'Sucesión', ic:'anillo', f:'anio', nom:'Dos coronas, un anillo', d:'Casar a un príncipe o a una princesa de la Casa con alguien de una rama hermana.', cond:E=>(E.f.bodasRama||0)>=1 });
L({ id:'fam_tio',        cat:'Sucesión', ic:'corona', f:'anio', nom:'Tío y sobrina', d:'Casar al soberano con su sobrina.', cond:E=>E.f.tioSobrina!=null });

/* ── cuentas, fortuna y popularidad ── */
L({ id:'sin_deuda', cat:'Cuentas', ic:'bolsa', f:'anio', nom:'Cuentas claras', d:'Entrar en el siglo XX sin deuda pública: estar reinando en 1900 con la deuda a cero.', cond:E=>reinando(E)&&E.anio===1900&&E.rei.de<=.02*D.EP.tam(1900) });
L({ id:'fortuna',   cat:'Cuentas', ic:'moneda',f:'anio', nom:'Una gran fortuna', d:'Reunir un patrimonio de familia equivalente a ocho presupuestos del Estado.', cond:E=>S.Patri.neto(E)>=8*S.Reino.base(E) });
L({ id:'cotizacion',cat:'Cuentas', ic:'subir', f:'anio', nom:'Cotización de récord', d:'Superar los 103 puntos de cotización en la Bolsa de la Corona.', cond:E=>reinando(E)&&(E.cot||0)>=103 });
L({ id:'popular',   cat:'Cuentas', ic:'corazon',f:'anio',nom:'Amada del pueblo', d:'Llevar a la Plaza por encima de 94.', cond:E=>reinando(E)&&E.pil.P>=94 });

/* ── el exilio y la Empresa ── */
L({ id:'golpe',     cat:'Exilio', ic:'canon',  f:'anio', nom:'Cuartelazo', d:'Recuperar el trono con un golpe militar financiado desde el exilio.', cond:E=>(E.exilios||[]).some(x=>x.via==='golpe') });
L({ id:'urnas',     cat:'Exilio', ic:'urna',   f:'anio', nom:'Voluntad popular', d:'Recuperar el trono en un referéndum.', cond:E=>(E.exilios||[]).some(x=>x.via==='urnas') });
L({ id:'armas',     cat:'Exilio', ic:'espada', f:'anio', nom:'Por las armas', d:'Recuperar el trono con la Legión de la Casa.', cond:E=>(E.exilios||[]).some(x=>x.via==='armas'||x.via==='armisticio') });
})();
