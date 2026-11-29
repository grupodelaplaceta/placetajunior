/* Placeta Junior Code · las grandes ideas de programación que practica cada bloque. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PJConceptos = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var CONCEPTOS = {
    secuencia: { nombre: 'Secuencia', icono: 'secuencia', idea: 'El ordenador hace las órdenes de una en una, de arriba abajo.', prueba: 'Cambia dos bloques de orden y mira qué pasa.' },
    evento: { nombre: 'Evento', icono: 'al_pulsar', idea: 'Algo que ocurre (abrir, pulsar, cambiar) y pone en marcha otras órdenes.', prueba: 'Pon un «Al pulsar» dentro de un botón.' },
    diseno: { nombre: 'Diseño', icono: 'tema', idea: 'Colores, letras y tamaños ayudan a que tu página se entienda.', prueba: 'Elige un fondo con el que las letras se lean bien.' },
    estructura: { nombre: 'Agrupar', icono: 'caja', idea: 'Meter bloques dentro de otros ordena las partes de un programa.', prueba: 'Junta un título y un dibujo dentro de una «Caja».' },
    bucle: { nombre: 'Bucle', icono: 'repetir', idea: 'Repite órdenes sin tener que escribirlas muchas veces.', prueba: 'Cambia tres bloques iguales por un «Repetir».' },
    condicion: { nombre: 'Condición', icono: 'si', idea: 'El programa decide: solo hace algo si se cumple una pregunta.', prueba: 'Usa «Si…» para avisar cuando un contador pase de 4.' },
    variable: { nombre: 'Variable', icono: 'variable', idea: 'Una caja con nombre donde el programa guarda un dato que puede cambiar.', prueba: 'Crea «puntos» y súmale 1 con un botón.' }
  };
  var DE_BLOQUE = {
    inicio: 'evento', al_pulsar: 'evento', al_cambiar: 'evento', boton: 'evento',
    titulo: 'secuencia', parrafo: 'secuencia', imagen: 'secuencia', lista: 'secuencia', enlace: 'secuencia', mostrar_mensaje: 'secuencia', sonido: 'secuencia',
    fondo: 'diseno', color_texto: 'diseno', tema: 'diseno', cambiar_fondo: 'diseno', cambiar_color: 'diseno', animar: 'diseno', cambiar_texto: 'secuencia', mostrar_ocultar: 'secuencia',
    caja: 'estructura', columnas: 'estructura', separador: 'estructura',
    repetir: 'bucle', temporizador: 'bucle', repetir_hasta: 'bucle', si: 'condicion',
    variable: 'variable', entrada: 'variable', casilla: 'variable', mostrar_variable: 'variable', sumar: 'variable', poner: 'variable', azar: 'variable', calcular: 'variable', guardar_texto: 'variable', repetir_acciones: 'bucle', icono: 'secuencia', cambiar_imagen: 'evento'
  };
  function de(tipo) { return DE_BLOQUE[tipo] || 'secuencia'; }
  return { CONCEPTOS: CONCEPTOS, DE_BLOQUE: DE_BLOQUE, de: de };
});
