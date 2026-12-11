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

test('premios: el SQL de ajuste de stock existe y no deja bajar de lo repartido', () => {
  const sql = require('node:fs').readFileSync(require('node:path').join(__dirname, '../supabase/migrations/0006_pj_premios.sql'), 'utf8');
  assert.match(sql, /function public\.pj_premio_ajustar/);
  assert.match(sql, /por_debajo/);
  assert.match(sql, /revoke execute on function[^;]*pj_premio_ajustar/i);
});
test('premios: la ruta admin de ajustar está enrutada', () => {
  const v = require('node:fs').readFileSync(require('node:path').join(__dirname, '../vercel.json'), 'utf8');
  assert.match(v, /premios\/\(estado\|guardar\|ajustar\|entregar\)/);
});
