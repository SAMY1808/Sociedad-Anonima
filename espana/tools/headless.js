/* Carga datos, núcleo y sistemas en Node (sin DOM) para pruebas de simulación:  node tools/headless.js
   El orden de carga sale de index.html (la misma lista que usa el navegador); sin index.html, de un orden por defecto. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');

function lista(opts) {
  const f = path.join(raiz, 'index.html');
  if (fs.existsSync(f)) {
    const html = fs.readFileSync(f, 'utf8');
    return [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1])
      .filter(s => opts.todo || !/(^|\/)(ui|pantallas)\/|(^|\/)app\.js$/.test(s));
  }
  const ls = d => fs.readdirSync(path.join(raiz, d)).filter(x => x.endsWith('.js')).sort().map(x => d + '/' + x);
  return ['js/core/util.js', 'js/core/bus.js'].concat(ls('data'),
    ['estado', 'tiempo', 'acciones', 'efectos', 'decisiones'].map(x => 'js/core/' + x + '.js'), ls('js/sistemas'));
}

function cargar(opts = {}) {
  const win = { console, Math, Date, JSON, Object, Array, Intl, Number, String, Set, Map, setTimeout, clearTimeout,
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  win.window = win;
  const ctx = vm.createContext(win);
  for (const s of lista(opts)) {
    if (/guardado/.test(s) && !opts.todo) continue;
    vm.runInContext(fs.readFileSync(path.join(raiz, s), 'utf8'), ctx, { filename: s });
  }
  return win.ESPANA;
}
module.exports = { cargar, lista };
if (require.main === module) {
  const C = cargar();
  console.log('Sistemas:', C.Tiempo ? C.Tiempo.sistemas().join(', ') : '—');
}
