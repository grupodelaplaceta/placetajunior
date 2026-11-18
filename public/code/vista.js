/* Marco de vista previa para pantallas con política de contenido estricta (panel de centros).
   Recibe el HTML ya generado y saneado por el motor y lo muestra en un iframe sin permisos. */
(function () {
  'use strict';
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || typeof e.data.html !== 'string' || e.data.html.length > 200000) return;
    document.body.textContent = '';
    var f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.title = 'Página entregada';
    f.srcdoc = e.data.html;
    document.body.appendChild(f);
  });
  if (window.parent !== window) window.parent.postMessage({ listo: true }, location.origin);
})();
