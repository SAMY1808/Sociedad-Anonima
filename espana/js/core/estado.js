/* Estado de la partida: creación vacía, versión de esquema y migraciones de partidas antiguas.
   Todo lo que cambia durante el juego vive aquí, es serializable (JSON) y se guarda tal cual. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const ESQUEMA = 1;
  C.VERSION = '0.1.0';

  C.Estado = {
    ESQUEMA,
    vacio(semilla, anio) {
      return {
        meta: { esquema: ESQUEMA, version: C.VERSION, semilla, rng: semilla >>> 0, sigId: 0, creado: Date.now(),
                nombrePartida: '', slot: null, anioInicio: anio, fin: null },
        anio,
        casa: {
          apellido: '', nombre: '', region: '', ciudad: '', vecindad: 'comun', residHist: [],
          jefe: null, origen: '', escudo: null,
          prestigio: 40, influencia: 15, tren: 'medio', dedicacion: 'rentista',
          titulo: null, vivienda: null, linajePres: 0, mayorazgo: null, tutela: null, pacto: null, heredado: null, ultimaHerencia: null,
          testamento: { sucesor: null, modelo: 'mejora', otorgado: null },
          protocolo: null, seguro: null,
          pts: 4, ptsMax: 4, hechas: [],
          generacion: 1, marcas: {}, linaje: [],
          records: { maxPatri: 0, maxAnio: 0, hijos: 0 },
          legado: { obras: 0, premios: [] },
          extinta: false
        },
        personas: {},
        efectivo: 0,
        bienes: [], empresas: [], cartera: { deuda: 0, bolsa: 0, ext: 0 }, deudas: [], usufructos: [],
        mundo: { ciclo: 0, idx: { tierra: 1, inmueble: 1, bolsa: 1 }, hitos: {}, flags: {}, estres: 0 },
        pendientes: [],
        cronica: [],
        informe: null,
        ofertas: { anio: 0, bienes: [], novios: {}, empresas: [] },
        serie: [],
        ajustes: { auto: false, trenAuto: true, perfil: 'equilibrado', bodasSolas: false, bautizo: true },
        ui: {}
      };
    },
    migrar(E) {
      if (!E.meta) throw new Error('Partida inválida');
      const base = C.Estado.vacio(E.meta.semilla || 1, E.anio || 1900);
      for (const k of Object.keys(base)) {
        if (E[k] === undefined) E[k] = base[k];
        else if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && ['casa', 'mundo', 'ajustes', 'cartera', 'ofertas'].includes(k)) {
          for (const kk of Object.keys(base[k])) if (E[k][kk] === undefined) E[k][kk] = base[k][kk];
        }
      }
      /* un archivo de partida no es de fiar: los nombres se muestran en pantalla */
      const L = C.U.limpia;
      E.meta.nombrePartida = L(E.meta.nombrePartida, 40);
      if (E.casa) { E.casa.apellido = L(E.casa.apellido, 40); E.casa.nombre = L(E.casa.nombre, 50); }
      for (const p of Object.values(E.personas || {})) { p.n = L(p.n, 40); p.a1 = L(p.a1, 40); p.a2 = L(p.a2, 40); }
      for (const em of E.empresas || []) { em.nombre = L(em.nombre, 60); if (C.Empresas) C.Empresas.normalizar(em); }
      if (!Array.isArray(E.ofertas.empresas)) E.ofertas.empresas = [];
      E.meta.esquema = ESQUEMA;
      E.meta.version = C.VERSION;
      return E;
    }
  };
})(window.ESPANA);
