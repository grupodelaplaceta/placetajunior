// Une el juego con la app: la voz la pone Android (su navegador interno no tiene), y la app recibe el marcador.
(function () {
  const app = window.Puente || { puntos() {}, salir() {}, decir() {}, callar() {}, listo() {} };
  window.SpeechSynthesisUtterance = function (texto) { this.text = texto; this.lang = ''; };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { speaking: false, speak: (u) => app.decir(String(u.text || ''), String(u.lang || '')), cancel: () => app.callar(), getVoices: () => [], addEventListener() {}, resume() {} }
  });
  window.pjArrancar = function () {
    const p = new URLSearchParams(location.hash.slice(1));
    const marcador = document.getElementById('n');
    new MutationObserver(() => app.puntos(Number(marcador.textContent) || 0)).observe(marcador, { childList: true, characterData: true, subtree: true });
    window.PJG.setLang(['es', 'ca', 'en'].includes(p.get('l')) ? p.get('l') : 'es');
    window.PJG.setMute(p.get('mudo') === '1');
    window.PJG.onBack(() => app.salir());
    const juego = window.PJG.list.find((j) => j.n === p.get('j'));
    const abrir = () => {
      if (!window.innerHeight || !window.innerWidth) return requestAnimationFrame(abrir);
      if (juego) window.PJG.open(juego.i);
      app.listo(Boolean(juego));
    };
    abrir();
  };
})();
