const test = require('node:test');
const assert = require('node:assert');

Object.assign(process.env, { PLACETAID_CLIENT_ID: 'plid27_x', PLACETAID_CLIENT_SECRET: 's', APP_JUNIOR_SECRET: 'k'.repeat(40) });
const { junior, abrir, config } = require('../lib/app/handlers.js');

const respuesta = () => { const r = { setHeader() {}, status(c) { r.codigo = c; return r; }, json(j) { r.cuerpo = j; return r; } }; return r; };
const pasarela = (guion) => async (url, o) => {
  const [ok, cuerpo] = guion[url.split('/').pop()](JSON.parse(o.body));
  return { ok, json: async () => cuerpo };
};
const cifrada = 'A'.repeat(344);

test('el menor entra desde la app y, en un aparato nuevo, espera a su persona adulta', async () => {
  let res = respuesta();
  await junior({ body: { paso: 'entrar', dip: '87654321-x', claveCifrada: cifrada } }, res,
    pasarela({ login: (b) => { assert.equal(b.dip, '87654321X'); return [true, { stage: 'tutor_confirm', requestId: 'r1', pollToken: 't1', confirmationCode: 'ABCD1234' }]; } }));
  assert.equal(res.cuerpo.estado, 'confirmar');
  assert.equal(res.cuerpo.codigo, 'ABCD1234');
  const { espera } = res.cuerpo;

  res = respuesta();
  await junior({ body: { paso: 'consultar', espera } }, res, pasarela({ status: () => [true, { stage: 'waiting' }] }));
  assert.equal(res.cuerpo.estado, 'esperando');

  res = respuesta();
  await junior({ body: { paso: 'codigo', espera, codigo: '123456' } }, res, pasarela({
    'tutor-code': (b) => { assert.equal(b.requestId, 'r1'); return [true, { stage: 'approved' }]; },
    status: () => [true, { stage: 'complete', dip: '87654321X', name: 'Pau', trustToken: 'conf', guardianship: { tutorDip: '11111111A', fullName: 'Pau Puig', birthDate: '2018-03-02' } }]
  }));
  assert.equal(res.cuerpo.estado, 'dentro');
  assert.equal(res.cuerpo.aparato, 'conf');
  assert.equal(abrir(config(), 'sesion', res.cuerpo.sesion).d, '87654321X');
  assert.deepEqual(abrir(config(), 'sesion', res.cuerpo.sesion).a, { t: '11111111A', n: 'Pau Puig', b: '2018-03-02' });
  assert.doesNotMatch(JSON.stringify(res.cuerpo), /11111111A|2018-03-02/);
});

test('los errores de PlacetaID llegan a la app sin cerrar otras sesiones', async () => {
  await assert.rejects(junior({ body: { paso: 'entrar', dip: '87654321X', claveCifrada: cifrada } }, respuesta(),
    pasarela({ login: () => [false, { error: 'INVALID_CREDENTIALS' }] })), (e) => (e.status || e.estado) !== 401);
  await assert.rejects(junior({ body: { paso: 'consultar', espera: 'falsa' } }, respuesta(), pasarela({})));
});

test('todas las acciones de la app tienen su ruta publicada', () => {
  const { readFileSync } = require('node:fs');
  const { join } = require('node:path');
  const raiz = join(__dirname, '..');
  const codigo = readFileSync(join(raiz, 'lib/app/handlers.js'), 'utf8');
  const acciones = [...codigo.split('const ACCIONES = {')[1].split('\n};')[0].matchAll(/^  (\w+):/gm)].map((m) => m[1]);
  const ruta = JSON.parse(readFileSync(join(raiz, 'vercel.json'), 'utf8')).routes.find((r) => r.src.startsWith('/api/app/'));
  for (const accion of acciones) assert.match(`/api/app/${accion}`, new RegExp(`^${ruta.src}$`), accion);
});
