'use strict';
// Placeta Junior MCP (Streamable HTTP, sin estado): un asistente puede consultar el catálogo, editar los
// ajustes de las actividades publicadas y preparar miniaturas. No publica actividades nuevas ni borra datos:
// «retirar» es reversible. Acceso solo con una clave: la personal que cada administrador crea en
// /edu/contenidos (caduca a los 30 días y se puede anular) o la variable de entorno MCP_TOKEN.
const crypto = require('node:crypto');
const contenido = require('./education/contenido/handlers.js');
const { validarMiniaturas } = require('./education/centers/handlers.js');
const { demasiadas } = require('./traduccion.js');
const imagenes = require('./imagenes.js');
const { select, eq, auditar } = require('./supabase.js');
const { httpError, envolver, metodoNoPermitido } = require('./errores.js');

const CATALOGO = 'https://rsp.laplaceta.org/api/junior/actividades?solo_publicas=1';
const TABLA = 'pj_contenido_ajustes';
const ID_OK = /^[A-Za-z0-9_.:-]{1,100}$/;
const IDIOMAS = ['es', 'ca', 'eu', 'en'];
const ESTILOS = ['portada', 'lupa', 'diagonal', 'marco'];
const PALETAS = ['logica', 'mates', 'ciencias', 'lengua', 'historia', 'arte', 'tecno', 'uva'];
const VERSIONES = ['2025-06-18', '2025-03-26', '2024-11-05'];
const DIAS = 30;
const URL_MCP = 'https://junior.laplaceta.org/api/mcp';

const INSTRUCCIONES = `Gestionas el catálogo de Placeta Junior (actividades infantiles). Escribe en castellano, catalán (estándar, no valenciano), euskera e inglés.
Antes de editar, consulta la actividad. Los cambios de texto se publican al momento; las miniaturas diseñadas quedan pendientes de revisión en /edu/contenidos.
Miniaturas: estilo portada|lupa|diagonal|marco; paleta por asignatura (logica, mates, ciencias, lengua, historia, arte, tecno, uva); máximo 3 dibujos; fotos solo de junior_search_photos. Sin menores reconocibles.`;

const texto = (max) => ({ type: 'string', maxLength: max });
const porIdioma = (max, d) => ({ type: 'object', description: d, properties: Object.fromEntries(IDIOMAS.map((l) => [l, texto(max)])), additionalProperties: false });
const id = { type: 'string', description: 'Identificador de la actividad' };
const esquema = (properties, required = []) => ({ type: 'object', properties, required, additionalProperties: false });
const LECTURA = { readOnlyHint: true };

const HERRAMIENTAS = [
  { name: 'junior_list_activities', description: 'Lista las actividades del catálogo con sus ajustes aplicados.', annotations: LECTURA,
    inputSchema: esquema({ buscar: texto(80), categoria: texto(80), incluir_retiradas: { type: 'boolean' }, limite: { type: 'integer', minimum: 1, maximum: 200 }, desde: { type: 'integer', minimum: 0 } }) },
  { name: 'junior_get_activity', description: 'Devuelve una actividad completa: textos, contenido y ajustes guardados.', annotations: LECTURA, inputSchema: esquema({ id }, ['id']) },
  { name: 'junior_update_activity', description: 'Cambia título y descripción por idioma, asignatura o edad de una actividad publicada. Solo cambia lo que envíes; un texto vacío devuelve ese idioma al original.',
    inputSchema: esquema({ id, titulos: porIdioma(160, 'Títulos por idioma'), descripciones: porIdioma(2000, 'Descripciones por idioma'), categoria: texto(80), edad: texto(20) }, ['id']) },
  { name: 'junior_archive_activity', description: 'Retira una actividad de la web o la recupera (reversible). Pide confirmación a la persona antes de retirar.', annotations: { destructiveHint: true },
    inputSchema: esquema({ id, retirada: { type: 'boolean' } }, ['id', 'retirada']) },
  { name: 'junior_list_categories', description: 'Asignaturas en uso y número de actividades de cada una.', annotations: LECTURA, inputSchema: esquema({}) },
  { name: 'junior_get_catalog_health', description: 'Actividades sin edad, sin descripción, sin traducciones revisadas o sin miniatura propia.', annotations: LECTURA, inputSchema: esquema({}) },
  { name: 'junior_search_photos', description: 'Busca fotos CC0 o de dominio público para usar de fondo en una miniatura (mejor en inglés).', annotations: LECTURA, inputSchema: esquema({ q: texto(60) }, ['q']) },
  { name: 'junior_design_thumbnail', description: 'Prepara la miniatura de una actividad con las plantillas de Placeta Junior. Queda pendiente: una persona la genera y publica en /edu/contenidos.',
    inputSchema: esquema({ id, estilo: { type: 'string', enum: ESTILOS }, paleta: { type: 'string', enum: PALETAS }, titulos: porIdioma(80, 'Título corto de la miniatura por idioma'), subtitulos: porIdioma(30, 'Subtítulo por idioma'),
      dibujos: { type: 'array', maxItems: 3, items: { type: 'string', maxLength: 20 }, description: 'Nombres de dibujos propios en mayúsculas: GATO, PATO, SOL, LUNA, CASA, FLOR, PEZ, ARBOL…' },
      candela: { type: 'integer', minimum: -1, maximum: 4, description: 'Foto de Candela (0 a 4) o -1 para no ponerla' }, foto_id: { type: 'string', description: 'id devuelto por junior_search_photos' } }, ['id']) },
  { name: 'junior_set_thumbnail', description: 'Publica una miniatura ya dibujada (data URL WebP, PNG o JPEG, máximo 400 KB por idioma).',
    inputSchema: esquema({ id, miniaturas: porIdioma(400 * 1024, 'data URL por idioma') }, ['id', 'miniaturas']) }
];

class Aviso extends Error {}

async function ajustes() {
  const filas = await select(TABLA, 'select=actividad_id,titulos,descripciones,categoria,edad,miniatura_idiomas,miniatura_diseno,miniatura_version,eliminada');
  return new Map(filas.map((f) => [f.actividad_id, f]));
}
function propias() {
  const lista = [];
  try { lista.push(...require('../public/js/pj-biblioteca.js').todas()); } catch (e) { /* sin biblioteca */ }
  try { lista.push(...require('../public/js/pj-junior.js').todas()); } catch (e) { /* sin preparadas */ }
  try { lista.push(...require('../public/js/pj-code-oficiales.js').todas()); } catch (e) { /* sin Code */ }
  return lista;
}
async function catalogo() {
  const r = await fetch(CATALOGO, { signal: AbortSignal.timeout(9000), headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Aviso('El catálogo no responde ahora mismo.');
  const lista = (await r.json()).actividades || [], vistos = new Set(lista.map((a) => String(a.id)));
  return lista.concat(propias().filter((a) => !vistos.has(String(a.id))));
}
function ficha(a, f) {
  return {
    id: String(a.id), titulo: (f && f.titulos && f.titulos.es) || a.titulo || '', categoria: (f && f.categoria) || a.categoria || '',
    edad: (f && f.edad) || a.edad_recomendada || '', retirada: !!(f && f.eliminada),
    miniatura_propia: !!(f && f.miniatura_idiomas && f.miniatura_idiomas.length), miniatura_pendiente: !!(f && f.miniatura_diseno && f.miniatura_diseno.pendiente)
  };
}
async function buscarUna(idBuscado) {
  if (!ID_OK.test(String(idBuscado || ''))) throw new Aviso('Identificador no válido.');
  const a = (await catalogo()).find((x) => String(x.id) === String(idBuscado));
  if (!a) throw new Aviso('No existe ninguna actividad con ese identificador.');
  const filas = await select(TABLA, `actividad_id=${eq(idBuscado)}&select=titulos,descripciones,categoria,edad,miniatura_idiomas,miniatura_diseno,miniatura_version,eliminada`);
  return { a, f: filas[0] || null };
}
function mezclar(antes, nuevo, max) {
  const out = { ...(antes || {}) };
  for (const l of IDIOMAS) {
    if (!nuevo || typeof nuevo[l] !== 'string') continue;
    const t = nuevo[l].trim();
    if (t.length > max) throw new Aviso('Texto demasiado largo en ' + l + '.');
    if (t) out[l] = t; else delete out[l];
  }
  return out;
}

const FUNCIONES = {
  async junior_list_activities(p) {
    const [lista, aj] = await Promise.all([catalogo(), ajustes()]);
    const q = String(p.buscar || '').toLowerCase(), c = String(p.categoria || '').toLowerCase();
    const todas = lista.map((a) => ficha(a, aj.get(String(a.id)))).filter((x) => (p.incluir_retiradas || !x.retirada)
      && (!q || (x.titulo + ' ' + x.id).toLowerCase().includes(q)) && (!c || x.categoria.toLowerCase() === c));
    const desde = Math.max(0, p.desde | 0), limite = Math.min(200, Math.max(1, p.limite || 50));
    return { total: todas.length, desde, actividades: todas.slice(desde, desde + limite) };
  },
  async junior_get_activity(p) {
    const { a, f } = await buscarUna(p.id);
    return { ...ficha(a, f), descripcion: a.descripcion || '', tipo: a.tipo || '', traducciones: a.traducciones || (a.contenido && a.contenido.traducciones) || {}, contenido: a.contenido || null,
      ajustes: f ? { titulos: f.titulos, descripciones: f.descripciones, categoria: f.categoria, edad: f.edad, diseno: f.miniatura_diseno } : null };
  },
  async junior_update_activity(p, autor) {
    const { a, f } = await buscarUna(p.id), cambios = {};
    if (p.titulos) cambios.titulos = mezclar(f && f.titulos, p.titulos, 160);
    if (p.descripciones) cambios.descripciones = mezclar(f && f.descripciones, p.descripciones, 2000);
    if (p.categoria !== undefined) cambios.categoria = String(p.categoria).trim().slice(0, 80) || null;
    if (p.edad !== undefined) cambios.edad = String(p.edad).trim().slice(0, 20) || null;
    if (!Object.keys(cambios).length) throw new Aviso('No hay nada que cambiar.');
    await contenido.guardarFila(String(a.id), cambios, autor);
    return { ok: true, id: String(a.id), cambiado: Object.keys(cambios) };
  },
  async junior_archive_activity(p, autor) {
    if (typeof p.retirada !== 'boolean') throw new Aviso('Indica retirada: true o false.');
    const { a } = await buscarUna(p.id);
    await contenido.guardarFila(String(a.id), { eliminada: p.retirada, eliminada_en: p.retirada ? new Date().toISOString() : null }, autor);
    return { ok: true, id: String(a.id), retirada: p.retirada };
  },
  async junior_list_categories() {
    const [lista, aj] = await Promise.all([catalogo(), ajustes()]), n = {};
    lista.map((a) => ficha(a, aj.get(String(a.id)))).filter((x) => !x.retirada).forEach((x) => { const c = x.categoria || 'Sin asignatura'; n[c] = (n[c] || 0) + 1; });
    return { categorias: n };
  },
  async junior_get_catalog_health() {
    const [lista, aj] = await Promise.all([catalogo(), ajustes()]);
    const salida = { sin_edad: [], sin_descripcion: [], sin_traduccion: [], sin_miniatura: [], miniaturas_pendientes: [] };
    for (const a of lista) {
      const f = aj.get(String(a.id)), x = ficha(a, f); if (x.retirada) continue;
      const tr = Object.assign({}, (a.contenido && a.contenido.traducciones) || {}, a.traducciones || {});
      if (!x.edad) salida.sin_edad.push(x.id);
      if (!a.descripcion && !(f && f.descripciones && f.descripciones.es)) salida.sin_descripcion.push(x.id);
      if (['ca', 'eu', 'en'].some((l) => !(tr[l] && tr[l].titulo) && !(f && f.titulos && f.titulos[l]))) salida.sin_traduccion.push(x.id);
      if (!x.miniatura_propia && !a.miniatura_url) salida.sin_miniatura.push(x.id);
      if (x.miniatura_pendiente) salida.miniaturas_pendientes.push(x.id);
    }
    return { total: lista.length, ...salida };
  },
  async junior_search_photos(p) {
    const q = String(p.q || '').trim().slice(0, 60);
    if (q.length < 2) throw new Aviso('Escribe qué quieres buscar.');
    return { fotos: await imagenes.buscar(q) };
  },
  async junior_design_thumbnail(p, autor) {
    const { a, f } = await buscarUna(p.id);
    const tr = Object.assign({}, (a.contenido && a.contenido.traducciones) || {}, a.traducciones || {});
    const textos = {};
    for (const l of IDIOMAS) {
      const titulo = String((p.titulos && p.titulos[l]) || (f && f.titulos && f.titulos[l]) || (l === 'es' ? a.titulo : tr[l] && tr[l].titulo) || (f && f.titulos && f.titulos.es) || a.titulo || '').trim().slice(0, 80);
      textos[l] = { titulo, subtitulo: String((p.subtitulos && p.subtitulos[l]) || '').trim().slice(0, 30) };
    }
    const diseno = {
      pendiente: true, textos,
      estilo: ESTILOS.includes(p.estilo) ? p.estilo : 'portada',
      ...(PALETAS.includes(p.paleta) ? { paleta: p.paleta } : {}),
      receta: {
        candela: Number.isInteger(p.candela) && p.candela >= -1 && p.candela <= 4 ? p.candela : 0,
        dibujos: (Array.isArray(p.dibujos) ? p.dibujos : []).map((d) => String(d).toUpperCase()).filter((d) => /^[A-ZÁÉÍÓÚÑ]{2,20}$/.test(d)).slice(0, 3),
        ...(/^[0-9a-f-]{36}$/i.test(String(p.foto_id || '')) ? { foto: String(p.foto_id) } : {})
      }
    };
    await contenido.guardarFila(String(a.id), { miniatura_diseno: diseno }, autor);
    return { ok: true, id: String(a.id), aviso: 'Pendiente: abre /edu/contenidos para verla y publicarla.' };
  },
  async junior_set_thumbnail(p, autor) {
    const { a } = await buscarUna(p.id);
    let m;
    try { m = validarMiniaturas(p.miniaturas); } catch (e) { m = null; }
    if (!m || !m.es) throw new Aviso('Las miniaturas no son válidas: hace falta al menos la de castellano, como data URL de menos de 400 KB.');
    await contenido.guardarFila(String(a.id), { miniaturas: m, miniatura_diseno: null, miniatura_version: Date.now() }, autor);
    return { ok: true, id: String(a.id), idiomas: Object.keys(m) };
  }
};

const iguales = (a, b) => { const h = (x) => crypto.createHash('sha256').update(x).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
// La firma de las claves personales se deriva del secreto del servidor, que nunca sale de él
function firmar(datos) {
  const base = String(process.env.SUPABASE_SECRET_KEY || '');
  if (!base) return null;
  const llave = crypto.createHmac('sha256', base).update('placeta-junior-mcp-v1').digest();
  return crypto.createHmac('sha256', llave).update(datos).digest('base64url');
}
function crearClave(email, ahora = Date.now()) {
  const datos = Buffer.from(JSON.stringify({ e: String(email).toLowerCase(), i: ahora, x: ahora + DIAS * 864e5 })).toString('base64url');
  return { clave: 'pjm1.' + datos + '.' + firmar(datos), caduca: new Date(ahora + DIAS * 864e5).toISOString() };
}
// Devuelve quién firma los cambios, o null si la clave no vale
async function autorizado(req) {
  const dada = (/^Bearer (.+)$/.exec(String((req.headers && req.headers.authorization) || '')) || [])[1];
  if (!dada) return null;
  const t = dada.trim(), fija = String(process.env.MCP_TOKEN || '');
  if (fija.length >= 32 && iguales(t, fija)) return 'mcp';
  const r = /^pjm1\.([A-Za-z0-9_-]{1,600})\.([A-Za-z0-9_-]{43})$/.exec(t);
  if (!r || !firmar(r[1]) || !iguales(r[2], firmar(r[1]))) return null;
  let d;
  try { d = JSON.parse(Buffer.from(r[1], 'base64url').toString('utf8')); } catch (e) { return null; }
  // Sigue siendo administrador, no ha caducado y no la ha anulado
  if (!(d.x > Date.now()) || !contenido.administradores().includes(d.e)) return null;
  try {
    const f = await select('PJ27_auditoria', `accion=eq.mcp_anular&actor=${eq(d.e)}&select=creada_en&order=creada_en.desc&limit=1`);
    if (f[0] && Date.parse(f[0].creada_en) >= d.i) return null;
  } catch (e) { return null; }
  return 'mcp:' + d.e;
}

// Panel /edu/contenidos: crear o anular la clave personal (solo administradores, con su sesión de Google)
const clave = envolver(async (req, res) => {
  if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
  const u = await contenido.exigirAdmin(req);
  const email = String(u.email).toLowerCase(), accion = (req.body || {}).accion;
  res.setHeader('Cache-Control', 'no-store');
  if (accion === 'anular') { await auditar(email, 'mcp_anular', {}); return res.status(200).json({ ok: true }); }
  if (accion !== 'crear') throw httpError(400, 'campo_invalido', { campo: 'accion' });
  if (!firmar('x')) throw httpError(503, 'mcp_desactivado');
  const nueva = crearClave(email);
  await auditar(email, 'mcp_crear', { caduca: nueva.caduca });
  res.status(200).json({ ...nueva, url: URL_MCP });
});

async function responder(m, autor) {
  const ok = (result) => ({ jsonrpc: '2.0', id: m.id, result });
  const mal = (code, message) => ({ jsonrpc: '2.0', id: m.id === undefined ? null : m.id, error: { code, message } });
  if (!m || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return mal(-32600, 'Petición no válida');
  if (m.id === undefined) return null; // notificación
  const p = m.params || {};
  if (m.method === 'initialize') return ok({ protocolVersion: VERSIONES.includes(p.protocolVersion) ? p.protocolVersion : VERSIONES[0], capabilities: { tools: {} }, serverInfo: { name: 'placeta-junior', version: '1.0.0' }, instructions: INSTRUCCIONES });
  if (m.method === 'ping') return ok({});
  if (m.method === 'tools/list') return ok({ tools: HERRAMIENTAS });
  if (m.method !== 'tools/call') return mal(-32601, 'Método no disponible');
  if (!Object.prototype.hasOwnProperty.call(FUNCIONES, p.name)) return mal(-32602, 'Herramienta desconocida');
  try {
    const r = await FUNCIONES[p.name](p.arguments || {}, autor);
    return ok({ content: [{ type: 'text', text: JSON.stringify(r) }] });
  } catch (e) {
    if (!(e instanceof Aviso)) console.error('[mcp]', p.name, e.codigo || e.message);
    return ok({ isError: true, content: [{ type: 'text', text: e instanceof Aviso ? e.message : 'No se ha podido completar (' + (e.codigo || 'error') + ').' }] });
  }
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (String(process.env.MCP_TOKEN || '').length < 32 && !process.env.SUPABASE_SECRET_KEY) return res.status(503).json({ error: 'mcp_desactivado' });
  // Solo clientes MCP: una página web de otro origen no puede usarlo desde el navegador
  const origen = req.headers && req.headers.origin;
  if (origen && !['https://junior.laplaceta.org', 'https://claude.ai'].includes(origen)) return res.status(403).json({ error: 'origen_no_permitido' });
  const ip = String((req.headers && req.headers['x-forwarded-for']) || '').split(',')[0].trim() || 'desconocida';
  if (demasiadas('mcp:' + ip)) return res.status(429).json({ error: 'demasiadas_peticiones' });
  const autor = await autorizado(req);
  if (!autor) { res.setHeader('WWW-Authenticate', 'Bearer'); return res.status(401).json({ error: 'no_autenticado' }); }
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'metodo_no_permitido' }); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body) return res.status(400).json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON no válido' } });
  const lote = Array.isArray(body);
  if (lote && body.length > 10) return res.status(400).json({ error: 'demasiadas_peticiones' });
  const salida = (await Promise.all((lote ? body : [body]).map((m) => responder(m, autor)))).filter(Boolean);
  if (!salida.length) return res.status(202).end();
  return res.status(200).json(lote ? salida : salida[0]);
}

module.exports = { handler, clave, crearClave, HERRAMIENTAS };
