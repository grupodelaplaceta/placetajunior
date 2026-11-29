/* Placeta Junior · Ajustes de contenido del equipo (panel /edu/contenidos)
   Aplica a las actividades publicadas los títulos, descripciones, categoría, edad y miniaturas
   editados por administración, y retira del catálogo las eliminadas.
   Una actividad eliminada abierta por enlace o desde el historial muestra «Actividad eliminada». */
(function () {
  'use strict';
  if (window.PJContenido) return;
  const API = '/api/contenido/ajustes', CLAVE = 'pj-contenido-v1', VIDA = 120000;
  let mapa = {};
  const IDI = ['es', 'ca', 'eu', 'en'];
  function idioma() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      const l = q || (JSON.parse(localStorage.getItem('pj2') || '{}').l) || (JSON.parse(localStorage.getItem('junior_acc_web') || '{}').idioma) || document.documentElement.lang || 'es';
      const c = String(l).slice(0, 2).toLowerCase(); return c === 'va' ? 'ca' : IDI.includes(c) ? c : 'es';
    } catch (e) { return 'es'; }
  }
  function guardar(lista) { mapa = {}; (lista || []).forEach((a) => { if (a && a.id) mapa[String(a.id)] = a; }); }
  function cargar() {
    try { const c = JSON.parse(sessionStorage.getItem(CLAVE) || 'null'); if (c && Date.now() - c.t < VIDA) { guardar(c.a); return Promise.resolve(); } } catch (e) { /* sin caché */ }
    const ctrl = window.AbortController ? new AbortController() : null;
    const t = setTimeout(() => ctrl && ctrl.abort(), 3000);
    return fetch(API, { headers: { Accept: 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
      .then((r) => (r.ok ? r.json() : { ajustes: [] }))
      .then((d) => { guardar(d.ajustes); try { sessionStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), a: d.ajustes || [] })); } catch (e) { /* lleno */ } })
      .catch(() => { /* sin ajustes: la web sigue igual */ })
      .finally(() => clearTimeout(t));
  }
  const listo = cargar();
  const ajuste = (id) => mapa[String(id)] || null;
  const eliminada = (id) => !!(ajuste(id) && ajuste(id).eliminada);
  const urlMini = (id, l, v) => '/api/contenido/miniatura?id=' + encodeURIComponent(id) + '&l=' + l + '&v=' + v;

  // Devuelve la actividad con los ajustes aplicados, o null si está eliminada
  function aplicar(x) {
    if (!x || x.id == null) return x;
    const a = ajuste(x.id); if (!a) return x;
    if (a.eliminada) return null;
    const r = Object.assign({}, x), tr = Object.assign({}, (x.contenido && x.contenido.traducciones) || {}, x.traducciones || {});
    if (a.titulos && a.titulos.es) r.titulo = a.titulos.es;
    if (a.descripciones && a.descripciones.es) r.descripcion = a.descripciones.es;
    if (a.categoria) r.categoria = a.categoria;
    if (a.edad) r.edad_recomendada = a.edad;
    const mini = {};
    Object.keys(a.miniaturas || {}).forEach((l) => { mini[l] = urlMini(x.id, l, a.miniaturas[l]); });
    if (Object.keys(mini).length) { r.miniaturas = mini; r.miniatura_url = mini.es || mini[Object.keys(mini)[0]]; }
    ['ca', 'eu', 'en', 'val'].forEach((l) => {
      const b = l === 'val' ? 'ca' : l, t = (a.titulos || {})[b], d = (a.descripciones || {})[b];
      const k = Object.keys(tr).find((z) => z.toLowerCase().slice(0, 2) === l.slice(0, 2)) || (t || d || mini[b] ? l : null);
      if (!k) return;
      const o = Object.assign({}, tr[k] || {});
      if (t) o.titulo = t; if (d) o.descripcion = d; if (mini[b]) o.miniaturaUrl = mini[b];
      tr[k] = o;
    });
    r.traducciones = tr;
    return r;
  }

  const TXT = {
    es: ['Actividad eliminada', 'Esta actividad ya no está disponible en Placeta Junior.', 'Ver otras actividades'],
    ca: ['Activitat eliminada', 'Aquesta activitat ja no està disponible a Placeta Junior.', 'Veure altres activitats'],
    eu: ['Jarduera ezabatua', 'Jarduera hau ez dago jada Placeta Juniorren.', 'Ikusi beste jarduera batzuk'],
    en: ['Activity removed', 'This activity is no longer available on Placeta Junior.', 'See other activities']
  };
  // Portada gris con el logo y una X
  function portada() {
    estilos();
    return '<div class="pjc-portada" aria-hidden="true"><img src="/img/PJ-BLANCO-LOGO.png" alt="" width="180" height="78">' +
      '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#fff"/><path d="M16 16l16 16M32 16 16 32" stroke="#8A8799" stroke-width="5" stroke-linecap="round"/></svg></div>';
  }
  function pantalla(volver) {
    const t = TXT[idioma()] || TXT.es;
    return '<section class="pjc-elim" role="alert">' + portada() + '<h1>' + t[0] + '</h1><p>' + t[1] + '</p>' +
      '<a class="pjc-btn" href="' + (volver || '/#/actividades') + '" target="_top">' + t[2] + '</a></section>';
  }
  function estilos() {
    if (document.getElementById('pjc-css')) return;
    const s = document.createElement('style'); s.id = 'pjc-css';
    s.textContent = '.pjc-elim{max-width:560px;margin:40px auto;padding:0 16px;text-align:center;font-family:"Plus Jakarta Sans",PJLetra,sans-serif;color:#1D1744}' +
      '.pjc-portada{position:relative;aspect-ratio:16/9;border-radius:24px;background:#B9B6C4;display:flex;align-items:center;justify-content:center;overflow:hidden}' +
      '.pjc-portada img{width:42%;height:auto;opacity:.95}.pjc-portada svg{position:absolute;right:16px;bottom:16px;width:56px;height:56px}' +
      '.pjc-elim h1{font:400 clamp(26px,5vw,34px) "Fredoka One",PJLetra,sans-serif;margin:20px 0 6px}.pjc-elim p{font-size:17px;margin:0 0 18px;color:#4A4270}' +
      '.pjc-btn,.pjc-btn:visited{display:inline-block;background:#5B14C8;color:#fff!important;text-decoration:none;font-weight:800;border-radius:999px;padding:12px 22px}';
    document.head.appendChild(s);
  }
  // Pinta la pantalla de «Actividad eliminada» en un contenedor (o a pantalla completa)
  function mostrar(cont) {
    estilos();
    if (cont) { cont.innerHTML = pantalla(); return; }
    let o = document.getElementById('pjc-capa');
    if (!o) { o = document.createElement('div'); o.id = 'pjc-capa'; o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#F6F3FF;overflow:auto'; document.body.appendChild(o); }
    o.innerHTML = pantalla();
    try { window.parent !== window && window.parent.postMessage({ pjListo: true }, location.origin); } catch (e) { /* sin marco */ }
  }
  window.PJContenido = { listo, ajuste, eliminada, aplicar, mostrar, portada, recargar: () => { try { sessionStorage.removeItem(CLAVE); } catch (e) { /* nada */ } return cargar(); } };
})();
