'use strict';
// Traducción automática de textos de actividades desde el servidor (sin depender del navegador).
// Proveedores, por orden: servidor compatible con LibreTranslate (TRADUCTOR_URL y TRADUCTOR_CLAVE opcional)
// o, si no hay ninguno configurado, el servicio público MyMemory (TRADUCTOR_EMAIL opcional amplía el cupo diario).
// Solo se envían textos de actividades: nunca datos del alumnado.
const IDIOMAS = new Set(['ca', 'eu', 'en']);
const MAX_TEXTOS = 40, MAX_LARGO = 400, MAX_TOTAL = 6000;
const cache = new Map();
const TIEMPO_MAX_MS = 8000;
// Límite sencillo por IP (en memoria: es un freno al abuso, no una garantía entre instancias)
const VENTANA_MS = 60000, MAX_PETICIONES = 150;
const visitas = new Map();
function demasiadas(ip, ahora = Date.now()) {
  if (visitas.size > 2000) visitas.clear();
  const v = (visitas.get(ip) || []).filter((t) => ahora - t < VENTANA_MS);
  v.push(ahora); visitas.set(ip, v);
  return v.length > MAX_PETICIONES;
}

function validar(body) {
  const b = body && typeof body === 'object' ? body : {};
  const a = String(b.a || b.to || '');
  if (!IDIOMAS.has(a)) return { error: 'idioma_no_valido' };
  if (!Array.isArray(b.textos) || !b.textos.length || b.textos.length > MAX_TEXTOS) return { error: 'textos_no_validos' };
  const textos = b.textos.map((t) => String(t == null ? '' : t).trim());
  if (textos.some((t) => !t || t.length > MAX_LARGO) || textos.join('').length > MAX_TOTAL) return { error: 'textos_no_validos' };
  return { a, textos };
}

async function conLibre(texto, a, url, clave) {
  const r = await fetch(url.replace(/\/+$/, '') + '/translate', {
    signal: AbortSignal.timeout(TIEMPO_MAX_MS), method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: texto, source: 'es', target: a, format: 'text', ...(clave ? { api_key: clave } : {}) })
  });
  if (!r.ok) throw new Error('proveedor_' + r.status);
  const j = await r.json();
  return String(j.translatedText || '');
}

async function conMyMemory(texto, a, email) {
  const u = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(texto) + '&langpair=es|' + a + (email ? '&de=' + encodeURIComponent(email) : '');
  const r = await fetch(u, { signal: AbortSignal.timeout(TIEMPO_MAX_MS) });
  if (!r.ok) throw new Error('proveedor_' + r.status);
  const j = await r.json();
  if (Number(j.responseStatus) !== 200) throw new Error('proveedor_' + j.responseStatus);
  return String((j.responseData && j.responseData.translatedText) || '');
}

async function traducirUno(texto, a, env) {
  const k = a + '|' + texto;
  if (cache.has(k)) return cache.get(k);
  const res = env.TRADUCTOR_URL ? await conLibre(texto, a, env.TRADUCTOR_URL, env.TRADUCTOR_CLAVE) : await conMyMemory(texto, a, env.TRADUCTOR_EMAIL);
  const limpio = res.trim();
  if (!limpio || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(limpio)) throw new Error('proveedor_sin_resultado');
  if (cache.size > 5000) cache.delete(cache.keys().next().value);
  cache.set(k, limpio);
  return limpio;
}

async function traducir(textos, a, env = process.env) {
  // Un mismo texto repetido se traduce una sola vez
  const unicos = [...new Set(textos)];
  const mapa = new Map();
  for (let i = 0; i < unicos.length; i += 6) {
    const parte = await Promise.all(unicos.slice(i, i + 6).map((t) => traducirUno(t, a, env).catch(() => null)));
    parte.forEach((r, j) => mapa.set(unicos[i + j], r));
  }
  return textos.map((t) => mapa.get(t));
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'metodo_no_permitido' }); }
  const ip = String((req.headers && (req.headers['x-forwarded-for'] || '')) || '').split(',')[0].trim() || 'desconocida';
  if (demasiadas(ip)) { res.setHeader('Retry-After', '60'); return res.status(429).json({ error: 'demasiadas_peticiones' }); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  const v = validar(body);
  if (v.error) return res.status(400).json({ error: v.error });
  try {
    const traducciones = await traducir(v.textos, v.a);
    return res.status(200).json({ traducciones });
  } catch (e) {
    return res.status(502).json({ error: 'traductor_no_disponible' });
  }
}

module.exports = { handler, validar, traducir, demasiadas, _cache: cache, _visitas: visitas };
