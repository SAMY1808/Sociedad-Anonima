# Sociedad Anónima — v42

Simulador de vida, patrimonio, empresa y dinastía familiar.

## Archivos

- `index.html` — juego completo.
- `manifest.webmanifest` — configuración PWA.
- `sw.js` — service worker v42.
- `icon-180.png` — icono PWA.

## Cambios de v42

- Las parejas de las ramas descendientes avanzan de edad correctamente.
- Al nacer un descendiente se puede escoger apellido de la rama, de la pareja o ambos linajes.
- Las propiedades cedidas a hijos conservan metadatos de patrimonio de rama.
- La insinuación testamentaria conserva una vigencia de 10 años para el efecto sucesorio.
- Se mantiene la arquitectura acumulada de v41: descendencia autónoma, embarazo escalonado, sucesión, empresas, cajas separadas, préstamos del propietario y PWA.

## GitHub Pages

Sube estos cuatro archivos al directorio raíz del repositorio y haz commit en `main`.
El service worker v42 invalida las cachés anteriores cuando se activa.

## Validación

El JavaScript embebido en `index.html` y `sw.js` fue validado con `node --check`.

## Nuevo: CURUL EUROPA

En la carpeta [`europa/`](europa/) está **Curul Europa**: el mismo estilo de simulación política, pero jugando con un
partido de cualquiera de los 27 Estados de la UE, el Reino Unido o los 9 candidatos a la adhesión, con Consejo,
Parlamento Europeo y Comisión. Ver [`europa/README.md`](europa/README.md).

## CURUL (Colombia)

En la carpeta [`curul/`](curul/) está **Curul**, un simulador de estrategia política de Colombia
(independiente de Sociedad Anónima). Ver [`curul/README.md`](curul/README.md).

## Calculadora Electoral (PWA)

En la carpeta [`calculadora-electoral/`](calculadora-electoral/) está la **Calculadora Electoral**, un simulador de sistemas
electorales (métodos de reparto, escenarios de Colombia, Cauca y Antioquia, capas de gobierno) instalable en iPhone.
Ver [`calculadora-electoral/README.md`](calculadora-electoral/README.md).

## ALCALDE (simulador de ciudad)

En la carpeta [`alcalde/`](alcalde/) está **Alcalde**, un city builder isométrico con política satírica: presupuesto,
facciones, concejo, decretos, corrupción y elecciones. Ver [`alcalde/README.md`](alcalde/README.md).

## CASA REAL, S. A. (dinastía, 1815–2026)

En la carpeta [`casa-real/`](casa-real/) está **Casa Real, S. A.**, un juego de estrategia dinástica: empiezas en 1815 al frente de una
Casa Real ficticia y tienes que llevarla hasta 2026. Cinco socios —Altar, Espada, Bolsa, Ley y Plaza— exigen cosas distintas en cada siglo,
el régimen solo se reforma hacia delante, la historia trae pruebas fijas (1830, 1848, 1914…), perder el trono abre un exilio con posible
restauración, y la familia tiene sangre, dolencias y matrimonios. Reinando hay parlamento, elecciones y una audiencia semanal con el primer
ministro, la Junta de socios te propone planes de cinco años, las guerras son campañas con frente y pactos de defensa, cada socio tiene a su
hombre en la Corte, un Consejo de Ministros cambia de carteras con las épocas, la nobleza tiene títulos que se conceden, se venden y se pierden,
y el escudo de la Casa cuenta su historia; la ley de sucesión puede dar el trono a una hija… y crear un pretendiente (y una guerra civil), y la
sangre repetida de la familia pasa factura. En el exilio la Casa se convierte en la «Empresa de la Restauración, S. A.» y financia golpes,
referéndums y expediciones. Hay logros y un Panteón de dinastías que se conservan entre partidas. Independiente de Sociedad Anónima. Ver [`casa-real/README.md`](casa-real/README.md).
