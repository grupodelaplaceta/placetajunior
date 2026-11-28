/* Placeta Junior · Avatares del alumnado con el estilo de Candela (dibujo propio, colores planos).
   Un avatar es un código corto: p<piel>h<peinado>c<color de pelo>r<ropa>x<complemento>, por ejemplo «p1h0c0r0x0».
   PJAvatar.svg(codigo) dibuja el retrato · PJAvatar.editor(contenedor, codigo, alCambiar) monta el editor. */
(function () {
  'use strict';
  var PIEL = ['#FBD9BD', '#F6C6A0', '#E8AC7E', '#C98A5B', '#9A633C', '#6B4128'];
  var PELO = ['#6B3F22', '#24160F', '#E8B84A', '#C4502A', '#A8774A', '#7C4DD8', '#2E7BEF'];
  var PELO_OSCURO = ['#4E2C16', '#000000', '#C4962E', '#9A3A1C', '#80562F', '#5B2FB8', '#1C5BC0'];
  var ROPA = ['#FFD21F', '#5B14C8', '#2FCB3B', '#2E8BFF', '#FF8A00', '#FF4B4B', '#D6336C', '#1D1744'];
  var PEINADOS = ['Corto', 'Media melena', 'Rizos', 'Coleta', 'Rapado', 'Trenzas', 'Moño', 'Gorra'];
  var EXTRAS = ['Nada', 'Gafas', 'Pecas', 'Lazo'];
  var NOMBRES = { piel: 'Piel', h: 'Peinado', c: 'Color del pelo', r: 'Ropa', x: 'Complemento' };
  var DEFECTO = 'p1h0c0r0x0';
  var TINTA = '#2A1A3E';

  function leer(codigo) {
    var m = /^p([0-5])h([0-7])c([0-6])r([0-7])x([0-3])$/.exec(String(codigo || ''));
    if (!m) m = /^p([0-5])h([0-7])c([0-6])r([0-7])x([0-3])$/.exec(DEFECTO);
    return { p: +m[1], h: +m[2], c: +m[3], r: +m[4], x: +m[5] };
  }
  function codigo(a) { return 'p' + a.p + 'h' + a.h + 'c' + a.c + 'r' + a.r + 'x' + a.x; }
  function valido(c) { return /^p[0-5]h[0-7]c[0-6]r[0-7]x[0-3]$/.test(String(c || '')); }

  // Pelo de detrás de la cabeza (va antes que la cara)
  function peloDetras(h, col, osc) {
    switch (h) {
      case 1: return '<path d="M-27-10c0-22 12-32 27-32s27 10 27 32c0 12 2 22-3 28h-48c-5-6-3-16-3-28z" fill="' + col + '"/>';
      case 2: return '<g fill="' + col + '"><circle cx="-22" cy="-16" r="11"/><circle cx="22" cy="-16" r="11"/><circle cx="-25" cy="-2" r="10"/><circle cx="25" cy="-2" r="10"/><circle cx="-20" cy="10" r="8"/><circle cx="20" cy="10" r="8"/></g>';
      case 3: return '<path d="M20-24c14 0 20 12 16 26-2 8-8 12-12 8 6-10 4-22-4-26z" fill="' + col + '"/>';
      case 5: return '<g fill="' + col + '"><path d="M-25-8c-4 8-4 20 0 30h8c-3-10-3-22 0-30z"/><path d="M25-8c4 8 4 20 0 30h-8c3-10 3-22 0-30z"/></g><g fill="' + osc + '"><circle cx="-21" cy="25" r="3.5"/><circle cx="21" cy="25" r="3.5"/></g>';
      case 6: return '<circle cy="-40" r="11" fill="' + col + '"/><path d="M-8-36q8-4 16 0" fill="none" stroke="' + osc + '" stroke-width="2.5" stroke-linecap="round"/>';
      default: return '';
    }
  }
  // Pelo de delante (flequillos) y gorra
  function peloDelante(h, col, osc) {
    switch (h) {
      case 0: return '<path d="M-23-14c-2-17 9-26 23-26s25 9 23 26c-5-3-8-8-9-12-4 6-10 8-15 7-4 3-12 5-22 5z" fill="' + col + '"/><path d="M-8-35q8-5 17-1" fill="none" stroke="' + osc + '" stroke-width="2.6" stroke-linecap="round"/>';
      case 1: return '<path d="M-24-12c-1-18 11-28 24-28s25 10 24 28c-9-1-16-6-19-13-5 8-17 13-29 13z" fill="' + col + '"/><path d="M-11-35q10-6 22-2" fill="none" stroke="' + osc + '" stroke-width="2.6" stroke-linecap="round"/>';
      case 2: return '<g fill="' + col + '"><circle cx="-14" cy="-30" r="10"/><circle cx="0" cy="-35" r="11"/><circle cx="14" cy="-30" r="10"/><circle cx="-21" cy="-21" r="8"/><circle cx="21" cy="-21" r="8"/></g>';
      case 3: return '<path d="M-23-13c-1-17 10-27 23-27s24 10 23 27c-12-3-31-3-46 0z" fill="' + col + '"/><path d="M19-29l9-6v13zM19-29l-5-9 12 1z" fill="#FF8A00"/><circle cx="19" cy="-29" r="3.2" fill="#FFD21F"/>';
      case 4: return '<path d="M-22-16c1-14 10-22 22-22s21 8 22 22c-14-5-30-5-44 0z" fill="' + col + '"/>';
      case 5: return '<path d="M-23-13c-1-17 10-27 23-27s24 10 23 27c-7-2-13-5-23-12-10 7-16 10-23 12z" fill="' + col + '"/>';
      case 6: return '<path d="M-23-13c-1-17 10-27 23-27s24 10 23 27c-12-3-31-3-46 0z" fill="' + col + '"/>';
      case 7: return '<path d="M-23-16c-1-16 10-25 23-25s24 9 23 25z" fill="' + osc + '"/><path d="M-23-16h50c4 0 8 2 8 5H-23z" fill="' + osc + '"/><path d="M-24-16c-2-18 10-28 24-28s26 10 24 28z" fill="#FF4B4B"/><path d="M18-16h16c3 0 4 3 1 4H18z" fill="#C92A2A"/><circle cy="-44" r="3" fill="#FFD21F"/>';
    }
    return '';
  }
  function extra(x) {
    if (x === 1) return '<g fill="none" stroke="' + TINTA + '" stroke-width="2.4"><circle cx="-9" cy="-10" r="7"/><circle cx="9" cy="-10" r="7"/><path d="M-2-10h4M-16-11l-6-2M16-11l6-2"/></g>';
    if (x === 2) return '<g fill="#B5651D" opacity=".55"><circle cx="-14" cy="-1" r="1.3"/><circle cx="-10" cy="1" r="1.3"/><circle cx="-16" cy="2" r="1.3"/><circle cx="14" cy="-1" r="1.3"/><circle cx="10" cy="1" r="1.3"/><circle cx="16" cy="2" r="1.3"/></g>';
    if (x === 3) return '<path d="M-6 25l-9-6v12zM6 25l9-6v12z" fill="#FF8A00"/><circle cy="25" r="3.6" fill="#FFD21F"/>';
    return '';
  }

  function svg(cod, clase, etiqueta) {
    var a = leer(cod), piel = PIEL[a.p], col = PELO[a.c], osc = PELO_OSCURO[a.c], ropa = ROPA[a.r];
    var ojo = function (x) { return '<ellipse cx="' + x + '" cy="-10" rx="3.4" ry="4.4" fill="' + TINTA + '"/><circle cx="' + (x + 1.1) + '" cy="-11.7" r="1.3" fill="#fff"/>'; };
    return '<svg class="pj-avatar ' + (clase || '') + '" viewBox="-40 -52 80 80"' + (etiqueta ? ' role="img" aria-label="' + etiqueta + '"' : ' aria-hidden="true"') + '>' +
      '<circle cy="-12" r="40" fill="#EFE9FF"/>' +
      '<clipPath id="pjav-c"><circle cy="-12" r="40"/></clipPath><g clip-path="url(#pjav-c)">' +
      peloDetras(a.h, col, osc) +
      '<path d="M-30 30c0-14 13-22 30-22s30 8 30 22z" fill="' + ropa + '"/><path d="M-8 9q8 7 16 0" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="-6" y="2" width="12" height="9" rx="4" fill="' + piel + '"/>' +
      '<circle cy="-12" r="22" fill="' + piel + '"/><circle cx="-22" cy="-9" r="4" fill="' + piel + '"/><circle cx="22" cy="-9" r="4" fill="' + piel + '"/>' +
      ojo(-9) + ojo(9) + '<circle cx="-14" cy="-2" r="3.4" fill="#FF9E9E" opacity=".8"/><circle cx="14" cy="-2" r="3.4" fill="#FF9E9E" opacity=".8"/>' +
      '<path d="M-6 0q6 6.5 12 0" fill="none" stroke="' + TINTA + '" stroke-width="2.5" stroke-linecap="round"/>' +
      peloDelante(a.h, col, osc) + extra(a.x) + '</g></svg>';
  }
  // Los recortes necesitan un id único por dibujo
  var n = 0;
  function svgUnico(cod, clase, etiqueta) { var id = 'pjav' + (++n); return svg(cod, clase, etiqueta).replace(/pjav-c/g, id); }

  function aleatorio() { var r = function (m) { return Math.floor(Math.random() * m); }; return codigo({ p: r(6), h: r(8), c: r(5), r: r(8), x: r(4) }); }

  // Editor: retrato grande + filas de opciones con muestras grandes y táctiles
  function editor(caja, cod, alCambiar) {
    var a = leer(cod);
    function boton(campo, valor, contenido, etiqueta) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pjav-op';
      b.setAttribute('aria-pressed', String(a[campo] === valor)); b.setAttribute('aria-label', etiqueta); b.title = etiqueta;
      b.innerHTML = contenido;
      b.querySelectorAll('[data-color]').forEach(function (m) { m.style.background = m.getAttribute('data-color'); });
      b.addEventListener('click', function () { a[campo] = valor; pintar(); if (alCambiar) alCambiar(codigo(a)); });
      return b;
    }
    function muestra(color) { return '<span class="pjav-muestra" data-color="' + color + '"></span>'; }
    function fila(campo, titulo, opciones) {
      var f = document.createElement('div'); f.className = 'pjav-fila';
      var t = document.createElement('p'); t.className = 'pjav-tit'; t.textContent = titulo; f.appendChild(t);
      var g = document.createElement('div'); g.className = 'pjav-ops'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', titulo);
      opciones.forEach(function (o, i) { g.appendChild(boton(campo, i, o[0], o[1])); }); f.appendChild(g); return f;
    }
    function pintar() {
      caja.replaceChildren();
      var cab = document.createElement('div'); cab.className = 'pjav-cab';
      cab.innerHTML = svgUnico(codigo(a), 'pjav-grande', 'Tu avatar');
      var azar = document.createElement('button'); azar.type = 'button'; azar.className = 'pjav-azar'; azar.textContent = 'Sorpréndeme';
      azar.addEventListener('click', function () { a = leer(aleatorio()); pintar(); if (alCambiar) alCambiar(codigo(a)); });
      cab.appendChild(azar); caja.appendChild(cab);
      var vista = function (cambio) { var b = Object.assign({}, a, cambio); return svgUnico(codigo(b), 'pjav-mini'); };
      caja.appendChild(fila('h', NOMBRES.h, PEINADOS.map(function (nom, i) { return [vista({ h: i }), nom]; })));
      caja.appendChild(fila('c', NOMBRES.c, PELO.map(function (c, i) { return [muestra(c), NOMBRES.c + ' ' + (i + 1)]; })));
      caja.appendChild(fila('p', NOMBRES.piel, PIEL.map(function (c, i) { return [muestra(c), NOMBRES.piel + ' ' + (i + 1)]; })));
      caja.appendChild(fila('r', NOMBRES.r, ROPA.map(function (c, i) { return [muestra(c), NOMBRES.r + ' ' + (i + 1)]; })));
      caja.appendChild(fila('x', NOMBRES.x, EXTRAS.map(function (nom, i) { return [vista({ x: i }), nom]; })));
    }
    caja.classList.add('pjav-editor');
    pintar();
    return { valor: function () { return codigo(a); } };
  }

  window.PJAvatar = { svg: svgUnico, editor: editor, aleatorio: aleatorio, valido: valido, DEFECTO: DEFECTO };
})();
