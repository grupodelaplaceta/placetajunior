'use strict';
/* Configuración de la organización: valores por defecto, validación y
   clasificación de cambios (técnico, organizativo o normativo). */

const { registroPinValido } = require('./pin.js');

const ETAPAS = ['infantil', 'primaria'];
const VENTANAS = ['maximizadas', 'libres'];
const MAYUSCULAS = ['mixtas', 'mayusculas', 'minusculas'];
const IDIOMAS = ['es', 'ca', 'en'];
const ESTADOS_JUEGO = ['visible', 'oculto', 'desactivado'];
const IDENTIFICACION = ['anonimo', 'alias', 'nominal'];
const PROGRESO = ['local', 'centro', 'ninguno'];
// Placeta Junior IO: cómo se entra, qué programas tiene el escritorio y qué páginas puede abrir
const PERFILES_IO = ['local', 'alumno', 'grupo'];
const ETAPA_LOCAL = ['preguntar', 'infantil', 'primaria'];
const APPS_IO = ['actividades', 'juegos', 'code', 'misdiapos', 'escribir', 'pintar', 'calculadora', 'archivos', 'navegador'];

// Secciones que implican información o aceptación de las familias si cambian
const NORMATIVAS = ['identificacion', 'progreso', 'privacidad'];
// Secciones que afectan al funcionamiento, sin cambiar la normativa
const ORGANIZATIVAS = ['actividades', 'juegos', 'herramientas', 'restricciones', 'contenido', 'interfaz', 'seguridad', 'io'];

function ioDefecto() {
  return { perfiles: 'local', trabajos: 'equipo', diasSinConexion: 15, etapaLocal: 'preguntar', grupos: {}, apps: Object.fromEntries(APPS_IO.map((a) => [a, true])), enlaces: [] };
}

function validarIo(valor) {
  const d = ioDefecto();
  const io = { ...d, ...(valor ?? {}) };
  if (!PERFILES_IO.includes(io.perfiles) || !ETAPA_LOCAL.includes(io.etapaLocal) || !['equipo', 'centro'].includes(io.trabajos)) throw error('perfiles_io_invalidos');
  if (!Number.isInteger(io.diasSinConexion) || io.diasSinConexion < 1 || io.diasSinConexion > 90) throw error('dias_sin_conexion_invalidos');
  const grupos = Object.entries(io.grupos ?? {});
  if (grupos.length > 100 || grupos.some(([n, e]) => !n || n.length > 30 || /[<>@]/.test(n) || !ETAPAS.includes(e))) throw error('grupos_invalidos');
  const apps = { ...d.apps, ...(io.apps ?? {}) };
  if (Object.entries(apps).some(([k, v]) => !APPS_IO.includes(k) || typeof v !== 'boolean')) throw error('programas_invalidos');
  if (!Array.isArray(io.enlaces) || io.enlaces.length > 40) throw error('enlaces_invalidos');
  const enlaces = io.enlaces.map((e) => {
    const nombre = String(e?.nombre ?? '').trim();
    let url; try { url = new URL(String(e?.url ?? '')); } catch { throw error('enlaces_invalidos'); }
    if (!nombre || nombre.length > 40 || url.protocol !== 'https:' || url.username || url.password || url.href.length > 300) throw error('enlaces_invalidos');
    return { nombre, url: url.href };
  });
  return { perfiles: io.perfiles, trabajos: io.trabajos, diasSinConexion: io.diasSinConexion, etapaLocal: io.etapaLocal, grupos: Object.fromEntries(grupos), apps, enlaces };
}

function configDefecto() {
  return {
    actividades: { ocultas: [] },
    juegos: { defecto: 'visible', estados: {} },
    herramientas: { actividades: true, juegos: true, biblioteca: true, ajustes: true },
    restricciones: { tiempoMaxMinutos: null, permitirGuardarBiblioteca: true },
    contenido: { etapas: ['infantil', 'primaria'] },
    identificacion: 'anonimo',
    progreso: 'local',
    privacidad: { almacenamientoLocal: true, transmisionCentral: false, conservacionDias: 365 },
    interfaz: { ventanas: 'maximizadas', mayusculas: 'mixtas', idioma: 'es', politicaContenido: 'disponible', excepcionesIdioma: [], nombreNavegador: 'Internet' },
    seguridad: { pinApagado: null },
    io: ioDefecto()
  };
}

// Devuelve 'tecnico' (sin cambios de contenido), 'organizativo' o 'normativo'
function clasificar(anterior, nueva) {
  const cambio = (s) => JSON.stringify(anterior[s]) !== JSON.stringify(nueva[s]);
  // Guardar los trabajos del alumnado en el centro implica informar a las familias
  if (NORMATIVAS.some(cambio) || (anterior.io?.trabajos || 'equipo') !== (nueva.io?.trabajos || 'equipo')) return 'normativo';
  if (ORGANIZATIVAS.some(cambio)) return 'organizativo';
  return 'tecnico';
}

function error(msg) {
  const e = new Error(msg);
  e.status = 400;
  return e;
}

function esEntero(v, min, max) {
  return Number.isInteger(v) && v >= min && v <= max;
}

// Valida la configuración completa y devuelve una copia limpia
function validar(c) {
  if (!c || typeof c !== 'object') throw error('configuracion_invalida');
  const d = configDefecto();

  const ocultas = c.actividades?.ocultas ?? d.actividades.ocultas;
  if (!Array.isArray(ocultas) || ocultas.length > 2000 || ocultas.some((x) => typeof x !== 'string' || x.length > 64)) {
    throw error('actividades_ocultas_invalidas');
  }

  const juegos = { ...d.juegos, ...(c.juegos ?? {}) };
  if (!ESTADOS_JUEGO.includes(juegos.defecto)) throw error('estado_juego_defecto_invalido');
  const estados = juegos.estados ?? {};
  for (const [id, est] of Object.entries(estados)) {
    if (id.length > 64 || !ESTADOS_JUEGO.includes(est)) throw error('estado_juego_invalido');
  }

  const herr = { ...d.herramientas, ...(c.herramientas ?? {}) };
  for (const k of Object.keys(herr)) if (typeof herr[k] !== 'boolean') throw error('herramienta_invalida');

  const r = { ...d.restricciones, ...(c.restricciones ?? {}) };
  if (r.tiempoMaxMinutos !== null && !esEntero(r.tiempoMaxMinutos, 5, 240)) throw error('tiempo_maximo_invalido');
  if (typeof r.permitirGuardarBiblioteca !== 'boolean') throw error('restriccion_invalida');

  const etapas = c.contenido?.etapas ?? d.contenido.etapas;
  if (!Array.isArray(etapas) || etapas.length === 0 || etapas.some((e) => !ETAPAS.includes(e))) throw error('etapas_invalidas');

  const identificacion = c.identificacion ?? d.identificacion;
  const progreso = c.progreso ?? d.progreso;
  if (!IDENTIFICACION.includes(identificacion)) throw error('identificacion_invalida');
  if (!PROGRESO.includes(progreso)) throw error('progreso_invalido');

  const p = { ...d.privacidad, ...(c.privacidad ?? {}) };
  if (typeof p.almacenamientoLocal !== 'boolean' || typeof p.transmisionCentral !== 'boolean') throw error('privacidad_invalida');
  if (!esEntero(p.conservacionDias, 1, 3650)) throw error('conservacion_invalida');

  const interfaz = { ...d.interfaz, ...(c.interfaz ?? {}) };
  if (!VENTANAS.includes(interfaz.ventanas)) throw error('ventanas_invalidas');
  if (!MAYUSCULAS.includes(interfaz.mayusculas)) throw error('mayusculas_invalidas');
  if (!IDIOMAS.includes(interfaz.idioma)) throw error('idioma_invalido');
  const politicaContenido = interfaz.politicaContenido ?? d.interfaz.politicaContenido;
  if (!['disponible', 'excepciones', 'estricto'].includes(politicaContenido)) throw error('politica_contenido_invalida');
  const excepcionesIdioma = interfaz.excepcionesIdioma ?? d.interfaz.excepcionesIdioma;
  if (!Array.isArray(excepcionesIdioma) || excepcionesIdioma.length > 500 || excepcionesIdioma.some((x) => typeof x !== 'string' || x.length > 64)) throw error('excepciones_idioma_invalidas');
  let nombreNavegador = typeof interfaz.nombreNavegador === 'string' ? interfaz.nombreNavegador.trim() : d.interfaz.nombreNavegador;
  if (/^google$/i.test(nombreNavegador)) nombreNavegador = d.interfaz.nombreNavegador; // nombre por defecto antiguo: es una marca ajena
  if (!nombreNavegador || nombreNavegador.length > 32) throw error('nombre_navegador_invalido');

  const seguridad = { ...d.seguridad, ...(c.seguridad ?? {}) };
  if (seguridad.pinApagado !== null && !registroPinValido(seguridad.pinApagado)) throw error('pin_no_valido');

  return {
    actividades: { ocultas: [...new Set(ocultas)] },
    juegos: { defecto: juegos.defecto, estados },
    herramientas: herr,
    restricciones: r,
    contenido: { etapas: [...new Set(etapas)] },
    identificacion,
    progreso,
    privacidad: p,
    interfaz: { ventanas: interfaz.ventanas, mayusculas: interfaz.mayusculas, idioma: interfaz.idioma, politicaContenido, excepcionesIdioma: [...new Set(excepcionesIdioma)], nombreNavegador },
    seguridad: { pinApagado: seguridad.pinApagado },
    io: validarIo(c.io)
  };
}

module.exports = { APPS_IO, PERFILES_IO, configDefecto, clasificar, validar, ETAPAS, ESTADOS_JUEGO, IDENTIFICACION, PROGRESO, NORMATIVAS, ORGANIZATIVAS, VENTANAS, MAYUSCULAS, IDIOMAS };
