const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const B = require('../public/js/pj-biblioteca.js');
const dib = require('../public/js/pj-dibujos.js');

function motor() {
  const window = { PJDibujos: dib, addEventListener() {} };
  window.window = window;
  const context = { window, document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: {} }, MutationObserver: class { observe() {} }, console, Math, Set, Array, Object, String, Number, JSON, setTimeout, clearTimeout };
  for (const f of ['i18n.js', 'core.js', 'logica.js']) vm.runInNewContext(fs.readFileSync('public/js/actividades/' + f, 'utf8'), Object.assign(context, { PJPNI: window.PJPNI }));
  return window.PJPNueva;
}

test('biblioteca: cuadernillos con sus actividades, miniaturas y colores', () => {
  assert.deepEqual(B.libros.map((l) => l.edad), [3, 4, 5, 6, '6-8', '8-10', '10-12']);
  assert.equal(new Set(B.todas().map((a) => a.id)).size, 12);
  B.todas().forEach((a) => {
    assert.ok(fs.existsSync('public' + a.miniatura_url.split('?')[0]), a.miniatura_url);
    assert.ok(a.contenido.tema.fondo && a.cuadernillo);
    assert.equal(B.get(a.id).id, a.id);
  });
  assert.match(B.promo('logica-3'), /href="https:\/\/www\.amazon\.es\/dp\/B0[A-Z0-9]{8}"/);
  assert.match(B.promo('logica-5'), /Próximamente/);
});

test('biblioteca: los juegos de un cuadernillo existen en la web y tienen miniatura', () => {
  const window = {};
  new Function('window', fs.readFileSync('public/js/juegos-ids.js', 'utf8') + fs.readFileSync('public/js/juegos-miniaturas.js', 'utf8'))(window);
  const juegos = B.libros.flatMap((l) => l.actividades).filter((a) => a[2] === 'juego');
  assert.equal(juegos.length, 6);
  juegos.forEach((a) => { assert.ok(window.PJ_JUEGOS_ID.includes(a[3]), a[3]); assert.ok(window.PJ_GIMG[a[3]], a[3]); });
});

test('biblioteca: cada cuaderno BotXifra enlaza diez actividades preparadas que existen', () => {
  const J = require('../public/js/pj-junior.js');
  const libros = B.libros.filter((l) => l.id.startsWith('botxifra-'));
  assert.equal(libros.length, 3);
  libros.forEach((l) => {
    assert.ok(fs.existsSync('public' + l.portada), l.portada);
    assert.equal(new Set(l.actividades.map((a) => a[3])).size, 10, l.id);
    l.actividades.forEach((a) => assert.ok(J.get(a[3]), a[3]));
  });
});

test('biblioteca: todas las actividades generan pantallas y sus dibujos existen', () => {
  const P = motor();
  B.todas().forEach((a) => {
    const b = a.contenido.bloques[0];
    const pantallas = P.crear(b);
    assert.ok(pantallas.length, a.id);
    pantallas.forEach((x) => {
      const html = P.render(x.s, x.e || {});
      assert.ok(html.includes('pn-screen'), a.id);
      [].concat(x.s.serie || [], x.s.celdas || [], x.s.distinto || [], x.s.igual || []).forEach((n) => assert.ok(dib.hay(n), n));
    });
  });
});

test('biblioteca: los laberintos siempre tienen salida', () => {
  const P = motor();
  for (const lado of [3, 4, 5]) {
    P.crear({ tipo: 'laberinto', datos: { lado, cantidad: 8 } }).forEach(({ s }) => {
      const visto = new Set([0]), cola = [0];
      while (cola.length) {
        const c = cola.pop();
        [[1, -lado], [2, 1], [4, lado], [8, -1]].forEach(([bit, d]) => { if (s.abiertas[c] & bit && !visto.has(c + d)) { visto.add(c + d); cola.push(c + d); } });
      }
      assert.equal(visto.size, lado * lado);
    });
  }
});

test('biblioteca: la ruta /biblioteca la sirve la web', () => {
  const r = JSON.parse(fs.readFileSync('vercel.json', 'utf8')).routes.find((x) => x.src.startsWith('^/(actividades'));
  ['/biblioteca', '/biblioteca/logica-4'].forEach((u) => assert.ok(new RegExp(r.src).test(u), u));
});

test('biblioteca: la traducción automática no toca los nombres de los dibujos', async () => {
  const window = {};
  const almacen = { getItem: () => JSON.stringify({ GATO: 'TAE', PATO: 'ÀNEC', MANZANA: 'POMA', ZAPATO: 'SABATA' }), setItem() {} };
  window.window = window;
  vm.runInNewContext(fs.readFileSync('public/js/pj-autotraduccion.js', 'utf8'), { window, self: window, document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: {} }, MutationObserver: class { observe() {} }, localStorage: almacen, setTimeout, clearTimeout, console, fetch: async (u, o) => ({ ok: true, json: async () => ({ traducciones: JSON.parse(o.body).textos.map((x) => "TR " + x) }) }), Promise });
  for (const a of B.todas()) {
    const t = await window.PJAutoTraduccion.actividad(Object.assign({}, a, { _autoTrad: 'ca' }), 50);
    assert.equal(JSON.stringify([t.contenido.bloques, t.contenido.tema]), JSON.stringify([a.contenido.bloques, a.contenido.tema]), a.id);
  }
});
