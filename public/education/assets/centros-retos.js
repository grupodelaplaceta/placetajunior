/* Placeta Junior Centros · gestión de Retos Code (única zona con cuentas).
 * Crear retos con requisitos, publicar (enlace abierto o con código de acceso) y ver resultados por código de clase. */
(function () {
  'use strict';
  var W = window.PJWeb, SESION = 'pj27-sesion';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') n.className = attrs[k]; else if (k === 'text') n.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] === true) n.setAttribute(k, ''); else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  var token = null; try { token = sessionStorage.getItem(SESION); } catch (e) { /* sin almacenamiento */ }
  var org = null, retos = [], edicion = null;
  var ERR = { no_autenticado: 'Tu sesión ha caducado. Vuelve a entrar.', no_autorizado: 'No tienes permiso en este centro.', centro_no_activo: 'El centro no está activo.', reto_no_valido: 'Revisa el formulario: faltan datos o no son válidos.', reto_archivado: 'Este reto está archivado.', bd_no_disponible: 'La base de datos no responde. Inténtalo más tarde.', bd_tabla_no_encontrada: 'Falta ejecutar la migración 0003 en Supabase.' };

  function api(ruta, op) {
    op = op || {};
    return fetch('/api/centros/' + org + ruta, { method: op.metodo || 'GET', headers: Object.assign({ Authorization: 'Bearer ' + token, Accept: 'application/json' }, op.cuerpo ? { 'Content-Type': 'application/json' } : {}), body: op.cuerpo ? JSON.stringify(op.cuerpo) : undefined, cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.error || 'error'); e.d = d; throw e; } return d; }); });
  }
  function aviso(msg, tipo) { var a = $('#cr-aviso'); a.className = 'pjs-aviso ' + (tipo || 'info'); a.textContent = msg; a.hidden = !msg; if (msg) a.scrollIntoView({ block: 'nearest' }); }
  function fallo(e) { aviso((ERR[e.message] || 'No se pudo completar la acción.') + (e.d && e.d.campo ? ' (' + e.d.campo + ': ' + (e.d.motivo || '') + ')' : ''), 'mal'); }
  function ir(t) {
    ['lista', 'crear', 'resultados'].forEach(function (x) { $('#t-' + x).hidden = x !== t; });
    document.querySelectorAll('#cr-tabs [data-t]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-t') === t || (t === 'resultados' && false))); });
    aviso('');
  }

  /* ── Lista ── */
  function cargar() {
    return api('/retos').then(function (d) { retos = d.retos || []; pintarLista(); }).catch(fallo);
  }
  var ESTADOS = { borrador: 'Borrador', publicada: 'Publicada', cerrada: 'Cerrada' };
  function enlaceDe(r, acceso) { return location.origin + '/code/retos/' + r.codigo + (acceso ? '?c=' + acceso : ''); }
  function copiar(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { aviso('Copiado: ' + t, 'ok'); }, function () { aviso('Copia a mano: ' + t, 'info'); }); }
  function pintarLista() {
    var c = $('#t-lista'); c.textContent = '';
    if (!retos.length) {
      c.appendChild(el('div', { class: 'pjs-card cr-vacio' }, [el('h2', { text: 'Aún no tienes retos' }), el('p', { text: 'Crea el primero: por ejemplo «Mi primera web» para Primaria.' }), el('button', { class: 'pjs-btn or', type: 'button', text: 'Crear reto', onclick: function () { nuevo('primera'); } })]));
      return;
    }
    var g = el('div', { class: 'cr-lista' });
    retos.forEach(function (r) {
      var pub = r.estado === 'publicada';
      var sel = el('select', { 'aria-label': 'Cómo publicar ' + r.nombre }, [el('option', { value: 'publico', text: 'Enlace abierto' }), el('option', { value: 'codigo', text: 'Con código de acceso' })]);
      var card = el('article', { class: 'pjs-card cr-card' }, [
        el('div', { class: 'pjs-fila' }, [el('span', { class: 'pjs-chip ' + r.etapa, text: r.etapa === 'kids' ? 'KIDS · Primaria' : 'PRO · ESO' }), el('span', { class: 'pjs-chip', text: r.codigo }), el('span', { class: 'pjs-chip ' + (pub ? 'ok' : ''), text: ESTADOS[r.estado] || r.estado })]),
        el('h3', { text: r.nombre }),
        el('p', { text: [r.modalidad, r.dificultad, r.requisitos.length + (r.config.bloques_obligatorios || []).length + ' requisitos'].join(' · ') }),
        el('p', { text: r.stats ? r.stats.intentos + ' intento(s) · ' + r.stats.entregas + ' entrega(s)' : '' }),
        pub ? el('p', { class: 'cr-enlace', text: 'Enlace: /code/retos/' + r.codigo + (r.publicacion && r.publicacion.ambito === 'codigo' ? ' (requiere código de acceso)' : '') }) : null,
        el('div', { class: 'pjs-acciones' }, [
          el('button', { class: 'pjs-btn ol pe', type: 'button', text: 'Editar', onclick: function () { editar(r); } }),
          el('button', { class: 'pjs-btn ol pe', type: 'button', text: 'Duplicar', onclick: function () { editar(r); edicion.id = null; edicion.nombre = (edicion.nombre + ' (copia)').slice(0, 80); formulario(); aviso('Es una copia: al guardar se crea un reto nuevo con otro código.', 'info'); } }),
          pub ? el('button', { class: 'pjs-btn ol pe', type: 'button', text: 'Copiar enlace', onclick: function () { copiar(enlaceDe(r)); } }) : null,
          pub ? el('button', { class: 'pjs-btn ol pe', type: 'button', text: 'Cerrar', onclick: function () { estado(r, 'cerrar'); } }) : null,
          !pub ? sel : null,
          !pub ? el('button', { class: 'pjs-btn or pe', type: 'button', text: 'Publicar', onclick: function () { publicar(r, sel.value); } }) : null,
          el('button', { class: 'pjs-btn mo pe', type: 'button', text: 'Resultados', onclick: function () { resultados(r); } }),
          el('button', { class: 'pjs-btn ol pe', type: 'button', text: 'Archivar', onclick: function () { if (confirm('¿Archivar «' + r.nombre + '»? Dejará de estar disponible.')) estado(r, 'archivar'); } })
        ])
      ]);
      g.appendChild(card);
    });
    c.appendChild(g);
  }
  function estado(r, accion) { api('/retos/' + r.id + '/publicar', { metodo: 'POST', cuerpo: { accion: accion } }).then(function () { aviso('Hecho.', 'ok'); return cargar(); }).catch(fallo); }
  function publicar(r, ambito) {
    api('/retos/' + r.id + '/publicar', { metodo: 'POST', cuerpo: { accion: 'publicar', ambito: ambito } }).then(function (d) {
      var url = location.origin + d.enlace;
      aviso(d.codigoAcceso ? 'Publicado. Código de acceso: ' + d.codigoAcceso + ' (anótalo: no se vuelve a mostrar). Enlace completo: ' + url : 'Publicado. Enlace para el alumnado: ' + url, 'ok');
      copiar(url); return cargar();
    }).catch(fallo);
  }

  /* ── Crear / editar ── */
  var PLANTILLA = { nombre: 'Mi primera web', etapa: 'kids', modalidad: 'proyecto', dificultad: 'basica', objetivo: 'Construye una página sobre tu animal favorito.', instrucciones: 'Cuelga los bloques de «Al abrir la página». Los bloques sueltos no cuentan.',
    reqs: [['bloque', 'inicio', 'Utilizar un bloque de inicio'], ['bloque', 'titulo', 'Añadir un título', true], ['bloque', 'parrafo', 'Añadir al menos un párrafo', true], ['bloque', 'imagen', 'Insertar una imagen'], ['bloque', 'boton', 'Crear un botón', true], ['bloque', 'fondo', 'Cambiar el color de fondo']].map(function (x) { return { tipo: x[0], bloque: x[1], etiqueta: x[2], noVacio: !!x[3] }; }) };
  var RES = { fondo_cambiado: 'El fondo no es blanco', texto_visible: 'Se ve un texto concreto', min_nodos: 'Aparecen N elementos', boton_responde: 'Un botón responde al pulsarlo', efecto: 'Al interactuar ocurre un efecto', orden: 'Orden de elementos', contraste_legible: 'El texto se lee bien (contraste)' };
  var EFECTOS = { mensaje: 'Aparece un mensaje', sonido: 'Suena algo', animar: 'Algo se anima', variable: 'Cambia una variable', texto: 'Cambia un texto', fondo: 'Cambia el fondo', color: 'Cambia un color', ocultar: 'Algo se muestra u oculta' };
  var OPS = { distintoDe: 'es distinto de', igual: 'es igual a', contiene: 'contiene', minLongitud: 'tiene al menos N letras' };
  var NODOS = ['titulo', 'parrafo', 'imagen', 'boton', 'lista', 'enlace', 'caja', 'columnas', 'separador', 'entrada', 'casilla', 'var', 'temporizador'];

  function rq(tipo, o) { return Object.assign({ tipo: tipo }, o); }
  var PLANTILLAS = {
    primera: ['Mi primera web (Primaria, proyecto)', PLANTILLA],
    boton: ['Botón sorpresa (Primaria, efectos)', { nombre: 'Botón sorpresa', etapa: 'kids', modalidad: 'proyecto', dificultad: 'basica', objetivo: 'Haz un botón que enseñe un mensaje y haga un sonido.', instrucciones: 'Dentro del botón pon «Al pulsar» y lo que quieras que pase.', permitidos: ['titulo', 'imagen', 'boton', 'fondo', 'mostrar_mensaje', 'sonido'],
      reqs: [rq('bloque', { bloque: 'titulo', etiqueta: 'Pon un título', noVacio: true }), rq('bloque', { bloque: 'boton', etiqueta: 'Crea un botón' }), rq('resultado', { resultado: 'efecto', efecto: 'mensaje', etiqueta: 'Al pulsar aparece un mensaje' }), rq('resultado', { resultado: 'efecto', efecto: 'sonido', etiqueta: 'Al pulsar suena algo' })] }],
    contador: ['Contador de clics (ESO, variables)', { nombre: 'Contador de clics', etapa: 'pro', modalidad: 'proyecto', dificultad: 'media', objetivo: 'Cuenta las pulsaciones de un botón y avisa al llegar a 5.', instrucciones: 'Usa una variable, un botón que sume y un «Si…».',
      reqs: [rq('bloque', { bloque: 'variable', etiqueta: 'Crea una variable' }), rq('bloque', { bloque: 'mostrar_variable', etiqueta: 'Enseña la variable' }), rq('bloque', { bloque: 'sumar', etiqueta: 'El botón suma a la variable' }), rq('bloque', { bloque: 'si', etiqueta: 'Usa un «Si…»' }), rq('resultado', { resultado: 'efecto', efecto: 'variable', etiqueta: 'Al pulsar cambia la variable' })] }],
    diseno: ['Portada con estilo (ESO, personalización)', { nombre: 'Portada con estilo', etapa: 'pro', modalidad: 'libre', dificultad: 'avanzada', objetivo: 'Diseña una portada con columnas, tarjetas con borde y un fondo que no sea liso.', instrucciones: 'Juega con el estilo de la página, el fondo, las columnas y las cajas.',
      reqs: [rq('bloque', { bloque: 'tema', etiqueta: 'Elige una letra especial', cond_k: 'fuente', cond_op: 'distintoDe', cond_v: 'sistema' }), rq('bloque', { bloque: 'fondo', etiqueta: 'Fondo que no sea liso', cond_k: 'tipo', cond_op: 'distintoDe', cond_v: 'liso' }), rq('bloque', { bloque: 'columnas', etiqueta: 'Usa columnas' }), rq('bloque', { bloque: 'caja', etiqueta: 'Una caja con borde', cond_k: 'borde', cond_op: 'distintoDe', cond_v: 'no' }), rq('resultado', { resultado: 'contraste_legible', etiqueta: 'Los textos se leen bien' })] }],
    libre: ['En blanco', { nombre: '', etapa: 'kids', modalidad: 'libre', dificultad: 'basica', objetivo: '', instrucciones: '', reqs: [] }]
  };
  function nuevo(clave) {
    var base = PLANTILLAS[clave === true ? 'primera' : (clave || 'libre')][1];
    edicion = JSON.parse(JSON.stringify(base)); edicion.id = null; formulario(); ir('crear'); mostrarTab('crear');
  }
  function editar(r) {
    var c = r.config || {};
    edicion = { id: r.id, nombre: r.nombre, etapa: r.etapa, modalidad: r.modalidad, dificultad: r.dificultad, objetivo: r.objetivo, instrucciones: r.instrucciones, permitidos: c.bloques_permitidos || [], obligatorios: c.bloques_obligatorios || [], min_bloques: c.min_bloques, umbral: c.umbral, pide: !!c.pide_identificador, max_intentos: c.max_intentos,
      reqs: r.requisitos.map(function (q) {
        var x = { id: q.id, tipo: q.tipo, bloque: q.bloque, etiqueta: q.etiqueta, pista: q.pista, min: q.min, resultado: q.resultado, contiene: q.contiene, tipo_nodo: q.tipo_nodo, orden: (q.orden || []).join(', ') };
        if (q.params) {
          Object.keys(q.params).forEach(function (k) {
            var c = q.params[k];
            if (c === 'noVacio') x.noVacio = true;
            else if (c && typeof c === 'object') { var op = Object.keys(c)[0]; if (op && OPS[op]) { x.cond_k = k; x.cond_op = op; x.cond_v = String(c[op]); } }
          });
        }
        x.efecto = q.efecto;
        (c.pasos || []).forEach(function (p) { if (p.requisitos.indexOf(q.id) >= 0) { x.paso_t = p.titulo; x.paso_i = p.instruccion; } });
        return x;
      }) };
    formulario(); ir('crear'); mostrarTab('crear');
  }
  function mostrarTab(t) { document.querySelectorAll('#cr-tabs [data-t]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-t') === t)); }); }

  function campo(label, ctl, ayuda) { return el('div', { class: 'pjs-campo' }, [el('label', { text: label }), ctl, ayuda ? el('small', { text: ayuda }) : null]); }
  function formulario() {
    var e = edicion, c = $('#t-crear'); c.textContent = '';
    var nombre = el('input', { type: 'text', maxlength: '80', value: e.nombre }); nombre.addEventListener('input', function () { e.nombre = nombre.value; });
    var etapa = el('select', {}, [el('option', { value: 'kids', text: 'KIDS · Primaria', selected: e.etapa === 'kids' }), el('option', { value: 'pro', text: 'PRO · ESO', selected: e.etapa === 'pro' })]);
    etapa.addEventListener('change', function () { e.etapa = etapa.value; e.permitidos = []; e.obligatorios = []; formulario(); });
    var MOD = { guiado: 'Guiado (paso a paso)', obligatorio: 'Obligatorio (bloques concretos)', libre: 'Libre con objetivos', proyecto: 'Proyecto', evaluacion: 'Evaluación (resultado automático)' };
    var mod = el('select', {}, Object.keys(MOD).map(function (k) { return el('option', { value: k, text: MOD[k], selected: e.modalidad === k }); }));
    mod.addEventListener('change', function () { e.modalidad = mod.value; formulario(); });
    var dif = el('select', {}, [['basica', 'Básica'], ['media', 'Media'], ['avanzada', 'Avanzada']].map(function (d) { return el('option', { value: d[0], text: d[1], selected: e.dificultad === d[0] }); }));
    dif.addEventListener('change', function () { e.dificultad = dif.value; });
    var obj = el('textarea', { maxlength: '300' }); obj.value = e.objetivo; obj.addEventListener('input', function () { e.objetivo = obj.value; });
    var ins = el('textarea', { maxlength: '400' }); ins.value = e.instrucciones; ins.addEventListener('input', function () { e.instrucciones = ins.value; });
    var izq = el('div', { class: 'pjs-card' }, [el('h2', { text: e.id ? 'Editar reto' : 'Nuevo reto' }), campo('Nombre', nombre), campo('Etapa', etapa), campo('Tipo de reto', mod), campo('Dificultad', dif), campo('Objetivo', obj, 'Qué debe conseguir el alumno.'), campo('Instrucciones', ins), el('p', { class: 'pjs-aviso warn', text: 'Recuerda al alumnado que no escriba datos personales en sus páginas: las entregas se conservan hasta que las borres o se purguen.' })]);
    if (!e.id) {
      var ps = el('select', { 'aria-label': 'Plantilla' }, [el('option', { value: '', text: 'Empezar desde una plantilla…' })].concat(Object.keys(PLANTILLAS).map(function (k) { return el('option', { value: k, text: PLANTILLAS[k][0] }); })));
      ps.addEventListener('change', function () { if (ps.value) nuevo(ps.value); });
      izq.appendChild(campo('Plantillas', ps, 'Cargan nombre, tipo y requisitos para que los ajustes.'));
    }

    /* Bloques permitidos y obligatorios */
    var cat = W.catalogo(e.etapa).filter(function (t) { return t !== 'inicio'; });
    function checks(lista, clave) {
      return el('div', { class: 'cr-checks' }, cat.filter(function (t) { return clave === 'permitidos' ? !W.BLOQUES[t].soloEn : true; }).map(function (t) {
        var cb = el('input', { type: 'checkbox', checked: (e[clave] || []).indexOf(t) >= 0 });
        cb.addEventListener('change', function () { e[clave] = e[clave] || []; var i = e[clave].indexOf(t); if (cb.checked && i < 0) e[clave].push(t); if (!cb.checked && i >= 0) e[clave].splice(i, 1); });
        return el('label', {}, [cb, W.BLOQUES[t].etiqueta]);
      }));
    }
    var opciones = el('div', { class: 'pjs-card' }, [el('h2', { text: 'Bloques' }),
      campo('Bloques permitidos', checks(cat, 'permitidos'), 'Si no marcas ninguno, se permiten todos los de la etapa.'),
      campo('Bloques obligatorios', checks(cat, 'obligatorios'), 'Cada bloque marcado pasa a ser un requisito automático.')]);

    /* Requisitos */
    var reqs = el('div', { class: 'cr-reqs' });
    e.reqs.forEach(function (q, i) {
      var tipo = el('select', {}, [['bloque', 'Usa un bloque'], ['resultado', 'Resultado en la página'], ['orden', 'Orden de elementos']].map(function (t) { return el('option', { value: t[0], text: t[1], selected: q.tipo === t[0] }); }));
      tipo.addEventListener('change', function () { q.tipo = tipo.value; formulario(); });
      var et = el('input', { type: 'text', maxlength: '120', value: q.etiqueta || '', placeholder: 'Texto que verá el alumno' }); et.addEventListener('input', function () { q.etiqueta = et.value; });
      var fila = el('div', { class: 'pjs-fila' }), cajaExtra = null;
      if (q.tipo === 'bloque') {
        var bs = el('select', {}, Object.keys(W.BLOQUES).filter(function (t) { return W.BLOQUES[t].etapas.indexOf(e.etapa) >= 0; }).map(function (t) { return el('option', { value: t, text: W.BLOQUES[t].etiqueta, selected: q.bloque === t }); }));
        if (!q.bloque) q.bloque = bs.value;
        bs.addEventListener('change', function () { q.bloque = bs.value; if (!q.etiqueta) { q.etiqueta = 'Utiliza «' + W.BLOQUES[q.bloque].etiqueta + '»'; et.value = q.etiqueta; } });
        var mn = el('input', { type: 'number', min: '1', max: '20', value: q.min || 1, 'aria-label': 'Mínimo de bloques' }); mn.addEventListener('input', function () { q.min = Number(mn.value) || 1; });
        var nv = el('input', { type: 'checkbox', checked: !!q.noVacio }); nv.addEventListener('change', function () { q.noVacio = nv.checked; });
        fila.appendChild(bs); fila.appendChild(el('label', {}, ['Mínimo ', mn])); fila.appendChild(el('label', { class: 'pjs-fila' }, [nv, 'Con datos escritos']));
        var defB = W.BLOQUES[q.bloque || bs.value] || { params: [] };
        var cp = el('select', { 'aria-label': 'Opción a comprobar' }, [el('option', { value: '', text: 'Sin condición extra' })].concat(defB.params.filter(function (x) { return x.t !== 'nombre' && x.t !== 'ref'; }).map(function (x) { return el('option', { value: x.k, text: x.nombre, selected: q.cond_k === x.k }); })));
        var co = el('select', { 'aria-label': 'Operador' }, Object.keys(OPS).map(function (k) { return el('option', { value: k, text: OPS[k], selected: (q.cond_op || 'distintoDe') === k }); }));
        var cv = el('input', { type: 'text', maxlength: '80', value: q.cond_v || '', placeholder: 'valor (p. ej. ninguna)', 'aria-label': 'Valor' });
        cp.addEventListener('change', function () { q.cond_k = cp.value; }); co.addEventListener('change', function () { q.cond_op = co.value; }); cv.addEventListener('input', function () { q.cond_v = cv.value; });
        bs.addEventListener('change', function () { q.cond_k = ''; formulario(); });
        cajaExtra = el('div', { class: 'pjs-fila' }, [cp, co, cv]);
      } else if (q.tipo === 'resultado') {
        var rs = el('select', {}, Object.keys(RES).filter(function (k) { return k !== 'orden'; }).map(function (k) { return el('option', { value: k, text: RES[k], selected: q.resultado === k }); }));
        if (!q.resultado) q.resultado = rs.value;
        rs.addEventListener('change', function () { q.resultado = rs.value; formulario(); });
        fila.appendChild(rs);
        if (q.resultado === 'efecto') { var ef = el('select', {}, Object.keys(EFECTOS).map(function (k) { return el('option', { value: k, text: EFECTOS[k], selected: (q.efecto || 'mensaje') === k }); })); if (!q.efecto) q.efecto = 'mensaje'; ef.addEventListener('change', function () { q.efecto = ef.value; }); fila.appendChild(ef); }
        if (q.resultado === 'texto_visible') { var tx = el('input', { type: 'text', value: q.contiene || '', placeholder: 'Texto que debe verse' }); tx.addEventListener('input', function () { q.contiene = tx.value; }); fila.appendChild(tx); }
        if (q.resultado === 'min_nodos') {
          var tn = el('select', {}, [el('option', { value: '', text: 'Cualquier elemento' })].concat(NODOS.map(function (n) { return el('option', { value: n, text: n, selected: q.tipo_nodo === n }); }))); tn.addEventListener('change', function () { q.tipo_nodo = tn.value; });
          var mm = el('input', { type: 'number', min: '1', max: '50', value: q.min || 1 }); mm.addEventListener('input', function () { q.min = Number(mm.value) || 1; });
          fila.appendChild(tn); fila.appendChild(mm);
        }
      } else {
        var ord = el('input', { type: 'text', value: q.orden || '', placeholder: 'titulo, imagen, parrafo, boton', list: 'cr-nodos' }); ord.addEventListener('input', function () { q.orden = ord.value; }); fila.appendChild(ord);
      }
      var cab = el('div', { class: 'cr-req-cab' }, [el('span', { text: 'Requisito ' + (i + 1) }), el('button', { class: 'pjs-btn ol pe', type: 'button', text: 'Quitar', onclick: function () { e.reqs.splice(i, 1); formulario(); } })]);
      var caja = el('div', { class: 'cr-req' }, [cab, el('div', { class: 'pjs-fila' }, [tipo]), fila, cajaExtra, et]);
      if (e.modalidad === 'guiado') {
        var pt = el('input', { type: 'text', maxlength: '80', value: q.paso_t || '', placeholder: 'Paso: título (p. ej. Paso 1 · Empieza)' }); pt.addEventListener('input', function () { q.paso_t = pt.value; });
        var pi = el('input', { type: 'text', maxlength: '200', value: q.paso_i || '', placeholder: 'Paso: instrucción' }); pi.addEventListener('input', function () { q.paso_i = pi.value; });
        caja.appendChild(el('div', { class: 'pjs-fila' }, [pt, pi]));
      }
      reqs.appendChild(caja);
    });
    var dl = el('datalist', { id: 'cr-nodos' }, NODOS.map(function (n) { return el('option', { value: n }); }));
    var extra = el('div', { class: 'pjs-fila' });
    var mb = el('input', { type: 'number', min: '1', max: '60', value: e.min_bloques || '' }); mb.addEventListener('input', function () { e.min_bloques = Number(mb.value) || null; });
    var um = el('input', { type: 'number', min: '1', max: '100', value: e.umbral || '' }); um.addEventListener('input', function () { e.umbral = Number(um.value) || null; });
    extra.appendChild(campo('Mínimo de bloques conectados', mb)); extra.appendChild(campo('% para superar (100 por defecto)', um));
    var pide = el('input', { type: 'checkbox', checked: !!e.pide }); pide.addEventListener('change', function () { e.pide = pide.checked; });
    var mi = el('input', { type: 'number', min: '1', max: '10', value: e.max_intentos || '' }); mi.addEventListener('input', function () { e.max_intentos = Number(mi.value) || null; });
    var der = el('div', { class: 'pjs-card' }, [el('h2', { text: 'Requisitos' }), el('p', { text: 'El sistema comprueba que el bloque está conectado, completo y que produce el resultado: un botón suelto no cuenta.' }), reqs, dl,
      el('button', { class: 'pjs-btn ol pe', type: 'button', text: '＋ Añadir requisito', onclick: function () { e.reqs.push({ tipo: 'bloque', bloque: '', etiqueta: '' }); formulario(); } }), el('hr'), extra,
      el('div', { class: 'pjs-campo' }, [el('label', { class: 'pjs-fila' }, [pide, 'Pedir un código de clase al entregar']), el('small', { text: 'Para identificar entregas sin nombres: tú repartes códigos como «3A-14». Nunca nombres ni correos.' })]),
      e.modalidad === 'evaluacion' ? campo('Máximo de intentos por código de clase', mi, 'Solo se aplica si pides código de clase.') : null,
      el('div', { class: 'pjs-acciones' }, [el('button', { class: 'pjs-btn or', type: 'button', text: e.id ? 'Guardar cambios' : 'Guardar reto', onclick: guardar }), el('button', { class: 'pjs-btn ol', type: 'button', text: 'Cancelar', onclick: function () { ir('lista'); mostrarTab('lista'); } })])]);
    c.appendChild(el('div', { class: 'cr-form' }, [el('div', { class: 'pjs-grid' }, [izq, opciones]), der]));
  }

  function cuerpoDe(e) {
    var pasos = [];
    var reqs = e.reqs.map(function (q, i) {
      var id = q.id || 'r' + (i + 1), o = { id: id, tipo: q.tipo, etiqueta: (q.etiqueta || '').trim() };
      if (q.pista) o.pista = q.pista;
      if (q.tipo === 'bloque') {
        o.bloque = q.bloque; if (q.min > 1) o.min = q.min;
        if (q.noVacio && W.BLOQUES[q.bloque]) { var p = W.BLOQUES[q.bloque].params.filter(function (x) { return x.req && x.t !== 'color' && x.t !== 'sel' && x.t !== 'ref'; })[0]; if (p) { o.params = {}; o.params[p.k] = 'noVacio'; } }
        if (q.cond_k && q.cond_v !== undefined && q.cond_v !== '') { o.params = o.params || {}; var cnd = {}; cnd[q.cond_op || 'distintoDe'] = (q.cond_op === 'minLongitud') ? Number(q.cond_v) || 0 : q.cond_v; o.params[q.cond_k] = cnd; }
      } else if (q.tipo === 'resultado') {
        o.resultado = q.resultado; if (q.resultado === 'texto_visible') o.contiene = q.contiene;
        if (q.resultado === 'efecto') o.efecto = q.efecto || 'mensaje';
        if (q.resultado === 'min_nodos') { o.min = q.min || 1; if (q.tipo_nodo) o.tipo_nodo = q.tipo_nodo; }
      } else o.orden = String(q.orden || '').split(/[,→>\s]+/).filter(Boolean);
      if (e.modalidad === 'guiado' && q.paso_t) pasos.push({ titulo: q.paso_t, instruccion: q.paso_i || '', requisitos: [id] });
      return o;
    });
    var b = { id: e.id || undefined, nombre: e.nombre, etapa: e.etapa, modalidad: e.modalidad, dificultad: e.dificultad, objetivo: e.objetivo, instrucciones: e.instrucciones, requisitos: reqs,
      bloques_permitidos: e.permitidos || [], bloques_obligatorios: e.obligatorios || [], min_bloques: e.min_bloques || undefined, umbral: e.umbral || undefined, pide_identificador: !!e.pide, max_intentos: e.modalidad === 'evaluacion' ? (e.max_intentos || undefined) : undefined };
    if (e.modalidad === 'guiado') b.pasos = pasos;
    return b;
  }
  function guardar() {
    var e = edicion;
    if (!e.nombre || e.nombre.trim().length < 3) return aviso('Ponle un nombre al reto (mínimo 3 letras).', 'mal');
    if (e.reqs.some(function (q) { return !(q.etiqueta || '').trim(); })) return aviso('Cada requisito necesita un texto para el alumnado.', 'mal');
    api('/retos', { metodo: 'POST', cuerpo: cuerpoDe(e) }).then(function (d) { ir('lista'); mostrarTab('lista'); return cargar().then(function () { aviso('Reto guardado con el código ' + d.reto.codigo + '. Publícalo para que el alumnado pueda abrirlo.', 'ok'); }); }).catch(fallo);
  }

  /* ── Resultados ── */
  function resultados(r) {
    api('/retos/' + r.id + '/resultados').then(function (d) {
      var c = $('#t-resultados'); c.textContent = '';
      ir('resultados'); mostrarTab('');
      c.appendChild(el('div', { class: 'pjs-fila' }, [el('h2', { text: d.reto.nombre + ' · ' + d.reto.codigo }), el('button', { class: 'pjs-btn ol pe', type: 'button', text: '← Volver', onclick: function () { ir('lista'); mostrarTab('lista'); } })]));
      c.appendChild(el('div', { class: 'cr-resumen' }, [['Intentos', d.resumen.intentos], ['Superados', d.resumen.superados], ['Media', d.resumen.mediaPorcentaje + '%']].map(function (x) { return el('div', { class: 'pjs-card' }, [el('div', { class: 'cr-num', text: String(x[1]) }), el('small', { text: x[0] })]); })));
      var req = el('div', { class: 'pjs-card' }, [el('h3', { text: 'Requisitos más difíciles' })]);
      d.porRequisito.forEach(function (q) { req.appendChild(el('div', { class: 'cr-barra-req' }, [el('span', { text: q.etiqueta }), el('div', { class: 'pjs-prog' }, [el('i', { class: 'w' + Math.round(q.porcentaje / 10) })]), el('b', { text: q.porcentaje + '%' })])); });
      c.appendChild(req);
      var tb = el('tbody'); d.entregas.forEach(function (f) {
        tb.appendChild(el('tr', {}, [el('td', { text: f.identificador || '—' }), el('td', { text: f.intento }), el('td', { text: f.cumplidos + '/' + f.total }), el('td', {}, [el('span', { class: 'pjs-chip ' + (f.superado ? 'ok' : 'mal'), text: f.superado ? 'Superado' : 'Pendiente' })]), el('td', { text: new Date(f.ultima).toLocaleString('es-ES') }), el('td', {}, [f.entregaId ? el('button', { class: 'pjs-btn ol pe', type: 'button', text: 'Ver', onclick: function () { ver(r, f.entregaId); } }) : null])]));
      });
      var tabla = el('table', { class: 'pjs-tabla' }, [el('thead', {}, [el('tr', {}, ['Código de clase', 'Intento', 'Requisitos', 'Estado', 'Última entrega', ''].map(function (h) { return el('th', { text: h }); }))]), tb]);
      c.appendChild(el('div', { class: 'pjs-card' }, [el('h3', { text: 'Entregas' }), d.entregas.length ? el('div', { class: 'pjs-scroll' }, [tabla]) : el('p', { text: 'Todavía no hay entregas.' }),
        el('div', { class: 'pjs-acciones' }, [d.entregas.length ? el('button', { class: 'pjs-btn ol pe', type: 'button', text: 'Descargar CSV', onclick: function () { csv(d); } }) : null,
          el('button', { class: 'pjs-btn ol pe', type: 'button', text: 'Borrar todas las entregas', onclick: function () { if (confirm('Se borrarán todas las entregas de este reto. No se puede deshacer.')) api('/retos/' + r.id + '/publicar', { metodo: 'POST', cuerpo: { accion: 'borrar_entregas' } }).then(function () { resultados(r); }).catch(fallo); } })])]));
    }).catch(fallo);
  }
  function csv(d) {
    var f = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var t = ['codigo_clase,intento,cumplidos,total,superado,ultima_entrega'].concat(d.entregas.map(function (x) { return [x.identificador, x.intento, x.cumplidos, x.total, x.superado ? 'si' : 'no', x.ultima].map(f).join(','); })).join('\n');
    var a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv;charset=utf-8' })), download: 'resultados-' + d.reto.codigo + '.csv' }); document.body.appendChild(a); a.click(); a.remove();
  }
  function ver(r, id) {
    api('/retos/' + r.id + '/resultados?entrega=' + encodeURIComponent(id)).then(function (d) {
      var c = $('#cr-dlg-c'); c.textContent = '';
      var f = el('iframe', { title: 'Página entregada', src: '/code/vista.html', sandbox: 'allow-scripts' });
      window.addEventListener('message', function once(ev) { if (ev.source === f.contentWindow && ev.data && ev.data.pjListo) { f.contentWindow.postMessage({ salida: d.salida }, '*'); window.removeEventListener('message', once); } });
      c.appendChild(f); c.appendChild(el('p', { text: 'Huella del programa: ' + d.huella })); c.appendChild(el('button', { class: 'pjs-btn ol', type: 'button', text: 'Cerrar', onclick: function () { $('#cr-dlg').close(); } }));
      $('#cr-dlg').showModal();
    }).catch(fallo);
  }

  /* ── Arranque ── */
  function arrancar() {
    var estadoEl = $('#cr-estado');
    if (!token) { estadoEl.hidden = true; $('#cr-sinsesion').hidden = false; return; }
    fetch('/api/centros/mi', { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' }, cache: 'no-store' })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error); return d; }); })
      .then(function (d) {
        var orgs = (d.organizaciones || []).filter(function (o) { return o.estado === 'activo'; });
        estadoEl.hidden = true;
        if (!orgs.length) { $('#cr-sinsesion').hidden = false; $('#cr-sinsesion h2').textContent = 'No tienes ningún centro activo'; return; }
        $('#cr-app').hidden = false;
        var sel = $('#cr-centro');
        orgs.forEach(function (o) { sel.appendChild(el('option', { value: o.id, text: o.nombre })); });
        org = orgs[0].id; sel.addEventListener('change', function () { org = sel.value; cargar(); });
        document.querySelectorAll('#cr-tabs [data-t]').forEach(function (b) { b.addEventListener('click', function () { var t = b.getAttribute('data-t'); if (t === 'crear') nuevo(false); else { ir(t); mostrarTab(t); } if (t === 'lista') cargar(); }); });
        cargar();
      }).catch(function (e) { estadoEl.textContent = ERR[e.message] || 'No se pudo cargar tu cuenta de centro.'; });
  }
  arrancar();
})();
