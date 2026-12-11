'use strict';
// Premios de las actividades de Nadal: stock, reserva al empezar, vale al ganar y entrega en el puesto.
// El público no tiene cuentas; la administración usa la misma cuenta de Google que Contenidos (ADMIN_USER).
const crypto = require('node:crypto');
const { rpc, rest, eq, auditar } = require('../supabase.js');
const { exigirUsuario } = require('../auth.js');
const { httpError, envolver, metodoNoPermitido } = require('../errores.js');
const { administradores } = require('../education/contenido/handlers.js');

const PREMIOS = ['floc', 'regal', 'galeta'];
const POCAS = 5; // por debajo de este número se avisa de que quedan pocas unidades
const DISP_OK = /^[a-f0-9-]{32,40}$/;
const UUID_OK = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const LETRAS = 'ACDEFGHJKMNPQRTUVWXY34679'; // sin caracteres que se confundan

const huella = (d) => crypto.createHash('sha256').update('nadal:' + d).digest('hex');
const codigo = () => Array.from({ length: 6 }, () => LETRAS[crypto.randomInt(LETRAS.length)]).join('');

// Freno sencillo por instancia. En el recinto muchas familias comparten IP, por eso el margen es amplio.
const cuentas = new Map();
function freno(req, ahora = Date.now()) {
  const ip = String((req.headers && (req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0])) || '');
  let c = cuentas.get(ip);
  if (!c || ahora >= c.fin) { if (cuentas.size > 5000) cuentas.clear(); c = { n: 0, fin: ahora + 600000 }; cuentas.set(ip, c); }
  if (++c.n > 1500) throw httpError(429, 'demasiadas_peticiones');
}

function nivel(f) {
  if (!f.activo) return 'cerrado';
  if (f.libres <= 0) return f.reservados > 0 ? 'todo_reservado' : 'agotado';
  return f.libres < POCAS ? 'pocas' : 'disponible';
}

// Público: solo el estado de cada premio, sin cifras
const estado = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  const filas = await rpc('pj_premios_estado', {});
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ premios: Object.fromEntries(filas.map((f) => [f.premio, nivel(f)])) });
});

const accion = envolver(async (req, res) => {
  if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
  freno(req);
  const b = req.body || {};
  const que = String(req.query.accion || '');
  if (!DISP_OK.test(String(b.dispositivo || ''))) throw httpError(400, 'campo_invalido', { campo: 'dispositivo' });
  const disp = huella(b.dispositivo);
  res.setHeader('Cache-Control', 'no-store');
  if (que === 'reservar' || que === 'ganar') {
    if (!PREMIOS.includes(b.premio)) throw httpError(400, 'campo_invalido', { campo: 'premio' });
    const r = que === 'reservar'
      ? await rpc('pj_vale_reservar', { p_premio: b.premio, p_disp: disp })
      : await rpc('pj_vale_ganar', { p_premio: b.premio, p_disp: disp, p_codigo: codigo() });
    return res.status(200).json(r);
  }
  if (que === 'latido' || que === 'liberar') {
    if (!UUID_OK.test(String(b.id || ''))) throw httpError(400, 'campo_invalido', { campo: 'id' });
    return res.status(200).json(await rpc('pj_vale_' + que, { p_id: b.id, p_disp: disp }));
  }
  throw httpError(404, 'ruta_no_encontrada');
});

async function exigirAdmin(req) {
  const u = await exigirUsuario(req);
  if (!u.email || !administradores().includes(String(u.email).toLowerCase())) throw httpError(403, 'no_autorizado');
  return u;
}

const admin = envolver(async (req, res) => {
  const que = String(req.query.accion || '');
  const metodo = que === 'estado' ? 'GET' : 'POST';
  if (req.method !== metodo) return metodoNoPermitido(res, metodo);
  const u = await exigirAdmin(req);
  const b = req.body || {};
  res.setHeader('Cache-Control', 'no-store');
  if (que === 'estado') {
    const filas = await rpc('pj_premios_estado', {});
    return res.status(200).json({ premios: filas.map((f) => ({ ...f, nivel: nivel(f) })) });
  }
  if (que === 'guardar') {
    if (!PREMIOS.includes(b.premio)) throw httpError(400, 'campo_invalido', { campo: 'premio' });
    if (b.total !== undefined && (!Number.isInteger(b.total) || b.total < 0 || b.total > 100000)) throw httpError(400, 'campo_invalido', { campo: 'total' });
    if (typeof b.activo !== 'boolean') throw httpError(400, 'campo_invalido', { campo: 'activo' });
    const cuerpo = b.total === undefined ? { activo: b.activo } : { total: b.total, activo: b.activo };
    await rest('PATCH', 'pj_premios', { filtros: `?premio=${eq(b.premio)}`, cuerpo });
    await auditar(u.email, 'premio_stock', { premio: b.premio, ...cuerpo });
    return res.status(200).json({ ok: true });
  }
  if (que === 'ajustar') {
    if (!PREMIOS.includes(b.premio)) throw httpError(400, 'campo_invalido', { campo: 'premio' });
    const delta = b.delta === undefined ? 0 : b.delta, libres = b.libres === undefined ? null : b.libres;
    if (!Number.isInteger(delta) || Math.abs(delta) > 100000) throw httpError(400, 'campo_invalido', { campo: 'delta' });
    if (libres !== null && (!Number.isInteger(libres) || libres < 0 || libres > 100000)) throw httpError(400, 'campo_invalido', { campo: 'libres' });
    const r = await rpc('pj_premio_ajustar', { p_premio: b.premio, p_delta: delta, p_libres: libres });
    if (r.estado === 'ok') await auditar(u.email, 'premio_stock', { premio: b.premio, delta, libres, total: r.total });
    return res.status(200).json(r);
  }
  if (que === 'entregar') {
    const c = String(b.codigo || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(c)) throw httpError(400, 'campo_invalido', { campo: 'codigo' });
    const r = await rpc('pj_vale_entregar', { p_codigo: c });
    if (r.estado === 'entregado') await auditar(u.email, 'premio_entregado', { premio: r.premio });
    return res.status(200).json(r);
  }
  throw httpError(404, 'ruta_no_encontrada');
});

module.exports = { estado, accion, admin, nivel, POCAS };
