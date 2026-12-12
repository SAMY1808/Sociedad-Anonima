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

### 1.10 El Plan de la Corona (la Junta general de socios)
Reinar al día es fácil de explicar y difícil de jugar: cada año salta un asunto y nadie sabe a dónde va el reino. Desde el tercer año de reinado la
**Junta general** propone tres *planes* (cinco años, salvo que se diga otra cosa) escogidos entre los que el momento hace urgentes: «Saneamiento de la
Hacienda», «Cinco balances sin déficit», «Modernización del ejército», «Una Casa sin escándalos», «Preparar al heredero», «Descolonización ordenada»…
(veinte planes y, además, uno por cada socio cuya brecha con la época sea grande: «Cerrar la brecha del Altar», etc.). Se puede aprobar uno,
o **gobernar al día** (tres años sin plan).

- Cada plan tiene una **meta medible** (el porcentaje de la deuda sobre los ingresos, la economía, la presión social, el escándalo, el patrimonio…), una pista y
  una sensación de dificultad (*asequible / exigente / arriesgado*) que sale de lo observado en miles de partidas simuladas (`p0`).
- Durante los cinco años se pueden **dar impulsos** (acción «Impulsar el plan», hasta cuatro): gastan audiencia y dejan un empujón que dura tres años y se acumula.
- El último año el plan se **juzga**. Si se cumple hay un premio (los fáciles dan menos —×0,55— y los arriesgados más —×1,3—); si no, un castigo moderado. Dos planes
  seguidos cumplidos dan la **confianza de la Junta**: una audiencia extra durante tres años.
- La oferta pondera cada plan por la urgencia (`urg`) y por la brecha del socio al que sirve, y no repite socio en la misma Junta (×0,35).

### 1.11 Guerra y diplomacia
Las guerras dejan de ser una tirada: son **campañas** con un frente (0–100) que avanza o retrocede cada año.
`ventaja = 0,40·ejército + 0,30·Espada + 0,12·economía + 8 − fuerza del rival + extras` (las pruebas históricas usan la fuerza y la amenaza de la propia prueba);
cada año el frente se mueve `ventaja·0,9/duración + N(0,1)·14/√duración`. Con el frente ≥ 55 se gana, ≤ 45 se pierde (las guerras históricas casi no admiten tablas: 51,5 / 48,5), se desmorona a 12 y se dicta la paz con
88. Tipos: *conflicto fronterizo* (1–2 años), *de ultramar* (2–3), *con un vecino* (2–3, letal), *de coalición* (1–2) y *mundial* (4–6, letal).
- **Qué se puede hacer durante la guerra**: movilizar (hasta 3 niveles, +6 de ventaja cada uno y más gasto), poner **al rey** o a **un príncipe** al frente (+5/+2; el rey muere en combate un 5 % al año y el príncipe un 10 %, con gloria),
  pedir **ayuda de un protector** (+6) o negociar la paz (el tratado cuesta o gana territorio, prestigio y colonias según el frente).
- **Pactos de defensa** con casas reinantes del Almanaque (hasta dos, 25 años): ellas pueden pedirte ayuda en su guerra (y una negativa tiene precio) y combaten a tu lado en las tuyas (+4 cada una).
- Los vecinos con peor relación son los enemigos más probables; una derrota letal puede costar la Corona. La Gaceta, la crónica y el Reino → Potencias («Pactos y guerras») cuentan lo que pasa.

### 1.12 La Corte
Cada socio tiene a **su hombre en palacio** (el confesor, el general, el banquero, el jurista, el cronista…), con nombre, edad y tres rasgos de 0 a 100:
**talento**, **lealtad** y **ambición**. Un cortesano aporta o resta a *su* socio un efecto continuo (hasta ±3,0 sobre el objetivo del socio):
`efecto = 3·(talento − 50)/50·(0,4 + 0,6·lealtad/100)`, y si la lealtad cae por debajo de 25 sabotea (−1,4).
- La lealtad deriva con la satisfacción del socio (si el pilar está bien atendido, sube) y la ambición con lo poco que tiene que ganar; con 66+ años pueden retirarse o morir.
- **Sucesos** (hasta uno al año, `P_SUCESO` = 0,17): conspiración, escándalo, pretensión de un título, consejo oportuno, metedura de pata, rivalidad entre dos voces y las
  *memorias* de un cesado rencoroso. Se pondera por los rasgos: los ambiciosos y desleales conspiran, los talentosos aconsejan, los mediocres meten la pata.
- **Honrar** (audiencia, 2 años de enfriamiento): sube la lealtad y baja la ambición. **Relevar**: tres candidatos (el técnico, el fiel, el hombre de otro socio); destituir con rencor
  deja un *cesado con memoria* (hasta seis) que puede publicar sus memorias. Una Corte nueva con cada reinado (parte de la vieja guardia sigue y su lealtad se reinicia).
- La pestaña **Casa → Corte** muestra cada voz con talento y lealtad en palabras («Eficaz», «Dudoso», «Hostil») y el aviso «En palacio se murmura» del Despacho avisa de quien conspira.

### 1.13 Logros y Panteón de dinastías
Sesenta y un logros en doce familias (Dinastía, Régimen, Casa, Junta, Guerra, Corte, Gobierno, Nobleza, Heráldica, Sucesión, Cuentas, Exilio) que se guardan **entre partidas** en el dispositivo (`localStorage`):
algunos se ganan en un año concreto («Un siglo en el trono», «Planificación quinquenal»), otros al final («Sin una grieta», «Hasta hoy»). Al desbloquearlos sale un aviso y la pestaña **Libro → Memoria**
los lista por familias. Cada partida terminada deja una ficha en el **Panteón de dinastías** (las 24 mejores por puntuación, con sus dos reyes más largos y el número de logros).
Los logros son sólo memoria y orgullo: no alteran ninguna mecánica.

### 1.14 Más vida en el reinado: sucesos nuevos, hitos y cámara alta
El reinado tenía unos setenta sucesos repartidos entre doscientos años; ahora hay **veinticuatro más** (`data/eventos_reinado2.js`): el cólera (1830–1895), inundaciones, un incendio en palacio, el voto de las mujeres,
la ley de sindicatos, la escuela obligatoria, el seguro social, un periodista incómodo, unos Juegos, giras, un impostor que reclama el trono, un duelo, un espía en la antecámara, una cumbre de soberanos,
la ayuda a un país vecino, una visita del Papa…, y cuatro **hitos con fecha** que salen siempre que reine la Casa: los primeros aviadores (1910), la gripe (1918), la tumba del soldado desconocido (1921) y la radio (1926).
- **Cámara alta.** Con carta otorgada o régimen constitucional existe una *cámara de notables* de fondo (el Senado, la Cámara de los Pares o el Consejo de los Cantones según el escenario): bloquea un presupuesto (y la Corona puede
  hacer una *hornada* de nuevos miembros), un veterano ofrece su bloque de votos a cambio de un título, se debate su reforma y la Corona nombra un escaño vitalicio (obispo, general, banquero, científico o dirigente obrera). No tiene escaños: no altera la calibración del Parlamento.
- **Menos repetición.** El sorteo de sucesos tiene ahora *fatiga*: cada vez que sale uno, pesa `1/(1 + 0,4·veces)` en el sorteo de ese año, y los que aún no han salido pesan ×1,3. Los eventos familiares que más se repetían
  (el tutor, la propuesta de matrimonio, la boda plebeya, el hijo rebelde, las andanzas del príncipe) tienen además enfriamientos más largos.

### 1.15 El Consejo de Ministros
Mientras la Casa reina existe un **gabinete** (`js/sistemas/consejo.js`, datos en `data/consejo.js`). El cuerpo se llama «el Consejo de Ministros» (continental), «el Gabinete» (atlántico) o «el Consejo Federal» (alpino, con *consejeros federales*)
y tiene de **siete a once carteras que cambian con la época**: Estado (Asuntos Exteriores desde 1900), Guerra (Defensa desde 1946), Marina (1815–1938, no en el escenario alpino), Hacienda (Economía y Hacienda desde 1980),
Gobernación (Interior desde 1950), Justicia, Asuntos Eclesiásticos (hasta 1978), Fomento (1832; Obras Públicas en 1930; Fomento otra vez en 1990), Instrucción Pública (1880; Educación 1945; Educación y Ciencia 1980),
Trabajo (1910), Sanidad (1935), Cultura (1975) y Colonias (hasta 1959, sólo si hay imperio). Cada ministro tiene **talento**, **lealtad**, **ambición** y **honradez** (0–100), nombre, edad, sexo (cada vez más ministras desde 1975)
y, con carta o parlamento, **partido** (reacción, orden, nación, reforma o progreso; los de reacción y orden se sienten más en casa en palacio que los de progreso).
- **Quién nombra** depende del régimen (`autoridad`): con régimen absoluto o carta (3) la Corona; con régimen constitucional (2) propone el presidente y la Corona firma (imponer un ministro cuesta confianza y estabilidad);
  con régimen parlamentario (1) nombra sólo el presidente y la Corona puede aconsejar en la audiencia semanal (tema «El gabinete»); con régimen ceremonial (0) la Corona sólo registra los nombramientos.
  Cuando el Parlamento instala un presidente nuevo se rehace el Consejo: con un relevo dentro del mismo partido continúa el 80 % del equipo, con un presidente del mismo bloque que ya gobernaba el 60 % y si cambia el bloque, sólo el 14 %.
- **Tres efectos.** (1) *Sobre su socio:* `efecto = AMPLITUD·q·(0,4 + 0,6·lealtad/100)` con `q = (talento − 50)/50` y `AMPLITUD = 1,2` (−1,0 si la lealtad baja de 25), sumado al objetivo del socio de su cartera (el general, el banquero, el jurista…).
  (2) *Sobre el Estado, cada año:* cada cartera mueve una magnitud con `q` (Hacienda el Tesoro, Guerra el ejército, Fomento la economía y el progreso, Gobernación y Trabajo la presión social, Justicia la corrupción, Exterior, Marina y Cultura el prestigio,
  Sanidad y Educación el afecto y el progreso, Colonias las colonias); la honradez baja de 50 empuja además la corrupción. (3) *Sucesos* (hasta uno al año, `P_SUCESO = 0,15`): escándalo, dimisión, pugna por el presupuesto, ministro estrella, conjura y remodelación.
- **Presidir el Consejo** (audiencia, enfriamiento de dos años): cada año se ponen tres propuestas sobre la mesa (de 29 posibles, una por cartera, elegidas con una tirada independiente de la semilla y el año para que no dependa del orden de las cosas);
  la que eliges sale bien con probabilidad `clamp(base + 0,35·q, 0,1…0,9)` y la lectura «muy probable / probable / incierto / arriesgado» sale de ahí. El ministro de la propuesta elegida gana lealtad si sale bien (+2,5) y la pierde poco si sale mal (−1);
  los de las propuestas que se quedaron en la mesa pierden 1,5 y se vuelven algo más ambiciosos. «Escuchar sin decidir» da +1,5 de lealtad a todos.
  Lo que se gana cuando la propuesta sale bien pesa `PROP_OK = 0,85` y lo que se pierde cuando sale mal, `PROP_KO = 1,15` (calibración: un bot que presidía cada año con las propuestas «de emergencia» inflaba la supervivencia; ver §7).
- **Relevar** (audiencia): tres candidatos —el técnico, el hombre de confianza y el protegido de la camarilla o del partido—. Cesar a un ministro capaz y leal enfada a su socio (−2); con régimen constitucional cuesta además 6 puntos de confianza del presidente y 3 de estabilidad (con la carta, 2 de confianza).
  Los ministros se retiran desde los 68 años y se cansan tras ocho en la cartera.
- La pestaña **Reino → Consejo** muestra cada cartera con su ministro (talento y lealtad en palabras y en barra, rasgos, lo que «mueve», el aviso de peligro y el botón de relevar), la tarjeta de la Corona resume el gabinete y el Despacho avisa de un ministro ambicioso y desleal.
- Tres logros nuevos (familia *Gobierno*): *Un gabinete de talentos* (seis o más ministros con talento medio de al menos 70), *La cabecera de la mesa* (presidir veinticinco consejos) y *Manos limpias* (cuarenta y cinco años seguidos sin escándalo ministerial).

### 1.16 La Nobleza
Mientras la Casa reina hay una **nobleza con título** (`js/sistemas/nobleza.js`, datos en `data/nobleza.js`, pantalla en Casa → Nobleza). Al empezar hay unas trece casas con barón, vizconde, conde, marqués o duque
(`NB.fundar`: `[3,1,4,3,2]·u` casas de rango 4…0 con `u` decreciendo de 1 en 1815 a 0,6 en 1975) y cada una tiene un jefe (nombre, edad, sexo), un **socio** al que sirve (Altar, Espada, Bolsa, Ley o Plaza),
**fortuna**, **lealtad** y **ambición** (0–100). Las partidas anteriores a la Nobleza fundan las suyas al abrirse (`NB.migrar`).
- **El honor de los títulos** (0–100; empieza en 74 y se repone `REC = 0,45` al año si está por debajo) es la moneda del sistema. Conceder un título cuesta `coste·(0,5 si rehabilita un título vacante)·(1,2 si el honor está bajo 35)`
  (barón 1, vizconde 1,4, conde 2, marqués 3,2, duque 5); venderlo, 2,2 veces más. Lo que gana el socio de la casa es `premio·fHonor` (0,5 / 0,8 / 1,3 / 2 / 3) con `fHonor = clamp(0,45 + 0,8·honor/100; 0,5…1,25)`: con los títulos
  devaluados cada merced vale menos. Con el honor por los suelos, el mercado se hunde y la prensa se ríe.
- **Efecto sobre los socios.** `efecto = AMPLITUD·((lealtad − 50)/50)·(0,45 + 0,8·fortuna/100)`, con `AMPLITUD = 0,55`, sumado por sector y limitado a ±1,3. Una casa leal y rica sostiene a su socio; una hostil y rica lo hunde.
  La lealtad deriva hacia `22 + 0,62·pilar + 0,22·(honor − 50) + (14 si es casa real; 6 si es merced reciente; −5 si es casa antigua con régimen ≥ 3)`; la fortuna sigue a la economía y la ambición crece con el dinero y el agravio.
- **Audiencias.** *Conceder un título* (tres candidatos con su mérito, de cualquier socio; da gratitud a su socio y una casa nueva), *Vender un título* (caja inmediata sin pasar por el Parlamento, gasta mucho honor, riesgo de escándalo;
  el mercado se satura: `precio·clamp(1 − 0,09·ventas de los últimos diez años; 0,35…1)`), *Retirar un título* (sólo con régimen absoluto o carta, desde la ficha de una casa descontenta; las tierras vuelven al patrimonio y las demás casas toman nota),
  *Aumento de armas* (ver §1.17) y, en el exilio, *Vender títulos de cortesía* (caja inmediata; al volver, los compradores reclaman que sean de verdad).
- **Sucesos** (a lo sumo uno al año, `P_SUCESO = 0,11`): *extinción de una casa* (incorporar las tierras al patrimonio, rehabilitar el título o subastarlo), *petición de ascenso*, *pleito entre casas*, *los grandes se conjuran* (si hay casas ricas y descontentas),
  *más barones que ovejas* (si el honor baja de 46), *una cacería* y *un título para un infante* (con ducado, condado o sin nada). Cuando la Corona vuelve del exilio llega, además, *los títulos del destierro*.
- Cinco logros (familia *Nobleza*): *El Libro de Oro* (veinte casas a la vez), *El honor, intacto*, *Un título, a buen precio* (diez ventas), *A la Corona* (cuatro reversiones) y *Ramas de la Casa* (dos casas nacidas de infantes).

### 1.17 La Heráldica viva
El escudo de la Casa deja de ser un adorno fijo (`js/sistemas/heraldica.js` es el sistema, sin DOM; `js/ui/heraldica.js` lo dibuja; `data/heraldica.js` tiene las audiencias y los sucesos; `js/pantallas/armas.js` es el Armorial).
- **Armas procedurales.** `HE.armas(semilla)` es una función pura: metal y esmalte, una de **veintiuna particiones** (liso, partido, cortado, tronchado, cuartelado, jefe, palo, banda, cruz, aspa, faja, cheurón, fajado, palado, ajedrezado, losanjado, terciado, gironado, sembrado, campaña, pila),
  una de **diecisiete figuras** (corona, estrella, flor de lis, castillo, cruz, luna, sol, rosa, león rampante, águila, llaves cruzadas, ancla, espada, encina, montes, nao, gavilla), a veces tres (o cuatro en los cantones de una cruz), bordura o escusón.
  Una segunda tirada independiente decide si se usan las particiones y figuras nuevas. Cada partición ajusta la escala y el sitio de la figura. `HE.blason` escribe el **blasón** en lenguaje heráldico y `HE.blasonCompleto` añade cuarteles y dinastía anterior.
- **Estilos y formas** (`HE.estilo`): *clásico* hasta 1890, *sobrio* hasta 1965 y *moderno* después, o el que elija la Corona. Las formas dependen del escenario (continental: ibérico; atlántico: de punta; alpino: gótico), el barroco usa el ovalado con manto, soportes (leones; águilas en el escenario alpino)
  y lema, y el moderno un cuadrilongo. La **corona** es cerrada con régimen absoluto o carta (salvo estilo moderno), abierta después y ninguna en el exilio, donde el escudo se desatura («de luto»).
- **Las armas cambian con la vida de la Casa.** Una boda del rey o del heredero con una casa del Almanaque de peso (poder ≥ 3) abre el suceso *Un cuartel para…*: cuartelar el escudo (hasta tres cuarteles; dos si hay dinastía anterior) o conservarlo intacto (un punto de relación con esa casa a favor o en contra).
  Una nueva dinastía toma las armas de su casa y guarda las anteriores en un cuartel. Los **aumentos de honor** (cantón): *Cantón de victoria* (dos victorias), *La nao de ultramar* (victoria colonial), *La estrella de la gran guerra* (victoria mundial) y *La corona recobrada* (al volver del exilio).
- **Audiencias.** *Reformar las armas* (enfriamiento de ocho años): cambiar a otro estilo —cada uno contenta a unos socios y desconcierta a otros— o sólo el lema. *Aumento de armas* (desde la ficha de una casa de la nobleza): añade una figura a su escudo, +9 de lealtad y 0,4 de honor.
- **Sucesos** (de ellos sale a lo sumo uno cada ocho años): *Dos escudos casi iguales* (pleito de armas con una casa reinante), *La bandera de la discordia* (con régimen ≥ 2 y sólo una vez: la enseña de la Casa, una bandera nacional o una mixta) y *Un cuño nuevo* (efigie, escudo o alegoría; como mucho cada treinta años).
  La decisión se ve en la bandera y la moneda del Armorial.
- **El Armorial** (hoja desde la ficha de la Casa): escudo grande con sus adornos, blasón, alianzas y aumentos, bandera, estandarte, sello, moneda, historia del escudo y el botón de reformar.
  En la Nobleza, cada casa lleva la corona de su rango (barón, vizconde, conde, marqués, duque), el lambel si es rama de la familia real, un losange si la jefa es una mujer y su cantón si se le concedió un aumento.
- Cuatro logros (familia *Heráldica*): *Un escudo de familia* (tres alianzas a la vez), *Honores de guerra* (dos aumentos), *Rey de armas* (reformarlo con tres estilos distintos) y *La corona recobrada*. Todo esto es, sobre todo, expresión: los efectos de las audiencias son pequeños y con contrapartida, y el bot de calibración no las usa.

### 1.18 La cuestión sucesoria y la sangre
Dos sistemas sin DOM que se apoyan en la familia (`js/sistemas/sucesion.js` y `js/sistemas/sangre.js`; datos en `data/sucesion.js`; tarjetas en `js/pantallas/sucesion.js`, dentro de Casa → Familia).
**La ley de sucesión** (`E.suc`) ya existía —*sálica* (sólo varones), *cognaticia* (varones primero) y *primogenitura absoluta*—, pero cambiarla era gratis. Ahora una reforma que **aparta a quien iba a heredar** crea un agravio.
- **Qué se ve.** La audiencia *Cambiar la ley de sucesión* enseña en cada opción a quién pone en la línea y a quién aparta («Heredaría Helena (14) · Aparta a Sigismundo (43)»); la primogenitura absoluta es «todavía impensable» antes de 1900.
  La tarjeta *La cuestión sucesoria* (sólo si hay pretendiente o si las tres leyes darían herederos distintos) enseña quién heredaría con cada una, cuál rige y, si lo hay, al pretendiente: apoyo, protector extranjero, estado y la última línea de su historia.
- **El pretendiente** (`E.cues.pret`; estados `latente → exiliado → alzado → reconciliado | olvidado | extinto | triunfante`). Se crea cuando una reforma —de la audiencia, del suceso *Una hija y ningún varón* o del referéndum—
  aparta a una persona viva de la línea: su **apoyo** inicial es `16 + 0,28·descontento` (el descontento es la media de `100 − pilar` de los dos socios que protestan: Altar y Espada si la reforma abre la línea a las mujeres, Ley y Plaza si la cierra),
  `+6` si es un varón adulto, `−8` si es un niño, `×0,6` si es hijo del propio rey, `−6` con régimen ≥ 2, acotado a 6–70; con un 40 % de probabilidad una casa reinante que no nos quiere bien (relación < 35) lo **apadrina** (`+5`).
  Su bando se llama como él (*Carlos* → carlistas, *Sigismundo* → sigismundistas). Se restablece la ley antigua y el viejo pretendiente se reconcilia solo (pero quien resulte apartado entonces tendrá la suya).
- **Tratos.** El suceso *{Fulano} no se resigna* y la audiencia *Tratar con…* (enfriamiento de tres años) ofrecen cuatro tratos: *renta y ducado* (`−22` de apoyo con un 75 %; si no, `−8`), *ratificación de las Cortes* (sólo con régimen ≥ 1; `−14`, o `+6` si el debate sale mal, 30 %),
  *vigilancia* (`−5`; cuesta un punto de Plaza) y *destierro con honores* (pasa a exiliado, `−3`; un 30 % encuentra protector). No hacer nada sube el apoyo `+8`. Cada año el apoyo deriva en `−1,3 + 0,035·(prestigio − 40) + 0,022·(50 − Plaza)`
  (`−0,8` más si vive en el destierro, `−1,2` con régimen ≥ 3); por debajo de 3, la causa se apaga («olvidado»). Si el pretendiente muere, su causa pasa a su hijo con el 80 % del apoyo.
- **El alzamiento.** Al subir al trono un nuevo soberano, el pretendiente se levanta con probabilidad `(0,10 + apoyo/110 [+0,12 en una minoría] [+0,05 si reina una mujer] [+0,08 con protector])·(1 − 0,3·derrotas)·época`, donde la **época** vale 1 hasta 1870, 0,55 en 1914, 0,15 en 1950 y 0 desde 1975
  (las guerras dinásticas pasan de moda). Si no se levanta, su apoyo se reduce al 70 %. El suceso *{Fulano} reclama la corona* ofrece **marchar** (guerra civil con movilización), un **convenio** (cuesta 0,5 y sale bien una de cada dos; si no, hay guerra con −1) o pedir el **auxilio del protector**.
  Si hay otra guerra en curso, el alzamiento espera a que termine.
- **La guerra civil** es un tipo de guerra más (`G.TIPOS.civil`: tres o cuatro años, `mag 1,05`, bajas ×3). La fuerza del rival es `38 + 0,24·apoyo` (`+6` con protector) ± 3. Al terminar: **victoria** (el pretendiente muere en el frente un 30 % de las veces y su causa pasa a un hijo con el 35 % del apoyo; si no, huye con el 35 %; cada derrota del pretendiente le quita un 30 % de probabilidad de volver a alzarse, y la Corona sale con la Espada y el Altar más contentos y menos presión, pero paga la guerra en el Tesoro y con un punto de Plaza),
  **tablas** (convenio: el pretendiente se exilia con el 50 % del apoyo y sus oficiales entran en el ejército) o **derrota** (los suyos «ganan la guerra»; se paga con Espada, Plaza, prestigio y deuda y, si no se negoció la paz, puede costar la Corona como cualquier guerra perdida).
- **La boda de reconciliación.** Con un pretendiente vivo, el mercado de matrimonios ofrece primero a los de su rama (el propio pretendiente o sus hijos; nunca un hermano, un padre o un hijo del novio, y con diferencia de edad ≤ 22 años). Casar a un miembro de la Casa con ellos cierra la disputa: el pretendiente se reconcilia,
  cuatro de los cinco socios dan un respiro (`A +3, S +3, L +1, P +3`) y, en plena guerra civil, el frente se mueve `+25` a favor de la Corona. Es la salida «sin sangre» de la cuestión y da el logro *El abrazo de las dos ramas*.
- **Una hija y ningún varón** (`suc_hijas`; probabilidad baja, de 1815 a 1960): el soberano sólo tiene hijas y la ley sálica llamaría a un pariente. Se puede **promulgar una pragmática** (cognaticia o, desde 1900, absoluta; con sus consecuencias), **respetar la ley** o **esperar** a un varón.

**La sangre.** `p.F` es el coeficiente de consanguinidad de cada persona: el mayor de dos cálculos sobre sus padres. Uno es la **mezcla de linajes** (`0,25·Σ` de lo que comparten, con la «sangre local» —la nobleza del reino, una reserva enorme, no una familia— pesando sólo `0,05` y la de cualquier otra casa entera: repetir casa trae sangre repetida);
el otro, el **árbol genealógico** (coeficiente de Wright: primos hermanos `0,0625`, tío y sobrina, primos dobles o medio hermanos `0,125`, hermanos `0,25`). La poda de fallecidos conserva siempre los antepasados dinásticos de todo el que vive, así que el árbol nunca pierde a quien hace falta. Resta `60·F` a la salud al nacer, multiplica `(1 + 3F)` la mortalidad del primer año y agrava la dolencia hereditaria de la Casa (hemofilia, melancolía o degeneración).
La v5 lo hace **visible y jugable**:
- **La endogamia** (media de `F` de los vivos de la dinastía a cuatro pasos padre–hijo del soberano: hijos, hermanos, sobrinos, tíos, primos; los descendientes lejanos, que a mediados del siglo XX son cientos, no cuentan) tiene una tarjeta propia *La sangre de la Casa*: nivel («sangre bien mezclada», «parentescos moderados», «muy repetida», «agotada»), enfermos y portadores, la persona con más sangre repetida y cuántos tienen **la mandíbula de la Casa**.
  Ese rasgo hereditario (−8 carisma, −4 salud; la prensa se ríe) aparece cuando `F ≥ 0,0625` con probabilidad `min(0,8; 5F)` (0,31 con primos hermanos, 0,63 con `F = 0,125`) y se hereda de un progenitor portador con probabilidad 0,22 (0,08 si los padres no son parientes: la sangre nueva lo diluye en una o dos generaciones). Las personas con `F ≥ 3 %` llevan una etiqueta *Consanguinidad X %*.
- **Casar con parientes.** Cada candidato del mercado muestra su *informe médico* (sano, portadora, melancolía en la familia…) cuando la Casa lo sabe: tras una **junta médica** (una audiencia y 0,4 de caja, una sola vez y sólo hasta 1949) o desde 1950; antes sólo hay rumores. Si el parentesco es ≥ 0,06 hay que pedir **dispensa a Roma** (0,12 de caja y `A +1`; no hace falta en un reino protestante ni, con régimen ≥ 3, desde 1960)
  y aparece el chip *Hijos: salud −X · mortalidad infantil +Y %*. El suceso *Una boda entre primos* (el soberano, el heredero o un hijo del rey tienen un pariente soltero de verdad según el árbol —primos hermanos, tío y sobrina…— con menos de doce años de diferencia) ofrece dar la dispensa, prohibirlo (durante quince años el mercado evita a los parientes cercanos en tres de cada cuatro candidatos) o pedir antes un informe (un 55 % favorable).
- **El heredero que sangra** (hemofilia, menor de 20 años): rodearlo de médicos (la mortalidad de la hemofilia baja al 45 %), criarlo como a los demás (azar: un 10 % de morir) o encargar novenas. **La sangre cansada** salta cuando la endogamia pasa de 4,5 % (3 % con degeneración) y ofrece sangre nueva, una junta médica o seguir como hasta ahora.
- **Cuando al rey lo vence la razón.** La melancolía grave abre ahora una **regencia por incapacidad** (uno o dos años con audiencias de menos; de dos a cuatro si, con régimen ≥ 1, se pide a las Cortes que declaren la incapacidad) y gobierna en nombre del rey el consorte, el heredero o el pariente mayor (nunca el pretendiente). Al terminar, el rey **recobra la razón** (la dolencia vuelve a ser sólo un riesgo en la sangre) y el logro *El rey que recobró la razón* lo recuerda.
- Seis logros (familia *Sucesión*): *La pragmática* (reformar la ley sin guerra civil), *Pretendiente vencido*, *Un convenio a tiempo*, *El abrazo de las dos ramas*, *El rey que recobró la razón* y *Sangre nueva* (reinar cien años seguidos sin nadie en el círculo del trono —los vivos a cuatro pasos del soberano— nacido de primos o de parientes más cercanos, `F < 0,0625`; el contador es `E.f.limpios`).

### 1.19 Bodas dentro de la Casa
Las bodas entre parientes eran el pan de cada día de las dinastías europeas (Victoria y Alberto, Isabel II y su primo, Felipe IV y su sobrina). La v5e deja que el jugador las elija. No hay sistema nuevo: `F.vinculo` (cómo se llaman dos parientes), `S.Sangre.candidatosCasa` y `S.Sangre.bodaFamilia`, un hueco en `AC.mercadoDe`, dos sucesos en `data/sucesion.js` y tres logros.
- **Los parientes casaderos.** Al buscar cónyuge para cualquiera de la familia, el mercado enseña —además de la rama del pretendiente, si lo hay, y de los tres candidatos del reino y del extranjero— hasta **tres parientes de la propia Casa**: vivos, solteros o viudos, con sangre propia y no naturales, con un parentesco por el árbol entre `0,015` (primos segundos) y `0,13` (tío y sobrina),
  de edad parecida (hasta 14 años de diferencia; 26 si el novio es el soberano) y nunca padres, hijos, hermanos ni medio hermanos. Salen primero los dos más cercanos (primos hermanos, tío y sobrina) y luego los más lejanos, siempre los de edad más parecida. Cada ficha dice qué es para el novio —*prima hermana*, *sobrina*, *tía segunda*…— y de quién es hijo
  (`F.vinculo` busca el antepasado común más cercano y cuenta los pasos hasta él: `(2,2)` primos hermanos, `(1,2)` tío y sobrina, `(2,3)` tío o sobrino segundo, `(3,3)` primos segundos).
- **Qué traen.** No traen aliados (alianza 0: no sube la relación con ninguna casa) y su dote es modesta, `0,3` (un tercio de una extranjera media: se reúnen los patrimonios de las dos ramas). A cambio **se sabe todo de ellos**: el informe médico aparece siempre («En familia se sabe: portadora del mal»), sin junta médica ni espera hasta 1950, y no hay problema de religión.
  Con parentesco ≥ 0,06 hay dispensa de Roma y los hijos pagan la sangre repetida, como con cualquier otro pariente (`Hijos: salud −X · mortalidad infantil +Y %`).
- **Qué cambia.** La boda da `S +1, L +1, B −1` (la Casa cierra filas; la Bolsa echa de menos un tratado), `P −1` desde 1914 y `P −2` desde 1950 (la prensa murmura), y baja 5 puntos el apoyo de un pretendiente que aún no se ha alzado. `E.f.bodasFam` cuenta las bodas dentro de la Casa, `E.f.famMax` guarda el mayor parentesco y la tarjeta de la sangre las enseña.
  Las bodas automáticas de los hijos no cambian: siguen buscando fuera. Quien elige casar en familia es el jugador (o el suceso de turno).
- **Dos sucesos.** *Una propuesta de la propia familia* (`fam_propuesta`): el padre de un pariente casadero ofrece a su hijo o a su hija para el heredero o para un hijo del rey; se puede **aceptar**, **agradecer y buscar fuera** (un 30 % de las veces la familia se da por ofendida: `L −1, S −1`) o **aceptar tras un informe** de los médicos (0,15 de caja y un 55 % de que sea favorable).
  *El rey viudo y la sucesión* (`fam_viudo`): el soberano soltero o viudo, de menos de 53 años, con menos de dos hijos vivos y una prima o una sobrina casadera puede **casarse con ella**, **pedir una princesa extranjera** o **seguir viudo**.
- Tres logros (familia *Sucesión*): *Entre primos* (una boda dentro de la Casa con parentesco ≥ 0,0625), *Todo queda en familia* (cuatro bodas dentro de la Casa en una partida) y *Tío y sobrina* (casar al soberano con su sobrina).

### 1.20 Ramas hermanas
Cuando una dinastía cae o nace un reino nuevo, las potencias buscan a un príncipe de fuera. La v5f deja que la Corte ofrezca a un infante: será rey en otra corte y la Casa tendrá una **rama hermana** (los Borbones de Nápoles, los Coburgo de Bélgica o de Portugal). Un sistema pequeño sin DOM, `js/sistemas/rama.js` (`S.Rama`), con ganchos en `familia`, `casas` y `guerra`, cuatro sucesos en `data/sucesion.js` y tres logros.
- **La oferta (*Se busca rey*, `rama_trono`).** `S.Rama.anio` la lanza cuando nace una casa del Almanaque (`D.NUEVAS`) o cae una casa extranjera (en ese caso sólo la mitad de las veces —`P_VACANTE = 0,5`—, hasta 1935 y nunca si la que cae es una rama nuestra: su reino sigue siendo monarquía y busca una casa nueva con el mismo nombre de reino). Hace falta un cadete que la Casa pueda ceder: varón de 16 a 50 años con al menos 0,4 de sangre propia, que no sea el rey ni el heredero (el segundo de la línea sí puede irse, y el suceso avisa de que la Casa queda más expuesta), ni el regente, el pretendiente o el príncipe que manda las tropas, ni natural, claustro, emérito o renunciante.
  Se ofrece al mayor de los que sobran (`S.Rama.elegible`, que se vuelve a comprobar al presentar la oferta y al aceptarla: si entretanto el infante ha pasado a ser heredero o regente, la oferta se retira). Si ese día no hay infante (o la Casa no puede atender la oferta), la oportunidad **espera ocho años** (`E.f.ramaPend`, `RA.PENDIENTE`) a que lo haya: la prueba de la v5f midió que sólo en uno de cada cuatro años hay un cadete disponible. Como mucho hay **dos ramas a la vez**, una oferta cada **doce años** y nunca dos tronos del mismo reino. Cuánto dura ese trono se decide al ofrecerlo (el año de la caída queda oculto) y se ve a medias: «los observadores creen que el trono es firme» o «inestable» (si caerá en menos de 40 años).
- **Aceptar o no.** Aceptar cuesta 0,4 de caja (el séquito), da `pt +3, L +1`, y el infante, si llega soltero, parte casado con la mejor candidata del mercado de bodas (su dote se queda en aquella corte: no entra en la caja de la Casa). Rechazar no cuesta nada. La casa extranjera pasa a llamarse como la nuestra («Casa de Valmoré» → «Casa de Valcruz»), su relación sube a 75 y se firma un **pacto de familia**.
- **El pacto de familia.** Es un pacto de defensa que no caduca, no se puede romper, no cuesta nada y ocupa uno de los dos puestos de pacto (`G.MAX_PACTOS`: con dos ramas, ya no caben pactos corrientes). En la guerra la rama acude como cualquier aliado (+4 en el frente, `G.ALIADO_EDGE`) y, si es ella quien llama, se puede negar la ayuda a cambio de `pt −3, L −2` y 25 puntos de relación: el pacto sigue. Los reinos de las ramas no salen como rivales, ni como candidatos a otro pacto, ni como novias del mercado.
- **Fuera de la línea.** Quien reina en otra corte (el infante y los suyos, nacidos o casados allí: `p.rama`) no hereda mientras la rama reine: `F.linea`, `F.enumera`, `F.parientesVivos`, los tíos regentes, el mercado de bodas, las bodas de familia, la lista civil, los príncipes de la guerra y los infantes de la nobleza los saltan. La tarjeta **Ramas de la Casa** (Casa → Familia) enseña al rey de cada rama, desde cuándo reina, cuántos de la Casa viven allí y, si no hay heredero por ley, quién heredaría la Corona. El Almanaque la lista como «Rama de la Casa de X» con su escudo.
- **Los apuros (`rama_apuros`).** La víspera de la caída del trono de la rama llega una petición de ayuda (una sola vez): **dinero** (0,6 de caja, un 80 % de salvarla), **tropas** (`S −2, pt +1`, 0,1 de tesoro, un 92 %) o **dejarlos** (`L −1, pt −1`). Salvar el trono lo prolonga (la mitad de las veces para siempre; si no, de 20 a 60 años más).
- **La caída (`rama_cae`).** Si el trono de la rama cae (revolución, golpe o la extinción de su línea) los suyos vuelven a la Corte, se retira el pacto y cuentan otra vez en la línea de sucesión (la Corte decide cómo recibirlos: con honores o discretamente en una finca). Si muere el rey de la rama, le sucede un hijo (varones primero) o un pariente suyo que viva allí; si no queda nadie, la rama se extingue.
- **La Corona pasa a la rama (`rama_hereda`).** Si la línea principal se acaba (no hay heredero según la ley de sucesión), `F.sucede` consulta a `S.Rama.heredero` antes de abrir una sucesión disputada entre parientes lejanos o de elegir una dinastía nueva; elige, entre los de las ramas vigentes, a quien no reina allí, los varones primero (las mujeres también, salvo en la ley sálica), la rama más antigua y el mayor; recibe la Corona. Si el heredero era el propio rey de la rama, su reino se funde con el nuestro (la casa pasa a `fusion`, se retira el pacto y los suyos vienen con él). El golpe: `L −2, P −3, A −1` y «Un rey criado en el extranjero» (`P −1,5, L −0,5` cuatro años).
- Tres logros (familia *Sucesión*): *Una rama en otro trono*, *Dos coronas, una familia* (dos ramas reinando a la vez) y *La rama que salvó la Corona* (la Corona pasa a una rama cuando se extingue la línea principal). Contadores: `E.f.ramas`, `E.f.ramasMax`, `E.f.ramasCaidas`, `E.f.ramaSalvada`, `E.f.ramaHereda`.

### 1.21 Bodas entre ramas
Con una rama hermana en pie, los primos de las dos cortes se pueden casar entre sí (los Borbones de Madrid y los de Nápoles, los Coburgo de medio continente). La v5g lo añade a lo que ya hay —`S.Rama` (v5f) y las bodas dentro de la Casa (v5e)— sin sistema nuevo: cinco funciones en `js/sistemas/rama.js`, un hueco en `AC.mercadoDe`, un gancho en `S.Sangre.bodaFamilia`, un suceso y un logro.
- **Los candidatos.** Al buscar cónyuge, además de los parientes de la propia Casa, el mercado enseña hasta **dos de las ramas** (`RA.novios`): vivos, solteros o viudos, con sangre propia y no naturales, de edad parecida (14 años de diferencia; 26 si el novio es el soberano), nunca padres, hijos ni hermanos, y con un parentesco por el árbol de hasta `0,13` (tío y sobrina).
  A diferencia de los parientes de aquí **no hay mínimo de parentesco**: ser de la rama ya es ser de la familia, por lejano que sea el primo. Son candidatos «de la Casa» (`intra`), con su informe médico («En familia se sabe»), su dispensa de Roma con parentesco ≥ 0,06 y el aviso de los hijos, y una dote de `0,3` (`RA.DOTE`).
  Los parientes que viven en otra corte siguen sin salir en `candidatosCasa` (ni en los sucesos del rey viudo y de la propuesta de familia), y a quien vive allí no se le casa desde aquí: se casa con quien venga.
- **Quién se muda.** Una boda así deja a uno de los dos en la corte del otro (`RA.sentido`): **las princesas siguen al marido** (`'trae'` si el novio es de aquí y ella viene a palacio; `'va'` si la princesa de aquí se va a la corte de la rama y deja la línea de sucesión mientras la rama reine), salvo que **no puedan irse** (`RA.atada`: la soberana, la heredera, la regente, la pretendienta, la emérita, el príncipe que manda las tropas y cualquiera con hijos vivos), en cuyo caso viene el príncipe de la rama. Y **no se trae al rey de la rama ni a su sucesor** (`RA.puedeIr`, con `RA.sucesor` factorizado de `RA.relevo`: la rama se quedaría sin trono) ni a quien deja hijos atrás: si el que no puede venir es ella (o él) y el de aquí es libre, es el de aquí quien se va con la heredera de la rama.
  El traslado es sólo la marca `p.rama`: quien se va pasa a ser «de la rama» (fuera de la línea, sus hijos nacen allí) y quien viene la pierde. Si la rama cae, los de aquí que se fueron vuelven con los suyos (`RA.cae` ya lo hacía con todos los marcados).
- **Qué cambia.** `RA.boda` sube la relación con la rama `+10` (`REL_BODA`) y sus lazos `+1`, renueva la alianza del año, `S +1, L +1` y `pt +1`; con parentesco ≥ 0,06 la Plaza murmura (`P −1` desde 1914, `P −2` desde 1950). No hay `B −1` (la Casa no cierra filas: se abre a la rama) y la crónica y la Gaceta cuentan quién se muda. La boda cuenta también como boda dentro de la Casa (`E.f.bodasFam`, `famMax`, *Entre primos*, *Tío y sobrina*), más `E.f.bodasRama`, `E.f.ramaBoda` y `r.bodas` (la tarjeta de ramas las enseña).
  Se vuelve a comprobar al concertarla (`RA.vigente`: si entretanto la rama cayó, ella se casó o él pasó a ser el sucesor de la rama, la boda ya no está disponible).
- **El suceso.** *La rama propone una boda* (`rama_propuesta`, forzado): con una rama viva, cada año hay un 7 % de que su rey ofrezca a un hijo o a una hija suyos para alguien de la familia inmediata (soberano, heredero o hijo del soberano) a un parentesco inferior a 0,1, con ocho años de enfriamiento. Se puede **aceptar** (`L +1`, más lo de la boda) o **declinar** (`pt +1`, y un 30 % de que la rama lo tome a mal: `L −1`).
  Como los demás sucesos con contexto, si entre que se encola y se presenta cambia el estado (cae la rama, la pareja deja de ser posible), se descarta sin más.
- **Los títulos.** Quien reina en una rama es *rey* (o *reina*) en las fichas y los textos, y su esposa, *reina* (antes salían como «príncipe X»); al caer la rama vuelven a ser príncipes.
- Un logro (familia *Sucesión*): *Dos coronas, un anillo* (casar a uno de la Casa con alguien de una rama hermana). Son ahora **sesenta y uno**.

## 2. Estructura técnica (mismo planteamiento que Curul)

```
casa-real/
├── index.html · manifest.webmanifest · sw.js · iconos PNG
├── css/casa.css
├── data/        epocas · nombres · escenarios · mundo · parlamento · pruebas · acciones{,_parlamento,_empresa} · planes · guerra · corte · consejo · nobleza · heraldica · sucesion · logros · eventos_{nucleo,estado,casa,politica,parlamento,exilio,empresa,reinado2}
├── js/core/     util
├── js/sistemas/ estado · familia · casas · socios · reino · patrimonio · regimen · parlamento · eventos · corte · crisis · exilio · empresa · plan · guerra · consejo · nobleza · heraldica · sucesion · sangre · rama · cronica · gaceta · guardado · logros · acciones · tiempo
├── js/ui/       ui · heraldica · graficos (incluye el hemiciclo)
├── js/pantallas/ entrada · despacho · casa · reino · hojas · parlamento · empresa · plan · guerra · corte · consejo · nobleza · armas · sucesion · memoria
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
   **Parlamento** (urnas, encargos de gobierno, relevo del presidente) → **Plan** (balance y nueva Junta) → **Guerra** (un año de campaña o la llamada de un pacto) →
   **Corte** (lealtades, retiros, un suceso como mucho) → **logros** → pruebas fijas e hitos con fecha → crisis si procede → eventos del año → Gaceta.
   Los cuatro sistemas nuevos van envueltos en `T.seguro`: si uno falla, el año se cierra igual y el fallo queda en `S.Tiempo.errores` (los bots lo cuentan).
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
| sabio · histórica | 48 | 41 (85 %) | 48 | 28 reinante · 13 restaurada · 7 pretendiente |
| aleatorio · histórica | 1536 | 840 (55 %) | 1432 (93 %) | 592 pretendiente · 823 restaurada · 17 reinante · 58 olvido · 44 extinta · 2 ruina |
| pasivo · histórica | 24 | 1 | 3 | 20 olvido · 2 pretendiente · 1 extinta · 1 restaurada (casi todas caen antes de 1900 y no hacen nada por volver) |
| sabio · sangrienta | 24 | 13 (54 %) | 24 | 5 reinante · 8 restaurada · 11 pretendiente |
| sabio · cortesana | 12 | 12 (100 %) | 12 | 10 reinante · 2 restaurada |

«Reinan en 2026» suma `reinante` y `restaurada`. Con el bot sabio, 23 de 48 partidas históricas pasan por alguna caída (la primera, casi siempre en 1820–1848 o en 1867–1891),
y el régimen acaba siendo parlamentario o ceremonial: las reformas llegan, de media, en 1838, 1869, 1905 y 1962 (la última en 42 de las 48 partidas). Las filas de las dificultades sangrienta y cortesana y la del pasivo son de la v4. El ruido entre dos tandas de 24 partidas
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

**Lo que se midió en la v4.** Todas las tandas con la misma semilla inicial (1) para poder compararlas.
- *Contra la versión anterior* (misma tanda de 1536 partidas del bot aleatorio, histórica): 742 reinan en 2026 (48,3 %) antes y 783 (51,0 %) ahora; puntos medios 932 → 962; cotización final 81 → 82.
  La Corona sigue cayendo igual de pronto (la primera caída, casi siempre en 1820–1830) y hay algo más de restauraciones. A cambio, el bot aleatorio, que no cuida la memoria de la Casa, deja que se la olvide
  el doble de veces (52 exilios acaban en «olvido» frente a 25); con el bot sabio no ocurre ni una vez en 48 partidas.
- *El Plan de la Corona.* El bot sabio resolvió 1572 planes en 48 partidas (unos 33 por partida: uno cada cinco o seis años) y cumplió el 84 %. Entre los que más se adoptan, los más duros son «Modernizar» (58 %), «Paz» (69 %) y «Prestigio» (75 %);
  los más fáciles, «Imagen» (93 %) y «Fomento» (88 %). Con `NOPLAN=1` el bot ignora la Junta y se mide el efecto de las tareas por separado.
- *Guerra y diplomacia.* La guerra ya no se juega a una tirada sino a una campaña con frente, desgaste y paz negociada: con las mismas decisiones la derrota baja de 0,39–0,45 a 0,25–0,34 (`WARCAL=1` compara las dos reglas),
  y el sabio acumula una mediana de 7 victorias y 2 derrotas por partida, y su racha de paz más larga tiene una mediana de 76 años. Los pactos de defensa con otras casas se miden con `NOPACTO=1` (el bot deja de pedirlos).
- *La Corte* es casi neutral en el equilibrio: con 1536 partidas aleatorias, apagando sus efectos y sus sucesos reinan 731 (47,6 %), y encendida 763 (49,7 %). Sirve sobre todo para dar caras y conflictos a los socios.
- *Más sucesos, menos repetición.* Hay 108 sucesos de reinado. Con la fatiga (`S.Eventos.FAT = 0,4`, `S.Eventos.NOVEDAD = 1,3`) los más repetidos salen unas 5–7 veces por partida (el tutor 7,5; la propuesta de matrimonio 5,8; la boda plebeya 5,8;
  el hijo rebelde 5,6; el príncipe 5,4) frente a unas diez antes, y cada partida ve en torno a 63 sucesos distintos de los 132 posibles. Los sucesos raros (el parlamentarismo, el fraude electoral, el cambio de dinastía…) siguen siendo raros a propósito.
- *Logros.* Con el bot aleatorio se desbloquean 8,2 de 36 por partida y con el sabio 18,0. Los primeros de cada familia los gana casi todo el mundo (el 98 % de las partidas del sabio ganan «Palabra cumplida») y los últimos casi nadie
  (con el aleatorio, «Casa llena», «Casa de veteranos», «Una gran fortuna», «Dos escudos» y «Planificación quinquenal» no salen ni en una de cada cien partidas); «Una Corona que aún pesa» (llegar a 2026 sin ser ceremonial) sale en el 2 % de las partidas aleatorias.
  Las magnitudes que miden los logros se pueden ver con `LGSTAT=1`.
- *Robustez.* Los pasos secundarios del cierre de año (Plan, Guerra, Corte, Logros) van envueltos en `T.seguro`: si uno falla se anota en `T.errores` y el año sigue, así que ninguna partida se queda atascada.
  `tools/simular.js` imprime «FALLOS SILENCIOSOS» si ocurre alguno (ninguno en las tandas de arriba). Doce partidas guardadas con la versión anterior se abren y se juegan hasta el final con el código nuevo,
  y tres partidas completas jugadas en un navegador (390 px de ancho) no dejaron un solo error en la consola.

**Lo que se midió en la v5.** Todas las tandas con la misma semilla inicial (1).
- *El Consejo.* La primera versión inflaba la supervivencia: con el bot sabio (48 partidas, histórica) reinaban en 2026 45 (94 %) frente a las 41 (85 %) de antes. El culpable era el propio bot, que presidía el Consejo cada año y elegía siempre las propuestas «de emergencia»:
  sin presidirlo (`NOCONSBOT=1`) eran 37 (77 %) y con los efectos de los ministros apagados, 44 (92 %). Se enfrió la audiencia (dos años entre una y otra) y se endureció el reparto de las propuestas (`PROP_OK = 0,85`, `PROP_KO = 1,15`).
  Con el bot aleatorio, que no cuida el Consejo, reinan 813 de 1536 (52,9 %) con él y 810 (52,7 %) sin él: es neutral para quien juega sin criterio y premia a quien lo gobierna bien.
- *La Nobleza y la Heráldica.* Con las dos encendidas el bot sabio se queda donde estaba: 78 de 96 (81 %) reinan en 2026, y 41 de 48 (85 %) con los efectos de la nobleza apagados (la diferencia está dentro del ruido de ±8 puntos). El bot no usa las audiencias de heráldica (son expresión, no palanca).
- *La sucesión y la sangre.* Con el bot sabio, 43 de 48 partidas históricas (el 90 %) reinan en 2026 (25 sin una sola caída y 18 tras restaurarse; los otros 5 acaban de pretendientes) y la Casa sigue viva en las 48. Con el aleatorio, 816 de 1536 (53,1 %) frente a 821 (53,5 %) con la versión anterior:
  la cuestión sucesoria no cambia el equilibrio, porque ningún bot reforma la ley de sucesión a propósito y las guerras civiles por la corona son rarísimas (`sucGuerras`: mediana 0, máximo 1 con el aleatorio; ninguna con el sabio). Los sucesos nuevos son raros a propósito:
  en 1536 partidas aleatorias salen el agravio del príncipe apartado en 107, *Una boda entre primos* en 76, *Una hija y ningún varón* en 56, *La sangre cansada* en 41, la melancolía del rey en 31 y *El heredero sangra* en 18 (con el sabio, *Una boda entre primos* sale en 7 de 48 partidas).
  Las medidas de la sangre son el máximo de cada partida: la endogamia del círculo del trono (los vivos a cuatro pasos del soberano) tiene una mediana de 0,4 % con el aleatorio (el 90 % de las partidas no pasa del 3,8 %) y de 2,5 % (el 90 % no pasa del 5,0 %) con el sabio;
  los portadores de la mandíbula a la vez tienen una mediana de 0 con el aleatorio (el 90 % no pasa de 2) y de 3 con el sabio (el 90 % no pasa de 10), casi todos hijos de parientes cercanos (con `F` ≥ 6,25 %).
  «Sangre nueva» (un siglo de sangre limpia) lo gana el 19 % de las partidas del sabio y en torno al 10 % de las del aleatorio (la racha más larga de sangre limpia tiene una mediana de 65 años con el sabio y de 44 con el aleatorio).
- *Las bodas dentro de la Casa.* Es neutral para el equilibrio y no sirve de atajo. El bot sabio (48 partidas históricas) elige por alianza y dote y penaliza el parentesco, así que casi nunca se casa en familia (mediana de 2 bodas por partida, aunque entre sus candidatos hay parientes de la Casa en más de la mitad de los mercados) y reinan en 2026 44 de 48 (92 %) frente a 43 (90 %) antes de la novedad;
  con el aleatorio, 808 de 1536 (52,6 %) frente a 816 (53,1 %). Para comprobar que no es una trampa se forzó la política del bot con `INTRA` (`tools/simular.js`): con `INTRA=4` (una de cada cuatro bodas con un pariente sano y lejano; mediana de 23 bodas de familia por partida) reinan 42 de 48 (88 %), con la endogamia del círculo del trono en una mediana de 2,3 % (el 90 % no pasa del 4,0 %)
  y cuatro portadores de la mandíbula a la vez (el 90 % no pasa de 9); con `INTRA=1` (siempre el pariente más cercano que haya; mediana de 91 bodas de familia) reinan 39 de 48 (81 %), la endogamia sube a una mediana de 5,0 % (el 90 % no pasa de 7,2 %), hay ocho portadores de la mandíbula a la vez (máximo 47),
  la mediana de personas vivas con sangre repetida (`F` ≥ 6 %) pasa de 5 a 21 y ninguna partida gana «Sangre nueva». Casarse en familia no ayuda a sobrevivir: sólo cambia lo que se paga (la sangre en lugar del aliado y de la dote), y quien lo hace siempre acaba peor.
  Los sucesos nuevos son raros a propósito: *Una propuesta de la propia familia* sale en 80 de 1536 partidas aleatorias y *El rey viudo y la sucesión* en 45 (con el sabio, la propuesta sale en 12 de 48 partidas y el rey viudo, en ninguna). Los tres logros nuevos los gana el sabio así: *Entre primos* el 40 % de las partidas, *Todo queda en familia* el 6 % y *Tío y sobrina* ninguna (sólo se consigue con el rey viudo); con las políticas forzadas, *Entre primos* y *Todo queda en familia* los gana el 88–90 %.
- *Un error de calibración, corregido antes de publicar.* La primera versión del parentesco sumaba la «sangre local» como si toda la nobleza del reino fuera una sola familia: cualquier boda con un noble del país daba hijos «muy cercanos» y media dinastía acababa con la mandíbula
  (en la tanda de prueba, la partida mediana llegó a tener 93 portadores a la vez entre todos los descendientes vivos, y una endogamia del 3,2 %). Ahora la sangre local pesa 0,05, la consanguinidad toma también el árbol genealógico (Wright), la mandíbula heredada se diluye sin parientes de por medio y la endogamia se mide en el círculo cercano del soberano.
  `SANGREDBG=<semilla>` en el simulador imprime cada veinte años la distribución de `F` en una partida.
- *Robustez.* Doce partidas guardadas con la versión anterior (y otras doce con la v3) se abren y se juegan hasta el final con el código nuevo; el barrido de textos (`tools/textos.js`) sólo encuentra los avisos conocidos del arnés de pruebas
  y cuatro partidas jugadas al azar en un navegador de 390 px (setenta años cada una) no dejan un solo error en la consola.

**Lo que se midió en la v5f.** Todas las tandas con la misma semilla inicial (1), salvo la segunda del bot sabio (1001).
- *Las ramas hermanas son neutrales para el equilibrio.* Con el bot aleatorio reinan en 2026 840 de 1536 partidas (54,7 %) frente a 808 (52,6 %) con la v5e: la diferencia, de dos puntos, es del tamaño del ruido de una tanda de 1536 (±1,3 puntos cada una) y la Casa sigue viva en las mismas 1432.
  Las extinciones bajan de 47 a 44 porque, cuando la línea principal se acaba y hay un infante reinando en otra corte, la Corona (o, en el exilio, la jefatura de la Casa) pasa a su rama: ocurre en 16 de las 1536 partidas (el 1 %). Con el sabio (48 partidas históricas) reinan 41 (85 %) frente a 44 (92 %) con la v5e; en una segunda tanda de 48 con otras semillas, 44 de 48 (92 %) frente a 44 de 47 (94 %; falta la partida del fallo de más abajo)
  y 41 de 47 (87 %) con las ramas apagadas (`NORAMA=1`). En las dos tandas juntas reinan 85 de 96 (89 %) con las ramas y 88 de 95 (93 %) con la v5e, dentro del ruido (unos ±6 puntos); la Casa sigue viva en todas y no hay fallos silenciosos.
  Lo que sí cambia es el camino: con las ramas pasan por alguna caída 33 de las 96 partidas del sabio (34 %), frente a 46 de 95 (48 %) con la v5e y 20 de 47 (43 %) con las ramas apagadas, y hay menos restauraciones sencillamente porque hay menos caídas
  (22 de 33 caídas acaban en restauración, frente a 39 de 46). La explicación probable, que no se midió por separado, es que cualquier pacto, también el de familia, enfría a los vecinos (`G.provocar`: las provocaciones de los vecinos se multiplican por 0,55) y suma un aliado en el frente (+4):
  quien tiene un trono de la familia vigilando la frontera lo nota. Como el resultado que importa (reinar en 2026) no cambia, se deja así.
- *Una oferta escasa, corregida antes de publicar.* La primera versión sólo fundaba una rama en el 27 % de las partidas del sabio (13 de 48): en siete de cada diez oportunidades no había a quién ofrecer la corona, porque casi siempre los únicos varones adultos con sangre de la Casa eran el rey y el heredero
  (con la regla primera sobraba un cadete en uno de cada cuatro años de reinado; con la actual, en uno de cada tres). Ahora sólo se queda en casa el heredero (antes, los dos primeros de la línea), el infante puede tener de 16 a 50 años (antes, de 17 a 46), una oportunidad espera hasta ocho años a que haya uno disponible
  y la probabilidad de que una casa que cae deje un trono vacante pasó de 0,3 a 0,5; el suceso avisa cuando el candidato es el segundo de la línea. A más de la mitad de las partidas del sabio les llega una oferta y la rama se funda en el 29 % (14 de 48; dos a la vez, en el 6 %), y con el aleatorio en el 12 % (dos a la vez, en el 1 %).
- *Los sucesos nuevos son raros a propósito.* *La rama pide ayuda* (la víspera de la caída) sale en 4 de las 48 partidas del sabio y en 16 de las 1536 del aleatorio, *Una rama sin trono* en 1 y en 4, y *La rama hereda la Corona* en ninguna del sabio y en 16 del aleatorio.
  Con el sabio, *Una rama en otro trono* la gana el 29 % de las partidas, *Dos coronas, una familia* el 6 % y *La rama que salvó la Corona* ninguna (con el aleatorio, el 12 %, el 1 % y el 1 %); el sabio llega a 22,8 logros de 60 por partida y el aleatorio a 11,2.
- *Una esquina del exilio, corregida antes de publicar.* Si la línea principal se extinguía durante el exilio y había una rama viva, la partida acababa «extinta» como si la rama no existiera. `F.sucede` consulta ahora a `S.Rama.heredero` también en el exilio (donde no hay trono que heredar: sólo pasa la jefatura de la Casa y se anota en la crónica)
  y `tools/simular.js` imprime «extintas con una rama viva» si todavía ocurre (ninguna en las tandas de arriba). Tampoco se ofrece ya la corona a un infante que es regente, pretendiente o príncipe al mando de las tropas, ni se deja educar, casar o apartar a quien vive en otra corte.
- *Un fallo latente, encontrado y corregido antes de publicar.* En la segunda tanda del sabio (semillas 1001 en adelante) una partida de la v5e, la semilla 1039, se cayó con un error en el texto de *Una casa ofrece su amistad*: el suceso se encola cuando hay una casa candidata a un pacto
  y puede perderla (otra firma, cae o se enfría) antes de verse. No es de las ramas —estaba en versiones anteriores (también cae la v5f con las ramas apagadas) y sólo sale en una de cada cincuenta partidas de quien firma pactos—, pero se arregló en dos sitios: el texto ya no da por hecha la candidata (sin ella, el suceso no tiene opciones y no se muestra)
  y `EV.siguiente` descarta, y anota en `T.errores`, cualquier suceso cuya presentación falle, en lugar de romper el cierre del año (con `tools/simular.js`, los fallos así salen como «FALLOS SILENCIOSOS»). La misma semilla, con el arreglo en la v5e, se juega hasta el final (acaba reinando).
- *Robustez.* Las pruebas de `S.Rama` (fundar, rechazar, pacto, línea de sucesión, caída, herencia, jefatura en el exilio, oportunidades que esperan, guardado y carga) pasan; veinticuatro partidas guardadas con versiones anteriores (dos tandas de doce) se abren y se juegan hasta el final con el código nuevo,
  el barrido de textos (`tools/textos.js`) sólo encuentra los avisos conocidos del arnés de pruebas y los recorridos de la interfaz en un navegador de 390 px (la oferta y su resultado, la tarjeta *Ramas de la Casa*, la ficha del infante, el Almanaque, los tres sucesos y la ayuda), más cuatro partidas jugadas al azar (de 27 a 70 años), no dejan un solo error en la consola.

Fortuna a 2026 (patrimonio neto sobre el ingreso base del Estado): mediana ≈ 4,5 con el bot aleatorio y ≈ 5 con el sabio; casi nunca más de 9.
Parámetros que se pueden ajustar al vuelo con `SET=` en `tools/simular.js`: `S.Socios.K_BRECHA` (3,5), `S.Crisis.HZ` (`c0:80, k:.25, ahead:.05`),
`S.Exilio.K_REST` (0,05), `S.Exilio.AYUDA` (0,55), `S.Patri.TECHO` (4), `S.Patri.DRAG` (0,08) y `S.Patri.CERCA` (1/8).
