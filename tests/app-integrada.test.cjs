const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const { join } = require('node:path');

const RAIZ = join(__dirname, '..');
const KT = join(RAIZ, 'android/app/src/main/java/org/laplaceta/junior');
const leer = (r) => fs.readFileSync(join(RAIZ, r), 'utf8');
const lista = (n) => JSON.parse(leer(`public/data/${n}.json`));

test('la app lleva dentro el reproductor, Code y la Biblioteca con todo lo que cargan', async (t) => {
  const { empaquetar, RUTAS } = await import('../tools/web-app.mjs');
  const salida = fs.mkdtempSync(join(os.tmpdir(), 'pj-web-'));
  t.after(() => fs.rmSync(salida, { recursive: true, force: true }));
  empaquetar(salida);
  const web = join(salida, 'web');
  const esta = (ruta) => {
    const limpia = ruta.split(/[?#]/)[0], r = RUTAS.find(([x]) => new RegExp(x).test(limpia));
    return fs.existsSync(join(web, r ? r[1] : limpia));
  };
  for (const p of ['jugar.html', 'code/camino.html', 'code/reto.html', 'code/vista.html', 'index.html']) {
    const html = fs.readFileSync(join(web, p), 'utf8');
    assert.ok(html.includes('<head>'), `${p}: la app pone ahí sus ajustes`);
    const base = p.startsWith('code/') ? '/code/' : '/';
    for (const m of html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="([^"'+]+)"[^>]*>/g)) {
      if (/^https?:|rel="canonical"/.test(m[1]) || /canonical|preconnect/.test(m[0])) continue;
      assert.ok(esta(m[1].startsWith('/') ? m[1] : base + m[1]), `${p} carga ${m[1]} y no va en la app`);
    }
  }
  for (const a of [...lista('actividades-preparadas').actividades, ...lista('niveles-code').actividades]) assert.ok(esta(a.miniatura_url), a.miniatura_url);
  for (const n of lista('niveles-code').actividades) assert.ok(esta(n.url), n.url);
});

test('la pantalla de Code de la app tiene todos los mundos, niveles y retos', () => {
  const d = lista('niveles-code');
  const todos = [...d.actividades, ...d.mayores];
  assert.equal(new Set(todos.map((x) => x.id)).size, todos.length);
  for (const x of todos) {
    assert.ok(d.mundos.some((m) => m.id === x.mundo), x.id);
    for (const l of ['ca', 'eu', 'en']) assert.ok(x.traducciones[l]?.titulo, `${x.id} sin ${l}`);
  }
  for (const m of d.mundos) assert.match(m.edad, /^\d+(\+|-\d+)$/);
});

test('ninguna actividad ni juego se queda sin edad', () => {
  const { todas } = require('../public/js/pj-biblioteca.js');
  for (const a of [...lista('actividades-preparadas').actividades, ...lista('niveles-code').actividades, ...lista('niveles-code').mayores, ...todas()]) assert.match(a.edad_recomendada, /\d/, a.id);
  const window = {};
  new Function('window', leer('public/js/juegos-ids.js'))(window);
  assert.equal(window.PJ_EDAD_GRUPO.length, 10);
  for (const j of JSON.parse(leer('android/app/src/main/assets/infantil-catalogo.json'))) assert.ok(window.PJ_EDAD_GRUPO[j.c], j.n);
  const app = /EDAD_GRUPO = listOf\(([^)]+)\)/.exec(fs.readFileSync(join(KT, 'Nivel.kt'), 'utf8'))[1];
  assert.deepEqual(JSON.parse(`[${app}]`), window.PJ_EDAD_GRUPO, 'web y app dicen lo mismo');
});
