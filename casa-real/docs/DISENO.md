# CASA REAL, S. A. — Documento de diseño

> Una monarquía es una sociedad con cinco socios que nunca firmaron nada.
> Mientras creen en ti, cotizas. Cuando dejan de creer, pierdes la cabeza (o, en el siglo XX, la lista civil).

Juego de estrategia dinástica en el navegador. Empiezas en **1815** (Congreso de Viena: las coronas vuelven a sus dueños)
y tienes que llevar a una Casa Real —ficticia— hasta **2026** sin que desaparezca. Cada turno es un año.

## 1. La idea que lo hace distinto

Casi todos los juegos de monarquías piden mantener unas barras equilibradas (pueblo, iglesia, ejército, dinero). Aquí la
pregunta es otra: **¿qué le exige el mundo a una corona en cada época, y qué tiene que dejar de ser para seguir existiendo?**

### 1.1 Los cinco socios y la forma que exige la época
La Corona no es un hombre: es una sociedad con cinco socios, cada uno con una confianza de 0 a 100.

| Socio | Qué es | Dominó en… |
|---|---|---|
| **El Altar** | la Iglesia y la tradición | 1815 |
| **La Espada** | el ejército y el orden | 1815–1945 |
| **La Bolsa** | la banca y la burguesía | 1850–hoy (constante) |
| **La Ley** | constitución, parlamento y justicia | 1900–hoy |
| **La Plaza** | el pueblo y la prensa | 1960–hoy |

Cada año la época exige un nivel mínimo a cada socio (`req(año)`, una tabla de claves interpolada). Dibujado como radar, la
**forma que exige el siglo cambia**: de un polígono sesgado hacia Altar y Espada (1815) a otro sesgado hacia Plaza y Ley (2026).
La **brecha** entre lo que tienes y lo que exige —ponderada por la importancia de cada socio— determina la **Cotización**
de la Corona (la «acción»). El jugador puede arrastrar un control de año y ver la forma futura: es el plan de siglos.

### 1.2 Tu caja de herramientas muta con las épocas
Las acciones (audiencias) aparecen y desaparecen según el año: en 1815 puedes «pagar al impresor» para callar un escándalo;
en 1990, «gabinete de crisis»; en 2015, «gestionar la crisis en redes». El mismo botón de **esplendor** premia el fasto en 1830
y castiga en 1995 (la «monarquía de bicicleta»). Cuanto más poder cede la Corona, **más cambia el género del juego**: de
estadista (1815) a árbitro constitucional (1900) a imagen y familia (2000).

### 1.3 El trinquete del régimen y la «acción de oro»
Cinco etapas, irreversibles: **absoluta → carta otorgada → constitucional censitaria → parlamentaria → ceremonial**. Cada
etapa baja la «participación de la Corona en el capital del Estado» (100 % → 6 %) pero eleva la Ley y protege contra las olas
revolucionarias. Reformar pronto cuesta Altar y Espada; reformar tarde cuesta la corona. Lo último que conserva la Casa es la
**acción de oro**: el derecho a avisar, a mediar y a no firmar (la «abdicación de un día»).

### 1.4 La Casa tiene dos balances
El **Estado** (tesoro, deuda, acreedores extranjeros) y la **Casa** (patrimonio privado: tierras, empresas, bonos de la Corona,
cuenta exterior, arte). Si caes, la Casa sobrevive con lo que sacó del país: la cuenta exterior te salva en el exilio, pero es
un escándalo esperando a ser descubierto. (El modelo económico completo está en el §6.)

### 1.5 Perder el trono no es perder la partida
La Casa puede **caer** (revolución, pronunciamiento, bancarrota, deposición) y seguir jugando en **exilio**: mantener la
memoria, el dinero y a los pretendientes hasta que una república se desangre y se abra una ventana de **restauración**
(que te pedirá renunciar a casi todo). Y no hace falta esperar sentado: en el exilio la Casa puede convertirse en una sociedad
anónima de la reconquista, la **Empresa de la Restauración** (§1.9). Sólo se acaba la partida con la **extinción** de la sangre o la ruina total.

### 1.6 La familia es el activo (y el riesgo)
Cada persona de la Casa tiene edad, salud, rasgos y sangre. El **Almanaque** (las demás casas reinantes de Europa,
ficticias) es el mercado de matrimonios y también un contador de supervivencia: de 27 casas en 1815 quedan, de media, entre 4 y 6 en 2026.
Casarse dentro del círculo asegura alianzas y reclamaciones, pero sube la **consanguinidad** y con ella la dolencia hereditaria
de la Casa (hemofilia o «melancolía de los reyes»). La sucesión sigue la ley que elijas (sálica, cognaticia o igualitaria).

### 1.7 Las pruebas del siglo
Hay fechas fijas (1830, 1848, 1871, 1914, 1917…) que son **pruebas**: la historia no se puede cambiar, pero tu reino puede
estar preparado o no. La prueba compara tu fuerza con la amenaza, mitigada por tu régimen; si fracasas se abre una **crisis de
régimen** donde decides cómo caer (resistir, ceder, sacrificar al titular, pedir ayuda, huir con el patrimonio).
Los **presagios** avisan unos años antes, con una antelación que depende de la época (el oráculo del siglo XIX es un
astrólogo; el del siglo XXI, una encuesta).

### 1.8 El Parlamento y el gobierno (mientras reinas)
Desde la carta otorgada el reino tiene una **cámara** (las Cortes, el Parlamento o la Dieta según el escenario; en la Confederación
alpina, el Consejo Nacional desde 1919) de **100 escaños** repartidos entre seis bloques, de izquierda a derecha: republicanos (desde 1840),
progresistas, reformistas, orden, nacionalistas y reaccionarios. El reparto sale de los *pesos electorales* (el ánimo del país, quién lo
capta, el gobierno cobra por lo bien o mal que va el reino) con un sistema que premia al más votado: exponente 1,5 en 1815, 1,3 desde 1900,
1,1 desde 1945, 1,0 (proporcional) desde 1975. El **sufragio** sube con las épocas: 1,5 % de la población en 1815, 5 % en 1848,
22 % en 1890, 60 % en 1920 y 72 % en 1945.

- **Elecciones** cada cuatro o cinco años. Hasta 1930, en los regímenes de carta y constitucional, la víspera pregunta si las urnas serán
  limpias o «preparadas» (caciquismo: ganas control, pagas en legitimidad).
- **El gobierno** lo encabeza un **presidente** —con nombre, edad, partido y dos rasgos, uno bueno y uno malo— y su título depende del
  escenario y del año: *presidente del Consejo de Ministros* (continental, 1815–1977) o *del Gobierno* (desde 1978), *primer ministro*
  (atlántico), *canciller* (alpino). Se forma una **coalición** a partir del bloque más votado sumando vecinos ideológicos hasta 51 escaños; un
  partido nunca entra de socio de otro menor que él.
- **Según el régimen** el rey hace más o menos: con la carta nombra a su gusto y las urnas no cambian al gobierno; con régimen constitucional
  **encarga** el gobierno tras las urnas (a la primera fuerza, a quien sí suma mayoría, o incluso contra las urnas, con riesgo); en el
  parlamentario y el ceremonial la Corona sólo registra lo que decide el país, y conserva como **acción de oro** la prerrogativa de negarse
  a nombrar al jefe de la mayoría. Cuando ninguna coalición llega a 51 y el bloque mayor se queda 14 escaños por debajo, se abre una crisis institucional.
- **Estabilidad del gobierno** (0–100): sigue la aritmética del hemiciclo. Con régimen ≥ constitucional, una estabilidad baja arriesga
  una **moción de censura** (crisis de gabinete: probabilidad `(50 − estabilidad)/260` al año). El relevo del presidente llega, en media, a los
  seis o siete años de mandato (`0,02 + 0,028·(años − 3)` anual).
- **La audiencia semanal** (una al año; gratis, no gasta audiencia). Eliges un tema entre los más relevantes de la semana (hacienda, ejército,
  prensa, política exterior…) y uno de los **tres derechos de Bagehot**: *aconsejar* (ser consultado; base 64 %), *animar* (base 50 %) o
  *advertir* (base 52 %, la confianza cae el doble si falla). La probabilidad de que el presidente haga caso depende de su **confianza**
  en la Corona (±0,45 puntos por punto sobre 50), de sus rasgos, de si la propuesta es afín a su partido, y del régimen (a más poder del rey,
  más escucha). O simplemente **escuchar**: sin carpeta, sube un poco la confianza. Si el presidente es un intrigante, lo contará a la prensa.
- La **confianza** del presidente baja 2,5 al año sin audiencia y tiende a 50. Por encima de 65 la Corona y el gobierno están «en sintonía»
  (+1,5 Ley); por debajo de 25 están «distanciados». Con 50 o más, el rey ve la **encuesta** del próximo hemiciclo.

### 1.9 La Empresa de la Restauración (el exilio como sociedad anónima)
En el exilio la Casa deja de ser un trono y pasa a ser **una empresa con un solo objetivo**: volver. La Corona exilada puede capitalizar tres
divisiones (0–100), todas con nombre propio según la época:

| División | 1815 | 2026 | Qué da |
|---|---|---|---|
| **La Legión** (`ej`) | regimientos de mercenarios y milicias | contratistas militares | golpe y expedición |
| **La Conjura** (`co`) | logias y oficiales descontentos | red de oficiales y funcionarios | golpe (probabilidad) |
| **El partido y la prensa** (`pa`) | tertulias y panfletos | prensa, radio, editorial, redes | referéndum y memoria |

Cada inversión de tamaño pequeño, medio o grande (1, 2,5 o 5 veces la unidad económica de la época) sube una división en
`(100 − v)·(1 − e^(−gasto/K))` (K = 3,2 / 2,4 / 3,0); si no se mantiene, **decaen** cada año (Legión 7 %, o 10 % en campaña; Conjura 12 %; partido 5 %).
Mientras no se invierte, la Casa es sólo un pretendiente con apellido; mientras se invierte, es un valor de riesgo.

**Emisión de acciones.** Si la caja no da, la Casa puede *emitir acciones* entre sus leales (necesita apoyo ≥ 25): recibe efectivo ahora y
queda debiendo más (2 → 3,4; 5 → 8,75; 10 → 18 unidades; tope total de 22). Cuando la Casa vuelve al trono la Empresa se **liquida**: el
85 % de la caja va a los accionistas y lo que falte pasa a la deuda de la Casa, con escándalo («accionistas»).

**Tres vías de regreso**
- **Golpe militar** (necesita Conjura ≥ 30; cuesta 1,2 unidades, enfría tres años):
  `p = (0,015 + 0,38·(co/100)·(0,25 + 0,75·ventana)·(0,7 + 0,3·ej/100))·época`, con `ventana = (62 − estabilidad de la república)/62`
  (la república debe estar tocada) y `época` = 1 hasta 1945, 0,85 hasta 1975, 0,5 hasta 1995, 0,25 después. Si triunfa, la Casa vuelve
  *incondicionalmente* (con más poder: carta otorgada antes de 1900); si falla, un 30 % se aborta a tiempo (la Conjura se resiente) y el resto es un **fiasco**:
  Legión ×0,7, Conjura ×0,12, el apoyo cae 9 y la república sale reforzada.
- **Referéndum** (necesita partido ≥ 30, apoyo ≥ 28, año ≥ 1848 y una república que no esté firme: estabilidad ≤ 54). La república sólo lo convoca
  si está débil (`p = 0,01 + 0,40·ventana + 0,10·pa/100`, entre 1 y 60 %; si no lo convoca, se pierde el dinero y no se puede insistir en tres años). Voto monárquico
  `0,36 + 0,16·apoyo/100 + 0,15·pa/100 + 0,14·memoria/100 − 0,65·estabilidad/100 + campaña` (campaña modesta +0,02, a fondo +0,055; σ = 0,06),
  y la mayoría exige superar el 50 %. Lo que más pesa es la debilidad de la república: con una república firme es una apuesta casi perdida; con una república en
  crisis, un partido fuerte y mucha memoria, deja de serlo. Si se gana, la Casa vuelve **con garantías** (régimen constitucional); si se pierde, el partido pierde un 40 %, el apoyo y la
  memoria bajan y no se puede insistir en diez años.
- **Expedición armada** (sólo hasta 1950; Legión ≥ 35; cuesta 2,5 unidades, enfría diez años). Se abre un **frente** con progreso hacia la capital
  (empieza en 15–40). Cada año el progreso avanza `(ej − 75)·0,30 + (apoyo − 35)·0,14 + (46 − estabilidad)·0,14 − 1·año ± 16` y la guerra cuesta 0,5 unidades
  al año (si no hay caja, la tropa se desbanda). Cada año el evento «Año N de la campaña» ofrece **reforzar** (1,8 unidades: Legión +14, progreso +6), **mantener**, **pedir un armisticio**
  (sólo vuelve a casa, con garantías, si el progreso es ≥ 80) o **retirarse**. Al llegar a 100 se entra triunfalmente (restauración
  incondicional); al caer a 0 la expedición se desmorona: Legión a cero, Conjura a la mitad, apoyo −14, y un 30 % de que muera un pariente varón.
  Con una Legión fuerte (80), apoyo alto y una república floja, el éxito ronda el 55–60 %; con una Legión media, el 30 %; con una débil, menos del 10 % (y una de cada tres acaba en desastre).

**Los riesgos del negocio.** Con Conjura ≥ 20 hay cada año un riesgo `0,02 + 0,2·(co/100)²` de **descubrimiento** (la república se entera: adelantar el golpe,
negarlo todo o cortar los lazos). Con partido ≥ 22, república baja en reputación y cuatro años de exilio, puede abrirse un **plebiscito sobre el régimen**.
Las divisiones también multiplican la probabilidad anual de restauración natural: `×(1 + 0,5·pa/100 + 0,5·co/100)`; el partido, además, reanima la memoria (+0,006·pa al año) y el apoyo.

## 2. Estructura técnica (mismo planteamiento que Curul)

```
casa-real/
├── index.html · manifest.webmanifest · sw.js · iconos PNG
├── css/casa.css
├── data/        epocas · nombres · escenarios · mundo · parlamento · pruebas · acciones{,_parlamento,_empresa} · eventos_{nucleo,estado,casa,politica,parlamento,exilio,empresa}
├── js/core/     util
├── js/sistemas/ estado · familia · casas · socios · reino · patrimonio · regimen · parlamento · eventos · crisis · exilio · empresa · cronica · gaceta · guardado · acciones · tiempo
├── js/ui/       ui · heraldica · graficos (incluye el hemiciclo)
├── js/pantallas/ entrada · despacho · casa · reino · hojas · parlamento · empresa
├── js/app.js
├── tools/       headless · prueba · simular (bots) · diag · textos
└── docs/DISENO.md
```

- **Estado único serializable** (`E`), RNG con semilla (mulberry32) guardado en el estado: una partida es reproducible.
- Namespace `window.CASA` (`U` utilidades, `D` datos, `S` sistemas, `UI` interfaz, `App` controlador).
- Los sistemas **no tocan el DOM**; `tools/headless.js` los carga en `vm` (en el mismo orden que `index.html`) para calibrar con bots.
- Las cifras de dinero se escriben en «unidades de 1815» y se escalan por época con `D.EP.tam(año)` (1 → 4,5 en 2026).
- Interfaz pensada para móvil: pestañas inferiores (Despacho · Corona · Casa · Reino · Almanaque · Libro), hojas deslizantes
  para cada asunto, prueba o crisis, y gráficos en SVG dibujados a mano (radar de socios, anillo de cotización, árbol, series).

## 3. Turno (un año)

1. **Inicio de año**: familia (edades, muertes, nacimientos, matrimonios, sucesión) → mundo (casas que caen, marcas) →
   pruebas fijas → crisis si procede → **Parlamento** (urnas, encargos de gobierno, relevo del presidente) → eventos del año → Gaceta.
   En el exilio, en su lugar: república y ventana de restauración → **Empresa** (decaimiento de divisiones, campaña, fugas) → eventos del año.
2. **Despacho**: resuelves asuntos y gastas **audiencias** (2–4 al año reinando, 2 en el exilio) en acciones. La **audiencia semanal con el
   presidente** del gobierno es aparte y no gasta audiencia. En el exilio, la categoría «La Empresa» agrupa las inversiones y las operaciones.
3. **Cierre de ejercicio**: balance de Estado y Casa, socios hacia sus objetivos, presión, escándalo, cotización y series; confianza y estabilidad del gobierno.

## 4. Fórmulas clave (resumen)

- `objetivo(socio) = base + Σ términos` (política, régimen, rasgos del monarca, época, modificadores); cada año el socio recorre un tercio de la distancia al objetivo.
- `brecha = Σ importancia_i · max(0, req_i − socio_i)`; `importancia_i = req_i / Σ req`.
- `cotización = 100 − 3,5·brecha − 0,35·max(0, presión − 35) − 0,5·escándalo + 0,12·(prestigio − 50)` (+2 con régimen parlamentario o ceremonial).
- Riesgo anual de crisis: `h = max(0, (80 − cotización)/80)·0,25·d + 0,05·adelanto·d + (presión > 75 ? 0,10·d : 0)`, con `d` la dureza de la dificultad;
  ×0,25 los cuatro años siguientes a una crisis, ×0,65 con régimen ≥ parlamentario, tope 0,5. `adelanto` = cuánto va el régimen por delante de lo que aguanta su siglo (la reacción conspira).
- Prueba: `p = logística((fuerza − amenaza)/10)`, `amenaza = dif·(1 − mitigación[régimen]·afinidad[tipo]) + 0,25·max(0, presión − 30) + umbral`.
  La afinidad dice cuánto sirve el régimen contra cada amenaza: un parlamento calma a la calle (1,0), pero no frena a un general (0,6), ni paga una deuda (0,4), ni gana una guerra (0,3).
- Restauración: `p = 0,001 + 0,05·ventana·apoyo·memoria·dinero·heredero`, tope 0,35; la ventana la abren las crisis de las repúblicas (1871, 1923, 1931–37, 1944–51, 1967–76, 1989–97, 2008–16).

## 5. Finales

`reinante` (llegar a hoy en el trono) · `restaurada` (volver del exilio y llegar a hoy reinando) · `pretendiente` (la Casa vive sin
corona) · `extinta` (se acaba la sangre) · `ruina` (el exilio agota hasta el último activo) · `olvido` (nadie recuerda ya a la Casa) ·
`ciudadanos` (la Casa renuncia o es abolida y se disuelve en la ciudadanía).
La nota combina supervivencia, poder conservado, patrimonio (con tope), popularidad, reformas a tiempo, casas hermanas caídas y el
**balance moral** (cada decisión lleva un peso: sobrevivir no es merecer).

## 6. La economía de la Casa

La caja de la Casa se mueve una vez al año, en el cierre de ejercicio (`S.Patri.anio`). Una versión anterior dejaba que la fortuna se
disparase (se contaba dos veces y cobraba la dote de cada primo lejano); el modelo final es este.

**Ingresos**
- *Rentas en efectivo*: cada clase de activo paga su rendimiento esperado (tierras ≈ 2 %, empresas ≈ 4,5 % ± ciclo, bonos = el tipo de
  interés del Estado, cuenta exterior 2,8 %, joyas y arte 0,6 %).
- *Lista civil* mientras se reina: 3 / 6 / 10 % del presupuesto base del Estado según el esplendor elegido. En el destierro la sustituye la
  *ayuda de los leales* (`0,55·T·escala·apoyo/100`): se apaga con el olvido.
- *Dotes* de las bodas. Entran completas si la boda es de la familia inmediata (titular, heredero, hijos del titular) o la concertaste tú; en
  las bodas automáticas de parientes pesa la sangre propia que quede (`min(1, 4·fracción)`): cada generación aporta, en total, unas pocas
  dotes completas por muchos primos que haya.

**Azar de mercado.** El ruido (empresas ±9 %, arte ±2,5 %, cuenta exterior ±2 %, tierras ±1,2 %) cambia el *valor* de los activos, no la
renta cobrada, así que la fortuna no se compone sola a ritmo de siglo.

**Gastos**
- La corte: `T·escala·(0,25 + 0,12·√n)` reinando y `T·escala·(0,08 + 0,045·√n)` en el exilio, con `n` = familia cercana (apellido propio, al
  menos 1/8 de sangre propia o consorte del titular). Esplendor ×0,8 / ×1 / ×1,3.
- *Obligaciones de la fortuna*: por encima de 4 veces el ingreso base del Estado se va cada año un 8 % del exceso en obras, mecenazgo,
  pensiones y parentela pobre. Una dinastía que acierta se estabiliza entre 3 y 6 presupuestos anuales del Estado en vez de acumular sin fin.
- Si la caja se agota se venden activos con un 10 % de descuento; si no basta, se contrae deuda y se acumulan años de ruina (en el exilio,
  seis años de ruina ponen fin a la partida).

**La familia crece sola.** Toda persona casable se casa, tiene hijos y envejece, así que hacia 2026 hay entre 500 y 1.500 vivos en el
registro. Tres reglas lo mantienen jugable: los gastos solo cuentan a la familia cercana; la interfaz muestra los parientes más próximos
(grado de parentesco por vías de sangre) y deja en un «y N más» a los lejanos; y cada año se podan del registro los fallecidos hace más de
15 años que no fueron reyes ni son antepasados o cónyuges de nadie que se conserve (no consume azar: la partida es idéntica con o sin poda).

## 7. Calibración

Los bots de `tools/simular.js` juegan partidas completas con escenarios rotativos (continental, atlántico, alpino):
`aleatorio` elige al azar entre las opciones legales (también recibe cada año al presidente del gobierno con un tema y un derecho al azar y,
en el exilio, invierte y opera en la Empresa sin criterio), `sabio` mira los presagios, mantiene a los socios, gestiona el patrimonio, elige en la
audiencia semanal con previsión y, en el exilio, capitaliza las divisiones y sólo opera cuando las probabilidades compensan, `pasivo` solo cierra años.
Objetivo: que un jugador atento llegue a 2026 reinando casi siempre, que uno distraído caiga a menudo pero la Casa sobreviva en el exilio, y que no hacer nada sea mortal.

| Bot · dificultad | Partidas | Reinan en 2026 | Casa viva en 2026 | Finales |
|---|---|---|---|---|
| sabio · histórica | 48 | 39 (81 %) | 48 | 27 reinante · 12 restaurada · 9 pretendiente |
| aleatorio · histórica | 96 | 39 (41 %) | 94 | 55 pretendiente · 38 restaurada · 1 reinante · 1 extinta · 1 olvido |
| pasivo · histórica | 24 | 0 | 0 | 23 olvido · 1 extinta (todas caen antes de 1900 y no hacen nada por volver) |
| sabio · sangrienta | 24 | 12 (50 %) | 24 | 3 reinante · 9 restaurada · 12 pretendiente |
| sabio · cortesana | 12 | 11 (92 %) | 12 | 8 reinante · 3 restaurada · 1 pretendiente |

«Reinan en 2026» suma `reinante` y `restaurada`. Con el bot sabio, 21 de 48 partidas históricas pasan por alguna caída (la primera, casi siempre en 1820–1866 o en 1914–1939),
y el régimen medio es ceremonial al final: las reformas llegan, de media, en 1827, 1859, 1907 y 1954. El ruido entre dos tandas de 24 partidas
con el mismo bot es de unos ±8 puntos (el bot sabio mira el futuro con muestras aleatorias): por eso las tandas son de 48.

**El exilio con la Empresa.** El bot sabio vuelve en el 63 % de sus exilios (15 de 24 caídas en 48 partidas) y tarda una mediana de 28 años (de 1 a 158); las vías son:
restauración natural (8; ayudada por las divisiones de la Empresa), armisticio tras una expedición (3), referéndum (3) y golpe (1). Sin la Empresa (`NOEMP=1`),
la mediana era de unos 70–80 años de exilio (de 16 a 177 en dos tandas de 24 partidas). El bot aleatorio, que invierte al azar y juega los golpes y los plebiscitos sin mirar las probabilidades,
vuelve en el 50–60 % de sus exilios: hace unos tres intentos de golpe por exilio y casi todos fracasan (entre 4 y 10 éxitos en unos 200 intentos).
Parámetros que se pueden ajustar al vuelo con `SET=`: `S.Empresa.SIGMA`, `S.Empresa.EJ_REF`, `S.Empresa.DESGASTE`, `S.Empresa.RUIDO`, `S.Empresa.ARMISTICIO`, `S.Empresa.COSTE_EXP`, `S.Empresa.GASTO_CAMP`;
y las variables de entorno `NOPM=1` / `NOEMP=1` (apagan en el bot la audiencia con el presidente o la Empresa, para aislar cada efecto), `VIAS=1` (cuenta cómo vuelve la Casa y los intentos),
`LOGP=1` (distribución de las probabilidades que ve el bot en el exilio) y `SAGE_GOLPE` / `SAGE_REF` (umbrales con los que el sabio se anima a operar).
En los bots, `apoyo` y `memoria` acaban casi siempre cerca de 100 tras varias décadas de exilio (se cuidan cada año); por eso el voto de un plebiscito depende, sobre todo, de lo débil que esté la república.

**El Parlamento.** En seis partidas aleatorias: 54 elecciones, 8 encargos de gobierno, 4 relevos de presidente y 2 crisis ministeriales. La audiencia semanal mueve poco el resultado
final (con el bot sabio y sin Empresa, 19 partidas de 24 reinando en 2026 con audiencia frente a 20 de 24 sin ella): es un instrumento fino para empujar una política o ganar confianza, no un botón de victoria.

Fortuna a 2026 (patrimonio neto sobre el ingreso base del Estado): mediana ≈ 4,5 con el bot aleatorio y ≈ 5 con el sabio; casi nunca más de 9.
Parámetros que se pueden ajustar al vuelo con `SET=` en `tools/simular.js`: `S.Socios.K_BRECHA` (3,5), `S.Crisis.HZ` (`c0:80, k:.25, ahead:.05`),
`S.Exilio.K_REST` (0,05), `S.Exilio.AYUDA` (0,55), `S.Patri.TECHO` (4), `S.Patri.DRAG` (0,08) y `S.Patri.CERCA` (1/8).
