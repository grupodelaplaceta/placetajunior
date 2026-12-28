/* ═══════════════════════════════════════════════════════════════════
   PLACETA JUNIOR — Música ambiental (web)
   · Menú: canción de DÍA o NOCHE según la hora (7:00–21:00 día).
   · Actividades: canción según la asignatura (Coding, Animales, Mundo,
     Logicamente, Clasico).
   · Todas las canciones subidas UN SEMITONO (playbackRate = 2^(1/12)).
   · Cambios de música suaves.
   · La canción se reproduce según llega (<audio>), sin descargarla y
     descodificarla entera en cada página: al cambiar de página sigue
     por donde iba.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  // Un solo reproductor por ventana: si el archivo se carga dos veces, la segunda no crea otro
  if (window.PJMusic) return;
  // Code y Centros abiertos dentro de la web principal usan su reproductor: la canción no se corta
  try { if (window.frameElement && window.frameElement.id === 'pj-marco' && window.parent.PJMusic) { window.PJMusic = window.parent.PJMusic; return; } } catch (e) { /* otra procedencia */ }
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

  const VOLUMEN = 0.45, BAJO = 0.1, PUNTO = 'pj-musica-punto';
  let audio = null;       // el único reproductor de la página
  let claveActual = null; // qué canción suena
  let atenuada = false;
  let entrada = 500; // fundido de entrada; al venir de otra página, casi inmediato
  let fundido = null;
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

  function reproductor() {
    if (!audio) {
      audio = new Audio();
      audio.loop = true;
      audio.preload = 'auto';
    }
    return audio;
  }

  function subir(hasta, ms) {
    clearInterval(fundido);
    const a = audio; if (!a) return;
    const desde = a.volume, pasos = Math.max(1, Math.round(ms / 50));
    let i = 0;
    fundido = setInterval(() => {
      i += 1;
      a.volume = Math.min(1, Math.max(0, desde + (hasta - desde) * (i / pasos)));
      if (i >= pasos) clearInterval(fundido);
    }, 50);
  }

  /** Si el navegador aún no deja sonar, se vuelve a intentar con el primer toque. */
  function tocar() {
    if (!audio || !claveActual || !sonidoActivado || musicaQuitada() || document.visibilityState === 'hidden') return;
    // Una sola música en toda la pestaña: si otra ventana (portada o iframe del juego) ya suena, se calla
    try {
      const top = window.top;
      if (top.__pjMusica && top.__pjMusica !== window && !top.__pjMusica.closed && top.__pjMusica.PJMusic) top.__pjMusica.PJMusic.detener();
      top.__pjMusica = window;
    } catch (e) { /* otra procedencia */ }
    const p = audio.play();
    if (p && p.then) p.then(() => { subir(atenuada ? BAJO : VOLUMEN, entrada); entrada = 500; }).catch(() => { /* falta un toque */ });
  }

  function cambiar(url, clave, desde) {
    if (clave === claveActual) { if (audio && audio.paused) tocar(); return; }
    claveActual = clave;
    if (!sonidoActivado || musicaQuitada()) return;
    const a = reproductor();
    a.pause();
    a.volume = 0;
    a.src = url;
    if (desde > 0) entrada = 100;
    // Sin conservar el tono, el ritmo sube también el semitono
    a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = false;
    a.defaultPlaybackRate = a.playbackRate = ritmo(url);
    if (desde > 0) a.addEventListener('loadedmetadata', () => { if (a.duration) a.currentTime = desde % a.duration; }, { once: true });
    tocar();
  }

  /** Música del menú según la hora (día/noche). */
  function menu() {
    const clave = esDeDia() ? 'dia' : 'noche';
    cambiar(CANCIONES[clave], clave, puntoGuardado(clave));
  }

  /** Música de una actividad según su categoría. */
  function actividad(cat) {
    const url = cancionParaCategoria(cat);
    cambiar(url, url, puntoGuardado(url));
  }

  function setSonido(on) {
    sonidoActivado = !!on && !musicaQuitada();
    if (!sonidoActivado) detener();
    else if (claveActual === null) menu();
  }

  // Baja la música (por ejemplo en el laboratorio musical, para oír bien las notas)
  function atenuar(si) {
    atenuada = !!si;
    if (audio && !audio.paused) subir(atenuada ? BAJO : VOLUMEN, 600);
  }

  function detener() {
    guardarPunto();
    clearInterval(fundido);
    if (audio) audio.pause();
    claveActual = null;
    try { if (window.top.__pjMusica === window) window.top.__pjMusica = null; } catch (e) { /* ok */ }
  }

  // Por dónde va cada canción, para seguir ahí en la página siguiente
  function guardarPunto() {
    try {
      if (claveActual && audio && audio.currentTime > 0) sessionStorage.setItem(PUNTO, JSON.stringify({ k: claveActual, s: audio.currentTime, t: Date.now() }));
    } catch (e) { /* sin almacenamiento */ }
  }
  function leerPunto() {
    try { const p = JSON.parse(sessionStorage.getItem(PUNTO) || 'null'); return p && Date.now() - p.t < 60000 ? p : null; } catch (e) { return null; }
  }
  function puntoGuardado(clave) { const p = leerPunto(); return p && p.k === clave ? p.s || 0 : 0; }
  setInterval(() => { if (audio && !audio.paused) guardarPunto(); }, 500);

  // Los navegadores pueden exigir un toque antes de dejar sonar
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) =>
    window.addEventListener(ev, () => {
      if (!sonidoActivado) return;
      if (claveActual === null) menu(); else if (audio && audio.paused) tocar();
    }, { passive: true })
  );

  // Nunca mantener audio reproduciéndose fuera de la web visible; al volver, sigue
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { guardarPunto(); if (audio) audio.pause(); } else tocar();
  });
  window.addEventListener('pagehide', () => { guardarPunto(); if (audio) audio.pause(); });
  window.addEventListener('pageshow', tocar);
  // Si viene de otra página con música, sigue sin esperar a un toque
  if (leerPunto()) setTimeout(() => { if (sonidoActivado && !musicaQuitada() && !claveActual) menu(); }, 0);

  window.addEventListener('storage', (e) => { if ((e.key === 'pj-musica' || e.key === 'junior_acc_web') && musicaQuitada()) { sonidoActivado = false; detener(); } });

  window.PJMusic = {
    quitada: musicaQuitada,
    menu, actividad, detener, setSonido, esDeDia, atenuar,
    cancionParaCategoria,
    estado: () => ({ clave: claveActual, segundo: audio ? audio.currentTime : 0, sonando: !!audio && !audio.paused })
  };
})();
