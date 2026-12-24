'use strict';
// Función única de centros (límite de funciones de Vercel). Vercel.json reescribe cada ruta
// pública a esta función con el parámetro ?ruta=...
const { envolver, httpError } = require('../../errores.js');
const h = require('./handlers.js');
const code = require('../../code/handlers.js');
const contenido = require('../contenido/handlers.js');
const premios = require('../../premios/handlers.js');

const RUTAS = {
  config: h.config,
  mi: h.mi,
  solicitud: h.solicitud,
  'crear-actividad': h.crearActividad,
  dispositivos: h.dispositivos,
  'config-dispositivos': h.configDispositivos,
  'guardar-config-dispositivos': h.guardarConfigDispositivos,
  'desvincular-dispositivo': h.desvincularDispositivo,
  'bloquear-dispositivo': h.bloquearDispositivo,
  'aceptar-condiciones': h.aceptarCondiciones,
  'renombrar-dispositivo': h.renombrarDispositivo,
  panel: h.panel,
  'alumnos-crear': h.crearAlumnos,
  'alumno-editar': h.editarAlumno,
  'alumno-eliminar': h.eliminarAlumno,
  actualizacion: h.pedirActualizacion,
  seguimiento: h.seguimiento,
  'borrar-progreso': h.borrarProgreso,
  org: h.org,
  'rsp-lista': h.rspLista,
  'rsp-decision': h.rspDecision,
  // Administración de contenidos (ADMIN_USER) y ajustes públicos del catálogo
  'contenido-ajustes': contenido.ajustes,
  'contenido-miniatura': contenido.miniatura,
  'admin-contenido-yo': contenido.yo,
  'admin-contenido-guardar': contenido.guardar,
  'admin-contenido-eliminar': contenido.eliminar,
  // Premios de las actividades de Nadal
  'premios-estado': premios.estado,
  premios: premios.accion,
  'admin-premios': premios.admin,
  // Placeta Junior Code: retos con requisitos (público sin cuentas; gestión solo para centros)
  // Traducción automática de textos de actividades (sin cuentas ni datos del alumnado)
  traducir: require('../../traduccion.js').handler,
  // Imágenes de dominio público para el editor de miniaturas
  imagenes: require('../../imagenes.js').handler,
  // Servidor MCP para asistentes (protegido con MCP_TOKEN)
  mcp: require('../../mcp.js').handler,
  'mcp-clave': require('../../mcp.js').clave,
  // App Android: acceso con PlacetaID y alta Junior
  app: require('../../app/handlers.js').handler,
  'code-reto': code.retoPublico,
  'code-entrega': code.entregar,
  retos: code.retos,
  'retos-publicar': code.publicar,
  'retos-resultados': code.resultados
};

module.exports = envolver(async (req, res) => {
  const fn = Object.prototype.hasOwnProperty.call(RUTAS, req.query.ruta) ? RUTAS[req.query.ruta] : null;
  if (!fn) throw httpError(404, 'ruta_no_encontrada');
  return fn(req, res);
});
