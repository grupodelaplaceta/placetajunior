/* ═══════════════════════════════════════════════════════════════════════
   Placeta Junior — Accesibilidad web
   MAYÚSCULAS (CSS) + AUDIO (lectura con SpeechSynthesis) + botón Leer.
   Expone:
     window.__juniorLeer(texto)   → lee SIEMPRE (botón Leer / auto)
     window.__juniorAudio         → bool (lectura automática activada)
   El reproductor (player.js) llama a __juniorLeer con el texto de cada pantalla.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  if (window.__juniorAccesibilidad) return;
  window.__juniorAccesibilidad = true;

  let mayus = false;
  let audio = false;
  let grande = false;
  let contraste = false;
  let sonido = true;
  let idioma = 'es';
  const KEY = 'junior_acc_web';
  let guardado = false;
  const TEXTOS = {
    es: ['Accesibilidad', 'Mayúsculas', 'Audio', 'Letra grande', 'Alto contraste', 'Sonidos', 'Leer'],
    ca: ['Accessibilitat', 'Majúscules', 'Àudio', 'Lletra gran', 'Contrast alt', 'Sons', 'Llegir'],
    val: ['Accessibilitat', 'Majúscules', 'Àudio', 'Lletra gran', 'Contrast alt', 'Sons', 'Llegir'],
    en: ['Accessibility', 'Uppercase', 'Audio', 'Large text', 'High contrast', 'Sounds', 'Read'],
    eu: ['Irisgarritasuna', 'Maiuskulak', 'Audioa', 'Letra handia', 'Kontraste handia', 'Soinuak', 'Irakurri']
  };

  function idiomaElegidoGuardado() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '{}');
      const val = String((s && s.idioma) || '').trim().toLowerCase();
      return ['es', 'ca', 'eu', 'en', 'val'].includes(val);
    } catch (e) {
      return false;
    }
  }

  function cargarGuardado() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (s && typeof s === 'object') {
        guardado = true;
        mayus = !!s.mayus;
        audio = !!s.audio;
        grande = !!s.grande;
        contraste = !!s.contraste;
        sonido = s.sonido !== false;
        idioma = s.idioma || 'es';
      }
    } catch (e) { /* ok */ }
    if (!idiomaElegidoGuardado()) {
      guardado = false;
      idioma = 'es';
    }
  }
  cargarGuardado();
  // Si se cambia en otra pestaña o en la página que contiene el juego, se aplica aquí al momento
  window.addEventListener('storage', (e) => { if (e.key !== KEY) return; cargarGuardado(); window.__juniorLocale = idioma; aplicar(); });
  window.__juniorAudio = audio;
  window.__juniorLocale = idioma;

  function aplicar() {
    document.body.classList.toggle('acces-mayusculas', mayus);
    document.body.classList.toggle('acces-letra-grande', grande);
    document.body.classList.toggle('acces-contraste', contraste);
    document.documentElement.lang = idioma || 'es';
    if (window.pjSonido) pjSonido.setMuted(!sonido);
  }
  aplicar();

  window.__juniorSetMayusculas = function (valor) {
    mayus = !!valor;
    guardar();
    aplicar();
    if (window.PJApplyUiTranslation) window.PJApplyUiTranslation(idioma);
  };

  window.__juniorSetIdioma = function (valor) {
    const nuevo = String(valor || 'es').trim().toLowerCase();
    idioma = ['es', 'ca', 'eu', 'en', 'val'].includes(nuevo) ? nuevo : 'es';
    guardar();
    aplicar();
    actualizarTextos();
    if (window.PJApplyUiTranslation) window.PJApplyUiTranslation(idioma);
  };

  const synth = window.speechSynthesis || null;

  function hablar(texto) {
    if (!texto || !synth) return;
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(String(texto).slice(0, 1500));
      const localeMap = { es: 'es-ES', ca: 'ca-ES', eu: 'eu-ES', en: 'en-US', val: 'es-ES' };
      u.lang = localeMap[idioma] || 'es-ES';
      u.rate = 0.95;
      synth.speak(u);
    } catch (e) { /* sin audio */ }
  }

  window.__juniorLeer = function (texto) { hablar(texto); };

  function leerPagina() {
    // Lee solo el contenido (no menús ni botones) y sin emojis
    const sel = document.querySelector('.kp-screen, .kp-stage, main, #app') || document.body;
    const copia = sel.cloneNode(true);
    copia.querySelectorAll('nav, header, footer, button, .pjs-skip, .kp-top, .kp-pie-nav, [aria-hidden="true"], script, style, svg').forEach((n) => n.remove());
    copia.querySelectorAll('p, h1, h2, h3, h4, li, div, label, td').forEach((n) => n.append('. '));
    const txt = (copia.textContent || '').replace(/[\p{Extended_Pictographic}\uFE0F]/gu, ' ').replace(/\s+/g, ' ').replace(/(\.\s*){2,}/g, '. ').trim();
    hablar(txt.slice(0, 1500));
  }

  // ── Botón y panel flotante ──────────────────────────────────────────
  const btn = document.createElement('button');
  btn.id = 'juniorAccBtn';
  btn.setAttribute('aria-label', 'Accesibilidad');
  btn.setAttribute('title', 'Accesibilidad');
  btn.setAttribute('aria-controls', 'juniorAccPanel');
  btn.setAttribute('aria-expanded', 'false');
  // Icono vectorial SVG (nada de emojis) para que se vea nítido en cualquier pantalla.
  btn.innerHTML = window.PJIco ? PJIco.svg('accesibilidad') : '♿';

  const panel = document.createElement('div');
  panel.id = 'juniorAccPanel';
  panel.setAttribute('role', 'group');
  panel.hidden = true;
  panel.innerHTML =
    '<div class="acc-head"><span class="acc-head-label"></span></div>' +
    '<button type="button" class="acc-toggle" id="accMayus"><span class="acc-ico" aria-hidden="true">' + (window.PJIco ? PJIco.svg('mayusculas') : '') + '</span><span class="acc-label"></span></button>' +
    '<button type="button" class="acc-toggle" id="accAudio"><span class="acc-ico" aria-hidden="true">' + (window.PJIco ? PJIco.svg('audio') : '') + '</span><span class="acc-label"></span></button>' +
    '<button type="button" class="acc-toggle" id="accGrande"><span class="acc-ico" aria-hidden="true">' + (window.PJIco ? PJIco.svg('letra_grande') : '') + '</span><span class="acc-label"></span></button>' +
    '<button type="button" class="acc-toggle" id="accContraste"><span class="acc-ico" aria-hidden="true">' + (window.PJIco ? PJIco.svg('contraste') : '') + '</span><span class="acc-label"></span></button>' +
    '<button type="button" class="acc-toggle" id="accSonido"><span class="acc-ico" aria-hidden="true">' + (window.PJIco ? PJIco.svg('sonido') : '') + '</span><span class="acc-label"></span></button>' +
    '<button type="button" class="acc-toggle" id="accLeer"><span class="acc-ico" aria-hidden="true">' + (window.PJIco ? PJIco.svg('leer') : '') + '</span><span class="acc-label"></span></button>';

  const localeBtn = document.getElementById('juniorTopbarLocaleBtn');

  document.body.appendChild(btn);
  document.body.appendChild(panel);

  // El botón vive dentro del menú de cada página (cabecera o barra del juego) para que nunca quede tapado.
  // Solo flota si la página no tiene menú.
  function colocarBoton() {
    var visible = function (n) { return n && n.getClientRects().length > 0; };
    var host = [document.querySelector('.kp-top'), document.querySelector('.pjs-der'), document.querySelector('header.top .lang')].find(visible);
    if (host && host.classList.contains('lang')) host = host.parentElement;
    if (host) {
      if (btn.parentElement !== host) host.appendChild(btn);
      document.body.classList.add('acc-en-menu');
    } else {
      if (btn.parentElement !== document.body) document.body.appendChild(btn);
      document.body.classList.remove('acc-en-menu');
    }
  }
  colocarBoton();
  var colocarPendiente = null;
  new MutationObserver(function () { clearTimeout(colocarPendiente); colocarPendiente = setTimeout(colocarBoton, 30); })
    .observe(document.body, { childList: true, subtree: true });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });

  function actualizarTextos() {
    const locale = String(idioma || 'es').toLowerCase().split('-')[0];
    const textos = TEXTOS[locale] || TEXTOS.es;
    btn.setAttribute('aria-label', textos[0]);
    btn.setAttribute('title', textos[0]);
    panel.setAttribute('aria-label', textos[0]);
    panel.querySelector('.acc-head-label').textContent = textos[0];
    ['#accMayus', '#accAudio', '#accGrande', '#accContraste', '#accSonido', '#accLeer'].forEach((selector, index) => {
      panel.querySelector(selector + ' .acc-label').textContent = textos[index + 1];
    });
  }
  actualizarTextos();

  btn.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    btn.setAttribute('aria-expanded', String(!panel.hidden));
    if (window.pjSonido) pjSonido.clic();
  });
  window.addEventListener('junior:idioma', (event) => {
    const nuevo = String(event.detail || 'es').trim().toLowerCase();
    idioma = ['es', 'ca', 'eu', 'en', 'val'].includes(nuevo) ? nuevo : 'es';
    window.__juniorLocale = idioma;
    actualizarTextos();
  });
  if (localeBtn) {
    localeBtn.addEventListener('click', () => {
      if (typeof window.mostrarSelectorEscritura === 'function') {
        const popupActual = document.getElementById('pj-escritura-popup');
        if (popupActual) popupActual.remove();
        window.mostrarSelectorEscritura();
        if (window.pjSonido) pjSonido.clic();
      }
    });
  }

  function guardar() {
    guardado = true;
    try {
      localStorage.setItem(KEY, JSON.stringify({ mayus, audio, grande, contraste, sonido, idioma }));
      // La portada guarda su propia copia (pj2): se mantiene igual para que no pise la elección al recargar
      var p = JSON.parse(localStorage.getItem('pj2') || 'null');
      if (p && typeof p === 'object') { p.c = mayus ? 'uc' : 'lc'; p.s = sonido ? 1 : 0; localStorage.setItem('pj2', JSON.stringify(p)); }
    } catch (e) { /* ok */ }
  }
  function abrirConfiguracionInicial() {
    const esHome = document.body.classList.contains('pj-home') || window.location.pathname === '/' || window.location.pathname.endsWith('/index.html');
    if (!esHome || window.parent !== window || /jugar=demo-/.test(window.location.search)) return; // dentro de la web ya lo pregunta la bienvenida
    const necesitaIdioma = !idiomaElegidoGuardado();
    if (!necesitaIdioma && guardado) return;
    if (!document.getElementById('pj-escritura-popup') && typeof window.mostrarSelectorEscritura === 'function') {
      window.setTimeout(() => {
        const sigueSiendoHome = document.body.classList.contains('pj-home') || window.location.pathname === '/' || window.location.pathname.endsWith('/index.html');
        if (!document.getElementById('pj-escritura-popup') && sigueSiendoHome) {
          window.mostrarSelectorEscritura();
        }
      }, 250);
    }
  }

  window.__juniorEnsureHomeLanguagePopup = function () {
    const esHome = document.body.classList.contains('pj-home') || window.location.pathname === '/' || window.location.pathname.endsWith('/index.html');
    if (!esHome || window.parent !== window || /jugar=demo-/.test(window.location.search)) return; // dentro de la web ya lo pregunta la bienvenida
    const necesitaIdioma = !idiomaElegidoGuardado();
    if (!necesitaIdioma && guardado) return;
    if (!document.getElementById('pj-escritura-popup') && typeof window.mostrarSelectorEscritura === 'function') {
      window.mostrarSelectorEscritura();
    }
  };
  function refrescar() {
    document.getElementById('accMayus').classList.toggle('on', mayus);
    document.getElementById('accAudio').classList.toggle('on', audio);
    document.getElementById('accGrande').classList.toggle('on', grande);
    document.getElementById('accContraste').classList.toggle('on', contraste);
    var sIco = document.querySelector('#accSonido .acc-ico');
    if (sIco && window.PJIco) sIco.innerHTML = PJIco.svg(sonido ? 'sonido' : 'silencio');
    document.getElementById('accSonido').classList.toggle('on', sonido);
    aplicar();
  }

  document.getElementById('accMayus').addEventListener('click', () => { mayus = !mayus; guardar(); refrescar(); });
  document.getElementById('accAudio').addEventListener('click', () => {
    audio = !audio;
    window.__juniorAudio = audio;
    guardar(); refrescar();
    if (audio) hablar('Audio activado. Todo se leerá en voz alta.');
  });
  document.getElementById('accGrande').addEventListener('click', () => { grande = !grande; guardar(); refrescar(); if (grande) hablar('Letra grande activada.'); });
  document.getElementById('accContraste').addEventListener('click', () => { contraste = !contraste; guardar(); refrescar(); if (contraste) hablar('Alto contraste activado.'); });
  document.getElementById('accSonido').addEventListener('click', () => {
    sonido = !sonido;
    if (window.pjSonido) pjSonido.setMuted(!sonido);
    guardar(); refrescar();
    if (sonido && window.pjSonido) pjSonido.clic();
  });
  document.getElementById('accLeer').addEventListener('click', leerPagina);
  refrescar();
  abrirConfiguracionInicial();

  // Autoleer si el jugador expone el texto de la pantalla y el audio está activo
  document.addEventListener('junior:texto', (e) => {
    const t = (e && e.detail) || '';
    if (audio && t) hablar(t);
  });
})();
