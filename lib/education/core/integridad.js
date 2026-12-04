'use strict';
/* Comprobación del programa instalado. public/descargas/integridad.json lista, por versión, las huellas SHA-256
   del código (app.asar) publicado. Con la lista vacía no se comprueba nada. Es una barrera contra
   modificaciones, no una garantía: un programa manipulado a propósito podría mentir sobre su huella. */
const MOTIVO = 'Se ha detectado que el programa de este equipo ha sido modificado.';

function integro(version, huella, lista = require('../../../public/descargas/integridad.json')) {
  if (!lista || !Object.keys(lista).length) return true;
  const validas = lista[String(version || '')];
  return Array.isArray(validas) && validas.includes(String(huella || '').toLowerCase());
}

module.exports = { integro, MOTIVO };
