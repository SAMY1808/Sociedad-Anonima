/* Carreras: estudios, oficios, sueldos, ascensos y jubilación de todos los miembros de la familia.
   Un miembro de la casa que trabaja aporta su sueldo a la casa; quien vive fuera lo guarda para sí. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Efx = () => C.Efx;

  /* Proporción de mujeres que trabajaban fuera de casa (en las familias humildes más, y mucho menos entre las acomodadas hasta 1975) */
  const MUJER = [[1800, .35], [1900, .30], [1950, .20], [1975, .30], [1990, .50], [2005, .75], [2025, .88]];
  /* Coste anual de estudiar, en rentas medias, según el nivel que se alcanza */
  const COSTE = [0, .015, .07, .2, .4];
  const UMBRAL = [0, 15, 32, 46, 60];
  /* Pesos de cada carrera según la fortuna de la familia: <3 ρ, <15, <80, <400, más */
  const W = {
    rentista: [0, 0, .3, 1.5, 4], hacendado: [.6, 1.2, 2.2, 2.6, 2], empresario: [.1, .4, 1.4, 2.2, 2.2], jornalero: [8, 2.5, .05, 0, 0],
    artesano: [3, 3.2, .6, .05, 0], comercio: [1.5, 3, 2, .5, .1], funcionario: [.3, 2, 2.2, 1.2, .3], militar: [.4, 1.5, 2, 1.6, 1],
    clero: [.8, 1.6, 1.5, 1.2, .8], religiosa: [.3, 1.2, 1.8, 1.6, 1], jurista: [0, .7, 2.5, 2.2, 1], notario: [0, .1, .8, .8, .3],
    medico: [0, .6, 2.2, 1.2, .4], ingeniero: [0, .4, 1.6, 1.3, .6], catedratico: [0, .2, .8, .6, .3], politico: [0, .1, .6, 1.2, 1.4],
    diplomatico: [0, 0, .2, .8, 1.2], periodista: [0, .2, .6, .5, .4], artista: [.1, .3, .6, .6, .5], torero: [.35, .1, .02, 0, 0],
    deportista: [.2, .3, .15, .05, 0]
  };
  const clase = rho => rho < 3 ? 0 : rho < 15 ? 1 : rho < 80 ? 2 : rho < 400 ? 3 : 4;
  const edadElegir = y => y < 1950 ? 13 : y < 1990 ? 14 : 16;

  const Carreras = {
    COSTE, edadElegir,
    /* Fortuna de la familia de una persona, en rentas medias (la de la casa, o la de sus padres si vive aparte) */
    rhoFamilia(E, p) {
      if (p.rama === 'casa' || !p.rama) return C.Patrimonio ? Math.max(0, C.Patrimonio.neto(E)) / U.RHO : 10;
      const ps = P().padres(E, p).filter(x => x.vivo);
      if (ps.length) return U.prom(ps.map(x => x.patri || 0)) / U.RHO + (p.patri || 0) / U.RHO;
      return (p.patri || 0) / U.RHO;
    },
    /* Probabilidad de que una persona de ese sexo y familia trabaje fuera de casa */
    pTrabaja(E, sexo, rho) {
      if (sexo === 'H') return 1;
      const y = E.anio;
      return U.clamp(U.interp(MUJER, y) * (y < 1975 ? (rho > 15 ? .3 : rho < 3 ? 1.35 : 1) : 1), 0, 1);
    },
    capacidadEduc(E, p, rho) {
      const r = rho == null ? Carreras.rhoFamilia(E, p) : rho;
      let cap = r < 2 ? 1 : r < 8 ? 1 : r < 40 ? 2 : r < 150 ? 3 : 4;
      if (E.anio >= 1970) cap = Math.max(cap, 3);   // universidad pública y becas
      else if (E.anio >= 1900) cap = Math.max(cap, 2);
      if (p.talento >= 72) cap += 1;
      if (E.anio >= 1990) cap = 4;
      return Math.min(4, cap);
    },
    educInicial(E, rho, sexo, anio) {
      const y = anio || E.anio;
      const alf = U.interp([[1800, .2], [1860, .25], [1900, .4], [1930, .65], [1960, .88], [1990, .98]], y);
      let e = 0;
      if (U.chance(alf * (sexo === 'M' && y < 1930 ? .6 : 1) * (rho > 8 ? 1.5 : rho < 2 ? .7 : 1))) e = 1;
      if (rho > 12 && U.chance(.7)) e = Math.max(e, 2);
      if (y >= 1970 && U.chance(.8)) e = Math.max(e, 2);
      return e;
    },
    sexoPuede: (c, sexo, anio) => c.sexo(anio).includes(sexo) && anio >= c.desde && anio < (c.hasta || 9999),
    oficioDe: p => (p && p.oficio ? D().carrera(p.oficio.id) : null),
    nivelDe(p) {
      const c = Carreras.oficioDe(p); if (!c) return null;
      return c.niveles[Math.min(p.oficio.nivel, c.niveles.length - 1)];
    },
    /* «Médico rural», «Coronel», «Hacendado»… */
    nombreOficio(E, p) {
      if (p.estudia) { const c = D().carrera(p.estudia.id); return 'Estudia para ' + (c ? c.n.toLowerCase() : 'su futuro'); }
      const n = Carreras.nivelDe(p);
      if (n) { const c = Carreras.oficioDe(p); return p.sexo === 'M' && c.id === 'religiosa' ? n.n : n.n; }
      if (p.retirado) return 'Retirado';
      const edad = P().edad(E, p);
      if (edad < edadElegir(E.anio)) return edad < 6 ? 'Niño' : 'Escolar';
      return p.sexo === 'M' && E.anio < 1990 ? 'Sus labores' : 'Sin oficio';
    },
    /* Elige una carrera razonable para esta persona. o.maxEduc limita el nivel de estudios. */
    sugerir(E, p, o) {
      o = o || {};
      const rho = o.rho != null ? o.rho : Carreras.rhoFamilia(E, p), k = clase(rho), cap = Carreras.capacidadEduc(E, p, rho);
      const heredero = E.casa.testamento && E.casa.testamento.sucesor === p.id;
      const padres = P().padres(E, p).map(x => x.oficio && x.oficio.id).filter(Boolean);
      const lista = D().carrerasPara(p.sexo, E.anio).filter(c => c.educ <= Math.min(cap, o.maxEduc == null ? 9 : o.maxEduc));
      return U.pesado(lista, c => {
        let w = (W[c.id] || [1, 1, 1, 1, 1])[k];
        if (o.minPeso && w < o.minPeso) return 0;                 // o.minPeso: descarta oficios impropios de su clase aunque no haya otro
        if (padres.includes(c.id)) w *= 2.1;
        if (p.rasgos.includes('devoto') && (c.id === 'clero' || c.id === 'religiosa')) w *= 2.6;
        if (p.rasgos.includes('estudioso') && c.educ >= 3) w *= 1.5;
        if (p.rasgos.includes('ambicioso') && (c.id === 'politico' || c.id === 'empresario')) w *= 1.8;
        if (p.rasgos.includes('audaz') && (c.id === 'empresario' || c.id === 'militar' || c.id === 'torero')) w *= 1.5;
        if (p.rasgos.includes('carismatico') && (c.id === 'politico' || c.id === 'artista')) w *= 1.4;
        if (c.educ >= 3 && p.talento < 40) w *= .35;
        if (c.educ >= 3 && p.talento > 65) w *= 1.4;
        if (heredero && (c.id === 'hacendado' || c.id === 'empresario')) w *= 4;
        if (c.celibe && heredero) w *= .1;
        if (c.id === 'torero' && E.anio >= 1980) w *= .3;
        if (o.sinCeliba && c.celibe) w = 0;
        return w;
      });
    },
    /* Quien se queda sin ingresos y sin patrimonio busca un empleo con sueldo */
    recolocar(E, p, rho) {
      const edad = P().edad(E, p);
      const lista = D().carrerasPara(p.sexo, E.anio).filter(c => !c.celibe && c.niveles[0].r > 0 && c.educ <= Math.max(1, p.educ || 0) && edad >= c.ini && edad < c.ret - 3);
      if (!lista.length) return false;
      const k = clase(rho == null ? 1 : rho);
      const c = U.pesado(lista, x => (W[x.id] || [1, 1, 1, 1, 1])[k] + .05);
      p.oficio = null; p.camino = true;
      Carreras.empezar(E, p, c.id, 0);
      P().vida(E, p, 'Se pone a trabajar como ' + Carreras.nivelDe(p).n.toLowerCase());
      if (p.id === E.casa.jefe) Efx().log(E, `Sin rentas de las que vivir, ${P().nombre(p)} se pone a trabajar como ${Carreras.nivelDe(p).n.toLowerCase()}.`, 'neu');
      return true;
    },
    /* Empieza a estudiar (o a trabajar si ya tiene edad). */
    iniciar(E, p, id) {
      const c = D().carrera(id), edad = P().edad(E, p);
      if (!c) return false;
      p.camino = true;
      if (c.celibe) p.celibe = true;
      if (edad < c.ini) {
        p.estudia = { id, fin: p.nac + c.ini };
        p.oficio = null;
      } else Carreras.empezar(E, p, id);
      return true;
    },
    empezar(E, p, id, nivel) {
      const c = D().carrera(id); if (!c) return;
      p.estudia = null; p.retirado = null;
      p.oficio = { id, nivel: nivel || 0, desde: E.anio };
      p.educ = Math.max(p.educ || 0, c.educ);
      p.camino = true;
      if (c.celibe) { p.celibe = true; if (p.rama === 'casa' && p.id !== E.casa.jefe) p.rama = 'fuera'; }
    },
    graduar(E, p) {
      const e = p.estudia, c = D().carrera(e.id);
      const prueba = p.talento + (p.rasgos.includes('estudioso') ? 8 : 0) + U.gauss(0, 12);
      if (c.educ >= 2 && prueba < UMBRAL[c.educ] + (c.dura ? 12 : 0)) {
        const alt = Carreras.sugerir(E, p, { maxEduc: Math.max(0, c.educ - 1), sinCeliba: true });
        p.estudia = null;
        if (alt) {
          Carreras.empezar(E, p, alt.id);
          if (p.rama === 'casa') Efx().log(E, `${P().nombre(p)} no logra sacar adelante ${c.n.toLowerCase().replace(/^(el|la) /, '')} y se coloca como ${alt.n.toLowerCase()}.`, 'neu');
          P().vida(E, p, 'Abandona los estudios');
        }
        return;
      }
      Carreras.empezar(E, p, e.id);
      if (p.rama === 'casa' || p.id === E.casa.jefe) Efx().log(E, `${P().nombre(p)} termina sus estudios y empieza como ${Carreras.nivelDe(p).n.toLowerCase()}.`, 'bien');
      P().vida(E, p, 'Empieza a trabajar como ' + Carreras.nivelDe(p).n.toLowerCase());
    },
    /* Sueldo anual del año en curso (unidades). */
    renta(E, p) {
      const c = Carreras.oficioDe(p); if (!c) return 0;
      let r = Carreras.nivelDe(p).r * U.RHO;
      if (!r) return 0;
      const ciclo = E.mundo.ciclo;
      if (c.id === 'jornalero' || c.id === 'artesano' || c.id === 'comercio') {
        r *= 1 + .12 * ciclo;
        if (U.chance(.02 + .09 * Math.max(0, -ciclo))) r *= .4;     // paro
      }
      if (c.vol) r *= Math.exp(U.gauss(-c.vol * c.vol / 2, c.vol));
      if (c.id === 'militar' && E.anio >= 1936 && E.anio <= 1939) r *= .7;
      return r;
    },
    pension(E, p) {
      if (!p.retirado) return 0;
      const c = D().carrera(p.retirado.id); if (!c) return 0;
      const r = c.niveles[Math.min(p.retirado.nivel, c.niveles.length - 1)].r * U.RHO;
      if (!r) return 0;
      const y = E.anio, publico = ['funcionario', 'militar', 'catedratico', 'jurista', 'diplomatico', 'notario'].includes(c.id);
      const f = y < 1850 ? 0 : publico ? (y < 1919 ? .4 : .65) : y < 1940 ? .1 : y < 1970 ? .3 : y < 2000 ? .6 : .7;
      return r * f;
    },
    /* Prestigio e influencia que aporta la carrera de la casa: el jefe cuenta entero, el resto de la familia a un tercio. */
    aporte(E) {
      let pres = 0, inf = 0;
      const J = P().jefe(E);
      for (const p of P().vivos(E)) {
        if (p.rama !== 'casa' && p.id !== E.casa.jefe) continue;
        const n = Carreras.nivelDe(p); if (!n) continue;
        const f = p.id === E.casa.jefe ? 1 : .33;
        pres = Math.max(pres, n.p * f); inf = Math.max(inf, n.i * f);
      }
      return { pres, inf, jefe: J };
    },
    turno(E) {
      const y = E.anio;
      const apuro = C.Casa ? C.Casa.balance(E, 'frugal').saldo < -.05 * U.RHO : false;
      const rhoCasa = apuro ? Math.max(0, C.Patrimonio.neto(E)) / U.RHO : 0;
      for (const p of Object.values(E.personas)) {
        if (!p.vivo || p.rama === 'ext' || p.archivado) continue;
        const edad = y - p.nac, c = Carreras.oficioDe(p);
        /* 0. Si la casa no llega a fin de mes, los adultos sin sueldo buscan trabajo */
        if (apuro && p.rama === 'casa' && !p.estudia && !p.retirado && edad >= 16 && edad < 62 && (!c || Carreras.nivelDe(p).r === 0) && (p.camino || edad >= edadElegir(y)) &&
          (p.sexo === 'H' || U.chance(Carreras.pTrabaja(E, 'M', rhoCasa))) && U.chance(.5)) Carreras.recolocar(E, p, rhoCasa);
        /* 1. Elegir camino al llegar a la edad */
        if (!p.camino && !p.oficio && !p.estudia && edad >= edadElegir(y) && edad < 45) {
          const rho = Carreras.rhoFamilia(E, p);
          let id = null;
          if (U.chance(Carreras.pTrabaja(E, p.sexo, rho))) { const s = Carreras.sugerir(E, p, { rho }); id = s && s.id; }
          else if (rho > 20 && U.chance(.1) && y < 1990) { id = D().carrerasPara('M', y).some(x => x.id === 'religiosa') ? 'religiosa' : null; }
          p.camino = true;
          if (id) Carreras.iniciar(E, p, id);
        }
        /* 2. Estudios: coste y graduación */
        if (p.estudia) {
          const cs = D().carrera(p.estudia.id), f = y < 1900 ? 1 : y < 1970 ? .8 : .5;
          const coste = COSTE[cs.educ] * U.RHO * f;
          if (coste > 0) {
            if (p.rama === 'casa') Efx().gasto(E, 'Educación de los hijos', coste);
            else if (p.patri > coste) p.patri -= coste;
          }
          if (y >= p.estudia.fin) Carreras.graduar(E, p);
          continue;
        }
        /* 3. Trabajo, ascenso y jubilación */
        if (c && p.oficio) {
          if (edad >= c.ret) {
            p.retirado = { id: p.oficio.id, nivel: p.oficio.nivel };
            p.oficio = null;
            if (p.rama === 'casa' && p.id !== E.casa.jefe) P().vida(E, p, 'Se jubila');
            continue;
          }
          const n = c.niveles.length - 1;
          if (p.oficio.nivel < n && edad >= c.ini + 2) {
            let ph = .10 * (1 + (p.talento - 50) / 100 + E.casa.influencia / 250);
            if (p.rasgos.includes('ambicioso')) ph *= 1.25;
            if (p.rasgos.includes('estudioso')) ph *= 1.1;
            if (U.chance(Math.max(.01, ph))) {
              p.oficio.nivel++;
              const nv = Carreras.nivelDe(p);
              P().vida(E, p, 'Asciende a ' + nv.n.toLowerCase());
              if (p.rama === 'casa' || p.id === E.casa.jefe) Efx().log(E, `${P().nombre(p)} asciende: ahora es ${nv.n.toLowerCase()}.`, 'bien');
            }
          }
          const r = Carreras.renta(E, p);
          p.sueldo = r;
          if (r > 0) {
            if (p.rama === 'casa' || p.id === E.casa.jefe) Efx().ingreso(E, 'Sueldos y honorarios', r);
            else p.patri = (p.patri || 0) + r * .3;
          }
        } else if (p.retirado) {
          const r = Carreras.pension(E, p);
          p.sueldo = r;
          if (r > 0) {
            if (p.rama === 'casa' || p.id === E.casa.jefe) Efx().ingreso(E, 'Pensiones', r);
            else p.patri = (p.patri || 0) + r * .4;
          }
        } else p.sueldo = 0;
      }
    }
  };
  C.Carreras = Carreras;
  C.Tiempo.registrar('carreras', Carreras, 35);

  /* ── Gestiones ── */
  C.Acciones.registrar({
    id: 'estudios', nombre: 'Encaminar a un hijo', icono: '🎓', grupo: 'familia', costo: 1,
    desc: 'Decide qué estudios o qué oficio tendrá un joven de la casa. Si no lo decides tú, la familia lo hará por costumbre.',
    disponible(E) { return Carreras.candidatosEstudios(E).length ? true : 'No hay jóvenes sin encaminar'; },
    campos(E, a) {
      const cand = Carreras.candidatosEstudios(E);
      const campos = [{ id: 'persona', tipo: 'select', etiqueta: '¿A quién?', opciones: cand.map(p => ({ v: p.id, t: `${P().nombre(p)} (${P().edad(E, p)} años)` })) }];
      const p = E.personas[a.persona || (cand[0] && cand[0].id)];
      if (p) {
        const cap = Carreras.capacidadEduc(E, p);
        campos.push({ id: 'carrera', tipo: 'tarjetas', etiqueta: 'Camino',
          opciones: D().carrerasPara(p.sexo, E.anio).map(c => ({ v: c.id, ic: c.ic, t: c.n, d: c.niveles[0].n + ' → ' + c.niveles[c.niveles.length - 1].n + ' · ' + D().educacion[c.educ] + (c.educ > cap ? ' (la familia no puede pagarlo)' : ''), off: c.educ > cap ? 'Sin medios para pagar los estudios' : null })) });
      }
      return campos;
    },
    ejecutar(E, a) {
      const p = E.personas[a.persona], c = D().carrera(a.carrera);
      if (!p || !c) return { ok: false, msg: 'Elige a quién y qué camino' };
      if (!Carreras.sexoPuede(c, p.sexo, E.anio)) return { ok: false, msg: 'No es posible en su época' };
      if (c.educ > Carreras.capacidadEduc(E, p)) return { ok: false, msg: 'La familia no puede pagar esos estudios' };
      p.estudia = null; p.oficio = null;
      Carreras.iniciar(E, p, c.id);
      return { ok: true, msg: `${P().nombre(p)} se encamina a ${c.n.toLowerCase()}.` };
    }
  });
  Carreras.candidatosEstudios = E => P().vivos(E).filter(p => (p.rama === 'casa') && p.id !== E.casa.jefe && !p.celibe && p.sexo && P().edad(E, p) >= 8 && P().edad(E, p) <= 24 && (!p.oficio || P().edad(E, p) < 20) && !(p.oficio && p.oficio.desde < E.anio - 2));

  C.Acciones.registrar({
    id: 'carrera', nombre: 'Cambiar de oficio', icono: '🧭', grupo: 'casa', costo: 1,
    desc: 'Cambia a lo que te dedicas tú: de eso depende tu sueldo, tu prestigio y tu influencia.',
    disponible(E) { return P().jefe(E) && P().esAdulto(E, P().jefe(E)) ? true : 'Todavía no eres mayor de edad'; },
    campos(E) {
      const J = P().jefe(E);
      return [{ id: 'carrera', tipo: 'tarjetas', etiqueta: 'Nuevo oficio',
        opciones: D().carrerasPara(J.sexo, E.anio).filter(c => !(J.oficio && J.oficio.id === c.id)).map(c => {
          const falta = c.educ > (J.educ || 0) && c.educ > 1;
          return { v: c.id, ic: c.ic, t: c.n, d: c.niveles[0].n + ' → ' + c.niveles[c.niveles.length - 1].n + ' · ' + D().educacion[c.educ], off: falta ? 'Necesitas estudios: ' + D().educacion[c.educ] : null };
        }) }];
    },
    ejecutar(E, a) {
      const J = P().jefe(E), c = D().carrera(a.carrera);
      if (!c || !Carreras.sexoPuede(c, J.sexo, E.anio)) return { ok: false, msg: 'Elige un oficio' };
      if (c.educ > (J.educ || 0) && c.educ > 1) return { ok: false, msg: 'Te faltan estudios' };
      J.estudia = null; J.retirado = null;
      Carreras.empezar(E, J, c.id);
      E.casa.dedicacion = c.id;
      return { ok: true, msg: `Ahora te dedicas a ${c.n.toLowerCase()}.` };
    }
  });
})(window.ESPANA);
