'use strict';
// Placeta Junior Code · rutas de retos.
//   Públicas (SIN cuentas): ver un reto y entregarlo.  →  retoPublico, entregar
//   Centros (con cuenta):   crear, publicar, ver resultados, verificar comprobantes.
// Las despacha lib/education/centers/handler.js (misma función de Vercel, límite de funciones).
const W = require('../../public/code/web-engine.js');
const BASE = require('../../public/code/retos-base.js');
const { exigirUsuario, membresia } = require('../auth.js');
const { eq, select, insert, update, rest } = require('../supabase.js');
const { httpError, envolver, metodoNoPermitido } = require('../errores.js');
const V = require('./validacion.js');
const C = require('./comprobante.js');

const MAX_CUERPO = 70000;       // bytes del programa recibido
const MAX_ENTREGAS_INTENTO = 60; // freno a entregas automáticas desde un mismo intento

function cuerpo(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { throw httpError(400, 'json_no_valido'); } }
  if (!b || typeof b !== 'object') throw httpError(400, 'json_no_valido');
  return b;
}

/* ── Reto visible para el alumnado ── */
async function cargarPublicado(codigo) {
  const [act] = await select('pj_activities', `codigo=${eq(codigo)}&estado=eq.publicada`);
  if (!act) return null;
  const [pub] = await select('pj_activity_publications', `activity_id=${eq(act.id)}&activa=is.true`);
  if (!pub) return null;
  const reqs = await select('pj_activity_requirements', `activity_id=${eq(act.id)}`);
  return { act, pub, reto: V.retoDeFilas(act, reqs) };
}
function comprobarAcceso(pub, acceso) {
  if (pub.ambito === 'publico') return;
  if (!acceso || !C.comparar(C.hashAcceso(acceso), pub.acceso_hash)) throw httpError(403, 'acceso_requerido');
}

const retoPublico = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  res.setHeader('Cache-Control', 'no-store');
  const codigo = V.validarCodigoReto(req.query.codigo);
  const oficial = BASE.buscar(codigo);
  if (oficial) return res.status(200).json({ reto: oficial });
  const r = await cargarPublicado(codigo);
  if (!r) throw httpError(404, 'reto_no_encontrado');
  comprobarAcceso(r.pub, String(req.query.c || ''));
  res.status(200).json({ reto: r.reto });
});

/* ── Entrega anónima ── */
function detalleCorto(ev) { return ev.requisitos.map((q) => ({ id: q.id, ok: q.ok, nivel: q.nivel })); }

const entregar = envolver(async (req, res) => {
  if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
  res.setHeader('Cache-Control', 'no-store');
  const codigo = V.validarCodigoReto(req.query.codigo);
  const b = cuerpo(req);
  if (JSON.stringify(b.programa || {}).length > MAX_CUERPO) throw httpError(413, 'programa_demasiado_grande');
  const intento = V.validarIntento(b.intento);
  const identificador = V.validarIdentificador(b.identificador);
  const san = W.sanear(b.programa);
  if (san.errores.includes('demasiados_bloques') || san.errores.includes('demasiado_profundo')) throw httpError(400, 'programa_no_valido');

  const oficial = BASE.buscar(codigo);
  let reto, act = null;
  if (oficial) {
    reto = oficial; // los retos oficiales se comprueban y firman, pero no se guardan: no hay docente receptor
  } else {
    const r = await cargarPublicado(codigo);
    if (!r) throw httpError(404, 'reto_no_encontrado');
    comprobarAcceso(r.pub, String(b.acceso || ''));
    reto = r.reto; act = r.act;
    if (reto.pide_identificador && !identificador) throw httpError(400, 'identificador_obligatorio');
  }

  const ev = W.evaluar(reto, san.programa);
  const datosFirma = { codigo, intento, huella: ev.huella, cumplidos: ev.cumplidos, total: ev.total };
  const firma = C.firmar(datosFirma);
  const comprobante = `PJ-${codigo.replace(/[^A-Z0-9]/g, '')}-${intento}-${firma}`;
  const resultado = { cumplidos: ev.cumplidos, total: ev.total, superado: ev.superado, porcentaje: ev.porcentaje };
  if (!act) return res.status(200).json({ ok: true, comprobante, resultado, guardada: false });

  /* Intento (identificador aleatorio) → entrega → resultado. Sin IP, sin agente de usuario, sin nombre. */
  let [intentoFila] = await select('pj_activity_attempts', `activity_id=${eq(act.id)}&intento_ref=${eq(intento)}`);
  if (!intentoFila) {
    if (reto.max_intentos && identificador) {
      const previos = await select('pj_activity_attempts', `activity_id=${eq(act.id)}&identificador=${eq(identificador)}`, '&select=id&limit=50');
      if (previos.length >= reto.max_intentos) throw httpError(409, 'intentos_agotados');
    }
    try {
      [intentoFila] = await insert('pj_activity_attempts', [{ activity_id: act.id, intento_ref: intento, identificador: identificador || null, n_entregas: 0 }]);
    } catch (e) {
      if (e.status !== 409) throw e;
      [intentoFila] = await select('pj_activity_attempts', `activity_id=${eq(act.id)}&intento_ref=${eq(intento)}`);
    }
  }
  if (intentoFila.n_entregas >= MAX_ENTREGAS_INTENTO) throw httpError(429, 'demasiadas_entregas');
  const [sub] = await insert('pj_activity_submissions', [{ attempt_id: intentoFila.id, programa: san.programa, huella: ev.huella }]);
  await insert('pj_activity_results', [{ submission_id: sub.id, cumplidos: ev.cumplidos, total: ev.total, porcentaje: ev.porcentaje, superado: ev.superado, detalle: detalleCorto(ev), firma }]);
  await update('pj_activity_attempts', `id=${eq(intentoFila.id)}`, {
    n_entregas: intentoFila.n_entregas + 1, ultima_entrega_en: new Date().toISOString(),
    ...(identificador && !intentoFila.identificador ? { identificador } : {})
  });
  res.status(200).json({ ok: true, comprobante, resultado, guardada: true });
});

/* ── Centros: identidad y permisos (administrador o docente de un centro activo) ── */
async function centroDocente(req, orgId) {
  const usuario = await exigirUsuario(req);
  if (!/^[0-9a-f-]{36}$/i.test(String(orgId || ''))) throw httpError(404, 'no_encontrado');
  const [centro] = await select('PJ27_organizaciones', `id=${eq(orgId)}`);
  if (!centro) throw httpError(404, 'no_encontrado');
  const m = await membresia(orgId, usuario.id);
  if (!m || !['administrador', 'docente'].includes(m.rol)) throw httpError(403, 'no_autorizado');
  if (centro.estado !== 'activo') throw httpError(403, 'centro_no_activo');
  return { usuario, centro, rol: m.rol };
}
async function actividadDelCentro(orgId, id) {
  if (!/^[0-9a-f-]{36}$/i.test(String(id || ''))) throw httpError(404, 'reto_no_encontrado');
  const [act] = await select('pj_activities', `id=${eq(id)}&org_id=${eq(orgId)}`);
  if (!act) throw httpError(404, 'reto_no_encontrado');
  return act;
}
function vistaActividad(act, reqs, pub, stats) {
  return {
    id: act.id, codigo: act.codigo, nombre: act.nombre, etapa: act.etapa, modalidad: act.modalidad, dificultad: act.dificultad,
    objetivo: act.objetivo, instrucciones: act.instrucciones, estado: act.estado, config: act.config || {},
    requisitos: (reqs || []).sort((a, b) => a.orden - b.orden).map((r) => r.definicion),
    publicacion: pub ? { ambito: pub.ambito, activa: pub.activa, publicadaEn: pub.publicada_en } : null,
    creadaEn: act.creada_en, actualizadaEn: act.actualizada_en, ...(stats ? { stats } : {})
  };
}
async function guardarRequisitos(actId, requisitos) {
  await rest('DELETE', 'pj_activity_requirements', { filtros: `?activity_id=${eq(actId)}` });
  if (requisitos.length) await insert('pj_activity_requirements', requisitos.map((definicion, i) => ({ activity_id: actId, orden: i + 1, definicion })));
}

/* GET lista · POST crear/editar */
const retos = envolver(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { usuario, centro } = await centroDocente(req, req.query.orgId);
  if (req.method === 'GET') {
    const acts = await select('pj_activities', `org_id=${eq(centro.id)}&estado=neq.archivada`, '&order=creada_en.desc&limit=200');
    const ids = acts.map((a) => a.id);
    let reqs = [], pubs = [], intentos = [];
    if (ids.length) {
      const lista = ids.join(',');
      reqs = await select('pj_activity_requirements', `activity_id=in.(${lista})`);
      pubs = await select('pj_activity_publications', `activity_id=in.(${lista})&activa=is.true`);
      intentos = await select('pj_activity_attempts', `activity_id=in.(${lista})`, '&select=activity_id,n_entregas&limit=5000');
    }
    return res.status(200).json({
      retos: acts.map((a) => {
        const ints = intentos.filter((i) => i.activity_id === a.id);
        return vistaActividad(a, reqs.filter((r) => r.activity_id === a.id), pubs.find((p) => p.activity_id === a.id), {
          intentos: ints.length, entregas: ints.reduce((n, i) => n + i.n_entregas, 0)
        });
      })
    });
  }
  if (req.method !== 'POST') return metodoNoPermitido(res, 'GET, POST');
  const b = cuerpo(req);
  const datos = V.validarReto(b);
  const fila = { nombre: datos.nombre, etapa: datos.etapa, modalidad: datos.modalidad, dificultad: datos.dificultad, objetivo: datos.objetivo, instrucciones: datos.instrucciones, config: datos.config, actualizada_en: new Date().toISOString() };
  let act;
  if (b.id) {
    act = await actividadDelCentro(centro.id, b.id);
    if (act.estado === 'archivada') throw httpError(409, 'reto_archivado');
    [act] = await update('pj_activities', `id=${eq(act.id)}`, fila);
  } else {
    for (let intento = 0; intento < 6 && !act; intento++) {
      const codigo = `WEB-${C.sufijoCodigo()}`;
      try { [act] = await insert('pj_activities', [{ ...fila, org_id: centro.id, codigo, estado: 'borrador', creada_por: usuario.id }]); }
      catch (e) { if (e.status !== 409) throw e; }
    }
    if (!act) throw httpError(503, 'no_se_pudo_generar_codigo');
  }
  await guardarRequisitos(act.id, datos.requisitos);
  res.status(b.id ? 200 : 201).json({ reto: vistaActividad(act, datos.requisitos.map((definicion, i) => ({ orden: i + 1, definicion })), null) });
});

/* POST publicar / cerrar / volver a borrador / archivar / borrar entregas */
const publicar = envolver(async (req, res) => {
  if (req.method !== 'POST') return metodoNoPermitido(res, 'POST');
  res.setHeader('Cache-Control', 'no-store');
  const { usuario, centro } = await centroDocente(req, req.query.orgId);
  const act = await actividadDelCentro(centro.id, req.query.id);
  const b = cuerpo(req);
  const accion = String(b.accion || '');
  const ahora = new Date().toISOString();
  const cerrarPublicacion = () => rest('PATCH', 'pj_activity_publications', { filtros: `?activity_id=${eq(act.id)}&activa=is.true`, cuerpo: { activa: false, cerrada_en: ahora } });
  if (accion === 'publicar') {
    const ambito = b.ambito === 'codigo' ? 'codigo' : 'publico';
    const reqs = await select('pj_activity_requirements', `activity_id=${eq(act.id)}`);
    V.validarReto({ ...act, ...(act.config || {}), requisitos: reqs.map((r) => r.definicion) });
    await cerrarPublicacion();
    const acceso = ambito === 'codigo' ? C.nuevoCodigoAcceso() : null;
    await insert('pj_activity_publications', [{ activity_id: act.id, ambito, acceso_hash: acceso ? C.hashAcceso(acceso) : null }]);
    await update('pj_activities', `id=${eq(act.id)}`, { estado: 'publicada', actualizada_en: ahora });
    return res.status(200).json({ ok: true, estado: 'publicada', ambito, codigo: act.codigo, enlace: `/code/retos/${act.codigo}${acceso ? `?c=${acceso}` : ''}`, ...(acceso ? { codigoAcceso: acceso } : {}) });
  }
  if (accion === 'cerrar' || accion === 'borrador' || accion === 'archivar') {
    await cerrarPublicacion();
    const estado = accion === 'cerrar' ? 'cerrada' : accion === 'archivar' ? 'archivada' : 'borrador';
    await update('pj_activities', `id=${eq(act.id)}`, { estado, actualizada_en: ahora });
    return res.status(200).json({ ok: true, estado });
  }
  if (accion === 'borrar_entregas') {
    await rest('DELETE', 'pj_activity_attempts', { filtros: `?activity_id=${eq(act.id)}` });
    return res.status(200).json({ ok: true });
  }
  void usuario;
  throw httpError(400, 'accion_no_valida');
});

/* GET resultados y estadísticas (+ ?entrega=<id> para ver el programa de una entrega) */
const resultados = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  res.setHeader('Cache-Control', 'no-store');
  const { centro } = await centroDocente(req, req.query.orgId);
  const act = await actividadDelCentro(centro.id, req.query.id);
  if (req.query.entrega) {
    if (!/^[0-9a-f-]{36}$/i.test(String(req.query.entrega))) throw httpError(404, 'no_encontrado');
    const [sub] = await select('pj_activity_submissions', `id=${eq(req.query.entrega)}`, '&select=id,programa,huella,enviada_en,attempt_id');
    if (!sub) throw httpError(404, 'no_encontrado');
    const [int] = await select('pj_activity_attempts', `id=${eq(sub.attempt_id)}&activity_id=${eq(act.id)}`);
    if (!int) throw httpError(404, 'no_encontrado');
    const reqs = await select('pj_activity_requirements', `activity_id=${eq(act.id)}`);
    const reto = V.retoDeFilas(act, reqs);
    const ev = W.evaluar(reto, sub.programa);
    return res.status(200).json({ programa: sub.programa, html: W.aHTML(ev.salida), huella: sub.huella });
  }
  const reqs = await select('pj_activity_requirements', `activity_id=${eq(act.id)}`);
  const intentos = await select('pj_activity_attempts', `activity_id=${eq(act.id)}`,
    '&select=id,intento_ref,identificador,n_entregas,creado_en,ultima_entrega_en,pj_activity_submissions(id,enviada_en,pj_activity_results(cumplidos,total,superado,porcentaje,detalle))&order=ultima_entrega_en.desc&limit=500');
  const filas = intentos.map((i) => {
    const subs = (i.pj_activity_submissions || []).slice().sort((a, b) => String(b.enviada_en).localeCompare(String(a.enviada_en)));
    const ult = subs[0] || null;
    const r = ult && (Array.isArray(ult.pj_activity_results) ? ult.pj_activity_results[0] : ult.pj_activity_results);
    return { intento: i.intento_ref, identificador: i.identificador, entregas: i.n_entregas, ultima: i.ultima_entrega_en, entregaId: ult && ult.id, cumplidos: r ? r.cumplidos : 0, total: r ? r.total : 0, superado: !!(r && r.superado), porcentaje: r ? r.porcentaje : 0, detalle: r ? r.detalle : [] };
  });
  const porRequisito = reqs.sort((a, b) => a.orden - b.orden).map((q) => {
    const id = q.definicion.id; let ok = 0;
    filas.forEach((f) => { if ((f.detalle || []).some((d) => d.id === id && d.ok)) ok += 1; });
    return { id, etiqueta: q.definicion.etiqueta, cumplen: ok, de: filas.length, porcentaje: filas.length ? Math.round(ok * 100 / filas.length) : 0 };
  });
  const superados = filas.filter((f) => f.superado).length;
  res.status(200).json({
    reto: { id: act.id, codigo: act.codigo, nombre: act.nombre, estado: act.estado },
    resumen: { intentos: filas.length, superados, mediaPorcentaje: filas.length ? Math.round(filas.reduce((n, f) => n + f.porcentaje, 0) / filas.length) : 0 },
    porRequisito, entregas: filas.map(({ detalle, ...resto }) => resto)
  });
});

/* GET ?comprobante=PJ-WEB001-ABC234-XYZ789: comprueba que un comprobante es auténtico y de este centro */
const verificar = envolver(async (req, res) => {
  if (req.method !== 'GET') return metodoNoPermitido(res, 'GET');
  res.setHeader('Cache-Control', 'no-store');
  const { centro } = await centroDocente(req, req.query.orgId);
  const m = /^PJ-([A-Z0-9]{3,22})-([A-Z2-9]{6})-([A-Z2-9]{6})$/.exec(String(req.query.comprobante || '').trim().toUpperCase().replace(/\s+/g, ''));
  if (!m) return res.status(200).json({ valido: false, motivo: 'formato' });
  const acts = await select('pj_activities', `org_id=${eq(centro.id)}`, '&select=id,codigo,nombre&limit=500');
  const act = acts.find((a) => a.codigo.replace(/[^A-Z0-9]/g, '') === m[1]);
  if (!act) return res.status(200).json({ valido: false, motivo: 'no_es_de_este_centro' });
  const [int] = await select('pj_activity_attempts', `activity_id=${eq(act.id)}&intento_ref=${eq(m[2])}`);
  if (!int) return res.status(200).json({ valido: false, motivo: 'no_encontrado' });
  const subs = await select('pj_activity_submissions', `attempt_id=${eq(int.id)}`, '&select=id,huella,enviada_en,pj_activity_results(cumplidos,total,superado,firma)&order=enviada_en.desc&limit=100');
  for (const s of subs) {
    const r = Array.isArray(s.pj_activity_results) ? s.pj_activity_results[0] : s.pj_activity_results;
    if (r && C.comparar(r.firma, m[3])) {
      return res.status(200).json({ valido: true, reto: { codigo: act.codigo, nombre: act.nombre }, identificador: int.identificador, cumplidos: r.cumplidos, total: r.total, superado: r.superado, enviadaEn: s.enviada_en });
    }
  }
  res.status(200).json({ valido: false, motivo: 'firma_no_coincide' });
});

module.exports = { retoPublico, entregar, retos, publicar, resultados, verificar };
