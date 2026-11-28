const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const W = require('../public/code/web-engine.js');
const C = require('../public/code/conceptos.js');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const window = {};
vm.runInNewContext(read('public/code/engine.js'), { window });
const code = window.PJCode;
const escenario = { ancho: 6, alto: 2 };
const inicio = { x: 0, y: 0, direccion: 'derecha' };
const meta = { x: 4, y: 0 };

test('«Repetir hasta la meta» se detiene en la estrella y es opcional', () => {
  const r = code.ejecutarCode(escenario, inicio, [{ op: 'repetir_hasta', bloques: [{ op: 'avanzar' }, { op: 'avanzar' }, { op: 'avanzar' }] }], { meta });
  assert.equal(r.posicion_final.x, 4);
  assert.equal(r.error, null);
  assert.ok(!code.bloquesPermitidos({}, 0).includes('repetir_hasta'));
});

test('un bucle que nunca llega termina con un aviso', () => {
  const r = code.ejecutarCode(escenario, inicio, [{ op: 'repetir_hasta', bloques: [] }], { meta });
  assert.equal(r.error.tipo, 'bucle');
});

test('una moneda recogida ya no cumple la condición «moneda»', () => {
  const r = code.ejecutarCode({ ancho: 4, alto: 1, monedas: [{ x: 1, y: 0 }] }, inicio,
    [{ op: 'avanzar' }, { op: 'retroceder' }, { op: 'si', condicion: 'moneda', bloques: [{ op: 'avanzar' }] }]);
  assert.equal(r.posicion_final.x, 0);
});

test('el trazado dice qué bloque se ejecuta en cada paso', () => {
  const r = code.ejecutarCode(escenario, inicio, [{ op: 'avanzar' }, { op: 'repetir', veces: 1, bloques: [{ op: 'avanzar' }] }]);
  assert.deepEqual(Array.from(r.trazado.slice(1), (t) => t.ruta), ['0', '1', '1.b0']);
});

test('todos los bloques tienen icono propio e idea de programación', () => {
  const iconos = {};
  vm.runInNewContext(read('public/code/iconos.js'), { window: iconos });
  Object.keys(W.BLOQUES).forEach((t) => {
    assert.ok(iconos.PJIconos.nombres.includes(t), 'icono ' + t);
    assert.ok(C.DE_BLOQUE[t], 'idea ' + t);
    assert.ok(C.CONCEPTOS[C.de(t)], t);
  });
});
