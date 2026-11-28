'use strict';
/* Cuentas locales del alumnado: se crean en la web (centro) y los equipos vinculados las descargan.
   Minimización: un nombre o alias, un grupo, un avatar y, si se quiere, un PIN. Sin apellidos obligatorios,
   correo, fecha de nacimiento ni documentos. El nombre se cifra en reposo y del PIN solo se guarda el hash. */
const crypto = require('node:crypto');
const cifrado = require('./cifrado.js');
const pin = require('./pin.js');
const { httpError } = require('../../errores.js');

const MAX_POR_CENTRO = 1000;
const MAX_POR_LOTE = 40;
// Avatar con el estilo de Candela: p<piel>h<peinado>c<color de pelo>r<ropa>x<complemento> (ver public/js/pj-avatar.js)
const AVATAR_RE = /^p[0-5]h[0-7]c[0-6]r[0-7]x[0-3]$/;
const AVATAR_DEFECTO = 'p1h0c0r0x0';
const avatarValido = (v) => AVATAR_RE.test(String(v || ''));
// Nombres de animales para los alias automáticos (identificación anónima)
const AVATARES = ['zorro', 'rana', 'buho', 'gato', 'pez', 'abeja', 'oso', 'conejo', 'pulpo', 'tortuga', 'pinguino', 'leon'];
const ANIMALES = { zorro: 'Zorro', rana: 'Rana', buho: 'Búho', gato: 'Gato', pez: 'Pez', abeja: 'Abeja', oso: 'Oso', conejo: 'Conejo', pulpo: 'Pulpo', tortuga: 'Tortuga', pinguino: 'Pingüino', leon: 'León' };
const ID_RE = /^alum_[a-f0-9]{32}$/;

function texto(v, max, codigo) {
  if (v === undefined || v === null) return '';
  if (typeof v !== 'string') throw httpError(400, codigo);
  const t = v.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().replace(/\s+/g, ' ');
  if (t.length > max || /@|\d{7,}/.test(t)) throw httpError(400, codigo); // ni correos ni teléfonos o documentos
  return t;
}

function deOrg(d, orgId) { return (d.alumnos || []).filter((a) => a.orgId === orgId); }

function vista(a) {
  return {
    idAlum: a.IdAlum, nombre: cifrado.descifrar(a.nombre), grupo: a.grupo, avatar: avatarValido(a.avatar) ? a.avatar : AVATAR_DEFECTO,
    activo: a.activo !== false, conPin: !!a.pin, creadoEn: a.creadoEn, actualizadoEn: a.actualizadoEn
  };
}

// Lo que recibe un equipo vinculado: solo cuentas activas y el hash del PIN para comprobarlo sin conexión
function paraDispositivo(d, org) {
  return deOrg(d, org.id).filter((a) => a.activo !== false).map((a) => ({
    IdAlum: a.IdAlum, nombre: cifrado.descifrar(a.nombre), grupo: a.grupo, avatar: avatarValido(a.avatar) ? a.avatar : AVATAR_DEFECTO, pin: a.pin || null
  }));
}

function marcarCambio(org, ahora) {
  org.revision += 1;
  org.alumnosRevision = (org.alumnosRevision || 0) + 1;
  org.ultimoCambio = { tipo: 'organizativo', fecha: ahora };
}

// Crea una o varias cuentas. Con identificación anónima se ignora cualquier nombre recibido.
function crear(d, org, lista, ahora = new Date().toISOString()) {
  if (!Array.isArray(lista) || !lista.length || lista.length > MAX_POR_LOTE) throw httpError(400, 'lote_no_valido');
  if (!Array.isArray(d.alumnos)) d.alumnos = [];
  const actuales = deOrg(d, org.id);
  if (actuales.length + lista.length > MAX_POR_CENTRO) throw httpError(409, 'limite_de_cuentas');
  const usados = new Set(actuales.map((a) => cifrado.descifrar(a.nombre).toLowerCase()));
  const nuevas = lista.map((x, i) => {
    if (!x || typeof x !== 'object') throw httpError(400, 'lote_no_valido');
    const avatar = avatarValido(x.avatar) ? x.avatar : AVATAR_DEFECTO;
    const animal = AVATARES[(actuales.length + i) % AVATARES.length];
    let nombre = org.config.identificacion === 'anonimo' ? '' : texto(x.nombre, 40, 'nombre_no_valido');
    if (!nombre) {
      if (org.config.identificacion !== 'anonimo') throw httpError(400, 'nombre_no_valido');
      let n = 1; while (usados.has(`${ANIMALES[animal]} ${n}`.toLowerCase())) n += 1;
      nombre = `${ANIMALES[animal]} ${n}`;
    }
    if (usados.has(nombre.toLowerCase())) throw httpError(409, 'nombre_repetido');
    usados.add(nombre.toLowerCase());
    return {
      orgId: org.id, IdAlum: `alum_${crypto.randomBytes(16).toString('hex')}`, nombre: cifrado.cifrar(nombre),
      grupo: texto(x.grupo, 30, 'grupo_no_valido'), avatar, pin: x.pin ? pin.crearRegistroPin(x.pin) : null,
      activo: true, creadoEn: ahora, actualizadoEn: ahora
    };
  });
  d.alumnos.push(...nuevas);
  marcarCambio(org, ahora);
  return nuevas;
}

function buscar(d, org, idAlum) {
  if (!ID_RE.test(String(idAlum || ''))) throw httpError(400, 'id_alum_no_valido');
  const a = deOrg(d, org.id).find((x) => x.IdAlum === idAlum);
  if (!a) throw httpError(404, 'no_encontrado');
  return a;
}

function editar(d, org, idAlum, cambios, ahora = new Date().toISOString()) {
  const a = buscar(d, org, idAlum);
  const c = cambios && typeof cambios === 'object' ? cambios : {};
  if (c.nombre !== undefined && org.config.identificacion !== 'anonimo') {
    const nombre = texto(c.nombre, 40, 'nombre_no_valido');
    if (!nombre) throw httpError(400, 'nombre_no_valido');
    if (deOrg(d, org.id).some((x) => x !== a && cifrado.descifrar(x.nombre).toLowerCase() === nombre.toLowerCase())) throw httpError(409, 'nombre_repetido');
    a.nombre = cifrado.cifrar(nombre);
  }
  if (c.grupo !== undefined) a.grupo = texto(c.grupo, 30, 'grupo_no_valido');
  if (c.avatar !== undefined) { if (!avatarValido(c.avatar)) throw httpError(400, 'avatar_no_valido'); a.avatar = c.avatar; }
  if (typeof c.activo === 'boolean') a.activo = c.activo;
  if (c.quitarPin === true) a.pin = null;
  else if (c.pin) a.pin = pin.crearRegistroPin(c.pin);
  a.actualizadoEn = ahora;
  marcarCambio(org, ahora);
  return a;
}

function eliminar(d, org, idAlum, ahora = new Date().toISOString()) {
  const a = buscar(d, org, idAlum);
  d.alumnos = d.alumnos.filter((x) => x !== a);
  d.progresos = (d.progresos || []).filter((p) => p.orgId !== org.id || p.IdAlum !== idAlum);
  marcarCambio(org, ahora);
}

module.exports = { AVATARES, AVATAR_DEFECTO, avatarValido, MAX_POR_LOTE, vista, paraDispositivo, deOrg, crear, editar, eliminar };
