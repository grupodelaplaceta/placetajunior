/* ═══════════════════════════════════════════════════════════════════
   PLACETA JUNIOR — Avisos internos (sin popups nativos del navegador)
   juniorAviso(mensaje, tipo)        → toast en la página
   juniorConfirmar(mensaje, onSi)    → diálogo de confirmación interno
   Accesible: aria-live, role=dialog, foco y teclado gestionados.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  if (window.juniorAviso) return;

  var css = '' +
    '.pj-toasts{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:9999;display:flex;flex-direction:column;gap:10px;width:min(92vw,430px);pointer-events:none}' +
    '.pj-toast{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;background:#fff;color:#111827;box-shadow:0 10px 30px rgba(0,0,0,.18);border:2px solid #eceef3;animation:pjToastIn .25s ease;pointer-events:auto;font-family:"Plus Jakarta Sans",sans-serif;font-weight:600;font-size:14px}' +
    '.pj-toast.out{animation:pjToastOut .25s ease forwards}' +
    '.pj-toast-ico{font-size:20px;flex:0 0 auto}' +
    '.pj-toast-ok .pj-toast-ico{color:#336E45}' +
    '.pj-toast-error .pj-toast-ico{color:#FF3333}' +
    '.pj-toast-info .pj-toast-ico{color:#3A00E1}' +
    '.pj-toast-txt{flex:1}' +
    '.pj-toast-x{border:none;background:transparent;cursor:pointer;color:#9CA3AF;display:flex;align-items:center;padding:2px}' +
    '.pj-toast-x .material-symbols-rounded{font-size:18px}' +
    '@keyframes pjToastIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}' +
    '@keyframes pjToastOut{to{opacity:0;transform:translateY(12px)}}' +
    '.pj-confirm{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(29,23,68,.55);animation:pjFade .2s ease}' +
    '.pj-confirm-card{position:relative;width:min(92vw,400px);background:#fff;border-radius:28px;padding:34px 24px 22px;text-align:center;box-shadow:0 26px 60px rgba(29,23,68,.35);animation:pjPop .28s cubic-bezier(.2,.9,.3,1.25);overflow:hidden}' +
    '.pj-confirm-card:before{content:"";position:absolute;left:0;right:0;top:0;height:8px;background:linear-gradient(90deg,#FF4B4B 0 20%,#FF8A00 20% 40%,#FFD21F 40% 60%,#2FCB3B 60% 80%,#2E8BFF 80%)}' +
    '.pj-confirm-ico{width:72px;height:72px;border-radius:24px;background:#5B14C8;color:#fff;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;transform:rotate(-4deg);box-shadow:0 6px 0 #3E0C8C}' +
    '.pj-confirm-ico .material-symbols-rounded{font-size:38px}.pj-confirm-ico svg{width:38px;height:38px}' +
    '.pj-confirm-tit{font-family:"Plus Jakarta Sans","Fredoka",sans-serif;font-weight:800;font-size:22px;color:#1D1744;margin:0 0 6px;text-transform:none;letter-spacing:0}' +
    '.pj-confirm-msg{font-family:"Plus Jakarta Sans","Fredoka",sans-serif;font-weight:500;font-size:16px;color:#4A4270;margin:0 0 22px;line-height:1.45}' +
    '.pj-confirm-actions{display:flex;gap:10px;flex-direction:column}' +
    '.pj-confirm-actions button{width:100%;padding:14px;border-radius:16px;font-family:"Plus Jakarta Sans",sans-serif;font-weight:800;font-size:16px;cursor:pointer;border:none;transition:transform .1s}' +
    '.pj-confirm-actions button:active{transform:translateY(3px)}' +
    '.pj-confirm-no{background:#5B14C8;color:#fff;box-shadow:0 5px 0 #3E0C8C}' +
    '.pj-confirm-yes{background:#F1EEF8;color:#1D1744;box-shadow:0 5px 0 #D8D1EC}' +
    '.pj-confirm.peligro .pj-confirm-yes{background:#FF4B4B;color:#fff;box-shadow:0 5px 0 #C62828}' +
    '@keyframes pjFade{from{opacity:0}}@keyframes pjPop{from{opacity:0;transform:scale(.85) translateY(10px)}}' +
    '.pj-confirm-yes:focus-visible,.pj-confirm-no:focus-visible,.pj-toast-x:focus-visible{outline:3px solid #FFD21F;outline-offset:2px}';

  // Idioma de la web (es, ca, en, eu)
  function idioma() { try { return JSON.parse(localStorage.getItem('junior_acc_web') || '{}').idioma || 'es'; } catch (e) { return 'es'; } }
  var BOTONES = { es: ['Cancelar', 'Aceptar', 'Confirmación'], ca: ['Cancel·la', 'Accepta', 'Confirmació'], en: ['Cancel', 'OK', 'Confirmation'], eu: ['Utzi', 'Ados', 'Berrespena'] };

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var toastCont = null;
  function getToasts() {
    if (!toastCont) {
      toastCont = document.createElement('div');
      toastCont.className = 'pj-toasts';
      toastCont.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastCont);
    }
    return toastCont;
  }

  window.juniorAviso = function (msg, tipo) {
    var t = getToasts();
    var el = document.createElement('div');
    el.className = 'pj-toast pj-toast-' + (tipo || 'info');
    var icono = tipo === 'ok' ? 'check_circle' : (tipo === 'error' ? 'error' : 'info');
    el.innerHTML = '<span class="material-symbols-rounded pj-toast-ico">' + icono + '</span><span class="pj-toast-txt"></span><button type="button" class="pj-toast-x" aria-label="Cerrar aviso"><span class="material-symbols-rounded">close</span></button>';
    el.querySelector('.pj-toast-txt').textContent = String(msg || '');
    var cerrar = function () {
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 250);
    };
    el.querySelector('.pj-toast-x').addEventListener('click', cerrar);
    t.appendChild(el);
    if (window.pjSonido) pjSonido.pop();
    setTimeout(cerrar, 4200);
  };

  var confirmEl = null;
  function onKey(e) {
    if (!confirmEl) { document.removeEventListener('keydown', onKey); return; }
    if (e.key === 'Escape') { e.preventDefault(); cerrarConfirmar(); }
    else if (e.key === 'Enter' && document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('pj-confirm-yes')) {
      e.preventDefault(); cerrarConfirmar(true);
    }
  }
  function cerrarConfirmar(si) {
    if (!confirmEl) return;
    var cb = confirmEl.__onSi;
    var el = confirmEl;
    confirmEl = null;
    el.remove();
    if (si && cb) cb();
  }

  // op (opcional): { titulo, si, no, icono, peligro }
  window.juniorConfirmar = function (msg, onSi, op) {
    op = op || {};
    var B = BOTONES[idioma()] || BOTONES.es;
    if (confirmEl) cerrarConfirmar();
    confirmEl = document.createElement('div');
    confirmEl.className = 'pj-confirm';
    confirmEl.setAttribute('role', 'dialog');
    confirmEl.setAttribute('aria-modal', 'true');
    confirmEl.setAttribute('aria-label', op.titulo || B[2]);
    if (op.peligro) confirmEl.classList.add('peligro');
    confirmEl.__onSi = onSi;
    confirmEl.innerHTML =
      '<div class="pj-confirm-card">' +
      '<div class="pj-confirm-ico"><span class="material-symbols-rounded"></span></div>' +
      '<h2 class="pj-confirm-tit"></h2><p class="pj-confirm-msg"></p>' +
      '<div class="pj-confirm-actions">' +
      '<button type="button" class="pj-confirm-no"></button>' +
      '<button type="button" class="pj-confirm-yes"></button>' +
      '</div></div>';
    var ico = confirmEl.querySelector('.pj-confirm-ico');
    if (window.PJIco && PJIco.tiene(op.icono || 'help')) ico.innerHTML = PJIco.svg(op.icono || 'help');
    else ico.querySelector('span').textContent = op.icono || 'help';
    var tit = confirmEl.querySelector('.pj-confirm-tit'); if (op.titulo) tit.textContent = op.titulo; else tit.remove();
    confirmEl.querySelector('.pj-confirm-msg').textContent = String(msg || '');
    confirmEl.querySelector('.pj-confirm-no').textContent = op.no || B[0];
    confirmEl.querySelector('.pj-confirm-yes').textContent = op.si || B[1];
    confirmEl.querySelector('.pj-confirm-yes').addEventListener('click', function () { cerrarConfirmar(true); });
    confirmEl.querySelector('.pj-confirm-no').addEventListener('click', function () { cerrarConfirmar(); });
    confirmEl.addEventListener('click', function (e) { if (e.target === confirmEl) cerrarConfirmar(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(confirmEl);
    if (window.pjSonido) pjSonido.clic();
    // El foco va a la opción segura (seguir jugando / cancelar)
    var no = confirmEl.querySelector('.pj-confirm-no');
    if (no) no.focus();
  };
})();
