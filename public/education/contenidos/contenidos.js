/* Placeta Junior · Panel de administración de contenidos (/edu/contenidos)
   Acceso con Google: solo la cuenta cuyo correo está en ADMIN_USER (variable de entorno del servidor).
   Edita las actividades ya publicadas: títulos y descripciones por idioma, asignatura, edad y miniatura
   (con el mismo editor de miniaturas del estudio), y las retira o recupera del catálogo. */
(function () {
  'use strict';
  const SESION = 'pj27-sesion';
  const API = (window.PJ_API_BASE || (location.hostname === 'junior.laplaceta.org' ? '/api/junior' : 'https://rsp.laplaceta.org/api/junior')).replace(/\/$/, '');
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ID_OK = /^[A-Za-z0-9_.:-]{1,100}$/;
  let actividades = [], ajustes = {}, filtro = 'todas', actual = null, idiomaEd = 'es', borrador = null;

  const MENSAJES = {
    no_autorizado: 'Esta cuenta de Google no tiene acceso a la administración de contenidos.',
    no_autenticado: 'La sesión ha caducado. Vuelve a entrar con Google.',
    token_invalido: 'La sesión ha caducado. Vuelve a entrar con Google.',
    configuracion_incompleta: 'Falta configuración del servidor (GOOGLE_CLIENT_ID o la base de datos).',
    bd_tabla_no_encontrada: 'Falta crear la tabla de ajustes: aplica la migración 0004_pj_contenido_ajustes.sql en Supabase.',
    miniaturas_no_validas: 'La miniatura no es válida o pesa demasiado.'
  };
  const mensaje = (c) => MENSAJES[c] || 'Ha ocurrido un error. Inténtalo de nuevo.';
  function aviso(t, tipo) { const a = $('#ct-aviso'); a.textContent = t || ''; a.className = 'ct-aviso' + (tipo ? ' ' + tipo : ''); }

  async function api(ruta, cuerpo) {
    const token = sessionStorage.getItem(SESION);
    const r = await fetch(ruta, {
      method: cuerpo ? 'POST' : 'GET',
      headers: { Accept: 'application/json', ...(cuerpo ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(d.error || 'error'); e.codigo = d.error; e.status = r.status; throw e; }
    return d;
  }

  // ── Acceso con Google ─────────────────────────────────────────────
  function salir() { try { sessionStorage.removeItem(SESION); } catch (e) { /* nada */ } location.reload(); }
  async function mostrarLogin(error) {
    $('#ct-login').hidden = false; $('#ct-panel').hidden = true;
    $('#ct-login-error').textContent = error || '';
    try {
      const cfg = await fetch('/api/config').then((r) => r.json());
      const inicio = Date.now();
      (function intentar() {
        const gid = window.google && google.accounts && google.accounts.id;
        if (gid) {
          gid.initialize({ client_id: cfg.googleClientId, auto_select: false, callback: (r) => { if (r && r.credential) { sessionStorage.setItem(SESION, r.credential); location.reload(); } } });
          gid.renderButton($('#ct-google'), { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: 300 });
        } else if (Date.now() - inicio < 10000) setTimeout(intentar, 150);
        else $('#ct-login-error').textContent = 'No se ha podido cargar el acceso de Google.';
      })();
    } catch (e) { $('#ct-login-error').textContent = mensaje('configuracion_incompleta'); }
  }

  async function iniciar() {
    $('#ct-salir').addEventListener('click', salir);
    if (!sessionStorage.getItem(SESION)) return mostrarLogin();
    let yo;
    try { yo = await api('/api/admin/contenido/yo'); }
    catch (e) {
      if (e.codigo === 'no_autorizado') { $('#ct-salir').hidden = false; return mostrarLogin(mensaje('no_autorizado')); }
      if (e.status === 401) { sessionStorage.removeItem(SESION); return mostrarLogin(mensaje('no_autenticado')); }
      $('#ct-salir').hidden = false; return mostrarLogin(mensaje(e.codigo));
    }
    $('#ct-usuario').textContent = yo.email || '';
    $('#ct-salir').hidden = false;
    $('#ct-panel').hidden = false;
    (yo.ajustes || []).forEach((a) => { ajustes[a.id] = a; });
    aviso('Cargando actividades…');
    try {
      const d = await fetch(API + '/actividades?solo_publicas=1', { cache: 'no-store', headers: { Accept: 'application/json' } }).then((r) => r.json());
      const ofi = window.PJCodeOficiales ? PJCodeOficiales.todas() : [], ids = {};
      (d.actividades || []).forEach((x) => { ids[x.id] = 1; });
      actividades = (d.actividades || []).concat(ofi.filter((x) => !ids[x.id])).filter((a) => a && ID_OK.test(String(a.id)));
      aviso('');
    } catch (e) { aviso('No se pudo cargar el catálogo de actividades.', 'mal'); }
    // Actividades eliminadas que ya no vienen en el catálogo: se listan igualmente para poder recuperarlas
    Object.keys(ajustes).forEach((id) => { if (!actividades.some((a) => String(a.id) === id)) actividades.push({ id, titulo: (ajustes[id].titulos || {}).es || id, categoria: ajustes[id].categoria || '' }); });
    $('#ct-cats').innerHTML = [...new Set(actividades.map((a) => a.categoria).filter(Boolean))].map((c) => `<option value="${esc(c)}">`).join('');
    pintar();
    pintarPendientes();
  }

  // ── Miniaturas preparadas por el asistente (MCP) ──────────────────
  const pendientes = () => actividades.filter((a) => { const d = (ajustes[a.id] || {}).miniaturaDiseno; return d && d.pendiente; });
  function pintarPendientes() {
    const n = pendientes().length;
    $('#ct-pendientes').hidden = !n;
    $('#ct-pendientes-txt').textContent = n === 1 ? 'Hay 1 miniatura preparada por el asistente.' : 'Hay ' + n + ' miniaturas preparadas por el asistente.';
  }
  const generar = (a, d) => new Promise((ok, mal) => {
    PJMiniaturas.abrir({
      auto: true, titulo: a.titulo || '', categoria: (ajustes[a.id] || {}).categoria || a.categoria, edad: (ajustes[a.id] || {}).edad || a.edad_recomendada,
      diseno: { estilo: d.estilo, paleta: d.paleta, textos: partir(d.textos) }, receta: d.receta, onGuardar: ok
    }).catch(mal);
  });
  // Reparte el título en renglones cortos, como hace el editor
  function partir(textos) {
    const out = {};
    Object.entries(textos || {}).forEach(([l, t]) => {
      const lineas = []; let linea = '';
      String(t.titulo || '').split(/\s+/).forEach((w) => { if (linea && (linea + ' ' + w).length > 12) { lineas.push(linea); linea = w; } else linea = (linea + ' ' + w).trim(); });
      if (linea) lineas.push(linea);
      out[l] = { titulo: lineas.slice(0, 4).join('\n'), subtitulo: t.subtitulo || '' };
    });
    return out;
  }
  async function revisarPendientes() {
    const caja = $('#ct-pendientes-lista'), b = $('#ct-pendientes-ver'); caja.textContent = 'Preparando las miniaturas…'; b.disabled = true;
    const items = [];
    const lista = pendientes();
    for (const [n, a] of lista.entries()) {
      caja.textContent = 'Preparando miniaturas… ' + (n + 1) + ' de ' + lista.length;
      try { items.push([a, await generar(a, ajustes[a.id].miniaturaDiseno)]); } catch (e) { /* se deja pendiente */ }
    }
    caja.textContent = ''; b.disabled = false;
    items.forEach(([a, r]) => {
      const f = document.createElement('figure'), im = document.createElement('img'), t = document.createElement('figcaption'), pub = document.createElement('button');
      im.src = r.miniaturas.es; im.alt = 'Miniatura preparada de ' + (a.titulo || a.id); t.textContent = a.titulo || a.id;
      pub.type = 'button'; pub.className = 'ct-btn verde'; pub.textContent = 'Publicar';
      pub.addEventListener('click', async () => {
        pub.disabled = true;
        const aj = ajustes[a.id] || {};
        try {
          const res = await api('/api/admin/contenido/guardar', { id: a.id, titulos: aj.titulos || {}, descripciones: aj.descripciones || {}, categoria: aj.categoria || '', edad: aj.edad || '', miniaturas: r.miniaturas, miniaturaDiseno: r.diseno });
          ajustes[a.id] = { ...aj, ...res.ajuste, miniaturaDiseno: r.diseno };
          pub.textContent = 'Publicada'; pintar(); pintarPendientes(); if (window.PJContenido) PJContenido.recargar();
        } catch (e) { pub.disabled = false; aviso(mensaje(e.codigo), 'mal'); }
      });
      f.append(im, t, pub); caja.append(f);
    });
    if (items.length > 1) {
      const todas = document.createElement('button');
      todas.type = 'button'; todas.className = 'ct-btn verde ct-todas'; todas.textContent = 'Publicar las ' + items.length;
      todas.addEventListener('click', async () => {
        if (!confirm('¿Publicar las ' + items.length + ' miniaturas? Revísalas antes: se ven al momento en la web.')) return;
        todas.disabled = true;
        for (const b of caja.querySelectorAll('figure button')) { if (b.textContent !== 'Publicada') { b.click(); await new Promise((r) => setTimeout(r, 700)); } }
        todas.disabled = false;
      });
      caja.prepend(todas);
    }
  }

  // ── Lista ─────────────────────────────────────────────────────────
  // Vista de la actividad con los ajustes guardados (sin quitar las eliminadas)
  function vista(a) {
    const aj = ajustes[a.id];
    if (!aj) return a;
    const r = { ...a };
    if (aj.titulos && aj.titulos.es) r.titulo = aj.titulos.es;
    if (aj.categoria) r.categoria = aj.categoria;
    if (aj.edad) r.edad_recomendada = aj.edad;
    if (aj.miniaturas && aj.miniaturas.es) r.miniaturas = { es: '/api/contenido/miniatura?id=' + encodeURIComponent(a.id) + '&l=es&v=' + aj.miniaturas.es };
    return r;
  }
  function editada(aj) { return !!(aj && ((aj.titulos && Object.keys(aj.titulos).length) || (aj.descripciones && Object.keys(aj.descripciones).length) || aj.categoria || aj.edad || (aj.miniaturas && Object.keys(aj.miniaturas).length))); }
  function pintar() {
    const q = $('#ct-q').value.trim().toLowerCase();
    const lista = actividades.map(vista).filter((a) => {
      const aj = ajustes[a.id];
      if (filtro === 'eliminadas' && !(aj && aj.eliminada)) return false;
      if (filtro === 'editadas' && !editada(aj)) return false;
      return !q || [a.titulo, a.categoria, a.id].some((v) => String(v || '').toLowerCase().includes(q));
    });
    $('#ct-cuenta').textContent = lista.length + ' de ' + actividades.length;
    const cont = $('#ct-lista');
    cont.innerHTML = lista.length ? lista.map((a) => {
      const aj = ajustes[a.id], el = aj && aj.eliminada;
      return `<button type="button" class="ct-item${el ? ' elim' : ''}" data-id="${esc(a.id)}"><div class="ct-portada" data-portada="${esc(a.id)}">${el && window.PJContenido ? PJContenido.portada() : ''}</div>
        <div class="ct-item-txt"><h3>${esc(a.titulo || a.id)}</h3><small>${esc(a.categoria || 'Sin asignatura')}${a.edad_recomendada ? ' · ' + esc(a.edad_recomendada) + ' años' : ''}</small><div>
        ${el ? '<span class="ct-et rojo">Eliminada</span>' : ''}${editada(aj) ? '<span class="ct-et">Editada</span>' : ''}</div></div></button>`;
    }).join('') : '<p class="ct-vacio">No hay actividades con ese filtro.</p>';
    // Portadas: se generan poco a poco para no bloquear la página
    lista.filter((a) => !(ajustes[a.id] && ajustes[a.id].eliminada)).slice(0, 80).forEach((a) => portadaEn(cont.querySelector(`[data-portada="${CSS.escape(String(a.id))}"]`), a));
  }
  function portadaEn(el, a) {
    if (!el || !window.PJPortada) return;
    PJPortada.de(a, 'es').then((u) => { if (u && el.isConnected) el.style.backgroundImage = `url('${String(u).replace(/'/g, '%27')}')`; }).catch(() => {});
  }

  // ── Editor ────────────────────────────────────────────────────────
  function abrir(id) {
    const a = actividades.find((x) => String(x.id) === String(id)); if (!a) return;
    const aj = ajustes[a.id] || {};
    const tr = Object.assign({}, (a.contenido && a.contenido.traducciones) || {}, a.traducciones || {});
    const original = (l, campo) => l === 'es' ? (a[campo] || '') : ((tr[l] || tr[l === 'ca' ? 'val' : l] || {})[campo] || '');
    actual = a;
    borrador = {
      titulos: Object.assign({}, aj.titulos || {}), descripciones: Object.assign({}, aj.descripciones || {}),
      originales: { titulo: {}, descripcion: {} }, miniaturas: undefined, miniaturaDiseno: aj.miniaturaDiseno || null,
      tieneMini: !!(aj.miniaturas && Object.keys(aj.miniaturas).length)
    };
    ['es', 'ca', 'eu', 'en'].forEach((l) => { borrador.originales.titulo[l] = original(l, 'titulo'); borrador.originales.descripcion[l] = original(l, 'descripcion'); });
    $('#ct-ed-id').textContent = a.id;
    $('#ct-ed-ver').href = '/#/a/' + encodeURIComponent(a.id);
    $('#ct-cat').value = aj.categoria || a.categoria || '';
    $('#ct-edad').value = aj.edad || a.edad_recomendada || '';
    $('#ct-eliminar').textContent = aj.eliminada ? 'Recuperar en la web' : 'Eliminar de la web';
    $('#ct-eliminar').className = 'ct-btn ' + (aj.eliminada ? 'verde' : 'rojo');
    idioma('es', true);
    pintarPortada();
    abrirCapa();
  }
  function abrirCapa() { const c = $('#ct-editor'); c.hidden = false; document.body.classList.add('ct-bloq'); c.querySelector('.ct-editor').scrollTop = 0; setTimeout(() => $('#ct-titulo').focus({ preventScroll: true }), 50); }
  function cerrarCapa() { $('#ct-editor').hidden = true; document.body.classList.remove('ct-bloq'); }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#ct-editor').hidden && !document.querySelector('.pjm')) cerrarCapa(); });
  function guardarCampos() {
    if (!borrador) return;
    const t = $('#ct-titulo').value.trim(), d = $('#ct-desc').value.trim();
    // Solo se guarda como ajuste si cambia respecto al texto original
    if (t && t !== borrador.originales.titulo[idiomaEd]) borrador.titulos[idiomaEd] = t; else delete borrador.titulos[idiomaEd];
    if (d && d !== borrador.originales.descripcion[idiomaEd]) borrador.descripciones[idiomaEd] = d; else delete borrador.descripciones[idiomaEd];
  }
  function idioma(l, nueva) {
    if (!nueva) guardarCampos();
    idiomaEd = l;
    document.querySelectorAll('.ct-idiomas button').forEach((b) => b.classList.toggle('on', b.dataset.l === l));
    $('#ct-titulo').value = borrador.titulos[l] || borrador.originales.titulo[l] || '';
    $('#ct-desc').value = borrador.descripciones[l] || borrador.originales.descripcion[l] || '';
    $('#ct-titulo').placeholder = l === 'es' ? '' : 'Vacío: se usa la traducción de siempre';
    $('#ct-idioma-nota').hidden = l === 'es';
  }
  function pintarPortada() {
    const el = $('#ct-ed-portada'), a = actual, aj = ajustes[a.id] || {};
    el.style.backgroundImage = ''; el.innerHTML = '';
    if (aj.eliminada && window.PJContenido) el.innerHTML = PJContenido.portada();
    let url = null;
    if (borrador.miniaturas) url = borrador.miniaturas.es || Object.values(borrador.miniaturas)[0];
    else if (borrador.miniaturas === undefined && borrador.tieneMini) url = '/api/contenido/miniatura?id=' + encodeURIComponent(a.id) + '&l=es&v=' + aj.miniaturas.es;
    if (url) el.style.backgroundImage = `url('${url}')`;
    else if (!aj.eliminada) portadaEn(el, { ...a, titulo: borrador.titulos.es || a.titulo, categoria: $('#ct-cat').value || a.categoria, edad_recomendada: $('#ct-edad').value || a.edad_recomendada, miniaturas: null });
    const propia = borrador.miniaturas ? true : borrador.miniaturas === null ? false : borrador.tieneMini;
    $('#ct-mini-quitar').hidden = !propia;
    $('#ct-mini-nota').textContent = borrador.miniaturas ? 'Miniatura nueva lista: se publica al guardar.' : borrador.miniaturas === null ? 'Se volverá a la miniatura original al guardar.' : propia ? 'Esta actividad usa una miniatura editada por administración.' : 'Usa la miniatura original de la actividad.';
  }
  function editarMiniatura() {
    if (!window.PJMiniaturas) return;
    guardarCampos();
    const d = borrador.miniaturaDiseno, preparada = d && d.pendiente;
    PJMiniaturas.abrir({
      receta: preparada ? d.receta : undefined,
      titulo: borrador.titulos.es || actual.titulo || '',
      titulos: Object.fromEntries(['ca', 'eu', 'en'].map((l) => [l, borrador.titulos[l] || borrador.originales.titulo[l] || ''])),
      categoria: $('#ct-cat').value || actual.categoria, edad: $('#ct-edad').value || actual.edad_recomendada,
      diseno: preparada ? { estilo: d.estilo, paleta: d.paleta, textos: partir(d.textos) } : d || undefined,
      onGuardar: (r) => { borrador.miniaturas = r.miniaturas; borrador.miniaturaDiseno = r.diseno || null; pintarPortada(); }
    });
  }
  async function guardar() {
    guardarCampos();
    const b = $('#ct-guardar'); b.disabled = true;
    try {
      const cuerpo = { id: actual.id, titulos: borrador.titulos, descripciones: borrador.descripciones,
        categoria: $('#ct-cat').value.trim() !== (actual.categoria || '') ? $('#ct-cat').value.trim() : '',
        edad: $('#ct-edad').value.trim() !== (actual.edad_recomendada || '') ? $('#ct-edad').value.trim() : '' };
      if (borrador.miniaturas !== undefined) { cuerpo.miniaturas = borrador.miniaturas; cuerpo.miniaturaDiseno = borrador.miniaturaDiseno; }
      const r = await api('/api/admin/contenido/guardar', cuerpo);
      ajustes[actual.id] = { ...(ajustes[actual.id] || {}), ...r.ajuste, miniaturaDiseno: borrador.miniaturas === null ? null : borrador.miniaturaDiseno };
      cerrarCapa(); pintar(); if (window.PJContenido) PJContenido.recargar(); aviso('Cambios guardados. Ya se ven en la web (si la tenías abierta, recárgala).', 'ok');
    } catch (e) { aviso(mensaje(e.codigo), 'mal'); cerrarCapa(); }
    finally { b.disabled = false; }
  }
  async function eliminar() {
    const aj = ajustes[actual.id] || {}, quitar = !aj.eliminada;
    if (quitar && !confirm('¿Eliminar «' + (actual.titulo || actual.id) + '» de la web?\n\nDesaparecerá del catálogo. Quien la abra con un enlace o desde el historial verá «Actividad eliminada». Puedes recuperarla cuando quieras.')) return;
    try {
      const r = await api('/api/admin/contenido/eliminar', { id: actual.id, eliminada: quitar });
      ajustes[actual.id] = { ...aj, ...r.ajuste };
      cerrarCapa(); pintar(); aviso(quitar ? 'Actividad eliminada de la web.' : 'Actividad recuperada: vuelve a estar en el catálogo.', 'ok');
    } catch (e) { aviso(mensaje(e.codigo), 'mal'); }
  }

  // ── Solicitudes de centros ────────────────────────────────────────
  async function cargarCentros() {
    const z = $('#ct-centros-lista'), av = $('#ct-centros-aviso');
    z.innerHTML = ''; av.textContent = 'Cargando solicitudes…'; av.className = 'ct-aviso';
    try {
      const d = await api('/api/rsp/solicitudes');
      av.textContent = '';
      z.innerHTML = d.solicitudes.length ? d.solicitudes.map((s) => `<article class="ct-tarjeta ct-centro" data-sol="${esc(s.id)}">
        <h3>${esc(s.nombreCentro)}</h3><p>${esc([s.tipoCentro, s.ciudad, s.codigoCentroOficial].filter(Boolean).join(' · '))}</p>
        <p>${esc([s.responsable, s.cargo, s.telefono, s.emailContacto].filter(Boolean).join(' · '))}</p><p>Cuenta: ${esc(s.cuentaSolicitante)}</p>
        <div class="ct-fila"><button type="button" class="ct-btn verde" data-decidir="aprobar">Aprobar</button><button type="button" class="ct-btn rojo" data-decidir="rechazar">Rechazar</button></div></article>`).join('') : '<p class="ct-vacio">No hay solicitudes pendientes.</p>';
    } catch (e) { av.textContent = mensaje(e.codigo); av.className = 'ct-aviso mal'; }
  }
  async function decidir(boton) {
    const tarjeta = boton.closest('[data-sol]'), accion = boton.dataset.decidir, nombre = tarjeta.querySelector('h3').textContent;
    const cuerpo = { accion };
    if (accion === 'aprobar') { if (!confirm('¿Aprobar «' + nombre + '»?')) return; }
    else { const m = prompt('Motivo del rechazo (mínimo 10 caracteres):'); if (m === null) return; if (m.trim().length < 10) return alert('El motivo es demasiado corto.'); cuerpo.motivo = m.trim(); }
    tarjeta.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    const av = $('#ct-centros-aviso');
    try {
      const r = await api('/api/rsp/solicitudes/' + encodeURIComponent(tarjeta.dataset.sol), cuerpo);
      await cargarCentros();
      av.textContent = accion === 'aprobar' ? `«${nombre}» aprobado. Código del centro: ${r.codigoCentro}` : `«${nombre}» rechazado.`; av.className = 'ct-aviso ok';
    } catch (e) { av.textContent = mensaje(e.codigo); av.className = 'ct-aviso mal'; tarjeta.querySelectorAll('button').forEach((b) => { b.disabled = false; }); }
  }
  // ── Premios de las actividades de Nadal ───────────────────────────
  const PREMIOS = { floc: 'Floc de Neu', regal: 'Regal', galeta: 'Gingerbret' };
  const NIVELES = { disponible: 'Disponible', pocas: 'Quedan pocas unidades', todo_reservado: 'Todo reservado ahora', agotado: 'Agotado', cerrado: 'Reparto cerrado' };
  function avisoPremios(t, tipo) { const a = $('#ct-premios-aviso'); a.textContent = t; a.className = 'ct-aviso' + (tipo ? ' ' + tipo : ''); }
  const AVISOS_AJUSTE = { por_debajo: 'No se puede bajar de lo ya repartido o reservado. Mínimo ahora: ', demasiado: 'Cifra demasiado grande.', no_existe: 'Ese adorno no existe.' };
  function tarjetaPremio(p) {
    const q = Number(p.libres), cls = !p.activo ? 'cerrado' : q <= 0 ? 'agotado' : q < 5 ? 'pocas' : 'ok';
    const botones = [-10, -5, -1, 1, 5, 10].map((n) => `<button type="button" class="ct-btn ol ct-mini" data-ajuste="${n}">${n > 0 ? '+' : '−'}${Math.abs(n)}</button>`).join('');
    return `<section class="ct-tarjeta ct-premio ${cls}" data-premio="${esc(p.premio)}" data-libres="${q}">
      <header><img class="ct-adorno" src="/img/nadal/${esc(p.premio)}.webp" alt="" width="56" height="56"><h3>${esc(PREMIOS[p.premio] || p.premio)}</h3><span class="ct-estado">${esc(NIVELES[p.nivel] || p.nivel)}</span></header>
      <p class="ct-quedan"><b>${q}</b> quedan por repartir</p>
      <p class="ct-detalle">Total puesto: ${Number(p.total)} · Entregados: <b>${Number(p.entregados)}</b> · Vales sin recoger: <b>${Number(p.ganados)}</b> · Jugando ahora (reservados): <b>${Number(p.reservados)}</b></p>
      <div class="ct-ajustes" role="group" aria-label="Sumar o restar unidades">${botones}</div>
      <label class="ct-fijar">Fijar lo que queda <input name="libres" type="number" inputmode="numeric" min="0" max="100000" step="1" value="${q}"> <button type="button" class="ct-btn" data-fijar>Fijar</button></label>
      <label class="ct-activo"><input name="activo" type="checkbox" ${p.activo ? 'checked' : ''}> Repartiendo premios (si está apagado, nadie puede jugar por este adorno)</label>
    </section>`;
  }
  async function cargarPremios(silencioso) {
    const lista = $('#ct-premios-lista');
    if (silencioso && lista.contains(document.activeElement)) return; // no pisar lo que se está escribiendo
    try {
      const d = await api('/api/admin/premios/estado');
      lista.innerHTML = d.premios.map(tarjetaPremio).join('');
      $('#ct-premios-hora').textContent = 'Actualizado a las ' + new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch (e) { if (!silencioso) avisoPremios(mensaje(e.codigo), 'mal'); }
  }
  async function ajustarPremio(tarjeta, cuerpo) {
    try {
      const r = await api('/api/admin/premios/ajustar', { premio: tarjeta.dataset.premio, ...cuerpo });
      if (r.estado === 'ok') avisoPremios((PREMIOS[tarjeta.dataset.premio] || '') + ': ahora quedan ' + r.libres + '.', 'ok');
      else avisoPremios((AVISOS_AJUSTE[r.estado] || 'No se pudo cambiar.') + (r.minimo !== undefined ? r.minimo : ''), 'mal');
    } catch (err) { avisoPremios(mensaje(err.codigo), 'mal'); }
    cargarPremios();
  }
  setInterval(() => { if (!$('#ct-premios').hidden && !document.hidden) cargarPremios(true); }, 8000);
  document.addEventListener('change', async (e) => {
    const c = e.target.closest('.ct-premio input[name=activo]'); if (!c) return;
    const t = c.closest('.ct-premio');
    try { await api('/api/admin/premios/guardar', { premio: t.dataset.premio, activo: c.checked }); } catch (err) { avisoPremios(mensaje(err.codigo), 'mal'); }
    cargarPremios();
  });
  document.addEventListener('submit', async (e) => {
    const f = e.target.closest('#ct-entregar'); if (!f) return;
    e.preventDefault();
    try {
      const r = await api('/api/admin/premios/entregar', { codigo: $('#ct-codigo').value });
      if (r.estado === 'entregado') { avisoPremios('Entrega apuntada: dale el adorno «' + PREMIOS[r.premio] + '».', 'ok'); f.reset(); }
      else avisoPremios(r.estado === 'ya_entregado' ? 'Este vale YA se había entregado. No des otro adorno.' : 'No existe ningún vale con ese código.', 'mal');
      cargarPremios();
    } catch (err) { avisoPremios(mensaje(err.codigo), 'mal'); }
  });
  // ── Conexión del asistente (MCP) ─────────────────────────────────
  function olvidarClave() { $('#ct-mcp-clave').value = ''; $('#ct-mcp-comando').value = ''; $('#ct-mcp-nueva').hidden = true; }
  function avisoMcp(t, tipo) { const a = $('#ct-mcp-aviso'); a.textContent = t; a.className = 'ct-aviso' + (tipo ? ' ' + tipo : ''); }
  async function claveMcp(accion) {
    if (accion === 'anular' && !confirm('¿Anular todas tus claves? Los asistentes conectados dejarán de funcionar.')) return;
    avisoMcp('Un momento…');
    try {
      const r = await api('/api/admin/mcp', { accion });
      if (accion === 'anular') { olvidarClave(); return avisoMcp('Claves anuladas.', 'ok'); }
      $('#ct-mcp-clave').value = r.clave;
      $('#ct-mcp-comando').value = 'claude mcp add --transport http placeta-junior ' + r.url + ' --header "Authorization: Bearer ' + r.clave + '"';
      $('#ct-mcp-nueva').hidden = false;
      avisoMcp('Clave creada. Vale hasta el ' + new Date(r.caduca).toLocaleDateString('es-ES') + '.', 'ok');
    } catch (e) { avisoMcp(mensaje(e.codigo), 'mal'); }
  }
  async function copiar(boton) {
    const campo = document.getElementById(boton.dataset.copiar);
    try { await navigator.clipboard.writeText(campo.value); avisoMcp('Copiado.', 'ok'); } catch (e) { campo.select(); avisoMcp('Selecciónalo y cópialo a mano.'); }
  }
  function seccion(s) {
    document.querySelectorAll('.ct-secciones button').forEach((b) => b.classList.toggle('on', b.dataset.s === s));
    $('#ct-centros').hidden = s !== 'centros'; $('#ct-actividades').hidden = s !== 'actividades'; $('#ct-premios').hidden = s !== 'premios';
    $('#ct-mcp').hidden = s !== 'mcp'; if (s !== 'mcp') olvidarClave();
    if (s === 'premios') cargarPremios();
    if (s === 'centros') cargarCentros();
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('#ct-premios-recargar')) return cargarPremios();
    if (e.target.closest('#ct-pendientes-ver')) return revisarPendientes();
    if (e.target.closest('#ct-mcp-crear')) return claveMcp('crear');
    if (e.target.closest('#ct-mcp-anular')) return claveMcp('anular');
    const cp = e.target.closest('[data-copiar]'); if (cp) return copiar(cp);
    const aj = e.target.closest('[data-ajuste]'); if (aj) return ajustarPremio(aj.closest('.ct-premio'), { delta: Number(aj.dataset.ajuste) });
    const fj = e.target.closest('[data-fijar]'); if (fj) { const t = fj.closest('.ct-premio'), n = Number(t.querySelector('input[name=libres]').value); if (!Number.isInteger(n) || n < 0) return avisoPremios('Escribe un número entero, 0 o más.', 'mal'); return ajustarPremio(t, { libres: n }); }
    const sec = e.target.closest('.ct-secciones button'); if (sec) return seccion(sec.dataset.s);
    const dec = e.target.closest('[data-decidir]'); if (dec) return decidir(dec);
    const it = e.target.closest('.ct-item'); if (it) return abrir(it.dataset.id);
    const f = e.target.closest('.ct-filtros button[data-f]');
    if (f) { filtro = f.dataset.f; document.querySelectorAll('.ct-filtros button[data-f]').forEach((b) => b.classList.toggle('on', b === f)); return pintar(); }
    const l = e.target.closest('.ct-idiomas button'); if (l) return idioma(l.dataset.l);
    if (e.target.closest('[data-cerrar]')) return cerrarCapa();
    if (e.target.closest('#ct-mini-editar')) return editarMiniatura();
    if (e.target.closest('#ct-mini-quitar')) { borrador.miniaturas = null; borrador.miniaturaDiseno = null; return pintarPortada(); }
    if (e.target.closest('#ct-guardar')) return guardar();
    if (e.target.closest('#ct-eliminar')) return eliminar();
  });
  let tq; $('#ct-q').addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(pintar, 150); });
  iniciar();
})();
