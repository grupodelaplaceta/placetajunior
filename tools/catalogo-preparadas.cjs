// Listas ligeras para la app: actividades preparadas y niveles de Code. node tools/catalogo-preparadas.cjs
const fs = require('fs');
const path = require('path');
const lista = require('../public/js/pj-junior.js').todas().map((a) => ({
  id: a.id, titulo: a.titulo, categoria: a.categoria, edad_recomendada: a.edad_recomendada,
  miniatura_url: '/img/actividades/' + a.id + '.webp?v=1',
  traducciones: Object.fromEntries(Object.entries(a.traducciones).map(([l, t]) => [l, { titulo: t.titulo }]))
}));
const json = JSON.stringify({ actividades: lista }, null, 1) + '\n';
// Los niveles van en su propio archivo: las versiones de la app anteriores a la 26.12.6 no saben abrirlos
const C = require('../public/code/camino-niveles.js');
const niveles = C.NIVELES.map((n) => {
  const edad = C.mundo(n.mundo).edad;
  return {
    id: 'pjw-' + n.id, titulo: n.nombre[0], categoria: 'Pensamiento computacional', edad_recomendada: edad + '-' + (edad + 4),
    miniatura_url: C.portada(n), url: C.url(n), traducciones: { ca: { titulo: n.nombre[1] }, eu: { titulo: n.nombre[2] }, en: { titulo: n.nombre[3] } }
  };
});
const code = JSON.stringify({ actividades: niveles }, null, 1) + '\n';
const escribir = (f, x) => fs.writeFileSync(path.join(__dirname, '..', 'public', 'data', f), x);
if (require.main === module) { escribir('actividades-preparadas.json', json); escribir('niveles-code.json', code); }
module.exports = { json, code };
