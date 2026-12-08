'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { nivel } = require('../lib/premios/handlers.js');

test('premios: estado público según el stock', () => {
  const f = (libres, reservados = 0, activo = true) => nivel({ libres, reservados, activo });
  assert.equal(f(20), 'disponible');
  assert.equal(f(5), 'disponible');
  assert.equal(f(4), 'pocas');
  assert.equal(f(0), 'agotado');
  assert.equal(f(0, 1), 'todo_reservado');
  assert.equal(f(20, 0, false), 'cerrado');
});
