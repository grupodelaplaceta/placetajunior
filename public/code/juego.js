/* Placeta Junior Code · Pantalla de juego para niñas y niños.
 * Una misión cada vez, siempre visible, y solo dos sitios donde estar: construir y ver tu página.
 * Solo lee lo que ya pinta reto.js (lista de requisitos y pasos); no cambia el motor ni recoge datos. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(t, a, h) {
    var n = document.createElement(t), k;
    for (k in a || {}) { if (k === 'text') n.textContent = a[k]; else n.setAttribute(k, a[k]); }
    (h || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function icono(d) {
    var s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'jg-ic');
    p.setAttribute('d', d); s.appendChild(p); return s;
  }
  var D = {
    bloques: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
    estrella: 'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z',
    lista: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    atras: 'M15 5l-7 7 7 7'
  };
  var grid = $('#rt-grid'), app = $('#rt-app');
  if (!grid || !app) return;
  document.body.classList.add('rt-juego');

  /* Barra superior corta: volver, nombre del reto y estrellas */
  var titulo = el('span', { class: 'jg-titulo', text: 'Reto' });
  var cuenta = el('span', { class: 'jg-cuenta', 'aria-live': 'polite' });
  var arriba = el('div', { class: 'jg-arriba' }, [
    el('a', { class: 'jg-atras', href: '/code', 'aria-label': 'Volver a los retos' }, [icono(D.atras)]),
    titulo, cuenta]);

  /* Tarjeta de misión */
  var mTit = el('p', { class: 'jg-m-t' }), mPista = el('p', { class: 'jg-m-p' }), mEt = el('p', { class: 'jg-m-e' });
  var puntos = el('div', { class: 'jg-puntos', 'aria-hidden': 'true' });
  var todas = el('button', { type: 'button', class: 'jg-todas' }, [icono(D.lista), el('span', { text: 'Todas las misiones' })]);
  var insignia = el('div', { class: 'jg-insignia', 'aria-hidden': 'true' }, [icono(D.estrella)]);
  var mision = el('section', { class: 'jg-mision', 'aria-live': 'polite' }, [insignia, el('div', { class: 'jg-m-c' }, [mEt, mTit, mPista, puntos]), todas]);

  /* Barra de abajo: construir · mi página · terminar */
  function boton(clase, ic, txt) { return el('button', { type: 'button', class: 'jg-b ' + clase }, [icono(ic), el('span', { text: txt })]); }
  var bCons = boton('', D.bloques, 'Construir'), bVer = boton('', D.ojo, 'Mi página'), bFin = boton('fin', D.estrella, '¡Terminar!');
  bFin.hidden = true;
  var barra = el('nav', { class: 'jg-barra', 'aria-label': 'Qué quieres hacer' }, [bCons, bVer, bFin]);

  var tabs = $('#rt-tabs');
  function ir(v) { var t = tabs && tabs.querySelector('[data-vista="' + v + '"]'); if (t) t.click(); }
  bCons.addEventListener('click', function () { ir('blo'); });
  bVer.addEventListener('click', function () { ir('vis'); });
  todas.addEventListener('click', function () { ir(grid.getAttribute('data-vista') === 'req' ? 'blo' : 'req'); });
  bFin.addEventListener('click', function () { var b = $('#rt-entregar'); if (b) b.click(); });

  var cab = $('#rt-app .rt-cab');
  var hueco = tabs ? tabs.parentNode : app;
  app.insertBefore(arriba, app.firstChild);
  hueco.insertBefore(mision, hueco.firstChild);
  document.body.appendChild(barra);

  function vista() {
    var v = grid.getAttribute('data-vista') || 'blo';
    document.body.setAttribute('data-jg', v);
    bCons.setAttribute('aria-pressed', String(v === 'blo' || v === 'req'));
    bVer.setAttribute('aria-pressed', String(v === 'vis'));
    todas.querySelector('span').textContent = v === 'req' ? 'Volver a construir' : 'Todas las misiones';
  }

  function pinta() {
    var items = [].slice.call(document.querySelectorAll('#rt-lista > li'));
    var h1 = $('#rt-titulo'); if (h1 && h1.textContent) titulo.textContent = h1.textContent;
    var cont = ($('#rt-contador') || {}).textContent || '';
    var oculto = /req\./.test(cont) || !items.length;
    var ok = items.filter(function (l) { return l.classList.contains('ok'); }).length;
    var total = items.length;
    var pasos = $('#rt-pasos'), actual = pasos && !pasos.hidden ? pasos.querySelector('.rt-paso.actual') : null;
    puntos.textContent = '';
    if (oculto) {
      mEt.textContent = 'Tu misión';
      mTit.textContent = (($('#rt-objetivo') || {}).textContent || 'Construye lo que pide el reto.');
      mPista.textContent = 'Al terminar, tu profe lo revisa.';
      cuenta.textContent = '';
      document.body.classList.remove('jg-listo'); bFin.hidden = false; insignia.classList.remove('hecho');
      return;
    }
    var m = cont.match(/(\d+)\s*\/\s*(\d+)/); if (m) { ok = +m[1]; total = Math.max(total, +m[2]); }
    for (var i = 0; i < total; i += 1) puntos.appendChild(el('i', { class: i < ok ? 'on' : '' }));
    cuenta.textContent = ok + ' de ' + total;
    var listo = total > 0 && ok >= total;
    document.body.classList.toggle('jg-listo', listo);
    insignia.classList.toggle('hecho', listo);
    bFin.hidden = !listo;
    if (listo) {
      mEt.textContent = '¡Lo has conseguido!'; mTit.textContent = 'Has hecho todas las misiones.'; mPista.textContent = 'Mira tu página y pulsa «¡Terminar!».';
      return;
    }
    var sig = items.filter(function (l) { return !l.classList.contains('ok'); })[0];
    mEt.textContent = 'Misión ' + (ok + 1) + ' de ' + total;
    var b = sig && sig.querySelector('b'), s = sig && sig.querySelector('small');
    mTit.textContent = (b && b.textContent) || 'Sigue construyendo';
    var instr = actual && actual.querySelector('span:not(.n)');
    mPista.textContent = (s && s.textContent) || (instr && instr.textContent) || '';
  }

  var pend = 0;
  function reprograma() { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; pinta(); vista(); }); }
  var mo = new MutationObserver(reprograma);
  ['#rt-lista', '#rt-pasos', '#rt-contador', '#rt-titulo'].forEach(function (s) { var n = $(s); if (n) mo.observe(n, { childList: true, subtree: true, characterData: true, attributes: true }); });
  mo.observe(grid, { attributes: true, attributeFilter: ['data-vista'] });
  mo.observe(app, { attributes: true, attributeFilter: ['hidden'] });
  /* Al abrir, directo a construir (la lista de requisitos queda en «Todas las misiones») */
  var ini = setInterval(function () { if (!app.hidden) { clearInterval(ini); if (grid.getAttribute('data-vista') === 'req') ir('blo'); reprograma(); } }, 150);
  setTimeout(function () { clearInterval(ini); }, 8000);
  reprograma();
})();
