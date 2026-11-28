/* Barra inferior estilo app para las páginas que no usan la cabecera común (solo móvil). */
(function () {
  'use strict';
  if (document.querySelector('.pjs-nav, .mn')) return;
  var NS = 'http://www.w3.org/2000/svg';
  var items = [['/', 'Inicio', 'M3 11l9-8 9 8M5 10v10h14V10'], ['/#/actividades', 'Actividades', 'M7 4l13 8-13 8z'], ['/#/juegos', 'Juegos', 'M7 9h10a5 5 0 010 10l-3-3h-4l-3 3A5 5 0 017 9zM8 12v3M6.5 13.500h3'], ['/code', 'Code', 'M8 7l-5 5 5 5M16 7l5 5-5 5'], ['/edu', 'Centros', 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M17 11a3 3 0 100-6M18 14a6 6 0 013 6']];
  var nav = document.createElement('nav'); nav.className = 'pj-appnav'; nav.setAttribute('aria-label', 'Menú principal');
  items.forEach(function (i) {
    var a = document.createElement('a'); a.href = i[0];
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(NS, 'path'); p.setAttribute('d', i[2]); s.appendChild(p);
    var t = document.createElement('span'); t.textContent = i[1]; a.appendChild(s); a.appendChild(t); nav.appendChild(a);
  });
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/css/pj-appnav.css'; document.head.appendChild(css);
  document.body.appendChild(nav);
})();
