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
  var NO_TOCAR = '.kp-pie-nav,.kp-top,.kp-nav-row,.pj-sopa,.kp-sopa,[class*="sopa"],[class*="ahorcado"],[class*="anagrama"],[class*="silaba"],[class*="meca"],.kp-letra,.material-symbols-rounded,.material-icons,.sc-sil,.mu-tecla,.cm-carta,svg,code,script,style,.kp-aviso-trad,.ms-cifra,.ms-rueda,.mr-maquina';
  var traductores = {}, cache = {};

  function cargarCache(l) {
    if (cache[l]) return cache[l];
    try { cache[l] = JSON.parse(localStorage.getItem('pj-trad-' + l) || '{}') || {}; } catch (e) { cache[l] = {}; }
    // Las traducciones manuales (js/pj-traducciones.js) van primero: así no se gasta la API en textos fijos
    var man = window.PJTraducciones && PJTraducciones.tabla[l];
    if (man) Object.keys(man).forEach(function (k) { cache[l][k] = man[k]; cache[l][man[k]] = man[k]; });
    return cache[l];
  }
  var guardarPendiente = null;
  function guardarCache(l) {
    // (las manuales no se copian al almacenamiento: se cargan siempre del archivo)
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
        if (estado === 'available') { // si hay que descargar el modelo, se usa el servidor y no se queda esperando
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

  function recogerNodos(raiz) {
    var nodos = [], w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var txt = n.nodeValue.trim();
      if (txt.length < 2 || !/[a-záéíóúñ]{2}/i.test(txt) || (n.parentElement && n.parentElement.closest(NO_TOCAR))) continue;
      nodos.push(n);
    }
    return nodos;
  }
  // Aplica en el acto lo que ya está en caché (sin parpadeo); devuelve lo que falta
  function aplicarCache(raiz, l) {
    var c = cargarCache(l), faltan = [];
    recogerNodos(raiz).forEach(function (nd) {
      var original = nd.nodeValue, k = original.trim();
      if (c[k]) { if (c[k] !== k) nd.nodeValue = original.replace(k, c[k]); }
      else faltan.push(nd);
    });
    return faltan;
  }
  async function traducir(raiz, l, sinAviso) {
    if (!raiz || !NOMBRES[l]) return;
    var faltan = aplicarCache(raiz, l);
    if (!faltan.length) { if (!sinAviso) aviso(raiz, l, true); return; }
    if (raiz.__pjTrad) return; raiz.__pjTrad = true;
    // Mientras se traduce lo que falta, la pantalla no enseña el castellano (máximo 2,5 s)
    var oculto = !sinAviso && raiz.classList && raiz.classList.contains('kp-stage');
    if (oculto) raiz.style.opacity = '0';
    var tope = setTimeout(function () { raiz.style.opacity = ''; }, 2500);
    try { await traducirYa(raiz, l, sinAviso); } finally { raiz.__pjTrad = false; clearTimeout(tope); if (oculto) raiz.style.opacity = ''; }
  }
  async function traducirYa(raiz, l, sinAviso) {
    var t = await traductor(l);

    if (raiz.querySelector('input[type=text],input:not([type]),textarea')) return; // respuestas escritas: se dejan como están
    var c = cargarCache(l), nodos = recogerNodos(raiz);
    var faltan = [];
    nodos.forEach(function (nd) { var k = nd.nodeValue.trim(); if (!c[k] && faltan.indexOf(k) < 0) faltan.push(k); });
    if (faltan.length) {
      var res = await t.lote(faltan);
      faltan.forEach(function (k, i) { if (res[i]) { c[k] = res[i]; c[String(res[i]).trim()] = String(res[i]).trim(); } });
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

  // Traduce TODA la actividad (su JSON) antes de empezar, durante la pantalla de carga.
  // No se tocan claves técnicas ni bloques donde las letras son la respuesta (sílabas, trazo, teclado, código).
  var CLAVES_FIJAS = /^(tipo|modo|id|uuid|codigo|url|imagen|imagen_url|fuente|portada|portadaUrl|miniaturaUrl|portada_url|color|colores|estilo|eje|reloj|medida|tipo_grafico|operacion|operaciones|escenario|instrumento|hora|letra|icono|emoji|dibujo|tema|lang|idioma|_.*)$/i;
  var BLOQUES_FIJOS = /^(code_blocks|silabas|silabas_conectar|trazo|mecanografia|numero_bloques|ahorcado|anagrama|series_dibujos|intruso|parejas|cuadricula|laberinto)$/;
  function recogerTextos(v, clave, lista) {
    if (typeof v === 'string') { var t = v.trim(); if (t.length >= 2 && t.length <= 400 && /[a-záéíóúñ]{2}/i.test(t) && !/^https?:|^data:|^\//.test(t) && !(clave && CLAVES_FIJAS.test(clave))) lista.push(t); return; }
    if (Array.isArray(v)) { v.forEach(function (x) { recogerTextos(x, clave, lista); }); return; }
    if (v && typeof v === 'object') {
      if (BLOQUES_FIJOS.test(v.tipo || '')) { if (v.titulo) recogerTextos(v.titulo, 'titulo', lista); if (v.instrucciones) recogerTextos(v.instrucciones, 'instrucciones', lista); return; }
      Object.keys(v).forEach(function (k) { if (!CLAVES_FIJAS.test(k)) recogerTextos(v[k], k, lista); });
    }
  }
  function sustituir(v, clave, c) {
    if (typeof v === 'string') { var t = v.trim(); return (c[t] && !(clave && CLAVES_FIJAS.test(clave))) ? v.replace(t, c[t]) : v; }
    if (Array.isArray(v)) return v.map(function (x) { return sustituir(x, clave, c); });
    if (v && typeof v === 'object') {
      if (BLOQUES_FIJOS.test(v.tipo || '')) { var o = Object.assign({}, v); if (o.titulo) o.titulo = sustituir(o.titulo, 'titulo', c); if (o.instrucciones) o.instrucciones = sustituir(o.instrucciones, 'instrucciones', c); return o; }
      var r = {}; Object.keys(v).forEach(function (k) { r[k] = CLAVES_FIJAS.test(k) ? v[k] : sustituir(v[k], k, c); }); return r;
    }
    return v;
  }
  async function actividad(act, limiteMs) {
    var l = act && act._autoTrad;
    if (!l || !NOMBRES[l] || act._autoTradLista) return act;
    var c = cargarCache(l), lista = [];
    recogerTextos({ titulo: act.titulo, descripcion: act.descripcion, contenido: act.contenido }, '', lista);
    var faltan = lista.filter(function (t, i) { return !c[t] && lista.indexOf(t) === i; });
    if (faltan.length) {
      var t = await traductor(l);
      var trabajo = t.lote(faltan).then(function (res) { faltan.forEach(function (k, i) { if (res[i]) { c[k] = res[i]; c[res[i].trim()] = res[i].trim(); } }); guardarCache(l); });
      await Promise.race([trabajo, new Promise(function (r) { setTimeout(r, limiteMs || 12000); })]);
    }
    var out = Object.assign({}, act, sustituir({ titulo: act.titulo, descripcion: act.descripcion, contenido: act.contenido }, '', c));
    out._autoTradLista = true;
    return out;
  }

  // Traduce de una vez los textos de un HTML que aún no se ha enseñado (todas las pantallas)
  async function precalentar(html, l) {
    if (!NOMBRES[l] || !html) return;
    var div = document.createElement('div'); div.innerHTML = html;
    var c = cargarCache(l), faltan = [];
    recogerNodos(div).forEach(function (nd) { var k = nd.nodeValue.trim(); if (!c[k] && faltan.indexOf(k) < 0) faltan.push(k); });
    if (!faltan.length) return;
    var t = await traductor(l), res = await t.lote(faltan);
    faltan.forEach(function (k, i) { if (res[i]) { c[k] = res[i]; c[String(res[i]).trim()] = String(res[i]).trim(); } });
    guardarCache(l);
  }

  // Pantalla de carga de marca (logo de Placeta Junior) con el aviso «Traduciendo la actividad…»
  var MSG_CARGA = { ca: 'Estem traduint l\u2019activitat…', eu: 'Jarduera itzultzen ari gara…', en: 'We are translating the activity…' };
  var cargaPropia = null;
  function pantalla(on, l) {
    window.__pjTraduciendo = !!on;
    var sp = document.getElementById('pj-loading') || cargaPropia;
    if (on) {
      if (!sp) {
        sp = cargaPropia = document.createElement('div');
        sp.className = 'pj-splash pj-splash-trad'; sp.setAttribute('role', 'status');
        sp.innerHTML = '<div class="pj-splash-in"><img src="/img/PJ-BLANCO-LOGO.png" alt="Placeta Junior" width="200" height="87"><div class="pj-splash-dots" aria-hidden="true"><i></i><i></i><i></i></div></div>';
        document.body.appendChild(sp);
      }
      var p = sp.querySelector('.pj-splash-msg');
      if (!p) { p = document.createElement('p'); p.className = 'pj-splash-msg'; (sp.querySelector('.pj-splash-in') || sp).appendChild(p); }
      p.textContent = MSG_CARGA[l] || '…';
      return;
    }
    if (cargaPropia) { var c = cargaPropia; cargaPropia = null; c.classList.add('is-hidden'); setTimeout(function () { c.remove(); }, 450); }
  }

  window.PJAutoTraduccion = { traducir: traducir, actividad: actividad, precalentar: precalentar, pantalla: pantalla, aviso: AVISO };
})();
