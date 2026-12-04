'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { renombrar } = require('../lib/education/centers/handlers.js');
const politica = require('../lib/education/core/politica.js');

test('renombrar un equipo solo dentro del propio centro', () => {
  const d = { devices: [{ id: 'dis_1', orgId: 'o1', nombre: 'PC' }] };
  const org = { id: 'o1', revision: 1 };
  assert.equal(renombrar(d, org, 'dis_1', ' Aula 3 ').nombre, 'Aula 3');
  assert.equal(org.revision, 2);
  assert.throws(() => renombrar(d, { id: 'o2', revision: 1 }, 'dis_1', 'x'), { status: 404 });
  assert.throws(() => renombrar(d, org, 'dis_1', '   '), { status: 400 });
});

test('el navegador no usa el nombre de una marca ajena', () => {
  assert.equal(politica.validar({ interfaz: { nombreNavegador: 'Google' } }).interfaz.nombreNavegador, 'Internet');
});
