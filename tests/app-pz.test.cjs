'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { placetas, configPz } = require('../lib/app/pz.js');

Object.assign(process.env, { PLACETAONE_URL: 'https://pz.test/', PLACETAONE_API_KEY: 'clave', PLACETAONE_SIGNING_SECRET: 'firma' });
const res = () => ({ setHeader() {}, status(s) { this.s = s; return this; }, json(j) { this.j = j; return this; } });
const ID = '11111111-2222-3333-4444-555555555555';

function falso(respuestas = {}) {
  const llamadas = [];
  const f = async (url, o) => {
    const ruta = url.replace('https://pz.test/api/v1/', '').split('?')[0];
    llamadas.push({ ruta, headers: o.headers, body: o.body && JSON.parse(o.body), crudo: o.body });
    const [status, j] = respuestas[ruta] || [200, ruta === 'sessions' ? { token: 'pus_x' } : {}];
    return { ok: status < 300, status, json: async () => j };
  };
  return { f, llamadas };
}
const junior = { r: 'junior', d: '12345678Z' };

test('el monedero abre una sesión firmada de solo lectura y no expone el DIP ni los IBAN de los amigos', async () => {
  const { f, llamadas } = falso({
    'me/accounts': [200, { cuentas: [{ iban: 'PZ-0002-0001', tipo: 'junior', rol: 'holder', saldo: '95.00', disponible: '95.00' }] }],
    'me/accounts/PZ-0002-0001/transactions': [200, { movimientos: [{ id: 3, fecha: '2026-12-25', sentido: 'debit', importe: '5.00', memo: 'Hola' }] }],
    'me/junior/amigos': [200, { amigos: [{ id: ID, alias: 'Pau', nombre: 'Pa***', iban: 'PZ-0002-0002', estado: 'aprobado' }] }]
  });
  const r = res();
  await placetas({ method: 'GET' }, r, junior, f);
  assert.equal(r.j.cuenta.saldo, 95);
  assert.equal(r.j.movimientos[0].entra, false);
  assert.doesNotMatch(JSON.stringify(r.j), /12345678|PZ-0002-0002/);
  const s = llamadas[0];
  assert.deepEqual(s.body.permisos, ['me:read']);
  assert.equal(s.headers['x-signature'], crypto.createHmac('sha256', 'firma').update(`${s.headers['x-timestamp']}.${s.crudo}`).digest('hex'));
});

test('enviar exige amigo, importe y clave; el rechazo de las normas llega a la app', async () => {
  const b = { accion: 'enviar', amigo: ID, importe: 5, clave: ID };
  for (const mal of [{ importe: -1 }, { importe: '5' }, { importe: 1.234 }, { amigo: 'x' }, { clave: '' }]) {
    const { f, llamadas } = falso();
    await assert.rejects(placetas({ method: 'POST', body: { ...b, ...mal } }, res(), junior, f));
    assert.equal(llamadas.length, 0);
  }
  const { f, llamadas } = falso({ 'me/junior/enviar': [422, { error: 'Control parental: cuenta bloqueada por el tutor' }] });
  const r = res();
  await placetas({ method: 'POST', body: b }, r, junior, f);
  assert.equal(r.s, 422);
  assert.match(r.j.aviso, /bloqueada/);
  assert.equal(llamadas[1].headers['Idempotency-Key'], ID);
});

test('el control parental no se ordena desde la app Junior', async () => {
  const { f, llamadas } = falso();
  await assert.rejects(placetas({ method: 'GET' }, res(), { r: 'tutor', d: '87654321A' }, f), /sin_permiso/);
  assert.equal(llamadas.length, 0);
});

test('sin configuración no hay placetas', () => {
  assert.throws(() => configPz({}), /placetas_no_configuradas/);
});

const CAT = 'https://rsp.laplaceta.org/api/junior/actividades/act-1';
function tienda(actividad, compras = []) {
  const llamadas = [];
  const f = async (url, o) => {
    llamadas.push({ url, body: o.body && JSON.parse(o.body), headers: o.headers || {} });
    const b = o.body && JSON.parse(o.body);
    const j = url === CAT ? { actividad } : url.endsWith('/premios') ? { premiado: true, importe: b.importe } : b.ref ? { estado: 'pagada' } : { compras };
    return { ok: true, status: 200, json: async () => j };
  };
  return { f, llamadas };
}
const pedirTienda = async (body, t) => { const r = res(); await placetas({ method: 'POST', body }, r, junior, t.f); return r.j; };

test('el precio y el premio salen del catálogo, no de la app', async () => {
  const t = tienda({ titulo: 'Ordenador', precio_licencia: 75, recompensa: 100 });
  assert.deepEqual(await pedirTienda({ accion: 'comprar', actividad: 'act-1', precio: 1 }, t), { estado: 'pagada', precio: 75 });
  assert.equal(t.llamadas[1].body.precio, 75);
  assert.equal(t.llamadas[1].headers['x-api-key'], 'clave');
});

test('no se premia una actividad de pago sin comprar, y sí una comprada', async () => {
  const a = { titulo: 'Ordenador', precio_licencia: 75, recompensa: 100 };
  const sin = tienda(a);
  assert.deepEqual(await pedirTienda({ accion: 'premiar', actividad: 'act-1', importe: 9999 }, sin), { premiado: false, importe: 0 });
  assert.ok(!sin.llamadas.some((l) => l.url.endsWith('/premios')));
  const con = tienda(a, [{ ref: 'act-1', estado: 'pagada' }]);
  assert.deepEqual(await pedirTienda({ accion: 'premiar', actividad: 'act-1' }, con), { premiado: true, importe: 100 });
});

test('una actividad gratis no pasa por caja y el identificador se valida', async () => {
  const t = tienda({ titulo: 'Libre' });
  assert.equal((await pedirTienda({ accion: 'acceso', actividad: 'act-1' }, t)).estado, 'libre');
  assert.equal(t.llamadas.length, 1);
  await assert.rejects(pedirTienda({ accion: 'comprar', actividad: '../x y' }, tienda({})), /actividad_no_valida/);
});

test('una actividad preparada premia con 50 Pz sin consultar el catálogo', async () => {
  const t = tienda({});
  assert.deepEqual(await pedirTienda({ accion: 'premiar', actividad: 'pja-quien-es', importe: 9999 }, t), { premiado: true, importe: 50 });
  await assert.rejects(pedirTienda({ accion: 'premiar', actividad: 'pja-no-existe' }, t), /no_encontrado/);
});
