/* Placeta Junior Code · Editor de retos y taller libre (alumnado, sin cuentas)
 * - /code/retos/WEB-001  → resuelve un reto: requisitos comprobados en directo con el motor compartido
 * - /code/taller         → modo libre: proyectos propios guardados en este navegador, copia y descarga
 * Sin comprobantes: al superar un reto el alumno recibe una felicitación y su progreso se guarda en el navegador.
 * Solo los retos publicados por un centro envían el resultado al docente (con código de clase si lo pide). */
(function () {
  'use strict';
  var W = window.PJWeb, BASE = window.PJRetosBase;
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
  var CAT_ORDEN = ['evento', 'texto', 'media', 'estructura', 'estilo', 'accion', 'datos', 'control'];

  var reto = null, taller = false, prog = { bloques: [] }, destino = null, intento = '', historial = [], ev = null, acceso = '';
  var temporizador = null, vistaLista = false, vistaPendiente = null, ultimaSalida = '', celebrado = false;
  var proyectos = [], proyectoId = null;

  /* ── Almacenamiento local (sin cuentas) ── */
  function almacen(t) { try { return t === 's' ? window.sessionStorage : window.localStorage; } catch (e) { return null; } }
  function leer(t, k) { var a = almacen(t); try { return a ? a.getItem(k) : null; } catch (e) { return null; } }
  function guardar(t, k, v) { var a = almacen(t); try { if (a) { if (v == null) a.removeItem(k); else a.setItem(k, v); return true; } } catch (e) { return false; } return false; }
  function leerJSON(k, def) { try { var v = JSON.parse(leer('l', k) || 'null'); return v == null ? def : v; } catch (e) { return def; } }
  function toast(msg) {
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
  function snapshot() { historial.push(JSON.stringify(prog)); if (historial.length > 40) historial.shift(); var d = $('#rt-deshacer'); if (d) d.disabled = false; }

  function añadir(tipo, padreId, indice) {
    if (contar(prog.bloques) >= W.MAX_BLOQUES) return toast('Has llegado al máximo de bloques.');
    var padre = padreId ? (buscarNodo(padreId) || {}).nodo : null, d = W.BLOQUES[tipo];
    if (padreId === undefined) {
      var dd = destino ? (buscarNodo(destino) || {}).nodo : null;
      if (dd && puedeContener(dd, tipo)) padre = dd;
      else if (d.soloEn) return toast('«' + d.etiqueta + '» va dentro de ' + d.soloEn.map(function (t) { return '«' + W.BLOQUES[t].etiqueta + '»'; }).join(' o ') + '. Elige ese bloque con «Añadir aquí».');
      else if (dd && tipo !== 'inicio') { var raiz = prog.bloques.filter(function (b) { return b.tipo === 'inicio'; })[0]; padre = raiz || null; }
      else padre = null;
    } else if (padre && !puedeContener(padre, tipo)) return toast('Ese bloque no cabe ahí.');
    else if (!padre && padreId === null && d.soloEn) return toast('«' + d.etiqueta + '» necesita estar dentro de otro bloque.');
    snapshot();
    var nuevo = W.bloqueNuevo(tipo), lista = padre ? padre.hijos : prog.bloques;
    lista.splice(indice == null ? lista.length : indice, 0, nuevo);
    if (d.hijos) destino = nuevo.id;
    cambiado(true);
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
  }
  function quitar(id) { var o = buscarNodo(id); if (!o) return; snapshot(); o.lista.splice(o.idx, 1); if (destino === id || contiene(o.nodo, destino)) destino = null; cambiado(true); }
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
    CAT_ORDEN.forEach(function (c) {
      var tipos = cat.filter(function (t) { return W.BLOQUES[t].cat === c; });
      if (!tipos.length) return;
      p.appendChild(el('div', { class: 'rt-grupo' }, [el('h3', { text: CAT_NOMBRE[c] }), el('div', { class: 'rt-paleta' }, tipos.map(function (t) {
        var d = W.BLOQUES[t];
        return el('button', { type: 'button', class: 'rt-pieza cat-' + d.cat, draggable: 'true', title: d.ayuda, text: d.etiqueta, onclick: function () { añadir(t); },
          ondragstart: function (e) { e.dataTransfer.setData('text/pj-nuevo', t); e.dataTransfer.effectAllowed = 'copy'; } });
      }))]));
    });
  }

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
  function campo(b, p) {
    var id = 'p-' + b.id + '-' + p.k, valor = b.params[p.k] == null ? '' : b.params[p.k], ctl;
    if (p.t === 'color') ctl = swatches(b, p);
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
    return el('div', { class: 'bl-p' }, [p.t === 'color' ? el('label', { text: p.nombre }) : el('label', { for: id, text: p.nombre }), ctl]);
  }

  function pintarBloque(b, hermanos, i) {
    var d = W.BLOQUES[b.tipo];
    var card = el('div', { class: 'bl cat-' + d.cat + (destino === b.id ? ' destino' : ''), 'data-id': b.id });
    card.appendChild(el('div', { class: 'bl-cab', draggable: 'true', ondragstart: function (e) { e.dataTransfer.setData('text/pj-mover', b.id); e.dataTransfer.effectAllowed = 'move'; e.stopPropagation(); } }, [
      el('span', { class: 'bl-grip', 'aria-hidden': 'true', text: '⠿' }), el('span', { class: 'bl-tit', text: d.etiqueta }), el('span', { class: 'bl-est sin', 'data-est': b.id }),
      el('button', { type: 'button', class: 'bl-btn', 'aria-label': 'Subir', title: 'Subir', disabled: i === 0, onclick: function () { subir(b.id, -1); }, text: '↑' }),
      el('button', { type: 'button', class: 'bl-btn', 'aria-label': 'Bajar', title: 'Bajar', disabled: i === hermanos.length - 1, onclick: function () { subir(b.id, 1); }, text: '↓' }),
      el('button', { type: 'button', class: 'bl-btn', 'aria-label': 'Duplicar', title: 'Duplicar', onclick: function () { duplicar(b.id); }, text: '⧉' }),
      el('button', { type: 'button', class: 'bl-btn', 'aria-label': 'Quitar ' + d.etiqueta, title: 'Quitar', onclick: function () { quitar(b.id); }, text: '✕' })]));
    var basicos = d.params.filter(function (p) { return !p.av; }), avanz = d.params.filter(function (p) { return p.av; });
    if (basicos.length) card.appendChild(el('div', { class: 'bl-params' }, basicos.map(function (p) { return campo(b, p); })));
    if (avanz.length) card.appendChild(el('details', { class: 'bl-av' }, [el('summary', { text: 'Más opciones' }), el('div', { class: 'bl-params-av' }, avanz.map(function (p) { return campo(b, p); }))]));
    card.appendChild(el('p', { class: 'bl-msg', 'data-msg': b.id, hidden: true }));
    if (d.hijos) {
      var zona = el('div', { class: 'bl-hijos', 'data-drop': b.id });
      if (!b.hijos.length) zona.appendChild(el('p', { class: 'rt-vacio', text: 'Suelta bloques aquí' }));
      b.hijos.forEach(function (h, k) { zona.appendChild(pintarBloque(h, b.hijos, k)); });
      activarZona(zona, b.id); card.appendChild(zona);
      var aqui = el('button', { type: 'button', class: 'pjs-btn ol pe bl-aqui', 'aria-pressed': String(destino === b.id), onclick: function () { destino = destino === b.id ? null : b.id; pintarPrograma(); notaDestino(); }, text: destino === b.id ? '✔ Añadiendo aquí' : '＋ Añadir aquí' });
      aqui.style.margin = '0 10px 10px'; card.appendChild(aqui);
    }
    return card;
  }
  function indiceEn(zona, y) {
    var hijos = Array.prototype.filter.call(zona.children, function (c) { return c.classList.contains('bl'); });
    for (var i = 0; i < hijos.length; i++) { var r = hijos[i].getBoundingClientRect(); if (y < r.top + r.height / 2) return i; }
    return hijos.length;
  }
  function activarZona(zona, padreId) {
    zona.addEventListener('dragover', function (e) { e.preventDefault(); e.stopPropagation(); zona.classList.add('sobre'); });
    zona.addEventListener('dragleave', function () { zona.classList.remove('sobre'); });
    zona.addEventListener('drop', function (e) {
      e.preventDefault(); e.stopPropagation(); zona.classList.remove('sobre');
      var n = e.dataTransfer.getData('text/pj-nuevo'), m = e.dataTransfer.getData('text/pj-mover'), ix = indiceEn(zona, e.clientY);
      if (n) añadir(n, padreId, ix); else if (m) mover(m, padreId, ix);
    });
  }
  function pintarPrograma() {
    var r = $('#rt-programa'); r.textContent = '';
    var dl = $('#pj-vars'); if (!dl) { dl = el('datalist', { id: 'pj-vars' }); document.body.appendChild(dl); }
    dl.textContent = ''; nombresVarsUsados().forEach(function (v) { dl.appendChild(el('option', { value: v })); });
    if (!prog.bloques.length) r.appendChild(el('p', { class: 'rt-vacio', text: 'Tu programa está vacío. Empieza con «Al abrir la página».' }));
    prog.bloques.forEach(function (b, i) { r.appendChild(pintarBloque(b, prog.bloques, i)); });
    actualizarEstados();
  }
  function notaDestino() {
    var d = destino ? (buscarNodo(destino) || {}).nodo : null;
    $('#rt-destino-nota').textContent = d ? 'Los bloques nuevos se añaden dentro de «' + W.BLOQUES[d.tipo].etiqueta + '».' : 'Toca un bloque para añadirlo, o arrástralo al programa.';
  }
  var ESTADO_TXT = { ok: '✓ Conectado', suelto: 'Suelto', incompleto: 'Falta algo', sin_destino: 'Sin destino' };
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

  /* ── Requisitos y pasos ── */
  function pintarRequisitos() {
    if (taller) return;
    var lista = $('#rt-lista'), modal = reto.modalidad, norm = W.normalizarReto(reto), res = {};
    ev.requisitos.forEach(function (r) { res[r.id] = r; });
    lista.textContent = '';
    var visibles = norm.requisitos, pasos = $('#rt-pasos'), actual = -1;
    if (modal === 'guiado' && Array.isArray(reto.pasos) && reto.pasos.length) {
      pasos.hidden = false; pasos.textContent = '';
      var hechos = reto.pasos.map(function (p) { return p.requisitos.every(function (id) { return res[id] && res[id].ok; }); });
      actual = hechos.indexOf(false); if (actual < 0) actual = reto.pasos.length;
      reto.pasos.forEach(function (p, i) {
        pasos.appendChild(el('div', { class: 'rt-paso ' + (i < actual ? 'hecho' : i === actual ? 'actual' : '') }, [el('span', { class: 'n', text: i < actual ? '✓' : String(i + 1) }), el('div', {}, [el('b', { text: p.titulo }), i <= actual ? el('span', { text: p.instruccion }) : null])]));
      });
      var vis = {}; reto.pasos.forEach(function (p, i) { if (i <= actual) p.requisitos.forEach(function (id) { vis[id] = true; }); });
      visibles = norm.requisitos.filter(function (q) { return vis[q.id]; });
    }
    var oculto = modal === 'evaluacion';
    visibles.forEach(function (q) {
      var r = res[q.id] || { ok: false, detalle: '' };
      lista.appendChild(el('li', { class: !oculto && r.ok ? 'ok' : '' }, [el('span', { class: 'caja', 'aria-hidden': 'true', text: '✓' }), el('div', { class: 'txt' }, [
        el('b', { text: reqEtiqueta(q) }), !oculto && r.ok ? el('span', { class: 'pjs-oculto', text: 'Cumplido' }) : null,
        !oculto && !r.ok && r.detalle && prog.bloques.length ? el('small', { class: 'pista', text: r.detalle }) : null,
        !oculto && !r.ok && q.pista && !prog.bloques.length ? el('small', { text: q.pista }) : null])]));
    });
    ['min_bloques', 'bloques_no_permitidos'].forEach(function (id) {
      var r = res[id]; if (!r || oculto) return;
      lista.appendChild(el('li', { class: r.ok ? 'ok' : '' }, [el('span', { class: 'caja', 'aria-hidden': 'true', text: '✓' }),
        el('div', { class: 'txt' }, [el('b', { text: id === 'min_bloques' ? 'Usa al menos ' + reto.min_bloques + ' bloques' : 'Solo bloques permitidos' }), !r.ok ? el('small', { class: 'pista', text: r.detalle }) : null])]));
    });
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
    f.contentWindow.postMessage({ salida: salida }, '*');
  }
  window.addEventListener('message', function (e) {
    var f = $('#rt-vista');
    if (!f || e.source !== f.contentWindow || !e.data || !e.data.pjListo) return;
    vistaLista = true;
    if (vistaPendiente) { f.contentWindow.postMessage({ salida: vistaPendiente }, '*'); vistaPendiente = null; }
  });

  /* ── Ciclo de cambio ── */
  function cambiado(estructural, tecleando) {
    clearTimeout(temporizador);
    var ahora = function () {
      var antes = ev && ev.nombres ? ev.nombres.join(',') : '';
      ev = W.evaluar(reto, prog);
      if (!estructural && ev.nombres.join(',') !== antes) { pintarPrograma(); }
      pintarRequisitos(); actualizarEstados(); enviarVista(ev.salida);
      persistir();
      if (!taller) {
        $('#rt-entregar').textContent = ev.superado ? '¡Terminar el reto!' : 'Terminar el reto';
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
  function confeti() {
    var c = $('#rt-confeti'); c.textContent = '';
    var cols = ['#FF4B4B', '#FF8A00', '#FFD21F', '#2FCB3B', '#2E8BFF', '#7A2BE6', '#E0388A'];
    for (var i = 0; i < 48; i++) {
      var p = document.createElement('i');
      p.style.left = (Math.random() * 100) + '%'; p.style.background = cols[i % cols.length];
      p.style.animationDelay = (Math.random() * 0.9) + 's'; p.style.animationDuration = (2 + Math.random() * 1.8) + 's';
      c.appendChild(p);
    }
    setTimeout(function () { c.textContent = ''; }, 4800);
  }
  function siguienteReto() {
    var l = logros();
    var cand = BASE.BASE.filter(function (r) { return r.etapa === reto.etapa && r.codigo !== reto.codigo && !(l[r.codigo] && l[r.codigo].superado); });
    return cand[0] || null;
  }
  function enviaADocente() { return reto.origen === 'centro'; }
  function celebrar(desdeBoton) {
    var nuevo = guardarLogro(reto, ev);
    var dlg = $('#rt-dlg'), c = $('#rt-dlg-c'); c.textContent = '';
    $('#rt-dlg-t').textContent = '¡Enhorabuena!';
    var total = Object.keys(logros()).filter(function (k) { return logros()[k].superado; }).length;
    var sig = enviaADocente() ? null : siguienteReto();
    c.appendChild(el('div', { class: 'rt-celebra' }, [el('div', { class: 'grande', 'aria-hidden': 'true', text: '🎉' }), el('h3', { text: 'Has superado «' + reto.nombre + '»' }),
      el('p', { text: ev.cumplidos + ' de ' + ev.total + ' requisitos cumplidos.' + (nuevo ? '' : ' Ya lo tenías superado: ¡sigue mejorándolo!') }),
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
    prog = W.sanear(p.prog).programa; historial = [];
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
    Promise.all([fetch('/code/web-engine.js').then(function (r) { return r.text(); }), fetch('/code/vista.js').then(function (r) { return r.text(); })]).then(function (a) {
      var datos = JSON.stringify(ev.salida).replace(/</g, '\\u003c');
      var titulo = p.nombre.replace(/[<>&"]/g, '');
      var html = '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + titulo + '</title></head><body>' +
        '<script>' + safe(a[0]) + '<\/script><script>' + safe(a[1]) + '<\/script><script type="application/json" id="pj-datos">' + datos + '<\/script>' +
        '<script>PJVista.montar(document, JSON.parse(document.getElementById("pj-datos").textContent));<\/script></body></html>';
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
    var acc = $('.rt-acciones');
    acc.appendChild(el('button', { class: 'pjs-btn ol pe', id: 'rt-deshacer', type: 'button', disabled: true, text: 'Deshacer', onclick: function () {
      var s = historial.pop(); if (!s) return; prog = JSON.parse(s); if (!historial.length) this.disabled = true; cambiado(true);
    } }));
    document.querySelectorAll('#rt-tabs [data-vista]').forEach(function (t) {
      t.addEventListener('click', function () { $('#rt-grid').setAttribute('data-vista', t.getAttribute('data-vista')); document.querySelectorAll('#rt-tabs [data-vista]').forEach(function (o) { o.setAttribute('aria-selected', String(o === t)); }); });
    });
    $('#rt-reiniciar').addEventListener('click', function () {
      if (!prog.bloques.length || confirm('¿Empezar de nuevo? Se borrará tu programa.')) {
        snapshot(); prog = { bloques: [] }; destino = null;
        if (!taller) { intento = nuevoIntento(); guardar('s', 'pj-code-intento-' + reto.codigo, intento); guardar('l', 'pj-code-prog-' + reto.codigo, null); }
        cambiado(true);
      }
    });
    var raiz = $('#rt-programa');
    raiz.addEventListener('dragover', function (e) { e.preventDefault(); raiz.classList.add('sobre'); });
    raiz.addEventListener('dragleave', function () { raiz.classList.remove('sobre'); });
    raiz.addEventListener('drop', function (e) {
      e.preventDefault(); raiz.classList.remove('sobre');
      var n = e.dataTransfer.getData('text/pj-nuevo'), m = e.dataTransfer.getData('text/pj-mover'), ix = indiceEn(raiz, e.clientY);
      if (n) añadir(n, null, ix); else if (m) mover(m, null, ix);
    });
  }
  function iniciar(r) {
    reto = r;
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
