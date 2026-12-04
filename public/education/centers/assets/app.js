/* Páginas de Placeta Junior Centros. La identidad la gestiona Google (Google Identity Services);
   el servidor verifica cada token (lib/google.js). No se usa Supabase Auth. */
(function () {
  'use strict';
  const CLAVE = 'pj27-sesion';
  const CLAVE_TIPO_ALTA = 'pj27-tipo-alta';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let cfg = null;

  // Un token caducado se descarta antes de pintar nada: así no hay cargas que acaban en error
  const caducado = (t) => { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000 < Date.now(); } catch { return false; } };
  const token = () => { const t = sessionStorage.getItem(CLAVE); if (t && caducado(t)) { sessionStorage.removeItem(CLAVE); return null; } return t; };
  document.querySelectorAll('[data-requiere-sesion]').forEach((el) => {
    el.hidden = !token();
  });
  function cerrarSesion() {
    sessionStorage.removeItem(CLAVE);
    if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect();
    location.href = '/edu/acceso';
  }
  // Pantalla de espera: pasos visibles, aviso si tarda y botón para reintentar
  const espera = {
    paso(n) {
      const caja = $('#cargando'); if (!caja) return;
      caja.querySelectorAll('[data-paso]').forEach((li) => { const i = Number(li.dataset.paso); li.className = i < n ? 'hecho' : i === n ? 'ahora' : ''; });
    },
    fin() { clearTimeout(this.lento); const c = $('#cargando'); if (c) c.hidden = true; },
    error(texto) {
      clearTimeout(this.lento); const c = $('#cargando'); if (!c) return;
      c.hidden = false; c.classList.add('con-error');
      const p = c.querySelector('[data-espera-texto]'); if (p) p.textContent = texto; else c.textContent = texto;
      const b = c.querySelector('[data-reintentar]'); if (b) { b.hidden = false; b.onclick = () => location.reload(); }
    },
    lento: setTimeout(() => { const p = $('#cargando [data-espera-lento]'); if (p) p.hidden = false; }, 6000)
  };

  async function config() {
    if (!cfg) {
      const r = await fetch('/api/config');
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        const e = new Error(d.error || 'configuracion_incompleta');
        e.codigo = d.error || 'configuracion_incompleta';
        throw e;
      }
      cfg = d;
    }
    return cfg;
  }

  async function api(ruta, opciones = {}) {
    const r = await fetch(ruta, {
      method: opciones.metodo || 'GET',
      headers: { 'Content-Type': 'application/json', ...(token() ? { Authorization: 'Bearer ' + token() } : {}) },
      body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined
    });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && token()) { cerrarSesion(); throw new Error('Tu sesión ha caducado. Entra de nuevo.'); }
    if (!r.ok) {
      const e = new Error(d.error || 'error');
      e.codigo = d.error || (r.status === 502 ? 'bd_error' : 'error');
      e.campo = d.campo;
      throw e;
    }
    return d;
  }

  const MENSAJES = {
    enlaces_invalidos: 'Revisa las páginas permitidas: máximo 40, con nombre y dirección https.',
    grupos_invalidos: 'Revisa los nombres de los grupos (máximo 30 caracteres).',
    campo_invalido: 'Revisa el campo indicado: parece incorrecto.',
    version_documentos_actualizada: 'Los documentos han cambiado. Recarga la página y vuelve a leerlos.',
    solicitud_pendiente: 'Ya tienes una solicitud pendiente de revisión.',
    motivo_no_valido: 'Escribe un motivo de entre 3 y 200 caracteres.',
    fecha_fin_no_valida: 'La fecha debe ser futura, con formato AAAA-MM-DD.',
    version_obsoleta: 'Las condiciones han cambiado: recarga la página.',
    nombre_no_valido: 'Escribe un nombre de entre 1 y 40 caracteres.',
    no_autenticado: 'Necesitas iniciar sesión con Google.',
    no_autorizado: 'No tienes permiso para esta página.',
    bd_error: 'No se ha podido conectar con la base de datos del centro. Revisa en Vercel las variables SUPABASE_URL y SUPABASE_SECRET_KEY, y confirma que la migración 0001_pj27_centros.sql se ejecutó en Supabase.',
    configuracion_incompleta: 'Falta GOOGLE_CLIENT_ID en las variables de entorno de Vercel. Añádela en Settings → Environment Variables y vuelve a desplegar.',
    bd_error: 'Supabase rechazó la consulta. Revisa los logs de funciones de Vercel para ver el código de error de Supabase.',
    bd_credenciales_invalidas: 'Supabase rechazó las credenciales. Revisa SUPABASE_URL y SUPABASE_SECRET_KEY en las variables de Production de Vercel.',
    bd_tabla_no_encontrada: 'Falta el esquema de Centros en Supabase. Ejecuta la migración 0001_pj27_centros.sql antes de volver a probar.',
    bd_no_disponible: 'No se pudo conectar con Supabase. Comprueba el estado del proyecto y SUPABASE_URL en Vercel.'
  };
  Object.assign(MENSAJES, {
    nombre_no_valido: 'Escribe un nombre o alias de hasta 40 caracteres, sin correos ni números largos.',
    nombre_repetido: 'Ya hay una cuenta con ese nombre en el centro.',
    grupo_no_valido: 'El grupo admite hasta 30 caracteres.',
    lote_no_valido: 'Puedes crear entre 1 y 40 cuentas cada vez.',
    limite_de_cuentas: 'El centro ha llegado al máximo de cuentas.',
    pin_no_valido: 'El PIN debe tener de 4 a 12 letras o números.',
    sin_equipos: 'No hay equipos conectados a los que avisar.'
  });
  const mensaje = (e) => MENSAJES[e.codigo] || 'Ha ocurrido un error. Inténtalo de nuevo.';

  // Google devuelve un token de identidad firmado por Google. Se guarda y se envía en cada petición;
  // el servidor lo comprueba. Caduca al cabo de una hora: entonces hay que volver a entrar.
  function recibirCredencial(respuesta) {
    if (!respuesta || !respuesta.credential) return;
    sessionStorage.setItem(CLAVE, respuesta.credential);
    location.reload();
  }

  // Dibuja el botón oficial de Google cuando la librería ya está cargada
  function montarBotonGoogle(clientId) {
    return new Promise((resolver, rechazar) => {
      if (!clientId) return rechazar(new Error('configuracion_incompleta'));
      const inicio = Date.now();
      (function intentar() {
        const gid = window.google && google.accounts && google.accounts.id;
        if (gid) {
          gid.initialize({ client_id: clientId, callback: recibirCredencial, auto_select: false });
          gid.renderButton($('#boton-google'), { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', width: 300 });
          return resolver();
        }
        if (Date.now() - inicio > 10000) return rechazar(new Error('google_no_disponible'));
        setTimeout(intentar, 150);
      })();
    });
  }

  // ── Alta de centro ────────────────────────────────────────────────
  function tipoAltaActual() {
    const query = new URLSearchParams(location.search).get('tipo');
    const guardado = sessionStorage.getItem(CLAVE_TIPO_ALTA);
    const tipo = query || guardado;
    return tipo === 'docente' ? 'docente' : tipo === 'centro' ? 'centro' : null;
  }

  function actualizarTipoFormulario(tipo) {
    const esDocente = tipo === 'docente';
    $('#titulo-login').textContent = esDocente ? 'Alta de docente individual' : 'Alta de centro';
    $('#texto-login').textContent = esDocente
      ? 'Inicia sesión con tu cuenta de Google. Después completarás tus datos como docente.'
      : 'Inicia sesión con tu cuenta de Google. Después rellenarás los datos del centro. Placeta Junior revisará la solicitud antes de activarla.';
    $('#titulo-formulario').textContent = esDocente ? 'Datos del docente' : 'Datos del centro';
    $('#texto-formulario').textContent = esDocente
      ? 'Completa tus datos de contacto y acepta las condiciones para usar Placeta Junior IO.'
      : 'Todos los campos son obligatorios salvo el código oficial del centro. Revisa los datos antes de enviar.';
    $('#leyenda-centro').textContent = esDocente ? 'El docente' : 'El centro';
    $('#etiqueta-nombre').firstChild.textContent = esDocente ? 'Nombre del docente ' : 'Nombre del centro ';
    $('#tipo-centro-campo').hidden = esDocente;
    const selectorCentro = document.querySelector('select[name="tipoCentro"]');
    selectorCentro.value = esDocente ? 'docente' : '';
    selectorCentro.required = !esDocente;
    const codigo = document.querySelector('input[name="codigoCentroOficial"]');
    codigo.closest('label').hidden = esDocente;
    $('#leyenda-responsable').textContent = esDocente ? 'Datos de contacto' : 'Persona responsable';
  }

  function elegirTipoAlta(tipo) {
    if (tipo !== 'centro' && tipo !== 'docente') return;
    sessionStorage.setItem(CLAVE_TIPO_ALTA, tipo);
    const url = new URL(location.href);
    url.searchParams.set('tipo', tipo);
    history.replaceState(null, '', url);
    $('#eleccion-alta').hidden = true;
    iniciarAlta(tipo);
  }

  function mostrarCarga() {
    $('#titulo-cargando').textContent = 'Preparando el alta…';
    $('#mensaje-cargando').className = 'nota';
    $('#mensaje-cargando').textContent = 'Estamos comprobando la configuración.';
    $('#acciones-error-carga').hidden = true;
    $('#cargando').hidden = false;
  }

  function mostrarErrorCarga(e) {
    $('#titulo-cargando').textContent = 'No se pudo continuar';
    $('#mensaje-cargando').className = 'error';
    $('#mensaje-cargando').textContent = e.codigo
      ? mensaje(e)
      : 'No se ha podido conectar. Revisa tu conexión y vuelve a intentarlo.';
    $('#acciones-error-carga').hidden = false;
    $('#cargando').hidden = false;
  }

  function ocultarCarga() {
    $('#cargando').hidden = true;
  }

  function iniciarAlta(tipo) {
    mostrarCarga();
    continuarAlta(tipo).catch(mostrarErrorCarga);
  }

  function volverAEleccion() {
    sessionStorage.removeItem(CLAVE_TIPO_ALTA);
    const url = new URL(location.href);
    url.searchParams.delete('tipo');
    history.replaceState(null, '', url);
    $('#entrar').hidden = true;
    $('#formulario').hidden = true;
    $('#estado').hidden = true;
    ocultarCarga();
    $('#eleccion-alta').hidden = false;
  }

  async function continuarAlta(tipo) {
    const c = await config();
    actualizarTipoFormulario(tipo);
    document.querySelectorAll('[data-version]').forEach((el) => {
      el.textContent = el.dataset.version === 'condiciones' ? '2026-06-01' : '2026-06-01';
    });
    if (!token()) {
      $('#entrar').hidden = false;
      ocultarCarga();
      montarBotonGoogle(c.googleClientId).catch(() => {
        $('#error-google').textContent = 'No se ha podido cargar el inicio de sesión con Google. Revisa tu conexión y recarga la página.';
      });
      return;
    }
    $('#cerrar').hidden = false;
    $('#cerrar').onclick = cerrarSesion;
    const datos = await api('/api/centros/mi');
    // Si ya tiene un centro aprobado, va a su panel
    if (datos.organizaciones.length) {
      $('#estado').hidden = false;
      $('#enlaces-centro').innerHTML = datos.organizaciones.map((o) => `
        <article class="centro-card">
          <div class="centro-card-main"><span class="centro-mark" aria-hidden="true">${esc(String(o.nombre || 'C').slice(0, 1).toUpperCase())}</span>
            <div><p class="centro-eyebrow">${esc(o.rol === 'administrador' ? 'ADMINISTRADOR' : 'MIEMBRO')}</p><h2>${esc(o.nombre)}</h2><p class="centro-card-meta">Código <span class="codigo">${esc(o.codigoCentro)}</span></p></div>
          </div>
          <div class="centro-card-side"><span class="estado-centro ${o.estado === 'activo' ? 'is-active' : ''}">${esc(o.estado)}</span><a class="btn centro-card-action" href="/edu/centros?org=${encodeURIComponent(o.id)}">Abrir dashboard <span aria-hidden="true">→</span></a></div>
        </article>`).join('');
    } else {
      $('#enlaces-centro').innerHTML = '';
    }
    const pendiente = datos.solicitudes.some((s) => s.estado === 'pendiente');
    if (!pendiente) {
      $('#formulario').hidden = false;
      $('#form-solicitud').onsubmit = enviarSolicitud;
    }
    $('#estado').hidden = false;
    $('#lista-solicitudes').innerHTML = datos.solicitudes.length
      ? `<div class="solicitudes-lista">${datos.solicitudes.map((s) => `<article class="solicitud-card">
          <div class="solicitud-card-top"><div><p class="centro-eyebrow">SOLICITUD DE CENTRO</p><h3>${esc(s.nombreCentro)}</h3></div>
            <span class="insignia ${s.estado === 'aprobada' ? 'ok' : s.estado === 'rechazada' ? 'mal' : ''}">${esc({ pendiente: 'En revisión', aprobada: 'Aprobada', rechazada: 'Rechazada' }[s.estado] || s.estado)}</span></div>
          <p class="centro-card-meta">Enviada ${s.creadaEn ? esc(new Date(s.creadaEn).toLocaleDateString()) : ''}</p>
          ${s.estado === 'rechazada' ? `<p class="error">Motivo: ${esc(s.motivoRechazo)}</p>` : ''}</article>`).join('')}</div>`
      : '<p class="empty-state">Aún no tienes solicitudes.</p>';
    ocultarCarga();
  }

  async function paginaRegistro() {
    document.querySelectorAll('[data-tipo-alta]').forEach((b) => b.addEventListener('click', () => elegirTipoAlta(b.dataset.tipoAlta)));
    $('#volver-eleccion-login').addEventListener('click', volverAEleccion);
    $('#volver-eleccion-formulario').addEventListener('click', volverAEleccion);
    $('#volver-carga').addEventListener('click', volverAEleccion);
    $('#reintentar-carga').addEventListener('click', () => {
      const tipo = tipoAltaActual();
      if (tipo) iniciarAlta(tipo);
    });
    const tipo = tipoAltaActual();
    const tipoSolicitado = new URLSearchParams(location.search).get('tipo');
    if (token() && tipoSolicitado !== 'centro' && tipoSolicitado !== 'docente') {
      const datos = await api('/api/centros/mi');
      if (datos.organizaciones.length) {
        location.replace('/edu/centros');
        return;
      }
    }
    if (!tipo) {
      ocultarCarga();
      $('#eleccion-alta').hidden = false;
      return;
    }
    sessionStorage.setItem(CLAVE_TIPO_ALTA, tipo);
    $('#eleccion-alta').hidden = true;
    iniciarAlta(tipo);
  }

  async function enviarSolicitud(ev) {
    ev.preventDefault();
    const f = ev.target;
    const aviso = $('#aviso');
    aviso.textContent = '';
    if (!f.checkValidity()) { f.reportValidity(); aviso.textContent = 'Faltan datos o hay campos incorrectos. Revísalos.'; return; }
    const v = Object.fromEntries(new FormData(f).entries());
    const cuerpo = {
      nombreCentro: v.nombreCentro, tipoCentro: v.tipoCentro, ciudad: v.ciudad,
      codigoCentroOficial: v.codigoCentroOficial || '', responsableNombre: v.responsableNombre,
      responsableCargo: v.responsableCargo, telefono: v.telefono, emailContacto: v.emailContacto,
      aceptaciones: { condiciones: '2026-06-01', privacidad: '2026-06-01' },
      declaraVeracidad: !!v.declaraVeracidad
    };
    if (!v.aceptaCondiciones || !v.aceptaPrivacidad) { aviso.textContent = 'Debes aceptar las condiciones y leer la información de privacidad.'; return; }
    const boton = f.querySelector('button[type=submit]');
    boton.disabled = true;
    try {
      await api('/api/centros/solicitud', { metodo: 'POST', cuerpo });
      aviso.textContent = 'Solicitud enviada. Placeta Junior la revisará y te avisaremos.';
      f.hidden = true;
      setTimeout(() => location.reload(), 1200);
    } catch (e) {
      aviso.innerHTML = `<span class="error">${esc(mensaje(e))}</span>`;
      boton.disabled = false;
    }
  }

  // ── Acceso de centros: entrar sin pasar por el alta ───────────────
  const destinoSeguro = () => {
    const v = new URLSearchParams(location.search).get('volver') || '';
    return /^\/edu\/(centros|studio)(\/retos)?(\?org=[0-9a-zA-Z-]+)?$/.test(v) ? v : null;
  };

  async function paginaAcceso() {
    if (!token()) {
      espera.paso(1);
      const c = await config();
      $('#entrar').hidden = false;
      espera.fin();
      montarBotonGoogle(c.googleClientId).catch(() => { $('#error-google').textContent = 'No se ha podido cargar el inicio de sesión con Google. Revisa tu conexión y recarga la página.'; });
      return;
    }
    espera.paso(2);
    const mi = await api('/api/centros/mi');
    const volver = destinoSeguro();
    if (mi.organizaciones.length && volver) return location.replace(volver);
    if (mi.organizaciones.length === 1) return location.replace(`/edu/centros?org=${encodeURIComponent(mi.organizaciones[0].id)}`);
    if (mi.organizaciones.length) return location.replace('/edu/centros');
    const pendiente = mi.solicitudes.find((s) => s.estado === 'pendiente');
    $('#sin-centro').hidden = false;
    $('#sin-centro-titulo').textContent = pendiente ? 'Tu solicitud está en revisión' : 'Esta cuenta aún no tiene centro';
    $('#sin-centro-texto').textContent = pendiente
      ? 'Cuando se apruebe, entrarás directamente a tu panel desde esta página.'
      : 'Comprueba que has usado la cuenta correcta o solicita el alta de tu centro.';
    $('#sin-centro-alta').hidden = !!pendiente;
    $('#otra-cuenta').onclick = cerrarSesion;
    espera.fin();
  }

  // ── Panel del centro ──────────────────────────────────────────────
  function el(t, a, h) {
    const n = document.createElement(t);
    Object.entries(a || {}).forEach(([k, v]) => {
      if (v === false || v == null) return;
      if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    [].concat(h ?? []).flat().forEach((c) => c != null && c !== false && n.append(c));
    return n;
  }
  const poner = (z, ...h) => { if (z) z.replaceChildren(...h.flat().filter(Boolean)); };
  const titulo = (t, s, extra) => el('div', { class: 'cp-cab' }, [el('div', {}, [el('h2', { text: t }), s ? el('p', { class: 'nota', text: s }) : null]), extra]);
  const vacio = (t, accion) => el('div', { class: 'cp-vacio' }, [el('p', { text: t }), accion]);
  const boton = (texto, alPulsar, clase = '') => el('button', { type: 'button', class: `cp-btn ${clase}`, onclick: alPulsar, text: texto });
  // Puntos verdes y rojos: el mismo marcador de aciertos y fallos que ven los niños
  const puntos = (verdes, rojos) => el('span', { class: 'cp-puntos' }, [
    el('span', { class: 'cp-punto verde', title: 'Aciertos' }, [el('i', { 'aria-hidden': 'true' }), el('b', { text: String(verdes) }), el('span', { class: 'pjs-oculto', text: 'aciertos' })]),
    el('span', { class: 'cp-punto rojo', title: 'Fallos' }, [el('i', { 'aria-hidden': 'true' }), el('b', { text: String(rojos) }), el('span', { class: 'pjs-oculto', text: 'fallos' })])]);
  const estadoPunto = (tono, texto) => el('span', { class: `cp-estado ${tono}` }, [el('i', { 'aria-hidden': 'true' }), el('span', { text: texto })]);
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const barra = (v) => el('span', { class: 'cp-barra' }, [el('progress', { max: 100, value: v, 'aria-label': `${v} %` }), el('b', { text: `${v} %` })]);
  // Avatar con el estilo de Candela (public/js/pj-avatar.js); el SVG lo genera el propio módulo, sin datos externos
  const avatar = (codigo) => { const n = el('span', { class: 'cp-avatar', 'aria-hidden': 'true' }); n.innerHTML = window.PJAvatar ? PJAvatar.svg(codigo) : ''; return n; };

  function descargarCsv(nombre, filas) {
    const celda = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
    const url = URL.createObjectURL(new Blob(['﻿' + filas.map((f) => f.map(celda).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = el('a', { href: url, download: nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function ventana(tituloVentana, cuerpo, alEnviar, textoEnviar = 'Guardar') {
    const aviso = el('p', { class: 'error', role: 'alert' });
    const enviar = el('button', { type: 'submit', class: 'cp-btn principal', text: textoEnviar });
    const d = el('dialog', { class: 'cp-dialogo', 'aria-label': tituloVentana });
    const cerrar = () => { d.close(); d.remove(); };
    d.append(el('form', { method: 'dialog', onsubmit: async (ev) => {
      ev.preventDefault(); enviar.disabled = true; aviso.textContent = '';
      try { await alEnviar(ev.target); cerrar(); } catch (e) { aviso.textContent = mensaje(e); enviar.disabled = false; }
    } }, [el('h3', { text: tituloVentana }), ...[].concat(cuerpo), aviso, el('div', { class: 'cp-dialogo-pie' }, [boton('Cancelar', cerrar), enviar])]));
    d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
    return cerrar;
  }

  const estadoPanel = { orgId: null, datos: null, filtro: '', grupo: '', ver: 60, reloj: null };
  const rutaOrg = (resto) => `/api/centros/${encodeURIComponent(estadoPanel.orgId)}${resto}`;
  async function cambiar(resto, cuerpo) { await api(rutaOrg(resto), { metodo: 'POST', cuerpo }); await cargarGestionDispositivos(estadoPanel.orgId); }

  const progresoDe = (idAlum) => estadoPanel.datos.seguimiento.alumnos.find((a) => a.idAlum === idAlum);

  function pintarInicio() {
    const { dispositivos, alumnos, seguimiento } = estadoPanel.datos;
    const activos = dispositivos.filter((d) => d.estado === 'activo');
    const hoy = activos.filter((d) => d.ultimoContacto && Date.now() - Date.parse(d.ultimoContacto) < 7 * 86400000);
    const v = seguimiento.alumnos.reduce((n, a) => n + a.verdes, 0), r = seguimiento.alumnos.reduce((n, a) => n + a.rojos, 0);
    const kpi = (vista, nombre, valor, detalle) => el('button', { type: 'button', class: `dashboard-kpi cp-kpi ${vista}`, onclick: () => irA(vista) }, [el('span', { text: nombre }), el('strong', {}, valor), el('small', {}, detalle)]);
    poner($('#resumen-dispositivos'),
      kpi('dispositivos', 'Equipos vinculados', String(activos.length), estadoPunto(hoy.length ? 'verde' : 'rojo', `${hoy.length} activos esta semana`)),
      kpi('alumnado', 'Alumnado', String(alumnos.length), `${alumnos.filter((a) => a.activo).length} cuentas activas`),
      kpi('estadisticas', 'Actividades completadas', String(seguimiento.alumnos.reduce((n, a) => n + a.completadas, 0)), seguimiento.permitido ? `${seguimiento.alumnos.length} perfiles con progreso` : 'Envío de progreso desactivado'),
      kpi('estadisticas', 'Aciertos', `${pct(v, v + r)} %`, puntos(v, r)));
    const pasos = [
      ['Vincula el primer equipo', activos.length > 0, 'dispositivos'],
      ['Crea las cuentas del alumnado', alumnos.length > 0, 'alumnado'],
      ['Revisa qué datos se guardan', estadoPanel.datos.revision > 1, 'configuracion']
    ];
    const quedan = pasos.filter((p) => !p[1]).length;
    const recientes = [...activos].sort((a, b) => (b.ultimoContacto || '').localeCompare(a.ultimoContacto || '')).slice(0, 5);
    poner($('#inicio-centro'),
      el('section', { class: 'cp-caja' }, [el('h3', { text: quedan ? 'Primeros pasos' : 'Todo preparado' }),
        el('ol', { class: 'cp-pasos' }, pasos.map(([t, hecho, vista]) => el('li', { class: hecho ? 'hecho' : '' }, boton(t, () => irA(vista), 'paso'))))]),
      el('section', { class: 'cp-caja' }, [el('h3', { text: 'Últimos contactos' }),
        recientes.length ? el('ul', { class: 'cp-lista' }, recientes.map((d) => el('li', {}, [estadoPunto(Date.now() - Date.parse(d.ultimoContacto) < 7 * 86400000 ? 'verde' : 'rojo', d.nombre), el('small', { text: formatFecha(d.ultimoContacto) })])))
          : el('p', { class: 'nota', text: 'Todavía no hay equipos.' })]));
  }

  function formularioCuenta(a) {
    const anonimo = estadoPanel.datos.config.identificacion === 'anonimo';
    const elegido = a?.avatar || (window.PJAvatar ? PJAvatar.DEFECTO : 'p1h0c0r0x0');
    return [
      anonimo ? el('p', { class: 'nota', text: 'El centro usa identificación anónima: la cuenta recibe un alias automático. Puedes cambiarlo en Ajustes.' })
        : el('label', {}, ['Nombre o alias', el('input', { name: 'nombre', maxlength: 40, required: true, value: a?.nombre, autocomplete: 'off' })]),
      el('label', {}, ['Grupo (opcional)', el('input', { name: 'grupo', maxlength: 30, value: a?.grupo, placeholder: '3.º A', autocomplete: 'off' })]),
      (() => { const oculto = el('input', { type: 'hidden', name: 'avatar', value: elegido }); const caja = el('div', { class: 'cp-avatar-editor' });
        if (window.PJAvatar) PJAvatar.editor(caja, elegido, (v) => { oculto.value = v; });
        return el('fieldset', { class: 'cp-avatares' }, [el('legend', { text: 'Avatar' }), caja, oculto]); })(),
      el('label', {}, [a?.conPin ? 'Cambiar PIN (vacío = conservar)' : 'PIN (opcional)', el('input', { name: 'pin', type: 'password', minlength: 4, maxlength: 12, inputmode: 'numeric', autocomplete: 'new-password' })])
    ];
  }

  function nuevasCuentas() {
    const anonimo = estadoPanel.datos.config.identificacion === 'anonimo';
    ventana('Añadir alumnado', [
      anonimo ? el('label', {}, ['¿Cuántas cuentas?', el('input', { name: 'cuantas', type: 'number', min: 1, max: 40, value: 25, required: true })])
        : el('label', {}, ['Nombres o alias, uno por línea (máximo 40)', el('textarea', { name: 'nombres', rows: 7, required: true, placeholder: 'Nora\nLeo\nAitana' })]),
      el('label', {}, ['Grupo (opcional)', el('input', { name: 'grupo', maxlength: 30, placeholder: '3.º A' })]),
      el('p', { class: 'nota', text: 'Guarda solo lo imprescindible: sin apellidos, correos ni documentos.' })
    ], async (f) => {
      const grupo = f.grupo.value;
      const lista = anonimo ? Array.from({ length: Number(f.cuantas.value) }, () => ({ grupo }))
        : f.nombres.value.split('\n').map((n) => n.trim()).filter(Boolean).map((nombre) => ({ nombre, grupo }));
      await cambiar('/alumnos', { alumnos: lista });
    }, 'Crear cuentas');
  }

  function editarCuenta(a) {
    const p = progresoDe(a.idAlum);
    const nombreActivo = el('label', { class: 'check' }, [el('input', { type: 'checkbox', name: 'activo', checked: a.activo }), 'Cuenta activa en los equipos']);
    const cerrar = ventana(a.nombre, [...formularioCuenta(a), nombreActivo,
      a.conPin ? el('label', { class: 'check' }, [el('input', { type: 'checkbox', name: 'quitarPin' }), 'Quitar el PIN']) : null,
      p ? el('details', {}, [el('summary', { text: 'Ver actividades' }), el('ul', { class: 'cp-lista' }, p.actividades.map((x) => el('li', {}, [el('span', { text: x.id }), puntos(x.verdes, x.rojos)])))]) : null,
      boton('Eliminar cuenta y progreso', async () => {
        if (!window.confirm('¿Eliminar esta cuenta y su progreso? No se puede deshacer.')) return;
        try { await cambiar(`/alumnos/${a.idAlum}/eliminar`, {}); cerrar(); } catch (e) { $('#aviso-dispositivos').textContent = mensaje(e); }
      }, 'peligro')
    ].filter(Boolean), (f) => cambiar(`/alumnos/${a.idAlum}`, {
      nombre: f.nombre?.value, grupo: f.grupo.value, avatar: f.avatar.value, activo: f.activo.checked,
      pin: f.pin.value || undefined, quitarPin: !!f.quitarPin?.checked
    }));
  }

  function pintarAlumnado() {
    const { alumnos, seguimiento } = estadoPanel.datos;
    const zona = $('#alumnado-centro');
    const lista = el('div', { class: 'cp-alumnos' });
    const sueltos = seguimiento.alumnos.filter((p) => !alumnos.some((a) => a.idAlum === p.idAlum));
    function listar() {
      const q = estadoPanel.filtro.toLowerCase();
      const filtrados = alumnos.filter((a) => (!estadoPanel.grupo || a.grupo === estadoPanel.grupo) && `${a.nombre} ${a.grupo}`.toLowerCase().includes(q));
      poner(lista, filtrados.slice(0, estadoPanel.ver).map((a) => {
        const p = progresoDe(a.idAlum);
        return el('button', { type: 'button', class: `cp-alumno${a.activo ? '' : ' inactivo'}`, onclick: () => editarCuenta(a) }, [avatar(a.avatar),
          el('span', { class: 'cp-alumno-datos' }, [el('strong', { text: a.nombre }), el('small', { text: [a.grupo || 'Sin grupo', a.conPin ? '🔒' : '', a.activo ? '' : 'Desactivada'].filter(Boolean).join(' · ') })]),
          p ? puntos(p.verdes, p.rojos) : el('small', { class: 'nota', text: 'Sin progreso' })]);
      }), filtrados.length > estadoPanel.ver ? boton('Ver más', () => { estadoPanel.ver += 60; listar(); }) : null,
      !filtrados.length && alumnos.length ? vacio('Ninguna cuenta coincide con la búsqueda.') : null);
    }
    const buscar = el('input', { type: 'search', placeholder: 'Buscar', value: estadoPanel.filtro, 'aria-label': 'Buscar alumnado', oninput: (e) => { estadoPanel.filtro = e.target.value; listar(); } });
    const grupos = [...new Set(alumnos.map((a) => a.grupo).filter(Boolean))].sort();
    const selector = el('select', { 'aria-label': 'Grupo', onchange: (e) => { estadoPanel.grupo = e.target.value; listar(); } }, [el('option', { value: '', text: 'Todos los grupos' }), ...grupos.map((g) => el('option', { value: g, text: g, selected: g === estadoPanel.grupo }))]);
    listar();
    poner(zona, titulo('Alumnado', 'Las cuentas se crean aquí y los equipos vinculados las descargan solos.', boton('＋ Añadir', nuevasCuentas, 'principal')),
      !seguimiento.permitido ? el('p', { class: 'cp-aviso' }, ['El progreso no se envía al centro. ', boton('Cambiar en Ajustes', () => irA('configuracion'), 'enlace')]) : null,
      alumnos.length ? [el('div', { class: 'cp-herramientas' }, [buscar, selector, boton('Descargar CSV', () => descargarCsv('alumnado.csv', [['Nombre', 'Grupo', 'Identificador', 'Activa', 'Completadas', 'Aciertos', 'Fallos']].concat(alumnos.map((a) => { const p = progresoDe(a.idAlum) || {}; return [a.nombre, a.grupo, a.idAlum, a.activo ? 'Sí' : 'No', p.completadas || 0, p.verdes || 0, p.rojos || 0]; }))))]), lista]
        : vacio('Aún no hay cuentas. Crea las de tu primera clase.', boton('Añadir alumnado', nuevasCuentas, 'principal')),
      sueltos.length ? el('details', { class: 'cp-caja' }, [el('summary', { text: `Perfiles creados en los equipos (${sueltos.length})` }),
        el('ul', { class: 'cp-lista' }, sueltos.map((p) => el('li', {}, [el('span', { text: `${p.idAlum.slice(5, 11).toUpperCase()} · ${p.dispositivo || 'equipo desvinculado'}` }), puntos(p.verdes, p.rojos),
          boton('Borrar progreso', async () => { if (window.confirm('¿Borrar este progreso del servidor?')) await cambiar(`/progresos/${p.idAlum}/borrar`, {}).catch((e) => { $('#aviso-dispositivos').textContent = mensaje(e); }); }, 'peligro')])))]) : null);
  }

  function pintarEquipos() {
    pintarControl();
    const { dispositivos } = estadoPanel.datos;
    poner($('#lista-dispositivos'), dispositivos.length ? el('div', { class: 'cp-equipos' }, dispositivos.map((d) => el('article', { class: 'cp-equipo' }, [
      estadoPunto(d.estado === 'activo' && !d.bloqueo ? 'verde' : 'rojo', d.bloqueo ? 'Bloqueado' : d.estado === 'activo' ? 'Conectado' : 'Desvinculado'),
      el('div', {}, [el('strong', { text: d.nombre }), el('small', { text: etiquetaPlataforma(d.plataforma) }), d.bloqueo ? el('small', { text: `Motivo: ${d.bloqueo.motivo}${d.bloqueo.hasta ? ` · hasta ${formatFecha(d.bloqueo.hasta)}` : ''}` }) : null, el('small', { text: `${d.appVersion ? `Versión ${d.appVersion}` : 'Versión no informada'} · ${formatFecha(d.ultimoContacto)}` })]),
      d.estado === 'activo' ? el('button', { type: 'button', class: 'cp-btn', 'data-bloqueo': d.id, 'data-quitar': d.bloqueo ? '1' : '', text: d.bloqueo ? 'Desbloquear' : 'Bloquear' }) : null,
      d.estado === 'activo' ? el('button', { type: 'button', class: 'cp-btn', 'data-renombrar': d.id, 'data-nombre': d.nombre, 'aria-label': `Cambiar el nombre de ${d.nombre}`, text: 'Cambiar nombre' }) : null,
      d.estado === 'activo' ? el('button', { type: 'button', class: 'cp-btn', 'data-desvincular': d.id, 'aria-label': `Desvincular ${d.nombre}`, text: 'Desvincular' }) : null])))
      : vacio('Aún no hay equipos vinculados. Escribe el código del centro en cada equipo.'));
  }

  const ESTADOS_ORDEN = { pendiente: ['gris', 'Esperando a que se conecte'], recibida: ['ambar', 'Aviso recibido'], descargando: ['ambar', 'Descargando'], instalando: ['ambar', 'Instalando'], instalada: ['verde', 'Actualizado'], sin_novedades: ['verde', 'Ya estaba al día'], error: ['rojo', 'Ha fallado'] };
  // Bloqueo de todos los equipos y condiciones pendientes, encima de la lista
  function pintarControl() {
    const { dispositivos, condiciones } = estadoPanel.datos;
    let caja = $('#control-equipos');
    if (!caja) { caja = el('div', { id: 'control-equipos', class: 'cp-caja' }); $('#lista-dispositivos').before(caja); }
    const aceptar = async () => {
      if (!window.confirm('¿Aceptas en nombre del centro las condiciones y la política de privacidad vigentes?')) return;
      try { await cambiar('/condiciones/aceptar', { versiones: condiciones.vigentes }); } catch (e) { $('#aviso-dispositivos').textContent = mensaje(e); }
    };
    poner(caja, condiciones && condiciones.pendientes.length ? el('div', {}, [
      el('p', { class: 'nota', text: `Hay condiciones nuevas sin aceptar. Si no se aceptan antes del ${formatFecha(condiciones.limite)}, los equipos se bloquearán.` }),
      el('a', { href: '/education/centers/docs/condiciones.html', target: '_blank', rel: 'noopener', text: 'Leer las condiciones' }), ' ',
      el('button', { type: 'button', class: 'cp-btn', onclick: aceptar, text: 'Aceptar condiciones' })]) : null,
    dispositivos.some((d) => d.estado === 'activo') ? el('div', {}, [
      el('button', { type: 'button', class: 'cp-btn', 'data-bloqueo': 'todos', text: 'Bloquear todos los equipos' }), ' ',
      el('button', { type: 'button', class: 'cp-btn', 'data-bloqueo': 'todos', 'data-quitar': '1', text: 'Desbloquear todos' })]) : null);
  }

  function pintarActualizaciones() {
    const { dispositivos, actualizacion, instalador } = estadoPanel.datos;
    const activos = dispositivos.filter((d) => d.estado === 'activo');
    const pedir = async (cuerpo, ev) => { ev.target.disabled = true; try { await cambiar('/actualizacion', cuerpo); } catch (e) { $('#aviso-dispositivos').textContent = mensaje(e); ev.target.disabled = false; } };
    poner($('#actualizaciones-centro'),
      titulo('Actualizaciones', 'Pulsa una vez: los equipos conectados reciben el aviso y los apagados, al encenderse.',
        activos.some((d) => d.plataforma !== 'chromebook') ? boton('Actualizar todos', (ev) => pedir({ equipos: 'todos' }, ev), 'principal') : null),
      el('p', { class: 'cp-aviso' }, estadoPunto(instalador?.disponible ? 'verde' : 'rojo', instalador?.disponible ? `Instalador de Windows publicado: versión ${instalador.version}` : 'Todavía no hay instalador de Windows publicado en el servidor.')),
      activos.length ? el('div', { class: 'cp-equipos' }, activos.map((d) => {
        const e = actualizacion?.equipos?.[d.id];
        const [tono, texto] = e ? ESTADOS_ORDEN[e.estado] || ['gris', e.estado] : ['gris', 'Sin aviso pendiente'];
        const play = d.plataforma === 'chromebook';
        return el('article', { class: 'cp-equipo' }, [estadoPunto(play ? 'gris' : tono, play ? 'Se actualiza desde Google Play' : texto), el('div', {}, [el('strong', { text: d.nombre }), el('small', { text: d.appVersion ? `Versión ${d.appVersion}` : 'Versión no informada' })]), play ? null : boton('Actualizar', (ev) => pedir({ equipos: [d.id] }, ev))]);
      })) : vacio('No hay equipos conectados.'),
      actualizacion ? boton('Cancelar avisos pendientes', (ev) => pedir({ cancelar: true }, ev)) : null,
      el('p', { class: 'nota', text: 'Los Chromebook se actualizan desde Google Play.' }),
      titulo('Descargar Placeta Junior IO', 'Para instalar el programa en un equipo nuevo.'),
      el('p', { class: 'cp-descargas' }, [
        ['PlacetaJuniorIO-Setup.exe', 'Windows (por usuario)'],
        ['PlacetaJuniorIO-Setup-Equipo.exe', 'Windows (todo el equipo)'],
        ['PlacetaJuniorIO.apk', 'Chromebook (APK)'],
      ].map(([archivo, texto]) => el('a', { class: 'cp-descarga', href: `/descargas/${archivo}`, download: archivo, text: `⬇ ${texto}` }))));
    clearTimeout(estadoPanel.reloj);
    const enMarcha = actualizacion && Object.values(actualizacion.equipos).some((e) => !['instalada', 'sin_novedades', 'error'].includes(e.estado));
    // Mientras haya avisos en marcha se refresca solo si la pestaña está a la vista
    if (enMarcha) estadoPanel.reloj = setTimeout(() => { if (!document.hidden && !$('[data-centro-panel="actualizaciones"]').hidden && !document.querySelector('dialog')) cargarGestionDispositivos(estadoPanel.orgId); else pintarActualizaciones(); }, 20000);
  }

  function pintarEstadisticas() {
    const { dispositivos, seguimiento } = estadoPanel.datos;
    const al = seguimiento.alumnos, porAct = new Map(), versiones = new Map();
    al.forEach((a) => a.actividades.forEach((x) => { const o = porAct.get(x.id) || { v: 0, r: 0 }; o.v += x.verdes; o.r += x.rojos; porAct.set(x.id, o); }));
    dispositivos.filter((d) => d.estado === 'activo').forEach((d) => { const v = d.appVersion || 'No informada'; versiones.set(v, (versiones.get(v) || 0) + 1); });
    const dificiles = [...porAct].sort((a, b) => pct(a[1].v, a[1].v + a[1].r) - pct(b[1].v, b[1].v + b[1].r)).slice(0, 8);
    poner($('#estadisticas-centro'), titulo('Progreso', 'Dónde necesita ayuda tu alumnado.'),
      el('div', { class: 'cp-dos' }, [
        el('section', { class: 'cp-caja' }, [el('h3', { text: 'Actividades que más cuestan' }), dificiles.length ? el('ul', { class: 'cp-lista' }, dificiles.map(([id, o]) => el('li', {}, [el('span', { text: id }), puntos(o.v, o.r), barra(pct(o.v, o.v + o.r))]))) : el('p', { class: 'nota', text: 'Sin datos de progreso que mostrar.' })]),
        el('section', { class: 'cp-caja' }, [el('h3', { text: 'Versiones instaladas' }), versiones.size ? el('ul', { class: 'cp-lista' }, [...versiones].map(([v, n]) => el('li', {}, [el('span', { text: v }), el('b', { text: String(n) })]))) : el('p', { class: 'nota', text: 'Todavía no hay versiones registradas.' })])
      ]),
      el('p', { class: 'stats-disclaimer', text: 'El progreso solo aparece si el centro ha activado su envío en Ajustes.' }));
  }

  const NORMAS = [
    ['Reglamento (UE) 2016/679 (RGPD)', 'https://eur-lex.europa.eu/eli/reg/2016/679/oj'],
    ['Ley Orgánica 3/2018 (LOPDGDD). El artículo 7 regula el consentimiento de menores: 14 años', 'https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673'],
    ['AEPD: preguntas frecuentes sobre menores y educación', 'https://www.aepd.es/es/preguntas-frecuentes/10-menores-y-educacion']
  ];
  const TAREAS = ['Hemos identificado la base legal para tratar datos del alumnado.', 'Las familias han recibido la información sobre el tratamiento.', 'Para menores de 14 años, cuando la base es el consentimiento, consta el de madre, padre o tutor.', 'El plazo de conservación configurado es el que ha decidido el centro.', 'La persona delegada de protección de datos conoce esta configuración.'];
  function pintarNormativa() {
    const { seguimiento } = estadoPanel.datos;
    const clave = `pj-centro-normativa-${estadoPanel.orgId}`;
    let hechos = {}; try { hechos = JSON.parse(localStorage.getItem(clave) || '{}') || {}; } catch { /* sin almacenamiento */ }
    poner($('#normativa-centro'), titulo('Normativa', 'Documentos de tu centro y referencias oficiales. Es una ayuda, no asesoramiento jurídico.'),
      el('div', { class: 'cp-dos' }, [
        el('section', { class: 'cp-caja' }, [el('h3', { text: 'Documentos de tu centro' }), seguimiento.documentos.length ? el('ul', { class: 'cp-lista' }, seguimiento.documentos.map((d) => el('li', {}, [el('span', { text: `${d.titulo} · v${d.version}` }),
          d.requiereAceptacion || d.requiereLectura ? estadoPunto(d.equiposConformes >= seguimiento.equiposActivos && seguimiento.equiposActivos ? 'verde' : 'rojo', `${d.equiposConformes} de ${seguimiento.equiposActivos} equipos`) : el('small', { text: 'Informativo' })]))) : el('p', { class: 'nota', text: 'No hay documentos publicados para este centro.' }),
          el('h3', { text: 'Referencias oficiales' }), el('ul', {}, NORMAS.map(([t, u]) => el('li', {}, el('a', { href: u, target: '_blank', rel: 'noopener', text: t }))))]),
        el('section', { class: 'cp-caja' }, [el('h3', { text: 'Lista de comprobación' }), el('p', { class: 'nota', text: `Las marcas se guardan solo en este navegador. Conservación configurada: ${seguimiento.conservacionDias} días.` }),
          ...TAREAS.map((t, i) => el('label', { class: 'check' }, [el('input', { type: 'checkbox', checked: Boolean(hechos[i]), onchange: (e) => { hechos[i] = e.target.checked; try { localStorage.setItem(clave, JSON.stringify(hechos)); } catch { /* sin almacenamiento */ } } }), t]))])
      ]));
  }

  const ICONOS = {
    inicio: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', alumnado: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 21a8 8 0 0 1 16 0',
    dispositivos: 'M3 5h18v11H3zM8 20h8M12 16v4', actualizaciones: 'M20 11a8 8 0 1 0-2 6M20 4v7h-7',
    estadisticas: 'M5 20v-8M12 20V4M19 20v-11', normativa: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4',
    configuracion: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6', acceso: 'M14 8a4 4 0 1 0-4 4l-6 6v3h4v-2h2v-2h2l2-2'
  };
  const VISTAS = { inicio: 'Inicio', alumnado: 'Alumnado', dispositivos: 'Equipos', actualizaciones: 'Actualizar', estadisticas: 'Progreso', normativa: 'Normativa', configuracion: 'Ajustes', acceso: 'Accesos' };
  function icono(nombre) {
    if (window.PJIco) return PJIco.el(nombre);
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICONOS[nombre]); s.append(p);
    return s;
  }
  function irA(vista) {
    if (!VISTAS[vista]) vista = 'inicio';
    document.querySelectorAll('[data-centro-vista]').forEach((x) => { const si = x.dataset.centroVista === vista; x.classList.toggle('activa', si); x.setAttribute('aria-current', si ? 'page' : 'false'); });
    document.querySelectorAll('[data-centro-panel]').forEach((p) => { p.hidden = p.dataset.centroPanel !== vista; });
    history.replaceState(null, '', `${location.pathname}${location.search}#${vista}`);
  }

  async function paginaPanel() {
    if (!token()) { location.replace(`/edu/acceso?volver=${encodeURIComponent(location.pathname.replace(/\/$/, '') + location.search)}`); return; }
    $('#cerrar').hidden = false;
    $('#cerrar').onclick = cerrarSesion;
    const id = new URLSearchParams(location.search).get('org');
    const contenido = $('#contenido');
    espera.paso(2);
    try {
      const datos = id ? await api(`/api/centros/${encodeURIComponent(id)}`) : null;
      if (!datos) {
        const mi = await api('/api/centros/mi');
        if (mi.organizaciones.length === 1) return location.replace(`/edu/centros?org=${encodeURIComponent(mi.organizaciones[0].id)}`);
        contenido.innerHTML = mi.organizaciones.length
          ? '<div class="centros-list-heading"><div><h1>Tus centros</h1><p class="nota">Abre un centro para consultar su actividad y configuración.</p></div><a class="add-center-card" href="/edu/alta?tipo=centro" aria-label="Añadir otro centro"><span aria-hidden="true">+</span><strong>Añadir otro centro</strong></a></div><div class="centros-list-grid">' + mi.organizaciones.map((o) => `<a class="center-list-card" href="/edu/centros?org=${encodeURIComponent(o.id)}"><span class="center-list-mark" aria-hidden="true">${esc(String(o.nombre || 'C').slice(0, 1).toUpperCase())}</span><span><strong>${esc(o.nombre)}</strong><small>${esc(o.rol === 'administrador' ? 'Administrador' : 'Miembro')} · ${esc(o.estado)}</small></span><span class="center-list-arrow" aria-hidden="true">→</span></a>`).join('') + '</div>'
          : '<h1>Panel del centro</h1><p>Todavía no tienes ningún centro activo. Cuando se apruebe tu solicitud, aparecerá aquí.</p>';
        contenido.hidden = false; espera.fin(); return;
      }
      const o = datos.organizacion;
      estadoPanel.orgId = o.id;
      contenido.classList.add('cp');
      contenido.innerHTML = `
        <header class="cp-top">
          <h1>${esc(o.nombre)}</h1>
          <button type="button" class="cp-codigo" id="copiar-codigo" title="Copiar código del centro"><small>Código de vinculación</small><strong>${esc(o.codigoCentro)}</strong><span id="copiado">Copiar</span></button>
        </header>
        <nav class="cp-nav" aria-label="Vistas del centro"></nav>
        <div class="cp-cuerpo">
          <p id="aviso-dispositivos" class="aviso" role="status"></p>
          <section data-centro-panel="inicio"><div id="resumen-dispositivos" class="dashboard-kpis"></div><div id="inicio-centro" class="cp-dos"></div></section>
          <section data-centro-panel="alumnado" hidden><div id="alumnado-centro"></div></section>
          <section data-centro-panel="dispositivos" hidden><div class="cp-cab"><div><h2>Equipos</h2><p class="nota">Escribe el código del centro en cada equipo para vincularlo.</p></div></div><div id="lista-dispositivos"></div></section>
          <section data-centro-panel="actualizaciones" hidden><div id="actualizaciones-centro"></div></section>
          <section data-centro-panel="estadisticas" hidden><div id="estadisticas-centro"></div></section>
          <section data-centro-panel="normativa" hidden><div id="normativa-centro"></div></section>
          <section data-centro-panel="configuracion" hidden><div id="config-dispositivos"></div></section>
          <section data-centro-panel="acceso" hidden><div class="cp-cab"><div><h2>Personas con acceso</h2><p class="nota">Cuentas asociadas a este centro.</p></div></div>
            <div class="tabla"><table><thead><tr><th>Correo</th><th>Rol</th></tr></thead><tbody>${datos.miembros.map((m) => `<tr><td>${esc(m.email)}</td><td>${esc(m.rol)}</td></tr>`).join('')}</tbody></table></div></section>
        </div>`;
      poner(contenido.querySelector('.cp-nav'), Object.entries(VISTAS).map(([k, t]) => el('button', { type: 'button', 'data-centro-vista': k, onclick: () => irA(k) }, [icono(k), el('span', { text: t })])));
      $('#copiar-codigo').addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(o.codigoCentro); $('#copiado').textContent = 'Copiado'; setTimeout(() => { const s = $('#copiado'); if (s) s.textContent = 'Copiar'; }, 1600); }
        catch { $('#aviso-dispositivos').textContent = 'No se pudo copiar el código. Selecciónalo para copiarlo manualmente.'; }
      });
      if (datos.tuRol === 'administrador') { espera.paso(3); await cargarGestionDispositivos(o.id); irA(location.hash.slice(1)); }
      else { irA('acceso'); contenido.querySelector('.cp-nav').hidden = true; $('#aviso-dispositivos').textContent = 'Solo las personas administradoras del centro pueden gestionar los dispositivos.'; }
      contenido.hidden = false; espera.fin();
    } catch (e) {
      espera.error(mensaje(e));
    }
  }

  async function cargarGestionDispositivos(orgId) {
    const aviso = $('#aviso-dispositivos');
    try {
      const datos = await api(`/api/centros/${encodeURIComponent(orgId)}/panel`);
      estadoPanel.datos = datos;
      aviso.textContent = '';
      [pintarInicio, pintarAlumnado, pintarEquipos, pintarActualizaciones, pintarEstadisticas, pintarNormativa].forEach((f) => f());
      dibujarConfigDispositivos(orgId, datos.config);
    } catch (e) {
      aviso.textContent = mensaje(e);
      if (!estadoPanel.datos) throw e;
    }
  }

  function formatFecha(valor) {
    if (!valor) return 'Sin actividad registrada';
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return 'Sin actividad registrada';
    return new Intl.DateTimeFormat(document.documentElement.lang || 'es', { dateStyle: 'medium', timeStyle: 'short' }).format(fecha);
  }

  function etiquetaPlataforma(plataforma) {
    return ({
      windows: 'Windows · aplicación de escritorio (.exe)',
      chromebook: 'ChromeOS · Google Play (si se instaló desde Play Store)'
    })[plataforma] || 'Plataforma sin identificar';
  }

  document.addEventListener('click', async (e) => {
    const r = e.target.closest('[data-renombrar]');
    if (r) {
      const nombre = (window.prompt('Nombre del equipo (por ejemplo: Aula 3 · Portátil 2)', r.dataset.nombre) || '').trim().slice(0, 40);
      if (!nombre || nombre === r.dataset.nombre) return;
      try { await cambiar(`/dispositivos/${encodeURIComponent(r.dataset.renombrar)}/nombre`, { nombre }); }
      catch (e2) { $('#aviso-dispositivos').textContent = mensaje(e2); }
      return;
    }
    const q = e.target.closest('[data-bloqueo]');
    if (q) {
      const cuerpo = { quitar: q.dataset.quitar === '1' };
      if (!cuerpo.quitar) {
        cuerpo.motivo = (window.prompt('¿Por qué se bloquea? Se mostrará en la pantalla del equipo.') || '').trim();
        if (!cuerpo.motivo) return;
        const hasta = window.prompt('¿Hasta qué día? (AAAA-MM-DD). Déjalo vacío para un bloqueo sin fecha.', '');
        if (hasta === null) return;
        if (hasta.trim()) cuerpo.hasta = hasta.trim();
      }
      try { await cambiar(`/dispositivos/${encodeURIComponent(q.dataset.bloqueo)}/bloqueo`, cuerpo); }
      catch (e2) { $('#aviso-dispositivos').textContent = mensaje(e2); }
      return;
    }
    const b = e.target.closest('[data-desvincular]');
    if (!b) return;
    if (!confirm('¿Desvincular este dispositivo? Dejará de recibir la configuración del centro.')) return;
    try { await cambiar(`/dispositivos/${encodeURIComponent(b.dataset.desvincular)}/desvincular`, {}); }
    catch (e2) { $('#aviso-dispositivos').textContent = mensaje(e2); }
  });

  const ETIQUETAS = { actividades: 'Actividades', juegos: 'Juegos', biblioteca: 'Biblioteca', ajustes: 'Ajustes', infantil: 'Infantil', primaria: 'Primaria' };

  function dibujarConfigDispositivos(orgId, config) {
    const c = config;
    $('#config-dispositivos').innerHTML = `
      <h2>Configuración común</h2>
      <p class="nota">Se aplica a los equipos de este centro al actualizar su política.</p>
      <form id="form-config-centro">
        <fieldset><legend>Herramientas</legend>
          ${['actividades', 'juegos', 'biblioteca', 'ajustes'].map((k) => `<label class="check"><input type="checkbox" name="herramienta_${k}" ${c.herramientas[k] ? 'checked' : ''}> ${ETIQUETAS[k]}</label>`).join('')}
        </fieldset>
        <fieldset><legend>Etapas</legend>
          ${['infantil', 'primaria'].map((k) => `<label class="check"><input type="checkbox" name="etapa_${k}" ${c.contenido.etapas.includes(k) ? 'checked' : ''}> ${ETIQUETAS[k]}</label>`).join('')}
        </fieldset>
        <fieldset><legend>Uso e interfaz</legend>
          <label>Máximo de minutos por sesión (vacío = sin límite)<input type="number" name="tiempoMaxMinutos" min="5" max="240" value="${c.restricciones.tiempoMaxMinutos ?? ''}"></label>
          <label class="check"><input type="checkbox" name="permitirGuardarBiblioteca" ${c.restricciones.permitirGuardarBiblioteca ? 'checked' : ''}> Permitir guardar en la biblioteca</label>
          <label>Idioma por defecto<select name="idioma"><option value="es" ${c.interfaz.idioma === 'es' ? 'selected' : ''}>Español</option><option value="ca" ${c.interfaz.idioma === 'ca' ? 'selected' : ''}>Català</option><option value="en" ${c.interfaz.idioma === 'en' ? 'selected' : ''}>English</option></select></label>
          <label>Progreso<select name="progreso"><option value="local" ${c.progreso === 'local' ? 'selected' : ''}>Local</option><option value="centro" ${c.progreso === 'centro' ? 'selected' : ''}>Del centro</option><option value="ninguno" ${c.progreso === 'ninguno' ? 'selected' : ''}>No guardar</option></select></label>
          <label class="check"><input type="checkbox" name="transmisionCentral" ${c.privacidad.transmisionCentral ? 'checked' : ''}> Permitir enviar el progreso al centro (IdAlum, sin DIP ni nombre)</label>
          <p class="nota">El modo «Del centro» solo envía avances si esta opción está marcada. «No guardar» elimina los avances del centro.</p>
          <label>Identificación<select name="identificacion"><option value="anonimo" ${c.identificacion === 'anonimo' ? 'selected' : ''}>Anónima</option><option value="alias" ${c.identificacion === 'alias' ? 'selected' : ''}>Alias</option><option value="nominal" ${c.identificacion === 'nominal' ? 'selected' : ''}>Nominal</option></select></label>
        </fieldset>
        <fieldset><legend>PIN de salida</legend>
          <p class="nota">${c.seguridad.pinDefinido ? `PIN ${esc(c.seguridad.tipoPin)} configurado. Deja vacío para conservarlo.` : 'No hay PIN configurado.'}</p>
          <label>Nuevo PIN (4 a 12 letras o números)<input name="pinNuevo" type="password" minlength="4" maxlength="12" autocomplete="new-password"></label>
          ${c.seguridad.pinDefinido ? '<label class="check"><input type="checkbox" name="quitarPin"> Quitar el PIN actual</label>' : ''}
        </fieldset>
        <button type="submit">Guardar configuración</button>
      </form>`;
    window.PJIOConfig?.montar($('#form-config-centro'), c, estadoPanel.datos?.alumnos);
    $('#form-config-centro').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const f = ev.target;
      const aviso = $('#aviso-dispositivos');
      const entero = f.tiempoMaxMinutos.value === '' ? null : Number(f.tiempoMaxMinutos.value);
      if (entero !== null && (!Number.isInteger(entero) || entero < 5 || entero > 240)) {
        aviso.textContent = 'El máximo debe estar entre 5 y 240 minutos.';
        return;
      }
      const configNueva = {
        herramientas: Object.fromEntries(['actividades', 'juegos', 'biblioteca', 'ajustes'].map((k) => [k, f[`herramienta_${k}`].checked])),
        contenido: { etapas: ['infantil', 'primaria'].filter((k) => f[`etapa_${k}`].checked) },
        restricciones: { tiempoMaxMinutos: entero, permitirGuardarBiblioteca: f.permitirGuardarBiblioteca.checked },
        interfaz: { ...c.interfaz, idioma: f.idioma.value },
        progreso: f.progreso.value,
        privacidad: { ...c.privacidad, transmisionCentral: f.transmisionCentral.checked },
        identificacion: f.identificacion.value,
        seguridad: { pinNuevo: f.pinNuevo.value, quitarPin: !!f.quitarPin?.checked }
      };
      if (window.PJIOConfig) {
        try { const io = window.PJIOConfig.leer(f); Object.assign(configNueva, io, { interfaz: { ...configNueva.interfaz, ...io.interfaz } }); }
        catch (e) { aviso.textContent = e.message; return; }
      }
      if (!configNueva.contenido.etapas.length) { aviso.textContent = 'Selecciona al menos una etapa.'; return; }
      try {
        const r = await api(`/api/centros/${encodeURIComponent(orgId)}/dispositivos/configuracion/guardar`, { metodo: 'PUT', cuerpo: { config: configNueva } });
        aviso.textContent = r.sinCambios ? 'La configuración ya estaba actualizada.' : `Configuración guardada (${r.tipoCambio}).`;
        await cargarGestionDispositivos(orgId);
      } catch (e) { aviso.textContent = mensaje(e); }
    });
  }

  const pagina = document.body.dataset.pagina;
  const inicio = { registro: paginaRegistro, panel: paginaPanel, acceso: paginaAcceso }[pagina];
  if (inicio) inicio().catch((e) => espera.error(mensaje(e)));
})();
