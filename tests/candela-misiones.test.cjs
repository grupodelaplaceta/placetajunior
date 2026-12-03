'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { MISIONES, actividades } = require('../tools/misiones-candela.cjs');

const w = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'code', 'engine.js'), 'utf8'), { window: w });
const P = w.PJCode;

test('cada ejercicio oficial de Candela se puede resolver con su solución de referencia', () => {
  for (const m of MISIONES) for (const x of m.ejercicios) {
    const e = x.e;
    const r = P.ejecutarCode(e.escenario, e.inicio, x.solucion, { meta: e.objetivo.posicion });
    const v = P.evaluarCode(e.escenario, e.inicio, e.objetivo, x.solucion, r);
    assert.ok(v.superado, `${e.identificador}: ${v.fallos.join(' | ')}`);
    if (e.max_bloques) assert.ok(JSON.stringify(x.solucion).split('"op"').length - 1 <= e.max_bloques + 3, `${e.identificador} usa demasiados bloques`);
    for (const op of e.objetivo.debe_usar || []) assert.ok(e.bloques_permitidos.includes(op), `${e.identificador}: «${op}» exigido pero no permitido`);
  }
});

test('los identificadores son únicos y las misiones suben de dificultad', () => {
  const ids = MISIONES.flatMap((m) => m.ejercicios.map((x) => x.e.identificador));
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 19);
  assert.deepEqual(MISIONES.map((m) => m.dificultad), ['facil', 'media', 'media', 'dificil']);
});

test('pj-code-oficiales.js contiene las misiones generadas (ejecuta node tools/misiones-candela.cjs si falla)', () => {
  const s = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'pj-code-oficiales.js'), 'utf8');
  assert.ok(s.includes('const MISIONES = ' + JSON.stringify(actividades()) + ';'));
  assert.ok(!/solucion/.test(s), 'las soluciones no deben publicarse');
});
