'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
process.env.PJ27_CLAVE_CIFRADO = Buffer.alloc(32, 5).toString('base64');
const acceso = require('../lib/education/core/acceso.js');
const { bloquear } = require('../lib/education/centers/handlers.js');

test('el token sin la firma del equipo no sirve', () => {
  const s = Buffer.alloc(32, 1).toString('base64'), ahora = 1796374000000;
  const p = { metodo: 'GET', ruta: '/api/dispositivo/catalogo', fecha: String(ahora), cuerpo: null };
  const f = acceso.firmaPeticion(s, p);
  assert.equal(acceso.peticionValida(s, p, f, ahora), null);
  assert.equal(acceso.peticionValida(s, p, '', ahora), 'firma_no_valida');
  assert.equal(acceso.peticionValida(s, { ...p, ruta: '/api/dispositivo/alumnos' }, f, ahora), 'firma_no_valida');
  assert.equal(acceso.peticionValida(s, p, f, ahora + 3600000), 'reloj_desajustado');
});

test('condiciones nuevas: aviso durante el plazo y bloqueo después', () => {
  const v = { condiciones: '2027-01-01', privacidad: '2026-06-01' };
  assert.equal(acceso.condiciones({}, Date.parse('2027-01-10'), v).bloquea, false);
  assert.equal(acceso.condiciones({}, Date.parse('2027-02-01'), v).bloquea, true);
  assert.equal(acceso.condiciones({ condiciones: { versiones: v } }, Date.parse('2027-02-01'), v).bloquea, false);
  assert.equal(acceso.condiciones({}).bloquea, false);
});

test('el centro bloquea y desbloquea solo sus equipos', () => {
  const d = { devices: [{ id: 'a', orgId: 'o', estado: 'activo' }, { id: 'b', orgId: 'otro', estado: 'activo' }] };
  bloquear(d, { id: 'o' }, 'todos', { motivo: 'Revisión del aula' });
  assert.ok(acceso.bloqueoEquipo(d.devices[0]));
  assert.equal(d.devices[1].bloqueoCentro, undefined);
  assert.throws(() => bloquear(d, { id: 'o' }, 'b', { motivo: 'xxxx' }), { status: 404 });
  bloquear(d, { id: 'o' }, 'a', { quitar: true });
  assert.equal(acceso.bloqueoEquipo(d.devices[0]), null);
});
