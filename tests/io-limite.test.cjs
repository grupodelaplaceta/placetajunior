'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const freno = require('../lib/education/core/limite.js');
const req = (ip, token) => ({ headers: { 'x-real-ip': ip, authorization: token } });

test('límite por equipo sin afectar a los demás de la misma IP', () => {
  freno.reiniciar();
  for (let i = 0; i < freno.POR_EQUIPO; i++) freno.entrada(req('1.1.1.1', 'a'), 1000);
  assert.throws(() => freno.entrada(req('1.1.1.1', 'a'), 1000), { status: 429 });
  freno.entrada(req('1.1.1.1', 'b'), 1000);
  freno.entrada(req('1.1.1.1', 'a'), 62000);
});

test('probar códigos falsos frena esa IP; las IPs vetadas no entran', () => {
  freno.reiniciar();
  for (let i = 0; i < freno.FALLOS_POR_IP; i++) freno.fallo(req('2.2.2.2'), { message: 'codigo_no_valido', codigo: 'codigo_no_valido' }, 1000);
  assert.throws(() => freno.entrada(req('2.2.2.2'), 1000), { status: 429 });
  freno.entrada(req('3.3.3.3'), 1000);
  assert.throws(() => freno.entrada(req('3.3.3.3'), 1000, '9.9.9.9, 3.3.3.3'), { status: 403 });
});
