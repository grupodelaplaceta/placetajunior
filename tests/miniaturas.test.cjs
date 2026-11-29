const test = require('node:test');
const assert = require('node:assert/strict');
const { validarMiniaturas } = require('../lib/education/centers/handlers.js');

test('miniaturas: acepta imágenes por idioma y rechaza lo demás', () => {
  const img = 'data:image/webp;base64,' + 'A'.repeat(100);
  assert.equal(validarMiniaturas(undefined), null);
  assert.deepEqual(validarMiniaturas({ es: img, ca: img }), { es: img, ca: img });
  assert.throws(() => validarMiniaturas({ fr: img }), /miniaturas_no_validas/);
  assert.throws(() => validarMiniaturas({ es: 'https://ejemplo.com/a.png' }), /miniaturas_no_validas/);
  assert.throws(() => validarMiniaturas({ es: 'data:image/svg+xml;base64,AAAA' }), /miniaturas_no_validas/);
  assert.throws(() => validarMiniaturas({ es: 'data:image/webp;base64,' + 'A'.repeat(500 * 1024) }), /miniaturas_no_validas/);
});
