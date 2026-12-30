'use strict';
// Sirve la portada con el título, la descripción y la imagen propios de cada dirección, para que
// buscadores y redes (que no ejecutan JavaScript) vean la página correcta. El cuerpo no cambia.
const fs = require('node:fs');
const path = require('node:path');
const datos = require('./paginas.json');

const WEB = 'https://junior.laplaceta.org';
const API = 'https://rsp.laplaceta.org/api/junior/actividades?solo_publicas=1';
const RUTA = /^\/(?:(actividades|juegos|biblioteca(?:\/[a-z0-9-]+)?|familias|info|para-centros(?:\/[a-z]+)?)|(actividad)\/([^/]+)(\/(?:info|jugar))?|(asignatura|juegos-de)\/[^/]+|(juego)\/(\d+)(?:\/jugar)?)\/?$/;
const SECCIONES = {
  actividades: ['Actividades educativas', 'Actividades para aprender jugando, de 6 a 12 años o más. Sin cuentas ni registro.'],
  biblioteca: ['Biblioteca de cuadernillos', 'Actividades interactivas que amplían los cuadernillos de Placeta Junior: lógica y patrones para 3, 4 y 5 años, caligrafía para 1.º y BotXifra (lógica, robots y mundo digital) para toda la Primaria.'],
  juegos: ['Juegos para Infantil', 'Juegos educativos para 3 a 5 años: pintar, música, trazos y puzles. Sin registro.'],
  familias: ['Para familias', 'Consejos y garantías de Placeta Junior para las familias.'],
  info: ['Información', 'Qué es Placeta Junior, para qué edades es y en qué dispositivos funciona.'],
  'para-centros': ['Para centros y docentes', 'Placeta Junior en el aula y en el centro: actividades, juegos y configuración propia.']
};
// Cada libro de la biblioteca, con su título y descripción propios
const LIBROS = {
  'logica-3': ['Lógica y patrones · 3 años', 'Juegos del cuadernillo «Lógica y patrones» para 3 años: patrones, el intruso, parejas y laberintos. Sin registro.'],
  'logica-4': ['Lógica y patrones · 4 años', 'Juegos del cuadernillo «Lógica y patrones» para 4 años: patrones, el intruso, cuadrículas y laberintos. Sin registro.'],
  'logica-5': ['Lógica y patrones · 5 años', 'Juegos del cuadernillo «Lógica y patrones» para 5 años: patrones, el intruso, contar y laberintos. Sin registro.'],
  'letra-1': ['Mi Letra Mola · 1.º de Primaria', 'Juegos de caligrafía del cuadernillo «Mi Letra Mola»: trazos, abecedario, palabras y frases para 1.º de Primaria.'],
  'botxifra-inicial': ['BOTXIFRA. Cervell On · 6 a 8 años', 'Actividades del cuaderno BotXifra Cervell On: algoritmos, robots, patrones, códigos y primeros datos. Sin registro.'],
  'botxifra-mitja': ['BOTXIFRA. Cervell Turbo · 8 a 10 años', 'Actividades del cuaderno BotXifra Cervell Turbo: bucles, código binario, datos, noticias falsas e IA. Sin registro.'],
  'botxifra-superior': ['BOTXIFRA. Cervell Pro · 10 a 12 años', 'Actividades del cuaderno BotXifra Cervell Pro: variables, puertas lógicas, mensajes cifrados, estadística e IA. Sin registro.']
};
// Juegos de «Mi Letra Mola»: su edad no es la de Infantil
const DE_LETRA = ['Rectes i bucles', 'Ones i zigzags', "Traça l'abecedari", 'Traça paraules', 'Escriu el nom', 'Ordena la frase'];

let plantilla = null;
let cache = { hasta: 0, lista: [] };

function leerPlantilla() {
  if (!plantilla) plantilla = fs.readFileSync(path.join(__dirname, '..', '..', 'public', 'index.html'), 'utf8');
  return plantilla;
}

async function actividadDelServidor(id, pedir) {
  if (Date.now() > cache.hasta) {
    try {
      const r = await pedir(API, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(2500) });
      if (r.ok) cache = { hasta: Date.now() + 600000, lista: (await r.json()).actividades || [] };
    } catch (e) { /* sin servidor: la página sale con los datos generales */ }
  }
  return cache.lista.find((a) => String(a.id) === id) || null;
}

async function metadatos(ruta, pedir) {
  const m = RUTA.exec(ruta);
  if (!m) return null;
  const limpia = ruta.replace(/\/$/, '').replace(/^(\/(?:actividad|juego)\/[^/]+)\/(?:info|jugar)$/, '$1');
  const meta = { url: WEB + limpia };
  if (m[1]) {
    const [seccion, parte] = m[1].split('/');
    const libro = seccion === 'biblioteca' && Object.prototype.hasOwnProperty.call(LIBROS, parte) ? parte : null;
    const [titulo, descripcion] = libro ? LIBROS[libro] : SECCIONES[seccion];
    if (libro) meta.imagen = [`/img/biblioteca/${libro}.webp`];
    return Object.assign(meta, { titulo, descripcion });
  }
  if (m[6]) {
    const juego = datos.juegos[Number(m[7]) - 1];
    if (!juego) return meta;
    Object.assign(meta, { titulo: juego.nombre, descripcion: `Juega a ${juego.nombre} en Placeta Junior: juego educativo para ${DE_LETRA.includes(juego.clave) ? '1.º de Primaria' : '3 a 5 años'}, sin registro.` });
    if (juego.imagen) meta.imagen = juego.imagen;
    return meta;
  }
  if (m[2]) {
    let id = m[3];
    try { id = decodeURIComponent(id); } catch (e) { /* identificador mal codificado */ }
    const a = (Object.prototype.hasOwnProperty.call(datos.actividades, id) && datos.actividades[id]) || await actividadDelServidor(id, pedir);
    if (!a) return meta;
    Object.assign(meta, { titulo: a.titulo, descripcion: a.descripcion || `${a.titulo}: actividad educativa de Placeta Junior.` });
    const img = a.miniatura_url || a.miniaturaUrl || a.portada_url;
    if (typeof img === 'string' && /^https:\/\/\S+$/.test(img)) meta.imagen = [img];
  }
  return meta;
}

const escapar = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function aplicar(html, meta) {
  const poner = (patron, valor) => { html = html.replace(patron, (todo, antes, despues) => antes + escapar(valor) + despues); };
  const etiqueta = (nombre) => new RegExp(`(<meta (?:property|name)="${nombre}"[^>]*? content=")[^"]*(")`);
  if (meta.titulo) {
    const titulo = `${meta.titulo} · Placeta Junior`;
    poner(/(<title>)[^<]*(<\/title>)/, titulo);
    poner(etiqueta('og:title'), titulo);
    poner(etiqueta('twitter:title'), titulo);
    poner(etiqueta('og:image:alt'), titulo);
  }
  if (meta.descripcion) {
    const d = String(meta.descripcion).replace(/\s+/g, ' ').slice(0, 155);
    poner(etiqueta('description'), d);
    poner(etiqueta('og:description'), d);
  }
  poner(/(<link rel="canonical" href=")[^"]*(")/, meta.url);
  poner(etiqueta('og:url'), meta.url);
  if (meta.imagen) {
    const [src, ancho, alto] = meta.imagen;
    const url = src.startsWith('/') ? WEB + src : src;
    poner(etiqueta('og:image'), url);
    poner(etiqueta('twitter:image'), url);
    if (ancho && alto) { poner(etiqueta('og:image:width'), ancho); poner(etiqueta('og:image:height'), alto); }
    else html = html.replace(/<meta property="og:image:(width|height)"[^>]*>\n?/g, '');
  }
  // Ruta de navegación para buscadores
  if (meta.titulo && meta.url !== `${WEB}/`) {
    const migas = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Inicio', `${WEB}/`], [meta.titulo, meta.url]]
      .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) };
    // Sin "<" en el JSON: el título puede venir del catálogo
    const json = JSON.stringify(migas).replace(/</g, '\\u003c');
    html = html.replace('</head>', () => `<script type="application/ld+json">${json}</script>\n</head>`);
  }
  return html;
}

// El mapa del sitio fijo y, detrás, las actividades publicadas en el catálogo (cambian sin desplegar)
async function mapaDelSitio(pedir) {
  const fijo = fs.readFileSync(path.join(__dirname, '..', '..', 'public', 'sitemap.xml'), 'utf8');
  await actividadDelServidor('', pedir);
  const nuevas = cache.lista.map((a) => `${WEB}/actividad/${encodeURIComponent(String(a.id))}`).filter((u) => !fijo.includes(`<loc>${u}</loc>`));
  return fijo.replace('</urlset>', () => nuevas.map((u) => `  <url><loc>${escapar(u)}</loc><priority>0.6</priority></url>\n`).join('') + '</urlset>');
}

async function manejar(req, res, pedir = fetch) {
  const q = new URL(req.url, WEB).searchParams;
  const ruta = q.get('ruta') || '/';
  try {
    if (ruta === '/sitemap.xml') {
      const xml = await mapaDelSitio(pedir);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
      res.end(xml);
      return;
    }
    const meta = await metadatos(ruta, pedir);
    const html = meta ? aplicar(leerPlantilla(), meta) : leerPlantilla();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
    res.end(html);
  } catch (e) {
    // Si algo falla, la web sigue funcionando: la portada estática recupera la dirección.
    res.statusCode = 302;
    res.setHeader('Location', '/?ruta=' + encodeURIComponent(ruta) + (q.get('app') ? '&app=' + encodeURIComponent(q.get('app')) : ''));
    res.end();
  }
}

module.exports = (req, res) => manejar(req, res);
Object.assign(module.exports, { manejar, metadatos, aplicar });
