/* Placeta Junior Code · Vista de la página generada
 * Construye el DOM a partir de la «salida» del motor (datos, nunca HTML) y conecta las interacciones.
 * Se usa en: la vista previa del editor (iframe sin permisos), el panel de centros y la página exportada.
 * Cumple una CSP estricta: sin estilos ni scripts en línea (los estilos van por CSSOM / hoja construida). */
(function () {
  'use strict';
  var W = window.PJWeb, M = W.motor();
  var temporizadores = [];

  function hoja(doc) {
    try {
      var s = new CSSStyleSheet(); s.replaceSync(W.CSS_PAGINA);
      doc.adoptedStyleSheets = [s];
    } catch (e) {
      var st = doc.createElement('style'); st.textContent = W.CSS_PAGINA; doc.head.appendChild(st);
    }
  }
  function cls(el, est, extra) {
    var c = extra ? extra.slice() : [];
    if (est.alineacion) c.push('pv-a-' + est.alineacion);
    if (est.tamano && est.tamano !== 'normal') c.push('pv-t-' + est.tamano);
    if (est.fuente && est.fuente !== 'sistema') c.push('pv-f-' + est.fuente);
    if (est.animacion && est.animacion !== 'ninguna') c.push('pv-an-' + est.animacion);
    if (est.negrita === 'si') c.push('pv-negrita');
    if (est.cursiva === 'si') c.push('pv-cursiva');
    el_clases(el, c);
  }
  function el_clases(el, c) { c.forEach(function (x) { el.classList.add(x); }); }

  function montar(doc, salida) {
    temporizadores.forEach(clearInterval); temporizadores = [];
    var body = doc.body; body.textContent = '';
    hoja(doc);
    var tema = salida.tema || {};
    var st = M.estadoInicial(salida);
    var porNombre = {}, vars = [];
    body.style.background = W.fondoCSS(salida);
    if (/^#[0-9a-f]{6}$/i.test(salida.colorTexto || '')) body.style.color = salida.colorTexto;

    var raiz = doc.createElement('main'); raiz.className = 'pv-raiz';
    if (tema.ancho && tema.ancho !== 'medio') raiz.classList.add('pv-ancho-' + tema.ancho);
    if (tema.espaciado && tema.espaciado !== 'normal') raiz.classList.add('pv-esp-' + tema.espaciado);
    cls(raiz, { fuente: tema.fuente, tamano: tema.tamano, alineacion: tema.alineacion && tema.alineacion !== 'izquierda' ? tema.alineacion : '' });
    var ancla = doc.createElement('a'); ancla.id = 'pj-inicio'; raiz.appendChild(ancla);
    var msg = doc.createElement('div'); msg.id = 'pj-msg'; msg.setAttribute('role', 'status'); msg.hidden = true;

    function reg(n, el) { if (n.nombre) (porNombre[n.nombre] = porNombre[n.nombre] || []).push(el); }
    function color(el, c, prop) { if (/^#[0-9a-f]{6}$/i.test(c || '')) el.style[prop || 'color'] = c; }

    function pintarVars() { vars.forEach(function (v) { v.el.textContent = (v.etiqueta ? v.etiqueta + ': ' : '') + (st.vars[v.variable] == null ? 0 : st.vars[v.variable]); }); }
    function efectos(ef) {
      ef.forEach(function (e) {
        var els = e.n ? porNombre[e.n] || [] : [];
        if (e.t === 'mensaje') { msg.textContent = e.v; msg.hidden = false; }
        else if (e.t === 'fondo') body.style.background = e.v;
        else if (e.t === 'texto') els.forEach(function (x) { (x.querySelector('[data-pj-t]') || x).textContent = e.v; });
        else if (e.t === 'color') els.forEach(function (x) { if (x.classList.contains('pv-boton') || x.classList.contains('pv-caja')) x.style.background = e.v; else x.style.color = e.v; });
        else if (e.t === 'ocultar') els.forEach(function (x) { x.hidden = e.v; });
        else if (e.t === 'animar') els.forEach(function (x) { x.className = x.className.replace(/\bpv-an-\w+/g, '').trim(); void x.offsetWidth; x.classList.add('pv-an-' + e.v); });
        else if (e.t === 'sonido') M.sonar(e.v);
        else if (e.t === 'imagen') els.forEach(function (x) { if (x.tagName === 'IMG') { x.src = W.imgSrc(e.v); x.alt = (W.IMAGENES[e.v] || ['', 'Dibujo'])[1]; } });
      });
      pintarVars();
    }
    function lanzar(acciones) { var ef = []; M.aplicar(acciones, st, ef); efectos(ef); if (window.parent !== window) window.parent.postMessage({ pjPulsado: true }, '*'); }

    function construir(n) {
      var e, est = n.estilo || {};
      switch (n.tipo) {
        case 'titulo': e = doc.createElement('h' + Math.min(3, Math.max(1, parseInt(n.nivel, 10) || 1))); e.textContent = n.texto; cls(e, est); color(e, est.color); break;
        case 'parrafo': e = doc.createElement('p'); e.textContent = M.plantilla(n.texto, st.vars); e.setAttribute('data-pj-t', ''); cls(e, est); color(e, est.color); break;
        case 'imagen': e = doc.createElement('img'); e.src = W.imgSrc(n.fuente); e.alt = n.alt || (W.IMAGENES[n.fuente] || ['', 'Dibujo'])[1]; e.width = 120; e.height = 120; cls(e, est, ['pv-img']); if (est.forma && est.forma !== 'cuadrada') e.classList.add('pv-forma-' + est.forma); break;
        case 'icono': e = doc.createElement('img'); e.src = W.icoSrc(n.icono, n.color); e.alt = String(n.icono).replace(/_/g, ' '); e.width = 96; e.height = 96; cls(e, est, ['pv-ico']); break;
        case 'lista': e = doc.createElement(est.estilo === 'numeros' ? 'ol' : 'ul'); e.className = 'pv-lista' + (est.estilo === 'sin' ? ' pv-lista-sin' : ''); n.items.forEach(function (t) { var li = doc.createElement('li'); li.textContent = t; e.appendChild(li); }); color(e, est.color); break;
        case 'enlace': e = doc.createElement('a'); e.href = n.destino === 'abajo' ? '#pj-fin' : '#pj-inicio'; e.textContent = n.texto; break;
        case 'separador': e = doc.createElement('hr'); e.className = 'pv-sep'; color(e, est.color, 'borderTopColor'); break;
        case 'var': { e = doc.createElement('p'); e.className = 'pv-var'; cls(e, est); vars.push({ el: e, variable: n.variable, etiqueta: n.etiqueta }); break; }
        case 'boton': e = doc.createElement('button'); e.type = 'button'; if (n.icono && W.ICONOS[n.icono]) { var bi = doc.createElement('img'); bi.src = W.icoSrc(n.icono, '#FFFFFF'); bi.alt = ''; bi.width = 24; bi.height = 24; bi.className = 'pv-bico'; e.appendChild(bi); } var bt = doc.createElement('span'); bt.setAttribute('data-pj-t', ''); bt.textContent = n.texto; e.appendChild(bt); cls(e, est, ['pv-boton']); if (est.forma === 'cuadrado') e.classList.add('pv-forma-cuadrado'); color(e, n.color, 'background'); e.addEventListener('click', function () { lanzar(n.acciones); }); break;
        case 'caja': e = doc.createElement('div'); cls(e, est, ['pv-caja']); if (est.redondeo && est.redondeo !== 'medio') e.classList.add('pv-r-' + est.redondeo); if (est.borde && est.borde !== 'no') e.classList.add('pv-b-' + est.borde); if (est.sombra && est.sombra !== 'no') e.classList.add('pv-s-' + est.sombra); if (est.relleno && est.relleno !== 'normal') e.classList.add('pv-p-' + est.relleno); color(e, n.color, 'background'); n.hijos.forEach(function (h) { e.appendChild(construir(h)); }); break;
        case 'columnas': e = doc.createElement('div'); e.className = 'pv-cols' + (n.n === 3 ? ' pv-cols-3' : ''); n.hijos.forEach(function (h) { e.appendChild(construir(h)); }); break;
        case 'entrada': { e = doc.createElement('label'); e.className = 'pv-campo'; var sp = doc.createElement('span'); sp.textContent = n.etiqueta; var i = doc.createElement('input'); i.type = 'text'; i.maxLength = 80; i.placeholder = n.guia || ''; e.appendChild(sp); e.appendChild(i); i.addEventListener('input', function () { st.vars[n.variable] = i.value; lanzar(n.acciones); }); break; }
        case 'casilla': { e = doc.createElement('label'); e.className = 'pv-check'; var c = doc.createElement('input'); c.type = 'checkbox'; var t = doc.createElement('span'); t.textContent = n.etiqueta; e.appendChild(c); e.appendChild(t); c.addEventListener('change', function () { st.vars[n.variable] = c.checked ? 1 : 0; lanzar(n.acciones); }); break; }
        case 'temporizador': { e = doc.createElement('span'); e.hidden = true; var id = setInterval(function () { lanzar(n.acciones); }, Math.max(1, n.cada) * 1000); temporizadores.push(id); break; }
        default: e = doc.createElement('span');
      }
      reg(n, e);
      return e;
    }
    salida.nodos.forEach(function (n) { raiz.appendChild(construir(n)); });
    if (!salida.nodos.length) { var vacio = doc.createElement('p'); vacio.className = 'pv-vacio'; vacio.textContent = W.textoDef ? W.textoDef('Aquí aparecerá tu página. ¡Pon bloques en tu programa!', W.idioma) : 'Aquí aparecerá tu página. ¡Pon bloques en tu programa!'; raiz.appendChild(vacio); }
    raiz.appendChild(msg);
    var fin = doc.createElement('a'); fin.id = 'pj-fin'; raiz.appendChild(fin);
    body.appendChild(raiz);
    pintarVars();
  }

  window.PJVista = { montar: montar };

  /* Modo marco: la página que nos contiene nos manda la salida por postMessage.
     En un iframe sin allow-same-origin el origen es «null»: se valida el emisor, no el origen. */
  if (document.documentElement.hasAttribute('data-pj-vista') && window.parent !== window) {
    window.addEventListener('message', function (e) {
      if (e.source !== window.parent || !e.data || typeof e.data !== 'object' || !e.data.salida) return;
      var idioma = String(e.data.idioma || 'es').slice(0, 2);
      try { document.documentElement.lang = idioma; } catch (x) { /* ok */ }
      W.idioma = idioma;
      try { montar(document, W.traducirSalida ? W.traducirSalida(e.data.salida, idioma) : e.data.salida); } catch (x) { document.body.textContent = W.textoDef ? W.textoDef('No se pudo mostrar la vista previa.', idioma) : 'No se pudo mostrar la vista previa.'; }
    });
    window.parent.postMessage({ pjListo: true }, '*');
  }
})();
