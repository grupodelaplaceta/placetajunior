/* Placeta Junior · Editor de miniaturas (Studio y DEVAI)
   Estilos «portada» y «noche» como los cuadernillos en papel; el «clásico» es la plantilla de marca: mancha del color de la asignatura con el logo, asignatura y subtítulo,
   título grande a la derecha y la edad en un bocadillo. Candela, fondo y pegatinas se colocan libremente.
   Los textos van en su sitio fijo y se generan las miniaturas de todos los idiomas a la vez.
   Uso: PJMiniaturas.abrir({ titulo, subtitulo, categoria, edad, diseno, onGuardar(res) })
        res = { miniaturas: { es, ca, en, eu } (data URL WebP 1920×1080; JPEG donde el navegador no sabe crear WebP), diseno } */
(function () {
  'use strict';
  if (window.PJMiniaturas) return;
  const W = 1280, H = 720, S = 2.56, SALIDA = 1920;
  // El servidor admite 400 KB por miniatura y 2 MB por envío (cuatro idiomas)
  const PESO_MAX = 330 * 1024;
  const IDIOMAS = [['es', 'Castellano'], ['ca', 'Català'], ['en', 'English'], ['eu', 'Euskara']];
  const BASE = '/img/miniaturas/';
  const CANDELAS = [1, 2, 3, 4, 5].map((n) => BASE + 'candela-' + n + '.webp');
  // Colores de asignatura (los mismos que la portada de la web)
  const COLORES = [
    ['#2563EB', 'Matemáticas', /mate|calc|aritm/i], ['#15803D', 'Ciencias', /cien|natur|medio|bio/i], ['#C2560A', 'Lengua', /leng|lect|idiom|ingl|catal|valenc/i],
    ['#C42A6E', 'Geografía e historia', /geo|hist|social|mundo|cultur/i], ['#7C3AED', 'Lógica', /l[oó]gic/i], ['#6D28D9', 'Tecnología', /tecn|code|program|inform|computacional/i],
    ['#DB2777', 'Arte y música', /arte|pl[aá]st|m[uú]sic|dibuj/i], ['#0E7490', 'General', /general/i]
  ];
  const FONDOS = {
    asignatura: (g, c) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, mezclar(c, '#000000', .25)); gr.addColorStop(1, mezclar(c, '#000000', .6)); g.fillStyle = gr; g.fillRect(0, 0, W, H); circulos(g, 'rgba(255,255,255,.07)'); },
    cielo: (g) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3B8EEA'); gr.addColorStop(1, '#9ED8FF'); g.fillStyle = gr; g.fillRect(0, 0, W, H); nubes(g); },
    pizarra: (g) => { g.fillStyle = '#23463A'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let y = 60; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } },
    noche: (g) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1D1744'); gr.addColorStop(1, '#4D0DB3'); g.fillStyle = gr; g.fillRect(0, 0, W, H); estrellas(g); },
    papel: (g) => { g.fillStyle = '#F6EBD9'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 400; i++) g.fillRect((i * 97) % W, (i * 57) % H, 3, 3); }
  };
  const NOMBRE_FONDO = { asignatura: 'Color de la asignatura', cielo: 'Cielo', pizarra: 'Pizarra', noche: 'Noche', papel: 'Papel' };
  // Pegatinas propias (biblioteca cerrada): iconos de marca sobre círculo de color
  const PEGATINAS = ['estrella', 'cohete', 'globe', 'mates', 'libro', 'ciencia', 'musica', 'pincel', 'corazon', 'diana', 'bulb', 'calendario', 'clock', 'dado', 'planet', 'paw', 'fruta', 'pizza', 'mapa', 'code', 'trofeo', 'fiesta', 'chispa', 'bandera'];
  const COLOR_PEG = ['#FF4B4B', '#FF8A00', '#FFD21F', '#2FCB3B', '#2EC4B6', '#2E8BFF', '#7C4DD8', '#D6336C'];
  const BIBLIOTECAS = [['Openverse', 'https://openverse.org/es'], ['Wikimedia Commons', 'https://commons.wikimedia.org'], ['Pixabay', 'https://pixabay.com/es/'], ['Unsplash', 'https://unsplash.com/es'], ['Pexels', 'https://www.pexels.com/es-es/']];

  // Estilos como los cuadernillos en papel: «portada» (crema) y «noche» (azul); «clasica» es el diseño anterior
  const ESTILOS = { portada: 'Portada', lupa: 'Lupa', diagonal: 'Diagonal', marco: 'Marco', clasica: 'Clásico' };
  // Paletas con los colores del logo, una por asignatura: fondo, título, subtítulo, pastilla y formas
  const NAVY = '#1D1744', ROSA = '#F0506E', NARANJA = '#FF8A00', AMARILLO = '#FFC400', VERDE = '#12C994', AZUL = '#2E8BFF', MORADO = '#7C3AED';
  const clara = (n, f, t1, color, pt, b2, b3, edad) => Object.assign({ n, f, t1, t2: NAVY, sf: '#ffffff', st: NAVY, p: color, pt, b: color, b2, b3 }, edad);
  const PALETAS = {
    logica: clara('Lógica', '#FAEBC0', MORADO, MORADO, '#ffffff', '#45C4EC', ROSA, { b: AMARILLO }),
    mates: clara('Matemáticas', '#E2F0FF', '#1668D8', AZUL, '#ffffff', AMARILLO, VERDE),
    ciencias: clara('Ciencias', '#DEF8EE', '#08855F', VERDE, NAVY, AMARILLO, AZUL),
    lengua: clara('Lengua', '#FFEFD9', '#C25E00', NARANJA, NAVY, AZUL, MORADO),
    historia: clara('Geografía e historia', '#FFE6EB', '#D2294B', ROSA, '#ffffff', '#45C4EC', AMARILLO),
    arte: clara('Arte y música', '#FFF5CC', '#8A6A00', AMARILLO, NAVY, MORADO, AZUL, { e: ROSA, en: '#ffffff', ep: NAVY, et: '#ffffff' }),
    tecno: { n: 'Tecnología', oscura: true, f: NAVY, t1: '#ffffff', t2: AMARILLO, sf: NARANJA, st: NAVY, p: '#ffffff', pt: NAVY, b: AZUL, b2: MORADO, b3: ROSA },
    uva: { n: 'Morado', oscura: true, f: '#4B17B8', t1: AMARILLO, t2: '#ffffff', sf: AMARILLO, st: NAVY, p: '#ffffff', pt: '#4B17B8', b: NARANJA, b2: '#45C4EC', b3: ROSA }
  };
  const paletaDe = (cat) => {
    const c = String(cat || '');
    return /tecn|code|program|inform|computacional/i.test(c) ? 'tecno' : /l[oó]gic/i.test(c) ? 'logica' : /mate|calc|aritm/i.test(c) ? 'mates' : /cien|natur|medio|bio/i.test(c) ? 'ciencias'
      : /leng|lect|idiom|ingl|catal|valenc/i.test(c) ? 'lengua' : /geo|hist|social|mundo|cultur/i.test(c) ? 'historia' : /arte|pl[aá]st|m[uú]sic|dibuj/i.test(c) ? 'arte' : 'logica';
  };

  const PASTEL = ['#FFF3C4', '#DCE6FF', '#DDF4FC', '#E3FBE6', '#FFE3EF', '#EFE7FF'];
  let LOGO_COLOR = null, LOGO_BLANCO = null;
  // Icono de cada asignatura (los mismos de la web), dibujado en la pastilla
  const ICONO_ASIG = { mates: 'mates', ciencias: 'ciencia', lengua: 'libro', historia: 'mundo', logica: 'puzle', tecno: 'code', arte: 'pincel', general: 'chispa' };
  const ICONOS = {};
  const claveAsig = (cat) => (/general/i.test(String(cat || '')) || !cat ? 'general' : paletaDe(cat));
  async function cargarIconos() {
    for (const n of Object.values(ICONO_ASIG)) {
      if (ICONOS[n] || !window.PJIco) continue;
      const svg = PJIco.svg(n).replace(/<svg/, '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"');
      ICONOS[n] = await cargar('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    }
  }
  function iconoAsig(g, cat, x, y, lado, color) {
    const im = ICONOS[ICONO_ASIG[claveAsig(cat)]]; if (!im) return estrella(g, x, y + 1, lado * .42, color, 0);
    const t = document.createElement('canvas'), n = Math.ceil(lado * 2); t.width = t.height = n;
    const tg = t.getContext('2d'); tg.drawImage(im, 0, 0, n, n); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = color; tg.fillRect(0, 0, n, n);
    g.drawImage(t, x - lado / 2, y - lado / 2, lado, lado);
  }

  function mezclar(a, b, t) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  function circulos(g, c) { g.fillStyle = c; [[1100, 120, 180], [980, 640, 120], [300, 650, 90], [1240, 420, 70]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); }
  function nubes(g) { g.fillStyle = 'rgba(255,255,255,.85)'; [[900, 110], [1150, 220], [700, 600]].forEach(([x, y]) => { [[0, 0, 50], [45, -15, 60], [95, 0, 48]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); }); }); }
  function estrellas(g) { g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc((i * 233) % W, (i * 131) % H, (i % 3) + 1, 0, 7); g.fill(); } }
  const cargar = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ico = (n) => (window.PJIco ? PJIco.svg(n) : '');
  function colorDe(cat) { const c = COLORES.find((x) => x[2].test(String(cat || ''))); return c ? c[0] : COLORES[COLORES.length - 1][0]; }
  function asignatura(cat, l) {
    try { if (window.PJTranslateSubject) { const k = { es: 'es', ca: 'ca', en: 'en' }[l]; if (k) return PJTranslateSubject(cat, k); } } catch (e) { /* sin traducción */ }
    return cat;
  }
  async function traducir(textos, l) {
    const lista = textos.filter((t) => t && t.trim());
    if (!lista.length) return textos;
    try {
      const r = await fetch('/api/traducir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: l, textos: lista }) });
      const j = await r.json(); let k = 0;
      return textos.map((t) => (t && t.trim() ? (j.traducciones && j.traducciones[k++]) || t : t));
    } catch (e) { return textos; }
  }
  async function pegatinaImg(nombre, color) {
    const svg = ico(nombre).replace(/<svg/, '<svg xmlns="http://www.w3.org/2000/svg"').replace(/currentColor/g, '#fff');
    const cuerpo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" fill="${color}" stroke="#fff" stroke-width="10"/><g transform="translate(50 50) scale(4.1667)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;
    return cargar('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cuerpo));
  }
  // Los dibujos propios (PJDibujos) también son pegatinas: se guardan como 'd:NOMBRE'
  function pegatina(nombre, color) { return String(nombre).startsWith('d:') ? cargar(window.PJDibujos ? window.PJDibujos.src(nombre.slice(2)) : '') : pegatinaImg(nombre, color); }
  function leerArchivo(f, max) {
    return new Promise((r) => {
      const fr = new FileReader();
      fr.onload = async () => {
        const im = await cargar(fr.result); if (!im) return r(null);
        const k = Math.min(1, max / Math.max(im.width, im.height)); if (k === 1) return r({ im, src: fr.result });
        const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        const src = c.toDataURL(f.type === 'image/png' ? 'image/png' : 'image/jpeg', .93); r({ im: await cargar(src), src });
      };
      fr.readAsDataURL(f);
    });
  }

  /* ---------- dibujo de una miniatura ---------- */
  let LOGO = null;
  function txt(g, t, x, y, font, fill, sombra) {
    g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fill;
    const k = g.canvas.width / W; // las sombras no siguen la escala del lienzo
    if (sombra) { g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 14 * k; g.shadowOffsetY = 5 * k; }
    g.fillText(t, x, y); g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
  }
  function capa(g, l) {
    g.save(); g.translate(l.x, l.y); g.rotate(l.rot * Math.PI / 180);
    if (l.sh) { g.shadowColor = 'rgba(0,0,0,.45)'; const k = g.canvas.width / W; g.shadowBlur = l.sh * 1.6 * k; g.shadowOffsetY = l.sh * .4 * k; }
    if (l.inv) g.scale(-1, 1);
    if (l.im) g.drawImage(l.im, -l.w / 2, -l.h / 2, l.w, l.h); g.restore();
  }
  function flor(g, x, y, r, puntas, fill) {
    g.beginPath();
    for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, rr = r * (1 + .07 * Math.cos(a * puntas)); g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); }
    g.fillStyle = fill; g.fill();
  }
  function estrella(g, x, y, r, fill, giro) {
    g.save(); g.translate(x, y); g.rotate(giro || 0); g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .48 : r; g.lineTo(rr * Math.cos(a), rr * Math.sin(a)); }
    g.closePath(); g.fillStyle = fill; g.lineJoin = 'round'; g.lineWidth = r * .3; g.strokeStyle = fill; g.stroke(); g.fill(); g.restore();
  }
  function pildora(g, x, y, w, h, fill) { g.save(); g.shadowColor = 'rgba(80,60,0,.16)'; g.shadowOffsetY = 7 * g.canvas.width / W; g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); g.restore(); }
  // Tarjeta blanca con fondo pastel detrás de un dibujo, como en las portadas
  function tarjeta(g, c) {
    const fija = !c.libre, w = fija ? LADO : c.w + 46, h = fija ? LADO : c.h + 46, k = g.canvas.width / W;
    g.save(); g.translate(c.x, c.y); g.rotate(c.rot * Math.PI / 180);
    g.shadowColor = 'rgba(80,60,0,.18)'; g.shadowOffsetY = 8 * k; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 30); g.fill();
    g.shadowColor = 'transparent'; g.fillStyle = PASTEL[(c.id || 0) % PASTEL.length]; g.beginPath(); g.roundRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 22); g.fill(); g.restore();
  }
  function izquierda(g, t, x, y, font, fill) { g.font = font; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = fill; g.fillText(t, x, y); }

  /* Zonas fijas (para que nada se pise): logo y asignatura arriba, edad arriba a la derecha, título y subtítulo
     a la izquierda, hasta tres tarjetas abajo y Candela o la foto a la derecha. */
  const LETRA = { t: 100, l2: 76, s: 100, a: 100 }; // tamaños de letra, en porcentaje
  const MARGEN = 60; // aire alrededor de todo el contenido, como en las portadas
  const ZONA_TEXTO = { x: 68, y: 186, w: 620 };
  const LADO = 160, HUECOS = [0, 1, 2].map((i) => [MARGEN + LADO / 2 + i * (LADO + 18), 720 - MARGEN - LADO / 2]);
  // Las tarjetas que nadie ha movido a mano se colocan solas en su hueco
  function colocar(D) {
    D.capas.filter((c) => c.tarjeta && !c.libre).slice(0, 3).forEach((c, i) => {
      const k = (LADO - 46) / Math.max(c.im.width || 1, c.im.height || 1);
      c.x = HUECOS[i][0]; c.y = HUECOS[i][1]; c.w = (c.im.width || 1) * k; c.h = (c.im.height || 1) * k; c.rot = 0;
    });
  }
  function caja(c) { const a = c.rot * Math.PI / 180, w = Math.abs(c.w * Math.cos(a)) + Math.abs(c.h * Math.sin(a)), h = Math.abs(c.w * Math.sin(a)) + Math.abs(c.h * Math.cos(a)); return [c.x - w / 2, c.y - h / 2, c.x + w / 2, c.y + h / 2]; }
  // Avisa si algo colocado a mano tapa el título, el logo o la edad
  function colision(D) {
    if (D.estilo === 'clasica') return '';
    const zonas = [['el título', [68, 190, 680, 450]], ['el logo', [MARGEN, MARGEN - 8, 280, 164]], ['la edad', [1040, MARGEN, 1220, 232]]];
    for (const c of D.capas) {
      if (c.tipo === 'fondo' || c.tipo === 'candela' || (c.tarjeta && !c.libre)) continue;
      const [x0, y0, x1, y1] = caja(c), z = zonas.find(([, [a, b, d, e]]) => x0 < d && x1 > a && y0 < e && y1 > b);
      if (z) return 'Una imagen tapa ' + z[0];
    }
    return '';
  }
  // Panel de color: el texto nunca queda encima de la foto. Cada composición tiene su borde.
  function panel(g, estilo, fill, borde) {
    const trazo = (dx) => {
      g.beginPath(); g.moveTo(0, 0);
      if (estilo === 'lupa') { g.lineTo(690 + dx, 0); g.bezierCurveTo(790 + dx, 200, 790 + dx, 520, 690 + dx, H); }
      else if (estilo === 'diagonal') { g.lineTo(790 + dx, 0); g.lineTo(690 + dx, H); }
      else for (let y = 0; y <= H; y += 8) g.lineTo(728 + dx + 22 * Math.sin(y / H * Math.PI * 5), y);
      g.lineTo(0, H); g.closePath();
    };
    trazo(18); g.fillStyle = borde; g.fill(); trazo(0); g.fillStyle = fill; g.fill();
  }
  function fondoComposicion(g, D, P) {
    const fotos = D.capas.filter((c) => c.tipo === 'fondo'), e = D.estilo;
    if (e === 'marco') { // marco de color; la foto va en una ventana redondeada a la derecha
      g.fillStyle = P.b; g.fillRect(0, 0, W, H);
      g.fillStyle = P.f; g.beginPath(); g.roundRect(20, 20, W - 40, H - 40, 34); g.fill();
      g.save(); g.beginPath(); g.roundRect(742, 40, 498, 640, 28); g.fillStyle = mezclar(P.b, '#ffffff', .25); g.fill(); g.clip(); fotos.forEach((c) => capa(g, c)); g.restore();
      return;
    }
    g.fillStyle = P.f; g.fillRect(0, 0, W, H);
    if (fotos.length) { fotos.forEach((c) => capa(g, c)); panel(g, e, P.f, P.b); return; }
    if (e === 'lupa') { flor(g, 1012, 476, 250, 0, P.b); flor(g, 1012, 476, 222, 0, mezclar(P.b, '#ffffff', .75)); }
    else if (e === 'diagonal') {
      g.fillStyle = P.b; g.beginPath(); g.moveTo(880, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(730, H); g.closePath(); g.fill();
      g.fillStyle = mezclar(P.b, '#ffffff', .35); g.beginPath(); g.moveTo(1180, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(1030, H); g.closePath(); g.fill();
      flor(g, 772, 92, 34, 8, P.b3);
    } else { flor(g, 1250, 660, 130, 9, P.b2); flor(g, 1025, 490, 258, 11, P.b); flor(g, 1228, 322, 62, 10, P.b3); }
  }

  function portada(g, D, l, marco) {
    const P = PALETAS[D.paleta] || PALETAS.logica, noche = !!P.oscura, lupa = D.estilo === 'lupa', T = D.textos[l] || {}, k = g.canvas.width / W;
    const TINTA = '#1E1845', FD = '"Fredoka One", sans-serif';
    g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    colocar(D);
    fondoComposicion(g, D, P);
    estrella(g, 734, 190, 22, P.t1 === '#ffffff' ? P.t2 : P.t1, -.2); estrella(g, 678, 602, 20, P.b2, .2);
    const logo = noche ? LOGO_BLANCO : LOGO_COLOR;
    const altoLogo = 108, anchoLogo = logo ? altoLogo * logo.width / logo.height : 200;
    if (logo) g.drawImage(logo, MARGEN, MARGEN - 8, anchoLogo, altoLogo);
    // asignatura, en la pastilla superior
    const asig = String(asignatura(D.categoria, l) || '').toUpperCase();
    if (asig) {
      g.font = '700 32px ' + FD; const ka = Math.min((D.letra || LETRA).a / 100, 290 / Math.max(1, g.measureText(asig).width)), an = g.measureText(asig).width * ka + 120;
      const px = MARGEN + anchoLogo + 26, py = MARGEN + 8;
      pildora(g, px, py, an, 76, P.p);
      g.fillStyle = mezclar(P.p, P.pt, .82); g.beginPath(); g.arc(px + 39, py + 38, 29, 0, 7); g.fill(); iconoAsig(g, D.categoria, px + 39, py + 38, 34, P.p);
      izquierda(g, asig, px + 82, py + 40, '700 ' + 32 * ka + 'px ' + FD, P.pt);
    }
    // título y subtítulo dentro de su zona, encima de las tarjetas
    const hayTarjetas = D.capas.some((c) => c.tarjeta && !c.libre), abajo = hayTarjetas ? 720 - MARGEN - LADO - 26 : 720 - MARGEN, ksub = ((D.letra || LETRA).s) / 100, altoSub = T.subtitulo ? 66 * ksub + 28 : 0;
    const ln = String(T.titulo || '').split('\n').map((t) => t.trim().toUpperCase()).filter(Boolean);
    let ts = 0, fin = ZONA_TEXTO.y;
    if (ln.length) {
      const L = D.letra || LETRA, peso = ln.map((t, i) => (i ? L.l2 / 100 : 1)), libre = abajo - ZONA_TEXTO.y - altoSub;
      g.font = '700 100px ' + FD;
      const ancho = Math.max(...ln.map((t, i) => g.measureText(t).width * peso[i])), alto = peso.reduce((s, p) => s + p * 1.04, 0);
      const cabe = Math.min(100 * ZONA_TEXTO.w / Math.max(1, ancho), libre / alto);
      ts = Math.min(cabe, Math.min(D.tamTitulo * 1.5, cabe) * L.t / 100);
      let y = ZONA_TEXTO.y + Math.max(0, (libre - ts * alto) / 2);
      ln.forEach((t, i) => {
        const f = ts * peso[i];
        izquierda(g, t, ZONA_TEXTO.x, y + f * .54, '700 ' + f + 'px ' + FD, i ? P.t2 : P.t1);
        y += f * 1.04;
      });
      fin = y;
    }
    if (T.subtitulo) {
      const sub = T.subtitulo.toUpperCase(); g.font = '700 30px ' + FD; const ks = Math.min(ksub, 560 / Math.max(1, g.measureText(sub).width)), an = g.measureText(sub).width * ks + 80, hs = 66 * ksub, y = Math.min(fin + 18, abajo - hs - 4);
      pildora(g, ZONA_TEXTO.x - 4, y, an, hs, P.sf);
      izquierda(g, sub, ZONA_TEXTO.x + 36, y + hs / 2 + 2, '700 ' + 30 * ks + 'px ' + FD, P.st);
    }
    D.capas.filter((c) => c.tipo !== 'fondo').forEach((c) => { if (c.tarjeta) tarjeta(g, c); capa(g, c); });
    // edad, como en las portadas: flor amarilla con el número
    if (D.edad) {
      const x = 1150, y = 122, unidad = { es: 'AÑOS', ca: 'ANYS', en: 'YEARS', eu: 'URTE' }[l] || 'AÑOS';
      g.save(); // la medalla, algo más pequeña y separada del borde
      if (lupa) g.translate(-36, 0); else { g.translate(1280 - MARGEN - 90, MARGEN + 90); g.scale(.84, .84); g.translate(-x, -y); }
      g.save(); g.shadowColor = 'rgba(0,0,0,.22)'; g.shadowBlur = 16 * k; g.shadowOffsetY = 6 * k;
      const redonda = D.estilo === 'diagonal' || D.estilo === 'marco';
      if (lupa) { g.fillStyle = AMARILLO; g.beginPath(); g.moveTo(x - 80, 0); g.lineTo(x + 80, 0); g.lineTo(x + 80, 214); g.lineTo(x, 178); g.lineTo(x - 80, 214); g.closePath(); g.fill(); }
      else if (redonda) { flor(g, x, y, 104, 0, '#fff'); flor(g, x, y, 92, 0, P.e || AMARILLO); }
      else flor(g, x, y, 100, 10, P.e || AMARILLO);
      g.restore();
      g.font = '700 94px ' + FD; const ke = Math.min(1, 140 / Math.max(1, g.measureText(D.edad).width));
      txt(g, D.edad, x, lupa ? 78 : y - 22, '700 ' + 94 * ke + 'px ' + FD, lupa ? TINTA : P.en || TINTA);
      if (!lupa) pildora(g, x - 62, y + 30, 124, 46, P.ep || TINTA);
      txt(g, unidad, x, lupa ? 146 : y + 54, '700 29px ' + FD, lupa ? TINTA : P.et || AMARILLO);
      g.restore();
    }
    if (marco) { g.save(); g.translate(marco.x, marco.y); g.rotate(marco.rot * Math.PI / 180); g.strokeStyle = '#2E8BFF'; g.lineWidth = 4; g.setLineDash([12, 8]); g.strokeRect(-marco.w / 2, -marco.h / 2, marco.w, marco.h); g.restore(); }
    return ts;
  }

  // Devuelve el tamaño final del título (para avisar si un idioma queda demasiado pequeño)
  function dibujar(g, D, l, marco) {
    if (D.estilo !== 'clasica') return portada(g, D, l, marco);
    const col = D.color, T = D.textos[l] || {}, k = g.canvas.width / W;
    g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.clearRect(0, 0, W, H);
    (FONDOS[D.fondo] || FONDOS.asignatura)(g, col);
    D.capas.filter((c) => c.tipo === 'fondo').forEach((c) => capa(g, c));
    D.capas.filter((c) => c.tipo === 'candela' && c.arbol).forEach((c) => capa(g, c));
    // mancha
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(335 * S, 0);
    g.bezierCurveTo(335 * S, 36 * S, 296 * S, 66 * S, 250 * S, 86 * S); g.bezierCurveTo(204 * S, 106 * S, 160 * S, 128 * S, 110 * S, 129 * S);
    g.bezierCurveTo(70 * S, 130 * S, 30 * S, 128 * S, 0, 128 * S); g.closePath(); g.fill();
    if (LOGO) { const w = 246, h = w * LOGO.height / LOGO.width; g.drawImage(LOGO, 105 * S - w / 2, 42.5 * S - h / 2, w, h); }
    const FD = '"Fredoka One", sans-serif', PJ = '"Plus Jakarta Sans", sans-serif';
    const asig = String(asignatura(D.categoria, l) || '').toUpperCase();
    g.font = '700 ' + (20 * S) + 'px ' + FD; const ka = Math.min(1, (190 * S) / Math.max(1, g.measureText(asig).width));
    txt(g, asig, 105 * S, 76 * S, '700 ' + (20 * S * ka) + 'px ' + FD, '#fff');
    if (T.subtitulo) {
      const sub = T.subtitulo.toUpperCase(); g.font = '800 ' + (8.8 * S) + 'px ' + PJ;
      const ks = Math.min(1, (106 * S) / Math.max(1, g.measureText(sub).width));
      g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.roundRect(47 * S, 89 * S, 116 * S, 19 * S, 9.5 * S); g.fill();
      txt(g, sub, 105 * S, 98.7 * S, '800 ' + (8.8 * S * ks) + 'px ' + PJ, '#fff');
    }
    // título (siempre en su sitio)
    const ln = String(T.titulo || '').split('\n').map((t) => t.trim().toUpperCase()).filter(Boolean);
    let ts = 0;
    if (ln.length) {
      g.font = '700 100px ' + FD;
      const mw = Math.max(1, ...ln.map((t) => g.measureText(t).width)), k = .94 * (ln.length - 1) + .75;
      ts = Math.min(D.tamTitulo, 100 * 550 / mw, 330 / k);
      const lh = ts * .94, hh = ts * k, cy = Math.min(Math.max(165 * S, 200 + hh / 2), 570 - hh / 2), y0 = cy - (ln.length - 1) * lh / 2;
      ln.forEach((t, i) => txt(g, t, 960, y0 + i * lh, '700 ' + ts + 'px ' + FD, '#fff', true));
    }
    D.capas.filter((c) => c.tipo !== 'fondo' && !(c.tipo === 'candela' && c.arbol)).forEach((c) => capa(g, c));
    // edad: medalla redonda con el número grande y la unidad en el idioma de la miniatura
    if (D.edad) {
      const x = 1178, y = 616, r = 76;
      g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 18 * k; g.shadowOffsetY = 7 * k;
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
      g.fillStyle = col; g.beginPath(); g.arc(x, y, r - 8, 0, 7); g.fill();
      g.font = '700 56px ' + FD; const ke = Math.min(1, 112 / Math.max(1, g.measureText(D.edad).width));
      txt(g, D.edad, x, y - 12, '700 ' + (56 * ke) + 'px ' + FD, '#fff');
      txt(g, { es: 'AÑOS', ca: 'ANYS', en: 'YEARS', eu: 'URTE' }[l] || 'AÑOS', x, y + 34, '800 22px ' + PJ, '#FFD21F');
    }
    if (marco) { g.save(); g.translate(marco.x, marco.y); g.rotate(marco.rot * Math.PI / 180); g.strokeStyle = '#2E8BFF'; g.lineWidth = 4; g.setLineDash([12, 8]); g.strokeRect(-marco.w / 2, -marco.h / 2, marco.w, marco.h); g.restore(); }
    return ts;
  }

  // La mejor calidad que cabe: primero baja la compresión y solo después el tamaño
  function codificar(origen) {
    const peq = document.createElement('canvas'), pg = peq.getContext('2d'); let url = '';
    for (const [ancho, q] of [[1920, .93], [1920, .86], [1600, .86], [1280, .86], [960, .8]]) {
      peq.width = ancho; peq.height = ancho * H / W; pg.imageSmoothingQuality = 'high'; pg.drawImage(origen, 0, 0, peq.width, peq.height);
      url = peq.toDataURL('image/webp', q);
      if (!url.startsWith('data:image/webp')) url = peq.toDataURL('image/jpeg', q); // Safari devolvería un PNG enorme
      if (url.length <= PESO_MAX) break;
    }
    return url;
  }

  /* Luz y color de una foto (Candela): se calcula siempre desde el original, así no se degrada */
  const AJUSTES = [['luz', 'Luz'], ['sombras', 'Aclarar sombras'], ['contraste', 'Contraste'], ['color', 'Color'], ['calidez', 'Calidez'], ['tono', 'Verde / rosa']];
  const PRESETS = [['Original', {}], ['Más luz', { luz: 10, sombras: 22 }], ['Cálida', { calidez: 16, luz: 4 }], ['Fría', { calidez: -16 }], ['Viva', { color: 18, contraste: 8 }], ['Suave', { contraste: -12, sombras: 14, color: -6 }]];
  function retocar(c) {
    const im = c.im0 || c.im, a = c.aj || {};
    c.im0 = im;
    if (!AJUSTES.some(([k]) => a[k])) { c.im = im; return c; }
    const t = document.createElement('canvas'); t.width = im.width; t.height = im.height;
    const g = t.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, t.width, t.height), p = d.data;
    const luz = (a.luz || 0) * 1.3, som = (a.sombras || 0) * 1.6, con = 1 + (a.contraste || 0) / 100, sat = 1 + (a.color || 0) / 80, cal = (a.calidez || 0) * .7, tono = (a.tono || 0) * .5;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const y = .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2], sube = luz + som * (1 - y / 255) * (1 - y / 255);
      p[i] = (y + (p[i] - y) * sat - 128) * con + 128 + sube + cal + tono * .5;
      p[i + 1] = (y + (p[i + 1] - y) * sat - 128) * con + 128 + sube - tono;
      p[i + 2] = (y + (p[i + 2] - y) * sat - 128) * con + 128 + sube - cal + tono * .5;
    }
    g.putImageData(d, 0, 0); c.im = t; return c;
  }

  /* ---------- editor ---------- */
  async function abrir(op) {
    op = op || {};
    if (!window.PJTranslateSubject) await new Promise((r) => { const s = document.createElement('script'); s.src = '/js/subjects-i18n.js'; s.onload = s.onerror = r; document.head.appendChild(s); });
    await Promise.all([document.fonts.load('400 40px "Fredoka One"'), document.fonts.load('800 20px "Plus Jakarta Sans"')]).catch(() => {});
    if (!LOGO) LOGO = await cargar(BASE + 'logo.png');
    if (!LOGO_COLOR) LOGO_COLOR = await cargar('/img/PJ-LOGO-COLOR.webp');
    if (!LOGO_BLANCO) LOGO_BLANCO = await cargar('/img/PJ-BLANCO-LOGO.png');
    if (!window.PJDibujos) await new Promise((r) => { const s = document.createElement('script'); s.src = '/js/pj-dibujos.js?v=1'; s.onload = s.onerror = r; document.head.appendChild(s); });
    if (!window.PJIco) await new Promise((r) => { const s = document.createElement('script'); s.src = '/js/pj-iconos.js'; s.onload = s.onerror = r; document.head.appendChild(s); });
    await cargarIconos();
    const prev = op.diseno || {};
    const D = {
      estilo: prev.estilo === 'noche' ? 'lupa' : prev.estilo || (prev.capas ? 'clasica' : 'portada'),
      paleta: prev.paleta || (prev.estilo === 'noche' ? 'tecno' : paletaDe(op.categoria || prev.categoria)),
      categoria: op.categoria || prev.categoria || 'General', color: prev.color || colorDe(op.categoria), edad: String(op.edad || prev.edad || '6-12').replace(/\s/g, ''),
      fondo: prev.fondo || 'asignatura', tamTitulo: prev.tamTitulo || 110, letra: Object.assign({}, LETRA, prev.letra), capas: [], derechos: !!prev.derechos, fuente: prev.fuente || '',
      textos: Object.assign({ es: { titulo: partirTitulo(op.titulo || ''), subtitulo: op.subtitulo || '' } }, prev.textos || {}, Object.fromEntries(Object.entries(op.titulos || {}).filter(([l, t]) => l !== 'es' && t).map(([l, t]) => [l, { titulo: partirTitulo(t), subtitulo: ((prev.textos || {})[l] || {}).subtitulo || '' }]))), revisado: {}
    };
    let idioma = 'es', sel = null, uid = 0;
    const raiz = document.createElement('div'); raiz.className = 'pjm'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', 'Editor de miniaturas');
    raiz.innerHTML = `<div class="pjm-caja">
      <header class="pjm-cab"><b>${ico('pincel')} Editor de miniaturas</b><span class="pjm-cab-txt">Diseña una vez y se crean todos los idiomas</span><button type="button" class="pjm-x" data-a="cerrar" aria-label="Cerrar">${ico('close')}</button></header>
      <div class="pjm-cuerpo">
        <aside class="pjm-panel">
          <div class="pjm-estilos" role="group" aria-label="Estilo">${Object.entries(ESTILOS).map(([k, n]) => `<button type="button" data-a="estilo" data-v="${k}"><i class="pjm-e-${k}" aria-hidden="true"></i>${n}</button>`).join('')}</div>
          <div class="pjm-paletas" role="group" aria-label="Colores">${Object.entries(PALETAS).map(([k, p]) => `<button type="button" data-a="paleta" data-v="${k}" title="${p.n}" aria-label="Colores de ${p.n}"><i></i><i></i><i></i></button>`).join('')}</div>
          <nav class="pjm-pasos" aria-label="Pasos">${['Textos', 'Candela', 'Foto y dibujos'].map((n, i) => `<button type="button" data-a="paso" data-v="${i}" class="${i ? '' : 'on'}"><b>${i + 1}</b>${n}</button>`).join('')}</nav>
          <section data-paso="0">
            <div class="pjm-tabs" role="tablist">${IDIOMAS.map(([k, n]) => `<button type="button" role="tab" data-a="idioma" data-v="${k}">${n}</button>`).join('')}</div>
            <label>Título <small>(una línea por renglón)</small><textarea data-c="titulo" rows="3" maxlength="80"></textarea></label>
            <label>Subtítulo<input data-c="subtitulo" maxlength="30"></label>
            <button type="button" class="pjm-btn" data-a="traducir">${ico('idioma')} Traducir a los demás idiomas</button>
            <div class="pjm-edad"><span>Edad</span><div class="pjm-chips">${['3-5', '6-8', '8-10', '10-12', '6-12', '12+'].map((e) => `<button type="button" data-a="edad" data-v="${e}">${e}</button>`).join('')}<input data-c="edad" maxlength="7" placeholder="Otra" aria-label="Otra edad"></div></div>
            <div class="pjm-fila pjm-solo-clasico"><label>Tamaño del título<input type="range" data-c="tam" min="60" max="140"></label></div>
            <fieldset class="pjm-letras pjm-solo-portada"><legend>Tamaño de las letras</legend>${[['t', 'Título', 50, 150], ['l2', 'Segundo renglón', 40, 100], ['s', 'Subtítulo', 70, 150], ['a', 'Asignatura', 70, 115]].map(([k, n, mi, ma]) => `<label>${n} <output data-o="${k}"></output><input type="range" data-c="letra" data-k="${k}" min="${mi}" max="${ma}"></label>`).join('')}<p>El título nunca se sale de su hueco: para verlo más grande, repártelo en más renglones.</p><button type="button" class="pjm-btn" data-a="letranormal">Tamaños normales</button></fieldset>
            <label class="pjm-solo-clasico">Color (normalmente el de la asignatura)</label><div class="pjm-colores pjm-solo-clasico">${COLORES.map(([c, n]) => `<button type="button" data-a="color" data-v="${c}" title="${esc(n)}" aria-label="${esc(n)}"></button>`).join('')}</div>
          </section>
          <section data-paso="1" hidden><div class="pjm-cands">${CANDELAS.map((u, i) => `<button type="button" data-a="candela" data-v="${i}" aria-label="Candela ${i + 1}"><img src="${u}" alt=""></button>`).join('')}<button type="button" class="pjm-ninguna" data-a="candela" data-v="-1">Ninguna</button></div>
            <fieldset class="pjm-letras pjm-luz"><legend>Luz y color de la foto</legend><div class="pjm-presets">${PRESETS.map(([n], i) => `<button type="button" class="pjm-btn" data-a="preset" data-v="${i}">${n}</button>`).join('')}</div>${AJUSTES.map(([k, n]) => `<label>${n} <output data-o="${k}"></output><input type="range" data-c="aj" data-k="${k}" min="-50" max="50"></label>`).join('')}</fieldset></section>
          <section data-paso="2" hidden>
            <h3>Foto de fondo real</h3>
            <label class="pjm-check pjm-derechos-rapido"><input type="checkbox" data-c="derechos"> Usaré imágenes que puedo usar y sin menores reconocibles.</label>
            <div class="pjm-temas">${[['Bosque', 'forest'], ['Espacio', 'planet space'], ['Mar', 'ocean underwater'], ['Animales', 'animals wildlife'], ['Libros', 'books library'], ['Ciudad', 'city street']].map(([n, q]) => `<button type="button" data-a="tema" data-v="${q}">${n}</button>`).join('')}</div>
            <div class="pjm-fila pjm-libre"><input type="search" data-c="libre" maxlength="60" placeholder="O busca: rana, volcán…" aria-label="Buscar fotos de dominio público"><button type="button" class="pjm-btn" data-a="buscarlibre">Buscar</button></div>
            <div class="pjm-resultados" aria-live="polite"></div>
            <label class="pjm-check"><input type="checkbox" data-c="comotarjeta"> Ponerla en una tarjeta en vez de fondo</label>
            <p class="pjm-libres">Dominio público y CC0 de <a href="https://openverse.org/es" target="_blank" rel="noopener noreferrer">Openverse</a>.</p>
            <div class="pjm-fondos"><button type="button" class="pjm-fondo-img" data-a="fondoimg">${ico('download')} Imagen de fondo propia</button>${Object.keys(FONDOS).map((k) => `<button type="button" data-a="fondo" data-v="${k}">${esc(NOMBRE_FONDO[k])}</button>`).join('')}</div>
            <h3>Dibujos</h3><input type="search" class="pjm-buscar" data-c="buscar" placeholder="Buscar dibujo (gato, casa, luna…)" aria-label="Buscar dibujo"><div class="pjm-dibujos">${(window.PJDibujos ? window.PJDibujos.nombres : []).map((n) => `<button type="button" data-a="pegatina" data-v="d:${n}" data-n="${esc(n)}" title="${esc(n.toLowerCase())}" aria-label="${esc(n.toLowerCase())}"><img src="${window.PJDibujos.src(n)}" alt="" loading="lazy"></button>`).join('')}</div>
            <h3>Pegatinas e imágenes</h3><details class="pjm-peg" open><summary>Pegatinas de Placeta Junior</summary><div class="pjm-pegs">${PEGATINAS.filter((p) => !window.PJIco || PJIco.tiene(p)).map((p, i) => `<button type="button" data-a="pegatina" data-v="${p}" data-c2="${COLOR_PEG[i % COLOR_PEG.length]}" aria-label="${p}"><span class="pjm-peg-c" data-color="${COLOR_PEG[i % COLOR_PEG.length]}">${ico(p)}</span></button>`).join('')}</div></details>
            <div class="pjm-derechos"><label class="pjm-check"><input type="checkbox" data-c="derechos"> Confirmo que tengo derecho a usar las imágenes que subo: son mías, tienen una licencia libre que lo permite o tengo autorización. No aparecen menores reconocibles.</label>
              <label>Fuente o autoría de las imágenes<input data-c="fuente" maxlength="120" placeholder="Ej.: Foto de Ana López · Pixabay"></label>
              <div class="pjm-fila"><label class="pjm-btn pjm-subir" aria-disabled="true">${ico('download')} Subir fondo<input type="file" accept="image/png,image/jpeg,image/webp" data-f="fondo" disabled hidden></label><label class="pjm-btn pjm-subir" aria-disabled="true">${ico('mas')} Subir pegatina<input type="file" accept="image/png,image/jpeg,image/webp" data-f="pegatina" disabled hidden></label></div>
              <p class="pjm-libres">Recomendado: bancos de imágenes de uso libre: ${BIBLIOTECAS.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join(' · ')}. Comprueba siempre la licencia.</p></div>
          </section>
        </aside>
        <main class="pjm-lienzo">
          <canvas width="${SALIDA}" height="${SALIDA * H / W}" aria-label="Miniatura"></canvas>
          <div class="pjm-barra"><button type="button" class="pjm-btn" data-a="deshacer" disabled>↶ Deshacer</button><p class="pjm-ayuda">Arrastra para mover; tira del círculo amarillo para cambiar el tamaño.</p><button type="button" class="pjm-btn" data-a="bajar_png">${ico('download')} Descargar PNG</button></div>
          <section class="pjm-sel" hidden>
            <label>Tamaño<input type="range" data-c="esc" min="10" max="300"></label><label>Giro<input type="range" data-c="rot" min="-180" max="180"></label><label>Sombra<input type="range" data-c="sh" min="0" max="40"></label>
            <div class="pjm-fila"><button type="button" class="pjm-btn" data-a="duplicar">Duplicar</button><button type="button" class="pjm-btn" data-a="voltear">Voltear</button><button type="button" class="pjm-btn" data-a="centrar">Centrar</button><button type="button" class="pjm-btn" data-a="tarjeta">Tarjeta</button><button type="button" class="pjm-btn" data-a="subir">Delante</button><button type="button" class="pjm-btn" data-a="bajar">Detrás</button><button type="button" class="pjm-btn pjm-peligro" data-a="borrar">Quitar</button></div></section>
          <h3>Revisión de todos los idiomas</h3>
          <div class="pjm-idiomas">${IDIOMAS.map(([k, n]) => `<figure data-l="${k}"><canvas width="${W}" height="${H}"></canvas><figcaption><span>${n}</span><label class="pjm-check"><input type="checkbox" data-rev="${k}"> Revisada</label></figcaption><p class="pjm-alerta" hidden></p></figure>`).join('')}</div>
        </main>
      </div>
      <footer class="pjm-pie"><p class="pjm-estado" role="status"></p><button type="button" class="pjm-btn" data-a="cerrar">Cancelar</button><button type="button" class="pjm-btn pjm-pri" data-a="guardar">Usar estas miniaturas</button></footer>
    </div>`;
    document.body.appendChild(raiz); document.body.classList.add('pjm-abierto');
    raiz.querySelectorAll('[data-color]').forEach((n) => { n.style.background = n.dataset.color; });
    raiz.querySelectorAll('.pjm-colores button').forEach((b) => { b.style.background = b.dataset.v; });
    raiz.querySelectorAll('.pjm-paletas button').forEach((b) => { const p = PALETAS[b.dataset.v]; [p.f, p.t1 === '#ffffff' ? p.t2 : p.t1, p.b].forEach((c, i) => { b.children[i].style.background = c; }); });
    const $ = (q) => raiz.querySelector(q), cv = $('.pjm-lienzo > canvas'), g = cv.getContext('2d');
    const estado = (t, mal) => { const p = $('.pjm-estado'); p.textContent = t || ''; p.classList.toggle('mal', !!mal); };

    const historia = []; let espera = 0;
    // reconstruye capas guardadas (Candela, pegatinas propias y subidas)
    for (const c of prev.capas || []) {
      const im = c.tipo === 'candela' ? await cargar(CANDELAS[c.ci] || CANDELAS[0]) : c.peg ? await pegatina(c.peg, c.color) : c.ov ? await cargar('/api/imagenes?id=' + encodeURIComponent(c.ov)) : c.src ? await cargar(c.src) : null;
      if (im) { const nueva = Object.assign({}, c, { id: ++uid, im }); D.capas.push(c.aj ? retocar(nueva) : nueva); }
    }
    const receta = op.receta || null; // diseño preparado por el asistente (MCP)
    if (!prev.capas) await ponerCandela(receta ? receta.candela : 0);

    function partirTitulo(t) { const p = String(t).trim().split(/\s+/); if (p.length < 3) return p.join('\n'); const out = []; let linea = ''; p.forEach((w) => { if ((linea + ' ' + w).trim().length > 11 && linea) { out.push(linea); linea = w; } else linea = (linea + ' ' + w).trim(); }); out.push(linea); return out.slice(0, 4).join('\n'); }
    async function ponerCandela(i) {
      const aj = (D.capas.find((c) => c.tipo === 'candela') || {}).aj; // el retoque se mantiene al cambiar de foto
      D.capas = D.capas.filter((c) => c.tipo !== 'candela'); if (i < 0) { sel = null; return pintar(); }
      const im = await cargar(CANDELAS[i]); if (!im) return;
      const t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const tg = t.getContext('2d'); tg.drawImage(im, 0, 0);
      const p = tg.getImageData(0, 0, t.width, t.height).data; let x0 = t.width, y0 = t.height, y1 = 0;
      for (let j = 0; j < t.height; j += 2) for (let k = 0; k < t.width; k += 2) if (p[(j * t.width + k) * 4 + 3] > 25) { if (k < x0) x0 = k; if (j < y0) y0 = j; if (j > y1) y1 = j; }
      const nueva = D.estilo !== 'clasica', s = (nueva ? 476 : 440) / (y1 - y0 + 1), w = im.width * s, h = im.height * s, arbol = !nueva && x0 < 5;
      const c = { id: ++uid, tipo: 'candela', ci: i, im, w, h, base: s, x: nueva ? 1020 : (arbol ? 0 : 84.5) - x0 * s + w / 2, y: nueva ? 722 - (y1 + 1) * s + h / 2 : 290 - y0 * s + h / 2, rot: 0, sh: 0, arbol, aj };
      if (aj) retocar(c);
      const k = D.capas[0] && D.capas[0].tipo === 'fondo' ? 1 : 0; D.capas.splice(k, 0, c); sel = c.id; pintar();
    }
    function disenoActual() {
        return { estilo: D.estilo, paleta: D.paleta, categoria: D.categoria, color: D.color, edad: D.edad, fondo: D.fondo, tamTitulo: D.tamTitulo, letra: D.letra, textos: D.textos, derechos: D.derechos, fuente: D.fuente,
          capas: D.capas.map((c) => ({ tipo: c.tipo, ci: c.ci, peg: c.peg, color: c.color, x: Math.round(c.x), y: Math.round(c.y), w: Math.round(c.w), h: Math.round(c.h), rot: c.rot, sh: c.sh, inv: c.inv, arbol: c.arbol, base: c.base, tarjeta: c.tarjeta, libre: c.libre, aj: c.aj, ov: c.ov, subida: !!c.src })) };
    }
    function actual() { return D.capas.find((c) => c.id === sel); }
    function pintarPanel() {
      const T = D.textos[idioma] || (D.textos[idioma] = { titulo: '', subtitulo: '' });
      raiz.querySelectorAll('.pjm-tabs button').forEach((b) => { b.classList.toggle('on', b.dataset.v === idioma); b.setAttribute('aria-selected', b.dataset.v === idioma); });
      if (document.activeElement !== $('[data-c=titulo]')) $('[data-c=titulo]').value = T.titulo || '';
      if (document.activeElement !== $('[data-c=subtitulo]')) $('[data-c=subtitulo]').value = T.subtitulo || '';
      $('[data-c=edad]').value = D.edad;
      raiz.querySelectorAll('.pjm-chips button').forEach((b) => b.classList.toggle('on', b.dataset.v === D.edad)); $('[data-c=tam]').value = D.tamTitulo;
      raiz.querySelectorAll('[data-c=letra]').forEach((i) => { i.value = D.letra[i.dataset.k]; $('[data-o="' + i.dataset.k + '"]').textContent = D.letra[i.dataset.k] + ' %'; });
      raiz.querySelectorAll('.pjm-solo-portada').forEach((x) => { x.hidden = D.estilo === 'clasica'; });
      const foco = D.capas.find((x) => x.tipo === 'candela'), aj = (foco && foco.aj) || {};
      $('.pjm-luz').hidden = !foco;
      raiz.querySelectorAll('[data-c=aj]').forEach((i) => { i.value = aj[i.dataset.k] || 0; $('[data-o="' + i.dataset.k + '"]').textContent = (aj[i.dataset.k] > 0 ? '+' : '') + (aj[i.dataset.k] || 0); });
       raiz.querySelectorAll('[data-c=derechos]').forEach((x) => { x.checked = D.derechos; }); $('[data-c=fuente]').value = D.fuente;
      raiz.querySelectorAll('.pjm-colores button').forEach((b) => b.classList.toggle('on', b.dataset.v === D.color));
      raiz.querySelectorAll('.pjm-fondos button[data-v]').forEach((b) => b.classList.toggle('on', !D.capas.some((c) => c.tipo === 'fondo') && b.dataset.v === D.fondo));
      $('.pjm-fondo-img').classList.toggle('on', D.capas.some((c) => c.tipo === 'fondo'));
      raiz.querySelectorAll('.pjm-estilos button').forEach((b) => { b.classList.toggle('on', b.dataset.v === D.estilo); b.setAttribute('aria-pressed', b.dataset.v === D.estilo); });
      raiz.querySelectorAll('.pjm-paletas button').forEach((b) => { b.classList.toggle('on', b.dataset.v === D.paleta); b.setAttribute('aria-pressed', b.dataset.v === D.paleta); });
      $('.pjm-paletas').hidden = D.estilo === 'clasica';
      raiz.querySelectorAll('.pjm-solo-clasico').forEach((x) => { x.hidden = D.estilo !== 'clasica'; });
      $('.pjm-fondos').querySelectorAll('button[data-v]').forEach((b) => { b.hidden = D.estilo !== 'clasica'; });
      const cand = D.capas.find((c) => c.tipo === 'candela');
      raiz.querySelectorAll('.pjm-cands button').forEach((b) => b.classList.toggle('on', Number(b.dataset.v) === (cand ? cand.ci : -1)));
      raiz.querySelectorAll('[data-f]').forEach((i) => { i.disabled = !D.derechos; i.parentElement.setAttribute('aria-disabled', String(!D.derechos)); });
      const c = actual(); $('.pjm-sel').hidden = !c;
      if (c) { $('[data-c=esc]').value = Math.round(c.w / c.im.width * 100 / (c.base || 1)); $('[data-c=rot]').value = c.rot; $('[data-c=sh]').value = c.sh; }
    }
    function esquina(c) { const a = c.rot * Math.PI / 180, x = c.w / 2, y = c.h / 2; return [c.x + x * Math.cos(a) - y * Math.sin(a), c.y + x * Math.sin(a) + y * Math.cos(a)]; }
    function lienzo(c) {
      dibujar(g, D, idioma, c);
      if (!c || c.tipo === 'fondo') return;
      const [x, y] = esquina(c), r = 17; g.save();
      g.beginPath(); g.arc(Math.min(W - r, Math.max(r, x)), Math.min(H - r, Math.max(r, y)), r, 0, 7); g.fillStyle = '#FFD21F'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1D1744'; g.stroke(); g.restore();
    }
    // Deshacer: se guarda una foto del diseño cuando deja de cambiar
    const foto = () => ({ capas: D.capas.map((c) => Object.assign({}, c)), textos: JSON.parse(JSON.stringify(D.textos)), color: D.color, fondo: D.fondo, tamTitulo: D.tamTitulo, letra: Object.assign({}, D.letra), edad: D.edad, estilo: D.estilo, paleta: D.paleta });
    const firma = (f) => JSON.stringify(Object.assign({}, f, { capas: f.capas.map((c) => Object.assign({}, c, { im: 0 })) }));
    function apuntar() {
      const f = foto(); if (!historia.length || firma(f) !== firma(historia[historia.length - 1])) { historia.push(f); if (historia.length > 40) historia.shift(); }
      $('[data-a=deshacer]').disabled = historia.length < 2;
    }
    function deshacer() {
      clearTimeout(espera); apuntar(); if (historia.length < 2) return;
      historia.pop(); const f = historia[historia.length - 1];
      Object.assign(D, { capas: f.capas.map((c) => Object.assign({}, c)), textos: JSON.parse(JSON.stringify(f.textos)), color: f.color, fondo: f.fondo, tamTitulo: f.tamTitulo, letra: Object.assign({}, f.letra), edad: f.edad, estilo: f.estilo, paleta: f.paleta });
      sel = null; pintar();
    }
    function pintar() {
      lienzo(actual()); clearTimeout(espera); espera = setTimeout(apuntar, 350);
      raiz.querySelectorAll('.pjm-idiomas figure').forEach((f) => {
        const l = f.dataset.l, ts = dibujar(f.querySelector('canvas').getContext('2d'), D, l), T = D.textos[l] || {}, al = f.querySelector('.pjm-alerta');
        const msg = !T.titulo ? 'Falta el título' : ts && ts / Math.min(1, D.letra.t / 100) < 62 ? 'Título muy largo: se ve pequeño' : colision(D);
        al.hidden = !msg; al.textContent = msg; f.classList.toggle('mal', !!msg);
        f.querySelector('[data-rev]').checked = !!D.revisado[l];
      });
      pintarPanel();
    }
    function cambioTexto() { D.revisado = {}; }
    // Un solo recálculo por fotograma mientras se arrastra el control
    let pendiente = 0;
    function retoque(aj) {
      const c = D.capas.find((x) => x.tipo === 'candela'); if (!c) return;
      c.aj = aj;
      if (!pendiente) pendiente = requestAnimationFrame(() => { pendiente = 0; const x = D.capas.find((y) => y.tipo === 'candela'); if (x) { retocar(x); pintar(); } });
    }

    // Foto de fondo: en los estilos de portada ocupa la derecha, donde se ve; en el clásico, todo el lienzo
    function fondoDe(im, src, extra) {
      const nueva = D.estilo !== 'clasica', an = nueva ? W - 690 : W, k = Math.max(an / im.width, H / im.height);
      D.capas = D.capas.filter((c) => c.tipo !== 'fondo');
      const c = Object.assign({ id: ++uid, tipo: 'fondo', im, src, x: nueva ? 690 + an / 2 : W / 2, y: H / 2, w: im.width * k, h: im.height * k, rot: 0, sh: 0, base: k }, extra);
      D.capas.unshift(c); return c;
    }
    const numTarjetas = () => D.capas.filter((c) => c.tarjeta && !c.libre).length;

    // Imágenes de dominio público: se buscan y descargan a través de nuestro servidor
    async function buscarLibre() {
      const q = $('[data-c=libre]').value.trim(), caja = $('.pjm-resultados'); if (q.length < 2) { caja.textContent = 'Escribe qué quieres buscar.'; return; }
      caja.textContent = 'Buscando…';
      try {
        const r = await fetch('/api/imagenes?q=' + encodeURIComponent(q)), j = await r.json();
        if (!r.ok) throw new Error(j.error);
        caja.innerHTML = j.resultados.length ? j.resultados.map((x) => `<button type="button" data-a="libre" data-v="${esc(x.id)}" data-f2="${esc([x.titulo, x.autor, x.licencia, 'Openverse'].filter(Boolean).join(' · '))}" title="${esc(x.titulo)}"><img src="/api/imagenes?mini=1&id=${esc(x.id)}" alt="${esc(x.titulo)}" loading="lazy"></button>`).join('') : 'No hay resultados. Prueba otra palabra.';
      } catch (e) { caja.textContent = 'Ahora no se puede buscar. Inténtalo en un momento o sube una imagen.'; }
    }
    async function ponerLibre(b) {
      if (!D.derechos) { const c = $('.pjm-derechos-rapido'); c.classList.add('pide'); setTimeout(() => c.classList.remove('pide'), 1600); estado('Marca antes la casilla de derechos de las imágenes.', true); return; }
      const enTarjeta = $('[data-c=comotarjeta]').checked;
      if (enTarjeta && D.estilo !== 'clasica' && numTarjetas() >= 3) return estado('Caben tres tarjetas. Quita una para añadir otra.', true);
      estado('Descargando la imagen…'); b.disabled = true;
      let res = null;
      try { const r = await fetch('/api/imagenes?id=' + encodeURIComponent(b.dataset.v)); if (r.ok) res = await leerArchivo(await r.blob(), enTarjeta ? 800 : 1920); } catch (e) { res = null; }
      b.disabled = false; if (!res) return estado('No se pudo descargar esa imagen. Prueba con otra.', true);
      if (!enTarjeta) { fondoDe(res.im, res.src, { ov: b.dataset.v }); sel = null; }
      else { const k = 160 / Math.max(res.im.width, res.im.height); D.capas.push({ id: ++uid, tipo: 'imagen', im: res.im, src: res.src, ov: b.dataset.v, tarjeta: D.estilo !== 'clasica', x: 640, y: 420, w: res.im.width * k, h: res.im.height * k, rot: 0, sh: 0, base: k }); sel = uid; }
      D.fuente = [D.fuente, b.dataset.f2].filter(Boolean).join('; ').slice(0, 120); estado(''); pintar();
    }
    $('[data-c=libre]').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); buscarLibre(); } });

    raiz.addEventListener('input', (e) => {
      const c = e.target.dataset.c; if (!c || c === 'libre' || e.target.type === 'checkbox' || e.target.type === 'file') return; const v = e.target.value, T = D.textos[idioma];
      if (c === 'titulo') { T.titulo = v; D.revisado[idioma] = false; }
      else if (c === 'subtitulo') { T.subtitulo = v; D.revisado[idioma] = false; }
      else if (c === 'edad') { D.edad = v.replace(/[^\d+-]/g, ''); cambioTexto(); }
      else if (c === 'tam') D.tamTitulo = Number(v);
      else if (c === 'letra') D.letra[e.target.dataset.k] = Number(v);
      else if (c === 'aj') return retoque(Object.assign({}, (D.capas.find((x) => x.tipo === 'candela') || {}).aj, { [e.target.dataset.k]: Number(v) }));
      else if (c === 'fuente') D.fuente = v;
      else if (c === 'buscar') { const q = v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); raiz.querySelectorAll('.pjm-dibujos button').forEach((x) => { x.hidden = !x.dataset.n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q); }); return; }
      else { const s = actual(); if (!s) return; if (s.tarjeta) s.libre = true; if (c === 'esc') { const k = Number(v) / 100 * (s.base || 1), r = s.h / s.w; s.w = s.im.width * k; s.h = s.w * r; } else s[c] = Number(v); }
      pintar();
    });
    raiz.addEventListener('change', async (e) => {
      const t = e.target;
      if (t.dataset.c === 'derechos') { D.derechos = t.checked; pintarPanel(); return; }
      if (t.dataset.rev) { D.revisado[t.dataset.rev] = t.checked; return; }
      if (t.dataset.f && t.files[0]) {
        if (!D.derechos) { estado('Marca primero la casilla de derechos de las imágenes.', true); return; }
        if (t.files[0].size > 8 * 1024 * 1024) { estado('La imagen es demasiado grande (máximo 8 MB).', true); return; }
        const r = await leerArchivo(t.files[0], t.dataset.f === 'fondo' ? 1920 : 1000); t.value = ''; if (!r) { estado('No se pudo leer la imagen.', true); return; }
        if (t.dataset.f === 'fondo') { fondoDe(r.im, r.src); sel = null; }
        else { const k = Math.min(1, 420 / r.im.width); D.capas.push({ id: ++uid, tipo: 'imagen', im: r.im, src: r.src, x: 360, y: 460, w: r.im.width * k, h: r.im.height * k, rot: 0, sh: 14, base: k }); sel = uid; }
        estado(''); pintar();
      }
    });
    raiz.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
      if (a === 'cerrar') return cerrar();
      if (a === 'paso') { raiz.querySelectorAll('[data-paso]').forEach((x) => { x.hidden = x.dataset.paso !== v; }); raiz.querySelectorAll('.pjm-pasos button').forEach((x) => x.classList.toggle('on', x === b)); return; }
      if (a === 'deshacer') return deshacer();
      if (a === 'edad') { D.edad = v; cambioTexto(); return pintar(); }
      if (a === 'bajar_png') { dibujar(g, D, idioma); const d = document.createElement('a'); d.href = cv.toDataURL('image/png'); d.download = 'miniatura-' + idioma + '.png'; d.click(); return lienzo(actual()); }
      if (a === 'idioma') { idioma = v; return pintar(); }
      if (a === 'color') { D.color = v; return pintar(); }
      if (a === 'fondo') { D.fondo = v; D.capas = D.capas.filter((c) => c.tipo !== 'fondo'); return pintar(); }
      if (a === 'candela') return ponerCandela(Number(v));
      if (a === 'preset') return retoque(Object.assign({}, PRESETS[Number(v)][1]));
      if (a === 'letranormal') { D.letra = Object.assign({}, LETRA); return pintar(); }
      if (a === 'paleta') { D.paleta = v; return pintar(); }
      if (a === 'estilo') {
        if (D.estilo === v) return;
        D.estilo = v; const c = D.capas.find((x) => x.tipo === 'candela'); // Candela cambia de sitio según el estilo
        if (c) { await ponerCandela(c.ci); sel = null; }
        return pintar();
      }
      if (a === 'buscarlibre') return buscarLibre();
      if (a === 'tema') { $('[data-c=libre]').value = v; return buscarLibre(); }
      if (a === 'libre') return ponerLibre(b);
      if (a === 'fondoimg') {
        const caja = $('.pjm-derechos'); caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (!D.derechos) { caja.classList.add('pide'); setTimeout(() => caja.classList.remove('pide'), 1600); $('[data-c=derechos]').focus(); estado('Para usar una imagen de fondo, marca antes que tienes derecho a usarla.', true); return; }
        return $('[data-f=fondo]').click();
      }
      if (a === 'pegatina') { const im = await pegatina(v, b.dataset.c2); if (!im) return; const dib = v.startsWith('d:'), t = dib ? (D.estilo === 'clasica' ? 230 : 170) : 150, ancho = im.width || 100; if (dib && D.estilo !== 'clasica' && numTarjetas() >= 3) return estado('Caben tres tarjetas. Quita una para añadir otra.', true); D.capas.push({ id: ++uid, tipo: 'pegatina', peg: v, color: b.dataset.c2, im, x: (dib ? 420 : 640) + (uid % 4) * 40, y: 470, tarjeta: dib && D.estilo !== 'clasica', w: t, h: t * ((im.height || ancho) / ancho), rot: dib ? 0 : -8, sh: dib ? 14 : 10, base: t / ancho }); sel = uid; return pintar(); }
      const s = actual();
      if (a === 'duplicar' && s) { const c = Object.assign({}, s, { id: ++uid, x: s.x + 40, y: s.y + 30, libre: s.tarjeta ? numTarjetas() >= 3 : s.libre }); D.capas.push(c); sel = c.id; return pintar(); }
      if (a === 'tarjeta' && s) { if (!s.tarjeta && numTarjetas() >= 3) return estado('Caben tres tarjetas.', true); s.tarjeta = !s.tarjeta; s.libre = false; return pintar(); }
      if (a === 'voltear' && s) { s.inv = !s.inv; return pintar(); }
      if (a === 'centrar' && s) { s.libre = true; s.x = W / 2; s.y = H / 2; return pintar(); }
      if (a === 'borrar' && s) { D.capas = D.capas.filter((c) => c !== s); sel = null; return pintar(); }
      if ((a === 'subir' || a === 'bajar') && s) { const i = D.capas.indexOf(s), j = i + (a === 'subir' ? 1 : -1); if (j >= 0 && j < D.capas.length) { [D.capas[i], D.capas[j]] = [D.capas[j], D.capas[i]]; pintar(); } return; }
      if (a === 'traducir') {
        const es = D.textos.es || {}; if (!es.titulo) { estado('Escribe primero el título en castellano.', true); return; }
        estado('Traduciendo…'); b.disabled = true;
        for (const [l] of IDIOMAS.slice(1)) { const [t, s2] = await traducir([es.titulo.replace(/\n/g, ' '), es.subtitulo || ''], l); D.textos[l] = { titulo: partirTitulo(t || ''), subtitulo: s2 || '' }; D.revisado[l] = false; }
        b.disabled = false; estado('Traducciones listas. Revisa cada idioma y márcalo como revisado.'); return pintar();
      }
      if (a === 'guardar') {
        const faltan = IDIOMAS.filter(([l]) => !(D.textos[l] && D.textos[l].titulo));
        if (faltan.length) { estado('Falta el título en: ' + faltan.map((x) => x[1]).join(', ') + '. Usa «Traducir a los demás idiomas».', true); return; }
        const sinRev = IDIOMAS.filter(([l]) => l !== 'es' && !D.revisado[l]);
        if (sinRev.length) { estado('Revisa y marca como «Revisada» la miniatura de: ' + sinRev.map((x) => x[1]).join(', ') + '.', true); return; }
        if (D.capas.some((c) => c.src) && !D.derechos) { estado('Confirma los derechos de las imágenes subidas.', true); return; }
        const out = {};
        for (const [l] of IDIOMAS) { dibujar(g, D, l); out[l] = codificar(cv); }
        const diseno = disenoActual();
        cerrar(); if (op.onGuardar) op.onGuardar({ miniaturas: out, diseno }); return;
      }
    });
    // arrastrar en el lienzo
    let arr = null;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const toca = (c, px, py) => { const a = -c.rot * Math.PI / 180, dx = px - c.x, dy = py - c.y; return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) < c.w / 2 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) < c.h / 2; };
    // En pantallas táctiles: el primer toque solo selecciona; para mover hay que arrastrar algo ya seleccionado.
    // Así se puede desplazar la página por encima del dibujo sin mover nada sin querer.
    const ajustarTactil = () => { cv.style.touchAction = sel ? 'none' : 'pan-y'; };
    cv.addEventListener('pointerdown', (e) => {
      const [px, py] = pos(e), tactil = e.pointerType !== 'mouse';
      const s0 = actual();
      if (s0 && s0.tipo !== 'fondo') { const [ex, ey] = esquina(s0), cx = Math.min(W - 17, Math.max(17, ex)), cy = Math.min(H - 17, Math.max(17, ey));
        if (Math.hypot(px - cx, py - cy) < (tactil ? 60 : 30)) { arr = { c: s0, talla: Math.max(20, Math.hypot(px - s0.x, py - s0.y)), w: s0.w, h: s0.h, mov: true }; cv.setPointerCapture(e.pointerId); return; } }
      const c = [...D.capas].reverse().find((x) => x.tipo !== 'fondo' && toca(x, px, py)) || D.capas.find((x) => x.tipo === 'fondo' && toca(x, px, py));
      if (!c) { sel = null; ajustarTactil(); return pintar(); }
      if (tactil && sel !== c.id) { sel = c.id; ajustarTactil(); return pintar(); }
      sel = c.id; ajustarTactil();
      arr = { c, dx: c.x - px, dy: c.y - py, x0: e.clientX, y0: e.clientY, mov: !tactil }; cv.setPointerCapture(e.pointerId); pintar();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!arr) return;
      if (!arr.mov) { if (Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) < 8) return; arr.mov = true; }
      const [px, py] = pos(e);
      if (arr.c.tarjeta) arr.c.libre = true;
      if (arr.talla) { const k = Math.min(4, Math.max(.15, Math.hypot(px - arr.c.x, py - arr.c.y) / arr.talla)); arr.c.w = arr.w * k; arr.c.h = arr.h * k; }
      else {
        arr.c.x = px + arr.dx; arr.c.y = py + arr.dy;
        // se imanta al centro y lo marca con una guía
        const guia = { x: Math.abs(arr.c.x - W / 2) < 14, y: Math.abs(arr.c.y - H / 2) < 14 };
        if (guia.x) arr.c.x = W / 2; if (guia.y) arr.c.y = H / 2;
        lienzo(arr.c);
        g.save(); g.strokeStyle = '#FF2E88'; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath();
        if (guia.x) { g.moveTo(W / 2, 0); g.lineTo(W / 2, H); } if (guia.y) { g.moveTo(0, H / 2); g.lineTo(W, H / 2); }
        g.stroke(); g.restore(); return;
      }
      lienzo(arr.c);
    });
    const soltar = () => { if (arr) { arr = null; pintar(); } };
    cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
    ajustarTactil();
    function teclas(e) {
      if (e.key === 'Escape') return cerrar();
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); return deshacer(); }
      const c = actual(); if (c && /^Arrow/.test(e.key)) c.libre = true; const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (c && m) { e.preventDefault(); const k = e.shiftKey ? 20 : 4; c.x += m[0] * k; c.y += m[1] * k; pintar(); }
    }
    document.addEventListener('keydown', teclas);
    function cerrar() { document.removeEventListener('keydown', teclas); raiz.remove(); document.body.classList.remove('pjm-abierto'); }
    if (receta) {
      for (const n of receta.dibujos || []) {
        if (!window.PJDibujos || !PJDibujos.nombres.includes(n)) continue;
        const im = await pegatina('d:' + n);
        if (im) D.capas.push({ id: ++uid, tipo: 'pegatina', peg: 'd:' + n, im, tarjeta: true, x: 420, y: 470, w: 170, h: 170, rot: 0, sh: 0, base: 170 / (im.width || 170) });
      }
      if (receta.foto) { const im = await cargar('/api/imagenes?id=' + encodeURIComponent(receta.foto)); if (im) fondoDe(im, im.src, { ov: receta.foto }); }
      sel = null;
    }
    if (op.auto) { // genera las cuatro miniaturas sin abrir el editor
      const out = {};
      for (const [l] of IDIOMAS) { dibujar(g, D, l); out[l] = codificar(cv); }
      const diseno = disenoActual();
      cerrar(); return op.onGuardar({ miniaturas: out, diseno });
    }
    pintar(); apuntar(); if (window.matchMedia('(pointer:fine)').matches) $('[data-c=titulo]').focus();
  }

  window.PJMiniaturas = { abrir, dibujar, colorDe };
})();
