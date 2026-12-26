'use strict';
// Administración de contenidos: el equipo edita las actividades ya publicadas (título, descripción,
// categoría, edad y miniaturas) y puede retirarlas del catálogo. Las actividades siguen en RSP;
// aquí solo se guardan los ajustes, que la web aplica al cargar el catálogo.
// Acceso: cuenta de Google cuyo correo esté en la variable de entorno ADMIN_USER (uno o varios, separados por comas).
const { exigirUsuario } = require('../../auth.js');
const { eq, rest, select } = require('../../supabase.js');
const { httpError, envolver, metodoNoPermitido } = require('../../errores.js');
const { validarMiniaturas } = require('../centers/handlers.js');

const TABLA = 'pj_contenido_ajustes';
const IDIOMAS = ['es', 'ca', 'eu', 'en'];
const ID_OK = /^[A-Za-z0-9_.:-]{1,100}$/;

function administradores() {
  return String(process.env.ADMIN_USER || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
}

async function exigirAdmin(req) {
  const u = await exigirUsuario(req);
  const lista = administradores();
  if (!lista.length || !u.email || !lista.includes(String(u.email).toLowerCase())) throw httpError(403, 'no_autorizado');
  return u;
}

// Textos por idioma: solo idiomas conocidos y longitud acotada
function textos(v, max) {
  if (v == null) return {};
  if (typeof v !== 'object' || Array.isArray(v)) throw httpError(400, 'campo_invalido', { campo: 'textos' });
  const out = {};
  for (const l of IDIOMAS) {
    const t = typeof v[l] === 'string' ? v[l].trim() : '';
    if (t.length > max) throw httpError(400, 'campo_invalido', { campo: 'textos' });
    if (t) out[l] = t;
  }
  return out;
}

function publico(f) {
  const mini = {};
  for (const l of f.miniatura_idiomas || []) if (IDIOMAS.includes(l)) mini[l] = Number(f.miniatura_version) || 1;
  return {
    id: f.actividad_id, titulos: f.titulos || {}, descripciones: f.descripciones || {},
    categoria: f.categoria || null, edad: f.edad || null, miniaturas: mini, eliminada: !!f.eliminada
  };
}

// Lista pública de ajustes (sin miniaturas en línea: se sirven aparte y se guardan en caché)
const ajustes = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  let filas = [];
  try {
    filas = await select(TABLA, 'select=actividad_id,titulos,descripciones,categoria,edad,miniatura_idiomas,miniatura_version,eliminada');
  } catch (e) {
    // Sin la tabla todavía (migración pendiente): la web sigue funcionando sin ajustes
    if (e.codigo !== 'bd_tabla_no_encontrada') throw e;
  }
  res.setHeader('Cache-Control', 'public, max-age=15, s-maxage=15');
  res.status(200).json({ ajustes: filas.map(publico) });
});

const miniatura = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  const id = String(req.query.id || ''), l = String(req.query.l || 'es');
  if (!ID_OK.test(id) || !IDIOMAS.includes(l)) throw httpError(404, 'no_encontrada');
  const filas = await select(TABLA, `actividad_id=${eq(id)}&select=miniaturas`);
  const m = filas[0] && filas[0].miniaturas, dato = m && (m[l] || m.es);
  const r = dato && /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(dato);
  if (!r) throw httpError(404, 'no_encontrada');
  res.setHeader('Content-Type', r[1]);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.status(200).send(Buffer.from(r[2], 'base64'));
});

// ¿La cuenta es administradora? (para mostrar el panel)
const yo = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  const u = await exigirAdmin(req);
  const filas = await select(TABLA, 'select=actividad_id,titulos,descripciones,categoria,edad,miniatura_idiomas,miniatura_diseno,miniatura_version,eliminada,eliminada_en,actualizada_por,actualizada_en');
  res.status(200).json({
    admin: true, email: u.email,
    ajustes: filas.map((f) => ({ ...publico(f), miniaturaDiseno: f.miniatura_diseno || null, eliminadaEn: f.eliminada_en, actualizadaPor: f.actualizada_por, actualizadaEn: f.actualizada_en }))
  });
});

async function guardarFila(id, cambios, email) {
  const fila = { actividad_id: id, ...cambios, actualizada_por: email, actualizada_en: new Date().toISOString() };
  const r = await rest('POST', `${TABLA}?on_conflict=actividad_id`, { cuerpo: [fila], prefer: 'resolution=merge-duplicates,return=representation' });
  return r && r[0];
}

const guardar = envolver(async (req, res) => {
  if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
  const u = await exigirAdmin(req);
  const b = req.body || {};
  const id = String(b.id || '');
  if (!ID_OK.test(id)) throw httpError(400, 'campo_invalido', { campo: 'id' });
  const cambios = {
    titulos: textos(b.titulos, 160),
    descripciones: textos(b.descripciones, 2000),
    categoria: b.categoria ? String(b.categoria).trim().slice(0, 80) : null,
    edad: b.edad ? String(b.edad).trim().slice(0, 20) : null
  };
  if (b.miniaturas !== undefined) {
    const m = validarMiniaturas(b.miniaturas);
    cambios.miniaturas = m || {};
    cambios.miniatura_diseno = m && b.miniaturaDiseno && typeof b.miniaturaDiseno === 'object' ? b.miniaturaDiseno : null;
    cambios.miniatura_version = Date.now();
  }
  const f = await guardarFila(id, cambios, u.email);
  res.status(200).json({ ok: true, ajuste: publico(f) });
});

// Retirar (o recuperar) una actividad del catálogo
const eliminar = envolver(async (req, res) => {
  if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
  const u = await exigirAdmin(req);
  const b = req.body || {};
  const id = String(b.id || '');
  if (!ID_OK.test(id)) throw httpError(400, 'campo_invalido', { campo: 'id' });
  const eliminada = b.eliminada !== false;
  const f = await guardarFila(id, { eliminada, eliminada_en: eliminada ? new Date().toISOString() : null }, u.email);
  res.status(200).json({ ok: true, ajuste: publico(f) });
});

module.exports = { ajustes, miniatura, yo, guardar, eliminar, administradores, guardarFila, exigirAdmin };
