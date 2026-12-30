const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const J = require('../public/js/pj-junior.js');
const raiz = path.join(__dirname, '..', 'public');

test('las actividades preparadas tienen cuatro idiomas, miniatura y ficha SEO', () => {
  const seo = require('../lib/seo/paginas.json').actividades;
  for (const a of J.todas()) {
    for (const l of ['ca', 'eu', 'en']) assert.equal(a.traducciones[l].contenido.bloques.length, a.contenido.bloques.length, a.id);
    assert.ok(fs.existsSync(path.join(raiz, 'img', 'actividades', a.id + '.webp')), a.id);
    assert.ok(seo[a.id], a.id);
  }
});

test('la lista de la app está al día (node tools/catalogo-preparadas.cjs)', () => {
  const listas = require('../tools/catalogo-preparadas.cjs');
  assert.equal(fs.readFileSync(path.join(raiz, 'data', 'actividades-preparadas.json'), 'utf8'), listas.json);
  assert.equal(fs.readFileSync(path.join(raiz, 'data', 'niveles-code.json'), 'utf8'), listas.code);
});

test('los ejercicios de las preparadas se pueden crear, pintar y resolver en los cuatro idiomas', () => {
  const vm = require('node:vm');
  const window = {};
  window.window = window;
  Object.assign(window, { console, setTimeout, requestAnimationFrame() {}, document: { documentElement: { lang: 'es' }, getElementById: () => ({}), querySelector: () => null, querySelectorAll: () => [] } });
  vm.createContext(window);
  for (const f of ['correccion.js', 'juegos-lc.js']) vm.runInContext(fs.readFileSync(path.join(raiz, 'js/actividades', f), 'utf8'), window);
  const C = window.PJCorreccion;
  const resolver = {
    bx_bucle: (x) => ({ veces: x.bloques.map((b) => b[1]) }),
    bx_binario: (x) => ({ luces: x.numero.toString(2).padStart(x.bits, '0').split('').map(Number) }),
    bx_cifra: (x) => ({ puestas: x.mensaje.map((m) => x.clave.find((k) => k[0] === m)[1]) }),
    bx_puertas: (x) => ({ luces: { Y: [0, 0, 0, 1], O: [0, 1, 1, 1], NO: [1, 0], YNO: [0, 0, 1, 0], XO: [0, 1, 1, 0] }[x.puerta] }),
    bx_numero: (x) => ({ valor: String(x.respuesta) })
  };
  const vistos = new Set();
  for (const a of J.todas()) for (const c of [a.contenido, ...Object.values(a.traducciones).map((t) => t.contenido)]) for (const b of c.bloques) {
    const pantallas = C.crear(b);
    assert.equal(pantallas.length, (b.ejercicios || pantallas).length, a.id + ' ' + b.tipo);
    pantallas.forEach(({ s, e }) => {
      assert.doesNotMatch(C.render(s, e), /undefined|NaN/, a.id + ' ' + b.tipo);
      if (!resolver[s.k]) return;
      vistos.add(s.k);
      assert.equal(C.REG[s.k].comprobar(s, Object.assign(e, resolver[s.k](s.x)))[0], 'bien', a.id + ' ' + s.k);
    });
  }
  assert.equal(vistos.size, 5);
});

test('los tipos nuevos están en el Studio y su ejemplo es válido', () => {
  const studio = fs.readFileSync(path.join(raiz, 'education/studio/studio.js'), 'utf8');
  for (const k of ['bx_bucle', 'bx_binario', 'bx_cifra', 'bx_puertas']) assert.ok((studio.match(new RegExp(k, 'g')) || []).length >= 3, k);
});
