/* Placeta Junior · Cabecera y pie únicos para Code, Centros, Studio y administración.
   Un solo lugar para el menú: así ninguna página se ve "de otra web".
   Uso: <body class="pjs" data-activo="code"> + <script src="/js/pj-shell.js"></script> justo al abrir body. */
(function () {
  'use strict';
  var b = document.body;
  var activo = b.getAttribute('data-activo') || '';
  var ico = {
    inicio: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    act: '<path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5z" fill="currentColor"/>',
    juegos: '<rect x="3" y="7" width="18" height="11" rx="5.5"/><path d="M8 10.5v4M6 12.5h4M16 11.5h.01M18 13.5h.01"/>',
    code: '<path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/>',
    centros: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.2a3 3 0 0 1 0 5.6M18 14a5 5 0 0 1 3 5"/>'
  };
  function svg(n) {
    return '<svg class="pjs-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' + ico[n] + '</svg>';
  }
  var items = [
    ['inicio', '/', 'Inicio', 'inicio'],
    ['act', '/#/actividades', 'Actividades', 'actividades'],
    ['juegos', '/#/juegos', 'Juegos', 'juegos'],
    ['code', '/code', 'Code', 'code'],
    ['centros', '/edu', 'Centros', 'centros']
  ];
  var nav = items.map(function (i) {
    return '<a href="' + i[1] + '"' + (activo === i[3] ? ' aria-current="page"' : '') + '>' + svg(i[0]) + '<span>' + i[2] + '</span></a>';
  }).join('');

  var ctx = b.getAttribute('data-contexto') || '';
  var sesion = false;
  try { sesion = !!sessionStorage.getItem('pj27-sesion'); } catch (e) { /* sin almacenamiento */ }
  var der = '';
  if (activo === 'centros') {
    der = '<a class="pjs-pill blanca" id="pjs-acceso" href="/edu/alta"' + (sesion ? ' hidden' : '') + '>Acceso centros</a>' +
      '<button class="pjs-pill blanca" id="cerrar" type="button" data-pjs-salir' + (sesion ? '' : ' hidden') + '>Salir</button>';
  } else if (activo === 'code') {
    der = '<a class="pjs-pill blanca" href="/code#tengo-codigo">Tengo un código</a>';
  }
  /* Subnavegación del espacio de centros: mismas secciones en todas las pantallas */
  var sub = '';
  if (activo === 'centros' && b.getAttribute('data-sub') !== 'no') {
    var act = b.getAttribute('data-sub') || '';
    sub = '<nav class="pjs-subnav" aria-label="Espacio de centros"><div class="pjs-wrap">' + [
      ['inicio', '/edu', 'Resumen', ''], ['centros', '/edu/centros', 'Mis centros', ' data-requiere-sesion'], ['retos', '/edu/centros/retos', 'Retos Code', ''],
      ['studio', '/edu/studio', 'Studio', ''], ['candela', '/edu/code', 'Misiones de Candela', ''],
      ['alta', '/edu/alta', 'Alta de centro', ' data-nav-register'],
      ['otro', '/edu/alta?tipo=centro', '＋ Otro centro', ' data-nav-add-center hidden aria-label="Añadir otro centro" title="Añadir otro centro"']
    ].map(function (i) { return '<a href="' + i[1] + '"' + i[3] + (act === i[0] ? ' aria-current="page"' : '') + '>' + i[2] + '</a>'; }).join('') + '</div></nav>';
  }

  var cab = '<a class="pjs-skip" href="#principal">Saltar al contenido</a>' +
    '<header class="pjs-top"><div class="pjs-wrap pjs-bar">' +
    '<a class="pjs-logo" href="/" aria-label="Placeta Junior, inicio"><img src="/img/PJ-BLANCO-LOGO.png" alt="Placeta Junior" width="88" height="38"></a>' +
    '<nav class="pjs-nav" aria-label="Menú principal">' + nav + '</nav>' +
    (ctx ? '<span class="pjs-ctx">' + ctx.replace(/[<>&]/g, '') + '</span>' : '') +
    '<div class="pjs-der">' + der + '</div></div>' + sub + '</header>';
  b.insertAdjacentHTML('afterbegin', cab);

  var pie = '<footer class="pjs-pie"><div class="pjs-wrap">' +
    '<img src="/img/PJ-BLANCO-LOGO.png" alt="Placeta Junior" width="126" height="54">' +
    '<nav aria-label="Pie"><a href="/#/actividades">Actividades</a><a href="/#/juegos">Juegos</a><a href="/code">Code</a><a href="/edu">Centros</a><a href="/#/familias">Familias</a></nav>' +
    '<p>© 2026 Placeta Junior · Grupo de La Placeta · <a href="/privacidad.html">Privacidad</a> · <a href="/aviso-legal.html">Aviso legal</a> · <a href="/cookies.html">Cookies</a></p>' +
    '</div></footer>';
  function montarPie() {
    if (!document.querySelector('.pjs-pie')) b.insertAdjacentHTML('beforeend', pie);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarPie); else montarPie();

  document.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('[data-pjs-salir]');
    if (!s) return;
    try { sessionStorage.removeItem('pj27-sesion'); } catch (x) { /* nada */ }
    location.href = '/edu/alta';
  });
})();
