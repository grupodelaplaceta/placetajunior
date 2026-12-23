'use strict';
// Calidad básica: sintaxis de todo el JS y enlaces/recursos internos de las páginas estáticas.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const raiz = path.join(__dirname, '..');
function lista(dir, ext, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const n of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, n.name);
    if (n.isDirectory()) { if (n.name !== 'node_modules' && n.name !== 'vendor') lista(p, ext, out); }
    else if (ext.some(e => n.name.endsWith(e))) out.push(p);
  }
  return out;
}
test('todo el JS propio tiene sintaxis válida', () => {
  const ficheros = [...lista(path.join(raiz, 'public'), ['.js']), ...lista(path.join(raiz, 'api'), ['.js']), ...lista(path.join(raiz, 'lib'), ['.js', '.cjs'])]
    .filter(f => !/\.min\.js$|leaflet|\/vendor\//.test(f));
  const fallos = [];
  for (const f of ficheros) {
    const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
    if (r.status !== 0) fallos.push(path.relative(raiz, f) + ': ' + (r.stderr || '').split('\n')[0]);
  }
  assert.deepStrictEqual(fallos, []);
});
test('las páginas HTML no enlazan CSS/JS/imágenes locales inexistentes', () => {
  const pub = path.join(raiz, 'public');
  const rotos = [];
  for (const f of lista(pub, ['.html'])) {
    const html = fs.readFileSync(f, 'utf8');
    const re = /(?:src|href)="([^"#?]+)(?:\?[^"]*)?"/g;
    let m;
    while ((m = re.exec(html))) {
      const u = m[1];
      if (/^(https?:|\/\/|mailto:|tel:|data:|javascript:)/.test(u)) continue;
      if (!/\.(css|js|png|jpe?g|webp|svg|ico|mp3|woff2?)$/i.test(u)) continue;
      const dest = u.startsWith('/') ? path.join(pub, u) : path.join(path.dirname(f), u);
      if (!fs.existsSync(dest)) rotos.push(path.relative(pub, f) + ' -> ' + u);
    }
  }
  assert.deepStrictEqual(rotos, []);
});
test('jugar.bundle.css está al día con sus fuentes', () => {
  const r = spawnSync(process.execPath, [path.join(raiz, 'tools', 'bundle-css.cjs'), '--check'], { encoding: 'utf8' });
  assert.strictEqual(r.status, 0, r.stderr);
});
test('las páginas cargan la navegación rápida y hay transición entre páginas', () => {
  const pub = path.join(raiz, 'public');
  const sin = lista(pub, ['.html']).filter(f => !/jugar\.html|vista\.html|reservado/.test(f) && /accesibilidad\.js/.test(fs.readFileSync(f, 'utf8')) && !/pj-rapido\.js/.test(fs.readFileSync(f, 'utf8')));
  assert.deepStrictEqual(sin, []);
  assert.match(fs.readFileSync(path.join(pub, 'css/accesibilidad.css'), 'utf8'), /@view-transition\{navigation:auto\}/);
  assert.match(fs.readFileSync(path.join(pub, 'js/pj-rapido.js'), 'utf8'), /prefetch/);
});
test('el inicio tiene la cabecera con fotos de Candela y el catálogo es una página propia', () => {
  const html = fs.readFileSync(path.join(raiz, 'public/index.html'), 'utf8');
  assert.match(html, /function catalog\(\)/);
  assert.match(html, /p\[0\]==='actividades'\)\{name='cat';v=catalog\(\)/);
  assert.match(html, /class="ini-candela"><div class="ini-roseta"><span><img src="img\/miniaturas\/candela-1\.webp"/);
  assert.match(html, /pj-inicio\.css/);
  assert.match(html, /recordar\('a:'\+id\)/);
});
