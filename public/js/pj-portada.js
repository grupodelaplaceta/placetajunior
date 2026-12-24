/* Portada única de cada actividad: la misma en la tarjeta de la web, en el detalle y al entrar.
   Orden: miniatura guardada por el creador (por idioma) > portada subida > miniatura de Code > carátula de marca. */
(function () {
  if (window.PJPortada) return;
  function roundRectPath(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  let logo = null;
  function cargarLogo() { if (!logo) logo = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = '/img/miniaturas/logo.png'; }); return logo; }
// Carátula por defecto con la imagen de marca: color plano por asignatura, formas planas,
// icono vectorial en una ficha blanca y título con la tipografía de Placeta Junior.
const CARATULA_TEMAS = [
  [/code|progra|inform|computacional|botxifra|stem|robot/i, '#6D28D9', '#FFC400', 'M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14'],
  [/mate|calc|n[uú]mer|geom/i, '#2E7BEF', '#FFC400', 'M5 4h14v16H5zM8 8h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2'],
  [/leng|lect|idiom|castell|valenc|catal|euskar|literat|escrit/i, '#E8590C', '#FFE08A', 'M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4zM20 5h-4a3 3 0 0 0-3 3'],
  [/ingl|english/i, '#D6336C', '#FFC400', 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5'],
  [/cien|natur|bio|medio|animal|f[ií]sic|qu[ií]m/i, '#2B9348', '#FFE08A', 'M9 3h6M10 3v6L5 19a1 1 0 0 0 1 2h12a1 1 0 0 0 1-2l-5-10V3M7.5 14h9'],
  [/geo|hist|social|mundo|mapa/i, '#E03131', '#FFE08A', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],
  [/arte|pl[aá]st|dib|m[uú]sic/i, '#F08C00', '#FFFFFF', 'M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-2 0-3 4 0 5-2a9 9 0 0 0-7-11zM8 10h0M12 7h0M16 10h0']
];
function temaCaratula(cat, tipo) {
  const txt = `${cat || ''} ${tipo === 'code_blocks' ? 'code' : ''}`;
  const t = CARATULA_TEMAS.find(([re]) => re.test(txt));
  return t ? t.slice(1) : ['#6D28D9', '#FFC400', 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6-4.5-4.2 6.1-.8z'];
}
async function generarCaratula(a) {
  const imgLogo = await Promise.race([cargarLogo(), new Promise((r) => setTimeout(() => r(null), 1200))]);
  try {
    if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load('400 40px "Fredoka One"'), new Promise((r) => setTimeout(r, 900))]);
    const W = 640, H = 360;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const [fondo, acento, icono] = temaCaratula(a.cat, a.tipo);
    ctx.fillStyle = fondo; ctx.fillRect(0, 0, W, H);
    // Formas planas de marca (sin degradados ni sombras)
    ctx.fillStyle = acento; ctx.beginPath(); ctx.arc(W - 40, 30, 92, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.arc(40, H + 10, 130, 0, Math.PI * 2); ctx.fill();
    // Franja de colores de la marca
    ['#F0506E', '#FF8A00', '#FFC400', '#12C994', '#2E8BFF'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * W / 5, H - 12, W / 5 + 1, 12); });
    // Ficha blanca con el icono de la asignatura
    const fx = 44, fy = 52, fs = 132;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; roundRectPath(ctx, fx, fy + 8, fs, fs, 30); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; roundRectPath(ctx, fx, fy, fs, fs, 30); ctx.fill();
    ctx.save(); ctx.translate(fx + 22, fy + 22); ctx.scale(88 / 24, 88 / 24);
    ctx.strokeStyle = fondo; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(icono)); ctx.restore();
    // Título (hasta 3 líneas) en Fredoka One
    const titulo = String(a.tit || 'Actividad').trim();
    const x = fx + fs + 30, maxW = W - x - 118; // hueco para el logo de arriba a la derecha
    let tam = 44, lineas = [];
    for (; tam >= 22; tam -= 2) {
      ctx.font = `400 ${tam}px "Fredoka One","Fredoka","Plus Jakarta Sans",sans-serif`;
      lineas = []; let l = '';
      titulo.split(/\s+/).forEach((p) => { const pr = l ? `${l} ${p}` : p; if (l && ctx.measureText(pr).width > maxW) { lineas.push(l); l = p; } else l = pr; });
      if (l) lineas.push(l);
      if (lineas.length <= 3) break;
    }
    if (lineas.length > 3) { lineas.length = 3; lineas[2] = lineas[2].replace(/\s*\S*$/, '') + '…'; }
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const alto = tam * 1.1, y0 = fy + fs / 2 - (lineas.length * alto) / 2 + tam * .82;
    lineas.forEach((t, i) => ctx.fillText(t, x, y0 + i * alto, maxW));
    // Etiqueta de asignatura
    const cat = String(Lp(a.cat || 'General')).toUpperCase();
    ctx.font = '700 18px "Plus Jakarta Sans",PJLetra,sans-serif';
    const cw = Math.min(W - 88, ctx.measureText(cat).width + 36);
    ctx.fillStyle = '#FFFFFF'; roundRectPath(ctx, fx, 238, cw, 40, 20); ctx.fill();
    ctx.fillStyle = fondo; ctx.textBaseline = 'middle'; ctx.fillText(cat, fx + 18, 259, cw - 36);
    // logo blanco arriba a la derecha y edad siempre abajo a la derecha
    if (imgLogo) { const lh = 40, lw = imgLogo.width * lh / imgLogo.height; ctx.drawImage(imgLogo, W - lw - 22, 18, lw, lh); }
    const edad = String(a.edad || '').replace(/\s/g, '');
    if (edad) {
      const te = edad + ' ' + Lp('años'); ctx.font = '400 26px "Fredoka One","Fredoka",sans-serif'; const ew = ctx.measureText(te).width + 32, ex = W - 24 - ew, ey = H - 28 - 46;
      ctx.fillStyle = '#FFC400'; roundRectPath(ctx, ex, ey, ew, 46, 16); ctx.fill();
      ctx.fillStyle = '#1D1744'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(te, ex + 16, ey + 24);
    }
    return cv.toDataURL('image/png');
  } catch (e) { return ''; }
}

  const cache = {};
  const Lp = (t) => { const l = idioma(); return (l !== 'es' && window.PJTraducciones && PJTraducciones.tr(t, l)) || t; };
  function idioma() {
    try {
      const q = new URLSearchParams(location.search).get('lang'); if (q) return q === 'val' ? 'ca' : q.slice(0, 2);
      const acc = JSON.parse(localStorage.getItem('junior_acc_web') || '{}') || {}; if (acc.idioma) return acc.idioma === 'val' ? 'ca' : acc.idioma;
      const p = JSON.parse(localStorage.getItem('pj2') || '{}') || {}; if (p.l) return p.l === 'val' ? 'ca' : p.l;
      return (document.documentElement.lang || 'es').slice(0, 2);
    } catch (e) { return 'es'; }
  }
  function guardada(a, lang) {
    if (!a) return '';
    const l = lang || idioma(), m = a.miniaturas && typeof a.miniaturas === 'object' ? a.miniaturas : null;
    const tr = (a.traducciones && a.traducciones[l]) || {};
    return (m && (m[l] || m.es)) || tr.miniaturaUrl || tr.miniatura_url || a.miniatura_url || a.miniaturaUrl || a.portada_url || a.portadaUrl || (a.contenido && (a.contenido.__rspPortadaUrl || a.contenido.__rsp_portada_url)) || '';
  }
  function de(a, lang) {
    if (a && window.PJContenido && PJContenido.eliminada(a.id)) return Promise.resolve(PJContenido.PORTADA);
    const g = guardada(a, lang); if (g) return Promise.resolve(g);
    if (window.PJCodeMini && PJCodeMini.esCode(a)) return PJCodeMini.generar(a);
    const k = (a.id || '') + '|' + (a.titulo || '') + '|' + (a.categoria || '') + '|' + (a.edad_recomendada || '') + '|' + idioma();
    return cache[k] || (cache[k] = generarCaratula({ cat: a.categoria, tit: a.titulo, tipo: a.tipo, edad: a.edad_recomendada }));
  }
  window.PJPortada = { de, guardada, generarCaratula, temaCaratula };
})();
