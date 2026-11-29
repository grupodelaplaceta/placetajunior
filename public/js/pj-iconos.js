/* Placeta Junior · Juego de iconos propio (único para toda la web).
   Todos en cuadrícula de 24, mismo trazo (2.4, redondeado) y relleno suave en las formas cerradas.
   Uso: PJIco.svg('musica') → texto SVG · PJIco.el('musica') → elemento · PJIco.path('musica') → trazo. */
(function () {
  'use strict';
  var D = {
    piedra: 'M5 15c-1.5-4 1-8 5-9 3-.8 6 0 8 3 1.8 2.6 1.5 6-1 8-2 1.6-5 2.5-8 2-2-.3-3.4-1.6-4-4zM9 11l2 1M13 9.5l1 2',
    tijeras: 'M8.5 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM8.5 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM8 8.5 20 17M8 15.5 20 7',
    borrar: 'M9 5h11v14H9l-6-7zM12.5 9.5l5 5M17.5 9.5l-5 5',
    copo: 'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5',
    abajo: 'M12 4v15M6 13l6 6 6-6',
    sobre: 'M3 6h18v12H3zM3 6l9 7 9-7',
    casilla: 'M4.5 4.5h15v15h-15z',
    planta: 'M12 21v-9M12 12c0-4 3-7 7-7 0 4-3 7-7 7zM12 15c0-3-2.5-5.5-6-5.5 0 3 2.5 5.5 6 5.5M7 21h10',
    huella: 'M12 13c-3 0-5 3-5 5 0 1.5 1 2.5 2.5 2.5 1 0 1.7-.5 2.5-.5s1.5.5 2.5.5c1.5 0 2.5-1 2.5-2.5 0-2-2-5-5-5zM6 9.5a1.8 2.2 0 1 0 0 .01zM10 6a1.8 2.2 0 1 0 0 .01zM14 6a1.8 2.2 0 1 0 0 .01zM18 9.5a1.8 2.2 0 1 0 0 .01z',
    gato: 'M5 20v-9L4 4.5 8.5 8h7L20 4.5 19 11v9zM9.5 13h.01M14.5 13h.01M11 16.5h2',
    perro: 'M6 9 3 7v6l3 1.5M18 9l3-2v6l-3 1.5M6 8h12v8a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4zM10 12h.01M14 12h.01M11 16h2',
    pez: 'M3 12c3-5.5 10-6.5 14 0-4 6.5-11 5.5-14 0zM17 12l4-4v8zM8 11h.01',
    pajaro: 'M4 14c0-4 3-7 7-7 3 0 5 2 5 4l4 1-4 1c0 4-3 6-7 6-3 0-5-2-5-5zM12 10h.01M8 14l4 2',
    flor: 'M12 14v7M12 3a3 3 0 0 1 3 3 3 3 0 0 1 0 6 3 3 0 0 1-6 0 3 3 0 0 1 0-6 3 3 0 0 1 3-3zM12 18c-2-2-4-2-5-1M12 19c2-2 4-2 5-1',
    arbol: 'M12 21v-6M12 3a5 5 0 0 1 5 5 4 4 0 0 1-1 7H8a4 4 0 0 1-1-7 5 5 0 0 1 5-5z',
    sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
    luna: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z',
    nube: 'M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 0 9z',
    inicio: 'M3.5 11 12 4l8.5 7v8.5a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z',
    jugar: 'M8 5.2v13.6a1 1 0 0 0 1.5.86l10.8-6.8a1 1 0 0 0 0-1.72L9.5 4.34A1 1 0 0 0 8 5.2z',
    juegos: 'M7 7h10a4 4 0 0 1 4 4v2a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-2a4 4 0 0 1 4-4zM7.5 10.5v3M6 12h3M15.5 11h.01M17.5 13h.01',
    code: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 10l-2.5 2L9 14M15 10l2.5 2-2.5 2M13 9l-2 6',
    centros: 'M9 4.5a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4zM3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5zM16 5a3 3 0 0 1 0 5.6M17.5 14c2.2.5 3.5 2.4 3.5 5.5h-3',
    musica: 'M9 17.5V6l11-2.5V15M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 15a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
    sonido: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
    silencio: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5',
    accesibilidad: 'M12 2.8a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4zM4.5 9.2l7.5 1.6 7.5-1.6M12 10.8v4.4M12 15.2l-3.2 6M12 15.2l3.2 6',
    idioma: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 12h17M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18',
    cerrar: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
    atras: 'M19 12H5.5M11 6l-6 6 6 6',
    adelante: 'M5 12h13.5M13 6l6 6-6 6',
    izquierda: 'M15 5.5 8.5 12l6.5 6.5',
    derecha: 'M9 5.5l6.5 6.5L9 18.5',
    info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.5M12 7.6h.01',
    ayuda: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.5-1.1 1-1.1 1.8M12 16.6h.01',
    imprimir: 'M7 9V3.5h10V9M6 17H4.5a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 4.5 9h15a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H18M7 14h10v6.5H7z',
    estrella: 'M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z',
    candado: 'M5.5 11h13v9.5h-13zM8 11V7.5a4 4 0 0 1 8 0V11M12 14.5v2.5',
    hecho: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.3l2.8 2.7L16.2 9.5',
    fallo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9l6 6M15 9l-6 6',
    punto: 'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15z',
    ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM9 14.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
    persona: 'M12 3.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5z',
    equipo: 'M3.5 4.5h17v11h-17zM9 20h6M12 15.5V20',
    actualizar: 'M20 11.5A8 8 0 1 0 17.7 17M20 4.5v7h-7',
    progreso: 'M4.5 20V13h3.5v7zM10.25 20V8h3.5v12zM16 20V4h3.5v16z',
    escudo: 'M12 3l8 3v6c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6zM8.8 12l2.2 2.2 4.2-4.4',
    llave: 'M8.5 9.5a5 5 0 1 1 3.3 4.7L9.5 16.5H7.5v2h-2v2H3v-2.5l5.8-5.8a5 5 0 0 1-.3-2.7zM14.5 8.5h.01',
    resumen: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    escuela: 'M3 20.5V10l9-5.5 9 5.5v10.5zM9.5 20.5v-5h5v5M12 10.5h.01',
    diana: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
    lapiz: 'M4 20l1.2-4.8L16 4.4a2.1 2.1 0 0 1 3 3L8.2 18.2zM14 6.5l3 3',
    chispa: 'M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6zM18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z',
    mas: 'M12 5v14M5 12h14',
    buscar: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5 20.5 20.5',
    ojo: 'M2.5 12C5 7.5 8.2 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.7 6.5-9.5 6.5S5 16.5 2.5 12zM12 9.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z',
    reloj: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5V12l3 2',
    calendario: 'M4 5.5h16v15H4zM8 3.5v4M16 3.5v4M4 10h16',
    nino: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.8 14a3.6 3.6 0 0 0 6.4 0M9 9.8h.01M15 9.8h.01',
    bandera: 'M5 21V4M5 4.5c5.5-3 8.5 3 14 0v9.5c-5.5 3-8.5-3-14 0z',
    trofeo: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3.5M8.5 20.5h7l-1-3h-5z',
    mates: 'M5 3.5h14a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1zM7.5 7h9v3h-9zM8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01M16 17.5h.01',
    lengua: 'M4.5 4.5h15a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H10l-4.5 4v-4h-1a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1zM8 9h8M8 12h5',
    ciencia: 'M9 3.5h6M10 3.5v6L4.8 18.6A1.3 1.3 0 0 0 6 20.5h12a1.3 1.3 0 0 0 1.2-1.9L14 9.5v-6M7.5 15h9',
    mundo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM4 9.5h16M4 14.5h16M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18',
    puzle: 'M10 3.5a2 2 0 1 1 4 0V6h4v4h-1.5a2 2 0 1 0 0 4H18v4.5H6V14h1.5a2 2 0 1 0 0-4H6V6h4z',
    robot: 'M5.5 8h13a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 8V4.5M12 4.5h.01M9 13h.01M15 13h.01M9.5 16.5h5',
    pincel: 'M18.5 3.5a2.1 2.1 0 0 1 3 3L11 17l-4 1 1-4zM7 18c0 2.2-1.8 3-4 3 1-1 1-2 1-3a2 2 0 0 1 3 0z',
    texto: 'M5 5h14M12 5v14M8.5 19h7',
    lista: 'M9 6.5h11M9 12h11M9 17.5h11M4.5 5.5h1.5v2H4.5zM4.5 11h1.5v2H4.5zM4.5 16.5h1.5v2H4.5z',
    enlace: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    pregunta: 'M4.5 4.5h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-4.5 4v-4h-1a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1zM9.8 8.8a2.2 2.2 0 1 1 3 2c-.6.3-.8.7-.8 1.4M12 14.3h.01',
    libro: 'M3.5 5.5h6a2.5 2.5 0 0 1 2.5 2.5v12a2 2 0 0 0-2-2H3.5zM20.5 5.5h-6A2.5 2.5 0 0 0 12 8v12a2 2 0 0 1 2-2h6.5z',
    contraste: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18',
    letra_grande: 'M3 19l5-13 5 13M4.8 14.5h6.4M17.5 8v7M14 11.5h7',
    mayusculas: 'M2.5 18l4.5-12 4.5 12M4 14h6M14 18V6h4a3 3 0 0 1 0 6h-4M14 12h4.5a3 3 0 0 1 0 6H14',
    leer: 'M3.5 5.5h6a2.5 2.5 0 0 1 2.5 2.5v12a2 2 0 0 0-2-2H3.5zM20.5 5.5h-6A2.5 2.5 0 0 0 12 8v12a2 2 0 0 1 2-2h6.5zM15 10h3M15 13h3',
    audio: 'M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v3.5',
    descargar: 'M12 3.5v11M7 10l5 5 5-5M4.5 17.5v3h15v-3',
    guardar: 'M5 3.5h11l3.5 3.5v13.5H5zM8 3.5v5h7v-5M8 20.5v-6h8v6',
    dinero: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15 8.5a3.5 3.5 0 1 0 0 7M7.5 11h5.5M7.5 13.5h5.5',
    tienda: 'M4 9l1.5-5h13L20 9M4 9h16v2.5a2.6 2.6 0 0 1-5.2 0 2.6 2.6 0 0 1-5.6 0A2.6 2.6 0 0 1 4 11.5zM5.5 13.5v7h13v-7',
    mapa: 'M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2zM9 4.5v13M15 6.5v13',
    teclado: 'M3 6.5h18v11H3zM6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7.5 14h9',
    dado: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01',
    balanza: 'M12 4v16M7 20h10M5 7h14M5 7l-2.5 6a2.5 2.5 0 0 0 5 0zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0z',
    ordenar: 'M9 6.5h11M9 12h11M9 17.5h11M4 5l1.5-1v4M3.8 11.2a1.2 1.2 0 1 1 2 1L4 14h2.2M4 16.5h2l-1 1.2a1 1 0 1 1-1 1.3',
    arrastrar: 'M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01',
    vista: 'M3.5 5h17v14h-17zM3.5 9h17M6.5 7h.01M9 7h.01',
    regalo: 'M4 9h16v4H4zM5.5 13h13v7.5h-13zM12 9v11.5M12 9c-1.5-4-6-4-5.5-1.5S12 9 12 9zM12 9c1.5-4 6-4 5.5-1.5S12 9 12 9z',
    pantalla: 'M3.5 4.5h17v11h-17zM9 20h6M12 15.5V20',
    corazon: 'M12 20s-7.5-4.6-8.5-9.6C2.8 6.8 5 4.5 7.8 4.5c1.8 0 3.2 1 4.2 2.5 1-1.5 2.4-2.5 4.2-2.5 2.8 0 5 2.3 4.3 5.9-1 5-8.5 9.6-8.5 9.6z',
    moneda: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z',
    billete: 'M3 6.5h18v11H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 9.5v5M18 9.5v5',
    pizza: 'M12 21 3.5 6.5C8.8 3.2 15.2 3.2 20.5 6.5zM9.5 9.5h.01M14 11h.01M12 15h.01M5.5 9.5q6.5-3.5 13 0',
    cohete: 'M12 2.5c3.5 2.5 5 6.5 4.5 11.5h-9C7 9 8.5 5 12 2.5zM7.5 14l-3 3.5 3.5.5M16.5 14l3 3.5-3.5.5M10 17.5h4l-2 4zM12 8a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z',
    carrito: 'M3 4h2.5l2.2 10.5h10.6L20.5 7H6.6M9 18.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM17 18.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z',
    coche: 'M4 15.5V12l2.5-5h11l2.5 5v3.5zM3 15.5h18v2H3zM7.5 17.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM16.5 17.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM7 11.5h10',
    alien: 'M12 3.5c4.7 0 8 3 8 7.5 0 5-4.5 9.5-8 9.5s-8-4.5-8-9.5c0-4.5 3.3-7.5 8-7.5zM8 10.5c1.8 0 3 1 3 2.5-1.8.3-3.2-.5-3-2.5zM16 10.5c-1.8 0-3 1-3 2.5 1.8.3 3.2-.5 3-2.5zM10.5 17h3',
    mago: 'M12 2.5 17.5 15h-11zM4 15h16v2.5H4zM9.5 10h.01M13.5 7.5h.01M8.5 19.5h7',
    monstruo: 'M5 10a7 7 0 0 1 14 0v10.5l-2.3-1.8-2.4 1.8-2.3-1.8-2.3 1.8-2.4-1.8L5 20.5zM5.5 5.5 3.5 3M18.5 5.5l2-2.5M9.5 10.5h.01M14.5 10.5h.01M10 14.5h4',
    fuego: 'M12 21c-4 0-7-2.8-7-6.8 0-4.5 4.5-6.7 4.5-11.2 3 1.8 5 4.7 5 7.7 1-.7 1.6-2 1.8-3.3 1.6 1.8 2.7 4.2 2.7 6.8 0 4-3 6.8-7 6.8z',
    aplauso: 'M8 12.5 5.5 9.5a1.5 1.5 0 0 1 2.3-2l3.7 4.3M9.5 9.5 7.2 6.7a1.5 1.5 0 0 1 2.3-1.9l5 6M12 8.5l-1.5-1.8a1.5 1.5 0 0 1 2.3-1.9l4.2 5c2.4 3 1.8 6.5-.8 8.5s-6.3 1.6-8.2-.8L5 12.5a1.5 1.5 0 0 1 2.3-1.9l2.7 3.2M18 3.5l1-1.5M20.5 6l1.5-.5M16 2.5V1',
    mano: 'M9 11.5V5a1.5 1.5 0 0 1 3 0v5.5M12 10V4a1.5 1.5 0 0 1 3 0v6.5M15 10.5V6.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.5a6.5 6.5 0 0 1-5.3-2.8L3 14.5a1.6 1.6 0 0 1 2.6-1.9L9 15',
    obstaculo: 'M3.5 9h17v6h-17zM6 15v5M18 15v5M6 9 9.5 15M11 9l3.5 6M16 9l3.5 6',
    fiesta: 'M4 20.5 8.5 7l8.5 8.5zM6.5 14.5l3 3M8 10.5l5.5 5.5M14 3.5l.5 2.5M19 5l-2 1.5M20.5 10.5l-2.5-.5M16.5 7.5h.01',
    fruta: 'M12 7.5c-3-2-8-1-8 5 0 4.5 3 8 5.5 8 1 0 1.6-.5 2.5-.5s1.5.5 2.5.5c2.5 0 5.5-3.5 5.5-8 0-6-5-7-8-5zM12 7.5c0-2 1-3.5 2.5-4.5M12 7c-1.5-2.5-4-2.8-5.5-2.2 1 1.8 3 2.6 5.5 2.2',
    botella: 'M9.5 3h5v3.5l2 3v11a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-11l2-3zM7.5 12h9',
    pan: 'M4.5 11a5 4 0 0 1 5-4h5a5 4 0 0 1 5 4c0 1.2-.8 1.8-1.5 2v6.5h-12V13c-.7-.2-1.5-.8-1.5-2zM9 11v5M12 10v6M15 11v5',
    caramelo: 'M8 8.5a4.9 4.9 0 1 1 8 7 4.9 4.9 0 0 1-8-7zM8 8.5 4.5 5l-1 3.5M16 15.5l3.5 3.5 1-3.5',
    lapicero: 'M5 19l1.5-5L16 4.5l3.5 3.5L10 17.5zM14 6.5l3.5 3.5M5 19l3.5-1.5',
    juguete: 'M12 3.5l2.4 2.4H18v3.6l2.4 2.5-2.4 2.5v3.6h-3.6L12 20.5l-2.4-2.4H6v-3.6L3.6 12 6 9.5V5.9h3.6z',
    paquete: 'M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5 12 12l8.5-4.5M12 12v9',
    tic: 'M5 12.5l4.6 4.6L19.5 7',
    capas: 'M12 3.5 21 8l-9 4.5L3 8zM3 12.5l9 4.5 9-4.5M3 17l9 4.5 9-4.5'
  };
  var A = {
    // menú y web
    act: 'jugar', play: 'jugar', play_arrow: 'jugar', joy: 'juegos', home: 'inicio', users: 'centros', school: 'escuela',
    vol: 'sonido', mutei: 'silencio', music: 'musica', globe: 'mundo', public: 'mundo', close: 'cerrar', times: 'cerrar',
    arrow_back: 'atras', arrow_forward: 'adelante', al: 'izquierda', ar: 'derecha', chevron_left: 'izquierda', chevron_right: 'derecha',
    help: 'ayuda', print: 'imprimir', star: 'estrella', lock: 'candado', check_circle: 'hecho', task_alt: 'hecho', cancel: 'fallo',
    eye: 'ojo', visibility: 'ojo', key: 'llave', clock: 'reloj', calendar_today: 'calendario', child_care: 'nino', flag: 'bandera',
    emoji_events: 'trofeo', military_tech: 'trofeo', calc: 'mates', calculate: 'mates', num: 'mates', chat: 'lengua', flask: 'ciencia', science: 'ciencia',
    puzzle: 'puzle', extension: 'puzle', bot: 'robot', brush: 'pincel', pal: 'pincel', draw: 'lapiz', pen: 'lapiz', edit_note: 'lapiz',
    text_fields: 'texto', abc: 'texto', format_list_numbered: 'ordenar', link: 'enlace', quiz: 'pregunta', menu_book: 'libro',
    description: 'libro', download: 'descargar', save: 'guardar', credit_card: 'dinero', shopping_cart: 'tienda', map: 'mapa', explore: 'mapa',
    keyboard: 'teclado', casino: 'dado', balance: 'balanza', drag_indicator: 'arrastrar', view_timeline: 'capas', redeem: 'regalo',
    computer: 'pantalla', person: 'persona', shield: 'escudo', co_present: 'escuela', trending_up: 'progreso', search: 'buscar',
    mic: 'audio', blocks: 'capas', shapes: 'puzle', drop: 'ciencia', bulb: 'chispa', planet: 'mundo', heart: 'estrella', paw: 'estrella',
    phone: 'pantalla', job: 'escuela', hand: 'arrastrar', grab: 'arrastrar', menu: 'lista', flame: 'estrella', info: 'info',
    psychology: 'puzle', construction: 'ajustes', compare_arrows: 'actualizar', radio_button_unchecked: 'punto', light: 'chispa',
    // paneles
    alumnado: 'persona', dispositivos: 'equipo', actualizaciones: 'actualizar', estadisticas: 'progreso', normativa: 'escudo',
    configuracion: 'ajustes', acceso: 'llave', retos: 'diana', studio: 'lapiz', devai: 'chispa', candela: 'estrella', alta: 'mas', otro: 'mas'
  };
  function nombre(n) { n = String(n || ''); return D[n] ? n : (A[n] && D[A[n]] ? A[n] : null); }
  function path(n) { var k = nombre(n); return k ? D[k] : null; }
  // Cada subtrazo va en su propio <path>: así solo se rellenan las formas cerradas (las que terminan en z)
  function partes(n) { return (path(n) || D.punto).split(/(?=M)/).map(function (t) { return t.trim(); }).filter(Boolean); }
  function svg(n, clase) {
    return '<svg class="pji ' + (clase || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + partes(n).map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</svg>';
  }
  function el(n, clase) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'pji ' + (clase || '')); s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    partes(n).forEach(function (d) { var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.appendChild(p); });
    return s;
  }
  /* Sin emoticonos en la web: cada uno se cambia por su icono propio, o se quita si es solo decorativo */
  var EMO = {
    '✊': 'piedra', '🪨': 'piedra', '✋': 'mano', '✌': 'tijeras', '✂': 'tijeras', '⌖': 'diana', '⌨': 'teclado', '⌫': 'borrar', '☀': 'sol', '★': 'estrella', '☆': 'estrella', '☐': 'casilla', '☰': 'lista', '♥': 'corazon', '🫀': 'corazon', '⚖': 'balanza', '⚙': 'ajustes', '✎': 'lapiz', '✓': 'tic', '✕': 'cerrar', '✦': 'chispa', '❄': 'copo', '⬅': 'atras', '⬇': 'abajo', '🌙': 'luna', '🌱': 'planta', '🏛': 'escuela', '🏦': 'dinero', '🐾': 'huella', '👧': 'persona', '👨': 'persona', '👩': 'persona', '🧒': 'nino', '💪': 'trofeo', '📄': 'libro', '📌': 'mapa', '📨': 'sobre', '📱': 'pantalla', '🔋': 'chispa', '🔌': 'chispa', '🔗': 'enlace', '🔷': 'puzle', '🙂': 'persona', '🚫': 'fallo', '🤝': 'mano', '🪑': 'paquete', '♪': 'musica', '♫': 'musica', '🇬': 'idioma', '🇧': 'idioma', '🖼': 'ojo', '🌟': 'estrella',
    '❤': 'corazon', '💖': 'corazon', '🪙': 'moneda', '💶': 'billete', '💰': 'dinero', '🍕': 'pizza', '🚀': 'cohete', '🛒': 'carrito', '🛍': 'tienda',
    '🏎': 'coche', '🚗': 'coche', '👽': 'alien', '🧙': 'mago', '👹': 'monstruo', '🔥': 'fuego', '👏': 'aplauso', '👆': 'mano', '🚧': 'obstaculo',
    '🎉': 'fiesta', '⭐': 'estrella', '🌟': 'estrella', '🏆': 'trofeo', '🏅': 'trofeo', '🎖': 'trofeo', '🎯': 'diana', '🎲': 'dado', '🔊': 'sonido',
    '🔒': 'candado', '✅': 'hecho', '✔': 'hecho', '☑': 'hecho', '❌': 'fallo', '🟢': 'punto', '🔴': 'punto', '🔵': 'punto', '⏱': 'reloj', '⏳': 'reloj',
    '🕒': 'reloj', '📖': 'libro', '📚': 'libro', '✏': 'lapiz', '✍': 'lapiz', '📝': 'lapiz', '🔎': 'buscar', '🔍': 'buscar', '💡': 'chispa', '⚡': 'chispa',
    '✨': 'chispa', '🧩': 'puzle', '🔤': 'texto', '🔢': 'mates', '🧮': 'mates', '➕': 'mas', '✖': 'cerrar', '✘': 'fallo', '✗': 'fallo', '💻': 'pantalla', '🖨': 'imprimir', '💾': 'guardar',
    '🌍': 'mundo', '🗺': 'mapa', '📍': 'mapa', '🔬': 'ciencia', '🧪': 'ciencia', '🧠': 'puzle', '🤖': 'robot', '🎨': 'pincel', '🎮': 'juegos', '🕹': 'juegos',
    '🏫': 'escuela', '🏠': 'inicio', '🔄': 'actualizar', '🔁': 'actualizar', '➡': 'adelante', '❓': 'ayuda', 'ℹ': 'info', '🌐': 'idioma', '♿': 'accesibilidad',
    '🛡': 'escudo', '👀': 'ojo', '👁': 'ojo', '🎁': 'regalo', '🧾': 'lista', '🗂': 'capas', '🎬': 'jugar', '📸': 'ojo', '🖼': 'ojo', '⚠': 'info', '🎵': 'musica', '🍎': 'fruta', '🍏': 'fruta', '🍌': 'fruta', '🍓': 'fruta', '🍊': 'fruta', '🍐': 'fruta', '🍉': 'fruta', '🍇': 'fruta', '🥕': 'fruta', '🥛': 'botella', '🧃': 'botella', '💧': 'botella', '🍞': 'pan', '🥐': 'pan', '🥖': 'pan', '🍪': 'pan', '🍬': 'caramelo', '🍭': 'caramelo', '🍫': 'caramelo', '🍦': 'caramelo', '✏': 'lapicero', '📒': 'libro', '📓': 'libro', '🧸': 'juguete', '⚽': 'juguete', '🎈': 'juguete', '📦': 'paquete', '🛍': 'paquete', '♫': 'musica', '♪': 'musica'
  };
  var RE_EMO = /(?:[\u2600-\u27BF\u2B00-\u2BFF\u2139\u2300-\u23FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF])[\uFE0F\u200D]?/g;
  var NO_EMO = /^[\u2190-\u21FF]$/; // solo se quedan las flechas tipográficas (↑ ↓ ← →)
  function sinEmojis(raiz) {
    if (!raiz || raiz.nodeType !== 1 && raiz.nodeType !== 3) return;
    var nodos = [];
    if (raiz.nodeType === 3) nodos.push(raiz);
    else {
      if (raiz.closest && raiz.closest('script,style,textarea,input,svg,[contenteditable],.pj-sin-iconos,iframe')) return;
      var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), t;
      while ((t = w.nextNode())) nodos.push(t);
    }
    nodos.forEach(function (n) {
      var v = n.nodeValue; if (!v || !RE_EMO.test(v)) return; RE_EMO.lastIndex = 0;
      var p = n.parentElement; if (!p || p.closest('script,style,textarea,svg,.pj-sin-iconos')) return;
      if (/^(OPTION|TITLE)$/.test(p.tagName)) { n.nodeValue = v.replace(RE_EMO, function (e) { return NO_EMO.test(e[0]) ? e : ''; }).replace(/\s{2,}/g, ' '); return; }
      var frag = document.createDocumentFragment(), ultimo = 0;
      v.replace(RE_EMO, function (e, i) {
        if (NO_EMO.test(e[0])) return e;
        frag.appendChild(document.createTextNode(v.slice(ultimo, i)));
        var base = e.replace(/[\uFE0F\u200D]/g, ''), nom = EMO[base];
        if (nom) frag.appendChild(el(nom, 'pji-emo' + (base === '🔴' ? ' rojo' : base === '🟢' ? ' verde' : base === '🔵' ? ' azul' : base === '❤' ? ' rojo' : '')));
        ultimo = i + e.length;
        // Sin icono propio: dentro de un producto de la tienda se pone un paquete, fuera se quita
        if (!nom && p.closest('.pj-tk-ico,.pj-shop-products')) frag.appendChild(el('paquete', 'pji-emo'));
        if (!nom && v[ultimo] === ' ') ultimo++;
        return e;
      });
      if (!ultimo) return;
      frag.appendChild(document.createTextNode(v.slice(ultimo)));
      n.replaceWith(frag);
    });
  }
  // En atributos (title, aria-label, placeholder, alt) no caben iconos: el emoticono se quita
  var ATR_EMO = ['title', 'aria-label', 'placeholder', 'alt'];
  function limpiarAtributos(raiz) {
    if (!raiz || raiz.nodeType !== 1) return;
    var lista = [raiz].concat([].slice.call(raiz.querySelectorAll('[title],[aria-label],[placeholder],[alt]')));
    lista.forEach(function (e) { ATR_EMO.forEach(function (a) { var v = e.getAttribute && e.getAttribute(a); if (v && RE_EMO.test(v)) { RE_EMO.lastIndex = 0; e.setAttribute(a, v.replace(RE_EMO, function (x) { return NO_EMO.test(x[0]) ? x : ''; }).replace(/\s{2,}/g, ' ').trim()); } RE_EMO.lastIndex = 0; }); });
  }
  function vigilar() {
    sinEmojis(document.body); limpiarAtributos(document.body);
    if (RE_EMO.test(document.title)) document.title = document.title.replace(RE_EMO, '').trim(); RE_EMO.lastIndex = 0;
    new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { sinEmojis(n); limpiarAtributos(n); }); if (m.type === 'characterData') sinEmojis(m.target); if (m.type === 'attributes') limpiarAtributos(m.target); }); })
      .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR_EMO });
  }
  if (typeof document !== 'undefined') { if (document.body) vigilar(); else document.addEventListener('DOMContentLoaded', vigilar); }

  window.PJIco = { svg: svg, el: el, path: path, sinEmojis: sinEmojis, tiene: function (n) { return !!nombre(n); }, nombres: Object.keys(D) };
})();
