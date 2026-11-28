const test = require('node:test');
const assert = require('node:assert/strict');
const { seguimientoDe } = require('../lib/education/centers/handlers.js');
const politica = require('../lib/education/core/politica.js');

const ahora = Date.parse('2026-11-28T12:00:00Z');
const base = (transmite) => {
  const config = politica.configDefecto();
  if (transmite) { config.progreso = 'centro'; config.privacidad.transmisionCentral = true; }
  const org = { id: 'org_a', config };
  const registro = (orgId, fecha) => ({ orgId, IdAlum: 'alum_' + 'a'.repeat(32), deviceId: 'd1', actualizadoEn: fecha, datos: { actividades: { x: { verdes: 3, rojos: 1, completada: true } } } });
  return { org, datos: { devices: [{ id: 'd1', orgId: 'org_a', nombre: 'Aula', estado: 'activo', secreto: 's' }], documentos: [], aceptaciones: [], progresos: [registro('org_a', '2026-11-27T10:00:00Z'), registro('org_b', '2026-11-27T10:00:00Z'), registro('org_a', '2020-01-01T00:00:00Z')] } };
};

test('sin permiso de envío no se muestra progreso', () => {
  const { org, datos } = base(false);
  assert.deepEqual(seguimientoDe(datos, org, ahora).alumnos, []);
});

test('solo muestra el progreso del propio centro, dentro del plazo y sin secretos', () => {
  const { org, datos } = base(true);
  const s = seguimientoDe(datos, org, ahora);
  assert.equal(s.alumnos.length, 1);
  assert.equal(s.alumnos[0].verdes, 3);
  assert.equal(s.alumnos[0].dispositivo, 'Aula');
  assert.doesNotMatch(JSON.stringify(s), /secreto/);
});
