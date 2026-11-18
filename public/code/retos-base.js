/* Placeta Junior Code · Retos oficiales (siempre disponibles, sin cuentas ni servidor).
 * Los retos de cada centro se guardan en la base de datos (pj_activities); estos viven aquí
 * para que /code funcione aunque el servidor no responda. Mismo formato que los de los centros. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PJRetosBase = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var BASE = [
    {
      codigo: 'WEB-001', etapa: 'kids', modalidad: 'proyecto', dificultad: 'basica', origen: 'oficial',
      nombre: 'Crea tu primera página web',
      objetivo: 'Construye una página sobre tu animal favorito.',
      instrucciones: 'Empieza con «Al abrir la página» y cuelga de él los demás bloques. Los bloques sueltos no cuentan.',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'inicio', etiqueta: 'Utilizar un bloque de inicio', pista: 'Arrastra «Al abrir la página» al programa.' },
        { id: 'r2', tipo: 'bloque', bloque: 'titulo', params: { texto: 'noVacio' }, etiqueta: 'Añadir un título', pista: 'Escribe el nombre de tu animal.' },
        { id: 'r3', tipo: 'bloque', bloque: 'parrafo', params: { texto: { minLongitud: 10 } }, etiqueta: 'Añadir al menos un párrafo', pista: 'Cuenta algo de tu animal (mínimo 10 letras).' },
        { id: 'r4', tipo: 'bloque', bloque: 'imagen', etiqueta: 'Insertar una imagen', pista: 'Elige un dibujo de la biblioteca.' },
        { id: 'r5', tipo: 'bloque', bloque: 'boton', params: { texto: 'noVacio' }, etiqueta: 'Crear un botón', pista: 'Ponle un texto al botón.' },
        { id: 'r6', tipo: 'bloque', bloque: 'fondo', params: { color: { distintoDe: '#FFFFFF' } }, etiqueta: 'Cambiar el color de fondo', pista: 'Elige un color que no sea blanco.' }
      ]
    },
    {
      codigo: 'WEB-002', etapa: 'kids', modalidad: 'guiado', dificultad: 'basica', origen: 'oficial',
      nombre: 'Mi página paso a paso',
      objetivo: 'Sigue las instrucciones y tendrás una página con título, dibujo y mensaje.',
      instrucciones: 'Cada paso se abre cuando terminas el anterior.',
      pasos: [
        { titulo: 'Paso 1 · Empieza', instruccion: 'Arrastra «Al abrir la página» a tu programa.', requisitos: ['r1'] },
        { titulo: 'Paso 2 · Pon un título', instruccion: 'Cuelga un «Título» y escribe algo dentro.', requisitos: ['r2'] },
        { titulo: 'Paso 3 · Un dibujo', instruccion: 'Cuelga una «Imagen» y elige tu dibujo favorito.', requisitos: ['r3'] },
        { titulo: 'Paso 4 · Color', instruccion: 'Cambia el color de fondo.', requisitos: ['r4'] }
      ],
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'inicio', etiqueta: 'Empezar con «Al abrir la página»' },
        { id: 'r2', tipo: 'bloque', bloque: 'titulo', params: { texto: 'noVacio' }, etiqueta: 'Poner un título' },
        { id: 'r3', tipo: 'bloque', bloque: 'imagen', etiqueta: 'Poner una imagen' },
        { id: 'r4', tipo: 'bloque', bloque: 'fondo', params: { color: { distintoDe: '#FFFFFF' } }, etiqueta: 'Cambiar el color de fondo' }
      ]
    },
    {
      codigo: 'WEB-003', etapa: 'kids', modalidad: 'libre', dificultad: 'basica', origen: 'oficial',
      nombre: 'Tarjeta para alguien especial',
      objetivo: 'Diseña una tarjeta como quieras. Solo tiene que cumplir los objetivos.',
      instrucciones: 'Tú decides cómo. Mira los objetivos para saber cuándo has terminado.',
      requisitos: [
        { id: 'r1', tipo: 'resultado', resultado: 'min_nodos', tipo_nodo: 'parrafo', etiqueta: 'Escribe al menos 2 textos', min: 2 },
        { id: 'r2', tipo: 'resultado', resultado: 'fondo_cambiado', etiqueta: 'Elige un color de fondo' },
        { id: 'r3', tipo: 'resultado', resultado: 'contraste_legible', etiqueta: 'Que el texto se lea bien' },
        { id: 'r4', tipo: 'bloque', bloque: 'imagen', etiqueta: 'Añade un dibujo' }
      ]
    },
    {
      codigo: 'WEB-101', etapa: 'pro', modalidad: 'obligatorio', dificultad: 'media', origen: 'oficial',
      nombre: 'Un botón que responde',
      objetivo: 'Haz que al pulsar un botón aparezca un mensaje.',
      instrucciones: 'Solo puedes usar los bloques de la paleta de este reto.',
      bloques_permitidos: ['titulo', 'boton'],
      bloques_obligatorios: ['boton', 'al_pulsar', 'mostrar_mensaje'],
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'titulo', params: { texto: 'noVacio' }, etiqueta: 'Un título en la página' },
        { id: 'r2', tipo: 'resultado', resultado: 'boton_responde', etiqueta: 'El botón hace algo al pulsarlo' }
      ]
    },
    {
      codigo: 'WEB-102', etapa: 'pro', modalidad: 'proyecto', dificultad: 'media', origen: 'oficial',
      nombre: 'Mi ficha de personaje',
      objetivo: 'Construye una ficha con imagen, lista de habilidades y botón de saludo.',
      instrucciones: 'Proyecto completo: cumple todas las condiciones.',
      min_bloques: 8,
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'caja', etiqueta: 'Agrupa la ficha en una Caja' },
        { id: 'r2', tipo: 'bloque', bloque: 'lista', params: { items: { minLongitud: 8 } }, etiqueta: 'Una lista de habilidades' },
        { id: 'r3', tipo: 'bloque', bloque: 'repetir', etiqueta: 'Usa «Repetir» al menos una vez' },
        { id: 'r4', tipo: 'resultado', resultado: 'min_nodos', tipo_nodo: 'imagen', etiqueta: 'Aparecen al menos 3 imágenes', min: 3 },
        { id: 'r5', tipo: 'resultado', resultado: 'boton_responde', etiqueta: 'El botón saluda al pulsarlo' },
        { id: 'r6', tipo: 'resultado', resultado: 'contraste_legible', etiqueta: 'Los textos se leen bien' }
      ]
    },
    {
      codigo: 'WEB-103', etapa: 'pro', modalidad: 'evaluacion', dificultad: 'media', origen: 'oficial', umbral: 100,
      nombre: 'Evaluación: portada ordenada',
      objetivo: 'Crea una portada con este orden: título, imagen, párrafo y botón.',
      instrucciones: 'En una evaluación solo ves el resultado al entregar.',
      requisitos: [
        { id: 'r1', tipo: 'orden', orden: ['titulo', 'imagen', 'parrafo', 'boton'], etiqueta: 'Orden: título → imagen → párrafo → botón' },
        { id: 'r2', tipo: 'resultado', resultado: 'fondo_cambiado', etiqueta: 'Fondo de color' },
        { id: 'r3', tipo: 'resultado', resultado: 'contraste_legible', etiqueta: 'Texto legible' }
      ]
    }
  ];
  function buscar(codigo) {
    var c = String(codigo || '').trim().toUpperCase();
    for (var i = 0; i < BASE.length; i++) if (BASE[i].codigo === c) return JSON.parse(JSON.stringify(BASE[i]));
    return null;
  }
  return { BASE: BASE, buscar: buscar };
});
