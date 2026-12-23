/* Placeta Junior Code · portada: todas las actividades de Code (oficiales de Placeta Junior y publicadas) en tarjetas */
(function () {
  'use strict';
  var API = window.PJ_API_BASE || (location.hostname === 'junior.laplaceta.org' ? '/api/junior' : 'https://rsp.laplaceta.org/api/junior');
  var $ = function (s) { return document.querySelector(s); };
  var LOGROS = {}; try { LOGROS = JSON.parse(localStorage.getItem('pj-code-logros') || '{}') || {}; } catch (e) { LOGROS = {}; }
  var ico = function (n) { return window.PJIco ? PJIco.svg(n) : ''; };
  var filtro = 'todo', origen = 'todas', todas = [];
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function esCode(x) { var c = x && x.contenido ? x.contenido : {}; return x.tipo === 'code_blocks' || c.tipo === 'code_blocks' || (c.bloques || []).some(function (b) { return b && b.tipo === 'code_blocks'; }); }
  function etapa(a) { return window.PJCodeMini ? PJCodeMini.etapaDe(a) : 'Primaria'; }
  function dePJ(a) { return /^pj[cw]-/.test(String(a.id)) || a.tipo_titular === 'interno' || /placeta junior/i.test(a.nombre_entidad || ''); }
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
  // Dos secciones (Primaria y Secundaria); «Primaria y ESO» aparece en las dos
  function pintar() {
    var vis = todas.filter(function (a) { return (filtro === 'todo' || (filtro === 'web') === !!a._web) && (origen === 'todas' || (origen === 'pj') === dePJ(a)); });
    var hay = 0;
    document.querySelectorAll('.pjc2-etapa').forEach(function (sec) {
      var ul = sec.querySelector('ul'); ul.innerHTML = '';
      vis.filter(function (a) { var e = etapa(a); return e === sec.dataset.etapa || e === 'Primaria y ESO'; }).forEach(function (a) { ul.appendChild(tarjeta(a)); });
      sec.hidden = !ul.children.length; hay += ul.children.length;
    });
    $('#pjc2-vacio').hidden = !!hay;
  }
  document.querySelectorAll('.pjc2-f').forEach(function (b) {
    b.addEventListener('click', function () {
      filtro = b.dataset.f; document.querySelectorAll('.pjc2-f').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      pintar();
    });
  });
  $('#pjc2-origen').addEventListener('change', function (e) { origen = e.target.value; pintar(); });
  // Progreso de los retos web (solo en este navegador)
  var superados = Object.keys(LOGROS).filter(function (k) { return LOGROS[k].superado; }).length;
  if (superados) { var p = $('#retos-sub'); p.hidden = false; p.textContent = 'Has superado ' + superados + (superados === 1 ? ' reto' : ' retos') + '.'; }
  var proy = []; try { proy = JSON.parse(localStorage.getItem('pj-code-proyectos') || '[]') || []; } catch (e) { proy = []; }
  if (proy.length) { $('#pjc2-proy').hidden = false; proy.slice(0, 6).forEach(function (q) { var li = el('li'); var a = el('a', '', q.nombre || 'Proyecto'); a.href = '/code/taller'; li.appendChild(a); $('#mis-proyectos').appendChild(li); }); }
  $('#form-codigo').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#codigo').value.trim().toUpperCase().replace(/\s+/g, '');
    var m = /^[A-Z0-9][A-Z0-9-]{2,23}$/.test(v);
    $('#codigo-error').hidden = m;
    if (m) location.href = '/code/retos/' + encodeURIComponent(v);
  });
  // Actividades: oficiales de Placeta Junior primero, después las publicadas por centros y docentes
  todas = window.PJCodeOficiales ? PJCodeOficiales.todas() : [];
  pintar();
  fetch(API + '/actividades?solo_publicas=1', { cache: 'no-store', headers: { Accept: 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) {
      var ids = {}; todas.forEach(function (a) { ids[a.id] = 1; });
      var mas = ((d && d.actividades) || []).filter(function (x) { return esCode(x) && !ids[x.id]; });
      if (mas.length) { todas = todas.concat(mas); pintar(); }
    })
    .catch(function () { /* sin servidor: se muestran las oficiales */ });
})();
