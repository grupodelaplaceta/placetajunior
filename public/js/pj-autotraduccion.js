/* Placeta Junior · Traducción automática de actividades sin traducción revisada.
   Usa el traductor integrado del navegador si existe y, si no, el traductor del servidor (/api/traducir).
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
    ca: 'Aquesta activitat encara no està traduïda i ara no es pot traduir automàticament. Es mostra en castellà.',
    eu: 'Jarduera hau ez dago itzulita eta orain ezin da automatikoki itzuli. Gaztelaniaz erakusten da.',
    en: 'This activity is not translated yet and cannot be translated automatically right now. It is shown in Spanish.'
  };
  var NO_TOCAR = '.kp-pie-nav,.kp-top,.kp-nav-row,.pj-sopa,.kp-sopa,[class*="sopa"],[class*="ahorcado"],[class*="anagrama"],[class*="silaba"],[class*="meca"],.kp-letra,.sc-sil,.mu-tecla,.cm-carta,svg,code,script,style,.kp-aviso-trad';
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

  // 1) Traductor integrado del navegador, si existe. 2) Si no, el traductor del servidor (/api/traducir).
  async function traductor(l) {
    if (l in traductores) return traductores[l];
    traductores[l] = servidor(l);
    try {
      var T = self.Translator;
      if (T && T.availability) {
        var estado = await T.availability({ sourceLanguage: 'es', targetLanguage: l });
        if (estado !== 'unavailable') {
          var nav = await T.create({ sourceLanguage: 'es', targetLanguage: l });
          traductores[l] = { lote: function (lista) { return Promise.all(lista.map(function (x) { return nav.translate(x).catch(function () { return null; }); })); } };
        }
      }
    } catch (e) { /* se queda el del servidor */ }
    return traductores[l];
  }
  var servidorCaido = false;
  function servidor(l) {
    return {
      lote: async function (lista) {
        var salida = [];
        for (var i = 0; i < lista.length; i += 40) {
          var parte = lista.slice(i, i + 40).map(function (x) { return x.slice(0, 400); });
          if (servidorCaido) { salida = salida.concat(parte.map(function () { return null; })); continue; }
          try {
            var r = await fetch('/api/traducir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: l, textos: parte }) });
            if (!r.ok) throw new Error(r.status);
            var j = await r.json();
            salida = salida.concat(Array.isArray(j.traducciones) ? j.traducciones : parte.map(function () { return null; }));
          } catch (e) { servidorCaido = true; salida = salida.concat(parte.map(function () { return null; })); }
        }
        return salida;
      }
    };
  }

  function aviso(raiz, l, ok) {
    if (!raiz || raiz.querySelector('.kp-aviso-trad')) return;
    var p = document.createElement('p');
    p.className = 'kp-aviso-trad'; p.setAttribute('role', 'note');
    p.textContent = ok ? AVISO[l] : SIN[l];
    raiz.insertBefore(p, raiz.firstChild);
  }

  async function traducir(raiz, l, sinAviso) {
    if (!raiz || !NOMBRES[l]) return;
    if (raiz.__pjTrad) return; raiz.__pjTrad = true;
    try { await traducirYa(raiz, l, sinAviso); } finally { raiz.__pjTrad = false; }
  }
  async function traducirYa(raiz, l, sinAviso) {
    var t = await traductor(l);

    if (raiz.querySelector('input[type=text],input:not([type]),textarea')) return; // respuestas escritas: se dejan como están
    var c = cargarCache(l), nodos = [], w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var txt = n.nodeValue.trim();
      if (txt.length < 2 || !/[a-záéíóúñ]{2}/i.test(txt) || (n.parentElement && n.parentElement.closest(NO_TOCAR))) continue;
      nodos.push(n);
    }
    var faltan = [];
    nodos.forEach(function (nd) { var k = nd.nodeValue.trim(); if (!c[k] && faltan.indexOf(k) < 0) faltan.push(k); });
    if (faltan.length) {
      var res = await t.lote(faltan);
      faltan.forEach(function (k, i) { if (res[i]) c[k] = res[i]; });
      guardarCache(l);
    }
    nodos.forEach(function (nd) {
      var original = nd.nodeValue, clave = original.trim();
      if (c[clave] && nd.isConnected) nd.nodeValue = original.replace(clave, c[clave]);
    });
    if (!sinAviso) aviso(raiz, l, nodos.every(function (nd) { return c[nd.nodeValue.trim()] || !nd.isConnected; }) || !servidorCaido);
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
