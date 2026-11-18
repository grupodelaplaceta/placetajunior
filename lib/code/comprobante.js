'use strict';
// Comprobante de entrega: PJ-<RETO>-<INTENTO>-<FIRMA>. La firma (HMAC) liga intento, reto, huella del
// programa y resultado, así un comprobante inventado o retocado no se verifica.
const crypto = require('node:crypto');
const { errorConfiguracion } = require('../config.js');

const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function clave() {
  const k = process.env.PJ27_CLAVE_CIFRADO || process.env.SUPABASE_SECRET_KEY;
  if (!k) throw errorConfiguracion();
  return Buffer.from('pj-code-comprobante:' + k);
}
function base32corto(buf, n) { let s = ''; for (let i = 0; i < n; i++) s += ABC[buf[i] % ABC.length]; return s; }
function firmar({ codigo, intento, huella, cumplidos, total }) {
  const h = crypto.createHmac('sha256', clave()).update([codigo, intento, huella, cumplidos, total].join('|')).digest();
  return base32corto(h, 6);
}
function componer(datos) {
  return `PJ-${datos.codigo.replace(/[^A-Z0-9]/g, '')}-${datos.intento}-${firmar(datos)}`;
}
function comparar(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function hashAcceso(codigoAcceso) {
  return crypto.createHash('sha256').update('pj-code-acceso:' + String(codigoAcceso).trim().toUpperCase()).digest('hex');
}
function nuevoCodigoAcceso() {
  const b = crypto.randomBytes(8); let s = '';
  for (let i = 0; i < 8; i++) s += ABC[b[i] % ABC.length];
  return s;
}
function sufijoCodigo() { return base32corto(crypto.randomBytes(4), 4); }

module.exports = { firmar, componer, comparar, hashAcceso, nuevoCodigoAcceso, sufijoCodigo };
