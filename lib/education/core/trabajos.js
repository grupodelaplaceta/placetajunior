'use strict';
/* Trabajos del alumnado (presentaciones de Mis Diapos) guardados en el centro. Van en su propia tabla,
   cifrados, y solo si el centro lo activa. Cada cambio indica de qué versión parte: nunca se pisa
   un trabajo más nuevo sin avisar (409). */
const db = require('../../supabase.js');
const cifrado = require('./cifrado.js');
const { httpError } = require('../../errores.js');

const TABLA = 'pj_io_trabajos';
const MAX_BYTES = 2500000;
const MAX_POR_ALUMNO = 60;
const ID = /^[A-Za-z0-9_-]{1,40}$/;

const de = (orgId, idAlum) => `org_id=${db.eq(orgId)}&id_alum=${db.eq(idAlum)}`;
const uno = (orgId, idAlum, id) => {
  if (!ID.test(String(id))) throw httpError(400, 'trabajo_no_valido');
  return `${de(orgId, idAlum)}&doc_id=${db.eq(id)}`;
};

async function lista(orgId, idAlum) {
  const filas = await db.select(TABLA, de(orgId, idAlum), '&select=doc_id,version,borrado');
  return filas.map((f) => ({ id: f.doc_id, version: f.version, borrado: f.borrado }));
}

async function leer(orgId, idAlum, id) {
  const [f] = await db.select(TABLA, uno(orgId, idAlum, id));
  if (!f) throw httpError(404, 'no_encontrado');
  return { id: f.doc_id, version: f.version, borrado: f.borrado, datos: f.borrado ? null : JSON.parse(cifrado.descifrar(f.datos)) };
}

async function guardar(orgId, idAlum, id, body) {
  const filtro = uno(orgId, idAlum, id);
  const base = body && body.version;
  if (!Number.isInteger(base) || base < 0) throw httpError(400, 'trabajo_no_valido');
  const borrado = body.datos === null;
  let cifrados = null;
  if (!borrado) {
    const d = body.datos;
    if (!d || typeof d.title !== 'string' || d.title.length > 80 || !Array.isArray(d.pages) || !d.pages.length || d.pages.length > 60) throw httpError(400, 'trabajo_no_valido');
    const texto = JSON.stringify(d);
    if (texto.length > MAX_BYTES) throw httpError(413, 'trabajo_demasiado_grande');
    cifrados = cifrado.cifrar(texto);
  }
  const fila = { datos: cifrados, borrado, version: base + 1, actualizado_en: new Date().toISOString() };
  if (base === 0) {
    if ((await lista(orgId, idAlum)).filter((x) => !x.borrado).length >= MAX_POR_ALUMNO) throw httpError(413, 'limite_de_trabajos');
    try { await db.insert(TABLA, [{ org_id: orgId, id_alum: idAlum, doc_id: id, ...fila }]); }
    catch (e) { if (e.status === 409) throw httpError(409, 'conflicto'); throw e; }
  } else if (!(await db.update(TABLA, `${filtro}&version=${db.eq(base)}`, fila)).length) {
    throw httpError(409, 'conflicto');
  }
  return { version: fila.version };
}

const purgar = (orgId, idAlum) => db.rest('DELETE', TABLA, { filtros: `?${de(orgId, idAlum)}` });

module.exports = { lista, leer, guardar, purgar, MAX_BYTES };
