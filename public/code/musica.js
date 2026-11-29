/* Música en los retos de Code, con botón para quitarla. Respeta «Sonidos» de accesibilidad. */
(function () {
  'use strict';
  var M = window.PJMusic; if (!M) return;
  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sonidos() { try { return (JSON.parse(leer('junior_acc_web') || '{}') || {}).sonido !== false; } catch (e) { return true; } }
  var activa = ['no', '0'].indexOf(leer('pj-musica')) < 0;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'pj-musica'; if (window.PJIco) b.appendChild(PJIco.el('musica')); else b.textContent = '♫';
  b.setAttribute('aria-label', 'Música');
  function sonar() { M.setSonido(activa && sonidos()); if (activa && sonidos()) M.actividad('code'); }
  b.setAttribute('aria-pressed', String(activa));
  b.addEventListener('click', function () {
    activa = !activa; b.setAttribute('aria-pressed', String(activa));
    try { localStorage.setItem('pj-musica', activa ? 'si' : 'no'); } catch (e) { /* sin almacenamiento */ }
    sonar();
  });
  var colocar = function () { var host = document.querySelector('.pjs-der'); if (host && b.parentElement !== host) host.insertBefore(b, host.firstChild); else if (!host && !b.isConnected) document.body.appendChild(b); };
  colocar(); document.addEventListener('DOMContentLoaded', colocar);
  if (!activa) M.setSonido(false);
  // El navegador solo deja sonar después del primer toque
  ['pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function (e) { if (e.target !== b) sonar(); }, { once: true }); });
})();
