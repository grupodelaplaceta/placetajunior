const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const D = require('../public/js/lengua-datos.js');
const dib = require('../public/js/pj-dibujos.js');

test('lengua: abecedario completo y palabras bien formadas', () => {
  assert.equal(D.abecedario.length, 27);
  D.abecedario.forEach(([l, p]) => assert.ok(p.startsWith(l), l));
  D.palabras.forEach((w) => assert.ok(w.s.length >= 1 && w.s.length <= 4 && w.s.every(Boolean) && dib.hay(w.s.join('')), w.s.join('')));
  D.abecedario.forEach(([, p]) => { if (!['KOALA', 'ÑU', 'WIFI', 'XILÓFONO', 'YOYÓ'].includes(p)) assert.ok(dib.hay(p), p); });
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

test('lengua: los cuatro tipos de actividad generan pantallas y aceptan el formato antiguo de sílabas', () => {
  const vm = require('node:vm');
  const window = { PJLenguaDatos: D, addEventListener() {} };
  const context = { window, document: { addEventListener() {} }, console, Math, Set, Array, Object, String, Number, JSON, setTimeout, clearTimeout };
  window.window = window;
  for (const f of ['i18n.js', 'core.js', 'lengua.js']) vm.runInNewContext(fs.readFileSync('public/js/actividades/' + f, 'utf8'), Object.assign(context, { PJPNI: window.PJPNI }));
  const casos = {
    letras: [{ modo: 'vocales' }, { modo: 'empieza' }, { modo: 'abecedario' }],
    silabas: [{ palabras: [{ palabra: 'MARIPOSA', silabas: ['MA', 'RI', 'PO', 'SA'] }] }, { modo: 'cuenta' }, { modo: 'ordena', palabras: ['ca-sa'] }],
    frases: [{ modo: 'ordena' }, { modo: 'copia', frases: ['EL SOL BRILLA.'] }],
    lectura: [{}, { texto: 'Ana come pan.', preguntas: [{ pregunta: '¿Qué come Ana?', opciones: ['Pan', 'Uvas'], correcta: 0 }] }]
  };
  for (const [tipo, lista] of Object.entries(casos)) {
    for (const datos of lista) {
      const p = window.PJPNueva.crear({ tipo, datos });
      assert.ok(p.length, tipo);
      p.forEach((x) => assert.ok(window.PJPNueva.render(x.s, x.e).includes('pn-screen'), tipo));
    }
  }
});
