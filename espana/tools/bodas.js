/* Bodas: la decisión «boda» del jefe soltero, la gestión «casar» (círculos, tandas, candidatos, dote), «Todavía no», bodas solas y la esposa elegida al crear la casa.
   Uso:  node tools/bodas.js   (sale con código 1 si algo falla) */
const { cargar } = require('./headless.js');
const C = cargar();
const U = C.U, P = C.Personas, F = C.Familia;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };

C.Tiempo.estricto = true;

/* 1. La decisión aparece y se puede resolver tras guardar y cargar */
const E = C.Mundo.nueva({ semilla: 4242, anio: 1900, origen: 'burgues', sexo: 'H', edad: 24, casado: false });
C.E = E;
let d = null, anios = 0;
while (!d && anios < 40) {
  C.Tiempo.avanzar(); anios++;
  d = E.pendientes.find(p => p.clave === 'boda') || null;
  if (!d && E.pendientes.length) C.Decisiones.resolverAuto(E);
}
ok(!!d, `se abre una decisión «boda» (año ${E.anio}, tras ${anios} años)`);
if (d) {
  const p = E.personas[d.ctx.pid];
  console.log('   ', d.titulo, '|', d.texto);
  d.opciones.forEach((o, i) => console.log(`    ${i}. ${o.t} — ${o.d}${o.ok ? '' : ' [cerrada: ' + o.why + ']'}`));
  ok(d.opciones.length === 5, 'tres candidatos + «por su cuenta» + «todavía no»');
  const E2 = JSON.parse(JSON.stringify(E)); C.E = E2;
  const d2 = E2.pendientes.find(x => x.id === d.id);
  const vivas = C.Decisiones.vivas(E2, d2);
  ok(vivas.length === d.opciones.length && vivas.every((o, i) => o.t === d.opciones[i].t), 'las opciones se reconstruyen tras guardar y cargar');
  const r = C.Decisiones.resolver(E2, d.id, 0);
  const p2 = E2.personas[d.ctx.pid];
  ok(r.ok && !!P.conyuge(E2, p2), 'aceptar el primer candidato casa a ' + P.nombre(p2) + ': ' + r.msg);
  ok(p2.afin > 0 && P.conyuge(E2, p2).afin === p2.afin, 'la afinidad queda en la pareja: ' + p2.afin);
  /* «Todavía no» */
  C.E = E;
  const rr = C.Decisiones.resolver(E, d.id, 4);
  ok(rr.ok && p.rechazo === E.anio && !P.conyuge(E, p), '«Todavía no» no casa y deja marca: ' + rr.msg);
  ok(F.propuesta(E, p) === null, 'no se insiste el mismo año');
}

/* 2. Gestión «casar»: círculos y tandas */
{
  C.E = C.Mundo.nueva({ semilla: 77, anio: 1930, origen: 'terrateniente', sexo: 'H', edad: 30, casado: true });
  const E = C.E;
  /* un hijo mayor de edad */
  const J = P.jefe(E);
  const h = F.nuevaPersona(E, { sexo: 'H', nac: E.anio - 22, rama: 'casa', rho: 40 }); h.padre = J.id; J.hijos.push(h.id);
  const A = C.Acciones;
  const campos = A.get('casar').campos(E, { persona: h.id });
  console.log('   campos:', campos.map(c => c.id + ':' + c.tipo + (c.opciones ? '(' + c.opciones.length + ')' : '')).join(' '));
  ok(campos.map(c => c.id).join().startsWith('persona,circulo,tanda,cand'), 'campos persona, circulo, tanda y cand');
  const circs = campos.find(c => c.id === 'circulo').opciones.map(o => o.v);
  ok(circs.includes('noble') && circs.includes('fuera') && circs.includes('abajo'), 'círculos en 1930: ' + circs.join(', '));
  const nobles = A.get('casar').campos(E, { persona: h.id, circulo: 'noble' }).find(c => c.id === 'cand');
  ok(nobles.opciones.length === 4, '4 candidatos por tanda');
  const todos = F.candidatos(E, h, 'noble', 0);
  ok(todos.every(c => c.noble), 'todos los de la nobleza son nobles');
  const t1 = F.candidatos(E, h, 'noble', 1);
  ok(t1[0].cid !== todos[0].cid, 'otra tanda trae otros candidatos');
  ok(F.candidatos(E, h, 'noble', 0)[0].cid === todos[0].cid, 'la misma tanda se repite al reabrir');
  const fuera = F.candidatos(E, h, 'fuera', 0);
  ok(fuera.every(c => c.attrs.region !== h.region), 'de fuera: otra región (' + fuera.map(c => c.attrs.region).join(',') + ' vs ' + h.region + ')');
  const tierra = F.candidatos(E, h, 'tierra', 0);
  ok(tierra.every(c => c.attrs.region === h.region), 'de nuestra tierra: misma región');
  const media = a => a.reduce((s, c) => s + Math.log(c.rho), 0) / a.length;
  const muestra = circ => Array.from({ length: 60 }, () => F.candidato(E, h, { circulo: circ }));
  console.log('    ln(rho) medio — arriba', media(muestra('arriba')).toFixed(2), '· igual', media(muestra('igual')).toFixed(2), '· abajo', media(muestra('abajo')).toFixed(2));
  ok(media(muestra('arriba')) > media(muestra('igual')) && media(muestra('igual')) > media(muestra('abajo')), 'arriba > igual > abajo en fortuna');
  const previa = A.get('casar').previa(E, { persona: h.id, cand: todos[0].cid });
  ok(/boda costará/.test(previa), 'vista previa: ' + previa.replace(/<[^>]+>/g, ''));
  const c0 = todos[0];
  const antes = E.efectivo;
  const r = A.ejecutar('casar', { persona: h.id, cand: c0.cid, circulo: 'noble', tanda: 0, dote: 0 });
  ok(r.ok, 'ejecutar casar: ' + r.msg);
  ok(!!P.conyuge(E, h), 'queda casado');
  ok(!E.ofertas.novios[h.id], 'se limpian las ofertas');
  const r2 = A.ejecutar('casar', { persona: h.id, cand: c0.cid });
  ok(r2.ok === false, 'no se puede casar dos veces: ' + r2.msg);
}

/* 3. Ajuste bodasSolas: no se abren decisiones y los de la casa se casan igual */
{
  let abiertas = 0, bodas = 0;
  C.Bus.on && C.Bus.on('boda', () => { bodas++; });
  for (let s = 1; s <= 6; s++) {
    const E = C.Mundo.nueva({ semilla: s * 31, anio: 1880 + s * 12, origen: 'hidalgo', edad: 28 });
    C.E = E; E.ajustes.bodasSolas = true;
    for (let i = 0; i < 45; i++) { if (C.Tiempo.bloqueo()) { abiertas += E.pendientes.filter(p => p.clave === 'boda').length; C.Decisiones.resolverAuto(E); } if (C.Tiempo.bloqueo()) break; C.Tiempo.avanzar(); }
  }
  ok(abiertas === 0, 'con bodasSolas no se abre ninguna decisión «boda» (' + abiertas + ')');
  ok(bodas > 0, 'pero hubo bodas: ' + bodas);
}

/* 4. Creación con cónyuge elegido */
{
  const E = C.Mundo.nueva({ semilla: 5, anio: 1950, origen: 'burgues', sexo: 'H', edad: 38, casado: true, conyuge: { nombre: 'Remedios', circulo: 'arriba' } });
  const J = P.jefe(E), s = P.conyuge(E, J);
  ok(!!s && s.n === 'Remedios', 'el cónyuge elegido se llama Remedios: ' + (s && P.nombre(s)));
  const E2 = C.Mundo.nueva({ semilla: 5, anio: 1950, origen: 'burgues', sexo: 'H', edad: 38, casado: true, conyuge: { nombre: '<b>Mal</b>', circulo: 'inventado' } });
  const s2 = P.conyuge(E2, P.jefe(E2));
  ok(!!s2 && !/[<>]/.test(s2.n), 'el nombre se sanea: ' + (s2 && s2.n));
}

console.log(fallos ? `\n${fallos} FALLOS` : '\nTodo bien');
process.exitCode = fallos ? 1 : 0;
