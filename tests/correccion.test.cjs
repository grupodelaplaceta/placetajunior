const test = require('node:test');
const assert = require('node:assert');
const C = require('../public/js/actividades/correccion.js');
const Demos = require('../public/js/pj-demos.js');
require('../public/js/pj-demos-botxifra.js');

test('corrección: «casi» no es fallo, salvo que se trabaje la ortografía', () => {
  assert.equal(C.evaluar('árbol', ['árbol']), 'bien');
  assert.equal(C.evaluar('Árbol ', ['árbol']), 'bien');
  assert.equal(C.evaluar('arbol', ['árbol']), 'casi');
  assert.equal(C.evaluar('arbol', ['árbol'], true), 'mal');
  assert.equal(C.evaluar('cass', ['casa']), 'casi');
  assert.equal(C.evaluar('perro', ['gato']), 'mal');
  assert.equal(C.evaluar('', ['gato']), 'vacio');
});

test('corrección: ñ y ç no son tildes', () => {
  assert.notEqual(C.evaluar('nino', ['niño']), 'bien');
  assert.equal(C.evaluar('placa', ['plaça'], true), 'mal');
});

test('corrección: la puntuación se separa de las palabras', () => {
  assert.deepEqual(C.trocear('¿Dónde está?'), { palabras: ['Dónde', 'está'], huecos: ['¿', '', '?'] });
});

test('demos: todos los ejercicios existen en los cuatro idiomas y son coherentes', () => {
  for (const d of Demos.DEMOS) {
    assert.equal(d.nombre.length, 4, d.id);
    for (const l of Demos.IDIOMAS) {
      const act = Demos.get(`demo-${d.id}-${l}`);
      assert.ok(act && d.datos[l], `${d.id} ${l}`);
      for (const x of d.datos[l].ejercicios || []) {
        if (x.opciones && x.respuesta != null) assert.ok(x.opciones.includes(x.respuesta), `${d.id} ${l} ${x.texto}`);
        if (x.error) assert.ok(x.texto.split(' ').map((w) => w.replace(/[.,?!]/g, '')).includes(x.error), `${d.id} ${l} ${x.error}`);
        for (const alt of d.tipo === 'construir_frase' ? x.alternativas : []) assert.deepEqual(alt.split(' ').sort(), x.palabras.slice().sort(), `${d.id} ${l} ${alt}`);
      }
    }
  }
});

test('demos: no aparecen en el inicio ni en el sitemap', () => {
  const fs = require('node:fs');
  for (const f of ['public/index.html', 'public/sitemap.xml', 'public/js/pj-shell.js']) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /\/demos/);
  assert.match(fs.readFileSync('public/demos.html', 'utf8'), /noindex/);
});
