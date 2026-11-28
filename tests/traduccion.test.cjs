const test = require('node:test');
const assert = require('node:assert/strict');
const { handler, validar, traducir, _cache } = require('../lib/traduccion.js');

function invocar(req) {
  return new Promise((resolve) => {
    const res = { statusCode: 200, cab: {}, status(c) { this.statusCode = c; return this; }, setHeader(k, v) { this.cab[k] = v; }, json(o) { resolve({ status: this.statusCode, cuerpo: o }); return this; } };
    handler(req, res);
  });
}

test('traducir: valida idioma, cantidad y longitud', () => {
  assert.equal(validar({ a: 'fr', textos: ['hola'] }).error, 'idioma_no_valido');
  assert.equal(validar({ a: 'ca', textos: [] }).error, 'textos_no_validos');
  assert.equal(validar({ a: 'ca', textos: ['x'.repeat(401)] }).error, 'textos_no_validos');
  assert.equal(validar({ a: 'ca', textos: Array(41).fill('hola') }).error, 'textos_no_validos');
  assert.deepEqual(validar({ a: 'en', textos: [' Hola '] }), { a: 'en', textos: ['Hola'] });
});

test('traducir: solo acepta POST', async () => {
  const r = await invocar({ method: 'GET', headers: {} });
  assert.equal(r.status, 405);
});

test('traducir: usa el proveedor público, guarda en caché y tolera fallos', async () => {
  const original = global.fetch; let llamadas = 0;
  global.fetch = async (url) => {
    llamadas++;
    const q = decodeURIComponent(new URL(url).searchParams.get('q'));
    if (q === 'falla') return { ok: false, status: 500 };
    return { ok: true, json: async () => ({ responseStatus: 200, responseData: { translatedText: 'EN:' + q } }) };
  };
  try {
    _cache.clear();
    const r = await invocar({ method: 'POST', headers: {}, body: JSON.stringify({ a: 'en', textos: ['Hola', 'falla'] }) });
    assert.equal(r.status, 200);
    assert.deepEqual(r.cuerpo.traducciones, ['EN:Hola', null]);
    await traducir(['Hola'], 'en', {});
    assert.equal(llamadas, 2);
  } finally { global.fetch = original; }
});

test('traducir: con TRADUCTOR_URL usa un servidor compatible con LibreTranslate', async () => {
  const original = global.fetch; let destino;
  global.fetch = async (url, op) => { destino = url; const b = JSON.parse(op.body); return { ok: true, json: async () => ({ translatedText: b.target + ':' + b.q }) }; };
  try {
    _cache.clear();
    assert.deepEqual(await traducir(['Casa'], 'eu', { TRADUCTOR_URL: 'https://traductor.ejemplo/' }), ['eu:Casa']);
    assert.equal(destino, 'https://traductor.ejemplo/translate');
  } finally { global.fetch = original; }
});
