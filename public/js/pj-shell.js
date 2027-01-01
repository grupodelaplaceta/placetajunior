/* Placeta Junior · Cabecera y pie únicos para Code, Centros, Studio y administración.
   Un solo lugar para el menú: así ninguna página se ve "de otra web".
   Se construye con el DOM (sin innerHTML ni insertAdjacentHTML: DEVAI Art. 12).
   Uso: <body class="pjs" data-activo="code"> + <script src="/js/pj-shell.js"></script> justo al abrir body. */
(function () {
  'use strict';
  var b = document.body;
  /* Abierta dentro de la web principal (así la música no se corta): los enlaces se los pide a ella */
  var marco = null;
  try { if (window.frameElement && window.frameElement.id === 'pj-marco') marco = window.parent.PJMarco || null; } catch (e) { /* otra procedencia */ }
  if (marco) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target || a.hasAttribute('download') || a.getAttribute('href').charAt(0) === '#') return;
      var p = a.pathname;
      if (a.origin === location.origin && /^\/($|(actividades|juegos|familias|biblioteca|code|edu)\/?$|(actividad|juego|biblioteca)\/)/.test(p)) {
        if (p === location.pathname) return;
        e.preventDefault(); marco.ir(p + a.hash);
      } else if (!(a.origin === location.origin && p.indexOf('/code/') === 0)) { a.target = '_top'; }
    });
  }
  var activo = b.getAttribute('data-activo') || '';
  b.classList.add('pjs-con-menu');
  var NS = 'http://www.w3.org/2000/svg';
  var ico = {
    inicio: ['M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z'],
    act: ['M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5z'],
    juegos: ['M6 7h12a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-3a3 3 0 0 1 3-3z', 'M8 10.5v4M6 12.5h4M16 11.5h.01M18 13.5h.01'],
    code: ['M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14'],
    centros: ['M12 5a3.2 3.2 0 1 1 0 6.4A3.2 3.2 0 0 1 12 5z', 'M3.5 19a5.5 5.5 0 0 1 11 0M16 5.2a3 3 0 0 1 0 5.6M18 14a5 5 0 0 1 3 5']
  };

  /* ── Idioma: se elige una vez y se recuerda en todo el sitio (inicio, Code y Centros) ── */
  var IDIOMAS = [['es', 'Español'], ['ca', 'Català'], ['eu', 'Euskara'], ['en', 'English']];
  var IDX = { ca: 0, eu: 1, en: 2 };
  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function idiomaGuardado() {
    var q = new URLSearchParams(location.search).get('lang'), a = leer('junior_acc_web') || {}, p = leer('pj2') || {};
    var v = String(q || a.idioma || p.l || 'es').toLowerCase(); if (v === 'val') v = 'ca';
    return IDX[v] === undefined ? 'es' : v;
  }
  function recordarIdioma(v) {
    try {
      var a = leer('junior_acc_web') || {}; a.idioma = v; localStorage.setItem('junior_acc_web', JSON.stringify(a));
      var p = leer('pj2'); if (p) { p.l = v; localStorage.setItem('pj2', JSON.stringify(p)); }
    } catch (e) { /* sin almacenamiento */ }
  }
  var idioma = idiomaGuardado();
  if (new URLSearchParams(location.search).get('lang')) recordarIdioma(idioma);
  document.documentElement.lang = idioma;
  var T = {
    'Inicio': ['Inici', 'Hasiera', 'Home'], 'Actividades': ['Activitats', 'Jarduerak', 'Activities'], 'Juegos': ['Jocs', 'Jolasak', 'Games'], 'Centros': ['Centres', 'Ikastetxeak', 'Schools'], 'Familias': ['Famílies', 'Familiak', 'Families'],
    'Entrar como centro': ['Entrar com a centre', 'Sartu ikastetxe gisa', 'Sign in as school'], 'Salir': ['Surt', 'Irten', 'Sign out'], 'Sonido': ['So', 'Soinua', 'Sound'], 'Tengo un código': ['Tinc un codi', 'Kode bat daukat', 'I have a code'],
    'Resumen': ['Resum', 'Laburpena', 'Overview'], 'Mis centros': ['Els meus centres', 'Nire ikastetxeak', 'My schools'], 'Retos Code': ['Reptes Code', 'Code erronkak', 'Code challenges'], 'Misiones de Candela': ['Missions de Candela', 'Candelaren misioak', 'Candela missions'], 'Alta de centro': ['Alta de centre', 'Ikastetxea eman alta', 'Register a school'],
    'Privacidad': ['Privacitat', 'Pribatutasuna', 'Privacy'], 'Calidad y seguridad': ['Qualitat i seguretat', 'Kalitatea eta segurtasuna', 'Quality and safety'], 'Términos': ['Termes', 'Baldintzak', 'Terms'], 'Aviso legal': ['Avís legal', 'Lege-oharra', 'Legal notice'], 'Idioma': ['Idioma', 'Hizkuntza', 'Language'], 'Saltar al contenido': ['Salta al contingut', 'Joan edukira', 'Skip to content'],
    'Retos': ['Reptes', 'Erronkak', 'Challenges'], 'Bloques': ['Blocs', 'Blokeak', 'Blocks'], 'Vista': ['Vista', 'Ikuspegia', 'Preview'], 'Proyectos': ['Projectes', 'Proiektuak', 'Projects'], 'Requisitos': ['Requisits', 'Baldintzak', 'Goals'],
    'Tus bloques': ['Els teus blocs', 'Zure blokeak', 'Your blocks'], 'Tu página': ['La teva pàgina', 'Zure orria', 'Your page'], 'Ideas que usas': ['Idees que uses', 'Erabiltzen dituzun ideiak', 'Ideas you use'],
    'Ver paso a paso': ['Veure pas a pas', 'Urratsez urrats ikusi', 'Step through'], 'Parar': ['Para', 'Gelditu', 'Stop'], 'Deshacer': ['Desfés', 'Desegin', 'Undo'], 'Rehacer': ['Refés', 'Berregin', 'Redo'], 'Sonido: sí': ['So: sí', 'Soinua: bai', 'Sound: on'], 'Sonido: no': ['So: no', 'Soinua: ez', 'Sound: off'],
    'Empezar de nuevo': ['Comença de nou', 'Berriro hasi', 'Start over'], 'Terminar el reto': ['Acaba el repte', 'Amaitu erronka', 'Finish'], '¡Terminar el reto!': ['Acaba el repte!', 'Amaitu erronka!', 'Finish!'], 'Añadir aquí': ['Afegeix aquí', 'Gehitu hemen', 'Add here'], 'Añadiendo aquí': ['Afegint aquí', 'Hemen gehitzen', 'Adding here'],
    'Eventos': ['Esdeveniments', 'Gertaerak', 'Events'], 'Texto': ['Text', 'Testua', 'Text'], 'Imágenes y enlaces': ['Imatges i enllaços', 'Irudiak eta estekak', 'Images and links'], 'Estructura': ['Estructura', 'Egitura', 'Layout'], 'Estilo': ['Estil', 'Estiloa', 'Style'], 'Acciones': ['Accions', 'Ekintzak', 'Actions'], 'Variables y datos': ['Variables i dades', 'Aldagaiak eta datuak', 'Data'], 'Control': ['Control', 'Kontrola', 'Control']
  };
  function tr(s) { var f = T[s]; return idioma === 'es' || !f ? s : f[IDX[idioma]]; }
  function traducir(raiz) {
    (raiz || document).querySelectorAll('[data-t-es], #rt-tabs .pjs-tab, #rt-app h2, #rt-entregar, #rt-reiniciar').forEach(function (n) {
      var es = n.getAttribute('data-t-es') || n.textContent.trim();
      if (T[es]) { n.setAttribute('data-t-es', es); n.textContent = tr(es); }
    });
  }
  /* Aparición suave de tarjetas al entrar en pantalla (nunca si se pide menos movimiento) */
  function animar() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e, i) { if (!e.isIntersecting) return; var n = e.target; io.unobserve(n); n.style.animationDelay = Math.min(i, 6) * 60 + 'ms'; n.classList.remove('pj-ver'); n.classList.add('pj-visto'); n.addEventListener('animationend', function () { n.classList.remove('pj-visto'); }, { once: true }); }); });
    document.querySelectorAll('.pjs-main .pjs-card, .pjs-main .reto-card, .dashboard-kpi').forEach(function (n) { if (!n.closest('#rt-app') && n.getBoundingClientRect().top > innerHeight * .6) { n.classList.add('pj-ver'); io.observe(n); } });
  }
  window.addEventListener('load', animar);

  window.PJIdioma = { actual: idioma, t: tr, traducir: traducir, cambiar: function (v) { recordarIdioma(v); var u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u); } };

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
    if (window.PJIco) { var x = PJIco.el(nombre, 'pjs-ic'); return x; }
    ico[nombre].forEach(function (d) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.appendChild(p); });
    return s;
  }
  function enlace(href, texto, extra) {
    var a = el('a', Object.assign({ href: href }, extra || {}));
    a.textContent = tr(texto);
    return a;
  }

  var sesion = false;
  try { sesion = !!sessionStorage.getItem('pj27-sesion'); } catch (e) { /* sin almacenamiento */ }

  /* Menú principal */
  var items = [['inicio', '/', 'Inicio', 'inicio'], ['act', '/actividades', 'Actividades', 'actividades'], ['juegos', '/juegos', 'Juegos', 'juegos'], ['code', '/code', 'Code', 'code'], ['centros', '/edu', 'Centros', 'centros']];
  var nav = el('nav', { class: 'pjs-nav', 'aria-label': 'Menú principal' }, items.map(function (i) {
    var a = el('a', { href: i[1], 'aria-current': activo === i[3] ? 'page' : false });
    a.appendChild(svg(i[0])); a.appendChild(el('span', { text: tr(i[2]) }));
    return a;
  }));

  /* Zona derecha */
  var der = el('div', { class: 'pjs-der' });
  if (activo === 'centros') {
    der.appendChild(enlace('/edu/acceso', 'Entrar como centro', { class: 'pjs-pill blanca', id: 'pjs-acceso', hidden: sesion }));
    der.appendChild(el('button', { class: 'pjs-pill blanca', id: 'cerrar', type: 'button', 'data-pjs-salir': true, hidden: !sesion, text: tr('Salir') }));
  } else if (activo === 'code') {
    var cod = enlace('/code#tengo-codigo', 'Tengo un código', { class: 'pjs-pill blanca' });
    if (window.PJIco) cod.insertBefore(PJIco.el('llave'), cod.firstChild);
    der.appendChild(cod);
  }
  /* Música y sonido como en la portada (también en Centros: la canción no se corta al cambiar de sección) */
  // En los retos de Code la música la lleva /code/musica.js (su propio botón): aquí no se carga otra
  if (!/^\/code\/retos?\//.test(location.pathname) && !document.querySelector('script[src*="/code/musica.js"]')) {
    var leerAcc = function () { return leer('junior_acc_web') || {}; };
    var sonBtn = el('button', { type: 'button', class: 'pjs-son', 'aria-label': tr('Sonido'), title: tr('Sonido') });
    var musicaOn = function () { var m = null; try { m = localStorage.getItem('pj-musica'); } catch (e) { /* ok */ } return leerAcc().sonido !== false && m !== 'no' && m !== '0'; };
    var pintarSon = function () { var on = musicaOn(); sonBtn.setAttribute('aria-pressed', String(on)); sonBtn.replaceChildren(window.PJIco ? PJIco.el(on ? 'sonido' : 'silencio') : document.createTextNode(on ? '♪' : '×')); };
    sonBtn.addEventListener('click', function (ev) {
      ev.stopPropagation(); var a = leerAcc(); a.sonido = !musicaOn(); try { if (a.sonido) localStorage.removeItem('pj-musica'); localStorage.setItem('junior_acc_web', JSON.stringify(a)); var p = leer('pj2'); if (p) { p.s = a.sonido ? 1 : 0; localStorage.setItem('pj2', JSON.stringify(p)); } } catch (e) { /* ok */ }
      pintarSon(); if (window.PJMusic) { PJMusic.setSonido(a.sonido); if (a.sonido) PJMusic.menu(); }
    });
    pintarSon(); der.appendChild(sonBtn);
    if (!window.PJMusic) { var sm = document.createElement('script'); sm.src = '/js/music.js?v=11'; sm.onload = function () { if (leerAcc().sonido === false) PJMusic.setSonido(false); }; document.head.appendChild(sm); }
  }

  /* Idioma con banderas: los niños las reconocen antes que los nombres */
  var bandera = function (c) { return el('img', { src: '/img/flags/' + c + '.svg', alt: '', width: '28', height: '20' }); };
  var lista = el('div', { class: 'pjs-idiomas-lista', role: 'menu', hidden: true }, IDIOMAS.map(function (i) {
    var op = el('button', { type: 'button', role: 'menuitemradio', 'aria-checked': String(i[0] === idioma), 'aria-label': i[1], title: i[1] }, [bandera(i[0])]);
    op.addEventListener('click', function () { window.PJIdioma.cambiar(i[0]); });
    return op;
  }));
  var boton = el('button', { type: 'button', class: 'pjs-idioma', 'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-label': tr('Idioma'), title: tr('Idioma') }, [bandera(idioma)]);
  boton.addEventListener('click', function (e) { e.stopPropagation(); lista.hidden = !lista.hidden; boton.setAttribute('aria-expanded', String(!lista.hidden)); });
  document.addEventListener('click', function () { lista.hidden = true; boton.setAttribute('aria-expanded', 'false'); });
  der.appendChild(el('div', { class: 'pjs-idiomas' }, [boton, lista]));

  var logo = el('a', { class: 'pjs-logo', href: '/', 'aria-label': 'Placeta Junior, inicio' }, [
    el('img', { src: '/img/PJ-BLANCO-LOGO.png', alt: 'Placeta Junior', width: '88', height: '38' })]);
  var cab = el('header', { class: 'pjs-top' }, [el('div', { class: 'pjs-wrap pjs-bar' }, [logo, nav, der])]);

  /* Subnavegación del espacio de centros */
  if (activo === 'centros' && b.getAttribute('data-sub') !== 'no') {
    var act = b.getAttribute('data-sub') || '';
    var SUBICO = { inicio: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', centros: 'M3 21V9l9-5 9 5v12zM10 21v-6h4v6', retos: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
      studio: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', devai: 'M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', candela: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6-4.5-4.2 6.1-.8z', alta: 'M12 5v14M5 12h14', otro: 'M12 5v14M5 12h14' };
    var subs = [
      ['inicio', '/edu', 'Resumen', {}], ['centros', '/edu/centros', 'Mis centros', { 'data-requiere-sesion': true }],
      ['retos', '/edu/centros/retos', 'Retos Code', {}], ['studio', '/edu/studio', 'Studio', {}], ['devai', '/devai', 'DEVAI', {}],
      ['candela', '/edu/code', 'Misiones de Candela', {}], ['alta', '/edu/alta', 'Alta de centro', { 'data-nav-register': true }],
      ['otro', '/edu/alta?tipo=centro', 'Otro centro', { 'data-nav-add-center': true, hidden: true, 'aria-label': 'Añadir otro centro', title: 'Añadir otro centro' }]
    ];
    cab.appendChild(el('nav', { class: 'pjs-subnav', 'aria-label': 'Espacio de centros' }, [
      el('div', { class: 'pjs-wrap' }, subs.map(function (i) {
        var a = enlace(i[1], i[2], Object.assign({ 'aria-current': act === i[0] ? 'page' : false }, i[3]));
        var s;
        if (window.PJIco) s = PJIco.el(i[0]);
        else { s = document.createElementNS(NS, 'svg'); var p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', SUBICO[i[0]]); s.appendChild(p); }
        a.insertBefore(s, a.firstChild);
        return a;
      }))]));
  }

  b.insertBefore(el('a', { class: 'pjs-skip', href: '#principal', text: tr('Saltar al contenido') }), b.firstChild);
  b.insertBefore(cab, b.children[1] || null);

  function montarPie() {
    if (document.querySelector('.pjs-pie')) return;
    var links = [['/actividades', 'Actividades'], ['/juegos', 'Juegos'], ['/code', 'Code'], ['/edu', 'Centros'], ['/familias', 'Familias']];
    var legal = el('p', {}, [document.createTextNode('© 2027 Placeta Junior · Grupo de La Placeta · '),
      enlace('/calidad', 'Calidad y seguridad'), document.createTextNode(' · '), enlace('/privacidad.html', 'Privacidad'), document.createTextNode(' · '), enlace('/aviso-legal.html', 'Aviso legal'), document.createTextNode(' · '), enlace('/terminos.html', 'Términos'), document.createTextNode(' · '), enlace('/cookies.html', 'Cookies'), document.createTextNode(' · '), el('a', { href: 'mailto:junior@laplaceta.org', text: 'junior@laplaceta.org' })]);
    b.appendChild(el('footer', { class: 'pjs-pie' }, [el('div', { class: 'pjs-wrap' }, [
      el('img', { src: '/img/PJ-BLANCO-LOGO.png', alt: 'Placeta Junior', width: '126', height: '54' }),
      el('nav', { 'aria-label': 'Pie' }, links.map(function (l) { return enlace(l[0], l[1]); })), legal])]));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarPie); else montarPie();

  document.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('[data-pjs-salir]');
    if (!s) return;
    try { sessionStorage.removeItem('pj27-sesion'); } catch (x) { /* nada */ }
    window.top.location.href = '/edu/acceso';
  });
})();
