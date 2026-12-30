const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../public/code/camino-niveles.js');
const W = require('../public/code/web-engine.js');
const { buscar } = require('../public/code/retos-base.js');
const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

const cuatro = (t, d) => { assert.equal(t.length, 4, d); t.forEach((x) => assert.ok(x && x.trim(), d)); };

test('camino: textos en los cuatro idiomas y peticiones cortas', () => {
  assert.equal(new Set(C.NIVELES.map((n) => n.id)).size, C.NIVELES.length);
  C.MUNDOS.forEach((m) => { cuatro(m.nombre, m.id); cuatro(m.idea, m.id); cuatro(m.aprende, m.id); assert.ok(C.deMundo(m.id).length); });
  C.NIVELES.forEach((n) => {
    cuatro(n.nombre, n.id); assert.ok(C.mundo(n.mundo), n.id);
    (n.pagina ? n.tareas.map((t) => t.t) : [n.pide]).forEach((t) => { cuatro(t, n.id); assert.ok(t[0].split(' ').length <= 13, n.id + ': ' + t[0]); });
  });
});

test('camino: cada tablero se resuelve, el punto de partida no y la ayuda lleva a la solución', () => {
  C.NIVELES.filter((n) => !n.pagina).forEach((n) => {
    assert.equal(C.ejecutar(n, n.sol, n.n).fin, 'ok', n.id);
    n.sol.flat().forEach((b) => assert.ok(n.bloques.includes(b), n.id + ' ' + b));
    const prog = (n.previo || n.carriles.map(() => [])).map((l) => l.slice()), veces = n.carriles.map(() => 1);
    assert.notEqual(C.ejecutar(n, prog, veces).fin, 'ok', n.id);
    let p, k = 0;
    while ((p = C.pista(n, prog, veces)) && k++ < 50) {
      if (p.quitar != null) prog[p.carril].splice(p.quitar, 1); else if (p.poner) prog[p.carril].splice(p.en, 0, p.poner); else veces[p.carril] += p.veces;
    }
    assert.equal(C.ejecutar(n, prog, veces).fin, 'ok', n.id);
  });
});

test('camino: el motor explica por qué falla y nunca se queda colgado', () => {
  const n = C.get('paso-4');
  assert.equal(C.ejecutar(n, [[]]).fin, 'vacio');
  assert.equal(C.ejecutar(n, [['R']]).fin, 'roca');
  assert.equal(C.ejecutar(n, [['L']]).fin, 'fuera');
  assert.equal(C.ejecutar(n, [['U']]).fin, 'corto');
  assert.equal(C.ejecutar(C.get('paso-5'), [['U', 'U', 'R', 'R', 'R']]).fin, 'monedas');
  assert.equal(C.ejecutar(C.get('si-3'), [['U'], ['U', 'D']]).fin, 'lazo');
  assert.equal(C.ejecutar(C.get('si-2'), [[], ['R']]).fin, 'falta_si');
});

test('camino: los niveles de página usan requisitos y bloques que existen', () => {
  C.NIVELES.filter((n) => n.pagina).forEach((n) => {
    n.bloques.concat(n.toque || []).forEach((b) => assert.ok(W.BLOQUES[b], n.id + ' ' + b));
    if (n.libre) return;
    const ids = buscar(n.id).requisitos.map((r) => r.id);
    n.tareas.filter((t) => !t.probar).forEach((t) => { assert.ok(ids.includes(t.r), n.id + ' ' + t.r); assert.ok(n.bloques.concat(n.toque || []).includes(t.b), n.id + ' ' + t.b); });
  });
});

test('camino: rutas, sin caché antigua y sin estilos en línea (CSP de /code)', () => {
  const rutas = JSON.parse(leer('vercel.json')).routes, destino = (u) => rutas.find((r) => r.dest && r.src !== '/(.*)' && new RegExp('^' + r.src + '$').test(u)).dest;
  C.NIVELES.forEach((n) => assert.equal(destino(C.url(n)), '/public/code/camino.html', n.id));
  assert.equal(destino('/code/retos/web-003'), '/public/code/camino.html');
  assert.equal(destino('/code/retos/WEB-101'), '/public/code/reto.html');
  assert.doesNotMatch(leer('public/code/camino.html'), /\sstyle=|<script>(?!<)/);
  assert.match(leer('public/sw.js'), /\/code\/camino\.js/);
});

test('camino: cada nivel es una actividad del catálogo con portada, y los dibujos existen', () => {
  const window = { PJCamino: C, PJRetosBase: require('../public/code/retos-base.js') };
  new Function('window', 'module', leer('public/js/pj-code-oficiales.js'))(window, undefined);
  const O = window.PJCodeOficiales, todas = O.todas(), pub = path.join(__dirname, '..', 'public');
  assert.equal(new Set(todas.map((a) => a.id)).size, todas.length);
  C.NIVELES.forEach((n) => {
    const a = todas.find((x) => x.id === 'pjw-' + n.id);
    assert.ok(a && a.url === C.url(n), n.id);
    assert.ok(fs.existsSync(path.join(pub, a.miniatura_url.split('?')[0])), n.id);
    ['ca', 'eu', 'en'].forEach((i) => assert.ok(a.traducciones[i].titulo && a.traducciones[i].descripcion, n.id));
  });
  assert.ok(!todas.some((a) => a.id === 'pjc-candela-1') && O.get('pjc-candela-1').url === '/code/camino/paso-1');
  Object.keys(W.IMAGENES).forEach((k) => assert.ok(fs.existsSync(path.join(pub, W.imgSrc(k))), k));
  C.NIVELES.filter((n) => n.dibujos).forEach((n) => n.dibujos.forEach((d) => assert.ok(W.IMAGENES[d], n.id + ' ' + d)));
});
