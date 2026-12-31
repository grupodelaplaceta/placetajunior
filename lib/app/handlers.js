'use strict';
// App Android de Placeta Junior: acceso con PlacetaID y alta Junior pedida por el tutor.
// El servidor nunca puede leer contraseñas: la del menor llega cifrada con la clave pública de PlacetaID. PlacetaID devuelve un código al servidor; el servidor entrega a la app
// un vale de un par de minutos que solo sirve con el secreto que ella misma generó (como PKCE).
// Normativa: menores de 16 entran solo por la pasarela de PlacetaID; su alta la hace el tutor (18+) y el DIP
// lo asigna PlacetaID, nunca esta aplicación.
const crypto = require('node:crypto');
const { httpError, metodoNoPermitido } = require('../errores.js');
const { placetas, abrirCuenta } = require('./pz.js');

const WEB = 'https://junior.laplaceta.org';
const APP = 'placetajunior://acceso';
const VERSION_LEGAL = 'web-2026-12';
const DURA = { estado: 10 * 60, vale: 2 * 60, espera: 5 * 60, junior: 7 * 24 * 3600, tutor: 15 * 60 };
const RETO = /^[A-Za-z0-9_-]{43}$/;
const NOMBRE = /^[\p{L}\p{M}][\p{L}\p{M} .'’·-]{0,59}$/u;

function config(env = process.env) {
  const c = {
    cliente: env.PLACETAID_CLIENT_ID,
    secreto: env.PLACETAID_CLIENT_SECRET,
    clave: env.APP_JUNIOR_SECRET,
    placetaid: (env.PLACETAID_URL || 'https://placetaid-web-plan2027.vercel.app').replace(/\/+$/, ''),
    vuelta: `${WEB}/api/app/callback`
  };
  if (!c.cliente || !c.secreto || !c.clave || c.clave.length < 32) throw httpError(503, 'app_no_configurada');
  return c;
}

// Vales cifrados y autenticados (AES-256-GCM). El tipo va en la clave: un vale no sirve como sesión.
const llave = (c, tipo) => crypto.createHash('sha256').update(`${tipo}|${c.clave}`).digest();
function sellar(c, tipo, datos, ahora = Date.now()) {
  const iv = crypto.randomBytes(12);
  const x = crypto.createCipheriv('aes-256-gcm', llave(c, tipo), iv);
  const cuerpo = Buffer.concat([x.update(JSON.stringify({ ...datos, exp: ahora + DURA[tipo === 'sesion' ? datos.r : tipo] * 1000 })), x.final()]);
  return Buffer.concat([iv, x.getAuthTag(), cuerpo]).toString('base64url');
}
function abrir(c, tipo, vale, ahora = Date.now()) {
  try {
    const b = Buffer.from(String(vale || ''), 'base64url');
    const x = crypto.createDecipheriv('aes-256-gcm', llave(c, tipo), b.subarray(0, 12));
    x.setAuthTag(b.subarray(12, 28));
    const d = JSON.parse(Buffer.concat([x.update(b.subarray(28)), x.final()]).toString('utf8'));
    return d.exp > ahora ? d : null;
  } catch { return null; }
}

// Identificador opaco y estable de un menor: sirve a la app para reconocer su perfil sin guardar el DIP.
const perfilDe = (c, dip) => (dip ? crypto.createHmac('sha256', llave(c, 'perfil')).update(String(dip).toUpperCase()).digest('base64url').slice(0, 16) : '');

const retoDe = (secreto) => crypto.createHash('sha256').update(String(secreto || '')).digest('base64url');

function redirigir(res, destino) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Location', destino);
  return res.status(302).end();
}

// 1) La app abre esta dirección en el navegador y se la lleva a la pasarela de PlacetaID.
function acceso(req, res) {
  const c = config();
  const reto = String(req.query.reto || '');
  const modo = req.query.modo === 'tutor' ? 'tutor' : 'entrar';
  if (!RETO.test(reto)) throw httpError(400, 'reto_no_valido');
  const u = new URL(`${c.placetaid}/`);
  u.searchParams.set('client_id', c.cliente);
  u.searchParams.set('redirect_uri', c.vuelta);
  // Cada botón de la app lleva a su entrada: el menor a Placeta Junior y el adulto a PlacetaID
  u.searchParams.set('account', modo === 'tutor' ? 'id' : 'junior');
  u.searchParams.set('state', sellar(c, 'estado', { reto, modo }));
  return redirigir(res, u.toString());
}

// Quién puede entrar en cada modo. Sin dato de edad no se deja pasar.
function motivoRechazo(modo, claims) {
  if (!claims || claims.login_correct !== true || !claims.dip) return 'sin_identidad';
  if (modo === 'tutor') return claims.over_18 === true ? '' : 'tutor_menor';
  return claims.over_16 === false ? '' : 'solo_junior';
}

// 2) PlacetaID devuelve aquí el código; se canjea en el servidor y se vuelve a la app.
async function callback(req, res, fetchImpl = fetch) {
  const c = config();
  const estado = abrir(c, 'estado', req.query.state);
  if (!estado) throw httpError(400, 'estado_no_valido');
  const fallo = (motivo) => redirigir(res, `${APP}?error=${motivo}`);
  if (!req.query.code) return fallo('cancelado');
  let claims;
  try {
    const r = await fetchImpl(`${c.placetaid}/api/public/exchange`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: c.cliente, client_secret: c.secreto, code: String(req.query.code), redirect_uri: c.vuelta })
    });
    if (!r.ok) return fallo('acceso_no_valido');
    claims = (await r.json()).claims;
  } catch { return fallo('sin_conexion'); }
  const motivo = motivoRechazo(estado.modo, claims);
  if (motivo) return fallo(motivo);
  const vale = sellar(c, 'vale', {
    reto: estado.reto,
    r: estado.modo === 'tutor' ? 'tutor' : 'junior',
    n: String(claims.name || '').trim().slice(0, 40),
    d: String(claims.dip).toUpperCase()
  });
  return redirigir(res, `${APP}?vale=${vale}`);
}

// 3) La app cambia el vale por su sesión demostrando que es quien empezó el acceso.
function sesion(req, res) {
  const c = config();
  const b = req.body || {};
  const v = abrir(c, 'vale', b.vale);
  if (!v || retoDe(b.secreto) !== v.reto) throw httpError(401, 'vale_no_valido');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ sesion: sellar(c, 'sesion', { r: v.r, n: v.n, d: v.d }), rol: v.r, nombre: v.n, perfil: v.r === 'junior' ? perfilDe(c, v.d) : '' });
}

function exigirSesion(req, rol) {
  const c = config();
  const s = abrir(c, 'sesion', String(req.headers.authorization || '').replace(/^Bearer /, ''));
  if (!s) throw httpError(401, 'sesion_no_valida');
  if (rol && s.r !== rol) throw httpError(403, 'sin_permiso');
  return s;
}

function edad(fecha, hoy = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
  const n = new Date(`${fecha}T00:00:00Z`);
  if (Number.isNaN(n.getTime()) || n.toISOString().slice(0, 10) !== fecha || n > hoy) return null;
  const antes = hoy.getUTCMonth() < n.getUTCMonth() || (hoy.getUTCMonth() === n.getUTCMonth() && hoy.getUTCDate() < n.getUTCDate());
  return hoy.getUTCFullYear() - n.getUTCFullYear() - (antes ? 1 : 0);
}

// Alta Junior: la pide el tutor identificado. La guarda y resuelve PlacetaID (Control Parental), que asigna el DIP.
// Placeta Junior no conserva los datos del alta; solo puntos y estrellas con un identificador opaco (0008_pj_puntos.sql).
const ERRORES_ALTA = {
  INVALID_PERSONAL_NAME: [400, 'nombre_no_valido'], INVALID_BIRTH_DATE: [400, 'fecha_no_valida'], NOT_A_MINOR: [400, 'ya_no_es_junior'],
  ALREADY_REQUESTED: [409, 'ya_solicitada'], INVALID_PASSWORD: [400, 'clave_no_valida'], TOO_MANY_REQUESTS: [429, 'demasiadas_solicitudes'],
  TUTOR_LOGIN_REQUIRED: [401, 'sesion_no_valida'], TUTOR_NOT_VALID: [403, 'tutor_menor'], PARENTAL_NOT_ALLOWED: [503, 'app_no_configurada']
};
async function alta(req, res, fetchImpl = fetch) {
  const s = exigirSesion(req, 'tutor');
  const c = config();
  res.setHeader('Cache-Control', 'no-store');
  const pedir = async (ruta, datos) => {
    const r = await fetchImpl(`${c.placetaid}/api/public/parental/${ruta}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: c.cliente, client_secret: c.secreto, tutor_dip: s.d, ...datos })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const [estado, codigo] = ERRORES_ALTA[j.error] || [502, 'error_interno']; throw httpError(estado, codigo); }
    return j;
  };
  if (req.method === 'GET') return res.status(200).json({ altas: (await pedir('requests/list', {})).requests.map((a) => ({ ...a, perfil: perfilDe(c, a.dip) })) });
  const b = req.body || {};
  const limpio = (v) => String(v || '').trim().replace(/\s+/g, ' ');
  const nombre = limpio(b.nombre);
  const apellidos = limpio(b.apellidos);
  if (!NOMBRE.test(nombre) || !NOMBRE.test(apellidos)) throw httpError(400, 'nombre_no_valido');
  const e = edad(String(b.nacimiento || ''));
  if (e === null || e < 3) throw httpError(400, 'fecha_no_valida');
  if (e >= 16) throw httpError(400, 'ya_no_es_junior');
  if (b.aceptaTerminos !== true || b.aceptaPrivacidad !== true || b.declaraTutela !== true) throw httpError(400, 'faltan_aceptaciones');
  if (typeof b.claveCifrada !== 'string' || !/^[A-Za-z0-9+/=]{100,700}$/.test(b.claveCifrada)) throw httpError(400, 'clave_no_valida');
  const hecho = await pedir('requests', { encrypted_password: b.claveCifrada, name: nombre, surname: apellidos, birth_date: b.nacimiento, terms_version: VERSION_LEGAL, privacy_version: VERSION_LEGAL, declares_guardianship: true });
  // Si el banco falla, el alta vale igual: se vuelve a intentar cuando el menor entra
  if (hecho.dip && process.env.PLACETAONE_URL) {
    try { await abrirCuenta(hecho.dip, { t: s.d, n: `${nombre} ${apellidos}`, b: b.nacimiento }); } catch { /* sin banco configurado */ }
  }
  return res.status(201).json({ ok: true, dip: hecho.dip || '', perfil: perfilDe(c, hecho.dip) });
}

// Entrada del menor desde la propia app: no ve PlacetaID. La contraseña llega cifrada para PlacetaID (aquí no se
// puede leer) y el adulto confirma en los aparatos nuevos desde su PlacetaID o con su código.
const ERRORES_JUNIOR = {
  INVALID_CREDENTIALS: [403, 'acceso_incorrecto'], TOO_MANY_ATTEMPTS: [429, 'demasiados_intentos'], NOT_A_MINOR: [403, 'solo_junior'],
  TUTOR_MISSING: [403, 'sin_adulto'], REQUEST_EXPIRED: [410, 'espera_caducada'], INVALID_TOTP: [403, 'codigo_incorrecto'],
  PARENTAL_NOT_ALLOWED: [503, 'app_no_configurada'], INVALID_CLIENT: [503, 'app_no_configurada']
};
async function pedirJunior(c, ruta, datos, fetchImpl) {
  const r = await fetchImpl(`${c.placetaid}/api/public/junior/${ruta}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: c.cliente, client_secret: c.secreto, ...datos })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const [estado, codigo] = ERRORES_JUNIOR[j.error] || [502, 'error_interno']; throw httpError(estado, codigo); }
  return j;
}
function sesionJunior(c, j) {
  const datos = { r: 'junior', n: String(j.name || '').trim().slice(0, 40), d: String(j.dip).toUpperCase() };
  // Datos para abrir la cuenta del banco si aún falta: van cifrados en la sesión, no se guardan aquí
  const g = j.guardianship;
  if (g?.tutorDip) datos.a = { t: String(g.tutorDip), n: String(g.fullName || '').slice(0, 120), b: String(g.birthDate || '') };
  return { estado: 'dentro', sesion: sellar(c, 'sesion', datos), rol: 'junior', nombre: datos.n, perfil: perfilDe(c, datos.d), aparato: j.trustToken };
}
async function junior(req, res, fetchImpl = fetch) {
  const c = config();
  res.setHeader('Cache-Control', 'no-store');
  const b = req.body || {};
  if (b.paso === 'entrar') {
    const dip = String(b.dip || '').replace(/[\s-]/g, '').toUpperCase();
    if (!/^\d{8}[A-Z]$/.test(dip)) throw httpError(400, 'dip_no_valido');
    if (typeof b.claveCifrada !== 'string' || !/^[A-Za-z0-9+/=]{100,700}$/.test(b.claveCifrada)) throw httpError(400, 'acceso_incorrecto');
    const j = await pedirJunior(c, 'login', { dip, encrypted_password: b.claveCifrada, trustToken: String(b.aparato || '').slice(0, 600) }, fetchImpl);
    if (j.stage === 'complete') return res.status(200).json(sesionJunior(c, j));
    return res.status(200).json({ estado: 'confirmar', codigo: j.confirmationCode, espera: sellar(c, 'espera', { id: j.requestId, t: j.pollToken }) });
  }
  const espera = abrir(c, 'espera', b.espera);
  if (!espera) throw httpError(410, 'espera_caducada');
  const ticket = { requestId: espera.id, pollToken: espera.t };
  if (b.paso === 'codigo') {
    await pedirJunior(c, 'tutor-code', { ...ticket, code: String(b.codigo || '') }, fetchImpl);
  } else if (b.paso !== 'consultar') throw httpError(400, 'paso_no_valido');
  const j = await pedirJunior(c, 'status', ticket, fetchImpl);
  if (j.stage === 'complete') return res.status(200).json(sesionJunior(c, j));
  return res.status(200).json({ estado: j.stage === 'denied' ? 'rechazado' : 'esperando' });
}

// Freno sencillo por IP (por instancia)
const visitas = new Map();
function frenar(req, ahora = Date.now()) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'sin-ip';
  if (visitas.size > 2000) visitas.clear();
  const v = (visitas.get(ip) || []).filter((t) => ahora - t < 60000);
  v.push(ahora); visitas.set(ip, v);
  if (v.length > 30) throw httpError(429, 'demasiadas_peticiones');
}

const ACCIONES = {
  acceso: ['GET', acceso],
  callback: ['GET', (req, res) => callback(req, res)],
  sesion: ['POST', sesion],
  junior: ['POST', (req, res) => junior(req, res)],
  yo: ['GET', (req, res) => { const s = exigirSesion(req); res.setHeader('Cache-Control', 'no-store'); return res.status(200).json({ rol: s.r, nombre: s.n }); }],
  alta: ['GET, POST', (req, res) => alta(req, res)],
  pz: ['GET, POST', (req, res) => { const s = exigirSesion(req); return placetas(req, res, s, fetch, undefined, perfilDe(config(), s.d)); }]
};
async function handler(req, res) {
  const a = ACCIONES[String(req.query.accion || '')];
  if (!a) throw httpError(404, 'no_encontrado');
  if (!a[0].split(', ').includes(req.method)) return metodoNoPermitido(res, a[0]);
  frenar(req);
  return a[1](req, res);
}

module.exports = { handler, junior, config, sellar, abrir, retoDe, acceso, callback, sesion, alta, motivoRechazo, edad, exigirSesion };
