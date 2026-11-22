/* Placeta Junior Code · portada pública: retos oficiales (sin servidor) + misiones de Candela (API) */
(function () {
  'use strict';
  var API = window.PJ_API_BASE || (location.hostname === 'junior.laplaceta.org' ? '/api/junior' : 'https://rsp.laplaceta.org/api/junior');
  var $ = function (s) { return document.querySelector(s); };
  var LOGROS = {}; try { LOGROS = JSON.parse(localStorage.getItem('pj-code-logros') || '{}') || {}; } catch (e) { LOGROS = {}; }
  var MOD = { guiado: 'Guiado', obligatorio: 'Obligatorio', libre: 'Libre con objetivos', proyecto: 'Proyecto', evaluacion: 'Evaluación' };
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function tarjetaReto(r) {
    var li = el('li', 'pjs-card pjc-reto');
    var chips = el('div', 'pjs-fila');
    chips.appendChild(el('span', 'pjs-chip ' + r.etapa, r.codigo));
    chips.appendChild(el('span', 'pjs-chip', MOD[r.modalidad] || r.modalidad));
    var hecho = LOGROS[r.codigo] && LOGROS[r.codigo].superado;
    if (hecho) { chips.appendChild(el('span', 'pjs-chip ok', '✓ Superado')); li.classList.add('pjc-hecho'); }
    li.appendChild(chips);
    li.appendChild(el('h4', '', r.nombre));
    li.appendChild(el('p', '', r.objetivo));
    var a = el('a', 'pjs-btn or pe', hecho ? 'Repetir' : 'Empezar'); a.href = '/code/retos/' + encodeURIComponent(r.codigo);
    var d = el('div', 'pjs-acciones'); d.appendChild(a); li.appendChild(d);
    return li;
  }
  var superados = Object.keys(LOGROS).filter(function (k) { return LOGROS[k].superado; }).length;
  if (superados) $('#retos-sub').textContent = 'Has superado ' + superados + ' de ' + window.PJRetosBase.BASE.length + ' retos. Tu progreso se guarda solo en este navegador.';
  var proy = []; try { proy = JSON.parse(localStorage.getItem('pj-code-proyectos') || '[]') || []; } catch (e) { proy = []; }
  proy.slice(0, 6).forEach(function (p) { var li = el('li'); var a = el('a', '', p.nombre || 'Proyecto'); a.href = '/code/taller'; li.appendChild(a); $('#mis-proyectos').appendChild(li); });
  window.PJRetosBase.BASE.forEach(function (r) { $('#lista-' + r.etapa).appendChild(tarjetaReto(r)); });

  $('#form-codigo').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#codigo').value.trim().toUpperCase().replace(/\s+/g, '');
    var m = /^[A-Z0-9][A-Z0-9-]{2,23}$/.test(v);
    $('#codigo-error').hidden = m;
    if (m) location.href = '/code/retos/' + encodeURIComponent(v);
  });

  /* Misiones de Candela (tablero) */
  var estado = $('#misiones-estado'), lista = $('#misiones-lista');
  function esCode(x) { var c = x && x.contenido ? x.contenido : {}; return x.tipo === 'code_blocks' || c.tipo === 'code_blocks'; }
  fetch(API + '/actividades?solo_publicas=1', { cache: 'no-store', headers: { Accept: 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) {
      var m = ((d && d.actividades) || []).filter(esCode);
      if (!m.length) { estado.textContent = 'Todavía no hay misiones de Candela publicadas.'; return; }
      estado.hidden = true;
      m.forEach(function (x) {
        var li = el('li', 'pjs-card pjc-reto');
        li.appendChild(el('h4', '', x.titulo || (x.contenido && x.contenido.titulo) || 'Misión'));
        var a = el('a', 'pjs-btn mo pe', 'Jugar'); a.href = '/jugar.html?jugar=' + encodeURIComponent(x.id);
        var dv = el('div', 'pjs-acciones'); dv.appendChild(a); li.appendChild(dv); lista.appendChild(li);
      });
      lista.hidden = false;
    })
    .catch(function () { estado.textContent = 'No hemos podido cargar las misiones de Candela ahora mismo.'; });
})();
