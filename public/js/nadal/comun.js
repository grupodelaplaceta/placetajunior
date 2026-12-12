/* Actividades de Nadal: reproductor, voz, sonido, reserva de premio y vale.
   Sin cuentas ni datos personales: al servidor solo viaja un número aleatorio del dispositivo.
   Se construye con el DOM, sin innerHTML (DEVAI Art. 12). */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var ICONOS = {
    mano: 'M9 12V5a1.5 1.5 0 013 0v5-1a1.5 1.5 0 013 0v2-1a1.5 1.5 0 013 0v5a6 6 0 01-6 6h-1c-2 0-3-1-4-2.5L4 14c-1-2 1-3 2.5-1.5L9 15v-3',
    casa: 'M3 11l9-7 9 7M6 9.5V20h12V9.5M10 20v-5h4v5', copo: 'M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5',
    regalo: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.5S9 2 12 7c3-5 5-4 5-2.5S15 7 12 7',
    galleta: 'M12 2a3 3 0 110 6 3 3 0 010-6zM10 8l-1 2-5 1v3l5-.5v2L6 20l3 1.5 3-4 3 4 3-1.5-3-4.5v-2l5 .5v-3l-5-1-1-2z',
    suma: 'M12 5v14M5 12h14', ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 110 6 3 3 0 010-6z',
    pincel: 'M20 4l-9 9M14 4l6 6M10 13c-3 0-4 2-4 4s-1 3-3 3c2 2 9 2 9-5',
    horno: 'M4 3h16v18H4zM4 8h16M8 5.5h.01M12 5.5h.01M7 11h10v7H7z',
    voz: 'M4 4h16v12H11l-5 4v-4H4zM8 10h.01M12 10h.01M16 10h.01',
    son: 'M4 9h4l5-5v16l-5-5H4zM16 8.5a5 5 0 010 7M19 6a9 9 0 010 12', mudo: 'M4 9h4l5-5v16l-5-5H4zM17 9l5 6M22 9l-5 6',
    cerrar: 'M6 6l12 12M18 6L6 18', jugar: 'M7 4l13 8-13 8z', ok: 'M4 12.5l5 5L20 6',
    estrella: 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2L6.4 20l1.3-6.2L3 9.5l6.3-.7z',
    atras: 'M15 4l-8 8 8 8',
    mapa: 'M12 22s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12zM12 7.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5z'
  };
  var ca = (function () {
    try { var a = JSON.parse(localStorage.getItem('junior_acc_web') || '{}'), p = JSON.parse(localStorage.getItem('pj2') || '{}'); return /^(ca|val)$/.test(a.idioma || p.l || ''); } catch (e) { return false; }
  })();
  document.documentElement.lang = ca ? 'ca' : 'es';
  function T(es, cat) { return ca ? cat : es; }
  function el(tag, attrs, hijos) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'on') n.addEventListener('click', attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    [].concat(hijos || []).forEach(function (h) { if (h) n.appendChild(typeof h === 'string' ? document.createTextNode(h) : h); });
    return n;
  }
  function svg(tag, attrs, hijos) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    (hijos || []).forEach(function (h) { n.appendChild(h); });
    return n;
  }
  function icono(nombre, clase) {
    return svg('svg', { viewBox: '0 0 24 24', 'class': 'ic ' + (clase || ''), 'aria-hidden': 'true', focusable: 'false' }, [svg('path', { d: ICONOS[nombre] })]);
  }
  function leer(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }

  var juego = null, nivel = leer('pj-nadal-nivel', 1) === 2 ? 2 : 1, mudo = leer('pj-nadal-mudo', false);
  var audio, zona, bocadillo, ultimaFrase = '', limpiezas = [], partida = 0;
  var reserva = null, latido = 0;
  function sonido(tipo) {
    if (mudo) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var notas = { bien: [660, 880], pop: [520], mal: [220, 170], gana: [523, 659, 784, 1047] }[tipo] || [440];
      notas.forEach(function (f, i) {
        var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.11;
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.2);
      });
    } catch (e) { /* sin audio */ }
  }
  function hablar(texto) {
    if (mudo || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(texto); u.lang = ca ? 'ca-ES' : 'es-ES'; u.rate = 0.95; speechSynthesis.speak(u);
  }
  function decir(texto) { ultimaFrase = texto; bocadillo.textContent = texto; hablar(texto); }
  function limpiar() { partida++; limpiezas.splice(0).forEach(function (f) { f(); }); if (window.speechSynthesis) speechSynthesis.cancel(); }

  function lienzo(donde) {
    return function (w, h, etiqueta) {
      var c = el('canvas', { width: w, height: h, 'class': 'lienzo', tabindex: '0', role: 'application', 'aria-label': etiqueta });
      donde.appendChild(c);
      c.punto = function (e) { var r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h / r.height }; };
      return c;
    };
  }

  /* Herramientas que recibe cada juego; todo lo que programe se cancela al cerrar */
  function contexto() {
    var mia = partida;
    var ctx = {
      zona: zona, nivel: nivel, T: T, el: el, svg: svg, icono: icono, decir: decir, sonido: sonido,
      vivo: function () { return mia === partida; },
      luego: function (f, ms) { var id = setTimeout(function () { if (ctx.vivo()) f(); }, ms); limpiezas.push(function () { clearTimeout(id); }); },
      bucle: function (f) {
        var antes = 0, id;
        function paso(t) { if (!ctx.vivo()) return; var dt = antes ? Math.min(0.05, (t - antes) / 1000) : 0; antes = t; if (f(dt, t / 1000) !== false) id = requestAnimationFrame(paso); }
        id = requestAnimationFrame(paso); limpiezas.push(function () { cancelAnimationFrame(id); });
      },
      escuchar: function (obj, ev, f) { obj.addEventListener(ev, f); limpiezas.push(function () { obj.removeEventListener(ev, f); }); },
      vaciar: function () { zona.replaceChildren(); }
    };
    return ctx;
  }

  /* ── Premios: el servidor reserva una unidad al empezar y entrega el vale al ganar ── */
  function dispositivo() {
    var d = leer('pj-nadal-disp', '');
    if (!d) {
      d = window.crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      guardar('pj-nadal-disp', d);
    }
    return d;
  }
  function api(que, datos) {
    var control = new AbortController(), t = setTimeout(function () { control.abort(); }, 8000);
    return fetch('/api/premios' + (que ? '/' + que : ''), que ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dispositivo: dispositivo() }, datos)), signal: control.signal, keepalive: que === 'liberar' } : { cache: 'no-store', signal: control.signal })
      .then(function (r) { if (!r.ok) throw new Error('api'); return r.json(); })
      .finally(function () { clearTimeout(t); });
  }
  var ESTADOS = {
    disponible: ['ok', 'Hay premio: consíguelo jugando', 'Hi ha premi: aconsegueix-lo jugant'],
    pocas: ['poco', '¡Quedan pocas unidades!', 'Queden poques unitats!'],
    todo_reservado: ['poco', 'Ahora mismo están todos reservados. Prueba en unos minutos.', 'Ara mateix estan tots reservats. Torna-ho a provar d’ací uns minuts.'],
    agotado: ['no', 'Premio agotado. Puedes jugar igualmente.', 'Premi esgotat. Pots jugar igualment.'],
    cerrado: ['neutro', 'Los premios se activan durante el Parc de Nadal. Puedes practicar.', 'Els premis s’activen durant el Parc de Nadal. Pots practicar.'],
    sin_servicio: ['no', 'No podemos reservar premios ahora. Puedes jugar sin premio.', 'Ara no podem reservar premis. Pots jugar sense premi.']
  };
  function etiqueta(clave) { var e = ESTADOS[clave] || ESTADOS.sin_servicio; return el('p', { 'class': 'estado ' + e[0], role: 'status', 'data-estado': clave, text: T(e[1], e[2]) }); }
  function soltar() {
    clearInterval(latido);
    if (reserva) { var id = reserva; reserva = null; api('liberar', { id: id }).catch(function () {}); }
  }
  function mantener(id) {
    reserva = id; clearInterval(latido);
    latido = setInterval(function () { api('latido', { id: id }).catch(function () {}); }, 30000);
  }

  function portada() {
    limpiar(); soltar(); zona.replaceChildren();
    var vale = leer('pj-nadal-vale-' + juego.id, null);
    decir(T(juego.reto[0], juego.reto[1]));
    var hueco = el('div', { 'class': 'premio-info' });
    var niveles = [[1, T('6 a 8 años', '6 a 8 anys')], [2, T('9 a 12 años', '9 a 12 anys')]].map(function (n) {
      return el('button', { type: 'button', 'aria-pressed': String(nivel === n[0]), 'data-nivel': n[0], text: n[1], on: function () {
        nivel = n[0]; guardar('pj-nadal-nivel', nivel);
        niveles.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-nivel') === nivel)); });
      } });
    });
    var empezar = el('button', { type: 'button', 'class': 'boton ancho empezar', on: pedirReserva }, [icono('jugar'), T('¡Empezar!', 'Comencem!')]);
    zona.append(
      el('div', { 'class': 'premio-mira' }, [el('img', { src: '/img/nadal/' + juego.id + '.webp', alt: T('Adorno ', 'Adorn ') + T(juego.premio[0], juego.premio[1]) }), hueco]),
      el('h2', { text: T('Cómo se juega', 'Com s’hi juga') }), el('ol', { 'class': 'como' }, juego.como.map(function (p, i) { return el('li', {}, [el('b', { text: String(i + 1) }), icono(p[0], 'grande'), el('span', { text: T(p[1], p[2]) })]); })),
      el('div', { 'class': 'niveles', role: 'group', 'aria-label': T('Elige tu edad', 'Tria la teua edat') }, niveles),
      empezar);
    if (vale) {
      hueco.appendChild(el('button', { type: 'button', 'class': 'boton ver-vale', text: T('Ver mi vale', 'Veure el meu val'), on: function () { mostrarVale(vale); } }));
      return;
    }
    var mia = partida;
    api('').then(function (r) { return r.premios[juego.id]; }).catch(function () { return 'sin_servicio'; })
      .then(function (e) { if (mia === partida) hueco.replaceChildren(etiqueta(e)); });
  }

  /* La unidad se aparta ANTES de jugar: quien empieza con premio reservado no se queda sin él */
  function pedirReserva() {
    var boton = zona.querySelector('.empezar'); boton.disabled = true;
    if (leer('pj-nadal-vale-' + juego.id, null)) return arrancar(false);
    var mia = partida;
    api('reservar', { premio: juego.id }).catch(function () { return { estado: 'sin_servicio' }; }).then(function (r) {
      if (mia !== partida) { if (r.estado === 'reservado') api('liberar', { id: r.id }).catch(function () {}); return; }
      if (r.estado === 'reservado') { mantener(r.id); return arrancar(true); }
      if (r.estado === 'ganado' || r.estado === 'entregado') { var v = { codigo: r.codigo, entregado: r.estado === 'entregado' }; guardar('pj-nadal-vale-' + juego.id, v); return mostrarVale(v); }
      /* Sin premio: se avisa antes de empezar, nunca después de ganar */
      zona.replaceChildren(etiqueta(r.estado),
        el('button', { type: 'button', 'class': 'boton ancho sin-premio', text: T('Jugar sin premio', 'Jugar sense premi'), on: function () { arrancar(false); } }),
        el('button', { type: 'button', 'class': 'boton ancho claro', text: T('Volver a mirar', 'Tornar a mirar'), on: portada }));
      decir(T((ESTADOS[r.estado] || ESTADOS.sin_servicio)[1], (ESTADOS[r.estado] || ESTADOS.sin_servicio)[2]));
    });
  }

  function arrancar(conPremio) {
    limpiar(); zona.replaceChildren();
    if (conPremio) zona.appendChild(el('p', { 'class': 'estado ok reservado', text: T('Premio reservado para ti', 'Premi reservat per a tu') }));
    var juegoZona = el('div'); zona.appendChild(juegoZona);
    var ctx = contexto(); ctx.zona = juegoZona;
    ctx.vaciar = function () { juegoZona.replaceChildren(); };
    ctx.lienzo = lienzo(juegoZona);
    juego.jugar(ctx, function (estrellas, dato) { ganar(conPremio, estrellas, dato); });
  }

  function ganar(conPremio, estrellas, dato) {
    limpiar(); zona.replaceChildren(); sonido('gana');
    var estr = el('p', { 'class': 'estrellas', role: 'img', 'aria-label': estrellas + ' / 3' }, [1, 2, 3].map(function (n) { return icono('estrella', n <= estrellas ? 'on' : ''); }));
    var hueco = el('div');
    var confeti = el('div', { 'class': 'confeti', 'aria-hidden': 'true' });
    for (var i = 0; i < 28; i++) confeti.appendChild(el('i'));
    zona.append(estr, el('p', { 'class': 'dato', text: T(dato[0], dato[1]) }), hueco, el('button', { type: 'button', 'class': 'boton ancho claro otra', text: T('Jugar otra vez', 'Tornar a jugar'), on: portada }), confeti);
    if (!conPremio) {
      var tiene = leer('pj-nadal-vale-' + juego.id, null);
      decir(T('¡Muy bien! Lo has conseguido.', 'Molt bé! Ho has aconseguit.'));
      if (tiene) hueco.appendChild(el('button', { type: 'button', 'class': 'boton ancho', text: T('Ver mi vale', 'Veure el meu val'), on: function () { mostrarVale(tiene); } }));
      return;
    }
    (function confirmar() {
      var mia = partida;
      hueco.replaceChildren(el('p', { 'class': 'estado neutro', text: T('Preparando tu vale…', 'Preparant el teu val…') }));
      api('ganar', { premio: juego.id }).then(function (r) {
        if (mia !== partida) return;
        if (r.estado === 'demasiado_pronto') return setTimeout(confirmar, 3000);
        clearInterval(latido); reserva = null;
        if (r.codigo) { var v = { codigo: r.codigo, entregado: r.estado === 'entregado' }; guardar('pj-nadal-vale-' + juego.id, v); return mostrarVale(v, estrellas); }
        hueco.replaceChildren(etiqueta(r.estado === 'agotado' ? 'agotado' : 'sin_servicio'));
      }).catch(function () {
        if (mia !== partida) return;
        /* Sin conexión: la reserva sigue guardada en el servidor y se puede reintentar */
        hueco.replaceChildren(el('p', { 'class': 'estado poco', text: T('No hay conexión. Tu premio sigue reservado.', 'No hi ha connexió. El teu premi continua reservat.') }),
          el('button', { type: 'button', 'class': 'boton ancho reintentar', text: T('Reintentar', 'Tornar-ho a provar'), on: confirmar }));
      });
    })();
  }

  function mostrarVale(v) {
    limpiar(); clearInterval(latido); reserva = null; zona.replaceChildren();
    decir(v.entregado ? T('Este adorno ya te lo han entregado.', 'Aquest adorn ja te l’han donat.') : T('¡Tienes tu vale! Enséñalo en el puesto.', 'Tens el teu val! Ensenya’l a la parada.'));
    var reloj = el('p', { 'class': 'reloj' });
    function hora() { reloj.textContent = new Date().toLocaleTimeString(ca ? 'ca-ES' : 'es-ES'); }
    hora(); var id = setInterval(hora, 1000); limpiezas.push(function () { clearInterval(id); });
    zona.append(el('article', { 'class': 'vale' + (v.entregado ? ' usado' : '') }, [
      el('p', { 'class': 'vale-tit', text: v.entregado ? T('Vale entregado', 'Val entregat') : T('Vale por 1 adorno', 'Val per 1 adorn') }),
      el('img', { src: '/img/nadal/' + juego.id + '.webp', alt: '' }),
      el('strong', { text: T(juego.premio[0], juego.premio[1]) }),
      el('p', { 'class': 'codigo', text: v.codigo }),
      reloj,
      el('small', { text: T('Canjéalo en persona en el puesto de Placeta Junior · Mercat de Nadal de Sant Salvador (plaza de la iglesia) · 12 y 13 de diciembre, de 10 a 13 h', 'Bescanvia’l en persona a la parada de Placeta Junior · Mercat de Nadal de Sant Salvador (plaça de l’església) · 12 i 13 de desembre, de 10 a 13 h') })
    ]), el('button', { type: 'button', 'class': 'boton ancho claro', text: T('Jugar otra vez', 'Tornar a jugar'), on: function () { arrancar(false); } }));
  }

  function iniciar() {
    var main = document.getElementById('nd');
    var pedido = new URLSearchParams(location.search).get('a');
    juego = juegos.filter(function (j) { return j.id === pedido; })[0] || juegos[0];
    document.title = T(juego.nombre[0], juego.nombre[1]) + ' · Placeta Junior';
    var botonSon = el('button', { type: 'button', 'class': 'redondo', 'aria-label': T('Sonido', 'So'), 'aria-pressed': String(!mudo), on: function () {
      mudo = !mudo; guardar('pj-nadal-mudo', mudo); botonSon.setAttribute('aria-pressed', String(!mudo)); botonSon.replaceChildren(icono(mudo ? 'mudo' : 'son'));
      if (mudo && window.speechSynthesis) speechSynthesis.cancel();
    } }, icono(mudo ? 'mudo' : 'son'));
    bocadillo = el('p', { 'aria-live': 'polite' }); zona = el('div', { 'class': 'zona' });
    main.append(
      el('header', { 'class': 'cab' }, [
        el('button', { type: 'button', 'class': 'redondo salir', 'aria-label': T('Volver', 'Tornar'), on: salir }, icono('atras')),
        el('h1', { text: T(juego.nombre[0], juego.nombre[1]) }),
        el('button', { type: 'button', 'class': 'redondo', 'aria-label': T('Escuchar otra vez', 'Tornar a escoltar'), on: function () { hablar(ultimaFrase); } }, icono('voz')),
        botonSon]),
      el('div', { 'class': 'hoja' }, [el('div', { 'class': 'dice' }, [el('img', { src: '/img/nadal/candela.webp', alt: 'Candela' }), bocadillo]), zona]));
    window.addEventListener('pagehide', soltar);
    portada();
    if (window.parent !== window) window.parent.postMessage({ pjListo: true }, location.origin);
  }
  function salir() {
    limpiar(); soltar();
    if (window.parent !== window) window.parent.postMessage({ pjClose: true }, location.origin); else location.href = '/#/actividades';
  }
  var juegos = [];
  window.Nadal = { registrar: function (j) { juegos.push(j); }, iniciar: iniciar };
})();
