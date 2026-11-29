/* Placeta Junior · Generador de códigos QR propio (sin dependencias).
   Modo byte (UTF-8), corrección de errores M, versiones 1 a 10 (hasta ~210 bytes): suficiente para enlaces.
   Basado en la norma ISO/IEC 18004. Uso: PJQR.svg('https://…', { tam: 120 }) → cadena <svg>. */
(function () {
  'use strict';
  const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];          // codewords de corrección por bloque (nivel M)
  const BLOQUES = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];               // número de bloques (nivel M)
  const ALINEA = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  function modulosDatos(v) {
    let r = (16 * v + 128) * v + 64;
    if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  }
  const codewordsDatos = (v) => Math.floor(modulosDatos(v) / 8) - ECC[v] * BLOQUES[v];

  // Reed-Solomon sobre GF(256)
  function mul(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 0xFF; }
  function divisor(grado) {
    const r = new Array(grado).fill(0); r[grado - 1] = 1; let raiz = 1;
    for (let i = 0; i < grado; i++) { for (let j = 0; j < r.length; j++) { r[j] = mul(r[j], raiz); if (j + 1 < r.length) r[j] ^= r[j + 1]; } raiz = mul(raiz, 0x02); }
    return r;
  }
  function resto(datos, div) {
    const r = new Array(div.length).fill(0);
    datos.forEach((b) => { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); });
    return r;
  }

  function utf8(txt) { return Array.from(unescape(encodeURIComponent(txt)), (c) => c.charCodeAt(0)); }

  function codificar(txt) {
    const bytes = utf8(txt);
    let v = 1;
    for (; v <= 10; v++) { const bits = 4 + (v < 10 ? 8 : 16) + bytes.length * 8; if (bits <= codewordsDatos(v) * 8) break; }
    if (v > 10) throw new Error('Texto demasiado largo para el QR');
    const bits = [];
    const poner = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    poner(4, 4); poner(bytes.length, v < 10 ? 8 : 16); bytes.forEach((b) => poner(b, 8));
    const capacidad = codewordsDatos(v) * 8;
    poner(0, Math.min(4, capacidad - bits.length));
    poner(0, (8 - bits.length % 8) % 8);
    for (let p = 0xEC; bits.length < capacidad; p ^= 0xEC ^ 0x11) poner(p, 8);
    const datos = [];
    for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; datos.push(b); }
    // Bloques con su corrección y entrelazado
    const nb = BLOQUES[v], ecc = ECC[v], total = Math.floor(modulosDatos(v) / 8), cortos = nb - total % nb, lenCorto = Math.floor(total / nb);
    const div = divisor(ecc), bloques = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const dat = datos.slice(k, k + lenCorto - ecc + (i < cortos ? 0 : 1)); k += dat.length;
      const b = dat.concat(resto(dat, div)); if (i < cortos) b.splice(lenCorto - ecc, 0, null); bloques.push(b);
    }
    const final = [];
    for (let i = 0; i < bloques[0].length; i++) bloques.forEach((b, j) => { if (i !== lenCorto - ecc || j >= cortos) final.push(b[i]); });
    return { v, final };
  }

  function matriz(txt) {
    const { v, final } = codificar(txt), n = v * 4 + 17;
    const m = Array.from({ length: n }, () => new Array(n).fill(false)), fijo = Array.from({ length: n }, () => new Array(n).fill(false));
    const set = (x, y, on) => { m[y][x] = on; fijo[y][x] = true; };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const buscador = (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < n && yy >= 0 && yy < n) set(xx, yy, d !== 2 && d !== 4); } };
    buscador(3, 3); buscador(n - 4, 3); buscador(3, n - 4);
    const al = ALINEA[v];
    al.forEach((y, i) => al.forEach((x, j) => { if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
    const formato = (mask) => {
      const dat = (0 << 3) | mask; let r = dat; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((dat << 10) | r) ^ 0x5412, bit = (i) => ((b >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i));
      set(8, n - 8, true);
    };
    formato(0);
    if (v >= 7) {
      let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      const b = (v << 12) | r;
      for (let i = 0; i < 18; i++) { const on = ((b >>> i) & 1) !== 0, a = n - 11 + i % 3, c = Math.floor(i / 3); set(a, c, on); set(c, a, on); }
    }
    // Datos en zigzag
    let i = 0;
    for (let der = n - 1; der >= 1; der -= 2) {
      if (der === 6) der = 5;
      for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
        const x = der - j, sube = ((der + 1) & 2) === 0, y = sube ? n - 1 - vert : vert;
        if (!fijo[y][x] && i < final.length * 8) { m[y][x] = ((final[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0; i++; }
      }
    }
    // Máscara con menos penalización
    const MASK = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const aplicar = (k) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fijo[y][x] && MASK[k](x, y)) m[y][x] = !m[y][x]; };
    const penal = () => {
      let p = 0, oscuros = 0;
      for (let y = 0; y < n; y++) { let run = 1; for (let x = 0; x < n; x++) { if (m[y][x]) oscuros++; if (x && m[y][x] === m[y][x - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let x = 0; x < n; x++) { let run = 1; for (let y = 1; y < n; y++) { if (m[y][x] === m[y - 1][x]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
      return p + Math.floor(Math.abs(oscuros * 20 - n * n * 10) / (n * n)) * 10;
    };
    let mejor = 0, minimo = Infinity;
    for (let k = 0; k < 8; k++) { aplicar(k); formato(k); const p = penal(); if (p < minimo) { minimo = p; mejor = k; } aplicar(k); }
    aplicar(mejor); formato(mejor);
    return m;
  }

  function svg(txt, op) {
    const o = op || {}, m = matriz(String(txt)), n = m.length, borde = 4, tot = n + borde * 2;
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) d += 'M' + (x + borde) + ' ' + (y + borde) + 'h1v1h-1z';
    return '<svg class="' + (o.clase || 'pj-qr') + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + tot + ' ' + tot + '" width="' + (o.tam || 120) + '" height="' + (o.tam || 120) + '" shape-rendering="crispEdges" role="img" aria-label="' + (o.etiqueta || 'Código QR') + '"><rect width="' + tot + '" height="' + tot + '" fill="#fff"/><path d="' + d + '" fill="' + (o.color || '#000') + '"/></svg>';
  }

  window.PJQR = { svg, matriz };
})();
