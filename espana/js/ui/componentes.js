/* Componentes visuales reutilizables por las pantallas. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, esc = U.esc, D = () => C.DATA, P = () => C.Personas;
  const ORDEN = {
    casa: ['tren', 'carrera', 'mecenazgo', 'politica', 'solicitar_titulo', 'rehabilitar', 'residir'],
    familia: ['casar', 'estudios'],
    negocios: ['fundar', 'ampliar', 'director', 'dividendos', 'forma', 'vender_empresa'],
    patrimonio: ['comprar', 'vender', 'mejorar', 'uso', 'invertir', 'prestamo', 'perfil'],
    sucesion: ['testamento', 'donar', 'apartar', 'protocolo', 'seguro', 'simulador']
  };

  const Comp = {
    kpi(l, v, d, tt) { return `<div class="kpi"${tt ? UI.tt(tt) : ''}><span class="l">${l}</span><span class="v">${v}</span>${d ? `<span class="d">${d}</span>` : ''}</div>`; },
    etq(t, cl, tt) { return `<span class="etq ${cl || ''}"${tt ? UI.tt(tt) : ''}>${t}</span>`; },
    delta(x, f) { if (Math.abs(x) < 1e-9) return '<span class="tenue">=</span>'; return `<span class="${x > 0 ? 'bien' : 'mal'}">${x > 0 ? '▲' : '▼'} ${esc((f || U.din)(Math.abs(x)))}</span>`; },
    barra(v, color) { return `<div class="barra-h"><i style="width:${U.clamp(v, 0, 100).toFixed(1)}%;${color ? 'background:' + color : ''}"></i></div>`; },
    medida(l, v, tt, color) { return `<div${tt ? UI.tt(tt) : ''}><div class="fila" style="justify-content:space-between;gap:6px"><span class="l tenue" style="font-size:10.5px;letter-spacing:.12em;text-transform:uppercase">${l}</span><b class="num">${Math.round(v)}</b></div>${Comp.barra(v, color)}</div>`; },

    /* Avatar con la inicial; los difuntos, en gris */
    avatar(p, tam) {
      tam = tam || 36;
      return `<span class="avatar ${p.sexo === 'M' ? 'm' : 'h'} ${p.vivo ? '' : 'muerto'}" style="width:${tam}px;height:${tam}px;font-size:${Math.round(tam * .46)}px">${esc((p.n || '?').charAt(0))}</span>`;
    },
    /* Una línea con quién es y qué hace */
    resumenPersona(E, p) {
      const J = P().jefe(E), partes = [];
      if (J && p.id !== J.id) partes.push(P().parentesco(E, J, p));
      else if (J) partes.push('jefe de la casa');
      if (p.vivo) {
        partes.push(P().edad(E, p) + ' años');
        if (p.estudia) partes.push('estudia');
        else if (p.oficio) partes.push((C.Carreras.nombreOficio(E, p) || '').toLowerCase() + (p.retirado ? ' (retirado)' : ''));
        else if (p.retirado) partes.push('retirado');
      } else partes.push(`${p.nac}–${p.mue}`, '✝');
      return partes.filter(Boolean).join(' · ');
    },
    fila(E, p, extra) {
      const rama = p.vivo && p.rama === 'fuera' ? Comp.etq('fuera de casa') : '';
      return `<div class="persona-fila" data-persona="${p.id}" tabindex="0" role="button">${Comp.avatar(p, 38)}<div class="cuerpo"><b>${esc(P().nombre(p, true))} ${p.id === E.casa.jefe ? Comp.etq('jefe', 'oro') : ''} ${p.natural && !p.reconocido ? Comp.etq('hijo natural', 'amar') : ''}</b><span>${esc(Comp.resumenPersona(E, p))}</span></div>${rama}${extra || ''}</div>`;
    },
    rasgos(p) { return (p.rasgos || []).map(id => { const r = D().rasgo(id); return r ? Comp.etq(esc(r.n), '', esc(r.t || r.d || '')) : ''; }).join(' '); },

    /* Lista de gestiones de un grupo, con su coste y el motivo por el que alguna no está disponible */
    gestiones(grupo, o) {
      o = o || {};
      const ord = ORDEN[grupo] || [];
      const lista = C.Acciones.lista(grupo).filter(a => !(o.excluir || []).includes(a.id)).sort((a, b) => {
        const i = ord.indexOf(a.id), j = ord.indexOf(b.id);
        return (i < 0 ? 99 : i) - (j < 0 ? 99 : j);
      });
      if (!lista.length) return '<div class="vacio">Nada que hacer por ahora.</div>';
      return lista.map(a => {
        const puede = C.Acciones.puede(a.id, {}), costo = C.Acciones.costo(a.id, {});
        const hecha = C.Acciones.hecha(C.E, a.id);
        const breve = (a.desc || '').split(/(?<=[.!?])\s/)[0];
        return `<div class="gestion ${puede === true ? '' : 'hecha'}"><span class="ic">${a.icono || '•'}</span>
          <div class="cuerpo"><b>${esc(a.nombre)}${hecha ? ` <span class="tenue" style="font-weight:400">· hecha${hecha > 1 ? ' ×' + hecha : ''}</span>` : ''}</b>
          <span>${esc(breve)}</span>${puede === true ? '' : `<span class="motivo">${esc(puede)}</span>`}</div>
          <button class="btn chico ${puede === true ? '' : ''}" data-gestion="${a.id}" data-args="{}" ${puede === true ? '' : 'disabled'}>${costo ? `${costo} ◆` : 'Hacer'}</button></div>`;
      }).join('');
    },

    /* ¿Qué se gasta o se gana en el año? Filas ordenadas por importe */
    filasInforme(obj, vacio) {
      const ks = Object.keys(obj || {}).filter(k => Math.abs(obj[k]) > 0.5).sort((a, b) => Math.abs(obj[b]) - Math.abs(obj[a]));
      if (!ks.length) return `<div class="tenue" style="font-size:12.5px">${vacio || 'Nada.'}</div>`;
      return ks.map(k => `<div class="fila-i"><span>${esc(k)}</span><span class="num">${esc(U.din(obj[k]))}</span></div>`).join('');
    },

    nombreRegion(id) { const r = D().region(id); return r ? r.n : ''; },
    nombreCiudad(id) { const c = D().ciudad(id); return c ? c.n : ''; },
    lugar(E) { return `${Comp.nombreCiudad(E.casa.ciudad)} (${Comp.nombreRegion(E.casa.region)})`; },

    /* Estado de ánimo del año a partir de las series */
    clase(E) { return D().claseSocial(Math.max(0, C.Patrimonio.neto(E)) / U.RHO); },
    rhoTxt(x) { const r = x / U.RHO; return r >= 100 ? U.n(r) : r >= 10 ? U.d1(r) : U.d2(r); },
    /* Tarjeta de título */
    titulo(E) { const t = E.casa.titulo; return t && t.poseedor ? C.Titulos.etiqueta(E) : null; }
  };
  C.Comp = Comp;
})(window.ESPANA);
