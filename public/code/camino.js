/* Placeta Junior Code · Pantalla de juego del camino.
 * Siempre igual: Candela pide UNA cosa (y la lee en voz alta), se tocan bloques grandes, caen en un carril y se prueba.
 * Sin arrastrar, sin bloques dentro de bloques y sin textos largos. Todo se guarda solo en este navegador. */
(function () {
  'use strict';
  var C = window.PJCamino, W = window.PJWeb, FX = window.PJEfectos, IC = window.PJIconos, CD = window.PJCandela, BASE = window.PJRetosBase;
  var app = document.getElementById('cm-app');
  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function guardar(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }
  var IDI = (function () {
    var v = String(new URLSearchParams(location.search).get('lang') || (leer('junior_acc_web') || {}).idioma || (leer('pj2') || {}).l || 'es').toLowerCase();
    return v === 'val' ? 'ca' : ['es', 'ca', 'eu', 'en'].indexOf(v) < 0 ? 'es' : v;
  })();
  var LI = { es: 0, ca: 1, eu: 2, en: 3 }[IDI];
  document.documentElement.lang = IDI;
  var t = function (g) { return g ? g[LI] : ''; };

  var TX = {
    mapa: ['Camino', 'Camí', 'Bidea', 'Path'], probar: ['¡Probar!', 'Prova-ho!', 'Probatu!', 'Try it!'], listo: ['¡Listo!', 'Fet!', 'Eginda!', 'Done!'],
    ayuda: ['Ayuda', 'Ajuda', 'Laguntza', 'Help'], nuevo: ['Empezar de nuevo', 'Torna a començar', 'Berriro hasi', 'Start again'], oir: ['Escuchar', 'Escolta', 'Entzun', 'Listen'],
    voz: ['Voz', 'Veu', 'Ahotsa', 'Voice'], vamos: ['¡Vamos!', 'Som-hi!', 'Goazen!', 'Let’s go!'], sigue: ['Siguiente', 'Següent', 'Hurrengoa', 'Next'], otra: ['Otra vez', 'Un altre cop', 'Berriro', 'Again'],
    bien: ['¡Lo has conseguido!', 'Ho has aconseguit!', 'Lortu duzu!', 'You did it!'], programa: ['Tu programa', 'El teu programa', 'Zure programa', 'Your program'], bloques: ['Toca un bloque', 'Toca un bloc', 'Ukitu bloke bat', 'Tap a block'],
    pagina: ['En mi página', 'A la meva pàgina', 'Nire orrian', 'On my page'], toque: ['Al tocar el botón', 'En tocar el botó', 'Botoia ukitzean', 'When the button is tapped'],
    repite: ['Repite', 'Repeteix', 'Errepikatu', 'Repeat'], veces: ['veces', 'vegades', 'aldiz', 'times'], hasta: ['Repite hasta la estrella', 'Repeteix fins a l’estrella', 'Errepikatu izarreraino', 'Repeat until the star'],
    si: ['Si hay roca', 'Si hi ha roca', 'Harkaitza badago', 'If there is a rock'], no: ['Si no hay', 'Si no n’hi ha', 'Ez badago', 'If there is none'], quitar: ['Quitar', 'Treu', 'Kendu', 'Remove'],
    cerrar: ['Vale', 'D’acord', 'Ados', 'OK'], escribe: ['O escríbelo tú', 'O escriu-ho tu', 'Edo idatzi zuk', 'Or write your own'], cambiar: ['Cambiar', 'Canvia', 'Aldatu', 'Change'],
    lleno: ['Ya lo tienes puesto. Tócalo para cambiarlo.', 'Ja el tens posat. Toca’l per canviar-lo.', 'Jarrita daukazu jada. Ukitu aldatzeko.', 'You already have it. Tap it to change it.'],
    antesBoton: ['Primero pon un botón en tu página.', 'Primer posa un botó a la teva pàgina.', 'Lehenengo jarri botoi bat zure orrian.', 'First add a button to your page.'],
    antesDibujo: ['Primero pon un dibujo en tu página.', 'Primer posa un dibuix a la teva pàgina.', 'Lehenengo jarri marrazki bat zure orrian.', 'First add a picture to your page.'],
    antesTexto: ['Primero pon un texto en tu página.', 'Primer posa un text a la teva pàgina.', 'Lehenengo jarri testu bat zure orrian.', 'First add some text to your page.'],
    acabado: ['¡Has terminado el camino!', 'Has acabat el camí!', 'Bidea amaitu duzu!', 'You finished the path!'], verMapa: ['Ver el camino', 'Veure el camí', 'Bidea ikusi', 'See the path'], arreglado: ['Todas las órdenes están bien. ¡Pruébalo!', 'Totes les ordres estan bé. Prova-ho!', 'Agindu guztiak ondo daude. Probatu!', 'All the orders are right. Try it!'],
    noexiste: ['Este nivel no existe.', 'Aquest nivell no existeix.', 'Maila hau ez da existitzen.', 'This level does not exist.'], vista: ['Tu página', 'La teva pàgina', 'Zure orria', 'Your page']
  };
  var FALLOS = {
    vacio: ['Toca un bloque para empezar.', 'Toca un bloc per començar.', 'Ukitu bloke bat hasteko.', 'Tap a block to start.'],
    roca: ['¡Uy! Candela ha chocado con una roca. Cambia esa orden.', 'Ui! La Candela ha xocat amb una roca. Canvia aquesta ordre.', 'Ai! Candelak harkaitz bat jo du. Aldatu agindu hori.', 'Oops! Candela hit a rock. Change that order.'],
    fuera: ['¡Uy! Por ahí se sale del mapa. Cambia esa orden.', 'Ui! Per aquí surt del mapa. Canvia aquesta ordre.', 'Ai! Hortik mapatik ateratzen da. Aldatu agindu hori.', 'Oops! That goes off the map. Change that order.'],
    corto: ['¡Casi! Candela no ha acabado en la estrella. ¿Qué cambias?', 'Gairebé! La Candela no ha acabat a l’estrella. Què canvies?', 'Ia-ia! Candela ez da izarrean gelditu. Zer aldatuko duzu?', 'Nearly! Candela did not end on the star. What will you change?'],
    monedas: ['Has llegado, pero falta una moneda.', 'Hi has arribat, però falta una moneda.', 'Iritsi zara, baina txanpon bat falta da.', 'You got there, but a coin is missing.'],
    lazo: ['Candela da vueltas y no llega. Cambia una orden.', 'La Candela fa voltes i no arriba. Canvia una ordre.', 'Candela bueltaka dabil eta ez da iristen. Aldatu agindu bat.', 'Candela keeps going round. Change one order.'],
    falta_si: ['Hay una roca y Candela no sabe qué hacer. Díselo.', 'Hi ha una roca i la Candela no sap què fer. Digues-l’hi.', 'Harkaitz bat dago eta Candelak ez daki zer egin. Esaiozu.', 'There is a rock and Candela does not know what to do. Tell her.'],
    falta_no: ['No hay roca y Candela no sabe qué hacer. Díselo.', 'No hi ha roca i la Candela no sap què fer. Digues-l’hi.', 'Ez dago harkaitzik eta Candelak ez daki zer egin. Esaiozu.', 'There is no rock and Candela does not know what to do. Tell her.']
  };
  var PISTAS = {
    poner: ['Toca el bloque que brilla.', 'Toca el bloc que brilla.', 'Ukitu distira egiten duen blokea.', 'Tap the glowing block.'], quitar: ['Quita el bloque que brilla.', 'Treu el bloc que brilla.', 'Kendu distira egiten duen blokea.', 'Remove the glowing block.'],
    veces: ['Cambia cuántas veces se repite.', 'Canvia quantes vegades es repeteix.', 'Aldatu zenbat aldiz errepikatzen den.', 'Change how many times it repeats.']
  };
  /* Bloques: nombre y color. Las flechas usan los mismos colores que el resto de juegos de Candela */
  var B = {
    R: { n: ['Derecha', 'Dreta', 'Eskuinera', 'Right'], c: '#1F6FE0', g: 0 }, L: { n: ['Izquierda', 'Esquerra', 'Ezkerrera', 'Left'], c: '#0B7A52', g: 180 },
    U: { n: ['Arriba', 'Amunt', 'Gora', 'Up'], c: '#6D28D9', g: 270 }, D: { n: ['Abajo', 'Avall', 'Behera', 'Down'], c: '#C2410C', g: 90 }, J: { n: ['Saltar', 'Salta', 'Salto', 'Jump'], c: '#B4236B' },
    titulo: { n: ['Título', 'Títol', 'Izenburua', 'Title'], c: '#1F6FE0' }, parrafo: { n: ['Texto', 'Text', 'Testua', 'Text'], c: '#0E7490' }, imagen: { n: ['Dibujo', 'Dibuix', 'Marrazkia', 'Picture'], c: '#0B7A52' },
    fondo: { n: ['Color', 'Color', 'Kolorea', 'Colour'], c: '#B4236B' }, boton: { n: ['Botón', 'Botó', 'Botoia', 'Button'], c: '#C2410C' },
    mostrar_mensaje: { n: ['Decir', 'Dir', 'Esan', 'Say'], c: '#6D28D9' }, sonido: { n: ['Sonar', 'Sonar', 'Soinua', 'Sound'], c: '#8A5A00' }, animar: { n: ['Mover', 'Moure', 'Mugitu', 'Move'], c: '#1F6FE0' },
    cambiar_imagen: { n: ['Cambiar dibujo', 'Canviar dibuix', 'Marrazkia aldatu', 'Swap picture'], c: '#0B7A52' }, cambiar_texto: { n: ['Cambiar texto', 'Canviar text', 'Testua aldatu', 'Change text'], c: '#0E7490' }, cambiar_fondo: { n: ['Cambiar color', 'Canviar color', 'Kolorea aldatu', 'Change colour'], c: '#B4236B' }
  };
  var FRASES = {
    titulo: [['¡Hola!', 'Hola!', 'Kaixo!', 'Hello!'], ['Mi página', 'La meva pàgina', 'Nire orria', 'My page'], ['Bienvenidos', 'Benvinguts', 'Ongi etorri', 'Welcome']],
    parrafo: [['Me gusta jugar.', 'M’agrada jugar.', 'Jolastea gustatzen zait.', 'I like to play.'], ['Hoy es un gran día.', 'Avui és un gran dia.', 'Gaur egun handia da.', 'Today is a great day.'], ['Esta página la he hecho yo.', 'Aquesta pàgina l’he feta jo.', 'Orri hau nik egin dut.', 'I made this page.']],
    boton: [['Tócame', 'Toca’m', 'Ukitu', 'Tap me'], ['¡Magia!', 'Màgia!', 'Magia!', 'Magic!'], ['¿Y qué pasó?', 'I què va passar?', 'Eta zer gertatu zen?', 'What happened?']],
    mostrar_mensaje: [['¡Sorpresa!', 'Sorpresa!', 'Ustekabea!', 'Surprise!'], ['¡Hola!', 'Hola!', 'Kaixo!', 'Hello!'], ['¡Bien hecho!', 'Ben fet!', 'Ederki!', 'Well done!']],
    cambiar_texto: [['¡Ha cambiado!', 'Ha canviat!', 'Aldatu da!', 'It changed!'], ['Fin', 'Fi', 'Amaiera', 'The end'], ['¡Adiós!', 'Adeu!', 'Agur!', 'Bye!']]
  };
  var ANIM = [['rebotar', ['Botar', 'Botar', 'Jauzi', 'Bounce']], ['girar', ['Girar', 'Girar', 'Biratu', 'Spin']], ['latir', ['Latir', 'Bategar', 'Taupada', 'Pulse']], ['temblar', ['Temblar', 'Tremolar', 'Dardara', 'Shake']]];
  var SONES = [['ding', ['Ding', 'Ding', 'Ding', 'Ding']], ['tada', ['Tachán', 'Tatxan', 'Tatxan', 'Ta-da']], ['boing', ['Boing', 'Boing', 'Boing', 'Boing']], ['pip', ['Pip', 'Pip', 'Pip', 'Beep']]];
  var COLORES = ['#FFE9A8', '#FFD0B0', '#FFC2D1', '#D7C2FF', '#BFE3FF', '#C9F2C7'];
  var NCOL = [['Amarillo', 'Groc', 'Horia', 'Yellow'], ['Naranja', 'Taronja', 'Laranja', 'Orange'], ['Rosa', 'Rosa', 'Arrosa', 'Pink'], ['Lila', 'Lila', 'Lila', 'Lilac'], ['Azul', 'Blau', 'Urdina', 'Blue'], ['Verde', 'Verd', 'Berdea', 'Green']];
  var DIBUJOS = ['gato', 'perro', 'conejo', 'leon', 'pez', 'mariposa', 'dinosaurio', 'unicornio', 'dragon', 'robot', 'alien', 'monstruo', 'flor', 'sol', 'luna', 'estrella', 'corazon', 'casa', 'castillo', 'coche', 'cohete', 'tren', 'balon', 'helado'];

  /* ── Utilidades ── */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (k === 'text') n.textContent = v; else if (k === 'html') n.innerHTML = v; // solo dibujos propios, nunca texto del niño
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'fondo') n.style.background = v;
      else if (v === true) n.setAttribute(k, ''); else if (v !== false && v != null) n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function svg(d, extra) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '><path d="' + d + '"/></svg>'; }
  var I = {
    atras: svg('M15 5l-7 7 7 7'), play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor"/></svg>',
    voz: svg('M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11'), mudo: svg('M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 10l5 5M21 10l-5 5'),
    nuevo: svg('M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5'), ayuda: svg('M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18h.01'), x: svg('M6 6l12 12M18 6L6 18'), si: svg('M4 12.5l5 5L20 6.5'), sig: svg('M5 12h14M13 6l6 6-6 6')
  };
  function dibujoBloque(b) { return C.picto(b); }

  /* El visor web de la app de Android hasta la 26.12.5 dice que la pantalla mide cero de alto: se calcula con la del móvil */
  function medir() {
    var r = document.documentElement, v = document.createElement('div');
    v.style.cssText = 'position:absolute;visibility:hidden;height:100dvh'; document.body.appendChild(v);
    var alto = v.offsetHeight; v.remove();
    if (alto < 200 && /PJPremio/.test(navigator.userAgent)) r.style.setProperty('--dvh', Math.max(320, screen.height - 150) / 100 + 'px');
    else r.style.removeProperty('--dvh');
  }
  medir(); window.addEventListener('resize', medir);

  /* En la app de Android (26.12.6 o posterior, «PJVoz») lee la voz del móvil: su visor web no tiene la suya */
  /* ── Voz: lee en alto lo que pide Candela, si el aparato tiene voz en ese idioma ── */
  var LOC = { es: 'es-ES', ca: 'ca-ES', eu: 'eu-ES', en: 'en-GB' }, enApp = /PJVoz/.test(navigator.userAgent), synth = !enApp && window.speechSynthesis || null, vozOn = leer('pj-code-voz') !== false && (leer('junior_acc_web') || {}).sonido !== false;
  function vozDe() { return synth ? synth.getVoices().filter(function (v) { return v.lang.replace('_', '-').toLowerCase().indexOf(IDI) === 0; })[0] : null; }
  function hayVoz() { return enApp || !!synth && (!synth.getVoices().length || !!vozDe()); }
  function callar() {
    if (enApp) location.href = 'placetajunior://callar';
    else if (synth) try { synth.cancel(); } catch (e) { /* ok */ }
  }
  function decir(texto, forzar) {
    if (!texto || !(vozOn || forzar) || !hayVoz()) return;
    if (enApp) { location.href = 'placetajunior://decir?idioma=' + LOC[IDI] + '&texto=' + encodeURIComponent(texto.replace(/[«»]/g, '')); return; }
    try { synth.cancel(); var u = new SpeechSynthesisUtterance(texto.replace(/[«»]/g, '')), v = vozDe(); u.lang = LOC[IDI]; u.rate = 0.9; if (v) u.voice = v; synth.speak(u); } catch (e) { /* sin audio */ }
  }

  /* ── Nivel ── */
  var m = /\/code\/(?:camino|retos)\/([^/?#]+)/.exec(location.pathname), niv = C.get(decodeURIComponent((m && m[1]) || new URLSearchParams(location.search).get('nivel') || ''));
  if (!niv) { app.appendChild(el('div', { class: 'cm-nada' }, [el('p', { text: t(TX.noexiste) }), el('a', { class: 'cm-boton', href: '/code', text: t(TX.verMapa) })])); return; }
  var mundo = C.mundo(niv.mundo), hermanos = C.deMundo(niv.mundo), indice = C.NIVELES.indexOf(niv), CLAVE = 'pj-camino-' + niv.id;
  document.title = t(niv.nombre) + ' · Placeta Junior Code';
  app.style.setProperty('--mundo', mundo.color);
  var nueva0 = -1, prog, veces, activo = 0, cursor = 0, ocupado = false, fallos = 0, brillo = null, frase = '', tono = '', probado = false, ev = null, terminado = false;

  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  function inicial() {
    prog = niv.carriles.map(function (c, i) {
      var l = (niv.previo && niv.previo[i]) || [];
      return niv.pagina ? l.map(function (x) { return nuevoDato(x.b, x.k); }) : l.slice();
    });
    veces = niv.carriles.map(function () { return 1; });
    activo = Math.max(0, niv.carriles.findIndex ? niv.carriles.findIndex(function (c, i) { return !c.fijo && (!niv.pagina || !niv.toque || c.tipo === (niv.tareas[0].b && niv.toque.indexOf(niv.tareas[0].b) >= 0 ? 'toque' : 'pagina')); }) : 0);
    cursor = prog[activo].length; probado = false;
  }
  function frases(b) { return ((niv.frases && niv.frases[b]) || FRASES[b] || []).map(t); }
  function dibujos() { return niv.dibujos || DIBUJOS; }
  function nuevoDato(b, k) {
    var d = { b: b }; k = k || 0;
    if (FRASES[b]) d.v = frases(b)[k]; else if (b === 'imagen') d.v = dibujos()[(cuenta('imagen')) % dibujos().length]; else if (b === 'fondo') d.v = COLORES[4]; else if (b === 'cambiar_fondo') d.v = COLORES[0];
    else if (b === 'animar') d.v = 'rebotar'; else if (b === 'sonido') d.v = 'tada';
    else if (b === 'cambiar_imagen') { var ya = (prog && prog[0].filter(function (x) { return x.b === 'imagen'; })[0]) || {}; d.v = dibujos().filter(function (x) { return x !== ya.v; }).slice(-1)[0]; }
    return d;
  }
  function cuenta(b) { return prog ? prog.reduce(function (n, l) { return n + l.filter(function (x) { return (x.b || x) === b; }).length; }, 0) : 0; }
  inicial();
  var g = leer(CLAVE);
  if (g && Array.isArray(g.prog) && g.prog.length === prog.length && g.prog.every(Array.isArray)) {
    prog = g.prog.map(function (l) { return l.filter(function (x) { return B[niv.pagina ? x && x.b : x]; }); }); veces = Array.isArray(g.veces) ? g.veces : veces; cursor = prog[activo].length;
  }
  function salvar() { guardar(CLAVE, { prog: prog, veces: veces }); }

  /* ── Página: del carril al programa que entiende el motor web ── */
  var PARAM = { titulo: 'texto', parrafo: 'texto', boton: 'texto', imagen: 'fuente', fondo: 'color', mostrar_mensaje: 'texto', sonido: 'sonido', animar: 'animacion', cambiar_imagen: 'fuente', cambiar_texto: 'texto', cambiar_fondo: 'color' };
  function bloqueWeb(d, vistos) {
    var n = W.bloqueNuevo(d.b, IDI); n.params[PARAM[d.b]] = d.v;
    if (d.b === 'imagen' && !vistos.imagen) { vistos.imagen = 1; n.params.nombre = 'dibujo'; }
    if ((d.b === 'parrafo' || d.b === 'titulo') && !vistos[d.b]) { vistos[d.b] = 1; n.params.nombre = d.b; }
    if (d.b === 'animar' || d.b === 'cambiar_imagen') n.params.objetivo = 'dibujo';
    if (d.b === 'cambiar_texto') n.params.objetivo = prog[0].some(function (x) { return x.b === 'parrafo'; }) ? 'parrafo' : 'titulo';
    return n;
  }
  function programaWeb() {
    var vistos = {}, raiz = W.bloqueNuevo('inicio', IDI);
    prog[0].forEach(function (d) {
      var n = bloqueWeb(d, vistos);
      if (d.b === 'boton' && prog[1] && prog[1].length) { var al = W.bloqueNuevo('al_pulsar', IDI); al.hijos = prog[1].map(function (x) { return bloqueWeb(x, vistos); }); n.hijos.push(al); }
      raiz.hijos.push(n);
    });
    return { bloques: [raiz] };
  }
  var reto = niv.pagina ? (BASE.buscar(niv.id) || { codigo: niv.id, etapa: 'kids', modalidad: 'libre', requisitos: [] }) : null;
  function hechas() {
    var ok = {}; ev.requisitos.forEach(function (r) { ok[r.id] = r.ok; });
    return niv.tareas.map(function (x) { return x.probar ? probado : !!ok[x.r]; });
  }
  var marcoListo = false;
  window.addEventListener('message', function (e) {
    var f = document.getElementById('cm-vista'); if (!f || e.source !== f.contentWindow || !e.data) return;
    if (e.data.pjListo) { marcoListo = true; mandar(); }
    if (e.data.pjPulsado && !niv.libre) { var h = hechas(); if (niv.tareas.some(function (x) { return x.probar; }) && h.every(function (v, i) { return v || niv.tareas[i].probar; })) { probado = true; pedir(); pintar(); } }
  });
  function mandar() { var f = document.getElementById('cm-vista'); if (marcoListo && f && ev) f.contentWindow.postMessage({ salida: ev.salida, idioma: IDI }, '*'); }

  /* ── Qué dice Candela ── */
  function di(texto, clase, callado) { frase = texto; tono = clase || ''; if (!callado) decir(texto); pintarFrase(); }
  function pedir(callado) {
    if (!niv.pagina) return di(t(niv.pide), '', callado);
    ev = W.evaluar(reto, programaWeb());
    if (niv.libre) { if (!frase) di(t(niv.tareas[0].t), '', callado); return; }
    var h = hechas(), i = h.indexOf(false);
    brillo = i >= 0 && niv.guiado && niv.tareas[i].b ? { poner: niv.tareas[i].b, carril: carrilDe(niv.tareas[i].b) } : null;
    if (i >= 0 && niv.tareas[i].b && nueva0 !== i) { nueva0 = i; activo = carrilDe(niv.tareas[i].b); }
    var nueva = i < 0 ? t(TX.bien) : t(niv.tareas[i].t);
    if (nueva !== frase) di(nueva, i < 0 ? 'bien' : '', callado || i < 0);
    if (i < 0 && !terminado) { terminado = true; setTimeout(function () { terminado = false; ganar(); }, probado ? 1500 : 500); }
  }
  function carrilDe(b) { return niv.toque && niv.toque.indexOf(b) >= 0 ? 1 : 0; }

  /* ── Acciones ── */
  function tocar(b) {
    if (ocupado) return;
    if (niv.pagina) return tocarPagina(b);
    if (niv.carriles[activo].fijo || prog[activo].length >= 12) return;
    prog[activo].splice(cursor, 0, b); cursor += 1; FX.sonar('poner'); cambia(); if (niv.guiado) guiar();
  }
  function tocarPagina(b) {
    var c = carrilDe(b), max = (niv.max && niv.max[b]) || 1, ya = prog[c].filter(function (x) { return x.b === b; });
    if (c === 1 && !cuenta('boton')) return di(t(TX.antesBoton), 'ojo');
    if ((b === 'animar' || b === 'cambiar_imagen') && !cuenta('imagen')) return di(t(TX.antesDibujo), 'ojo');
    if (b === 'cambiar_texto' && !cuenta('parrafo') && !cuenta('titulo')) return di(t(TX.antesTexto), 'ojo');
    if (ya.length >= max) return abrirFicha(c, prog[c].indexOf(ya[ya.length - 1]));
    var d = nuevoDato(b, ya.length); prog[c].push(d); activo = c; FX.sonar('poner'); cambia(); abrirFicha(c, prog[c].length - 1);
  }
  function quitar(c, i) {
    if (ocupado || niv.carriles[c].fijo) return;
    prog[c].splice(i, 1); if (!niv.pagina) { activo = c; cursor = i; } FX.sonar('quitar'); probado = false; cambia(); if (niv.guiado) guiar();
  }
  function cambia() { brillo = null; salvar(); if (niv.pagina) { frase = frase || ''; pedir(); mandar(); } else if (tono) di(t(niv.pide), '', true); pintar(); }
  function guiar() { if (niv.pagina) return; var p = C.pista(niv, prog, veces); brillo = p; pintar(); }
  function ayudar() {
    if (ocupado) return;
    if (niv.pagina) {
      var i = hechas().indexOf(false); if (i < 0 || !niv.tareas[i].b) return decir(frase, true);
      activo = carrilDe(niv.tareas[i].b); brillo = { poner: niv.tareas[i].b, carril: activo }; decir(t(PISTAS.poner)); pintar(); return;
    }
    var p = C.pista(niv, prog, veces);
    if (!p) { di(t(TX.arreglado)); brillo = { probar: true }; pintar(); return; }
    brillo = p; if (p.poner) { activo = p.carril; cursor = p.en; }
    di(t(PISTAS[p.poner ? 'poner' : p.quitar != null ? 'quitar' : 'veces'])); pintar();
  }
  function otraVez() { if (ocupado) return; guardar(CLAVE, null); inicial(); nueva0 = -1; frase = ''; brillo = null; fallos = 0; FX.sonar('mover'); pedir(true); if (niv.pagina) mandar(); if (niv.guiado) guiar(); pintar(); }

  /* ── Tablero ── */
  function tableroSVG(n) { return C.tablero(n, CD, mundo.color); }
  function ponCandela(caja, x, y, b, ms) {
    var c = caja.querySelector('[data-candela]'); if (!c) return;
    c.style.transition = FX.quieto() || !ms ? 'none' : 'transform ' + ms + 'ms ease-in-out'; c.style.transform = 'translate(' + (x * 100 + 50) + 'px,' + (y * 100 + 50) + 'px)';
    if (b) { var dir = { R: 0, J: 0, D: 1, L: 2, U: 3 }[b]; CD.mirar(c, dir); var gi = c.querySelector('.cd-giro'); if (gi) gi.setAttribute('transform', 'rotate(' + dir * 90 + ')'); }
  }
  /* Mueve a Candela paso a paso y enciende el bloque que se está haciendo */
  function animar(caja, n, r, alPaso, fin) {
    var k = 0, ms = 460, viva = true;
    caja.querySelectorAll('[data-moneda]').forEach(function (x) { x.removeAttribute('display'); }); ponCandela(caja, n.ini[0], n.ini[1], 'R', 0);
    (function paso() {
      if (!viva || !caja.isConnected) return;
      if (k >= r.pasos.length) { alPaso(null); return fin(); }
      var p = r.pasos[k++]; alPaso(p);
      if (p.choque) {
        ponCandela(caja, p.x + (p.hacia[0] - p.x) * 0.28 / (p.b === 'J' ? 2 : 1), p.y + (p.hacia[1] - p.y) * 0.28, p.b, 180);
        setTimeout(function () { ponCandela(caja, p.x, p.y, p.b, 180); setTimeout(fin, 350); }, 220); return;
      }
      ponCandela(caja, p.x, p.y, p.b, ms - 90); FX.sonar('paso');
      setTimeout(function () { p.monedas.forEach(function (i) { var x = caja.querySelector('[data-moneda="' + i + '"]'); if (x) x.setAttribute('display', 'none'); }); }, ms * 0.7);
      setTimeout(paso, ms);
    })();
    return function () { viva = false; };
  }
  function probar() {
    if (ocupado) return;
    var r = C.ejecutar(niv, prog, veces), caja = document.getElementById('cm-tablero');
    if (r.fin === 'vacio') { di(t(FALLOS.vacio), 'ojo'); return ayudaSuave(); }
    ocupado = true; brillo = null; pintar(); caja = document.getElementById('cm-tablero');
    callar();
    animar(caja, niv, r, function (p) {
      document.querySelectorAll('.cm-ficha.va').forEach(function (x) { x.classList.remove('va'); });
      if (p) { var f = document.querySelector('.cm-ficha[data-c="' + p.carril + '"][data-i="' + p.i + '"]'); if (f) f.classList.add('va'); }
    }, function () {
      ocupado = false;
      if (r.fin === 'ok') { pintar(true); return setTimeout(ganar, 350); }
      fallos += 1; FX.sonar('error'); var u = r.pasos[r.pasos.length - 1];
      di(t(FALLOS[r.fin]), 'ojo');
      if (u && u.choque) { activo = u.carril; cursor = u.i + 1; }
      pintar(true);
      if (u && u.choque) { var f = document.querySelector('.cm-ficha[data-c="' + u.carril + '"][data-i="' + u.i + '"]'); if (f) f.classList.add('mal'); }
      if (niv.guiado || fallos >= 2) ayudaSuave();
    });
  }
  function ayudaSuave() { var a = document.querySelector('.cm-ayuda'); if (a) a.classList.add('late'); }

  /* ── Premio ── */
  function ganar() {
    var l = leer('pj-code-logros') || {}, sig = C.NIVELES[indice + 1], ultimo = hermanos[hermanos.length - 1] === niv || (sig && sig.libre), finMundo = !sig || sig.mundo !== niv.mundo || sig.libre;
    l[niv.id] = Object.assign({}, l[niv.id], { fecha: new Date().toISOString(), superado: true }); guardar('pj-code-logros', l);
    if (window.PJApp && window.PJApp.nivel) window.PJApp.nivel(niv.id); // la app pinta la estrella en su pantalla de Code
    FX.fiesta();
    var txt = finMundo ? t(mundo.aprende) : t(niv.nombre), titulo = sig ? t(TX.bien) : t(TX.acabado);
    var dlg = el('dialog', { class: 'cm-premio' }, [
      el('div', { class: 'cm-cara', html: CD.retrato('cm-candela') }), el('h2', { text: titulo }), el('p', { text: txt }),
      el('div', { class: 'cm-estrellas', role: 'img', 'aria-label': hermanos.filter(function (h) { return l[h.id]; }).length + ' / ' + hermanos.length }, hermanos.map(function (h) { return el('i', { class: l[h.id] && l[h.id].superado ? 'on' : '' }); })),
      el('a', { class: 'cm-boton', href: sig ? C.url(sig) : '/code' }, [el('span', { text: t(sig ? TX.sigue : TX.verMapa) }), el('span', { class: 'cm-ic', html: I.sig })]),
      el('div', { class: 'cm-dos' }, [el('button', { type: 'button', class: 'cm-plano', text: t(TX.otra), onclick: function () { dlg.close(); dlg.remove(); otraVez(); } }), el('a', { class: 'cm-plano', href: '/code', text: t(TX.mapa) })])
    ]);
    document.body.appendChild(dlg); dlg.showModal(); dlg.addEventListener('close', function () { dlg.remove(); });
    decir(t(TX.bien) + ' ' + (finMundo ? txt : '')); void ultimo;
  }

  /* ── Ficha para cambiar un bloque de la página ── */
  function abrirFicha(c, i) {
    var d = prog[c][i]; if (!d) return;
    var dlg = el('dialog', { class: 'cm-hoja' }), esTexto = !!FRASES[d.b], campo = null;
    function pon(v) { d.v = v; salvar(); probado = false; ev = W.evaluar(reto, programaWeb()); mandar(); pintarOpc(); }
    var cuerpo = el('div', { class: 'cm-opc' });
    function op(v, hijo, nombre, clase) { return el('button', { type: 'button', class: 'cm-op ' + (clase || ''), 'aria-label': nombre, 'aria-pressed': String(d.v === v), onclick: function () { if (campo) campo.value = v; pon(v); FX.sonar('tab'); if (d.b === 'sonido') W.motor().sonar(v); if (esTexto) decir(v); } }, [hijo]); }
    function pintarOpc() {
      var foco = document.activeElement === campo; cuerpo.textContent = '';
      if (esTexto) frases(d.b).forEach(function (f) { cuerpo.appendChild(op(f, el('span', { text: f }), f, 'frase')); });
      else if (d.b === 'imagen' || d.b === 'cambiar_imagen') dibujos().forEach(function (x) { var im = el('img', { alt: '', width: 56, height: 56 }); im.src = W.imgSrc(x); cuerpo.appendChild(op(x, im, W.IMAGENES[x][1])); });
      else if (d.b === 'fondo' || d.b === 'cambiar_fondo') COLORES.forEach(function (x, k) { cuerpo.appendChild(op(x, el('i', { fondo: x }), t(NCOL[k]), 'color')); });
      else (d.b === 'animar' ? ANIM : SONES).forEach(function (x) { cuerpo.appendChild(op(x[0], el('span', { text: t(x[1]) }), t(x[1]), 'frase')); });
      if (foco) campo.focus();
    }
    pintarOpc();
    if (esTexto) { campo = el('input', { type: 'text', maxlength: 80, id: 'cm-campo', autocomplete: 'off', oninput: function () { if (campo.value.trim()) { d.v = campo.value; salvar(); ev = W.evaluar(reto, programaWeb()); mandar(); cuerpo.querySelectorAll('[aria-pressed]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); } }, onkeydown: function (e) { if (e.key === 'Enter') dlg.close(); } }); campo.value = d.v; }
    dlg.appendChild(el('div', { class: 'cm-hoja-cab' }, [el('span', { class: 'cm-ficha-ic', fondo: B[d.b].c, html: dibujoBloque(d.b) }), el('h2', { text: t(B[d.b].n) })]));
    dlg.appendChild(cuerpo);
    if (campo) { dlg.appendChild(el('label', { for: 'cm-campo', text: t(TX.escribe) })); dlg.appendChild(campo); }
    dlg.appendChild(el('div', { class: 'cm-dos' }, [el('button', { type: 'button', class: 'cm-plano', text: t(TX.quitar), onclick: function () { dlg.close(); quitar(c, i); } }), el('button', { type: 'button', class: 'cm-boton', onclick: function () { dlg.close(); } }, [el('span', { text: t(TX.cerrar) })])]));
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { dlg.remove(); cambia(); });
    document.body.appendChild(dlg); dlg.showModal();
  }

  /* ── Pintar ── */
  function ficha(x, c, i) {
    var b = niv.pagina ? x.b : x, br = brillo && brillo.quitar === i && brillo.carril === c, fijo = niv.carriles[c].fijo;
    var n = el('button', { type: 'button', class: 'cm-ficha' + (br ? ' brilla' : '') + (niv.pagina ? ' ancha' : ''), 'data-c': c, 'data-i': i, disabled: !!fijo, 'aria-label': (niv.pagina ? t(TX.cambiar) : t(TX.quitar)) + ': ' + t(B[b].n), onclick: function () { if (niv.pagina) abrirFicha(c, i); else quitar(c, i); } },
      [el('span', { class: 'cm-ficha-ic', html: dibujoBloque(b) })]);
    if (niv.pagina) {
      n.appendChild(el('b', { text: t(B[b].n) }));
      if (b === 'imagen' || b === 'cambiar_imagen') { var im = el('img', { alt: '', width: 34, height: 34 }); im.src = W.imgSrc(x.v); n.appendChild(im); }
      else if (b === 'fondo' || b === 'cambiar_fondo') n.appendChild(el('i', { class: 'cm-muestra', fondo: x.v }));
      else if (FRASES[b]) n.appendChild(el('small', { text: x.v }));
      else n.appendChild(el('small', { text: t((ANIM.concat(SONES).filter(function (a) { return a[0] === x.v; })[0] || [0, ['', '', '', '']])[1]) }));
    } else if (!fijo) n.appendChild(el('span', { class: 'cm-quita', html: I.x }));
    n.style.background = B[b].c; return n;
  }
  function carril(c, i) {
    var tipo = c.tipo, on = i === activo && !c.fijo, cab;
    if (tipo === 'repite') cab = el('div', { class: 'cm-rep' + (brillo && brillo.veces && brillo.carril === i ? ' brilla' : '') }, [el('b', { text: t(TX.repite) }),
      el('button', { type: 'button', class: 'cm-mas', 'aria-label': '−', text: '−', disabled: veces[i] <= 1, onclick: function () { sube(i, -1); } }), el('output', { text: veces[i] }), el('button', { type: 'button', class: 'cm-mas', 'aria-label': '+', text: '+', disabled: veces[i] >= 9, onclick: function () { sube(i, 1); } }), el('b', { text: t(TX.veces) })]);
    else cab = el('b', { class: 'cm-carril-t' + (tipo === 'toque' ? ' con-dedo' : tipo === 'si' ? ' con-roca' : ''), text: t(TX[{ pasos: 'programa', si: 'si', no: 'no', pagina: 'pagina', toque: 'toque' }[tipo]]) });
    var fila = el('div', { class: 'cm-fila' }), l = prog[i], hueco = function () { return el('span', { class: 'cm-hueco', 'aria-hidden': 'true' }); };
    l.forEach(function (x, k) { if (on && !niv.pagina && k === cursor) fila.appendChild(hueco()); fila.appendChild(ficha(x, i, k)); });
    if ((on && !niv.pagina && cursor >= l.length) || !l.length) fila.appendChild(hueco());
    return el('section', { class: 'cm-carril ' + tipo + (on && niv.carriles.length > 1 ? ' on' : '') + (tipo === 'toque' && !cuenta('boton') ? ' espera' : ''), onclick: function (e) { if (c.fijo || ocupado || e.target.closest('button') || (tipo === 'toque' && !cuenta('boton'))) return; activo = i; cursor = prog[i].length; pintar(); } }, [cab, fila]);
  }
  function sube(i, d) { if (ocupado) return; veces[i] = Math.max(1, Math.min(9, veces[i] + d)); FX.sonar('tab'); cambia(); if (niv.guiado) guiar(); }
  function pieza(b) {
    var br = brillo && brillo.poner === b;
    var n = el('button', { type: 'button', class: 'cm-pieza' + (br ? ' brilla' : ''), 'data-b': b, onclick: function () { tocar(b); } }, [el('span', { class: 'cm-ficha-ic', html: dibujoBloque(b) }), el('b', { text: t(B[b].n) })]);
    n.style.background = B[b].c; return n;
  }
  var nodos = {};
  function pintarFrase() {
    if (!nodos.frase) return;
    nodos.frase.textContent = frase; nodos.globo.className = 'cm-globo ' + tono;
  }
  function pintar(dejaTablero) {
    if (!nodos.trabajo) return;
    nodos.trabajo.textContent = '';
    if (niv.carriles[0].tipo === 'si') nodos.trabajo.appendChild(el('p', { class: 'cm-hasta', text: t(TX.hasta) }));
    niv.carriles.forEach(function (c, i) { nodos.trabajo.appendChild(carril(c, i)); });
    nodos.paleta.textContent = '';
    var tipo = niv.carriles[activo].tipo; nodos.paleta.className = 'cm-paleta ' + tipo;
    nodos.paleta.appendChild(el('div', { class: 'cm-piezas' }, (tipo === 'toque' ? niv.toque : niv.bloques).map(pieza)));
    if (nodos.probar) { nodos.probar.disabled = ocupado; nodos.probar.classList.toggle('brilla', !ocupado && (!!(brillo && brillo.probar) || (!!niv.guiado && !brillo && prog.some(function (l) { return l.length; })))); }
    if (!niv.pagina && !dejaTablero && !ocupado) ponCandela(nodos.tablero, niv.ini[0], niv.ini[1], 'R', 0);
    if (nodos.tareas) { var h = hechas(); nodos.tareas.textContent = ''; niv.tareas.forEach(function (x, i) { nodos.tareas.appendChild(el('i', { class: h[i] ? 'on' : i === h.indexOf(false) ? 'ya' : '' })); }); nodos.tareas.setAttribute('aria-label', h.filter(Boolean).length + ' / ' + h.length); }
    pintarFrase();
  }

  /* ── Montaje ── */
  function boton(clase, icono, nombre, accion, conTexto) { return el('button', { type: 'button', class: 'cm-ico ' + clase, 'aria-label': nombre, title: nombre, onclick: accion }, [el('span', { class: 'cm-ic', html: icono }), conTexto ? el('span', { text: nombre }) : null]); }
  function pintaVoz(b) { b.querySelector('.cm-ic').innerHTML = vozOn ? I.voz : I.mudo; b.setAttribute('aria-pressed', String(vozOn)); }
  var logros = leer('pj-code-logros') || {};
  var bVoz = boton('voz', I.voz, t(TX.voz), function () { vozOn = !vozOn; guardar('pj-code-voz', vozOn); pintaVoz(bVoz); if (vozOn) decir(frase); else callar(); });
  pintaVoz(bVoz); bVoz.hidden = !hayVoz();
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', function () { bVoz.hidden = !hayVoz(); nodos.oir.hidden = !hayVoz(); });
  nodos.frase = el('p', { class: 'cm-frase', 'aria-live': 'polite' });
  nodos.oir = boton('oir', I.voz, t(TX.oir), function () { decir(frase, true); }); nodos.oir.hidden = !hayVoz();
  nodos.globo = el('div', { class: 'cm-globo' }, [el('span', { class: 'cm-cara', html: CD.retrato('cm-candela') }), nodos.frase, nodos.oir]);
  if (niv.pagina && !niv.libre) { nodos.tareas = el('div', { class: 'cm-tareas', role: 'img' }); }
  nodos.escena = el('div', { class: 'cm-escena' + (niv.pagina ? ' pagina' : '') });
  if (niv.pagina) { var f = el('iframe', { id: 'cm-vista', title: t(TX.vista), sandbox: 'allow-scripts', src: '/code/vista.html?v=10' }); nodos.escena.appendChild(f); }
  else { nodos.tablero = el('div', { id: 'cm-tablero', html: tableroSVG(niv) }); nodos.escena.appendChild(nodos.tablero); }
  nodos.trabajo = el('div', { class: 'cm-trabajo' }); nodos.paleta = el('div', { class: 'cm-paleta', role: 'group', 'aria-label': t(TX.bloques) });
  var bAyuda = boton('cm-ayuda', I.ayuda, t(TX.ayuda), ayudar, true), pie = null;
  if (niv.pagina) { if (!niv.libre) nodos.globo.appendChild(bAyuda); }
  else { pie = el('div', { class: 'cm-pie' }, [bAyuda]); nodos.probar = el('button', { type: 'button', class: 'cm-probar', onclick: probar }, [el('span', { class: 'cm-ic', html: I.play }), el('span', { text: t(TX.probar) })]); pie.appendChild(nodos.probar); }
  app.appendChild(el('header', { class: 'cm-top' }, [
    el('a', { class: 'cm-ico', href: '/code', 'aria-label': t(TX.mapa), title: t(TX.mapa) }, [el('span', { class: 'cm-ic', html: I.atras })]),
    el('div', { class: 'cm-donde' }, [el('small', { text: t(mundo.nombre) }), el('h1', { text: t(niv.nombre) })]),
    el('div', { class: 'cm-bolas', 'aria-hidden': 'true' }, hermanos.map(function (h) { return el('i', { class: (h === niv ? 'ya ' : '') + (logros[h.id] && logros[h.id].superado ? 'on' : '') }); })), boton('nuevo', I.nuevo, t(TX.nuevo), otraVez), bVoz]));
  app.appendChild(nodos.globo); if (nodos.tareas) nodos.globo.appendChild(nodos.tareas);
  app.appendChild(el('div', { class: 'cm-mesa' }, [nodos.escena, el('div', { class: 'cm-manos' }, [nodos.trabajo, nodos.paleta, pie])]));
  if (niv.pagina) ev = W.evaluar(reto, programaWeb());
  frase = ''; pedir(true); pintar();

  /* ── Presentación de la idea nueva: solo en el primer nivel de cada mundo y una vez ── */
  function presentar() {
    var visto = leer('pj-code-ideas') || {}, para = null, d = mundo.demo;
    if (hermanos[0] !== niv || visto[mundo.id]) return false;
    var caja = el('div', { class: 'cm-demo' });
    if (d) { d.tema = niv.tema; caja.innerHTML = tableroSVG(d); }
    else mundo.demoWeb.forEach(function (b, i) { if (i) caja.appendChild(el('span', { class: 'cm-ic', html: I.sig })); var x = el('span', { class: 'cm-pieza' }, [el('span', { class: 'cm-ficha-ic', html: dibujoBloque(b) }), el('b', { text: t(B[b].n) })]); x.style.background = B[b].c; caja.appendChild(x); });
    var orden = d ? el('div', { class: 'cm-demo-orden' }) : null;
    function pinta() {
      orden.textContent = '';
      d.carriles.forEach(function (c, i) {
        if (c.tipo === 'repite') orden.appendChild(el('b', { text: d.n[i] + ' ×' })); else if (c.tipo !== 'pasos') orden.appendChild(el('b', { text: t(TX[c.tipo]) + ':' }));
        d.sol[i].forEach(function (b, k) { var x = el('span', { class: 'cm-ficha', 'data-d': i + '-' + k }, [el('span', { class: 'cm-ficha-ic', html: dibujoBloque(b) })]); x.style.background = B[b].c; orden.appendChild(x); });
      });
    }
    function vuelta() {
      para = animar(caja, d, C.ejecutar(d, d.sol, d.n), function (p) { orden.querySelectorAll('.va').forEach(function (x) { x.classList.remove('va'); }); var f = p && orden.querySelector('[data-d="' + p.carril + '-' + p.i + '"]'); if (f) f.classList.add('va'); }, function () { setTimeout(function () { if (dlg.open) vuelta(); }, 1200); });
    }
    var son = FX.sonar; if (d) FX.sonar = function () {}; // la muestra se repite sin sonar
    var dlg = el('dialog', { class: 'cm-premio cm-idea' }, [el('p', { class: 'cm-mundo', text: t(mundo.nombre) }), caja, orden, el('p', { text: t(mundo.idea) }),
      hayVoz() ? boton('oir', I.voz, t(TX.oir), function () { decir(t(mundo.idea), true); }, true) : null,
      el('button', { type: 'button', class: 'cm-boton', autofocus: true, onclick: function () { dlg.close(); } }, [el('span', { text: t(TX.vamos) })])]);
    dlg.addEventListener('close', function () { if (para) para(); FX.sonar = son; dlg.remove(); visto[mundo.id] = true; guardar('pj-code-ideas', visto); decir(frase); if (niv.guiado) guiar(); });
    document.body.appendChild(dlg); dlg.showModal(); decir(t(mundo.idea)); if (d) { pinta(); vuelta(); }
    return true;
  }
  if (!presentar()) { decir(frase); if (niv.guiado) guiar(); }
})();
