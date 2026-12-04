/* Placeta Junior Code · Taller de bloques para niñas y niños (estilo Scratch, para páginas web).
 * Una pantalla fija con cuatro sitios que no se mueven: bloques (izquierda o abajo), tu programa (centro),
 * tu página (derecha o arriba) y tu misión. Solo cambia la disposición: reto.js sigue pintando y evaluando.
 * No recoge datos ni usa recursos externos. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $('#rt-app'), grid = $('#rt-grid');
  if (!app || !grid) return;
  var body = document.body;
  body.classList.add('rt-juego');

  function el(t, a, h) {
    var n = document.createElement(t), k;
    for (k in a || {}) { if (k === 'text') n.textContent = a[k]; else n.setAttribute(k, a[k]); }
    (h || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  var D = {
    atras: 'M15 5l-7 7 7 7', estrella: 'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z',
    lista: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', reinicio: 'M4 12a8 8 0 108-8M4 4v5h5',
    grande: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', cerrar: 'M6 6l12 12M18 6L6 18', carpeta: 'M3 6h6l2 2h10v11H3z',
    mano: 'M9 11V5a2 2 0 014 0v5m0 0V8a2 2 0 014 0v4m0 0V10a2 2 0 014 0v5a7 7 0 01-7 7h-2a7 7 0 01-6-3l-3-5a2 2 0 013-2l2 2'
  };
  function ic(d) {
    var s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'jg-ic');
    p.setAttribute('d', d); s.appendChild(p); return s;
  }
  function boton(clase, d, txt, etiqueta) {
    var b = el('button', { type: 'button', class: 'jg-btn ' + clase }, [ic(d), txt ? el('span', { text: txt }) : null]);
    if (etiqueta) b.setAttribute('aria-label', etiqueta);
    return b;
  }

  /* --- Barra de arriba: siempre igual --- */
  var titulo = el('h1', { class: 'jg-titulo', text: 'Reto' });
  var bMis = boton('jg-b-mis', D.lista, 'Misiones', 'Ver todas las misiones');
  var bPro = boton('jg-b-pro', D.carpeta, 'Proyectos', 'Mis proyectos'); bPro.hidden = true;
  var bRei = boton('jg-b-rei', D.reinicio, '', 'Empezar de nuevo');
  var bFin = boton('jg-b-fin', D.estrella, '¡Terminar!', 'Terminar el reto');
  var arriba = el('header', { class: 'jg-arriba' }, [
    el('a', { class: 'jg-btn jg-b-atras', href: '/code', 'aria-label': 'Volver a los retos', title: 'Volver a los retos' }, [ic(D.atras), el('span', { text: 'Retos' })]),
    el('div', { class: 'jg-centro' }, [el('p', { class: 'jg-eti', text: 'Reto de Code' }), titulo,
      el('div', { class: 'jg-prog', 'aria-hidden': 'true' }, [el('i')])]),
    el('div', { class: 'jg-acc' }, [bMis, bPro, bRei, bFin])]);

  /* --- Misión --- */
  var mEt = el('p', { class: 'jg-m-e' }), mTit = el('p', { class: 'jg-m-t' }), mPista = el('p', { class: 'jg-m-p' });
  var puntos = el('div', { class: 'jg-puntos', 'aria-hidden': 'true' });
  var insignia = el('div', { class: 'jg-insignia', 'aria-hidden': 'true' }, [ic(D.estrella)]);
  var pasos = el('ol', { class: 'jg-como', 'aria-label': 'Cómo se juega' }, [
    el('li', { text: 'Toca un bloque' }), el('li', { text: 'Cae en tu programa' }), el('li', { text: 'Mira tu página' })]);
  var mision = el('section', { class: 'jg-mision', 'aria-live': 'polite' }, [insignia, el('div', { class: 'jg-m-c' }, [mEt, mTit, mPista, puntos, pasos])]);

  /* --- Tu página: ampliable --- */
  var escena = $('.rt-vis .pjs-card');
  if (escena) escena.classList.add('jg-escena');
  var bGra = boton('jg-b-gra', D.grande, 'Ver grande', 'Ver mi página en grande');
  if (escena) escena.appendChild(bGra);

  /* --- Paneles (misiones, proyectos) --- */
  var velo = el('div', { class: 'jg-velo', hidden: '' });
  var cReq = $('#rt-card-req'), cTal = $('#rt-card-taller');
  function cierre(panel, nombre) {
    if (!panel) return;
    panel.classList.add('jg-panel');
    var c = el('button', { type: 'button', class: 'jg-btn jg-b-cerrar', 'aria-label': 'Cerrar' }, [ic(D.cerrar)]);
    c.addEventListener('click', cerrar); panel.insertBefore(c, panel.firstChild);
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', nombre);
  }
  cierre(cReq, 'Todas las misiones'); cierre(cTal, 'Mis proyectos');
  function abrir(cual) { body.setAttribute('data-panel', cual); velo.hidden = false; }
  function cerrar() { body.removeAttribute('data-panel'); velo.hidden = true; }
  velo.addEventListener('click', cerrar);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrar(); grande(false); } });
  bMis.addEventListener('click', function () { abrir('req'); });
  bPro.addEventListener('click', function () { abrir('taller'); });
  bRei.addEventListener('click', function () { var b = $('#rt-reiniciar'); if (b) b.click(); });
  bFin.addEventListener('click', function () { var b = $('#rt-entregar'); if (b) b.click(); });
  function grande(si) {
    body.classList.toggle('jg-grande', si);
    bGra.querySelector('span').textContent = si ? 'Volver' : 'Ver grande';
    bGra.firstChild.firstChild.setAttribute('d', si ? D.cerrar : D.grande);
  }
  bGra.addEventListener('click', function () { grande(!body.classList.contains('jg-grande')); });

  app.insertBefore(arriba, app.firstChild);
  app.insertBefore(mision, grid.parentNode === app ? grid : $('.rt-cab', app).nextSibling);
  document.body.appendChild(velo);

  /* --- Qué bloque toca ahora: se marca en el menú y se abre su apartado --- */
  var MAPA = [
    [/inicio|abrir la pagina/, 'evento', 'Al abrir la página'], [/titulo/, 'texto', 'Título'], [/parrafo|texto/, 'texto', 'Párrafo'],
    [/imagen|dibujo|foto/, 'media', 'Imagen'], [/boton/, 'accion', 'Botón'], [/color de fondo|fondo/, 'estilo', 'Fondo de la página'],
    [/mensaje/, 'accion', 'Mostrar mensaje'], [/sonido/, 'accion', 'Hacer sonido'], [/animar|animacion/, 'accion', 'Animar…'],
    [/pulsar|clic/, 'evento', 'Al pulsar']];
  function norm(t) { return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var ultimo = '';
  var CATN = { evento: 'Eventos', texto: 'Texto', media: 'Imágenes y enlaces', estilo: 'Estilo', accion: 'Acciones' };
  function busca(txt) {
    var W = window.PJWeb, m = /«([^»]+)»/.exec(txt || ''); if (!W || !m) return null;
    var e = norm(m[1]);
    for (var t in W.BLOQUES) if (norm(W.BLOQUES[t].etiqueta) === e) return [W.BLOQUES[t].cat, W.BLOQUES[t].etiqueta, t];
    return null;
  }
  function hay(progs, et) { var e = norm(et); return progs.some(function (n) { return norm(n.textContent).indexOf(e) === 0; }); }
  /* Si el bloque solo cabe dentro de otro (p. ej. «Al pulsar» dentro de «Botón»), se sugiere antes el que falta. */
  function cadena(t, progs) {
    var W = window.PJWeb, d = W && W.BLOQUES[t], guard = 0, previo = false, dentro = '';
    while (d && d.soloEn && guard++ < 5) {
      var ex = d.soloEn.filter(function (x) { return hay(progs, W.BLOQUES[x].etiqueta); })[0];
      if (ex) { dentro = W.BLOQUES[ex].etiqueta; break; }
      t = d.soloEn[0]; d = W.BLOQUES[t]; previo = true;
    }
    return d ? { cual: [d.cat, d.etiqueta, t], previo: previo, dentro: dentro } : null;
  }
  function sugiere(tituloMision, pendiente) {
    var cual = null, yaEsta = false;
    var progs = [].slice.call(document.querySelectorAll('#rt-programa .bl'));
    var tieneInicio = progs.some(function (n) { return /al abrir la pagina/.test(norm(n.textContent)); });
    if (tituloMision !== null && !tieneInicio) cual = MAPA[0].slice(1).concat(['inicio']);
    else if (tituloMision) {
      cual = busca(pendiente && pendiente.textContent) || busca(tituloMision);
      if (!cual) { var t = norm(tituloMision); for (var i = 0; i < MAPA.length; i += 1) if (MAPA[i][0].test(t)) { cual = MAPA[i].slice(1); break; } }
      if (cual) yaEsta = progs.some(function (n) { return n.getAttribute('data-tipo') === cual[2] || norm(n.textContent).indexOf(norm(cual[1])) >= 0; });
    }
    var extra = null;
    if (cual && !yaEsta) {
      var W2 = window.PJWeb, tipo = cual[2];
      if (!tipo && W2) for (var k in W2.BLOQUES) if (norm(W2.BLOQUES[k].etiqueta) === norm(cual[1])) tipo = k;
      extra = tipo && tipo !== 'inicio' ? cadena(tipo, progs) : null;
      if (extra) { if (extra.previo) cual = extra.cual; }
    }
    var pinta_ = cual && !yaEsta;
    [].forEach.call(document.querySelectorAll('.rt-apartado'), function (a) { a.classList.toggle('jg-sug', !!pinta_ && a.getAttribute('data-cat') === cual[0]); });
    [].forEach.call(document.querySelectorAll('.rt-pieza'), function (z) { z.classList.toggle('jg-sug', !!pinta_ && norm(z.textContent).indexOf(norm(cual[1])) === 0); });
    if (pinta_) {
      var clave = cual[0] + cual[1] + (tieneInicio ? '1' : '0');
      if (clave !== ultimo) { ultimo = clave; var ap = $('.rt-apartado[data-cat="' + cual[0] + '"]'); if (ap && ap.getAttribute('aria-pressed') !== 'true') ap.click(); }
    }
    return cual ? { cual: cual, yaEsta: yaEsta, extra: extra } : null;
  }
  function pinta() {
    var items = [].slice.call(document.querySelectorAll('#rt-lista > li'));
    var h1 = $('#rt-titulo'); if (h1 && h1.textContent) titulo.textContent = h1.textContent;
    var taller = !!(cTal && !cTal.hidden);
    bPro.hidden = !taller; bMis.hidden = taller;
    var fin = $('#rt-entregar'); bFin.hidden = taller || !!(fin && fin.hidden);
    mision.hidden = taller;
    var vacio = !document.querySelector('#rt-programa .bl');
    body.classList.toggle('jg-vacio', vacio);
    pasos.hidden = !vacio;
    var cont = ($('#rt-contador') || {}).textContent || '';
    var oculto = /req\./.test(cont) || !items.length;
    var ok = items.filter(function (l) { return l.classList.contains('ok'); }).length, total = items.length;
    puntos.textContent = '';
    if (oculto) {
      mEt.textContent = 'Tu misión';
      mTit.textContent = ($('#rt-objetivo') || {}).textContent || 'Construye lo que pide el reto.';
      mPista.textContent = 'Al terminar, tu profe lo revisa.';
      body.classList.remove('jg-listo'); insignia.classList.remove('hecho'); bFin.classList.remove('lista'); sugiere(null); return;
    }
    var m = cont.match(/(\d+)\s*\/\s*(\d+)/); if (m) { ok = +m[1]; total = Math.max(total, +m[2]); }
    for (var i = 0; i < total; i += 1) puntos.appendChild(el('i', { class: i < ok ? 'on' : '' }));
    var listo = total > 0 && ok >= total;
    body.classList.toggle('jg-listo', listo); insignia.classList.toggle('hecho', listo); bFin.classList.toggle('lista', listo);
    bMis.querySelector('span').textContent = (window.PJIdioma?PJIdioma.t('Misiones ' + ok + '/' + total):'Misiones ' + ok + '/' + total);
    var pb = $('.jg-prog i', arriba); if (pb) pb.style.width = (total ? Math.round(100 * ok / total) : 0) + '%';
    if (listo) { mEt.textContent = (window.PJIdioma?PJIdioma.t('¡Lo has conseguido!'):'¡Lo has conseguido!'); mTit.textContent = (window.PJIdioma?PJIdioma.t('Has hecho todas las misiones.'):'Has hecho todas las misiones.'); mPista.textContent = (window.PJIdioma?PJIdioma.t('Pulsa «¡Terminar!» arriba.'):'Pulsa «¡Terminar!» arriba.'); sugiere(null); return; }
    var sig = items.filter(function (l) { return !l.classList.contains('ok'); })[0];
    var pasoAct = $('#rt-pasos .rt-paso.actual span:not(.n)');
    var b = sig && sig.querySelector('b'), s = sig && sig.querySelector('small');
    mEt.textContent = (window.PJIdioma?PJIdioma.t('Misión ' + (ok + 1) + ' de ' + total):'Misión ' + (ok + 1) + ' de ' + total);
    mTit.textContent = (b && b.textContent) || 'Sigue construyendo';
    mPista.textContent = (pasoAct && pasoAct.textContent) || (s && s.textContent) || '';
    var sg = sugiere(mTit.textContent, sig), cual = sg && sg.cual;
    if (cual) mPista.textContent = sg.yaEsta ? 'Ya tienes «' + cual[1] + '». Ahora ábrelo y rellénalo. ' + mPista.textContent : (sg.extra && sg.extra.previo ? 'Primero pon «' + cual[1] + '» (' + CATN[cual[0]] + '). ' : 'Usa este bloque: «' + cual[1] + '» (' + CATN[cual[0]] + ')' + (sg.extra && sg.extra.dentro ? ', dentro de «' + sg.extra.dentro + '»' : '') + '. ') + mPista.textContent;
  }

  var pend = 0;
  function reprograma() { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; pinta(); }); }
  var mo = new MutationObserver(reprograma);
  ['#rt-lista', '#rt-pasos', '#rt-contador', '#rt-titulo', '#rt-programa', '#rt-paleta'].forEach(function (s) { var n = $(s); if (n) mo.observe(n, { childList: true, subtree: true, characterData: true }); });
  [cTal, $('#rt-entregar')].forEach(function (n) { if (n) mo.observe(n, { attributes: true, attributeFilter: ['hidden'] }); });
  mo.observe(app, { attributes: true, attributeFilter: ['hidden'] });
  reprograma();
  window.addEventListener('resize', reprograma);
})();
