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

test('el tutor usa su propio DIP y no puede colar acciones ni otro DIP', async () => {
  const tutor = { r: 'tutor', d: '87654321A' };
  const { f, llamadas } = falso({ 'bk/junior/tutor': [200, { resultado: [] }] });
  await placetas({ method: 'POST', body: { accion: 'control', codigo: 'PZ-0002-0001', bloqueada: true, limiteOperacion: 10, tutor_dip: 'OTRO0001' } }, res(), tutor, f);
  assert.equal(llamadas[0].body.tutor_dip, '87654321A');
  assert.equal(llamadas[0].body.limiteDia, null);
  await placetas({ method: 'POST', body: { accion: 'modo', codigo: 'PZ-0002-0001', aprobar: false } }, res(), tutor, f);
  assert.deepEqual(llamadas[1].body, { accion: 'modo', iban: 'PZ-0002-0001', aprobar: false, tutor_dip: '87654321A' });
  await assert.rejects(placetas({ method: 'POST', body: { accion: 'panel2' } }, res(), tutor, f), /accion_no_valida/);
});

test('sin configuración no hay placetas', () => {
  assert.throws(() => configPz({}), /placetas_no_configuradas/);
});
