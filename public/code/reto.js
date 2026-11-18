/* Placeta Junior Code · Pantalla de reto (alumnado, sin cuentas)
 * - Carga el reto por su código: /code/retos/WEB-001  (o ?codigo=WEB-001)
 * - Editor de bloques + comprobación EN DIRECTO con el motor compartido (web-engine.js)
 * - Entrega anónima: identificador aleatorio de intento + comprobante firmado por el servidor
 */
(function () {
  'use strict';
  var W = window.PJWeb, BASE = window.PJRetosBase;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  };

  var MODAL = {
    guiado: ['Guiado', 'Sigue los pasos. Se abre uno nuevo cuando terminas el anterior.'],
    obligatorio: ['Obligatorio', 'Solo puedes usar los bloques de este reto y debes utilizar los obligatorios.'],
    libre: ['Libre con objetivos', 'Tú decides cómo hacerlo. Solo tienes que cumplir los objetivos.'],
    proyecto: ['Proyecto', 'Construye una web completa cumpliendo todas las condiciones.'],
    evaluacion: ['Evaluación', 'Se comprueba al entregar. No verás qué requisitos cumples mientras construyes.']
  };
  var CAT_ETIQ = { kids: 'KIDS · Primaria', pro: 'PRO · ESO' };

  var reto = null, prog = { bloques: [] }, destino = null, intento = '', historial = [], ultimaVista = '', ev = null, acceso = '';
  var temporizador = null;

  /* ── Identificador de intento: aleatorio, temporal, sin datos personales ── */
  function nuevoIntento() {
    var abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', out = '', b = new Uint8Array(6);
    (window.crypto || window.msCrypto).getRandomValues(b);
    for (var i = 0; i < b.length; i++) out += abc[b[i] % abc.length];
    return out;
  }
  function almacen(tipo) { try { return tipo === 's' ? window.sessionStorage : window.localStorage; } catch (e) { return null; } }
  function leer(t, k) { var a = almacen(t); try { return a ? a.getItem(k) : null; } catch (e) { return null; } }
  function guardar(t, k, v) { var a = almacen(t); try { if (a) { if (v == null) a.removeItem(k); else a.setItem(k, v); } } catch (e) { /* sin almacenamiento */ } }

  function toast(msg) {
    var t = $('#rt-toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 3200);
  }

  /* ── Carga del reto ── */
  function codigoDeUrl() {
    var q = new URLSearchParams(location.search);
    acceso = (q.get('c') || '').trim();
    var m = /\/code\/retos\/([^/?#]+)/.exec(location.pathname);
    return decodeURIComponent((m && m[1]) || q.get('codigo') || '').trim().toUpperCase();
  }
  function cargarReto(codigo) {
    var url = '/api/code/retos/' + encodeURIComponent(codigo) + (acceso ? '?c=' + encodeURIComponent(acceso) : '');
    return fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(function (r) {
      var ct = r.headers.get('content-type') || '';
      if (r.ok && ct.indexOf('json') >= 0) return r.json().then(function (d) { return d.reto; });
      if (r.status === 403) { var e = new Error('acceso'); e.codigo = 'acceso'; throw e; }
      throw new Error('no_servidor');
    }).catch(function (e) {
      if (e && e.codigo === 'acceso') throw e;
      return BASE.buscar(codigo);
    });
  }

  function errorReto(msg) {
    var s = $('#rt-estado');
    s.textContent = '';
    s.appendChild(el('span', { text: msg + ' ' }));
    var f = el('form', { class: 'pjs-fila', onsubmit: function (e) { e.preventDefault(); var v = $('#rt-otro').value.trim().toUpperCase(); if (v) location.href = '/code/retos/' + encodeURIComponent(v); } }, [
      el('input', { id: 'rt-otro', type: 'text', placeholder: 'Código del reto, p. ej. WEB-001', 'aria-label': 'Código del reto', maxlength: '24' }),
      el('button', { class: 'pjs-btn or', type: 'submit', text: 'Abrir reto' })
    ]);
    s.appendChild(f);
    s.appendChild(el('p', { class: 'rt-nota' }, [el('a', { href: '/code', text: '← Ver todos los retos abiertos' })]));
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
  function contiene(nodo, id) {
    return (nodo.hijos || []).some(function (h) { return h.id === id || contiene(h, id); });
  }
  function puedeContener(padre, tipo) {
    if (!padre) return !W.BLOQUES[tipo].soloEn;
    var h = W.BLOQUES[padre.tipo].hijos;
    return !!(h && h.indexOf(tipo) >= 0);
  }
  function contar(l) { return l.reduce(function (n, b) { return n + 1 + contar(b.hijos || []); }, 0); }
  function snapshot() { historial.push(JSON.stringify(prog)); if (historial.length > 40) historial.shift(); $('#rt-deshacer') && ($('#rt-deshacer').disabled = false); }

  function añadir(tipo, padreId, indice) {
    if (contar(prog.bloques) >= W.MAX_BLOQUES) return toast('Has llegado al máximo de bloques.');
    var padre = padreId ? (buscarNodo(padreId) || {}).nodo : null;
    var d = W.BLOQUES[tipo];
    if (padreId === undefined) {
      /* Toque en la paleta: va al destino elegido si cabe */
      var dd = destino ? (buscarNodo(destino) || {}).nodo : null;
      if (dd && puedeContener(dd, tipo)) padre = dd;
      else if (d.soloEn) return toast('«' + d.etiqueta + '» va dentro de ' + d.soloEn.map(function (t) { return '«' + W.BLOQUES[t].etiqueta + '»'; }).join(' o ') + '. Elige ese bloque con «Añadir aquí».');
      else if (dd && !puedeContener(dd, tipo) && tipo !== 'inicio') {
        /* El destino no admite este bloque: va al primer «Al abrir la página» si existe */
        var raiz = prog.bloques.filter(function (b) { return b.tipo === 'inicio'; })[0];
        padre = raiz && tipo !== 'inicio' ? raiz : null;
      } else padre = null;
    } else if (padre && !puedeContener(padre, tipo)) return toast('Ese bloque no cabe ahí.');
    else if (!padre && padreId === null && d.soloEn) return toast('«' + d.etiqueta + '» necesita estar dentro de otro bloque.');
    snapshot();
    var nuevo = W.bloqueNuevo(tipo);
    var lista = padre ? padre.hijos : prog.bloques;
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
    (function reid(n) { n.id = W.bloqueNuevo('titulo').id; (n.hijos || []).forEach(reid); })(copia);
    if (contar(prog.bloques) + contar([copia]) > W.MAX_BLOQUES) return toast('Has llegado al máximo de bloques.');
    snapshot(); o.lista.splice(o.idx + 1, 0, copia); cambiado(true);
  }

  /* ── Pintado de la paleta ── */
  function pintarPaleta() {
    var p = $('#rt-paleta'); p.textContent = '';
    var permitidos = reto.bloques_permitidos && reto.bloques_permitidos.length ? reto.bloques_permitidos : null;
    W.catalogo(reto.etapa, permitidos).forEach(function (t) {
      var d = W.BLOQUES[t];
      var b = el('button', { type: 'button', class: 'rt-pieza cat-' + d.cat, draggable: 'true', title: d.ayuda, text: d.etiqueta,
        onclick: function () { añadir(t); },
        ondragstart: function (e) { e.dataTransfer.setData('text/pj-nuevo', t); e.dataTransfer.effectAllowed = 'copy'; } });
      p.appendChild(b);
    });
  }

  /* ── Pintado del programa ── */
  function swatches(b, p) {
    var cont = el('div', { class: 'bl-sw', role: 'group', 'aria-label': p.nombre });
    var actual = (b.params[p.k] || '').toUpperCase();
    W.COLORES.forEach(function (c) {
      var btn = el('button', { type: 'button', title: c[1], 'aria-label': c[1], 'aria-pressed': String(actual === c[0]),
        onclick: function () { snapshot(); b.params[p.k] = c[0]; cambiado(true); } });
      btn.style.background = c[0];
      cont.appendChild(btn);
    });
    if (reto.etapa === 'pro') {
      var ci = el('input', { type: 'color', 'aria-label': p.nombre + ' (personalizado)', value: /^#[0-9a-f]{6}$/i.test(actual) ? actual : '#ffffff',
        onchange: function (e) { snapshot(); b.params[p.k] = e.target.value.toUpperCase(); cambiado(true); } });
      cont.appendChild(ci);
    }
    return cont;
  }
  function campo(b, p) {
    var id = 'p-' + b.id + '-' + p.k, valor = b.params[p.k] == null ? '' : b.params[p.k], ctl;
    if (p.t === 'color') ctl = swatches(b, p);
    else if (p.t === 'sel') {
      ctl = el('select', { id: id, onchange: function (e) { snapshot(); b.params[p.k] = e.target.value; cambiado(false); } },
        p.op.map(function (o) { return el('option', { value: o, text: (p.k === 'fuente' ? (W.IMAGENES[o] || ['', o])[0] + ' ' + (W.IMAGENES[o] || ['', o])[1] : o), selected: o === valor }); }));
      if (valor && p.op.indexOf(valor) < 0) ctl.insertBefore(el('option', { value: '', text: '—', selected: true }), ctl.firstChild);
    } else if (p.t === 'area') {
      ctl = el('textarea', { id: id, maxlength: '500', oninput: function (e) { b.params[p.k] = e.target.value; cambiado(false, true); } });
      ctl.value = valor;
    } else {
      ctl = el('input', { id: id, type: p.t === 'num' ? 'number' : 'text', maxlength: '120', value: valor, min: p.min, max: p.max,
        oninput: function (e) { b.params[p.k] = e.target.value; cambiado(false, true); } });
    }
    return el('div', { class: 'bl-p' }, [p.t === 'color' ? el('label', { text: p.nombre }) : el('label', { for: id, text: p.nombre }), ctl]);
  }
  function pintarBloque(b, hermanos, i) {
    var d = W.BLOQUES[b.tipo];
    var card = el('div', { class: 'bl cat-' + d.cat + (destino === b.id ? ' destino' : ''), 'data-id': b.id });
    var cab = el('div', { class: 'bl-cab', draggable: 'true',
      ondragstart: function (e) { e.dataTransfer.setData('text/pj-mover', b.id); e.dataTransfer.effectAllowed = 'move'; e.stopPropagation(); } }, [
      el('span', { class: 'bl-grip', 'aria-hidden': 'true', text: '⠿' }),
      el('span', { class: 'bl-tit', text: d.etiqueta }),
      el('span', { class: 'bl-est sin', 'data-est': b.id, text: '' }),
      el('button', { type: 'button', class: 'bl-btn', 'aria-label': 'Subir', title: 'Subir', disabled: i === 0, onclick: function () { subir(b.id, -1); }, text: '↑' }),
      el('button', { type: 'button', class: 'bl-btn', 'aria-label': 'Bajar', title: 'Bajar', disabled: i === hermanos.length - 1, onclick: function () { subir(b.id, 1); }, text: '↓' }),
      el('button', { type: 'button', class: 'bl-btn', 'aria-label': 'Duplicar', title: 'Duplicar', onclick: function () { duplicar(b.id); }, text: '⧉' }),
      el('button', { type: 'button', class: 'bl-btn', 'aria-label': 'Quitar ' + d.etiqueta, title: 'Quitar', onclick: function () { quitar(b.id); }, text: '✕' })
    ]);
    card.appendChild(cab);
    if (d.params.length) card.appendChild(el('div', { class: 'bl-params' }, d.params.map(function (p) { return campo(b, p); })));
    card.appendChild(el('p', { class: 'bl-msg', 'data-msg': b.id, hidden: true }));
    if (d.hijos) {
      var zona = el('div', { class: 'bl-hijos', 'data-drop': b.id });
      if (!b.hijos.length) zona.appendChild(el('p', { class: 'rt-vacio', text: 'Suelta bloques aquí' }));
      b.hijos.forEach(function (h, k) { zona.appendChild(pintarBloque(h, b.hijos, k)); });
      activarZona(zona, b.id);
      card.appendChild(zona);
      card.appendChild(el('button', { type: 'button', class: 'pjs-btn ol pe bl-aqui', 'aria-pressed': String(destino === b.id),
        onclick: function () { destino = destino === b.id ? null : b.id; pintarPrograma(); notaDestino(); }, text: destino === b.id ? '✔ Añadiendo aquí' : '＋ Añadir aquí' }));
      card.lastChild.style.margin = '0 10px 10px';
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
    if (!prog.bloques.length) r.appendChild(el('p', { class: 'rt-vacio', text: 'Tu programa está vacío. Empieza con «Al abrir la página».' }));
    prog.bloques.forEach(function (b, i) { r.appendChild(pintarBloque(b, prog.bloques, i)); });
    actualizarEstados();
  }
  function notaDestino() {
    var d = destino ? (buscarNodo(destino) || {}).nodo : null;
    $('#rt-destino-nota').textContent = d ? 'Los bloques nuevos se añaden dentro de «' + W.BLOQUES[d.tipo].etiqueta + '».' : 'Toca un bloque para añadirlo, o arrástralo al programa.';
  }
  function actualizarEstados() {
    if (!ev) return;
    document.querySelectorAll('[data-est]').forEach(function (s) {
      var st = ev.estado[s.getAttribute('data-est')]; if (!st) return;
      var card = s.closest('.bl'), msg = card.querySelector('[data-msg]');
      card.classList.remove('estado-suelto', 'estado-incompleto', 'estado-ok');
      card.classList.add('estado-' + st.motivo);
      s.className = 'bl-est ' + (st.motivo === 'ok' ? 'ok' : st.motivo === 'suelto' ? 'suelto' : 'incompleto');
      s.textContent = st.motivo === 'ok' ? '✓ Conectado' : st.motivo === 'suelto' ? 'Suelto' : 'Falta algo';
      if (msg) {
        msg.hidden = st.motivo === 'ok';
        msg.textContent = st.motivo === 'suelto' ? 'Está suelto: no forma parte del programa. Arrástralo dentro de un bloque.' : st.motivo === 'incompleto' ? 'Completa los datos de este bloque.' : '';
      }
    });
  }

  /* ── Requisitos y pasos ── */
  function pintarRequisitos() {
    var lista = $('#rt-lista'), modal = reto.modalidad, norm = W.normalizarReto(reto), res = {};
    ev.requisitos.forEach(function (r) { res[r.id] = r; });
    lista.textContent = '';
    var visibles = norm.requisitos, pasos = $('#rt-pasos'), actual = -1;
    if (modal === 'guiado' && Array.isArray(reto.pasos) && reto.pasos.length) {
      pasos.hidden = false; pasos.textContent = '';
      var hechos = reto.pasos.map(function (p) { return p.requisitos.every(function (id) { return res[id] && res[id].ok; }); });
      actual = hechos.indexOf(false); if (actual < 0) actual = reto.pasos.length;
      reto.pasos.forEach(function (p, i) {
        pasos.appendChild(el('div', { class: 'rt-paso ' + (i < actual ? 'hecho' : i === actual ? 'actual' : '') }, [
          el('span', { class: 'n', text: i < actual ? '✓' : String(i + 1) }),
          el('div', {}, [el('b', { text: p.titulo }), i <= actual ? el('span', { text: p.instruccion }) : null])
        ]));
      });
      var vis = {};
      reto.pasos.forEach(function (p, i) { if (i <= actual) p.requisitos.forEach(function (id) { vis[id] = true; }); });
      visibles = norm.requisitos.filter(function (q) { return vis[q.id]; });
    }
    visibles.forEach(function (q) {
      var r = res[q.id] || { ok: false, detalle: '' };
      var oculto = modal === 'evaluacion';
      var li = el('li', { class: !oculto && r.ok ? 'ok' : '' }, [
        el('span', { class: 'caja', 'aria-hidden': 'true', text: '✓' }),
        el('div', { class: 'txt' }, [
          el('b', { text: reqEtiqueta(q) }),
          !oculto && r.ok ? el('span', { class: 'pjs-oculto', text: 'Cumplido' }) : null,
          !oculto && !r.ok && r.detalle && prog.bloques.length ? el('small', { class: 'pista', text: r.detalle }) : null,
          !oculto && !r.ok && q.pista && !prog.bloques.length ? el('small', { text: q.pista }) : null
        ])
      ]);
      lista.appendChild(li);
    });
    ['min_bloques', 'bloques_no_permitidos'].forEach(function (id) {
      var r = res[id]; if (!r || modal === 'evaluacion') return;
      lista.appendChild(el('li', { class: r.ok ? 'ok' : '' }, [el('span', { class: 'caja', 'aria-hidden': 'true', text: '✓' }),
        el('div', { class: 'txt' }, [el('b', { text: id === 'min_bloques' ? 'Usa al menos ' + reto.min_bloques + ' bloques' : 'Solo bloques permitidos' }), !r.ok ? el('small', { class: 'pista', text: r.detalle }) : null])]));
    });
    var total = ev.total, ok = ev.cumplidos;
    $('#rt-contador').textContent = modal === 'evaluacion' ? total + ' req.' : ok + '/' + total;
    $('#rt-barra').style.width = (modal === 'evaluacion' ? 0 : (total ? ok * 100 / total : 0)) + '%';
    var nota = $('#rt-modal-nota');
    nota.textContent = ev.superado && modal !== 'evaluacion' ? '¡Reto superado! Ya puedes entregarlo.' : '';
  }

  /* ── Ciclo de cambio ── */
  function cambiado(estructural, tecleando) {
    clearTimeout(temporizador);
    var ahora = function () {
      ev = W.evaluar(reto, prog);
      pintarRequisitos(); actualizarEstados();
      var html = W.aHTML(ev.salida);
      if (html !== ultimaVista) { ultimaVista = html; $('#rt-vista').srcdoc = html; }
      guardar('l', 'pj-code-prog-' + reto.codigo, JSON.stringify(prog));
      var b = $('#rt-entregar');
      b.textContent = ev.superado ? '¡Entregar mi reto!' : 'Entregar mi reto';
    };
    if (estructural) { pintarPrograma(); notaDestino(); ahora(); }
    else temporizador = setTimeout(ahora, tecleando ? 160 : 0);
  }

  /* ── Entrega anónima ── */
  function comprobanteLocal() { return 'PJ-' + reto.codigo.replace(/[^A-Z0-9]/g, '') + '-' + intento + '-LOCAL'; }
  function textoComprobante(c, e, verificado) {
    return ['PLACETA JUNIOR CODE · COMPROBANTE DE ENTREGA', 'Reto: ' + reto.codigo + ' · ' + reto.nombre, 'Comprobante: ' + c,
      'Resultado: ' + e.cumplidos + '/' + e.total + ' requisitos · ' + (e.superado ? 'Superado' : 'Sin superar'),
      'Fecha: ' + new Date().toLocaleString('es-ES'), 'Verificado por el servidor: ' + (verificado ? 'sí' : 'no (entrega sin conexión)'),
      'Sin datos personales: este comprobante no contiene nombre ni correo.'].join('\n');
  }
  function abrirEntrega() {
    var dlg = $('#rt-dlg'), c = $('#rt-dlg-c'); c.textContent = '';
    $('#rt-dlg-t').textContent = 'Entregar';
    var falta = ev.total - ev.cumplidos;
    var hace = reto.modalidad !== 'evaluacion' && !ev.superado;
    c.appendChild(el('p', { text: hace ? 'Todavía te faltan ' + falta + ' requisito(s). Puedes entregarlo así o seguir trabajando.' : (reto.modalidad === 'evaluacion' ? 'Vas a entregar tu evaluación. Después verás tu resultado.' : '¡Has cumplido todos los requisitos!') }));
    var idc = null;
    if (reto.pide_identificador) {
      idc = el('input', { type: 'text', id: 'rt-ident', maxlength: '40', autocomplete: 'off', placeholder: 'Ej.: 3A-14' });
      c.appendChild(el('div', { class: 'pjs-campo' }, [el('label', { for: 'rt-ident', text: 'Código de clase o número que te ha dado tu profe' }), idc,
        el('small', { text: 'No escribas tu nombre ni tu correo.' })]));
    }
    var msg = el('p', { class: 'pjs-aviso mal', role: 'alert', hidden: true });
    c.appendChild(msg);
    var enviar = el('button', { class: 'pjs-btn or', type: 'button', text: 'Entregar' });
    enviar.addEventListener('click', function () {
      var ident = idc ? idc.value.trim() : '';
      if (reto.pide_identificador && !ident) { msg.hidden = false; msg.textContent = 'Escribe el código que te ha dado tu profe.'; return; }
      enviar.disabled = true; enviar.textContent = 'Entregando…';
      enviarEntrega(ident).then(function (r) { mostrarComprobante(r); }).catch(function (e) {
        enviar.disabled = false; enviar.textContent = 'Entregar';
        msg.hidden = false; msg.textContent = e && e.mensaje ? e.mensaje : 'No se pudo entregar. Inténtalo otra vez.';
      });
    });
    c.appendChild(el('div', { class: 'rt-dlg-acc' }, [enviar, el('button', { class: 'pjs-btn ol', type: 'button', text: 'Seguir editando', onclick: function () { dlg.close(); } })]));
    c.appendChild(el('p', { class: 'rt-nota', text: 'No guardamos tu nombre ni tu correo. La entrega lleva un código aleatorio.' }));
    dlg.showModal();
  }
  function enviarEntrega(ident) {
    if (reto.origen === 'oficial' || reto.local) {
      /* Los retos oficiales no tienen profesor que reciba entregas: comprobante local */
      return fetch('/api/code/retos/' + encodeURIComponent(reto.codigo) + '/entregas', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intento: intento, programa: prog, identificador: ident, acceso: acceso })
      }).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (d) { return { comprobante: d.comprobante, verificado: true, resultado: d.resultado }; })
        .catch(function () { return { comprobante: comprobanteLocal(), verificado: false, resultado: resumen() }; });
    }
    return fetch('/api/code/retos/' + encodeURIComponent(reto.codigo) + '/entregas', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intento: intento, programa: prog, identificador: ident, acceso: acceso })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) { var m = { identificador_obligatorio: 'Escribe el código de clase que te ha dado tu profe.', identificador_no_valido: 'Ese código no es válido. Usa solo letras, números y guiones; sin nombre ni correo.', intentos_agotados: 'Ya has usado todos los intentos de esta evaluación.', actividad_cerrada: 'Este reto está cerrado.' }; var e = new Error(d.error); e.mensaje = m[d.error]; throw e; }
        return { comprobante: d.comprobante, verificado: true, resultado: d.resultado };
      });
    });
  }
  function resumen() { return { cumplidos: ev.cumplidos, total: ev.total, superado: ev.superado, porcentaje: ev.porcentaje }; }
  function mostrarComprobante(r) {
    var c = $('#rt-dlg-c'); c.textContent = '';
    var res = r.resultado || resumen();
    $('#rt-dlg-t').textContent = res.superado ? '¡Entregado!' : 'Entrega recibida';
    c.appendChild(el('p', { class: 'pjs-aviso ' + (res.superado ? 'ok' : 'info'), text: res.cumplidos + ' de ' + res.total + ' requisitos cumplidos. ' + (res.superado ? '¡Reto superado!' : 'Aún puedes mejorarlo y volver a entregar.') }));
    if (reto.modalidad === 'evaluacion') {
      var ul = el('ul', { class: 'pjs-req' });
      ev.requisitos.forEach(function (q) { var base = W.normalizarReto(reto).requisitos.filter(function (x) { return x.id === q.id; })[0]; ul.appendChild(el('li', { class: q.ok ? 'ok' : '' }, [el('span', { class: 'caja', text: '✓' }), el('div', { class: 'txt' }, [el('b', { text: base ? reqEtiqueta(base) : q.id }), q.ok ? null : el('small', { class: 'pista', text: q.detalle })])])); });
      c.appendChild(ul);
    }
    c.appendChild(el('div', { class: 'rt-comp' }, [el('small', { text: 'Tu comprobante' }), el('code', { text: r.comprobante }), el('small', { text: r.verificado ? 'Guárdalo o dáselo a tu profe.' : 'Sin conexión: este comprobante no está verificado.' })]));
    var txt = textoComprobante(r.comprobante, res, r.verificado);
    c.appendChild(el('div', { class: 'rt-dlg-acc' }, [
      el('button', { class: 'pjs-btn mo', type: 'button', text: 'Copiar código', onclick: function () { (navigator.clipboard ? navigator.clipboard.writeText(r.comprobante) : Promise.reject()).then(function () { toast('Código copiado'); }, function () { toast('Copia el código a mano'); }); } }),
      el('button', { class: 'pjs-btn ol', type: 'button', text: 'Descargar', onclick: function () {
        var a = el('a', { href: URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' })), download: 'comprobante-' + reto.codigo + '.txt' });
        document.body.appendChild(a); a.click(); a.remove();
      } }),
      el('button', { class: 'pjs-btn ol', type: 'button', text: 'Cerrar', onclick: function () { $('#rt-dlg').close(); } })
    ]));
  }

  /* ── Arranque ── */
  function iniciar(r) {
    reto = r;
    document.title = reto.nombre + ' · Placeta Junior Code';
    $('#rt-estado').parentNode.hidden = true;
    $('#rt-app').hidden = false;
    var chips = $('#rt-chips');
    chips.appendChild(el('span', { class: 'pjs-chip ' + reto.etapa, text: CAT_ETIQ[reto.etapa] || 'Code' }));
    chips.appendChild(el('span', { class: 'pjs-chip', text: reto.codigo }));
    chips.appendChild(el('span', { class: 'pjs-chip', text: (MODAL[reto.modalidad] || MODAL.proyecto)[0] }));
    $('#rt-titulo').textContent = reto.nombre;
    $('#rt-objetivo').textContent = reto.objetivo || '';
    $('#rt-instr').textContent = reto.instrucciones || (MODAL[reto.modalidad] || [])[1] || '';
    var ck = 'pj-code-intento-' + reto.codigo;
    intento = leer('s', ck) || nuevoIntento(); guardar('s', ck, intento);
    try { var g = JSON.parse(leer('l', 'pj-code-prog-' + reto.codigo) || 'null'); if (g && Array.isArray(g.bloques)) prog = W.sanear(g).programa; } catch (e) { prog = { bloques: [] }; }
    var primero = prog.bloques.filter(function (b) { return b.tipo === 'inicio'; })[0];
    destino = primero ? primero.id : null;
    pintarPaleta();
    var acc = $('.rt-acciones');
    acc.appendChild(el('button', { class: 'pjs-btn ol pe', id: 'rt-deshacer', type: 'button', disabled: true, text: 'Deshacer', onclick: function () {
      var s = historial.pop(); if (!s) return; prog = JSON.parse(s); if (!historial.length) this.disabled = true; cambiado(true);
    } }));
    $('#rt-entregar').addEventListener('click', abrirEntrega);
    $('#rt-reiniciar').addEventListener('click', function () {
      if (!prog.bloques.length || confirm('¿Empezar de nuevo? Se borrará tu programa.')) {
        snapshot(); prog = { bloques: [] }; destino = null; intento = nuevoIntento(); guardar('s', ck, intento); guardar('l', 'pj-code-prog-' + reto.codigo, null); cambiado(true);
      }
    });
    document.querySelectorAll('#rt-tabs [data-vista]').forEach(function (t) {
      t.addEventListener('click', function () {
        $('#rt-grid').setAttribute('data-vista', t.getAttribute('data-vista'));
        document.querySelectorAll('#rt-tabs [data-vista]').forEach(function (o) { o.setAttribute('aria-selected', String(o === t)); });
      });
    });
    var raiz = $('#rt-programa');
    raiz.addEventListener('dragover', function (e) { e.preventDefault(); raiz.classList.add('sobre'); });
    raiz.addEventListener('dragleave', function () { raiz.classList.remove('sobre'); });
    raiz.addEventListener('drop', function (e) {
      e.preventDefault(); raiz.classList.remove('sobre');
      var n = e.dataTransfer.getData('text/pj-nuevo'), m = e.dataTransfer.getData('text/pj-mover'), ix = indiceEn(raiz, e.clientY);
      if (n) añadir(n, null, ix); else if (m) mover(m, null, ix);
    });
    cambiado(true);
  }

  var codigo = codigoDeUrl();
  if (!codigo) { errorReto('Escribe el código del reto que te ha dado tu profe.'); return; }
  cargarReto(codigo).then(function (r) {
    if (!r) return errorReto('No encontramos el reto «' + codigo + '». Revisa el código.');
    iniciar(r);
  }).catch(function (e) {
    errorReto(e && e.codigo === 'acceso' ? 'Este reto necesita un código de acceso. Pídeselo a tu profe y abre el enlace completo.' : 'No se pudo abrir el reto.');
  });
})();
