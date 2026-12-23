const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('las diapositivas de fiestas y de 2027 salen en su puesto y se quitan solas', () => {
  const html = fs.readFileSync('public/index.html', 'utf8');
  const inicio = html.indexOf('function ordenarSlides(');
  const ordenar = new Function(html.slice(inicio, html.indexOf('function loadHero()', inicio)) + 'return ordenarSlides')();
  const { slides } = JSON.parse(fs.readFileSync('public/carousel.json', 'utf8'));
  const el = (...f) => ordenar(slides, new Date(...f)).map((s) => s.image.split('/').pop());
  const fijas = ['bannerpj-16x9.jpg', '2.jpg'];
  assert.deepEqual(el(2026, 11, 31, 23, 59), ['felices-fiestas.webp', ...fijas]);
  const enero = ['feliz-2027.webp', 'bannerpj-16x9.jpg', 'felices-fiestas.webp', '2.jpg'];
  assert.deepEqual(el(2027, 0, 1), enero);
  assert.deepEqual(el(2027, 0, 10, 23, 59), enero);
  assert.deepEqual(el(2027, 0, 11), fijas);
  for (const f of ['felices-fiestas.webp', 'feliz-2027.webp']) assert.ok(fs.existsSync('public/img/' + f), f);
});
