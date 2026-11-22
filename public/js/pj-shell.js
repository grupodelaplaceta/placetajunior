/* Placeta Junior · Cabecera y pie únicos para Code, Centros, Studio y administración.
   Un solo lugar para el menú: así ninguna página se ve "de otra web".
   Se construye con el DOM (sin innerHTML ni insertAdjacentHTML: DEVAI Art. 12).
   Uso: <body class="pjs" data-activo="code"> + <script src="/js/pj-shell.js"></script> justo al abrir body. */
(function () {
  'use strict';
  var b = document.body;
  var activo = b.getAttribute('data-activo') || '';
  var NS = 'http://www.w3.org/2000/svg';
  var ico = {
    inicio: ['M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z'],
    act: ['M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5z'],
    juegos: ['M6 7h12a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-3a3 3 0 0 1 3-3z', 'M8 10.5v4M6 12.5h4M16 11.5h.01M18 13.5h.01'],
    code: ['M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14'],
    centros: ['M12 5a3.2 3.2 0 1 1 0 6.4A3.2 3.2 0 0 1 12 5z', 'M3.5 19a5.5 5.5 0 0 1 11 0M16 5.2a3 3 0 0 1 0 5.6M18 14a5 5 0 0 1 3 5']
  };

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (k === 'text') n.textContent = v;
      else if (v === true) n.setAttribute(k, '');
      else if (v !== false && v != null) n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function svg(nombre) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'pjs-ic'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false'); s.setAttribute('fill', nombre === 'act' ? 'currentColor' : 'none');
    s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2.3');
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    ico[nombre].forEach(function (d) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.appendChild(p); });
    return s;
  }
  function enlace(href, texto, extra) {
    var a = el('a', Object.assign({ href: href }, extra || {}));
    a.textContent = texto;
    return a;
  }

  var sesion = false;
  try { sesion = !!sessionStorage.getItem('pj27-sesion'); } catch (e) { /* sin almacenamiento */ }

  /* Menú principal */
  var items = [['inicio', '/', 'Inicio', 'inicio'], ['act', '/#/actividades', 'Actividades', 'actividades'], ['juegos', '/#/juegos', 'Juegos', 'juegos'], ['code', '/code', 'Code', 'code'], ['centros', '/edu', 'Centros', 'centros']];
  var nav = el('nav', { class: 'pjs-nav', 'aria-label': 'Menú principal' }, items.map(function (i) {
    var a = el('a', { href: i[1], 'aria-current': activo === i[3] ? 'page' : false });
    a.appendChild(svg(i[0])); a.appendChild(el('span', { text: i[2] }));
    return a;
  }));

  /* Zona derecha */
  var der = el('div', { class: 'pjs-der' });
  if (activo === 'centros') {
    der.appendChild(enlace('/edu/alta', 'Acceso centros', { class: 'pjs-pill blanca', id: 'pjs-acceso', hidden: sesion }));
    der.appendChild(el('button', { class: 'pjs-pill blanca', id: 'cerrar', type: 'button', 'data-pjs-salir': true, hidden: !sesion, text: 'Salir' }));
  } else if (activo === 'code') {
    der.appendChild(enlace('/code#tengo-codigo', 'Tengo un código', { class: 'pjs-pill blanca' }));
  }

  var logo = el('a', { class: 'pjs-logo', href: '/', 'aria-label': 'Placeta Junior, inicio' }, [
    el('img', { src: '/img/PJ-BLANCO-LOGO.png', alt: 'Placeta Junior', width: '88', height: '38' })]);
  var cab = el('header', { class: 'pjs-top' }, [el('div', { class: 'pjs-wrap pjs-bar' }, [logo, nav, der])]);

  /* Subnavegación del espacio de centros */
  if (activo === 'centros' && b.getAttribute('data-sub') !== 'no') {
    var act = b.getAttribute('data-sub') || '';
    var subs = [
      ['inicio', '/edu', 'Resumen', {}], ['centros', '/edu/centros', 'Mis centros', { 'data-requiere-sesion': true }],
      ['retos', '/edu/centros/retos', 'Retos Code', {}], ['studio', '/edu/studio', 'Studio', {}],
      ['candela', '/edu/code', 'Misiones de Candela', {}], ['alta', '/edu/alta', 'Alta de centro', { 'data-nav-register': true }],
      ['otro', '/edu/alta?tipo=centro', '＋ Otro centro', { 'data-nav-add-center': true, hidden: true, 'aria-label': 'Añadir otro centro', title: 'Añadir otro centro' }]
    ];
    cab.appendChild(el('nav', { class: 'pjs-subnav', 'aria-label': 'Espacio de centros' }, [
      el('div', { class: 'pjs-wrap' }, subs.map(function (i) {
        return enlace(i[1], i[2], Object.assign({ 'aria-current': act === i[0] ? 'page' : false }, i[3]));
      }))]));
  }

  b.insertBefore(el('a', { class: 'pjs-skip', href: '#principal', text: 'Saltar al contenido' }), b.firstChild);
  b.insertBefore(cab, b.children[1] || null);

  function montarPie() {
    if (document.querySelector('.pjs-pie')) return;
    var links = [['/#/actividades', 'Actividades'], ['/#/juegos', 'Juegos'], ['/code', 'Code'], ['/edu', 'Centros'], ['/#/familias', 'Familias']];
    var legal = el('p', {}, [document.createTextNode('© 2026 Placeta Junior · Grupo de La Placeta · '),
      enlace('/privacidad.html', 'Privacidad'), document.createTextNode(' · '), enlace('/aviso-legal.html', 'Aviso legal'), document.createTextNode(' · '), enlace('/cookies.html', 'Cookies')]);
    b.appendChild(el('footer', { class: 'pjs-pie' }, [el('div', { class: 'pjs-wrap' }, [
      el('img', { src: '/img/PJ-BLANCO-LOGO.png', alt: 'Placeta Junior', width: '126', height: '54' }),
      el('nav', { 'aria-label': 'Pie' }, links.map(function (l) { return enlace(l[0], l[1]); })), legal])]));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarPie); else montarPie();

  document.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('[data-pjs-salir]');
    if (!s) return;
    try { sessionStorage.removeItem('pj27-sesion'); } catch (x) { /* nada */ }
    location.href = '/edu/alta';
  });
})();
