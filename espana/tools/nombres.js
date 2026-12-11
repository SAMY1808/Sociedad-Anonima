/* Nombres: la decisión «bautizo» (sugerencias y nombre escrito), gemelos, el ajuste «Elegir el nombre de mis hijos» y el cambio de nombre desde la ficha.
   Uso:  node tools/nombres.js   (sale con código 1 si algo falla) */
const { cargar } = require('./headless.js');
const C = cargar();
const U = C.U, P = C.Personas, F = C.Familia;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };
C.Tiempo.estricto = true;

/* 1. Hasta que nace un hijo del jefe */
const nuevaCasa = (semilla, anio) => { const E = C.Mundo.nueva({ semilla, anio, origen: 'burgues', sexo: 'H', edad: 27, casado: true }); C.E = E; return E; };
let E = nuevaCasa(11, 1905), d = null, n = 0;
while (!d && n < 30) {
  if (C.Tiempo.bloqueo()) C.Decisiones.resolverAuto(E);
  C.Tiempo.avanzar(); n++;
  d = E.pendientes.find(p => p.clave === 'bautizo') || null;
}
ok(!!d, `se abre una decisión «bautizo» (${E.anio})`);
if (d) {
  const b = E.personas[d.ctx.bid];
  console.log('   ', d.titulo, '|', d.texto);
  d.opciones.forEach((o, i) => console.log(`    ${i}. ${o.t} — ${o.d}${o.texto ? ' [texto]' : ''}`));
  ok(!!b && b.pendBautizo === true, 'el bebé espera nombre');
  ok(!E.cronica.some(c => c.p === b.id), 'la crónica aún no ha anunciado el nacimiento');
  const campo = C.Decisiones.campo(E, d);
  ok(campo && campo.max === 30, 'la decisión pide una casilla de texto');
  const def = d.ctx.def;
  ok(d.opciones.length >= 3 && d.opciones[d.opciones.length - 1].texto, 'sugerencias + opción de texto');
  /* ida y vuelta por JSON */
  const E2 = JSON.parse(JSON.stringify(E)); C.E = E2;
  const d2 = E2.pendientes.find(x => x.id === d.id);
  ok(C.Decisiones.vivas(E2, d2).length === d.opciones.length, 'las opciones se reconstruyen tras guardar y cargar');
  const r = C.Decisiones.resolver(E2, d.id, d.opciones.length - 1, '  Íñigo <b>  ');
  const b2 = E2.personas[d.ctx.bid];
  ok(r.ok && b2.n === 'Íñigo b' && !b2.pendBautizo, 'texto escrito saneado: «' + b2.n + '» — ' + r.msg);
  const linea = E2.cronica.filter(c => c.p === b2.id).pop();
  ok(!!linea && linea.t.includes('Íñigo b'), 'la crónica lo anuncia con el nombre final: ' + (linea && linea.t));
  /* sin texto: cae en el nombre previsto */
  C.E = E;
  const r3 = C.Decisiones.resolver(E, d.id, d.opciones.length - 1, '   ');
  ok(r3.ok && b.n === def, 'sin texto se queda el nombre previsto («' + b.n + '»)');
  /* modo automático: elige el nombre previsto */
  const E4 = JSON.parse(JSON.stringify(E)); void E4;
}

/* 2. Automático: la opción marcada es el nombre previsto */
{
  let d = null;
  for (let sem = 12; sem < 30 && !d; sem++) {
    E = nuevaCasa(sem, 1960);
    for (let n = 0; n < 30 && !d && !E.meta.fin; n++) { if (C.Tiempo.bloqueo()) C.Decisiones.resolverAuto(E); C.Tiempo.avanzar(); d = E.pendientes.find(p => p.clave === 'bautizo') || null; }
  }
  ok(!!d, 'decisión en otra época (' + E.anio + ')');
  if (d) {
    const def = d.ctx.def, i = C.Decisiones.auto(E, d);
    ok(d.opciones[i].t === def, 'el modo automático elige «' + def + '»');
    C.Decisiones.resolver(E, d.id, i);
    ok(E.personas[d.ctx.bid].n === def, 'queda con el nombre previsto');
  }
}

/* 3. Ajuste bautizo=false: no hay decisión y la crónica anuncia el nacimiento */
{
  let decisiones = 0, nacidos = 0;
  for (let s = 1; s <= 5; s++) {
    E = nuevaCasa(s * 17, 1900 + s * 15); E.ajustes.bautizo = false;
    for (let i = 0; i < 25; i++) { if (C.Tiempo.bloqueo()) { decisiones += E.pendientes.filter(p => p.clave === 'bautizo').length; C.Decisiones.resolverAuto(E); } C.Tiempo.avanzar(); }
    nacidos += E.cronica.filter(c => /^Nace /.test(c.t)).length;
  }
  ok(decisiones === 0, 'con el ajuste desactivado no hay decisiones de bautizo (' + decisiones + ')');
  ok(nacidos > 0, 'y los nacimientos siguen en la crónica (' + nacidos + ')');
}

/* 4. Gemelos: una decisión por bebé, la crónica sale al nombrar al último */
{
  E = nuevaCasa(21, 1930);
  const J = P.jefe(E), m = J.sexo === 'M' ? J : P.conyuge(E, J), h = J.sexo === 'M' ? P.conyuge(E, J) : J;
  const bebes = [F.nacer(E, m, h), F.nacer(E, m, h)];
  E.pendientes.length = 0;
  bebes.forEach(b => F.bautizo(E, b, bebes, m, h));
  ok(E.pendientes.length === 2, 'dos decisiones');
  const antes = E.cronica.length;
  C.Decisiones.resolver(E, E.pendientes[0].id, 0);
  ok(E.cronica.length === antes, 'tras el primero aún no hay línea de crónica');
  C.Decisiones.resolver(E, E.pendientes[0].id, 0);
  const l = E.cronica[E.cronica.length - 1];
  ok(E.cronica.length === antes + 1 && /gemelos/.test(l.t), 'tras el segundo sale una sola línea: ' + l.t);
}

/* 5. Renombrar desde la ficha */
{
  E = nuevaCasa(33, 1950);
  const J = P.jefe(E), c = P.conyuge(E, J);
  const r = F.renombrar(E, c, '  Lucía  ');
  ok(r.ok && c.n === 'Lucía' && c.vida[c.vida.length - 1][1].startsWith('Pasa a llamarse Lucía'), 'renombrar: ' + r.msg);
  ok(F.renombrar(E, c, '   ').ok === false, 'no admite un nombre vacío');
  const d = E.personas[Object.keys(E.personas).find(k => !E.personas[k].vivo) || ''];
  ok(!d || F.renombrar(E, d, 'X').ok === false, 'no se renombra a los difuntos');
}

console.log(fallos ? `\n${fallos} FALLOS` : '\nTodo bien');
process.exitCode = fallos ? 1 : 0;
