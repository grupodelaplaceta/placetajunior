'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const pol = require('../lib/education/core/politica.js');

test('una configuración antigua recibe la sección io por defecto', () => {
  const { io, ...vieja } = pol.configDefecto();
  assert.equal(pol.validar(vieja).io.perfiles, 'local');
});

test('io valida perfiles, grupos, programas y enlaces https', () => {
  const base = pol.configDefecto();
  const ok = pol.validar({ ...base, io: { perfiles: 'grupo', grupos: { '1º A': 'primaria' }, enlaces: [{ nombre: 'RAE', url: 'https://dle.rae.es' }] } });
  assert.equal(ok.io.perfiles, 'grupo');
  assert.equal(ok.io.apps.misdiapos, true);
  for (const io of [{ perfiles: 'otro' }, { grupos: { a: 'eso' } }, { apps: { juegos: 'si' } }, { apps: { cmd: true } },
    { enlaces: [{ nombre: 'x', url: 'http://a.es' }] }, { enlaces: [{ nombre: 'x', url: 'javascript:alert(1)' }] }, { enlaces: [{ nombre: 'x', url: 'https://u:p@a.es' }] }]) {
    assert.throws(() => pol.validar({ ...base, io }), JSON.stringify(io));
  }
});

test('cambiar io es un cambio organizativo', () => {
  const a = pol.configDefecto();
  assert.equal(pol.clasificar(a, { ...a, io: { ...a.io, perfiles: 'alumno' } }), 'organizativo');
});
