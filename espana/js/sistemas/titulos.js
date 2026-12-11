/* Títulos nobiliarios: se conceden, se heredan por primogenitura (con preferencia del varón hasta 2006) y dan prestigio.
   El título sigue su propio orden de sucesión, que puede no coincidir con quién hereda la casa. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA, P = () => C.Personas, Efx = () => C.Efx;
  const RHO = U.RHO;
  /* Lo que se pide para obtener un título nuevo: prestigio, influencia y fortuna (en ρ) */
  const REQ = { senor: [22, 18, 100], baron: [32, 26, 250], vizconde: [40, 32, 400], conde: [48, 40, 800], marques: [58, 50, 1600], duque: [70, 62, 4000] };
  const topoNombre = rng => {
    const pre = D().topoPrefijos[Math.floor(rng() * D().topoPrefijos.length)], suf = D().topoSufijos[Math.floor(rng() * D().topoSufijos.length)];
    if (/ /.test(suf)) return pre + ' ' + suf;
    return pre + (pre.slice(-1).toLowerCase() === suf[0] ? suf.slice(1) : suf);
  };

  const Titulos = {
    REQ,
    titulo: E => E.casa.titulo,
    rangoDe: t => t ? D().rango(t.rango) : null,
    etiqueta(E, t) { t = t || E.casa.titulo; if (!t) return ''; const r = D().rango(t.rango), h = t.poseedor ? E.personas[t.poseedor] : null; return (h && h.sexo === 'M' ? r.f : r.n) + ' de ' + t.lugar; },
    sugerirNombres(E, rangoId) {
      const rng = U.rng(U.hash(E.casa.apellido + rangoId + E.anio));
      const out = []; while (out.length < 4) { const n = topoNombre(rng); if (!out.includes(n)) out.push(n); }
      return out;
    },
    /* Orden de sucesión de un título: línea recta (varón preferente hasta 2006), luego colaterales */
    sucesor(E, titular, anio) {
      const y = anio || E.anio, pref = D().varonPreferente(y);
      const ord = p => {
        const hs = P().hijos(E, p, false).filter(h => !(h.natural && !h.reconocido));
        hs.sort((a, b) => (pref ? ((a.sexo === 'H' ? 0 : 1) - (b.sexo === 'H' ? 0 : 1)) : 0) || a.nac - b.nac);
        return hs;
      };
      const linea = (p, prof) => {
        if (prof > 6) return null;
        for (const h of ord(p)) { if (h.vivo) return h; const r = linea(h, prof + 1); if (r) return r; }
        return null;
      };
      const d = linea(titular, 0); if (d) return d;
      // colaterales: hermanos y sobrinos, tíos, primos
      let hijo = titular;
      for (let k = 0; k < 3; k++) {
        const padres = P().padres(E, hijo); if (!padres.length) break;
        const abuelo = padres.find(x => x.sexo === 'H') || padres[0];
        for (const h of ord(abuelo)) {
          if (h.id === hijo.id) continue;
          if (h.vivo) return h;
          const r = linea(h, 0); if (r) return r;
        }
        hijo = abuelo;
      }
      return null;
    },
    otorgar(E, rango, lugar, poseedor, origen) {
      E.casa.titulo = { rango, lugar, poseedor, desde: E.anio, origen: origen || 'merced', vacante: null };
      return E.casa.titulo;
    },
    /* Muere el titular: el título pasa a quien corresponde por ley, o queda vacante */
    sucede(E, difunto) {
      const t = E.casa.titulo; if (!t || t.poseedor !== difunto.id) return null;
      const s = Titulos.sucesor(E, difunto);
      const r = D().rango(t.rango);
      if (!s) {
        t.poseedor = null; t.vacante = E.anio;
        Efx().log(E, `El título de ${r.n.toLowerCase()} de ${t.lugar} queda vacante: no hay a quién le corresponda. Podría rehabilitarlo algún pariente.`, 'mal');
        return null;
      }
      const derechos = r.costo * RHO * .05;
      Efx().gasto(E, 'Derechos de sucesión del título', derechos);
      t.poseedor = s.id;
      Efx().log(E, `${P().nombre(s)} hereda el título de ${Titulos.etiqueta(E, t).toLowerCase()}.`, 'hito');
      return s;
    },
    /* Prestigio que da el título a la casa: entero si lo lleva el jefe, la mitad si lo lleva alguien de la casa */
    prestigio(E) {
      const t = E.casa.titulo; if (!t || !t.poseedor || !D().titulosVigentes(E.anio)) return 0;
      const r = D().rango(t.rango), p = E.personas[t.poseedor];
      if (!p || !p.vivo) return 0;
      if (p.id === E.casa.jefe) return r.pres * 1.7;
      return p.rama === 'casa' ? r.pres * .8 : r.pres * .35;
    },
    turno(E) {
      const t = E.casa.titulo; if (!t) return;
      if (t.poseedor && E.personas[t.poseedor] && !E.personas[t.poseedor].vivo) Titulos.sucede(E, E.personas[t.poseedor]);
      if (!t.poseedor && t.vacante && E.anio - t.vacante >= 40) {
        Efx().log(E, `El título de ${D().rango(t.rango).n.toLowerCase()} de ${t.lugar} caduca definitivamente: revierte a la Corona.`, 'mal');
        E.casa.titulo = null;
      }
    }
  };
  C.Titulos = Titulos;
  C.Tiempo.registrar('titulos', Titulos, 65);

  /* ── Gestiones ── */
  C.Acciones.registrar({
    id: 'solicitar_titulo', nombre: 'Solicitar un título nobiliario', icono: '👑', grupo: 'casa', costo: 2,
    desc: 'Pedir al Rey una merced: condado, marquesado, baronía… Hace falta fortuna, prestigio, influencia y buenas recomendaciones. Si falla, los gastos de la gestión no se devuelven.',
    disponible(E) {
      if (!D().concedeTitulos(E.anio)) return 'No se conceden títulos en esta época';
      if (E.casa.titulo && E.casa.titulo.poseedor) return D().rango(E.casa.titulo.rango).id === 'duque' ? 'Ya tienes el rango más alto' : true;
      return true;
    },
    campos(E, a) {
      const actual = E.casa.titulo && E.casa.titulo.poseedor ? D().rangos.findIndex(r => r.id === E.casa.titulo.rango) : -1;
      const rn = a.rango && D().rango(a.rango);
      const campos = [{ id: 'rango', tipo: 'tarjetas', etiqueta: 'Rango', opciones: D().rangos.map((r, i) => {
        const q = REQ[r.id];
        const off = i <= actual ? 'Ya tienes este rango o uno superior' : E.casa.prestigio < q[0] ? `Prestigio mínimo ${q[0]}` : E.casa.influencia < q[1] ? `Influencia mínima ${q[1]}` : C.Patrimonio.neto(E) < q[2] * RHO ? `Fortuna mínima ${U.din(q[2] * RHO)}` : null;
        return { v: r.id, ic: '👑', t: r.n, d: `Coste ${U.din(r.costo * RHO)} · prestigio +${r.pres}`, off };
      }) }];
      if (rn) campos.push({ id: 'lugar', tipo: 'select', etiqueta: 'Nombre del título', opciones: Titulos.sugerirNombres(E, rn.id).map(n => ({ v: n, t: `${rn.n} de ${n}` })) });
      return campos;
    },
    previa(E, a) {
      const r = D().rango(a.rango); if (!r) return '';
      const q = REQ[r.id], p = Titulos.probConcesion(E, r.id);
      return `<p>Coste <b>${U.din(r.costo * RHO)}</b>. Probabilidad de éxito ≈ <b>${U.pct(p)}</b>. Si fracasa pierdes la mitad.</p>`;
    },
    ejecutar(E, a) {
      const r = D().rango(a.rango); if (!r || !a.lugar) return { ok: false, msg: 'Elige rango y nombre' };
      const q = REQ[r.id], coste = r.costo * RHO;
      if (E.casa.prestigio < q[0] || E.casa.influencia < q[1] || C.Patrimonio.neto(E) < q[2] * RHO) return { ok: false, msg: 'Todavía no reúnes los méritos necesarios' };
      if (!C.Patrimonio.sacar(E, coste)) return { ok: false, msg: 'No tienes liquidez' };
      if (U.chance(Titulos.probConcesion(E, r.id))) {
        Efx().gasto(E, 'Merced de un título', coste);
        const J = P().jefe(E);
        Titulos.otorgar(E, r.id, a.lugar, J.id, 'merced');
        Efx().prestigio(E, r.pres * .8);
        Efx().log(E, `El Rey te concede el título de ${Titulos.etiqueta(E).toLowerCase()}.`, 'hito');
        return { ok: true, msg: `Ya eres ${Titulos.etiqueta(E)}.` };
      }
      Efx().gasto(E, 'Gestiones en la corte', coste * .5);
      Efx().prestigio(E, -1.5);
      Efx().log(E, 'La solicitud del título se pierde en los despachos: gastas dinero y no consigues nada.', 'mal');
      return { ok: true, msg: 'La solicitud no prospera.' };
    }
  });
  Titulos.probConcesion = (E, rangoId) => {
    const q = REQ[rangoId];
    return U.clamp(.5 + (E.casa.influencia - q[1]) / 120 + (E.casa.prestigio - q[0]) / 220, .25, .92);
  };

  C.Acciones.registrar({
    id: 'rehabilitar', nombre: 'Rehabilitar un título vacante', icono: '📜', grupo: 'casa', costo: 2,
    desc: 'Si el título de tu familia quedó vacante, un pariente puede reclamarlo a la Corona, pagando los derechos.',
    disponible(E) { return E.casa.titulo && !E.casa.titulo.poseedor ? true : 'No hay ningún título vacante'; },
    ejecutar(E) {
      const t = E.casa.titulo, r = D().rango(t.rango), coste = r.costo * RHO * .6;
      if (!C.Patrimonio.sacar(E, coste)) return { ok: false, msg: 'No tienes liquidez para los derechos' };
      Efx().gasto(E, 'Rehabilitación del título', coste);
      t.poseedor = E.casa.jefe; t.vacante = null; t.desde = E.anio;
      Efx().log(E, `Rehabilitas el título de ${Titulos.etiqueta(E).toLowerCase()}.`, 'hito');
      return { ok: true, msg: 'Título rehabilitado.' };
    }
  });
})(window.ESPANA);
