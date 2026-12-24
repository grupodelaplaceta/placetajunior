const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const D = require('../public/js/lengua-datos.js');

test('lengua: abecedario completo y palabras bien formadas', () => {
  assert.equal(D.abecedario.length, 27);
  D.abecedario.forEach(([l, p]) => assert.ok(p.startsWith(l), l));
  D.palabras.forEach((w) => assert.ok(w.s.length >= 1 && w.s.length <= 4 && w.s.every(Boolean) && w.e, w.s.join('')));
});

test('lengua: cada cuento tiene preguntas con respuesta y opciones distintas', () => {
  D.cuentos.forEach((c) => c.q.forEach(([q, ...ops]) => { assert.ok(q.endsWith('?')); assert.equal(new Set(ops).size, 3); }));
});

test('lengua: la ruta /lengua sirve la página y está en el service worker', () => {
  const r = JSON.parse(fs.readFileSync('vercel.json', 'utf8')).routes.find((x) => x.dest === '/public/lengua.html');
  const re = new RegExp(r.src);
  ['/lengua', '/lengua/letras', '/lengua/lectura/3'].forEach((u) => assert.ok(re.test(u), u));
  assert.ok(!re.test('/lenguaje'));
  assert.match(fs.readFileSync('public/sw.js', 'utf8'), /\/js\/lengua\.js/);
});
