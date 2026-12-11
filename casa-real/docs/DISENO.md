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
un escándalo esperando a ser descubierto.

### 1.5 Perder el trono no es perder la partida
La Casa puede **caer** (revolución, pronunciamiento, bancarrota, deposición) y seguir jugando en **exilio**: mantener la
memoria, el dinero y a los pretendientes hasta que una república se desangre y se abra una ventana de **restauración**
(que te pedirá renunciar a casi todo). Sólo se acaba la partida con la **extinción** de la sangre o la ruina total.

### 1.6 La familia es el activo (y el riesgo)
Cada persona de la Casa tiene edad, salud, rasgos y sangre. El **Almanaque** (las demás casas reinantes de Europa,
ficticias) es el mercado de matrimonios y también un contador de supervivencia: de ~26 casas en 1815 quedan ~6 en 2026.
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
├── index.html · manifest.webmanifest · sw.js
├── css/        base · layout · componentes · pantallas
├── data/       epocas · nombres · escenarios · mundo · pruebas · eventos_* · acciones
├── js/core/    util
├── js/sistemas/ estado · familia · casas · socios · reino · patrimonio · regimen · eventos · crisis · exilio · acciones · tiempo · gaceta · cronica · guardado
├── js/ui/      dom · iconos · heraldica · graficos · componentes
├── js/pantallas/ inicio · fundacion · despacho · corona · casa · reino · almanaque · libro · fin
├── js/app.js
├── tools/      headless.js · simular.js (bots) · prueba.js
└── docs/DISENO.md
```

- **Estado único serializable** (`E`), RNG con semilla (mulberry32) guardado en el estado: una partida es reproducible.
- Namespace `window.CASA` (`U` utilidades, `D` datos, `S` sistemas, `UI` interfaz).
- Los sistemas **no tocan el DOM**; `tools/headless.js` los carga en `vm` para calibrar con bots.
- Las cifras de dinero se escriben en «unidades de 1815» y se escalan por época al aplicarse.

## 3. Turno (un año)

1. **Inicio de año**: familia (edades, muertes, nacimientos, matrimonios, sucesión) → mundo (casas que caen, marcas) →
   pruebas fijas → crisis si procede → eventos del año → Gaceta.
2. **Despacho**: resuelves asuntos y gastas **audiencias** (2–4 al año) en acciones.
3. **Cierre de ejercicio**: balance de Estado y Casa, socios hacia sus objetivos, presión, escándalo, cotización y series.

## 4. Fórmulas clave (resumen)

- `objetivo(socio) = base + Σ términos` (política, régimen, rasgos del monarca, época, modificadores); `socio += 0.33·(objetivo − socio)`.
- `brecha = Σ importancia_i · max(0, req_i − socio_i)`; `importancia_i = req_i / Σ req`.
- `cotización = 100 − 1.5·brecha − 0.35·max(0, presión − 35) − 0.5·escándalo + 0.12·(prestigio − 50)`.
- Riesgo anual de crisis: `((55 − cotización)/55)·0.2 + (presión > 75 ? 0.12 : 0)` (escala con la dificultad).
- Prueba: `p = logística((fuerza − amenaza)/10)`, `amenaza = dificultad·(1 − mitigación[régimen]) + 0.25·(presión − 30)`.

## 5. Finales

`reinante` (llegar a hoy en el trono) · `restaurada` · `pretendiente` (la Casa vive sin corona) · `extinta` · `ruina`.
La nota combina supervivencia, poder conservado, patrimonio, popularidad, reformas a tiempo, casas hermanas caídas y el
**balance moral** (cada decisión lleva un peso: sobrevivir no es merecer).
