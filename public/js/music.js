/* ═══════════════════════════════════════════════════════════════════
   PLACETA JUNIOR — Música ambiental (web)
   · Menú: canción de DÍA o NOCHE según la hora (7:00–21:00 día).
   · Actividades: canción según la asignatura (Coding, Animales, Mundo,
     Logicamente, Clasico).
   · Todas las canciones subidas UN SEMITONO (playbackRate = 2^(1/12)).
   · Cambios de música suaves (crossfade de ganancia).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  // Un solo reproductor por ventana: si el archivo se carga dos veces, la segunda no crea otro
  if (window.PJMusic) return;
  const SEMITONO = Math.pow(2, 1 / 12); // ≈1.0595 → +1 semitono

  const CANCIONES = {
    dia: '/sounds/Charcos.mp3',      // Puddles and Play
    noche: '/sounds/Luna.mp3',       // Moonlit Windowpane
    coding: '/sounds/Coding.mp3',
    animales: '/sounds/Animales.mp3',
    mundo: '/sounds/Mundo.mp3',
    logicamente: '/sounds/Sol.mp3',  // Solving for Sunshine
    lectura: '/sounds/Capitulo.mp3', // The Curious Chapter
    arte: '/sounds/Manos.mp3'        // Steady Hands
  };
  // Las canciones antiguas suenan un semitono más alto; las nuevas, tal cual
  const ANTIGUAS = ['/sounds/Coding.mp3', '/sounds/Animales.mp3', '/sounds/Mundo.mp3'];
  const ritmo = (url) => (ANTIGUAS.indexOf(url) >= 0 ? SEMITONO : 1);

  const cache = {};       // url -> AudioBuffer
  let ctx = null;
  let fuente = null;      // AudioBufferSourceNode actual
  let ganancia = null;    // GainNode actual
  let claveActual = null; // qué canción suena
  let contextoActivo = false;
  // Silencio común a toda la web: botón de música (Code y actividades) y «Sonidos» de accesibilidad
  function musicaQuitada() {
    try {
      const m = localStorage.getItem('pj-musica');
      if (m === 'no' || m === '0') return true;
      const acc = JSON.parse(localStorage.getItem('junior_acc_web') || '{}') || {};
      return acc.sonido === false;
    } catch (e) { return false; }
  }
  let sonidoActivado = !musicaQuitada();

  function esDeDia() {
    const h = new Date().getHours();
    return h >= 7 && h < 21;
  }

  /** Mapea la categoría de una actividad a su canción. */
  function cancionParaCategoria(cat) {
    const c = String(cat || '').toLowerCase();
    if (c.includes('code') || c.includes('progra') || c.includes('inform')) return CANCIONES.coding;
    if (c.includes('natur') || c.includes('cien') || c.includes('bio') || c.includes('animal')) return CANCIONES.animales;
    if (c.includes('geo') || c.includes('hist') || c.includes('social') || c.includes('mundo')) return CANCIONES.mundo;
    if (c.includes('mate') || c.includes('lóg') || c.includes('log') || c.includes('razon')) return CANCIONES.logicamente;
    if (c.includes('lengua') || c.includes('lect') || c.includes('ingl') || c.includes('idioma') || c.includes('catal')) return CANCIONES.lectura;
    if (c.includes('músic') || c.includes('music') || c.includes('plást') || c.includes('plast') || c.includes('arte')) return CANCIONES.arte;
    // Resto: alterna entre varias canciones para que no suene siempre la misma
    const varias = [CANCIONES.arte, CANCIONES.lectura, CANCIONES.mundo, CANCIONES.animales, CANCIONES.dia];
    return varias[[...c].reduce((a, ch) => a + ch.charCodeAt(0), new Date().getDate()) % varias.length];
  }

  const enCurso = {};
  async function cargarBuffer(url) {
    if (cache[url]) return cache[url];
    if (enCurso[url]) return enCurso[url];
    enCurso[url] = cargarBuffer2(url).finally(() => { delete enCurso[url]; });
    return enCurso[url];
  }
  async function cargarBuffer2(url) {
    const res = await fetch(url);
    const arr = await res.arrayBuffer();
    const buf = await ctx.decodeAudioData(arr);
    cache[url] = buf;
    return buf;
  }

  /** Arranca el AudioContext en la primera interacción del usuario. */
  function asegurarCtx() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  /** Cambia la canción con crossfade suave (2s). */
  let deseada = null;     // última canción pedida: evita que dos cargas se solapen
  // Continuidad entre páginas: se guarda qué suena y por dónde va al salir
  let inicioReloj = 0, desdeSeg = 0;
  function guardarPunto() {
    try {
      if (!claveActual || !fuente || !ctx) return;
      const dur = fuente.buffer ? fuente.buffer.duration : 0;
      const seg = dur ? (desdeSeg + (ctx.currentTime - inicioReloj) * fuente.playbackRate.value) % dur : 0;
      sessionStorage.setItem('pj-musica-punto', JSON.stringify({ k: claveActual, s: seg, t: Date.now() }));
    } catch (e) { /* sin almacenamiento */ }
  }
  function puntoGuardado(clave) {
    try { const p = JSON.parse(sessionStorage.getItem('pj-musica-punto') || 'null'); if (p && p.k === clave && Date.now() - p.t < 20000) return p.s || 0; } catch (e) { /* ok */ }
    return 0;
  }
  // Todas las fuentes que suenan en esta ventana: así nunca quedan dos a la vez
  const vivas = new Set();
  function callarTodas(seg) {
    const c = ctx;
    vivas.forEach((v) => {
      try {
        if (c && seg) { v.g.gain.cancelScheduledValues(c.currentTime); v.g.gain.setValueAtTime(v.g.gain.value, c.currentTime); v.g.gain.linearRampToValueAtTime(0, c.currentTime + seg); v.f.stop(c.currentTime + seg + 0.02); }
        else v.f.stop();
      } catch (e) { /* ya parada */ }
      vivas.delete(v);
    });
  }
  let pendiente = null;   // canción pedida antes del primer toque: no se descarga hasta poder sonar
  async function cambiar(url, clave) {
    deseada = clave;
    if (clave === claveActual) return;
    if (!contextoActivo) { pendiente = [url, clave]; return; }
    pendiente = null;
    const c = asegurarCtx();
    if (!c || !sonidoActivado || musicaQuitada()) return;
    try {
      const buf = await cargarBuffer(url);
      if (clave === claveActual || deseada !== clave || !sonidoActivado) return; // ya cambió o se silenció mientras se cargaba

      // Una sola música en toda la pestaña: si otra ventana (portada o iframe del juego) ya suena, se calla
      try {
        const top = window.top;
        if (top.__pjMusica && top.__pjMusica !== window && !top.__pjMusica.closed && top.__pjMusica.PJMusic) top.__pjMusica.PJMusic.detener();
        top.__pjMusica = window;
      } catch (e) { /* otra procedencia */ }
      const nuevoGain = c.createGain();
      nuevoGain.gain.value = 0;
      nuevoGain.connect(c.destination);

      const nuevo = c.createBufferSource();
      nuevo.buffer = buf;
      nuevo.loop = true;
      nuevo.playbackRate.value = ritmo(url);
      nuevo.connect(nuevoGain);
      desdeSeg = puntoGuardado(clave);
      nuevo.start(0, desdeSeg % buf.duration); inicioReloj = c.currentTime;

      // Cambio sin solapes: TODO lo que sonaba se apaga en 0,3 s y la nueva entra después
      callarTodas(0.3);
      nuevoGain.gain.cancelScheduledValues(c.currentTime);
      nuevoGain.gain.setValueAtTime(0, c.currentTime + 0.3);
      nuevoGain.gain.linearRampToValueAtTime(atenuada ? 0.1 : 0.45, c.currentTime + 1.1);
      vivas.add({ f: nuevo, g: nuevoGain });

      ganancia = nuevoGain;
      fuente = nuevo;
      claveActual = clave;
    } catch (e) {
      // sin música si falla la carga
    }
  }

  /** Música del menú según la hora (día/noche). */
  function menu() {
    const clave = esDeDia() ? 'dia' : 'noche';
    cambiar(CANCIONES[clave], clave);
  }

  /** Música de una actividad según su categoría. */
  function actividad(cat) {
    const clave = cancionParaCategoria(cat);
    cambiar(clave, clave);
  }

  function setSonido(on) {
    sonidoActivado = !!on && !musicaQuitada();
    if (!on) detener();
    else if (claveActual === null) menu();
  }

  // Baja la música (por ejemplo en el laboratorio musical, para oír bien las notas)
  let atenuada = false;
  function atenuar(si) {
    atenuada = !!si;
    try { if (ganancia && ctx) { ganancia.gain.cancelScheduledValues(ctx.currentTime); ganancia.gain.setValueAtTime(ganancia.gain.value, ctx.currentTime); ganancia.gain.linearRampToValueAtTime(atenuada ? 0.1 : 0.45, ctx.currentTime + 0.6); } } catch (e) { /* ok */ }
  }

  function detener() {
    try { if (fuente) fuente.stop(); } catch (e) { /* ok */ }
    callarTodas(0);
    try { if (window.top.__pjMusica === window) window.top.__pjMusica = null; } catch (e) { /* ok */ }
    fuente = null; ganancia = null; claveActual = null; deseada = null;
  }

  // Activa el audio con la primera interacción (política de autoplay).
  function primeraInteraccion() {
    if (contextoActivo) return;
    contextoActivo = true;
    if (!sonidoActivado) return;
    if (pendiente) cambiar(pendiente[0], pendiente[1]); else menu();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) =>
    window.addEventListener(ev, primeraInteraccion, { once: false, passive: true })
  );

  // Nunca mantener audio reproduciéndose fuera de la web visible.
  // Al volver a la pestaña sigue la misma canción (si no se ha quitado la música)
  let alVolver = null;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') { if (claveActual) { guardarPunto(); alVolver = [claveActual === 'dia' || claveActual === 'noche' ? CANCIONES[claveActual] : claveActual, claveActual]; } detener(); }
    else if (alVolver && sonidoActivado && !musicaQuitada()) { const v = alVolver; alVolver = null; claveActual = null; cambiar(v[0], v[1]); }
    else alVolver = null;
  });
  window.addEventListener('pagehide', () => { guardarPunto(); detener(); });
  // Si viene de otra página con música, se intenta seguir sin esperar a un toque
  try { const p = JSON.parse(sessionStorage.getItem('pj-musica-punto') || 'null'); if (p && Date.now() - p.t < 20000) setTimeout(() => { if (sonidoActivado && !musicaQuitada() && !claveActual) { contextoActivo = true; menu(); } }, 50); } catch (e) { /* ok */ }

  window.addEventListener('storage', (e) => { if ((e.key === 'pj-musica' || e.key === 'junior_acc_web') && musicaQuitada()) { sonidoActivado = false; detener(); } });

  window.PJMusic = {
    quitada: musicaQuitada,
    menu, actividad, detener, setSonido, esDeDia, atenuar,
    cancionParaCategoria
  };
})();
