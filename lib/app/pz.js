'use strict';
// Placetas de la cuenta Junior. Todo pasa por PlacetaONE, que aplica las normas (límites, bloqueo,
// membresía, solo cuentas Junior y amigos aprobados). Las claves no salen de este servidor.
const crypto = require('node:crypto');
const { httpError } = require('../errores.js');
const supabase = require('../supabase.js');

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

// La cuenta Junior la abre este servidor con los datos que firma PlacetaID: a: { t: DIP del tutor, n: nombre, b: nacimiento }.
// El banco no la duplica si ya existe. Devuelve si ha quedado abierta.
async function abrirCuenta(dip, a, fetchImpl = fetch, c = configPz()) {
  if (!a?.t || !a.n || !a.b) return false;
  try {
    await llamar(fetchImpl, `${c.url}/api/v1/bk/junior`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': c.clave },
      body: JSON.stringify({ dip, tutor_dip: a.t, nombre: a.n, nacimiento: a.b })
    });
    return true;
  } catch (e) { console.error('[pz] cuenta Junior sin abrir:', e.message); return false; }
}

async function monedero(c, fetchImpl, dip, alta) {
  const buscar = async () => {
    const me = await sesionMenor(c, fetchImpl, dip, ['me:read']);
    return { me, cuenta: (await me('accounts')).cuentas.find((x) => x.tipo === 'junior' && x.rol === 'holder') };
  };
  // Sin cuenta, el banco puede no conocer aún a la persona y negar la sesión: se abre y se vuelve a mirar
  let r = null, fallo = null;
  try { r = await buscar(); } catch (e) { fallo = e; }
  if (!r?.cuenta && await abrirCuenta(dip, alta, fetchImpl, c)) { r = await buscar(); fallo = null; }
  if (fallo) throw fallo;
  const { me, cuenta } = r;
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
// Los niveles de Code dan estrellas y puntos, sin premio propio
const nivelesCode = new Set([].concat(...['actividades', 'mayores'].map((k) => require('../../public/data/niveles-code.json')[k])).map((n) => n.id));
async function actividadDe(fetchImpl, id) {
  if (!ACTIVIDAD.test(id)) throw httpError(400, 'actividad_no_valida');
  if (nivelesCode.has(id)) return { titulo: id, precio: 0, recompensa: 0 };
  const a = id.startsWith('pja-') ? preparadas.get(id) : (await llamar(fetchImpl, `${CATALOGO}/${encodeURIComponent(id)}`, {})).actividad;
  if (!a) throw httpError(404, 'no_encontrado');
  const pz = (campo) => Math.max(0, Math.round(Number(a[campo] ?? a.contenido?.[campo]) || 0));
  return { titulo: String(a.titulo || id).slice(0, 140), precio: pz('precio_licencia'), recompensa: pz('recompensa') };
}

// Puntos y estrellas. Se guardan aunque el banco no responda; de cada actividad cuenta el mejor resultado.
const entero = (v, max) => Math.min(max, Math.max(0, Math.trunc(Number(v)) || 0));
async function guardarPuntos(bd, menorId, b) {
  if (!menorId || !ACTIVIDAD.test(String(b.actividad || ''))) return false;
  const [v, r, e] = [entero(b.verdes, 60), entero(b.rojos, 60), entero(b.estrellas, 3)];
  if (!v && !r && !e) return true;
  try {
    await bd.rpc('pj_puntos_guardar', { p_menor: menorId, p_actividad: String(b.actividad), p_verdes: v, p_rojos: r, p_estrellas: e });
    return true;
  } catch { return false; }
}
const resumenPuntos = async (bd, menorId) => { try { return await bd.rpc('pj_puntos_resumen', { p_menor: menorId }); } catch { return null; } };

// 10 puntos (verdes o rojos) = 1 Pz. Un cambio a medias se termina con la misma referencia, así que nunca se paga dos veces.
async function canjear(c, fetchImpl, dip, bd, menorId) {
  if (!menorId) throw httpError(403, 'sin_permiso');
  let importe = 0;
  for (const tipo of ['verdes', 'rojos']) {
    const t = await bd.rpc('pj_canje_empezar', { p_menor: menorId, p_tipo: tipo });
    if (!(t.hasta > t.desde)) continue;
    try {
      await llamar(fetchImpl, `${c.url}/api/v1/bk/junior/premios`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': c.clave },
        body: JSON.stringify({ dip, ref: `canje-${tipo}-${t.desde}-${t.hasta}`, importe: t.hasta - t.desde })
      });
    } catch { return { importe, espera: true }; } // los puntos siguen ahí: se vuelve a intentar
    await bd.rpc('pj_canje_acabar', { p_menor: menorId, p_tipo: tipo, p_hasta: t.hasta });
    importe += t.hasta - t.desde;
  }
  return { importe, espera: false };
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

async function menor(c, fetchImpl, dip, b, bd, menorId) {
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
  if (b.accion === 'canjear') return canjear(c, fetchImpl, dip, bd, menorId);
  if (b.accion === 'premiar') {
    const a = await actividadDe(fetchImpl, String(b.actividad || '')); // solo actividades que existen
    const puntos = await guardarPuntos(bd, menorId, b);
    if (!a.recompensa) return { premiado: false, importe: 0, puntos };
    // Sin cuenta o sin fondos el premio queda en espera: la app lo vuelve a pedir
    try { return { ...await tienda(c, fetchImpl, dip, b), puntos }; } catch { return { premiado: false, importe: 0, puntos, espera: true }; }
  }
  if (['acceso', 'comprar'].includes(b.accion)) return tienda(c, fetchImpl, dip, b);
  throw httpError(400, 'accion_no_valida');
}

// s: sesión de la app ya comprobada. El control parental no está aquí: lo lleva el tutor en PlacetaID.
async function placetas(req, res, s, fetchImpl = fetch, bd = supabase, menorId = '') {
  if (s.r !== 'junior') throw httpError(403, 'sin_permiso');
  const c = configPz();
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const [m, puntos] = await Promise.all([monedero(c, fetchImpl, s.d, s.a), resumenPuntos(bd, menorId)]);
      return res.status(200).json({ ...m, puntos });
    }
    return res.status(200).json(await menor(c, fetchImpl, s.d, req.body || {}, bd, menorId));
  } catch (e) {
    if (e.aviso) return res.status(422).json({ error: 'rechazado', aviso: e.aviso });
    throw e;
  }
}

module.exports = { placetas, configPz, abrirCuenta };
