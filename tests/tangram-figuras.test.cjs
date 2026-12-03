'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { area, solape, tocan } = require('../tools/generar-tangram.cjs');

const figuras = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tools', 'tangram-figuras.json'), 'utf8'));

test('hay figuras de tangram variadas para los PDF', () => {
  assert.ok(figuras.length >= 20);
  assert.equal(new Set(figuras.map((f) => JSON.stringify(f.p))).size, figuras.length);
});

test('cada figura usa las siete piezas completas, sin solaparse y unidas por un lado', () => {
  for (const [i, f] of figuras.entries()) {
    assert.equal(f.p.length, 7, `figura ${i}`);
    assert.ok(Math.abs(f.p.reduce((s, p) => s + area(p), 0) - 40000) < 40, `figura ${i}: el área total debe ser 40000`);
    for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) assert.ok(solape(f.p[a], f.p[b]) < 1, `figura ${i}: piezas ${a} y ${b} se solapan`);
    for (let a = 0; a < 7; a++) assert.ok(f.p.some((q, b) => b !== a && tocan(f.p[a], q)), `figura ${i}: la pieza ${a} está suelta`);
  }
});

test('app.js lleva las figuras generadas (ejecuta node tools/generar-tangram.cjs si falla)', () => {
  const s = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'app.js'), 'utf8');
  assert.ok(s.includes('/* TANGRAM_FIGURAS */const TANGRAM_FIGURAS = ' + JSON.stringify(figuras) + ';/* /TANGRAM_FIGURAS */'));
});
