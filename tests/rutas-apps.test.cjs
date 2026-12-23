'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const rutas = require('../vercel.json').routes;
const buscar = (url) => rutas.filter((r) => !r.continue && r.src && new RegExp('^' + r.src.replace(/^\^|\$$/g, '') + '$').test(url))[0];

test('Windows y Android tienen rutas para actividades, juegos y code', () => {
  for (const so of ['windows', 'android']) {
    for (const sec of ['actividades', 'juegos', 'code']) assert.match(buscar(`/app/${so}/${sec}`).headers.Location, new RegExp(`app=${so}`));
    assert.match(buscar(`/app/${so}/actividades/abc-1`).headers.Location, /^\/actividad\/\$1\/jugar\?app=/);
    assert.equal(buscar(`/app/${so}/actividades/a"b`)?.status === 307, false);
  }
});

test('la web aplica cabeceras de seguridad y no carga recursos de Google Fonts', () => {
  const h = rutas[0].headers;
  for (const c of ['X-Content-Type-Options', 'Referrer-Policy', 'Strict-Transport-Security', 'Content-Security-Policy']) assert.ok(h[c], c);
  for (const f of fs.readdirSync('public', { recursive: true }).filter((f) => /\.(html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync('public/' + f, 'utf8'), /fonts\.(googleapis|gstatic)\.com/, f);
});

test('las direcciones limpias de la web sirven la portada y las antiguas siguen llevando a ella', () => {
  for (const u of ['/actividades', '/actividad/4857', '/actividad/abc-1/info', '/actividad/abc-1/jugar', '/juego/12/jugar', '/juegos', '/juego/12', '/juegos-de/x', '/asignatura/mates', '/familias', '/info', '/para-centros/acceso']) assert.match(buscar(u).dest, /^\/api\/pagina\.js\?ruta=/, u);
  const html = fs.readFileSync('public/index.html', 'utf8');
  assert.ok(html.includes('<base href="/">'), 'los recursos relativos funcionan en cualquier profundidad');
  assert.ok(html.includes("location.hash.indexOf('#/')===0"), 'los enlaces antiguos se convierten');
});

test('cada juego tiene un número propio en la tabla', () => {
  const nombres = [...fs.readFileSync('public/js/juegos-ids.js', 'utf8').matchAll(/^ {2}"(.+)",?$/gm)].map((m) => m[1]);
  assert.equal(nombres.length, 89);
  assert.equal(new Set(nombres).size, nombres.length);
});
