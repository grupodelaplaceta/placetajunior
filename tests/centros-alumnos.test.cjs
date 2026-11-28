const test = require('node:test');
const assert = require('node:assert/strict');
process.env.PJ27_CLAVE_CIFRADO = Buffer.alloc(32, 7).toString('base64');
const alumnos = require('../lib/education/core/alumnos.js');
const act = require('../lib/education/core/actualizaciones.js');
const politica = require('../lib/education/core/politica.js');
const { panelDe } = require('../lib/education/centers/handlers.js');

const nuevo = (identificacion = 'alias') => {
  const config = politica.configDefecto(); config.identificacion = identificacion;
  const org = { id: 'org_a', revision: 1, config };
  return { org, d: { devices: [{ id: 'd1', orgId: 'org_a', estado: 'activo', nombre: 'A' }, { id: 'd2', orgId: 'org_b', estado: 'activo', nombre: 'B' }], progresos: [], documentos: [], aceptaciones: [], alumnos: [] } };
};

test('el nombre se cifra, el PIN no se guarda y la revisión sube', () => {
  const { org, d } = nuevo();
  alumnos.crear(d, org, [{ nombre: 'Nora', grupo: '3A', pin: '4821' }]);
  assert.doesNotMatch(JSON.stringify(d.alumnos), /Nora|4821/);
  assert.equal(org.revision, 2);
  const [x] = alumnos.paraDispositivo(d, org);
  assert.equal(x.nombre, 'Nora'); assert.ok(x.pin.hash);
  assert.equal(alumnos.vista(d.alumnos[0]).pin, undefined);
});

test('con identificación anónima no se admite ningún nombre real', () => {
  const { org, d } = nuevo('anonimo');
  alumnos.crear(d, org, [{ nombre: 'Nora Pérez' }, {}]);
  assert.ok(alumnos.paraDispositivo(d, org).every((a) => !/Nora/.test(a.nombre)));
});

test('se rechazan correos, repetidos, lotes enormes y cuentas de otro centro', () => {
  const { org, d } = nuevo();
  assert.throws(() => alumnos.crear(d, org, [{ nombre: 'a@b.es' }]), /nombre_no_valido/);
  const [a] = alumnos.crear(d, org, [{ nombre: 'Leo' }]);
  assert.throws(() => alumnos.crear(d, org, [{ nombre: 'leo' }]), /nombre_repetido/);
  assert.throws(() => alumnos.crear(d, org, Array(41).fill({})), /lote_no_valido/);
  assert.throws(() => alumnos.eliminar(d, { ...org, id: 'org_b' }, a.IdAlum), /no_encontrado/);
});

test('desactivar oculta la cuenta a los equipos y eliminar borra su progreso', () => {
  const { org, d } = nuevo();
  const [a] = alumnos.crear(d, org, [{ nombre: 'Leo' }]);
  d.progresos.push({ orgId: org.id, IdAlum: a.IdAlum, actualizadoEn: new Date().toISOString(), datos: { actividades: {} } });
  alumnos.editar(d, org, a.IdAlum, { activo: false });
  assert.equal(alumnos.paraDispositivo(d, org).length, 0);
  alumnos.eliminar(d, org, a.IdAlum);
  assert.equal(d.progresos.length, 0);
});

test('el instalador solo se ofrece completo y no se reinstala la misma versión', () => {
  const inst = require('../lib/education/core/instalador.js');
  assert.equal(inst.publicado({ archivo: 'PlacetaJuniorIO-Setup.exe', version: '', sha256: '' }).disponible, false);
  const pub = inst.publicado({ archivo: 'PlacetaJuniorIO-Setup.exe', version: '2.10.0', sha256: 'a'.repeat(64) });
  const { org, d } = nuevo(); act.crear(d, org, 'todos');
  const disp = { ...d.devices[0], plataforma: 'windows', appVersion: '2.9.0' };
  assert.equal(act.paraDispositivo(org, disp, pub).ruta, '/descargas/PlacetaJuniorIO-Setup.exe');
  assert.equal(act.paraDispositivo(org, { ...disp, appVersion: '2.10.0' }, pub), null);
});

test('la orden de actualización solo llega a equipos activos del centro y no admite datos extra', () => {
  const { org, d } = nuevo();
  assert.throws(() => act.crear(d, org, ['d2']), /sin_equipos/);
  const o = act.crear(d, org, 'todos');
  assert.deepEqual(Object.keys(o.equipos), ['d1']);
  const orden = act.paraDispositivo(org, d.devices[0]);
  assert.deepEqual(Object.keys(orden).sort(), ['canal', 'id', 'solicitadaEn']);
  assert.throws(() => act.informar(org, d.devices[0], { ordenId: o.id, estado: 'hackeado' }), /estado_no_valido/);
  act.informar(org, d.devices[0], { ordenId: o.id, estado: 'instalada' });
  assert.equal(act.paraDispositivo(org, d.devices[0]), null);
  assert.equal(panelDe(d, org).actualizacion.equipos.d1.estado, 'instalada');
});

test('el avatar es un código validado y hay uno por defecto', () => {
  const { org, d } = nuevo();
  const [a, b] = alumnos.crear(d, org, [{ nombre: 'Leo', avatar: 'p3h2c1r4x1' }, { nombre: 'Ana', avatar: '<script>' }]);
  assert.equal(a.avatar, 'p3h2c1r4x1');
  assert.equal(b.avatar, alumnos.AVATAR_DEFECTO);
  assert.throws(() => alumnos.editar(d, org, a.IdAlum, { avatar: 'p9h9' }), /avatar_no_valido/);
  alumnos.editar(d, org, a.IdAlum, { avatar: 'p0h7c6r7x3' });
  assert.equal(alumnos.vista(a).avatar, 'p0h7c6r7x3');
  a.avatar = 'zorro';
  assert.equal(alumnos.vista(a).avatar, alumnos.AVATAR_DEFECTO);
});
