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
  throw httpError(400, 'accion_no_valida');
}

// El tutor: PlacetaONE vuelve a comprobar que su DIP es el tutor principal de la cuenta.
async function tutor(c, fetchImpl, dip, datos) {
  return (await llamar(fetchImpl, `${c.url}/api/v1/bk/junior/tutor`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': c.clave },
    body: JSON.stringify({ ...datos, tutor_dip: dip })
  })).resultado;
}

function accionTutor(b) {
  const limite = (v) => {
    if (v === null || v === undefined) return null;
    if (v !== 0 && !importeValido(v)) throw httpError(400, 'importe_no_valido');
    return v;
  };
  if (b.accion === 'control' && CODIGO.test(b.codigo) && typeof b.bloqueada === 'boolean') {
    return { accion: 'control', iban: b.codigo, bloqueada: b.bloqueada, limiteOperacion: limite(b.limiteOperacion), limiteDia: limite(b.limiteDia), limiteMes: limite(b.limiteMes) };
  }
  if (b.accion === 'amigo' && UUID.test(String(b.id || '')) && typeof b.aprobar === 'boolean') return { accion: 'amigo', id: b.id, aprobar: b.aprobar };
  if (b.accion === 'modo' && CODIGO.test(b.codigo) && typeof b.aprobar === 'boolean') return { accion: 'modo', iban: b.codigo, aprobar: b.aprobar };
  if (b.accion === 'cuota' && CODIGO.test(b.codigo)) return { accion: 'cuota', iban: b.codigo };
  throw httpError(400, 'accion_no_valida');
}

// s: sesión de la app ya comprobada ({ r: 'junior' | 'tutor', d: DIP })
async function placetas(req, res, s, fetchImpl = fetch) {
  const c = configPz();
  res.setHeader('Cache-Control', 'no-store');
  const b = req.body || {};
  try {
    if (s.r === 'tutor') {
      if (req.method === 'GET') return res.status(200).json({ cuentas: await tutor(c, fetchImpl, s.d, { accion: 'panel' }) });
      const hecho = await tutor(c, fetchImpl, s.d, accionTutor(b));
      if (b.accion === 'cuota' && hecho && hecho.renewed === false) return res.status(422).json({ error: 'rechazado', aviso: 'No se ha podido pagar la cuota: revisa el saldo.' });
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'GET') return res.status(200).json(await monedero(c, fetchImpl, s.d));
    return res.status(200).json(await menor(c, fetchImpl, s.d, b));
  } catch (e) {
    if (e.aviso) return res.status(422).json({ error: 'rechazado', aviso: e.aviso });
    throw e;
  }
}

module.exports = { placetas, configPz, accionTutor };
