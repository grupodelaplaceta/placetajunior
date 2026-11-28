'use strict';
/* Órdenes de actualización a distancia. El centro solo puede pedir «actualiza»: nunca envía direcciones,
   archivos ni comandos. Cada equipo usa su canal oficial firmado e informa del resultado. */
const crypto = require('node:crypto');
const { httpError } = require('../../errores.js');
const instalador = require('./instalador.js');

const ESTADOS = ['recibida', 'descargando', 'instalando', 'instalada', 'sin_novedades', 'error'];
const CADUCA_MS = 30 * 86400000;

const vigente = (orden, ahoraMs = Date.now()) => !!orden && !orden.cancelada && ahoraMs - Date.parse(orden.creadaEn) < CADUCA_MS;

function crear(d, org, idsPedidos, ahora = new Date().toISOString()) {
  const activos = d.devices.filter((x) => x.orgId === org.id && x.estado === 'activo').map((x) => x.id);
  const ids = idsPedidos === 'todos' ? activos : Array.isArray(idsPedidos) ? activos.filter((id) => idsPedidos.includes(id)) : [];
  if (!ids.length) throw httpError(400, 'sin_equipos');
  const previos = vigente(org.actualizacion, Date.parse(ahora)) ? org.actualizacion.equipos : {};
  const equipos = {};
  for (const [id, e] of Object.entries(previos)) if (activos.includes(id)) equipos[id] = e;
  for (const id of ids) equipos[id] = { estado: 'pendiente', fecha: ahora };
  org.actualizacion = { id: `act_${crypto.randomBytes(6).toString('hex')}`, creadaEn: ahora, equipos };
  org.revision += 1;
  org.ultimoCambio = { tipo: 'tecnico', fecha: ahora };
  return org.actualizacion;
}

function cancelar(org, ahora = new Date().toISOString()) {
  if (!vigente(org.actualizacion, Date.parse(ahora))) return false;
  org.actualizacion.cancelada = ahora;
  org.revision += 1;
  org.ultimoCambio = { tipo: 'tecnico', fecha: ahora };
  return true;
}

// Orden que debe cumplir un equipo concreto (o null)
function paraDispositivo(org, disp, publicado = instalador.publicado()) {
  const o = org.actualizacion;
  const e = vigente(o) ? o.equipos[disp.id] : null;
  if (!e || e.estado === 'instalada' || e.estado === 'sin_novedades') return null;
  const orden = { id: o.id, solicitadaEn: o.creadaEn, canal: 'oficial' };
  // En Windows se descarga el instalador de esta web; el equipo comprueba la huella y la firma antes de instalar.
  if (disp.plataforma === 'windows' && publicado.disponible) {
    if (disp.appVersion && instalador.comparar(disp.appVersion, publicado.version) >= 0) return null;
    Object.assign(orden, { version: publicado.version, ruta: publicado.ruta, sha256: publicado.sha256 });
  }
  return orden;
}

function informar(org, disp, body, ahora = new Date().toISOString()) {
  const o = org.actualizacion;
  if (!vigente(o) || body.ordenId !== o.id || !o.equipos[disp.id]) throw httpError(409, 'orden_no_vigente');
  if (!ESTADOS.includes(body.estado)) throw httpError(400, 'estado_no_valido');
  o.equipos[disp.id] = { estado: body.estado, fecha: ahora };
}

module.exports = { ESTADOS, vigente, crear, cancelar, paraDispositivo, informar };
