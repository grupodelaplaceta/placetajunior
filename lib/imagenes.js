'use strict';
// Imágenes de uso libre para el editor de miniaturas (Openverse, solo CC0 y dominio público).
// El servidor hace de intermediario: el navegador no contacta con terceros y no se puede pedir una URL arbitraria.
const { demasiadas } = require('./traduccion.js');
const API = 'https://api.openverse.org/v1/images/';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BYTES = 4 * 1024 * 1024;
const TIEMPO_MAX_MS = 9000;

const limpiar = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, 80);

async function buscar(q) {
  const u = API + '?q=' + encodeURIComponent(q) + '&license=cc0,pdm&mature=false&page_size=12';
  const r = await fetch(u, { signal: AbortSignal.timeout(TIEMPO_MAX_MS), headers: { 'User-Agent': 'PlacetaJunior/1.0 (https://junior.laplaceta.org)' } });
  if (!r.ok) throw new Error('proveedor_' + r.status);
  const j = await r.json();
  return (j.results || []).filter((x) => UUID.test(x.id) && !x.mature && ['cc0', 'pdm'].includes(x.license))
    .map((x) => ({ id: x.id, titulo: limpiar(x.title), autor: limpiar(x.creator), licencia: x.license === 'cc0' ? 'CC0' : 'Dominio público' }));
}

// Devuelve la imagen de un resultado: primero a tamaño completo y, si pesa demasiado, la reducida
async function imagen(id, pequena) {
  for (const extra of pequena ? [''] : ['?full_size=true', '']) {
    const r = await fetch(API + id + '/thumb/' + extra, { signal: AbortSignal.timeout(TIEMPO_MAX_MS), headers: { 'User-Agent': 'PlacetaJunior/1.0 (https://junior.laplaceta.org)' } });
    if (!r.ok) continue;
    const tipo = String(r.headers.get('content-type') || '').split(';')[0];
    if (!/^image\/(jpeg|png|webp|gif)$/.test(tipo) || Number(r.headers.get('content-length') || 0) > MAX_BYTES) continue;
    const datos = Buffer.from(await r.arrayBuffer());
    if (datos.length <= MAX_BYTES) return { tipo, datos };
  }
  return null;
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'metodo_no_permitido' }); }
  const ip = String((req.headers && req.headers['x-forwarded-for']) || '').split(',')[0].trim() || 'desconocida';
  if (demasiadas('img:' + ip)) { res.setHeader('Retry-After', '60'); return res.status(429).json({ error: 'demasiadas_peticiones' }); }
  const p = req.query || {};
  try {
    if (p.id !== undefined) {
      if (!UUID.test(String(p.id))) return res.status(400).json({ error: 'id_no_valido' });
      const im = await imagen(String(p.id), p.mini === '1');
      if (!im) return res.status(404).json({ error: 'imagen_no_disponible' });
      res.setHeader('Content-Type', im.tipo);
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
      return res.status(200).send(im.datos);
    }
    const q = limpiar(p.q);
    if (q.length < 2) return res.status(400).json({ error: 'busqueda_no_valida' });
    const resultados = await buscar(q);
    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=86400');
    return res.status(200).json({ resultados });
  } catch (e) {
    return res.status(502).json({ error: 'banco_no_disponible' });
  }
}

module.exports = { handler, buscar, imagen };
