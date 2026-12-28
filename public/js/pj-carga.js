/* Placeta Junior · La roseta que gira: primera carga, cambios de página y marcos.
   La de la primera carga viene escrita en el HTML; aquí se quita y se crean las demás. */
(function () {
  'use strict';
  if (window.PJCarga) return;
  var actual = null;
  function quitar(n) { if (!n) return; n.classList.add('fuera'); setTimeout(function () { n.remove(); }, 250); }
  function ocultar() { document.querySelectorAll('.pj-carga').forEach(quitar); actual = null; }
  /* Con velo y sin parpadeo: solo se ve si la espera pasa de un instante (lo retrasa el CSS) */
  function mostrar() {
    if (actual || !document.body) return;
    actual = document.createElement('div'); actual.className = 'pj-carga velo'; actual.setAttribute('role', 'status');
    var i = document.createElement('img'); i.src = '/img/roseta-carga.svg'; i.alt = '';
    var t = document.createElement('span'); t.textContent = ({ ca: 'Carregant', eu: 'Kargatzen', en: 'Loading' })[document.documentElement.lang] || 'Cargando';
    actual.appendChild(i); actual.appendChild(t); document.body.appendChild(actual);
  }
  window.PJCarga = { mostrar: mostrar, ocultar: ocultar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ocultar); else ocultar();
  window.addEventListener('pageshow', function (e) { if (e.persisted) ocultar(); });
  /* Enlaces que cargan otra página (los que no atiende la propia web) */
  window.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download') || a.origin !== location.origin || /^\/api\//.test(a.pathname)) return;
    if (a.pathname === location.pathname && a.search === location.search) return;
    mostrar();
  });
})();
