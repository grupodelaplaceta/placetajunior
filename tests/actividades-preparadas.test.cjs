const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const J = require('../public/js/pj-junior.js');
const raiz = path.join(__dirname, '..', 'public');

test('las actividades preparadas tienen cuatro idiomas, miniatura y ficha SEO', () => {
  const seo = require('../lib/seo/paginas.json').actividades;
  for (const a of J.todas()) {
    for (const l of ['ca', 'eu', 'en']) assert.equal(a.traducciones[l].contenido.bloques.length, a.contenido.bloques.length, a.id);
    assert.ok(fs.existsSync(path.join(raiz, 'img', 'actividades', a.id + '.webp')), a.id);
    assert.ok(seo[a.id], a.id);
  }
});

test('la lista de la app está al día (node tools/catalogo-preparadas.cjs)', () => {
  assert.equal(fs.readFileSync(path.join(raiz, 'data', 'actividades-preparadas.json'), 'utf8'), require('../tools/catalogo-preparadas.cjs'));
});
