/* Placeta Junior · Aviso de hora de dormir.
   Entre las 22:00 y las 7:00 (hora del dispositivo) muestra un aviso amable con «Continuar igualmente».
   Se muestra una vez por sesión del navegador. No registra nada ni envía datos. */
(function () {
  'use strict';
  var h = new Date().getHours();
  if (!(h >= 22 || h < 7)) return;
  try { if (sessionStorage.getItem('pj-horario-visto')) return; } catch (e) { return; }
  var idioma = 'es';
  try {
    var p = JSON.parse(localStorage.getItem('pj2') || '{}') || {};
    var a = (JSON.parse(localStorage.getItem('junior_acc_web') || '{}') || {}).idioma;
    idioma = p.l || a || 'es';
  } catch (e) {}
  var T = {
    es: ['Es hora de descansar', 'Ya es de noche. Mañana podrás seguir jugando. Si quieres, puedes continuar igualmente.', 'Continuar igualmente'],
    val: ['És hora de descansar', 'Ja és de nit. Demà podràs seguir jugant. Si vols, pots continuar igualment.', 'Continuar igualment'],
    ca: ['És hora de descansar', 'Ja és de nit. Demà podràs seguir jugant. Si vols, pots continuar igualment.', 'Continuar igualment'],
    eu: ['Atseden hartzeko ordua da', 'Gau da jada. Bihar jarraitu ahal izango duzu jolasten. Nahi baduzu, jarraitu dezakezu.', 'Jarraitu hala ere'],
    en: ['Time to rest', "It's already night. You can keep playing tomorrow. If you like, you can carry on anyway.", 'Carry on anyway']
  };
  var t = T[idioma === 'ca' || idioma === 'val' ? 'ca' : (T[idioma] ? idioma : 'es')];
  var d = document.createElement('div');
  d.id = 'pj-horario';
  d.setAttribute('role', 'alertdialog');
  d.setAttribute('aria-modal', 'true');
  d.setAttribute('aria-labelledby', 'pj-horario-t');
  d.setAttribute('aria-describedby', 'pj-horario-p');
  d.innerHTML = '<div class="pj-h-caja"><div class="pj-h-luna" aria-hidden="true">🌙</div><h2 id="pj-horario-t"></h2><p id="pj-horario-p"></p><button type="button" class="pj-h-btn"></button></div>';
  d.querySelector('h2').textContent = t[0];
  d.querySelector('p').textContent = t[1];
  d.querySelector('button').textContent = t[2];
  var st = document.createElement('style');
  st.textContent = '#pj-horario{position:fixed;inset:0;z-index:100000;background:rgba(20,10,50,.78);display:grid;place-items:center;padding:20px;font-family:Fredoka,Plus Jakarta Sans,PJLetra,system-ui,sans-serif}' +
    '#pj-horario .pj-h-caja{max-width:360px;width:100%;background:#1D1744;color:#fff;border-radius:28px;padding:26px 22px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.4);animation:pj-h-in .3s ease both}' +
    '#pj-horario .pj-h-luna{font-size:48px;line-height:1}' +
    '#pj-horario h2{font:400 26px/1.15 "Fredoka One",Fredoka,PJLetra,system-ui,sans-serif;margin:10px 0 8px;color:#FFD21F}' +
    '#pj-horario p{margin:0 0 18px;font-size:17px;line-height:1.45;color:#EDE6FF}' +
    '#pj-horario .pj-h-btn{min-height:52px;padding:10px 22px;border:0;border-radius:999px;background:#FF8A00;color:#1D1744;font:400 17px "Fredoka One",Fredoka,PJLetra,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 0 #C46500}' +
    '#pj-horario .pj-h-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}' +
    '@keyframes pj-h-in{from{transform:translateY(12px);opacity:0}to{transform:none;opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){#pj-horario .pj-h-caja{animation:none}}';
  function cerrar() {
    try { sessionStorage.setItem('pj-horario-visto', '1'); } catch (e) {}
    d.remove(); st.remove();
  }
  d.querySelector('button').addEventListener('click', cerrar);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
  // Si hay otro diálogo abierto (p. ej. la bienvenida de primera visita), esperamos a que se cierre.
  function montar() { document.head.appendChild(st); document.body.appendChild(d); d.querySelector('button').focus(); }
  function hayDialogo() { return !!document.querySelector('dialog[open]'); }
  function esperar(n) {
    if (!hayDialogo()) return montar();
    if (n > 240) return;
    setTimeout(function () { esperar(n + 1); }, 500);
  }
  function arrancar() { esperar(0); }
  if (document.body) arrancar(); else document.addEventListener('DOMContentLoaded', arrancar);
})();
