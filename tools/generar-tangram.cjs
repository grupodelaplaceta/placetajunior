'use strict';
/* Genera siluetas de tangram: cada figura coloca las 7 piezas (las mismas que el juego) sin solaparse y tocándose por los lados.
   Uso: node tools/generar-tangram.cjs  → escribe tools/tangram-figuras.json y las inserta en public/js/app.js (entre marcas).
   Determinista: misma semilla, mismas figuras. */
const fs = require('fs');
const path = require('path');

const PIEZAS = [
  [[0, 0], [200, 0], [100, 100]], [[0, 0], [100, 100], [0, 200]], [[100, 100], [150, 50], [200, 100], [150, 150]],
  [[200, 0], [150, 50], [200, 100]], [[200, 100], [200, 200], [150, 150]], [[0, 200], [100, 100], [150, 150]], [[0, 200], [150, 150], [200, 200]]
];
let seed = 20261203;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const area = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const centro = (p) => p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]);
function clip(subject, clipper) { // Sutherland-Hodgman, polígonos convexos
  const ccw = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0;
  const C = ccw(clipper) ? clipper : clipper.slice().reverse();
  let out = ccw(subject) ? subject : subject.slice().reverse();
  for (let i = 0; i < C.length && out.length; i++) {
    const a = C[i], b = C[(i + 1) % C.length], inside = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-9;
    const inter = (p, q) => { const x1 = p[0], y1 = p[1], x2 = q[0], y2 = q[1], x3 = a[0], y3 = a[1], x4 = b[0], y4 = b[1], d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d; return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)]; };
    const inp = out; out = [];
    inp.forEach((p, j) => { const q = inp[(j + 1) % inp.length]; if (inside(p)) { out.push(p); if (!inside(q)) out.push(inter(p, q)); } else if (inside(q)) out.push(inter(p, q)); });
  }
  return out;
}
const solape = (p, q) => (clip(p, q).length >= 3 ? area(clip(p, q)) : 0);
function transformar(p, rot, espejo, dx, dy) {
  const c = centro(p);
  return p.map(([x, y]) => { let u = x - c[0], v = y - c[1]; if (espejo) u = -u; for (let r = 0; r < rot; r++) { const t = u; u = -v; v = t; } return [u + c[0] + dx, v + c[1] + dy]; });
}
const lados = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const largo = (s) => Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]);
function tocan(a, b) { // comparten un tramo de lado (no solo un vértice)
  for (const s of lados(a)) for (const t of lados(b)) {
    const L = largo(s), ux = (s[1][0] - s[0][0]) / L, uy = (s[1][1] - s[0][1]) / L;
    const dist = (p) => Math.abs((p[0] - s[0][0]) * uy - (p[1] - s[0][1]) * ux);
    if (dist(t[0]) > 0.6 || dist(t[1]) > 0.6) continue;
    const pr = (p) => (p[0] - s[0][0]) * ux + (p[1] - s[0][1]) * uy, a0 = Math.min(pr(t[0]), pr(t[1])), a1 = Math.max(pr(t[0]), pr(t[1]));
    if (Math.min(L, a1) - Math.max(0, a0) > 5) return true;
  }
  return false;
}
function ensamblar() {
  const orden = PIEZAS.map((_, i) => i).sort(() => rnd() - 0.5);
  const col = [transformar(PIEZAS[orden[0]], Math.floor(rnd() * 4), rnd() < .5, 0, 0)];
  for (let k = 1; k < 7; k++) {
    const base = PIEZAS[orden[k]];
    // candidatos propios (traslación exacta por vértices coincidentes)
    const buenas = [];
    for (let rot = 0; rot < 4; rot++) for (const esp of [false, true]) {
      const p0 = transformar(base, rot, esp, 0, 0);
      for (const q of col) for (const a of q) for (const b of p0) {
        const p = transformar(base, rot, esp, a[0] - b[0], a[1] - b[1]);
        if (col.every((o) => solape(p, o) < 1) && col.some((o) => tocan(p, o))) buenas.push(p);
      }
    }
    if (!buenas.length) return null;
    col.push(buenas[Math.floor(rnd() * buenas.length)]);
  }
  return col;
}
function trama(col) { // rejilla de 10 unidades para medir el contorno y comparar siluetas
  const S = 5, celdas = new Set();
  col.forEach((p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let x = Math.floor(Math.min(...xs) / S); x <= Math.ceil(Math.max(...xs) / S); x++) for (let y = Math.floor(Math.min(...ys) / S); y <= Math.ceil(Math.max(...ys) / S); y++) {
      const c = [(x + .5) * S, (y + .5) * S]; if (p.every((a, i) => { const b = p[(i + 1) % p.length]; return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) >= -1e-6; }) || p.every((a, i) => { const b = p[(i + 1) % p.length]; return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 1e-6; })) celdas.add(x + ',' + y); } });
  return celdas;
}
function interes(col) {
  const T = trama(col); let borde = 0;
  for (const k of T) { const [x, y] = k.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (!T.has((x + dx) + ',' + (y + dy))) borde++; }); }
  const xs = col.flatMap((p) => p.map((q) => q[0])), ys = col.flatMap((p) => p.map((q) => q[1]));
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  // huecos: casillas vacías que no se pueden alcanzar desde fuera
  const cs = [...T].map((k) => k.split(',').map(Number)), x0 = Math.min(...cs.map((c) => c[0])) - 1, x1 = Math.max(...cs.map((c) => c[0])) + 1, y0 = Math.min(...cs.map((c) => c[1])) - 1, y1 = Math.max(...cs.map((c) => c[1])) + 1;
  const visto = new Set([x0 + ',' + y0]), cola = [[x0, y0]];
  while (cola.length) { const [x, y] = cola.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (nx < x0 || nx > x1 || ny < y0 || ny > y1 || T.has(k) || visto.has(k)) return; visto.add(k); cola.push([nx, ny]); }); }
  const huecos = (x1 - x0 + 1) * (y1 - y0 + 1) - T.size - visto.size;
  return { borde, huecos, ratio: Math.max(w, h) / Math.min(w, h), w, h, T };
}
function normalizar(col) {
  const xs = col.flatMap((p) => p.map((q) => q[0])), ys = col.flatMap((p) => p.map((q) => q[1])), x0 = Math.min(...xs), y0 = Math.min(...ys);
  return { w: Math.round(Math.max(...xs) - x0), h: Math.round(Math.max(...ys) - y0), p: col.map((p) => p.map((q) => [+(q[0] - x0).toFixed(1), +(q[1] - y0).toFixed(1)])) };
}
function generar(n) {
  const out = [], huellas = [];
  for (let intento = 0; intento < 60000 && out.length < n; intento++) {
    const col = ensamblar(); if (!col) continue;
    const m = interes(col);
    if (m.borde < 300 || m.borde > 460 || m.huecos > 0 || m.ratio > 2.6) continue; // ni un cuadrado compacto ni una tira
    const h = [...m.T].sort().length + ':' + Math.round(m.w / 10) + 'x' + Math.round(m.h / 10) + ':' + m.borde;
    if (huellas.includes(h)) continue; huellas.push(h);
    out.push(normalizar(col));
  }
  return out;
}
module.exports = { PIEZAS, area, solape, tocan, generar };
if (require.main === module) {
  const figuras = generar(24);
  fs.writeFileSync(path.join(__dirname, 'tangram-figuras.json'), JSON.stringify(figuras));
  const f = path.join(__dirname, '..', 'public', 'js', 'app.js'), s = fs.readFileSync(f, 'utf8');
  const marca = /\/\* TANGRAM_FIGURAS \*\/.*?\/\* \/TANGRAM_FIGURAS \*\//s;
  if (marca.test(s)) fs.writeFileSync(f, s.replace(marca, () => '/* TANGRAM_FIGURAS */const TANGRAM_FIGURAS = ' + JSON.stringify(figuras) + ';/* /TANGRAM_FIGURAS */'));
  console.log('Figuras:', figuras.length);
}
