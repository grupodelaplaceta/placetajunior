'use strict';
// Códigos de acceso y de reto. Ya no hay comprobantes firmados: el alumnado recibe una felicitación y su progreso
// se guarda en su navegador; el docente ve los resultados por código de clase.
const crypto = require('node:crypto');

const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function base32corto(buf, n) { let s = ''; for (let i = 0; i < n; i++) s += ABC[buf[i] % ABC.length]; return s; }
function comparar(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function hashAcceso(codigoAcceso) {
  return crypto.createHash('sha256').update('pj-code-acceso:' + String(codigoAcceso).trim().toUpperCase()).digest('hex');
}
function nuevoCodigoAcceso() { return base32corto(crypto.randomBytes(8), 8); }
function sufijoCodigo() { return base32corto(crypto.randomBytes(4), 4); }

module.exports = { comparar, hashAcceso, nuevoCodigoAcceso, sufijoCodigo };
