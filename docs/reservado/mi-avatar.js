/* Página «Mi avatar»: el alumnado lo personaliza y se guarda solo en el navegador (sin cuentas). */
(function () {
  'use strict';
  var guardado = null;
  try { guardado = localStorage.getItem('pj-avatar'); } catch (e) { /* sin almacenamiento */ }
  var caja = document.getElementById('editor-avatar');
  if (!window.PJAvatar || !caja) return;
  PJAvatar.editor(caja, PJAvatar.valido(guardado) ? guardado : PJAvatar.DEFECTO, function (v) {
    try { localStorage.setItem('pj-avatar', v); } catch (e) { /* sin almacenamiento */ }
    if (window.pjSonido && pjSonido.pop) pjSonido.pop();
  });
  var volver = document.referrer && new URL(document.referrer).origin === location.origin ? document.referrer : '/';
  document.getElementById('ma-listo').setAttribute('href', volver);
})();
