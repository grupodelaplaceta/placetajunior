/* Placeta Junior Code · Editor de retos y taller libre (alumnado, sin cuentas)
 * - /code/retos/WEB-001  → resuelve un reto: requisitos comprobados en directo con el motor compartido
 * - /code/taller         → modo libre: proyectos propios guardados en este navegador, copia y descarga
 * Sin comprobantes: al superar un reto el alumno recibe una felicitación y su progreso se guarda en el navegador.
 * Solo los retos publicados por un centro envían el resultado al docente (con código de clase si lo pide). */
(function () {
  'use strict';
  var W = window.PJWeb, BASE = window.PJRetosBase, IC = window.PJIconos, FX = window.PJEfectos, CON = window.PJConceptos;
  var L = window.PJIdioma || { t: function (s) { return s; }, traducir: function () {} }, apartado = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, ''); else if (v !== false && v != null) n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  };

  var MODAL = {
    guiado: ['Guiado', 'Sigue los pasos. Se abre uno nuevo cuando terminas el anterior.'],
    obligatorio: ['Obligatorio', 'Solo puedes usar los bloques de este reto y debes utilizar los obligatorios.'],
    libre: ['Libre con objetivos', 'Tú decides cómo hacerlo. Solo tienes que cumplir los objetivos.'],
    proyecto: ['Proyecto', 'Construye una web completa cumpliendo todas las condiciones.'],
    evaluacion: ['Evaluación', 'Se comprueba al terminar. No verás qué requisitos cumples mientras construyes.']
  };
  var CAT_ETIQ = { kids: 'KIDS · Primaria', pro: 'PRO · ESO' };
  var CAT_NOMBRE = { evento: 'Eventos', texto: 'Texto', media: 'Imágenes y enlaces', estructura: 'Estructura', estilo: 'Estilo', accion: 'Acciones', datos: 'Variables y datos', control: 'Control' };
  var CAT_ICONO = { evento: 'inicio', texto: 'titulo', media: 'imagen', estructura: 'caja', estilo: 'tema', accion: 'boton', datos: 'variable', control: 'repetir' };
  var CAT_ORDEN = ['evento', 'texto', 'media', 'estructura', 'estilo', 'accion', 'datos', 'control'];

  var reto = null, taller = false, prog = { bloques: [] }, destino = null, intento = '', historial = [], ev = null, acceso = '';
  var temporizador = null, vistaLista = false, vistaPendiente = null, ultimaSalida = '', celebrado = false;
  var proyectos = [], proyectoId = null;
  var rehechos = [], abiertos = {}, cumplidosAntes = null, recorrido = null;

  /* ── Almacenamiento local (sin cuentas) ── */
  function almacen(t) { try { return t === 's' ? window.sessionStorage : window.localStorage; } catch (e) { return null; } }
  function leer(t, k) { var a = almacen(t); try { return a ? a.getItem(k) : null; } catch (e) { return null; } }
  function guardar(t, k, v) { var a = almacen(t); try { if (a) { if (v == null) a.removeItem(k); else a.setItem(k, v); return true; } } catch (e) { return false; } return false; }
  function leerJSON(k, def) { try { var v = JSON.parse(leer('l', k) || 'null'); return v == null ? def : v; } catch (e) { return def; } }
  function toast(msg) {
    if (/no cabe|va dentro|necesita|máximo|No puedes/.test(msg) && FX) FX.sonar('error');
    var t = $('#rt-toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 3200);
  }
  function nuevoIntento() {
    var abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', out = '', b = new Uint8Array(6);
    (window.crypto || window.msCrypto).getRandomValues(b);
    for (var i = 0; i < b.length; i++) out += abc[b[i] % abc.length];
    return out;
  }
  function idLocal() { return 'p' + Date.now().toString(36) + nuevoIntento().toLowerCase(); }

  /* Logros: retos superados, guardados SOLO en el navegador */
  function logros() { return leerJSON('pj-code-logros', {}); }
  function guardarLogro(r, e) {
    var l = logros(), previo = l[r.codigo];
    l[r.codigo] = { fecha: new Date().toISOString(), cumplidos: e.cumplidos, total: e.total, superado: !!(e.superado || (previo && previo.superado)) };
    guardar('l', 'pj-code-logros', JSON.stringify(l));
    return !(previo && previo.superado);
  }

  /* ── Carga ── */
  function codigoDeUrl() {
    var q = new URLSearchParams(location.search);
    acceso = (q.get('c') || '').trim();
    var m = /\/code\/retos\/([^/?#]+)/.exec(location.pathname);
    return decodeURIComponent((m && m[1]) || q.get('codigo') || '').trim().toUpperCase();
  }
  function cargarReto(codigo) {
    var oficial = BASE.buscar(codigo);
    if (oficial) return Promise.resolve(oficial);
    var url = '/api/code/retos/' + encodeURIComponent(codigo) + (acceso ? '?c=' + encodeURIComponent(acceso) : '');
    return fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(function (r) {
      if (r.status === 403) { var e = new Error('acceso'); e.codigo = 'acceso'; throw e; }
      var ct = r.headers.get('content-type') || '';
      if (r.ok && ct.indexOf('json') >= 0) return r.json().then(function (d) { return d.reto; });
      return null;
    });
  }
  function errorReto(msg) {
    var s = $('#rt-estado'); s.textContent = '';
    s.appendChild(el('span', { text: msg + ' ' }));
    s.appendChild(el('form', { class: 'pjs-fila', onsubmit: function (e) { e.preventDefault(); var v = $('#rt-otro').value.trim().toUpperCase(); if (v) location.href = '/code/retos/' + encodeURIComponent(v); } }, [
      el('input', { id: 'rt-otro', type: 'text', placeholder: 'Código del reto, p. ej. WEB-001', 'aria-label': 'Código del reto', maxlength: '24' }),
      el('button', { class: 'pjs-btn or', type: 'submit', text: 'Abrir reto' })]));
    s.appendChild(el('p', { class: 'rt-nota' }, [el('a', { href: '/code', text: '← Ver todos los retos' })]));
  }

  /* ── Modelo ── */
  function reqEtiqueta(q) { return q.etiqueta || (q.bloque && W.BLOQUES[q.bloque] ? 'Usa «' + W.BLOQUES[q.bloque].etiqueta + '»' : 'Requisito'); }
  function buscarNodo(id, lista, padre) {
    lista = lista || prog.bloques;
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].id === id) return { nodo: lista[i], lista: lista, idx: i, padre: padre || null };
      var r = buscarNodo(id, lista[i].hijos || [], lista[i]);
      if (r) return r;
    }
    return null;
  }
  function contiene(nodo, id) { return (nodo.hijos || []).some(function (h) { return h.id === id || contiene(h, id); }); }
  function puedeContener(padre, tipo) {
    if (!padre) return !W.BLOQUES[tipo].soloEn;
    var h = W.BLOQUES[padre.tipo].hijos;
    return !!(h && h.indexOf(tipo) >= 0);
  }
  function contar(l) { return l.reduce(function (n, b) { return n + 1 + contar(b.hijos || []); }, 0); }
  function snapshot() { historial.push(JSON.stringify(prog)); if (historial.length > 40) historial.shift(); rehechos = []; botonesHistorial(); }
  function botonesHistorial() { var d = $('#rt-deshacer'), r = $('#rt-rehacer'); if (d) d.disabled = !historial.length; if (r) r.disabled = !rehechos.length; }
  function viajar(desde, hacia) {
    var s = desde.pop(); if (!s) return;
    hacia.push(JSON.stringify(prog)); prog = JSON.parse(s);
    if (destino && !buscarNodo(destino)) destino = null;
    botonesHistorial(); FX.sonar('mover'); cambiado(true);
  }

  /* «Al abrir la página» se pone solo: es donde cuelga todo y no aporta nada tener que buscarlo */
  function conInicio(p) { if (!p.bloques.some(function (b) { return b.tipo === 'inicio'; })) p.bloques.unshift(W.bloqueNuevo('inicio', idiomaWeb())); return p; }
  /* Dónde cae un bloque que se toca: en el último sitio donde cabe; si falta el bloque que lo contiene, se pone también */
  function sitioPara(tipo, puestos) {
    var d = W.BLOQUES[tipo], ult = null;
    if (!d.soloEn) return conInicio(prog).bloques.filter(function (b) { return b.tipo === 'inicio'; })[0];
    (function rec(l) { l.forEach(function (b) { if (puedeContener(b, tipo)) ult = b; rec(b.hijos || []); }); })(prog.bloques);
    if (ult) return ult;
    var q = d.soloEn[0], p = sitioPara(q, puestos), n = W.bloqueNuevo(q, idiomaWeb());
    p.hijos.push(n); puestos.push(W.BLOQUES[q].etiqueta); return n;
  }
  function añadir(tipo, padreId, indice) {
    if (contar(prog.bloques) >= W.MAX_BLOQUES) return toast('Has llegado al máximo de bloques.');
    var padre = padreId ? (buscarNodo(padreId) || {}).nodo : null, d = W.BLOQUES[tipo];
    var puestos = [], hecho = false;
    if (padreId === undefined) {
      var dd = destino ? (buscarNodo(destino) || {}).nodo : null;
      if (dd && puedeContener(dd, tipo)) padre = dd;
      else if (tipo !== 'inicio') { snapshot(); hecho = true; padre = sitioPara(tipo, puestos); }
      else return toast('Ya está puesto.');
    } else if (padre && !puedeContener(padre, tipo)) return toast('Ese bloque no cabe ahí.');
    else if (!padre && padreId === null && d.soloEn) return toast('«' + d.etiqueta + '» necesita estar dentro de otro bloque.');
    if (!hecho) snapshot();
    if (puestos.length) toast('También he puesto «' + puestos.join('» y «') + '».');
    var nuevo = W.bloqueNuevo(tipo, idiomaWeb()), lista = padre ? padre.hijos : prog.bloques;
    lista.splice(indice == null ? lista.length : indice, 0, nuevo);
    if (d.hijos) destino = nuevo.id;
    abiertos = {}; abiertos[nuevo.id] = true; // solo queda abierto el último: el programa se lee de un vistazo
    cambiado(true);
    aterrizar(nuevo.id);
  }
  function tarjetaDe(id) { return document.querySelector('#rt-programa .bl[data-id="' + id + '"]'); }
  function aterrizar(id) {
    var c = tarjetaDe(id); if (!c) return;
    c.classList.add('nuevo'); FX.sonar('poner'); FX.chispas(c.querySelector('.bl-ico'), { cantidad: 12, fuerza: 4, dura: 600 });
    var r = c.getBoundingClientRect();
    if (r.height && (r.top > window.innerHeight - 60 || r.bottom < 90)) c.scrollIntoView({ block: 'nearest', behavior: FX.quieto() ? 'auto' : 'smooth' });
  }
  function mover(id, padreId, indice) {
    var o = buscarNodo(id); if (!o) return;
    var padre = padreId ? (buscarNodo(padreId) || {}).nodo : null;
    if (padre && (padre.id === id || contiene(o.nodo, padre.id))) return toast('No puedes meter un bloque dentro de sí mismo.');
    if (!puedeContener(padre, o.nodo.tipo)) return toast('Ese bloque no cabe ahí.');
    snapshot();
    o.lista.splice(o.idx, 1);
    var lista = padre ? padre.hijos : prog.bloques;
    if (o.lista === lista && indice > o.idx) indice -= 1;
    lista.splice(indice == null ? lista.length : indice, 0, o.nodo);
    cambiado(true);
    aterrizar(id);
  }
  function quitar(id) {
    var o = buscarNodo(id); if (!o) return;
    FX.chispas(tarjetaDe(id) && tarjetaDe(id).querySelector('.bl-ico'), { cantidad: 16, fuerza: 5, dura: 600 }); FX.sonar('quitar');
    snapshot(); o.lista.splice(o.idx, 1); if (destino === id || contiene(o.nodo, destino)) destino = null; cambiado(true);
    toast('Bloque quitado. Pulsa «Deshacer» si te has equivocado.');
  }
  function subir(id, d) { var o = buscarNodo(id); if (!o) return; var j = o.idx + d; if (j < 0 || j >= o.lista.length) return; snapshot(); var t = o.lista[o.idx]; o.lista[o.idx] = o.lista[j]; o.lista[j] = t; cambiado(true); }
  function duplicar(id) {
    var o = buscarNodo(id); if (!o) return;
    var copia = JSON.parse(JSON.stringify(o.nodo));
    (function reid(n) { n.id = W.bloqueNuevo('titulo').id; if (n.params && n.params.nombre) n.params.nombre = ''; (n.hijos || []).forEach(reid); })(copia);
    if (contar(prog.bloques) + contar([copia]) > W.MAX_BLOQUES) return toast('Has llegado al máximo de bloques.');
    snapshot(); o.lista.splice(o.idx + 1, 0, copia); cambiado(true);
  }

  /* ── Paleta agrupada ── */
  function etapaActual() { return taller ? (proyectoActual() || { etapa: 'kids' }).etapa : reto.etapa; }
  function pintarPaleta() {
    var p = $('#rt-paleta'); p.textContent = '';
    var permitidos = !taller && reto.bloques_permitidos && reto.bloques_permitidos.length ? reto.bloques_permitidos : null;
    var cat = W.catalogo(etapaActual(), permitidos);
    var hay = CAT_ORDEN.filter(function (c) { return cat.some(function (t) { return W.BLOQUES[t].cat === c; }); });
    if (hay.indexOf(apartado) < 0) apartado = hay[0];
    p.appendChild(el('div', { class: 'rt-apartados', role: 'group', 'aria-label': L.t('Bloques') }, hay.map(function (c) {
      return el('button', { type: 'button', class: 'rt-apartado cat-' + c, 'data-cat': c, 'aria-pressed': String(c === apartado), onclick: function () { apartado = c; FX.sonar('tab'); pintarPaleta(); $('#rt-paleta [data-cat="' + c + '"]').focus({ preventScroll: true }); } },
        [IC.nodo(CAT_ICONO[c]), el('span', { text: L.t(CAT_NOMBRE[c]) })]);
    })));
    hay.forEach(function (c) {
      if (c !== apartado) return;
      var tipos = cat.filter(function (t) { return W.BLOQUES[t].cat === c; });
      var grupo = el('div', { class: 'rt-grupo' }, [ el('div', { class: 'rt-paleta' }, tipos.map(function (t) {
        var d = W.BLOQUES[t];
        var pieza = el('button', { type: 'button', class: 'rt-pieza cat-' + d.cat, title: d.ayuda, 'data-tipo': t, 'aria-describedby': 'rt-ficha',
          onclick: function () { if (arrastre.reciente()) return; mostrarFicha(t); añadir(t); },
          onfocus: function () { mostrarFicha(t); }, onpointerenter: function () { mostrarFicha(t); } },
          [el('span', { class: 'rt-pieza-ico' }, [IC.nodo(t)]), el('span', { class: 'rt-pieza-txt', text: d.etiqueta })]);
        arrastre.activar(pieza, { nuevo: t });
        return pieza;
      }))]);
      p.appendChild(grupo);
      // Explicación fija de las variables: qué son y en qué orden se usan
      if (c === 'datos') {
        grupo.appendChild(el('div', { class: 'rt-explica', role: 'note' }, [
          el('b', { text: L.t('¿Qué es una variable?') }),
          el('span', { text: L.t('Una caja con nombre que guarda un número o un texto.') }),
          el('ol', {}, [
            el('li', { text: L.t('Crea la caja con «Variable».') }),
            el('li', { text: L.t('Cámbiala con «Sumar» o «Calcular».') }),
            el('li', { text: L.t('Enséñala con «Mostrar variable».') })
          ])
        ]));
      }
    });
  }
  /* Ficha del bloque: qué hace y qué idea de programación practica */
  function mostrarFicha(t) {
    var f = $('#rt-ficha'), d = W.BLOQUES[t], c = CON.CONCEPTOS[CON.de(t)];
    f.textContent = ''; f.className = 'rt-ficha cat-' + d.cat;
    f.appendChild(el('span', { class: 'rt-pieza-ico' }, [IC.nodo(t)]));
    f.appendChild(el('div', {}, [el('b', { text: d.etiqueta }), el('span', { text: d.ayuda }), el('small', { text: 'Idea: ' + c.nombre + '. ' + c.idea })]));
  }

  /* ── Arrastrar con ratón o dedo (en táctil: mantén pulsado un momento) ── */
  var arrastre = (function () {
    var a = null, fin = 0;
    function limpiar() {
      if (!a) return;
      clearTimeout(a.espera);
      if (a.fantasma) { a.fantasma.remove(); a.origen.classList.remove('arrastrando'); fin = Date.now(); }
      if (a.marca) a.marca.remove();
      document.querySelectorAll('.sobre').forEach(function (z) { z.classList.remove('sobre'); });
      document.documentElement.classList.remove('rt-arrastrando');
      a = null;
    }
    function empezar() {
      if (!a || a.fantasma) return;
      var tipo = a.dato.nuevo || (buscarNodo(a.dato.mover) || { nodo: {} }).nodo.tipo; if (!tipo) return limpiar();
      a.tipo = tipo;
      a.fantasma = el('div', { class: 'rt-fantasma cat-' + W.BLOQUES[tipo].cat, 'aria-hidden': 'true' }, [IC.nodo(tipo), el('span', { text: W.BLOQUES[tipo].etiqueta })]);
      a.marca = el('div', { class: 'rt-marca', 'aria-hidden': 'true' });
      document.body.appendChild(a.fantasma); a.origen.classList.add('arrastrando'); document.documentElement.classList.add('rt-arrastrando');
      colocar(a.x, a.y);
    }
    function colocar(x, y) {
      a.fantasma.style.transform = 'translate(' + (x + 10) + 'px,' + (y - 22) + 'px) rotate(-3deg)';
      document.querySelectorAll('.sobre').forEach(function (z) { z.classList.remove('sobre'); });
      a.zona = null; a.marca.remove();
      var bajo = document.elementFromPoint(x, y), z = bajo && bajo.closest('#rt-programa .bl-hijos, #rt-programa');
      while (z) {
        var padre = z.getAttribute('data-drop');
        var nodoPadre = padre ? buscarNodo(padre).nodo : null;
        var dentro = a.dato.mover && nodoPadre && (nodoPadre.id === a.dato.mover || contiene(buscarNodo(a.dato.mover).nodo, nodoPadre.id));
        if (!dentro && puedeContener(nodoPadre, a.tipo)) break;
        z = z.id === 'rt-programa' ? null : z.parentElement.closest('.bl-hijos, #rt-programa');
      }
      if (!z) return;
      a.zona = z; a.indice = indiceEn(z, y); z.classList.add('sobre');
      var hijos = Array.prototype.filter.call(z.children, function (c) { return c.classList.contains('bl'); });
      z.insertBefore(a.marca, hijos[a.indice] || null);
    }
    window.addEventListener('pointermove', function (e) {
      if (!a || e.pointerId !== a.id) return;
      a.x = e.clientX; a.y = e.clientY;
      if (!a.fantasma) {
        var d = Math.hypot(e.clientX - a.x0, e.clientY - a.y0);
        if (a.tactil) { if (d > 10) limpiar(); return; }
        if (d < 6) return;
        empezar(); return;
      }
      colocar(e.clientX, e.clientY);
      if (e.clientY < 70) window.scrollBy(0, -14); else if (e.clientY > window.innerHeight - 70) window.scrollBy(0, 14);
    });
    window.addEventListener('pointerup', function (e) {
      if (!a || e.pointerId !== a.id) return;
      var hecho = a.fantasma && a.zona ? { dato: a.dato, padre: a.zona.getAttribute('data-drop') || null, indice: a.indice } : null;
      limpiar();
      if (!hecho) return;
      if (hecho.dato.nuevo) añadir(hecho.dato.nuevo, hecho.padre, hecho.indice); else mover(hecho.dato.mover, hecho.padre, hecho.indice);
    });
    window.addEventListener('pointercancel', limpiar);
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') limpiar(); });
    document.addEventListener('touchmove', function (e) { if (a && a.fantasma) e.preventDefault(); }, { passive: false });
    return {
      reciente: function () { return Date.now() - fin < 350; },
      activar: function (nodo, dato) {
        nodo.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        nodo.addEventListener('pointerdown', function (e) {
          if (e.button > 0 || (e.target !== nodo && e.target.closest('button, input, select, textarea') && e.target.closest('button, input, select, textarea') !== nodo)) return;
          limpiar();
          a = { id: e.pointerId, origen: nodo, dato: dato, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, tactil: e.pointerType === 'touch' };
          if (a.tactil) a.espera = setTimeout(empezar, 280);
        });
      }
    };
  })();

  /* ── Campos de parámetros ── */
  function nombresVarsUsados() {
    var out = {};
    (function rec(l) { l.forEach(function (b) { if (b.params && b.params.variable && W.SLUG.test(b.params.variable)) out[b.params.variable] = 1; rec(b.hijos || []); }); })(prog.bloques);
    return Object.keys(out);
  }
  function swatches(b, p) {
    var cont = el('div', { class: 'bl-sw', role: 'group', 'aria-label': p.nombre }), actual = (b.params[p.k] || '').toUpperCase();
    if (p.opc) cont.appendChild(el('button', { type: 'button', class: 'bl-sin', 'aria-pressed': String(actual === ''), text: 'Sin color', onclick: function () { snapshot(); b.params[p.k] = ''; cambiado(true); } }));
    W.COLORES.forEach(function (c) {
      var btn = el('button', { type: 'button', title: c[1], 'aria-label': c[1], 'aria-pressed': String(actual === c[0]), onclick: function () { snapshot(); b.params[p.k] = c[0]; cambiado(true); } });
      btn.style.background = c[0]; cont.appendChild(btn);
    });
    if (etapaActual() === 'pro') cont.appendChild(el('input', { type: 'color', 'aria-label': p.nombre + ' (personalizado)', value: /^#[0-9a-f]{6}$/i.test(actual) ? actual : '#ffffff', onchange: function (e) { snapshot(); b.params[p.k] = e.target.value.toUpperCase(); cambiado(true); } }));
    return cont;
  }
  /* Selector visual de iconos (toda la biblioteca de la web) o de dibujos, con buscador */
  function galeria(b, p, valor) {
    var caja = el('div', { class: 'bl-gal' }), rejilla = el('div', { class: 'bl-gal-r', role: 'group', 'aria-label': p.nombre });
    var buscar = el('input', { type: 'search', class: 'bl-gal-b', placeholder: 'Buscar…', 'aria-label': 'Buscar ' + p.nombre.toLowerCase() });
    function pintar() {
      var q = buscar.value.trim().toLowerCase(); rejilla.textContent = '';
      p.op.filter(function (o) { return !q || o === '' || String((p.lbl && p.lbl[o]) || o).toLowerCase().indexOf(q) >= 0; }).forEach(function (o) {
        var nombre = (p.lbl && p.lbl[o]) || o;
        var bt = el('button', { type: 'button', title: nombre, 'aria-label': nombre, 'aria-pressed': String(o === valor), onclick: function () { snapshot(); b.params[p.k] = o; cambiado(true); } });
        if (o === '') bt.appendChild(el('span', { class: 'bl-gal-sin', text: 'Sin icono' }));
        else { var im = el('img', { alt: '', width: '28', height: '28' }); im.src = p.dib ? W.imgSrc(o) : W.icoSrc(o, '#4A2A9E'); bt.appendChild(im); }
        rejilla.appendChild(bt);
      });
    }
    buscar.addEventListener('input', pintar); pintar();
    if (p.op.length > 24) caja.appendChild(buscar);
    caja.appendChild(rejilla);
    return caja;
  }
  function campo(b, p) {
    var id = 'p-' + b.id + '-' + p.k, valor = b.params[p.k] == null ? '' : b.params[p.k], ctl;
    if (p.t === 'color') ctl = swatches(b, p);
    else if (p.t === 'sel' && (p.ico || p.dib)) ctl = galeria(b, p, valor);
    else if (p.t === 'sel') {
      ctl = el('select', { id: id, onchange: function (e) { snapshot(); b.params[p.k] = e.target.value; cambiado(p.k === 'fuente' && b.tipo === 'imagen' ? false : false); } },
        p.op.map(function (o) { return el('option', { value: o, text: (p.lbl && p.lbl[o]) || o, selected: o === valor }); }));
    } else if (p.t === 'ref') {
      var nombres = ev ? ev.nombres : [];
      var ops = [el('option', { value: '', text: '— elige un elemento —' })].concat(nombres.map(function (n) { return el('option', { value: n, text: n, selected: n === valor }); }));
      if (valor && nombres.indexOf(valor) < 0) ops.push(el('option', { value: valor, text: valor + ' (no existe)', selected: true }));
      ctl = el('select', { id: id, onchange: function (e) { snapshot(); b.params[p.k] = e.target.value; cambiado(false); } }, ops);
      if (!nombres.length) return el('div', { class: 'bl-p' }, [el('label', { text: p.nombre }), ctl, el('small', { class: 'rt-nota', text: 'Ponle un nombre a un elemento («Más opciones») para poder elegirlo aquí.' })]);
    } else if (p.t === 'area') {
      ctl = el('textarea', { id: id, maxlength: '500', oninput: function (e) { b.params[p.k] = e.target.value; cambiado(false, true); } }); ctl.value = valor;
    } else if (p.t === 'var') {
      ctl = el('input', { id: id, type: 'text', maxlength: '16', list: 'pj-vars', value: valor, placeholder: 'puntos', onchange: function (e) { var v = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^[^a-z]+/, ''); e.target.value = v; b.params[p.k] = v; cambiado(true); } });
    } else if (p.t === 'nombre') {
      ctl = el('input', { id: id, type: 'text', maxlength: '16', value: valor, placeholder: 'p. ej. gato', onchange: function (e) { var v = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^[^a-z]+/, ''); e.target.value = v; snapshot(); b.params[p.k] = v; cambiado(true); } });
    } else {
      ctl = el('input', { id: id, type: p.t === 'num' ? 'number' : 'text', maxlength: '120', value: valor, min: p.min, max: p.max, oninput: function (e) { b.params[p.k] = e.target.value; cambiado(false, true); } });
    }
    return el('div', { class: 'bl-p' + (p.ico || p.dib ? ' bl-p-gal' : '') }, [p.t === 'color' || p.ico || p.dib ? el('label', { text: p.nombre }) : el('label', { for: id, text: p.nombre }), ctl]);
  }

  function resumenDe(b) {
    var d = W.BLOQUES[b.tipo];
    return d.params.filter(function (p) { return !p.av && p.t !== 'color' && b.params[p.k]; }).slice(0, 3).map(function (p) {
      var v = String(b.params[p.k]); if (p.lbl && p.lbl[v]) v = p.lbl[v];
      v = v.replace(/\s+/g, ' ');
      return v.length > 24 ? v.slice(0, 23) + '…' : v;
    }).join(' · ');
  }
  function botonBloque(icono, etiqueta, accion, desactivado) {
    return el('button', { type: 'button', class: 'bl-btn', 'aria-label': etiqueta, title: etiqueta, disabled: !!desactivado, onclick: accion }, [IC.nodo(icono)]);
  }
  function pintarBloque(b, hermanos, i) {
    var d = W.BLOQUES[b.tipo], abierto = !!abiertos[b.id];
    var card = el('div', { class: 'bl cat-' + d.cat + (destino === b.id ? ' destino' : '') + (abierto ? ' abierto' : ''), 'data-id': b.id, 'data-tipo': b.tipo });
    var basicos = d.params.filter(function (p) { return !p.av; }), avanz = d.params.filter(function (p) { return p.av; });
    var nombre = [el('span', { class: 'bl-ico' }, [IC.nodo(b.tipo)]), el('span', { class: 'bl-textos' }, [el('span', { class: 'bl-tit', text: d.etiqueta }), el('span', { class: 'bl-resumen', text: resumenDe(b) })])];
    var titulo = d.params.length
      ? el('button', { type: 'button', class: 'bl-abrir', 'aria-expanded': String(abierto), title: abierto ? 'Guardar los cambios y cerrar' : 'Cambiar este bloque', onclick: function () { if (arrastre.reciente()) return; abiertos[b.id] = !abiertos[b.id]; FX.sonar('abrir'); pintarPrograma(); var n = tarjetaDe(b.id); if (n) n.querySelector('.bl-abrir').focus(); } }, nombre)
      : el('span', { class: 'bl-abrir fijo' }, nombre);
    if (d.params.length && !abierto) titulo.querySelector('.bl-textos').appendChild(el('span', { class: 'bl-toca', text: 'Toca para cambiar' }));
    var cab = el('div', { class: 'bl-cab' }, [
      el('span', { class: 'bl-grip', 'aria-hidden': 'true' }, [IC.nodo('asa')]), titulo,
      el('span', { class: 'bl-est sin', 'data-est': b.id }),
      el('span', { class: 'bl-acciones' }, [
        botonBloque('subir', 'Subir ' + d.etiqueta, function () { subir(b.id, -1); }, i === 0),
        botonBloque('bajar', 'Bajar ' + d.etiqueta, function () { subir(b.id, 1); }, i === hermanos.length - 1),
        botonBloque('duplicar', 'Duplicar ' + d.etiqueta, function () { duplicar(b.id); }),
        botonBloque('quitar', 'Quitar ' + d.etiqueta, function () { quitar(b.id); })])]);
    var grip = cab.querySelector('.bl-grip'); arrastre.activar(grip, { mover: b.id }); arrastre.activar(titulo, { mover: b.id });
    card.appendChild(cab);
    if (abierto && basicos.length) card.appendChild(el('div', { class: 'bl-params' }, basicos.map(function (p) { return campo(b, p); })));
    if (abierto && avanz.length) card.appendChild(el('details', { class: 'bl-av' }, [el('summary', { text: 'Más opciones' }), el('div', { class: 'bl-params-av' }, avanz.map(function (p) { return campo(b, p); }))]));
    card.appendChild(el('p', { class: 'bl-msg', 'data-msg': b.id, hidden: true }));
    if (d.hijos) {
      var zona = el('div', { class: 'bl-hijos', 'data-drop': b.id });
      if (!b.hijos.length) zona.appendChild(el('p', { class: 'rt-vacio', text: 'Suelta bloques aquí' }));
      b.hijos.forEach(function (h, k) { zona.appendChild(pintarBloque(h, b.hijos, k)); });
      card.appendChild(zona);
      card.appendChild(el('button', { type: 'button', class: 'bl-aqui', 'aria-pressed': String(destino === b.id), onclick: function () { destino = destino === b.id ? null : b.id; pintarPrograma(); notaDestino(); } },
        [IC.nodo(destino === b.id ? 'casilla' : 'sumar'), el('span', { text: L.t(destino === b.id ? 'Añadiendo aquí' : 'Añadir aquí') })]));
    }
    return card;
  }
  function indiceEn(zona, y) {
    var hijos = Array.prototype.filter.call(zona.children, function (c) { return c.classList.contains('bl'); });
    for (var i = 0; i < hijos.length; i++) { var r = hijos[i].getBoundingClientRect(); if (y < r.top + r.height / 2) return i; }
    return hijos.length;
  }
  function pintarPrograma() {
    var r = $('#rt-programa'); r.textContent = '';
    var dl = $('#pj-vars'); if (!dl) { dl = el('datalist', { id: 'pj-vars' }); document.body.appendChild(dl); }
    dl.textContent = ''; nombresVarsUsados().forEach(function (v) { dl.appendChild(el('option', { value: v })); });
    if (!prog.bloques.length) r.appendChild(el('p', { class: 'rt-vacio', text: 'Tu programa está vacío. Empieza con «Al abrir la página».' }));
    prog.bloques.forEach(function (b, i) { r.appendChild(pintarBloque(b, prog.bloques, i)); });
    actualizarEstados(); pintarIdeas();
  }

  /* ── Ideas de programación que ya usa el programa ── */
  function pintarIdeas() {
    var ul = $('#rt-ideas'); if (!ul) return;
    var usadas = {};
    (function rec(l, conectado) { l.forEach(function (b) { var c = conectado || b.tipo === 'inicio'; if (c) { usadas[CON.de(b.tipo)] = true; if ((b.hijos || []).length > 1) usadas.secuencia = true; } rec(b.hijos || [], c); }); })(prog.bloques, false);
    var disponibles = {};
    W.catalogo(etapaActual(), !taller && reto.bloques_permitidos && reto.bloques_permitidos.length ? reto.bloques_permitidos : null).forEach(function (t) { disponibles[CON.de(t)] = true; });
    var abierta = ul.getAttribute('data-abierta');
    ul.textContent = '';
    Object.keys(CON.CONCEPTOS).forEach(function (k) {
      if (!disponibles[k] && !usadas[k]) return;
      var c = CON.CONCEPTOS[k];
      ul.appendChild(el('li', {}, [el('button', { type: 'button', class: 'rt-idea' + (usadas[k] ? ' usada' : ''), 'aria-expanded': String(abierta === k), onclick: function () { ul.setAttribute('data-abierta', abierta === k ? '' : k); pintarIdeas(); } },
        [IC.nodo(c.icono), el('span', { text: c.nombre }), usadas[k] ? el('span', { class: 'pjs-oculto', text: '(ya la usas)' }) : null])]));
    });
    var ficha = $('#rt-idea-ficha'), c = CON.CONCEPTOS[abierta];
    ficha.hidden = !c; ficha.textContent = '';
    if (c) ficha.appendChild(el('div', {}, [el('b', { text: c.nombre }), el('p', { text: c.idea }), el('p', { class: 'rt-reto-mini', text: 'Prueba: ' + c.prueba })]));
  }

  /* ── Ver paso a paso: ilumina los bloques en el orden en que se leen ── */
  function pasosDelPrograma() {
    var out = [];
    (function rec(l, cuando) {
      l.forEach(function (b) {
        if (!ev.estado[b.id] || !ev.estado[b.id].conectado) return;
        var d = W.BLOQUES[b.tipo], texto = d.ayuda;
        if (!ev.estado[b.id].completo) texto = 'Aquí me paro: a este bloque le falta algo.';
        else if (b.tipo === 'al_pulsar' || b.tipo === 'al_cambiar') texto = 'Esto no pasa todavía: espera a que ocurra el evento.';
        else if (b.tipo === 'repetir') texto = 'Bucle: lo de dentro se hace ' + (b.params.veces || '?') + ' veces.';
        else if (b.tipo === 'si') texto = 'Pregunta: solo sigo por dentro si se cumple.';
        out.push({ id: b.id, titulo: d.etiqueta, texto: (cuando ? 'Cuando ocurra «' + cuando + '»: ' : '') + texto });
        if (ev.estado[b.id].completo) rec(b.hijos || [], b.tipo === 'al_pulsar' || b.tipo === 'al_cambiar' || b.tipo === 'temporizador' ? d.etiqueta : cuando);
      });
    })(prog.bloques, '');
    return out;
  }
  function pararRecorrido() {
    if (recorrido) clearTimeout(recorrido); recorrido = null;
    document.querySelectorAll('.bl.ejecutando').forEach(function (c) { c.classList.remove('ejecutando'); });
    var b = $('#rt-recorrer'), n = $('#rt-narra');
    if (b) { b.textContent = ''; b.appendChild(IC.nodo('play')); b.appendChild(el('span', { text: L.t('Ver paso a paso') })); }
    if (n) n.hidden = true;
  }
  function recorrer() {
    if (recorrido) return pararRecorrido();
    cambiado(true);
    var pasos = pasosDelPrograma();
    if (!pasos.length) return toast('Pon primero «Al abrir la página» y cuelga bloques dentro.');
    $('#rt-grid').getAttribute('data-vista') !== 'blo' && mostrarVista('blo');
    var b = $('#rt-recorrer'); b.textContent = ''; b.appendChild(IC.nodo('parar')); b.appendChild(el('span', { text: L.t('Parar') }));
    var i = 0;
    (function uno() {
      document.querySelectorAll('.bl.ejecutando').forEach(function (c) { c.classList.remove('ejecutando'); });
      if (i >= pasos.length) return pararRecorrido();
      var p = pasos[i], card = tarjetaDe(p.id), n = $('#rt-narra');
      if (card) { card.classList.add('ejecutando'); card.querySelector('.bl-cab').scrollIntoView({ block: 'center', behavior: FX.quieto() ? 'auto' : 'smooth' }); }
      n.hidden = false; n.textContent = '';
      n.appendChild(el('b', { text: 'Paso ' + (i + 1) + ' de ' + pasos.length + ' · ' + p.titulo })); n.appendChild(el('span', { text: p.texto }));
      FX.sonar('paso'); i += 1;
      recorrido = setTimeout(uno, 1900);
    })();
  }
  function notaDestino() {
    var d = destino ? (buscarNodo(destino) || {}).nodo : null;
    $('#rt-destino-nota').textContent = d ? 'Los bloques nuevos se añaden dentro de «' + W.BLOQUES[d.tipo].etiqueta + '».' : 'Toca un bloque para añadirlo, o arrástralo al programa.';
  }
  var ESTADO_TXT = { ok: 'Conectado', suelto: 'Suelto', incompleto: 'Falta algo', sin_destino: 'Sin destino' };
  var ESTADO_MSG = { suelto: 'Está suelto: no forma parte del programa. Arrástralo dentro de un bloque que lo admita.', incompleto: 'Completa los datos de este bloque.', sin_destino: 'Apunta a un nombre que no existe: ponle ese nombre a un elemento (en «Más opciones»).' };
  function actualizarEstados() {
    if (!ev) return;
    document.querySelectorAll('[data-est]').forEach(function (s) {
      var st = ev.estado[s.getAttribute('data-est')]; if (!st) return;
      var card = s.closest('.bl'), msg = card.querySelector('[data-msg]');
      card.classList.remove('estado-suelto', 'estado-incompleto', 'estado-ok', 'estado-sin_destino'); card.classList.add('estado-' + st.motivo);
      s.className = 'bl-est ' + (st.motivo === 'ok' ? 'ok' : st.motivo === 'suelto' ? 'suelto' : 'incompleto'); s.textContent = ESTADO_TXT[st.motivo] || '';
      if (msg) { msg.hidden = st.motivo === 'ok'; msg.textContent = ESTADO_MSG[st.motivo] || ''; }
    });
  }

  /* Pasos automáticos: cada requisito se convierte en un paso que se abre al terminar el anterior.
     Así todos los retos guían a la niña o al niño de uno en uno, aunque el reto no traiga pasos escritos a mano. */
  var EFECTO_BLOQUE = { mensaje: 'mostrar_mensaje', sonido: 'sonido' };
  function pasosAutomaticos(requisitos) {
    var pasos0 = [], pideInicio = requisitos.some(function (q) { return q.tipo === 'bloque' && q.bloque === 'inicio'; });
    if (!pideInicio && !prog.bloques.some(function (b) { return b.tipo === 'inicio'; })) pasos0.push({ titulo: 'Paso 1 · Empieza', instruccion: 'Busca «Al abrir la página» en «Eventos» y ponlo en tu programa. Todo lo demás va dentro.', requisitos: [],
      ya: function () { return prog.bloques.some(function (b) { return b.tipo === 'inicio'; }); } });
    return pasos0.concat(requisitos.map(function (q, i) {
      var txt = '', d = q.bloque && W.BLOQUES[q.bloque];
      if (q.tipo === 'bloque' && d) {
        txt = 'Busca «' + d.etiqueta + '» en «' + L.t(CAT_NOMBRE[d.cat] || '') + '» y ponlo en tu programa.';
        if (d.soloEn && d.soloEn.length) txt += ' Va dentro de ' + d.soloEn.map(function (t) { return '«' + W.BLOQUES[t].etiqueta + '»'; }).join(' o ') + '.';
        var pr = q.params || {};
        if (pr.texto) txt += ' Escribe algo dentro.';
        if (pr.color) txt += ' Elige otro color.';
      } else if (q.tipo === 'orden' && Array.isArray(q.orden)) {
        txt = 'Pon los bloques en este orden: ' + q.orden.map(function (t) { return W.BLOQUES[t] ? '«' + W.BLOQUES[t].etiqueta + '»' : t; }).join(', luego ') + '.';
      } else if (q.tipo === 'resultado' && q.tipo_nodo && W.BLOQUES[q.tipo_nodo]) {
        txt = 'Pon ' + (q.min > 1 ? 'al menos ' + q.min + ' bloques' : 'un bloque') + ' «' + W.BLOQUES[q.tipo_nodo].etiqueta + '» en tu programa.';
      } else if (q.tipo === 'resultado') {
        var eb = EFECTO_BLOQUE[q.efecto], de = eb && W.BLOQUES[eb];
        txt = de ? 'Añade «' + de.etiqueta + '» dentro de «Al pulsar». Después pulsa «Ver paso a paso» para comprobarlo.' : 'Mira cómo queda tu página y cambia lo que haga falta. Pulsa «Ver paso a paso» para comprobarlo.';
      }
      if (q.pista) txt = q.pista;
      return { auto: !q.pista, titulo: 'Paso ' + (i + 1 + pasos0.length) + ' · ' + reqEtiqueta(q), instruccion: txt || 'Cumple este requisito con tus bloques.', requisitos: [q.id] };
    }));
  }

  /* Bloque con el que se cumple un requisito (para señalarlo, sin depender del idioma) */
  var DE_EFECTO = { mensaje: 'mostrar_mensaje', sonido: 'sonido', animar: 'animar', texto: 'cambiar_texto', imagen: 'cambiar_imagen', fondo: 'cambiar_fondo', color: 'cambiar_color', ocultar: 'mostrar_ocultar', variable: 'sumar' };
  function bloqueDe(q) {
    if (q.id === '__inicio') return 'inicio';
    return q.bloque || DE_EFECTO[q.efecto] || q.tipo_nodo || { fondo_cambiado: 'fondo', boton_responde: 'mostrar_mensaje' }[q.resultado] || null;
  }

  /* ── Requisitos y pasos ── */
  function pintarRequisitos() {
    if (taller) return;
    var lista = $('#rt-lista'), modal = reto.modalidad, norm = W.normalizarReto(reto), res = {};
    ev.requisitos.forEach(function (r) { res[r.id] = r; });
    lista.textContent = '';
    var visibles = norm.requisitos, pasos = $('#rt-pasos'), actual = -1;
    var guia = modal === 'evaluacion' ? null : (modal === 'guiado' && Array.isArray(reto.pasos) && reto.pasos.length ? reto.pasos : pasosAutomaticos(norm.requisitos));
    if (guia && guia.length) {
      pasos.hidden = false; pasos.textContent = '';
      var hechos = guia.map(function (p) { if (p.ya) return p.ya(); return p.requisitos.every(function (id) { return res[id] && res[id].ok; }); });
      actual = hechos.indexOf(false); if (actual < 0) actual = guia.length;
      guia.forEach(function (p, i) {
        pasos.appendChild(el('div', { class: 'rt-paso ' + (p.auto ? 'auto ' : '') + (i < actual ? 'hecho' : i === actual ? 'actual' : '') }, [el('span', { class: 'n', text: i < actual ? '✓' : String(i + 1) }), el('div', {}, [el('b', { text: p.titulo }), i <= actual ? el('span', { text: p.instruccion }) : null])]));
      });
      var vis = {}; guia.forEach(function (p, i) { if (i <= actual) p.requisitos.forEach(function (id) { vis[id] = true; }); });
      visibles = norm.requisitos.filter(function (q) { return vis[q.id]; });
      if (guia[0].ya) { res.__inicio = { ok: guia[0].ya(), detalle: '' }; visibles = [{ id: '__inicio', etiqueta: 'Empezar con «Al abrir la página»' }].concat(visibles); }
    }
    var oculto = modal === 'evaluacion';
    visibles.forEach(function (q) {
      var r = res[q.id] || { ok: false, detalle: '' };
      lista.appendChild(el('li', { class: !oculto && r.ok ? 'ok' : '', 'data-bloque': bloqueDe(q) }, [el('span', { class: 'caja', 'aria-hidden': 'true', text: '✓' }), el('div', { class: 'txt' }, [
        el('b', { text: reqEtiqueta(q) }), !oculto && r.ok ? el('span', { class: 'pjs-oculto', text: 'Cumplido' }) : null,
        !oculto && !r.ok && r.detalle && contar(prog.bloques) > 1 ? el('small', { class: 'pista', text: r.detalle }) : null,
        !oculto && !r.ok && q.pista && contar(prog.bloques) < 2 ? el('small', { text: q.pista }) : null])]));
    });
    ['min_bloques', 'bloques_no_permitidos'].forEach(function (id) {
      var r = res[id]; if (!r || oculto) return;
      lista.appendChild(el('li', { class: r.ok ? 'ok' : '' }, [el('span', { class: 'caja', 'aria-hidden': 'true', text: '✓' }),
        el('div', { class: 'txt' }, [el('b', { text: id === 'min_bloques' ? 'Usa al menos ' + reto.min_bloques + ' bloques' : 'Solo bloques permitidos' }), !r.ok ? el('small', { class: 'pista', text: r.detalle }) : null])]));
    });
    if (!oculto) {
      var ahoraOk = {}, nuevos = [];
      ev.requisitos.forEach(function (r) { if (r.ok) { ahoraOk[r.id] = true; if (cumplidosAntes && !cumplidosAntes[r.id]) nuevos.push(r.id); } });
      cumplidosAntes = ahoraOk;
      Array.prototype.forEach.call(lista.children, function (li, i) {
        if (visibles[i] && nuevos.indexOf(visibles[i].id) >= 0) { li.classList.add('logrado'); FX.chispas(li.querySelector('.caja'), { cantidad: 18, fuerza: 5 }); }
      });
      if (nuevos.length && !ev.superado) FX.sonar('logro');
    }
    $('#rt-contador').textContent = oculto ? ev.total + ' req.' : ev.cumplidos + '/' + ev.total;
    $('#rt-barra').style.width = (oculto ? 0 : (ev.total ? ev.cumplidos * 100 / ev.total : 0)) + '%';
    $('#rt-modal-nota').textContent = ev.superado && !oculto ? '¡Reto superado!' : '';
  }

  /* ── Vista previa: la página se pinta como datos dentro de un marco sin permisos ── */
  function enviarVista(salida) {
    var f = $('#rt-vista'), txt = JSON.stringify(salida);
    if (txt === ultimaSalida && vistaLista) return;
    ultimaSalida = txt;
    if (!vistaLista || !f.contentWindow) { vistaPendiente = salida; return; }
    f.contentWindow.postMessage({ salida: salida, idioma: idiomaWeb() }, '*');
  }
  function idiomaWeb() { try { return (window.PJIdioma && PJIdioma.actual) || document.documentElement.lang || 'es'; } catch (e) { return 'es'; } }
  window.addEventListener('message', function (e) {
    var f = $('#rt-vista');
    if (!f || e.source !== f.contentWindow || !e.data || !e.data.pjListo) return;
    vistaLista = true;
    if (vistaPendiente) { f.contentWindow.postMessage({ salida: vistaPendiente, idioma: idiomaWeb() }, '*'); vistaPendiente = null; }
  });

  /* ── Ciclo de cambio ── */
  function cambiado(estructural, tecleando) {
    clearTimeout(temporizador);
    if (estructural && recorrido) pararRecorrido();
    var ahora = function () {
      var antes = ev && ev.nombres ? ev.nombres.join(',') : '';
      ev = W.evaluar(reto, prog);
      if (!estructural && ev.nombres.join(',') !== antes) { pintarPrograma(); }
      pintarRequisitos(); actualizarEstados(); enviarVista(ev.salida);
      persistir(); pintarIdeas();
      var res = tecleando && document.activeElement && document.activeElement.closest && document.activeElement.closest('.bl');
      if (res) { var o = buscarNodo(res.getAttribute('data-id')); if (o) res.querySelector('.bl-resumen').textContent = resumenDe(o.nodo); }
      if (!taller) {
        $('#rt-entregar').textContent = L.t(ev.superado ? '¡Terminar el reto!' : 'Terminar el reto');
        if (ev.superado && reto.modalidad !== 'evaluacion' && !celebrado) { celebrado = true; celebrar(); }
        if (!ev.superado) celebrado = false;
      }
    };
    if (estructural) { pintarPrograma(); notaDestino(); ahora(); }
    else temporizador = setTimeout(ahora, tecleando ? 160 : 0);
  }
  function persistir() {
    if (taller) {
      var p = proyectoActual(); if (!p) return;
      p.prog = prog; p.t = Date.now(); guardarProyectos();
    } else guardar('l', 'pj-code-prog-' + reto.codigo, JSON.stringify(prog));
  }

  /* ── Celebración (sin comprobantes) ── */
  function confeti() { FX.fiesta(); }
  function siguienteReto() {
    var l = logros();
    var cand = BASE.BASE.filter(function (r) { return r.etapa === reto.etapa && r.codigo !== reto.codigo && !(l[r.codigo] && l[r.codigo].superado); });
    return cand[0] || null;
  }
  function ideasUsadas() {
    var u = {};
    (ev.programa ? ev.programa.bloques : []).forEach(function rec(b) { if (ev.estado[b.id] && ev.estado[b.id].ejecutable) u[CON.CONCEPTOS[CON.de(b.tipo)].nombre.toLowerCase()] = true; (b.hijos || []).forEach(rec); });
    return Object.keys(u);
  }
  function enviaADocente() { return reto.origen === 'centro'; }
  function celebrar(desdeBoton) {
    var nuevo = guardarLogro(reto, ev);
    var dlg = $('#rt-dlg'), c = $('#rt-dlg-c'); c.textContent = '';
    $('#rt-dlg-t').textContent = '¡Enhorabuena!';
    var total = Object.keys(logros()).filter(function (k) { return logros()[k].superado; }).length;
    var sig = enviaADocente() ? null : siguienteReto();
    c.appendChild(el('div', { class: 'rt-celebra' }, [el('div', { class: 'rt-trofeo', 'aria-hidden': 'true' }, [IC.nodo('estrella')]), el('h3', { text: 'Has superado «' + reto.nombre + '»' }),
      el('p', { text: ev.cumplidos + ' de ' + ev.total + ' requisitos cumplidos.' + (nuevo ? '' : ' Ya lo tenías superado: ¡sigue mejorándolo!') }),
      el('p', { class: 'rt-aprendido', text: 'Has practicado: ' + ideasUsadas().join(', ') + '.' }),
      el('p', { class: 'rt-nota', text: 'Tu progreso se guarda en este navegador. Retos superados: ' + total + '.' })]));
    var acc = el('div', { class: 'rt-dlg-acc' });
    if (enviaADocente()) acc.appendChild(el('button', { class: 'pjs-btn or', type: 'button', text: 'Enviar a mi profe', onclick: function () { abrirEnvio(); } }));
    else if (sig) acc.appendChild(el('a', { class: 'pjs-btn or', href: '/code/retos/' + sig.codigo, text: 'Siguiente reto' }));
    acc.appendChild(el('button', { class: 'pjs-btn ol', type: 'button', text: 'Seguir editando', onclick: function () { dlg.close(); } }));
    acc.appendChild(el('a', { class: 'pjs-btn ol', href: '/code#retos', text: 'Mis retos' }));
    c.appendChild(acc);
    if (!dlg.open) dlg.showModal();
    confeti();
    void desdeBoton;
  }
  function terminar() {
    if (ev.superado) return celebrar(true);
    var dlg = $('#rt-dlg'), c = $('#rt-dlg-c'); c.textContent = '';
    var falta = ev.total - ev.cumplidos;
    $('#rt-dlg-t').textContent = reto.modalidad === 'evaluacion' ? 'Resultado' : 'Casi';
    c.appendChild(el('p', { class: 'pjs-aviso info', text: ev.cumplidos + ' de ' + ev.total + ' requisitos cumplidos. Te ' + (falta === 1 ? 'falta 1.' : 'faltan ' + falta + '.') }));
    if (reto.modalidad === 'evaluacion') {
      var ul = el('ul', { class: 'pjs-req' }); var norm = W.normalizarReto(reto);
      ev.requisitos.forEach(function (q) { var b = norm.requisitos.filter(function (x) { return x.id === q.id; })[0]; ul.appendChild(el('li', { class: q.ok ? 'ok' : '' }, [el('span', { class: 'caja', text: '✓' }), el('div', { class: 'txt' }, [el('b', { text: b ? reqEtiqueta(b) : q.id }), q.ok ? null : el('small', { class: 'pista', text: q.detalle })])])); });
      c.appendChild(ul);
    }
    var acc = el('div', { class: 'rt-dlg-acc' });
    if (enviaADocente()) acc.appendChild(el('button', { class: 'pjs-btn or', type: 'button', text: 'Enviar a mi profe igualmente', onclick: function () { abrirEnvio(); } }));
    acc.appendChild(el('button', { class: 'pjs-btn ol', type: 'button', text: 'Seguir editando', onclick: function () { dlg.close(); } }));
    c.appendChild(acc);
    guardarLogro(reto, ev);
    dlg.showModal();
  }

  /* ── Envío al docente (solo retos de un centro) ── */
  function abrirEnvio() {
    var dlg = $('#rt-dlg'), c = $('#rt-dlg-c'); c.textContent = '';
    $('#rt-dlg-t').textContent = 'Enviar a mi profe';
    var idc = null;
    c.appendChild(el('p', { text: 'Tu profe verá cuántos requisitos has cumplido y tu página.' }));
    if (reto.pide_identificador) {
      idc = el('input', { type: 'text', id: 'rt-ident', maxlength: '40', autocomplete: 'off', placeholder: 'Ej.: 3A-14' });
      c.appendChild(el('div', { class: 'pjs-campo' }, [el('label', { for: 'rt-ident', text: 'Código de clase que te ha dado tu profe' }), idc, el('small', { text: 'No escribas tu nombre ni tu correo.' })]));
    }
    var msg = el('p', { class: 'pjs-aviso mal', role: 'alert', hidden: true }); c.appendChild(msg);
    var enviar = el('button', { class: 'pjs-btn or', type: 'button', text: 'Enviar' });
    enviar.addEventListener('click', function () {
      var ident = idc ? idc.value.trim() : '';
      if (reto.pide_identificador && !ident) { msg.hidden = false; msg.textContent = 'Escribe el código de clase que te ha dado tu profe.'; return; }
      enviar.disabled = true; enviar.textContent = 'Enviando…';
      enviarEntrega(ident).then(function () {
        c.textContent = '';
        c.appendChild(el('div', { class: 'rt-celebra' }, [el('div', { class: 'grande', 'aria-hidden': 'true', text: '📨' }), el('h3', { text: '¡Enviado!' }), el('p', { text: 'Tu profe ya puede ver tu reto. Puedes seguir mejorándolo y volver a enviarlo.' })]));
        c.appendChild(el('div', { class: 'rt-dlg-acc' }, [el('button', { class: 'pjs-btn ol', type: 'button', text: 'Cerrar', onclick: function () { dlg.close(); } })]));
      }).catch(function (e) { enviar.disabled = false; enviar.textContent = 'Enviar'; msg.hidden = false; msg.textContent = e && e.mensaje ? e.mensaje : 'No se pudo enviar. Inténtalo otra vez.'; });
    });
    c.appendChild(el('div', { class: 'rt-dlg-acc' }, [enviar, el('button', { class: 'pjs-btn ol', type: 'button', text: 'Cancelar', onclick: function () { dlg.close(); } })]));
    c.appendChild(el('p', { class: 'rt-nota', text: 'Se guarda un identificador aleatorio y tu código de clase, sin nombre ni correo. No escribas datos personales en tu página.' }));
    if (!dlg.open) dlg.showModal();
  }
  function enviarEntrega(ident) {
    return fetch('/api/code/retos/' + encodeURIComponent(reto.codigo) + '/entregas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ intento: intento, programa: prog, identificador: ident, acceso: acceso }) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok) {
            var m = { identificador_obligatorio: 'Escribe el código de clase que te ha dado tu profe.', identificador_no_valido: 'Ese código no es válido. Usa solo letras, números y guiones; sin nombre ni correo.', intentos_agotados: 'Ya has usado todos los intentos de esta evaluación.', actividad_saturada: 'Hay mucha gente enviando ahora mismo. Prueba en unos minutos.', reto_no_encontrado: 'Este reto ya no está abierto.' };
            var e = new Error(d.error); e.mensaje = m[d.error]; throw e;
          }
          return d;
        });
      });
  }

  /* ── Taller libre: proyectos locales ── */
  function proyectoActual() { return proyectos.filter(function (p) { return p.id === proyectoId; })[0] || null; }
  function guardarProyectos() { if (!guardar('l', 'pj-code-proyectos', JSON.stringify(proyectos.slice(0, 40)))) toast('No se puede guardar en este navegador: descarga una copia.'); guardar('l', 'pj-code-taller-actual', proyectoId); }
  function pintarProyectos() {
    var ul = $('#rt-plista'); ul.textContent = '';
    proyectos.slice().sort(function (a, b) { return b.t - a.t; }).forEach(function (p) {
      ul.appendChild(el('li', {}, [el('button', { type: 'button', 'aria-current': String(p.id === proyectoId), text: (p.etapa === 'pro' ? 'PRO · ' : 'KIDS · ') + p.nombre, onclick: function () { abrirProyecto(p.id); } })]));
    });
    var p = proyectoActual();
    $('#rt-pnombre').value = p ? p.nombre : ''; $('#rt-petapa').value = p ? p.etapa : 'kids';
    $('#rt-titulo').textContent = p ? p.nombre : 'Taller libre';
  }
  function nuevoProyecto(nombre, etapa, programa) {
    var p = { id: idLocal(), nombre: nombre || 'Mi proyecto', etapa: etapa || 'kids', prog: programa || { bloques: [] }, t: Date.now() };
    proyectos.unshift(p); abrirProyecto(p.id); return p;
  }
  function abrirProyecto(id) {
    proyectoId = id; var p = proyectoActual(); if (!p) return;
    prog = W.sanear(p.prog).programa; historial = []; rehechos = []; abiertos = {}; cumplidosAntes = null; botonesHistorial();
    conInicio(prog);
    var primero = prog.bloques.filter(function (b) { return b.tipo === 'inicio'; })[0]; destino = primero ? primero.id : null;
    guardar('l', 'pj-code-taller-actual', proyectoId);
    pintarProyectos(); pintarPaleta(); cambiado(true);
  }
  function descargar(nombre, tipo, contenido) {
    var a = el('a', { href: URL.createObjectURL(new Blob([contenido], { type: tipo })), download: nombre }); document.body.appendChild(a); a.click(); a.remove();
  }
  function nombreArchivo(p) { return (p.nombre || 'proyecto').toLowerCase().replace(/[^a-z0-9áéíóúñü]+/gi, '-').replace(/^-|-$/g, '') || 'proyecto'; }
  function exportarHTML() {
    var p = proyectoActual(); if (!p) return;
    var safe = function (s) { return s.replace(/<\/script/gi, '<\\/script'); };
    var texto = function (u) { return fetch(u).then(function (r) { return r.text(); }); }, usados = {};
    JSON.stringify(ev.salida, function (k, v) { if (k === 'fuente' && typeof v === 'string' && W.IMAGENES[W.imgClave(v)]) usados[W.imgClave(v)] = 1; else if (v && v.t === 'cambiar_imagen') usados[W.imgClave(v.fuente || v.v)] = 1; return v; });
    var claves = Object.keys(usados);
    Promise.all([texto('/code/web-engine.js'), texto('/code/vista.js')].concat(claves.map(function (k) { return texto(W.imgSrc(k)); }))).then(function (a) {
      var dibujos = {}; claves.forEach(function (k, i) { dibujos[k] = 'data:image/svg+xml,' + encodeURIComponent(a[i + 2]); });
      var datos = JSON.stringify(W.traducirSalida ? W.traducirSalida(ev.salida, idiomaWeb()) : ev.salida).replace(/</g, '\\u003c');
      var titulo = p.nombre.replace(/[<>&"]/g, '');
      var html = '<!doctype html><html lang="' + idiomaWeb() + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + titulo + '</title></head><body>' +
        '<script>' + safe(a[0]) + '<\/script><script>' + safe(a[1]) + '<\/script><script type="application/json" id="pj-datos">' + datos + '<\/script>' +
        '<script>Object.assign(PJWeb.datosImg, ' + JSON.stringify(dibujos) + ');PJVista.montar(document, JSON.parse(document.getElementById("pj-datos").textContent));<\/script></body></html>';
      descargar(nombreArchivo(p) + '.html', 'text/html;charset=utf-8', html);
      toast('Página descargada: ábrela con tu navegador.');
    }).catch(function () { toast('No se pudo preparar la descarga.'); });
  }
  function iniciarTaller() {
    taller = true;
    reto = { codigo: 'TALLER', nombre: 'Taller libre', etapa: 'pro', modalidad: 'libre', requisitos: [] };
    proyectos = leerJSON('pj-code-proyectos', []).filter(function (p) { return p && typeof p.id === 'string' && p.prog; });
    document.title = 'Taller libre · Placeta Junior Code';
    $('#rt-estado').parentNode.hidden = true; $('#rt-app').hidden = false;
    $('#rt-chips').appendChild(el('span', { class: 'pjs-chip pro', text: 'Taller libre' }));
    $('#rt-titulo').textContent = 'Taller libre';
    $('#rt-objetivo').textContent = 'Crea lo que quieras: sin requisitos, sin prisa. Personaliza colores, letras, animaciones y más.';
    $('#rt-card-req').hidden = true; $('#rt-card-taller').hidden = false;
    $('#rt-tab-req').textContent = 'Proyectos'; $('#rt-entregar').hidden = true;
    $('#rt-priv').textContent = 'Tus proyectos se guardan solo en este navegador. Descarga una copia o la página para llevártelos.';
    var actual = leer('l', 'pj-code-taller-actual');
    pintarPaleta();
    if (!proyectos.length) nuevoProyecto('Mi primer proyecto', 'kids'); else abrirProyecto(proyectos.filter(function (p) { return p.id === actual; })[0] ? actual : proyectos[0].id);
    $('#rt-pnombre').addEventListener('input', function (e) { var p = proyectoActual(); if (p) { p.nombre = e.target.value || 'Mi proyecto'; $('#rt-titulo').textContent = p.nombre; guardarProyectos(); pintarProyectos(); $('#rt-pnombre').focus(); } });
    $('#rt-petapa').addEventListener('change', function (e) { var p = proyectoActual(); if (p) { p.etapa = e.target.value; guardarProyectos(); pintarProyectos(); pintarPaleta(); pintarPrograma(); } });
    $('#rt-pnuevo').addEventListener('click', function () { nuevoProyecto('Proyecto ' + (proyectos.length + 1), proyectoActual() ? proyectoActual().etapa : 'kids'); });
    $('#rt-pdup').addEventListener('click', function () { var p = proyectoActual(); if (p) nuevoProyecto(p.nombre + ' (copia)', p.etapa, JSON.parse(JSON.stringify(p.prog))); });
    $('#rt-pborrar').addEventListener('click', function () {
      var p = proyectoActual(); if (!p || !confirm('¿Borrar «' + p.nombre + '»? No se puede deshacer.')) return;
      proyectos = proyectos.filter(function (x) { return x.id !== p.id; });
      if (!proyectos.length) nuevoProyecto('Mi primer proyecto', 'kids'); else { guardarProyectos(); abrirProyecto(proyectos[0].id); }
    });
    $('#rt-pexportar').addEventListener('click', function () { var p = proyectoActual(); if (p) descargar(nombreArchivo(p) + '.pjcode.json', 'application/json', JSON.stringify({ pjcode: 1, nombre: p.nombre, etapa: p.etapa, prog: prog })); });
    $('#rt-pexportar-html').addEventListener('click', exportarHTML);
    $('#rt-pimportar').addEventListener('change', function (e) {
      var f = e.target.files[0]; if (!f) return;
      if (f.size > 400000) return toast('El archivo es demasiado grande.');
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var d = JSON.parse(rd.result);
          if (!d || d.pjcode !== 1) throw new Error('formato');
          var s = W.sanear(d.prog);
          nuevoProyecto(String(d.nombre || 'Proyecto importado').slice(0, 60), d.etapa === 'pro' ? 'pro' : 'kids', s.programa);
          toast('Proyecto abierto.');
        } catch (x) { toast('Ese archivo no es un proyecto de Placeta Junior Code.'); }
        e.target.value = '';
      };
      rd.readAsText(f);
    });
    montarComun();
  }

  /* ── Arranque común ── */
  function montarComun() {
    L.traducir();
    ajustarAltura(); window.addEventListener('resize', ajustarAltura);
    if (window.ResizeObserver) { var ro = new ResizeObserver(ajustarAltura), cab = $('.rt-cab'), top = $('.pjs-top'); if (cab) ro.observe(cab); if (top) ro.observe(top); }
    var barra = $('#rt-barra-edicion');
    function herramienta(id, icono, texto, accion, clase) { var b = el('button', { type: 'button', id: id, class: 'rt-herr' + (clase ? ' ' + clase : ''), onclick: accion }, [IC.nodo(icono), el('span', { text: L.t(texto) })]); barra.appendChild(b); return b; }
    herramienta('rt-recorrer', 'play', 'Ver paso a paso', recorrer, 'principal');
    herramienta('rt-deshacer', 'deshacer', 'Deshacer', function () { viajar(historial, rehechos); });
    herramienta('rt-rehacer', 'rehacer', 'Rehacer', function () { viajar(rehechos, historial); });
    var son = herramienta('rt-sonido', 'sonido', 'Sonido', function () { FX.silenciar(FX.activo()); pintarSonido(); FX.sonar('logro'); });
    function pintarSonido() { var on = FX.activo(); son.textContent = ''; son.appendChild(IC.nodo(on ? 'sonido' : 'mudo')); son.appendChild(el('span', { text: L.t(on ? 'Sonido: sí' : 'Sonido: no') })); son.setAttribute('aria-pressed', String(on)); }
    pintarSonido(); botonesHistorial();
    document.addEventListener('keydown', function (e) {
      if (!(e.ctrlKey || e.metaKey) || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) return;
      var k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); viajar(historial, rehechos); }
      else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); viajar(rehechos, historial); }
    });
    document.querySelectorAll('#rt-tabs [data-vista]').forEach(function (t) {
      t.addEventListener('click', function () { mostrarVista(t.getAttribute('data-vista')); });
    });
    $('#rt-reiniciar').addEventListener('click', function () {
      if (contar(prog.bloques) < 2 || confirm('¿Empezar de nuevo? Se borrará tu programa.')) {
        snapshot(); prog = conInicio({ bloques: [] }); destino = prog.bloques[0].id;
        if (!taller) { intento = nuevoIntento(); guardar('s', 'pj-code-intento-' + reto.codigo, intento); guardar('l', 'pj-code-prog-' + reto.codigo, null); }
        cambiado(true);
      }
    });
  }
  /* La zona de trabajo ocupa justo la pantalla: cada columna se desplaza por dentro */
  function ajustarAltura() {
    var g = $('#rt-grid'); if (!g) return;
    var movil = window.innerWidth < 1000, cabe = window.innerHeight >= 520;
    document.body.classList.toggle('rt-fijo', cabe);   // primero la clase: cambia la altura de la cabecera
    if (!cabe) { g.style.height = ''; return; }
    var arriba = g.getBoundingClientRect().top + window.scrollY;
    g.style.height = Math.max(300, window.innerHeight - arriba - (window.innerWidth <= 700 ? 70 : 12)) + 'px';
  }
  function mostrarVista(v) {
    FX.sonar('tab');
    $('#rt-grid').setAttribute('data-vista', v);
    document.querySelectorAll('#rt-tabs [data-vista]').forEach(function (o) { o.setAttribute('aria-selected', String(o.getAttribute('data-vista') === v)); });
  }
  /* Suma una visita al reto oficial en la biblioteca de actividades (misma clave que usa js/app.js).
     Una por pestaña y reto, para que recargar no infle el número. Solo se guarda un contador, nada personal. */
  function contarVisita(codigo) {
    try {
      var marca = 'pj-visto-' + codigo;
      if (sessionStorage.getItem(marca)) return;
      sessionStorage.setItem(marca, '1');
      var id = 'pjw-' + codigo, mapa = JSON.parse(localStorage.getItem('pj-visitas-actividad') || '{}');
      if (!mapa || typeof mapa !== 'object') mapa = {};
      mapa[id] = (Number(mapa[id]) || 0) + 1;
      localStorage.setItem('pj-visitas-actividad', JSON.stringify(mapa));
    } catch (e) { /* sin almacenamiento: el reto sigue funcionando */ }
  }

  function iniciar(r) {
    reto = r;
    if (r && (r.origen === 'oficial' || (window.PJRetosBase && window.PJRetosBase.buscar && window.PJRetosBase.buscar(r.codigo)))) contarVisita(r.codigo);
    document.title = reto.nombre + ' · Placeta Junior Code';
    $('#rt-estado').parentNode.hidden = true; $('#rt-app').hidden = false;
    var chips = $('#rt-chips');
    chips.appendChild(el('span', { class: 'pjs-chip ' + reto.etapa, text: CAT_ETIQ[reto.etapa] || 'Code' }));
    chips.appendChild(el('span', { class: 'pjs-chip', text: reto.codigo }));
    chips.appendChild(el('span', { class: 'pjs-chip', text: (MODAL[reto.modalidad] || MODAL.proyecto)[0] }));
    if ((logros()[reto.codigo] || {}).superado) chips.appendChild(el('span', { class: 'pjs-chip ok', text: '✓ Superado' }));
    $('#rt-titulo').textContent = reto.nombre; $('#rt-objetivo').textContent = reto.objetivo || '';
    $('#rt-instr').textContent = reto.instrucciones || (MODAL[reto.modalidad] || [])[1] || '';
    if (enviaADocente()) $('#rt-priv').textContent = 'Sin cuentas: no pedimos nombre ni correo. Tu progreso se guarda en este navegador; solo se envía a tu profe cuando tú lo decides.';
    var ck = 'pj-code-intento-' + reto.codigo;
    intento = leer('s', ck) || nuevoIntento(); guardar('s', ck, intento);
    try { var g = JSON.parse(leer('l', 'pj-code-prog-' + reto.codigo) || 'null'); if (g && Array.isArray(g.bloques)) prog = W.sanear(g).programa; } catch (e) { prog = { bloques: [] }; }
    conInicio(prog);
    var primero = prog.bloques.filter(function (b) { return b.tipo === 'inicio'; })[0]; destino = primero ? primero.id : null;
    pintarPaleta(); montarComun();
    $('#rt-entregar').addEventListener('click', terminar);
    celebrado = false;
    cambiado(true);
    celebrado = ev.superado; // si ya estaba superado al abrir, no se vuelve a felicitar sola
  }

  if (/\/code\/taller\/?$/.test(location.pathname)) { iniciarTaller(); return; }
  var codigo = codigoDeUrl();
  if (!codigo) { errorReto('Escribe el código del reto que te ha dado tu profe.'); return; }
  cargarReto(codigo).then(function (r) {
    if (!r) return errorReto('No encontramos el reto «' + codigo + '». Revisa el código.');
    iniciar(r);
  }).catch(function (e) { errorReto(e && e.codigo === 'acceso' ? 'Este reto necesita un código de acceso. Pídeselo a tu profe y abre el enlace completo.' : 'No se pudo abrir el reto.'); });
})();
