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
  // Etapa a partir de la edad recomendada (la misma en la miniatura y en la web)
  function etapaDe(a) {
    if (a && a._web) return a._web.etapa === 'pro' ? 'Secundaria' : 'Primaria';
    const e = String((a && a.edad_recomendada) || ''), n = (e.match(/\d+/g) || []).map(Number);
    if (!n.length) return 'Primaria';
    return n[0] >= 12 ? 'Secundaria' : n[n.length - 1] > 12 || /\+/.test(e) && n[0] >= 10 ? 'Primaria y ESO' : 'Primaria';
  }
  const esCode = (a) => !!(a && (a.tipo === 'code_blocks' || a._web || ejerciciosDe(a).length));
  // Vista previa de un reto web: la página que se tiene que construir, dentro de un navegador.
  // Cada reto se dibuja según sus bloques (botones, contador, formulario, columnas, listas, animación…).
  function webSVG(r) {
    const bl = new Set((r.bloques_permitidos || []).concat((r.requisitos || []).map((q) => q.bloque), (r.pasos || []).flatMap((p) => (p.requisitos || []).map((q) => q.bloque))));
    const semilla = [...String(r.codigo || '')].reduce((n, c) => n + c.charCodeAt(0), 0);
    const fondo = ['#FFE8F0', '#E3F4FF', '#E9FBEA', '#FFF4D6', '#F1EAFF'][semilla % 5];
    const titulo = String(r.nombre || 'Mi página').split(':').pop().trim();
    const T = [], P = [];   // textos (se escriben luego con las letras de marca) y piezas SVG
    const txt = (x, y, t, tam, c, peso, centro) => T.push({ x, y, t, f: `${peso || 700} ${tam}px ${tam >= 30 ? '"PJM Fredoka"' : '"PJM Plus Jakarta Sans"'}, sans-serif`, c, centro });
    const lineas = (x, y, n, w) => { for (let i = 0; i < n; i++) P.push(`<rect x="${x}" y="${y + i * 30}" width="${w - i * 50}" height="14" rx="7" fill="#9C94BF" opacity=".5"/>`); };
    const boton = (x, y, w, t, c) => { P.push(`<rect x="${x}" y="${y}" width="${w}" height="54" rx="27" fill="${c || '#6D28D9'}"/>`); txt(x + w / 2, y + 36, t, 22, '#fff', 700, 1); };
    const gato = (x, y, k) => P.push(`<g transform="translate(${x} ${y}) scale(${k || 1})"><path d="M-40 -30l8-30 22 18zM40 -30l-8-30-22 18z" fill="#FFB74D"/><circle r="48" fill="#FFB74D"/><circle cx="-17" cy="-6" r="7" fill="#1D1744"/><circle cx="17" cy="-6" r="7" fill="#1D1744"/><path d="M-16 16q16 14 32 0" stroke="#1D1744" stroke-width="5" fill="none" stroke-linecap="round"/></g>`);
    const cod = r.codigo || '';
    const burbuja = (x, y, w, t, c) => { P.push(`<rect x="${x}" y="${y}" width="${w}" height="64" rx="22" fill="${c || '#2EC4B6'}"/>`); txt(x + 24, y + 42, t, 26, '#fff'); };
    const campo = (x, y, w, t) => { P.push(`<rect x="${x}" y="${y}" width="${w}" height="56" rx="16" fill="#fff" stroke="#C9C2E0" stroke-width="3"/>`); txt(x + 20, y + 36, t, 24, '#1D1744', 600); };
    const ESO = {
      'WEB-107': () => {   // dado mágico
        txt(70, 130, titulo, 40, '#1D1744');
        P.push('<rect x="90" y="165" width="210" height="210" rx="40" fill="#fff" stroke="#6D28D9" stroke-width="8"/>');
        [[140, 215], [250, 215], [140, 270], [250, 270], [140, 325], [250, 325]].forEach(([x, y]) => P.push(`<circle cx="${x}" cy="${y}" r="17" fill="#6D28D9"/>`));
        boton(350, 190, 230, 'Tirar el dado'); burbuja(350, 280, 230, '¡Premio!', '#FF8A00');
      },
      'WEB-108': () => {   // semáforo
        txt(70, 130, titulo, 40, '#1D1744');
        P.push('<rect x="250" y="155" width="150" height="300" rx="40" fill="#1D1744"/><rect x="310" y="455" width="30" height="40" fill="#1D1744"/>');
        [['#F0506E', .35], ['#FFC21F', .35], ['#12C994', 1]].forEach(([c, o], i) => P.push(`<circle cx="325" cy="${210 + i * 92}" r="38" fill="${c}" opacity="${o}"/>`));
        txt(460, 300, 'cada 2 s', 26, '#6B6290', 700, 1);
      },
      'WEB-109': () => {   // mini quiz
        txt(70, 130, '¿Cuál es la capital de Francia?', 32, '#1D1744');
        campo(70, 165, 330, 'París'); boton(420, 166, 170, 'Comprobar');
        burbuja(70, 260, 380, '¡Correcto! +1 punto', '#12C994');
        P.push('<rect x="470" y="255" width="120" height="80" rx="20" fill="#fff"/>'); txt(530, 310, '3', 44, '#6D28D9', 700, 1);
      },
      'WEB-110': () => {   // calculadora de la compra
        txt(70, 130, titulo, 38, '#1D1744');
        txt(70, 185, 'Precio', 22, '#6B6290', 600); campo(70, 195, 230, '2,50 €');
        txt(330, 185, 'Cantidad', 22, '#6B6290', 600); campo(330, 195, 150, '4');
        boton(500, 196, 110, '×', '#FF8A00');
        burbuja(70, 290, 440, 'Total: 4 × 2,50 = 10 €', '#6D28D9');
      },
      'WEB-111': () => {   // adivina el número
        P.push('<circle cx="170" cy="250" r="100" fill="#6D28D9"/>'); txt(170, 290, '?', 120, '#fff', 700, 1);
        txt(320, 150, titulo, 34, '#1D1744');
        campo(320, 180, 150, '12'); boton(480, 181, 130, 'Probar');
        burbuja(320, 265, 220, 'Más alto', '#FF8A00'); txt(320, 380, 'Intentos: 3', 24, '#6B6290', 700);
      },
      'WEB-112': () => {   // cuenta atrás
        txt(70, 130, titulo, 40, '#1D1744');
        P.push('<circle cx="330" cy="290" r="120" fill="#fff"/><circle cx="330" cy="290" r="120" fill="none" stroke="#E7E2F4" stroke-width="22"/><path d="M330 170a120 120 0 0 1 104 180" fill="none" stroke="#F0506E" stroke-width="22" stroke-linecap="round"/>');
        txt(330, 335, '3', 120, '#1D1744', 700, 1);
      },
      'WEB-113': () => {   // piedra, papel o tijera
        txt(70, 120, titulo, 34, '#1D1744');
        const ficha = (x, c, d) => P.push(`<rect x="${x}" y="150" width="200" height="180" rx="28" fill="#fff"/><g transform="translate(${x + 100} 240)" fill="${c}">${d}</g>`);
        ficha(70, '#9C94BF', '<path d="M-55 20q-10-50 40-62 45-8 65 25 12 40-25 55-55 12-80-18z"/>');
        ficha(390, '#F0506E', '<circle cx="-30" cy="35" r="20" fill="none" stroke="#F0506E" stroke-width="10"/><circle cx="30" cy="35" r="20" fill="none" stroke="#F0506E" stroke-width="10"/><path d="M-18 18 40-55M18 18-40-55" stroke="#F0506E" stroke-width="12" stroke-linecap="round"/>');
        txt(330, 255, 'contra', 26, '#6B6290', 700, 1); burbuja(90, 345, 260, '¡Ganas tú!', '#12C994');
      },
      'WEB-114': () => {   // tabla de multiplicar
        txt(70, 120, titulo, 36, '#1D1744');
        campo(70, 150, 120, '7'); boton(210, 151, 170, 'Ver tabla');
        P.push('<rect x="410" y="110" width="210" height="320" rx="24" fill="#fff"/>');
        for (let i = 1; i <= 7; i++) txt(435, 120 + i * 42, `7 × ${i} = ${7 * i}`, 24, i % 2 ? '#6D28D9' : '#1D1744', 700);
        P.push('<path d="M90 270q120-60 290-10" fill="none" stroke="#FF8A00" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/>');
      },
      'WEB-115': () => {   // marcador
        txt(70, 120, titulo, 36, '#1D1744');
        [['Rojos', '#F0506E', '3'], ['Azules', '#2E7BE6', '2']].forEach(([n, c, v], i) => {
          const x = 70 + i * 280; P.push(`<rect x="${x}" y="145" width="250" height="210" rx="26" fill="#fff"/><rect x="${x}" y="145" width="250" height="50" rx="20" fill="${c}"/>`);
          txt(x + 125, 180, n, 24, '#fff', 700, 1); txt(x + 125, 300, v, 96, c, 700, 1); boton(x + 45, 370, 160, '+1', c);
        });
      }
    };
    if (ESO[cod]) ESO[cod]();
    else if (bl.has('icono') || bl.has('cambiar_imagen')) {   // botones con iconos / cuento que cambia
      txt(70, 130, titulo, 38, '#1D1744');
      P.push('<rect x="70" y="160" width="230" height="230" rx="30" fill="#fff"/>'); gato(185, 280, 1.3);
      P.push('<path d="M330 275h60m-18-18 18 18-18 18" stroke="#6D28D9" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
      P.push('<rect x="410" y="160" width="200" height="230" rx="30" fill="#fff"/><path d="M510 210l14 30 33 4-24 23 6 33-29-16-29 16 6-33-24-23 33-4z" fill="#FFC21F"/>');
      boton(410, 400, 200, 'Cambiar');
    }
    else if (bl.has('entrada')) {                       // formulario que saluda
      txt(70, 130, titulo, 40, '#1D1744');
      P.push('<rect x="70" y="170" width="360" height="56" rx="16" fill="#fff" stroke="#C9C2E0" stroke-width="3"/>'); txt(92, 206, 'Lucía', 24, '#1D1744', 600);
      boton(450, 171, 160, 'Saludar');
      P.push('<path d="M90 270h420a20 20 0 0 1 20 20v60a20 20 0 0 1-20 20H130l-30 26 6-26h-16a20 20 0 0 1-20-20v-60a20 20 0 0 1 20-20z" fill="#2EC4B6"/>'); txt(110, 335, '¡Hola, Lucía! Encantada.', 28, '#fff');
    } else if (bl.has('variable') || bl.has('sumar')) {   // contador
      txt(70, 130, titulo, 40, '#1D1744');
      P.push('<rect x="70" y="160" width="280" height="200" rx="28" fill="#fff"/>'); txt(210, 300, '12', 110, '#6D28D9', 700, 1); txt(210, 345, 'clics', 22, '#6B6290', 600, 1);
      boton(390, 190, 200, '+1', '#12C994'); boton(390, 270, 200, 'Reiniciar', '#F0506E');
    } else if (bl.has('columnas') || bl.has('tema')) {   // portada con estilo en columnas
      P.push('<rect x="0" y="70" width="660" height="80" fill="#6D28D9"/>'); txt(40, 124, titulo, 36, '#fff');
      [0, 1, 2].forEach((i) => { const x = 30 + i * 210; P.push(`<rect x="${x}" y="180" width="190" height="230" rx="22" fill="#fff"/><circle cx="${x + 95}" cy="240" r="34" fill="${['#FF8A00', '#2EC4B6', '#F0506E'][i]}"/>`); lineas(x + 25, 300, 3, 140); });
    } else if (bl.has('caja') || bl.has('lista')) {      // ficha de personaje
      txt(70, 128, titulo, 38, '#1D1744');
      P.push('<rect x="60" y="155" width="560" height="250" rx="26" fill="#fff"/>'); gato(170, 270, 1.1);
      ['Nombre: Miau', 'Poder: saltar', 'Comida: pescado'].forEach((t, i) => { P.push(`<circle cx="300" cy="${220 + i * 50}" r="8" fill="#FF8A00"/>`); txt(320, 228 + i * 50, t, 24, '#1D1744', 600); });
    } else if (bl.has('animar') || bl.has('mostrar_ocultar')) {   // animal en movimiento
      txt(70, 128, titulo, 38, '#1D1744');
      gato(330, 270, 1.2); P.push('<path d="M190 240h60M170 270h70M190 300h60" stroke="#6D28D9" stroke-width="8" stroke-linecap="round" opacity=".6"/><path d="M460 200q20 -30 40 0M480 180q14 -20 28 0" stroke="#FF8A00" stroke-width="6" fill="none" stroke-linecap="round"/>');
      boton(220, 360, 220, '¡Muévete!');
    } else if (bl.has('mostrar_mensaje') || bl.has('sonido') || bl.has('cambiar_fondo')) {   // botón sorpresa
      txt(70, 128, titulo, 38, '#1D1744'); gato(170, 260, 1); boton(300, 230, 220, '¡Púlsame!');
      P.push('<path d="M300 320h300a18 18 0 0 1 18 18v40a18 18 0 0 1-18 18H340l-24 20 4-20h-20a18 18 0 0 1-18-18v-40a18 18 0 0 1 18-18z" fill="#FFC400"/>'); txt(320, 368, '¡Sorpresa!', 26, '#1D1744');
    } else if (/WEB-003/.test(cod)) {                     // tarjeta
      P.push('<rect x="140" y="110" width="380" height="300" rx="26" fill="#fff" transform="rotate(-3 330 260)"/><path d="M330 300c-60-40-90-70-90-100a45 45 0 0 1 90-10 45 45 0 0 1 90 10c0 30-30 60-90 100z" fill="#F0506E"/>');
      txt(330, 380, '¡Para ti!', 34, '#1D1744', 700, 1);
    } else if (/WEB-103/.test(cod)) {                     // portada ordenada
      P.push('<rect x="40" y="90" width="580" height="60" rx="14" fill="#fff"/>'); txt(60, 132, titulo, 30, '#1D1744');
      P.push('<rect x="40" y="170" width="350" height="230" rx="18" fill="#fff"/><rect x="410" y="170" width="210" height="110" rx="18" fill="#fff"/><rect x="410" y="290" width="210" height="110" rx="18" fill="#fff"/>');
      lineas(70, 210, 4, 280); gato(515, 225, 0.6); lineas(430, 330, 2, 160);
    } else {                                               // página básica
      txt(70, 128, titulo, 40, '#1D1744');
      P.push('<rect x="70" y="160" width="220" height="160" rx="20" fill="#fff"/>'); gato(180, 245, 0.9);
      lineas(320, 180, 3, 300);
      if (bl.has('boton')) boton(320, 290, 190, '¡Púlsame!');
    }
    return { w: 680, h: 520, textos: T.map((q) => Object.assign({}, q, { x: q.x + 10 })), svg: `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="520" viewBox="0 0 680 520">
      <rect width="680" height="520" rx="30" fill="#1D1744"/><rect x="10" y="10" width="660" height="54" rx="22" fill="#2A1F5A"/>
      <circle cx="44" cy="37" r="9" fill="#F0506E"/><circle cx="72" cy="37" r="9" fill="#FFC400"/><circle cx="100" cy="37" r="9" fill="#12C994"/><rect x="130" y="24" width="380" height="26" rx="13" fill="#3B2F72"/>
      <rect x="10" y="70" width="660" height="440" rx="22" fill="${fondo}"/><g transform="translate(10 0)"><clipPath id="pag"><rect x="0" y="70" width="660" height="440" rx="22"/></clipPath><g clip-path="url(#pag)">${P.join('')}</g></g></svg>` };
  }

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
    const estrella = meta ? en(meta, '<circle r="38" fill="#fff" opacity=".55"/><path d="M0-32l9 19 21 2-16 14 5 21-19-11-19 11 5-21-16-14 21-2z" fill="#FFC400" stroke="#E0A000" stroke-width="4" stroke-linejoin="round"/>') : '';
    const ruta = camino(ej), puntos = ruta.map((p) => `${p.x * C + C / 2},${p.y * C + C / 2}`).join(' ');
    const linea = ruta.length > 1 ? `<polyline points="${puntos}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><polyline points="${puntos}" fill="none" stroke="#FF8A00" stroke-width="8" stroke-dasharray="2 18" stroke-linecap="round" stroke-linejoin="round"/>` : '';
    const ini = ej.inicio || { x: 0, y: 0 }, dir = { derecha: 0, abajo: 1, izquierda: 2, arriba: 3 }[ini.direccion] || 0;
    const candela = window.PJCandela ? en(ini, PJCandela.personaje(C, '#6D28D9', dir)) : en(ini, '<circle r="30" fill="#6D28D9"/>');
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
    return new Promise((r) => { const s = document.createElement('script'); s.src = '/code/candela.js?v=20261224q'; s.onload = s.onerror = r; document.head.appendChild(s); });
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
    const caras = [['PJM Fredoka', '/fonts/fredoka_one.woff2', '400 700'], ['PJM Plus Jakarta Sans', '/fonts/plus_jakarta_bold.woff2', '600 800'], ['PJM Plus Jakarta Sans', '/fonts/plus_jakarta_regular.woff2', '400 500']];
    listas = Promise.race([Promise.all(caras.map(([n, u, w]) => { try { const f = new FontFace(n, `url(${u})`, { weight: w }); document.fonts.add(f); return f.load().catch(() => null); } catch (e) { return null; } })), new Promise((r) => setTimeout(r, 2500))]);
    return listas;
  }
  const NIVEL = { basica: 'Inicial', facil: 'Inicial', fácil: 'Inicial', inicial: 'Inicial', media: 'Intermedio', intermedia: 'Intermedio', intermedio: 'Intermedio', dificil: 'Avanzado', difícil: 'Avanzado', avanzada: 'Avanzado', avanzado: 'Avanzado' };
  function nivelDe(a, ejs) {
    const v = String(a.dificultad || (ejs[0] && ejs[0].dificultad) || '').toLowerCase();
    return NIVEL[v] || '';
  }

  // Título corto para que quepa: sin prefijos repetidos («Misión de Candela:», «Evaluación:»)
  // Idioma de la web: las miniaturas se generan traducidas (diccionario manual de js/pj-traducciones.js)
  function idioma() {
    try {
      const q = new URLSearchParams(location.search).get('lang'); if (q) return q === 'val' ? 'ca' : q;
      const acc = JSON.parse(localStorage.getItem('junior_acc_web') || '{}') || {}; if (acc.idioma) return acc.idioma === 'val' ? 'ca' : acc.idioma;
      const p = JSON.parse(localStorage.getItem('pj2') || '{}') || {}; if (p.l) return p.l === 'val' ? 'ca' : p.l;
    } catch (e) { /* ok */ }
    return 'es';
  }
  const L = (s) => { const l = idioma(); return (l !== 'es' && window.PJTraducciones && PJTraducciones.tr(s, l)) || s; };
  function tituloCorto(a) {
    let t = String(a.titulo_corto || a.titulo || 'Reto de programación').trim(), etiqueta = '', sub = '';
    const original = t;
    const m = /^(Misi[oó]n de Candela|Evaluaci[oó]n)\s*:\s*(.+)$/i.exec(t);
    if (m) { etiqueta = /^eval/i.test(m[1]) ? 'Evaluación' : 'Candela'; t = m[2]; }
    t = t.charAt(0).toUpperCase() + t.slice(1);
    if (etiqueta === 'Candela') { const n = ejerciciosDe(a).length; sub = L('Misión de Candela') + ' · ' + n + ' ' + L(n === 1 ? 'reto' : 'retos'); }
    // traducción: primero el título corto; si no está, el completo
    const tc = L(t);
    if (tc === t && L(original) !== original) { t = L(original).replace(/^[^:]+:\s*/, ''); t = t.charAt(0).toUpperCase() + t.slice(1); } else t = tc;
    return { titulo: t, etiqueta: etiqueta === 'Evaluación' ? L('Evaluación') : etiqueta, sub };
  }
  async function generar(a) {
    const clave = String(a.id || a.titulo || '') + '|' + idioma();
    if (cache.has(clave)) return cache.get(clave);
    const p = (async () => {
      const ejs = a._web ? [a._web] : ejerciciosDe(a); if (!ejs.length) return '';
      await asegurarCandela();
      await fuentes();
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      // fondo de marca con rejilla de «programación»
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#5B21B6'); gr.addColorStop(1, '#1D1744'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 2; for (let x = 0; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      // tablero del primer reto: grande, girado y algo recortado por la derecha
      const T = a._web ? webSVG(a._web) : tableroSVG(ejs[0]), im = await cargar('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(T.svg));
      if (im) {
        const k = Math.min(760 / T.w, 600 / T.h);
        g.save(); g.translate(1000, 400); g.rotate(-0.08); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
        g.drawImage(im, -T.w * k / 2, -T.h * k / 2, T.w * k, T.h * k);
        g.shadowColor = 'transparent';
        (T.textos || []).forEach((q) => { g.save(); g.translate(-T.w * k / 2 + q.x * k, -T.h * k / 2 + q.y * k); g.scale(k, k); g.font = q.f; g.fillStyle = q.c; g.textAlign = q.centro ? 'center' : 'left'; g.textBaseline = 'alphabetic'; g.fillText(L(q.t), 0, 0); g.restore(); });
        g.restore();
      }
      // textos (posiciones fijas: nada se mueve aunque el título sea largo)
      const corto = tituloCorto(a);
      // logo blanco de Placeta Junior y etiquetas
      const logo = await cargar('/img/miniaturas/logo.png');
      let lx = 64;
      if (logo) { const lh = 74, lw0 = lh * logo.width / logo.height; g.drawImage(logo, 64, 44, lw0, lh); lx = 64 + lw0 + 18; }
      const pastilla = (txt, fondo) => { g.font = '700 26px "PJM Plus Jakarta Sans", sans-serif'; const w = g.measureText(txt).width + 44; g.fillStyle = fondo; g.beginPath(); g.roundRect(lx, 56, w, 50, 25); g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(txt, lx + 22, 82); lx += w + 10; };
      pastilla('CODE', '#2EC4B6');
      if (corto.etiqueta) pastilla(corto.etiqueta.toUpperCase(), corto.etiqueta === 'Candela' ? '#E0388A' : '#FF8A00');
      // título: se reduce la letra hasta que quepa en dos líneas
      g.textBaseline = 'alphabetic';
      let tam = 76, ls;
      do { g.font = `700 ${tam}px "PJM Fredoka", "Fredoka One", sans-serif`; ls = lineas(g, corto.titulo, 520, 9); tam -= 4; } while (ls.length > 2 && tam >= 48);
      if (ls.length > 2) ls = lineas(g, corto.titulo, 520, 3);
      tam += 4; const alto = tam * 1.12;
      g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 5;
      ls.forEach((t, i) => g.fillText(t, 64, 210 + tam * 0.8 + i * alto)); g.shadowColor = 'transparent';
      // subtítulo y nivel: abajo a la izquierda, siempre en el mismo sitio
      g.font = '500 30px "PJM Plus Jakarta Sans", Plus Jakarta Sans, sans-serif'; g.fillStyle = 'rgba(255,255,255,.9)';
      g.fillText(corto.sub || (a._web ? L('Crea una página web con bloques') : ejs.length + ' ' + L(ejs.length === 1 ? 'reto con bloques' : 'retos con bloques')), 64, H - 128);
      const nivel = nivelDe(a, ejs);
      if (nivel) {
        const col = { Inicial: '#12C994', Intermedio: '#FF8A00', Avanzado: '#F0506E' }[nivel];
        g.font = '700 26px "PJM Plus Jakarta Sans", Plus Jakarta Sans, sans-serif'; const txt = L('Nivel ' + nivel.toLowerCase()), nw = g.measureText(txt).width + 70, ny = H - 100;
        g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.roundRect(64, ny, nw, 52, 26); g.fill();
        [0, 1, 2].forEach((k) => { g.fillStyle = k <= ['Inicial', 'Intermedio', 'Avanzado'].indexOf(nivel) ? col : 'rgba(255,255,255,.3)'; g.fillRect(84 + k * 10, ny + 36 - k * 8 - 10, 7, 10 + k * 8); });
        g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(txt, 124, ny + 27); g.textBaseline = 'alphabetic';
      }
      // edad y etapa: siempre abajo a la derecha
      const edad = String(a.edad_recomendada || '').replace(/\s/g, '');
      if (edad) {
        const txtEdad = edad + ' ' + L('años');
        g.font = '700 44px "PJM Fredoka", "Fredoka One", sans-serif'; const ew = g.measureText(txtEdad).width + 50, ex = W - 48 - ew, ey = H - 128;
        g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 14; g.shadowOffsetY = 6;
        g.fillStyle = '#FFC400'; g.beginPath(); g.roundRect(ex, ey, ew, 78, 24); g.fill(); g.shadowColor = 'transparent';
        g.fillStyle = '#1D1744'; g.textBaseline = 'middle'; g.fillText(txtEdad, ex + 25, ey + 41);
        const etapa = L(etapaDe(a));
        g.font = '700 28px "PJM Plus Jakarta Sans", sans-serif'; const tw = g.measureText(etapa).width + 36;
        g.fillStyle = '#1D1744'; g.beginPath(); g.roundRect(W - 48 - tw, ey - 56, tw, 46, 23); g.fill();
        g.fillStyle = '#fff'; g.fillText(etapa, W - 48 - tw + 18, ey - 32); g.textBaseline = 'alphabetic';
      }
      // franja de colores de la marca
      ['#F0506E', '#FF8A00', '#FFC400', '#12C994', '#2E8BFF'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * W / 5, H - 14, W / 5, 14); });
      return cv.toDataURL('image/jpeg', 0.86);
    })();
    cache.set(clave, p);
    return p;
  }

  window.PJCodeMini = { esCode, generar, camino, etapaDe, tituloCorto };
})();
