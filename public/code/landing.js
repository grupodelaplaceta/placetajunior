/* Placeta Junior Code · portada: el camino de Candela con un único botón para seguir; lo de Secundaria y lo publicado por centros, plegado */
(function () {
  'use strict';
  var API = window.PJ_API_BASE || (location.hostname === 'junior.laplaceta.org' ? '/api/junior' : 'https://rsp.laplaceta.org/api/junior');
  var $ = function (s) { return document.querySelector(s); };
  var LOGROS = {}; try { LOGROS = JSON.parse(localStorage.getItem('pj-code-logros') || '{}') || {}; } catch (e) { LOGROS = {}; }
  var ico = function (n) { return window.PJIco ? PJIco.svg(n) : ''; };
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function esCode(x) { var c = x && x.contenido ? x.contenido : {}; return x.tipo === 'code_blocks' || c.tipo === 'code_blocks' || (c.bloques || []).some(function (b) { return b && b.tipo === 'code_blocks'; }); }
  function etapa(a) { return window.PJCodeMini ? PJCodeMini.etapaDe(a) : 'Primaria'; }
  function tarjeta(a) {
    var web = !!a._web, hecho = web && LOGROS[a._web.codigo] && LOGROS[a._web.codigo].superado;
    var li = el('li', 'pjc2-card' + (hecho ? ' hecho' : ''));
    var link = el('a', 'pjc2-link'); link.href = web ? a.url : '/actividad/' + encodeURIComponent(a.id);
    var img = el('div', 'pjc2-img'); var i = el('img'); i.alt = ''; i.loading = 'lazy'; img.appendChild(i);
    var por = a.portada_url || a.portadaUrl || a.miniatura_url || a.miniaturaUrl;
    if (por) i.src = por; else if (window.PJCodeMini) PJCodeMini.generar(a).then(function (u) { if (u) i.src = u; });
    if (hecho) { var ok = el('span', 'pjc2-ok'); ok.innerHTML = ico('check_circle') + 'Superado'; img.appendChild(ok); }
    link.appendChild(img);
    var cuerpo = el('div', 'pjc2-cuerpo');
    cuerpo.appendChild(el('h3', '', a.titulo));
    var meta = el('div', 'pjc2-meta');
    meta.appendChild(el('span', 'pjc2-tipo ' + (web ? 'web' : 'candela'), web ? 'Crea webs' : 'Candela'));
    meta.appendChild(el('span', 'pjc2-edad', etapa(a) + ' · ' + (a.edad_recomendada || '') + ' años'));
    cuerpo.appendChild(meta);
    var b = el('span', 'pjc2-jugar'); b.innerHTML = ico('play') + (hecho ? 'Repetir' : 'Jugar'); cuerpo.appendChild(b);
    link.appendChild(cuerpo); li.appendChild(link);
    return li;
  }
  var C = window.PJCamino;
  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } }
  var idi = String(document.documentElement.lang || leer('junior_acc_web').idioma || 'es').slice(0, 2), LI = Math.max(0, ['es', 'ca', 'eu', 'en'].indexOf(idi));
  var TX = {
    empieza: ['¡Empezar!', 'Comença!', 'Hasi!', 'Start!'], sigue: ['¡Seguir!', 'Continua!', 'Jarraitu!', 'Keep going!'], repite: ['Volver a jugar', 'Torna a jugar', 'Berriro jokatu', 'Play again'],
    hola: ['¡Hola! Soy Candela. ¿Me ayudas a llegar a la estrella?', 'Hola! Soc la Candela. M’ajudes a arribar a l’estrella?', 'Kaixo! Candela naiz. Izarrera iristen lagunduko didazu?', 'Hi! I’m Candela. Will you help me reach the star?'],
    toca: ['Ahora toca:', 'Ara toca:', 'Orain:', 'Now:'], fin: ['¡Has hecho todo el camino!', 'Has fet tot el camí!', 'Bide osoa egin duzu!', 'You finished the whole path!'],
    anos: ['años', 'anys', 'urte', 'years'], crear: ['Crea lo que quieras', 'Crea el que vulguis', 'Sortu nahi duzuna', 'Create anything'],
    mayores: ['Para Secundaria (ESO)', 'Per a Secundària (ESO)', 'Bigarren Hezkuntzarako (DBH)', 'For secondary school'], taller: ['Taller con todos los bloques', 'Taller amb tots els blocs', 'Bloke guztien tailerra', 'Workshop with every block'],
    comunidad: ['Hechas por centros y docentes', 'Fetes per centres i docents', 'Ikastetxe eta irakasleek eginak', 'Made by schools and teachers'], codigo: ['¿Tu profe te ha dado un código?', 'El teu profe t’ha donat un codi?', 'Irakasleak kode bat eman dizu?', 'Did your teacher give you a code?'],
    abrir: ['Abrir', 'Obre', 'Ireki', 'Open'], mal: ['Revisa el código. Por ejemplo: WEB-001.', 'Revisa el codi. Per exemple: WEB-001.', 'Berrikusi kodea. Adibidez: WEB-001.', 'Check the code. For example: WEB-001.'], proyectos: ['Mis proyectos', 'Els meus projectes', 'Nire proiektuak', 'My projects'],
    hecho: ['hecho', 'fet', 'eginda', 'done']
  };
  var t = function (g) { return g[LI]; }, hecho = function (n) { return !!(LOGROS[n.id] && LOGROS[n.id].superado); };
  var niveles = C.NIVELES.filter(function (n) { return !n.libre; }), ahora = niveles.filter(function (n) { return !hecho(n); })[0], alguno = niveles.some(hecho);
  $('#cp-candela').innerHTML = window.PJCandela.retrato('cp-cara');
  $('#cp-frase').textContent = ahora ? (alguno ? t(TX.toca) + ' ' + t(ahora.nombre) : t(TX.hola)) : t(TX.fin);
  $('#cp-seguir').textContent = t(ahora ? (alguno ? TX.sigue : TX.empieza) : TX.repite); $('#cp-seguir').href = C.url(ahora || niveles[0]);
  C.MUNDOS.forEach(function (m, k) {
    var sec = el('section', 'cp-mundo'), cab = el('div', 'cp-cab'), lista = el('ol', 'cp-niveles'); sec.style.setProperty('--mundo', m.color);
    cab.appendChild(el('b', 'cp-num', String(k + 1))); cab.appendChild(el('h2', '', t(m.nombre))); cab.appendChild(el('span', 'cp-edad', m.edad + '+')); cab.lastChild.setAttribute('aria-label', m.edad + ' ' + t(TX.anos)); sec.appendChild(cab);
    C.deMundo(m.id).filter(function (n) { return !n.libre; }).forEach(function (n, i) {
      var li = el('li', (hecho(n) ? 'hecho' : '') + (n === ahora ? ' ahora' : '')), a = el('a'); a.href = C.url(n);
      var cara = el('span', 'cp-portada'), im = el('img'); im.src = C.portada(n); im.alt = ''; im.loading = 'lazy'; im.width = 480; im.height = 270; cara.appendChild(im);
      var bola = el('span', 'cp-bola'); if (hecho(n)) bola.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.7L12 17.4l-6 3.4 1.4-6.7-5-4.6 6.7-.8z" fill="currentColor"/></svg>'; else bola.textContent = i + 1;
      a.appendChild(cara); var nom = el('span', 'cp-nom'); nom.appendChild(bola); nom.appendChild(el('b', '', t(n.nombre))); a.appendChild(nom); if (hecho(n)) a.setAttribute('aria-label', t(n.nombre) + ' (' + t(TX.hecho) + ')'); if (n === ahora) a.setAttribute('aria-current', 'step');
      li.appendChild(a); lista.appendChild(li);
    });
    sec.appendChild(lista); $('#retos').appendChild(sec);
  });
  var libre = C.get('crear'), fc = el('img'); fc.src = C.portada(libre); fc.alt = ''; fc.width = 480; fc.height = 270; $('#cp-crear').appendChild(fc); $('#cp-crear').appendChild(el('b', '', t(TX.crear))); $('#cp-taller').textContent = t(TX.taller); $('#cp-mayores summary').textContent = t(TX.mayores); $('#cp-comunidad summary').textContent = t(TX.comunidad);
  $('#cp-codigo-t').textContent = t(TX.codigo); $('#cp-abrir').textContent = t(TX.abrir); $('#codigo-error').textContent = t(TX.mal); $('#cp-proy-t').textContent = t(TX.proyectos);

  // Secundaria: las tarjetas (y sus miniaturas) se crean al abrir el apartado
  var oficiales = PJCodeOficiales.todas();
  $('#cp-mayores').addEventListener('toggle', function () { var ul = $('#cp-eso'); if (this.open && !ul.children.length) oficiales.filter(function (a) { return a.id === 'pjc-candela-4' || (a._web && a._web.etapa === 'pro'); }).forEach(function (a) { ul.appendChild(tarjeta(a)); }); });
  var proy = []; try { proy = JSON.parse(localStorage.getItem('pj-code-proyectos') || '[]') || []; } catch (e) { proy = []; }
  if (proy.length) { $('#pjc2-proy').hidden = false; proy.slice(0, 6).forEach(function (q) { var li = el('li'); var a = el('a', '', q.nombre || 'Proyecto'); a.href = '/code/taller'; li.appendChild(a); $('#mis-proyectos').appendChild(li); }); }
  $('#form-codigo').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#codigo').value.trim().toUpperCase().replace(/\s+/g, '');
    var m = /^[A-Z0-9][A-Z0-9-]{2,23}$/.test(v);
    $('#codigo-error').hidden = m;
    if (m) location.href = '/code/retos/' + encodeURIComponent(v);
  });
  // Publicadas por centros y docentes
  fetch(API + '/actividades?solo_publicas=1', { cache: 'no-store', headers: { Accept: 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) {
      var ids = {}; oficiales.forEach(function (a) { ids[a.id] = 1; });
      var mas = ((d && d.actividades) || []).filter(function (x) { return esCode(x) && !ids[x.id]; });
      if (!mas.length) return;
      $('#cp-comunidad').hidden = false; mas.forEach(function (a) { $('#cp-otros').appendChild(tarjeta(a)); });
    })
    .catch(function () { /* sin servidor: se muestra el camino */ });
})();
