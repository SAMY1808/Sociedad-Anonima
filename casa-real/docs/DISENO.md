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
(que te pedirá renunciar a casi todo). Sólo se acaba la partida con la **extinción** de la sangre o la ruina total.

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

## 2. Estructura técnica (mismo planteamiento que Curul)

```
casa-real/
├── index.html · manifest.webmanifest · sw.js · iconos PNG
├── css/casa.css
├── data/        epocas · nombres · escenarios · mundo · pruebas · acciones · eventos_{nucleo,estado,casa,politica,exilio}
├── js/core/     util
├── js/sistemas/ estado · familia · casas · socios · reino · patrimonio · regimen · eventos · crisis · exilio · cronica · gaceta · guardado · acciones · tiempo
├── js/ui/       ui · heraldica · graficos
├── js/pantallas/ entrada · despacho · casa · reino · hojas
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
   pruebas fijas → crisis si procede → eventos del año → Gaceta.
2. **Despacho**: resuelves asuntos y gastas **audiencias** (2–4 al año) en acciones.
3. **Cierre de ejercicio**: balance de Estado y Casa, socios hacia sus objetivos, presión, escándalo, cotización y series.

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
`aleatorio` elige al azar entre las opciones legales, `sabio` mira los presagios, mantiene a los socios y gestiona el patrimonio,
`pasivo` solo cierra años. Objetivo: que un jugador atento llegue a 2026 reinando casi siempre, que uno distraído caiga a menudo
pero la Casa sobreviva en el exilio, y que no hacer nada sea mortal.

| Bot · dificultad | Partidas | Reinan en 2026 | Casa viva en 2026 | Finales |
|---|---|---|---|---|
| sabio · histórica | 24 | 16 (67 %) | 24 | 9 reinante · 7 restaurada · 8 pretendiente |
| aleatorio · histórica | 48 | 19 (40 %) | 46 (96 %) | 27 pretendiente · 19 restaurada · 1 extinta · 1 olvido |
| pasivo · histórica | 24 | 0 | 0 | 24 olvido (todas caen antes de 1852 y no hacen nada por volver) |
| sabio · sangrienta | 12 | 7 (58 %) | 12 | 1 reinante · 6 restaurada · 5 pretendiente |
| sabio · cortesana | 12 | 11 (92 %) | 12 | 9 reinante · 2 restaurada · 1 pretendiente |

«Reinan en 2026» suma `reinante` y `restaurada`. Con el bot sabio, 15 de 24 partidas históricas pasan por alguna caída (la primera, casi siempre en
1820–1871 o en 1914–1939), y el régimen medio es ceremonial al final: las reformas llegan, de media, en 1831, 1861, 1915 y 1949.

Fortuna a 2026 (patrimonio neto sobre el ingreso base del Estado): mediana ≈ 4,5 con el bot aleatorio y ≈ 5 con el sabio; casi nunca más de 9.
Parámetros que se pueden ajustar al vuelo con `SET=` en `tools/simular.js`: `S.Socios.K_BRECHA` (3,5), `S.Crisis.HZ` (`c0:80, k:.25, ahead:.05`),
`S.Exilio.K_REST` (0,05), `S.Exilio.AYUDA` (0,55), `S.Patri.TECHO` (4), `S.Patri.DRAG` (0,08) y `S.Patri.CERCA` (1/8).
