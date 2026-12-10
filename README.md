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

## Nuevo: SOCIEDAD ANÓNIMA · ESPAÑA

En la carpeta [`espana/`](espana/) está **Sociedad Anónima · España**: una versión nueva e independiente del simulador de
dinastía, ambientada en la España de 1800 a 2025. El centro del juego es la **herencia**: legítimas del Código Civil,
derecho foral de cada territorio, Impuesto de Sucesiones por comunidad autónoma, mayorazgos y títulos nobiliarios.
Es modular (sin compilación ni dependencias) y PWA; no comparte código con el juego de la raíz ni lo modifica.
Ver [`espana/README.md`](espana/README.md).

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
