/* ═══════════════════════════════════════════════════════════════════
   PLACETA JUNIOR — Web pública (junior.laplaceta.org)
   Consume la API oficial de admin-placeta (RSP) /api/junior/...
   ═══════════════════════════════════════════════════════════════════ */

// BFF del mismo dominio por defecto; permite apuntar a otro entorno desde
// window.PJ_API_BASE sin recompilar la web.
const API_BASE = (window.PJ_API_BASE || (location.hostname === 'junior.laplaceta.org' ? '/api/junior' : 'https://rsp.laplaceta.org/api/junior')).replace(/\/$/, '');

// ── Helpers ──────────────────────────────────────────────────────────
async function apiGet(path) {
  // Actividades oficiales de Placeta Junior Code (incluidas en la web, no dependen del servidor)
  const oficial = /^\/actividades\/(pjc-[\w-]+)/.exec(path);
  if (oficial && window.PJCodeOficiales) { const a = PJCodeOficiales.get(oficial[1]); if (a) return { success: true, actividad: JSON.parse(JSON.stringify(a)) }; }
  // Pruebas internas de /demos
  const demo = /^\/actividades\/(demo-[a-z0-9-]+)/.exec(path);
  if (demo && window.PJDemos) { const a = PJDemos.get(demo[1]); if (a) return { success: true, actividad: a }; }
  const cuadernillo = /^\/actividades\/(pjb-[\w-]+)/.exec(path);
  if (cuadernillo && window.PJBiblioteca) { const a = PJBiblioteca.get(cuadernillo[1]); if (a) return { success: true, actividad: JSON.parse(JSON.stringify(a)) }; }
  const preparada = /^\/actividades\/(pja-[\w-]+)/.exec(path);
  if (preparada && window.PJJunior) { const a = PJJunior.get(preparada[1]); if (a) return { success: true, actividad: JSON.parse(JSON.stringify(a)) }; }
  const res = await fetch(`${API_BASE}${path}`, {
    cache: 'no-store',
    headers: { 'Accept': 'application/json' }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function obtenerPreferenciaPdf() {
  try {
    const raw = JSON.parse(localStorage.getItem('pj-pdf-config') || '{}');
    // La preferencia general del sitio manda como valor inicial de la ficha
    const general = JSON.parse(localStorage.getItem('junior_acc_web') || '{}') || {};
    const mayusculas = typeof general.mayus === 'boolean' ? general.mayus : !!(raw && raw.mayusculas);
    const modo = raw && raw.modo === 'marcar' ? 'marcar' : 'escribir';
    return { mayusculas, modo, tinta: !!(raw && raw.tinta) };
  } catch (e) {
    return { mayusculas: false, modo: 'escribir' };
  }
}

function guardarPreferenciaPdf(pref) {
  try {
    const next = {
      mayusculas: !!(pref && pref.mayusculas),
      modo: pref && pref.modo === 'marcar' ? 'marcar' : 'escribir',
      tinta: !!(pref && pref.tinta)
    };
    localStorage.setItem('pj-pdf-config', JSON.stringify(next));
  } catch (e) { /* sin almacenamiento */ }
}

// Idioma de la ficha: el de la web. Los textos fijos se traducen con el diccionario manual.
let pjIdiomaFicha = 'es';
function idiomaWebFicha() {
  try {
    const q = new URLSearchParams(location.search).get('lang'); if (q) return q === 'val' ? 'ca' : q;
    const acc = JSON.parse(localStorage.getItem('junior_acc_web') || '{}') || {}; if (acc.idioma) return acc.idioma === 'val' ? 'ca' : acc.idioma;
    const p = JSON.parse(localStorage.getItem('pj2') || '{}') || {}; if (p.l) return p.l === 'val' ? 'ca' : p.l;
  } catch (e) { /* ok */ }
  return 'es';
}
function traducirFicha(texto) {
  const t = String(texto ?? '');
  if (pjIdiomaFicha === 'es' || !t.trim()) return t;
  const man = window.PJTraducciones && PJTraducciones.tr(t.trim(), pjIdiomaFicha);
  return man ? t.replace(t.trim(), man) : t;
}
function normalizarTextoPdf(texto, mayusculas) {
  const s = traducirFicha(texto);
  // En minúsculas se respeta el texto tal cual: los nombres propios llevan su mayúscula
  return mayusculas ? s.toUpperCase() : s;
}

// Los ejercicios ya tienen su sitio para responder: solo lleva renglones lo que pide escribir libremente
function cajaEscrituraPdf(pref, label = 'Respuesta') {
  if (label !== 'respuesta y explicación' || pref.modo === 'marcar') return '';
  return `<div class="ws-answer-box ws-answer-write"><strong>${esc(normalizarTextoPdf('Escribe aquí', pref.mayusculas))}</strong></div>`;
}

function tieneTipoMatematicas(tipo = '') {
  const t = String(tipo || '').toLowerCase();
  return /(mate|matem|calculo|suma|resta|multiplic|division|divisi|fraccio|numero|operac|problema)/.test(t);
}

// ── Reparación de URLs de imagen ─────────────────────────────────────
// Algunas actividades (generadas con IA) guardan la URL de la imagen como
// un enlace Markdown partido por el ':' de la propia URL (p. ej. el ':' de
// "…/wiki/Special:Redirect/file/X.svg"). Ejemplo real guardado:
//   "imagen_url": "[https://…/wiki/Special](https://…/wiki/Special):Redirect/file/X.svg"
// Aquí se reconstruye la URL real para que la imagen pueda mostrarse.
function pjUrlImg(u) {
  u = String(u ?? '').trim();
  if (!u) return u;
  const ini = u.indexOf('](');
  if (ini > -1) {
    const fin = u.indexOf(')', ini + 2);
    if (fin > -1) {
      const etiqueta = u.slice(0, ini).replace(/^\[\s*/, '').trim();
      const href = u.slice(ini + 2, fin).trim();
      const resto = u.slice(fin + 1).trim();
      for (const c of [href + resto, href, etiqueta]) {
        const limpia = pjUrlEsquema(c);
        if (/^https?:\/\//i.test(limpia)) return limpia;
      }
    }
  }
  return pjUrlEsquema(u);
}
function pjUrlEsquema(u) {
  return String(u ?? '').trim().replace(/^([a-z][a-z0-9+.\-]*):\/([^/])/i, '$1://$2');
}
function pjEsCampoImagen(k) {
  return k === 'imagen_url' || k === 'imagenUrl' || k === 'image_url' || k === 'imageUrl' || k === 'imagen' || k === 'izq_img' || k === 'izq_imagen_url' || k === 'izqImg' || k === 'portada_url' || k === 'portadaUrl';
}
function pjSaneaImagenes(raiz) {
  if (!raiz) return 0;
  let cambios = 0;
  if (Array.isArray(raiz)) { for (const x of raiz) cambios += pjSaneaImagenes(x); return cambios; }
  if (raiz && typeof raiz === 'object') {
    for (const k of Object.keys(raiz)) {
      const v = raiz[k];
      if (typeof v === 'string') {
        if (pjEsCampoImagen(k)) { const c = pjUrlImg(v); if (c !== v) { raiz[k] = c; cambios++; } }
      } else if (v && typeof v === 'object') { cambios += pjSaneaImagenes(v); }
    }
  }
  return cambios;
}

// Colores por categoría (identidad PJ)
const categoriaColor = (cat = '') => {
  const c = cat.toLowerCase();
  if (c.includes('mate')) return 'blue';
  if (c.includes('leng') || c.includes('lect')) return 'red';
  if (c.includes('natur') || c.includes('cien') || c.includes('bio')) return 'green';
  if (c.includes('geo') || c.includes('hist') || c.includes('social')) return 'orange';
  if (c.includes('arte') || c.includes('mús') || c.includes('mus')) return 'purple';
  if (c.includes('code') || c.includes('program') || c.includes('inform') || c.includes('computacional') || c.includes('botxifra') || c.includes('stem')) return 'purple';
  return 'purple';
};

// Iconos Material Symbols por categoría (identidad PJ)
const categoriaIcono = (cat = '') => {
  const c = cat.toLowerCase();
  if (c.includes('mate')) return 'calculate';
  if (c.includes('leng') || c.includes('lect')) return 'menu_book';
  if (c.includes('cien') || c.includes('medio')) return 'science';
  if (c.includes('geo')) return 'public';
  if (c.includes('tecn') || c.includes('inform')) return 'computer';
  if (c.includes('logic')) return 'psychology';
  if (c.includes('arte') || c.includes('mús') || c.includes('music') || c.includes('plást')) return 'palette';
  if (c.includes('code') || c.includes('program') || c.includes('inform') || c.includes('computacional') || c.includes('botxifra') || c.includes('stem')) return 'code';
  return 'extension';
};

// Color sólido de marca para el icono (según la categoría)
const colorMaterial = (cat = '') => {
  const map = {
    blue: '#3A00E1', green: '#336E45', orange: '#FF6600',
    red: '#FF3333', purple: '#4E3B70', yellow: '#D6CE52'
  };
  return map[categoriaColor(cat)] || map.purple;
};

// ── Portada de la actividad (carátula generada automáticamente) ────
function coverHTML(a, badgeProg = '') {
  const bloqueada = esBloqueada(a);
  const portada = window.PJPortada ? PJPortada.guardada(a) : (a.portada_url || a.portadaUrl || '');
  const badge = a.es_examen
    ? '<span class="badge-tag badge-examen"><span class="material-symbols-rounded b-ico">school</span>Examen</span>'
    : (bloqueada
        ? '<span class="badge-tag badge-premium"><span class="material-symbols-rounded b-ico">credit_card</span>De pago</span>'
        : (esPago(a)
            ? '<span class="badge-tag badge-premium"><span class="material-symbols-rounded b-ico">redeem</span>Subvencionada</span>'
            : '<span class="badge-tag badge-free"><span class="material-symbols-rounded b-ico">check_circle</span>Gratis</span>'));
  const lock = bloqueada
    ? '<div class="cover-lock"><span class="material-symbols-rounded lock-ico">lock</span><span class="lock-txt">De pago</span></div>'
    : '';
  // Si hay portada real la usamos; si no, se genera una imagen (miniaturas reales con canvas)
  const estilo = portada
    ? `style="background-image:url('${String(portada).replace(/'/g, '%27')}');background-size:contain;background-repeat:no-repeat;background-position:center;"`
    : `data-gen="1" data-cat="${escapeHtml(a.categoria || '')}" data-tipo="${escapeHtml(a.tipo || '')}"`;
  const icono = iconoMaterial(a);
  return `
    <div class="card-cover" ${estilo}>
      
      ${badge}
      ${badgeProg}
      ${lock}
      <button class="info-btn" onclick="event.stopPropagation();verInfo('${a.id}')" title="Ver información"><span class="material-symbols-rounded">info</span></button>
    </div>`;
}

// ── Miniaturas reales: genera una imagen PNG con canvas ─────────────
function coloresCaratula(color) {
  const map = {
    blue: ['#3A00E1', '#6a4bff'], green: ['#336E45', '#5aa06f'],
    orange: ['#FF6600', '#ff9a3d'], red: ['#FF3333', '#ff7a5c'],
    purple: ['#4E3B70', '#7a63a8'], yellow: ['#D6CE52', '#efe78a'],
    pink: ['#E6007E', '#ff66b3']
  };
  return map[color] || map.purple;
}
function dibujarForma(ctx, x, y, s) {
  ctx.save(); ctx.globalAlpha = 0.18; ctx.translate(x, y); ctx.rotate(-0.22);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0.5 * s, 0); ctx.lineTo(0.96 * s, 0.28 * s); ctx.lineTo(0.92 * s, 0.78 * s);
  ctx.lineTo(0.4 * s, s); ctx.lineTo(0.04 * s, 0.72 * s); ctx.lineTo(0.08 * s, 0.22 * s);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function tipoIcono(tipo = '') {
  if (tipo === 'sopa_letras') return 'text_fields';
  if (tipo === 'relacionar_conceptos' || tipo === 'relacionar_imagenes') return 'link';
  if (tipo === 'ordenar_elementos') return 'format_list_numbered';
  if (tipo === 'completar_frases') return 'edit_note';
  if (tipo === 'verdadero_falso') return 'balance';
  if (tipo === 'logica' || tipo === 'retos_interactivos') return 'psychology';
  return '';
}
function iconoMaterial(a) {
  return tipoIcono(a.tipo || '') || categoriaIcono(a.categoria || a.cat || '');
}
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function temaCaratula(cat, tipo) { return PJPortada.temaCaratula(cat, tipo); }
function generarCaratula(a) { return window.PJPortada ? PJPortada.generarCaratula(a) : Promise.resolve(''); }
function generarCaratulasEn(cont) {
  if (!cont) return;
  cont.querySelectorAll('.card-cover[data-gen="1"]').forEach((el) => {
    const card = el.closest('.card');
    const tit = (card?.querySelector('h3')?.textContent || '').trim();
    const cat = el.dataset.cat || '';
    const tipo = el.dataset.tipo || '';
    generarCaratula({ cat, tit, tipo }).then((url) => {
      if (url) { el.style.backgroundImage = `url('${url}')`; el.style.backgroundSize = 'contain'; el.style.backgroundRepeat = 'no-repeat'; el.style.backgroundPosition = 'center'; }
    });
  });
}

function obtenerMapaVisitasLocal() {
  try {
    const valor = localStorage.getItem('pj-visitas-actividad');
    if (!valor) return {};
    const parsed = JSON.parse(valor);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

async function sincronizarVisitaActividadServidor(id) {
  if (!id) return;
  const payload = { id, ts: Date.now(), origen: 'web' };
  const endpoints = [
    `${API_BASE}/visitas/actividad`,
    `${API_BASE}/estadisticas/visita`,
    `${API_BASE}/actividad/visita`,
    `${API_BASE}/visitas`
  ];
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload)
      });
      if (res.ok) return;
      if (res.status === 404 || res.status === 405) continue;
      return;
    } catch (e) {
      // El endpoint puede no existir en esta web estática. Se conserva la visita local.
    }
  }
}

function visitasLocalActividad(id) {
  if (!id) return 0;
  const mapa = obtenerMapaVisitasLocal();
  const valor = Number(mapa[id] || 0);
  return Number.isFinite(valor) ? valor : 0;
}

function registrarVisitaActividad(id) {
  if (!id) return;
  try {
    const mapa = obtenerMapaVisitasLocal();
    const anterior = Number(mapa[id] || 0);
    mapa[id] = anterior + 1;
    localStorage.setItem('pj-visitas-actividad', JSON.stringify(mapa));

    const act = TODAS.find(x => x.id === id);
    if (act) {
      const base = Number(act.visitas ?? act.visitas_count ?? act.views ?? act.estadisticas?.visitas ?? act.estadisticas?.visitas_totales ?? act.estadisticas?.veces_realizada ?? 0) || 0;
      const total = base + 1;
      act.visitas = total;
      if (act.estadisticas) act.estadisticas.visitas = total;
      else act.estadisticas = { visitas: total };
    }

    sincronizarVisitaActividadServidor(id);
  } catch (e) {
    // El navegador puede bloquear localStorage; la actividad sigue abriéndose.
  }
}

function cardActividad(a) {
  a = pjAplicarTraduccionActividad(a);
  const bloqueada = esBloqueada(a);
  const tieneUnidades = obtenerUnidadesActividad(a).length > 0;
  const color = categoriaColor(a.categoria);
  const enCurso = window.PJPartidas ? PJPartidas.estaEnCurso(a.id) : false;
  const completada = window.PJPartidas ? PJPartidas.estaCompletada(a.id) : false;
  const visitasBase = Number(a.visitas ?? a.visitas_count ?? a.views ?? a.estadisticas?.visitas ?? a.estadisticas?.visitas_totales ?? a.estadisticas?.veces_realizada ?? 0) || 0;
  const visitas = visitasBase + visitasLocalActividad(a.id);
  // Solo mostramos "Hecha"; el botón "Continuar" ya indica una partida en curso.
  const badgeProg = completada
    ? '<span class="badge-tag badge-free badge-prog"><span class="material-symbols-rounded b-ico">task_alt</span>Hecha</span>'
    : '';
  return `
    <div class="card" data-color="${color}" data-actividad-id="${escapeHtml(a.id)}" onclick="verInfo('${a.id}')" role="button" tabindex="0" aria-label="Ver detalles de ${escapeHtml(a.titulo)}">
      ${coverHTML(a, badgeProg)}
      <h3>${escapeHtml(a.titulo)}</h3>
      <div class="card-foot">
        <span class="chip" data-color="${color}">${escapeHtml(a.categoria)}</span>
        <span class="card-visits" title="Número de visitas"><span class="material-symbols-rounded" aria-hidden="true">visibility</span>${visitas.toLocaleString('es-ES')}</span>
        ${!bloqueada ? `<button type="button" class="cover-play${tieneUnidades ? ' cover-units' : ''}" onclick="event.stopPropagation();${tieneUnidades ? `verInfo('${a.id}')` : `abrirActividad('${a.id}', false)`}" title="${tieneUnidades ? pjTextoUnidades('chooser') : (enCurso ? 'Continuar' : 'Jugar')}"><span class="material-symbols-rounded">${tieneUnidades ? 'view_timeline' : 'play_arrow'}</span> ${tieneUnidades ? pjTextoUnidades('card', { n: obtenerUnidadesActividad(a).length }) : (enCurso ? 'Continuar' : 'Jugar')}</button>` : ''}
      </div>
    </div>`;
}

function cambiarPestanaDetalle(tab, nombre) {
  const root = document.getElementById('detail-page');
  if (!root) return;
  root.querySelectorAll('[data-detail-panel]').forEach(panel => {
    panel.classList.toggle('is-active', panel.dataset.detailPanel === nombre);
  });
  root.querySelectorAll('.detail-tabs [role="tab"]').forEach(item => {
    const active = item === tab;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  if (window.pjSonido) pjSonido.clic();
}

function pjProgresoUnidades(a, unidades) {
  const hechas = unidades.filter((_, i) => window.PJPartidas && window.PJPartidas.estaCompletada(`${a.id}::unidad::${i}`)).length;
  return `<div class="pjd-progreso" role="img" aria-label="${hechas} / ${unidades.length}">${unidades.map((_, i) => `<i class="${i < hechas ? 'si' : ''}"></i>`).join('')}<b>${hechas} / ${unidades.length}</b></div>`;
}
function pjTextoUnidades(key, values = {}) {
  const idiomaRaw = typeof pjNormalizarIdioma === 'function' ? pjNormalizarIdioma(pjIdiomaActivo()) : 'es';
  const idioma = idiomaRaw === 'val' ? 'ca' : idiomaRaw;
  const textos = {
    es: {
      countOne: '{n} unidad', countMany: '{n} unidades', title: 'Elige una unidad para empezar',
      lead: 'Cada unidad es una parte diferente de la aventura. ¡Escoge la que quieras jugar!',
      unit: 'Unidad {n}', completed: ' · Completada', playUnit: 'Jugar unidad {n}: {title}',
      lockedUnit: 'Unidad {n} bloqueada. Completa la unidad anterior', start: 'Empezar',
      replay: 'Volver a jugar', locked: '🔒 Completa la anterior', chooser: 'Escoger unidad',
      card: 'Escoger · {n}', tab: 'Unidades', hint: 'Escoge una unidad para empezar'
    },
    ca: {
      countOne: '{n} unitat', countMany: '{n} unitats', title: 'Tria una unitat per començar',
      lead: 'Cada unitat és una part diferent de l’aventura. Tria la que vulguis jugar!',
      unit: 'Unitat {n}', completed: ' · Completada', playUnit: 'Jugar la unitat {n}: {title}',
      lockedUnit: 'Unitat {n} bloquejada. Completa la unitat anterior', start: 'Començar',
      replay: 'Tornar a jugar', locked: '🔒 Completa l’anterior', chooser: 'Tria una unitat',
      card: 'Triar · {n}', tab: 'Unitats', hint: 'Tria una unitat per començar'
    },
    en: {
      countOne: '{n} unit', countMany: '{n} units', title: 'Choose a unit to get started',
      lead: 'Each unit is a different part of the adventure. Pick one to play!',
      unit: 'Unit {n}', completed: ' · Completed', playUnit: 'Play unit {n}: {title}',
      lockedUnit: 'Unit {n} locked. Complete the previous unit', start: 'Start',
      replay: 'Play again', locked: '🔒 Complete the previous unit', chooser: 'Choose a unit',
      card: 'Choose · {n}', tab: 'Units', hint: 'Choose a unit to get started'
    },
    eu: {
      countOne: '{n} unitate', countMany: '{n} unitate', title: 'Aukeratu unitate bat hasteko',
      lead: 'Unitate bakoitza abenturaren zati desberdin bat da. Aukeratu jolasteko!',
      unit: '{n}. unitatea', completed: ' · Osatuta', playUnit: 'Jolastu {n}. unitatean: {title}',
      lockedUnit: '{n}. unitatea blokeatuta. Osatu aurreko unitatea', start: 'Hasi',
      replay: 'Berriro jolastu', locked: '🔒 Osatu aurrekoa', chooser: 'Aukeratu unitatea',
      card: 'Aukeratu · {n}', tab: 'Unitateak', hint: 'Aukeratu unitate bat hasteko'
    }
  };
  let text = (textos[idioma] || textos.es)[key] || textos.es[key] || key;
  Object.entries(values).forEach(([name, value]) => { text = text.replaceAll(`{${name}}`, String(value)); });
  return text;
}

function pjRelacionadas(a) {
  const otras = TODAS.filter((x) => String(x.id) !== String(a.id) && x.categoria === a.categoria).slice(0, 6);
  if (!otras.length) return '';
  return `<section class="pjd-mas"><h2>${escapeHtml(traducirFicha('Más actividades como esta'))}</h2><div>${otras.slice(0, 4).map((x) => `<button type="button" onclick="pjVerOtra('${x.id}')"><i class="pjd-img" data-portada="${x.id}" aria-hidden="true"></i><b>${escapeHtml(x.titulo)}</b><small>${escapeHtml((x.edad_recomendada || '6-12') + ' ' + traducirFicha('años'))}</small></button>`).join('')}</div></section>`;
}
function pjVerOtra(id) {
  if (window.parent !== window) window.parent.postMessage({ pjVer: id }, location.origin);
  else verInfo(id);
}

// Página de DETALLE de la actividad (a pantalla completa, no popup)
function verInfo(id) {
  if (window.PJContenido && PJContenido.eliminada(id)) { const pg = document.getElementById('detail-page'); if (pg) { PJContenido.mostrar(pg); document.body.classList.add('mostrando-detalle'); } else PJContenido.mostrar(); return; }
  const a = pjAplicarTraduccionActividad(TODAS.find(x => x.id === id));
  if (!a) return;
  if (window.pjSonido) pjSonido.abrir();
  const bloqueada = esBloqueada(a);
  const color = categoriaColor(a.categoria);
  const unidades = obtenerUnidadesActividad(a);
  const nBloques = unidades.length
    ? unidades.length
    : ((a.contenido && a.contenido.bloques) ? a.contenido.bloques.length : (a.num_fases || 0));
  const nPreg = a.num_preguntas || 0;
  const colaborador = a.nombre_entidad || a.nombre_autor || a.colaborador_nombre || a.colaborador || a.autor_nombre || a.autor || a.creador_nombre || a.creador || a.entidad_nombre || a.entidad || 'Equipo Placeta Junior';
  const fechaRaw = a.created_at || a.createdAt || a.fecha_publicacion || a.fechaPublicacion || a.publicado_at || '';
  const fecha = fechaRaw ? new Date(fechaRaw).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const dIco = (n) => (window.PJIco && PJIco.tiene(n) ? PJIco.svg(n) : '');
  const DIF = { facil: 'Fácil', fácil: 'Fácil', media: 'Media', dificil: 'Difícil', difícil: 'Difícil' };
  const unidadesHtml = unidades.length ? `<div class="detail-panel detail-panel-slides is-active" data-detail-panel="slides" id="detalle-unidades"><div class="detail-card detail-unidades"><div class="detail-units-heading"><span class="detail-units-count">${pjTextoUnidades(unidades.length === 1 ? 'countOne' : 'countMany', { n: unidades.length })}</span><h2>${pjTextoUnidades('title')}</h2><p class="detail-units-lead">${pjTextoUnidades('lead')}</p>${pjProgresoUnidades(a, unidades)}</div><div class="detail-units-list">${unidades.map((n, i) => {
    const recompensa = Number(n.recompensa || 0);
    const desc = typeof n.descripcion === 'string' ? n.descripcion : '';
    const disponible = i === 0 || (window.PJPartidas && window.PJPartidas.estaCompletada(`${a.id}::unidad::${i - 1}`));
    const completada = window.PJPartidas && window.PJPartidas.estaCompletada(`${a.id}::unidad::${i}`);
    const tituloUnidad = n.titulo || 'Siguiente unidad';
    const accionUnidad = completada ? pjTextoUnidades('replay') : (recompensa ? `+${recompensa} Pz · ${pjTextoUnidades('start')}` : pjTextoUnidades('start'));
    return `<button class="detail-unit${disponible ? '' : ' is-locked'}${completada ? ' is-complete' : ''}" type="button" ${disponible ? `onclick="abrirUnidad('${a.id}',${i})"` : 'disabled'} aria-label="${disponible ? escapeHtml(pjTextoUnidades('playUnit', { n: i + 1, title: tituloUnidad })) : escapeHtml(pjTextoUnidades('lockedUnit', { n: i + 1 }))}"><span class="detail-unit-number">${i + 1}</span><span class="detail-unit-copy"><strong>${pjTextoUnidades('unit', { n: i + 1 })}${completada ? pjTextoUnidades('completed') : ''}</strong><span>${escapeHtml(tituloUnidad)}</span>${desc ? `<small>${escapeHtml(desc)}</small>` : ''}</span><b>${disponible ? accionUnidad : pjTextoUnidades('locked')}</b></button>`;
  }).join('')}</div></div></div>` : '';
  const L = (t) => escapeHtml(traducirFicha(t));
  pjIdiomaFicha = ['ca', 'eu', 'en'].includes(idiomaWebFicha()) ? idiomaWebFicha() : 'es';
  const minutos = Number(a.tiempo_estimado || 0);
  const dato = (ico, lbl, val) => `<li>${dIco(ico)}<span><small>${L(lbl)}</small><b>${escapeHtml(String(val))}</b></span></li>`;
  const jugarBtn = bloqueada
    ? `<span class="pjd-bloq">${dIco('candado')} ${L('Actividad premium')}</span>`
    : unidades.length
      ? `<button class="pjd-jugar detail-units-cta" type="button" onclick="document.getElementById('detalle-unidades-tab')?.click();document.getElementById('detalle-unidades')?.scrollIntoView({behavior:'smooth'})">${dIco('capas')} ${pjTextoUnidades('chooser')}</button>`
      : `<button class="pjd-jugar" type="button" onclick="abrirActividad('${a.id}', false)">${dIco('jugar')} ${L('Jugar ahora')}</button>`;
  const page = document.getElementById('detail-page');
  page.classList.add('pjd');
  page.style.setProperty('--pjd-c', { blue: '#2E6BE6', red: '#E03131', green: '#1E9E4A', orange: '#E8590C', purple: '#6D28D9', yellow: '#B38F00' }[color] || '#6D28D9');
  page.innerHTML = `
    <a class="pjd-volver" href="javascript:cerrarDetalle()">${dIco('atras')} ${L('Volver a Actividades')}</a>
    <section class="pjd-hero">
      <div class="pjd-portada"><div class="detail-cover" id="detail-cover"></div></div>
      <div class="pjd-cab">
        <span class="pjd-cat">${escapeHtml(a.categoria || '')}</span>
        <h1>${escapeHtml(a.titulo)}</h1>
        ${a.descripcion ? `<p class="pjd-desc">${escapeHtml(a.descripcion)}</p>` : ''}
        <ul class="pjd-datos">
          ${dato('nino', 'Edad', (a.edad_recomendada || '6-12') + ' ' + traducirFicha('años'))}
          ${dato('progreso', 'Dificultad', traducirFicha(DIF[String(a.dificultad || 'media').toLowerCase()] || 'Media'))}
          ${dato('bandera', unidades.length ? 'Unidades' : 'Retos', unidades.length || nBloques || 1)}
          ${minutos ? dato('reloj', 'Duración', minutos + ' min') : ''}
        </ul>
        <div class="pjd-acciones">${jugarBtn}
          ${a.cuadernillo || a.sin_pdf ? '' : `<button class="pjd-ficha" type="button" onclick="mostrarSelectorPdf('${a.id}')">${dIco('imprimir')} ${L('Ficha para imprimir')}</button>`}</div>
        <p class="pjd-autor">${dIco('persona')} ${L('Creado por')} <b>${escapeHtml(colaborador)}</b>${fecha ? ` · ${escapeHtml(fecha)}` : ''}${a.recompensa ? ` · <span class="pjd-pz">${dIco('trofeo')} +${a.recompensa} Pz</span>` : ''}</p>
      </div>
    </section>
    ${unidades.length ? `<nav class="detail-tabs pjd-oculto" role="tablist"><button id="detalle-unidades-tab" class="is-active" type="button" role="tab" aria-selected="true" onclick="cambiarPestanaDetalle(this, 'slides')">${pjTextoUnidades('tab')}</button></nav>${unidadesHtml}` : ''}
    ${pjRelacionadas(a)}
    ${a.sin_pdf ? '' : a.cuadernillo && window.PJBiblioteca ? PJBiblioteca.promo(a.cuadernillo) : `    <section class="pjd-profes">
      <div class="pjd-mini" aria-hidden="true"><i class="c"></i><i class="a"></i><i class="l"></i><i class="l"></i><i class="b"></i><i class="l"></i><i class="q"></i></div>
      <div>
        <span class="pjd-cat suave">${dIco('escuela')} ${L('Para el profesorado')}</span>
        <h2>${L('Llévala al aula en papel')}</h2>
        <ul class="pjd-lista">
          <li>${dIco('tic')} ${L('Ficha A4 con el diseño de Placeta Junior y en el idioma de la web')}</li>
          <li>${dIco('tic')} ${L('Código QR para jugar la misma actividad en la web')}</li>
          <li>${dIco('tic')} ${L('A color o en blanco y negro para ahorrar tinta')}</li>
          ${unidades.length > 1 ? `<li>${dIco('tic')} ${L('Incluye todas las unidades.')}</li>` : ''}
        </ul>
        <button class="pjd-ficha grande" type="button" onclick="mostrarSelectorPdf('${a.id}')">${dIco('descargar')} ${L(unidades.length > 1 ? 'Descargar todas las unidades (PDF)' : 'Descargar ficha (PDF)')}</button>
      </div>
    </section>
    `}
  `;
  document.body.classList.add('mostrando-detalle');
  document.title = `${a.titulo} | Placeta Junior`;
  try { if (!location.search.includes('id=')) history.pushState(null, '', '/?id=' + encodeURIComponent(a.id)); } catch (e) { /* sin historial */ }
  window.scrollTo(0, 0);
  const coverEl = document.getElementById('detail-cover');
  if (window.PJPortada) PJPortada.de(a).then(url => { if (url) coverEl.style.backgroundImage = `url('${String(url).replace(/'/g, '%27')}')`; });
  if (window.PJPortada) page.querySelectorAll('[data-portada]').forEach((el) => {
    const otra = TODAS.find((x) => String(x.id) === el.dataset.portada);
    if (otra) PJPortada.de(otra).then((url) => { if (url) el.style.backgroundImage = `url('${String(url).replace(/'/g, '%27')}')`; });
  });
}
function cerrarDetalle() {
  document.body.classList.remove('mostrando-detalle');
  document.title = 'Actividades | Placeta Junior';
  try { if (location.search.includes('id=')) history.replaceState(null, '', '/'); } catch (e) { /* sin historial */ }
  window.scrollTo(0, 0);
}

// Genera el worksheet imprimible de una actividad code_blocks.
// Muestra cada ejercicio con su cuadrícula, una GUÍA de los bloques
// disponibles y el PROGRAMA COMPLETO (la solución), no casillas en blanco.
function generarPdfCode(a) {
  const contenido = a.contenido || {};
  const ejercicios = (window.PJCode && PJCode.obtenerEjercicios)
    ? PJCode.obtenerEjercicios(contenido)
    : [{
        titulo: contenido.titulo || 'Ejercicio 1',
        explicacion: contenido.explicacion || '',
        objetivo_texto: contenido.objetivo_texto || 'Lleva a Candela hasta la estrella.',
        escenario: contenido.escenario || { tipo: 'cuadricula', ancho: 6, alto: 6 },
        inicio: contenido.inicio || { x: 0, y: 0, direccion: 'derecha' },
        objetivo: contenido.objetivo || {},
        bloques_permitidos: contenido.bloques_permitidos || null,
        pistas: contenido.pistas || []
      }];

  // Guía de cada bloque (icono + nombre + qué hace)
  const guiaBloque = {
    avanzar:    { nombre: 'AVANZAR',    ico: '➡️', desc: 'Avanza 1 casilla' },
    retroceder: { nombre: 'RETROCEDER', ico: '⬅️', desc: 'Retrocede 1 casilla' },
    girar:      { nombre: 'GIRAR',      ico: '🔄', desc: 'Gira a la derecha o a la izquierda' },
    girar_180:  { nombre: 'GIRAR 180°', ico: '↩️', desc: 'Da media vuelta' },
    saltar:     { nombre: 'SALTAR',     ico: '⤴️', desc: 'Salta 2 casillas' },
    repetir:    { nombre: 'REPETIR',    ico: '🔁', desc: 'Repite los pasos N veces' },
    si:         { nombre: 'SI',         ico: '❓', desc: 'Si se cumple la condición…' },
    repetir_hasta: { nombre: 'REPETIR HASTA LA META', ico: '🔁⭐', desc: 'Repite hasta llegar a la estrella' },
    sonido:     { nombre: 'SONIDO',     ico: '🔊', desc: 'Hace un sonido' }
  };

  // Dibuja la cuadrícula del ejercicio como tabla HTML para imprimir
  function cuadricula(ej) {
    const esc = ej.escenario || {};
    const ancho = esc.ancho || 6, alto = esc.alto || 6;
    const obj = ej.objetivo || {};
    const ini = ej.inicio || {};
    const obst = new Set((esc.obstaculos || []).map(o => o.x + ',' + o.y));
    const mon = new Set((esc.monedas || []).map(m => m.x + ',' + m.y));
    const cellMm = Math.max(6, Math.min(10, Math.floor(82 / ancho)));
    const fs = Math.max(8, cellMm - 3);
    let html = '<table class="ws-code-grid" style="border-collapse:collapse;margin:8px auto;">';
    for (let r = 0; r < alto; r++) {
      html += '<tr>';
      for (let c = 0; c < ancho; c++) {
        let txt = '';
        if (obst.has(c + ',' + r)) txt = '🚧';
        else if (mon.has(c + ',' + r)) txt = '🪙';
        if (obj.posicion && obj.posicion.x === c && obj.posicion.y === r) txt = '⭐';
        if (ini.x === c && ini.y === r) txt = window.PJCandela ? PJCandela.retrato('ws-candela') : '👧';
        html += '<td style="width:' + cellMm + 'mm;height:' + cellMm + 'mm;text-align:center;vertical-align:middle;border:1px solid #8a91a0;font-size:' + fs + 'px;">' + txt + '</td>';
      }
      html += '</tr>';
    }
    html += '</table>';
    return html;
  }

  let cuerpo = '<div class="ws-sec ws-code"><h4>💻 Placeta Junior Code — Retos</h4>';
  cuerpo += '<div class="ws-code-web"><b>¿Quieres probarlo en la web?</b><ol><li>Abre junior.laplaceta.org y entra en Placeta Junior Code.</li><li>Abre esta actividad y elige el reto.</li><li>Añade los bloques con un toque o arrastrándolos a tu programa.</li><li>Pulsa <b>Ejecutar</b>, revisa el resultado y vuelve a intentarlo.</li></ol><span>También puedes resolver los retos de esta ficha con lápiz y papel.</span></div>';
  ejercicios.forEach((ej, i) => {
    const permitidos = (ej.bloques_permitidos && ej.bloques_permitidos.length) ? ej.bloques_permitidos : ['avanzar', 'girar'];
    cuerpo += '<div class="ws-code-ej">';
    cuerpo += '<h5>Ejercicio ' + (i + 1) + ' — ' + esc(ej.titulo || '') + '</h5>';
    if (ej.explicacion) cuerpo += '<p class="ws-hint">' + esc(ej.explicacion) + '</p>';
    cuerpo += '<p class="ws-hint"><b>Objetivo:</b> ' + esc(ej.objetivo_texto || '') + '</p>';
    // GUÍA DE BLOQUES del ejercicio (al inicio)
    cuerpo += '<div class="ws-guia-bloques"><b>Guía de bloques:</b>';
    permitidos.forEach(p => {
      const g = guiaBloque[p];
      if (g) cuerpo += '<span class="ws-bloque">' + g.ico + ' ' + esc(g.nombre) + ' · ' + esc(g.desc) + '</span>';
    });
    cuerpo += '</div>';
    cuerpo += cuadricula(ej);
    cuerpo += '<p class="ws-code-paper-task"><b>En papel:</b> dibuja el recorrido en la cuadrícula y escribe los bloques en orden.</p>';
    const espacios = Math.min(12, Math.max(6, Number(ej.objetivo?.max_pasos) || 8));
    const lineasPrograma = Array.from({ length: Math.ceil(espacios / 2) }, (_, row) => {
      const first = row * 2 + 1, second = first + 1;
      return `<div>${first}. ____________________ &nbsp; ${second <= espacios ? `${second}. ____________________` : ''}</div>`;
    }).join('');
    cuerpo += `<div class="ws-code-answer"><b>Mi programa</b>${lineasPrograma}</div>`;
    cuerpo += '</div>';
  });
  cuerpo += '</div>';
  return cuerpo;
}

// ── Fichas imprimibles de Primaria (motores en js/actividades/) ──
// Cualquier otro tipo: sus preguntas, palabras o elementos salen como apartados para responder a lápiz
function fichaGenericaPdf(b, textoPdf) {
  const datos = Object.assign({}, b, b.datos || {});
  const frase = (x) => {
    if (typeof x === 'string' || typeof x === 'number') return String(x);
    if (!x || typeof x !== 'object') return '';
    return String(x.pregunta || x.enunciado || x.afirmacion || x.texto || x.frase || x.palabra || x.nombre || x.pista || x.izq || x.definicion || '');
  };
  const listas = ['preguntas', 'ejercicios', 'problemas', 'afirmaciones', 'frases', 'palabras', 'items', 'elementos', 'pares', 'objetivos', 'categorias'];
  let n = 0, html = '';
  listas.forEach((clave) => {
    if (!Array.isArray(datos[clave])) return;
    datos[clave].slice(0, 40).forEach((x) => {
      const t = frase(x); if (!t) return;
      const opciones = x && Array.isArray(x.opciones) ? '<div class="ws-opts">' + x.opciones.map((o) => '<span class="ws-opt">○ ' + esc(textoPdf(frase(o))) + '</span>').join('') + '</div>' : '';
      html += '<div class="ws-line"><span class="ws-n">' + (++n) + '.</span> ' + esc(textoPdf(t)) + ' <span class="ws-hueco"></span>' + opciones + '</div>';
    });
  });
  return html;
}

const PRIM_PDF_TIPOS = new Set(['maquina_reglas', 'ciclo_agua', 'planetas', 'dictado', 'mensaje_secreto', 'calendario', 'cartas_mates', 'silabas_conectar', 'musica', 'colorimetria', 'pintura', 'reloj', 'recta_numerica', 'grafico', 'balanza', 'ahorcado', 'anagrama', 'patrones', 'simetria', 'silabas', 'vf_rapido', 'ruleta_preguntas', 'geometria', 'dinero', 'vertical', 'abaco', 'calculo_mental', 'horas', 'dados', 'tesoro', 'simetria_dibujo', 'patron_visual', 'batalla', 'tangram']);
/* TANGRAM_FIGURAS */const TANGRAM_FIGURAS = [{"w":450,"h":200,"p":[[[100,100],[200,100],[150,150]],[[250,150],[200,100],[150,150]],[[50,150],[100,100],[150,150],[100,200]],[[350,150],[200,200],[150,150]],[[0,100],[100,0],[200,100]],[[350,50],[250,150],[200,100]],[[250,150],[450,150],[350,50]]]},{"w":300,"h":250,"p":[[[250,0],[50,0],[150,100]],[[50,0],[150,100],[50,200]],[[200,250],[100,150],[150,100]],[[200,50],[200,150],[150,100]],[[200,150],[250,100],[200,50]],[[50,0],[0,150],[50,200]],[[250,200],[300,150],[250,100],[200,150]]]},{"w":300,"h":350,"p":[[[0,350],[200,350],[100,250]],[[0,350],[100,250],[50,200]],[[50,200],[100,250],[150,200]],[[250,300],[200,350],[150,300],[200,250]],[[50,200],[150,200],[100,150]],[[100,250],[200,150],[300,250]],[[150,0],[100,150],[150,200]]]},{"w":300,"h":300,"p":[[[200,100],[100,200],[200,300]],[[150,150],[200,100],[150,50]],[[300,0],[200,100],[150,50]],[[300,200],[300,0],[200,100]],[[150,50],[150,150],[100,100]],[[0,300],[150,250],[200,300]],[[100,100],[50,50],[100,0],[150,50]]]},{"w":250,"h":300,"p":[[[100,100],[150,150],[100,200]],[[250,50],[150,150],[100,100]],[[100,100],[100,200],[50,150]],[[200,200],[150,250],[100,200],[150,150]],[[0,200],[100,100],[0,0]],[[200,300],[0,300],[100,200]],[[200,0],[50,50],[0,0]]]},{"w":450,"h":250,"p":[[[200,250],[0,250],[100,150]],[[300,150],[200,250],[100,150]],[[300,150],[200,150],[250,100]],[[100,150],[150,100],[200,150]],[[450,100],[300,150],[250,100]],[[50,100],[100,150],[50,200],[0,150]],[[100,150],[0,50],[50,0]]]},{"w":200,"h":450,"p":[[[150,200],[100,150],[50,200],[100,250]],[[150,0],[100,150],[150,200]],[[200,350],[100,250],[150,200]],[[0,350],[100,250],[0,150]],[[150,200],[150,100],[200,150]],[[50,200],[0,150],[50,100]],[[100,250],[100,450],[0,350]]]},{"w":400,"h":200,"p":[[[150,100],[250,100],[200,150]],[[400,150],[250,100],[200,150]],[[400,150],[300,50],[250,100]],[[350,0],[250,100],[150,0]],[[50,200],[250,200],[150,100]],[[150,100],[100,150],[50,100]],[[0,150],[50,200],[100,150],[50,100]]]},{"w":400,"h":250,"p":[[[250,0],[50,0],[150,100]],[[150,100],[50,0],[0,50]],[[250,100],[150,100],[200,50]],[[150,100],[200,150],[250,100]],[[400,150],[250,100],[200,150]],[[100,150],[150,100],[200,150],[150,200]],[[200,150],[300,250],[400,150]]]},{"w":300,"h":350,"p":[[[200,100],[200,200],[150,150]],[[150,50],[100,100],[150,150],[200,100]],[[200,200],[150,150],[100,200]],[[100,200],[200,300],[300,200]],[[0,100],[100,200],[150,150]],[[200,0],[0,0],[100,100]],[[50,350],[100,200],[50,150]]]},{"w":350,"h":300,"p":[[[100,200],[150,250],[200,200],[150,150]],[[150,250],[250,150],[350,250]],[[0,300],[100,200],[150,250]],[[200,200],[200,0],[100,100]],[[50,50],[100,200],[50,250]],[[250,150],[300,200],[350,150]],[[200,100],[200,200],[250,150]]]},{"w":300,"h":350,"p":[[[0,150],[50,200],[0,250]],[[150,100],[50,200],[0,150]],[[250,200],[150,100],[50,200]],[[250,0],[200,150],[250,200]],[[250,200],[50,200],[150,300]],[[150,300],[200,350],[250,300],[200,250]],[[300,350],[200,350],[250,300]]]},{"w":300,"h":350,"p":[[[150,200],[200,150],[150,100],[100,150]],[[100,250],[150,200],[100,150]],[[200,250],[100,250],[150,200]],[[100,250],[200,350],[300,250]],[[250,0],[150,100],[200,150]],[[100,150],[50,300],[100,350]],[[0,50],[200,50],[100,150]]]},{"w":250,"h":350,"p":[[[50,200],[50,0],[150,100]],[[200,250],[100,150],[150,100]],[[100,150],[0,250],[100,350]],[[150,100],[100,50],[150,0],[200,50]],[[250,0],[200,50],[150,0]],[[200,250],[150,100],[200,50]],[[0,150],[0,250],[50,200]]]},{"w":550,"h":250,"p":[[[250,150],[200,100],[150,150],[200,200]],[[400,200],[200,200],[300,100]],[[150,50],[250,150],[300,100]],[[550,150],[400,200],[350,150]],[[150,150],[200,200],[150,250]],[[0,100],[100,0],[200,100]],[[150,250],[150,150],[100,200]]]},{"w":250,"h":300,"p":[[[150,0],[50,100],[150,200]],[[100,150],[50,200],[100,250],[150,200]],[[50,300],[100,250],[50,200]],[[250,300],[150,200],[100,250]],[[250,200],[150,200],[200,250]],[[150,200],[150,0],[250,100]],[[50,300],[0,150],[50,100]]]},{"w":450,"h":300,"p":[[[50,150],[100,200],[150,150]],[[150,250],[200,200],[150,150],[100,200]],[[0,200],[100,200],[50,150]],[[200,200],[100,100],[200,0]],[[300,300],[100,300],[200,200]],[[350,150],[250,250],[200,200]],[[450,250],[300,300],[250,250]]]},{"w":350,"h":250,"p":[[[250,200],[300,150],[350,200]],[[350,200],[350,0],[250,100]],[[350,0],[250,100],[200,50]],[[250,200],[250,100],[300,150]],[[250,100],[150,0],[50,100]],[[50,0],[0,50],[50,100],[100,50]],[[0,250],[50,100],[0,50]]]},{"w":300,"h":350,"p":[[[200,200],[150,150],[200,100]],[[150,50],[100,100],[150,150],[200,100]],[[150,50],[50,150],[0,100]],[[200,0],[300,100],[200,200]],[[150,150],[150,250],[200,200]],[[150,350],[150,150],[50,250]],[[0,300],[50,150],[0,100]]]},{"w":350,"h":250,"p":[[[150,100],[200,50],[150,0],[100,50]],[[200,150],[150,100],[200,50]],[[100,150],[100,50],[150,100]],[[150,0],[50,100],[0,50]],[[150,0],[250,100],[350,0]],[[250,200],[50,200],[150,100]],[[0,250],[50,100],[0,50]]]},{"w":400,"h":350,"p":[[[50,150],[50,350],[150,250]],[[100,200],[200,200],[150,250]],[[150,250],[250,150],[300,200]],[[100,100],[50,150],[100,200]],[[0,0],[100,100],[0,200]],[[150,250],[300,200],[350,250]],[[300,200],[350,150],[400,200],[350,250]]]},{"w":250,"h":300,"p":[[[200,200],[150,250],[100,200],[150,150]],[[150,250],[50,150],[0,200]],[[200,200],[100,100],[200,0]],[[250,250],[200,200],[150,250]],[[250,250],[150,250],[200,300]],[[250,50],[200,200],[250,250]],[[0,0],[200,0],[100,100]]]},{"w":400,"h":200,"p":[[[300,50],[250,0],[200,50],[250,100]],[[350,100],[250,100],[300,50]],[[100,150],[200,50],[300,150]],[[200,50],[0,50],[100,150]],[[250,100],[350,200],[400,150]],[[300,50],[350,100],[400,50]],[[0,50],[150,0],[200,50]]]},{"w":400,"h":250,"p":[[[200,150],[100,50],[0,150]],[[150,100],[200,150],[250,100]],[[200,150],[0,150],[100,250]],[[400,150],[250,100],[200,150]],[[50,0],[0,50],[50,100],[100,50]],[[250,200],[150,200],[200,150]],[[400,150],[300,50],[250,100]]]}];/* /TANGRAM_FIGURAS */
function fichaPrimariaPdf(b, h) {
  const wsImg = h.wsImg, textoPdf = h.textoPdf, d = Object.assign({}, b, b.datos || {}), A = (v) => Array.isArray(v) ? v : [], T = (t) => esc(textoPdf(t));
  const sec = (tit, cuerpo) => '<div class="ws-sec"><h4>' + T(tit) + '</h4>' + wsImg(b.imagen_url, b.fuente) + cuerpo + '</div>';
  const line = (n, html) => '<div class="ws-line"><span class="ws-n">' + n + '.</span> ' + html + '</div>';
  const reloj = (h, m, marcar) => {
    let t = ''; for (let k = 0; k < 60; k++) { const a = k * Math.PI / 30, r1 = k % 5 ? 44 : 41; t += '<line x1="' + (50 + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (50 - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (50 + 46 * Math.sin(a)).toFixed(1) + '" y2="' + (50 - 46 * Math.cos(a)).toFixed(1) + '" stroke="#111" stroke-width="' + (k % 5 ? .8 : 1.8) + '"/>'; }
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; t += '<text x="' + (50 + 33 * Math.sin(a)).toFixed(1) + '" y="' + (54 - 33 * Math.cos(a)).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700">' + i + '</text>'; }
    const hd = ((h % 12) * 30 + m * .5) * Math.PI / 180, md = m * 6 * Math.PI / 180;
    const ag = marcar ? '<line x1="50" y1="50" x2="' + (50 + 24 * Math.sin(hd)).toFixed(1) + '" y2="' + (50 - 24 * Math.cos(hd)).toFixed(1) + '" stroke="#000" stroke-width="3" stroke-linecap="round"/><line x1="50" y1="50" x2="' + (50 + 36 * Math.sin(md)).toFixed(1) + '" y2="' + (50 - 36 * Math.cos(md)).toFixed(1) + '" stroke="#000" stroke-width="1.8" stroke-linecap="round"/>' : '';
    return '<svg viewBox="0 0 100 100" width="110" height="110" style="vertical-align:middle"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#000" stroke-width="2"/>' + t + ag + '<circle cx="50" cy="50" r="2.5"/></svg>';
  };
  const hora24 = value => {
    const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(value || ''));
    return m ? { h: Number(m[1]), m: Number(m[2]), total: Number(m[1]) * 60 + Number(m[2]) } : null;
  };
  const relojPreferido = (h, m, formato, marcar) => (formato !== 'digital' ? reloj(h, m, marcar) : '') +
    (formato !== 'analogico' ? '<span style="display:inline-block;border:2px solid #000;border-radius:6px;padding:8px 14px;font:bold 20px monospace;letter-spacing:2px">' +
      (marcar ? String(h % 24).padStart(2, '0') + ':' + String(m).padStart(2, '0') : '__:__') + '</span>' : '');
  const monedaPdf = value => '<svg viewBox="0 0 ' + (value >= 500 ? '150 88' : '100 100') + '" width="' + (value >= 500 ? '88' : '58') + '" height="' + (value >= 500 ? '52' : '58') + '" role="img" aria-label="' + esc(textoPdf(value >= 100 ? (value / 100) + ' euros' : value + ' céntimos')) + '"><use href="/img/actividades/euros.svg#' + (value >= 500 ? 'bill' : 'coin') + '-' + value + '"></use></svg>';
  const formatoHora24 = total => String(Math.floor(total / 60) % 24).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
  const eurosPdf = cents => (Number(cents) / 100).toFixed(2).replace('.', ',') + ' €';
  if (b.tipo === 'reloj') {
    const ej = A(d.ejercicios).length ? A(d.ejercicios) : A(d.horas).map(h => ({ hora: h }));
    return sec('Las horas', ej.map((x, k) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(x.hora || '')) || [0, 3, 0], h = +m[1], mi = +m[2], leer = (x.modo || d.modo) === 'leer'; return line(k + 1, leer ? reloj(h, mi, true) + ' ' + T('Son las') + ' ______' : T('Dibuja las agujas para marcar las') + ' <strong>' + (h || 12) + ':' + String(mi).padStart(2, '0') + '</strong> ' + reloj(0, 0, false)); }).join(''));
  }
  if (b.tipo === 'horas') {
    const modo = d.modo || 'leer', formato = ['digital', 'ambos'].includes(d.reloj) ? d.reloj : 'analogico';
    const defaults = modo === 'sumar' ? [{ hora: '09:15', duracion: 45 }, { hora: '13:30', duracion: 90 }] :
      modo === 'duracion' ? [{ inicio: '08:30', fin: '10:00' }, { inicio: '14:15', fin: '16:45' }] :
        [{ hora: '08:30' }, { hora: '11:15' }, { hora: '14:00' }, { hora: '16:45' }];
    const ej = A(d.ejercicios).length ? A(d.ejercicios) : defaults;
    const body = ej.map((x, k) => {
      if (modo === 'duracion' && hora24(x.inicio) && hora24(x.fin)) return line(k + 1, T('Calcula cuánto tiempo pasa desde') + ' <strong>' + esc(x.inicio) + '</strong> ' + T('hasta') + ' <strong>' + esc(x.fin) + '</strong>: ______');
      if (modo === 'sumar' && hora24(x.hora) && Number(x.duracion) > 0) {
        const total = hora24(x.hora).total;
        return line(k + 1, T('Empieza a las') + ' <strong>' + esc(x.hora) + '</strong> ' + T('y dura') + ' <strong>' + esc(x.duracion) + ' ' + T('minutos') + '</strong>. ' + T('¿A qué hora termina?') + ' ______');
      }
      const time = hora24(x.hora || (k % 2 ? '09:15' : '16:30')) || { h: 9, m: 0 };
      const read = modo === 'leer';
      const visual = read ? relojPreferido(time.h, time.m, formato, true) : relojPreferido(0, 0, formato, false);
      const prompt = read ? T('¿Qué hora marca el reloj?') + ' ______' : T('Dibuja las agujas o escribe la hora') + ' <strong>' + esc(String(time.h).padStart(2, '0') + ':' + String(time.m).padStart(2, '0')) + '</strong>';
      return line(k + 1, visual + '<br>' + prompt);
    }).join('');
    return sec('Las horas', body);
  }
  if (b.tipo === 'geometria') {
    const shapes = [
      ['Triángulo', '<polygon points="50,8 94,88 6,88"/>'],
      ['Cuadrado', '<rect x="14" y="14" width="72" height="72"/>'],
      ['Rectángulo', '<rect x="5" y="24" width="90" height="52"/>'],
      ['Círculo', '<circle cx="50" cy="50" r="39"/>']
    ];
    const drawMeasure = (w, h) => {
      const unit = 120 / Math.max(w, h), width = w * unit, height = h * unit, x = 20, y = 16;
      let grid = '';
      for (let col = 1; col < w; col++) grid += '<line x1="' + (x + col * unit) + '" y1="' + y + '" x2="' + (x + col * unit) + '" y2="' + (y + height) + '" stroke="#999"/>';
      for (let row = 1; row < h; row++) grid += '<line x1="' + x + '" y1="' + (y + row * unit) + '" x2="' + (x + width) + '" y2="' + (y + row * unit) + '" stroke="#999"/>';
      return '<svg viewBox="0 0 180 170" width="150" height="140" style="vertical-align:middle"><rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" fill="#fff" stroke="#111" stroke-width="2"/>' + grid + '<text x="' + (x + width / 2) + '" y="' + (y + height + 18) + '" text-anchor="middle" font-size="12">' + w + ' cm</text><text x="' + (x + width + 8) + '" y="' + (y + height / 2) + '" font-size="12">' + h + ' cm</text></svg>';
    };
    if (d.modo === 'medir') {
      const defaults = [{ ancho: 5, alto: 3 }, { ancho: 4, alto: 2 }, { ancho: 6, alto: 3 }];
      const count = Math.min(12, Math.max(1, Number(d.cantidad) || 4));
      const measures = A(d.ejercicios).length ? A(d.ejercicios) : Array.from({ length: count }, (_, k) => defaults[k % defaults.length]);
      return sec('Medición de figuras', measures.map((x, k) => {
        const w = Math.max(2, Math.min(9, Number(x.ancho) || 4)), h = Math.max(2, Math.min(9, Number(x.alto) || 3));
        const measure = x.medida || (d.medida === 'mixto' ? (k % 2 ? 'perimetro' : 'area') : d.medida || 'area');
        return line(k + 1, drawMeasure(w, h) + ' ' + T(measure === 'perimetro' ? 'Calcula el perímetro' : 'Calcula el área') + ': __________ ' + (measure === 'perimetro' ? 'cm' : 'cm²'));
      }).join(''));
    }
    const figure = ([name, shape]) => '<span style="display:inline-grid;justify-items:center;min-width:88px"><svg viewBox="0 0 100 100" width="64" height="64"><g fill="#fff" stroke="#000" stroke-width="3">' + shape + '</g></svg><small>' + T(name) + ' □</small></span>';
    if (d.modo === 'clasificar') return sec('Clasifica las figuras', '<p>' + T('Marca todas las figuras que tienen cuatro lados.') + '</p><div style="display:flex;flex-wrap:wrap;gap:12px">' + shapes.map(figure).join('') + '</div>');
    return sec('Geometría', shapes.map(([name, shape], k) => line(k + 1, '<svg viewBox="0 0 100 100" width="72" height="72" style="vertical-align:middle"><g fill="#fff" stroke="#000" stroke-width="3">' + shape + '</g></svg> ' + (d.modo === 'lados' ? T('¿Cuántos lados tiene?') + ' _____' : T('Escribe el nombre de la figura') + ' __________'))).join(''));
  }
  if (b.tipo === 'dados') {
    const operation = ['suma', 'resta', 'multiplicacion'].includes(d.operacion) ? d.operacion : 'suma';
    const faces = operation === 'resta' ? [[6, 2], [5, 1], [4, 3]] : operation === 'multiplicacion' ? [[4, 3], [2, 6], [5, 2]] : [[3, 5], [2, 6], [4, 3]];
    const defaults = faces.map(caras => ({ caras, operacion: operation }));
    const count = Math.min(12, Math.max(1, Number(d.cantidad) || 5));
    const exercises = A(d.ejercicios).length ? A(d.ejercicios) : Array.from({ length: count }, (_, k) => defaults[k % defaults.length]);
    // Dado de verdad: puntos en su sitio y un poco de volumen
    const PUNTOS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
    const die = n => { const v = Math.min(6, Math.max(1, Number(n) || 1)); return '<svg viewBox="0 0 108 108" width="54" height="54" style="vertical-align:middle"><rect x="10" y="10" width="92" height="92" rx="18" fill="#000" opacity=".12"/><rect x="5" y="5" width="92" height="92" rx="18" fill="#fff" stroke="#111" stroke-width="3.5"/>' + PUNTOS[v].map(([x, y]) => '<circle cx="' + (x + 1) + '" cy="' + (y + 1) + '" r="8.5" fill="#111"/>').join('') + '</svg>'; };
    const signs = { suma: '+', resta: '−', multiplicacion: '×' };
    return sec('Retos con dados', exercises.map((x, k) => {
      const faces = A(x.caras).length ? A(x.caras) : [3, 5], op = signs[x.operacion || d.operacion] || '+';
      return line(k + 1, faces.map(die).join(' ' + op + ' ') + ' = __________');
    }).join(''));
  }
  if (b.tipo === 'vertical') {
    const operation = d.operacion === '-' ? '-' : '+';
    const defaults = operation === '-' ? [{ a: 70002, b: 39875, op: '-' }, { a: 5814, b: 2637, op: '-' }, { a: 90000, b: 45678, op: '-' }] :
      [{ a: 3876, b: 2459, op: '+' }, { a: 5687, b: 1278, op: '+' }, { a: 5814, b: 2637, op: '+' }];
    const count = Math.min(12, Math.max(1, Number(d.cantidad) || 4));
    const exercises = A(d.ejercicios).length ? A(d.ejercicios) : Array.from({ length: count }, (_, k) => defaults[k % defaults.length]);
    return sec('Sumas y restas en vertical', exercises.map((x, k) => {
      const op = x.op === '-' || x.op === '−' ? '−' : '+';
      return line(k + 1, '<div style="display:inline-grid;grid-template-columns:24px minmax(100px,160px);text-align:right;font:700 22px monospace"><span></span><span>' + esc(x.a) + '</span><span>' + op + '</span><span>' + esc(x.b) + '</span><span></span><span style="border-top:2px solid #000;height:38px"></span></div>');
    }).join(''));
  }
  if (b.tipo === 'dinero') {
    const examples = [[200, 100, 50, 20], [1000, 200, 50], [500, 200, 100, 20], [2000, 500, 100]];
    const count = Math.min(12, Math.max(1, Number(d.cantidad) || 4));
    return sec('Euros: monedas y billetes', Array.from({ length: count }, (_, k) => {
      const items = examples[k % examples.length];
      const visuals = (d.modo === 'pagar' ? [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000] : items).map(monedaPdf).join(' ');
      const targets = [735, 1250, 520, 960];
      const prompt = d.modo === 'pagar' ? T('Forma esta cantidad exacta:') + ' <strong>' + esc(eurosPdf(targets[k % targets.length])) + '</strong> ' + T('Dibuja o anota las monedas y billetes.') : d.modo === 'cambio' ? T('Calcula el cambio de') + ' ' + esc(eurosPdf(2000 + k * 500)) + ' ' + T('si cuesta') + ' ' + esc(eurosPdf(1250 + k * 250)) + ': __________ €' : T('¿Cuánto dinero hay?') + ' __________ €';
      return line(k + 1, visuals + '<br>' + prompt);
    }).join(''));
  }
  if (b.tipo === 'recta_numerica') {
    const mn = Number(d.min ?? 0), mx = Number(d.max ?? 10), st = Number(d.paso || 1), n = Math.max(1, Math.round((mx - mn) / st));
    let svg = '<svg viewBox="0 0 420 56" width="100%" style="max-width:520px"><line x1="14" y1="20" x2="404" y2="20" stroke="#000" stroke-width="3" stroke-linecap="round"/><path d="M396 12l12 8-12 8" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    for (let i = 0; i <= n; i++) { const x = 20 + 370 * i / n, grande = i === 0 || i === n || i % Math.ceil(n / 10) === 0; svg += '<line x1="' + x + '" y1="' + (grande ? 10 : 14) + '" x2="' + x + '" y2="' + (grande ? 30 : 26) + '" stroke="#000" stroke-width="' + (grande ? 2.5 : 1.5) + '" stroke-linecap="round"/>' + (grande ? '<text x="' + x + '" y="48" text-anchor="middle" font-size="14" font-weight="700">' + (mn + i * st) + '</text>' : ''); }
    return sec('La recta numérica', '<div>' + svg + '</svg></div>' + A(d.valores).map((v, k) => line(k + 1, T('Marca con una cruz el número') + ' <strong>' + esc(v) + '</strong>')).join(''));
  }
  if (b.tipo === 'grafico') {
    const dt = A(d.datos), mx = Math.max(1, ...dt.map(x => Number(x.valor) || 0));
    const bars = dt.map(x => '<div class="ws-line">' + esc(textoPdf(x.etiqueta)) + ': <span style="display:inline-block;height:12px;width:' + Math.round(180 * (Number(x.valor) || 0) / mx) + 'px;background:#888;vertical-align:middle"></span> <strong>' + esc(x.valor) + '</strong></div>').join('');
    const qs = A(d.preguntas).length ? A(d.preguntas) : [{ pregunta: '¿Cuál tiene el valor más alto?' }, { pregunta: '¿Cuál tiene el valor más bajo?' }];
    return sec(d.titulo_grafico || 'Lee el gráfico', bars + qs.map((q, k) => line(k + 1, T(q.pregunta) + (A(q.opciones).length ? ' ' + A(q.opciones).map((o, j) => '(' + 'abcdefgh'[j] + ') ' + esc(o)).join('  ') : ' ______'))).join(''));
  }
  if (b.tipo === 'balanza') {
    return sec('La balanza', A(d.ejercicios).map((x, k) => line(k + 1, esc(A(x.izq).join(' + ')) + ' = ' + esc(A(x.der).concat(['____']).join(' + ')) + '  <span class="ws-hint">(' + T('pesas') + ': ' + esc(A(x.pesas).join(', ')) + ')</span>')).join(''));
  }
  if (b.tipo === 'ahorcado') {
    return sec('Adivina la palabra', A(d.palabras).map((x, k) => { const w = String(typeof x === 'string' ? x : x.palabra || ''); return line(k + 1, [...w].map(() => '<span style="display:inline-block;width:22px;border-bottom:2px solid #000;margin-right:5px">&nbsp;</span>').join('') + (x.pista ? ' <span class="ws-hint">' + T(x.pista) + '</span>' : '')); }).join(''));
  }
  if (b.tipo === 'anagrama') {
    return sec('Ordena las letras', A(d.palabras).map((x, k) => { const w = String(typeof x === 'string' ? x : x.palabra || '').toUpperCase(), l = [...w].sort(() => Math.random() - .5); return line(k + 1, '<strong style="letter-spacing:4px">' + esc(l.join(' ')) + '</strong> → ' + '________' + (x.pista ? ' <span class="ws-hint">' + T(x.pista) + '</span>' : '')); }).join(''));
  }
  if (b.tipo === 'patrones') {
    return sec('Continúa la serie', A(d.secuencias).map((x, k) => line(k + 1, A(x.serie).map(v => (v === '?' || v === '_') ? '<strong>____</strong>' : esc(v)).join(' , ') + '  <span class="ws-hint">(' + A(x.opciones).map(esc).join(' · ') + ')</span>')).join(''));
  }
  if (b.tipo === 'simetria') {
    return sec('Completa el reflejo', (A(d.ejercicios).length ? A(d.ejercicios) : [{ ancho: 3, alto: 4, celdas: [[0, 0], [1, 1], [2, 2], [2, 3], [0, 3]] }]).map((x) => { const w = Math.max(2, Math.min(6, +x.ancho || 3)), h = Math.max(2, Math.min(9, +x.alto || 4)), fx = new Set(A(x.celdas).map(c => c[0] + ',' + c[1])); let t = '<table style="border-collapse:collapse;margin:6px 0">'; for (let y = 0; y < h; y++) { t += '<tr>'; for (let c = 0; c < w * 2; c++) t += '<td style="width:22px;height:22px;border:1px solid #888;' + (c < w && fx.has(c + ',' + y) ? 'background:#000;' : '') + (c === w ? 'border-left:3px dashed #000;' : '') + '"></td>'; t += '</tr>'; } return '<div>' + t + '</table></div>'; }).join('') + '<p class="ws-hint">' + T('Pinta el lado derecho como si hubiera un espejo en la línea discontinua.') + '</p>');
  }
  if (b.tipo === 'silabas') {
    return sec('Separa en sílabas', A(d.palabras).map((x, k) => line(k + 1, '<strong>' + esc(String(x.palabra || A(x.silabas).join(''))) + '</strong> → ______ - ______ - ______')).join(''));
  }
  if (b.tipo === 'vf_rapido') {
    return sec('Verdadero o falso', A(d.afirmaciones).map((x, k) => line(k + 1, T(x.texto) + '  &nbsp; V &#9633; &nbsp; F &#9633;')).join(''));
  }
  if (b.tipo === 'abaco') {
    const cols = Math.max(2, Math.min(4, Number(d.columnas) || 3)), mode = d.modo || 'poner';
    const values = [243, 516, 382, 704].map(n => String(n).padStart(cols, '0').slice(-cols));
    // Ábaco dibujado: marco de madera, varillas y cuentas con volumen
    const rods = value => {
      const n = value.length, W = 40 + n * 46;
      let g = '<svg viewBox="0 0 ' + W + ' 190" width="' + Math.round(W * .8) + '" height="152" style="vertical-align:middle;margin:6px">';
      g += '<rect x="6" y="6" width="' + (W - 12) + '" height="14" rx="5" fill="#fff" stroke="#111" stroke-width="3"/><rect x="6" y="150" width="' + (W - 12) + '" height="16" rx="5" fill="#fff" stroke="#111" stroke-width="3"/>';
      [...value].forEach((digit, idx) => {
        const x = 40 + idx * 46, cuentas = mode === 'leer' ? Number(digit) : 0;
        g += '<line x1="' + x + '" y1="20" x2="' + x + '" y2="150" stroke="#111" stroke-width="3"/>';
        for (let j = 0; j < cuentas; j++) g += '<ellipse cx="' + x + '" cy="' + (140 - j * 12) + '" rx="16" ry="6" fill="#fff" stroke="#111" stroke-width="2.5"/>';
        g += '<text x="' + x + '" y="184" text-anchor="middle" font-size="15" font-weight="700">' + ['U', 'D', 'C', 'UM'][n - 1 - idx] + '</text>';
      });
      return g + '</svg>';
    };
    return sec('El ábaco', values.map((value, k) => line(k + 1, (mode === 'poner' ? '<strong>' + value + '</strong> ' + T('Representa el número en el ábaco') : rods(value) + ' ' + T('¿Qué número marca el ábaco?') + ' ______') + (mode === 'poner' ? rods(value) : ''))).join(''));
  }
  if (b.tipo === 'calculo_mental') {
    const exercises = A(d.ejercicios).length ? A(d.ejercicios) : [{ enunciado: '348 + 276' }, { enunciado: '900 − 458' }, { enunciado: '24 × 6' }, { enunciado: 'La mitad de 86' }];
    return sec('Cálculo mental', exercises.map((x, k) => line(k + 1, esc(x.enunciado || 'Calcula') + ' = __________')).join(''));
  }
  if (b.tipo === 'tesoro') {
    const W = 6, H = 5;
    // Mapa de pergamino con salida (bandera), cofre, palmera, rosa de los vientos y coordenadas
    const c = 44, ox = 40, oy = 30;
    let m = '<svg viewBox="0 0 ' + (ox + W * c + 90) + ' ' + (oy + H * c + 20) + '" width="100%" style="max-width:420px;display:block;margin:8px auto">';
    m += '<path d="M' + (ox - 16) + ' ' + (oy - 14) + 'h' + (W * c + 32) + 'q8 ' + (H * c / 2) + ' 0 ' + (H * c + 28) + 'h-' + (W * c + 32) + 'q-8-' + (H * c / 2) + ' 0-' + (H * c + 28) + 'z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/>';
    for (let y = 0; y <= H; y++) m += '<line x1="' + ox + '" y1="' + (oy + y * c) + '" x2="' + (ox + W * c) + '" y2="' + (oy + y * c) + '" stroke="#777" stroke-width="1.2" stroke-dasharray="4 3"/>';
    for (let x = 0; x <= W; x++) m += '<line x1="' + (ox + x * c) + '" y1="' + oy + '" x2="' + (ox + x * c) + '" y2="' + (oy + H * c) + '" stroke="#777" stroke-width="1.2" stroke-dasharray="4 3"/>';
    m += '<g transform="translate(' + (ox + 12) + ' ' + (oy + 6) + ')" fill="none" stroke="#111" stroke-width="2.5" stroke-linecap="round"><path d="M4 32V2"/><path d="M4 3h18l-5 6 5 6H4" fill="#111"/></g>';
    m += '<g transform="translate(' + (ox + 3 * c + 8) + ' ' + (oy + 2 * c + 12) + ')" stroke="#111" stroke-width="2.5" fill="#fff" stroke-linejoin="round"><path d="M2 12h26v16H2z"/><path d="M2 12q13-14 26 0"/><path d="M13 16h4v6h-4z" fill="#111"/></g>';
    m += '<g transform="translate(' + (ox + 5 * c + 10) + ' ' + (oy + 4 * c + 4) + ')" fill="none" stroke="#111" stroke-width="2.5" stroke-linecap="round"><path d="M12 36q2-16-2-26"/><path d="M10 10q-10-4-14 4M10 10q2-10 12-8M10 10q10 0 12 8M10 10q-8 4-8 12"/></g>';
    const rx = ox + W * c + 48, ry = oy + 40;
    m += '<g stroke="#111" stroke-width="2" fill="#fff"><circle cx="' + rx + '" cy="' + ry + '" r="26"/><path d="M' + rx + ' ' + (ry - 24) + 'l6 18-6 6-6-6z" fill="#111"/><path d="M' + rx + ' ' + (ry + 24) + 'l6-18-6-6-6 6z"/></g><g font-size="12" font-weight="700" text-anchor="middle"><text x="' + rx + '" y="' + (ry - 30) + '">N</text><text x="' + rx + '" y="' + (ry + 40) + '">S</text><text x="' + (rx + 34) + '" y="' + (ry + 4) + '">E</text><text x="' + (rx - 34) + '" y="' + (ry + 4) + '">O</text></g>';
    return sec('Mapa del tesoro', line(1, T('Dibuja el recorrido desde la bandera siguiendo las instrucciones:') + ' ' + T('Avanza 3 casillas hacia el este y 2 hacia el sur. ¿Llegas al cofre?')) + m + '</svg>' + line(2, T('Escribe las instrucciones para ir del cofre a la palmera:') + ' ______________________________'));
    return sec('Mapa del tesoro', line(1, T('Dibuja el recorrido desde la salida siguiendo las instrucciones:') + ' ' + T('Avanza 3 casillas hacia el este y 2 hacia el sur.') + task) + line(2, T('Escribe las instrucciones de otro recorrido:') + ' ______________________________'));
  }
  if (b.tipo === 'simetria_dibujo' || b.tipo === 'simetria') {
    const width = 4, height = 5, filled = new Set(['0,0', '1,0', '1,1', '2,1', '0,3', '2,3', '1,4']);
    const grid = '<table style="border-collapse:collapse;margin:8px auto">' + Array.from({ length: height }, (_, y) => '<tr>' + Array.from({ length: width * 2 }, (_, x) => {
      const src = x < width, on = src && filled.has(x + ',' + y);
      return '<td style="width:25px;height:25px;border:1px solid #888;' + (on ? 'background:#555;' : '') + (x === width ? 'border-left:3px dashed #000;' : '') + '"></td>';
    }).join('') + '</tr>').join('') + '</table>';
    return sec('Completa la simetría', grid + '<p class="ws-hint">' + T('Completa la mitad vacía como si hubiera un espejo en la línea discontinua.') + '</p>');
  }
  if (b.tipo === 'patron_visual') {
    const sequence = d.modo === 'num' ? ['3', '6', '9', '____', '15'] : ['●', '◆', '●', '◆', '____'];
    return sec('Patrones visuales', line(1, sequence.join(' &nbsp; ') + '<br>' + T('Dibuja o escribe qué elemento continúa el patrón.')));
  }
  // Generador estable por ficha: la misma actividad imprime siempre la misma ficha
  let semilla = String(b.titulo || b.tipo || '').split('').reduce((x, ch) => (x * 31 + ch.charCodeAt(0)) >>> 0, 7) || 7;
  const azar = (min, max) => { semilla = (semilla * 1103515245 + 12345) >>> 0; return min + ((semilla >>> 16) % (max - min + 1)); };
  const nivelPdf = Math.min(3, Math.max(1, Number(d.nivel) || 1)), cantPdf = Math.min(6, Math.max(1, Number(d.cantidad) || 3));
  const solucionesPdf = (lista) => '<p class="ws-hint" style="margin-top:14px;font-size:11px;border-top:1px dashed #999;padding-top:6px">' + T('Soluciones (para el profesorado):') + ' ' + lista.map(esc).join(' · ') + '</p>';
  if (b.tipo === 'maquina_reglas') {
    const sol = [], maquinas = Array.from({ length: Math.min(4, cantPdf) }, (_, k) => {
      const r = nivelPdf === 1 ? { m: 1, b: azar(2, 9) } : nivelPdf === 2 ? (azar(0, 1) ? { m: azar(2, 5), b: 0 } : { m: 1, b: azar(5, 15) }) : { m: azar(2, 4), b: azar(1, 3) };
      const f = (x) => r.m * x + r.b, dadas = [1, 2, 4], pedidas = [5, 10];
      sol.push((k + 1) + ') ' + (r.m !== 1 ? '×' + r.m + ' ' : '') + (r.b ? '+' + r.b : '') + ' → ' + pedidas.map(f).join(', '));
      const fila = (x, y) => '<tr><td style="border:1px solid #333;padding:6px 18px;text-align:center;font-weight:700">' + x + '</td><td style="border:1px solid #333;padding:6px 18px;text-align:center;font-weight:700;min-width:60px">' + y + '</td></tr>';
      return '<div style="display:flex;gap:18px;align-items:center;margin:10px 0;break-inside:avoid"><svg viewBox="0 0 150 110" width="150" height="110" aria-hidden="true">' +
        '<path d="M58 8h34l-8 16H66z" fill="#fff" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/><rect x="34" y="24" width="82" height="66" rx="12" fill="#fff" stroke="#111" stroke-width="3"/>' +
        '<rect x="46" y="34" width="58" height="26" rx="6" fill="#111"/><text x="75" y="54" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">?</text>' +
        '<g fill="#fff" stroke="#111" stroke-width="2.2"><circle cx="56" cy="74" r="8"/><circle cx="56" cy="74" r="2.5" fill="#111"/><circle cx="94" cy="74" r="8"/><circle cx="94" cy="74" r="2.5" fill="#111"/>' +
        '<path d="M56 64v-3M56 84v3M46 74h-3M66 74h3M94 64v-3M94 84v3M84 74h-3M104 74h3"/></g><rect x="30" y="90" width="90" height="10" rx="4" fill="#111"/>' +
        '<path d="M4 58h30M116 58h30" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M26 52l8 6-8 6M138 52l8 6-8 6" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<table style="border-collapse:collapse"><tr><th style="border:1px solid #333;padding:4px 10px">' + T('Entra') + '</th><th style="border:1px solid #333;padding:4px 10px">' + T('Sale') + '</th></tr>' + dadas.map((x) => fila(x, f(x))).join('') + pedidas.map((x) => fila(x, '')).join('') + '</table>' +
        '<div style="flex:1">' + line(k + 1, T('La regla de esta máquina es:') + ' ____________________') + '</div></div>';
    });
    return sec('La máquina de reglas', '<p>' + T('Cada máquina hace siempre lo mismo con los números que entran. Mira lo que sale, descubre la regla y completa la tabla.') + '</p>' + maquinas.join('') + solucionesPdf(sol));
  }
  if (b.tipo === 'ciclo_agua') {
    const esc2 = '<svg viewBox="0 0 440 220" width="440" style="display:block;margin:6px auto;max-width:100%"><g fill="none" stroke="#111" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="436" height="216" rx="20"/><circle cx="58" cy="46" r="24"/><path d="M58 10v-6M94 46h6M84 20l5-5M32 20l-5-5"/><path d="M2 178q40-14 80 0t80 0 80 0"/><path d="M230 218 330 70 438 218"/><path d="M268 218q30-30 40-70"/><path d="M282 72a18 18 0 0 1 20-28 26 26 0 0 1 48 6 16 16 0 0 1 4 30H286a12 12 0 0 1-4-8z"/><path d="M108 168C100 130 110 100 118 80M140 50c30-14 50-14 74-6M330 96l-8 30M346 96l-8 30M360 150c-30 20-60 26-110 30" stroke-dasharray="6 5"/></g>' +
      [[96, 128, 1], [170, 30, 2], [362, 118, 3], [300, 196, 4]].map(([x, y, n]) => '<g><circle cx="' + x + '" cy="' + y + '" r="13" fill="#fff" stroke="#111" stroke-width="2.5"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="14" font-weight="700">' + n + '</text></g>').join('') + '</svg>';
    const et = ['Evaporación', 'Condensación', 'Precipitación', 'Acumulación'];
    return sec('El ciclo del agua', esc2 + '<p>' + T('Escribe en cada número la etapa del ciclo del agua y colorea el dibujo.') + '</p>' +
      [1, 2, 3, 4].map((n) => line(n, '____________________')).join('') + '<p class="ws-hint">' + et.map(T).join(' · ') + '</p>' +
      line(5, T('Explica con tus palabras qué hace el sol en el ciclo del agua.') + ' ______________________________') + solucionesPdf(et.map((x, i) => (i + 1) + ': ' + T(x))));
  }
  if (b.tipo === 'planetas') {
    const P = [['Mercurio', 8], ['Venus', 11], ['Tierra', 12], ['Marte', 10], ['Júpiter', 26], ['Saturno', 22], ['Urano', 16], ['Neptuno', 15]];
    let x = 60, g = '<path d="M0 10a60 60 0 0 1 0 120" fill="none" stroke="#111" stroke-width="2.5"/>';
    P.forEach(([n, r], k) => { x += r + 10; g += '<circle cx="' + x + '" cy="70" r="' + r + '" fill="#fff" stroke="#111" stroke-width="2.5"/>' + (k === 5 ? '<ellipse cx="' + x + '" cy="70" rx="' + r * 1.7 + '" ry="' + r * .45 + '" fill="none" stroke="#111" stroke-width="2"/>' : '') + '<text x="' + x + '" y="' + (70 + r + 18) + '" text-anchor="middle" font-size="13" font-weight="700">' + (k + 1) + '</text>'; x += r; });
    return sec('Los planetas', '<svg viewBox="0 0 ' + (x + 20) + ' 130" width="100%" style="display:block;margin:6px auto;max-width:560px">' + g + '</svg><p>' + T('Escribe el nombre de cada planeta debajo de su número y coloréalos.') + '</p>' +
      P.map((p, k) => line(k + 1, '____________________')).join('') +
      line(9, T('¿Cuál es el planeta más grande?') + ' __________') + line(10, T('¿Cuál es el planeta rojo?') + ' __________') +
      solucionesPdf(P.map((p, k) => (k + 1) + ': ' + T(p[0])).concat([T('Júpiter'), T('Marte')])));
  }
  if (b.tipo === 'dictado') {
    const fr = (Array.isArray(d.frases) && d.frases.filter(Boolean).length ? d.frases.filter(Boolean) : ['El gato duerme encima de la mesa.', 'Mañana iremos al parque con mis amigos.', 'La luna brilla mucho esta noche.', 'Los pájaros cantan en la ventana.']).slice(0, Math.max(3, cantPdf));
    return sec('Dictado', '<p>' + T('Una persona adulta lee cada frase en voz alta. Escúchala y escríbela en las líneas.') + '</p>' +
      fr.map((f, k) => line(k + 1, '<span style="display:block;border-bottom:2px solid #333;height:34px"></span><span style="display:block;border-bottom:2px solid #333;height:34px"></span>')).join('') +
      solucionesPdf(fr.map((f, k) => (k + 1) + ': ' + T(f))));
  }
  if (b.tipo === 'mensaje_secreto') {
    const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', correr = (t, k) => t.split('').map((ch) => { const i = ABC.indexOf(ch); return i < 0 ? ch : ABC[(i + k + 26) % 26]; }).join('');
    const PAL = { es: ['CASA', 'GATO', 'LUNA', 'PLAYA', 'ARBOL', 'ROBOT', 'CIELO', 'TESORO', 'AMIGOS', 'ESCUELA'], ca: ['CASA', 'GAT', 'LLUNA', 'PLATJA', 'ARBRE', 'ROBOT', 'CEL', 'TRESOR', 'AMICS', 'ESCOLA'], eu: ['ETXEA', 'KATUA', 'ILARGIA', 'ZUHAITZA', 'ROBOTA', 'ZERUA', 'ALTXORRA', 'LAGUNAK', 'ESKOLA', 'PLANETA'], en: ['HOUSE', 'CAT', 'MOON', 'BEACH', 'TREE', 'ROBOT', 'SKY', 'TREASURE', 'FRIENDS', 'SCHOOL'] };
    const lg = (() => { try { const l = (window.PJIdioma && PJIdioma.actual) || JSON.parse(localStorage.getItem('junior_acc_web') || '{}').idioma || 'es'; return PAL[l === 'val' ? 'ca' : l] ? (l === 'val' ? 'ca' : l) : 'es'; } catch (e) { return 'es'; } })();
    const anillo = (r, fs) => ABC.split('').map((ch, i) => { const a = i / 26 * Math.PI * 2 - Math.PI / 2; return '<text x="' + (110 + r * Math.cos(a)).toFixed(1) + '" y="' + (114 + r * Math.sin(a)).toFixed(1) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700">' + ch + '</text>'; }).join('');
    const rueda = '<svg viewBox="0 0 220 220" width="210" height="210"><circle cx="110" cy="110" r="106" fill="none" stroke="#000" stroke-width="2"/><circle cx="110" cy="110" r="84" fill="none" stroke="#000" stroke-width="2" stroke-dasharray="5 4"/><circle cx="110" cy="110" r="58" fill="none" stroke="#000" stroke-width="1.5"/><circle cx="110" cy="110" r="3"/>' + anillo(95, 13) + anillo(71, 12) + '</svg>';
    let items0 = null;
    const sol = [], items = Array.from({ length: Math.min(6, cantPdf + 2) }, (_, k) => {
      const ini = items0 = (typeof items0 === 'number' ? items0 : azar(0, PAL[lg].length - 1)), p = PAL[lg][(ini + k * 3) % PAL[lg].length], desp = nivelPdf === 1 ? 3 : nivelPdf === 2 ? azar(2, 6) : azar(3, 12);
      sol.push(p + (nivelPdf > 1 ? ' (' + desp + ')' : ''));
      return line(k + 1, '<b style="font-size:20px;letter-spacing:4px">' + esc(correr(p, desp)) + '</b> → ' + '<span style="display:inline-block;border-bottom:2px solid #000;min-width:' + (p.length * 22) + 'px">&nbsp;</span>');
    });
    return sec('Mensaje secreto', '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><div>' + rueda + '<p class="ws-hint">' + T('Recorta el círculo de dentro por la línea de puntos, ponlo encima con un encuadernador y gíralo.') + '</p></div><div style="flex:1;min-width:220px"><p>' +
      T(nivelPdf === 1 ? 'Cada letra se ha corrido 3 posiciones hacia delante. Descifra las palabras.' : 'Cada palabra tiene su propio giro. Prueba con la rueda hasta que se lea bien.') + '</p>' + items.join('') +
      line(items.length + 1, T('Ahora cifra tú tu nombre para un compañero:') + ' ____________________') + '</div></div>' + solucionesPdf(sol));
  }
  if (b.tipo === 'calendario') {
    const hoy = new Date(), a = hoy.getFullYear(), m = hoy.getMonth(), prim = (new Date(a, m, 1).getDay() + 6) % 7, dm = new Date(a, m + 1, 0).getDate();
    const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    let filas = '<tr>' + ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => '<th style="padding:6px">' + x + '</th>').join('') + '</tr><tr>' + '<td></td>'.repeat(prim);
    for (let d = 1, c = prim; d <= dm; d++, c++) { if (c && c % 7 === 0) filas += '</tr><tr>'; filas += '<td style="border:1px solid #999;width:44px;height:36px;text-align:center;font-weight:700">' + d + '</td>'; }
    return sec('El calendario', '<p style="text-align:center;font-size:18px;font-weight:700;text-transform:capitalize">' + meses[m] + ' ' + a + '</p><table style="margin:auto;border-collapse:collapse">' + filas + '</tr></table>' +
      line(1, T('Rodea el día de hoy. ¿Qué día será dentro de 3 días? __________')) + line(2, T('¿Qué día de la semana es el día 15? __________')) + line(3, T('Escribe la fecha de hoy en corto (dd/mm/aaaa): __________')));
  }
  if (b.tipo === 'cartas_mates') {
    const ops = ['3 + 5', '10 - 2', '4 + 4', '2 × 4', '9 - 3', '6 + 2', '16 ÷ 2', '1 + 6'];
    return sec('Cartas de mates', '<p>' + T('Rodea todas las cartas que dan 8.') + '</p><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">' + ops.map(o => '<svg viewBox="0 0 84 116" width="84" height="116"><rect x="6" y="6" width="76" height="108" rx="10" fill="#000" opacity=".1"/><rect x="2" y="2" width="76" height="108" rx="10" fill="#fff" stroke="#111" stroke-width="2.5"/><rect x="9" y="9" width="62" height="94" rx="6" fill="none" stroke="#111" stroke-width="1" stroke-dasharray="3 3"/><path d="M15 16l4 6-4 6-4-6zM65 84l4 6-4 6-4-6z" fill="#111"/><text x="40" y="62" text-anchor="middle" font-size="19" font-weight="700">' + esc(o) + '</text></svg>').join('') + '</div>');
  }
  if (b.tipo === 'silabas_conectar') {
    const ps = (Array.isArray(d.palabras) && d.palabras.length ? d.palabras : ['ca-sa', 'me-sa', 'pe-lo-ta', 'lu-na']).slice(0, 6).map(p => String(p).split('-'));
    const izq = ps.map(p => p[0]), der = ps.map(p => p.slice(1).join('')).sort();
    return sec('Conecta las sílabas', '<p>' + T('Une con una línea cada principio con su final.') + '</p><table style="margin:auto;font-size:20px;font-weight:700">' + izq.map((x, i) => '<tr><td style="padding:8px 50px 8px 0">' + esc(x) + ' ●</td><td style="padding:8px 0 8px 50px">● ' + esc(der[i]) + '</td></tr>').join('') + '</table>');
  }
  if (b.tipo === 'musica') {
    return sec('Laboratorio musical', '<p>' + T('Escribe el nombre de cada nota y colorea las teclas: Do rojo, Re naranja, Mi amarillo, Fa verde, Sol turquesa, La azul, Si morado.') + '</p>' + (() => {
      // Teclado de piano de verdad (blancas y negras) y una casilla de ritmo
      let p = '<svg viewBox="0 0 412 190" width="100%" style="max-width:440px;display:block;margin:6px auto"><rect x="2" y="2" width="408" height="16" rx="6" fill="#111"/>';
      for (let i = 0; i < 8; i++) p += '<rect x="' + (6 + i * 50) + '" y="18" width="50" height="150" rx="6" fill="#fff" stroke="#111" stroke-width="2.5"/><line x1="' + (14 + i * 50) + '" y1="152" x2="' + (48 + i * 50) + '" y2="152" stroke="#111" stroke-width="1.5"/>';
      [0, 1, 3, 4, 5].forEach((i) => { p += '<rect x="' + (42 + i * 50) + '" y="18" width="28" height="92" rx="4" fill="#111"/>'; });
      return p + '</svg>';
    })() + '<p>' + T('Inventa un ritmo: dibuja un círculo relleno para cada golpe y uno vacío para cada silencio.') + '</p><svg viewBox="0 0 412 56" width="100%" style="max-width:440px;display:block;margin:auto">' + Array.from({ length: 8 }, (_, i) => '<rect x="' + (6 + i * 50) + '" y="4" width="44" height="44" rx="10" fill="#fff" stroke="#111" stroke-width="2.5"/>').join('') + '</svg>');
  }
  if (b.tipo === 'colorimetria' || b.tipo === 'pintura') {
    const rueda = '<svg viewBox="0 0 200 200" width="210"><circle cx="100" cy="100" r="96" fill="#fff" stroke="#111" stroke-width="3"/><g fill="none" stroke="#111" stroke-width="2">' + Array.from({ length: 12 }, (_, k) => { const a0 = (k * 30 - 90) * Math.PI / 180, a1 = ((k + 1) * 30 - 90) * Math.PI / 180, p = (a, r) => (100 + r * Math.cos(a)).toFixed(1) + ' ' + (100 + r * Math.sin(a)).toFixed(1); return '<path d="M' + p(a0, 40) + 'L' + p(a0, 90) + 'A90 90 0 0 1 ' + p(a1, 90) + 'L' + p(a1, 40) + 'A40 40 0 0 0 ' + p(a0, 40) + 'Z"/>'; }).join('') + '</g></svg>';
    // Botes de pintura y camiseta para colorear
    const bote = (txt) => '<svg viewBox="0 0 70 80" width="58" height="66" style="vertical-align:middle"><path d="M10 22h50v46a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z" fill="#fff" stroke="#111" stroke-width="2.5"/><ellipse cx="35" cy="22" rx="25" ry="7" fill="#fff" stroke="#111" stroke-width="2.5"/><path d="M18 22q4 14 0 22M48 22q-3 10 1 16" fill="none" stroke="#111" stroke-width="2"/><text x="35" y="60" text-anchor="middle" font-size="11" font-weight="700">' + esc(txt) + '</text></svg>';
    const mezcla = (a, c) => '<div class="ws-line" style="display:flex;align-items:center;gap:8px">' + bote(T(a)) + '<b style="font-size:22px">+</b>' + bote(T(c)) + '<b style="font-size:22px">=</b>' + bote('') + ' <span>__________</span></div>';
    const camiseta = '<svg viewBox="0 0 220 170" width="200" height="155"><path d="M70 10q40 22 80 0l58 30-22 36-24-12v96H58V64L34 76 12 40z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M90 10q20 18 40 0" fill="none" stroke="#111" stroke-width="2.5"/><path d="M58 112h104" stroke="#111" stroke-width="2" stroke-dasharray="6 5"/></svg>';
    if (b.tipo === 'pintura') return sec('Laboratorio de pintura', mezcla('rojo', 'amarillo') + mezcla('amarillo', 'azul') + mezcla('rojo', 'azul') + '<div style="text-align:center">' + rueda + '</div>' + line(1, T('Colorea la rueda: primarios, secundarios y mezclas.')));
    if (false) return sec('Laboratorio de pintura', '<div style="text-align:center">' + rueda + '</div>' + line(1, T('Rojo + amarillo = __________')) + line(2, T('Amarillo + azul = __________')) + line(3, T('Rojo + azul = __________')) + line(4, T('Colorea la rueda: primarios, secundarios y mezclas.')));
    return sec('Viste con colores', '<div style="display:flex;justify-content:center;align-items:center;gap:24px;flex-wrap:wrap">' + rueda + camiseta + '</div>' + line(1, T('Colorea la rueda de colores.')) + line(2, T('Pinta la camiseta con dos colores complementarios (opuestos en la rueda): uno arriba y otro abajo.')) + line(3, T('Escribe tres colores cálidos y tres fríos.')));
  }
  if (b.tipo === 'batalla') {
    const exercises = [[25, 17, '+'], [63, 28, '-'], [8, 7, '×'], [72, 9, '÷']];
    // Tablero de hundir la flota con olas, coordenadas y la flota para dibujar
    let grid = '<svg viewBox="0 0 300 250" width="100%" style="max-width:340px;display:block;margin:10px auto">';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) grid += '<rect x="' + (40 + x * 46) + '" y="' + (20 + y * 42) + '" width="46" height="42" fill="#fff" stroke="#111" stroke-width="1.8"/><path d="M' + (48 + x * 46) + ' ' + (48 + y * 42) + 'q5-5 10 0t10 0t10 0" fill="none" stroke="#999" stroke-width="1.5"/>';
    for (let i = 0; i < 5; i++) grid += '<text x="' + (63 + i * 46) + '" y="14" text-anchor="middle" font-size="14" font-weight="700">' + (i + 1) + '</text><text x="24" y="' + (46 + i * 42) + '" text-anchor="middle" font-size="14" font-weight="700">' + 'ABCDE'[i] + '</text>';
    grid += '</svg>';
    const barco = (n) => '<svg viewBox="0 0 ' + (n * 30 + 20) + ' 34" width="' + (n * 24 + 16) + '" height="28" style="vertical-align:middle;margin:0 8px"><path d="M4 12h' + (n * 30 + 12) + 'l-8 18H12z" fill="#fff" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/><path d="M' + (n * 15 + 10) + ' 12V2l10 6z" fill="#111"/></svg>';
    return sec('Batalla matemática', exercises.map(([a, c, op], k) => line(k + 1, a + ' ' + op + ' ' + c + ' = __________')).join('') + grid + '<p class="ws-hint" style="text-align:center">' + T('Tu flota:') + barco(3) + barco(2) + barco(2) + '</p><p class="ws-hint">' + T('Dibuja tu flota en el tablero sin que te vean. Resuelve cada operación y dispara a la casilla que te diga el docente.') + '</p>');
  }
  if (b.tipo === 'tangram') {
    // Cada actividad saca figuras distintas (según su semilla) y el ejercicio sigue el modo elegido: completar, contar o reconocer piezas.
    const PIEZAS = [[[0, 0], [200, 0], [100, 100]], [[0, 0], [100, 100], [0, 200]], [[100, 100], [150, 50], [200, 100], [150, 150]], [[200, 0], [150, 50], [200, 100]], [[200, 100], [200, 200], [150, 150]], [[0, 200], [100, 100], [150, 150]], [[0, 200], [150, 150], [200, 200]]];
    const ARE = (p) => Math.abs(p.reduce((t, q, i) => { const r = p[(i + 1) % p.length]; return t + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
    const TIPO = (p) => p.length === 4 ? 'cuadrado' : ARE(p) > 7500 ? 'grande' : ARE(p) > 3500 ? 'mediano' : 'pequeño';
    const NOMBRE = { grande: 'triángulo grande', mediano: 'triángulo mediano', pequeño: 'triángulo pequeño', cuadrado: 'cuadrado' };
    let sem = 0; for (const ch of String(h.semilla || '') + '|' + (b.titulo || '') + '|' + (b.estilo || '') + '|' + (b.modo || '')) sem = (sem * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => { sem = (Math.imul(sem, 1664525) + 1013904223) >>> 0; return sem / 4294967296; };
    const barajar = (l) => l.map(x => [rnd(), x]).sort((m, n) => m[0] - n[0]).map(x => x[1]);
    const figuras = typeof TANGRAM_FIGURAS !== 'undefined' ? TANGRAM_FIGURAS : [];
    const figs = barajar(figuras.length ? figuras : [{ w: 200, h: 200, p: PIEZAS }]);
    const poli = (pts, estilo) => '<polygon points="' + pts.map(q => q.join(',')).join(' ') + '" ' + estilo + ' stroke-linejoin="round"/>';
    const svgFig = (f, ancho, pieza) => '<svg viewBox="-8 -8 ' + (f.w + 16) + ' ' + (f.h + 16) + '" width="' + ancho + '" height="' + Math.round(ancho * (f.h + 16) / (f.w + 16)) + '" style="vertical-align:middle;margin:6px">' + f.p.map((q, i) => poli(q, pieza === i ? 'fill="#bbb" stroke="#111" stroke-width="3"' : 'fill="#fff" stroke="#111" stroke-width="2.4"')).join('') + '</svg>';
    const silueta = (f, ancho) => '<svg viewBox="-8 -8 ' + (f.w + 16) + ' ' + (f.h + 16) + '" width="' + ancho + '" height="' + Math.round(ancho * (f.h + 16) / (f.w + 16)) + '" style="display:block;margin:8px auto">' + f.p.map(q => poli(q, 'fill="#111" stroke="#111" stroke-width="1.2"')).join('') + '</svg>';
    const modo = ['completar', 'contar', 'identificar'].includes(d.modo) ? d.modo : ['completar', 'contar', 'identificar'][Math.floor(rnd() * 3)];
    const piezasCorte = '<svg viewBox="-6 -6 212 212" width="200" height="200" style="vertical-align:middle;margin:6px"><g fill="#fff" stroke="#111" stroke-width="2.4" stroke-linejoin="round" stroke-dasharray="7 4">' + PIEZAS.map(q => poli(q, '')).join('') + '</g></svg>';
    const reto = silueta(figs[0], 210);
    let ej = '';
    if (modo === 'completar') {
      ej = [1, 2, 3].map(k => { const f = figs[k % figs.length], falta = Math.floor(rnd() * f.p.length);
        const dibujo = '<svg viewBox="-8 -8 ' + (f.w + 16) + ' ' + (f.h + 16) + '" width="170" height="' + Math.round(170 * (f.h + 16) / (f.w + 16)) + '" style="vertical-align:middle;margin:6px">' + f.p.map((q, i) => poli(q, i === falta ? 'fill="#fff" stroke="#111" stroke-width="2.4" stroke-dasharray="6 4"' : 'fill="#ccc" stroke="#111" stroke-width="2.4"')).join('') + '</svg>';
        return line(k, T('Falta una pieza. ¿Qué pieza es?') + ' ' + dibujo + ' <span class="ws-blank">' + '__________</span>'); }).join('');
    } else if (modo === 'contar') {
      ej = [1, 2, 3].map(k => { const f = figs[k % figs.length], tri = f.p.filter(q => q.length === 3).length;
        return line(k, svgFig(f, 170) + T(k === 1 ? '¿Cuántos triángulos hay?' : k === 2 ? '¿Cuántas piezas tiene la figura?' : '¿Cuántos triángulos pequeños hay?') + ' __________'); }).join('');
      void 0;
    } else {
      ej = [1, 2, 3].map(k => { const f = figs[k % figs.length], i = Math.floor(rnd() * f.p.length);
        return line(k, svgFig(f, 170, i) + T('La pieza gris es un…') + ' ' + ['triángulo grande', 'triángulo mediano', 'triángulo pequeño', 'cuadrado'].map(n => '☐ ' + T(n)).join('  ')); }).join('');
    }
    return sec('Tangram', '<p>' + T('Recorta las piezas y colócalas para formar la figura negra.') + '</p><div style="display:flex;justify-content:center;align-items:center;gap:22px;flex-wrap:wrap">' + piezasCorte + reto + '</div><p class="ws-hint">' + T('Recorta por la línea discontinua y forma la figura con las siete piezas, sin que se solapen. Después dibuja tu solución.') + '</p><div style="width:220px;height:170px;border:2px dashed #555;border-radius:12px;margin:12px auto"></div>' + ej);
  }
  const qs = A(d.preguntas);
  return sec('Ruleta de preguntas', qs.map((q, k) => line(k + 1, '<em>[' + T(q.categoria || 'Pregunta') + ']</em> ' + T(q.pregunta) + ' ' + A(q.opciones).map((o, j) => '(' + 'abcdefgh'[j] + ') ' + esc(o)).join('  '))).join(''));
}

function mostrarSelectorPdf(id) {
  const anterior = document.getElementById('pj-pdf-popup');
  if (anterior) anterior.remove();
  const a = (typeof TODAS !== 'undefined' && TODAS.find(x => x.id === id)) || {};
  const pref = obtenerPreferenciaPdf();
  pjIdiomaFicha = ['ca', 'eu', 'en'].includes(idiomaWebFicha()) ? idiomaWebFicha() : 'es';
  const IDI = { es: 'Castellano', ca: 'Català', eu: 'Euskara', en: 'English' };
  const tr = (t) => esc(traducirFicha(t));
  const ico = (n) => (window.PJIco ? PJIco.svg(n) : '');
  const popup = document.createElement('div');
  popup.id = 'pj-pdf-popup';
  popup.className = 'pj-modal pj-pdf-modal';
  popup.setAttribute('role', 'dialog'); popup.setAttribute('aria-modal', 'true'); popup.setAttribute('aria-labelledby', 'pj-pdf-titulo');
  const opcion = (grupo, valor, activo, icono, titulo, texto) => `<button type="button" class="pj-pdf-op${activo ? ' active' : ''}" data-g="${grupo}" data-v="${valor}" aria-pressed="${activo}"><span class="pj-pdf-op-ico">${icono}</span><b>${tr(titulo)}</b><small>${tr(texto)}</small></button>`;
  popup.innerHTML = `
    <div class="pj-modal-card pj-pdf-card">
      <button type="button" class="pj-pdf-cerrar" aria-label="${tr('Cerrar')}">${ico('cerrar')}</button>
      <div class="pj-pdf-cols">
        <div class="pj-pdf-vista" aria-hidden="true">
          <div class="pj-pdf-hoja">
            <div class="pj-pdf-h-cab"><i class="pj-pdf-h-logo"></i><div><em></em><strong></strong></div><i class="pj-pdf-h-qr"></i></div>
            <div class="pj-pdf-h-arco"><i></i><i></i><i></i><i></i><i></i></div>
            <div class="pj-pdf-h-campos"><i></i><i></i><i></i></div>
            <div class="pj-pdf-h-sec"><b>1</b><span></span></div><p class="pj-pdf-h-txt">Aa Bb Cc</p><div class="pj-pdf-h-lin"></div><div class="pj-pdf-h-lin"></div>
            <div class="pj-pdf-h-sec"><b>2</b><span></span></div><div class="pj-pdf-h-cajas"><i></i><i></i><i></i><i></i></div>
          </div>
        </div>
        <div class="pj-pdf-panel">
          <span class="pj-pdf-chip">${ico('imprimir')} ${tr('Ficha de trabajo')}</span>
          <h2 id="pj-pdf-titulo">${esc(traducirFicha(a.titulo || 'Ficha de trabajo'))}</h2>
          <p class="pj-pdf-idioma">${ico('idioma')} ${esc(IDI[pjIdiomaFicha])} · ${tr('con QR para jugar en la web')}</p>
          <fieldset><legend>${tr('Letra')}</legend><div class="pj-pdf-ops">
            ${opcion('mayus', '1', pref.mayusculas, '<span class="pj-pdf-letra">ABC</span>', 'Mayúsculas', 'Para quien empieza a leer')}
            ${opcion('mayus', '0', !pref.mayusculas, '<span class="pj-pdf-letra">abc</span>', 'Minúsculas', 'Lectura habitual')}</div></fieldset>
          <fieldset><legend>${tr('Respuestas')}</legend><div class="pj-pdf-ops">
            ${opcion('modo', 'escribir', pref.modo !== 'marcar', ico('lapiz'), 'Para escribir', 'Líneas para responder')}
            ${opcion('modo', 'marcar', pref.modo === 'marcar', ico('hecho'), 'Para marcar', 'Casillas para tachar')}</div></fieldset>
          <fieldset><legend>${tr('Impresión')}</legend><div class="pj-pdf-ops">
            ${opcion('tinta', '0', !pref.tinta, ico('pincel'), 'A color', 'Con los colores de la marca')}
            ${opcion('tinta', '1', pref.tinta, ico('imprimir'), 'Ahorro de tinta', 'Blanco y negro')}</div></fieldset>
          <button type="button" class="pj-pdf-ir" data-pdf-confirm="1">${ico('descargar')} ${tr('Imprimir o guardar en PDF')}</button>
          <p class="pj-pdf-nota">${tr('En el diálogo del navegador, elige «Guardar como PDF» o tu impresora.')}</p>
        </div>
      </div>
    </div>`;
  document.body.appendChild(popup);
  const estado = { mayus: pref.mayusculas ? '1' : '0', modo: pref.modo === 'marcar' ? 'marcar' : 'escribir', tinta: pref.tinta ? '1' : '0' };
  const hoja = popup.querySelector('.pj-pdf-hoja');
  const pintar = () => {
    hoja.classList.toggle('tinta', estado.tinta === '1'); hoja.classList.toggle('marcar', estado.modo === 'marcar');
    popup.querySelector('.pj-pdf-h-txt').textContent = estado.mayus === '1' ? 'AA BB CC' : 'aa bb cc';
  };
  hoja.style.setProperty('--ws-c', { blue: '#2E6BE6', red: '#E03131', green: '#1E9E4A', orange: '#E8590C', purple: '#6D28D9', yellow: '#B38F00' }[categoriaColor(a.categoria || '')] || '#6D28D9');
  pintar();
  popup.querySelectorAll('.pj-pdf-op').forEach((b) => b.addEventListener('click', () => {
    estado[b.dataset.g] = b.dataset.v;
    popup.querySelectorAll(`.pj-pdf-op[data-g="${b.dataset.g}"]`).forEach((x) => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on)); });
    pintar();
  }));
  const cerrar = () => { popup.remove(); document.removeEventListener('keydown', esc_); };
  const esc_ = (e) => { if (e.key === 'Escape') cerrar(); };
  document.addEventListener('keydown', esc_);
  popup.addEventListener('click', (e) => { if (e.target === popup) cerrar(); });
  popup.querySelector('.pj-pdf-cerrar').addEventListener('click', cerrar);
  popup.querySelector('[data-pdf-confirm]').addEventListener('click', () => {
    const next = { mayusculas: estado.mayus === '1', modo: estado.modo, tinta: estado.tinta === '1' };
    guardarPreferenciaPdf(next);
    cerrar();
    descargarPdf(id, next);
  });
  setTimeout(() => popup.querySelector('[data-pdf-confirm]').focus(), 50);
}

// Worksheet imprimible en PDF A4 (ventana de impresión del navegador)
async function descargarPdf(id, pref = null) {
  let a = TODAS.find(x => x.id === id) || null;
  if (!a) return;
  const opciones = pref || obtenerPreferenciaPdf();
  pjIdiomaFicha = ['ca', 'eu', 'en'].includes(idiomaWebFicha()) ? idiomaWebFicha() : 'es';
  const styleId = 'pj-pdf-inline-style';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      .pj-pdf-card { max-width: 520px; }
      .pj-pdf-section { margin-top: 1rem; text-align:left; }
      .pj-pdf-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0.8rem; margin-top:0.75rem; }
      .pj-escritura-opcion { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:0.3rem; min-height:4.2rem; border:1px solid rgba(75,85,99,0.2); border-radius:14px; background:#fff; color:#111827; font: inherit; cursor:pointer; }
      .pj-escritura-opcion.active { border-color: #3A00E1; background: #efe8ff; box-shadow: inset 0 0 0 1px #3A00E1; }
      .pj-pdf-icon { font-size:2.4rem; color:#3A00E1; margin-bottom:0.5rem; }
      .ws-answer-box { margin: 0.7rem 0; padding: 0.75rem; border: 1px dashed #6b7280; border-radius: 10px; background: #f9fafb; font-size: 0.85rem; }
      .ws-answer-mark .ws-check { display:inline-block; width:1.3rem; height:1.3rem; margin-right:0.35rem; border:1px solid #374151; border-radius:4px; text-align:center; line-height:1.2; }
      .ws-answer-write .ws-line-fill { display:inline-block; min-width:14rem; border-bottom:2px solid #374151; padding-bottom:0.15rem; }
      .ws-line-math { display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap; }
      .ws-math-ops { display:flex; flex-wrap:wrap; gap:0.6rem; margin:0.5rem 0; }
      .ws-math-box { border:1px solid #cbd5e1; border-radius:8px; padding:0.5rem 0.7rem; background:#fff; }
    `;
    document.head.appendChild(style);
  }
  // Reconstruye las URLs de imagen guardadas partidas como enlace Markdown.
  pjSaneaImagenes(a);
  const cargaPdf = document.createElement('div');
  cargaPdf.className = 'pj-pdf-loading';
  cargaPdf.innerHTML = '<div class="pj-pdf-loading-card"><span class="loader"></span><strong>Preparando tu ficha…</strong><small>Cargando imágenes y unidades</small></div>';
  document.body.appendChild(cargaPdf);
  if (window.pjSonido) pjSonido.clic();
  try {
  // Contenido en el idioma de la web: diccionario manual primero y traducción automática solo para lo que falte
  if (pjIdiomaFicha !== 'es' && window.PJAutoTraduccion && PJAutoTraduccion.actividad && !a._autoTradLista) {
    try { const tr = await PJAutoTraduccion.actividad(Object.assign({}, a, { _autoTrad: pjIdiomaFicha }), 9000); if (tr) a = tr; } catch (e) { /* se imprime en castellano */ }
  }
  const esCode = a.tipo === 'code_blocks' || (a.contenido && a.contenido.tipo === 'code_blocks');
  const bloques = (a.contenido && a.contenido.bloques) || [];
  const unidadesPdf = obtenerUnidadesActividad(a);
  const wsImg = (url, fuente) => url
    ? `<div class="ws-img"><img src="${esc(url)}" alt=""><span class="ws-fuente">${esc(normalizarTextoPdf(fuente || 'Imagen', opciones.mayusculas))}</span></div>`
    : '';
  let cuerpo = '';
  if (esCode && !unidadesPdf.length && !bloques.length) {
    cuerpo = generarPdfCode(a);
  }
  const textoPdf = (valor, fallback = '') => normalizarTextoPdf(valor ?? fallback, opciones.mayusculas);
  const imprimirBloque = (b) => {
    b = { ...b, imagen_url: b.imagen_url || b.imagenUrl || b.imagen || b.image_url || b.imageUrl || '' };
    if (b.tipo === 'code_blocks') {
      cuerpo += generarPdfCode({ contenido: b });
    } else if (b.tipo === 'test' && b.preguntas && b.preguntas.length) {
      cuerpo += '<div class="ws-sec ws-test"><h4>' + esc(textoPdf('Preguntas')) + '</h4>';
      b.preguntas.forEach((p, k) => {
        const opts = (p.opciones || []).map((o, oi) => '<span class="ws-opt"><b>' + ('ABCDEFGH'[oi] || '') + '</b> ' + esc(textoPdf(o)) + '</span>').join(' ');
        cuerpo += '<div class="ws-q"><span class="ws-n">' + (k + 1) + '.</span> ' + esc(textoPdf(p.pregunta || '')) + wsImg(p.imagen_url || p.pictograma, p.fuente) + '<div class="ws-opts">' + opts + '</div></div>';
      });
      cuerpo += '</div>';
    } else if (b.tipo === 'texto' && (((b.contenido || '').trim()) || b.imagen_url)) {
      cuerpo += '<div class="ws-sec"><h4>' + esc(textoPdf(b.titulo || 'Aprende')) + '</h4>' + wsImg(b.imagen_url, b.fuente) + '<div class="ws-richtext">' + formatearTextoJugador(obtenerContenidoTextoPJ(b)) + '</div>' + cajaEscrituraPdf(opciones, 'respuesta') + '</div>';
    } else if (b.tipo === 'sopa_letras' && b.palabras && b.palabras.length) {
      let gridHtml = '';
      if (typeof generarSopa === 'function') {
        const sopa = generarSopa(b.palabras, b.tamano);
        const size = sopa.size;
        const cellMm = Math.max(5, Math.min(10, Math.floor(168 / size)));
        const fs = Math.max(3.5, cellMm - 4);
        gridHtml = '<table class="ws-grid" style="border-collapse:collapse;margin:6px auto 2px;">';
        for (let r = 0; r < size; r++) {
          gridHtml += '<tr>';
          for (let c = 0; c < size; c++) {
            gridHtml += '<td style="width:' + cellMm + 'mm;height:' + cellMm + 'mm;text-align:center;vertical-align:middle;border:1px solid #8a91a0;font-size:' + fs + 'mm;font-weight:700;font-family:\'Plus Jakarta Sans\',sans-serif;">' + (sopa.grid[r][c] || '') + '</td>';
          }
          gridHtml += '</tr>';
        }
        gridHtml += '</table>';
      }
      const palabras = (b.palabras || []).map((p) => textoPdf(p, '')).join(' · ');
      cuerpo += '<div class="ws-sec ws-sopa"><h4>' + esc(textoPdf('Sopa de letras')) + '</h4>' + wsImg(b.imagen_url, b.fuente) + '<p class="ws-words">' + esc(palabras) + '</p>' + gridHtml + '<p class="ws-hint">' + esc(textoPdf('Busca y rodea las palabras.')) + '</p>' + cajaEscrituraPdf(opciones, 'palabras') + '</div>';
    } else if (b.tipo === 'relacionar' && b.pares && b.pares.length) {
      const modo = b.modo || 'emparejar';
      const der = (typeof shuffleArr === 'function' ? shuffleArr(b.pares.map((p) => p.der || '')) : b.pares.map((p) => p.der || ''));
      const izqHtml = b.pares.map((p) => {
        const img = (modo === 'escribir' && p.izq_img) ? `<div class="ws-item-img"><img src="${esc(p.izq_img)}" alt=""></div>` : '';
        return '<div class="ws-item">' + img + esc(textoPdf(p.izq || '')) + '</div>';
      }).join('');
      cuerpo += '<div class="ws-sec ws-rel"><h4>' + esc(textoPdf('Relaciona cada pareja (dibuja una línea)')) + '</h4>' + wsImg(b.imagen_url, b.fuente) + '<div class="ws-cols"><div class="ws-col">' + izqHtml + '</div><div class="ws-col">' + der.map((t) => '<div class="ws-item">' + esc(textoPdf(t)) + '</div>').join('') + '</div></div>' + cajaEscrituraPdf(opciones, 'solución') + '</div>';
    } else if (b.tipo === 'ordenar' && b.items && b.items.length) {
      cuerpo += '<div class="ws-sec"><h4>' + esc(textoPdf('Ordena los pasos (numéralos del 1 al N)')) + '</h4>' + wsImg(b.imagen_url, b.fuente);
      b.items.forEach((it, k) => { cuerpo += '<div class="ws-line ws-orden"><i class="ws-num"></i> ' + esc(textoPdf(it)) + '</div>'; });
      cuerpo += cajaEscrituraPdf(opciones, 'orden') + '</div>';
    } else if (b.tipo === 'completar' && b.frases && b.frases.length) {
      cuerpo += '<div class="ws-sec"><h4>' + esc(textoPdf('Completa las frases')) + '</h4>' + wsImg(b.imagen_url, b.fuente);
      b.frases.forEach((f, k) => { cuerpo += '<div class="ws-line"><span class="ws-n">' + (k + 1) + '.</span> ' + esc(textoPdf(f.texto || '')).replace(/_{3,}/g, '<i class="ws-hueco"></i>') + '</div>'; });
      cuerpo += cajaEscrituraPdf(opciones, 'respuesta') + '</div>';
    } else if (!(b.tipo === 'calculo_mental' && b.sumas) && (tieneTipoMatematicas(b.tipo) || Array.isArray(b.operaciones) || Array.isArray(b.ejercicios) || Array.isArray(b.problemas) || (Array.isArray(b.items) && b.items.some(it => (typeof it === 'object') && ('a' in it || 'op' in it || 'valor' in it))))) {
      const operaciones = Array.isArray(b.operaciones) ? b.operaciones : (Array.isArray(b.ejercicios) ? b.ejercicios : (Array.isArray(b.problemas) ? b.problemas : (Array.isArray(b.items) ? b.items : [])));
      const renderMathExpr = (it) => {
        if (!it || typeof it !== 'object') return esc(textoPdf(String(it ?? '')));
        const a = it.a ?? it.izquierda ?? it.num1 ?? it.numero1 ?? it.valor1 ?? it.left ?? 0;
        const op = it.op ?? it.operador ?? it.signo ?? it.operator ?? '+';
        const bVal = it.b ?? it.derecha ?? it.num2 ?? it.numero2 ?? it.valor2 ?? it.right ?? 0;
        return `${esc(textoPdf(String(a)))} ${esc(textoPdf(String(op)))} ${esc(textoPdf(String(bVal)))} = <i class="ws-res"></i>`;
      };
      cuerpo += '<div class="ws-sec"><h4>' + esc(textoPdf('Matemáticas')) + '</h4>' + wsImg(b.imagen_url, b.fuente);
      if (operaciones.length) {
        cuerpo += '<div class="ws-math-ops">' + operaciones.map((it, k) => '<div class="ws-math-box"><span class="ws-n">' + (k + 1) + '.</span> ' + renderMathExpr(it) + '</div>').join('') + '</div>';
      }
      cuerpo += cajaEscrituraPdf(opciones, 'resultados') + '</div>';
    } else if (b.tipo === 'calculo_mental' && b.sumas && b.sumas.length) {
      cuerpo += '<div class="ws-sec"><h4>' + esc(textoPdf('Cálculo mental')) + '</h4>' + wsImg(b.imagen_url, b.fuente);
      cuerpo += '<div class="ws-math-ops">' + b.sumas.map((s2, k) => '<div class="ws-math-box"><span class="ws-n">' + (k + 1) + '</span> ' + (Number(s2.a) || 0) + ' + ' + (Number(s2.b) || 0) + ' = <i class="ws-res"></i></div>').join('') + '</div>';
      cuerpo += cajaEscrituraPdf(opciones, 'resultado') + '</div>';
    } else if (b.tipo === 'mapa_mundi' && b.paises && b.paises.length) {
      const recon = (b.paises || []).map(p => String(p).trim()).filter(Boolean).filter(p => window.MAPA_MUNDI && MAPA_MUNDI.paises[p]);
      cuerpo += '<div class="ws-sec ws-mapa"><h4>' + esc(textoPdf('Localiza en el mapamundi')) + '</h4>' + wsImg(b.imagen_url, b.fuente) + '<div class="ws-map-wrap" data-mapa="1" data-paises="' + esc(JSON.stringify(recon)) + '"></div><p class="ws-words">' + esc(recon.map((p) => textoPdf(p)).join(' · ')) + '</p><p class="ws-hint">' + esc(textoPdf('Busca cada país en el mapamundi y señálalo.')) + '</p>' + cajaEscrituraPdf(opciones, 'países') + '</div>';
    } else if (b.tipo === 'mapa_espana' && b.objetivos && b.objetivos.length) {
      const modoPdf = b.modo === 'comunidades' ? 'comunidades autónomas' : 'provincias';
      cuerpo += '<div class="ws-sec ws-mapa"><h4>' + esc(textoPdf('Localiza en el mapa de España (' + modoPdf + ')')) + '</h4>' + wsImg(b.imagen_url, b.fuente) + '<p class="ws-words">' + esc(b.objetivos.map((o) => textoPdf(o)).join(' · ')) + '</p><p class="ws-hint">' + esc(textoPdf('Colorea o numera cada zona en un mapa de España.')) + '</p>' + cajaEscrituraPdf(opciones, 'zonas') + '</div>';
      b.objetivos.forEach((o, k) => { cuerpo += '<div class="ws-line"><span class="ws-n">' + (k + 1) + '.</span> ' + esc(textoPdf(o)) + '</div>'; });
    } else if (b.tipo === 'esquema') {
      const esquema = b.esquema || b.escena || b;
      const elementos = Array.isArray(esquema.elementos) ? esquema.elementos : [];
      const etiquetas = elementos.map(e => e.texto || e.aria_label || e.accion?.titulo).filter(Boolean);
      cuerpo += '<div class="ws-sec ws-esquema"><h4>' + esc(textoPdf(b.titulo || 'Esquema interactivo')) + '</h4>' + wsImg(b.imagen_url, b.fuente) + '<p class="ws-hint">' + esc(textoPdf('Observa el esquema y escribe qué representa cada elemento señalado.')) + '</p>' + (etiquetas.length ? '<div class="ws-words">' + esc(textoPdf('Elementos')) + ': ' + etiquetas.map((it) => textoPdf(it)).map(esc).join(' · ') + '</div>' : '') + cajaEscrituraPdf(opciones, 'respuesta y explicación') + '</div>';
    } else if (PRIM_PDF_TIPOS.has(b.tipo)) {
      cuerpo += fichaPrimariaPdf(b, { wsImg, textoPdf, semilla: String((a && (a.id || a.titulo)) || '') });
    } else if (b.tipo) {
      const titulo = b.titulo || b.nombre || String(b.tipo).replace(/_/g, ' ');
      const apartados = fichaGenericaPdf(b, textoPdf);
      const instrucciones = b.instrucciones || b.descripcion || b.texto || '';
      cuerpo += '<div class="ws-sec"><h4>' + esc(textoPdf(titulo)) + '</h4>' + (instrucciones ? '<div class="ws-richtext">' + formatearTextoJugador(instrucciones) + '</div>' : '') + '<p class="ws-hint">' + esc(textoPdf('Actividad para realizar en papel: sigue las instrucciones y completa el espacio.')) + '</p>' + apartados + cajaEscrituraPdf(opciones, 'respuesta') + '</div>';
    }
  };
  if (unidadesPdf.length) {
    unidadesPdf.forEach((n, i) => {
      cuerpo += '<div class="ws-unit"><div class="ws-unit-header">__PJ_UNIT_HEADER__</div><h3>' + esc(textoPdf('Unidad ' + (i + 1))) + (n.titulo ? ' — ' + esc(textoPdf(n.titulo)) : '') + '</h3>';
      const desc = obtenerContenidoTextoPJ(n);
      if (desc) cuerpo += '<div class="ws-richtext ws-unit-desc">' + formatearTextoJugador(desc) + '</div>';
      let nb = Array.isArray(n.bloques) ? n.bloques : (n.contenido && Array.isArray(n.contenido.bloques) ? n.contenido.bloques : []);
      if (!nb.length && n.contenido && n.contenido.tipo) nb = [n.contenido];
      nb.forEach(imprimirBloque);
      if (Number(n.recompensa || 0)) cuerpo += '<p class="ws-reward">' + esc(textoPdf('Recompensa de la unidad: +')) + Number(n.recompensa) + ' Pz</p>';
      cuerpo += '</div>';
    });
  } else if (!esCode || bloques.length) {
    bloques.forEach(imprimirBloque);
  }
  // Portada de la actividad (16:9) en el worksheet
  let portada = '';
  const portadaPdf = a.portada_url || a.portadaUrl || a.contenido?.__rspPortadaUrl || a.contenido?.__rsp_portada_url || '';
  if (portadaPdf) portada = `<div class="ws-cover"><img src="${esc(portadaPdf)}" alt="${esc(a.titulo)}"></div>`;
  else {
    const url = await generarCaratula({ cat: a.categoria, tit: a.titulo, tipo: a.tipo });
    if (url) portada = `<div class="ws-cover"><img src="${url}" alt="${esc(a.titulo)}"></div>`;
  }
  const ws = document.getElementById('print-worksheet');
  cuerpo = cuerpo.replaceAll('__PJ_UNIT_HEADER__', `<div class="ws-meta"><span class="ws-campo">${esc(traducirFicha('Nombre y apellidos'))}<i></i></span><span class="ws-campo">${esc(traducirFicha('Fecha'))}<i></i></span><span class="ws-campo">${esc(traducirFicha('Curso'))}<i></i></span><span class="ws-campo pts">${esc(traducirFicha('Puntos'))}<i></i></span></div>`);
  const COLOR_FICHA = { blue: '#2E6BE6', red: '#E03131', green: '#1E9E4A', orange: '#E8590C', purple: '#6D28D9', yellow: '#B38F00' };
  ws.dataset.color = categoriaColor(a.categoria || '');
  ws.style.setProperty('--ws-c', COLOR_FICHA[ws.dataset.color] || '#6D28D9');
  ws.classList.toggle('ws-tinta', !!opciones.tinta);
  // QR a la misma actividad en la web (en el idioma de la ficha)
  const urlWeb = location.origin.replace(/^http:\/\/localhost(:\d+)?/, 'https://junior.laplaceta.org') + '/actividad/' + encodeURIComponent(a.id) + '/jugar' + (pjIdiomaFicha !== 'es' ? '?lang=' + pjIdiomaFicha : '');
  let qr = '';
  try { if (window.PJQR) qr = PJQR.svg(urlWeb, { tam: 90, etiqueta: textoPdf('Escanéame y juega en la web') }); } catch (e) { qr = ''; }
  const DIF_FICHA = { facil: 'Fácil', media: 'Media', dificil: 'Difícil' };
  const tituloFicha = traducirFicha(a.titulo || 'Ficha de trabajo');
  ws.innerHTML = `
    <header class="ws-head">
      <img class="ws-logo" src="/img/miniaturas/logo.png" alt="Placeta Junior" />
      <img class="ws-cara" src="/img/miniaturas/candela-1.webp" alt="" />
      <div>
        <span class="ws-cat">${esc(textoPdf(a.categoria || 'Ficha de trabajo'))}</span>
        <h1>${esc(opciones.mayusculas ? tituloFicha.toUpperCase() : tituloFicha)}</h1>
        <p class="ws-datos"><span>${esc(textoPdf('Edad'))} ${esc(a.edad_recomendada || '6-12')}</span><span>${esc(textoPdf(DIF_FICHA[a.dificultad] || 'Media'))}</span></p>
      </div>
      ${qr ? `<div class="ws-qr">${qr}<small>${esc(traducirFicha('Escanéame y juega en la web'))}</small></div>` : ''}
    </header>
    <div class="ws-arcoiris" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    ${portada}
    <div class="ws-meta"><span class="ws-campo">${esc(traducirFicha('Nombre y apellidos'))}<i></i></span><span class="ws-campo">${esc(traducirFicha('Fecha'))}<i></i></span><span class="ws-campo">${esc(traducirFicha('Curso'))}<i></i></span><span class="ws-campo pts">${esc(traducirFicha('Puntos'))}<i></i></span></div>
    ${cuerpo}
    <footer class="ws-foot"><img src="/img/PJ-COLOR-LOGO.png" alt="" /><span>junior.laplaceta.org · © Placeta Junior 2026 · ${esc(traducirFicha('Prohibida su comercialización'))} · ${esc(traducirFicha('Solo para uso personal y docente'))}.</span></footer>`;
  const mapaEls = ws.querySelectorAll('[data-mapa="1"]');
  for (const el of mapaEls) {
    let paises = [];
    try { paises = JSON.parse(el.dataset.paises || '[]'); } catch (e) { /* ok */ }
    const url = await generarMapaPdf(paises, 800);
    el.innerHTML = url
      ? '<img src="' + url + '" alt="Mapamundi">'
      : '<div class="ws-msg">Mapamundi no disponible.</div>';
  }
  await Promise.all([...ws.querySelectorAll('img')].map(img => new Promise(resolve => {
    img.loading = 'eager';
    if (img.complete && img.naturalWidth > 0) return resolve();
    img.onload = img.onerror = () => resolve();
    setTimeout(resolve, 8000);
  })));
  try {
    if (document.fonts && document.fonts.load) {
      await Promise.all([
        document.fonts.load('400 20px "Fredoka One"'),
        document.fonts.load('400 14px "Plus Jakarta Sans"'),
        document.fonts.load('800 14px "Plus Jakarta Sans"')
      ]);
    }
  } catch (e) { /* sin tipografías web */ }
  cargaPdf.remove();
  window.print();
  } catch (error) {
    cargaPdf.remove();
    console.error('No se pudo preparar la ficha PDF:', error);
    juniorAviso('No se pudo preparar el PDF. Inténtalo de nuevo.', 'error');
  }
}

// Dibuja el mapamundi (world-atlas) en un canvas para la ficha PDF
// Dibuja un mapamundi en BLANCO (solo contornos, sin colores) para colorear/señalar en el PDF
async function generarMapaPdf(paises, W) {
  try {
    if (!window.MAPA_MUNDI) return '';
    await MAPA_MUNDI.cargarTodo(); // asegura que topojson esté cargado
    const geo = await MAPA_MUNDI.cargarGeo();
    if (!geo || !geo.features) return '';
    W = W || 900;
    const H = Math.round(W / 2);
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const px = (lon) => ((lon + 180) / 360) * W;
    // Proyección Web Mercator (la misma del mapa interactivo de Leaflet): nada de "aplastado"
    const py = (lat) => {
      const r = lat * Math.PI / 180;
      const t = Math.log(Math.tan(Math.PI / 4 + r / 2));
      return Math.max(0, Math.min(H, (0.5 - t / (2 * Math.PI)) * H));
    };
    // Fondo océano (igual que el mapa interactivo)
    ctx.fillStyle = '#a9d0f5'; ctx.fillRect(0, 0, W, H);
    const dibujar = (coords) => {
      ctx.beginPath();
      coords.forEach((ring) => {
        ring.forEach(([lon, lat], k) => {
          const x = px(lon), y = py(lat);
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.closePath();
      });
      ctx.fillStyle = '#dbeafe'; ctx.fill();
      ctx.strokeStyle = '#b6c2d9'; ctx.lineWidth = 1; ctx.stroke();
    };
    geo.features.forEach((f) => {
      const nm = f.properties && f.properties.name;
      if (nm === 'Antarctica' || nm === 'Fr. S. Antarctic Lands') return; // evita la franja de la Antártida
      if (f.geometry.type === 'Polygon') dibujar(f.geometry.coordinates);
      else if (f.geometry.type === 'MultiPolygon') f.geometry.coordinates.forEach(p => dibujar(p));
    });
    return cv.toDataURL('image/png');
  } catch (e) { return ''; }
}

let TODAS = []; // todas las actividades públicas
let actividadPendiente = null;

function abrirCodigoActividad() { const m = document.getElementById('codigo-actividad-modal'); if (m) { m.hidden = false; document.getElementById('codigo-actividad-input')?.focus(); } }
function cerrarCodigoActividad() { const m = document.getElementById('codigo-actividad-modal'); if (m) m.hidden = true; }
async function usarCodigoActividad() {
  const input = document.getElementById('codigo-actividad-input'); const error = document.getElementById('codigo-actividad-error');
  const codigo = String(input?.value || '').trim().toUpperCase(); if (!codigo) return;
  if (sessionStorage.getItem('pj-used-code-' + codigo)) { if (error) { error.textContent = 'Este código ya se ha usado en esta sesión.'; error.classList.remove('hidden'); } return; }
  try {
    const dip = localStorage.getItem('pj-dip') || '';
    const r = await fetch(`${API_BASE}/codigos/canjear`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ codigo, dip, origen: 'web' }) });
    const data = await r.json(); if (!r.ok || !data.success) throw new Error(data.error || 'Código no válido');
    cerrarCodigoActividad();
    const id = data.actividadIds?.[0]; if (!id) throw new Error('El código no contiene actividades');
    // La autorización vive solo en esta sesión del navegador y caduca al salir.
    sessionStorage.setItem('pj-used-code-' + codigo, '1');
    sessionStorage.setItem('pj-code-' + id, codigo);
    await abrirActividad(id, false);
  } catch (e) { if (error) { error.textContent = e.message || 'Código no válido'; error.classList.remove('hidden'); } }
}

function obtenerUnidadesActividad(a) {
  const c = a && a.contenido;
  const raw = (a && (a.subapartados || a.niveles)) || (c && (c.niveles || c.diapositivas)) || [];
  return Array.isArray(raw) ? raw.slice().sort((x, y) => Number(x.orden || 0) - Number(y.orden || 0)) : [];
}

// ── Clasificar / filtrar por edad ──────────────────────────────────
let filtroEdad = 'todas'; // 'todas' | '0-5' | '6-8' | '9-12' | '13+'
function edadMinima(a) {
  const m = String(a.edad_recomendada || '').match(/\d+/);
  return m ? parseInt(m[0], 10) : null;
}
function edadCumple(a, banda) {
  const e = edadMinima(a);
  if (banda === 'todas') return true;
  if (e === null) return false;
  if (banda === '0-5') return e <= 5;
  if (banda === '6-8') return e >= 6 && e <= 8;
  if (banda === '9-12') return e >= 9 && e <= 12;
  if (banda === '13+') return e >= 13;
  return true;
}
function setFiltroEdad(val, el) {
  filtroEdad = val;
  document.querySelectorAll('.ef-btn').forEach(b => b.classList.toggle('active', b === el));
  renderPopulares();
  renderCategorias();
  actualizarContadorEdad();
}
function actualizarContadorEdad() {
  const c = document.getElementById('edad-count');
  if (!c) return;
  const n = TODAS.filter(a => edadCumple(a, filtroEdad)).length;
  c.textContent = n + (n === 1 ? ' actividad' : ' actividades');
}

function esPago(a) { return (a.precio_licencia > 0 || a.precio_intento > 0); }
// La app cobra antes de abrir la actividad: allí solo se abre la que ha pedido, no el resto de las de pago
const PJ_PAGADA = /PJPremio/.test(navigator.userAgent) ? new URLSearchParams(location.search).get('jugar') : null;
function esBloqueada(a) { return esPago(a) && !a.subvencionada && String(a.id) !== PJ_PAGADA; }
const PJ_APP_DOWNLOAD_URL = 'https://play.google.com/store/apps/details?id=org.laplaceta.junior';

function cerrarBloqueoPlacetas() {
  document.getElementById('pj-placetas-lock')?.remove();
}
function mostrarBloqueoPlacetas() {
  cerrarBloqueoPlacetas();
  const modal = document.createElement('div');
  modal.id = 'pj-placetas-lock';
  modal.className = 'pj-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'pj-placetas-lock-title');
  modal.innerHTML = `<div class="pj-modal-card pj-placetas-lock-card"><button type="button" class="pj-modal-close" onclick="cerrarBloqueoPlacetas()" aria-label="Cerrar">×</button><span class="material-symbols-rounded pj-placetas-lock-icon" aria-hidden="true">lock</span><h2 id="pj-placetas-lock-title">Actividad limitada mediante Placetas</h2><p>El equipo de Placeta Junior ha limitado el acceso a esta actividad mediante <strong>Placetas</strong>. Puedes desbloquearla desde la app de Placeta Junior.</p><a class="btn btn-primary" href="${PJ_APP_DOWNLOAD_URL}" target="_blank" rel="noopener">Descargar Placeta Junior</a><button type="button" class="btn btn-outline" onclick="cerrarBloqueoPlacetas()">Cerrar</button></div>`;
  document.body.appendChild(modal);
  modal.querySelector('.pj-modal-close')?.focus();
}

function unidadInicialGuardada(id, unidades) {
  if (!window.PJPartidas || !unidades.length) return 0;
  const partidas = window.PJPartidas.leer ? window.PJPartidas.leer() : {};
  let ultima = null;
  unidades.forEach((_, indice) => {
    const partida = partidas[`${id}::unidad::${indice}`];
    if (partida && (!ultima || Number(partida.guardado || 0) >= Number(ultima.partida.guardado || 0))) ultima = { indice, partida };
  });
  if (!ultima) return 0;
  if (ultima.partida.completada && ultima.indice + 1 < unidades.length) return ultima.indice + 1;
  return ultima.indice;
}

// ═══════════════════════════════════════════════════════════════════
//  CARGA + FILAS POR CATEGORÍA
// ═══════════════════════════════════════════════════════════════════
async function cargarTodo() {
  const banner = document.getElementById('error-banner');
  try {
    // Si hay un DIP guardado (sesión web), se envía para que el DIP demo
    // (16381756J) pueda ver además las actividades "en revisión".
    let url = '/actividades?solo_publicas=1';
    try {
      const dipSesion = localStorage.getItem('pj-dip') || '';
      if (dipSesion) url += '&dip=' + encodeURIComponent(dipSesion);
    } catch (e) { /* sin almacenamiento */ }
    const data = await apiGet(url);
    // Los identificadores acaban en atributos de la página: solo se admiten caracteres inofensivos
    TODAS = (data.actividades || []).filter((a) => a && /^[A-Za-z0-9_.:-]{1,100}$/.test(String(a.id)));
    // Ajustes de administración: textos y miniaturas editados; las eliminadas salen del catálogo
    if (window.PJContenido) { await PJContenido.listo; TODAS = TODAS.map(PJContenido.aplicar).filter(Boolean); }
  } catch (e) {
    banner.textContent = 'No se pudieron cargar las actividades. Inténtalo de nuevo en unos instantes.';
    banner.classList.remove('hidden');
  }
  renderPopulares();
  renderCategorias();
  actualizarContadorEdad();
}

// ⭐ Populares: las más jugadas (fila horizontal)
function renderPopulares() {
  const row = document.getElementById('populares-row');
  const ordenadas = TODAS.map(pjAplicarTraduccionActividad).filter(a => edadCumple(a, filtroEdad)).sort((a, b) =>
    (Number(b.visitas ?? b.estadisticas?.visitas ?? b.estadisticas?.veces_realizada ?? 0) || 0) -
    (Number(a.visitas ?? a.estadisticas?.visitas ?? a.estadisticas?.veces_realizada ?? 0) || 0)
  ).slice(0, 10);
  row.innerHTML = ordenadas.length
    ? ordenadas.map(cardActividad).join('')
    : '<div class="empty">Todavía no hay actividades publicadas. ¡Pronto llegarán! 🚀</div>';
  generarCaratulasEn(row);
}

// 🗂️ Una fila horizontal por categoría (deslizable): gratis y de pago mezcladas
function renderCategorias() {
  const cont = document.getElementById('categorias');
  const filtradas = TODAS.map(pjAplicarTraduccionActividad).filter(a => edadCumple(a, filtroEdad));
  const cats = [...new Set(filtradas.map(a => a.categoria).filter(Boolean))];
  if (cats.length === 0) { cont.innerHTML = ''; return; }
  cont.innerHTML = cats.map(cat => {
    const lista = filtradas.filter(a => a.categoria === cat);
    if (lista.length === 0) return '';
    return `
      <div class="cat-section">
        <h3 class="cat-title" data-color="${categoriaColor(cat)}"><span class="t-ico material-symbols-rounded">${categoriaIcono(cat)}</span> ${escapeHtml(cat)}</h3>
        <div class="h-row">${lista.map(cardActividad).join('')}</div>
      </div>`;
  }).join('');
  cont.querySelectorAll('.cat-section .h-row').forEach(sec => generarCaratulasEn(sec));
}

// Abrir y JUGAR la actividad publicada (reproductor de la web)
function pjIdiomaActivo() {
  try {
    const accesibilidad = JSON.parse(localStorage.getItem('junior_acc_web') || '{}');
    const estado = JSON.parse(localStorage.getItem('pj2') || '{}');
    const valor = String(window.__juniorLocale || accesibilidad.idioma || estado.l || 'es').trim().toLowerCase();
    return valor === 'va' ? 'val' : valor;
  } catch (_) { return String(window.__juniorLocale || 'es').trim().toLowerCase(); }
}

function pjNormalizarIdioma(valor) {
  const clave = String(valor || '').trim().toLowerCase().replace('_', '-');
  if (['va', 'val', 'valencia', 'valenciano', 'valencian'].includes(clave)) return 'val';
  if (['ca', 'catalan', 'català', 'catalan-es'].includes(clave)) return 'ca';
  if (['es-es', 'español', 'castellano', 'spanish'].includes(clave)) return 'es';
  if (['en-gb', 'english'].includes(clave)) return 'en';
  return clave.split('-')[0];
}

function pjAplicarTraduccionActividad(actividad) {
  if (!actividad) return actividad;
  const traducciones = {
    ...(actividad.contenido?.traducciones && typeof actividad.contenido.traducciones === 'object' ? actividad.contenido.traducciones : {}),
    ...(actividad.traducciones && typeof actividad.traducciones === 'object' ? actividad.traducciones : {}),
  };
  const idioma = pjNormalizarIdioma(pjIdiomaActivo());
  if (!idioma || idioma === 'es') return actividad;
  const clave = Object.keys(traducciones).find((key) => pjNormalizarIdioma(key) === idioma);
  const traduccion = clave ? traducciones[clave] : null;
  // Sin traducción revisada: se traducirá en pantalla de forma automática y con aviso
  if (!traduccion || typeof traduccion !== 'object') return { ...actividad, _autoTrad: idioma === 'val' ? 'ca' : idioma };
  const resultado = { ...actividad };
  ['titulo', 'descripcion', 'categoria', 'portadaUrl', 'miniaturaUrl'].forEach((campo) => {
    if (typeof traduccion[campo] === 'string' && traduccion[campo].trim()) resultado[campo] = traduccion[campo];
  });
  if (typeof traduccion.portadaUrl === 'string' && traduccion.portadaUrl.trim()) resultado.portada_url = traduccion.portadaUrl;
  if (traduccion.contenido && typeof traduccion.contenido === 'object') resultado.contenido = traduccion.contenido;
  return resultado;
}

function ocultarCargaSiHay() { try { if (typeof ocultarCarga === 'function') ocultarCarga(); } catch (e) { /* nada */ } }
async function abrirActividad(id, bloqueada) {
  // Desde la ficha (/actividad/ID) se pasa a /actividad/ID/jugar en la página principal
  if (!bloqueada && window.parent !== window && document.body.classList.contains('mostrando-detalle') && /[?&]id=/.test(location.search)) { window.parent.postMessage({ pjJugar: id }, location.origin); return; }
  if (bloqueada) {
    mostrarBloqueoPlacetas();
    return;
  }
  if (window.PJContenido) { await PJContenido.listo; if (PJContenido.eliminada(id)) { ocultarCargaSiHay(); PJContenido.mostrar(); return; } }
  try {
    // Enviar el DIP de sesión para que el DIP demo pueda ver las actividades en revisión.
    let url = `/actividades/${id}`;
    try {
      const dipSesion = localStorage.getItem('pj-dip') || '';
      if (dipSesion) url += '?dip=' + encodeURIComponent(dipSesion);
    } catch (e) { /* sin almacenamiento */ }
    const data = await apiGet(url);
    if (data.actividad) {
      data.actividad = window.PJContenido ? (PJContenido.aplicar(data.actividad) || data.actividad) : data.actividad;
      data.actividad = pjAplicarTraduccionActividad(data.actividad);
      // Sin traducción revisada: se traduce entera ahora, mientras se ve la pantalla de carga
      if (data.actividad._autoTrad && window.PJAutoTraduccion) { PJAutoTraduccion.pantalla(true, data.actividad._autoTrad); data.actividad = await PJAutoTraduccion.actividad(data.actividad); }
      registrarVisitaActividad(data.actividad.id);
      if (esBloqueada(data.actividad)) { mostrarBloqueoPlacetas(); return; }
      // Las actividades organizadas en diapositivas/unidades NUNCA se
      // reproducen todas juntas: se abre el selector de unidad para jugar
      // una a una (flujo esperado, igual que en la app).
      if (obtenerUnidadesActividad(data.actividad).length > 0) {
        cerrarDetalle();
        if (!TODAS.some(x => x.id === data.actividad.id)) TODAS.push(data.actividad);
        const unidades = obtenerUnidadesActividad(data.actividad);
        abrirUnidad(data.actividad.id, unidadInicialGuardada(data.actividad.id, unidades), false);
        return;
      }
      // La navegación a una actividad siempre cierra la vista anterior.
      cerrarDetalle();
      // El anuncio es una pantalla previa: no puede quedar superpuesto al juego.
      if (mostrarAnuncioActividad(data.actividad)) {
        actividadPendiente = data.actividad;
        return;
      }
      // El player maneja todos los tipos (incluido Placeta Junior Code).
      if (typeof abrirJuego === 'function') { window.__pjUnidadContext = null; abrirJuego(data.actividad); }
      else juniorAviso('No se pudo iniciar el juego.', 'error');
    } else {
      juniorAviso('No se encontró la actividad.', 'error');
    }
  } catch (e) {
    juniorAviso('No se pudo cargar la actividad. Inténtalo de nuevo.', 'error');
  }
}

// Abre únicamente una unidad: su estado local y su puntuación quedan aislados
// de las demás unidades de la misma actividad.
async function abrirUnidad(id, indice, registrarVisita = true) {
  try {
    const data = await apiGet(`/actividades/${id}`);
    let a = pjAplicarTraduccionActividad(data.actividad);
    if (!a) throw new Error('Actividad no encontrada');
    if (a._autoTrad && window.PJAutoTraduccion) { PJAutoTraduccion.pantalla(true, a._autoTrad); a = await PJAutoTraduccion.actividad(a); }
    if (esBloqueada(a)) { mostrarBloqueoPlacetas(); return; }
    if (registrarVisita) registrarVisitaActividad(a.id);
    const unidades = obtenerUnidadesActividad(a), u = unidades[Number(indice)];
    if (!u) throw new Error('Unidad no encontrada');
    const unidadIndex = Number(indice);
    if (unidadIndex > 0 && !(window.PJPartidas && window.PJPartidas.estaCompletada(`${id}::unidad::${unidadIndex - 1}`))) {
      juniorAviso('🔒 Completa la diapositiva anterior para continuar.', 'error');
      return;
    }
    const contenido = { ...(a.contenido || {}) };
    let bloques = Array.isArray(u.bloques) ? u.bloques : (u.contenido && Array.isArray(u.contenido.bloques) ? u.contenido.bloques : []);
    if (!bloques.length && u.contenido && u.contenido.tipo) bloques = [u.contenido];
    delete contenido.niveles; delete contenido.diapositivas; contenido.bloques = bloques;
    const unidad = { ...a, contenido, titulo: `${a.titulo} · Unidad ${unidadIndex + 1}`, recompensa: Number(u.recompensa || 0), _unidadIndex: unidadIndex, _actividadId: a.id };
    // Contexto para la pantalla final: saber si queda una unidad siguiente.
    window.__pjUnidadContext = { id: a.id, indice: unidadIndex, total: unidades.length };
    cerrarDetalle();
    if (mostrarAnuncioActividad(unidad)) {
      actividadPendiente = unidad;
      return;
    }
    abrirJuego(unidad);
  } catch (e) { juniorAviso('No se pudo abrir la unidad. Inténtalo de nuevo.', 'error'); }
}

// ¿Queda una unidad/diapositiva siguiente en la misma actividad?
function pjHaySiguienteUnidad() {
  try {
    const ctx = window.__pjUnidadContext;
    if (!ctx || !ctx.id) return false;
    if (ctx.total != null) return (ctx.indice + 1) < Number(ctx.total);
    const a = TODAS.find(x => x.id === ctx.id);
    return !!a && (ctx.indice + 1 < obtenerUnidadesActividad(a).length);
  } catch (e) { return false; }
}
// Botón de la pantalla final: abre la siguiente unidad/diapositiva.
function pjIrSiguienteUnidad() {
  try {
    const ctx = window.__pjUnidadContext;
    if (!ctx || !ctx.id || !pjHaySiguienteUnidad()) return;
    abrirUnidad(ctx.id, ctx.indice + 1);
  } catch (e) { /* sin catálogo */ }
}

function cerrarAnuncioActividad() {
  const modal = document.getElementById('actividad-anuncio-modal');
  if (modal) modal.hidden = true;
  const pendiente = actividadPendiente;
  actividadPendiente = null;
  if (pendiente && typeof abrirJuego === 'function') abrirJuego(pendiente);
}

// Anuncio común para vídeos y retos semanales. Se aceptan tanto columnas
// nuevas como metadatos dentro de contenido para convivir con el esquema
// actual de Supabase.
function mostrarAnuncioActividad(a) {
  const c = a?.contenido || {};
  const activo = a?.video_popup_activo ?? c.video_popup_activo;
  const semanal = a?.es_reto_semanal ?? c.es_reto_semanal;
  const fin = a?.fecha_fin_reto ?? c.fecha_fin_reto;
  const ahora = Date.now();
  const finMs = fin ? Date.parse(fin) : NaN;
  const retoVisible = semanal && (!Number.isFinite(finMs) || finMs >= ahora);
  const horizontal = window.matchMedia?.('(orientation: landscape)').matches;
  const video = horizontal
    ? (a?.video_url_horizontal || c.video_url_horizontal)
    : (a?.video_url_vertical || c.video_url_vertical);
  if (!((activo && video) || retoVisible)) return false;
  const modal = document.getElementById('actividad-anuncio-modal');
  const out = document.getElementById('actividad-anuncio-contenido');
  if (!modal || !out) return false;
  const fecha = fin && Number.isFinite(finMs) ? new Date(finMs).toLocaleString('es-ES') : '';
  out.innerHTML = video && activo
    ? `<h2>🎬 ${escapeHtml(a.titulo || 'Vídeo')}</h2><video class="pj-anuncio-video" src="${escapeHtml(video)}" controls playsinline></video>${retoVisible ? `<p class="pj-reto-aviso">🏆 Reto semanal activo${fecha ? ` hasta el ${escapeHtml(fecha)}` : ''}. ¡Tu resultado contará para el reto!</p>` : ''}`
    : `<h2>🏆 Reto de la semana</h2><p>${escapeHtml(a.titulo || 'Hay un nuevo reto disponible')}</p><p class="pj-reto-aviso">Puedes clasificar hasta ${escapeHtml(fecha || 'la fecha indicada en la actividad')}. Después la clasificación queda cerrada.</p>`;
  modal.hidden = false;
  return true;
}

// ═══════════════════════════════════════════════════════════════════
//  INIT (incluye rutas propias: /?id= detalle y /?jugar= juego)
// ═══════════════════════════════════════════════════════════════════

// ── Pantalla de carga: se oculta cuando la web está lista ──────────
function ocultarCarga() {
  const el = document.getElementById('pj-loading');
  if (!el) return;
  el.classList.add('oculto');
  // Se retira del DOM tras la transición para no bloquear scroll ni clics.
  setTimeout(() => el.remove(), 500);
}

document.addEventListener('DOMContentLoaded', () => {
  // Las tarjetas también se pueden abrir con teclado, igual que con clic.
  document.addEventListener('keydown', (e) => {
    const card = e.target.closest?.('.card[role="button"]');
    if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); card.click(); }
  });
  // Barra superior: efecto al hacer scroll (menos transparencia + sombra)
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  cargarTodo().then(() => {
    ocultarCarga();
    const p = new URLSearchParams(location.search);
    if (p.get('jugar')) abrirActividad(p.get('jugar'), false);
    else if (p.get('id')) verInfo(p.get('id'));
  }).catch(() => ocultarCarga());
  // Seguridad: nunca dejar la pantalla de carga bloqueando la web.
  setTimeout(ocultarCarga, 5000);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarDetalle();
  });
  window.addEventListener('popstate', () => {
    const p = new URLSearchParams(location.search);
    if (!p.get('id') && !p.get('jugar')) {
      cerrarDetalle();
      document.body.classList.remove('mostrando-juego');
    } else if (p.get('id')) {
      document.body.classList.remove('mostrando-juego');
      verInfo(p.get('id'));
    } else if (p.get('jugar')) {
      document.body.classList.remove('mostrando-detalle');
      abrirActividad(p.get('jugar'), false);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════
// Insignia de nivel en la portada (progreso local, como la app)
// ═══════════════════════════════════════════════════════════════════
function actualizarNivelBadge() {
  const el = document.getElementById('nivel-badge');
  if (!el || !window.PJProgreso) return;
  const p = PJProgreso.estado();
  el.hidden = p.verdes === 0 && p.xp === 0;
  el.innerHTML = `<span class="nb-ico material-symbols-rounded">emoji_events</span>
    <span class="nb-nivel">Nivel ${p.nivel}</span>
    <span class="nb-bar"><span class="nb-fill" style="width:${Math.round(p.pct * 100)}%"></span></span>
    <span class="nb-sub">faltan ${p.paraSiguiente} Pz</span>`;
  const poner = (id, valor) => { const nodo = document.getElementById(id); if (nodo) nodo.textContent = valor; };
  poner('pj-profile-level', p.nivelXP);
  poner('pj-profile-xp', `${p.xp} XP`);
  poner('pj-profile-xp-next', `${p.xpParaSiguiente} XP para el siguiente nivel`);
  const xpFill = document.getElementById('pj-profile-xp-fill');
  if (xpFill) xpFill.style.width = `${Math.round(p.xpPct * 100)}%`;
  poner('pj-profile-coins', p.monedas);
  poner('pj-profile-wins', p.victorias);
  poner('pj-profile-correct', p.verdes);
  poner('pj-profile-missed', p.rojos);
  const ponerEtiquetas = (id, items, vacio, transformar = x => x) => {
    const contenedor = document.getElementById(id);
    if (!contenedor) return;
    contenedor.replaceChildren();
    if (!items.length) { contenedor.textContent = vacio; return; }
    items.forEach(item => { const tag = document.createElement('span'); tag.className = 'pj-progress-tag'; tag.textContent = transformar(item); contenedor.appendChild(tag); });
  };
  ponerEtiquetas('pj-profile-medals', p.medallas, 'Aún no hay medallas.');
  ponerEtiquetas('pj-profile-skills', p.habilidadesDominadas, 'Sigue practicando para desbloquear habilidades.', s => s.replaceAll('_', ' '));
}
if (document.readyState !== 'loading') actualizarNivelBadge();
else document.addEventListener('DOMContentLoaded', actualizarNivelBadge);
window.addEventListener('pj:progreso', actualizarNivelBadge);
