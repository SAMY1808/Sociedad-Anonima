/* Personas: nombres, parentescos, salud y muerte. Todos los miembros de la familia son individuos con su historia. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const U = C.U, D = () => C.DATA;

  const CURVA1800 = [[0, .24], [1, .075], [3, .035], [5, .015], [10, .008], [15, .009], [30, .014], [45, .024], [60, .06], [75, .15], [90, .32], [105, .5]];
  const CURVA2020 = [[0, .0028], [1, .0002], [5, .00008], [15, .0003], [30, .0006], [45, .0020], [60, .0062], [75, .024], [90, .13], [105, .42]];

  const gNombres = r => ({ cat: 'cat', bal: 'cat', val: 'cat', eus: 'eus', nav: 'eus', gal: 'gal' })[r && r.grupo] || null;

  const P = {
    /* ── Creación ── */
    crear(E, o) {
      const id = U.id('p');
      const p = Object.assign({
        id, n: '', a1: '', a2: '', sexo: 'H', nac: E.anio, mue: null, causa: null, padre: null, madre: null, conyuge: null, hijos: [],
        vivo: true, salud: 75, talento: 50, rasgos: [], educ: 1, oficio: null,
        region: E.casa.region, ciudad: E.casa.ciudad, vecindad: E.casa.vecindad,
        patri: 0, donado: 0, rama: 'casa', natural: false, reconocido: true, vida: [], flags: {}
      }, o);
      E.personas[id] = p;
      return p;
    },
    nuevoNombre(sexo, nac, region) {
      const r = D().region(region), g = gNombres(r);
      const b = D().nombresCas.find(x => nac < x[0]) || D().nombresCas[D().nombresCas.length - 1];
      let lista = sexo === 'H' ? b[1] : b[2], regional = false;
      if (g) {
        // entre 1939 y 1977 los nombres en catalán, euskera o gallego no se podían inscribir
        const p = nac < 1939 ? .55 : nac < 1978 ? 0 : .6;
        if (U.chance(p * (r.grupo === 'val' || r.grupo === 'nav' ? .6 : 1))) { lista = D().nombresGrupo[g][sexo]; regional = true; }
      }
      if (!regional && nac < 1990 && U.chance(.22)) return U.pick(sexo === 'H' ? D().compuestosH : D().compuestosM);
      return U.pick(lista);
    },
    nuevoApellido(region, noble) {
      if (noble && U.chance(.6)) return U.pick(D().apellidos.noble);
      const r = D().region(region), pool = D().apellidos[r ? r.grupo : 'cas'] || D().apellidos.cas;
      return U.chance(.7) ? U.pick(pool) : U.pick(D().apellidos.cas);
    },

    /* ── Consultas ── */
    get: (E, id) => (id ? E.personas[id] || null : null),
    nombre: (p, largo) => p ? (p.n + ' ' + p.a1 + (largo && p.a2 ? ' ' + p.a2 : '')) : '—',
    don(E, p) {
      if (!p || E.anio >= 1980) return '';
      const noble = E.casa.titulo && E.casa.titulo.poseedor === p.id;
      if (!noble && E.casa.prestigio < 35) return '';
      return p.sexo === 'H' ? 'don ' : 'doña ';
    },
    edad: (E, p) => (p.vivo ? E.anio : (p.mue == null ? E.anio : p.mue)) - p.nac,
    vivos: E => Object.values(E.personas).filter(p => p.vivo),
    jefe: E => E.personas[E.casa.jefe] || null,
    hijos: (E, p, soloVivos = true) => p.hijos.map(i => E.personas[i]).filter(x => x && (!soloVivos || x.vivo)),
    conyuge: (E, p) => { const c = p && p.conyuge ? E.personas[p.conyuge] : null; return c && c.vivo ? c : null; },
    conyugeAny: (E, p) => (p && p.conyuge ? E.personas[p.conyuge] : null),
    padres: (E, p) => [E.personas[p.padre], E.personas[p.madre]].filter(Boolean),
    hermanos(E, p) {
      return Object.values(E.personas).filter(x => x.id !== p.id && ((p.padre && x.padre === p.padre) || (p.madre && x.madre === p.madre)));
    },
    mayoria: anio => anio < 1889 ? 25 : anio < 1943 ? 23 : anio < 1978 ? 21 : 18,
    esMayor: (E, p) => P.edad(E, p) >= P.mayoria(E.anio),
    esAdulto: (E, p) => P.edad(E, p) >= 18,
    /* Ancestros hasta n generaciones, con su distancia */
    ancestros(E, p, n = 6) {
      const m = {}; let nivel = [p];
      for (let d = 0; d <= n; d++) {
        const sig = [];
        for (const x of nivel) { if (!(x.id in m)) m[x.id] = d; for (const q of P.padres(E, x)) sig.push(q); }
        nivel = sig;
      }
      return m;
    },
    /* Distancia de sangre: [generaciones desde ref hasta el ancestro común, generaciones desde p] o null */
    distancia(E, ref, p) {
      if (ref.id === p.id) return [0, 0];
      const A = P.ancestros(E, ref), B = P.ancestros(E, p);
      let mejor = null;
      for (const id in A) if (id in B) { const t = A[id] + B[id]; if (!mejor || t < mejor[0] + mejor[1]) mejor = [A[id], B[id]]; }
      return mejor;
    },
    /* Qué es p para ref: «hijo», «sobrina», «cuñado»… */
    parentesco(E, ref, p) {
      if (ref.id === p.id) return 'tú';
      const h = p.sexo === 'H';
      const g = (a, b) => a + (h ? '' : '') ;
      if (ref.conyuge === p.id) return h ? 'esposo' : 'esposa';
      const d = P.distancia(E, ref, p);
      if (d) {
        const [a, b] = d;
        if (a === 0) return ['', h ? 'hijo' : 'hija', h ? 'nieto' : 'nieta', h ? 'bisnieto' : 'bisnieta', h ? 'tataranieto' : 'tataranieta'][b] || 'descendiente';
        if (b === 0) return ['', h ? 'padre' : 'madre', h ? 'abuelo' : 'abuela', h ? 'bisabuelo' : 'bisabuela'][a] || 'antepasado';
        if (a === 1 && b === 1) {
          const comp = (ref.padre && ref.padre === p.padre) && (ref.madre && ref.madre === p.madre);
          return (comp ? '' : 'medio ') + (h ? 'hermano' : 'hermana');
        }
        if (a === 1 && b === 2) return h ? 'sobrino' : 'sobrina';
        if (a === 1 && b === 3) return h ? 'sobrino nieto' : 'sobrina nieta';
        if (a === 2 && b === 1) return h ? 'tío' : 'tía';
        if (a === 3 && b === 1) return h ? 'tío abuelo' : 'tía abuela';
        if (a === 2 && b === 2) return h ? 'primo' : 'prima';
        return 'pariente';
      }
      const c = p.conyuge ? E.personas[p.conyuge] : null;
      if (c) {
        const d2 = P.distancia(E, ref, c);
        if (d2) {
          const [a, b] = d2;
          if (a === 0 && b === 1) return h ? 'yerno' : 'nuera';
          if (a === 1 && b === 1) return h ? 'cuñado' : 'cuñada';
          if (a === 0 && b === 2) return h ? 'nieto político' : 'nieta política';
          if (a === 1 && b === 2) return h ? 'sobrino político' : 'sobrina política';
        }
      }
      const rc = ref.conyuge ? E.personas[ref.conyuge] : null;
      if (rc) {
        const d3 = P.distancia(E, rc, p);
        if (d3) { const [a, b] = d3; if (a === 1 && b === 0) return h ? 'suegro' : 'suegra'; if (a === 1 && b === 1) return h ? 'cuñado' : 'cuñada'; }
      }
      return 'allegado';
    },
    /* Grupo de parentesco a efectos del impuesto de sucesiones (I a IV) */
    grupoSucesion(E, difunto, her) {
      if (difunto.conyuge === her.id) return 2;
      const d = P.distancia(E, difunto, her);
      if (d) {
        const [a, b] = d;
        if (a === 0) return P.edad(E, her) < 21 && b === 1 ? 1 : 2;
        if (b === 0) return 2;
        if ((a === 1 && b === 1) || (a === 1 && b === 2) || (a === 2 && b === 1)) return 3;
      }
      return 4;
    },
    rasgoMod(p, campo, neutro) {
      let v = neutro == null ? 1 : neutro;
      for (const id of p.rasgos) { const r = D().rasgo(id); if (r && r[campo] != null) v = (neutro === 0 ? v + r[campo] : v * r[campo]); }
      return v;
    },
    vida(E, p, texto) { if (p) { p.vida.push([E.anio, texto]); if (p.vida.length > 14) p.vida.shift(); } },

    /* ── Mortalidad ── */
    /* Quien pasó la guerra en el extranjero (decisión de 1936) no sufre su mortalidad */
    exiliado: (E, p) => !!E.casa.marcas.exilio1936 && p.rama === 'casa',
    mortHist(E, p, edad) {
      const y = E.anio; let m = 1;
      if (y >= 1936 && y <= 1939 && !P.exiliado(E, p)) m *= (p.sexo === 'H' && edad >= 17 && edad <= 45) ? 3.5 : 1.5;
      if (y >= 1939 && y <= 1942) m *= 1.35;
      if (y === 1918) m *= (edad >= 18 && edad <= 45) ? 3.2 : 1.8;
      if (y === 1834 || y === 1855 || y === 1885) m *= 1.9;
      if (y === 1800 || y === 1804) m *= p.region === 'AND' ? 3 : 1.2;
      if (y >= 1808 && y <= 1814) m *= (p.sexo === 'H' && edad >= 18 && edad <= 45) ? 2.2 : 1.5;
      if (((y >= 1833 && y <= 1840) || (y >= 1872 && y <= 1876)) && ['PVA', 'NAV', 'CAT', 'VAL', 'ARA'].includes(p.region)) m *= (p.sexo === 'H' && edad >= 18 && edad <= 45) ? 2 : 1.2;
      if (y === 2020 && edad >= 70) m *= 1.7;
      if (y === 2021 && edad >= 75) m *= 1.15;
      return m;
    },
    /* Probabilidad de morir en el año que acaba de cumplirse (la persona pasa de edad−1 a edad años) */
    mortalidad(E, p, edad) {
      const w = U.serie('modernidad', E.anio), a = Math.max(0, edad - 1);
      let q = Math.exp((1 - w) * Math.log(U.interp(CURVA1800, a, true)) + w * Math.log(U.interp(CURVA2020, a, true)));
      if (edad >= 15) q *= p.sexo === 'M' ? .93 : 1.05;
      q *= Math.exp((70 - p.salud) / 60);
      q *= P.mortHist(E, p, edad);
      if (p.rasgos.includes('enfermizo')) q *= 1.15;
      if (p.rasgos.includes('robusto')) q *= .9;
      const c = p.oficio && D().carrera(p.oficio.id);
      if (c && c.riesgo && edad >= c.ini && edad < c.ret) q += c.riesgo;
      return Math.min(.85, q);
    },
    causa(E, p, edad) {
      const y = E.anio;
      if (y >= 1936 && y <= 1939 && p.sexo === 'H' && edad >= 17 && edad <= 45 && !P.exiliado(E, p) && U.chance(.6)) return 'guerra';
      if ([1918, 1834, 1855, 1885, 1800, 1804, 2020].includes(y) && U.chance(.55)) return 'epidemia';
      const c = p.oficio && D().carrera(p.oficio.id);
      if (c && c.riesgo && c.riesgo > .01 && U.chance(.5)) return 'cogida';
      if (c && c.riesgo && c.id === 'militar' && U.chance(.3)) return 'guerra';
      if (edad < 6) return 'infancia';
      if (edad >= 75) return 'vejez';
      return U.pick(['enfermedad', 'enfermedad', 'enfermedad', 'accidente', 'fiebres']);
    },
    frase(E, p, causa) {
      const edad = P.edad(E, p), n = P.nombre(p);
      switch (causa) {
        case 'parto': return `${n} muere al dar a luz, a los ${edad} años.`;
        case 'guerra': return `${n} muere en la guerra, a los ${edad} años.`;
        case 'epidemia': return `${n} muere en la epidemia, a los ${edad} años.`;
        case 'cogida': return `${n} muere de una cornada en la plaza, a los ${edad} años.`;
        case 'infancia': return `${n} muere siendo un niño de ${edad} ${edad === 1 ? 'año' : 'años'}.`;
        case 'vejez': return `${n} muere de viejo, a los ${edad} años.`;
        case 'accidente': return `${n} muere en un accidente, a los ${edad} años.`;
        default: return `${n} muere a los ${edad} años.`;
      }
    },
    morir(E, p, causa) {
      if (!p.vivo) return;
      const edad = P.edad(E, p);
      p.vivo = false; p.mue = E.anio; p.causa = causa || P.causa(E, p, edad);
      if (p.id !== E.casa.jefe) {
        const rel = p.rama === 'casa' || (p.conyuge && E.personas[p.conyuge] && E.personas[p.conyuge].vivo);
        if (rel || edad > 16) C.Efx.log(E, P.frase(E, p, p.causa), 'fam', { p: p.id });
      }
      if (E.informe) (E.informe.mue = E.informe.mue || []).push(p.id);
      if (C.Sucesion && C.Sucesion.alMorir) C.Sucesion.alMorir(E, p);
    },

    /* ── Turno anual: edad, salud y mortalidad de todos ── */
    turno(E) {
      const muertos = [];
      for (const p of Object.values(E.personas)) {
        if (!p.vivo) continue;
        const edad = E.anio - p.nac;
        const base = 78 - Math.max(0, edad - 50) * .45;
        p.salud = U.clamp(p.salud + U.gauss(0, 3.5) + (base - p.salud) * .13, 0, 100);
        if (U.r() < P.mortalidad(E, p, edad) || p.salud <= 0) muertos.push([p, P.causa(E, p, edad)]);
      }
      for (const [p, causa] of muertos) P.morir(E, p, causa);
    }
  };
  C.Personas = P;
  C.Tiempo.registrar('personas', P, 20);
})(window.ESPANA);
