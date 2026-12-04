'use strict';
/* Freno a abusos de la API de dispositivos, antes de tocar la base de datos. La memoria es de cada
   instancia del servidor: complementa al cortafuegos del alojamiento, no lo sustituye. No se guardan IPs.
   Un centro entero suele salir por una sola IP, así que por IP solo se cuentan los fallos. */
const crypto = require('node:crypto');
const { httpError } = require('../../errores.js');

const POR_EQUIPO = 240;          // peticiones por minuto
const FALLOS_POR_IP = 30;        // intentos fallidos (código o credencial) cada 10 minutos
const cuentas = new Map();

function sumar(clave, ventanaMs, ahora, n = 1) {
  let c = cuentas.get(clave);
  if (!c || ahora >= c.fin) {
    if (cuentas.size > 20000) cuentas.clear();
    c = { n: 0, fin: ahora + ventanaMs }; cuentas.set(clave, c);
  }
  c.n += n;
  return c.n;
}

const ipDe = (req) => String((req.headers && (req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0])) || '').trim();

function entrada(req, ahora = Date.now(), vetadas = process.env.PJ_IPS_BLOQUEADAS) {
  const ip = ipDe(req);
  if (ip && String(vetadas || '').split(',').map((x) => x.trim()).includes(ip)) throw httpError(403, 'acceso_denegado');
  if (ip && sumar('f:' + ip, 600000, ahora, 0) >= FALLOS_POR_IP) throw httpError(429, 'demasiadas_peticiones');
  const token = req.headers && req.headers.authorization;
  if (token && sumar('t:' + crypto.createHash('sha256').update(token).digest('hex'), 60000, ahora) > POR_EQUIPO) throw httpError(429, 'demasiadas_peticiones');
}

function fallo(req, error, ahora = Date.now()) {
  const ip = ipDe(req);
  if (ip && ['codigo_no_valido', 'no_autorizado', 'firma_no_valida'].includes(error && (error.codigo || error.message))) sumar('f:' + ip, 600000, ahora);
}

module.exports = { entrada, fallo, POR_EQUIPO, FALLOS_POR_IP, reiniciar: () => cuentas.clear() };
