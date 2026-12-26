const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { manejar } = require('../lib/seo/pagina.js');

const sinServidor = async () => { throw new Error('sin red'); };
async function pedir(url, fetchFalso = sinServidor) {
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = b || ''; } };
  await manejar({ url }, res, fetchFalso);
  return res;
}

test('cada juego sale con su título, dirección canónica e imagen', async () => {
  const datos = require('../lib/seo/paginas.json');
  const r = await pedir('/api/pagina.js?ruta=/juego/12');
  assert.equal(r.statusCode, 200);
  assert.ok(r.body.includes(`<title>${datos.juegos[11].nombre} · Placeta Junior</title>`));
  assert.ok(r.body.includes('<link rel="canonical" href="https://junior.laplaceta.org/juego/12">'));
  assert.ok(r.body.includes('content="https://junior.laplaceta.org/img/og/juego-12.jpg"'));
  const ids = [...fs.readFileSync('public/js/juegos-ids.js', 'utf8').matchAll(/^ {2}"(.+)",?$/gm)].map((m) => m[1]);
  assert.deepEqual(datos.juegos.map((j) => j.clave), ids);
  for (const j of datos.juegos) if (j.imagen) assert.ok(fs.existsSync('public' + j.imagen[0]), j.imagen[0]);
});

test('las actividades del servidor usan su título y el texto se escapa', async () => {
  const falso = async () => ({ ok: true, json: async () => ({ actividades: [{ id: 4857, titulo: 'Sumas "locas" <1> $&', descripcion: 'Practica sumas.' }] }) });
  const r = await pedir('/api/pagina.js?ruta=/actividad/4857', falso);
  assert.ok(r.body.includes('<title>Sumas &quot;locas&quot; &lt;1&gt; $&amp; · Placeta Junior</title>'));
  assert.ok(r.body.includes('content="Practica sumas."'));
});

test('las secciones tienen metadatos propios y una ruta desconocida deja la portada', async () => {
  assert.ok((await pedir('/api/pagina.js?ruta=/juegos')).body.includes('<title>Juegos para Infantil · Placeta Junior</title>'));
  assert.ok((await pedir('/api/pagina.js?ruta=/otra')).body.includes('<title>Placeta Junior · Actividades y juegos educativos</title>'));
});

test('las páginas de buscadores tienen descripción y dirección canónica, y las privadas no se indexan', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const leer = (f) => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
  for (const f of ['index.html', 'code/index.html', 'code/info.html', 'education/index.html', 'education/centers/index.html', 'calidad.html', 'privacidad.html', 'terminos.html']) {
    assert.match(leer(f), /<meta name="description"[^>]* content="[^"]{20,}"/, f);
    assert.match(leer(f), /<link rel="canonical" href="https:\/\/junior\.laplaceta\.org\//, f);
  }
  for (const f of ['404.html', 'preview.html', 'education/admin/index.html', 'education/centers/panel.html', 'education/centers/rsp.html']) assert.match(leer(f), /name="robots" content="noindex/, f);
});
