// Lista ligera de las actividades preparadas para la app: node tools/catalogo-preparadas.cjs
const fs = require('fs');
const path = require('path');
const lista = require('../public/js/pj-junior.js').todas().map((a) => ({
  id: a.id, titulo: a.titulo, categoria: a.categoria, edad_recomendada: a.edad_recomendada,
  miniatura_url: '/img/actividades/' + a.id + '.webp?v=1',
  traducciones: Object.fromEntries(Object.entries(a.traducciones).map(([l, t]) => [l, { titulo: t.titulo }]))
}));
const json = JSON.stringify({ actividades: lista }, null, 1) + '\n';
if (require.main === module) fs.writeFileSync(path.join(__dirname, '..', 'public', 'data', 'actividades-preparadas.json'), json);
module.exports = json;
