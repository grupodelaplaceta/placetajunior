const test = require('node:test');
const assert = require('node:assert');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');

const RAIZ = join(__dirname, '..');
const leer = (r) => readFileSync(join(RAIZ, r), 'utf8');

test('la app lleva todos los juegos de infantil de la web, con su miniatura', () => {
  const window = {};
  new Function('window', leer('public/js/juegos-ids.js'))(window);
  const catalogo = JSON.parse(leer('android/app/src/main/assets/infantil-catalogo.json'));
  assert.deepEqual(catalogo.map((j) => j.n).sort(), [...window.PJ_JUEGOS_ID].sort());
  for (const j of catalogo) {
    assert.ok(j.es && j.ca && j.en && j.c >= 0 && j.c <= 9, j.n);
    assert.ok(existsSync(join(RAIZ, 'public/img/juegos', j.m)), j.m);
  }
});

test('el motor de juegos se puede empaquetar desde la web', async () => {
  const { pagina } = await import('../tools/infantil.mjs');
  const html = pagina();
  for (const trozo of ['const PJ={onBack', 'id="play"', 'window.pjArrancar()', 'speechSynthesis']) assert.ok(html.includes(trozo), trozo);
});
