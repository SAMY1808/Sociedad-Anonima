/* Títulos nobiliarios. Hasta la ley de 2006 el varón tenía preferencia sobre la mujer en el mismo grado;
   la Segunda República no los reconoció (1931-1948) y su concesión se retomó con Franco y, después, con el Rey. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const D = C.DATA = C.DATA || {};
  D.rangos = [
    { id: 'senor', n: 'Señor', f: 'Señora', pres: 8, costo: 30 },
    { id: 'baron', n: 'Barón', f: 'Baronesa', pres: 12, costo: 60 },
    { id: 'vizconde', n: 'Vizconde', f: 'Vizcondesa', pres: 15, costo: 90 },
    { id: 'conde', n: 'Conde', f: 'Condesa', pres: 20, costo: 150 },
    { id: 'marques', n: 'Marqués', f: 'Marquesa', pres: 26, costo: 260 },
    { id: 'duque', n: 'Duque', f: 'Duquesa', pres: 34, costo: 700 }
  ];
  D.rango = id => D.rangos.find(r => r.id === id);
  /* ¿Se conceden y se reconocen títulos en ese año? */
  D.titulosVigentes = anio => !(anio >= 1931 && anio < 1948);
  D.concedeTitulos = anio => anio < 1931 || anio >= 1948;
  /* Primogenitura: ¿tiene el varón preferencia sobre la mujer? */
  D.varonPreferente = anio => anio < 2006;
})(window.ESPANA);
