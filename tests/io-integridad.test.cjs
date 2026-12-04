'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { integro } = require('../lib/education/core/integridad.js');

test('sin huellas publicadas no se bloquea; con ellas solo pasa el programa original', () => {
  const h = 'a'.repeat(64);
  assert.equal(integro('3.0.0', '', {}), true);
  assert.equal(integro('3.0.0', h, { '3.0.0': [h] }), true);
  assert.equal(integro('3.0.0', 'b'.repeat(64), { '3.0.0': [h] }), false);
  assert.equal(integro('9.9.9', h, { '3.0.0': [h] }), false);
});
