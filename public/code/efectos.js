/* Placeta Junior Code · efectos: chispas, confeti y sonidos cortos.
 * Respeta «reducir movimiento» y el botón de silencio. Sin estilos en línea (solo CSSOM). */
(function () {
  'use strict';
  var COLORES = ['#FF4B4B', '#FF8A00', '#FFD21F', '#2FCB3B', '#2E8BFF', '#7A2BE6', '#E0388A'];
  var KEY = 'pj-code-sonido', ctx = null;
  function quieto() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function activo() {
    try {
      if (localStorage.getItem(KEY) === '0') return false;
      return JSON.parse(localStorage.getItem('junior_acc_web') || '{}').sonido !== false;
    } catch (e) { return true; }
  }
  function silenciar(s) {
    try {
      localStorage.setItem(KEY, s ? '0' : '1');
      if (!s) { var a = JSON.parse(localStorage.getItem('junior_acc_web') || 'null'); if (a && a.sonido === false) { a.sonido = true; localStorage.setItem('junior_acc_web', JSON.stringify(a)); } }
    } catch (e) { /* sin almacenamiento */ }
  }
  var NOTAS = {
    poner: [[520, 0.05], [780, 0.07]], tab: [[700, 0.035]], abrir: [[560, 0.04], [740, 0.04]], quitar: [[360, 0.06], [220, 0.08]], mover: [[480, 0.05]],
    logro: [[659, 0.08], [880, 0.08], [1175, 0.16]], paso: [[600, 0.05]], error: [[220, 0.12], [165, 0.18]],
    victoria: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3]]
  };
  function sonar(tipo) {
    if (!activo()) return;
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ctx = ctx || new A(); if (ctx.state === 'suspended') ctx.resume();
      var t = ctx.currentTime;
      (NOTAS[tipo] || NOTAS.paso).forEach(function (n) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + n[1]);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + n[1]); t += n[1] * 0.85;
      });
    } catch (e) { /* sin audio */ }
  }
  /* Chispas que salen de un elemento o de un punto {x, y} de la ventana */
  function chispas(origen, opciones) {
    if (quieto() || !origen) return;
    var o = opciones || {}, x = origen.x, y = origen.y;
    if (origen.getBoundingClientRect) { var r = origen.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    var capa = document.createElement('canvas'), W = window.innerWidth, H = window.innerHeight;
    capa.className = 'pj-chispas'; capa.width = W; capa.height = H; capa.setAttribute('aria-hidden', 'true');
    Object.assign(capa.style, { position: 'fixed', left: '0', top: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '9999' });
    /* dentro de un <dialog> abierto si lo hay: así se ve por encima de él */
    (document.querySelector('dialog[open]') || document.body).appendChild(capa);
    var g = capa.getContext('2d'), n = o.cantidad || 22, fuerza = o.fuerza || 6, partes = [];
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = fuerza * (0.35 + Math.random() * 0.65);
      partes.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - fuerza * 0.5, s: 4 + Math.random() * 6, c: o.color || COLORES[i % COLORES.length], g: Math.random() * 6 });
    }
    var inicio = performance.now(), dura = o.dura || 900;
    (function marco(t) {
      var p = Math.max(0, (t - inicio) / dura);
      if (p >= 1) { capa.remove(); return; }
      g.clearRect(0, 0, W, H); g.globalAlpha = 1 - p * p;
      partes.forEach(function (q) {
        q.vy += 0.22; q.x += q.vx; q.y += q.vy; q.g += 0.2;
        g.save(); g.translate(q.x, q.y); g.rotate(q.g); g.fillStyle = q.c; g.fillRect(-q.s / 2, -q.s / 3, q.s, q.s * 0.66); g.restore();
      });
      requestAnimationFrame(marco);
    })(inicio);
  }
  function fiesta() {
    var W = window.innerWidth, H = window.innerHeight;
    [0.2, 0.5, 0.8].forEach(function (f, i) { setTimeout(function () { chispas({ x: W * f, y: H * 0.45 }, { cantidad: 60, fuerza: 11, dura: 1800 }); }, i * 180); });
    sonar('victoria');
  }
  window.PJEfectos = { sonar: sonar, chispas: chispas, fiesta: fiesta, activo: activo, silenciar: silenciar, quieto: quieto };
})();
