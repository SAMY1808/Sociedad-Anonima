/* Utilidades de interfaz: modales, avisos, tooltips, formulario genérico de gestiones y refresco de pantalla. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, esc = U.esc;

  const UI = {
    $: (s, r) => (r || document).querySelector(s),
    $$: (s, r) => Array.from((r || document).querySelectorAll(s)),
    esc,
    /* Atributo de tooltip seguro (el html que se le pasa debe venir ya escapado) */
    tt: html => ' data-tt="' + esc(html) + '"',
    /* Texto narrativo del juego → párrafos seguros */
    parrafos: t => String(t == null ? '' : t).split(/\n{2,}/).map(x => `<p>${esc(x)}</p>`).join(''),
    fmt(campo, v) { return campo.fmt === 'din' ? U.din(v) : campo.fmt === 'pct' ? U.n(v) + ' %' : U.n(v); },

    /* ── Tooltip global: ratón y, en pantallas táctiles, un toque ── */
    initTooltip() {
      const tip = UI.$('#tooltip');
      let actual = null, tmp = null;
      const mostrar = (html, x, y) => {
        tip.innerHTML = html; tip.classList.add('on');
        const w = tip.offsetWidth, h = tip.offsetHeight;
        let lx = x + 14, ly = y + 14;
        if (lx + w > innerWidth - 8) lx = x - w - 14;
        if (ly + h > innerHeight - 8) ly = y - h - 14;
        tip.style.left = Math.max(6, lx) + 'px'; tip.style.top = Math.max(6, ly) + 'px';
      };
      const tactil = () => !!window.matchMedia && matchMedia('(hover: none)').matches;   // en pantallas táctiles el «ratón» es solo el eco de un toque
      document.addEventListener('mouseover', e => {
        if (tactil()) return;
        const el = e.target.closest && e.target.closest('[data-tt]');
        if (!el) { if (actual) { tip.classList.remove('on'); actual = null; } return; }
        actual = el;
        mostrar(el.dataset.tt, e.clientX, e.clientY);
      });
      document.addEventListener('mousemove', e => { if (!tactil() && actual && tip.classList.contains('on')) mostrar(tip.innerHTML, e.clientX, e.clientY); });
      document.addEventListener('scroll', () => tip.classList.remove('on'), true);
      /* Táctil: un toque sobre algo con explicación la muestra unos segundos */
      document.addEventListener('click', e => {
        if (!tactil()) return;
        clearTimeout(tmp);
        const el = e.target.closest && e.target.closest('[data-tt]');
        if (!el || el.closest('button:not([disabled]),a,[data-gestion],[data-ir]')) { tip.classList.remove('on'); return; }
        const r = el.getBoundingClientRect();
        mostrar(el.dataset.tt, r.left, r.bottom - 10);
        tmp = setTimeout(() => tip.classList.remove('on'), 3500);
      });
    },

    /* ── Modales ── */
    pila: [],
    modal({ titulo, icono, cuerpo, pie, clase, alCerrar, sinCerrar }) {
      const raiz = UI.$('#modal-raiz');
      const fondo = document.createElement('div');
      fondo.className = 'modal-fondo';
      fondo.innerHTML = `<div class="modal ${clase || ''}" role="dialog" aria-modal="true" aria-label="${esc(titulo || '')}">
        <div class="m-cab">${icono ? `<span style="font-size:22px">${icono}</span>` : ''}<h2>${titulo || ''}</h2>${sinCerrar ? '' : '<button class="cerrar" aria-label="Cerrar">×</button>'}</div>
        <div class="m-cuerpo"></div>${pie ? '<div class="m-pie"></div>' : ''}</div>`;
      raiz.appendChild(fondo);
      const m = { el: fondo, cuerpo: fondo.querySelector('.m-cuerpo'), pie: fondo.querySelector('.m-pie'), sinCerrar: !!sinCerrar };
      if (typeof cuerpo === 'string') m.cuerpo.innerHTML = cuerpo; else if (cuerpo) m.cuerpo.appendChild(cuerpo);
      if (pie && m.pie) { if (typeof pie === 'string') m.pie.innerHTML = pie; else m.pie.appendChild(pie); }
      m.cerrar = () => { if (!fondo.isConnected) return; fondo.remove(); UI.pila = UI.pila.filter(x => x !== m); if (alCerrar) alCerrar(); };
      if (!sinCerrar) {
        fondo.querySelector('.cerrar').onclick = m.cerrar;
        fondo.addEventListener('mousedown', e => { if (e.target === fondo) m.cerrar(); });
      }
      UI.pila.push(m);
      return m;
    },
    cerrarModales() { UI.pila.slice().forEach(m => m.cerrar()); },
    /* Confirmación propia (Promise<boolean>) en lugar de confirm() del navegador */
    confirmar({ titulo, texto, si, no, peligro }) {
      return new Promise(res => {
        let hecho = false;
        const fin = v => { if (!hecho) { hecho = true; res(v); } };
        const m = UI.modal({ titulo: esc(titulo || '¿Seguro?'), icono: peligro ? '⚠' : '❓', clase: 'estrecho', cuerpo: `<p>${esc(texto || '')}</p>`,
          pie: `<button class="btn" data-n>${esc(no || 'Cancelar')}</button><button class="btn ${peligro ? 'peligro' : 'prim'}" data-s>${esc(si || 'Aceptar')}</button>`, alCerrar: () => fin(false) });
        UI.$('[data-n]', m.el).onclick = () => m.cerrar();
        UI.$('[data-s]', m.el).onclick = () => { fin(true); m.cerrar(); };
      });
    },
    /* Pide un texto (Promise<string|null>) */
    pedir({ titulo, etiqueta, valor, si, max }) {
      return new Promise(res => {
        let hecho = false;
        const fin = v => { if (!hecho) { hecho = true; res(v); } };
        const m = UI.modal({ titulo: esc(titulo || ''), clase: 'estrecho', cuerpo: `<div class="campo"><label>${esc(etiqueta || '')}</label><input type="text" maxlength="${max || 40}" value="${esc(valor || '')}" data-v></div>`,
          pie: `<button class="btn" data-n>Cancelar</button><button class="btn prim" data-s>${esc(si || 'Aceptar')}</button>`, alCerrar: () => fin(null) });
        const inp = UI.$('[data-v]', m.el); inp.focus(); inp.select();
        const ok = () => { const v = inp.value.trim(); if (v) { fin(v); m.cerrar(); } };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
        UI.$('[data-n]', m.el).onclick = () => m.cerrar();
        UI.$('[data-s]', m.el).onclick = ok;
      });
    },

    toast(msg, tipo) {
      const t = document.createElement('div');
      t.className = 'toast ' + (tipo || '');
      t.setAttribute('role', 'status');
      t.innerHTML = msg;
      UI.$('#toasts').appendChild(t);
      setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; }, 4200);
      setTimeout(() => t.remove(), 4600);
    },

    /* ── Ejecuta una gestión del jefe de la casa y refresca la interfaz ── */
    accion(id, args, opts = {}) {
      const r = C.Acciones.ejecutar(id, args);
      if (!opts.silencio) UI.toast((r.ok === false ? '⚠ ' : '') + esc(r.msg || 'Hecho'), r.ok === false ? 'mal' : 'bien');
      if (!opts.sinRefresco) C.App.refrescar();
      if (C.E && C.E.ui && C.E.ui.verSimulador && C.Pantallas.sucesion) { const y = C.E.ui.verSimulador; C.E.ui.verSimulador = null; if (y) setTimeout(() => C.Pantallas.sucesion.simulador(), 40); }
      return r;
    },

    /* ── El formulario genérico de una gestión: sus campos salen de Acciones.get(id).campos(E, args) ── */
    gestion(id, args0, opts) {
      const a = C.Acciones.get(id), E = C.E;
      if (!a) return;
      const args = Object.assign({}, args0 || {});
      const camposDe = () => (a.campos ? a.campos(E, args) : []) || [];
      if (!camposDe().length && !a.previa) return UI.accion(id, args);
      const opcionValida = (c, v) => c.opciones.some(o => o.v === v && !o.off);
      const defecto = c => {
        if (c.tipo === 'rango') return c.def != null ? U.clamp(c.def, c.min, c.max) : c.min;
        if (c.def !== undefined && c.opciones.some(o => o.v === c.def && !(c.tipo === 'tarjetas' && o.off))) return c.def;
        const o = c.opciones.find(x => !x.off) || c.opciones[0];
        return o ? o.v : undefined;
      };
      const campoHTML = (c, i) => {
        const et = c.etiqueta ? `<span class="et">${esc(c.etiqueta)}</span>` : '';
        if (c.tipo === 'tarjetas') {
          return `<div class="campo">${et}<div class="opciones">${c.opciones.map((o, j) =>
            `<button type="button" class="opcion ${o.v === args[c.id] ? 'sel' : ''}" data-c="${i}" data-o="${j}" ${o.off ? 'disabled' : ''}>
              <span class="t">${o.ic ? `<span>${o.ic}</span>` : ''}${esc(o.t)}</span>${o.d ? `<span class="d">${esc(o.d)}</span>` : ''}${o.off ? `<span class="off">${esc(o.off)}</span>` : ''}</button>`).join('')}</div></div>`;
        }
        if (c.tipo === 'select') {
          return `<div class="campo">${et}<select data-c="${i}">${c.opciones.map((o, j) => `<option value="${j}" ${o.v === args[c.id] ? 'selected' : ''}>${esc(o.t)}</option>`).join('')}</select></div>`;
        }
        if (c.tipo === 'rango') {
          return `<div class="campo">${et}<div class="rango-v"><b data-r="${i}">${esc(UI.fmt(c, +args[c.id]))}</b><span class="tenue">${esc(UI.fmt(c, c.min))} – ${esc(UI.fmt(c, c.max))}</span></div>
            <input type="range" data-c="${i}" min="${c.min}" max="${c.max}" step="${c.paso || 1}" value="${args[c.id]}"></div>`;
        }
        return '';
      };
      let campos = [];
      const cuerpoEl = document.createElement('div');
      const pieEl = document.createElement('div');
      pieEl.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;width:100%;flex-wrap:wrap;align-items:center';
      const m = UI.modal({ titulo: esc(a.nombre), icono: a.icono, cuerpo: cuerpoEl, pie: pieEl, clase: 'medio', alCerrar: opts && opts.alCerrar });
      const pintar = () => {
        const sc = m.cuerpo.scrollTop;
        campos = camposDe();
        campos.forEach(c => {
          const v = args[c.id];
          const ok = v !== undefined && (c.tipo === 'rango' ? true : opcionValida(c, v) || (c.tipo === 'select' && c.opciones.some(o => o.v === v)));
          if (!ok) args[c.id] = defecto(c); else if (c.tipo === 'rango') args[c.id] = U.clamp(+v, c.min, c.max);
        });
        cuerpoEl.innerHTML = (a.desc ? `<p class="tenue" style="margin-top:0">${esc(a.desc)}</p>` : '') + campos.map(campoHTML).join('') +
          (a.previa ? `<div class="previa">${a.previa(E, args) || ''}</div>` : '');
        const puede = C.Acciones.puede(id, args), costo = C.Acciones.costo(id, args);
        const falta = campos.some(c => c.tipo !== 'rango' && args[c.id] === undefined);
        pieEl.innerHTML = `${puede === true && !falta ? '' : `<span class="mal" style="margin-right:auto;font-size:12.5px">${esc(puede !== true ? puede : 'No hay nada que elegir')}</span>`}
          <button class="btn" data-no>Cancelar</button>
          <button class="btn prim" data-si ${puede === true && !falta ? '' : 'disabled'}>${esc(a.nombre)}${costo ? ` <span class="coste">${costo} ◆</span>` : ''}</button>`;
        UI.$('[data-no]', pieEl).onclick = () => m.cerrar();
        UI.$('[data-si]', pieEl).onclick = () => {
          const r = UI.accion(id, args, { sinRefresco: true });
          if (r.ok === false) { pintar(); return; }
          m.cerrar(); C.App.refrescar();
        };
        m.cuerpo.scrollTop = sc;
      };
      cuerpoEl.addEventListener('click', e => {
        const b = e.target.closest('.opcion[data-c]'); if (!b || b.disabled) return;
        const c = campos[+b.dataset.c]; args[c.id] = c.opciones[+b.dataset.o].v; pintar();
      });
      cuerpoEl.addEventListener('change', e => {
        const t = e.target; if (t.dataset.c === undefined) return;
        const c = campos[+t.dataset.c];
        if (t.tagName === 'SELECT') args[c.id] = c.opciones[+t.value].v; else if (t.type === 'range') args[c.id] = +t.value;
        pintar();
      });
      cuerpoEl.addEventListener('input', e => {
        const t = e.target; if (t.type !== 'range') return;
        const c = campos[+t.dataset.c], lab = UI.$(`[data-r="${t.dataset.c}"]`, cuerpoEl);
        if (lab) lab.textContent = UI.fmt(c, +t.value);
      });
      pintar();
      return m;
    },
    /* Botón que abre una gestión (con su coste y motivo si no se puede) */
    botonGestion(id, args, texto, clase) {
      const a = C.Acciones.get(id); if (!a) return '';
      const costo = C.Acciones.costo(id, args);
      const puede = C.Acciones.puede(id, args);
      return `<button class="btn ${clase || ''}" data-gestion="${id}" data-args='${esc(JSON.stringify(args || {}))}' ${puede === true ? '' : 'disabled'}${puede === true ? '' : UI.tt(esc(puede))}>${texto || esc(a.nombre)}${costo ? ` <span class="coste">${costo} ◆</span>` : ''}</button>`;
    },
    /* Delegación global: [data-gestion] abre la gestión; [data-ir] cambia de pantalla; [data-persona] abre la ficha */
    initAcciones() {
      document.addEventListener('click', e => {
        const g = e.target.closest('[data-gestion]');
        if (g && !g.disabled) {
          let args = {}; try { args = JSON.parse(g.dataset.args || '{}'); } catch (x) {}
          UI.gestion(g.dataset.gestion, args);
          return;
        }
        const ir = e.target.closest('[data-ir]');
        if (ir) { UI.cerrarModales(); C.App.ir(ir.dataset.ir, ir.dataset.params ? JSON.parse(ir.dataset.params) : null); return; }
        const p = e.target.closest('[data-persona]');
        if (p && C.Pantallas.familia) C.Pantallas.familia.ficha(p.dataset.persona);
      });
    }
  };
  C.UI = UI;
})(window.ESPANA);
