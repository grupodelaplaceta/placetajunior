'use strict';
// Validación de retos (lado servidor). Nada de lo que llega del navegador se guarda sin pasar por aquí.
const W = require('../../public/code/web-engine.js');
const { httpError } = require('../errores.js');

const ETAPAS = ['kids', 'pro'];
const MODALIDADES = ['guiado', 'obligatorio', 'libre', 'proyecto', 'evaluacion'];
const DIFICULTADES = ['basica', 'media', 'avanzada'];
const RESULTADOS = ['fondo_cambiado', 'texto_visible', 'min_nodos', 'boton_responde', 'efecto', 'orden', 'contraste_legible'];
const EFECTOS = ['mensaje', 'fondo', 'texto', 'color', 'ocultar', 'animar', 'sonido', 'variable'];
const TIPOS_NODO = ['titulo', 'parrafo', 'imagen', 'boton', 'lista', 'enlace', 'caja', 'columnas', 'separador', 'entrada', 'casilla', 'var', 'temporizador'];
const HEX = /^#[0-9a-f]{6}$/i;

function txt(v, max) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
function malo(campo, motivo) { return httpError(400, 'reto_no_valido', { campo, motivo }); }

function limpiarCondicion(c) {
  if (c === true || c === 'noVacio') return 'noVacio';
  if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
  const o = {};
  ['igual', 'distintoDe', 'contiene'].forEach((k) => { if (typeof c[k] === 'string') o[k] = c[k].slice(0, 80); });
  if (Number.isInteger(c.minLongitud) && c.minLongitud >= 0 && c.minLongitud <= 500) o.minLongitud = c.minLongitud;
  if (Array.isArray(c.enSet)) o.enSet = c.enSet.filter((x) => typeof x === 'string').slice(0, 30).map((x) => x.slice(0, 40));
  return Object.keys(o).length ? o : null;
}

function limpiarRequisito(q, i) {
  if (!q || typeof q !== 'object') throw malo('requisitos', 'requisito_vacio');
  const base = { id: /^[\w-]{1,24}$/.test(q.id || '') ? q.id : 'r' + (i + 1), etiqueta: txt(q.etiqueta, 120), pista: txt(q.pista, 160) };
  if (!base.etiqueta) throw malo('requisitos', 'falta_etiqueta');
  if (q.tipo === 'bloque') {
    if (!W.BLOQUES[q.bloque]) throw malo('requisitos', 'bloque_desconocido');
    const r = { ...base, tipo: 'bloque', bloque: q.bloque };
    if (Number.isInteger(q.min) && q.min >= 1 && q.min <= 20) r.min = q.min;
    if (q.dentro && W.BLOQUES[q.dentro]) r.dentro = q.dentro;
    if (q.params && typeof q.params === 'object') {
      const def = W.BLOQUES[q.bloque].params.map((p) => p.k);
      const ps = {};
      Object.keys(q.params).forEach((k) => { if (def.includes(k)) { const c = limpiarCondicion(q.params[k]); if (c) ps[k] = c; } });
      if (Object.keys(ps).length) r.params = ps;
    }
    return r;
  }
  if (q.tipo === 'resultado') {
    if (!RESULTADOS.includes(q.resultado) || q.resultado === 'orden') throw malo('requisitos', 'resultado_desconocido');
    const r = { ...base, tipo: 'resultado', resultado: q.resultado };
    if (q.resultado === 'min_nodos') {
      r.min = Number.isInteger(q.min) && q.min >= 1 && q.min <= 50 ? q.min : 1;
      if (q.tipo_nodo) { if (!TIPOS_NODO.includes(q.tipo_nodo)) throw malo('requisitos', 'tipo_nodo_desconocido'); r.tipo_nodo = q.tipo_nodo; }
    }
    if (q.resultado === 'efecto') {
      if (!EFECTOS.includes(q.efecto)) throw malo('requisitos', 'efecto_desconocido');
      r.efecto = q.efecto;
      if (Number.isInteger(q.min) && q.min >= 1 && q.min <= 20) r.min = q.min;
    }
    if (q.resultado === 'texto_visible') { r.contiene = txt(q.contiene, 80); if (!r.contiene) throw malo('requisitos', 'falta_texto'); }
    if (q.resultado === 'fondo_cambiado' && q.params && HEX.test(q.params.color || '')) r.params = { color: q.params.color };
    return r;
  }
  if (q.tipo === 'orden') {
    const orden = Array.isArray(q.orden) ? q.orden.filter((t) => TIPOS_NODO.includes(t)).slice(0, 10) : [];
    if (orden.length < 2) throw malo('requisitos', 'orden_corto');
    return { ...base, tipo: 'orden', orden };
  }
  throw malo('requisitos', 'tipo_desconocido');
}

function validarReto(b) {
  if (!b || typeof b !== 'object') throw malo('cuerpo', 'vacio');
  const nombre = txt(b.nombre, 80);
  if (nombre.length < 3) throw malo('nombre', 'muy_corto');
  if (!ETAPAS.includes(b.etapa)) throw malo('etapa', 'no_valida');
  if (!MODALIDADES.includes(b.modalidad)) throw malo('modalidad', 'no_valida');
  const dificultad = DIFICULTADES.includes(b.dificultad) ? b.dificultad : 'basica';
  const requisitos = Array.isArray(b.requisitos) ? b.requisitos.slice(0, 30).map(limpiarRequisito) : [];
  const ids = new Set();
  requisitos.forEach((r) => { if (ids.has(r.id)) throw malo('requisitos', 'id_repetido'); ids.add(r.id); });
  const config = {};
  const cat = W.catalogo(b.etapa);
  if (Array.isArray(b.bloques_permitidos) && b.bloques_permitidos.length) {
    config.bloques_permitidos = b.bloques_permitidos.filter((t) => cat.includes(t) && t !== 'inicio' && !['al_pulsar', 'al_cambiar'].includes(t));
  }
  if (Array.isArray(b.bloques_obligatorios) && b.bloques_obligatorios.length) {
    config.bloques_obligatorios = b.bloques_obligatorios.filter((t) => cat.includes(t) && t !== 'inicio');
    if (config.bloques_permitidos && !config.bloques_obligatorios.every((t) => W.permitido(t, config.bloques_permitidos))) throw malo('bloques_obligatorios', 'fuera_de_permitidos');
  }
  if (Number.isInteger(b.min_bloques) && b.min_bloques >= 1 && b.min_bloques <= 60) config.min_bloques = b.min_bloques;
  if (Number.isInteger(b.umbral) && b.umbral >= 1 && b.umbral <= 100) config.umbral = b.umbral;
  if (b.pide_identificador === true) config.pide_identificador = true;
  if (Number.isInteger(b.max_intentos) && b.max_intentos >= 1 && b.max_intentos <= 10) config.max_intentos = b.max_intentos;
  if (b.modalidad === 'guiado') {
    const pasos = Array.isArray(b.pasos) ? b.pasos.slice(0, 12).map((p) => ({
      titulo: txt(p && p.titulo, 80), instruccion: txt(p && p.instruccion, 200),
      requisitos: Array.isArray(p && p.requisitos) ? p.requisitos.filter((id) => ids.has(id)) : []
    })) : [];
    if (!pasos.length || pasos.some((p) => !p.titulo || !p.requisitos.length)) throw malo('pasos', 'pasos_incompletos');
    config.pasos = pasos;
  }
  const total = requisitos.length + (config.bloques_obligatorios || []).length + (config.min_bloques ? 1 : 0);
  if (!total) throw malo('requisitos', 'sin_requisitos');
  return {
    nombre, etapa: b.etapa, modalidad: b.modalidad, dificultad,
    objetivo: txt(b.objetivo, 300), instrucciones: txt(b.instrucciones, 400), config, requisitos
  };
}

// Código de clase / identificador anónimo: letras, números, espacios y . _ - ; sin correos ni teléfonos
function validarIdentificador(v) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s) return '';
  if (!/^[\p{L}\p{N} ._-]{1,40}$/u.test(s) || /\d{7,}/.test(s.replace(/[ ._-]/g, ''))) throw httpError(400, 'identificador_no_valido');
  return s;
}
function validarIntento(v) {
  if (typeof v !== 'string' || !/^[A-Z2-9]{6}$/.test(v)) throw httpError(400, 'intento_no_valido');
  return v;
}
function validarCodigoReto(v) {
  const s = String(v || '').trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{2,23}$/.test(s)) throw httpError(404, 'reto_no_encontrado');
  return s;
}

// Reconstruye el reto que entiende el motor a partir de las filas de la base
function retoDeFilas(act, reqs) {
  const c = act.config || {};
  return {
    codigo: act.codigo, nombre: act.nombre, etapa: act.etapa, modalidad: act.modalidad, dificultad: act.dificultad,
    objetivo: act.objetivo, instrucciones: act.instrucciones, origen: 'centro',
    requisitos: (reqs || []).slice().sort((a, b) => a.orden - b.orden).map((r) => r.definicion),
    bloques_permitidos: c.bloques_permitidos, bloques_obligatorios: c.bloques_obligatorios, min_bloques: c.min_bloques,
    umbral: c.umbral, pide_identificador: !!c.pide_identificador, max_intentos: c.max_intentos, pasos: c.pasos
  };
}

module.exports = { validarReto, validarIdentificador, validarIntento, validarCodigoReto, retoDeFilas, MODALIDADES, ETAPAS };
