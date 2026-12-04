'use strict';
// Rutas de centros. Cada una valida su método y su identidad; el despachador está en api/centros.js
const crypto = require('node:crypto');
const { exigirUsuario, exigirRSP, membresia } = require('../../auth.js');
const { eq, select, insert, update, rpc, auditar } = require('../../supabase.js');
const { httpError, envolver, metodoNoPermitido } = require('../../errores.js');
const { configPublica } = require('../../config.js');
const { validarSolicitud, resumenSolicitud } = require('./validacion.js');
const estadoEducacion = require('../core/estado.js');
const politica = require('../core/politica.js');
const pin = require('../core/pin.js');
const { documentosParaOrg } = require('../core/rutas.js');
const alumnado = require('../core/alumnos.js');
const trabajos = require('../core/trabajos.js');
const acceso = require('../core/acceso.js');
const actualizaciones = require('../core/actualizaciones.js');
const instalador = require('../core/instalador.js');

async function centroAdministrador(req, orgId) {
  const usuario = await exigirUsuario(req);
  if (!/^[0-9a-f-]{36}$/i.test(String(orgId || ''))) throw httpError(404, 'no_encontrado');
  const [centro] = await select('PJ27_organizaciones', `id=${eq(orgId)}`);
  if (!centro) throw httpError(404, 'no_encontrado');
  let miembro = await membresia(orgId, usuario.id);
  if (!miembro) {
    const [solicitudPropia] = await select('PJ27_solicitudes', `id=${eq(centro.solicitud_id)}&user_id=${eq(usuario.id)}&estado=eq.aprobada`);
    if (solicitudPropia) miembro = await asegurarMiembroPropietario(centro, usuario);
  }
  if (miembro && miembro.rol !== 'administrador') {
    const [solicitudPropia] = await select('PJ27_solicitudes', `id=${eq(centro.solicitud_id)}&user_id=${eq(usuario.id)}&estado=eq.aprobada`);
    if (solicitudPropia) miembro = await asegurarMiembroPropietario(centro, usuario);
  }
  if (!miembro || miembro.rol !== 'administrador') throw httpError(403, 'no_autorizado');
  if (centro.estado !== 'activo') throw httpError(403, 'centro_no_activo');
  return { usuario, centro };
}

function asegurarOrganizacionEducacion(datos, centro) {
  let org = datos.orgs.find((x) => x.codigoCentro === centro.codigo_centro);
  if (!org) {
    const fecha = new Date().toISOString();
    org = {
      id: `org_${crypto.randomBytes(6).toString('hex')}`,
      nombre: centro.nombre,
      codigoCentro: centro.codigo_centro,
      creadaEn: fecha,
      revision: 1,
      config: politica.configDefecto(),
      ultimoCambio: { tipo: 'tecnico', fecha },
      historial: []
    };
    datos.orgs.push(org);
  }
  return org;
}

async function obtenerOrganizacionEducacion(centro) {
  let resultado;
  await estadoEducacion.transaccion(async (datos) => {
    resultado = asegurarOrganizacionEducacion(datos, centro);
    return resultado;
  });
  return resultado;
}

function vistaConfiguracion(config) {
  const validada = politica.validar(config);
  const registro = validada.seguridad.pinApagado;
  return {
    ...validada,
    seguridad: { pinDefinido: !!registro, tipoPin: registro ? registro.tipo : null }
  };
}

function pinResultante(actual, intencion) {
  if (intencion.quitarPin === true) return null;
  if (intencion.pinNuevo !== undefined && intencion.pinNuevo !== '') {
    if (!pin.validarPin(intencion.pinNuevo)) throw httpError(400, 'pin_no_valido');
    return pin.crearRegistroPin(intencion.pinNuevo);
  }
  return actual.seguridad && actual.seguridad.pinApagado ? actual.seguridad.pinApagado : null;
}

async function centroDeSolicitudAprobada(solicitud) {
  const existente = await select('PJ27_organizaciones', `solicitud_id=${eq(solicitud.id)}`);
  if (existente.length) return existente[0];
  const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let intento = 0; intento < 100; intento++) {
    const bytes = crypto.randomBytes(8);
    let codigo = '';
    for (const byte of bytes) codigo += caracteres[byte % caracteres.length];
    codigo = `PJ-${codigo.slice(0, 4)}-${codigo.slice(4, 8)}`;
    try {
      const [creada] = await insert('PJ27_organizaciones', [{
        solicitud_id: solicitud.id,
        nombre: solicitud.nombre_centro,
        codigo_centro: codigo
      }]);
      return creada;
    } catch (e) {
      if (e.status !== 409) throw e;
      const porSolicitud = await select('PJ27_organizaciones', `solicitud_id=${eq(solicitud.id)}`);
      if (porSolicitud.length) return porSolicitud[0];
    }
  }
  throw httpError(500, 'no_se_pudo_generar_codigo');
}

async function asegurarMiembroPropietario(centro, usuario) {
  let miembro = await membresia(centro.id, usuario.id);
  if (!miembro) {
    try {
      await insert('PJ27_miembros', [{ org_id: centro.id, user_id: usuario.id, email: usuario.email, rol: 'administrador' }]);
    } catch (e) {
      if (e.status !== 409) throw e;
    }
    miembro = await membresia(centro.id, usuario.id);
  }
  if (miembro && miembro.rol !== 'administrador') {
    await update('PJ27_miembros', `org_id=${eq(centro.id)}&user_id=${eq(usuario.id)}`, { rol: 'administrador' });
    miembro = { ...miembro, rol: 'administrador' };
  }
  return miembro;
}

const config = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.status(200).json(configPublica());
});

// Lo que ve una persona al entrar: sus solicitudes y los centros de los que es titular o admin
const mi = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  res.setHeader('Cache-Control', 'no-store');
  const u = await exigirUsuario(req);
  const solicitudes = await select('PJ27_solicitudes', `user_id=${eq(u.id)}`, '&order=creada_en.desc');
  const miembros = await select('PJ27_miembros', `user_id=${eq(u.id)}`);
  const porId = new Map();
  if (miembros.length) {
    const ids = miembros.map((m) => m.org_id).join(',');
    const orgs = await select('PJ27_organizaciones', `id=in.(${ids})`);
    orgs.forEach((o) => {
      const m = miembros.find((x) => x.org_id === o.id);
      porId.set(o.id, { id: o.id, nombre: o.nombre, codigoCentro: o.codigo_centro, estado: o.estado, rol: m.rol });
    });
  }
  const aprobadas = solicitudes.filter((s) => s.estado === 'aprobada' && s.tipo_centro !== 'docente');
  if (aprobadas.length) {
    for (const solicitud of aprobadas) {
      const o = await centroDeSolicitudAprobada(solicitud);
      await asegurarMiembroPropietario(o, u);
      porId.set(o.id, { id: o.id, nombre: o.nombre, codigoCentro: o.codigo_centro, estado: o.estado, rol: 'administrador' });
    }
  }
  const organizaciones = [...porId.values()];
  const docenteAprobado = solicitudes.some((solicitud) => solicitud.tipo_centro === 'docente' && solicitud.estado === 'aprobada');
  res.status(200).json({ nombre: u.nombre, email: u.email, docenteAprobado, solicitudes: solicitudes.map(resumenSolicitud), organizaciones });
});

// GET: solicitudes de la persona. POST: nueva solicitud (queda pendiente de revisión por RSP)
const solicitud = envolver(async (req, res) => {
  if (req.method === 'GET') {
    const u = await exigirUsuario(req);
    const filas = await select('PJ27_solicitudes', `user_id=${eq(u.id)}`, '&order=creada_en.desc');
    return res.status(200).json({ solicitudes: filas.map(resumenSolicitud) });
  }
  if (req.method !== 'POST') return metodoNoPermitido(res, 'GET, POST');

  const u = await exigirUsuario(req);
  const { datos, aceptaciones } = validarSolicitud(req.body);
  const pendientes = await select('PJ27_solicitudes', `user_id=${eq(u.id)}&estado=eq.pendiente`);
  if (pendientes.length) throw httpError(409, 'solicitud_pendiente');

  const [fila] = await insert('PJ27_solicitudes', [{ ...datos, user_id: u.id, email: u.email }]);
  await insert('PJ27_aceptaciones_documentos', aceptaciones.map((a) => ({ ...a, solicitud_id: fila.id, user_id: u.id })));
  await auditar(u.email, 'solicitud_creada', { solicitud: fila.id });
  res.status(201).json({ id: fila.id, estado: fila.estado });
});

// Panel del centro: solo para quienes son miembros de esa organización
const org = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  const u = await exigirUsuario(req);
  const orgId = String(req.query.orgId || '');
  if (!/^[0-9a-f-]{36}$/i.test(orgId)) throw httpError(404, 'no_encontrado');
  const m = await membresia(orgId, u.id);
  if (!m) throw httpError(403, 'no_autorizado');

  const [o] = await select('PJ27_organizaciones', `id=${eq(orgId)}`);
  if (!o) throw httpError(404, 'no_encontrado');
  const miembros = await select('PJ27_miembros', `org_id=${eq(orgId)}`);
  const [sol] = await select('PJ27_solicitudes', `id=${eq(o.solicitud_id)}`);

  res.status(200).json({
    organizacion: { id: o.id, nombre: o.nombre, codigoCentro: o.codigo_centro, estado: o.estado, creadaEn: o.creada_en },
    tuRol: m.rol,
    miembros: miembros.map((x) => ({ email: x.email, rol: x.rol, desde: x.creado_en })),
    solicitud: sol ? resumenSolicitud(sol) : null
  });
});

// Gestión de equipos y política por parte de la cuenta administradora del centro.
const dispositivos = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  const { centro } = await centroAdministrador(req, req.query.orgId);
  const orgCentro = await obtenerOrganizacionEducacion(centro);
  const datos = await estadoEducacion.leer();
  const org = datos.orgs.find((x) => x.id === orgCentro.id);
  return res.status(200).json({
    codigoCentro: centro.codigo_centro,
    revision: org.revision,
    config: vistaConfiguracion(org.config),
    dispositivos: datos.devices.filter((x) => x.orgId === org.id).map((x) => ({
      id: x.id, nombre: x.nombre, plataforma: x.plataforma || null, estado: x.estado, appVersion: x.appVersion,
      vinculadoEn: x.vinculadoEn, ultimoContacto: x.ultimoContacto, revocadoEn: x.revocadoEn || null
    }))
  });
});

const configDispositivos = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  const { centro } = await centroAdministrador(req, req.query.orgId);
  const org = await obtenerOrganizacionEducacion(centro);
  return res.status(200).json({ config: vistaConfiguracion(org.config), revision: org.revision });
});

const guardarConfigDispositivos = envolver(async (req, res) => {
  if (req.method !== 'PUT') return metodoNoPermitido(res, 'PUT');
  const { centro, usuario } = await centroAdministrador(req, req.query.orgId);
  const resultado = await estadoEducacion.transaccion(async (datos) => {
    const org = asegurarOrganizacionEducacion(datos, centro);
    const anterior = politica.validar(org.config);
    const cuerpoConfig = req.body && req.body.config || {};
    const nueva = politica.validar({
      ...anterior,
      ...cuerpoConfig,
      seguridad: { pinApagado: pinResultante(anterior, cuerpoConfig.seguridad || {}) }
    });
    const tipoCambio = politica.clasificar(anterior, nueva);
    if (JSON.stringify(anterior) === JSON.stringify(nueva)) return { sinCambios: true, revision: org.revision };
    const permitiaTransmision = anterior.progreso === 'centro' && anterior.privacidad.transmisionCentral;
    const permiteTransmision = nueva.progreso === 'centro' && nueva.privacidad.transmisionCentral;
    if ((permitiaTransmision && !permiteTransmision) || nueva.progreso === 'ninguno') {
      datos.progresos = (datos.progresos || []).filter((p) => p.orgId !== org.id);
    }
    org.historial = org.historial || [];
    org.historial.push({ revision: org.revision, fecha: new Date().toISOString(), tipoCambio, anterior });
    org.config = nueva;
    org.revision += 1;
    org.ultimoCambio = { tipo: tipoCambio, fecha: new Date().toISOString() };
    datos.auditoria.push({ fecha: new Date().toISOString(), actor: usuario.email, accion: 'configuracion_cambiada', detalle: { orgId: org.id, tipo: tipoCambio, revision: org.revision } });
    return { revision: org.revision, tipoCambio };
  });
  return res.status(200).json(resultado);
});

const desvincularDispositivo = envolver(async (req, res) => {
  if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
  const { centro, usuario } = await centroAdministrador(req, req.query.orgId);
  const dispositivoId = String(req.query.deviceId || '');
  await estadoEducacion.transaccion(async (datos) => {
    const org = asegurarOrganizacionEducacion(datos, centro);
    const dispositivo = datos.devices.find((x) => x.id === dispositivoId && x.orgId === org.id);
    if (!dispositivo) throw httpError(404, 'no_encontrado');
    dispositivo.estado = 'desvinculado';
    dispositivo.secreto = null;
    dispositivo.revocadoEn = new Date().toISOString();
    datos.auditoria.push({ fecha: new Date().toISOString(), actor: usuario.email, accion: 'dispositivo_desvinculado', detalle: { id: dispositivo.id, orgId: org.id } });
    return { ok: true };
  });
  return res.status(200).json({ ok: true });
});

// El nombre viaja en la política firmada: subir la revisión hace que el equipo la vuelva a pedir
function renombrar(datos, org, dispositivoId, valor) {
  const nombre = String(valor || '').replace(/[\u0000-\u001f]/g, '').trim();
  if (!nombre || nombre.length > 40) throw httpError(400, 'nombre_no_valido');
  const dispositivo = datos.devices.find((x) => x.id === dispositivoId && x.orgId === org.id);
  if (!dispositivo) throw httpError(404, 'no_encontrado');
  dispositivo.nombre = nombre;
  org.revision += 1;
  return { id: dispositivo.id, nombre };
}
const renombrarDispositivo = cambioDeCentro('dispositivo_renombrado', (d, org, req) => {
  const r = renombrar(d, org, String(req.query.deviceId || ''), req.body && req.body.nombre);
  return { detalle: { id: r.id }, respuesta: { ok: true, nombre: r.nombre } };
});

// Bloqueo decidido por el centro. No puede levantar los bloqueos de administración ni de integridad.
function bloquear(datos, org, dispositivoId, body, ahoraMs = Date.now()) {
  const equipos = datos.devices.filter((x) => x.orgId === org.id && x.estado !== 'desvinculado' && (dispositivoId === 'todos' || x.id === dispositivoId));
  if (!equipos.length) throw httpError(404, 'no_encontrado');
  if (body.quitar === true) { equipos.forEach((x) => { delete x.bloqueoCentro; }); return { equipos: equipos.length }; }
  const motivo = String(body.motivo || '').replace(/\s+/g, ' ').trim();
  if (motivo.length < 3 || motivo.length > 200) throw httpError(400, 'motivo_no_valido');
  let hasta = null;
  if (body.hasta) {
    const fin = Date.parse(`${body.hasta}T23:59:59Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.hasta) || !(fin > ahoraMs)) throw httpError(400, 'fecha_fin_no_valida');
    hasta = new Date(fin).toISOString();
  }
  equipos.forEach((x) => { x.bloqueoCentro = { motivo, hasta, desde: new Date(ahoraMs).toISOString() }; });
  return { equipos: equipos.length };
}
const bloquearDispositivo = cambioDeCentro('dispositivo_bloqueo_centro', (d, org, req) => {
  const id = String(req.query.deviceId || ''), body = req.body || {};
  const r = bloquear(d, org, id, body);
  return { detalle: { id, quitar: body.quitar === true }, respuesta: { ok: true, ...r } };
});
const aceptarCondiciones = cambioDeCentro('condiciones_aceptadas', (d, org, req) => {
  const v = (req.body && req.body.versiones) || {};
  const vigentes = acceso.condiciones(org).vigentes;
  if (Object.keys(vigentes).some((k) => v[k] !== vigentes[k])) throw httpError(409, 'version_obsoleta');
  org.condiciones = { versiones: { ...vigentes }, fecha: new Date().toISOString() };
  return { detalle: org.condiciones, respuesta: { ok: true } };
});

// Vista del panel: progreso seudónimo (IdAlum) y documentos normativos aplicables. Solo administración del centro.
function seguimientoDe(datos, org, ahoraMs = Date.now()) {
  const permitido = org.config.progreso === 'centro' && org.config.privacidad?.transmisionCentral === true;
  const dias = org.config.privacidad?.conservacionDias || 365;
  const limite = ahoraMs - dias * 86400000;
  const equipos = datos.devices.filter((x) => x.orgId === org.id);
  const nombres = new Map(equipos.map((x) => [x.id, x.nombre]));
  const alumnos = !permitido ? [] : (datos.progresos || [])
    .filter((p) => p.orgId === org.id && Date.parse(p.actualizadoEn) > limite)
    .map((p) => {
      const actividades = Object.entries(p.datos?.actividades || {}).map(([id, r]) => ({ id, verdes: r.verdes, rojos: r.rojos, completada: r.completada }));
      return {
        idAlum: p.IdAlum, dispositivo: nombres.get(p.deviceId) || null, actualizadoEn: p.actualizadoEn, actividades,
        completadas: actividades.filter((a) => a.completada).length,
        verdes: actividades.reduce((n, a) => n + a.verdes, 0), rojos: actividades.reduce((n, a) => n + a.rojos, 0)
      };
    });
  const aceptaciones = datos.aceptaciones || [];
  const documentos = documentosParaOrg({ documentos: datos.documentos || [] }, org).map((doc) => ({
    titulo: doc.titulo, tipo: doc.tipo, version: doc.version, requiereAceptacion: doc.requiereAceptacion, requiereLectura: doc.requiereLectura,
    equiposConformes: equipos.filter((e) => e.estado === 'activo' && aceptaciones.some((a) => a.deviceId === e.id && a.documentoId === doc.id && a.version === doc.version && a.estado === 'vigente')).length
  }));
  return { permitido, conservacionDias: dias, equiposActivos: equipos.filter((e) => e.estado === 'activo').length, alumnos, documentos };
}

const seguimiento = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  res.setHeader('Cache-Control', 'no-store');
  const { centro } = await centroAdministrador(req, req.query.orgId);
  const orgCentro = await obtenerOrganizacionEducacion(centro);
  const datos = await estadoEducacion.leer();
  return res.status(200).json(seguimientoDe(datos, datos.orgs.find((x) => x.id === orgCentro.id)));
});

const borrarProgreso = envolver(async (req, res) => {
  if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
  const { centro, usuario } = await centroAdministrador(req, req.query.orgId);
  const idAlum = String(req.query.idAlum || '');
  if (!/^alum_[a-f0-9]{32}$/.test(idAlum)) throw httpError(400, 'id_alum_no_valido');
  await estadoEducacion.transaccion(async (datos) => {
    const org = asegurarOrganizacionEducacion(datos, centro);
    const antes = (datos.progresos || []).length;
    datos.progresos = (datos.progresos || []).filter((p) => p.orgId !== org.id || p.IdAlum !== idAlum);
    if (datos.progresos.length === antes) throw httpError(404, 'no_encontrado');
    datos.auditoria.push({ fecha: new Date().toISOString(), actor: usuario.email, accion: 'progreso_borrado', detalle: { orgId: org.id, IdAlum: idAlum } });
    return { ok: true };
  });
  return res.status(200).json({ ok: true });
});

// Todo lo que necesita el panel en una sola petición (una lectura del estado)
function panelDe(datos, org) {
  return {
    revision: org.revision,
    config: vistaConfiguracion(org.config),
    dispositivos: datos.devices.filter((x) => x.orgId === org.id).map((x) => ({
      id: x.id, nombre: x.nombre, plataforma: x.plataforma || null, estado: x.estado, appVersion: x.appVersion,
      vinculadoEn: x.vinculadoEn, ultimoContacto: x.ultimoContacto, revocadoEn: x.revocadoEn || null,
      bloqueo: x.estado === 'bloqueado' ? { motivo: x.motivoBloqueo || '', externo: true } : acceso.bloqueoEquipo(x)
    })),
    condiciones: acceso.condiciones(org),
    alumnos: alumnado.deOrg(datos, org.id).map(alumnado.vista),
    actualizacion: actualizaciones.vigente(org.actualizacion) ? org.actualizacion : null,
    instalador: instalador.publicado(),
    seguimiento: seguimientoDe(datos, org)
  };
}

const panel = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  res.setHeader('Cache-Control', 'no-store');
  const { centro } = await centroAdministrador(req, req.query.orgId);
  let salida;
  await estadoEducacion.transaccion(async (datos) => {
    const org = asegurarOrganizacionEducacion(datos, centro);
    salida = panelDe(datos, org);
  });
  return res.status(200).json({ codigoCentro: centro.codigo_centro, ...salida });
});

// Cambios del centro sobre su estado: valida identidad, aplica y deja constancia (sin nombres en la auditoría)
function cambioDeCentro(accion, fn, despues) {
  return envolver(async (req, res) => {
    if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
    res.setHeader('Cache-Control', 'no-store');
    const { centro, usuario } = await centroAdministrador(req, req.query.orgId);
    let salida;
    await estadoEducacion.transaccion(async (datos) => {
      const org = asegurarOrganizacionEducacion(datos, centro);
      const { detalle, respuesta } = fn(datos, org, req);
      datos.auditoria.push({ fecha: new Date().toISOString(), actor: usuario.email, accion, detalle: { orgId: org.id, ...detalle } });
      salida = respuesta;
    });
    if (despues) await despues(salida, req);
    return res.status(200).json(salida);
  });
}

const crearAlumnos = cambioDeCentro('cuentas_creadas', (d, org, req) => {
  const nuevas = alumnado.crear(d, org, req.body && req.body.alumnos);
  return { detalle: { total: nuevas.length }, respuesta: { alumnos: nuevas.map(alumnado.vista) } };
});
const editarAlumno = cambioDeCentro('cuenta_editada', (d, org, req) => {
  const a = alumnado.editar(d, org, String(req.query.idAlum || ''), req.body);
  return { detalle: { IdAlum: a.IdAlum }, respuesta: { alumno: alumnado.vista(a) } };
});
const eliminarAlumno = cambioDeCentro('cuenta_eliminada', (d, org, req) => {
  const idAlum = String(req.query.idAlum || '');
  alumnado.eliminar(d, org, idAlum);
  req.pjBorrado = { orgId: org.id, idAlum };
  return { detalle: { IdAlum: idAlum }, respuesta: { ok: true } };
}, async (salida, req) => {
  // Con la cuenta se borran sus trabajos guardados en el centro
  try { await trabajos.purgar(req.pjBorrado.orgId, req.pjBorrado.idAlum); }
  catch (e) { if (e.codigo !== 'bd_tabla_no_encontrada') console.error('[pj27] no se pudieron borrar los trabajos', e.codigo || e.message); }
});
const pedirActualizacion = cambioDeCentro('actualizacion_solicitada', (d, org, req) => {
  if (req.body && req.body.cancelar === true) return { detalle: { cancelada: true }, respuesta: { cancelada: actualizaciones.cancelar(org) } };
  const o = actualizaciones.crear(d, org, req.body && req.body.equipos);
  return { detalle: { ordenId: o.id, equipos: Object.keys(o.equipos).length }, respuesta: { actualizacion: o } };
});

// Miniaturas: { es, ca, en, eu } como data URL de imagen, máximo 400 KB cada una
const IDIOMAS_MINIATURA = ['es', 'ca', 'en', 'eu'];
function validarMiniaturas(m) {
  if (m == null) return null;
  if (typeof m !== 'object' || Array.isArray(m)) throw httpError(400, 'miniaturas_no_validas');
  const salida = {};
  for (const [k, v] of Object.entries(m)) {
    if (!IDIOMAS_MINIATURA.includes(k)) throw httpError(400, 'miniaturas_no_validas');
    if (typeof v !== 'string' || !/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v) || v.length > 400 * 1024) throw httpError(400, 'miniaturas_no_validas');
    salida[k] = v;
  }
  return Object.keys(salida).length ? salida : null;
}

const crearActividad = envolver(async (req, res) => {
  if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
  const usuario = await exigirUsuario(req);
  const body = req.body || {};
  const titulo = String(body.titulo || '').trim();
  const descripcion = String(body.descripcion || '').trim();
  const contenido = body.contenido;
  const recompensa = Number(body.recompensa ?? 0);
  if (titulo.length < 3 || titulo.length > 160) throw httpError(400, 'titulo_no_valido');
  if (descripcion.length < 10 || descripcion.length > 2000) throw httpError(400, 'descripcion_no_valida');
  if (!contenido || typeof contenido !== 'object' || !Array.isArray(contenido.bloques) || !contenido.bloques.length) {
    throw httpError(400, 'contenido_no_valido');
  }
  if (!Number.isInteger(recompensa) || recompensa < 0 || recompensa > 10000) throw httpError(400, 'recompensa_no_valida');
  if (contenido.niveles !== undefined) {
    if (!Array.isArray(contenido.niveles) || contenido.niveles.length < 2 || contenido.niveles.length > 12) throw httpError(400, 'niveles_no_validos');
    const recompensasNiveles = contenido.niveles.map((nivel) => Number(nivel?.recompensa));
    if (contenido.niveles.some((nivel) => !nivel || !Array.isArray(nivel.bloques) || !nivel.bloques.length) ||
        recompensasNiveles.some((valor) => !Number.isInteger(valor) || valor < 0) ||
        recompensasNiveles.reduce((total, valor) => total + valor, 0) > recompensa) throw httpError(400, 'reparto_recompensa_no_valido');
  }
  const miniaturas = validarMiniaturas(body.miniaturas);
  const miniaturaDiseno = body.miniatura_diseno && typeof body.miniatura_diseno === 'object' && JSON.stringify(body.miniatura_diseno).length <= 20 * 1024 ? body.miniatura_diseno : null;
  if (miniaturaDiseno && Array.isArray(miniaturaDiseno.capas) && miniaturaDiseno.capas.some((c) => c && c.subida) && miniaturaDiseno.derechos !== true) throw httpError(400, 'derechos_imagen_no_confirmados');
  if (JSON.stringify({ ...body, miniaturas: null, miniatura_diseno: null }).length > 256 * 1024) throw httpError(413, 'demasiado_grande');

  let autor;
  let payload;
  if (body.tipoAutor === 'centro') {
    const { centro } = await centroAdministrador(req, body.orgId);
    autor = centro.nombre;
    payload = {
      tipo_titular: 'centro', dip: null, eip: null,
      codigo_centro: centro.codigo_centro, nombre_entidad: autor, nombre_autor: null
    };
  } else if (body.tipoAutor === 'docente') {
    const aprobadas = await select('PJ27_solicitudes', `user_id=${eq(usuario.id)}&tipo_centro=eq.docente&estado=eq.aprobada`);
    if (!aprobadas.length) throw httpError(403, 'docente_no_aprobado');
    autor = usuario.nombre || usuario.email;
    payload = { tipo_titular: 'profesor', dip: null, eip: null, nombre_entidad: null, nombre_autor: autor };
  } else {
    throw httpError(400, 'tipo_autor_no_valido');
  }

  const actividad = {
    ...payload,
    titulo, descripcion,
    categoria: String(body.categoria || 'General').slice(0, 80),
    tipo: 'otro',
    edad_recomendada: String(body.edad_recomendada || '6-12').slice(0, 20),
    dificultad: ['facil', 'media', 'dificil'].includes(body.dificultad) ? body.dificultad : 'media',
    tiempo_estimado: Math.max(1, Math.min(240, Number(body.tiempo_estimado) || 10)),
    num_preguntas: Math.max(0, Number(body.num_preguntas) || 0),
    num_fases: contenido.niveles?.length || contenido.bloques.length,
    precio_licencia: 0, precio_intento: 0, recompensa, subvencionada: false,
    contenido: miniaturaDiseno ? { ...contenido, __miniaturaDiseno: miniaturaDiseno } : contenido,
    // Miniaturas de marca en cada idioma (WebP/JPEG/PNG en data URL); RSP las revisa junto a la actividad
    ...(miniaturas ? { miniaturas } : {})
  };
  const endpoint = process.env.PJ_ACTIVIDADES_API_URL || 'https://rsp.laplaceta.org/api/junior/actividades';
  const respuesta = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(actividad)
  });
  const resultado = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok || !resultado.success) {
    return res.status(respuesta.status || 502).json(resultado.error || resultado.mensaje
      ? resultado
      : { success: false, error: 'revision_no_disponible' });
  }
  await auditar(usuario.email, 'actividad_enviada_revision', { titulo, autor, tipoAutor: body.tipoAutor });
  return res.status(200).json({ ...resultado, autor });
});

// Cola de revisión de RSP (solo personal autorizado)
const rspLista = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  await exigirRSP(req);
  const estado = ['pendiente', 'aprobada', 'rechazada'].includes(req.query.estado) ? req.query.estado : 'pendiente';
  const filas = await select('PJ27_solicitudes', `estado=${eq(estado)}`, '&order=creada_en.asc');
  res.status(200).json({
    solicitudes: filas.map((f) => ({
      id: f.id, nombreCentro: f.nombre_centro, tipoCentro: f.tipo_centro, ciudad: f.ciudad,
      codigoCentroOficial: f.codigo_centro_oficial, responsable: f.responsable_nombre, cargo: f.responsable_cargo,
      telefono: f.telefono, emailContacto: f.email_contacto, cuentaSolicitante: f.email,
      estado: f.estado, creadaEn: f.creada_en, motivoRechazo: f.motivo_rechazo
    }))
  });
});

// Decisión de RSP: aprobar (crea el centro y su código) o rechazar con motivo
const rspDecision = envolver(async (req, res) => {
  if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
  const rsp = await exigirRSP(req);
  const id = String(req.query.id || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw httpError(404, 'solicitud_no_encontrada');
  const accion = req.body && req.body.accion;

  if (accion === 'aprobar') {
    const r = await rpc('PJ27_aprobar_solicitud', { p_solicitud: id, p_revisor: rsp.email });
    await auditar(rsp.email, 'solicitud_aprobada', { solicitud: id, organizacion: r.organizacion_id });
    return res.status(200).json({ estado: 'aprobada', codigoCentro: r.codigo_centro, organizacionId: r.organizacion_id });
  }

  if (accion === 'rechazar') {
    const motivo = String((req.body && req.body.motivo) || '').trim();
    if (motivo.length < 10 || motivo.length > 500) throw httpError(400, 'campo_invalido', { campo: 'motivo' });
    const filas = await update('PJ27_solicitudes', `id=${eq(id)}&estado=eq.pendiente`,
      { estado: 'rechazada', motivo_rechazo: motivo, revisada_en: new Date().toISOString(), revisada_por: rsp.email });
    if (!filas.length) throw httpError(409, 'solicitud_no_pendiente');
    await auditar(rsp.email, 'solicitud_rechazada', { solicitud: id });
    return res.status(200).json({ estado: 'rechazada' });
  }

  throw httpError(400, 'accion_no_valida');
});

module.exports = { validarMiniaturas, panel, panelDe, crearAlumnos, editarAlumno, eliminarAlumno, pedirActualizacion, seguimiento, borrarProgreso, seguimientoDe, config, mi, solicitud, org, dispositivos, configDispositivos, guardarConfigDispositivos, desvincularDispositivo, renombrarDispositivo, renombrar, bloquearDispositivo, bloquear, aceptarCondiciones, crearActividad, rspLista, rspDecision };
