/* Placeta Junior · Navegación rápida entre páginas.
   1) Precarga la página de un enlace interno cuando el dedo o el ratón se acerca (Speculation Rules, o <link rel=prefetch> si no hay).
   2) Las transiciones suaves entre páginas están en accesibilidad.css (@view-transition).
   Solo prefetch (no prerender): no ejecuta JS de la página destino, así no cuenta visitas ni partidas de más. */
(function () {
  'use strict';
  if (window.__pjRapido) return; window.__pjRapido = true;
  var ahorro = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  if (ahorro) return;
  // Rutas con CSP estricta (script-src 'self'): no admiten reglas en línea
  var estricta = /^\/(code|centros|educacion|edu)(\/|$)/.test(location.pathname);
  var NO = '/api/*';
  // Las secciones del menú se piden por adelantado, con la página ya quieta: el cambio es inmediato
  function secciones() {
    ['/', '/code', '/edu'].forEach(function (u) {
      if (u === location.pathname) return;
      var l = document.createElement('link'); l.rel = 'prefetch'; l.href = u; document.head.appendChild(l);
    });
  }
  function enReposo() { setTimeout(secciones, 1200); }
  if (document.readyState === 'complete') enReposo(); else window.addEventListener('load', enReposo, { once: true });
  if (!estricta && window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    var s = document.createElement('script'); s.type = 'speculationrules';
    s.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: NO } }, { not: { selector_matches: '[download],[target=_blank],[rel~=nofollow]' } }] }, eagerness: 'moderate' }] });
    document.head.appendChild(s);
    return;
  }
  var hechas = {};
  function pre(e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return;
    var u = a.href.split('#')[0];
    if (hechas[u] || u === location.href.split('#')[0] || /\/api\//.test(a.pathname)) return;
    hechas[u] = 1;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = u; document.head.appendChild(l);
  }
  document.addEventListener('pointerover', pre, { passive: true });
  document.addEventListener('touchstart', pre, { passive: true });
  document.addEventListener('focusin', pre);
})();
