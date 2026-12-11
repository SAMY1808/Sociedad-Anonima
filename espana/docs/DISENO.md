# Sociedad Anónima · España — Diseño

Notas de diseño y arquitectura. Para jugar y para los comandos de prueba, ver [`../README.md`](../README.md).

> Las leyes, impuestos y cifras históricas de este juego están **estilizados con fines de juego**. Reflejan la
> lógica de cada régimen para que decidir sea interesante; no son exactos ni son asesoramiento jurídico ni fiscal.
> Los personajes, casas, fincas, empresas y títulos son ficticios.

## 1. Principios

1. **Un juego nuevo, no una copia.** Comparte con el Sociedad Anónima de Colombia la idea (dinastía, patrimonio,
   herencia) y el estilo visual, pero la mecánica es propia de España y el código se escribió de cero con la misma
   arquitectura modular que `../europa/`.
2. **La herencia es el centro.** Casi todo lo demás (economía, familia, negocios, historia) existe para que la
   muerte del jefe sea un momento de decisión con consecuencias legibles.
3. **Estado único y serializable.** Todo lo que cambia vive en `ESPANA.E` (JSON puro). Las decisiones guardan datos
   (clave + contexto), nunca funciones, así una partida se guarda y se carga sin perder nada.
4. **Funciones puras donde importa.** `Sucesion.calcular(E, difuntoId, opciones)` no modifica el estado: el simulador
   «si murieras hoy», la vista previa del testamento y la herencia real usan el mismo cálculo y coinciden.
5. **Sin dependencias ni compilación.** Scripts clásicos con un espacio de nombres (`window.ESPANA`, alias `C`).
   El motor se carga en Node sin DOM (`tools/headless.js`) para simular miles de años en segundos.
6. **Todo explicado.** Los números importantes llevan su desglose (qué se hereda, qué se paga, por qué).

## 2. Unidades, moneda y tiempo

- **Unidad interna:** 33.000 unidades = **ρ**, la renta media anual de la época. El patrimonio se compara en
  «rentas medias» a lo largo de 225 años, y cada cifra se muestra en la **moneda del año**: reales hasta 1867, pesetas
  de 1868 a 2001 y euros desde 2002 (`U.din`). Las series históricas (precios, salarios, tipos de interés,
  tarifas) están en `data/economia.js`.
- **Un turno = un año.** Orden de los sistemas en cada turno (menor prioridad, antes):

| Prio | Sistema | Qué hace |
|---:|---|---|
| 10 | economía | ciclo, índices de tierra, inmuebles y bolsa, inflación |
| 20 | personas | edad, salud y mortalidad de cada persona (por época) |
| 25 | sucesión | si muere el jefe: herencia, tutela, pleitos |
| 30 | familia | bodas, nacimientos, huérfanos, ahorros de los parientes |
| 35 | carreras | estudios, ascensos y oficios |
| 40 | patrimonio | rentas, revalorización, ofertas del mercado, cartera, deudas |
| 50 | empresas | resultados, quiebras, dividendos |
| 60 | impuestos | renta, IBI, Patrimonio, Solidaridad de las grandes fortunas |
| 65 | títulos | sucesión y mantenimiento de los títulos nobiliarios |
| 70 | historia | hitos de la época y sus decisiones |
| 75 | eventos | sucesos aleatorios (algunos con decisión) |
| 80 | vida | gastos de la casa según el modo de vida, usufructos de los viudos, prestigio e influencia, vecindad civil |
| 90 | cierre | cubre déficits, invierte lo que sobra, récords, serie histórica y fin de la crónica en 2025 |
| 99 | guardado | autoguardado en los años pares y al llegar al final |

  `Tiempo.avanzar()` se detiene (`Tiempo.bloqueo()`) cuando hay una decisión pendiente o una herencia sin revisar.

## 3. El estado

```
E = { meta, anio, casa, personas, efectivo, bienes, empresas, cartera, deudas, usufructos,
      mundo, pendientes, cronica, informe, ofertas, serie, ajustes, ui }
```

- `meta`: versión de esquema, semilla y estado del generador pseudoaleatorio (mulberry32 en `meta.rng`; la partida
  es reproducible), año de inicio y `fin` (`presente` o `extinción`).
- `casa`: apellido, región, ciudad, vecindad civil, jefe, prestigio, influencia, título, vivienda, testamento,
  protocolo, seguro, puntos de gestión, linaje y récords.
- `personas`: diccionario de personas con padres, hijos, cónyuge, atributos, oficio, estudios, salud, ahorros y rama
  (`casa` o `fuera`).
- `pendientes`: decisiones abiertas `{id, clave, tipo, fecha, ctx, opciones}`.
- `ui`: banderas de interfaz (herencia por revisar, final ya visto…).

`Estado.migrar` valida lo que se carga y **sanea los nombres** (`U.limpia` quita `<>&"'` y caracteres de control):
los textos del juego se escriben siempre con `esc()`, nunca como HTML, salvo las vistas previas de las gestiones, que
son HTML de confianza generado por el propio motor.

## 4. Sucesión: el algoritmo

`Sucesion.calcular` es una función pura con estos pasos:

1. **Masa hereditaria**: efectivo, cartera, bienes y empresas del difunto, menos deudas.
2. **Quién hereda**: líneas de descendencia (cada hijo, o sus representantes si murió), el cónyuge y, sin
   descendientes, ascendientes y colaterales por el orden legal. El sucesor de la casa es el del testamento si es
   válido o el que fija la ley.
3. **Reparto**: según el derecho civil (`data/derecho.js`) se calcula cuánto está reservado a los descendientes
   (legítima), cuánto es mejora y cuánto es libre; el modelo de testamento (igualitario, con mejora, «todo lo
   posible») decide cómo se favorece al sucesor dentro de esos límites. Las donaciones en vida se suman a la masa y
   se descuentan de la parte de cada hijo (colación).
4. **Usufructo del cónyuge viudo**, con la cuota propia de cada derecho.
5. **Impuesto de sucesiones** por heredero: reducciones por parentesco, vivienda habitual y empresa familiar, tarifa
   progresiva, coeficiente por patrimonio previo y **bonificación de la comunidad autónoma** de residencia fiscal
   (la de los últimos cinco años).
6. **Costes y liquidez**: notaría, registro y gestión; lo que hay que pagar en metálico a los hermanos y a Hacienda
   frente al efectivo y la cartera disponibles. Si falta dinero hay que vender, endeudarse o aplazar.
7. **Título nobiliario**, que sigue su propio orden (preferencia del varón hasta 2006).
8. **Riesgos y avisos**: pleitos, tutela si el sucesor es menor, falta de testamento, falta de liquidez, y
   **alternativas** (lo que pagarían los herederos si la residencia fiscal fuera otra comunidad).

Cuando muere el jefe, la fase de sucesión usa ese mismo plan para mover el dinero, vender si hace falta, repartir
bienes y empresas, fijar el usufructo, asignar el título y abrir la **ventana de herencia** (`E.ui.herencia`), que
muestra el resultado y sus consecuencias.

### Reglas de derecho civil (estilizadas, `data/derecho.js`)

| Derecho | Reservado a los hijos | Mejora | Usufructo viudal | Pactos sucesorios |
|---|---|---|---|---|
| Común (Leyes de Toro, antes de 1889) | 4/5 | 1/3 | 1/3 | no |
| Común (Código Civil, desde 1889) | 2/3 | 1/3 | 1/3 | no |
| Cataluña | 1/4 (en dinero) | — | 15 % | sí |
| Aragón | 1/2 (colectiva) | toda la reserva | 1/2 | sí |
| Navarra | solo formal | — | 1/2 | sí |
| País Vasco | 1/3 (colectiva) | toda la reserva | 1/3 | sí (bienes troncales) |
| Galicia | 1/4 (en dinero) | — | 1/4 | sí |
| Baleares | 1/3 (1/2 si hay más de 4 hijos) | — | 1/2 | sí |

Cambiar de vecindad civil exige diez años de residencia en otro territorio (`ANIOS_VECINDAD`). La residencia
**fiscal** (qué comunidad cobra el impuesto) mira los últimos cinco años (`ANIOS_RESIDENCIA_FISCAL`).

### Cronología fiscal en el juego

| Concepto | Desde | Nota |
|---|---|---|
| Tarifas bajas de sucesiones, escaladas por serie histórica | 1800 | mínimo exento para los parientes cercanos antes de 1987 |
| Impuesto de Sucesiones y Donaciones moderno (tarifa, reducciones por parentesco, coeficientes por patrimonio previo) | 1987 | |
| Reducción del 95 % por vivienda habitual (con tope) y empresa familiar | 1997 | simplificación del calendario real |
| Bonificaciones autonómicas de Sucesiones | 1997 | cesión a las comunidades; se aplican a parientes directos |
| Impuesto sobre el Patrimonio | 1978 | suspendido en 2008–2010 (bonificación general) |
| Exención de la empresa familiar en Patrimonio | 1991 | |
| Impuesto de Solidaridad de las Grandes Fortunas | 2022 | |
| Plusvalía de las ventas (tipo del ahorro) | 1979 | 15 % → 19 % → 21 % |

Las cifras exactas (tarifas, tramos, coeficientes) están en `js/sistemas/impuestos.js` y `data/regiones.js`.
La constante `Impuestos.ANIO_EMPRESA` fija el año de la reducción por empresa familiar para toda la interfaz.

### Mayorazgos y títulos

Hasta 1841 una parte del patrimonio puede estar **vinculada** (mayorazgo): pasa íntegra al sucesor y no se divide.
Los títulos nobiliarios (barón, vizconde, conde, marqués, duque) se solicitan con fortuna, prestigio, influencia y
recomendaciones; siguen su propio orden y, hasta la Ley 33/2006, prefieren al varón. El rango se ve en la corona del
escudo.

## 5. Historia, decisiones y sucesos

- `data/historia.js`: **64 hitos** (`H(año, id, título, texto, { fx, dec })`). `fx` mueve el ciclo, la bolsa, los
  precios por tipo de bien (`shock`) y los sectores; `dec` abre una decisión. Hay 18 épocas (reinado o régimen) y
  periodos de «estrés» (guerras, epidemias, crisis) que restringen el crédito. La mortalidad tiene además factores
  históricos propios (`Personas.mortHist`): las guerras carlistas, la gripe de 1918, la Guerra Civil, la pandemia de 2020…
- **Decisiones** (`js/core/decisiones.js`): `definir(clave, { icono, tipo, titulo, texto, opciones })`. Una opción es
  `{ t, d, ok?(E,ctx) → true | 'motivo', f(E,ctx) → mensaje, auto? }`. Las opciones son **funciones puras** de `E` y
  del contexto: se recalculan al mostrar la decisión (`Decisiones.vivas`) y al resolverla, de modo que el dinero que
  hay *ahora* decide qué se puede elegir.
- **Sucesos** (`js/sistemas/eventos.js`): unos aplican su efecto y lo cuentan en la crónica; otros abren una decisión.
- La **Guerra Civil** y el franquismo se tratan con sobriedad: se juega la supervivencia de la casa y de la familia,
  sin tomar partido ni glorificar a ningún bando, y se mencionan las violencias de ambas zonas.

## 6. Gestiones

`Acciones.registrar({ id, nombre, icono, grupo, costo, desc, disponible, campos, previa, ejecutar })`: 28 gestiones repartidas en
**casa** (7), **familia** (2), **patrimonio** (7), **negocios** (6) y **sucesión** (6). Los `campos` describen el
formulario (`tarjetas`, `select`, `rango`) y la interfaz los dibuja con un único renderizador genérico (`UI.gestion`):
vuelve a pintar al cambiar un campo, muestra la `previa` (cuánto cuesta, cuánto se gana, cuánto se paga de impuestos)
y deshabilita «Hacer» con el motivo si no se puede. Cada gestión cuesta puntos (◆) y cada año hay una cantidad limitada.

## 7. Interfaz

- **Pantallas** (`js/pantallas/`): inicio, creación en cinco pasos (época, origen, lugar, tú, tu casa), casa (cuentas
  del año y evolución del patrimonio), familia (árbol, personas, linaje), patrimonio, negocios, sucesión (simulador
  con pergamino, derecho aplicable, testamento), España (mapa de comunidades por derecho civil, impuesto o bienes),
  crónica (filtrable y descargable) y partidas.
- **Escudo de armas** (`js/ui/escudo.js`): heráldica procedimental a partir del apellido y la región: siete esmaltes,
  trece particiones, doce figuras y corona según el rango; la figura elige su esmalte por **contraste** con el campo.
- **Mapa de mosaicos** de las 17 comunidades (`js/ui/mapa.js`), **árbol genealógico** (`js/ui/arbol.js`) y gráficos SVG
  propios (`js/ui/graficos.js`) con escala lineal o logarítmica.
- **Móvil primero**: la navegación pasa abajo por debajo de 760 px, los modales ocupan la pantalla y los tooltips
  se activan con un toque en pantallas táctiles. Respeta `prefers-reduced-motion`.
- **Estilo**: marfil y latón sobre fondo oscuro cálido; tipografía de estilo Didot/Bodoni para los títulos y serifa
  para la narración.

## 8. Guardado y PWA

- **IndexedDB** con varias partidas, un índice en `localStorage`, autoguardado en los años pares y al llegar al final,
  exportar e importar `.json` (lo importado pasa por `Estado.migrar`, que lo valida y sanea los nombres).
- **Service worker** generado por `tools/generar-sw.js`: la lista de archivos sale de `index.html` y el nombre de la caché
  lleva una **huella del contenido** de todos ellos, de modo que cualquier cambio instala una caché nueva y descarta
  la vieja. Hay que regenerarlo después de tocar cualquier archivo (`humo.js` lo comprueba).

## 9. Pruebas y calibración

- `tools/prueba.js`, `estres.js` y `jugador.js` simulan dinastías completas con jugadores automáticos (pasivo,
  testador, caos) y comprueban **invariantes** tras cada año: cifras finitas, bienes con valor, prestigio en rango,
  jefe vivo, cónyuges que existen y efectivo no negativo tras el cierre.
- `tools/decisiones.js` prueba cada decisión con cada opción en casas de todos los orígenes y años, y mide cuánto
  mueve cada opción el patrimonio.
- `tools/demografia.js` contrasta la demografía con los objetivos históricos (esperanza de vida por época, hijos por
  matrimonio, mortalidad infantil).
- `tools/humo.js` recorre la interfaz real en Chromium (móvil y escritorio) de principio a fin; `tools/offline.js`
  comprueba el modo sin conexión del service worker.

## 10. Simplificaciones conocidas y hoja de ruta

- Sin adopción, sin divorcio con liquidación de gananciales ni dispensa de colación; el régimen económico del
  matrimonio es único.
- Sin Ceuta ni Melilla; una sola vecindad civil por persona.
- La inflación, los salarios y los tipos siguen series estilizadas, no estadísticas oficiales.
- Posibles ampliaciones: más hitos y sucesos regionales, banca y crédito con más detalle, más carreras, actividad
  política (cargos reales de cada época), modo de varias casas rivales y logros.
