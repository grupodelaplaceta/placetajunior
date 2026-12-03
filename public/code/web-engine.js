/* Placeta Junior Code · Motor web v2
 * ------------------------------------------------------------------
 * Un único archivo que usan:
 *   - el navegador (editor, vista previa y comprobación en directo),
 *   - el servidor (lib/code/*) para volver a comprobar la entrega, y
 *   - la página exportada (el proyecto descargado funciona sin conexión).
 *
 * Programa = árbol de bloques:
 *   { bloques: [ { id, tipo:'inicio', params:{}, hijos:[ { id, tipo:'titulo', params:{ texto:'Hola' } } ] } ] }
 *
 * analizar() lo convierte en una «salida»: la página resultante como DATOS (nunca como HTML).
 * La vista previa (vista.js) construye el DOM con textContent: el texto del alumno no puede inyectar nada.
 *
 * Un requisito se comprueba en CINCO niveles:
 *   1 usado · 2 conectado a «Al abrir la página» · 3 parámetros completos (y referencias válidas)
 *   4 ejecutable (produce algo) · 5 resultado (condiciones y efectos simulados)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PJWeb = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MAX_BLOQUES = 300, MAX_PROFUNDIDAD = 8, MAX_TEXTO = 600;
  var HEX = /^#[0-9a-f]{6}$/i;
  var SLUG = /^[a-z][a-z0-9_]{0,15}$/;

  /* ── Iconos de la biblioteca de la web (copia de /js/pj-iconos.js: el motor también corre en el servidor) ── */
  var ICONOS = {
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
  var ICO_LBL = (function () { var o = { '': 'Sin icono' }; Object.keys(ICONOS).forEach(function (k) { o[k] = k.replace(/_/g, ' '); }); return o; })();
  /* ── Biblioteca de dibujos: iconos de la web sobre ficha de color (sin emojis ni direcciones externas) ── */
  var IMAGENES = {
    gato: ['gato', 'Un gato', '#FF8A00'], perro: ['perro', 'Un perro', '#B5651D'], pez: ['pez', 'Un pez', '#2E7BE6'], pajaro: ['pajaro', 'Un pájaro', '#1FA535'],
    flor: ['flor', 'Una flor', '#E0388A'], arbol: ['arbol', 'Un árbol', '#1FA535'], sol: ['sol', 'El sol', '#F2A900'], luna: ['luna', 'La luna', '#5B14C8'],
    nube: ['nube', 'Una nube', '#2E7BE6'], estrella: ['estrella', 'Una estrella', '#F2A900'], corazon: ['corazon', 'Un corazón', '#D4263D'],
    casa: ['inicio', 'Una casa', '#E8590C'], coche: ['coche', 'Un coche', '#D4263D'], cohete: ['cohete', 'Un cohete', '#5B14C8'],
    robot: ['robot', 'Un robot', '#2E7BE6'], alien: ['alien', 'Un extraterrestre', '#1FA535'], mago: ['mago', 'Un mago', '#5B14C8'],
    monstruo: ['monstruo', 'Un monstruo', '#E0388A'], pizza: ['pizza', 'Una pizza', '#E8590C'], manzana: ['fruta', 'Una fruta', '#D4263D'],
    caramelo: ['caramelo', 'Un caramelo', '#E0388A'], pan: ['pan', 'Pan', '#B5651D'], regalo: ['regalo', 'Un regalo', '#D4263D'],
    trofeo: ['trofeo', 'Un trofeo', '#F2A900'], balon: ['punto', 'Una pelota', '#2E7BE6'], dado: ['dado', 'Un dado', '#5B14C8'],
    juguete: ['juguete', 'Un juguete', '#FF8A00'], libro: ['libro', 'Un libro', '#2E7BE6'], musica: ['musica', 'Música', '#E0388A'],
    mundo: ['mundo', 'El mundo', '#1FA535'], mapa: ['mapa', 'Un mapa', '#E8590C'], fuego: ['fuego', 'Fuego', '#E8590C'],
    ciencia: ['ciencia', 'Ciencia', '#1FA535'], pincel: ['pincel', 'Un pincel', '#E0388A'], fiesta: ['fiesta', 'Una fiesta', '#5B14C8'],
    reloj: ['reloj', 'Un reloj', '#2E7BE6'], moneda: ['moneda', 'Una moneda', '#F2A900'], bandera: ['bandera', 'Una bandera', '#D4263D']
  };
  /* Dibujos que existían antes con emoji: se cambian por el más parecido */
  var IMG_ANTIGUAS = { leon: 'gato', tortuga: 'pez', conejo: 'gato', panda: 'perro', zorro: 'perro', mono: 'perro', elefante: 'perro', mariposa: 'flor',
    delfin: 'pez', pulpo: 'pez', dinosaurio: 'monstruo', unicornio: 'mago', arcoiris: 'nube', avion: 'cohete', barco: 'coche', bici: 'coche', tren: 'coche',
    helado: 'caramelo', tarta: 'regalo', guitarra: 'musica', globo: 'fiesta' };
  /* Textos que ponen los bloques por defecto, en los idiomas de la web. Lo que escribe el alumnado no se toca. */
  var DEF_IDIOMAS = {
    '¡Hola!': { ca: 'Hola!', eu: 'Kaixo!', en: 'Hello!' },
    '¡Cambiado!': { ca: 'Canviat!', eu: 'Aldatuta!', en: 'Changed!' },
    'Púlsame': { ca: "Prem-me", eu: 'Sakatu', en: 'Press me' },
    'Hola {nombre}': { ca: 'Hola {nombre}', eu: 'Kaixo {nombre}', en: 'Hello {nombre}' },
    'Ir arriba': { ca: 'Torna a dalt', eu: 'Gora joan', en: 'Back to top' },
    'Mi título': { ca: 'El meu títol', eu: 'Nire izenburua', en: 'My title' },
    'Me gusta': { ca: "M'agrada", eu: 'Gustatzen zait', en: 'I like it' },
    'Puntos': { ca: 'Punts', eu: 'Puntuak', en: 'Points' },
    'Tu nombre': { ca: 'El teu nom', eu: 'Zure izena', en: 'Your name' },
    'Escribe aquí tu texto.': { ca: 'Escriu aquí el teu text.', eu: 'Idatzi hemen zure testua.', en: 'Write your text here.' },
    'Uno\nDos\nTres': { ca: 'Un\nDos\nTres', eu: 'Bat\nBi\nHiru', en: 'One\nTwo\nThree' },
    'Uno': { ca: 'Un', eu: 'Bat', en: 'One' }, 'Dos': { ca: 'Dos', eu: 'Bi', en: 'Two' }, 'Tres': { ca: 'Tres', eu: 'Hiru', en: 'Three' },
    'Aquí aparecerá tu página. ¡Pon bloques en tu programa!': { ca: 'Aquí apareixerà la teva pàgina. Posa blocs al teu programa!', eu: 'Hemen agertuko da zure orria. Jarri blokeak zure programan!', en: 'Your page will appear here. Add blocks to your program!' },
    'No se pudo mostrar la vista previa.': { ca: "No s'ha pogut mostrar la vista prèvia.", eu: 'Ezin izan da aurrebista erakutsi.', en: 'The preview could not be shown.' }
  };
  function textoDef(t, idioma) { var m = DEF_IDIOMAS[t]; return (m && idioma && m[idioma]) || t; }
  // Traduce en una salida ya analizada solo los textos que siguen siendo los de por defecto
  function traducirSalida(o, idioma) {
    if (!idioma || idioma === 'es') return o;
    if (typeof o === 'string') return textoDef(o, idioma);
    if (Array.isArray(o)) return o.map(function (x) { return traducirSalida(x, idioma); });
    if (o && typeof o === 'object') { var r = {}; Object.keys(o).forEach(function (k) { r[k] = /^(tipo|id|nombre|variable|objetivo|fuente|icono|color|fondo|clases?|estilo)$/.test(k) ? o[k] : traducirSalida(o[k], idioma); }); return r; }
    return o;
  }
  var FUENTES_ANTIGUAS = { sistema: 'jakarta', serif: 'jakarta', mono: 'jakarta', redondeada: 'fredoka', manuscrita: 'patrick' };
  var COLORES = [
    ['#FFFFFF', 'Blanco'], ['#FFE9A8', 'Amarillo'], ['#FFD0B0', 'Naranja claro'], ['#FFC2D1', 'Rosa'], ['#D7C2FF', 'Lila'], ['#BFE3FF', 'Azul claro'],
    ['#C9F2C7', 'Verde claro'], ['#FFF3C4', 'Crema'], ['#1D1744', 'Noche'], ['#5B14C8', 'Morado'], ['#FF8A00', 'Naranja'], ['#E0388A', 'Fucsia'],
    ['#1FA535', 'Verde'], ['#2E7BE6', 'Azul'], ['#D4263D', 'Rojo'], ['#111111', 'Negro']
  ];

  /* ── Opciones de personalización (listas cerradas: el CSS nunca depende de texto libre) ── */
  var OPC = {
    tam: [['peque', 'Pequeño'], ['normal', 'Normal'], ['grande', 'Grande'], ['enorme', 'Enorme']],
    alin: [['izquierda', 'Izquierda'], ['centro', 'Centro'], ['derecha', 'Derecha']],
    fuente: [['jakarta', 'Plus Jakarta Sans (normal)'], ['fredoka', 'Fredoka One (redondeada)'], ['patrick', 'Patrick Hand (a mano)']],
    anim: [['ninguna', 'Ninguna'], ['aparecer', 'Aparecer'], ['rebotar', 'Rebotar'], ['girar', 'Girar'], ['latir', 'Latir'], ['temblar', 'Temblar']],
    si: [['no', 'No'], ['si', 'Sí']],
    forma: [['cuadrada', 'Cuadrada'], ['redonda', 'Redonda'], ['sin_marco', 'Sin marco']],
    formaBoton: [['pildora', 'Pastilla'], ['cuadrado', 'Cuadrado']],
    borde: [['no', 'Sin borde'], ['fino', 'Fino'], ['grueso', 'Grueso'], ['punteado', 'Punteado']],
    redondeo: [['no', 'Sin redondeo'], ['medio', 'Medio'], ['mucho', 'Mucho']],
    sombra: [['no', 'Sin sombra'], ['suave', 'Suave'], ['fuerte', 'Fuerte']],
    relleno: [['normal', 'Normal'], ['grande', 'Grande'], ['peque', 'Pequeño']],
    ancho: [['estrecho', 'Estrecho'], ['medio', 'Medio'], ['ancho', 'Ancho']],
    esp: [['compacto', 'Compacto'], ['normal', 'Normal'], ['amplio', 'Amplio']],
    fondoTipo: [['liso', 'Liso'], ['degradado', 'Dos colores'], ['puntos', 'Puntos'], ['rayas', 'Rayas']],
    listaEstilo: [['puntos', 'Con puntos'], ['numeros', 'Numerada'], ['sin', 'Sin marcas']],
    sonido: [['pip', 'Pip'], ['ding', 'Ding'], ['tada', '¡Tachán!'], ['boing', 'Boing']],
    comp: [['igual', 'es igual a'], ['distinto', 'es distinto de'], ['mayor', 'es mayor que'], ['menor', 'es menor que'], ['contiene', 'contiene el texto']],
    oper: [['sumar', 'más (+)'], ['restar', 'menos (−)'], ['multiplicar', 'por (×)'], ['dividir', 'entre (÷)'], ['resto', 'resto de dividir entre']],
    modo: [['alternar', 'Alternar'], ['mostrar', 'Mostrar'], ['ocultar', 'Ocultar']],
    cols: [['2', '2 columnas'], ['3', '3 columnas']],
    nivel: [['1', 'Muy grande'], ['2', 'Grande'], ['3', 'Mediano']],
    destino: [['arriba', 'Arriba'], ['abajo', 'Abajo']]
  };
  function par(clave) { return OPC[clave].map(function (p) { return p[0]; }); }
  function lbl(clave) { var o = {}; OPC[clave].forEach(function (p) { o[p[0]] = p[1]; }); return o; }
  /* Constructores de parámetro (av = «más opciones», dentro de un desplegable) */
  function S(k, nombre, opc, def, av) { return { k: k, t: 'sel', op: par(opc), lbl: lbl(opc), def: def, nombre: nombre, av: !!av }; }
  function T(k, nombre, def, ex) { return Object.assign({ k: k, t: 'texto', nombre: nombre, def: def == null ? '' : def }, ex || {}); }
  function A(k, nombre, def, ex) { return Object.assign({ k: k, t: 'area', nombre: nombre, def: def == null ? '' : def }, ex || {}); }
  function K(k, nombre, def, ex) { return Object.assign({ k: k, t: 'color', nombre: nombre, def: def == null ? '' : def }, ex || {}); }
  function N(k, nombre, def, min, max) { return { k: k, t: 'num', nombre: nombre, def: String(def), min: min, max: max }; }
  var NOMBRE = { k: 'nombre', t: 'nombre', nombre: 'Nombre (para que otros bloques lo usen)', def: '', av: true };
  function REF(k) { return { k: k, t: 'ref', req: true, def: '', nombre: 'Elemento' }; }
  function VAR(k, nombre) { return { k: k, t: 'var', req: true, def: 'puntos', nombre: nombre || 'Variable' }; }
  function req(p) { p.req = true; return p; }

  var ACCIONES = ['mostrar_mensaje', 'cambiar_fondo', 'cambiar_texto', 'cambiar_color', 'mostrar_ocultar', 'animar', 'sonido', 'sumar', 'poner', 'cambiar_imagen', 'azar', 'calcular', 'guardar_texto', 'repetir_acciones'];
  var ACC_SI = ACCIONES.concat(['si']);
  var CONTENIDO = ['titulo', 'parrafo', 'imagen', 'boton', 'fondo', 'color_texto', 'tema', 'lista', 'enlace', 'caja', 'columnas', 'repetir',
    'separador', 'variable', 'entrada', 'casilla', 'mostrar_variable', 'temporizador', 'icono'];
  var KP = ['kids', 'pro'];
  var EVT = ['al_pulsar', 'al_cambiar', 'temporizador', 'si', 'repetir_acciones'];
  var IMG_LBL = (function () { var o = {}; Object.keys(IMAGENES).forEach(function (k) { o[k] = IMAGENES[k][1]; }); return o; })();
  function ICO(k, nombre, def) { return { k: k, t: 'sel', ico: true, op: [''].concat(Object.keys(ICONOS)), lbl: ICO_LBL, def: def || '', nombre: nombre }; }

  var BLOQUES = {
    inicio: { cat: 'evento', etiqueta: 'Al abrir la página', ayuda: 'Todo lo que cuelgue de aquí forma tu página.', etapas: KP, raiz: true, hijos: CONTENIDO, params: [] },

    titulo: { cat: 'texto', etiqueta: 'Título', ayuda: 'Un título grande.', etapas: KP, params: [
      req(T('texto', 'Texto', 'Mi título')), S('nivel', 'Tamaño', 'nivel', '1'), S('alineacion', 'Alineación', 'alin', 'izquierda'),
      K('color', 'Color del texto', '', { opc: true }), S('fuente', 'Letra', 'fuente', 'jakarta', true), S('animacion', 'Animación', 'anim', 'ninguna', true), NOMBRE] },
    parrafo: { cat: 'texto', etiqueta: 'Párrafo', ayuda: 'Un texto más largo.', etapas: KP, params: [
      req(A('texto', 'Texto', 'Escribe aquí tu texto.')), S('tamano', 'Tamaño', 'tam', 'normal'), S('alineacion', 'Alineación', 'alin', 'izquierda'),
      K('color', 'Color del texto', '', { opc: true }), S('negrita', 'Negrita', 'si', 'no', true), S('cursiva', 'Cursiva', 'si', 'no', true),
      S('fuente', 'Letra', 'fuente', 'jakarta', true), S('animacion', 'Animación', 'anim', 'ninguna', true), NOMBRE] },
    imagen: { cat: 'media', etiqueta: 'Imagen', ayuda: 'Elige un dibujo de la biblioteca.', etapas: KP, params: [
      { k: 'fuente', t: 'sel', dib: true, req: true, op: Object.keys(IMAGENES), lbl: IMG_LBL, def: 'gato', nombre: 'Dibujo' },
      S('tamano', 'Tamaño', 'tam', 'normal'), S('alineacion', 'Alineación', 'alin', 'izquierda'), S('forma', 'Marco', 'forma', 'cuadrada', true),
      T('alt', 'Descripción (para quien no la ve)', '', { av: true }), S('animacion', 'Animación', 'anim', 'ninguna', true), NOMBRE] },
    boton: { cat: 'accion', etiqueta: 'Botón', ayuda: 'Un botón. Añade «Al pulsar» para que haga cosas.', etapas: KP, hijos: ['al_pulsar'], params: [
      req(T('texto', 'Texto del botón', 'Púlsame')), ICO('icono', 'Icono del botón'), K('color', 'Color', '#5B14C8'), S('tamano', 'Tamaño', 'tam', 'normal'),
      S('forma', 'Forma', 'formaBoton', 'pildora', true), S('animacion', 'Animación', 'anim', 'ninguna', true), NOMBRE] },
    fondo: { cat: 'estilo', etiqueta: 'Fondo de la página', ayuda: 'Color liso, dos colores, puntos o rayas.', etapas: KP, params: [
      req(K('color', 'Color', '#FFE9A8')), S('tipo', 'Tipo', 'fondoTipo', 'liso'), K('color2', 'Segundo color', '#FFFFFF', { opc: true })] },
    color_texto: { cat: 'estilo', etiqueta: 'Color del texto', ayuda: 'Cambia el color de las letras de toda la página.', etapas: KP, params: [
      req(K('color', 'Color', '#1D1744'))] },
    tema: { cat: 'estilo', etiqueta: 'Estilo de la página', ayuda: 'Letra, tamaño, ancho y espacio de toda la página.', etapas: KP, params: [
      S('fuente', 'Letra', 'fuente', 'jakarta'), S('tamano', 'Tamaño del texto', 'tam', 'normal'), S('alineacion', 'Alineación', 'alin', 'izquierda'),
      S('ancho', 'Ancho de la página', 'ancho', 'medio'), S('espaciado', 'Espacio entre bloques', 'esp', 'normal')] },
    lista: { cat: 'texto', etiqueta: 'Lista', ayuda: 'Un elemento por línea.', etapas: KP, params: [
      req(A('items', 'Elementos (uno por línea)', 'Uno\nDos\nTres')), S('estilo', 'Marcas', 'listaEstilo', 'puntos'), K('color', 'Color', '', { opc: true }), NOMBRE] },
    enlace: { cat: 'media', etiqueta: 'Enlace interno', ayuda: 'Salta a otra parte de la misma página.', etapas: ['pro'], params: [
      req(T('texto', 'Texto', 'Ir arriba')), req(S('destino', 'Destino', 'destino', 'arriba'))] },
    caja: { cat: 'estructura', etiqueta: 'Caja', ayuda: 'Agrupa bloques con un fondo y un marco.', etapas: KP, hijos: CONTENIDO, params: [
      K('color', 'Color de la caja', '#F3EEFF'), S('borde', 'Borde', 'borde', 'no'), S('redondeo', 'Esquinas', 'redondeo', 'medio'),
      S('sombra', 'Sombra', 'sombra', 'no', true), S('relleno', 'Espacio interior', 'relleno', 'normal', true), S('alineacion', 'Alineación', 'alin', 'izquierda', true), NOMBRE] },
    columnas: { cat: 'estructura', etiqueta: 'Columnas', ayuda: 'Cada bloque de dentro va en su columna.', etapas: ['pro'], hijos: CONTENIDO, params: [
      S('n', 'Columnas', 'cols', '2')] },
    repetir: { cat: 'control', etiqueta: 'Repetir', ayuda: 'Repite lo de dentro varias veces.', etapas: ['pro'], hijos: CONTENIDO, params: [
      req(N('veces', 'Veces (1 a 12)', 3, 1, 12))] },
    separador: { cat: 'estructura', etiqueta: 'Línea', ayuda: 'Una línea que separa partes.', etapas: ['pro'], params: [
      K('color', 'Color', '', { opc: true })] },

    variable: { cat: 'datos', etiqueta: 'Variable', ayuda: 'Crea una variable con un valor inicial. Sirve de contador o memoria.', etapas: ['pro'], params: [
      VAR('variable', 'Nombre'), T('valor', 'Valor inicial', '0')] },
    entrada: { cat: 'datos', etiqueta: 'Campo de texto', ayuda: 'El visitante escribe y se guarda en una variable.', etapas: ['pro'], hijos: ['al_cambiar'], params: [
      VAR('variable', 'Guardar en la variable'), req(T('etiqueta', 'Etiqueta', 'Tu nombre')), T('guia', 'Texto de ayuda', '', { av: true }), NOMBRE] },
    casilla: { cat: 'datos', etiqueta: 'Casilla', ayuda: 'Marcada vale 1; sin marcar vale 0.', etapas: ['pro'], hijos: ['al_cambiar'], params: [
      VAR('variable', 'Guardar en la variable'), req(T('etiqueta', 'Etiqueta', 'Me gusta')), NOMBRE] },
    mostrar_variable: { cat: 'datos', etiqueta: 'Mostrar variable', ayuda: 'Enseña el valor de una variable en la página.', etapas: ['pro'], params: [
      VAR('variable', 'Variable'), T('etiqueta', 'Etiqueta', 'Puntos'), S('tamano', 'Tamaño', 'tam', 'grande'), NOMBRE] },
    temporizador: { cat: 'control', etiqueta: 'Cada cierto tiempo', ayuda: 'Repite sus acciones cada N segundos.', etapas: ['pro'], hijos: ACC_SI, params: [
      req(N('cada', 'Cada cuántos segundos (1 a 60)', 5, 1, 60))] },

    icono: { cat: 'media', etiqueta: 'Icono', ayuda: 'Un icono de la biblioteca de Placeta Junior.', etapas: KP, params: [
      req(ICO('icono', 'Icono', 'estrella')), K('color', 'Color', '#5B14C8'), S('tamano', 'Tamaño', 'tam', 'grande'), S('alineacion', 'Alineación', 'alin', 'izquierda'),
      S('animacion', 'Animación', 'anim', 'ninguna', true), NOMBRE] },

    al_pulsar: { cat: 'evento', etiqueta: 'Al pulsar', ayuda: 'Lo que ocurre al pulsar el botón.', etapas: KP, soloEn: ['boton'], hijos: ACC_SI, params: [] },
    al_cambiar: { cat: 'evento', etiqueta: 'Al cambiar', ayuda: 'Lo que ocurre cuando cambia el campo o la casilla.', etapas: ['pro'], soloEn: ['entrada', 'casilla'], hijos: ACC_SI, params: [] },
    si: { cat: 'control', etiqueta: 'Si…', ayuda: 'Solo hace lo de dentro si se cumple la condición.', etapas: ['pro'], soloEn: EVT, hijos: ACC_SI, params: [
      VAR('variable', 'Si la variable'), S('comparador', 'Condición', 'comp', 'mayor'), req(T('valor', 'Valor', '10'))] },

    mostrar_mensaje: { cat: 'accion', etiqueta: 'Mostrar mensaje', ayuda: 'Enseña un mensaje. Puedes usar {variable}.', etapas: KP, soloEn: EVT, params: [
      req(T('texto', 'Mensaje', '¡Hola!'))] },
    cambiar_fondo: { cat: 'estilo', etiqueta: 'Cambiar fondo', ayuda: 'Cambia el color de la página.', etapas: KP, soloEn: EVT, params: [
      req(K('color', 'Color', '#BFE3FF'))] },
    cambiar_texto: { cat: 'accion', etiqueta: 'Cambiar texto de…', ayuda: 'Cambia el texto de un elemento con nombre.', etapas: KP, soloEn: EVT, params: [
      REF('objetivo'), req(T('texto', 'Nuevo texto', '¡Cambiado!'))] },
    cambiar_color: { cat: 'estilo', etiqueta: 'Cambiar color de…', ayuda: 'Cambia el color de un elemento con nombre.', etapas: ['pro'], soloEn: EVT, params: [
      REF('objetivo'), req(K('color', 'Color', '#E0388A'))] },
    mostrar_ocultar: { cat: 'accion', etiqueta: 'Mostrar u ocultar…', ayuda: 'Muestra, oculta o alterna un elemento con nombre.', etapas: KP, soloEn: EVT, params: [
      REF('objetivo'), S('modo', 'Qué hacer', 'modo', 'alternar')] },
    animar: { cat: 'accion', etiqueta: 'Animar…', ayuda: 'Anima un elemento con nombre.', etapas: KP, soloEn: EVT, params: [
      REF('objetivo'), S('animacion', 'Animación', 'anim', 'rebotar')] },
    sonido: { cat: 'accion', etiqueta: 'Hacer sonido', ayuda: 'Reproduce un sonido corto.', etapas: KP, soloEn: EVT, params: [
      S('sonido', 'Sonido', 'sonido', 'ding')] },
    sumar: { cat: 'datos', etiqueta: 'Sumar a variable', ayuda: 'Suma (o resta) un número a una variable.', etapas: ['pro'], soloEn: EVT, params: [
      VAR('variable', 'Variable'), req(N('cantidad', 'Cantidad (−99 a 99)', 1, -99, 99))] },
    cambiar_imagen: { cat: 'media', etiqueta: 'Cambiar dibujo de…', ayuda: 'Cambia el dibujo de una imagen con nombre.', etapas: KP, soloEn: EVT, params: [
      REF('objetivo'), { k: 'fuente', t: 'sel', dib: true, req: true, op: Object.keys(IMAGENES), lbl: IMG_LBL, def: 'estrella', nombre: 'Nuevo dibujo' }] },
    azar: { cat: 'datos', etiqueta: 'Número al azar', ayuda: 'Guarda en una variable un número al azar entre dos valores. Sirve para dados y sorteos.', etapas: ['pro'], soloEn: EVT, params: [
      VAR('variable', 'Guardar en la variable'), req(N('min', 'Desde', 1, -99, 999)), req(N('max', 'Hasta', 6, -99, 999))] },
    calcular: { cat: 'datos', etiqueta: 'Calcular', ayuda: 'Hace una operación con una variable: sumar, restar, multiplicar, dividir o el resto. El número puede ser otra variable: {precio}.', etapas: ['pro'], soloEn: EVT, params: [
      VAR('variable', 'Variable'), S('operacion', 'Operación', 'oper', 'multiplicar'), req(T('valor', 'Número o {variable}', '2'))] },
    guardar_texto: { cat: 'datos', etiqueta: 'Guardar texto', ayuda: 'Guarda en una variable un texto que puede unir otras: {nombre} tiene {edad} años.', etapas: ['pro'], soloEn: EVT, params: [
      VAR('variable', 'Guardar en la variable'), req(T('texto', 'Texto', 'Hola {nombre}'))] },
    repetir_acciones: { cat: 'control', etiqueta: 'Repetir acciones', ayuda: 'Hace las acciones de dentro varias veces seguidas.', etapas: ['pro'], soloEn: EVT, hijos: ACC_SI, params: [
      req(N('veces', 'Veces (1 a 20)', 3, 1, 20))] },
    poner: { cat: 'datos', etiqueta: 'Poner variable a…', ayuda: 'Da un valor a una variable.', etapas: ['pro'], soloEn: EVT, params: [
      VAR('variable', 'Variable'), T('valor', 'Valor', '0')] }
  };

  /* ¿Se puede usar este bloque con esta lista de permitidos? (vacía = todos) */
  function permitido(tipo, lista, vistos) {
    var d = BLOQUES[tipo];
    if (!d) return false;
    if (tipo === 'inicio' || !lista || !lista.length) return true;
    if (lista.indexOf(tipo) >= 0) return true;
    vistos = vistos || {};
    if (vistos[tipo]) return false;
    vistos[tipo] = true;
    if (!d.soloEn) return false;
    if (ACCIONES.indexOf(tipo) >= 0 && lista.some(function (t) { return ACCIONES.indexOf(t) >= 0; })) return false; // si el docente elige acciones concretas, solo esas
    return d.soloEn.some(function (p) { return permitido(p, lista, vistos); });
  }
  function catalogo(etapa, permitidos) {
    var e = etapa === 'pro' ? 'pro' : 'kids';
    return Object.keys(BLOQUES).filter(function (t) { return BLOQUES[t].etapas.indexOf(e) >= 0 && permitido(t, permitidos); });
  }

  /* ── Utilidades ── */
  function esObj(x) { return x && typeof x === 'object' && !Array.isArray(x); }
  function texto(x) { return typeof x === 'string' ? x.slice(0, MAX_TEXTO) : (typeof x === 'number' ? String(x) : ''); }
  var _id = 0;
  function nuevoId() { _id += 1; return 'b' + Date.now().toString(36).slice(-4) + _id.toString(36); }

  function paramValido(def, valor, ctx) {
    var v = valor == null ? '' : String(valor);
    switch (def.t) {
      case 'color': return v === '' ? !!def.opc : HEX.test(v);
      case 'sel': return def.op.indexOf(v) >= 0;
      case 'num': { var n = Number(v); return v.trim() !== '' && Number.isInteger(n) && n >= (def.min != null ? def.min : 0) && n <= (def.max != null ? def.max : 999); }
      case 'var': return SLUG.test(v);
      case 'nombre': return v === '' || SLUG.test(v);
      case 'ref': return ctx && ctx.nombres ? !!ctx.nombres[v] : v !== '';
      default: return v.trim().length > 0;
    }
  }
  /* Valor utilizable de un parámetro: si es inválido y no obligatorio, se usa el valor por defecto */
  function val(b, k) {
    var d = BLOQUES[b.tipo].params.filter(function (p) { return p.k === k; })[0];
    if (!d) return '';
    var v = (b.params || {})[k];
    if (v != null && paramValido(d, v, null)) return String(v);
    return d.def == null ? '' : String(d.def);
  }

  /* ── Saneado: lo que llega del navegador o del servidor se normaliza SIEMPRE ── */
  function sanear(programa) {
    var total = 0, errores = [];
    function nodo(b, prof) {
      if (!esObj(b) || typeof b.tipo !== 'string' || !Object.prototype.hasOwnProperty.call(BLOQUES, b.tipo)) { errores.push('bloque_desconocido'); return null; }
      if (prof > MAX_PROFUNDIDAD) { errores.push('demasiado_profundo'); return null; }
      if (total >= MAX_BLOQUES) { errores.push('demasiados_bloques'); return null; }
      total += 1;
      var p0, def = BLOQUES[b.tipo], params = {}, src = esObj(b.params) ? b.params : {};
      def.params.forEach(function (p) { if (src[p.k] != null) params[p.k] = texto(src[p.k]); });
      if (params.fuente) { var mig = (p0 = def.params.filter(function (p) { return p.k === 'fuente'; })[0]) && p0.dib ? IMG_ANTIGUAS : FUENTES_ANTIGUAS; if (mig[params.fuente]) params.fuente = mig[params.fuente]; }
      var hijos = [];
      if (Array.isArray(b.hijos)) b.hijos.forEach(function (h) { var n = nodo(h, prof + 1); if (n) hijos.push(n); });
      return { id: typeof b.id === 'string' && /^[\w-]{1,24}$/.test(b.id) ? b.id : nuevoId(), tipo: b.tipo, params: params, hijos: hijos };
    }
    var lista = [];
    if (esObj(programa) && Array.isArray(programa.bloques)) programa.bloques.forEach(function (b) { var n = nodo(b, 1); if (n) lista.push(n); });
    return { programa: { bloques: lista }, total: total, errores: errores };
  }

  /* ── Análisis ── */
  var ESTILOS_CLAVES = ['nivel', 'tamano', 'alineacion', 'fuente', 'animacion', 'negrita', 'cursiva', 'forma', 'borde', 'redondeo', 'sombra', 'relleno', 'estilo'];
  function estiloDe(b) {
    var e = {};
    BLOQUES[b.tipo].params.forEach(function (p) {
      if (p.k === 'fuente' && !p.dib) { if (paramValido(p, (b.params || {}).fuente, null)) e.fuente = b.params.fuente; }
      else if (ESTILOS_CLAVES.indexOf(p.k) >= 0) e[p.k] = val(b, p.k);
      if (p.k === 'color' && p.opc && HEX.test((b.params || {}).color || '')) e.color = b.params.color;
    });
    return e;
  }

  function analizar(programa) {
    var todos = [];
    (function rec(l) { l.forEach(function (b) { todos.push(b); rec(b.hijos || []); }); })(programa.bloques);

    function padreValido(padre, b) {
      var d = BLOQUES[b.tipo];
      if (padre === null) return b.tipo === 'inicio';
      if (d.raiz) return false;
      if (d.soloEn) return d.soloEn.indexOf(padre.tipo) >= 0;
      var pd = BLOQUES[padre.tipo];
      return !!(pd.hijos && pd.hijos.indexOf(b.tipo) >= 0);
    }

    /* Una pasada. Con nombres=null solo recoge los nombres existentes; con nombres, valida las referencias. */
    function correr(nombres) {
      var estado = {}, conectados = [], names = {};
      var salida = { fondo: '', fondo2: '', fondoTipo: 'liso', colorTexto: '', tema: {}, variables: {}, nodos: [], nombres: names };
      todos.forEach(function (b) { estado[b.id] = { tipo: b.tipo, conectado: false, completo: false, ejecutable: false, motivo: 'suelto' }; });
      var ctx = { nombres: nombres };

      function completo(b) { return BLOQUES[b.tipo].params.every(function (p) { return !p.req || paramValido(p, (b.params || {})[p.k], ctx); }); }
      function base(b, tipo, extra) {
        var n = { tipo: tipo, origen: b.id, estilo: estiloDe(b) };
        var nm = (b.params || {}).nombre;
        if (nm && SLUG.test(nm)) { n.nombre = nm; names[nm] = tipo; }
        return Object.assign(n, extra || {});
      }
      function ejecutar(b, padre, destino) {
        var st = estado[b.id];
        if (!padreValido(padre, b)) return;
        st.conectado = true;
        st.completo = completo(b);
        if (!st.completo) {
          st.motivo = ctx.nombres && BLOQUES[b.tipo].params.some(function (p) { return p.t === 'ref' && !paramValido(p, (b.params || {})[p.k], ctx); }) ? 'sin_destino' : 'incompleto';
          return;
        }
        var p = b.params || {};
        function hijos(dest) { (b.hijos || []).forEach(function (h) { ejecutar(h, b, dest); }); }
        function ok() { st.ejecutable = true; st.motivo = 'ok'; }
        function conAcciones(nodo) { ok(); destino.push(nodo); (b.hijos || []).forEach(function (h) { ejecutar(h, b, nodo.acciones); }); }
        switch (b.tipo) {
          case 'inicio': ok(); hijos(destino); break;
          case 'titulo': ok(); destino.push(base(b, 'titulo', { texto: p.texto, nivel: val(b, 'nivel') })); break;
          case 'parrafo': ok(); destino.push(base(b, 'parrafo', { texto: p.texto })); break;
          case 'imagen': ok(); destino.push(base(b, 'imagen', { fuente: p.fuente, alt: p.alt || '' })); break;
          case 'lista': ok(); destino.push(base(b, 'lista', { items: String(p.items).split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 40) })); break;
          case 'enlace': ok(); destino.push(base(b, 'enlace', { texto: p.texto, destino: p.destino })); break;
          case 'separador': ok(); destino.push(base(b, 'separador', {})); break;
          case 'fondo': ok(); salida.fondo = p.color; salida.fondoTipo = val(b, 'tipo'); salida.fondo2 = HEX.test(p.color2 || '') ? p.color2 : ''; break;
          case 'color_texto': ok(); salida.colorTexto = p.color; break;
          case 'tema': ok(); salida.tema = { fuente: val(b, 'fuente'), tamano: val(b, 'tamano'), alineacion: val(b, 'alineacion'), ancho: val(b, 'ancho'), espaciado: val(b, 'espaciado') }; break;
          case 'variable': ok(); salida.variables[p.variable] = p.valor == null ? '0' : p.valor; break;
          case 'mostrar_variable': ok(); destino.push(base(b, 'var', { variable: p.variable, etiqueta: p.etiqueta || '' })); break;
          case 'boton': conAcciones(base(b, 'boton', { texto: p.texto, icono: val(b, 'icono'), color: val(b, 'color'), acciones: [] })); break;
          case 'entrada': conAcciones(base(b, 'entrada', { variable: p.variable, etiqueta: p.etiqueta, guia: p.guia || '', acciones: [] })); break;
          case 'casilla': conAcciones(base(b, 'casilla', { variable: p.variable, etiqueta: p.etiqueta, acciones: [] })); break;
          case 'temporizador': conAcciones(base(b, 'temporizador', { cada: Number(p.cada), acciones: [] })); break;
          case 'al_pulsar': case 'al_cambiar': ok(); hijos(destino); break;
          case 'si': { ok(); var a = { tipo: 'si', variable: p.variable, comparador: val(b, 'comparador'), valor: p.valor, acciones: [] }; destino.push(a); hijos(a.acciones); break; }
          case 'mostrar_mensaje': ok(); destino.push({ tipo: 'mensaje', texto: p.texto }); break;
          case 'cambiar_fondo': ok(); destino.push({ tipo: 'fondo', color: p.color }); break;
          case 'cambiar_texto': ok(); destino.push({ tipo: 'texto', objetivo: p.objetivo, texto: p.texto }); break;
          case 'cambiar_color': ok(); destino.push({ tipo: 'color', objetivo: p.objetivo, color: p.color }); break;
          case 'mostrar_ocultar': ok(); destino.push({ tipo: 'ocultar', objetivo: p.objetivo, modo: val(b, 'modo') }); break;
          case 'animar': ok(); destino.push({ tipo: 'animar', objetivo: p.objetivo, animacion: val(b, 'animacion') }); break;
          case 'sonido': ok(); destino.push({ tipo: 'sonido', sonido: val(b, 'sonido') }); break;
          case 'sumar': ok(); destino.push({ tipo: 'sumar', variable: p.variable, cantidad: Number(p.cantidad) }); break;
          case 'icono': ok(); destino.push(base(b, 'icono', { icono: p.icono, color: val(b, 'color') })); break;
          case 'cambiar_imagen': ok(); destino.push({ tipo: 'imagen', objetivo: p.objetivo, fuente: p.fuente }); break;
          case 'calcular': ok(); destino.push({ tipo: 'calcular', variable: p.variable, operacion: val(b, 'operacion'), valor: p.valor }); break;
          case 'guardar_texto': ok(); destino.push({ tipo: 'guardar_texto', variable: p.variable, texto: p.texto }); break;
          case 'repetir_acciones': { ok(); var ra = { tipo: 'repetir', veces: Math.max(1, Math.min(20, Number(p.veces) || 1)), acciones: [] }; destino.push(ra); hijos(ra.acciones); break; }
          case 'azar': { ok(); var lo = Number(p.min), hi = Number(p.max); destino.push({ tipo: 'azar', variable: p.variable, min: Math.min(lo, hi), max: Math.max(lo, hi) }); break; }
          case 'poner': ok(); destino.push({ tipo: 'poner', variable: p.variable, valor: p.valor == null ? '' : p.valor }); break;
          case 'caja': { ok(); var cj = base(b, 'caja', { color: val(b, 'color'), hijos: [] }); destino.push(cj); hijos(cj.hijos); break; }
          case 'columnas': { ok(); var cl = base(b, 'columnas', { n: Number(val(b, 'n')), hijos: [] }); destino.push(cl); hijos(cl.hijos); break; }
          case 'repetir': { ok(); var veces = Math.max(1, Math.min(12, parseInt(p.veces, 10) || 1)); for (var i = 0; i < veces; i++) hijos(destino); break; }
          default: break;
        }
      }
      programa.bloques.forEach(function (b) { ejecutar(b, null, salida.nodos); });
      todos.forEach(function (b) { if (estado[b.id].conectado) conectados.push(b); });
      return { estado: estado, salida: salida, conectados: conectados };
    }

    var primera = correr(null);
    var segunda = correr(primera.salida.nombres);
    return { estado: segunda.estado, salida: segunda.salida, todos: todos, conectados: segunda.conectados };
  }

  /* ── Motor de acciones: puro y autocontenido (se copia tal cual a la página exportada) ── */
  function motor() {
    function plantilla(t, v) { return String(t).replace(/\{([a-z][a-z0-9_]{0,15})\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(v, k) ? String(v[k]) : m; }); }
    function cond(a, op, b) {
      var x = Number(a), y = Number(b), num = String(a) !== '' && String(b) !== '' && !isNaN(x) && !isNaN(y);
      if (op === 'mayor') return num ? x > y : String(a) > String(b);
      if (op === 'menor') return num ? x < y : String(a) < String(b);
      var ta = String(a).trim().toLowerCase(), tb = String(b).trim().toLowerCase();
      if (op === 'contiene') return ta.indexOf(tb) >= 0;
      var igual = num ? x === y : ta === tb;
      return op === 'distinto' ? !igual : igual;
    }
    function estadoInicial(salida) {
      var v = {};
      Object.keys(salida.variables || {}).forEach(function (k) { v[k] = salida.variables[k]; });
      return { vars: v, textos: {}, colores: {}, ocultos: {}, fondo: null, mensaje: null };
    }
    function aplicar(acs, st, ef) {
      (acs || []).forEach(function (a) {
        switch (a.tipo) {
          case 'mensaje': st.mensaje = plantilla(a.texto, st.vars); ef.push({ t: 'mensaje', v: st.mensaje }); break;
          case 'fondo': st.fondo = a.color; ef.push({ t: 'fondo', v: a.color }); break;
          case 'texto': st.textos[a.objetivo] = plantilla(a.texto, st.vars); ef.push({ t: 'texto', n: a.objetivo, v: st.textos[a.objetivo] }); break;
          case 'color': st.colores[a.objetivo] = a.color; ef.push({ t: 'color', n: a.objetivo, v: a.color }); break;
          case 'ocultar': { var o = !!st.ocultos[a.objetivo], nv = a.modo === 'mostrar' ? false : a.modo === 'ocultar' ? true : !o; st.ocultos[a.objetivo] = nv; ef.push({ t: 'ocultar', n: a.objetivo, v: nv }); break; }
          case 'animar': ef.push({ t: 'animar', n: a.objetivo, v: a.animacion }); break;
          case 'sonido': ef.push({ t: 'sonido', v: a.sonido }); break;
          case 'sumar': { var x = Number(st.vars[a.variable]); x = (isNaN(x) ? 0 : x) + Number(a.cantidad); st.vars[a.variable] = x; ef.push({ t: 'variable', n: a.variable, v: x }); break; }
          case 'imagen': ef.push({ t: 'imagen', n: a.objetivo, v: a.fuente }); break;
          case 'azar': { var r = a.min + Math.floor(Math.random() * (a.max - a.min + 1)); st.vars[a.variable] = r; ef.push({ t: 'variable', n: a.variable, v: r }); break; }
          case 'poner': st.vars[a.variable] = plantilla(a.valor, st.vars); ef.push({ t: 'variable', n: a.variable, v: st.vars[a.variable] }); break;
          case 'si': if (cond(Object.prototype.hasOwnProperty.call(st.vars, a.variable) ? st.vars[a.variable] : 0, a.comparador, plantilla(a.valor, st.vars))) aplicar(a.acciones, st, ef); break;
          case 'repetir': for (var ri = 0; ri < a.veces && ef.length < 400; ri++) aplicar(a.acciones, st, ef); break;
          case 'guardar_texto': st.vars[a.variable] = plantilla(a.texto, st.vars); ef.push({ t: 'variable', n: a.variable, v: st.vars[a.variable] }); break;
          case 'calcular': {
            var c0 = Number(st.vars[a.variable]), c1 = Number(plantilla(a.valor, st.vars)); c0 = isNaN(c0) ? 0 : c0; c1 = isNaN(c1) ? 0 : c1;
            var cr = a.operacion === 'sumar' ? c0 + c1 : a.operacion === 'restar' ? c0 - c1 : a.operacion === 'multiplicar' ? c0 * c1 : a.operacion === 'dividir' ? (c1 === 0 ? c0 : c0 / c1) : (c1 === 0 ? c0 : c0 % c1);
            cr = Math.round(cr * 100) / 100; st.vars[a.variable] = cr; ef.push({ t: 'variable', n: a.variable, v: cr }); break;
          }
          default: break;
        }
      });
    }
    function sonar(tipo) {
      try {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return;
        var c = sonar.c || (sonar.c = new C());
        var notas = { pip: [[880, 0.1]], ding: [[1320, 0.18]], tada: [[523, 0.12], [659, 0.12], [784, 0.3]], boing: [[220, 0.08], [330, 0.12], [180, 0.2]] }[tipo] || [[660, 0.1]];
        var t = c.currentTime;
        notas.forEach(function (n) {
          var o = c.createOscillator(), g = c.createGain();
          o.type = 'sine'; o.frequency.value = n[0];
          g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + n[1]);
          o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + n[1]); t += n[1];
        });
      } catch (e) { /* sin audio */ }
    }
    return { plantilla: plantilla, cond: cond, estadoInicial: estadoInicial, aplicar: aplicar, sonar: sonar };
  }
  var M = motor();

  /* Simula qué pasaría al pulsar cada botón, cambiar cada campo… Sirve para comprobar el RESULTADO. */
  function recorrerNodos(nodos, fn) { nodos.forEach(function (n) { fn(n); if (n.hijos) recorrerNodos(n.hijos, fn); }); }
  function simular(salida) {
    var observados = [], porNodo = [];
    recorrerNodos(salida.nodos, function (n) {
      if (!n.acciones || !n.acciones.length) return;
      var st = M.estadoInicial(salida), ef = [];
      if (n.tipo === 'entrada') st.vars[n.variable] = 'prueba';
      if (n.tipo === 'casilla') st.vars[n.variable] = 1;
      M.aplicar(n.acciones, st, ef);
      porNodo.push({ origen: n.origen, tipo: n.tipo, efectos: ef });
      ef.forEach(function (e) { observados.push(e.t); });
    });
    return { observados: observados, porNodo: porNodo };
  }

  /* Fondo como valor CSS (lo comparten la vista previa y la página exportada) */
  function fondoCSS(s) {
    var c = HEX.test(s.fondo) ? s.fondo : '#FFFFFF', c2 = HEX.test(s.fondo2) ? s.fondo2 : '#FFFFFF';
    if (s.fondoTipo === 'degradado') return 'linear-gradient(135deg,' + c + ' 0 50%,' + c2 + ' 50% 100%)';
    if (s.fondoTipo === 'puntos') return 'radial-gradient(' + c2 + ' 2.5px,transparent 3px) 0 0/26px 26px,' + c;
    if (s.fondoTipo === 'rayas') return 'repeating-linear-gradient(45deg,' + c + ' 0 14px,' + c2 + ' 14px 28px)';
    return HEX.test(s.fondo) ? c : '#F7F6FD';
  }

  /* CSS de la página generada: solo clases con valores de listas cerradas */
  /* Tipografías del motor: Plus Jakarta Sans por defecto; Fredoka One y Patrick Hand si se eligen. Nunca Arial. */
  var CSS_PAGINA = '@font-face{font-family:"PJW Jakarta";src:url(/fonts/plus_jakarta_regular.woff2) format("woff2");font-weight:400 500;font-display:swap}@font-face{font-family:"PJW Jakarta";src:url(/fonts/plus_jakarta_bold.woff2) format("woff2");font-weight:600 800;font-display:swap}' +
    '@font-face{font-family:"PJW Fredoka";src:url(/fonts/fredoka_one.woff2) format("woff2");font-display:swap}@font-face{font-family:"PJW Patrick";src:url(/fonts/patrick-hand-latin-ext-400.woff2) format("woff2");unicode-range:U+0100-024F,U+1E00-1EFF;font-display:swap}@font-face{font-family:"PJW Patrick";src:url(/fonts/patrick-hand-latin-400.woff2) format("woff2");unicode-range:U+0000-00FF,U+2000-206F;font-display:swap}' +
    'html{scroll-behavior:smooth}body{margin:0;padding:clamp(14px,4vw,32px);font:18px/1.6 "PJW Jakarta","Plus Jakarta Sans","Segoe UI",Roboto,"Helvetica Neue",sans-serif;color:#1D1744;min-height:100vh;overflow-wrap:anywhere}*{box-sizing:border-box}' +
    '.pv-raiz{margin:0 auto;max-width:720px;display:flex;flex-direction:column;gap:16px}.pv-ancho-estrecho{max-width:520px}.pv-ancho-ancho{max-width:1000px}' +
    '.pv-esp-compacto{gap:4px}.pv-esp-amplio{gap:24px}' +
    '.pv-f-jakarta{font-family:"PJW Jakarta","Plus Jakarta Sans",sans-serif}.pv-f-fredoka,.pv-f-fredoka h1,.pv-f-fredoka h2,.pv-f-fredoka h3{font-family:"PJW Fredoka","Fredoka One",sans-serif;font-weight:400}.pv-f-patrick,.pv-f-patrick h1,.pv-f-patrick h2,.pv-f-patrick h3{font-family:"PJW Patrick","Patrick Hand",cursive;font-weight:400}' +
    '.pv-ico{display:block;width:96px;height:96px}.pv-ico.pv-t-peque{width:48px;height:48px}.pv-ico.pv-t-grande{width:140px;height:140px}.pv-ico.pv-t-enorme{width:220px;height:220px;max-width:100%}.pv-ico.pv-a-centro{margin-inline:auto}.pv-ico.pv-a-derecha{margin-left:auto}' +
    '.pv-boton{display:inline-flex;align-items:center;gap:10px}.pv-boton .pv-bico{width:1.3em;height:1.3em;flex:none}' +
    '.pv-a-centro{text-align:center}.pv-a-derecha{text-align:right}.pv-a-izquierda{text-align:left}' +
    '.pv-t-peque{font-size:.85em}.pv-t-grande{font-size:1.4em}.pv-t-enorme{font-size:2.2em;line-height:1.2}' +
    '.pv-negrita{font-weight:700}.pv-cursiva{font-style:italic}' +
    'h1,h2,h3,p,ul,ol{margin:0}h1,h2,h3{font-weight:800;letter-spacing:-.01em;text-wrap:balance}h1{font-size:clamp(1.7em,8vw,2.4em);line-height:1.15}h2{font-size:1.7em;line-height:1.2}h3{font-size:1.3em}' +
    '.pv-img{width:140px;height:140px;border-radius:24px;display:block;box-shadow:0 8px 20px rgba(29,23,68,.16)}.pv-forma-sin_marco.pv-img{box-shadow:none}.pv-img.pv-t-peque{width:70px;height:70px}.pv-img.pv-t-grande{width:200px;height:200px}.pv-img.pv-t-enorme{width:320px;height:320px;max-width:100%}' +
    '.pv-forma-redonda{border-radius:50%}.pv-forma-sin_marco{border-radius:0}.pv-img.pv-a-centro{margin-inline:auto}.pv-img.pv-a-derecha{margin-left:auto}' +
    '.pv-boton{font:inherit;font-weight:700;color:#fff;border:0;border-radius:99px;padding:12px 26px;min-height:48px;cursor:pointer;align-self:flex-start;box-shadow:0 5px 0 rgba(0,0,0,.25);transition:transform .12s,filter .12s,box-shadow .12s}.pv-boton:hover{filter:brightness(1.08);transform:translateY(-2px)}.pv-boton:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.25)}.pv-boton:focus-visible{outline:4px solid #FFD21F;outline-offset:3px}.pv-a-centro>.pv-boton,.pv-boton.pv-a-centro{align-self:center}.pv-a-derecha>.pv-boton,.pv-boton.pv-a-derecha{align-self:flex-end}' +
    '.pv-boton.pv-forma-cuadrado{border-radius:8px}.pv-boton.pv-t-peque{padding:6px 14px}.pv-boton.pv-t-grande{padding:14px 30px}.pv-boton.pv-t-enorme{padding:20px 40px}' +
    '.pv-caja{padding:18px;border-radius:22px;display:flex;flex-direction:column;gap:10px}.pv-r-no{border-radius:0}.pv-r-mucho{border-radius:30px}' +
    '.pv-b-fino{border:2px solid rgba(0,0,0,.35)}.pv-b-grueso{border:6px solid rgba(0,0,0,.35)}.pv-b-punteado{border:3px dotted rgba(0,0,0,.5)}' +
    '.pv-s-suave{box-shadow:0 6px 18px rgba(0,0,0,.18)}.pv-s-fuerte{box-shadow:6px 6px 0 rgba(0,0,0,.35)}.pv-p-grande{padding:28px}.pv-p-peque{padding:6px}' +
    '.pv-cols{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}.pv-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}' +
    '@media(max-width:520px){.pv-cols{grid-template-columns:1fr}}' +
    '.pv-lista{padding-left:1.4em}.pv-lista li{margin:4px 0}.pv-lista li::marker{color:#7A2BE6;font-weight:800}.pv-lista-sin{list-style:none;padding-left:0}hr.pv-sep{border:0;border-top:3px solid currentColor;opacity:.4;width:100%}' +
    '.pv-campo{display:flex;flex-direction:column;gap:4px}.pv-campo input[type=text]{font:inherit;padding:8px 12px;border-radius:10px;border:2px solid rgba(0,0,0,.3);max-width:360px}' +
    '.pv-check{display:flex;gap:8px;align-items:center}.pv-check input{width:22px;height:22px}' +
    '.pv-var{font-weight:800;align-self:flex-start;padding:8px 18px;border-radius:99px;background:rgba(255,255,255,.85);color:#1D1744;box-shadow:0 4px 14px rgba(29,23,68,.14)}.pv-a-centro>.pv-var,.pv-var.pv-a-centro{align-self:center}#pj-msg{margin-top:8px;padding:14px 18px;border-radius:20px;background:#fff;color:#1D1744;font-weight:800;border:3px solid #FFD21F;box-shadow:0 10px 26px rgba(29,23,68,.18);animation:pv-aparecer .4s both}.pv-vacio{margin:max(6px,3vh) auto 0;max-width:320px;text-align:center;padding:12px 16px;border:3px dashed #B9A8F0;border-radius:24px;color:#5B14C8;font:400 clamp(15px,3.2vh,20px)/1.25 "Fredoka One","Fredoka",system-ui,sans-serif}a{color:inherit}' +
    '[hidden]{display:none!important}' +
    '@keyframes pv-aparecer{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes pv-rebotar{0%,100%{transform:none}40%{transform:translateY(-22px)}60%{transform:translateY(-8px)}}' +
    '@keyframes pv-girar{to{transform:rotate(360deg)}}@keyframes pv-latir{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}@keyframes pv-temblar{0%,100%{transform:none}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
    '.pv-an-aparecer{animation:pv-aparecer .8s both}.pv-an-rebotar{animation:pv-rebotar 1.2s infinite}.pv-an-girar{animation:pv-girar 2.4s linear infinite}.pv-an-latir{animation:pv-latir 1.1s ease-in-out infinite}.pv-an-temblar{animation:pv-temblar .5s infinite}' +
    '@media(prefers-reduced-motion:reduce){[class*=pv-an-],#pj-msg{animation:none!important}}';

  function icoSVG(nombre, color, ancho) {
    var d = ICONOS[nombre]; if (!d) return '';
    var c = HEX.test(color || '') ? color : '#5B14C8';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="' + (ancho || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '" fill="' + c + '" fill-opacity=".18"/></svg>';
  }
  function imgSrc(clave) {
    var e = IMAGENES[clave] || IMAGENES[IMG_ANTIGUAS[clave]] || IMAGENES.gato;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect width="160" height="160" rx="28" fill="#ffffff" fill-opacity=".7"/><circle cx="80" cy="80" r="62" fill="' + e[2] + '" fill-opacity=".14"/>' +
      '<g transform="translate(24 24) scale(4.667)" fill="none" stroke="' + e[2] + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + ICONOS[e[0]] + '" fill="' + e[2] + '" fill-opacity=".22"/></g></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }
  function icoSrc(nombre, color) { var t = icoSVG(nombre, color); return t ? 'data:image/svg+xml,' + encodeURIComponent(t) : ''; }

  /* ── Contraste (WCAG) ── */
  function lum(hex) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contraste(a, b) { var l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }

  /* ── Requisitos ── */
  function aplanar(nodos, acc) { nodos.forEach(function (n) { acc.push(n); if (n.hijos) aplanar(n.hijos, acc); }); return acc; }
  function cond(valor, c) {
    var v = valor == null ? '' : String(valor);
    if (c === true || c === 'noVacio') return v.trim().length > 0;
    if (!esObj(c)) return true;
    if ('igual' in c && v.toLowerCase() !== String(c.igual).toLowerCase()) return false;
    if ('distintoDe' in c && v.toLowerCase() === String(c.distintoDe).toLowerCase()) return false;
    if ('contiene' in c && v.toLowerCase().indexOf(String(c.contiene).toLowerCase()) < 0) return false;
    if ('minLongitud' in c && v.trim().length < Number(c.minLongitud)) return false;
    if ('enSet' in c && c.enSet.indexOf(v) < 0) return false;
    if (c.noVacio && !v.trim()) return false;
    return true;
  }
  function tienePadre(an, id, tipoPadre) {
    var hallado = false;
    an.todos.forEach(function (b) { (b.hijos || []).forEach(function (h) { if (h.id === id && b.tipo === tipoPadre && an.estado[b.id].conectado) hallado = true; }); });
    return hallado;
  }
  var AYUDA_MOTIVO = { suelto: 'está suelto. Conéctalo dentro de «Al abrir la página» (o del bloque que le corresponda).', incompleto: 'tiene datos sin completar.', sin_destino: 'apunta a un nombre que no existe. Ponle ese nombre a un elemento.' };

  function comprobarBloque(req, an) {
    var t = req.bloque, min = req.min || 1;
    if (!BLOQUES[t]) return { ok: false, nivel: 0, detalle: 'Requisito mal configurado.' };
    var et = '«' + BLOQUES[t].etiqueta + '»';
    var usados = an.todos.filter(function (b) { return b.tipo === t; });
    if (!usados.length) return { ok: false, nivel: 0, detalle: 'Aún no has usado el bloque ' + et + '.' };
    var conect = usados.filter(function (b) { return an.estado[b.id].conectado; });
    if (!conect.length) return { ok: false, nivel: 1, detalle: 'El bloque ' + et + ' ' + AYUDA_MOTIVO.suelto };
    var compl = conect.filter(function (b) { return an.estado[b.id].completo; });
    if (!compl.length) return { ok: false, nivel: 2, detalle: 'El bloque ' + et + ' ' + (AYUDA_MOTIVO[an.estado[conect[0].id].motivo] || AYUDA_MOTIVO.incompleto) };
    var ejec = compl.filter(function (b) { return an.estado[b.id].ejecutable; });
    if (!ejec.length) return { ok: false, nivel: 3, detalle: 'El bloque ' + et + ' no llega a ejecutarse.' };
    var ok = ejec.filter(function (b) {
      var p = b.params || {}, bien = true;
      if (esObj(req.params)) Object.keys(req.params).forEach(function (k) {
        var d = BLOQUES[t].params.filter(function (x) { return x.k === k; })[0];
        var v = (p[k] == null || p[k] === '') && d ? d.def : p[k];
        if (!cond(v, req.params[k])) bien = false;
      });
      if (req.dentro) bien = bien && tienePadre(an, b.id, req.dentro);
      return bien;
    });
    if (ok.length < min) return { ok: false, nivel: 4, detalle: esObj(req.params) ? 'Revisa los valores del bloque ' + et + (req.pista ? ': ' + req.pista : '.') : 'Necesitas al menos ' + min + ' bloque(s) ' + et + '.' };
    return { ok: true, nivel: 5, detalle: '' };
  }

  var EFECTOS = { mensaje: 'un mensaje', fondo: 'un cambio de fondo', texto: 'un cambio de texto', color: 'un cambio de color', ocultar: 'mostrar u ocultar algo', animar: 'una animación', sonido: 'un sonido', variable: 'un cambio en una variable' };

  function comprobarResultado(req, an, sim) {
    var s = an.salida, todos = aplanar(s.nodos, []), r = req.resultado;
    var fallo = function (d) { return { ok: false, nivel: 4, detalle: d }; };
    var bien = { ok: true, nivel: 5, detalle: '' };
    switch (r) {
      case 'fondo_cambiado':
        if (!HEX.test(s.fondo) || s.fondo.toUpperCase() === '#FFFFFF') return fallo('La página todavía tiene el fondo blanco.');
        if (req.params && req.params.color && s.fondo.toLowerCase() !== String(req.params.color).toLowerCase()) return fallo('El fondo no es el color pedido.');
        return bien;
      case 'texto_visible': {
        var q = String(req.contiene || '').toLowerCase();
        return todos.some(function (n) { return [n.texto, n.etiqueta, (n.items || []).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0; }) ? bien : fallo('En la página debe verse: «' + req.contiene + '».');
      }
      case 'min_nodos': {
        var c = todos.filter(function (n) { return !req.tipo_nodo || n.tipo === req.tipo_nodo; }).length;
        return c >= (req.min || 1) ? bien : fallo('Ahora hay ' + c + ' y se piden al menos ' + (req.min || 1) + (req.tipo_nodo ? ' (' + req.tipo_nodo + ')' : '') + ' en la página.');
      }
      case 'boton_responde':
        return sim.porNodo.some(function (x) { return x.tipo === 'boton' && x.efectos.length; }) ? bien : fallo('Ningún botón hace nada al pulsarlo todavía.');
      case 'efecto': {
        var cuenta = sim.observados.filter(function (e) { return e === req.efecto; }).length;
        return cuenta >= (req.min || 1) ? bien : fallo('Al interactuar con la página debe producirse ' + (EFECTOS[req.efecto] || 'el efecto pedido') + '.');
      }
      case 'orden': {
        var seq = (req.orden || []).slice(), i = 0;
        s.nodos.forEach(function (n) { if (i < seq.length && n.tipo === seq[i]) i += 1; });
        return i >= seq.length ? bien : fallo('El orden en la página debe ser: ' + seq.join(' → ') + '.');
      }
      case 'contraste_legible': {
        var f = HEX.test(s.fondo) ? s.fondo : '#FFFFFF', t = HEX.test(s.colorTexto) ? s.colorTexto : '#1D1744';
        return contraste(f, t) >= 4.5 ? bien : fallo('El texto casi no se lee sobre ese fondo. Cambia un color.');
      }
      default: return { ok: false, nivel: 0, detalle: 'Requisito mal configurado.' };
    }
  }

  function normalizarReto(reto) {
    var r = JSON.parse(JSON.stringify(reto || {}));
    r.requisitos = Array.isArray(r.requisitos) ? r.requisitos.slice(0, 30) : [];
    if (Array.isArray(r.bloques_obligatorios)) {
      r.bloques_obligatorios.forEach(function (t) {
        if (BLOQUES[t] && !r.requisitos.some(function (q) { return q.tipo === 'bloque' && q.bloque === t; })) {
          r.requisitos.push({ id: 'ob_' + t, tipo: 'bloque', bloque: t, etiqueta: 'Utiliza el bloque «' + BLOQUES[t].etiqueta + '»' });
        }
      });
    }
    r.requisitos.forEach(function (q, i) { if (!q.id) q.id = 'r' + (i + 1); });
    return r;
  }

  function huella(programa) {
    function canon(b) { return { t: b.tipo, p: Object.keys(b.params || {}).sort().map(function (k) { return [k, b.params[k]]; }), h: (b.hijos || []).map(canon) }; }
    var s = JSON.stringify(programa.bloques.map(canon)), h1 = 0x811c9dc5, h2 = 0x01000193 ^ s.length;
    for (var i = 0; i < s.length; i++) {
      h1 = Math.imul(h1 ^ s.charCodeAt(i), 0x01000193) >>> 0;
      h2 = Math.imul(h2 + s.charCodeAt(i) + 0x9e37, 0x85ebca6b) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  /* Evaluación completa: la usan el navegador y el servidor */
  function evaluar(retoCrudo, programaCrudo) {
    var reto = normalizarReto(retoCrudo);
    var sn = sanear(programaCrudo), programa = sn.programa;
    var an = analizar(programa), res = [], sim = simular(an.salida);
    var permitidos = reto.bloques_permitidos, prohibidos = [];
    if (Array.isArray(permitidos) && permitidos.length && reto.modalidad === 'obligatorio') {
      an.todos.forEach(function (b) { if (!permitido(b.tipo, permitidos) && prohibidos.indexOf(b.tipo) < 0) prohibidos.push(b.tipo); });
    }
    reto.requisitos.forEach(function (q) {
      var r = q.tipo === 'resultado' ? comprobarResultado(q, an, sim) : q.tipo === 'orden' ? comprobarResultado({ resultado: 'orden', orden: q.orden }, an, sim) : comprobarBloque(q, an);
      res.push({ id: q.id, ok: r.ok, nivel: r.nivel, detalle: r.ok ? '' : r.detalle });
    });
    if (reto.min_bloques) {
      var n = an.conectados.filter(function (b) { return b.tipo !== 'inicio'; }).length;
      res.push({ id: 'min_bloques', ok: n >= reto.min_bloques, nivel: n >= reto.min_bloques ? 5 : 2, detalle: n >= reto.min_bloques ? '' : 'Usa al menos ' + reto.min_bloques + ' bloques conectados (ahora ' + n + ').' });
    }
    if (prohibidos.length) res.push({ id: 'bloques_no_permitidos', ok: false, nivel: 0, detalle: 'Este reto no permite: ' + prohibidos.map(function (t) { return BLOQUES[t].etiqueta; }).join(', ') + '.' });
    var cumplidos = res.filter(function (x) { return x.ok; }).length, total = res.length;
    var umbral = Math.min(100, Math.max(1, Number(reto.umbral) || 100));
    var porc = total ? Math.round(cumplidos * 100 / total) : 0;
    return {
      requisitos: res, cumplidos: cumplidos, total: total, porcentaje: porc,
      superado: total > 0 && porc >= umbral && !prohibidos.length && !sn.errores.length,
      huella: huella(programa), salida: an.salida, estado: an.estado, avisos: sn.errores, programa: programa, nombres: Object.keys(an.salida.nombres)
    };
  }

  function bloqueNuevo(tipo, idioma) {
    var d = BLOQUES[tipo], params = {};
    d.params.forEach(function (p) { params[p.k] = p.def == null ? '' : (typeof p.def === 'string' ? textoDef(p.def, idioma) : p.def); });
    return { id: nuevoId(), tipo: tipo, params: params, hijos: [] };
  }

  return {
    permitido: permitido, textoDef: textoDef, traducirSalida: traducirSalida, BLOQUES: BLOQUES, IMAGENES: IMAGENES, ICONOS: ICONOS, icoSVG: icoSVG, icoSrc: icoSrc, COLORES: COLORES, OPC: OPC, MAX_BLOQUES: MAX_BLOQUES, CSS_PAGINA: CSS_PAGINA, ACCIONES: ACCIONES,
    catalogo: catalogo, sanear: sanear, analizar: analizar, simular: simular, imgSrc: imgSrc, fondoCSS: fondoCSS, motor: motor,
    evaluar: evaluar, normalizarReto: normalizarReto, huella: huella, bloqueNuevo: bloqueNuevo, contraste: contraste, paramValido: paramValido, SLUG: SLUG
  };
});
