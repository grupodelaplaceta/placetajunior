'use strict';
// Une, en el mismo orden, los CSS de jugar.html en public/css/jugar.bundle.css.
// Uso: node tools/bundle-css.cjs  (--check para solo verificar que está al día)
const fs = require('fs'), path = require('path');
const pub = path.join(__dirname, '..', 'public');
const FUENTES = [
  'css/styles.css', 'css/home.css', 'css/redesign.css', 'css/accesibilidad.css', 'css/player-skin.css',
  'css/actividades/primaria-nueva.css', 'css/actividades/creativas.css', 'css/actividades/lengua.css', 'css/actividades/logica.css', 'css/actividades/inventivas.css',
  'css/ui-polish.css', 'code/responsive.css', 'code/visual.css', 'code/tablero.css', 'css/player-compacto.css',
  'css/ficha.css', 'css/pj-system.css', 'css/pj-pulido.css', 'css/fuentes.css', 'css/pj-iconos.css',
  'css/pj-avatar.css', 'css/pj-tipografia.css', 'css/pj-pdf.css', 'css/pj-detalle.css', 'css/pj-tactil.css', 'css/player-premium.css',
];
const salida = path.join(pub, 'css', 'jugar.bundle.css');
let t = '/* GENERADO por tools/bundle-css.cjs. No editar: edita los ficheros de origen y vuelve a ejecutarlo. */\n';
for (const f of FUENTES) t += '\n/* ==== ' + f + ' ==== */\n' + fs.readFileSync(path.join(pub, f), 'utf8').replace(/\n*$/, '\n');
if (process.argv.includes('--check')) {
  const ok = fs.existsSync(salida) && fs.readFileSync(salida, 'utf8') === t;
  if (!ok) { console.error('jugar.bundle.css desactualizado: ejecuta node tools/bundle-css.cjs'); process.exit(1); }
} else { fs.writeFileSync(salida, t); console.log('ok', t.length); }
module.exports = { FUENTES };
