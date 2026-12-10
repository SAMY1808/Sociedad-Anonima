/* Genera los iconos de la aplicación (SVG y PNG) con el escudo procedural:  node tools/iconos.js
   Los PNG se dibujan con el Chromium de Playwright. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const win = { Math, JSON, Object, Array, Number, String, Set, Map, console };
win.window = win; vm.createContext(win);
for (const f of ['js/core/util.js', 'js/ui/escudo.js']) vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), win, { filename: f });
const C = win.ESPANA;

/* El escudo del icono: la casa «Aranda» de ejemplo, con corona de conde */
const SEMILLA = C.U.hash('Aranda|AND');
const escudo = C.Escudo.svg(SEMILLA, { tam: 100, corona: 'conde', titulo: 'Sociedad Anónima: España' });
const interior = escudo.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
/* Lienzo 512×512; el escudo ocupa el 62 % (zona segura para los iconos «maskable») */
const lienzo = esc => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs><radialGradient id="f" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#2A2218"/><stop offset="1" stop-color="#14100C"/></radialGradient></defs>
  <rect width="512" height="512" rx="${esc}" fill="url(#f)"/>
  <rect x="14" y="14" width="484" height="484" rx="${Math.max(0, esc - 10)}" fill="none" stroke="#D6A648" stroke-width="5" opacity=".75"/>
  <g transform="translate(120 70) scale(2.72)"><svg viewBox="0 -17 100 133" width="100" height="133">${interior}</svg></g></svg>`;
fs.writeFileSync(path.join(raiz, 'icons/icon.svg'), lienzo(96));

(async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const pag = await b.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  const hacer = async (svg, px, nombre) => {
    await pag.setViewportSize({ width: px, height: px });
    await pag.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('width="512" height="512"', `width="${px}" height="${px}"`)}</body></html>`);
    await pag.screenshot({ path: path.join(raiz, 'icons', nombre), omitBackground: true, clip: { x: 0, y: 0, width: px, height: px } });
  };
  await hacer(lienzo(96), 192, 'icon-192.png');
  await hacer(lienzo(96), 512, 'icon-512.png');
  await hacer(lienzo(0), 180, 'icon-180.png');        // iOS recorta sus propias esquinas
  await hacer(lienzo(0), 512, 'icon-maskable-512.png');
  await b.close();
  console.log('Iconos generados en', path.join(raiz, 'icons'));
})().catch(e => { console.error(e); process.exit(1); });
