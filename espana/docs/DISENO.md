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
  hay *ahora* decide qué se puede elegir. El contexto debe poder serializarse (los candidatos de una boda se guardan en
  él). Una decisión puede pedir además un **texto** (`campo(E, ctx) → { etiqueta, ph, max }`): las opciones con
  `texto: true` reciben lo escrito como tercer argumento de `f` (así se nombra a un hijo).
- **Decisiones de la familia**: `boda` (propuestas al jefe soltero: tres candidatos de círculos distintos, «que decida por
  su cuenta» o «todavía no») y `bautizo` (nombre de cada hijo del jefe, con sugerencias y casilla de texto).
- **Decisiones de empresa**: `obreros` (la plantilla protesta), `socio_vende` (derecho de tanteo) y `oferta_compra`
  (un inversor quiere tu empresa). Se abren desde `Empresas.sucesos`, como mucho una al año.
- **Sucesos** (`js/sistemas/eventos.js`): unos aplican su efecto y lo cuentan en la crónica; otros abren una decisión.
- La **Guerra Civil** y el franquismo se tratan con sobriedad: se juega la supervivencia de la casa y de la familia,
  sin tomar partido ni glorificar a ningún bando, y se mencionan las violencias de ambas zonas.

## 6. Gestiones

`Acciones.registrar({ id, nombre, icono, grupo, costo, desc, disponible, campos, previa, ejecutar })`: 33 gestiones repartidas en
**casa** (7), **familia** (2), **patrimonio** (7), **negocios** (11) y **sucesión** (6). Los `campos` describen el
formulario (`tarjetas`, `select`, `rango`) y la interfaz los dibuja con un único renderizador genérico (`UI.gestion`):
vuelve a pintar al cambiar un campo, muestra la `previa` (cuánto cuesta, cuánto se gana, cuánto se paga de impuestos)
y deshabilita «Hacer» con el motivo si no se puede. Cada gestión cuesta puntos (◆) y cada año hay una cantidad limitada.

### Dirigir una empresa

Además de fundarla, ampliarla, venderla o cambiar de director, cada empresa tiene cuatro palancas
(`js/sistemas/empresas.js`). Todas actúan sobre **una única fórmula**, `Empresas.factores(E, em)`, que devuelve la
rentabilidad media del año (`m`), su variabilidad (`sd`) y la lista de factores en puntos de rentabilidad; la ficha de la
empresa dibuja esa lista tal cual, de modo que se ve qué suma y qué resta. El orden de las operaciones es: sector → ciclo
→ comunidad → director → **rumbo** → **sueldos** → **mejoras** (suman) → **clima** (suma o resta) → coyuntura del sector →
efecto temporal (huelga, ERTE, compra en apuros) → penalización por tamaño excesivo; el resultado se recorta entre −60 %
y +100 %. Una empresa a la que no se toca nada (línea habitual, sueldos de mercado, sin mejoras) rinde **exactamente** lo
mismo que antes de existir las palancas (`tools/empresas.js` lo comprueba con 40 empresas en cinco épocas) y las partidas
guardadas antiguas se completan al cargarlas (`Empresas.normalizar`, llamada desde `Estado.migrar`).

- **Rumbo** (1 ◆; no se puede volver a cambiar hasta pasados 2 años). *Línea habitual*; *Prudencia* (rentabilidad ×0,97,
  riesgo ×0,6, sensibilidad al ciclo ×0,6, clima +4); *Expansión* (×1,10, riesgo ×1,5, sensibilidad ×1,35, clima −2; reparte
  como mucho el 35 % y cada año hay un 4 % de que una apuesta salga mal y la empresa pierda del 10 al 30 % de su valor);
  *Exprimirla* (×1,10, riesgo ×1,1, clima −30; reparte al menos el 90 % y pierde un 1,5 % de valor al año por no invertir).
  La política de dividendos que fija el jugador se queda dentro de esos topes (`Empresas.payoutReal`).
- **Sueldos** (0 ◆). *Bajos* (rentabilidad ×1,06, clima objetivo 34), *de mercado* (×1, 60) y *generosos* (×0,965, 78).
  Las industrias y las minas parten 4 puntos por debajo.
- **Clima laboral** (0–100). Cada año se acerca un 30 % a su objetivo (sueldos + sector + rumbo). Solo pesa en la
  rentabilidad cuando es muy malo (por debajo de 40, hasta −5 puntos) o muy bueno (por encima de 70, hasta +2). Por
  debajo de 40 puede haber **huelga**: probabilidad `(40 − clima)/40 × 0,5` multiplicada por un factor de época (0 antes de
  1855, 0,4 hasta 1880, 1 hasta 1980, 0,6 desde entonces: el movimiento obrero llega con la industria). Una huelga resta
  7 puntos de rentabilidad el año siguiente y alivia 8 puntos el clima. El suceso `huelga` de `eventos.js` elige primero
  las empresas industriales con peor clima.
- **Mejoras** (1 ◆, las paga la propia empresa con sus reservas): maquinaria (+30 % de la rentabilidad habitual del sector
  durante 7 años), nuevos mercados (+20 %, 5 años) y formación (+12 %, 6 años, y +10 de clima). Cuestan
  `valor × rentabilidad del sector × fracción × años de amortización` (unos 3 años de la ganancia que suman), no se repite
  el mismo proyecto mientras dure y no se pueden pedir si la empresa se quedaría por debajo del 20 % de su capital inicial.
- **Socios** (1 ◆, solo en las formas con socios). Comprar cuesta el valor de la parte a precio de mercado +5 % y un 2 % de
  gastos; vender cobra −5 % y −2 %, tributa la plusvalía y obliga a quedarse con un 5 % como mínimo; no se puede vender
  mientras dure el compromiso de mantener la empresa familiar (`em.mantener`).
- **Comprar una empresa** (2 ◆). Cada año, desde 1812, `generarOfertas` pone en venta 0, 1 o 2 empresas (30/45/25 %) de un
  tamaño que la casa puede pagar, más probables en el sector y la comunidad que mejor le vengan. Un 14 % (y un 25 % más con
  la economía en recesión fuerte) son «ocasiones» entre un 15 y un 30 % más baratas, pero arrancan con dos años flojos
  (−3 puntos). Las ofertas se renuevan cada año.
- **Sucesos** (`Empresas.sucesos`, como mucho uno al año y ninguno si ya hay dos decisiones pendientes): `obreros` (clima
  por debajo de 45, desde 1840: negociar, subir los sueldos, mano dura o nada), `socio_vende` (un socio vende del 8 al
  25 %: derecho de tanteo o dejar entrar a otro) y `oferta_compra` (un inversor paga del 12 al 35 % sobre el precio de
  mercado por una empresa que va bien).

#### Calibración de las palancas

`tools/calibra-empresas.js` simula 250 empresas por celda durante 20 años con cada política (`node tools/calibra-empresas.js
250 20 1830,1900,1960 textil,comercio`) y compara cuántas veces recupera su valor inicial una casa que reinvierte los
dividendos al 4 %: `mult4 = (valor final + dividendos reinvertidos) / valor inicial`. La meta era que ninguna palanca
domine en todas las épocas y que cada una tuviera su precio.

| Época · sector | Habitual | Prudencia | Expansión | Exprimirla | Sueldos bajos | Sueldos generosos |
|---|---:|---:|---:|---:|---:|---:|
| 1830 · textil | 3,66 | 4,04 | 3,58 | 2,83 | 3,77 | 3,64 |
| 1830 · comercio | 3,46 | 3,60 | 3,48 | 2,65 | 3,53 | 3,48 |
| 1900 · textil | 5,07 | 4,76 | 6,50 | 3,45 | 4,91 | 5,15 |
| 1900 · comercio | 4,11 | 3,86 | 4,38 | 3,02 | 4,08 | 4,12 |
| 1960 · textil | 2,36 | 2,13 | 2,51 | 2,14 | 2,25 | 2,35 |
| 1960 · comercio | 2,11 | 1,92 | 2,01 | 1,92 | 2,12 | 2,09 |

El error típico de cada cifra va de 0,02 a 0,23 (el mayor, en la expansión del textil de 1900). Lo que se lee:

- **Prudencia**: gana entre un 4 y un 10 % en la época más convulsa (los 20 años desde 1830 incluyen las guerras
  carlistas) y pierde entre un 6 y un 10 % en las de bonanza.
- **Expansión**: solo gana con claridad en el auge (el textil de 1900, +28 %; +7 % en su comercio) y en el textil de 1960
  (+6 %); en 1830 empata y en el comercio de 1960 pierde un 5 %, siempre con más variabilidad.
- **Exprimirla**: deja entre un 9 y un 32 % menos al cabo de 20 años aunque reparta más dividendos, y provoca más
  huelgas (2,2 en 20 años en el textil de 1900 frente a 0,85 de la línea habitual).
- **Sueldos**: los bajos solo compensan antes de 1855 (+2–3 %, cuando no hay huelgas); después empatan o pierden hasta un
  5 % y llevan de 2 a 5 veces más huelgas. Los generosos y los de mercado quedan a menos de un 2 % entre sí: lo que
  compra el sueldo generoso es tranquilidad (0,1–0,2 huelgas en 20 años en lugar de 0,85 en el textil).
- No hubo ninguna quiebra en ninguna celda.

Límites de esta calibración: prueba una palanca cada vez (no las combinaciones, p. ej. prudencia + sueldos generosos +
formación), solo en dos sectores y tres épocas, y las mejoras no se han simulado aparte (su rendimiento sale de cómo se
construyen: unos tres años de la ganancia que suman). Es una calibración de coherencia, no una prueba de que el equilibrio
guste: eso solo lo dirá jugar.

## 7. Interfaz

- **Pantallas** (`js/pantallas/`): inicio, creación en cinco pasos (época, origen, lugar, tú, tu casa), casa (cuentas
  del año y evolución del patrimonio), familia (árbol, personas, linaje), patrimonio, negocios, sucesión (simulador
  con pergamino, derecho aplicable, testamento), España (mapa de comunidades por derecho civil, impuesto o bienes),
  crónica (filtrable y descargable) y partidas.
- **Ficha de empresa** (`Pantallas.negocios.ficha`): modal con gráficos de valor y rentabilidad, el desglose de
  `Empresas.factores` y una botonera con todas las gestiones. Al pulsar una, la ficha se cierra y se vuelve a abrir al
  terminar o cancelar (`UI.gestion(id, args, { alCerrar })`), ya con los datos nuevos. La decisión con texto
  (`modalDecision`) dibuja la casilla y no deja resolver una opción de texto sin escribir nada.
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
  mueve cada opción el patrimonio (incluidas las de familia —`boda`, `bautizo`— y las de empresa).
- `tools/bodas.js`, `tools/nombres.js` y `tools/empresas.js` comprueban, cada una, las gestiones y decisiones de su
  tema (la de empresas incluye que una empresa sin tocar rinde exactamente lo mismo que antes de existir las palancas
  y que las partidas guardadas antiguas se completan al cargarlas). `tools/calibra-empresas.js` es el Monte Carlo con
  el que se calibraron los rumbos y los sueldos.
- `tools/demografia.js` contrasta la demografía con los objetivos históricos (esperanza de vida por época, hijos por
  matrimonio, mortalidad infantil).
- `tools/humo.js` recorre la interfaz real en Chromium (móvil y escritorio) de principio a fin;
  `tools/humo-gestiones.js` hace lo propio con elegir esposa, concertar bodas, nombrar y renombrar, y gestionar empresas;
  `tools/offline.js` comprueba el modo sin conexión del service worker.

## 10. Simplificaciones conocidas y hoja de ruta

- Sin adopción, sin divorcio con liquidación de gananciales ni dispensa de colación; el régimen económico del
  matrimonio es único.
- Sin Ceuta ni Melilla; una sola vecindad civil por persona.
- Los candidatos a boda no son personas hasta que se casan: se generan por tandas y se guardan el resto del año. La
  afinidad es un número que solo afecta a la fecundidad de la pareja.
- Una empresa tiene un solo «clima laboral» y una plantilla meramente orientativa: no hay sindicatos, convenios ni
  despidos, y las huelgas son un efecto de un año (desde 1855 y con más fuerza entre 1880 y 1980).
- La inflación, los salarios y los tipos siguen series estilizadas, no estadísticas oficiales.
- Posibles ampliaciones: más hitos y sucesos regionales, banca y crédito con más detalle, más carreras, actividad
  política (cargos reales de cada época), modo de varias casas rivales y logros.
