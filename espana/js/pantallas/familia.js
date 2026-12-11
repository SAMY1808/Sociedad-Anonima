/* Familia: árbol genealógico, personas de la casa y de fuera, linaje de jefes y ficha de cada persona. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, UI = C.UI, Comp = () => C.Comp, esc = U.esc, D = () => C.DATA, P = () => C.Personas;
  C.Pantallas = C.Pantallas || {};

  /* ¿Aparece esta persona entre las opciones del primer campo de una gestión? (para ofrecer solo botones que valen) */
  const puedeCon = (accion, campoId, pid) => {
    const a = C.Acciones.get(accion); if (!a || !a.campos) return false;
    try { const c = a.campos(C.E, {}).find(x => x.id === campoId); return !!c && c.opciones.some(o => o.v === pid); } catch (e) { return false; }
  };
  const fraseSalud = s => s >= 75 ? 'robusta' : s >= 55 ? 'buena' : s >= 35 ? 'delicada' : 'frágil';

  C.Pantallas.familia = {
    render(el) {
      const E = C.E, J = P().jefe(E), tab = E.ui.famTab || 'arbol';
      const vivos = P().vivos(E), casa = vivos.filter(p => p.rama === 'casa'), fuera = vivos.filter(p => p.rama !== 'casa');
      const ord = (a, b) => (a.id === E.casa.jefe ? -1 : b.id === E.casa.jefe ? 1 : 0) || a.nac - b.nac;
      let cuerpo = '';
      if (tab === 'arbol') {
        cuerpo = `<div class="tarjeta"><div class="t-cab"><h3>Descendientes de ${J && E.personas[J.padre] ? esc(P().nombre(E.personas[J.padre])) : 'la casa'}</h3><span class="tenue" style="font-size:12px">pulsa una persona para ver su ficha</span></div>
          <div class="arbol-caja" id="f-arbol">${C.Arbol.svg(E)}</div>
          <div class="leyenda"><span><b style="color:var(--laton2)">★</b> sucesor previsto</span><span>✝ difunto</span><span><i style="background:transparent;border:1px dashed var(--humo)"></i>fuera de la casa</span><span><i style="background:#2f2512;border:1px solid var(--laton)"></i>jefe</span></div></div>
          <div class="tarjeta" style="margin-top:14px"><div class="t-cab"><h3>Gestiones de la familia</h3></div>${Comp().gestiones('familia')}</div>`;
      } else if (tab === 'personas') {
        const dif = Object.values(E.personas).filter(p => !p.vivo && p.rama === 'casa').sort((a, b) => b.mue - a.mue).slice(0, 12);
        cuerpo = `<div class="grid g2" style="align-items:start"><div class="tarjeta"><div class="t-cab"><h3>En la casa (${casa.length})</h3></div>${casa.sort(ord).map(p => Comp().fila(E, p)).join('') || '<div class="vacio">Nadie.</div>'}</div>
          <div class="col"><div class="tarjeta"><div class="t-cab"><h3>Fuera de la casa (${fuera.length})</h3></div>${fuera.sort(ord).map(p => Comp().fila(E, p)).join('') || '<div class="vacio">Nadie.</div>'}</div>
          <div class="tarjeta"><div class="t-cab"><h3>Difuntos de la casa</h3></div>${dif.map(p => Comp().fila(E, p)).join('') || '<div class="vacio">Nadie ha muerto todavía.</div>'}</div></div></div>`;
      } else {
        const ids = E.casa.linaje.concat(E.casa.jefe && !E.casa.extinta ? [E.casa.jefe] : []);
        cuerpo = `<div class="tarjeta"><div class="t-cab"><h3>Los jefes de la casa</h3></div><div class="lista">${ids.map((id, i) => {
          const p = E.personas[id]; if (!p) return '';
          const desde = i === 0 ? E.meta.anioInicio : (E.personas[ids[i - 1]] || {}).mue || '';
          const actual = id === E.casa.jefe && p.vivo;
          return `<div class="it clic" data-persona="${p.id}">${Comp().avatar(p, 38)}<div class="cuerpo"><b>${i === 0 && E.casa.generacion > 0 && ids.length > 1 && i < ids.length - (actual ? 1 : 0) && desde === E.meta.anioInicio ? 'Antecesor · ' : ''}${esc(P().nombre(p, true))} ${actual ? Comp().etq('actual', 'oro') : ''}</b><span class="d">${p.nac}–${p.vivo ? '…' : p.mue} · jefe de ${desde} a ${actual ? E.anio : p.mue}${p.oficio ? ' · ' + esc((C.Carreras.nombreOficio(E, p) || '').toLowerCase()) : ''}</span></div></div>`;
        }).join('') || '<div class="vacio">Aún no hay linaje.</div>'}</div></div>`;
      }
      el.innerHTML = `<div class="cab"><div><h1>Familia</h1><div class="sub">${casa.length} en la casa, ${fuera.length} fuera. ${E.casa.generacion}.ª generación al frente de la casa.</div></div></div>
        <div class="tabs"><button data-t="arbol" class="${tab === 'arbol' ? 'activo' : ''}">Árbol</button><button data-t="personas" class="${tab === 'personas' ? 'activo' : ''}">Personas</button><button data-t="linaje" class="${tab === 'linaje' ? 'activo' : ''}">Linaje</button></div>${cuerpo}`;
      UI.$$('.tabs button', el).forEach(b => b.onclick = () => { E.ui.famTab = b.dataset.t; C.App.refrescar(); });
      const ar = UI.$('#f-arbol', el); if (ar) { const j = UI.$('.nodo.jefe', ar); if (j && j.getBoundingClientRect) { const r = j.getBoundingClientRect(), rc = ar.getBoundingClientRect(); ar.scrollLeft += r.left - rc.left - rc.width / 2 + r.width / 2; } }
    },

    ficha(id) {
      const E = C.E, p = E.personas[id]; if (!p) return;
      const J = P().jefe(E), edad = P().edad(E, p);
      const cony = P().conyugeAny(E, p), hijos = P().hijos(E, p, false);
      const rel = J ? P().parentesco(E, J, p) : '';
      const lnk = q => `<a href="#" data-persona="${q.id}" style="text-decoration:none;color:var(--laton2)">${esc(P().nombre(q))}</a>`;
      const botones = [];
      if (p.vivo) {
        if (puedeCon('casar', 'persona', p.id)) botones.push(UI.botonGestion('casar', { persona: p.id }, '💍 Concertar boda'));
        if (puedeCon('estudios', 'persona', p.id)) botones.push(UI.botonGestion('estudios', { persona: p.id }, '🎓 Estudios u oficio'));
        if (p.id !== E.casa.jefe && C.Sucesion.candidatos(E).some(c => c.id === p.id)) botones.push(UI.botonGestion('testamento', { sucesor: p.id }, '📜 Nombrar sucesor'));
        if (puedeCon('donar', 'persona', p.id)) botones.push(UI.botonGestion('donar', { persona: p.id }, '🎁 Donar en vida'));
        if (puedeCon('apartar', 'persona', p.id)) botones.push(UI.botonGestion('apartar', { persona: p.id }, '🤝 Apartar de la herencia'));
        if (p.rama === 'casa') botones.push(`<button class="btn" data-renombrar="${esc(p.id)}">✎ Cambiar nombre</button>`);
      }
      const vida = (p.vida || []).slice().reverse().slice(0, 16);
      const cuerpo = `<div class="fila" style="gap:14px;align-items:center;margin-bottom:12px">${Comp().avatar(p, 58)}<div style="min-width:0"><div style="font-family:var(--display);font-size:24px;line-height:1.1">${esc(P().nombre(p, true))}</div>
          <div class="tenue">${esc(U.cap(rel))} · ${p.vivo ? edad + ' años' : `${p.nac}–${p.mue} (${edad} años)`}${p.vivo ? '' : ' · ✝ ' + esc(p.causa || '')}</div></div></div>
        <div class="fila" style="gap:6px;margin-bottom:10px">${Comp().rasgos(p)}${p.rama === 'fuera' && p.vivo ? Comp().etq('fuera de la casa') : ''}${p.natural && !p.reconocido ? Comp().etq('hijo natural no reconocido', 'amar') : p.natural ? Comp().etq('hijo natural reconocido') : ''}${p.apartado ? Comp().etq('apartado de la herencia', 'rojo') : ''}${p.retirado ? Comp().etq('retirado') : ''}${p.celibe ? Comp().etq('vida religiosa/celibato') : ''}</div>
        <table class="tabla"><tbody>
          <tr><td class="tenue">Lugar</td><td>${esc(Comp().nombreCiudad(p.ciudad) || Comp().nombreRegion(p.region) || '—')}</td></tr>
          <tr><td class="tenue">Estudios</td><td>${esc(D().educacion[p.educ] || '—')}</td></tr>
          <tr><td class="tenue">Oficio</td><td>${p.estudia ? 'Estudiando' : p.oficio ? esc(C.Carreras.nombreOficio(E, p) || '') : '—'}</td></tr>
          ${p.vivo ? `<tr><td class="tenue">Salud</td><td>${fraseSalud(p.salud)}</td></tr>` : ''}
          <tr><td class="tenue">Cónyuge</td><td>${cony ? lnk(cony) + (cony.vivo ? '' : ' (difunto)') + (p.boda ? ` · casados en ${p.boda}` : '') : '—'}</td></tr>
          <tr><td class="tenue">Hijos</td><td>${hijos.length ? hijos.map(h => lnk(h) + (h.vivo ? '' : ' ✝')).join(', ') : '—'}</td></tr>
          ${p.patri > 1 ? `<tr><td class="tenue">Ahorros propios</td><td>${esc(U.din(p.patri))}</td></tr>` : ''}
          ${p.donado > 1 ? `<tr><td class="tenue">Recibido en vida</td><td>${esc(U.din(p.donado))}</td></tr>` : ''}
        </tbody></table>
        ${vida.length ? `<div class="sub-h">Su vida</div><div class="vida-log">${vida.map(v => `<div><b>${v[0]}</b><span>${esc(v[1])}</span></div>`).join('')}</div>` : ''}`;
      const m = UI.modal({ titulo: esc(P().nombre(p)), icono: p.sexo === 'M' ? '👩' : '👨', cuerpo, pie: botones.length ? `<div class="fila" style="gap:6px;justify-content:flex-end;width:100%">${botones.join('')}</div>` : null, clase: 'medio' });
      m.el.addEventListener('click', e => {
        const a = e.target.closest('a[data-persona]');
        if (a) { e.preventDefault(); e.stopPropagation(); m.cerrar(); C.Pantallas.familia.ficha(a.dataset.persona); return; }
        if (e.target.closest('[data-gestion]')) { m.cerrar(); return; }
        if (e.target.closest('[data-renombrar]')) {
          e.stopPropagation();
          UI.pedir({ titulo: 'Cambiar el nombre', etiqueta: 'Nombre de pila de ' + P().nombre(p), valor: p.n, si: 'Cambiar', max: 30 }).then(v => {
            if (v == null) return;
            const r = C.Familia.renombrar(C.E, C.E.personas[id], v);
            UI.toast(esc(r.msg), r.ok ? 'bien' : 'mal');
            if (r.ok) { m.cerrar(); C.App.refrescar(); C.Pantallas.familia.ficha(id); }
          });
        }
      }, true);
    }
  };
})(window.ESPANA);
