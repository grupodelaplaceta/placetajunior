'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const rutas = require('../vercel.json').routes;
const buscar = (url) => rutas.filter((r) => !r.continue && r.src && new RegExp('^' + r.src.replace(/^\^|\$$/g, '') + '$').test(url))[0];

test('Windows y Android tienen rutas para actividades, juegos y code', () => {
  for (const so of ['windows', 'android']) {
    for (const sec of ['actividades', 'juegos', 'code']) assert.match(buscar(`/app/${so}/${sec}`).headers.Location, new RegExp(`app=${so}`));
    assert.match(buscar(`/app/${so}/actividades/abc-1`).headers.Location, /jugar=\$1/);
    assert.equal(buscar(`/app/${so}/actividades/a"b`)?.status === 307, false);
  }
});

test('la web aplica cabeceras de seguridad y no carga recursos de Google Fonts', () => {
  const h = rutas[0].headers;
  for (const c of ['X-Content-Type-Options', 'Referrer-Policy', 'Strict-Transport-Security', 'Content-Security-Policy']) assert.ok(h[c], c);
  for (const f of fs.readdirSync('public', { recursive: true }).filter((f) => /\.(html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync('public/' + f, 'utf8'), /fonts\.(googleapis|gstatic)\.com/, f);
});
