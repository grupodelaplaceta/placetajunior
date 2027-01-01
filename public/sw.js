/* ═══════════════════════════════════════════════════════════════════
   PLACETA JUNIOR — Service Worker (modo offline, como la app)
   Cachea únicamente recursos estáticos pesados (JS, CSS, fuentes, imágenes
   y sonidos). Las páginas HTML, la configuración y la API siempre se piden
   a red para que los despliegues se vean inmediatamente.
   ═══════════════════════════════════════════════════════════════════ */
// Versionar la caché fuerza la actualización del reproductor y estilos en
// dispositivos que ya visitaron la web.
const CACHE = 'placetajunior-assets-v81';

const ASSETS = [
  '/js/lengua-datos.js',
  '/js/pj-dibujos.js',
  '/js/actividades/lengua.js',
  '/js/actividades/logica.js',
  '/js/pj-biblioteca.js',
  '/js/pj-demos.js',
  '/js/pj-demos-botxifra.js',
  '/js/pj-junior.js',
  '/img/PJ-LOGO-COLOR.webp',
  '/css/pj.css',
  '/css/pj-biblioteca.css',
  '/css/styles.css',
  '/css/pj-system.css',
  '/css/pj-tactil.css',
  '/css/player-compacto.css',
  '/css/jugar.bundle.css',
  '/js/pj-rapido.js',
  '/css/pj-inicio.css',
  '/js/pj-horario.js',
  '/css/404.css',
  '/js/404.js',
  '/js/pj-appnav.js',
  '/css/pj-appnav.css',
  '/js/pj-shell.js',
  '/code/web-engine.js',
  '/code/responsive.css',
  '/code/visual.css',
  '/code/tablero.css',
  '/code/candela.js',
  '/js/pj-traductor.js',
  '/js/pj-autotraduccion.js',
  '/js/pj-iconos.js',
  '/css/pj-iconos.css',
  '/js/pj-avatar.js',
  '/css/pj-avatar.css',
  '/js/music.js',
  '/code/musica.js',
  '/css/ficha.css',
  '/css/fuentes.css',
  '/css/pj-pulido.css',
  '/education/centers/assets/panel.css',
  '/code/bloques.css',
  '/code/iconos.js',
  '/code/efectos.js',
  '/code/conceptos.js',
  '/code/camino.js',
  '/code/camino-niveles.js',
  '/code/camino.css',
  '/code/retos-base.js',
  '/js/pj-icons-ready.js',
  '/img/roseta.png',
  '/js/juegos-ids.js',
  '/img/flags/es.svg',
  '/img/flags/ca.svg',
  '/img/flags/eu.svg',
  '/img/flags/en.svg',
  '/education/assets/hub.css',
  '/education/assets/edu-ui.css',
  '/education/assets/pj-visual-2026.css',
  '/education/assets/legacy-redirect.js',
  '/education/assets/hub.js',
  '/education/assets/admin.css',
  '/education/assets/navigation.css',
  '/education/admin/portal.css',
  '/education/admin/portal.js',
  '/education/centers/assets/app.css',
  '/education/centers/assets/app.js',
  '/education/centers/assets/education-nav.js',
  '/education/studio/studio.css',
  '/education/studio/studio.js',
  '/css/home.css',
  '/css/accesibilidad.css',
  '/css/leaflet.css',
  '/js/app.js',
  '/js/player.js',
  '/code/engine.js',
  '/js/player-icons.js',
  '/js/subjects-i18n.js',
  '/js/actividades/primaria-clasica.js',
  '/js/actividades/correccion.js',
  '/js/actividades/juegos-lc.js',
  '/js/actividades/i18n.js',
  '/js/actividades/core.js',
  '/js/actividades/matematicas.js',
  '/js/actividades/retos.js',
  '/css/actividades/primaria-nueva.css',
  '/css/ui-polish.css',
  '/img/actividades/euros.svg',
  '/js/juegos-miniaturas.js',
  '/js/infantil/sprites.js',
  '/js/infantil/trazos.js',
  '/js/infantil/agarrar.js',
  '/js/infantil/pensar.js',
  '/js/sonidos.js',
  '/js/avisos.js',
  '/js/accesibilidad.js',
  '/js/mapa-mundi.js',
  '/js/progreso.js',
  '/js/topojson-client.min.js',
  '/js/modalidades.js',
  '/js/leaflet.js',
  '/fonts/handly_casual.woff2',
  '/fonts/plus_jakarta_regular.woff2',
  '/fonts/plus_jakarta_bold.woff2',
  '/data/countries-110m.json',
  '/img/logo.png',
  '/img/PJ-BLANCO-LOGO.png',
  '/img/PJ-COLOR-LOGO.png',
  '/img/forma.svg',
  '/favijunior.png',
  '/sounds/clic.wav',
  '/sounds/pop.wav',
  '/sounds/abrir.wav',
  '/sounds/exito.wav',
  '/sounds/error.wav',
  '/sounds/victoria.wav',
  '/sounds/letra.wav',
  '/sounds/hoja.wav',
  '/css/images/layers.png',
  '/css/images/layers-2x.png',
  '/css/images/marker-icon.png',
  '/css/images/marker-icon-2x.png',
  '/css/images/marker-shadow.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Las APIs se dejan pasar directamente al navegador. En especial, las
  // peticiones cross-origin no deben quedar envueltas por el SW: un fallo de
  // red o CORS dentro de respondWith() se convierte en un error del worker.
  if (url.origin !== self.location.origin || url.pathname.indexOf('/api/') === 0) return;

  // La música se pide por trozos: la lleva el navegador con su caché (una semana)
  if (/\.mp3$/.test(url.pathname)) return;

  // HTML siempre desde red: los cambios de la web no esperan a una caché.
  if (url.origin === self.location.origin && req.mode === 'navigate') {
    e.respondWith(fetch(req));
    return;
  }

  const esAsset = url.origin === self.location.origin && url.pathname !== '/sw.js' &&
    /\.(css|js|woff2?|ttf|png|jpe?g|svg|webp|gif|wav|mp3|json)$/i.test(url.pathname);
  const esCDNAsset = /fonts\.googleapis|fonts\.gstatic|unpkg|jsdelivr/.test(url.hostname) ||
    /picsum\.photos|images\.unsplash\.com/.test(url.hostname);

  // La música y las fuentes pesan mucho y casi no cambian: primero la copia guardada.
  if (esAsset && /^\/(sounds|fonts)\//.test(url.pathname)) {
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
        return res;
      });
    }));
    return;
  }

  // Recursos estáticos: red primero para refrescar cambios rápidamente,
  // usando la versión guardada solo si no hay conexión.
  if (esAsset || esCDNAsset) {
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req);
      })
    );
  }
});
