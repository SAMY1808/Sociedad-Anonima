/* CASA REAL, S. A. — carga el motor sin navegador (para simular y calibrar con bots) */
'use strict';
const fs=require('fs'), vm=require('vm'), path=require('path');
const RAIZ=path.join(__dirname,'..');

/* los scripts del motor se toman de index.html (misma lista, mismo orden que en el navegador) */
function listaScripts(){
  const html=fs.readFileSync(path.join(RAIZ,'index.html'),'utf8');
  const out=[]; const re=/<script[^>]+src="([^"]+)"/g; let m;
  while((m=re.exec(html))){ const s=m[1]; if(/^(js\/core|data|js\/sistemas)\//.test(s)) out.push(s); }
  return out;
}
const ORDEN_BASE=[
  'js/core/util.js','data/epocas.js','data/nombres.js','data/escenarios.js','data/mundo.js','data/parlamento.js',
  'js/sistemas/familia.js','js/sistemas/casas.js','js/sistemas/socios.js','js/sistemas/reino.js','js/sistemas/patrimonio.js','js/sistemas/regimen.js','js/sistemas/parlamento.js',
  'js/sistemas/eventos.js','js/sistemas/corte.js','js/sistemas/consejo.js','js/sistemas/nobleza.js','js/sistemas/heraldica.js','js/sistemas/sucesion.js','js/sistemas/sangre.js','js/sistemas/rama.js','js/sistemas/crisis.js','js/sistemas/exilio.js','js/sistemas/empresa.js','js/sistemas/plan.js','js/sistemas/guerra.js','js/sistemas/cronica.js','js/sistemas/gaceta.js','js/sistemas/guardado.js','js/sistemas/logros.js',
  'js/sistemas/acciones.js','js/sistemas/tiempo.js','js/sistemas/estado.js',
  'data/eventos_nucleo.js','data/eventos_estado.js','data/eventos_casa.js','data/eventos_politica.js','data/eventos_parlamento.js','data/eventos_exilio.js','data/eventos_empresa.js','data/eventos_reinado2.js','data/pruebas.js','data/acciones.js','data/acciones_parlamento.js','data/acciones_empresa.js','data/planes.js','data/guerra.js','data/corte.js','data/consejo.js','data/nobleza.js','data/heraldica.js','data/sucesion.js','data/logros.js'
];
function cargar(){
  const ctx={ console, Math, JSON, Date, Object, Array, String, Number, Boolean, isFinite, isNaN, parseInt, parseFloat, Set, Map, Symbol, Error };
  ctx.window=ctx; ctx.self=ctx;
  vm.createContext(ctx);
  let orden=ORDEN_BASE;
  try{ const l=listaScripts(); if(l.length>10) orden=l; }catch(e){}
  for(const f of orden){ vm.runInContext(fs.readFileSync(path.join(RAIZ,f),'utf8'), ctx, {filename:f}); }
  return ctx.CASA;
}
module.exports={cargar, RAIZ};
