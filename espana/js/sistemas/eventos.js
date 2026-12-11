/* Eventos: lo que le pasa a una casa española aunque nadie haya hecho nada (cosechas, incendios, pleitos, amores, loterías…).
   Cada año se sortean unos pocos de entre los que encajan con la situación de la casa; algunos se resuelven solos y otros abren una decisión.
   Las opciones de una decisión se vuelven a calcular al resolverla: no pueden crear personas ni cosas, eso lo hace el suceso al abrirla. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Pat = () => C.Patrimonio, Efx = () => C.Efx, Dec = () => C.Decisiones, F = () => C.Familia;
  const RHO = U.RHO;
  const H = () => C.Historia.ayudas;

  const jefe = E => P().jefe(E);
  const ruralV = E => H().valorBienes(E, H().esRural);
  const mejorBien = (E, f) => { const l = E.bienes.filter(f || (() => true)); return l.length ? U.pesado(l, b => Pat().valor(E, b)) : null; };
  const INDUSTRIA = ['textil', 'minas', 'siderurgia', 'naviera', 'construccion', 'automocion', 'quimica', 'electricidad', 'conservas'];
  const propensa = e => INDUSTRIA.includes(e.sector) && (e.clima == null || e.clima < 68) && !e.efecto;
  const era = (E, a, b) => E.anio >= a && E.anio < b;
  const ex = (E, p) => P().conyuge(E, p);

  /* ══ Sucesos que se resuelven solos ══
     p: probabilidad anual · si: condición · f: lo que pasa */
  const EVENTOS = [
    { id: 'loteria', desde: 1812, p: .004, f(E) {
      const x = Math.max(.4 * RHO, H().neto(E) * .003) * U.rf(.8, 1.6);
      Efx().ingreso(E, 'Premio de la Lotería', x, true);
      Efx().log(E, `Te toca un décimo del Gordo de Navidad: ${U.din(x)}.`, 'din');
    } },
    { id: 'cosecha', hasta: 1985, p: .06, si: E => ruralV(E) > 0, f(E) {
      const x = ruralV(E) * .02 * U.rf(.8, 1.4);
      Efx().ingreso(E, 'Cosecha excepcional', x);
      Efx().log(E, `Año de cosecha excepcional: tus fincas dan ${U.din(x)} más de lo normal.`, 'bien');
    } },
    { id: 'sequia', hasta: 1995, p: .05, si: E => ruralV(E) > 0, f(E) {
      const x = ruralV(E) * .015 * U.rf(.8, 1.5);
      Efx().gasto(E, 'Pérdidas por la sequía', x);
      Efx().log(E, `Una sequía o una helada arruina parte de la cosecha: pierdes ${U.din(x)} en rentas e impagos.`, 'mal');
    } },
    { id: 'incendio', p: .008, si: E => E.bienes.some(b => D().sub(b.sub).tipo !== 'arte'), f(E) {
      const b = mejorBien(E, b => D().sub(b.sub).tipo !== 'arte');
      const dano = U.rf(.08, .3), cob = E.anio >= 1950 ? .75 : E.anio >= 1880 ? .3 : 0, perdida = dano * (1 - cob);
      const v = Pat().valor(E, b); b.base *= 1 - perdida;
      Efx().log(E, `Un incendio daña «${b.nombre}»: ${cob ? 'el seguro cubre una parte y la casa pierde' : 'pierdes'} ${U.din(v * perdida)}.`, 'mal');
    } },
    { id: 'bandoleros', hasta: 1860, p: .04, si: E => ruralV(E) > 0, f(E) {
      const x = Math.min(H().liq(E) * .3, U.rf(.1, .35) * RHO * (1 + H().neto(E) / (200 * RHO)));
      Efx().gasto(E, 'Robo de unos bandoleros', x); H().cierre(E);
      Efx().log(E, `Una partida de bandoleros asalta una de tus fincas y se lleva ${U.din(x)}.`, 'mal');
    } },
    { id: 'herencia_lejana', p: .01, f(E) {
      const x = Math.max(.6 * RHO, H().neto(E) * .01) * U.rf(.6, 1.6), imp = x * .15;
      Efx().ingreso(E, 'Herencia de un pariente lejano', x - imp, true);
      Efx().log(E, `Muere sin hijos un pariente lejano y te deja ${U.din(x)}; tras el impuesto de sucesiones, te quedan ${U.din(x - imp)}.`, 'din');
    } },
    { id: 'inspeccion', desde: 1900, p: .012, si: E => H().neto(E) > 40 * RHO, f(E) {
      const x = H().neto(E) * .002 * U.rf(.5, 1.5);
      Efx().gasto(E, 'Sanción tras una inspección de Hacienda', x); Efx().prestigio(E, -1); H().cierre(E);
      Efx().log(E, `Hacienda revisa tus cuentas y encuentra «diferencias»: pagas ${U.din(x)} entre sanción e intereses.`, 'mal');
    } },
    { id: 'banco', desde: 1840, p: E => era(E, 2009, 2014) ? .03 : .004, si: E => E.cartera.deuda >= 2 * RHO, f(E) {
      const x = E.cartera.deuda * U.rf(.15, .4); E.cartera.deuda -= x;
      if (E.informe && E.informe.rend) E.informe.rend.cartera = (E.informe.rend.cartera || 0) - x;
      Efx().log(E, era(E, 2009, 2014) ? `Tu caja de ahorros se hunde y los títulos que te vendieron como «seguros» valen una fracción: pierdes ${U.din(x)}.` : `Quiebra el banco donde tenías colocada parte de tu cartera: pierdes ${U.din(x)}.`, 'mal');
    } },
    { id: 'huelga', desde: 1880, p: .045, si: E => E.empresas.some(propensa), f(E) {
      /* donde peor se trata a la plantilla, más probable es la huelga; con sueldos generosos casi no ocurre */
      const e = U.pesado(E.empresas.filter(propensa), x => 100 - (x.clima == null ? 60 : x.clima));
      e.efecto = { hasta: E.anio + 1, d: -.05, t: 'Huelga' };
      if (e.clima != null) e.clima = Math.min(100, e.clima + 12);
      Efx().log(E, `Huelga en «${e.nombre}»: producción parada unas semanas y beneficios a la baja.`, 'mal');
    } },
    { id: 'contrata', p: .035, si: E => E.empresas.length > 0, f(E) {
      const e = U.pick(E.empresas);
      e.efecto = { hasta: E.anio + 1, d: .06, t: 'Gran contrata' };
      Efx().log(E, `«${e.nombre}» consigue una gran contrata: buenas perspectivas para el año que viene.`, 'bien');
    } },
    { id: 'socio_estafa', p: .012, si: E => E.empresas.some(e => e.part < .99 && e.forma !== 'autonomo'), f(E) {
      const e = U.pick(E.empresas.filter(e => e.part < .99 && e.forma !== 'autonomo')), k = U.rf(.82, .95);
      e.valor *= k;
      Efx().log(E, `Descubres que un socio de «${e.nombre}» llevaba años desviando fondos: la empresa pierde un ${U.pct(1 - k)} de su valor.`, 'mal');
    } },
    { id: 'recordatorio', p: .15, si: E => { const J = jefe(E); return J && P().edad(E, J) >= 52 && E.casa.testamento.otorgado == null && P().hijos(E, J, true).length >= 2; }, f(E) {
      Efx().log(E, 'Tu notario te recuerda que sigues sin hacer testamento: si faltas, la ley repartirá la casa a partes iguales entre tus hijos y el sucesor tendrá que pagar a sus hermanos.', 'neu');
    } },

    /* ══ Sucesos que abren una decisión ══ */
    { id: 'hijo_natural', p: E => era(E, 1800, 1975) ? .014 : .009, si: E => { const J = jefe(E); return J && J.sexo === 'H' && P().edad(E, J) >= 22 && P().edad(E, J) <= 62 && J.orient !== 'mismo'; }, f(E) {
      const J = jefe(E), M = F().nuevaPersona(E, { sexo: 'M', nac: E.anio - U.ri(19, 34), region: J.region, ciudad: J.ciudad, rho: 1.5, rama: 'fuera' });
      const h = F().nacer(E, M, J);
      h.natural = true; h.reconocido = false; h.rama = 'fuera'; h.vecindad = M.vecindad;
      Dec().crear(E, 'hijo_natural', { hijo: h.id, madre: M.id });
    } },
    { id: 'divorcio', p: E => E.anio >= 2005 ? .016 : .011, si: E => { const J = jefe(E), c = J && ex(E, J); return !!c && c.vivo && (E.anio >= 1981 || era(E, 1932, 1939)) && E.anio - (J.boda || E.anio) >= 3; }, f(E) {
      Dec().crear(E, 'divorcio', { c: ex(E, jefe(E)).id });
    } },
    { id: 'pleito', p: .025, si: E => ruralV(E) > 0, f(E) {
      const b = mejorBien(E, H().esRural); Dec().crear(E, 'pleito_vecinos', { b: b.id });
    } },
    { id: 'amor_desigual', p: .02, si: E => P().vivos(E).some(p => p.rama === 'casa' && p.id !== E.casa.jefe && !p.conyuge && !p.celibe && !p.estudia && P().edad(E, p) >= 19 && P().edad(E, p) <= 32 && p.orient !== 'mismo'), f(E) {
      const p = U.pick(P().vivos(E).filter(p => p.rama === 'casa' && p.id !== E.casa.jefe && !p.conyuge && !p.celibe && !p.estudia && P().edad(E, p) >= 19 && P().edad(E, p) <= 32 && p.orient !== 'mismo'));
      Dec().crear(E, 'amor_desigual', { p: p.id });
    } },
    { id: 'cargo', p: .02, si: E => { const J = jefe(E); return J && P().edad(E, J) >= 30 && P().edad(E, J) <= 68 && (E.casa.influencia >= 40 || E.casa.prestigio >= 55) && !(E.casa.marcas.cargoHasta > E.anio); }, f(E) {
      Dec().crear(E, 'cargo', {});
    } },
    { id: 'oportunidad', p: .02, si: E => H().liq(E) >= 3 * RHO, f(E) { Dec().crear(E, 'oportunidad', {}); } },
    { id: 'expropiacion', desde: 1850, p: E => E.anio >= 1950 ? .014 : .01, si: E => E.bienes.some(b => b.id !== E.casa.vivienda && D().sub(b.sub).tipo !== 'arte'), f(E) {
      const b = mejorBien(E, b => b.id !== E.casa.vivienda && D().sub(b.sub).tipo !== 'arte'); Dec().crear(E, 'expropiacion', { b: b.id });
    } },
    { id: 'apuros', p: .25, si: E => E.empresas.some(e => e.ultimo && e.ultimo.r < -.05), f(E) {
      const e = U.pick(E.empresas.filter(e => e.ultimo && e.ultimo.r < -.05)); Dec().crear(E, 'empresa_apuros', { e: e.id });
    } },
    { id: 'pariente_pobre', p: .03, si: E => H().neto(E) >= 20 * RHO, f(E) { Dec().crear(E, 'pariente_pobre', {}); } }
  ];

  const Eventos = {
    lista: EVENTOS,
    turno(E) {
      if (!jefe(E)) return;
      let n = 0;
      for (const ev of U.barajar(EVENTOS)) {
        if ((ev.desde && E.anio < ev.desde) || (ev.hasta && E.anio >= ev.hasta)) continue;
        if (ev.f && E.pendientes.length >= 2 && /^(hijo_natural|divorcio|pleito|amor_desigual|cargo|oportunidad|expropiacion|apuros|pariente_pobre)$/.test(ev.id)) continue;
        const p = typeof ev.p === 'function' ? ev.p(E) : ev.p;
        if (!(p > 0) || !U.chance(p) || (ev.si && !ev.si(E))) continue;
        ev.f(E);
        if (++n >= 3) break;
      }
    }
  };
  C.Eventos = Eventos;
  C.Tiempo.registrar('eventos', Eventos, 75);

  /* ══ Decisiones ══ */
  const def = (clave, d) => Dec().definir(clave, Object.assign({ tipo: 'evento' }, d));
  const { neto, liq, necesita, pagar, ganar, res, cierre } = {
    neto: E => H().neto(E), liq: E => H().liq(E), necesita: (E, x) => H().necesita(E, x), pagar: (E, x, c) => H().pagar(E, x, c),
    ganar: (E, c, x) => H().ganar(E, c, x), res: (E, m, t) => H().res(E, m, t), cierre: E => H().cierre(E)
  };
  const nombre = (E, id) => { const p = E.personas[id]; return p ? P().nombre(p) : 'alguien'; };

  def('hijo_natural', {
    icono: '👶', titulo: () => 'Un hijo fuera del matrimonio',
    texto: (E, c) => `${nombre(E, c.madre)} acaba de dar a luz a un hijo tuyo, ${E.personas[c.hijo].n}. ${E.anio < 1975 ? 'En tu círculo, estas cosas se saben y no se dicen.' : 'Hoy ya no es un escándalo, pero tampoco es un asunto menor.'} Si lo reconoces, tendrá derechos como hijo tuyo${E.anio < 1981 ? ' (antes de 1981 heredaría la mitad que un hijo legítimo)' : ''}; si no, no heredará nada.`,
    opciones: (E, c) => {
      const esc = E.anio < 1975 ? 1 : .35, pens = 1.5 * RHO;
      return [
        { t: 'Reconocerlo como hijo tuyo', d: `Entra en la casa y en el testamento. ${E.anio < 1978 ? 'El apellido se resiente un poco.' : ''}`,
          f: E => { const h = E.personas[c.hijo]; if (!h) return res(E, 'No queda constancia del niño.', 'neu'); h.reconocido = true; h.rama = 'casa'; Efx().prestigio(E, -2 * esc); P().vida(E, h, 'Es reconocido por su padre'); return res(E, `Reconoces a ${h.n} como hijo tuyo y entra en la casa.`, 'fam'); } },
        { t: 'Mantenerlo aparte con una pensión', d: `Pagas ${U.din(pens)} para su crianza y él no hereda. Existe un riesgo de que el asunto trascienda.`, ok: E => necesita(E, pens),
          f: E => { pagar(E, pens, 'Pensión de un hijo no reconocido'); if (U.chance(.15 * esc)) { Efx().prestigio(E, -3 * esc); cierre(E); return res(E, 'Pagas una pensión a la madre del niño, pero el asunto se sabe y se habla de él en toda la ciudad.', 'mal'); } cierre(E); return res(E, 'Pagas una pensión discreta a la madre del niño.', 'neu'); } },
        { t: 'Negarlo todo', auto: true, d: 'No pagas ni reconoces nada. Si se sabe, el escándalo es seguro.',
          f: E => { if (U.chance(.3 * esc)) { Efx().prestigio(E, -4 * esc); Efx().influencia(E, -2 * esc); return res(E, 'Lo niegas todo, pero el asunto sale a la luz y tu nombre queda por los suelos.', 'mal'); } return res(E, 'Niegas todo y el asunto se olvida.', 'neu'); } }
      ];
    }
  });

  def('divorcio', {
    icono: '💔', titulo: () => 'El matrimonio se acaba',
    texto: (E, c) => `${nombre(E, c.c)} y tú ya no podéis seguir juntos. ${E.anio < 1981 ? 'La Ley del Divorcio de 1932 lo permite; hay que ir al juzgado.' : 'Desde 1981 la ley lo permite.'} Lo que cueste depende de cómo os llevéis y del régimen económico del matrimonio.`,
    opciones: (E, c) => {
      const J = jefe(E), sep = ['CAT', 'BAL'].includes(E.casa.region), frac = sep ? .05 : .12, N = neto(E);
      const sepa = (E, pagoFrac, tipo) => {
        const J = jefe(E), x = E.personas[c.c]; if (!J || !x) return res(E, 'No hay ya a quien divorciar.', 'neu');
        const pago = N * pagoFrac; pagar(E, pago, 'Liquidación del matrimonio');
        J.conyuge = null; x.conyuge = null; x.rama = 'fuera'; x.patri = (x.patri || 0) + pago; J.boda = null;
        P().vida(E, J, 'Se divorcia de ' + P().nombre(x)); P().vida(E, x, 'Se divorcia de ' + P().nombre(J));
        Efx().prestigio(E, E.anio < 1990 ? -1 : 0); cierre(E);
        return res(E, `${tipo} ${P().nombre(J)} y ${P().nombre(x)} se divorcian. La liquidación del matrimonio le supone a la casa ${U.din(pago)}.`, 'fam');
      };
      return [
        { t: 'Divorcio de mutuo acuerdo', auto: true, d: `Rápido y discreto. Supone entregar al otro cónyuge en torno al ${U.pct(frac)} del patrimonio (${sep ? 'régimen de separación de bienes' : 'régimen de gananciales'}).`,
          f: E => sepa(E, frac, 'De mutuo acuerdo,') },
        { t: 'Divorcio contencioso', d: 'Pleitear sale caro y a veces sale bien: la mitad de las veces pagas menos; la otra mitad, bastante más.',
          f: E => sepa(E, (U.chance(.5) ? frac * .6 : frac * 1.7) + .01, 'Tras un pleito,') },
        { t: 'Intentar la reconciliación', d: 'Cuatro de cada diez veces funciona. Si no, el divorcio será contencioso.',
          f: E => { if (U.chance(.4)) { Efx().prestigio(E, .5); return res(E, 'Os reconciliáis y la crisis queda en un susto.', 'fam'); } return sepa(E, frac * 1.3 + .01, 'Fracasada la reconciliación,'); } }
      ];
    }
  });

  def('pleito_vecinos', {
    icono: '⚖️', titulo: () => 'Un pleito de lindes',
    texto: (E, c) => { const b = Pat().bien(E, c.b); return `Un vecino reclama parte de las lindes y el derecho de aguas de «${b ? b.nombre : 'una de tus fincas'}». En España los pleitos de este tipo duran generaciones: ¿pleiteas, pactas o cedes?`; },
    opciones: (E, c) => {
      const b = Pat().bien(E, c.b), v = b ? Pat().valor(E, b) : 0, cos = v * .01, arr = v * .008;
      const nada = E => res(E, 'Ya no tienes esa finca: el pleito se archiva.', 'neu');
      return [
        { t: 'Pleitear hasta el final', d: `Costas de ${U.din(cos)}. Seis de cada diez veces ganas; si pierdes, la finca vale un 5 % menos.`, ok: E => necesita(E, cos),
          f: E => { if (!b || !Pat().bien(E, b.id)) return nada(E); pagar(E, cos, 'Costas de un pleito'); if (U.chance(.55)) { b.base *= 1.02; Efx().prestigio(E, 1); cierre(E); return res(E, `Ganas el pleito de «${b.nombre}» y tu apellido sale reforzado.`, 'bien'); } b.base *= .95; cierre(E); return res(E, `Pierdes el pleito por «${b.nombre}»: costas y una finca algo recortada.`, 'mal'); } },
        { t: 'Llegar a un arreglo', auto: true, d: `Pagas ${U.din(arr)} y se acaba el asunto.`, ok: E => necesita(E, arr),
          f: E => { pagar(E, arr, 'Arreglo de un pleito'); cierre(E); return res(E, 'Pactas con tu vecino y el pleito no llega a juicio.', 'neu'); } },
        { t: 'Ceder lo que pide', d: 'No pagas nada, pero la finca pierde un 4 % de su valor.', f: E => { if (!b || !Pat().bien(E, b.id)) return nada(E); b.base *= .96; return res(E, `Cedes lo que pide tu vecino: «${b.nombre}» pierde parte de su valor.`, 'neu'); } }
      ];
    }
  });

  def('amor_desigual', {
    icono: '💘', titulo: () => 'Un amor desigual',
    texto: (E, c) => { const p = E.personas[c.p]; return `${p ? P().nombre(p) : 'Un miembro de la casa'} se ha enamorado de alguien de condición muy inferior a la tuya${E.anio < 1930 ? ': en tu mundo «esas bodas» se miran muy mal' : ''}. Quiere casarse, y no parece de los que se dejan convencer fácilmente.`; },
    opciones: (E, c) => {
      const casa = (E, escapa) => {
        const p = E.personas[c.p]; if (!p || !p.vivo || p.conyuge) return res(E, 'El asunto ya no tiene remedio ni objeto.', 'neu');
        const s = F().casar(E, p, F().candidato(E, p, { rho: 1.2 }), { auto: true });
        if (escapa) { p.rama = 'fuera'; s.rama = 'fuera'; }
        Efx().prestigio(E, E.anio < 1930 ? (escapa ? -3 : -2) : (escapa ? -1 : -.5)); cierre(E);
        return res(E, escapa ? `${P().nombre(p)} se casa contra tu voluntad y se va de casa.` : `Bendices la boda de ${P().nombre(p)} con ${P().nombre(s)}.`, 'fam');
      };
      return [
        { t: 'Bendecir la boda', d: 'La familia lo comentará, pero ganas un hijo (o una nuera) agradecido.', f: E => casa(E, false) },
        { t: 'Prohibírselo', auto: true, d: 'Seis de cada diez obedecen. El resto se marcha y se casa de todos modos.', f: E => { if (U.chance(.6)) return res(E, 'Se lo prohíbes y obedece, aunque con cara de pocos amigos.', 'neu'); return casa(E, true); } },
        { t: 'Mandarlo lejos una temporada', d: 'Cuesta algo de dinero. La mitad de las veces se le pasa.', ok: E => necesita(E, .3 * RHO),
          f: E => { pagar(E, .3 * RHO, 'Viaje de un hijo para olvidar'); cierre(E); if (U.chance(.5)) return res(E, 'Lo mandas lejos una temporada y vuelve con otras ideas.', 'neu'); return casa(E, true); } }
      ];
    }
  });

  def('cargo', {
    icono: '🏛️', titulo: () => 'Te ofrecen un cargo público',
    texto: E => E.anio < 1931 ? 'Los amigos del partido te proponen presentarte a concejal y, si la cosa sale bien, a diputado. El cargo da fama y poder, y mucho que hacer.' : E.anio < 1977 ? 'Te ofrecen un puesto en la corporación municipal y en la vida oficial de tu provincia. Aceptar da influencia; negarse tiene su coste.' : 'Un partido te propone ir en sus listas, o te ofrecen un puesto de confianza en la administración. Aceptar da influencia y exposición pública.',
    opciones: E => [
      { t: 'Aceptar el cargo', d: 'Ganas influencia y prestigio. Te cuesta unos 0,3 ρ en gastos de representación.', ok: E => necesita(E, .3 * RHO),
        f: E => { pagar(E, .3 * RHO, 'Gastos de representación'); Efx().influencia(E, 5); Efx().prestigio(E, 2); Efx().marca(E, 'cargoHasta', E.anio + 4); cierre(E); return res(E, 'Aceptas el cargo: durante unos años tu nombre pesa en la política local.', 'bien'); } },
      { t: 'Aceptarlo y aprovecharlo', d: 'Algunas comisiones bien puestas te dan dinero, pero una de cada cuatro veces acaba saliendo en los periódicos.',
        f: E => { Efx().influencia(E, 5); Efx().marca(E, 'cargoHasta', E.anio + 4); ganar(E, 'Comisiones', Math.max(.3 * RHO, neto(E) * .012)); if (U.chance(.25)) { Efx().prestigio(E, -6); Efx().influencia(E, -6); cierre(E); return res(E, 'Aceptas el cargo y lo aprovechas, pero sale a la luz y tu nombre queda tocado.', 'mal'); } Efx().prestigio(E, 1); cierre(E); return res(E, 'Aceptas el cargo y sabes sacarle partido sin que nadie lo note.', 'neu'); } },
      { t: 'Declinar con elegancia', auto: true, d: 'Prefieres que te dejen en paz.', f: E => res(E, 'Declinas el cargo con elegancia.', 'neu') }
    ]
  });

  def('oportunidad', {
    icono: '🎲', titulo: () => 'Un negocio que no puede fallar',
    texto: () => 'Un conocido te propone entrar en una operación «segura»: unos terrenos, un cargamento, una patente. Como todas las cosas seguras, a veces sale bien y a veces no.',
    opciones: E => {
      const c1 = liq(E) * .08, c2 = liq(E) * .25;
      const jugar = (E, c) => {
        pagar(E, c, 'Inversión en un negocio'); const r = U.r();
        if (r < .5) { const g = c * U.rf(.5, 1.2); ganar(E, 'Beneficios de un negocio', g); cierre(E); return res(E, `El negocio sale bien: recuperas lo invertido y ganas ${U.din(g)}.`, 'bien'); }
        if (r < .8) { const b = c * U.rf(.3, .7); Efx().cash(E, b); cierre(E); return res(E, `El negocio sale a medias: recuperas ${U.din(b)} de lo invertido.`, 'neu'); }
        cierre(E); return res(E, `El negocio era un timo: pierdes los ${U.din(c)} invertidos.`, 'mal');
      };
      return [
        { t: 'Entrar con una cantidad prudente', d: `Pones ${U.din(c1)}. La mitad de las veces sale bien; dos de cada diez, pierdes todo.`, ok: E => necesita(E, c1), f: E => jugar(E, c1) },
        { t: 'Entrar a lo grande', d: `Pones ${U.din(c2)}. Las mismas probabilidades, pero con más en juego.`, ok: E => necesita(E, c2), f: E => jugar(E, c2) },
        { t: 'Declinar', auto: true, d: 'Desconfías de las cosas seguras.', f: E => res(E, 'Declinas el negocio: más vale pájaro en mano.', 'neu') }
      ];
    }
  });

  def('expropiacion', {
    icono: '🚧', titulo: () => 'Una obra pública en tus tierras',
    texto: (E, c) => { const b = Pat().bien(E, c.b); return `El Estado quiere expropiar «${b ? b.nombre : 'uno de tus bienes'}» para ${E.anio < 1900 ? 'un ferrocarril' : E.anio < 1960 ? 'un pantano o una carretera' : E.anio < 1990 ? 'una autopista o un polígono' : 'una infraestructura'}. Te ofrecen un justiprecio, que como siempre no te parece justo.`; },
    opciones: (E, c) => {
      const b = Pat().bien(E, c.b), v = b ? Pat().valor(E, b) : 0, cos = v * .01;
      const fuera = (E, k) => {
        const i = E.bienes.indexOf(b); if (i < 0) return;
        E.bienes.splice(i, 1);
        let hip = 0; for (let j = E.deudas.length - 1; j >= 0; j--) if (E.deudas[j].bien === b.id) { hip += E.deudas[j].principal; E.deudas.splice(j, 1); }
        if (E.casa.vivienda === b.id) E.casa.vivienda = null;
        Efx().cash(E, v * k - hip);
      };
      const nada = E => res(E, 'El bien ya no es tuyo: la expropiación no te afecta.', 'neu');
      return [
        { t: 'Aceptar el justiprecio', auto: true, d: `Cobras el 90 % del valor (${U.din(v * .9)}).`, f: E => { if (!b || !Pat().bien(E, b.id)) return nada(E); fuera(E, .9); cierre(E); return res(E, `Aceptas el justiprecio por «${b.nombre}».`, 'neu'); } },
        { t: 'Recurrir ante los tribunales', d: `Costas de ${U.din(cos)}. Cinco de cada diez veces te suben el precio a 125 %; si no, te lo bajan a 75 %.`, ok: E => necesita(E, cos),
          f: E => { if (!b || !Pat().bien(E, b.id)) return nada(E); pagar(E, cos, 'Costas de un recurso'); const k = U.chance(.5) ? 1.25 : .75; fuera(E, k); cierre(E); return res(E, `Recurres y ${k > 1 ? 'ganas' : 'pierdes'}: cobras el ${Math.round(k * 100)} % del valor de «${b.nombre}».`, k > 1 ? 'bien' : 'mal'); } },
        { t: 'Mover influencias para librarte', d: `Con tu influencia (${Math.round(E.casa.influencia)}) hay un ${Math.round((.15 + E.casa.influencia / 150) * 100)} % de que la obra se desvíe; si no, cobras el 70 %.`,
          f: E => { if (!b || !Pat().bien(E, b.id)) return nada(E); if (U.chance(.15 + E.casa.influencia / 150)) return res(E, `Tus amigos consiguen desviar la obra: «${b.nombre}» se libra.`, 'bien'); fuera(E, .7); Efx().influencia(E, -1); cierre(E); return res(E, `Nadie te hace caso: pierdes «${b.nombre}» por el 70 % de su valor.`, 'mal'); } }
      ];
    }
  });

  def('empresa_apuros', {
    icono: '📉', titulo: () => 'Una empresa en apuros',
    texto: (E, c) => { const e = E.empresas.find(x => x.id === c.e); return `«${e ? e.nombre : 'Una de tus empresas'}» lleva mal año y los bancos aprietan. Hace falta decidir si se rescata, se vende o se deja a su suerte.`; },
    opciones: (E, c) => {
      const e = E.empresas.find(x => x.id === c.e), x = e ? e.valor * e.part * .12 : 0;
      const nada = E => res(E, 'La empresa ya no es tuya: no hay nada que decidir.', 'neu');
      return [
        { t: 'Inyectar capital', d: `Pones ${U.din(x)} (un 12 % de lo que vale tu parte) y recuperas la confianza de los acreedores.`, ok: E => necesita(E, x),
          f: E => { const e = E.empresas.find(z => z.id === c.e); if (!e) return nada(E); Pat().sacar(E, x); Efx().cash(E, -x); e.valor += x / e.part; e.efecto = { hasta: E.anio + 1, d: .04, t: 'Recapitalizada' }; cierre(E); return res(E, `Inyectas ${U.din(x)} en «${e.nombre}».`, 'din'); } },
        { t: 'Vender la empresa', d: 'Cobras lo que te den por ella, que en plena mala racha no será mucho.', f: E => { const e = E.empresas.find(z => z.id === c.e); if (!e) return nada(E); const r = C.Empresas.vender(E, e.id, { forzoso: true }); cierre(E); return res(E, `Vendes «${e.nombre}» por ${U.din(r ? r.precio : 0)}.`, 'neu'); } },
        { t: 'Dejarla como está', auto: true, d: 'Confías en que la racha cambie.', f: E => res(E, 'Dejas la empresa a su suerte y confías en que mejore.', 'neu') }
      ];
    }
  });

  def('pariente_pobre', {
    icono: '🤝', titulo: () => 'Un pariente pide ayuda',
    texto: () => 'Un pariente lejano, venido a menos, se presenta en tu casa con el sombrero en la mano. Es de la familia, pero de una rama que no ha tenido suerte. En tu círculo se espera de ti alguna generosidad.',
    opciones: E => {
      const a = .15 * RHO * (1 + neto(E) / (100 * RHO)), b = .05 * RHO;
      return [
        { t: 'Ayudarle con dinero', d: `Le das ${U.din(a)}. Tu apellido gana respeto entre los tuyos.`, ok: E => necesita(E, a), f: E => { pagar(E, a, 'Ayuda a un pariente'); Efx().prestigio(E, 1.5); cierre(E); return res(E, 'Ayudas a un pariente pobre: se sabe, y se te agradece.', 'bien'); } },
        { t: 'Colocarlo en tus asuntos', d: `Le encuentras un puesto y le pagas el primer año (${U.din(b)}).`, ok: E => necesita(E, b), f: E => { pagar(E, b, 'Colocación de un pariente'); Efx().prestigio(E, .5); cierre(E); return res(E, 'Colocas a tu pariente en uno de tus asuntos.', 'neu'); } },
        { t: 'Cerrarle la puerta', auto: true, d: 'No quieres crear precedentes. Te cuesta algo de fama.', f: E => { Efx().prestigio(E, -1.5); return res(E, 'Le cierras la puerta a un pariente necesitado y se comenta.', 'mal'); } }
      ];
    }
  });
})(window.ESPANA);
