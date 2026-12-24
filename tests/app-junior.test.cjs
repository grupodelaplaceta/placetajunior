'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

Object.assign(process.env, { PLACETAID_CLIENT_ID: 'plid_test', PLACETAID_CLIENT_SECRET: 'secreto', APP_JUNIOR_SECRET: 'k'.repeat(40) });
const app = require('../lib/app/handlers.js');

const res = () => ({ h: {}, setHeader(k, v) { this.h[k] = v; }, status(s) { this.s = s; return this; }, json(j) { this.j = j; return this; }, end() { return this; } });
const SECRETO = 'secreto-de-la-app-con-suficiente-largo-123';
const RETO = app.retoDe(SECRETO);
const claims = (extra) => ({ login_correct: true, name: 'Nil', dip: '12345678z', over_16: false, over_18: false, ...extra });
const pasarela = (c) => async () => ({ ok: true, json: async () => ({ claims: c }) });

async function entrar(modo, c) {
  const a = res();
  app.acceso({ query: { reto: RETO, modo } }, a);
  const state = new URL(a.h.Location).searchParams.get('state');
  const b = res();
  await app.callback({ query: { code: 'abc', state } }, b, pasarela(c));
  return new URL(b.h.Location);
}

test('un menor de 16 entra y la app recibe su sesión solo con su secreto', async () => {
  const u = await entrar('entrar', claims());
  const vale = u.searchParams.get('vale');
  assert.throws(() => app.sesion({ body: { vale, secreto: 'otro' } }, res()), /vale_no_valido/);
  const r = res();
  app.sesion({ body: { vale, secreto: SECRETO } }, r);
  assert.equal(r.j.rol, 'junior');
  assert.equal(r.j.nombre, 'Nil');
  assert.doesNotMatch(r.j.sesion, /12345678/);
  assert.equal(app.exigirSesion({ headers: { authorization: `Bearer ${r.j.sesion}` } }, 'junior').d, '12345678Z');
  assert.throws(() => app.exigirSesion({ headers: { authorization: `Bearer ${r.j.sesion}` } }, 'tutor'), /sin_permiso/);
  assert.throws(() => app.exigirSesion({ headers: { authorization: `Bearer ${vale}` } }), /sesion_no_valida/);
});

test('cada modo exige su edad', async () => {
  assert.equal((await entrar('entrar', claims({ over_16: true }))).searchParams.get('error'), 'solo_junior');
  assert.equal((await entrar('entrar', claims({ over_16: undefined }))).searchParams.get('error'), 'solo_junior');
  assert.equal((await entrar('tutor', claims({ over_16: true }))).searchParams.get('error'), 'tutor_menor');
  assert.ok((await entrar('tutor', claims({ over_16: true, over_18: true }))).searchParams.get('vale'));
  assert.equal((await entrar('entrar', claims({ dip: undefined }))).searchParams.get('error'), 'sin_identidad');
});

test('el alta exige tutor, edad Junior y aceptaciones, y queda pendiente', async () => {
  const c = app.config();
  const cabecera = (r) => ({ authorization: `Bearer ${app.sellar(c, 'sesion', { r, n: 'Marta', d: '87654321A' })}` });
  const filas = [];
  const db = { eq: (v) => `eq.${v}`, select: async () => filas, insert: async (_t, f) => filas.push({ ...f[0], estado: 'pendiente' }), auditar: async () => {} };
  const ok = { nombre: 'Laia', nacimiento: `${new Date().getUTCFullYear() - 8}-01-01`, aceptaTerminos: true, aceptaPrivacidad: true, declaraTutela: true };
  const pedir = (body, rol = 'tutor') => app.alta({ method: 'POST', headers: cabecera(rol), body }, res(), db);
  await assert.rejects(pedir(ok, 'junior'), /sin_permiso/);
  await assert.rejects(pedir({ ...ok, declaraTutela: false }), /faltan_aceptaciones/);
  await assert.rejects(pedir({ ...ok, nacimiento: '2000-01-01' }), /ya_no_es_junior/);
  await assert.rejects(pedir({ ...ok, nombre: '<b>' }), /nombre_no_valido/);
  await pedir(ok);
  assert.equal(filas.length, 1);
  assert.equal(filas[0].tutor_dip, '87654321A');
  assert.equal('dip' in filas[0], false);
});

test('sin configuración la app queda cerrada', () => {
  assert.throws(() => app.config({}), /app_no_configurada/);
});
