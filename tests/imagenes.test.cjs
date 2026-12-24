'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { handler } = require('../lib/imagenes.js');

function respuesta() {
  const r = { cab: {}, codigo: 0, cuerpo: null };
  r.setHeader = (k, v) => { r.cab[k] = v; };
  r.status = (c) => { r.codigo = c; return r; };
  r.json = (j) => { r.cuerpo = j; return r; };
  r.send = (b) => { r.cuerpo = b; return r; };
  return r;
}
async function pedir(query, fetchFalso) {
  const original = global.fetch, llamadas = [];
  global.fetch = async (u) => { llamadas.push(String(u)); return fetchFalso(u); };
  const res = respuesta();
  try { await handler({ method: 'GET', headers: {}, query }, res); } finally { global.fetch = original; }
  return { res, llamadas };
}

test('imágenes libres: solo pide CC0 o dominio público sin contenido adulto y filtra el resto', async () => {
  const id = '11111111-2222-3333-4444-555555555555';
  const { res, llamadas } = await pedir({ q: 'rana' }, () => ({ ok: true, json: async () => ({ results: [
    { id, title: 'Rana', creator: 'Ana', license: 'cc0' }, { id, license: 'by' }, { id, license: 'cc0', mature: true }, { id: 'mal', license: 'cc0' }] }) }));
  assert.equal(res.codigo, 200);
  assert.deepEqual(res.cuerpo.resultados, [{ id, titulo: 'Rana', autor: 'Ana', licencia: 'CC0' }]);
  assert.match(llamadas[0], /^https:\/\/api\.openverse\.org\/v1\/images\/\?q=rana&license=cc0,pdm&mature=false/);
});

test('imágenes libres: no acepta direcciones arbitrarias ni archivos que no sean imagen', async () => {
  const mala = await pedir({ id: 'https://example.com/x.png' }, () => { throw new Error('no debe pedir'); });
  assert.equal(mala.res.codigo, 400);
  assert.equal(mala.llamadas.length, 0);
  const html = await pedir({ id: '11111111-2222-3333-4444-555555555555' }, () => ({ ok: true, headers: { get: () => 'text/html' } }));
  assert.equal(html.res.codigo, 404);
});
