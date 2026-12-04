'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
process.env.PJ27_CLAVE_CIFRADO = Buffer.alloc(32, 3).toString('base64');
const db = require('../lib/supabase.js');
const filas = [];
const casa = (f, q) => [...q.matchAll(/(\w+)=eq\.([^&]*)/g)].every(([, k, v]) => String(f[k]) === decodeURIComponent(v));
db.select = async (t, q) => filas.filter((f) => casa(f, q));
db.insert = async (t, nuevas) => { for (const n of nuevas) { if (filas.some((f) => f.org_id === n.org_id && f.id_alum === n.id_alum && f.doc_id === n.doc_id)) throw Object.assign(new Error('dup'), { status: 409 }); filas.push({ ...n }); } return nuevas; };
db.update = async (t, q, c) => filas.filter((f) => casa(f, q)).map((f) => Object.assign(f, c));
const trabajos = require('../lib/education/core/trabajos.js');
const doc = { title: 'Mi mascota', pages: [{ bg: '#fff', items: [], lines: [] }] };

test('los trabajos se cifran y una versión antigua no pisa la nueva', async () => {
  assert.deepEqual(await trabajos.guardar('o', 'a', 'd1', { version: 0, datos: doc }), { version: 1 });
  assert.doesNotMatch(filas[0].datos, /mascota/);
  assert.equal((await trabajos.leer('o', 'a', 'd1')).datos.title, 'Mi mascota');
  await trabajos.guardar('o', 'a', 'd1', { version: 1, datos: doc });
  await assert.rejects(trabajos.guardar('o', 'a', 'd1', { version: 1, datos: doc }), { status: 409 });
  await assert.rejects(trabajos.guardar('o', 'a', 'd1', { version: 0, datos: doc }), { status: 409 });
  await assert.rejects(trabajos.guardar('o', 'a', '../x', { version: 0, datos: doc }), { status: 400 });
  await trabajos.guardar('o', 'a', 'd1', { version: 2, datos: null });
  assert.equal((await trabajos.lista('o', 'a'))[0].borrado, true);
});
