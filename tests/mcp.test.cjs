'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { handler, crearClave, HERRAMIENTAS } = require('../lib/mcp.js');

const CLAVE = 'c'.repeat(40);
function respuesta() {
  const r = { codigo: 0, cuerpo: null };
  r.setHeader = () => {};
  r.status = (c) => { r.codigo = c; return r; };
  r.json = (j) => { r.cuerpo = j; return r; };
  r.end = () => r;
  return r;
}
async function pedir(body, { clave = CLAVE, env = CLAVE, headers = {} } = {}) {
  const antes = process.env.MCP_TOKEN;
  if (env === null) delete process.env.MCP_TOKEN; else process.env.MCP_TOKEN = env;
  const res = respuesta();
  try { await handler({ method: 'POST', headers: { ...(clave ? { authorization: 'Bearer ' + clave } : {}), ...headers }, body }, res); }
  finally { if (antes === undefined) delete process.env.MCP_TOKEN; else process.env.MCP_TOKEN = antes; }
  return res;
}
const llamada = (method, params) => ({ jsonrpc: '2.0', id: 1, method, params });

test('mcp: desactivado sin clave y cerrado sin la clave correcta o desde otra web', async () => {
  assert.equal((await pedir(llamada('tools/list'), { env: null })).codigo, 503);
  assert.equal((await pedir(llamada('tools/list'), { env: 'corta' })).codigo, 503);
  assert.equal((await pedir(llamada('tools/list'), { clave: null })).codigo, 401);
  assert.equal((await pedir(llamada('tools/list'), { clave: 'x'.repeat(40) })).codigo, 401);
  assert.equal((await pedir(llamada('tools/list'), { headers: { origin: 'https://example.com' } })).codigo, 403);
});

test('mcp: inicializa, lista las herramientas y no ofrece borrar ni publicar actividades', async () => {
  const ini = await pedir(llamada('initialize', { protocolVersion: '2025-03-26' }));
  assert.equal(ini.cuerpo.result.protocolVersion, '2025-03-26');
  const lista = await pedir(llamada('tools/list'));
  assert.equal(lista.cuerpo.result.tools.length, HERRAMIENTAS.length);
  assert.ok(!lista.cuerpo.result.tools.some((t) => /delete|publish|create/.test(t.name)));
  assert.equal((await pedir({ jsonrpc: '2.0', method: 'notifications/initialized' })).codigo, 202);
});

test('mcp: retirar es reversible y editar solo cambia lo enviado', async () => {
  const fetchReal = global.fetch, env = { u: process.env.SUPABASE_URL, k: process.env.SUPABASE_SECRET_KEY }, guardado = [];
  process.env.SUPABASE_URL = 'https://bd.invalid'; process.env.SUPABASE_SECRET_KEY = 'prueba';
  global.fetch = async (u, o) => {
    if (String(u).includes('rsp.laplaceta.org')) return { ok: true, json: async () => ({ actividades: [{ id: '7', titulo: 'Sumas', edad_recomendada: '6-8' }] }) };
    if (o.method === 'POST') { guardado.push(JSON.parse(o.body)[0]); return { ok: true, text: async () => '[{}]' }; }
    return { ok: true, text: async () => JSON.stringify([{ titulos: { es: 'Sumas', ca: 'Sumes' } }]) };
  };
  try {
    const r = await pedir(llamada('tools/call', { name: 'junior_update_activity', arguments: { id: '7', titulos: { en: 'Sums' } } }));
    assert.ok(!r.cuerpo.result.isError, r.cuerpo.result.content[0].text);
    assert.deepEqual(guardado[0].titulos, { es: 'Sumas', ca: 'Sumes', en: 'Sums' });
    assert.equal(guardado[0].descripciones, undefined);
    assert.equal(guardado[0].actualizada_por, 'mcp');
    await pedir(llamada('tools/call', { name: 'junior_design_thumbnail', arguments: { id: '7', dibujos: ['gato', '../x'], paleta: 'mates' } }));
    assert.equal(guardado[1].miniatura_diseno.pendiente, true);
    assert.deepEqual(guardado[1].miniatura_diseno.receta.dibujos, ['GATO']);
    assert.equal(guardado[1].miniaturas, undefined);
  } finally {
    global.fetch = fetchReal; process.env.SUPABASE_URL = env.u || ''; process.env.SUPABASE_SECRET_KEY = env.k || '';
  }
});

test('mcp: la clave personal vale mientras seas admin y no la anules', async () => {
  const fetchReal = global.fetch, antes = { ...process.env };
  process.env.SUPABASE_URL = 'https://bd.invalid'; process.env.SUPABASE_SECRET_KEY = 'prueba'; process.env.ADMIN_USER = 'ana@example.org';
  let anulada = null;
  global.fetch = async () => ({ ok: true, text: async () => JSON.stringify(anulada ? [{ creada_en: anulada }] : []) });
  try {
    const { clave } = crearClave('Ana@example.org');
    const probar = (c) => pedir(llamada('tools/list'), { clave: c, env: null });
    assert.equal((await probar(clave)).codigo, 200);
    assert.equal((await probar(clave.slice(0, -2) + 'AA')).codigo, 401);
    assert.equal((await probar(crearClave('ana@example.org', Date.now() - 40 * 864e5).clave)).codigo, 401);
    assert.equal((await probar(crearClave('otra@example.org').clave)).codigo, 401);
    anulada = new Date(Date.now() + 1000).toISOString();
    assert.equal((await probar(clave)).codigo, 401);
  } finally {
    global.fetch = fetchReal;
    for (const k of ['SUPABASE_URL', 'SUPABASE_SECRET_KEY', 'ADMIN_USER']) { if (antes[k] === undefined) delete process.env[k]; else process.env[k] = antes[k]; }
  }
});
