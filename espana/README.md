# SOCIEDAD ANÓNIMA · ESPAÑA — Dinastía y herencia (1800–2025)

Fundas una casa en el año que elijas entre **1800 y hoy** y la llevas de generación en generación hasta 2025:
casas a los tuyos, compras fincas y pisos, levantas empresas, atraviesas guerras, desamortizaciones y crisis… y,
sobre todo, **repartes herencias**. En España heredar no es un trámite: las legítimas del Código Civil, el derecho
foral de cada territorio, el Impuesto de Sucesiones —que depende de la comunidad autónoma—, el usufructo del
viudo o la viuda, los mayorazgos (hasta 1841) y los títulos nobiliarios deciden quién se queda con la casa y
cuánto dinero hay que sacar para pagar a los hermanos y a Hacienda. Ese es el corazón del juego.

Es un juego **independiente** del Sociedad Anónima de Colombia (`../index.html`): no copia su código ni sus reglas,
solo su espíritu y su estilo visual (marfil y latón).

**Jugar:** sirve la carpeta con cualquier servidor estático (por ejemplo `python3 -m http.server` desde la raíz del
repositorio) y abre `espana/index.html`; también funciona en GitHub Pages. Sin dependencias ni compilación.
Es una PWA (manifiesto, iconos y service worker): tras la primera carga funciona sin conexión y está preparada para instalarse.

> **Todo es ficción.** Los personajes, apellidos de casa, fincas, pazos, empresas y títulos nobiliarios son
> inventados. Las leyes, los impuestos y las cifras históricas están **estilizados con fines de juego**: reflejan la
> lógica de cada régimen, no son exactos ni constituyen asesoramiento jurídico ni fiscal.

## Qué hay en esta versión

- **Fundar la casa** en cualquier año de 1800 a 2025: época (18 etapas, de Carlos IV a «Pandemia y después»),
  origen (12: jornalero, labrador, artesano, comerciante, profesional liberal, funcionario o militar, hidalgo,
  industrial, banquero, indiano, casa noble titulada y emprendedor), lugar en **17 comunidades autónomas y 69 ciudades**,
  sexo, edad, estado civil y carácter (14 rasgos). Escudo de armas generado para cada apellido.
- **Un turno es un año.** Vida completa de cada persona: nacimientos, bodas, viudedades, estudios, oficios (21
  carreras), enfermedades, muertes por cada época (partos, epidemias, guerras), huérfanos y tutelas si el jefe es menor.
- **Decides con quién se casan los tuyos.** Para cada boda eliges el círculo donde buscar pareja (el tuyo, casar por
  arriba, la nobleza, de tu tierra, de fuera o por amor) entre cuatro candidatos por tanda, con su familia, dote,
  afinidad, carácter y oficio; si no te gusta ninguno, pides otra tanda. El jefe soltero recibe propuestas, al crear
  la casa puedes nombrar a tu cónyuge y elegir de qué familia viene, y un ajuste deja que los tuyos se casen solos.
  La afinidad influye en la fecundidad de la pareja.
- **Pones nombre a tus hijos.** Cada hijo del jefe abre un bautizo con sugerencias (el padre, los abuelos, los nombres
  de la época) o el nombre que escribas; se cambia después desde la ficha de la persona. Otro ajuste lo salta.
- **Patrimonio**: casas, pisos, solares, fincas, viñedos, dehesas, arte; mercado anual de bienes, hipotecas,
  deuda pública, bolsa y valores extranjeros, préstamos, inflación y ciclos (precio de la tierra, de los inmuebles y
  de la bolsa), y la **moneda de cada época**: reales, pesetas (desde 1868) y euros (desde 2002).
- **Negocios**: 27 sectores y 6 formas legales (empresario individual, sociedad colectiva, comanditaria,
  anónima, limitada —desde 1953— y cooperativa). Cada empresa tiene su **ficha de gestión**: gráficos de valor y
  rentabilidad, el desglose de lo que mueve sus beneficios (sector, ciclo, lugar, director, rumbo, sueldos, mejoras,
  clima laboral…) y todas las palancas:
  - **Rumbo**: prudencia (menos riesgo, aguanta mejor las crisis), expansión (más rentabilidad, más riesgo y alguna
    apuesta fallida) o exprimirla (más caja ahora a costa del valor y de la plantilla).
  - **Sueldos y clima laboral**: pagar poco da margen, pero la plantilla se enfría: desde 1840 llegan sus quejas
    (una decisión para ti) y desde 1855 las huelgas; pagar bien compra paz.
  - **Mejoras** que paga la propia empresa (maquinaria, nuevos mercados, formación), **director** (tú, un familiar o un
    gerente), **dividendos**, **ampliaciones**, **cambio de forma legal** y **venta**.
  - **Socios**: comprar o vender participaciones, y decidir cuando un socio quiere salirse (derecho de tanteo).
  - **Empresas en venta**: cada año salen unas pocas (también ocasiones con trampa) y puedes comprarlas; a veces
    un inversor ofrece comprar la tuya.
- **Sucesión** (lo que distingue al juego):
  - **7 derechos civiles**: común, catalán, aragonés, navarro, vasco, gallego y balear, con su legítima, su mejora
    y su usufructo viudal; las Leyes de Toro antes de 1889 y el Código Civil después.
  - **Testamento** (igualitario, con mejora o «todo lo posible» para el sucesor), donaciones en vida, pactos
    sucesorios donde son lícitos, protocolo familiar, seguro de vida.
  - **Impuesto de Sucesiones y Donaciones** por comunidad autónoma, Patrimonio, IRPF y plusvalías, con su cronología.
  - **Liquidez**: si no hay dinero para pagar legítimas e impuestos hay que vender, endeudarse o aplazar.
  - **Simulador «si murieras hoy»** con un pergamino que desglosa quién hereda qué y cuánto paga cada uno, y compara lo
    que pagarían los herederos según la comunidad de residencia.
  - **Títulos nobiliarios** (solicitud, rango, corona en el escudo; preferencia del varón hasta la ley de 2006) y
    **mayorazgos** hasta su desvinculación.
- **Historia**: 64 hitos con su efecto en la economía y en el patrimonio, 16 de ellos con decisión (desamortización,
  guerra carlista, filoxera, desastre del 98, Guerra Civil, autarquía, Plan de Estabilización, Transición, burbuja…),
  más una veintena de sucesos aleatorios (cosechas, incendios, pleitos, huelgas, oportunidades, parientes pobres…).
- **Puntuación y epitafio** al llegar a 2025 o si la casa se extingue.
- **Guardado** múltiple en IndexedDB con autoguardado, exportar/importar `.json`.

## Cómo se juega

Cada año dispones de unas pocas **gestiones** (◆): modo de vida, cambiar de oficio, mecenazgo, política, casar a un
hijo, comprar o vender bienes, fundar, dirigir, mejorar o comprar empresas, otorgar testamento, donar en vida… Avanza con
**▶ Un año** (tecla `N`) o **⏩ Cinco años**; el tiempo se detiene cuando surge una decisión o una herencia.
La pestaña *Sucesión* es tu cuadro de mando: usa el simulador antes de que sea tarde.

## Arquitectura

Mismo planteamiento que `../europa/`: estado único serializable (`window.ESPANA.E`), sistemas registrados en un
motor de turnos con prioridades, decisiones y gestiones como datos más una definición registrada, sin compilación ni
dependencias. La herencia es una **función pura**: el simulador y la herencia real dan exactamente el mismo
resultado. Ver [`docs/DISENO.md`](docs/DISENO.md).

```
espana/
├── index.html · manifest.webmanifest · sw.js · icons/
├── css/          base · layout · componentes · pantallas
├── data/         economia · regiones · derecho · nombres · bienes · sectores · carreras · titulos · origenes · historia
├── js/core/      util · bus · estado · tiempo · acciones · efectos · decisiones
├── js/sistemas/  economia · personas · sucesion · familia · carreras · patrimonio · empresas · impuestos · titulos ·
│                 casa · mundo · historia · eventos · puntuacion · guardado
├── js/ui/        dom · escudo · graficos · mapa · arbol · componentes
├── js/pantallas/ inicio · creacion · casa · familia · patrimonio · negocios · sucesion · cronica · mundo · partidas · final
├── js/app.js
├── tools/        headless · prueba · estres · jugador · demografia · decisiones · bodas · nombres · empresas ·
│                 calibra-empresas · humo · humo-gestiones · offline · iconos · generar-sw
└── docs/DISENO.md
```

## Pruebas (Node, sin navegador salvo `humo.js`)

```
node tools/headless.js                     # carga el motor sin DOM y lista los sistemas por orden de turno
node tools/prueba.js 1900 comerciante 80 1 # una dinastía (año, origen, años, semilla) comprobando invariantes
node tools/estres.js 60 1 1800 1990 100    # 60 dinastías: fallos, extinciones, generaciones, fortunas finales
node tools/estres.js 40 7 1850 1990 100 --politica=caos   # jugador que prueba gestiones al azar
node tools/decisiones.js 3                 # cada decisión con cada opción, en casas de todos los orígenes
node tools/demografia.js                   # esperanza de vida, hijos por matrimonio y mortalidad infantil
node tools/bodas.js                        # elegir cónyuge: decisión «boda», gestión «casar», círculos, tandas y dote
node tools/nombres.js                      # bautizo (sugerencias y nombre escrito), gemelos, ajustes y renombrar
node tools/empresas.js                     # gestión de empresas: rumbo, sueldos y clima, mejoras, socios, compra
node tools/calibra-empresas.js 250 20      # Monte Carlo: cuánto rinde cada rumbo y política de sueldos (200+ partidas)
node tools/humo-gestiones.js capturas      # Chromium: bodas, nombres y ficha de empresa con todas sus gestiones
node tools/humo.js capturas --movil        # recorrido completo en Chromium (Playwright), con capturas; también --escritorio
node tools/offline.js                      # service worker: carga el juego, corta la red, recarga y empieza a fundar una casa
node tools/generar-sw.js                   # regenera sw.js: ejecútalo tras cambiar cualquier archivo
```

`tools/humo.js` crea una casa, visita todas las pantallas, abre los formularios de las gestiones, pasa los años
hasta 2025 atendiendo decisiones y herencias, guarda, recarga y continúa; falla ante cualquier error o aviso de
consola, petición fallida, modal atascado o `sw.js` desfasado. Acepta `--semilla=N` para repetir el mismo recorrido.

## Simplificaciones conocidas

- Las leyes y los impuestos están **estilizados**: tablas simplificadas, sin todos los casos, regímenes
  transitorios ni cambios de cada año. Ejemplo: la reducción del 95 % por empresa familiar se aplica desde 1997
  (y la exención en Patrimonio desde 1991), sin modelar los regímenes intermedios.
- Solo hay 17 comunidades autónomas (sin Ceuta ni Melilla) y la vecindad civil es una por persona.
- No hay adopción, divorcio con liquidación de gananciales, dispensa de colación ni sociedad de gananciales detallada.
- El equilibrio económico está calibrado con simulaciones automáticas, no con jugadores reales: faltan partidas
  humanas para afinar la dificultad (sobre todo los orígenes humildes y las fortunas más grandes).
- El modo sin conexión se ha probado en Chromium con Playwright (`tools/offline.js`); no se ha probado la
  instalación como PWA ni el juego en dispositivos reales ni en Safari o Firefox.
