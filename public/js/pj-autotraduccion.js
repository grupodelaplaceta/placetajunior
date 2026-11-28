/* Placeta Junior · Traducción automática de actividades sin traducción revisada.
   Usa el traductor integrado del navegador (se ejecuta en el propio equipo: sin servidor ni coste).
   Guarda lo ya traducido para no repetir trabajo. Siempre muestra un aviso de que no ha pasado control editorial.
   No traduce pantallas donde el alumnado escribe o forma palabras, para no romper la corrección. */
(function () {
  'use strict';
  var NOMBRES = { ca: 'Valencià / Català', eu: 'Euskara', en: 'English' };
  var AVISO = {
    ca: 'Traducció automàtica: pot contindre errors perquè no ha passat control editorial.',
    eu: 'Itzulpen automatikoa: akatsak izan ditzake, ez baita edizio-kontroletik pasatu.',
    en: 'Automatic translation: it may contain mistakes because it has not been editorially reviewed.'
  };
  var SIN = {
    ca: 'Aquesta activitat encara no està traduïda i el navegador no pot traduir-la. Es mostra en castellà.',
    eu: 'Jarduera hau ez dago itzulita eta nabigatzaileak ezin du itzuli. Gaztelaniaz erakusten da.',
    en: 'This activity is not translated yet and this browser cannot translate it. It is shown in Spanish.'
  };
  var NO_TOCAR = '.kp-pie-nav,.kp-top,.kp-nav-row,.pj-sopa,.kp-sopa,[class*="sopa"],[class*="ahorcado"],[class*="anagrama"],[class*="silaba"],[class*="meca"],.kp-letra,svg,code,script,style,.kp-aviso-trad';
  var traductores = {}, cache = {};

  function cargarCache(l) {
    if (cache[l]) return cache[l];
    try { cache[l] = JSON.parse(localStorage.getItem('pj-trad-' + l) || '{}') || {}; } catch (e) { cache[l] = {}; }
    return cache[l];
  }
  var guardarPendiente = null;
  function guardarCache(l) {
    clearTimeout(guardarPendiente);
    guardarPendiente = setTimeout(function () {
      var c = cache[l], k = Object.keys(c);
      if (k.length > 3000) k.slice(0, k.length - 3000).forEach(function (x) { delete c[x]; });
      try { localStorage.setItem('pj-trad-' + l, JSON.stringify(c)); } catch (e) { /* sin espacio */ }
    }, 800);
  }

  async function traductor(l) {
    if (l in traductores) return traductores[l];
    traductores[l] = null;
    try {
      var T = self.Translator;
      if (!T || !T.availability) return null;
      var estado = await T.availability({ sourceLanguage: 'es', targetLanguage: l });
      if (estado === 'unavailable') return null;
      traductores[l] = await T.create({ sourceLanguage: 'es', targetLanguage: l });
    } catch (e) { traductores[l] = null; }
    return traductores[l];
  }

  function aviso(raiz, l, ok) {
    if (!raiz || raiz.querySelector('.kp-aviso-trad')) return;
    var p = document.createElement('p');
    p.className = 'kp-aviso-trad'; p.setAttribute('role', 'note');
    p.textContent = (ok ? '🌐 ' + AVISO[l] : 'ℹ️ ' + SIN[l]);
    raiz.insertBefore(p, raiz.firstChild);
  }

  async function traducir(raiz, l, sinAviso) {
    if (!raiz || !NOMBRES[l]) return;
    if (raiz.__pjTrad) return; raiz.__pjTrad = true;
    try { await traducirYa(raiz, l, sinAviso); } finally { raiz.__pjTrad = false; }
  }
  async function traducirYa(raiz, l, sinAviso) {
    var t = await traductor(l);
    if (!sinAviso) aviso(raiz, l, !!t);
    if (!t) return;
    if (raiz.querySelector('input[type=text],input:not([type]),textarea')) return; // respuestas escritas: se dejan como están
    var c = cargarCache(l), nodos = [], w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var txt = n.nodeValue.trim();
      if (txt.length < 2 || !/[a-záéíóúñ]{2}/i.test(txt) || (n.parentElement && n.parentElement.closest(NO_TOCAR))) continue;
      nodos.push(n);
    }
    for (var i = 0; i < nodos.length; i++) {
      var nodo = nodos[i], original = nodo.nodeValue, clave = original.trim();
      try {
        if (!c[clave]) { c[clave] = await t.translate(clave); guardarCache(l); }
        if (nodo.isConnected && nodo.nodeValue === original) nodo.nodeValue = original.replace(clave, c[clave]);
      } catch (e) { return; }
    }
  }

  // Portada: títulos de tarjetas sin traducción propia (las traducidas llevan su cinta de idioma)
  function idiomaPortada() { try { var p = JSON.parse(localStorage.getItem('pj2') || '{}') || {}; return p.l === 'val' ? 'ca' : p.l; } catch (e) { return 'es'; } }
  if (!document.querySelector('script[src*="player.js"]')) {
    var pendiente = null;
    var revisar = function () {
      clearTimeout(pendiente);
      pendiente = setTimeout(function () {
        var l = idiomaPortada(); if (!NOMBRES[l]) return;
        document.querySelectorAll('a.card:not(:has(.lang-ribbon)) h3:not([data-auto])').forEach(function (h) { h.setAttribute('data-auto', '1'); traducir(h, l, true); });
      }, 300);
    };
    new MutationObserver(revisar).observe(document.body, { childList: true, subtree: true });
    revisar();
  }

  window.PJAutoTraduccion = { traducir: traducir, aviso: AVISO };
})();
