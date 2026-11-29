/* Placeta Junior Code · iconos propios de los bloques (SVG en línea, trazo de 24×24).
 * Se usan en el editor web y en el tablero de Candela. Compatible con la CSP de /code:
 * solo atributos de presentación, sin estilos en línea ni recursos externos. */
(function () {
  'use strict';
  var P = function (d) { return '<path d="' + d + '"/>'; };
  var C = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; };
  var R = function (x, y, w, h, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 2) + '"/>'; };
  var I = {
    /* bloques web */
    inicio: P('M5 21V4M5 5c5-3 9 3 14 0v9c-5 3-9-3-14 0'),
    titulo: P('M5 5v14M13 5v14M5 12h8M17 11l3-2v10'),
    parrafo: P('M4 6h16M4 10h16M4 14h16M4 18h10'),
    imagen: R(3, 4, 18, 16, 3) + C(8.5, 9.5, 1.8) + P('M4 18l5-5 3 3 4-5 4 5'),
    boton: R(3, 6, 18, 9, 4.5) + P('M12 12v9l2.5-2.5 2 3'),
    fondo: P('M4 4h16v16H4zM4 15l11-11M9 20L20 9'),
    color_texto: P('M7 15l5-11 5 11M9 11h6M5 20h14'),
    tema: P('M12 3a9 9 0 100 18c1.5 0 2-1 1.500-2-.600-1.300.300-2.500 2-2.500H18a3 3 0 003-3c0-6-4-10.500-9-10.500z') + C(7.5, 11, 1) + C(10.5, 7.5, 1) + C(15, 7.5, 1),
    lista: P('M9 6h11M9 12h11M9 18h11') + C(4.5, 6, 1) + C(4.5, 12, 1) + C(4.5, 18, 1),
    enlace: P('M10 14a4 4 0 006 .500l3-3a4 4 0 00-5.700-5.700l-1.500 1.500M14 10a4 4 0 00-6-.500l-3 3a4 4 0 005.700 5.700l1.500-1.500'),
    caja: P('M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9'),
    columnas: R(3, 4, 7.5, 16) + R(13.5, 4, 7.5, 16),
    repetir: P('M4 12V10a4 4 0 014-4h11M16 3l3 3-3 3M20 12v2a4 4 0 01-4 4H5M8 21l-3-3 3-3'),
    separador: P('M3 12h18M8 6h8M8 18h8'),
    variable: P('M4 8l8-4 8 4v8l-8 4-8-4zM9 9l6 6M15 9l-6 6'),
    entrada: R(3, 7, 18, 10, 3) + P('M7 10v4M11 14h6'),
    casilla: R(4, 4, 16, 16, 4) + P('M8 12l3 3 5-6'),
    mostrar_variable: P('M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z') + C(12, 12, 3),
    temporizador: C(12, 13, 8) + P('M12 9v4l3 2M9 2h6M12 2v3'),
    al_pulsar: P('M9 11V5a2 2 0 014 0v5l5 1.500a2 2 0 011.400 2.300L18.500 19a3 3 0 01-3 2.500h-3a3 3 0 01-2.400-1.200L6 15a1.800 1.800 0 012.700-2.300z'),
    al_cambiar: P('M4 9a8 8 0 0114-3l2 2M20 4v4h-4M20 15a8 8 0 01-14 3l-2-2M4 20v-4h4'),
    si: P('M12 3l9 9-9 9-9-9zM9.500 10a2.500 2.500 0 114 2c-1 .700-1.500 1-1.500 2M12 16.500v.100'),
    mostrar_mensaje: P('M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5'),
    cambiar_fondo: P('M5 11l7-7 7 7-7 7zM5 11h14M20 16c1 1.500 1.500 2.300 1.500 3a1.500 1.500 0 01-3 0c0-.700.500-1.500 1.500-3z'),
    cambiar_texto: P('M4 20l4-1L19 8a2.100 2.100 0 00-3-3L5 16zM14 7l3 3'),
    cambiar_color: P('M12 3s7 7.500 7 12a7 7 0 01-14 0c0-4.500 7-12 7-12zM8.500 15a3.500 3.500 0 003.500 3.500'),
    mostrar_ocultar: P('M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM4 20L20 4'),
    animar: P('M12 3l2.200 5.800L20 11l-5.800 2.200L12 19l-2.200-5.800L4 11l5.800-2.200zM19 17v4M17 19h4'),
    sonido: P('M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11'),
    sumar: C(12, 12, 9) + P('M12 8v8M8 12h8'),
    icono: P('M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z'),
    cambiar_imagen: R(3, 4, 18, 16, 3) + P('M8 12h8M13 9l3 3-3 3'),
    calcular: R(5, 3, 14, 18, 3) + P('M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01'),
    guardar_texto: P('M4 6h16M4 12h10M4 18h7') + P('M17 15l2 2 3-4'),
    repetir_acciones: P('M17 2l3 3-3 3M3 11V9a4 4 0 0 1 4-4h13M7 22l-3-3 3-3M21 13v2a4 4 0 0 1-4 4H4'),
    azar: R(4, 4, 16, 16, 4) + C(9, 9, 1) + C(15, 15, 1) + C(15, 9, 1) + C(9, 15, 1),
    poner: P('M12 3v10M8 9l4 4 4-4M4 15v5h16v-5'),
    /* tablero */
    avanzar: P('M12 20V5M6 11l6-6 6 6'),
    retroceder: P('M12 4v15M6 13l6 6 6-6'),
    girar_der: P('M6 20v-7a5 5 0 015-5h8M15 4l4 4-4 4'),
    girar_izq: P('M18 20v-7a5 5 0 00-5-5H5M9 4L5 8l4 4'),
    girar_180: P('M7 20V9a5 5 0 0110 0v9M13 15l4 4 4-4'),
    saltar: P('M3 18C5 7 15 4 19 14M19 14l-5-1M19 14l1.500-5M3 21h4M16 21h5'),
    repetir_hasta: P('M3 13v-3a4 4 0 014-4h8M12 3l3 3-3 3') + P('M17 11l1.500 3 3.200.400-2.300 2.300.600 3.300-3-1.600-3 1.600.600-3.300-2.300-2.300 3.200-.400z'),
    /* interfaz */
    play: P('M7 4l13 8-13 8z'),
    paso: P('M5 5l9 7-9 7zM18 5v14'),
    parar: R(5, 5, 14, 14, 3),
    deshacer: P('M9 5L4 10l5 5M4 10h10a6 6 0 010 12h-2'),
    rehacer: P('M15 5l5 5-5 5M20 10H10a6 6 0 000 12h2'),
    borrar: P('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5'),
    duplicar: R(8, 8, 12, 12, 3) + P('M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2'),
    subir: P('M6 14l6-6 6 6'),
    bajar: P('M6 10l6 6 6-6'),
    quitar: P('M6 6l12 12M18 6L6 18'),
    asa: P('M9 6h.100M15 6h.100M9 12h.100M15 12h.100M9 18h.100M15 18h.100'),
    ayuda: C(12, 12, 9) + P('M9.500 9.500a2.500 2.500 0 114 2c-1 .700-1.500 1-1.500 2M12 17v.100'),
    mudo: P('M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6'),
    secuencia: P('M10 6h10M10 12h10M10 18h10M4 5l1-1v4M3.500 11h2.500l-2.500 3h2.500M3.500 17H6l-2 2 2 2H3.500'),
    depurar: C(11, 11, 7) + P('M20 20l-4-4M8 11l2 2 4-4'),
    estrella: P('M12 3l2.700 5.800 6.300.700-4.700 4.300 1.300 6.200-5.600-3.200L6.400 20l1.300-6.200L3 9.500l6.300-.700z')
  };
  function svg(nombre, clase) {
    return '<svg xmlns="http://www.w3.org/2000/svg" class="pji' + (clase ? ' ' + clase : '') + '" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (I[nombre] || I.ayuda) + '</svg>';
  }
  function nodo(nombre, clase) {
    return document.importNode(new DOMParser().parseFromString(svg(nombre, clase), 'image/svg+xml').documentElement, true);
  }
  window.PJIconos = { svg: svg, nodo: nodo, nombres: Object.keys(I) };
})();
