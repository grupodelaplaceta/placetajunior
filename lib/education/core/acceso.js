'use strict';
/* Bloqueos que decide el centro y firma de las peticiones de Placeta Junior IO. */
const crypto = require('node:crypto');
const firma = require('./firma.js');
const { DOCUMENTOS } = require('../centers/validacion.js');

// Versiones que aceptó todo centro al darse de alta. Al publicar otras en DOCUMENTOS,
// los centros tienen PLAZO_DIAS para aceptarlas en su panel antes de que se bloqueen los equipos.
const INICIALES = { condiciones: '2026-06-01', privacidad: '2026-06-01' };
const PLAZO_DIAS = 15;
const MARGEN_MS = 10 * 60 * 1000;
const MOTIVO_CONDICIONES = 'El centro tiene que aceptar las condiciones actualizadas en su panel de Placeta Junior Centros.';

function condiciones(org, ahoraMs = Date.now(), vigentes = DOCUMENTOS) {
  const aceptadas = { ...INICIALES, ...(org.condiciones && org.condiciones.versiones) };
  const pendientes = Object.keys(vigentes).filter((k) => aceptadas[k] !== vigentes[k]);
  const limite = pendientes.length ? Math.max(...pendientes.map((k) => Date.parse(vigentes[k]))) + PLAZO_DIAS * 86400000 : null;
  return { vigentes, pendientes, limite: limite && new Date(limite).toISOString(), bloquea: !!limite && ahoraMs > limite };
}

function bloqueoEquipo(disp, ahoraMs = Date.now()) {
  const b = disp.bloqueoCentro;
  if (!b || (b.hasta && Date.parse(b.hasta) <= ahoraMs)) return null;
  return b;
}

// Solo el programa vinculado tiene el secreto: el token por sí solo no basta para usar la API
function firmaPeticion(secreto, { metodo, ruta, fecha, cuerpo, version, huella }) {
  return firma.firmar({ metodo, ruta, fecha, cuerpo: cuerpo ?? null, version: version || '', huella: huella || '' }, secreto);
}

function peticionValida(secreto, peticion, recibida, ahoraMs = Date.now()) {
  if (!/^\d{13}$/.test(String(peticion.fecha)) || Math.abs(ahoraMs - Number(peticion.fecha)) > MARGEN_MS) return 'reloj_desajustado';
  const a = Buffer.from(firmaPeticion(secreto, peticion)), b = Buffer.from(String(recibida || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? null : 'firma_no_valida';
}

module.exports = { condiciones, bloqueoEquipo, firmaPeticion, peticionValida, MOTIVO_CONDICIONES, PLAZO_DIAS };
