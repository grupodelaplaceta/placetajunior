/* Placeta Junior · Miniaturas automáticas para actividades de Placeta Junior Code
   Estilo de marca con una vista previa del resultado esperado del primer reto: el tablero con Candela
   en la salida, las monedas, la estrella y el camino que tiene que seguir (puede salir recortado).
   Uso: PJCodeMini.esCode(actividad) · PJCodeMini.generar(actividad) → Promise<dataURL> */
(function () {
  'use strict';
  if (window.PJCodeMini) return;
  const W = 1280, H = 720;
  const cache = new Map();

  function ejerciciosDe(a) {
    const c = a && a.contenido; if (!c) return [];
    if (c.tipo === 'code_blocks' && Array.isArray(c.ejercicios)) return c.ejercicios;
    const b = (c.bloques || []).find((x) => x && x.tipo === 'code_blocks');
    if (b) return b.ejercicios || (b.datos && b.datos.ejercicios) || [];
    const n = (c.niveles || []).flatMap((x) => x.bloques || []).find((x) => x && x.tipo === 'code_blocks');
    return n ? (n.ejercicios || (n.datos && n.datos.ejercicios) || []) : [];
  }
  const esCode = (a) => !!(a && (a.tipo === 'code_blocks' || ejerciciosDe(a).length));

  // Camino más corto (por casillas libres) pasando por las monedas y acabando en la estrella
  function camino(ej) {
    const e = ej.escenario || {}, w = e.ancho || 6, h = e.alto || 6;
    const bloq = new Set((e.obstaculos || []).map((o) => o.x + ',' + o.y));
    const bfs = (a, b) => {
      const cola = [[a]], vistos = new Set([a.x + ',' + a.y]);
      while (cola.length) {
        const ruta = cola.shift(), p = ruta[ruta.length - 1];
        if (p.x === b.x && p.y === b.y) return ruta;
        for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
          const n = { x: p.x + dx, y: p.y + dy }, k = n.x + ',' + n.y;
          if (n.x < 0 || n.y < 0 || n.x >= w || n.y >= h || bloq.has(k) || vistos.has(k)) continue;
          vistos.add(k); cola.push(ruta.concat([n]));
        }
      }
      return [a];
    };
    let actual = { x: (ej.inicio || {}).x || 0, y: (ej.inicio || {}).y || 0 }, total = [actual];
    const paradas = (e.monedas || []).slice().concat([(ej.objetivo || {}).posicion || { x: w - 1, y: h - 1 }]);
    paradas.forEach((p) => { const r = bfs(actual, p); total = total.concat(r.slice(1)); actual = p; });
    return total;
  }

  function tableroSVG(ej) {
    const e = ej.escenario || {}, w = e.ancho || 6, h = e.alto || 6, C = 100;
    const T = window.PJCandela ? PJCandela.tema(e, ej.identificador || ej.titulo) : { fondo: '#8FD16F', a: '#CDEFB4', b: '#BDE8A0', borde: '#7CC05C', obst: '<circle r="30" fill="#6D4C41"/>', adorno: '' };
    const celdas = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) celdas.push(`<rect x="${x * C + 3}" y="${y * C + 3}" width="${C - 6}" height="${C - 6}" rx="14" fill="${(x + y) % 2 ? T.a : T.b}"/>`);
    const en = (p, s) => `<g transform="translate(${p.x * C + C / 2} ${p.y * C + C / 2})">${s}</g>`;
    const obst = (e.obstaculos || []).map((o) => en(o, T.obst)).join('');
    const adornos = [[w - 1, 0], [0, h - 1]].filter(([x, y]) => !(e.obstaculos || []).some((o) => o.x === x && o.y === y)).map(([x, y]) => en({ x, y }, `<g opacity=".7">${T.adorno}</g>`)).join('');
    const monedas = (e.monedas || []).map((m) => en(m, '<circle r="20" fill="#FFC107" stroke="#E0A000" stroke-width="5"/><path d="M0-9v18" stroke="#E0A000" stroke-width="5" stroke-linecap="round"/>')).join('');
    const meta = (ej.objetivo || {}).posicion;
    const estrella = meta ? en(meta, '<circle r="38" fill="#fff" opacity=".55"/><path d="M0-32l9 19 21 2-16 14 5 21-19-11-19 11 5-21-16-14 21-2z" fill="#FFD21F" stroke="#E0A000" stroke-width="4" stroke-linejoin="round"/>') : '';
    const ruta = camino(ej), puntos = ruta.map((p) => `${p.x * C + C / 2},${p.y * C + C / 2}`).join(' ');
    const linea = ruta.length > 1 ? `<polyline points="${puntos}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><polyline points="${puntos}" fill="none" stroke="#FF8A00" stroke-width="8" stroke-dasharray="2 18" stroke-linecap="round" stroke-linejoin="round"/>` : '';
    const ini = ej.inicio || { x: 0, y: 0 }, dir = { derecha: 0, abajo: 1, izquierda: 2, arriba: 3 }[ini.direccion] || 0;
    const candela = window.PJCandela ? en(ini, PJCandela.personaje(C, '#5B14C8', dir)) : en(ini, '<circle r="30" fill="#5B14C8"/>');
    const bw = w * C, bh = h * C;
    // Recorte a la zona del reto (lo que importa) con una casilla de margen, mínimo 4×3
    const pts = ruta.concat([ini], e.obstaculos || [], e.monedas || [], meta ? [meta] : []);
    let x0 = Math.max(0, Math.min(...pts.map((q) => q.x)) - 1), x1 = Math.min(w - 1, Math.max(...pts.map((q) => q.x)) + 1);
    let y0 = Math.max(0, Math.min(...pts.map((q) => q.y)) - 1), y1 = Math.min(h - 1, Math.max(...pts.map((q) => q.y)) + 1);
    while (x1 - x0 < 3) { if (x1 < w - 1) x1++; else if (x0 > 0) x0--; else break; }
    while (y1 - y0 < 2) { if (y1 < h - 1) y1++; else if (y0 > 0) y0--; else break; }
    const vx = x0 * C - 20, vy = y0 * C - 20, vw = (x1 - x0 + 1) * C + 40, vh = (y1 - y0 + 1) * C + 40;
    return { w: vw, h: vh, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${vh}" viewBox="${vx} ${vy} ${vw} ${vh}">
      <rect x="-20" y="-20" width="${bw + 40}" height="${bh + 40}" rx="34" fill="${T.fondo}"/><rect x="-6" y="-6" width="${bw + 12}" height="${bh + 12}" rx="22" fill="${T.borde}"/>
      ${celdas.join('')}${adornos}${linea}${obst}${monedas}${estrella}${candela}</svg>` };
  }

  const cargar = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  function asegurarCandela() {
    if (window.PJCandela) return Promise.resolve();
    return new Promise((r) => { const s = document.createElement('script'); s.src = '/code/candela.js?v=1'; s.onload = s.onerror = r; document.head.appendChild(s); });
  }
  function lineas(g, txt, max, n) {
    const out = []; let l = '';
    String(txt).split(/\s+/).forEach((p) => { const pr = l ? l + ' ' + p : p; if (l && g.measureText(pr).width > max) { out.push(l); l = p; } else l = pr; });
    if (l) out.push(l);
    if (out.length > n) { out.length = n; out[n - 1] = out[n - 1].replace(/\s*\S*$/, '') + '…'; }
    return out;
  }

  // Tipografías de marca cargadas expresamente (el lienzo no espera a las de la página)
  let listas = null;
  function fuentes() {
    if (listas) return listas;
    const caras = [['PJM Fredoka', '/fonts/fredoka-latin-700-normal.woff2', '700'], ['PJM Outfit', '/fonts/outfit_bold.woff2', '700'], ['PJM Outfit', '/fonts/outfit_medium.woff2', '500']];
    listas = Promise.race([Promise.all(caras.map(([n, u, w]) => { try { const f = new FontFace(n, `url(${u})`, { weight: w }); document.fonts.add(f); return f.load().catch(() => null); } catch (e) { return null; } })), new Promise((r) => setTimeout(r, 2500))]);
    return listas;
  }
  const NIVEL = { facil: 'Inicial', fácil: 'Inicial', inicial: 'Inicial', media: 'Intermedio', intermedia: 'Intermedio', intermedio: 'Intermedio', dificil: 'Avanzado', difícil: 'Avanzado', avanzada: 'Avanzado', avanzado: 'Avanzado' };
  function nivelDe(a, ejs) {
    const v = String(a.dificultad || (ejs[0] && ejs[0].dificultad) || '').toLowerCase();
    return NIVEL[v] || '';
  }

  async function generar(a) {
    const clave = String(a.id || a.titulo || '');
    if (cache.has(clave)) return cache.get(clave);
    const p = (async () => {
      const ejs = ejerciciosDe(a); if (!ejs.length) return '';
      await asegurarCandela();
      await fuentes();
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      // fondo de marca con rejilla de «programación»
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#4D0DB3'); gr.addColorStop(1, '#1D1744'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 2; for (let x = 0; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      // tablero del primer reto: grande, girado y algo recortado por la derecha
      const T = tableroSVG(ejs[0]), im = await cargar('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(T.svg));
      if (im) {
        const k = Math.min(760 / T.w, 600 / T.h);
        g.save(); g.translate(1000, 400); g.rotate(-0.08); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
        g.drawImage(im, -T.w * k / 2, -T.h * k / 2, T.w * k, T.h * k); g.restore();
      }
      // textos
      g.font = '700 26px "PJM Outfit", Outfit, sans-serif'; const lw = g.measureText('PLACETA JUNIOR CODE').width + 44;
      g.fillStyle = '#2EC4B6'; g.beginPath(); g.roundRect(64, 70, lw, 52, 26); g.fill();
      g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText('PLACETA JUNIOR CODE', 86, 97);
      g.font = '700 74px "PJM Fredoka", Fredoka, sans-serif'; g.textBaseline = 'alphabetic';
      const ls = lineas(g, a.titulo || 'Reto de programación', 500, 3);
      g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 5;
      ls.forEach((t, i) => g.fillText(t, 64, 230 + i * 84)); g.shadowColor = 'transparent';
      const y2 = 230 + ls.length * 84 + 10;
      g.font = '500 30px "PJM Outfit", Outfit, sans-serif'; g.fillStyle = 'rgba(255,255,255,.88)';
      g.fillText(ejs.length + (ejs.length === 1 ? ' reto' : ' retos') + ' con bloques', 64, y2);
      // nivel del reto
      const nivel = nivelDe(a, ejs);
      if (nivel) {
        const col = { Inicial: '#2FCB3B', Intermedio: '#FF8A00', Avanzado: '#FF4B4B' }[nivel];
        g.font = '700 26px "PJM Outfit", Outfit, sans-serif'; const txt = 'Nivel ' + nivel.toLowerCase(), nw = g.measureText(txt).width + 70;
        g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.roundRect(64, y2 + 34, nw, 52, 26); g.fill();
        [0, 1, 2].forEach((k) => { g.fillStyle = k <= ['Inicial', 'Intermedio', 'Avanzado'].indexOf(nivel) ? col : 'rgba(255,255,255,.3)'; g.fillRect(84 + k * 10, y2 + 70 - k * 8 - 10, 7, 10 + k * 8); });
        g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(txt, 124, y2 + 61); g.textBaseline = 'alphabetic';
      }
      // edad en bocadillo
      const edad = String(a.edad_recomendada || '').replace(/\s/g, '');
      if (edad) {
        g.font = '700 44px "PJM Fredoka", Fredoka, sans-serif'; const ew = g.measureText(edad).width + 50;
        g.fillStyle = '#FFD21F'; g.beginPath(); g.roundRect(64, H - 170, ew, 78, 24); g.fill();
        g.beginPath(); g.moveTo(84, H - 96); g.lineTo(76, H - 70); g.lineTo(112, H - 94); g.fill();
        g.fillStyle = '#1D1744'; g.textBaseline = 'middle'; g.fillText(edad, 89, H - 129);
      }
      // franja de colores de la marca
      ['#FF4B4B', '#FF8A00', '#FFD21F', '#2FCB3B', '#2E8BFF'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * W / 5, H - 14, W / 5, 14); });
      return cv.toDataURL('image/jpeg', 0.86);
    })();
    cache.set(clave, p);
    return p;
  }

  window.PJCodeMini = { esCode, generar, camino };
})();
