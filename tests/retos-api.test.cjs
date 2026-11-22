const test = require('node:test');
const crypto = require('node:crypto');
process.env.PJ27_CLAVE_CIFRADO = crypto.randomBytes(32).toString('base64');
const assert = require('node:assert/strict');
const fakeGoogle = require('./fake-google.cjs');
const { idInterno } = require('../lib/auth.js');
const centros = require('../api/centros.js');

function invocar(fn, { metodo = 'GET', ruta, query = {}, cabeceras = {}, body } = {}) {
  return new Promise((resolve) => {
    const res = { statusCode: 200, cab: {}, status(c) { this.statusCode = c; return this; }, setHeader(k, v) { this.cab[k] = v; },
      json(o) { resolve({ status: this.statusCode, cuerpo: o }); return this; }, end() { resolve({ status: this.statusCode }); return this; } };
    Promise.resolve(fn({ method: metodo, query: { ...query, ruta }, headers: cabeceras, body }, res)).catch((e) => resolve({ status: 500, cuerpo: { error: e.message } }));
  });
}

// Base de datos en memoria con el subconjunto de PostgREST que usa el código (filtros eq/in/is/neq y embebidos)
function fakeBD(tablas) {
  const filtra = (fila, k, v) => {
    if (['select', 'order', 'limit'].includes(k)) return true;
    const [op, ...r] = v.split('.'); const val = decodeURIComponent(r.join('.'));
    if (op === 'eq') return String(fila[k]) === val;
    if (op === 'neq') return String(fila[k]) !== val;
    if (op === 'is') return String(fila[k]) === val;
    if (op === 'in') return val.replace(/^\(|\)$/g, '').split(',').includes(String(fila[k]));
    return true;
  };
  const fk = { pj_activity_submissions: ['attempt_id', 'id'], pj_activity_results: ['submission_id', 'id'] };
  const embeber = (fila, tabla, sel) => {
    const out = { ...fila };
    (sel.match(/pj_\w+\(/g) || []).forEach((m) => {
      const hijo = m.slice(0, -1); const [col, pk] = fk[hijo];
      out[hijo] = (tablas[hijo] || []).filter((h) => h[col] === fila[pk]).map((h) => embeber(h, hijo, sel.slice(sel.indexOf(m) + m.length)));
    });
    return out;
  };
  return async (url, o = {}) => {
    if (url === fakeGoogle.JWKS_URL) return { ok: true, json: async () => fakeGoogle.jwks() };
    const u = new URL(url); const tabla = u.pathname.split('/').pop();
    tablas[tabla] = tablas[tabla] || [];
    const filtros = [...u.searchParams.entries()];
    const coin = (f) => filtros.every(([k, v]) => filtra(f, k, v));
    const resp = (d, s = 200) => ({ ok: s < 300, status: s, text: async () => (d === undefined ? '' : JSON.stringify(d)) });
    const m = o.method || 'GET';
    if (m === 'GET') { const sel = u.searchParams.get('select') || ''; return resp(tablas[tabla].filter(coin).map((f) => embeber(f, tabla, sel))); }
    if (m === 'POST') {
      const filas = JSON.parse(o.body).map((f) => ({ id: crypto.randomUUID(), creada_en: new Date().toISOString(), enviada_en: new Date().toISOString(), ...(tabla === 'pj_activity_publications' ? { activa: true } : {}), ...f }));
      if (tabla === 'pj_activities' && filas.some((f) => tablas[tabla].some((x) => x.codigo === f.codigo))) return resp({ code: '23505' }, 409);
      tablas[tabla].push(...filas); return resp(filas, 201);
    }
    if (m === 'PATCH') { const c = JSON.parse(o.body); const hit = tablas[tabla].filter(coin); hit.forEach((f) => Object.assign(f, c)); return resp(hit); }
    if (m === 'DELETE') { tablas[tabla] = tablas[tabla].filter((f) => !coin(f)); return resp(null, 204); }
    return resp(null, 405);
  };
}

test('retos: ciclo completo sin cuentas de alumnado (crear, publicar con código, entregar, resultados, verificar)', async () => {
  const env = { g: process.env.GOOGLE_CLIENT_ID, u: process.env.SUPABASE_URL, k: process.env.SUPABASE_SECRET_KEY };
  const original = global.fetch;
  process.env.GOOGLE_CLIENT_ID = fakeGoogle.CLIENT_ID; process.env.SUPABASE_URL = 'https://bd.test'; process.env.SUPABASE_SECRET_KEY = 'k';
  const orgId = crypto.randomUUID(), docente = idInterno('docente-1');
  const tablas = {
    PJ27_organizaciones: [{ id: orgId, nombre: 'CEIP Prueba', codigo_centro: 'PJ-1', estado: 'activo' }],
    PJ27_miembros: [{ org_id: orgId, user_id: docente, email: 'd@x.test', rol: 'docente' }]
  };
  global.fetch = fakeBD(tablas);
  const auth = { authorization: `Bearer ${fakeGoogle.emitir({ sub: 'docente-1' })}` };
  try {
    const sin = await invocar(centros, { ruta: 'retos', query: { orgId } });
    assert.equal(sin.status, 401);

    const crear = await invocar(centros, { metodo: 'POST', ruta: 'retos', query: { orgId }, cabeceras: auth, body: {
      nombre: 'Mi primera web', etapa: 'kids', modalidad: 'proyecto', pide_identificador: true,
      requisitos: [{ tipo: 'bloque', bloque: 'titulo', etiqueta: 'Un título', params: { texto: true } }, { tipo: 'bloque', bloque: 'boton', etiqueta: 'Un botón' }] } });
    assert.equal(crear.status, 201);
    const { id, codigo } = crear.cuerpo.reto;
    assert.match(codigo, /^WEB-[A-Z2-9]{4}$/);

    assert.equal((await invocar(centros, { ruta: 'code-reto', query: { codigo } })).status, 404, 'borrador no es público');
    const pub = await invocar(centros, { metodo: 'POST', ruta: 'retos-publicar', query: { orgId, id }, cabeceras: auth, body: { accion: 'publicar', ambito: 'codigo' } });
    assert.equal(pub.status, 200);
    const acceso = pub.cuerpo.codigoAcceso;
    assert.match(acceso, /^[A-Z2-9]{8}$/);
    assert.ok(!tablas.pj_activity_publications[0].acceso_hash.includes(acceso), 'solo se guarda el hash');

    assert.equal((await invocar(centros, { ruta: 'code-reto', query: { codigo } })).status, 403);
    assert.equal((await invocar(centros, { ruta: 'code-reto', query: { codigo, c: 'MALCODIG' } })).status, 403);
    const vis = await invocar(centros, { ruta: 'code-reto', query: { codigo, c: acceso } });
    assert.equal(vis.status, 200);
    assert.equal(vis.cuerpo.reto.requisitos.length, 2);

    const prog = { bloques: [{ id: 'a', tipo: 'inicio', params: {}, hijos: [{ id: 'b', tipo: 'titulo', params: { texto: 'Hola' }, hijos: [] }] }, { id: 'c', tipo: 'boton', params: { texto: 'Suelto' }, hijos: [] }] };
    const sinId = await invocar(centros, { metodo: 'POST', ruta: 'code-entrega', query: { codigo }, body: { intento: 'ABC234', programa: prog, acceso } });
    assert.equal(sinId.status, 400);
    assert.equal(sinId.cuerpo.error, 'identificador_obligatorio');
    const email = await invocar(centros, { metodo: 'POST', ruta: 'code-entrega', query: { codigo }, body: { intento: 'ABC234', programa: prog, acceso, identificador: 'ana@correo.com' } });
    assert.equal(email.cuerpo.error, 'identificador_no_valido');

    const ent = await invocar(centros, { metodo: 'POST', ruta: 'code-entrega', query: { codigo }, body: { intento: 'ABC234', programa: prog, acceso, identificador: '3A-14' } });
    assert.equal(ent.status, 200);
    assert.equal(ent.cuerpo.resultado.cumplidos, 1, 'el botón suelto no cuenta');
    assert.equal(ent.cuerpo.resultado.superado, false);
    assert.equal(ent.cuerpo.comprobante, undefined, 'ya no hay comprobante');
    assert.ok(!/ip|user.?agent|nombre_alumno|email_alumno|firma/i.test(JSON.stringify(tablas.pj_activity_attempts) + JSON.stringify(tablas.pj_activity_results)));
    assert.ok(JSON.stringify(tablas).includes('3A-14'));

    const res = await invocar(centros, { ruta: 'retos-resultados', query: { orgId, id }, cabeceras: auth });
    assert.equal(res.status, 200);
    assert.equal(res.cuerpo.resumen.intentos, 1);
    assert.equal(res.cuerpo.entregas[0].identificador, '3A-14');
    assert.equal(res.cuerpo.porRequisito[0].porcentaje, 100);
    assert.equal(res.cuerpo.porRequisito[1].porcentaje, 0);
    const vista = await invocar(centros, { ruta: 'retos-resultados', query: { orgId, id, entrega: res.cuerpo.entregas[0].entregaId }, cabeceras: auth });
    assert.ok(vista.cuerpo.salida && Array.isArray(vista.cuerpo.salida.nodos), 'el docente ve la página como datos');
    assert.equal(vista.cuerpo.html, undefined);

    // Otro centro no puede tocar este reto
    const otro = crypto.randomUUID();
    tablas.PJ27_organizaciones.push({ id: otro, nombre: 'Otro', codigo_centro: 'PJ-2', estado: 'activo' });
    tablas.PJ27_miembros.push({ org_id: otro, user_id: docente, email: 'd@x.test', rol: 'docente' });
    assert.equal((await invocar(centros, { metodo: 'POST', ruta: 'retos-publicar', query: { orgId: otro, id }, cabeceras: auth, body: { accion: 'cerrar' } })).status, 404);

    await invocar(centros, { metodo: 'POST', ruta: 'retos-publicar', query: { orgId, id }, cabeceras: auth, body: { accion: 'cerrar' } });
    assert.equal((await invocar(centros, { ruta: 'code-reto', query: { codigo, c: acceso } })).status, 404);
  } finally {
    global.fetch = original;
    Object.entries({ GOOGLE_CLIENT_ID: env.g, SUPABASE_URL: env.u, SUPABASE_SECRET_KEY: env.k }).forEach(([k, v]) => { if (v === undefined) delete process.env[k]; else process.env[k] = v; });
  }
});

test('retos oficiales: se sirven, pero no se entregan al servidor (se guardan en el navegador)', async () => {
  const r = await invocar(centros, { ruta: 'code-reto', query: { codigo: 'web-001' } });
  assert.equal(r.status, 200);
  const e = await invocar(centros, { metodo: 'POST', ruta: 'code-entrega', query: { codigo: 'WEB-001' }, body: { intento: 'ABC234', programa: { bloques: [] } } });
  assert.equal(e.status, 404);
});

test('tope por reto: demasiados intentos nuevos en una hora devuelven 429', async () => {
  const env = { g: process.env.GOOGLE_CLIENT_ID, u: process.env.SUPABASE_URL, k: process.env.SUPABASE_SECRET_KEY };
  const original = global.fetch;
  process.env.SUPABASE_URL = 'https://bd.test'; process.env.SUPABASE_SECRET_KEY = 'k';
  const actId = crypto.randomUUID();
  const tablas = {
    pj_activities: [{ id: actId, codigo: 'WEB-ZZZZ', nombre: 'Prueba', etapa: 'kids', modalidad: 'libre', dificultad: 'basica', objetivo: '', instrucciones: '', config: {}, estado: 'publicada' }],
    pj_activity_publications: [{ activity_id: actId, ambito: 'publico', activa: true }],
    pj_activity_requirements: [{ activity_id: actId, orden: 1, definicion: { id: 'r1', tipo: 'bloque', bloque: 'inicio', etiqueta: 'x' } }],
    pj_activity_attempts: Array.from({ length: 401 }, (_, i) => ({ id: crypto.randomUUID(), activity_id: actId, intento_ref: 'AAAAA' + (i % 8 + 2), creado_en: new Date().toISOString(), n_entregas: 1 }))
  };
  global.fetch = fakeBD(tablas);
  try {
    const e = await invocar(centros, { metodo: 'POST', ruta: 'code-entrega', query: { codigo: 'WEB-ZZZZ' }, body: { intento: 'QQQQQQ', programa: { bloques: [] } } });
    assert.equal(e.status, 429);
    assert.equal(e.cuerpo.error, 'actividad_saturada');
  } finally {
    global.fetch = original;
    Object.entries({ GOOGLE_CLIENT_ID: env.g, SUPABASE_URL: env.u, SUPABASE_SECRET_KEY: env.k }).forEach(([k, v]) => { if (v === undefined) delete process.env[k]; else process.env[k] = v; });
  }
});

test('validación: reto sin requisitos o con bloque inventado se rechaza', async () => {
  const V = require('../lib/code/validacion.js');
  assert.throws(() => V.validarReto({ nombre: 'Algo', etapa: 'kids', modalidad: 'libre', requisitos: [] }));
  assert.throws(() => V.validarReto({ nombre: 'Algo', etapa: 'kids', modalidad: 'libre', requisitos: [{ tipo: 'bloque', bloque: 'virus', etiqueta: 'x' }] }));
  assert.throws(() => V.validarReto({ nombre: 'Algo', etapa: 'kids', modalidad: 'guiado', requisitos: [{ tipo: 'bloque', bloque: 'titulo', etiqueta: 'x' }] }), /reto_no_valido/);
  assert.doesNotThrow(() => V.validarReto({ nombre: 'Algo', etapa: 'pro', modalidad: 'obligatorio', bloques_permitidos: ['boton'], bloques_obligatorios: ['boton', 'al_pulsar'], requisitos: [] }));
});
