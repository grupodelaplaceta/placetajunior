'use strict';
// Placetas de la cuenta Junior. Todo pasa por PlacetaONE, que aplica las normas (límites, bloqueo,
// membresía, solo cuentas Junior y amigos aprobados). Las claves no salen de este servidor.
const crypto = require('node:crypto');
const { httpError } = require('../errores.js');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CODIGO = /^PZ-\d{4}-\d{4}$/;

function configPz(env = process.env) {
  const c = { url: String(env.PLACETAONE_URL || '').replace(/\/+$/, ''), clave: env.PLACETAONE_API_KEY, firma: env.PLACETAONE_SIGNING_SECRET };
  if (!c.url || !c.clave || !c.firma) throw httpError(503, 'placetas_no_configuradas');
  return c;
}

async function llamar(fetchImpl, url, opciones) {
  let r;
  try { r = await fetchImpl(url, { ...opciones, signal: AbortSignal.timeout(10000) }); } catch { throw httpError(502, 'sin_conexion'); }
  const j = await r.json().catch(() => ({}));
  if (r.ok) return j;
  // Los rechazos por normas traen un texto pensado para la persona; el resto no se muestra.
  if (r.status === 422 && typeof j.error === 'string') {
    const e = httpError(422, 'rechazado');
    e.aviso = j.error.slice(0, 200);
    throw e;
  }
  throw httpError(502, 'error_interno');
}

// Sesión de usuario de dos minutos, firmada, con los permisos justos.
async function sesionMenor(c, fetchImpl, dip, permisos) {
  const cuerpo = JSON.stringify({ dip, minutos: 2, permisos });
  const ts = Date.now();
  const j = await llamar(fetchImpl, `${c.url}/api/v1/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json', 'x-api-key': c.clave, 'x-timestamp': String(ts), 'x-nonce': crypto.randomBytes(18).toString('base64url'),
      'x-signature': crypto.createHmac('sha256', c.firma).update(`${ts}.${cuerpo}`).digest('hex')
    },
    body: cuerpo
  });
  return (ruta, datos, extra = {}) => llamar(fetchImpl, `${c.url}/api/v1/me/${ruta}`, {
    method: datos ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${j.token}`, ...extra },
    body: datos && JSON.stringify(datos)
  });
}

async function monedero(c, fetchImpl, dip) {
  const me = await sesionMenor(c, fetchImpl, dip, ['me:read']);
  const cuenta = (await me('accounts')).cuentas.find((x) => x.tipo === 'junior' && x.rol === 'holder');
  if (!cuenta) return { cuenta: null, movimientos: [], amigos: [] };
  const [m, a] = await Promise.all([me(`accounts/${encodeURIComponent(cuenta.iban)}/transactions?limite=20`), me('junior/amigos')]);
  return {
    cuenta: { codigo: cuenta.iban, saldo: Number(cuenta.saldo), disponible: Number(cuenta.disponible) },
    movimientos: m.movimientos.map((x) => ({ id: x.id, fecha: x.fecha, entra: x.sentido === 'credit', importe: Number(x.importe), concepto: x.memo || '' })),
    amigos: a.amigos.map((x) => ({ id: x.id, alias: x.alias, nombre: x.nombre, estado: x.estado }))
  };
}

// Tienda de Placeta Junior. El precio y el premio salen siempre del catálogo publicado, nunca de la app.
const CATALOGO = 'https://rsp.laplaceta.org/api/junior/actividades';
const ACTIVIDAD = /^[A-Za-z0-9_.-]{1,80}$/;
// Las actividades preparadas (pja-) van incluidas en la web: su premio sale de ese mismo código
const preparadas = require('../../public/js/pj-junior.js');
async function actividadDe(fetchImpl, id) {
  if (!ACTIVIDAD.test(id)) throw httpError(400, 'actividad_no_valida');
  const a = id.startsWith('pja-') ? preparadas.get(id) : (await llamar(fetchImpl, `${CATALOGO}/${encodeURIComponent(id)}`, {})).actividad;
  if (!a) throw httpError(404, 'no_encontrado');
  const pz = (campo) => Math.max(0, Math.round(Number(a[campo] ?? a.contenido?.[campo]) || 0));
  return { titulo: String(a.titulo || id).slice(0, 140), precio: pz('precio_licencia'), recompensa: pz('recompensa') };
}

async function tienda(c, fetchImpl, dip, b) {
  const id = String(b.actividad || '');
  const a = await actividadDe(fetchImpl, id);
  const pedir = (ruta, datos) => llamar(fetchImpl, `${c.url}/api/v1/bk/junior/${ruta}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': c.clave }, body: JSON.stringify({ dip, ...datos })
  });
  const compra = async () => (await pedir('compras', {})).compras.find((x) => x.ref === id);
  if (b.accion === 'acceso') {
    if (!a.precio) return { estado: 'libre', precio: 0 };
    return { estado: (await compra())?.estado || 'sin_comprar', precio: a.precio };
  }
  if (b.accion === 'comprar') {
    if (!a.precio) return { estado: 'libre', precio: 0 };
    const j = await pedir('compras', { ref: id, titulo: a.titulo, precio: a.precio });
    return { estado: j.estado, precio: a.precio };
  }
  if (!a.recompensa || (a.precio && (await compra())?.estado !== 'pagada')) return { premiado: false, importe: 0 };
  const j = await pedir('premios', { ref: id, importe: a.recompensa });
  return { premiado: j.premiado === true, importe: Number(j.importe) || 0 };
}

const importeValido = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 100000 && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

async function menor(c, fetchImpl, dip, b) {
  if (b.accion === 'amigo') {
    const codigo = String(b.codigo || '').trim().toUpperCase();
    const alias = String(b.alias || '').trim();
    if (!CODIGO.test(codigo)) throw httpError(400, 'codigo_no_valido');
    if (!alias || alias.length > 40) throw httpError(400, 'nombre_no_valido');
    const me = await sesionMenor(c, fetchImpl, dip, ['me:read', 'me:transfer']);
    const j = await me('junior/amigos', { iban: codigo, alias });
    return { ok: true, estado: j.amigo?.estado || 'pendiente' };
  }
  if (b.accion === 'enviar') {
    if (!UUID.test(String(b.amigo || '')) || !UUID.test(String(b.clave || ''))) throw httpError(400, 'envio_no_valido');
    if (!importeValido(b.importe)) throw httpError(400, 'importe_no_valido');
    const me = await sesionMenor(c, fetchImpl, dip, ['me:read', 'me:transfer']);
    await me('junior/enviar', { amigo: b.amigo, importe: b.importe, concepto: String(b.concepto || '').trim().slice(0, 80) }, { 'Idempotency-Key': b.clave });
    return { ok: true };
  }
  if (['acceso', 'comprar', 'premiar'].includes(b.accion)) return tienda(c, fetchImpl, dip, b);
  throw httpError(400, 'accion_no_valida');
}

// s: sesión de la app ya comprobada. El control parental no está aquí: lo lleva el tutor en PlacetaID.
async function placetas(req, res, s, fetchImpl = fetch) {
  if (s.r !== 'junior') throw httpError(403, 'sin_permiso');
  const c = configPz();
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.status(200).json(await monedero(c, fetchImpl, s.d));
    return res.status(200).json(await menor(c, fetchImpl, s.d, req.body || {}));
  } catch (e) {
    if (e.aviso) return res.status(422).json({ error: 'rechazado', aviso: e.aviso });
    throw e;
  }
}

module.exports = { placetas, configPz };
