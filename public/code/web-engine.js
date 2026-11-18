/* Placeta Junior Code · Motor de retos web
 * ------------------------------------------------------------------
 * Un único archivo que usan:
 *   - el navegador (editor y comprobación en directo), y
 *   - el servidor (api/centros.js → lib/code/retos.js) para volver a comprobar la entrega.
 * Así el alumno nunca puede "decir" que ha cumplido: el resultado se recalcula siempre
 * a partir del programa real.
 *
 * Un programa es un árbol de bloques:
 *   { bloques: [ { id, tipo:'inicio', hijos:[ { id, tipo:'titulo', params:{ texto:'Hola' } } ] } ] }
 *
 * Un requisito se comprueba en CINCO niveles, de menos a más exigente:
 *   1. usado       el tipo de bloque existe en el programa
 *   2. conectado   cuelga de «Al abrir la página» por una cadena válida (no está suelto)
 *   3. completo    tiene los parámetros obligatorios válidos
 *   4. ejecutable  de verdad produce algo en la página (o un efecto)
 *   5. resultado   el resultado cumple las condiciones del requisito
 * Así, un bloque «Botón» desconectado NO cuenta.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PJWeb = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MAX_BLOQUES = 200, MAX_PROFUNDIDAD = 6, MAX_TEXTO = 500;

  /* ── Imágenes de la biblioteca (sin direcciones externas: seguro para menores) ── */
  var IMAGENES = {
    gato: ['🐱', 'Un gato'], perro: ['🐶', 'Un perro'], leon: ['🦁', 'Un león'], pajaro: ['🐦', 'Un pájaro'],
    pez: ['🐟', 'Un pez'], tortuga: ['🐢', 'Una tortuga'], flor: ['🌻', 'Una flor'], sol: ['☀️', 'El sol'],
    estrella: ['⭐', 'Una estrella'], casa: ['🏠', 'Una casa'], coche: ['🚗', 'Un coche'], cohete: ['🚀', 'Un cohete']
  };
  var COLORES = [
    ['#FFFFFF', 'Blanco'], ['#FFE9A8', 'Amarillo'], ['#FFD0B0', 'Naranja'], ['#FFC2D1', 'Rosa'], ['#D7C2FF', 'Lila'],
    ['#BFE3FF', 'Azul'], ['#C9F2C7', 'Verde'], ['#1D1744', 'Noche'], ['#5B14C8', 'Morado'], ['#FF8A00', 'Naranja fuerte']
  ];
  var HEX = /^#[0-9a-f]{6}$/i;

  /* ── Catálogo de bloques ──
   * cat: familia (color en el editor) · etapas: dónde aparece · padres: dónde puede colgar */
  var CONTENIDO = ['titulo', 'parrafo', 'imagen', 'boton', 'fondo', 'color_texto', 'lista', 'enlace', 'caja', 'repetir'];
  var BLOQUES = {
    inicio: { cat: 'evento', etiqueta: 'Al abrir la página', ayuda: 'Todo lo que cuelgue de aquí se ejecuta.', etapas: ['kids', 'pro'], raiz: true, hijos: CONTENIDO, params: [] },
    titulo: { cat: 'texto', etiqueta: 'Título', ayuda: 'Un título grande.', etapas: ['kids', 'pro'], params: [
      { k: 'texto', t: 'texto', req: true, def: 'Mi título', nombre: 'Texto' },
      { k: 'nivel', t: 'sel', op: ['1', '2', '3'], def: '1', nombre: 'Tamaño (1 = grande)' }] },
    parrafo: { cat: 'texto', etiqueta: 'Párrafo', ayuda: 'Un texto más largo.', etapas: ['kids', 'pro'], params: [
      { k: 'texto', t: 'area', req: true, def: 'Escribe aquí tu texto.', nombre: 'Texto' }] },
    imagen: { cat: 'media', etiqueta: 'Imagen', ayuda: 'Elige un dibujo de la biblioteca.', etapas: ['kids', 'pro'], params: [
      { k: 'fuente', t: 'sel', op: Object.keys(IMAGENES), req: true, def: 'gato', nombre: 'Dibujo' },
      { k: 'alt', t: 'texto', def: '', nombre: 'Descripción (para quien no la ve)' }] },
    boton: { cat: 'accion', etiqueta: 'Botón', ayuda: 'Un botón. En PRO puede hacer cosas al pulsarlo.', etapas: ['kids', 'pro'], hijos: ['al_pulsar'], params: [
      { k: 'texto', t: 'texto', req: true, def: 'Púlsame', nombre: 'Texto del botón' },
      { k: 'color', t: 'color', def: '#5B14C8', nombre: 'Color' }] },
    fondo: { cat: 'estilo', etiqueta: 'Color de fondo', ayuda: 'Cambia el color de la página.', etapas: ['kids', 'pro'], params: [
      { k: 'color', t: 'color', req: true, def: '#FFE9A8', nombre: 'Color' }] },
    color_texto: { cat: 'estilo', etiqueta: 'Color del texto', ayuda: 'Cambia el color de las letras.', etapas: ['kids', 'pro'], params: [
      { k: 'color', t: 'color', req: true, def: '#1D1744', nombre: 'Color' }] },
    lista: { cat: 'texto', etiqueta: 'Lista', ayuda: 'Una lista con un elemento por línea.', etapas: ['pro'], params: [
      { k: 'items', t: 'area', req: true, def: 'Uno\nDos\nTres', nombre: 'Elementos (uno por línea)' }] },
    enlace: { cat: 'media', etiqueta: 'Enlace interno', ayuda: 'Salta a otra parte de la misma página.', etapas: ['pro'], params: [
      { k: 'texto', t: 'texto', req: true, def: 'Ir arriba', nombre: 'Texto' },
      { k: 'destino', t: 'sel', op: ['arriba', 'abajo'], req: true, def: 'arriba', nombre: 'Destino' }] },
    caja: { cat: 'estructura', etiqueta: 'Caja', ayuda: 'Agrupa bloques con un fondo.', etapas: ['pro'], hijos: CONTENIDO, params: [
      { k: 'color', t: 'color', def: '#F3EEFF', nombre: 'Color de la caja' }] },
    repetir: { cat: 'control', etiqueta: 'Repetir', ayuda: 'Repite lo de dentro varias veces.', etapas: ['pro'], hijos: CONTENIDO, params: [
      { k: 'veces', t: 'num', req: true, min: 1, max: 10, def: '3', nombre: 'Veces (1 a 10)' }] },
    al_pulsar: { cat: 'evento', etiqueta: 'Al pulsar', ayuda: 'Lo que ocurre cuando se pulsa el botón.', etapas: ['pro'], soloEn: ['boton'], hijos: ['mostrar_mensaje', 'cambiar_fondo'], params: [] },
    mostrar_mensaje: { cat: 'accion', etiqueta: 'Mostrar mensaje', ayuda: 'Enseña un mensaje.', etapas: ['pro'], soloEn: ['al_pulsar'], params: [
      { k: 'texto', t: 'texto', req: true, def: '¡Hola!', nombre: 'Mensaje' }] },
    cambiar_fondo: { cat: 'estilo', etiqueta: 'Cambiar fondo', ayuda: 'Cambia el color de la página al pulsar.', etapas: ['pro'], soloEn: ['al_pulsar'], params: [
      { k: 'color', t: 'color', req: true, def: '#BFE3FF', nombre: 'Color' }] }
  };

  /* ¿Se puede usar este bloque? Los hijos de un bloque (p. ej. «Al pulsar») dependen de que su padre esté permitido */
  function permitido(tipo, lista) {
    var d = BLOQUES[tipo];
    if (!d) return false;
    if (tipo === 'inicio' || !lista || !lista.length) return true;
    if (d.soloEn) return d.soloEn.some(function (p) { return permitido(p, lista); });
    return lista.indexOf(tipo) >= 0;
  }
  function catalogo(etapa, permitidos) {
    var e = etapa === 'pro' ? 'pro' : 'kids';
    return Object.keys(BLOQUES).filter(function (t) { return BLOQUES[t].etapas.indexOf(e) >= 0 && permitido(t, permitidos); });
  }

  /* ── Utilidades ── */
  function esObj(x) { return x && typeof x === 'object' && !Array.isArray(x); }
  function texto(x) { return typeof x === 'string' ? x.slice(0, MAX_TEXTO) : (typeof x === 'number' ? String(x) : ''); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var _id = 0;
  function nuevoId() { _id += 1; return 'b' + Date.now().toString(36).slice(-4) + _id.toString(36); }

  function paramValido(def, valor) {
    var v = valor == null ? '' : String(valor);
    if (def.t === 'color') return HEX.test(v);
    if (def.t === 'sel') return def.op.indexOf(v) >= 0;
    if (def.t === 'num') { var n = Number(v); return Number.isInteger(n) && n >= (def.min || 0) && n <= (def.max || 999); }
    return v.trim().length > 0;
  }

  /* ── Saneado: lo que llega del navegador o del servidor se normaliza SIEMPRE ── */
  function sanear(programa) {
    var total = 0, errores = [];
    function nodo(b, prof) {
      if (!esObj(b) || typeof b.tipo !== 'string' || !Object.prototype.hasOwnProperty.call(BLOQUES, b.tipo)) { errores.push('bloque_desconocido'); return null; }
      if (prof > MAX_PROFUNDIDAD) { errores.push('demasiado_profundo'); return null; }
      if (total >= MAX_BLOQUES) { errores.push('demasiados_bloques'); return null; }
      total += 1;
      var def = BLOQUES[b.tipo], params = {}, src = esObj(b.params) ? b.params : {};
      def.params.forEach(function (p) { if (src[p.k] != null) params[p.k] = texto(src[p.k]); });
      var hijos = [];
      if (Array.isArray(b.hijos)) b.hijos.forEach(function (h) { var n = nodo(h, prof + 1); if (n) hijos.push(n); });
      return { id: typeof b.id === 'string' && /^[\w-]{1,24}$/.test(b.id) ? b.id : nuevoId(), tipo: b.tipo, params: params, hijos: hijos };
    }
    var lista = [];
    if (esObj(programa) && Array.isArray(programa.bloques)) programa.bloques.forEach(function (b) { var n = nodo(b, 1); if (n) lista.push(n); });
    return { programa: { bloques: lista }, total: total, errores: errores };
  }

  /* ── Análisis: qué bloques están conectados, completos y producen algo ── */
  function analizar(programa) {
    var estado = {}, conectados = [], salida = { fondo: '', colorTexto: '', nodos: [], efectos: [] };
    var todos = [];

    function recorrer(lista, fn) { lista.forEach(function (b) { fn(b); recorrer(b.hijos || [], fn); }); }
    recorrer(programa.bloques, function (b) { todos.push(b); estado[b.id] = { tipo: b.tipo, conectado: false, completo: false, ejecutable: false, motivo: 'suelto' }; });

    function completo(b) {
      var d = BLOQUES[b.tipo];
      return d.params.every(function (p) { return !p.req || paramValido(p, (b.params || {})[p.k]); });
    }
    function padreValido(padre, b) {
      var d = BLOQUES[b.tipo];
      if (padre === null) return b.tipo === 'inicio';
      if (d.raiz) return false;
      if (d.soloEn) return d.soloEn.indexOf(padre.tipo) >= 0;
      var pd = BLOQUES[padre.tipo];
      return !!(pd.hijos && pd.hijos.indexOf(b.tipo) >= 0);
    }

    /* Ejecución: recorre solo lo conectado y desenrolla «Repetir» */
    function ejecutar(b, padre, destino, ctx) {
      var st = estado[b.id], d = BLOQUES[b.tipo];
      if (!padreValido(padre, b)) { if (st && !st.conectado) st.motivo = 'suelto'; return; }
      st.conectado = true;
      st.completo = completo(b);
      if (!st.completo) { st.motivo = 'incompleto'; return; }
      var p = b.params || {};
      var hijosEjec = function (dest, c) { (b.hijos || []).forEach(function (h) { ejecutar(h, b, dest, c); }); };
      var marcar = function () { st.ejecutable = true; st.motivo = 'ok'; };
      switch (b.tipo) {
        case 'inicio': marcar(); hijosEjec(destino, ctx); break;
        case 'titulo': marcar(); destino.push({ tipo: 'titulo', origen: b.id, texto: p.texto, nivel: p.nivel || '1' }); break;
        case 'parrafo': marcar(); destino.push({ tipo: 'parrafo', origen: b.id, texto: p.texto }); break;
        case 'imagen': marcar(); destino.push({ tipo: 'imagen', origen: b.id, fuente: p.fuente, alt: p.alt || '' }); break;
        case 'lista': marcar(); destino.push({ tipo: 'lista', origen: b.id, items: String(p.items).split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 30) }); break;
        case 'enlace': marcar(); destino.push({ tipo: 'enlace', origen: b.id, texto: p.texto, destino: p.destino }); break;
        case 'fondo': marcar(); salida.fondo = p.color; break;
        case 'color_texto': marcar(); salida.colorTexto = p.color; break;
        case 'boton': {
          marcar();
          var n = { tipo: 'boton', origen: b.id, texto: p.texto, color: HEX.test(p.color || '') ? p.color : '#5B14C8', acciones: [] };
          destino.push(n);
          (b.hijos || []).forEach(function (h) { ejecutar(h, b, n.acciones, ctx); });
          break;
        }
        case 'al_pulsar': marcar(); (b.hijos || []).forEach(function (h) { ejecutar(h, b, destino, ctx); }); break;
        case 'mostrar_mensaje': marcar(); destino.push({ tipo: 'mensaje', origen: b.id, texto: p.texto }); break;
        case 'cambiar_fondo': marcar(); destino.push({ tipo: 'fondo', origen: b.id, color: p.color }); break;
        case 'caja': {
          marcar();
          var c = { tipo: 'caja', origen: b.id, color: HEX.test(p.color || '') ? p.color : '#F3EEFF', hijos: [] };
          destino.push(c);
          hijosEjec(c.hijos, ctx);
          break;
        }
        case 'repetir': {
          marcar();
          var veces = Math.max(1, Math.min(10, parseInt(p.veces, 10) || 1));
          for (var i = 0; i < veces; i++) hijosEjec(destino, ctx);
          break;
        }
        default: break;
      }
      void d;
    }
    programa.bloques.forEach(function (b) { ejecutar(b, null, salida.nodos, {}); });
    todos.forEach(function (b) { if (estado[b.id].conectado) conectados.push(b); });
    return { estado: estado, salida: salida, todos: todos, conectados: conectados };
  }

  /* ── Render: salida → HTML seguro (sin scripts del alumno) ── */
  function imgSrc(clave) {
    var e = IMAGENES[clave] || IMAGENES.gato;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect width="160" height="160" rx="28" fill="#ffffff" fill-opacity=".55"/><text x="80" y="112" font-size="96" text-anchor="middle">' + e[0] + '</text></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }
  function nodoHTML(n) {
    switch (n.tipo) {
      case 'titulo': var h = Math.min(3, Math.max(1, parseInt(n.nivel, 10) || 1)); return '<h' + h + '>' + esc(n.texto) + '</h' + h + '>';
      case 'parrafo': return '<p>' + esc(n.texto) + '</p>';
      case 'imagen': return '<img src="' + imgSrc(n.fuente) + '" width="120" height="120" alt="' + esc(n.alt || (IMAGENES[n.fuente] || ['', 'Dibujo'])[1]) + '">';
      case 'lista': return '<ul>' + n.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
      case 'enlace': return '<a href="#' + (n.destino === 'abajo' ? 'pj-fin' : 'pj-inicio') + '">' + esc(n.texto) + '</a>';
      case 'boton': return '<button type="button" class="pjb" data-acc="' + esc(JSON.stringify(n.acciones.map(function (a) { return a.tipo === 'mensaje' ? { m: a.texto } : { f: a.color }; }))) + '" style="background:' + n.color + '">' + esc(n.texto) + '</button>';
      case 'caja': return '<div class="pjc" style="background:' + n.color + '">' + n.hijos.map(nodoHTML).join('') + '</div>';
      default: return '';
    }
  }
  var RUNTIME = '(function(){var o=document.getElementById("pj-msg");document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".pjb");if(!b)return;var a=[];try{a=JSON.parse(b.getAttribute("data-acc")||"[]")}catch(x){}a.forEach(function(x){if(x.m!==undefined){o.textContent=x.m;o.hidden=false}if(x.f&&/^#[0-9a-f]{6}$/i.test(x.f)){document.body.style.background=x.f}})})})();';
  function aHTML(salida) {
    var fondo = HEX.test(salida.fondo) ? salida.fondo : '#FFFFFF';
    var txt = HEX.test(salida.colorTexto) ? salida.colorTexto : '#1D1744';
    var css = 'body{margin:0;padding:20px;font:18px/1.5 system-ui,sans-serif;background:' + fondo + ';color:' + txt + '}' +
      'h1,h2,h3{margin:.3em 0}img{display:block;margin:.5em 0;border-radius:18px}button.pjb{font:inherit;font-weight:700;color:#fff;border:0;border-radius:99px;padding:10px 22px;margin:.4em 0;cursor:pointer}' +
      '.pjc{border-radius:18px;padding:14px;margin:.6em 0}#pj-msg{margin-top:12px;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.8);color:#1D1744;font-weight:700}a{color:inherit}';
    return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' + css + '</style></head><body><a id="pj-inicio"></a>' +
      salida.nodos.map(nodoHTML).join('') + '<div id="pj-msg" role="status" hidden></div><a id="pj-fin"></a><script>' + RUNTIME + '<\/script></body></html>';
  }

  /* ── Contraste (WCAG) para el requisito «texto legible» ── */
  function lum(hex) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contraste(a, b) { var l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }

  /* ── Requisitos ── */
  function aplanar(nodos, acc) { nodos.forEach(function (n) { acc.push(n); if (n.hijos) aplanar(n.hijos, acc); }); return acc; }
  function cond(valor, c) {
    var v = valor == null ? '' : String(valor);
    if (c === true || c === 'noVacio') return v.trim().length > 0;
    if (!esObj(c)) return true;
    if ('igual' in c && v.toLowerCase() !== String(c.igual).toLowerCase()) return false;
    if ('distintoDe' in c && v.toLowerCase() === String(c.distintoDe).toLowerCase()) return false;
    if ('contiene' in c && v.toLowerCase().indexOf(String(c.contiene).toLowerCase()) < 0) return false;
    if ('minLongitud' in c && v.trim().length < Number(c.minLongitud)) return false;
    if ('enSet' in c && c.enSet.indexOf(v) < 0) return false;
    if (c.noVacio && !v.trim()) return false;
    return true;
  }

  function comprobarBloque(req, an) {
    var t = req.bloque, min = req.min || 1;
    if (!BLOQUES[t]) return { ok: false, nivel: 0, detalle: 'Requisito mal configurado.' };
    var usados = an.todos.filter(function (b) { return b.tipo === t; });
    if (!usados.length) return { ok: false, nivel: 0, detalle: 'Aún no has usado el bloque «' + BLOQUES[t].etiqueta + '».' };
    var conect = usados.filter(function (b) { return an.estado[b.id].conectado; });
    if (!conect.length) return { ok: false, nivel: 1, detalle: 'El bloque «' + BLOQUES[t].etiqueta + '» está suelto. Conéctalo dentro de «Al abrir la página».' };
    var compl = conect.filter(function (b) { return an.estado[b.id].completo; });
    if (!compl.length) return { ok: false, nivel: 2, detalle: 'Completa los datos del bloque «' + BLOQUES[t].etiqueta + '».' };
    var ejec = compl.filter(function (b) { return an.estado[b.id].ejecutable; });
    if (!ejec.length) return { ok: false, nivel: 3, detalle: 'El bloque «' + BLOQUES[t].etiqueta + '» no llega a ejecutarse.' };
    var ok = ejec.filter(function (b) {
      var p = b.params || {}, bien = true;
      if (esObj(req.params)) Object.keys(req.params).forEach(function (k) { if (!cond(p[k], req.params[k])) bien = false; });
      if (req.dentro) { /* el padre debe ser de ese tipo: se comprueba en el árbol */ bien = bien && tienePadre(an, b.id, req.dentro); }
      return bien;
    });
    if (ok.length < min) {
      var motivo = esObj(req.params) && ejec.length ? 'Revisa los valores del bloque «' + BLOQUES[t].etiqueta + '»' + (req.pista ? ': ' + req.pista : '.') : 'Necesitas al menos ' + min + ' bloque(s) «' + BLOQUES[t].etiqueta + '».';
      return { ok: false, nivel: 4, detalle: motivo };
    }
    return { ok: true, nivel: 5, detalle: '' };
  }
  function tienePadre(an, id, tipoPadre) {
    var hallado = false;
    an.todos.forEach(function (b) { (b.hijos || []).forEach(function (h) { if (h.id === id && b.tipo === tipoPadre && an.estado[b.id].conectado) hallado = true; }); });
    return hallado;
  }

  function comprobarResultado(req, an) {
    var s = an.salida, todos = aplanar(s.nodos, []), r = req.resultado;
    var fallo = function (d) { return { ok: false, nivel: 4, detalle: d }; };
    var bien = { ok: true, nivel: 5, detalle: '' };
    switch (r) {
      case 'fondo_cambiado':
        if (!HEX.test(s.fondo) || s.fondo.toUpperCase() === '#FFFFFF') return fallo('La página todavía tiene el fondo blanco.');
        if (req.params && req.params.color && s.fondo.toLowerCase() !== String(req.params.color).toLowerCase()) return fallo('El fondo no es el color pedido.');
        return bien;
      case 'texto_visible': {
        var q = String(req.contiene || '').toLowerCase();
        var ok = todos.some(function (n) { return [n.texto, (n.items || []).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0; });
        return ok ? bien : fallo('En la página debe verse: «' + req.contiene + '».');
      }
      case 'min_nodos': {
        var c = todos.filter(function (n) { return !req.tipo_nodo || n.tipo === req.tipo_nodo; }).length;
        return c >= (req.min || 1) ? bien : fallo('Ahora hay ' + c + ' y se piden al menos ' + (req.min || 1) + (req.tipo_nodo ? ' (' + req.tipo_nodo + ')' : '') + ' en la página.');
      }
      case 'boton_responde': {
        var bts = todos.filter(function (n) { return n.tipo === 'boton' && n.acciones && n.acciones.length; });
        return bts.length ? bien : fallo('Ningún botón hace nada al pulsarlo todavía.');
      }
      case 'orden': {
        var seq = (req.orden || []).slice(), i = 0;
        s.nodos.forEach(function (n) { if (i < seq.length && n.tipo === seq[i]) i += 1; });
        return i >= seq.length ? bien : fallo('El orden en la página debe ser: ' + seq.join(' → ') + '.');
      }
      case 'contraste_legible': {
        var f = HEX.test(s.fondo) ? s.fondo : '#FFFFFF', t = HEX.test(s.colorTexto) ? s.colorTexto : '#1D1744';
        return contraste(f, t) >= 4.5 ? bien : fallo('El texto casi no se lee sobre ese fondo. Cambia un color.');
      }
      default: return { ok: false, nivel: 0, detalle: 'Requisito mal configurado.' };
    }
  }

  /* Los bloques obligatorios de la modalidad «Obligatorio» se convierten en requisitos */
  function normalizarReto(reto) {
    var r = JSON.parse(JSON.stringify(reto || {}));
    r.requisitos = Array.isArray(r.requisitos) ? r.requisitos.slice(0, 30) : [];
    if (Array.isArray(r.bloques_obligatorios)) {
      r.bloques_obligatorios.forEach(function (t) {
        if (BLOQUES[t] && !r.requisitos.some(function (q) { return q.tipo === 'bloque' && q.bloque === t; })) {
          r.requisitos.push({ id: 'ob_' + t, tipo: 'bloque', bloque: t, etiqueta: 'Utiliza el bloque «' + BLOQUES[t].etiqueta + '»' });
        }
      });
    }
    r.requisitos.forEach(function (q, i) { if (!q.id) q.id = 'r' + (i + 1); });
    return r;
  }

  function huella(programa) {
    function canon(b) { return { t: b.tipo, p: Object.keys(b.params || {}).sort().map(function (k) { return [k, b.params[k]]; }), h: (b.hijos || []).map(canon) }; }
    var s = JSON.stringify(programa.bloques.map(canon)), h1 = 0x811c9dc5, h2 = 0x01000193 ^ s.length;
    for (var i = 0; i < s.length; i++) {
      h1 = Math.imul(h1 ^ s.charCodeAt(i), 0x01000193) >>> 0;
      h2 = Math.imul(h2 + s.charCodeAt(i) + 0x9e37, 0x85ebca6b) >>> 0;
    }
    return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0'));
  }

  /* Evaluación completa: es la función que usan el navegador y el servidor */
  function evaluar(retoCrudo, programaCrudo) {
    var reto = normalizarReto(retoCrudo);
    var sn = sanear(programaCrudo), programa = sn.programa;
    var an = analizar(programa), res = [];
    var permitidos = reto.bloques_permitidos;
    var prohibidos = [];
    if (reto.modalidad === 'obligatorio' && Array.isArray(permitidos) && permitidos.length) {
      an.todos.forEach(function (b) { if (!permitido(b.tipo, permitidos) && prohibidos.indexOf(b.tipo) < 0) prohibidos.push(b.tipo); });
    }
    reto.requisitos.forEach(function (q) {
      var r = q.tipo === 'resultado' ? comprobarResultado(q, an) : q.tipo === 'orden' ? comprobarResultado({ resultado: 'orden', orden: q.orden }, an) : comprobarBloque(q, an);
      res.push({ id: q.id, ok: r.ok, nivel: r.nivel, detalle: r.ok ? '' : r.detalle });
    });
    if (reto.min_bloques) {
      var n = an.conectados.filter(function (b) { return b.tipo !== 'inicio'; }).length;
      res.push({ id: 'min_bloques', ok: n >= reto.min_bloques, nivel: n >= reto.min_bloques ? 5 : 2, detalle: n >= reto.min_bloques ? '' : 'Usa al menos ' + reto.min_bloques + ' bloques conectados (ahora ' + n + ').' });
    }
    if (prohibidos.length) res.push({ id: 'bloques_no_permitidos', ok: false, nivel: 0, detalle: 'Este reto no permite: ' + prohibidos.map(function (t) { return BLOQUES[t].etiqueta; }).join(', ') + '.' });
    var cumplidos = res.filter(function (x) { return x.ok; }).length, total = res.length;
    var umbral = Math.min(100, Math.max(1, Number(reto.umbral) || 100));
    var porc = total ? Math.round(cumplidos * 100 / total) : 0;
    var hayErrorSanear = sn.errores.length > 0;
    return {
      requisitos: res, cumplidos: cumplidos, total: total, porcentaje: porc,
      superado: total > 0 && porc >= umbral && !prohibidos.length && !hayErrorSanear,
      huella: huella(programa), salida: an.salida, estado: an.estado, avisos: sn.errores, programa: programa
    };
  }

  function bloqueNuevo(tipo) {
    var d = BLOQUES[tipo], params = {};
    d.params.forEach(function (p) { params[p.k] = p.def == null ? '' : p.def; });
    return { id: nuevoId(), tipo: tipo, params: params, hijos: [] };
  }

  return {
    permitido: permitido, BLOQUES: BLOQUES, IMAGENES: IMAGENES, COLORES: COLORES, MAX_BLOQUES: MAX_BLOQUES,
    catalogo: catalogo, sanear: sanear, analizar: analizar, aHTML: aHTML, imgSrc: imgSrc,
    evaluar: evaluar, normalizarReto: normalizarReto, huella: huella, bloqueNuevo: bloqueNuevo, contraste: contraste
  };
});
