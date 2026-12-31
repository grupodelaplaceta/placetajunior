/* ═══════════════════════════════════════════════════════════════════
   PLACETA JUNIOR — Reproductor jugable (web pública)
   Abre una actividad publicada y permite jugarla tal y como la verá el niño.
   ═══════════════════════════════════════════════════════════════════ */

let pantallas = [];
let pantallaIdx = 0;
let kpEstado = [];
let bloquesJuego = [];
const PJ_JUEGOS_MAT = new Set(['carrera_matematica','batalla_matematica','tienda_matematica','batalla_fracciones','escape_room_matematico','detective_matematico','arquitectos','invasion_alienigena','pizzeria_fracciones','numero_misterioso']);
let pjJuegoTimer = null;
function adaptarInteractivo(b) {
  if (b && PJ_JUEGOS_MAT.has(b.tipo)) {
    b.datos = b.datos && typeof b.datos === 'object' ? b.datos : { ...b };
    return b;
  }
  if (b && !b.imagen_url) b.imagen_url = imagenDePJ(b);
  if (!b || b.datos || !['arrastrar','buscar','detective','laboratorio','construccion','presupuesto','dinero_euro','construir_frase','clasificar_palabras','completar_palabra','cazador_errores','lectura_interactiva','exploracion','simulacion','memoria','sonido','codigo_secreto','escape_room'].includes(b.tipo)) return b;
  const d={...b}; if(Array.isArray(d.destinos)&&!d.zonas)d.zonas=d.destinos.map(x=>x.id||x.texto); if(d.instruccion&&!d.instrucciones)d.instrucciones=d.instruccion; if(Array.isArray(d.elementos)&&b.tipo==='buscar')d.objetos=d.elementos.map(x=>`${x.texto||x.nombre||''}|${x.texto||x.nombre||''}|${x.correcto?'1':'0'}`); b.datos=d; return b;
}
let kpScore = { verdes: 0, rojos: 0 };
let kpCelebrado = false;
let actividadActual = null;   // actividad que se está jugando (para guardar progreso)
let dipGuardado = '';
try { dipGuardado = localStorage.getItem('pj-dip') || ''; } catch (e) { /* sin almacenamiento */ }
let msgGuardar = '';
let guardandoDIP = false;
let destinoProgresoIO = null;
let versionDestinoProgresoIO = 0;

function puenteIO() {
  try {
    const host = window.parent;
    return host !== window && host.PJPerfiles && host.PJVinculo ? host : null;
  } catch (e) { return null; }
}

function prepararDestinoProgresoIO() {
  const version = ++versionDestinoProgresoIO;
  destinoProgresoIO = null;
  if (actividadActual?._preview) return;
  const host = puenteIO();
  if (!host) return;
  destinoProgresoIO = { tipo: 'cargando' };
  Promise.resolve().then(async () => {
    const perfilId = host.PJPerfiles.activo();
    if (!perfilId) return null;
    const politica = await host.PJVinculo.leerPolitica();
    if (!politica?.config || !['local', 'centro'].includes(politica.config.progreso)) return null;
    if (!host.PJPerfiles.progresoPermitido(politica).permitido) return null;
    return { tipo: 'perfil', host, perfilId, modo: politica.config.progreso };
  }).then((destino) => {
    if (version !== versionDestinoProgresoIO) return;
    destinoProgresoIO = destino;
    if (pantallas[pantallaIdx]?.tipo === 'final') renderPantalla();
  }).catch(() => {
    if (version === versionDestinoProgresoIO) destinoProgresoIO = null;
  });
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function ocultarIntroInicial() {
  const intro = document.getElementById('pj-intro');
  const loading = document.getElementById('pj-loading');
  const ocultar = (el) => {
    if (!el) return;
    el.classList.add('is-hidden');
    window.setTimeout(() => {
      if (el && el.parentNode) el.remove();
    }, 220);
  };
  ocultar(intro);
  ocultar(loading);
}

function mostrarSelectorEscritura() {
  const esHome = document.body.classList.contains('pj-home') || window.location.pathname === '/' || window.location.pathname.endsWith('/index.html');
  const anterior = document.getElementById('pj-escritura-popup');
  const intro = document.getElementById('pj-intro');
  if (anterior) anterior.remove();
  if (intro) intro.remove();
  if (!esHome && !document.body.dataset.forceLocaleDialog) {
    return;
  }

  function obtenerIdiomaGuardado() {
    try {
      const s = JSON.parse(localStorage.getItem('junior_acc_web') || '{}');
      const val = String(s && s.idioma || 'es').trim().toLowerCase();
      return ['es', 'ca', 'eu', 'en', 'val'].includes(val) ? val : 'es';
    } catch (e) {
      return 'es';
    }
  }

  const popup = document.createElement('div');
  popup.id = 'pj-escritura-popup';
  popup.className = 'pj-escritura-popup';
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-modal', 'true');
  popup.setAttribute('aria-labelledby', 'pj-escritura-titulo');
  popup.innerHTML = `
    <div class="pj-escritura-card">
      <button type="button" class="pj-escritura-close" aria-label="Cerrar selector de idioma">×</button>
      <div class="pj-escritura-burbuja" aria-hidden="true">🌍</div>
      <p class="pj-escritura-kicker">Antes de empezar</p>
      <h2 id="pj-escritura-titulo">Elige el idioma</h2>

      <div class="pj-escritura-step is-active" data-step="idioma">
        <div class="pj-escritura-idiomas" aria-label="Idiomas disponibles">
          <button type="button" class="pj-escritura-opcion pj-idioma active" data-idioma="es"><img src="/img/flags/es.svg" alt="Español" /><strong>ES</strong><small>Español</small></button>
          <button type="button" class="pj-escritura-opcion pj-idioma" data-idioma="ca"><img src="/img/flags/ca.svg" alt="Català" /><strong>CA</strong><small>Català</small></button>
          <button type="button" class="pj-escritura-opcion pj-idioma" data-idioma="eu"><img src="/img/flags/eu.svg" alt="Euskara" /><strong>EU</strong><small>Euskara</small></button>
          <button type="button" class="pj-escritura-opcion pj-idioma" data-idioma="en"><img src="/img/flags/en.svg" alt="English" /><strong>EN</strong><small>English</small></button>
        </div>
      </div>

      <div class="pj-escritura-step" data-step="letras">
        <p class="pj-escritura-subtitulo">¿Cómo quieres ver las letras?</p>
        <div class="pj-escritura-opciones">
          <button type="button" class="pj-escritura-opcion pj-escritura-mayus"><strong>ABC</strong><span>Mayúsculas</span></button>
          <button type="button" class="pj-escritura-opcion pj-escritura-minus"><strong>abc</strong><span>Minúsculas</span></button>
        </div>
        <div class="pj-escritura-actions compact">
          <button type="button" class="pj-escritura-back">Volver</button>
        </div>
      </div>

      <p class="pj-escritura-legal">Estas preferencias se guardan en este navegador para que todas las actividades de Placeta Junior usen el mismo idioma y formato de letras.</p>
    </div>
  `;

  const originalBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  document.body.appendChild(popup);

  const idiomaGrid = popup.querySelector('.pj-escritura-idiomas');
  if (idiomaGrid) {
    idiomaGrid.style.cssText = 'display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:8px; width:min(430px, 92%); margin:0 auto 14px;';
  }
  popup.querySelectorAll('.pj-escritura-opcion').forEach((btn) => {
    btn.style.cssText = 'width:100%; max-width:100%; min-height:86px; aspect-ratio:1/1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; text-align:center; border-radius:12px; border:2px solid rgba(83,95,130,0.12); background:#fff;';
  });
  const card = popup.querySelector('.pj-escritura-card');
  if (card) {
    card.style.cssText = 'position:relative; width:min(92vw, 760px); height:min(72vh, 560px); max-height:min(72vh, 560px); overflow:hidden; background:#fffefc; border:3px solid #f5d861; border-radius:30px; box-shadow:0 24px 55px rgba(52,26,120,.18); padding:18px 18px 20px; color:#1f2937;';
  }

  let idiomaElegido = obtenerIdiomaGuardado();
  let paso = 'idioma';

  const cambiarPaso = (nuevoPaso) => {
    paso = nuevoPaso;
    popup.querySelectorAll('.pj-escritura-step').forEach((step) => {
      step.classList.toggle('is-active', step.dataset.step === nuevoPaso);
    });
  };

  const cerrar = (mayusculas) => {
    if (window.__juniorSetIdioma) window.__juniorSetIdioma(idiomaElegido);
    if (window.__juniorSetMayusculas) window.__juniorSetMayusculas(mayusculas);
    popup.remove();
    document.body.style.overflow = originalBodyOverflow;
    const hayActividadActiva = Array.isArray(pantallas) && pantallas.length > 0 && typeof pantallas[pantallaIdx] !== 'undefined';
    if (hayActividadActiva && typeof renderPantalla === 'function') renderPantalla();
  };
  const cerrarSinGuardar = () => {
    popup.remove();
    document.body.style.overflow = originalBodyOverflow;
  };

  popup.querySelector('.pj-escritura-close')?.addEventListener('click', cerrarSinGuardar);

  const idiomaBoton = popup.querySelector(`[data-idioma="${idiomaElegido}"]`);
  if (idiomaBoton) idiomaBoton.classList.add('active');
  popup.querySelectorAll('.pj-idioma').forEach((btn) => {
    btn.addEventListener('click', () => {
      idiomaElegido = btn.dataset.idioma || 'es';
      popup.querySelectorAll('.pj-idioma').forEach((el) => el.classList.toggle('active', el === btn));
      cambiarPaso('letras');
    });
  });

  popup.querySelector('.pj-escritura-back')?.addEventListener('click', () => cambiarPaso('idioma'));
  popup.querySelector('.pj-escritura-mayus')?.addEventListener('click', () => cerrar(true));
  popup.querySelector('.pj-escritura-minus')?.addEventListener('click', () => cerrar(false));

  popup.querySelector('.pj-idioma')?.focus();
}

window.addEventListener('DOMContentLoaded', function () {
  const esHome = document.body.classList.contains('pj-home') || window.location.pathname === '/' || window.location.pathname.endsWith('/index.html');
  if (!esHome) return;

  const popupActual = document.getElementById('pj-escritura-popup');
  if (popupActual) return;

  window.setTimeout(() => {
    if (!document.getElementById('pj-escritura-popup')) {
      ocultarIntroInicial();
    }
  }, 260);
});
// ── Reparación de URLs de imagen ─────────────────────────────────────
// Algunas actividades (generadas con IA) guardan la URL de la imagen como
// un enlace Markdown partido por el ':' de la propia URL. Ejemplo real:
//   "imagen_url": "[https://…/wiki/Special](https://…/wiki/Special):Redirect/file/X.svg"
// (la URL original era …/wiki/Special:Redirect/file/X.svg). Aquí se
// reconstruye la URL real para que la imagen pueda mostrarse, y se restaura
// el esquema si quedó con un solo "/" (https:/host).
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
function kpImg(url, fuente, alt) {
  return `<div class="kp-img"><img src="${esc(pjUrlImg(url))}" alt="${esc(alt || '')}"><div class="kp-fuente">📸 ${esc(fuente || 'Fuente sin indicar')}</div></div>`;
}
function imagenDePJ(b) { return b && (b.imagen_url || b.imagenUrl || b.imagen || b.image_url || b.imageUrl || ''); }
function shuffleArr(a) {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
function chipColor(cat = '') {
  const c = cat.toLowerCase();
  if (c.includes('mate')) return 'blue';
  if (c.includes('leng') || c.includes('lect')) return 'green';
  if (c.includes('cien') || c.includes('medio')) return 'orange';
  if (c.includes('geo')) return 'red';
  return 'purple';
}
function emojiCat(cat = '') {
  const c = cat.toLowerCase();
  if (c.includes('mate')) return '🔢';
  if (c.includes('leng') || c.includes('lect')) return '📖';
  if (c.includes('cien')) return '🔬';
  if (c.includes('geo')) return '🌍';
  if (c.includes('tecn') || c.includes('inform')) return '💻';
  if (c.includes('logic')) return '🧠';
  return '🧩';
}
// Letras de la cuadrícula: sin tildes ni punto volado, conservando Ñ y Ç
function kpLetrasSopa(p) {
  return String(p).toUpperCase().replace(/Ñ/g, '\u0001').replace(/Ç/g, '\u0002').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ').replace(/\u0002/g, 'Ç').replace(/[^A-ZÑÇ]/g, '');
}
function generarSopa(palabras, tamano) {
  const MAX = 16;
  const validas = (palabras || []).filter(Boolean).map(p => kpLetrasSopa(p)).filter(p => p.length >= 2);
  const maxLen = validas.length ? Math.max(...validas.map(p => p.length)) : 3;
  let size = Math.min(MAX, Math.max(Number(tamano) || 10, maxLen + 1, 8));

  const colocar = (grid, palabra) => {
    const L = palabra.length;
    if (L > size) return false;
    // Prueba ambas orientaciones y varios intentos para evitar colisiones
    const dirs = Math.random() < 0.5 ? [0, 1] : [1, 0];
    for (const d of dirs) {
      const rowMax = d === 0 ? size - 1 : size - L;   // fila válida máxima
      const colMax = d === 0 ? size - L : size - 1;   // columna válida máxima
      for (let att = 0; att < 80; att++) {
        const row = Math.floor(Math.random() * (rowMax + 1));
        const col = Math.floor(Math.random() * (colMax + 1));
        let ok = true;
        for (let k = 0; k < L; k++) {
          const c = d === 0 ? grid[row][col + k] : grid[row + k][col];
          if (c && c !== palabra[k]) { ok = false; break; }
        }
        if (ok) {
          for (let k = 0; k < L; k++) { if (d === 0) grid[row][col + k] = palabra[k]; else grid[row + k][col] = palabra[k]; }
          return true;
        }
      }
    }
    return false;
  };

  // Intenta colocar todas; si alguna no cabe, amplía la rejilla (hasta 16) y reintenta
  let grid;
  while (true) {
    grid = Array.from({ length: size }, () => Array(size).fill(''));
    const falladas = [];
    validas.forEach((p) => { if (!colocar(grid, p)) falladas.push(p); });
    if (!falladas.length || size >= MAX) break;
    size = Math.min(size + 1, MAX);
  }
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' + (validas.some((p) => p.includes('Ñ')) ? 'Ñ' : '') + (validas.some((p) => p.includes('Ç')) ? 'Ç' : '');
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = abc[Math.floor(Math.random() * abc.length)];
  return { grid, size };
}

// ── Abrir el juego de una actividad publicada ────────────────────────
// Tipos antiguos que repiten a otros: se juegan con el motor nuevo sin tocar las actividades publicadas
const PJ_TX_UNIF = {
  completa: { es: 'Completa la frase.', ca: 'Completa la frase.', eu: 'Osatu esaldia.', en: 'Complete the sentence.' },
  detective: { es: '¿Cuál es la respuesta?', ca: 'Quina és la resposta?', eu: 'Zein da erantzuna?', en: 'What is the answer?' },
  numero: { es: '¿Qué número es?', ca: 'Quin número és?', eu: 'Zein zenbaki da?', en: 'Which number is it?' },
  coloca: { es: 'Coloca cada cosa en su sitio.', ca: 'Col·loca cada cosa al seu lloc.', eu: 'Jarri gauza bakoitza bere lekuan.', en: 'Put each thing in its place.' }
};
// Símbolo para una categoría cuyo nombre lo pide (archivos, piezas del ordenador…)
const PJ_SIMBOLOS = [[/imagen|imatge|foto|irudi|picture/i, 'imagen'], [/sonido|m[uú]sica|audio|soinu|sound/i, 'sonido'], [/texto|text|testu/i, 'texto'], [/v[ií]deo|bideo/i, 'video'],
  [/guardar|desar|gorde|store/i, 'disco'], [/ejecutar|executar|calcul|run/i, 'procesador'], [/temporal|mem[oò]ria|memory/i, 'memoria'], [/energ|indar|power/i, 'energia'], [/refriger|cool|hozte/i, 'ventilador'], [/gr[aà]fic|graphic/i, 'pantalla'], [/entrada|input|sarrera/i, 'entrada'], [/salida|sortida|output|irteera/i, 'salida']];
const PJ_NOMBRES_ZONA = { energia: 'Energía', graficos: 'Gráficos', refrigeracion: 'Refrigeración' };
const pjConSimbolo = (nombre) => { const t = PJ_NOMBRES_ZONA[nombre] || String(nombre); const s = PJ_SIMBOLOS.find(([re]) => re.test(t)); const n = t.charAt(0).toLocaleUpperCase() + t.slice(1); return s ? `ico:${s[1]}|${n}` : n; };
function pjUnificarBloque(b) {
  if (!b || typeof b !== 'object') return b;
  const d = b.datos && typeof b.datos === 'object' ? { ...b, ...b.datos } : b;
  if (b.tipo === 'construir_frase' && d.respuesta && !window.PJCorreccion) return { ...b, tipo: 'frases', datos: { modo: 'ordena', frases: [String(d.respuesta)] } };
  if (b.tipo === 'verdadero_falso') {
    const lista = (d.afirmaciones || d.preguntas || []).map((p) => ({ texto: p.texto || p.pregunta || p.enunciado, verdadero: !!(p.verdadero ?? p.correcta), explicacion: p.explicacion })).filter((p) => p.texto);
    return lista.length ? { ...b, tipo: 'vf_rapido', datos: { afirmaciones: lista, segundos: d.segundos || 30 } } : b;
  }
  if (!window.PJCorreccion || !PJCorreccion.REG.bx_elegir) return b;
  const lang = String(d.idioma || document.documentElement.lang || 'es').slice(0, 2).toLowerCase();
  const tx = (k) => PJ_TX_UNIF[k][lang] || PJ_TX_UNIF[k].es;
  const nuevo = (tipo, ejercicios) => (ejercicios.length ? { ...b, tipo, datos: { nombre: d.titulo || { es: 'Reto', ca: 'Repte', eu: 'Erronka', en: 'Challenge' }[lang] || 'Reto', ejercicios } } : b);
  const elegir = (pregunta, opciones, correcta, visual) => ({ pregunta, opciones: opciones.map(String), correcta, visual, lee: pregunta });
  // La respuesta puede venir como posición o como texto
  const posicion = (opciones, c) => (typeof c === 'number' && c >= 0 && c < opciones.length ? c : opciones.map(String).indexOf(String(c)));
  if (b.tipo === 'arrastrar') {
    const zonas = (d.zonas || d.destinos || []).map((z) => String(z && typeof z === 'object' ? z.id || z.texto : z));
    const items = (d.elementos || []).map((x) => {
      const p = x && typeof x === 'object' ? [x.texto || x.nombre, x.destino || x.zona] : String(x).split('|');
      const nombre = p.length > 2 ? p[1] : p[0], zona = (d.respuestas && d.respuestas[nombre]) || (p.length > 2 ? p[2] : p[1]);
      return [nombre, zonas.indexOf(String(zona))];
    });
    if (zonas.length < 2 || !items.length || items.some((x) => !x[0] || x[1] < 0)) return b;
    return nuevo('bx_colocar', [{ pregunta: d.instrucciones || tx('coloca'), destinos: zonas.map(pjConSimbolo), items, lee: d.instrucciones || tx('coloca') }]);
  }
  if (b.tipo === 'detective' || b.tipo === 'detective_matematico') {
    const op = d.opciones || [], c = posicion(op, d.correcta ?? d.respuesta);
    if (op.length < 2 || c < 0) return b;
    return nuevo('bx_elegir', [elegir(tx('detective'), op, c, { lineas: [d.historia].concat((d.pistas || []).map((p) => '• ' + p)).filter(Boolean) })]);
  }
  if (b.tipo === 'numero_misterioso' && d.numeroSecreto != null && Array.isArray(d.opciones) && d.opciones.map(Number).includes(Number(d.numeroSecreto))) {
    return nuevo('bx_elegir', [elegir(tx('numero'), d.opciones, d.opciones.map(Number).indexOf(Number(d.numeroSecreto)), { lineas: (d.pistas || []).map((p) => '• ' + p) })]);
  }
  if (b.tipo === 'escape_room') {
    const lista = (d.pruebas || []).map((p) => { const op = p.opciones || [], c = posicion(op, p.correcta); return op.length > 1 && c >= 0 ? elegir(p.pregunta, op, c) : null; });
    return lista.every(Boolean) ? nuevo('bx_elegir', lista) : b;
  }
  if (b.tipo === 'completar') {
    const frases = (d.frases || []).filter((f) => f && f.texto && f.respuesta != null);
    if (!frases.length || frases.length !== (d.frases || []).length) return b;
    const hueco = (f) => { const t = String(f.texto).replace(/_{2,}/, '…'); return t.length > 24 ? { lineas: [t] } : { grande: t }; };
    const todas = [...new Set(frases.map((f) => String(f.respuesta)))];
    // Números: se escriben. Palabras: se elige entre las opciones (las propias o las del resto de frases)
    if (frases.every((f) => /^-?\d+([.,]\d+)?$/.test(String(f.respuesta).trim()))) return nuevo('bx_numero', frases.map((f) => ({ pregunta: tx('completa'), respuesta: Number(String(f.respuesta).replace(',', '.')), visual: hueco(f), lee: f.texto })));
    const lista = frases.map((f) => {
      const otras = (f.opciones && f.opciones.length ? f.opciones : todas).map(String).filter((o) => o !== String(f.respuesta)).sort(() => Math.random() - 0.5).slice(0, 3);
      return otras.length ? elegir(tx('completa'), [String(f.respuesta)].concat(otras), 0, hueco(f)) : null;
    });
    return lista.every(Boolean) ? nuevo('bx_elegir', lista) : b;
  }
  if (b.tipo === 'clasificar_palabras' && !Number(d.segundos) && typeof datosClasificar === 'function') {
    const c = datosClasificar(d), cats = (c.cats || []).map(String);
    const items = (c.items || []).filter((x) => x.texto && x.categoria).map((x) => [x.texto, cats.findIndex((k) => k.toLowerCase() === String(x.categoria).toLowerCase())]);
    if (cats.length < 2 || cats.length > 4 || !items.length || items.some((x) => x[1] < 0)) return b;
    return nuevo('bx_colocar', [{ pregunta: d.instrucciones || tx('coloca'), destinos: cats.map(pjConSimbolo), items, lee: d.instrucciones || tx('coloca') }]);
  }
  return b;
}
function abrirJuego(act) {
  // Reconstruye las URLs de imagen guardadas partidas como enlace Markdown
  // (por el ':' de URLs como …/wiki/Special:Redirect/file/X.svg).
  if (act) pjSaneaImagenes(act);
  actividadActual = act || null;
  msgGuardar = '';
  prepararDestinoProgresoIO();
  if (window.pjSonido) pjSonido.abrir();
  const esCode = act && (act.tipo === 'code_blocks' || (act.contenido && act.contenido.tipo === 'code_blocks'));
  bloquesJuego = (act && act.contenido && act.contenido.bloques) ? act.contenido.bloques : [];
  if (esCode && window.PJMusic) { if (!pjMusicaActiva()) PJMusic.setSonido(false); else window.PJMusic.actividad('code'); }
  // RSP puede organizar una actividad en niveles/diapositivas. Se
  // convierten en una secuencia única para reutilizar todos los juegos del
  // reproductor y conservar el avance pantalla a pantalla.
  const contenidoNiveles = act && act.contenido && (act.contenido.niveles || act.contenido.diapositivas);
  const niveles = (act && (act.subapartados || act.niveles || contenidoNiveles)) || [];
  if (!esCode && niveles.length) {
    bloquesJuego = niveles.slice().sort((a, b) => Number(a.orden || 0) - Number(b.orden || 0)).flatMap((n, i) => {
      // Las diapositivas antiguas pueden guardar contenido como JSON string,
      // como objeto con bloques o directamente como un bloque.
      let contenido = n.contenido || n;
      if (typeof contenido === 'string') {
        try { contenido = JSON.parse(contenido); } catch (_) { contenido = { tipo: 'texto', contenido }; }
      }
      if (!contenido || typeof contenido !== 'object') contenido = {};
      const bloques = Array.isArray(contenido.bloques)
        ? contenido.bloques
        : (contenido.tipo ? [contenido] : []);
      // Cada unidad empieza con una sola pantalla de inicio. La primera usa la portada de la
      // actividad. Solo hay pantallas de texto si el autor ha escrito texto.
      const inicio = { tipo: 'portada', nivelIndex: i, unidad: i + 1, tit: n.titulo || act.titulo || 'Actividad', desc: n.descripcion || '', cat: act.categoria || 'General' };
      return [...(i ? [inicio] : []), ...bloques.map(b => ({ ...b, nivelIndex: i }))];
    });
  }
  // Cobertura adicional para bloques reconstruidos desde contenido en string.
  if (!esCode) pjSaneaImagenes(bloquesJuego);
  if (!esCode) bloquesJuego = pjCompactarTextos(bloquesJuego.map(pjUnificarBloque));
  if (!esCode && !bloquesJuego.length) { juniorAviso('Esta actividad aún no tiene contenido jugable.', 'error'); return; }
  pantallas = [];
  kpEstado = [];
  const tit = act.titulo || 'Mi actividad';
  const desc = act.descripcion || '';
  const cat = act.categoria || 'General';
  if (window.PJMusic) window.PJMusic.actividad(cat); // música según la asignatura
  const edad = act.edad_recomendada || '6-12';
  const dif = act.dificultad || 'media';
  const tiempo = act.tiempo_estimado || 10;
  const etapa = window.PJModalidades ? window.PJModalidades.etapaDeEdad(edad) : 'primaria';
  document.body.dataset.pjEtapa = etapa;
  document.getElementById('game-page')?.setAttribute('data-pj-etapa', etapa);

  pantallas.push({ tipo: 'portada', tit, desc, cat, edad, dif, tiempo });
  kpEstado.push({});

  // Placeta Junior Code: un reto (pantalla code) por ejercicio, con evolución
  if (esCode) {
    const c = act.contenido || {};
    const ejercicios = (window.PJCode && PJCode.obtenerEjercicios) ? PJCode.obtenerEjercicios(c) : [];
    if (!ejercicios.length) {
      juniorAviso('Esta actividad no tiene ejercicios de código.', 'error');
      return;
    }
    // Pantalla de explicación de la actividad (si la hay)
    if (c.explicacion) {
      pantallas.push({ tipo: 'code_explica', bi: 0, explicacion: c.explicacion });
      kpEstado.push({});
    }
    // Una pantalla por ejercicio (evolución progresiva)
    ejercicios.forEach((ej, i) => {
      pantallas.push({
        tipo: 'code',
        bi: 0,
        ejercicio: i,
        total_ejercicios: ejercicios.length,
        identificador: ej.identificador || '',
        titulo: ej.titulo || ('Ejercicio ' + (i + 1)),
        etapa: ej.etapa || '',
        dificultad: ej.dificultad || '',
        explicacion: ej.explicacion || '',
        objetivo_texto: ej.objetivo_texto || 'Lleva a Candela hasta la estrella.',
        escenario: ej.escenario || { tipo: 'cuadricula', ancho: 6, alto: 6 },
        inicio: ej.inicio || { x: 0, y: 0, direccion: 'derecha' },
        objetivo: ej.objetivo || {},
        permitidos: PJCode.bloquesPermitidos(act, i),
        max_bloques: ej.max_bloques || null,
        pistas: ej.pistas || []
      });
      kpEstado.push({ programa: [], superado: false, resultado: null });
    });
    // Si hay una partida en curso guardada, se retoma el programa del ejercicio en curso
    const guardada = window.PJPartidas ? PJPartidas.get(act.id) : null;
    if (guardada && guardada.code && kpEstado[pantallaIdx]) {
      kpEstado[pantallaIdx].programa = guardada.code.programa || [];
    }
  } else {
    bloquesJuego.forEach((raw, bi) => { const b=adaptarInteractivo(raw);
      if (PJ_JUEGOS_MAT.has(b.tipo)) {
        pantallas.push({ tipo: 'juego_matematico', bi });
        kpEstado.push(crearEstadoJuegoMatematico(b));
      } else if (b.tipo === 'test') {
        (b.preguntas || []).forEach((p, pi) => {
          pantallas.push({ tipo: 'test', bi, pi, nPreg: b.preguntas.length });
          kpEstado.push({ respondida: false, sel: null, acierto: null });
        });
      } else if (b.tipo === 'portada') {
        pantallas.push({ ...b, bi });
        kpEstado.push({});
      } else if (b.tipo === 'texto') {
        pantallas.push({ tipo: 'texto', bi });
        kpEstado.push({});
      } else if (b.tipo === 'esquema') {
        pantallas.push({ tipo: 'esquema', bi });
        kpEstado.push({});
      } else if (['secuencia_visual', 'ordenar_imagenes'].includes(b.tipo)) {
        const items = Array.isArray(b.items) ? b.items : (Array.isArray(b.imagenes) ? b.imagenes : (Array.isArray(b.datos?.items) ? b.datos.items : []));
        pantallas.push({ tipo: 'secuencia', bi, items });
        kpEstado.push({ seleccion: [], respondida: false, acierto: null });
      } else if (b.tipo === 'trazo') {
        pantallas.push({ tipo: 'trazo', bi });
        kpEstado.push({ trazoHecho: false, respondida: false, acierto: null });
      } else if (b.tipo === 'code_retos') {
        const retos = b.retos || b.datos?.retos || [];
        retos.forEach((reto, ri) => {
          pantallas.push({ tipo: 'code_reto', bi, ri, n: retos.length });
          kpEstado.push({ respondida: false, acierto: null });
        });
      } else if (b.tipo === 'code_blocks' && window.PJCode) {
        const ejercicios = PJCode.obtenerEjercicios(b);
        ejercicios.forEach((ej, i) => {
          pantallas.push({
            tipo: 'code',
            bi,
            ejercicio: i,
            total_ejercicios: ejercicios.length,
            identificador: ej.identificador || '',
            titulo: ej.titulo || `Ejercicio ${i + 1}`,
            etapa: ej.etapa || '',
            dificultad: ej.dificultad || '',
            explicacion: ej.explicacion || '',
            objetivo_texto: ej.objetivo_texto || 'Lleva a Candela hasta la estrella.',
            escenario: ej.escenario || { tipo: 'cuadricula', ancho: 6, alto: 6 },
            inicio: ej.inicio || { x: 0, y: 0, direccion: 'derecha' },
            objetivo: ej.objetivo || {},
            permitidos: PJCode.bloquesPermitidos({ contenido: b }, i),
            max_bloques: ej.max_bloques || null,
            pistas: ej.pistas || []
          });
          kpEstado.push({ programa: [], superado: false, resultado: null });
        });
      } else if (window.PJCorreccion && PJCorreccion.puede(b)) {
        // Ejercicios de texto con corrección básica (dos intentos y «casi»)
        PJCorreccion.crear(b).forEach((x) => { pantallas.push(Object.assign({ tipo: 'lc', bi }, x.s)); kpEstado.push(x.e); });
      } else if (b.tipo === 'sopa_letras') {
        const { grid, size } = generarSopa(b.palabras, b.tamano);
        pantallas.push({ tipo: 'sopa', bi, grid, size });
        kpEstado.push({ encontradas: {}, sel: [], foundCells: [], error: false, toqueInicio: null });
      } else if (b.tipo === 'relacionar') {
        const n = (b.pares || []).length;
        const indices = Array.from({ length: n }, (_, k) => k);
        pantallas.push({ tipo: 'relacionar', bi });
        kpEstado.push({ izq: null, hechas: {}, escrito: {}, ordenIzq: shuffleArr(indices), ordenDer: shuffleArr(indices) });
      } else if (b.tipo === 'ordenar') {
        pantallas.push({ tipo: 'ordenar', bi });
        kpEstado.push({ orden: shuffleArr((b.items || []).map((_, k) => k)), hechas: 0 });
      } else if (b.tipo === 'completar') {
        pantallas.push({ tipo: 'completar', bi });
        kpEstado.push({ estado: {} });
      } else if (window.PJPNueva && PJPNueva.TIPOS.has(b.tipo) && !(b.tipo === 'calculo_mental' && Array.isArray(b.sumas) && b.sumas.length)) {
        // Primaria Nueva: conserva el cálculo mental legado cuando usa sumas[].
        PJPNueva.crear(b).forEach((x) => { pantallas.push(Object.assign({ tipo: 'pn-nueva', bi }, x.s)); kpEstado.push(x.e); });
      } else if (b.tipo === 'calculo_mental') {
        (b.sumas || []).forEach((s, si) => {
          const a = Number(s.a) || 0, bb = Number(s.b) || 0;
          const op = operacionDe(s, b);
          const correcta = calcularResultado(a, bb, op);
          const opciones = b.modo === 'opciones' ? generarOpcionesCalculo(correcta) : [];
          pantallas.push({ tipo: 'calculo', bi, si, n: (b.sumas || []).length, op, vertical: !!b.vertical, llevadas: b.llevadas !== false });
          kpEstado.push({ respondida: false, sel: null, acierto: null, opciones, correcta });
        });
      } else if (b.tipo === 'problemas') {
        // Formato retirado temporalmente: no crea pantallas para estos ejercicios.
        return;
      } else if (b.tipo === 'problemas_legacy_disabled') {
        const probs = (b.problemas || []).filter(p => String(p.enunciado || '').trim() || String(p.frase || '').trim());
        probs.forEach((p, pi) => {
          const correcta = Number(p.respuesta) || 0;
          const opciones = b.modo === 'opciones' ? generarOpcionesCalculo(correcta) : [];
          pantallas.push({ tipo: 'problema', bi, pi, n: probs.length });
          kpEstado.push({ respondida: false, sel: null, acierto: null, opciones, correcta });
        });
      } else if (b.tipo === 'mapa_mundi') {
        const paises = (b.paises || []).map(p => String(p).trim()).filter(Boolean).filter(p => window.MAPA_MUNDI && MAPA_MUNDI.paises[p]);
        const preg = (b.preguntas && b.preguntas.length) ? b.preguntas : paises.map(p => ({ pide: 'Haz clic en ' + p, correcta: p }));
        (preg || []).forEach((q, qi) => {
          const corr = String(q.correcta || '').trim();
          if (!window.MAPA_MUNDI || !MAPA_MUNDI.paises[corr]) return;
          pantallas.push({ tipo: 'mapa', bi, qi, n: (preg || []).length, paises, pide: q.pide || ('Haz clic en ' + corr), correcta: corr, correctaEn: MAPA_MUNDI.paises[corr] });
          kpEstado.push({ respondida: false, acierto: null, sel: null });
        });
      } else if (b.tipo === 'mapa_espana') {
        const modoEsp = (b.modo === 'comunidades') ? 'comunidades' : 'provincias';
        const candidatos = (b.objetivos || []).map(o => String(o).trim()).filter(Boolean);
        const objs = (window.MAPA_MUNDI ? candidatos.map(o => ({ cod: MAPA_MUNDI.codigoEspana(modoEsp, o) })).filter(r => r.cod).map(r => ({ cod: r.cod, name: MAPA_MUNDI.nombreEspana(modoEsp, r.cod) })) : []);
        const preg = (b.preguntas && b.preguntas.length) ? b.preguntas : objs.map(r => ({ pide: 'Haz clic en ' + r.name, correctaCod: r.cod, correctaEn: r.name }));
        (preg || []).forEach((q, qi) => {
          const corrCod = q.correctaCod || (objs[qi] && objs[qi].cod);
          if (!corrCod) return;
          pantallas.push({ tipo: 'espana', modo: modoEsp, qi, n: (preg || []).length, pide: q.pide || ('Haz clic en ' + q.correctaEn), correctaCod: corrCod, correctaEn: q.correctaEn || MAPA_MUNDI.nombreEspana(modoEsp, corrCod) });
          kpEstado.push({ respondida: false, acierto: null, sel: null });
        });
      } else if (b.tipo === 'mecanografia') {
        const items = (b.palabras || b.items || (b.texto ? [b.texto] : [])).map(x => String(x).trim()).filter(Boolean);
        items.forEach((target, mi) => {
          pantallas.push({ tipo: 'meca', mi, n: items.length, target });
          kpEstado.push({ typed: '', respondida: false, acierto: null });
        });
      } else if (b.tipo === 'numero_bloques') {
        const modoNb = ['sumar', 'restar', 'construir', 'contar'].includes(b.modo) ? b.modo : 'contar';
        const ejesNb = (b.ejercicios && b.ejercicios.length) ? b.ejercicios : [{}];
        ejesNb.forEach((ej, ei) => {
          const aNb = Math.max(0, Math.min(12, Number(ej.a) || 0));
          const bNb = Math.max(0, Math.min(12, Number(ej.b) || 0));
          let correctoNb, preguntaNb, piezasNb = [];
          if (modoNb === 'sumar') { correctoNb = aNb + bNb; preguntaNb = '¿Cuánto es ' + aNb + ' + ' + bNb + '?'; }
          else if (modoNb === 'restar') { correctoNb = Math.max(0, aNb - bNb); preguntaNb = '¿Cuánto es ' + aNb + ' − ' + bNb + '?'; }
          else if (modoNb === 'construir') {
            correctoNb = Math.max(1, Math.min(20, Number(ej.objetivo ?? ej.a ?? 5) || 5));
            preguntaNb = 'Construye el número ' + correctoNb + ' con cubos';
            piezasNb = (Array.isArray(ej.piezas) && ej.piezas.length)
              ? ej.piezas.map(Number).filter(v => v > 0 && v <= correctoNb)
              : nbPiezas(correctoNb);
            if (!piezasNb.includes(1)) piezasNb = [1].concat(piezasNb);
          }
          else { correctoNb = Math.max(1, Math.min(20, Number(ej.objetivo ?? ej.a ?? 5) || 5)); preguntaNb = '¿Cuántos cubos hay?'; }
          const opsNb = (modoNb === 'construir')
            ? []
            : ((Array.isArray(ej.opciones) && ej.opciones.length) ? ej.opciones.map(Number).filter(v => !isNaN(v)) : nbOpciones(correctoNb));
          pantallas.push({ tipo: 'nb', modo: modoNb, ei, n: ejesNb.length, a: aNb, b: bNb, objetivo: (modoNb === 'construir' || modoNb === 'contar') ? correctoNb : 0, correcto: correctoNb, opciones: opsNb.length ? opsNb : nbOpciones(correctoNb), piezas: piezasNb, preguntaNb });
          kpEstado.push({ contador: 0, historia: [], respondida: false, acierto: null, sel: null, aviso: '' });
        });
      } else if (window.PJPrimaria && PJPrimaria.TIPOS.has(b.tipo)) {
        // Tipos clásicos de Primaria (js/actividades/primaria-clasica.js): una pantalla por reto
        PJPrimaria.crear(b).forEach((x) => { pantallas.push(Object.assign({ tipo: 'pp', bi }, x.s)); kpEstado.push(x.e); });
      } else if (['arrastrar','buscar','detective','laboratorio','construccion','presupuesto','dinero_euro','construir_frase','clasificar_palabras','completar_palabra','cazador_errores','lectura_interactiva','exploracion','simulacion','historia_interactiva','memoria','sonido','codigo_secreto','escape_room'].includes(b.tipo) && (b.datos || b.palabras || b.texto || b.escenas || b.elementos || b.categorias)) {
        pantallas.push({ tipo: 'interactivo', bi, nivelIndex: b.nivelIndex });
        kpEstado.push({ respondida: false, seleccion: [], lanzamientos: [], gastado: 0, clasificarIndice: 0, clasificarRespuestas: {} });
      }
    });
    // Propaga el nivel a todas las pantallas generadas por sus bloques.
    pantallas.forEach((s) => {
      if (s.nivelIndex == null && s.bi != null && bloquesJuego[s.bi]) {
        s.nivelIndex = bloquesJuego[s.bi].nivelIndex;
      }
    });
  }

  // Sin ningún ejercicio no hay partida: antes se mostraba «¡Lo has conseguido!» con 0 puntos
  if (!pantallas.some((s) => s.tipo !== 'portada')) { juniorAviso('Esta actividad no está disponible todavía.', 'error'); return; }
  pantallas.push({ tipo: 'final', tit, cat });
  kpEstado.push({});
  kpScore = { verdes: 0, rojos: 0 };
  kpCelebrado = false;
  pantallaIdx = 0;
  // Restaurar partida en curso guardada localmente (retomar donde se dejó)
  const clavePartida = act && act._unidadIndex != null ? `${act._actividadId || act.id}::unidad::${act._unidadIndex}` : (act && act.id);
  const partida = (window.PJPartidas && clavePartida) ? PJPartidas.get(clavePartida) : null;
  if (partida && !partida.completada && partida.pantallaIdx) {
    try {
      // Si el índice guardado ya era el resumen, se vuelve a mostrar para
      // consolidar los puntos; en cualquier otro caso se retoma lo guardado.
      const guardadoIdx = Math.max(1, Number(partida.pantallaIdx) || 1);
      const idx = guardadoIdx >= pantallas.length - 1
        ? pantallas.length - 1
        : Math.min(guardadoIdx, Math.max(1, pantallas.length - 2));
      pantallaIdx = idx;
      // Solo se retoma si la actividad no ha cambiado desde que se guardó (misma secuencia de pantallas);
      // cada pantalla conserva los campos nuevos que falten en lo guardado.
      if (Array.isArray(partida.kpEstado) && partida.kpEstado.length === kpEstado.length && (!partida.huella || partida.huella === pjHuellaPantallas())) {
        kpEstado = partida.kpEstado.map((g, i) => (g && typeof g === 'object' && kpEstado[i] && typeof kpEstado[i] === 'object' && !Array.isArray(g) ? Object.assign({}, kpEstado[i], g) : (g == null ? kpEstado[i] : g)));
      }
      kpScore = { verdes: Number(partida.kpScore?.verdes) || 0, rojos: Number(partida.kpScore?.rojos) || 0 };
    } catch (e) { /* si algo falla, se empieza de cero */ }
  }
  // Página completa (no popup): renderiza el juego en su propia página
  const gamePage = document.getElementById('game-page');
  if (gamePage) {
    gamePage.innerHTML = '<div id="player-content"></div>';
    pjAplicarTema(gamePage, act);
    // Si veníamos del detalle, lo cerramos para que el juego abra en su propia página
    window.__pjDesdeDetalle = document.body.classList.contains('mostrando-detalle');
    document.body.classList.remove('mostrando-detalle');
    document.body.classList.add('mostrando-juego');
  }
  asegurarFeedback();
  let preferenciasGuardadas = false;
  try {
    const preferencias = JSON.parse(localStorage.getItem('junior_acc_web') || 'null');
    preferenciasGuardadas = !!preferencias && typeof preferencias === 'object';
  } catch (e) { /* sin preferencias guardadas */ }
  if (preferenciasGuardadas && act && act._autoTrad && window.PJAutoTraduccion) {
    // Pantalla de carga mientras se traduce todo lo que el motor va a enseñar
    // La pantalla de carga de marca sigue puesta (con «Traduciendo la actividad…») hasta tenerlo todo
    PJAutoTraduccion.pantalla(true, act._autoTrad);
    const tope = new Promise((r) => setTimeout(r, 8000));
    Promise.race([pjPrecalentarTraduccion(), tope]).catch(() => {}).then(() => { if (actividadActual === act) renderPantalla(); PJAutoTraduccion.pantalla(false); });
  } else if (preferenciasGuardadas || (act && act._sinSelector)) renderPantalla();
  else mostrarSelectorEscritura();
  try { if (act && act.id && !act._preview && !location.search.includes('jugar=')) history.pushState(null, '', '/?jugar=' + encodeURIComponent(act.id)); } catch (e) { /* sin historial */ }
}

function generarOpcionesCalculo(correcta) {
  const opts = new Set([correcta]);
  let tries = 0;
  while (opts.size < 3 && tries < 120) {
    const d = Math.max(2, Math.round(Math.abs(correcta) * 0.2) + 1);
    const cand = Math.max(0, correcta + (Math.random() < 0.5 ? -1 : 1) * (Math.floor(Math.random() * d) + 1));
    opts.add(cand);
    tries++;
  }
  const arr = [...opts];
  while (arr.length < 3) arr.push(Math.max(0, correcta + arr.length));
  return shuffleArr(arr);
}

// ── Operaciones matemáticas (suma, resta, multiplicación, división) ─
function opSimbolo(op) { return ({ suma: '+', resta: '−', multiplicacion: '×', division: '÷' })[op] || '+'; }
function operacionDe(s, b) { return (s && s.op) || (b && b.operacion) || 'suma'; }
function calcularResultado(a, b, op) {
  a = Number(a) || 0; b = Number(b) || 0;
  if (op === 'resta') return a - b;
  if (op === 'multiplicacion') return a * b;
  if (op === 'division') return b === 0 ? 0 : a / b;
  return a + b;
}
// Coloca una suma o resta en vertical, con las llevadas pintadas encima (solo suma)
function verticalOperacionHTML(a, b, op, conLlevadas) {
  const nA = Number(a), nB = Number(b);
  if (isNaN(nA) || isNaN(nB) || nA < 0 || nB < 0 || !Number.isInteger(nA) || !Number.isInteger(nB)) return null;
  const signo = opSimbolo(op);
  const A = String(nA).split(''), B = String(nB).split('');
  const maxLen = Math.max(A.length, B.length);
  const total = maxLen + 1;
  const pad = (arr) => { const out = []; for (let i = 0; i < total - arr.length; i++) out.push(''); return out.concat(arr); };
  const cA = pad(A);
  const cB = pad(B);
  cB[total - 1 - B.length] = signo;
  const cCarry = new Array(total).fill('');
  if (op === 'suma' && conLlevadas) {
    let carry = 0;
    for (let k = 0; k < maxLen; k++) {
      const ia = A.length - 1 - k, ib = B.length - 1 - k;
      const va = ia >= 0 ? Number(A[ia]) : 0, vb = ib >= 0 ? Number(B[ib]) : 0;
      const sum = va + vb + carry;
      carry = Math.floor(sum / 10);
      if (carry > 0 && k + 1 < maxLen) cCarry[total - 2 - k] = String(carry);
    }
  }
  const fila = (cells, cls) => `<div class="kp-vrow ${cls || ''}">${cells.map(c => `<span class="kp-vcell ${cls || ''}">${c === '' ? '' : c}</span>`).join('')}</div>`;
  let html = '<div class="kp-vertical">';
  if (cCarry.some(c => c !== '')) html += fila(cCarry, 'kp-vcarry');
  html += fila(cA, '');
  html += fila(cB, '');
  let line = '<div class="kp-vrow">';
  for (let i = 0; i < total; i++) line += `<span class="kp-vcell ${i === 0 ? 'kp-vblank' : 'kp-vline'}"></span>`;
  line += '</div>';
  html += line + '</div>';
  return html;
}

// Datos esperados de una operación vertical (dígitos por columna)
function verticalDatosEsperados(a, b, op, llevadas) {
  const nA = Number(a) || 0, nB = Number(b) || 0;
  const resultado = Math.abs(calcularResultado(nA, nB, op));
  const A = String(nA).split(''), B = String(nB).split('');
  const maxLen = Math.max(A.length, B.length);
  const resLen = Math.max(maxLen, String(resultado).length);
  const total = resLen + 1;
  const res = new Array(total).fill('');
  const resDig = String(resultado).split('');
  for (let k = 0; k < resDig.length; k++) res[total - 1 - k] = resDig[resDig.length - 1 - k];
  const carries = new Array(total).fill('');
  if (op === 'suma' && llevadas) {
    let carry = 0;
    for (let k = 0; k < resLen; k++) {
      const ia = A.length - 1 - k, ib = B.length - 1 - k;
      const va = ia >= 0 ? Number(A[ia]) : 0, vb = ib >= 0 ? Number(B[ib]) : 0;
      const sum = va + vb + carry;
      carry = Math.floor(sum / 10);
      const col = total - 2 - k;
      if (col >= 1) carries[col] = carry > 0 ? String(carry) : '';
    }
  }
  return { carries, res, total };
}
// Operación vertical interactiva: el niño escribe cada dígito del resultado
// y, en las sumas, las llevadas encima de cada columna.
function verticalOperacionInputHTML(a, b, op, conLlevadas, prefix) {
  const nA = Number(a), nB = Number(b);
  if (isNaN(nA) || isNaN(nB) || nA < 0 || nB < 0 || !Number.isInteger(nA) || !Number.isInteger(nB)) return null;
  if (!Number.isInteger(calcularResultado(nA, nB, op))) return null;
  if (op === 'resta' && nA < nB) return null;
  const signo = opSimbolo(op);
  const datos = verticalDatosEsperados(nA, nB, op, conLlevadas);
  const total = datos.total;
  const A = String(nA).split(''), B = String(nB).split('');
  const pad = (arr) => { const out = []; for (let i = 0; i < total - arr.length; i++) out.push(''); return out.concat(arr); };
  const cA = pad(A);
  const cB = pad(B);
  cB[total - 1 - B.length] = signo;
  const cell = (c) => `<span class="kp-vcell">${c === '' ? '' : c}</span>`;
  const inp = (kind, col) => `<input class="kp-vinput-cell kp-vinput-${kind}" data-kind="${kind}" data-col="${col}" data-prefix="${prefix}" type="text" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="${kind === 'carry' ? 'Llevada' : 'Dígito del resultado'} ${col}" />`;
  let html = `<div class="kp-vertical kp-vertical-input" data-a="${nA}" data-b="${nB}" data-op="${op}" data-llevadas="${conLlevadas ? '1' : '0'}">`;
  if (op === 'suma' && conLlevadas) {
    html += '<div class="kp-vrow">';
    for (let i = 0; i < total; i++) {
      if (i === 0 || i === total - 1) html += '<span class="kp-vcell kp-vblank"></span>';
      else html += inp('carry', i);
    }
    html += '</div>';
  }
  html += `<div class="kp-vrow">${cA.map(cell).join('')}</div>`;
  html += `<div class="kp-vrow">${cB.map(cell).join('')}</div>`;
  html += '<div class="kp-vrow">';
  for (let i = 0; i < total; i++) html += `<span class="kp-vcell ${i === 0 ? 'kp-vblank' : 'kp-vline'}"></span>`;
  html += '</div>';
  html += '<div class="kp-vrow">';
  for (let i = 0; i < total; i++) {
    if (i === 0) html += '<span class="kp-vcell kp-vblank"></span>';
    else html += inp('res', i);
  }
  html += '</div>';
  html += '</div>';
  return html;
}
// Comprueba todas las operaciones verticales del documento y pinta cada celda.
function verificarVerticales(root) {
  const grids = (root || document).querySelectorAll('.kp-vertical-input');
  let allOk = true;
  grids.forEach(g => {
    const datos = verticalDatosEsperados(Number(g.dataset.a), Number(g.dataset.b), g.dataset.op || 'suma', g.dataset.llevadas === '1');
    g.querySelectorAll('.kp-vinput-cell').forEach(inp => {
      const kind = inp.dataset.kind, col = Number(inp.dataset.col);
      const val = inp.value.trim();
      const expected = kind === 'carry' ? datos.carries[col] : datos.res[col];
      const ok = (expected === '') ? (val === '' || val === '0') : (val === expected);
      inp.classList.toggle('ok', ok);
      inp.classList.toggle('bad', !ok);
      if (!ok) allOk = false;
    });
  });
  return allOk;
}

const PJ_NAV = { es: ['Atrás', 'Continuar', 'Música', 'Ficha en papel (profesorado)', 'Elegir otra unidad'], ca: ['Enrere', 'Continuar', 'Música', 'Fitxa en paper (professorat)', 'Triar una altra unitat'], eu: ['Atzera', 'Jarraitu', 'Musika', 'Paperezko fitxa (irakasleak)', 'Beste unitate bat aukeratu'], en: ['Back', 'Continue', 'Music', 'Paper worksheet (teachers)', 'Choose another unit'] };
function pjNavTexto(i) { let l = 'es'; try { l = String(JSON.parse(localStorage.getItem('junior_acc_web') || '{}').idioma || 'es'); } catch (e) { /* ok */ } return (PJ_NAV[l === 'val' ? 'ca' : l] || PJ_NAV.es)[i]; }
/* El botón dice «Saltar» mientras quede algo por responder; al resolverlo pasa a «Continuar» */
const PJ_SALTAR = { es: 'Saltar', ca: 'Saltar', eu: 'Saltatu', en: 'Skip' };
function pjPendiente(s, e) {
  if (!s || !e || s.tipo === 'portada' || s.tipo === 'final') return false;
  if (e.respondida) return false;
  const b = bloquesJuego[s.bi] || {}, todos = (lista, hecho) => !(lista || []).every((_, j) => hecho(j));
  if (s.tipo === 'sopa') return Object.keys(e.encontradas || {}).length < (b.palabras || []).length;
  if (s.tipo === 'relacionar') return todos(b.pares, (j) => (e.hechas || {})[j] || (e.escrito || {})[j] === 'ok');
  if (s.tipo === 'ordenar') return e.hechas < (b.items || []).length;
  if (s.tipo === 'completar') return todos(b.frases, (j) => (e.estado || {})[j] === 'ok');
  if (s.tipo === 'code') return !e.superado;
  return e.respondida === false;
}
function pjPintarPie() {
  const boton = document.querySelector('#player-content .kp-continuar');
  if (!boton) return;
  let l = 'es'; try { l = String(JSON.parse(localStorage.getItem('junior_acc_web') || '{}').idioma || 'es'); } catch (e) { /* ok */ }
  const falta = pjPendiente(pantallas[pantallaIdx], kpEstado[pantallaIdx]);
  const texto = falta ? PJ_SALTAR[l === 'val' ? 'ca' : l] || PJ_SALTAR.es : pjNavTexto(1);
  boton.classList.toggle('kp-saltar', falta);
  boton.setAttribute('aria-label', texto);
  const b = boton.querySelector('b'); if (b && b.textContent !== texto) b.textContent = texto;
}
['click', 'input', 'keyup', 'pointerup'].forEach((tipo) => document.addEventListener(tipo, () => setTimeout(pjPintarPie, 30)));
function pjMusicaActiva() { try { const m = localStorage.getItem('pj-musica'); return m !== '0' && m !== 'no'; } catch (e) { return true; } }
function pjAlternarMusica(boton) {
  const si = !pjMusicaActiva();
  try { localStorage.setItem('pj-musica', si ? 'si' : 'no'); } catch (e) { /* ok */ }
  boton.setAttribute('aria-pressed', String(si));
  if (!window.PJMusic) return;
  PJMusic.setSonido(si);
  if (si) { const code = actividadActual && (actividadActual.tipo === 'code_blocks' || actividadActual.contenido?.tipo === 'code_blocks'); PJMusic.actividad(code ? 'code' : actividadActual?.categoria || ''); }
}

// Contenido de una pantalla (sin la barra superior)
// Colores propios de una actividad (p. ej. los de su cuadernillo): contenido.tema = { fondo, principal, tinta, acento }
function pjAplicarTema(el, act) {
  const tema = act && act.contenido && act.contenido.tema;
  el.classList.toggle('pj-tema', !!tema);
  ['fondo', 'principal', 'tinta', 'acento'].forEach((k) => {
    const v = tema && /^#[0-9a-f]{3,8}$/i.test(tema[k]) ? tema[k] : '';
    if (v) el.style.setProperty('--pjb-' + k, v); else el.style.removeProperty('--pjb-' + k);
  });
}

function pjCuerpoPantalla(s, est) {
  let cuerpo = '';
  if (s.tipo === 'portada') cuerpo = screenPortada(s);
  else if (s.tipo === 'texto') cuerpo = screenTexto(s, est);
  else if (s.tipo === 'esquema') cuerpo = screenEsquema(s, est);
  else if (s.tipo === 'secuencia') cuerpo = screenSecuencia(s, est);
  else if (s.tipo === 'trazo') cuerpo = screenTrazo(s, est);
  else if (s.tipo === 'code_reto') cuerpo = screenCodeReto(s, est);
  else if (s.tipo === 'test') cuerpo = screenTest(s, est);
  else if (s.tipo === 'sopa') cuerpo = screenSopa(s, est);
  else if (s.tipo === 'relacionar') cuerpo = screenRelacionar(s, est);
  else if (s.tipo === 'ordenar') cuerpo = screenOrdenar(s, est);
  else if (s.tipo === 'completar') cuerpo = screenCompletar(s, est);
  else if (s.tipo === 'calculo') cuerpo = screenCalculo(s, est);
  else if (s.tipo === 'problema') cuerpo = screenProblema(s, est);
  else if (s.tipo === 'mapa') cuerpo = screenMapa(s, est);
  else if (s.tipo === 'espana') cuerpo = screenEspana(s, est);
  else if (s.tipo === 'meca') cuerpo = screenMeca(s, est);
  else if (s.tipo === 'nb') cuerpo = screenNB(s, est);
  else if (s.tipo === 'juego_matematico') cuerpo = screenJuegoMatematico(s, est);
  else if (s.tipo === 'code') cuerpo = screenCode(s, est);
  else if (s.tipo === 'code_explica') cuerpo = screenCodeExplica(s);
  else if (s.tipo === 'interactivo') cuerpo = screenInteractive(s, est);
  else if (s.tipo === 'pp') cuerpo = PJPrimaria.render(s, est);
  else if (s.tipo === 'pn-nueva') cuerpo = PJPNueva.render(s, est);
  else if (s.tipo === 'lc') cuerpo = PJCorreccion.render(s, est);
  return cuerpo;
}

// Traducción automática: antes de enseñar la actividad se pintan todas sus pantallas en memoria
// y se traducen de una vez, para que ninguna aparezca en castellano al avanzar.
async function pjPrecalentarTraduccion() {
  const l = actividadActual && actividadActual._autoTrad;
  if (!l || !window.PJAutoTraduccion || !PJAutoTraduccion.precalentar) return;
  const guardado = pantallaIdx, htmls = [];
  pantallas.forEach((s, i) => {
    if (!s || s.tipo === 'final' || s.tipo === 'code' || s.tipo === 'code_reto') return;
    try { pantallaIdx = i; htmls.push(pjCuerpoPantalla(s, kpEstado[i] || {})); } catch (e) { /* esa pantalla se traducirá al verla */ }
  });
  pantallaIdx = guardado;
  await PJAutoTraduccion.precalentar(htmls.join(''), l);
}

function renderPantalla() {
  const s = pantallas[pantallaIdx];
  const est = kpEstado[pantallaIdx] || {};
  const progNivel = (window.PJProgreso ? PJProgreso.estado().nivel : 1);
  let cuerpo = s.tipo === 'final' ? '' : pjCuerpoPantalla(s, est);
  if (s.tipo === 'final') { cuerpo = screenFinal(s); if (!kpCelebrado) { kpCelebrado = true; if (window.PJProgreso) { PJProgreso.sumar(kpScore.verdes, kpScore.rojos); try { window.dispatchEvent(new CustomEvent('pj:progreso')); } catch (e) { /* ok */ } } lluviaConfetti(); if (window.pjSonido) pjSonido.victoria(); } }
  ocultarFeedback();
  destruirMapas();
  // Guardar la partida localmente (retomar más tarde)
  guardarPartidaLocal();
  const total = pantallas.length;
  const pct = total > 1 ? Math.round((pantallaIdx / (total - 1)) * 100) : 0;
  const tipoPantalla = s.tipo || 'actividad';
  let etiqueta;
  if (s.tipo === 'test') etiqueta = 'Pregunta ' + (s.pi + 1) + ' de ' + s.nPreg;
  else if (s.tipo === 'calculo') etiqueta = 'Cálculo ' + (s.si + 1) + ' de ' + s.n;
  else if (s.tipo === 'problema') etiqueta = 'Problema ' + (s.pi + 1) + ' de ' + s.n;
  else if (s.tipo === 'lc') etiqueta = 'Reto ' + (s.qi + 1) + ' de ' + s.n;
  else if (s.tipo === 'pp') etiqueta = 'Reto ' + ((s.qi || 0) + 1) + ' de ' + (s.n || 1);
  else if (s.tipo === 'code') etiqueta = 'Ejercicio ' + (s.ejercicio + 1) + ' de ' + s.total_ejercicios;
  else if (s.tipo === 'code_explica') etiqueta = '¿Cómo se juega?';
  else if (s.tipo === 'final') etiqueta = '¡Resultado!';
  else if (s.tipo === 'portada') etiqueta = 'Empieza';
  else if (s.nivelIndex != null) etiqueta = `Diapositiva ${s.nivelIndex + 1}`;
  else etiqueta = 'Pantalla ' + (pantallaIdx + 1) + ' de ' + total;
  const caja = document.getElementById('player-content');
  const mismaPantalla = caja.__pantalla === s;
  const scrollPrevio = mismaPantalla ? (caja.querySelector('.kp-stage') || {}).scrollTop || 0 : 0;
  caja.__pantalla = s;
  caja.classList.toggle('kp-mismo', mismaPantalla);
  caja.innerHTML = `
    <div class="kp-top">
      <button type="button" class="kp-nav-btn kp-salir" onclick="cerrarPlayer()" title="Salir de la actividad"><span class="material-symbols-rounded">close</span><span class="kp-salir-txt">Salir</span></button>
      <div class="kp-progress" aria-label="Progreso: ${pct}%">
        <span class="kp-progress-label">${esc(etiqueta)}</span>
        <div class="kp-progress-track"><div class="kp-progress-bar" style="width:${pct}%"></div></div>
      </div>
      ${pjAvatarBarra()}
      <button type="button" class="kp-nav-btn kp-musica" onclick="pjAlternarMusica(this)" aria-pressed="${pjMusicaActiva()}" title="${pjNavTexto(2)}" aria-label="${pjNavTexto(2)}">${window.PJIco ? PJIco.svg('musica') : '♫'}</button>
      <div class="kp-score-chips" aria-label="Resultado">
        <span class="kp-chip-level" title="Tu nivel">${window.PJIco ? PJIco.svg('trofeo') : ''} Nv ${progNivel}</span>
        <span class="kp-chip-score ok"><span class="pj-punto verde" aria-label="Aciertos">${kpScore.verdes}</span></span>
        <span class="kp-chip-score bad"><span class="pj-punto rojo" aria-label="Fallos">${kpScore.rojos}</span></span>
      </div>
    </div>
    <div class="kp-stage" data-screen-type="${esc(tipoPantalla)}" aria-live="polite">${cuerpo}</div>
    ${s.tipo === 'final' ? '' : `<div class="kp-nav-row kp-pie-nav">
      <button type="button" class="kp-nav-btn kp-atras" onclick="pantallaPrev()" ${pantallaIdx === 0 ? 'disabled' : ''} aria-label="${pjNavTexto(0)}">${pjI('atras')}<b>${pjNavTexto(0)}</b></button>
      <span class="kp-dots" role="img" aria-label="Pantalla ${pantallaIdx + 1} de ${total}">${pantallas.map((_, i) => `<span class="kp-dot ${i === pantallaIdx ? 'on' : i < pantallaIdx ? 'hecho' : ''}" ${i === pantallaIdx ? 'aria-current="step"' : ''}></span>`).join('')}</span>
      <button type="button" class="kp-nav-btn kp-continuar" onclick="pantallaNext()" ${pantallaIdx === pantallas.length - 1 ? 'disabled' : ''} aria-label="${pjNavTexto(1)}"><b>${pjNavTexto(1)}</b>${pjI('adelante')}</button>
    </div>`}`;
  if (scrollPrevio) caja.querySelector('.kp-stage').scrollTop = scrollPrevio;
  clearInterval(calcTimer);
  if (s.tipo === 'calculo') iniciarTimerCalculo();
  if (s.tipo === 'juego_matematico') iniciarTimerJuegoMatematico(kpEstado[pantallaIdx]);
  if (s.tipo === 'juego_matematico') iniciarTimerJuegoMatematico(kpEstado[pantallaIdx]);
  if (s.tipo === 'mapa') iniciarMapa(pantallaIdx);
  if (s.tipo === 'espana') iniciarEspana(pantallaIdx);
  if (s.tipo === 'meca') { const mi = document.getElementById('kp-meca-input-' + pantallaIdx); if (mi) setTimeout(function () { try { mi.focus(); } catch (e) { /* ok */ } }, 150); }
  if (s.tipo === 'portada' && !s.unidad) cargarPortadaImg(pantallaIdx);
  if (s.tipo === 'code') { kpCodeDibujarEscenario(); kpCodePintarPrograma(); }
  if (s.tipo === 'trazo') iniciarTrazo(pantallaIdx);
  if (s.tipo === 'pp') PJPrimaria.init(s, pantallaIdx);
  if (s.tipo === 'pn-nueva') PJPNueva.init(s, pantallaIdx);

  pjPintarPie();
  if (window.PJCorreccion) PJCorreccion.despues(s, est);

  // Accesibilidad: exponer el texto de la pantalla para la lectura con audio
  document.dispatchEvent(new CustomEvent('junior:texto', { detail: textoPantallaWeb(s) }));
  pjAjustarPantalla();
  if (window.PJMusic && PJMusic.atenuar) PJMusic.atenuar(s.tipo === 'pn-nueva' && s.k === 'musica');
  if (actividadActual && actividadActual._autoTrad && window.PJAutoTraduccion) PJAutoTraduccion.traducir(document.querySelector('.kp-stage'), actividadActual._autoTrad);
}

// Overlay de feedback (éxito/error) con ARIA y foco accesible
function asegurarFeedback() {
  if (document.getElementById('kp-feedback')) return;
  const fb = document.createElement('div');
  fb.id = 'kp-feedback';
  fb.className = 'kp-feedback hidden';
  fb.setAttribute('role', 'dialog');
  fb.setAttribute('aria-modal', 'true');
  fb.setAttribute('aria-label', 'Resultado de la respuesta');
  const m = document.getElementById('game-page');
  (m || document.body).appendChild(fb);
}
let __pjRacha = 0;
const FB_TEXT = {
  es: {
    ok: ['¡Correcto!', '¡Genial!', '¡Muy bien!', '¡Eso es!', '¡Bien hecho!', '¡Perfecto!'],
    okSub: '+1 punto verde. ¡Sigue así!',
    streakTitle: '¡Racha de {n}!',
    streak: '¡{n} aciertos seguidos! +1 punto verde.',
    bad: ['¡Casi lo logras!', '¡Buen intento!', '¡Uy, por poco!', '¡Ánimo, tú puedes!'],
    answer: 'La respuesta correcta era «{answer}». ¡A por la siguiente!',
    tryNext: '¡A por la siguiente!',
    next: 'Siguiente',
    continue: 'Continuar',
    skip: 'Saltar'
  },
  ca: {
    ok: ['Correcte!', 'Genial!', 'Molt bé!', 'Això és!', 'Ben fet!', 'Perfecte!'],
    okSub: '+1 punt verd. Continua així!',
    streakTitle: '{n} seguides!',
    streak: '{n} respostes correctes seguides! +1 punt verd.',
    bad: ['Quasi ho tens!', 'Bon intent!', 'Ui, gairebé!', 'Ànims, tu pots!'],
    answer: 'La resposta correcta era «{answer}». Som-hi amb la següent!',
    tryNext: 'Som-hi amb la següent!',
    next: 'Següent',
    continue: 'Continua',
    skip: 'Salta'
  },
  en: {
    ok: ['Correct!', 'Great!', 'Well done!', 'That’s it!', 'Nice work!', 'Perfect!'],
    okSub: '+1 green point. Keep it up!',
    streakTitle: '{n} in a row!',
    streak: '{n} correct answers in a row! +1 green point.',
    bad: ['Almost there!', 'Good try!', 'So close!', 'You can do it!'],
    answer: 'The correct answer was “{answer}”. On to the next one!',
    tryNext: 'On to the next one!',
    next: 'Next',
    continue: 'Continue',
    skip: 'Skip'
  },
  eu: {
    ok: ['Zuzena!', 'Bikain!', 'Oso ondo!', 'Hori da!', 'Lan bikaina!', 'Primeran!'],
    okSub: '+1 puntu berde. Jarraitu horrela!',
    streakTitle: '{n} jarraian!',
    streak: '{n} erantzun zuzen jarraian! +1 puntu berde.',
    bad: ['Ia lortu duzu!', 'Saiakera ona!', 'Gutxi falta da!', 'Ahal duzu!'],
    answer: 'Erantzun zuzena «{answer}» zen. Goazen hurrengora!',
    tryNext: 'Goazen hurrengora!',
    next: 'Hurrengoa',
    continue: 'Jarraitu',
    skip: 'Saltatu'
  }
};
function pjFeedbackIdioma() {
  let saved = '';
  try {
    saved = JSON.parse(localStorage.getItem('junior_acc_web') || '{}').idioma || '';
  } catch (e) { /* se conserva el idioma de la página */ }
  const lang = String(window.__juniorLocale || saved || 'es').toLowerCase().replace('_', '-').split('-')[0];
  return lang === 'val' || lang === 'va' ? 'ca' : (FB_TEXT[lang] ? lang : 'es');
}
// opts.saltada: el niño no respondió («No lo sé»), así que el botón dice «Saltar», no «Continuar»
function mostrarFeedback(acierto, correctaTexto, onNext, opts) {
  __pjRacha = acierto ? __pjRacha + 1 : 0;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const lang = pjFeedbackIdioma();
  const t = FB_TEXT[lang];
  const fb = document.getElementById('kp-feedback');
  if (!fb) { if (onNext) onNext(); return; }
  window.__kpNext = function () { ocultarFeedback(); if (window.pjSonido) pjSonido.pop(); if (onNext) onNext(); };
  fb.innerHTML = acierto
    ? `<div class="kp-fb-card kp-fb-ok" role="alert">
        <div class="kp-fb-ico">${pjI('tic')}</div>
        <h3 class="kp-fb-title">${__pjRacha >= 3 ? '🔥 ' + t.streakTitle.replace('{n}', __pjRacha) : pick(t.ok)}</h3>
        <p class="kp-fb-sub">${__pjRacha >= 2 ? t.streak.replace('{n}', __pjRacha) : t.okSub}</p>
        <button type="button" class="kp-btn kp-fb-next" onclick="window.__kpNext()">${t.next}</button>
      </div>`
    : `<div class="kp-fb-card kp-fb-bad" role="alert">
        <div class="kp-fb-ico">${pjI('cerrar')}</div>
        <h3 class="kp-fb-title">${pick(t.bad)}</h3>
        <p class="kp-fb-sub">${correctaTexto ? t.answer.replace('{answer}', esc(correctaTexto)) : t.tryNext}</p>
        <button type="button" class="kp-btn kp-fb-next" onclick="window.__kpNext()">${opts && opts.saltada ? t.skip : t.continue}</button>
      </div>`;
  fb.classList.remove('hidden');
  if (acierto && __pjRacha >= 3 && __pjRacha % 3 === 0 && typeof lluviaConfetti === 'function') lluviaConfetti();
  const nb = fb.querySelector('.kp-fb-next');
  if (nb) nb.focus();
}
function ocultarFeedback() {
  const fb = document.getElementById('kp-feedback');
  if (fb) fb.classList.add('hidden');
}

function textoPantallaWeb(s) {
  if (s.tipo === 'portada') return 'Actividad ' + (s.tit || '') + '. ' + (s.desc || '');
  if (s.tipo === 'texto') { const b = bloquesJuego[s.bi]; return 'Explicación. ' + (b.contenido || ''); }
  if (s.tipo === 'esquema') { const b = bloquesJuego[s.bi]; return String(b.aria_label || b.titulo || 'Esquema interactivo'); }
  if (s.tipo === 'secuencia') return 'Ordena las imágenes en la secuencia correcta';
  if (s.tipo === 'trazo') return 'Repasa el trazo siguiendo la guía';
  if (s.tipo === 'code_reto') return 'Elige el programa más eficiente';
  if (s.tipo === 'test') { const p = bloquesJuego[s.bi].preguntas[s.pi]; return p ? (p.pregunta || '') : ''; }
  if (s.tipo === 'sopa') return 'Encuentra las palabras';
  if (s.tipo === 'relacionar') return 'Relaciona las parejas';
  if (s.tipo === 'ordenar') return 'Ordena los elementos';
  if (s.tipo === 'completar') return 'Completa las frases';
  if (s.tipo === 'calculo') { const b = bloquesJuego[s.bi]; const su = (b.sumas || [])[s.si] || {}; return 'Calcula: ' + (Number(su.a) || 0) + ' ' + opSimbolo(operacionDe(su, b)) + ' ' + (Number(su.b) || 0); }
  if (s.tipo === 'problema') { const b = bloquesJuego[s.bi]; const p = (b.problemas || [])[s.pi] || {}; return 'Problema. ' + (p.enunciado || '') + ' ' + (p.frase || p.pregunta || '¿Cuánto es?'); }
  if (s.tipo === 'mapa') return 'Localiza en el mapamundi: ' + (s.pide || '');
  if (s.tipo === 'espana') return (s.modo === 'comunidades' ? 'Comunidades autónomas de España. ' : 'Provincias de España. ') + (s.pide || '');
  if (s.tipo === 'meca') return 'Escribe con el teclado la palabra: ' + (s.target || '');
  if (s.tipo === 'lc') return PJCorreccion.texto(s);
  if (s.tipo === 'pp') return window.PJPrimaria ? PJPrimaria.texto(s) : '';
  if (s.tipo === 'pn-nueva') return window.PJPNueva ? PJPNueva.texto(s) : '';
  if (s.tipo === 'nb') return 'Números con bloques. ' + (s.pideTexto || s.pregunta || '');
  if (s.tipo === 'code') return 'Placeta Junior Code. Ejercicio ' + ((s.ejercicio || 0) + 1) + '. ' + (s.objetivo_texto || 'Lleva a Candela hasta la estrella.');
  if (s.tipo === 'code_explica') return 'Placeta Junior Code. ' + (s.explicacion || 'Pulsa los bloques para programar a Candela.');
  if (s.tipo === 'final') return '¡Enhorabuena! Actividad completada.';
  return '';
}

// ── Cálculo mental (reproductor) ──────────────────────────────────────
let calcTimer = null;
let calcAutoTimer = null;
// Avanza solo al siguiente ejercicio del cálculo mental (o al final)
function avanzarCalculo() {
  clearTimeout(calcAutoTimer);
  if (pantallaIdx < pantallas.length - 1) pantallaIdx++;
  renderPantalla();
}
function numTile(n) { return `<span class="kp-numtile">${n}</span>`; }
function screenCalculo(s, est) {
  const b = bloquesJuego[s.bi];
  const suma = (b.sumas || [])[s.si] || { a: 0, b: 0 };
  const a = Number(suma.a) || 0, bb = Number(suma.b) || 0;
  const op = operacionDe(suma, b);
  const totalSeg = Math.max(1, Number(b.segundos) || 10);
  const gridVertical = s.vertical ? verticalOperacionInputHTML(a, bb, op, s.llevadas !== false, 'c' + pantallaIdx) : null;
  const calcCuerpo = gridVertical || `<div class="kp-calc">${numTile(a)} <span class="kp-calc-op">${opSimbolo(op)}</span> ${numTile(bb)} <span class="kp-calc-op">=</span> <span class="kp-calc-q">?</span></div>`;
  let html = `<div class="kp-screen kp-calc-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">calculate</span> Cálculo mental · ${s.si + 1} / ${s.n || 1}</div>
    <div class="kp-calc-timer"><span class="kp-timer" data-timer="${totalSeg}">⏱️ ${totalSeg}s</span>
      <div class="kp-timer-track"><div class="kp-timer-bar" style="width:100%"></div></div></div>
    ${calcCuerpo}`;
  if (est.respondida) {
    html += `<div class="kp-msg ${est.acierto ? 'ok' : 'bad'}">${est.acierto ? '¡Muy bien! 🎉' : 'La respuesta era: ' + est.correcta + ' 💪'}</div>`;
  } else if (gridVertical) {
    html += `<div class="kp-input-row">
      <button class="kp-btn" onclick="kpResponderCalculoVertical(${pantallaIdx})">Comprobar</button>
    </div>`;
  } else if (b.modo === 'escribir') {
    html += `<div class="kp-input-row">
      <input id="kp-calc-input" type="number" inputmode="numeric" placeholder="Tu respuesta"
        onkeydown="if(event.key==='Enter')kpResponderCalculo(${pantallaIdx})" />
      <button class="kp-btn" onclick="kpResponderCalculo(${pantallaIdx})">Comprobar</button>
    </div>`;
  } else {
    html += `<div class="kp-opts">${(est.opciones || []).map((o, k) => `
      <div class="kp-opt" onclick="kpResponderCalculo(${pantallaIdx},${k})"><span class="kp-letra">${'ABC'[k]}</span>${o}</div>`).join('')}</div>`;
  }
  html += `<div class="kp-hint">${gridVertical ? '✍️ Escribe cada dígito en su casilla y, si hay llevada, escríbela encima.' : '⚡ Responde antes de que acabe el tiempo.'}</div></div>`;
  return html;
}
function iniciarTimerCalculo() {
  const s = pantallas[pantallaIdx];
  if (!s || s.tipo !== 'calculo') return;
  const b = bloquesJuego[s.bi];
  const total = Math.max(1, Number(b.segundos) || 10);
  let seg = total;
  const el = document.querySelector('[data-timer]');
  if (el) { el.textContent = '⏱️ ' + seg + 's'; el.classList.remove('warn'); }
  const bar = document.querySelector('.kp-timer-bar');
  if (bar) bar.style.width = '100%';
  calcTimer = setInterval(() => {
    seg--;
    const el2 = document.querySelector('[data-timer]');
    if (el2) { el2.textContent = '⏱️ ' + seg + 's'; el2.classList.toggle('warn', seg <= 3); }
    const bar2 = document.querySelector('.kp-timer-bar');
    if (bar2) { bar2.style.width = Math.max(0, (seg / total) * 100) + '%'; bar2.classList.toggle('warn', seg <= 3); }
    if (seg <= 0) { clearInterval(calcTimer); calcTimer = null; kpTimeoutCalculo(pantallaIdx); }
  }, 1000);
}
function kpResponderCalculo(idx, k) {
  const s = pantallas[idx], est = kpEstado[idx];
  if (!est || est.respondida) return;
  let ok;
  if ((bloquesJuego[s.bi] || {}).modo === 'escribir') {
    const v = parseFloat(document.getElementById('kp-calc-input')?.value);
    if (isNaN(v)) return;
    ok = Math.abs(v - est.correcta) < 0.001;
  } else {
    ok = (est.opciones || [])[k] === est.correcta;
  }
  est.respondida = true; est.acierto = ok;
  if (ok) { kpScore.verdes++; if (window.pjSonido) pjSonido.exito(); }
  else { kpScore.rojos++; if (window.pjSonido) pjSonido.error(); }
  clearInterval(calcTimer); calcTimer = null;
  renderPantalla();
  mostrarFeedback(ok, 'La respuesta era ' + est.correcta, avanzarCalculo);
  clearTimeout(calcAutoTimer);
  calcAutoTimer = setTimeout(avanzarCalculo, 1400);
}
function kpResponderCalculoVertical(idx) {
  const s = pantallas[idx], est = kpEstado[idx];
  if (!est || est.respondida) return;
  const ok = verificarVerticales(document);
  est.respondida = true; est.acierto = ok;
  if (ok) { kpScore.verdes++; if (window.pjSonido) pjSonido.exito(); }
  else { kpScore.rojos++; if (window.pjSonido) pjSonido.error(); }
  clearInterval(calcTimer); calcTimer = null;
  renderPantalla();
  mostrarFeedback(ok, 'La respuesta era ' + est.correcta, avanzarCalculo);
  clearTimeout(calcAutoTimer);
  calcAutoTimer = setTimeout(avanzarCalculo, 1400);
}
function screenProblema(s, est) {
  const b = bloquesJuego[s.bi];
  const p = (b.problemas || [])[s.pi] || {};
  const enunciado = String(p.enunciado || '').trim();
  const frase = String(p.frase || p.pregunta || '').trim();
  const fraseHtml = frase
    ? `<div class="kp-problema-pregunta">${esc(frase).replace(/___/g, '<span class="kp-hueco">___</span>')}</div>`
    : `<div class="kp-problema-pregunta">¿Cuánto es?</div>`;
  let html = `<div class="kp-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">description</span> Problemas · ${s.pi + 1} / ${s.n || 1}</div>
    <div class="kp-problema-card">
      <div class="kp-problema-texto">${esc(enunciado)}</div>
      ${fraseHtml}
    </div>`;
  const ops = (p.operaciones || []).filter(o => o && (o.a != null || o.b != null));
  if (ops.length) {
    const esEscribir = b.modo !== 'opciones';
    html += `<div class="kp-operaciones"><div class="kp-operaciones-titulo">✏️ Resuelve paso a paso</div>
      <div class="kp-hint">Haz cada operación como en papel. Comprueba un paso antes de pasar al siguiente.</div>`;
    ops.forEach((o, oi) => {
      html += `<div class="kp-paso-operacion"><strong>Paso ${oi + 1}</strong>`;
      const v = esEscribir
        ? verticalOperacionInputHTML(o.a, o.b, o.op || 'suma', true, 'p' + pantallaIdx + '-' + oi)
        : verticalOperacionHTML(o.a, o.b, o.op || 'suma', true);
      if (v) html += v;
      html += `</div>`;
    });
    html += `</div>`;
  }
  if (est.respondida) {
    html += `<div class="kp-msg ${est.acierto ? 'ok' : 'bad'}">${est.acierto ? '¡Muy bien! 🎉' : 'La respuesta era: ' + est.correcta + ' 💪'}</div>`;
  } else if (b.modo === 'opciones') {
    html += `<div class="kp-opts">${(est.opciones || []).map((o, k) => `
      <div class="kp-opt" onclick="kpResponderProblema(${pantallaIdx},${k})"><span class="kp-letra">${'ABC'[k]}</span>${o}</div>`).join('')}</div>`;
  } else {
    html += `<div class="kp-input-row">
      <input id="kp-problema-input" type="number" inputmode="numeric" placeholder="Tu respuesta"
        onkeydown="if(event.key==='Enter')kpResponderProblema(${pantallaIdx})" />
      <button class="kp-btn" onclick="kpResponderProblema(${pantallaIdx})">Comprobar</button>
    </div>`;
  }
  html += `<div class="kp-hint">📖 Lee con calma, calcula y completa la frase con el resultado.</div></div>`;
  return html;
}
function kpResponderProblema(idx, k) {
  const s = pantallas[idx], est = kpEstado[idx];
  if (!est || est.respondida) return;
  let ok;
  if ((bloquesJuego[s.bi] || {}).modo === 'opciones') {
    ok = (est.opciones || [])[k] === est.correcta;
  } else {
    const v = parseFloat(document.getElementById('kp-problema-input')?.value);
    if (isNaN(v)) return;
    const verticalesOk = verificarVerticales(document);
    ok = Math.abs(v - est.correcta) < 0.001 && verticalesOk;
  }
  est.respondida = true; est.acierto = ok;
  if (ok) { kpScore.verdes++; if (window.pjSonido) pjSonido.exito(); }
  else { kpScore.rojos++; if (window.pjSonido) pjSonido.error(); }
  renderPantalla();
  mostrarFeedback(ok, 'La respuesta era ' + est.correcta, function () {
    if (pantallaIdx < pantallas.length - 1) pantallaIdx++;
    renderPantalla();
  });
}
function kpTimeoutCalculo(idx) {
  const est = kpEstado[idx];
  if (est && !est.respondida) {
    est.respondida = true; est.acierto = false; kpScore.rojos++;
    if (window.pjSonido) pjSonido.error();
    renderPantalla();
    mostrarFeedback(false, 'La respuesta era ' + est.correcta, avanzarCalculo);
    clearTimeout(calcAutoTimer);
    calcAutoTimer = setTimeout(avanzarCalculo, 1600);
  }
}

// Escena declarativa segura: no acepta HTML/SVG crudo. Solo pinta primitivas
// conocidas y acciones popup declaradas por la plataforma.
function screenEsquema(s, est) {
  const b = bloquesJuego[s.bi] || {};
  const sc = b.esquema || b.escena || b;
  const w = Math.max(100, Math.min(1200, Number(sc.ancho) || 800));
  const h = Math.max(80, Math.min(900, Number(sc.alto) || 450));
  const color = v => /^#[0-9a-f]{6}$/i.test(String(v || '')) ? v : '#ffffff';
  const num = (v, d = 0) => Number.isFinite(Number(v)) ? Number(v) : d;
  let body = '';
  (Array.isArray(sc.elementos) ? sc.elementos : []).forEach((e, i) => {
    const x = num(e.x), y = num(e.y), ew = num(e.ancho, 100), eh = num(e.alto, 50);
    const fill = color(e.color || e.relleno), stroke = color(e.borde || '#000000');
    const label = esc(e.aria_label || e.texto || 'Elemento del esquema');
    if (e.tipo === 'rectangulo') body += `<rect x="${x}" y="${y}" width="${ew}" height="${eh}" rx="${Math.max(0, num(e.radio, 0))}" fill="${fill}" stroke="${stroke}"/>`;
    else if (e.tipo === 'circulo') body += `<circle cx="${x}" cy="${y}" r="${Math.max(1, num(e.radio, 20))}" fill="${fill}" stroke="${stroke}"/>`;
    else if (e.tipo === 'linea') body += `<line x1="${x}" y1="${y}" x2="${num(e.x2)}" y2="${num(e.y2)}" stroke="${stroke}" stroke-width="${Math.max(1, num(e.grosor, 2))}"/>`;
    else if (e.tipo === 'texto') { const fs=Math.max(10,Math.min(64,num(e.tamano,20))), maxChars=Math.max(8,Math.floor(ew/(fs*.55))), words=String(e.texto||'').split(/\s+/), lines=[];let line='';words.forEach(word=>{if((line+' '+word).trim().length>maxChars){if(line)lines.push(line);line=word;}else line=(line+' '+word).trim();});if(line)lines.push(line);body += `<text x="${x}" y="${y+fs}" fill="${color(e.color||'#111111')}" font-family="inherit" font-size="${fs}" font-weight="${e.negrita?'700':'400'}" aria-label="${label}">${lines.slice(0,Math.max(1,Math.floor(eh/(fs*1.25)))).map((l,k)=>`<tspan x="${x}" dy="${k?fs*1.25:0}">${esc(l)}</tspan>`).join('')}</text>`; }
    if (e.accion?.tipo === 'popup') { const hit=e.tipo==='circulo'?`<circle cx="${x}" cy="${y}" r="${Math.max(24,num(e.radio,20)+8)}" fill="transparent"/>`:`<rect x="${x}" y="${y}" width="${Math.max(ew,48)}" height="${Math.max(eh,48)}" fill="transparent"/>`;body += `<g class="pj-schema-action" tabindex="0" role="button" aria-label="${label}" onclick="abrirEsquemaPopup(${s.bi},${i})" onkeydown="if(event.key==='Enter'||event.key===' ')abrirEsquemaPopup(${s.bi},${i})">${hit}</g>`; }
  });
  return `<div class="kp-screen"><div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">extension</span> ${esc(b.titulo || 'Esquema')}</div><div class="pj-esquema" role="group" aria-label="${esc(b.aria_label || b.titulo || 'Esquema visual')}"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg></div><div class="kp-hint">👆 Pulsa los elementos destacados para ver más información</div></div>`;
}

function screenSecuencia(s, est) {
  const b = bloquesJuego[s.bi] || {}, items = s.items || [];
  const label = (item, i) => typeof item === 'object' ? (item.alt || item.texto || `Paso ${i + 1}`) : String(item);
  const visual = (item, i) => typeof item === 'object' && item.url
    ? `<img src="${esc(item.url)}" alt="${esc(label(item, i))}" loading="lazy">`
    : `<span class="pj-sequence-symbol">${esc(label(item, i))}</span>`;
  const selected = est.seleccion || [];
  return `<div class="kp-screen pj-sequence-screen"><div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">view_timeline</span> ${esc(b.titulo || 'Ordena la secuencia')}</div><p>${esc(b.instrucciones || 'Pulsa cada tarjeta en el orden correcto.')}</p><div class="pj-sequence-grid">${items.map((item, i) => `<button type="button" class="pj-sequence-card${selected.includes(i) ? ' is-selected' : ''}" onclick="kpSecuenciaSeleccionar(${s.bi},${i})" ${est.respondida ? 'disabled' : ''}><span class="pj-sequence-number">${selected.includes(i) ? selected.indexOf(i) + 1 : ''}</span>${visual(item, i)}</button>`).join('')}</div>${est.respondida ? `<div class="kp-msg ${est.acierto ? 'ok' : 'bad'}">${est.acierto ? '¡Secuencia correcta!' : 'Revisa el orden e inténtalo de nuevo.'}</div>` : `<button class="kp-btn" onclick="kpComprobarSecuencia(${s.bi})" ${selected.length !== items.length ? 'disabled' : ''}>Comprobar orden</button>`}</div>`;
}
function kpSecuenciaSeleccionar(bi, index) {
  const est = kpEstado[pantallaIdx];
  if (!est || est.respondida) return;
  est.seleccion = est.seleccion || [];
  if (!est.seleccion.includes(index)) est.seleccion.push(index);
  renderPantalla();
}
function kpComprobarSecuencia(bi) {
  const est = kpEstado[pantallaIdx], b = bloquesJuego[bi] || {}, items = b.items || b.imagenes || b.datos?.items || [];
  const expected = items.map((item, index) => Number(item?.orden ?? index));
  const actual = (est.seleccion || []).map((index) => Number(items[index]?.orden ?? index));
  est.respondida = true; est.acierto = actual.every((value, index) => value === expected[index]);
  if (est.acierto) kpScore.verdes++; else kpScore.rojos++;
  renderPantalla();
  mostrarFeedback(est.acierto, 'el orden correcto', () => { if (!est.acierto) { est.respondida = false; est.seleccion = []; renderPantalla(); return; } pantallaNext(); });
}
function screenTrazo(s, est) {
  const b = bloquesJuego[s.bi] || {}, d = b.datos || b;
  const guia = String(d.guia || d.letra || 'A').slice(0, 3);
  const msgTrazo = est.respondida ? `<div class="kp-msg ${est.acierto ? 'ok' : 'bad'}">${est.acierto ? '¡Buen trazo!' : 'Prueba a seguir la guía con más calma.'}</div>`
    : est.aviso ? `<div class="kp-msg bad">${esc(est.aviso)}</div>` : '';
  return `<div class="kp-screen pj-trazo-screen"><div class="kp-qt">${esc(b.titulo || 'Repasa el trazo')}</div><p>${esc(d.instrucciones || 'Pasa el dedo por encima de la letra, sin salirte.')}</p>
    <div class="pj-trazo-board" data-trazo="${pantallaIdx}" data-guia="${esc(guia)}"><canvas id="pj-trazo-guia" width="720" height="420" aria-hidden="true"></canvas><canvas id="pj-trazo-canvas" width="720" height="420" aria-label="Lienzo para repasar la letra ${esc(guia)}"></canvas></div>
    ${msgTrazo}${est.respondida ? '' : `<div class="pj-trazo-botones"><button type="button" class="kp-btn pj-trazo-borrar" onclick="kpBorrarTrazo()">Borrar</button><button type="button" class="kp-btn" onclick="kpComprobarTrazo(${s.bi})" ${est.trazoHecho ? '' : 'disabled'}>Comprobar trazo</button></div>`}</div>`;
}
// Dibuja la letra guía: relleno suave y contorno de puntos, con el punto de inicio en verde
function pjDibujarGuia(ctx, guia, modo) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);
  const tam = guia.length > 1 ? 280 / guia.length + 90 : 340;
  ctx.font = `${tam}px HandlyCasual, 'Patrick Hand', PJLetra,'Comic Sans MS', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (modo === 'tolerancia') { ctx.lineWidth = 46; ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.fillStyle = '#000'; ctx.fillText(guia, W / 2, H / 2 + 10); ctx.strokeText(guia, W / 2, H / 2 + 10); return; }
  if (modo === 'nucleo') { ctx.fillStyle = '#000'; ctx.fillText(guia, W / 2, H / 2 + 10); return; }
  ctx.fillStyle = '#EFE9FF'; ctx.fillText(guia, W / 2, H / 2 + 10);
  ctx.setLineDash([10, 12]); ctx.lineWidth = 4; ctx.strokeStyle = '#9C86E8'; ctx.strokeText(guia, W / 2, H / 2 + 10); ctx.setLineDash([]);
}
function iniciarTrazo(index) {
  const canvas = document.getElementById('pj-trazo-canvas'), guiaCv = document.getElementById('pj-trazo-guia');
  if (!canvas) return;
  const board = canvas.closest('.pj-trazo-board'), guia = board.dataset.guia || 'A';
  const pintarGuia = () => pjDibujarGuia(guiaCv.getContext('2d'), guia, 'ver');
  pintarGuia(); if (document.fonts) document.fonts.load('300px HandlyCasual').then(pintarGuia).catch(() => {});
  const est = kpEstado[index] || {};
  const ctx = canvas.getContext('2d');
  ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#6D28D9';
  let drawing = false;
  const point = (event) => { const rect = canvas.getBoundingClientRect(); const source = event.touches?.[0] || event; return { x: (source.clientX - rect.left) * canvas.width / rect.width, y: (source.clientY - rect.top) * canvas.height / rect.height }; };
  const start = (event) => { event.preventDefault(); drawing = true; const p = point(event); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + .1, p.y); ctx.stroke(); est.trazoHecho = true; est.aviso = ''; const button = document.querySelector('.pj-trazo-screen .kp-btn:not(.pj-trazo-borrar)'); if (button) button.disabled = false; };
  const move = (event) => { if (!drawing) return; event.preventDefault(); const p = point(event); ctx.lineTo(p.x, p.y); ctx.stroke(); };
  const end = () => { drawing = false; };
  canvas.addEventListener('pointerdown', start); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', end); canvas.addEventListener('pointerleave', end);
}
function kpBorrarTrazo() {
  const c = document.getElementById('pj-trazo-canvas'); if (!c) return;
  c.getContext('2d').clearRect(0, 0, c.width, c.height);
  const est = kpEstado[pantallaIdx]; if (est) { est.trazoHecho = false; est.aviso = ''; }
  const button = document.querySelector('.pj-trazo-screen .kp-btn:not(.pj-trazo-borrar)'); if (button) button.disabled = true;
}
// Compara el dibujo con la letra: debe cubrir buena parte de ella sin salirse mucho
function pjNotaTrazo(canvas, guia) {
  const W = 180, H = 105, pixeles = (dibujar) => { const c = document.createElement('canvas'); c.width = 720; c.height = 420; dibujar(c.getContext('2d')); const p = document.createElement('canvas'); p.width = W; p.height = H; const x = p.getContext('2d'); x.drawImage(c, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; };
  const nucleo = pixeles((x) => pjDibujarGuia(x, guia, 'nucleo')), margen = pixeles((x) => pjDibujarGuia(x, guia, 'tolerancia')), dib = pixeles((x) => x.drawImage(canvas, 0, 0));
  let nN = 0, nCub = 0, nDib = 0, nFuera = 0;
  for (let i = 3; i < dib.length; i += 4) {
    const enN = nucleo[i] > 60, enM = margen[i] > 60, d = dib[i] > 60;
    if (enN) { nN++; if (d) nCub++; }
    if (d) { nDib++; if (!enM) nFuera++; }
  }
  return { cubre: nN ? nCub / nN : 0, fuera: nDib ? nFuera / nDib : 1 };
}
function kpComprobarTrazo(bi) {
  const est = kpEstado[pantallaIdx]; if (!est || !est.trazoHecho || est.respondida) return;
  const c = document.getElementById('pj-trazo-canvas'), guia = c && c.closest('.pj-trazo-board').dataset.guia;
  const nota = c ? pjNotaTrazo(c, guia || 'A') : { cubre: 1, fuera: 0 };
  const avisar = (t) => { let m = document.querySelector('.pj-trazo-screen .kp-msg'); if (!m) { m = document.createElement('div'); document.querySelector('.pj-trazo-botones').before(m); } m.className = 'kp-msg bad'; m.textContent = t; if (window.pjSonido) pjSonido.error(); };
  if (nota.cubre < 0.5) { avisar('Te falta repasar parte de la letra. ¡Sigue la guía hasta el final!'); return; }
  if (nota.fuera > 0.35) { avisar('Te has salido mucho de la letra. Bórralo y prueba otra vez despacio.'); return; }
  est.respondida = true; est.acierto = true; kpScore.verdes++; renderPantalla(); mostrarFeedback(true, 'el trazo', pantallaNext);
}
function screenCodeReto(s, est) {
  const b = bloquesJuego[s.bi] || {}, retos = b.retos || b.datos?.retos || [], reto = retos[s.ri] || {};
  const opciones = reto.opciones || reto.programas || [];
  return `<div class="kp-screen pj-code-reto-screen"><div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">compare_arrows</span> Reto de eficiencia · ${s.ri + 1} / ${s.n}</div><h3>${esc(reto.titulo || '¿Qué programa es mejor?')}</h3><p>${esc(reto.objetivo || reto.instrucciones || 'Elige la solución más clara y eficiente.')}</p><div class="pj-code-options">${opciones.map((option, i) => `<button type="button" class="pj-code-option" onclick="kpResponderCodeReto(${s.bi},${i})" ${est.respondida ? 'disabled' : ''}><strong>${esc((option && option.nombre) || `Programa ${String.fromCharCode(65 + i)}`)}</strong>${pjPasosCodigo(option)}${option && option.explicacion ? `<small>${esc(option.explicacion)}</small>` : ''}</button>`).join('')}</div></div>`;
}
// Pasos de un programa como bloques de colores (avanzar, girar, repetir…)
function pjPasosCodigo(o) {
  const pasos = typeof o === 'string' ? [o] : Array.isArray(o && o.pasos) ? o.pasos : String((o && (o.codigo || o.texto)) || '').split(/\s*(?:→|->|,|\n)\s*/).filter(Boolean);
  const color = (p) => /repet|bucle|×|x\d/i.test(p) ? 'naranja' : /gir|izq|der/i.test(p) ? 'azul' : /si\b|si |cond/i.test(p) ? 'morado' : 'verde';
  return `<span class="pj-code-pasos">${pasos.map((p) => `<span class="pj-code-paso ${color(String(p))}">${esc(String(p))}</span>`).join('')}</span>`;
}
function kpResponderCodeReto(bi, optionIndex) {
  const s = pantallas[pantallaIdx], est = kpEstado[pantallaIdx], b = bloquesJuego[bi] || {}, reto = (b.retos || b.datos?.retos || [])[s.ri] || {};
  if (!est || est.respondida) return;
  est.respondida = true; est.acierto = optionIndex === Number(reto.correcta ?? reto.mejor ?? 0);
  if (est.acierto) kpScore.verdes++; else kpScore.rojos++;
  renderPantalla(); mostrarFeedback(est.acierto, 'la solución más eficiente', pantallaNext);
}

function pjAleatorio(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pjOpciones(correcta, cantidad = 3, min = 0, max = 144) {
  cantidad = Math.max(1, Math.min(Number(cantidad) || 3, Math.floor(max - min + 1)));
  const res = new Set([Number(correcta)]), paso = Math.max(1, Math.ceil((max - min) / 14));
  while (res.size < cantidad) {
    const propuesta = Math.max(min, Math.min(max, Number(correcta) + pjAleatorio(1, 5) * paso * (Math.random() < .5 ? -1 : 1)));
    res.add(propuesta === Number(correcta) ? pjAleatorio(min, max) : propuesta);
  }
  return shuffleArr([...res]);
}
function pjNormalizarOperacion(op) {
  return ({ addition:'suma', add:'suma', subtraction:'resta', sub:'resta', multiplication:'multiplicacion', multiply:'multiplicacion', division:'division', divide:'division', '×':'multiplicacion', '÷':'division' })[String(op || '').toLowerCase()] || String(op || 'suma').toLowerCase();
}
function pjGenerarPregunta(op, min, max, cantidad) {
  op = pjNormalizarOperacion(op);
  let a = pjAleatorio(min, max), b = pjAleatorio(min, max);
  if (op === 'resta' && b > a) [a, b] = [b, a];
  if (op === 'division' || op === 'división') { b = Math.max(1, b); a = b * pjAleatorio(1, Math.max(1, Math.floor(max / b))); }
  const correcta = op === 'resta' ? a - b : op === 'multiplicacion' ? a * b : op === 'division' || op === 'división' ? a / b : a + b;
  const simbolo = ({ suma: '+', resta: '−', multiplicacion: '×', division: '÷', 'división': '÷' })[op] || '+';
  return { texto: `${a} ${simbolo} ${b} = ?`, correcta, opciones: pjOpciones(correcta, cantidad, 0, Math.max(max * max, correcta + 40)) };
}
function pjEsPrimo(n) { if (n < 2) return false; for (let i=2;i<=Math.sqrt(n);i++) if (n%i===0) return false; return true; }
function pjCrearNumeroMisterioso(d) {
  const min=Number(d.minNumber||1), max=Math.max(min+1,Number(d.maxNumber||50)), secreto=Number(d.numeroSecreto)||pjAleatorio(min,max);
  const bajo=Math.min(secreto-1,Math.max(min,secreto-10)), alto=Math.max(secreto+1,Math.min(max,secreto+10)), condiciones=[n=>n>bajo,n=>n<alto,n=>n%2===secreto%2];
  const pistasGeneradas=[`Soy mayor que ${bajo}.`,`Soy menor que ${alto}.`,secreto%2?'Soy impar.':'Soy par.'];
  if (pjEsPrimo(secreto)) { condiciones.push(pjEsPrimo); pistasGeneradas.push('Soy un número primo.'); }
  else if (secreto%5===0) { condiciones.push(n=>n%5===0); pistasGeneradas.push('Soy múltiplo de 5.'); }
  else if (secreto%3===0) { condiciones.push(n=>n%3===0); pistasGeneradas.push('Soy divisible entre 3.'); }
  else { const suma=String(secreto).split('').reduce((a,c)=>a+Number(c),0); condiciones.push(n=>String(n).split('').reduce((a,c)=>a+Number(c),0)===suma); pistasGeneradas.push(`La suma de mis cifras es ${suma}.`); }
  const validos=[]; for(let n=min;n<=max;n++) if(condiciones.every(fn=>fn(n))) validos.push(n);
  const errados=[]; for(let n=min;n<=max;n++) if(n!==secreto&&!condiciones.every(fn=>fn(n))) errados.push(n);
  const cantidadDistractores=Math.min(3,Math.max(0,Math.floor(max-min)));
  const distractores=shuffleArr(errados).slice(0,cantidadDistractores);
  while(distractores.length<cantidadDistractores) { const n=pjAleatorio(min,max); if(n!==secreto&&!distractores.includes(n))distractores.push(n); }
  const opciones=Array.isArray(d.opciones)&&d.opciones.length?d.opciones.map(Number):shuffleArr([secreto,...distractores]);
  if(!opciones.includes(secreto))opciones.push(secreto);
  return { secreto, pistas:Array.isArray(d.pistas)&&d.pistas.length?d.pistas:pistasGeneradas, opciones, correcta:opciones.indexOf(secreto), candidatos:validos.length };
}
function pjDatosJuego(b) { return b.datos || b; }
function crearEstadoJuegoMatematico(b) {
  const d = pjDatosJuego(b), tipo = b.tipo, preguntas = [];
  const cantidad = Math.max(1, Math.min(50, Number(d.questions || d.preguntas || 10)));
  if (['carrera_matematica', 'batalla_matematica', 'invasion_alienigena'].includes(tipo)) {
    const opsRaw = d.operations || d.operaciones || ['multiplicacion'];
    const ops = Array.isArray(opsRaw) ? opsRaw : [opsRaw];
    const min = Number(d.minNumber ?? d.numeroMinimo ?? 1), max = Math.max(min + 1, Number(d.maxNumber ?? d.numeroMaximo ?? 12));
    const nOpciones = Math.max(2, Math.min(6, Number(d.answerOptions || d.numeroRespuestas || 3)));
    const totalPreguntas = tipo === 'batalla_matematica' ? 30 : cantidad, resultados = new Set();
    for (let i = 0; i < totalPreguntas; i++) {
      const rangoProgresivo = d.progresiva === false ? max : min + Math.ceil((max - min) * (.5 + .5 * (i + 1) / totalPreguntas));
      let q = pjGenerarPregunta(ops[i % ops.length] || 'suma', min, rangoProgresivo, nOpciones), intentos = 0;
      while (resultados.has(q.correcta) && intentos++ < 100) q = pjGenerarPregunta(ops[i % ops.length] || 'suma', min, rangoProgresivo, nOpciones);
      resultados.add(q.correcta); preguntas.push(q);
    }
  } else if (tipo === 'batalla_fracciones') {
    const nivel = Number(d.difficulty || d.dificultad || 1);
    for (let i = 0; i < cantidad; i++) {
      if (nivel >= 4) {
        const den = pjAleatorio(3, 10), a = pjAleatorio(1, den - 1), c = pjAleatorio(1, den - a), respuesta = `${a+c}/${den}`;
        const opciones = shuffleArr([...new Set([respuesta, `${Math.max(0,a+c-1)}/${den}`, `${Math.min(den,a+c+1)}/${den}`])]);
        preguntas.push({ operacion: `${a}/${den} + ${c}/${den}`, opciones, correcta: opciones.indexOf(respuesta), visual: false });
      } else {
        const denA = pjAleatorio(2, 10), denB = nivel === 2 ? denA : pjAleatorio(2, 10), a = pjAleatorio(1, denA - 1), c = pjAleatorio(1, denB - 1);
        preguntas.push({ a, denA, c, denB, visual: d.representacionVisual !== false && nivel < 3, correcta: a / denA > c / denB ? 0 : 1 });
      }
    }
  } else if (tipo === 'detective_matematico') {
    // Sin datos del autor, un caso de ejemplo para que la pantalla nunca salga vacía
    const caso = (d.opciones || []).length ? d : { historia: 'Alguien se ha llevado las manzanas de la clase. ¿Cuántas faltan?', pistas: ['Por la mañana había 12.', 'Ahora quedan 7.'], opciones: ['4', '5', '6'], correcta: 1 };
    const opciones = caso.opciones || [];
    preguntas.push({ historia: caso.historia || '', pistas: caso.pistas || [], opciones, correcta: typeof caso.correcta === 'string' ? Math.max(0, opciones.indexOf(caso.correcta)) : Number(caso.correcta || 0) });
  }
  else if (tipo === 'numero_misterioso') preguntas.push(pjCrearNumeroMisterioso(d));
  return { tipo, preguntas, indice: 0, aciertos: 0, respondidas: 0, vidasJugador: Number(d.vidasJugador || 4), vidasRival: Number(d.vidasEnemigo || 3), tiempo: Math.max(0, Number(d.timeLimit || d.tiempoMaximo || 0)), terminado: false, victoria: null, recompensa: d.rewards || b.rewards || { xp: 100, coins: 20 }, premiado: false, seleccion: [], pistasResueltas: [], problemaEscape: 0, habitacion: 0 };
}
function iniciarTimerJuegoMatematico(e) {
  clearInterval(pjJuegoTimer); pjJuegoTimer = null;
  if (!e || e.terminado || !e.tiempo || !['carrera_matematica', 'invasion_alienigena'].includes(e.tipo)) return;
  pjJuegoTimer = setInterval(() => { if (pantallas[pantallaIdx]?.tipo !== 'juego_matematico') { clearInterval(pjJuegoTimer); return; } e.tiempo = Math.max(0, e.tiempo - 1); if (!e.tiempo) pjFinalizarJuego(e, false); renderPantalla(); }, 1000);
}
function pjFinalizarJuego(e, victoria) {
  if (e.terminado) return;
  if (!victoria && e.tiempo === 0 && Number(e.tiempoInicial || 1) > 0) { kpScore.rojos++; kpPintarPuntos(); }   // se acabó el tiempo
  e.terminado = true; e.victoria = !!victoria; clearInterval(pjJuegoTimer); pjJuegoTimer = null;
  if (victoria && !e.premiado) { e.premiado = true; if (window.PJProgreso?.recompensar) { window.PJProgreso.recompensar(e.recompensa, e.tipo); window.dispatchEvent(new CustomEvent('pj:progreso')); } }
  // Son ejercicios, no minijuegos: al terminar se pasa al siguiente como en cualquier pregunta
  e.respondida = true; e.acierto = !!victoria; e.completado = true;
  const idx = pantallaIdx;
  setTimeout(() => { if (pantallaIdx === idx && typeof mostrarFeedback === 'function') mostrarFeedback(!!victoria, '', pantallaNext); }, 350);
}
function pjResponderJuego(bi, respuesta) {
  const e = kpEstado[pantallaIdx], q = e.preguntas[e.indice];
  if (!e || e.terminado || !q) return;
  const buena = Number(respuesta) === Number(q.correcta);
  e.respondidas++;
  if (buena) { e.aciertos++; kpScore.verdes++; } else kpScore.rojos++;
  if (e.tipo === 'batalla_matematica') {
    if (buena) e.vidasRival--; else e.vidasJugador--;
    if (e.vidasRival <= 0 || e.vidasJugador <= 0) pjFinalizarJuego(e, e.vidasRival <= 0);
    else e.indice++;
  } else {
    e.indice++;
    if (e.tipo === 'carrera_matematica' && !buena) e.tiempo = Math.max(0, e.tiempo - 3);
    if (e.indice >= e.preguntas.length) pjFinalizarJuego(e, true);
  }
  if (!e.terminado && e.tiempo === 0) pjFinalizarJuego(e, false);
  renderPantalla();
}
function pjReintentarJuego(bi) { kpEstado[pantallaIdx] = crearEstadoJuegoMatematico(bloquesJuego[bi]); renderPantalla(); }
function pjTiendaComprobar(bi) {
  const e = kpEstado[pantallaIdx], d = pjDatosJuego(bloquesJuego[bi]), productos = d.productos || [], compra = d.compra || d.compras || [];
  const descuento = Math.max(0, Math.min(100, Number(d.discountPct ?? d.descuentoPct ?? 0))) / 100;
  const total = compra.reduce((sum, item) => { const p = productos[Number(item.producto ?? item.indice ?? 0)] || {}; const precio = Number(item.precio ?? p.precio ?? String(p).split('|')[2] ?? 0); return sum + Math.round(precio * (1 - descuento) * 100) / 100 * Math.max(1, Number(item.cantidad || 1)); }, 0);
  const pago = Number(d.pagaCon ?? d.dinero ?? 20), totalTexto = document.getElementById(`pj-shop-total-${bi}`)?.value || '', cambioTexto = document.getElementById(`pj-shop-change-${bi}`)?.value || '';
  e.totalInput = totalTexto; e.changeInput = cambioTexto;
  const totalDicho = Number(totalTexto.replace(',', '.')), cambioDicho = Number(cambioTexto.replace(',', '.'));
  const buena = Math.round(totalDicho * 100) === Math.round(total * 100) && Math.round(cambioDicho * 100) === Math.round((pago - total) * 100);
  if (buena) { e.aciertos = 1; kpScore.verdes++; pjFinalizarJuego(e, true); }
  else { kpScore.rojos++; e.error = `Revisa el total y el cambio. El pago disponible es ${pago.toFixed(2)} €.`; }
  renderPantalla();
}
function pjArquitectoComprobar(bi) {
  const e = kpEstado[pantallaIdx], d = pjDatosJuego(bloquesJuego[bi]), ancho = Number(e.ancho), alto = Number(e.alto);
  const correcto = d.condicion === 'area' ? ancho * alto === Number(d.area || d.objetivo || 0) : 2 * (ancho + alto) === Number(d.perimetro || d.objetivo || 20);
  if (correcto) { e.aciertos = 1; kpScore.verdes++; pjFinalizarJuego(e, true); }
  else { kpScore.rojos++; e.error = 'Esas medidas no cumplen la condición del plano. Prueba otra combinación.'; }
  renderPantalla();
}
function pjArquitectoCambiar(bi, dimension, delta) {
  const e=kpEstado[pantallaIdx], clave=dimension==='ancho'?'ancho':'alto';
  e[clave]=Math.max(1,Math.min(10,Number(e[clave]||4)+delta));
  e.error=''; renderPantalla();
}
// Teclado de la caja: escribe en la casilla elegida (total o cambio)
function pjCajaFoco(id) { const e = kpEstado[pantallaIdx]; e.cajaFoco = id; document.querySelectorAll('.pj-caja-campo').forEach((c) => c.classList.toggle('is-activo', c.dataset.campo === id)); }
function pjCajaTecla(k) {
  const e = kpEstado[pantallaIdx]; const input = document.getElementById(e.cajaFoco || ''); if (!input) return;
  let v = input.value;
  if (k === '⌫') v = v.slice(0, -1);
  else if (k === ',') { if (!v.includes(',')) v = (v || '0') + ','; }
  else if (!/,\d{2}$/.test(v) && v.replace(',', '').length < 6) v = (v === '0' ? '' : v) + k;
  input.value = v;
  if (input.id.includes('total')) e.totalInput = v; else e.changeInput = v;
  if (window.pjSonido) pjSonido.clic();
}
function pjPizzaSeleccionar(bi, parte) {
  const e = kpEstado[pantallaIdx]; if (e.terminado) return;
  e.seleccion = e.seleccion || [];
  e.seleccion = e.seleccion.includes(parte) ? e.seleccion.filter(x => x !== parte) : [...e.seleccion, parte];
  renderPantalla();
}
function pjPizzaComprobar(bi) {
  const e = kpEstado[pantallaIdx], d = pjDatosJuego(bloquesJuego[bi]);
  if (e.seleccion.length === pjPizzaObjetivo(d).numerador) { e.aciertos = 1; kpScore.verdes++; pjFinalizarJuego(e, true); }
  else { kpScore.rojos++; e.error = `Has elegido ${e.seleccion.length} porciones. Vuelve a contar la fracción solicitada.`; }
  renderPantalla();
}
function pjPizzaObjetivo(d) {
  const sumandos = Array.isArray(d.sumandos) ? d.sumandos : [];
  if (!sumandos.length) return { numerador:Number(d.numerador||3), denominador:Number(d.denominador||8) };
  const gcd=(a,b)=>b?gcd(b,a%b):a, mcm=(a,b)=>a*b/gcd(a,b);
  const denominador=sumandos.reduce((acc,f)=>mcm(acc,Number(f.denominador)||1),1);
  const numerador=sumandos.reduce((acc,f)=>acc+Number(f.numerador||0)*(denominador/(Number(f.denominador)||1)),0);
  const divisor=gcd(numerador,denominador);
  return { numerador:numerador/divisor, denominador:denominador/divisor };
}
function pjEscapeResponder(bi, pi, oi) {
  const e = kpEstado[pantallaIdx], d = pjDatosJuego(bloquesJuego[bi]), habitaciones = d.habitaciones || [{ pruebas: d.pruebas || [], codigo: d.contraseña || '' }], room = habitaciones[e.habitacion], prueba = room.pruebas[e.problemaEscape];
  if (oi !== Number(prueba.correcta || 0)) { kpScore.rojos++; e.error = 'Esa respuesta no resuelve la pista. Inténtalo otra vez.'; renderPantalla(); return; }
  kpScore.verdes++; e.pistasResueltas.push(String(prueba.cifra ?? prueba.resultado ?? prueba.respuesta ?? oi)); e.problemaEscape++; e.error = '';
  if (e.problemaEscape >= room.pruebas.length) e.introducirCodigo = true;
  renderPantalla();
}
function pjEscapeCodigo(bi) {
  const e = kpEstado[pantallaIdx], d = pjDatosJuego(bloquesJuego[bi]), habitaciones = d.habitaciones || [{ pruebas: d.pruebas || [], codigo: d.contraseña || '' }], room = habitaciones[e.habitacion], codigo = document.getElementById(`pj-room-code-${bi}`)?.value.trim() || '';
  if (codigo === String(room.codigo || e.pistasResueltas.join(''))) {
    e.habitacion++;
    if (e.habitacion >= habitaciones.length) { e.aciertos = e.pistasResueltas.length; pjFinalizarJuego(e, true); }
    else { e.problemaEscape = 0; e.pistasResueltas = []; e.introducirCodigo = false; }
  } else { kpScore.rojos++; e.error = 'El código no abre la puerta. Revisa las pistas.'; }
  renderPantalla();
}
function screenJuegoMatematico(s, e) {
  const b = bloquesJuego[s.bi] || {}, d = pjDatosJuego(b), tipo = e.tipo;
  const titulos = { carrera_matematica:'Carrera matemática', batalla_matematica:'Batalla matemática', tienda_matematica:'La tienda', batalla_fracciones:'Batalla de fracciones', escape_room_matematico:'Escape room matemático', detective_matematico:'Detectives matemáticos', arquitectos:'Arquitectos', invasion_alienigena:'Invasión alienígena', pizzeria_fracciones:'Pizzería de fracciones', numero_misterioso:'Número misterioso' };
  let html = `<div class="kp-screen pj-math-game" data-juego="${esc(tipo)}"><div class="kp-qt">${esc(b.titulo || titulos[tipo])}</div><p>${esc(b.instrucciones || d.instrucciones || '')}</p>`;
  if (e.terminado) {
    const detalle = tipo === 'batalla_matematica' && !e.victoria ? 'La partida ha terminado. Tu progreso se conserva.' : `Aciertos: ${e.aciertos} de ${e.respondidas || e.aciertos}.`;
    html += `<div class="pj-game-result ${e.victoria?'is-win':'is-loss'}"><span class="pj-result-ico">${pjI(e.victoria?'trofeo':'estrella')}</span><strong>${e.victoria?'¡Reto superado!':'Partida terminada'}</strong><span>${esc(detalle)}</span>${e.victoria?`<span>⭐ ${Number(e.recompensa.xp||0)} XP · 🪙 ${Number(e.recompensa.coins||0)} monedas</span>`:`<button class="kp-btn" onclick="pjReintentarJuego(${s.bi})">Volver a intentarlo</button>`}</div>`;
  } else if (['carrera_matematica','batalla_matematica','invasion_alienigena'].includes(tipo)) {
    const q = e.preguntas[e.indice] || {};
    html += pjEscenaJuego(tipo, e);
    if (!e.intro && ['carrera_matematica','invasion_alienigena'].includes(tipo)) html += pjCinematica(tipo, e);
    html += `<div class="pj-math-question ${tipo==='invasion_alienigena'?'pj-alien-question':''}" style="--alien-speed:${Math.max(1.2,5-e.indice*.25)}s">${esc(q.texto)}</div><div class="pj-math-options">${(q.opciones||[]).map((o,i)=>`<button class="kp-opt" onclick="pjResponderJuego(${s.bi},${o})">${esc(o)}</button>`).join('')}</div>`;
  } else if (tipo === 'batalla_fracciones') {
    const q=e.preguntas[e.indice], visual=(n,den)=>`<div class="pj-fraction-visual"><span class="pj-barra-frac" aria-hidden="true">${Array.from({length:den},(_,k)=>`<i class="${k<n?'on':''}"></i>`).join('')}</span><span class="pj-frac"><b>${n}</b><i></i><b>${den}</b></span></div>`;
    html += `<div class="pj-fraction-compare">${q.visual?visual(q.a,q.denA):''}<strong>${q.operacion?esc(`${q.operacion} = ?`):'¿Cuál es mayor?'}</strong>${q.visual?visual(q.c,q.denB):''}</div><div class="pj-math-options">${(q.opciones||[`${q.a}/${q.denA}`,`${q.c}/${q.denB}`]).map((o,i)=>`<button class="kp-opt" onclick="pjResponderJuego(${s.bi},${i})">${esc(o)}</button>`).join('')}</div>`;
  } else if (tipo === 'detective_matematico' || tipo === 'numero_misterioso') {
    const q=e.preguntas[0];
    if (q.historia) html += `<p>${esc(q.historia)}</p>`;
    html += `<div class="pj-math-clues">${(q.pistas||[]).map(p=>`<p>🔎 ${esc(p)}</p>`).join('')}</div><div class="pj-math-options">${(q.opciones||[]).map((o,i)=>`<button class="kp-opt" onclick="pjResponderJuego(${s.bi},${i})">${esc(o)}</button>`).join('')}</div>`;
  } else if (tipo === 'tienda_matematica') {
    const productos=d.productos||[], compra=d.compra||d.compras||[];
    const parse=(x)=>typeof x==='string'?{emoji:x.split('|')[0],nombre:x.split('|')[1],precio:Number(x.split('|')[2])||0}:x;
    const pago=Number(d.pagaCon??d.dinero??20), descuento=Math.max(0,Math.min(100,Number(d.discountPct??d.descuentoPct??0)));
    const eur=(n)=>Number(n||0).toFixed(2).replace('.',',')+' €';
    const lineas=compra.map(i=>{const p=parse(productos[Number(i.producto??i.indice??0)]||{});const c=Number(i.cantidad||1);return `<li><span class="pj-tk-ico">${esc(p.emoji||'')}</span><span class="pj-tk-nom">${c>1?c+' × ':''}${esc(p.nombre||'Producto')}</span><span class="pj-tk-pre">${eur(p.precio)}${c>1?' c/u':''}</span></li>`;}).join('');
    const campo=(id,etq,val)=>`<label class="pj-caja-campo" data-campo="${id}"><span>${etq}</span><span class="pj-caja-lcd"><input id="${id}" inputmode="none" autocomplete="off" readonly value="${esc(val||'')}" placeholder="0,00" onfocus="pjCajaFoco('${id}')" onclick="pjCajaFoco('${id}')"><b>€</b></span></label>`;
    e.cajaFoco = e.cajaFoco || `pj-shop-total-${s.bi}`;
    html += `<div class="pj-tienda">
      <div class="pj-ticket" aria-label="Ticket de la compra"><p class="pj-ticket-cab">TICKET</p><ul>${lineas}</ul>${descuento?`<p class="pj-ticket-dto">Descuento: −${descuento} %</p>`:''}<p class="pj-ticket-pago">Pagas con <span class="pj-billete">${eur(pago)}</span></p></div>
      <div class="pj-caja">${campo(`pj-shop-total-${s.bi}`,'¿Cuánto cuesta todo?',e.totalInput)}${campo(`pj-shop-change-${s.bi}`,'¿Cuánto te devuelven?',e.changeInput)}
        <div class="pj-teclado" role="group" aria-label="Teclado numérico">${['1','2','3','4','5','6','7','8','9',',','0','⌫'].map(k=>`<button type="button" onclick="pjCajaTecla('${k}')" aria-label="${k==='⌫'?'Borrar':k}">${k==='⌫'?(window.PJIco?PJIco.svg('atras'):'←'):k}</button>`).join('')}</div>
        <button class="kp-btn pj-caja-cobrar" onclick="pjTiendaComprobar(${s.bi})">Comprobar</button></div></div>`;
  } else if (tipo === 'arquitectos') {
    const porArea=d.condicion==='area', meta=Number(porArea?d.area||d.objetivo||24:d.perimetro||d.objetivo||20);
    e.ancho=Number(e.ancho??d.anchoInicial??3); e.alto=Number(e.alto??d.altoInicial??3);
    html += `<div class="pj-architect-grid" style="grid-template-columns:repeat(${e.ancho},minmax(20px,34px))" aria-label="Plano de ${e.ancho} por ${e.alto} unidades">${Array.from({length:e.ancho*e.alto},()=>'<span></span>').join('')}</div><div class="pj-architect-controls"><div><span>Ancho: ${e.ancho}</span><button type="button" aria-label="Reducir ancho" onclick="pjArquitectoCambiar(${s.bi},'ancho',-1)">−</button><button type="button" aria-label="Aumentar ancho" onclick="pjArquitectoCambiar(${s.bi},'ancho',1)">+</button></div><div><span>Alto: ${e.alto}</span><button type="button" aria-label="Reducir alto" onclick="pjArquitectoCambiar(${s.bi},'alto',-1)">−</button><button type="button" aria-label="Aumentar alto" onclick="pjArquitectoCambiar(${s.bi},'alto',1)">+</button></div></div><p>Construye un rectángulo con ${porArea?'un área de':'un perímetro de'} <strong>${meta}</strong> unidades.</p><button class="kp-btn" onclick="pjArquitectoComprobar(${s.bi})">Comprobar plano</button>`;
  } else if (tipo === 'pizzeria_fracciones') {
    const objetivo=pjPizzaObjetivo(d), den=Math.max(2,Math.min(16,objetivo.denominador)), num=objetivo.numerador, pedido=(d.sumandos||[]).map(f=>`${f.numerador}/${f.denominador}`).join(' + ');
    const frac=(a,b)=>`<span class="pj-frac"><b>${a}</b><i></i><b>${b}</b></span>`;
    const R=92, porcion=(i)=>{const a0=-Math.PI/2+i*2*Math.PI/den, a1=a0+2*Math.PI/den, p=(a,r)=>`${(r*Math.cos(a)).toFixed(2)} ${(r*Math.sin(a)).toFixed(2)}`, am=(a0+a1)/2;
      const sel=e.seleccion.includes(i), grande=den<=2?1:0;
      const topp=sel?[[.55,-.12],[.72,.1],[.4,.14]].map(([r,da],k)=>`<circle cx="${(R*r*Math.cos(am+da*(8/den))).toFixed(1)}" cy="${(R*r*Math.sin(am+da*(8/den))).toFixed(1)}" r="${k===2?6:8}" fill="${k===2?'#2B9348':'#D9382F'}"/>`).join(''):'';
      return `<g class="pj-porcion${sel?' is-selected':''}" role="button" tabindex="0" aria-pressed="${sel}" aria-label="Porción ${i+1}" onclick="pjPizzaSeleccionar(${s.bi},${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();pjPizzaSeleccionar(${s.bi},${i})}"><path d="M0 0L${p(a0,R)}A${R} ${R} 0 ${grande} 1 ${p(a1,R)}Z"/>${topp}</g>`;};
    html += `<div class="pj-pizzeria">
      <div class="pj-cliente"><span class="pj-cliente-cara">${window.PJAvatar?PJAvatar.svg(e.clienteAvatar=e.clienteAvatar||PJAvatar.aleatorio(),'','Cliente'):''}</span><p class="pj-bocadillo">Quiero ${pedido?`${esc(pedido)} = `:''}${frac(num,den)} de pizza, por favor</p></div>
      <svg class="pj-pizza" viewBox="-104 -104 208 208" aria-label="Pizza dividida en ${den} porciones"><circle r="102" fill="#FFF3D6" stroke="#E6C489" stroke-width="3"/>${Array.from({length:den},(_,i)=>porcion(i)).join('')}</svg>
      <p class="pj-pizza-cuenta">Has servido ${frac(e.seleccion.length,den)}</p>
      <button class="kp-btn pj-pizza-servir" onclick="pjPizzaComprobar(${s.bi})">Servir al cliente</button></div>`;
  } else if (tipo === 'escape_room_matematico') {
    const habitaciones=d.habitaciones||[{pruebas:d.pruebas||[],codigo:d.contraseña||''}], room=habitaciones[e.habitacion]||habitaciones[0], prueba=room.pruebas[e.problemaEscape];
    html += `<div class="pj-room-progress">Habitación ${e.habitacion+1} / ${habitaciones.length} · Pistas ${e.pistasResueltas.length} / ${room.pruebas.length}</div>`;
    if (prueba) html += `<p>${esc(prueba.pregunta||'Resuelve la pista')}</p><div class="pj-math-options">${(prueba.opciones||[]).map((o,i)=>`<button class="kp-opt" onclick="pjEscapeResponder(${s.bi},${e.problemaEscape},${i})">${esc(o)}</button>`).join('')}</div>`;
    else html += `<label>Código de la puerta <input id="pj-room-code-${s.bi}" inputmode="numeric" autocomplete="off"></label><button class="kp-btn" onclick="pjEscapeCodigo(${s.bi})">Abrir puerta</button>`;
  }
  if (e.error) html += `<p class="pj-game-error" role="status">${esc(e.error)}</p>`;
  return html + '</div>';
}

function screenInteractive(s, est) {
  const b=bloquesJuego[s.bi], d=b.datos||{}, tipo=b.tipo;
  const opts = tipo==='detective' ? d.opciones||[] : tipo==='laboratorio' ? (d.opciones||[]).map(x=>String(x).split('|')[0]) : tipo==='construccion' ? d.piezas||[] : tipo==='exploracion' ? (d.lugares||[]).map(x=>String(x).split('|')[0]) : tipo==='historia_interactiva' ? ((d.escenas||[])[0]?.opciones||[]) : [];
  let body=`<div class="kp-screen kp-interactive"><div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">${tipo==='arrastrar'?'drag_indicator':tipo==='buscar'?'search':tipo==='detective'?'visibility':tipo==='laboratorio'?'science':tipo==='construccion'?'construction':tipo==='presupuesto'?'shopping_cart':tipo==='exploracion'?'explore':tipo==='simulacion'?'casino':'menu_book'}</span> ${esc(b.titulo||tipo)}</div><p>${esc(b.instrucciones||'Completa este reto.')}</p>`;
  if(tipo==='buscar') body+=`<div class="kp-scene">${(d.objetos||[]).map((x,i)=>{const a=String(x).split('|');return `<button class="kp-scene-object ${est.seleccion?.includes(i)?'selected':''}" onclick="kpBuscarObjeto(${s.bi},${i})">${esc(a[0])}<small>${esc(a[1]||'')}</small></button>`}).join('')}</div>`;
  else if(tipo==='simulacion') body+=`<p>${esc(d.pregunta||'Lanza el dado y observa los resultados.')}</p><button class="kp-btn" onclick="kpLanzarDado(${s.bi})">🎲 LANZAR DADO</button><div class="kp-results">${(est.lanzamientos||[]).join(' · ')}</div>`;
  else if(tipo==='memoria') body+=`<p>Encuentra dos tarjetas iguales:</p><div class="kp-memory">${(d.tarjetas||[]).map((x,i)=>`<button class="kp-memory-card" onclick="kpMemoriaJuego(${s.bi},${i})">${est.reveladas?.includes(i)?esc(x):'?'}</button>`).join('')}</div>`;
  else if(tipo==='sonido') body+=`${d.audio_url?`<audio controls src="${esc(d.audio_url)}"></audio>`:''}<p>Escucha y elige:</p><div class="kp-opts">${(d.opciones||[]).map((o,i)=>`<button class="kp-opt" onclick="kpResponderInteractivo(${s.bi},'${esc(o)}',${i})">${esc(o)}</button>`).join('')}</div>`;
  else if(tipo==='codigo_secreto') body+=`${(d.pistas||[]).map((p,i)=>`<div class="kp-hint">Pista ${i+1}: ${esc(p)}</div>`).join('')}<input id="kp-secret" class="kp-input" placeholder="Contraseña"><button class="kp-btn" onclick="kpSecretoJuego(${s.bi})">Desbloquear</button>`;
  else if(tipo==='escape_room') body+=`${(d.pruebas||[]).map((p,i)=>`<p>${esc(p.pregunta||'')}</p><div class="kp-opts">${(p.opciones||[]).map((o,k)=>`<button class="kp-opt" onclick="kpEscapeJuego(${s.bi},${i},${k})">${esc(o)}</button>`).join('')}</div>`).join('')}`;
  else if(tipo==='presupuesto') body += screenPresupuesto(s, est);
  else if(tipo==='dinero_euro') body += screenDineroEuro(s, est);
  else if(['construir_frase','clasificar_palabras','completar_palabra','cazador_errores','lectura_interactiva'].includes(tipo)) body += screenLengua(s, est);
  else if(tipo==='arrastrar') body+=`<p>Elige una categoría para colocar los elementos:</p><div class="kp-drop-zones">${(d.zonas||[]).map(z=>`<button class="kp-zone" onclick="kpResponderInteractivo(${s.bi},'${esc(z)}')">${esc(z)}</button>`).join('')}</div>`;
  else body+=`${(d.pistas||[]).map((p,i)=>`<div class="kp-hint">Pista ${i+1}: ${esc(p)}</div>`).join('')}<div class="kp-opts">${opts.map((o,i)=>`<button class="kp-opt" onclick="kpResponderInteractivo(${s.bi},'${esc(o)}',${i})">${esc(o)}</button>`).join('')}</div>`;
  return body+((est.respondida)?`<div class="kp-msg ${est.acierto?'ok':'bad'}">${est.acierto?'¡Muy bien!':'Prueba otra vez'}</div>`:'')+'</div>';
}
function kpResponderInteractivo(bi,val,pos){const e=kpEstado[pantallaIdx],d=bloquesJuego[bi].datos||{};if(e.respondida)return;if(d.solucion){e.seleccion=e.seleccion||[];e.seleccion.push(val);if(e.seleccion.length<d.solucion.length){renderPantalla();return;}}const good=d.correcta!==undefined?(pos!==undefined?Number(pos)===Number(d.correcta):String(val).toLowerCase()===String(d.correcta).toLowerCase()):d.respuesta?String(val).toLowerCase()===String(d.respuesta).toLowerCase():d.respuestas?Object.values(d.respuestas).includes(val):(d.correctas||[]).includes(val)||((d.opciones||[])[pos]||'').split('|')[2]==='1';e.respondida=true;e.acierto=good;if(good)kpScore.verdes++;else kpScore.rojos++;renderPantalla();}
function kpBuscarObjeto(bi,i){const e=kpEstado[pantallaIdx],d=bloquesJuego[bi].datos||{};e.seleccion=e.seleccion||[];if(!e.seleccion.includes(i))e.seleccion.push(i);if(e.seleccion.length>=Number(d.objetivo||1)){e.respondida=true;e.acierto=e.seleccion.filter(k=>String((d.objetos||[])[k]).split('|')[2]==='1').length>=Number(d.objetivo||1);if(e.acierto)kpScore.verdes++;else kpScore.rojos++;}renderPantalla();}
function kpLanzarDado(bi){const e=kpEstado[pantallaIdx];e.lanzamientos.push(1+Math.floor(Math.random()*Number(bloquesJuego[bi].datos?.caras||6)));renderPantalla();}
function screenPresupuesto(s, est) { const d=bloquesJuego[s.bi].datos||{}, max=Number(d.presupuesto||20), productos=d.productos||[], carrito=est.carrito||{}, gastado=Number(est.gastado||0), pct=Math.min(100,Math.round(gastado/max*100)); return `<div class="pj-shop-board"><div class="pj-shop-cart">🛒 <strong>MI CARRITO</strong><span>${Object.values(carrito).reduce((a,n)=>a+Number(n),0)} artículos · ${gastado.toFixed(2)} Pz</span></div><div class="pj-shop-budget"><span>💰 Te quedan <strong>${Math.max(0,max-gastado).toFixed(2)} Pz</strong></span><div><i style="width:${pct}%"></i></div><small>Has gastado el ${pct}% de tu presupuesto</small></div><div class="kp-shop">${productos.map((x,i)=>{const a=String(x).split('|'),p=Number(a[2])||0,q=Number(carrito[i]||0);return `<div class="pj-shop-item ${q?'in-cart':''}"><span class="pj-shop-emoji">${esc(a[0])}</span><span class="pj-shop-name"><strong>${esc(a[1]||'Producto')}</strong><small>${p.toFixed(2)} Pz · ${q?'En carrito: '+q:'Disponible'}</small></span><button class="kp-chip" ${gastado+p>max?'disabled':''} onclick="kpComprarProducto(${s.bi},${p},${i})">＋ Añadir</button></div>`}).join('')}</div><div class="pj-shop-receipt">🧾 ${Object.keys(carrito).length?'Compra en curso · cada producto se mete en tu carrito':'El carrito está vacío'}</div><button class="kp-btn" ${gastado<=0?'disabled':''} onclick="kpTerminarInteractivo()">✅ Terminar compra</button></div>`; }
function kpComprarProducto(bi,n,i){const e=kpEstado[pantallaIdx],max=Number(bloquesJuego[bi].datos?.presupuesto||0);if((e.gastado||0)+n<=max){e.gastado=(e.gastado||0)+n;e.carrito=e.carrito||{};e.carrito[i]=(e.carrito[i]||0)+1;}renderPantalla();}
function screenDineroEuro(s, est) {
  const d = bloquesJuego[s.bi].datos || {}, objetivo = Number(d.objetivo || d.cantidad || 5), elegido = est.euroElegido || [], total = elegido.reduce((a, n) => a + Number(n), 0);
  const monedas = d.monedas || [0.01, 0.02, 0.05, 0.10, 0.20, 0.50, 1, 2], billetes = d.billetes || [5, 10, 20];
  const pieza = n => `<button class="pj-money-piece ${Number(n)>=5?'pj-bill':'pj-coin'}" onclick="kpDineroEuro(${s.bi},${Number(n)})"><span>${Number(n)>=5?'💶':'🪙'}</span><strong>${Number(n).toFixed(2)} €</strong></button>`;
  return `<div class="pj-money-board"><div class="pj-money-target">🎯 Forma <strong>${objetivo.toFixed(2)} €</strong></div><div class="pj-money-total">Tu hucha: <strong>${total.toFixed(2)} €</strong><small>${total===objetivo?'¡Exacto! 🎉':total>objetivo?'Te has pasado':'Añade monedas o billetes'}</small></div><h4>🪙 Monedas</h4><div class="pj-money-grid">${monedas.map(pieza).join('')}</div><h4>💶 Billetes</h4><div class="pj-money-grid">${billetes.map(pieza).join('')}</div><div class="pj-money-chosen">${elegido.length?elegido.map(n=>`<span>${Number(n)>=5?'💶':'🪙'} ${Number(n).toFixed(2)} €</span>`).join(''):'Todavía no has elegido nada'}</div><button class="kp-btn" ${total!==objetivo?'disabled':''} onclick="kpTerminarInteractivo()">${total===objetivo?'✅ Comprobar cantidad':'Completa la cantidad exacta'}</button></div>`;
}
function kpDineroEuro(bi, n) { const e=kpEstado[pantallaIdx], d=bloquesJuego[bi].datos||{}, objetivo=Number(d.objetivo||d.cantidad||5), total=(e.euroElegido||[]).reduce((a,v)=>a+Number(v),0); if(total+Number(n)<=objetivo){e.euroElegido=[...(e.euroElegido||[]),Number(n)]; if(window.pjSonido)window.pjSonido.clic?.(); renderPantalla();} }
function datosClasificar(d){
  if(typeof d==='string'){try{d=JSON.parse(d);}catch(_){d={};}}
  if(d&&d.datos&&typeof d.datos==='object')d={...d,...d.datos};
  if(d&&d.contenido&&typeof d.contenido==='object'&&!Array.isArray(d.contenido))d={...d,...d.contenido};
  const respuestas=d&&d.respuestas;
  const mapa=respuestas&&typeof respuestas==='object'&&!Array.isArray(respuestas)?respuestas:{};
  const raw=Array.isArray(d?.elementos)?d.elementos:(Array.isArray(d?.palabras)?d.palabras:(Array.isArray(d?.items)?d.items:(Array.isArray(respuestas)?respuestas:Object.keys(mapa).map(texto=>({texto,categoria:mapa[texto]})))));
  const items=raw.map(x=>{if(typeof x==='string'){const p=x.split('|');return {texto:p[0]||'',categoria:p[1]||p[2]||mapa[p[0]]||''};}const texto=x?.texto??x?.palabra??x?.nombre??x?.enunciado??x?.palabra_texto??'';return {texto,categoria:x?.categoria??x?.categoriaCorrecta??x?.categoria_correcta??x?.categoriaId??x?.categoria_id??x?.respuesta??x?.correcta??x?.tipo??mapa[texto]??''};}).filter(x=>String(x.texto).trim()&&String(x.categoria).trim());
  const cats=(Array.isArray(d?.categorias)?d.categorias:(Array.isArray(d?.categorias_palabras)?d.categorias_palabras:[])).map(x=>typeof x==='string'?x:(x?.nombre??x?.titulo??x?.texto??x?.id??'')).filter(Boolean);
  return {items,cats:[...new Set(cats.length?cats:items.map(x=>x.categoria).filter(Boolean))]};
}
function screenLengua(s,e){const b=bloquesJuego[s.bi],d=b.datos||b,t=s.tipo;if(t==='construir_frase')return `<div class="pj-language-card"><div class="pj-language-goal">Ordena las palabras</div><p class="pj-spelling">${(d.palabras||[]).map((w,i)=>`<button class="pj-word" onclick="kpLengua(${s.bi},${i})">${esc(w)}</button>`).join(' ')}</p><p>Construcción: ${esc((e.palabras||[]).join(' '))}</p><button class="kp-btn" onclick="kpLenguaCheck(${s.bi})">Comprobar</button></div>`;if(t==='completar_palabra')return `<div class="pj-language-card"><div class="pj-language-goal">Completa la palabra</div><p class="pj-spelling">${esc((d.ejercicios||[d])[0].texto||'')}</p><div class="pj-word-bank">${((d.ejercicios||[d])[0].opciones||[]).map(o=>`<button class="pj-word" onclick="kpLenguaValue(${s.bi},'${esc(o)}')">${esc(o)}</button>`).join('')}</div></div>`;if(t==='cazador_errores')return `<div class="pj-language-card"><div class="pj-language-goal">🔎 Encuentra el error</div><p class="pj-error-sentence">${String(d.texto||'').split(/(\s+)/).map(x=>/\w/.test(x)?`<button class="pj-error-word" onclick="kpLenguaValue(${s.bi},'${esc(x)}')">${esc(x)}</button>`:x).join('')}</p></div>`;if(t==='lectura_interactiva'){const sc=(d.escenas||[])[e.escena||0]||d;return `<div class="pj-language-card pj-reading"><div class="pj-language-goal">📖 ${esc(sc.titulo||'Historia')}</div><p>${esc(sc.texto||'')}</p><div class="kp-opts">${(sc.opciones||[]).map((o,i)=>`<button class="kp-opt" onclick="kpLectura(${s.bi},${i})">${esc(o.texto||o)}</button>`).join('')}</div></div>`;}if(t==='clasificar_palabras'){const c=datosClasificar(d),i=Math.min(e.clasificarIndice||0,Math.max(0,c.items.length-1)),item=c.items[i];return `<div class="pj-language-card pj-classify"><div class="pj-language-goal">🔤 Clasifica las palabras</div><p>Palabra <strong>${c.items.length?i+1:0}</strong> de ${c.items.length}</p><div class="pj-classify-word">${esc(item?.texto||'No hay palabras configuradas')}</div><p class="pj-classify-label">Elige su categoría:</p><div class="pj-classify-categories">${c.cats.map(x=>`<button class="kp-opt" onclick="kpClasificar(${s.bi},'${esc(x)}')">${esc(x)}</button>`).join('')}</div>${e.error?`<div class="kp-msg bad">${esc(e.error)}</div>`:''}${e.respondida?`<div class="kp-msg ok">¡Has clasificado todas las palabras! 🎉</div>`:''}</div>`;}return `<div class="pj-language-card"><div class="pj-language-goal">🎯 Completa este reto</div></div>`;}
function kpLengua(bi,i){const e=kpEstado[pantallaIdx],d=bloquesJuego[bi].datos||bloquesJuego[bi];e.palabras=e.palabras||[];if(!e.palabras.includes(d.palabras[i]))e.palabras.push(d.palabras[i]);renderPantalla();}function kpLenguaValue(bi,v){const e=kpEstado[pantallaIdx];e.valor=v;renderPantalla();}function kpLenguaCheck(bi){const d=bloquesJuego[bi].datos||bloquesJuego[bi],e=kpEstado[pantallaIdx];e.respondida=true;e.acierto=(e.palabras||[]).join(' ')===d.respuesta;if(e.acierto)kpScore.verdes++;else kpScore.rojos++;renderPantalla();}function kpClasificar(bi,categoria){const d=bloquesJuego[bi].datos||bloquesJuego[bi],e=kpEstado[pantallaIdx],c=datosClasificar(d),i=Number(e.clasificarIndice||0),item=c.items[i];if(e.respondida||!item)return;if(String(item.categoria).trim().toLowerCase()!==String(categoria).trim().toLowerCase()){e.error='Esa no es la categoría. ¡Prueba otra vez!';kpScore.rojos++;renderPantalla();return;}e.error='';e.clasificarRespuestas=e.clasificarRespuestas||{};e.clasificarRespuestas[i]=categoria;kpScore.verdes++;if(i+1>=c.items.length){e.respondida=true;e.acierto=true;}else{e.clasificarIndice=i+1;}renderPantalla();}function kpLectura(bi,i){const d=bloquesJuego[bi].datos||bloquesJuego[bi],e=kpEstado[pantallaIdx],sc=(d.escenas||[])[e.escena||0]||{},o=(sc.opciones||[])[i]||{};if(o.siguiente!=null){e.escena=Number(o.siguiente);renderPantalla();}else{e.respondida=true;e.acierto=true;kpScore.verdes++;renderPantalla();}}
function kpTerminarInteractivo(){const e=kpEstado[pantallaIdx];if(e.respondida||e.autoAvanzando)return;e.respondida=true;e.acierto=true;kpScore.verdes++;const bi=pantallas[pantallaIdx]?.bi;renderPantalla();if(['presupuesto','dinero_euro'].includes(bloquesJuego[bi]?.tipo)){e.autoAvanzando=true;setTimeout(()=>{if(pantallas[pantallaIdx]?.bi===bi)pantallaNext();},900);}}
function kpMemoriaJuego(bi,i){const e=kpEstado[pantallaIdx],cards=bloquesJuego[bi].datos?.tarjetas||[];e.reveladas=e.reveladas||[];if(!e.reveladas.includes(i))e.reveladas.push(i);if(e.reveladas.length>=2){const a=e.reveladas.slice(-2);e.respondida=true;e.acierto=cards[a[0]]===cards[a[1]];if(e.acierto)kpScore.verdes++;else kpScore.rojos++;}renderPantalla();}
function kpSecretoJuego(bi){const e=kpEstado[pantallaIdx],v=document.getElementById('kp-secret')?.value.trim();if(!v)return;e.respondida=true;e.acierto=v.toLowerCase()===String(bloquesJuego[bi].datos?.contraseña||'').toLowerCase();if(e.acierto)kpScore.verdes++;else kpScore.rojos++;renderPantalla();}
function kpEscapeJuego(bi,pi,oi){const e=kpEstado[pantallaIdx],p=(bloquesJuego[bi].datos?.pruebas||[])[pi]||{};e.respondida=true;e.acierto=oi===Number(p.correcta);if(e.acierto)kpScore.verdes++;else kpScore.rojos++;renderPantalla();}

function abrirEsquemaPopup(bi, ei) {
  const b = bloquesJuego[bi] || {}, sc = b.esquema || b.escena || b, e = (sc.elementos || [])[ei];
  const p = e && e.accion && e.accion.tipo === 'popup' ? e.accion : null;
  if (!p) return;
  const old = document.getElementById('pj-schema-popup'); if (old) old.remove();
  const box = document.createElement('div'); box.id = 'pj-schema-popup'; box.className = 'pj-schema-popup'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<div class="pj-schema-popup-card"><h3>${esc(p.titulo || 'Información')}</h3><p>${esc(p.contenido || '')}</p><button class="kp-btn" type="button">Cerrar</button></div>`;
  box.querySelector('button').onclick = () => box.remove(); document.body.appendChild(box); box.querySelector('button').focus();
}

function screenTexto(s, est) {
  const b = bloquesJuego[s.bi];
  let html = `<div class="kp-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">menu_book</span> ${esc(b.titulo || 'Aprende')}</div>`;
  if (imagenDePJ(b)) html += kpImg(imagenDePJ(b), b.fuente, b.imagen_alt || b.imagenAlt);
  html += `<div class="kp-explicacion">${formatearTextoJugador(obtenerContenidoTextoPJ(b))}`;
  html += `</div>`;
  html += `<div class="kp-hint">Lee y luego pulsa Continuar para responder</div></div>`;
  return html;
}

function pjAvatarBarra() {
  // La web pública no tiene cuentas: el avatar solo existe en las apps. Se activará si algún día hay cuentas.
  if (!window.PJ_AVATAR_WEB || !window.PJAvatar) return '';
  let c = null; try { c = localStorage.getItem('pj-avatar'); } catch (e) { /* sin almacenamiento */ }
  return `<a class="kp-avatar" href="/mi-avatar" title="Mi avatar" aria-label="Mi avatar">${PJAvatar.svg(PJAvatar.valido(c) ? c : PJAvatar.DEFECTO)}</a>`;
}
// Cinemática de entrada (una vez por partida; se puede saltar y respeta «reducir movimiento»)
function pjCinematica(tipo, e) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { e.intro = true; return ''; }
  if (!e.introT) e.introT = Date.now();
  const resta = Math.max(400, 3300 - (Date.now() - e.introT));
  clearTimeout(window.__pjIntroT); window.__pjIntroT = setTimeout(() => { if (!e.intro && kpEstado[pantallaIdx] === e) pjCerrarIntro(); }, resta);
  if (tipo === 'carrera_matematica') return `<div class="pj-intro pj-intro-carrera" role="dialog" aria-label="Empieza la carrera" onclick="pjCerrarIntro()">
      <div class="pj-semaforo"><i class="r"></i><i class="a"></i><i class="v"></i></div>
      <p class="pj-intro-txt"><span>Preparados…</span><span>Listos…</span><span>¡YA!</span></p>
      <div class="pj-intro-pista"><span class="pj-intro-coche">${PJ_SVG_COCHE()}</span></div>
      <button type="button" class="pj-intro-saltar">Saltar</button></div>`;
  return `<div class="pj-intro pj-intro-espacio" role="dialog" aria-label="Llega la invasión" onclick="pjCerrarIntro()">
      <div class="pj-intro-ovnis">${[0,1,2,3,4].map((k) => `<span style="--k:${k}">${PJ_SVG_OVNI}</span>`).join('')}</div>
      <p class="pj-intro-alerta">¡ALERTA!<small>Resuelve las operaciones para salvar la Tierra</small></p>
      <span class="pj-intro-tierra"></span>
      <button type="button" class="pj-intro-saltar">Saltar</button></div>`;
}
function pjCerrarIntro() {
  const e = kpEstado[pantallaIdx]; if (e) e.intro = true;
  const n = document.querySelector('.pj-intro'); if (!n) return;
  n.classList.add('fuera'); setTimeout(() => n.remove(), 300);
}
const PJ_SVG_OVNI = `<svg class="pj-ovni-svg" viewBox="0 0 80 64" aria-hidden="true"><path d="M26 30a14 14 0 0 1 28 0z" fill="#BDE3FF" opacity=".9"/><circle cx="40" cy="25" r="8" fill="#12C994"/><circle cx="36.5" cy="24" r="2.6" fill="#fff"/><circle cx="43.5" cy="24" r="2.6" fill="#fff"/><circle cx="36.8" cy="24.4" r="1.3" fill="#1D1744"/><circle cx="43.8" cy="24.4" r="1.3" fill="#1D1744"/><path d="M37 29q3 2 6 0" stroke="#1D1744" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M35 17l-3-5M45 17l3-5" stroke="#12C994" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="11" r="2.2" fill="#FFC400"/><circle cx="48" cy="11" r="2.2" fill="#FFC400"/><ellipse cx="40" cy="36" rx="34" ry="10" fill="#7C4DD8"/><ellipse cx="40" cy="33" rx="22" ry="5" fill="#9C7BEA"/><circle cx="18" cy="38" r="3" fill="#FFC400"/><circle cx="40" cy="42" r="3" fill="#FFC400"/><circle cx="62" cy="38" r="3" fill="#FFC400"/><path d="M30 46l-6 14h32l-6-14z" fill="#FFC400" opacity=".25"/></svg>`;
const PJ_SVG_COCHE = () => `<svg class="pj-coche-svg" viewBox="0 0 120 64" aria-hidden="true"><ellipse cx="60" cy="58" rx="50" ry="5" fill="rgba(0,0,0,.25)"/><path d="M8 44c0-9 5-14 14-15l14-2 14-14c3-3 6-4 10-4h22c5 0 8 2 11 6l10 13 9 2c6 1 8 5 8 10v6H8z" fill="#F0506E"/><path d="M46 27l12-12c2-2 4-3 7-3h8v15zM79 12h3c3 0 5 1 7 4l8 11H79z" fill="#BDE3FF"/><path d="M8 47h112v7H8z" fill="#C92A2A"/><circle cx="104" cy="37" r="4" fill="#FFC400"/><rect x="22" y="33" width="12" height="4" rx="2" fill="#fff" opacity=".7"/><text x="58" y="44" font-family="Fredoka One,sans-serif" font-size="14" fill="#fff">PJ</text><g><circle cx="30" cy="52" r="10" fill="#1D1744"/><circle cx="30" cy="52" r="4" fill="#C9C2E0"/></g><g><circle cx="94" cy="52" r="10" fill="#1D1744"/><circle cx="94" cy="52" r="4" fill="#C9C2E0"/></g>${pjCandelaCoche()}</svg>`;
function pjCandelaCoche() {
  if (!window.PJCandela) return '';
  return PJCandela.retrato('pj-coche-candela').replace('<svg ', '<svg x="60" y="-4" width="26" height="32" ');
}
// Escena de cabecera de los juegos de carrera, invasión y batalla
function pjEscenaJuego(tipo, e) {
  const total = Math.max(1, e.preguntas.length), pct = Math.round(100 * e.aciertos / total);
  const reloj = e.tiempo ? `<span class="pj-escena-reloj">${pjI('reloj')} <span>${e.tiempo} s</span></span>` : '';
  if (tipo === 'carrera_matematica') return `<div class="pj-escena pj-escena-carrera" aria-label="Llevas ${e.aciertos} de ${total}"><div class="pj-pista"><span class="pj-meta">${pjI('bandera')}</span><span class="pj-coche" style="left:${Math.min(80, pct * .8)}%">${PJ_SVG_COCHE()}</span></div><div class="pj-escena-datos"><b>${e.aciertos} / ${total}</b>${reloj}</div></div>`;
  if (tipo === 'invasion_alienigena') { const quedan = Math.max(0, total - e.aciertos); return `<div class="pj-escena pj-escena-espacio" aria-label="Quedan ${quedan} naves"><div class="pj-aliens">${Array.from({length: Math.min(quedan, 10)}, (_, k) => `<span style="--k:${k}">${PJ_SVG_OVNI}</span>`).join('')}</div><div class="pj-escena-datos"><b>${e.aciertos} / ${total}</b>${reloj}</div></div>`; }
  const vidas = (n, max) => Array.from({length: max}, (_, k) => `<span class="pj-vida${k < n ? '' : ' perdida'}">${pjI('corazon')}</span>`).join('');
  if (!e.heroe && window.PJAvatar) e.heroe = PJAvatar.aleatorio();
  return `<div class="pj-escena pj-escena-batalla"><div class="pj-luchador"><span class="pj-heroe">${window.PJAvatar ? PJAvatar.svg(e.heroe, '', 'Tu héroe') : pjI('persona')}</span><span class="pj-vidas">${vidas(e.vidasJugador, Math.max(e.vidasJugador, 4))}</span></div><span class="pj-vs">VS</span><div class="pj-luchador"><span class="pj-monstruo">${pjI('monstruo')}</span><span class="pj-vidas">${vidas(e.vidasRival, Math.max(e.vidasRival, 3))}</span></div></div>`;
}
// Que la actividad quepa en la pantalla sin desplazarse: si sobra poco, se reduce un poco todo
function pjAjustarPantalla() {
  const stage = document.querySelector('.kp-stage'), scr = stage && stage.querySelector(':scope > .kp-screen');
  if (!scr || stage.dataset.screenType === 'code') return;
  scr.style.zoom = '';
  const ajustar = () => {
    if (!scr.isConnected) return;
    scr.style.zoom = '';
    const cs = getComputedStyle(stage), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    if (stage.scrollHeight <= stage.clientHeight + 2) return;
    // Hasta tres pasadas: al reducir, el texto se recoloca y la altura cambia
    let z = 1;
    for (let i = 0; i < 3 && stage.scrollHeight > stage.clientHeight + 2; i++) {
      const libre = stage.clientHeight - pad - 4, alto = scr.getBoundingClientRect().height / z;
      z = Math.max(0.56, Math.min(z, libre / alto) - (i ? 0.02 : 0));
      scr.style.zoom = z.toFixed(3);
    }
  };
  requestAnimationFrame(() => { ajustar(); setTimeout(ajustar, 250); });
}
window.addEventListener('resize', () => { clearTimeout(window.__pjAjT); window.__pjAjT = setTimeout(pjAjustarPantalla, 150); });
function pjI(n) { return window.PJIco ? PJIco.svg(n) : ''; }
function screenPortada(s) {
  if (s.unidad) return `
    <div class="kp-screen kp-unidad-inicio">
      <span class="kp-unidad-num">${s.unidad}</span>
      <h3 class="kp-title">${esc(s.tit)}</h3>
      ${s.desc ? `<p class="kp-desc">${esc(s.desc)}</p>` : ''}
      <button type="button" class="kp-btn kp-start" onclick="pantallaNext()">🚀 ¡Empezar!</button>
    </div>`;
  // Si hay una partida en curso guardada, ofrecer "Continuar"
  const enCurso = window.PJPartidas && actividadActual && actividadActual.id
    ? PJPartidas.estaEnCurso(actividadActual.id) : false;
  return `
    <div class="kp-screen">
      <div class="kp-cover-img" id="kp-portada-img"><span class="kp-cover-emoji">${emojiCat(s.cat)}</span></div>
      <h3 class="kp-title">${esc(s.tit)}</h3>
      <p class="kp-desc">${esc(s.desc)}</p>
      <div class="kp-chips">
        <span class="kp-chip chip-${chipColor(s.cat)}">${esc(s.cat)}</span>
        <span class="kp-chip">${pjI('nino')} ${esc(s.edad)}</span>
        <span class="kp-chip">${pjI('estrella')} ${esc(({ facil: 'Fácil', media: 'Media', dificil: 'Difícil' })[String(s.dif).toLowerCase()] || s.dif)}</span>
        <span class="kp-chip">${pjI('reloj')} ${esc(s.tiempo)} min</span>
      </div>
      ${enCurso ? `<div class="kp-msg ok" style="margin-top:10px;">${pjI('guardar')} Tienes una partida en curso. ¡Puedes continuar!</div>` : ''}
      <button type="button" class="kp-btn kp-start" onclick="${enCurso ? 'continuarPartida()' : 'pantallaNext()'}">${enCurso ? pjI('play') + ' Continuar' : pjI('cohete') + ' ¡Empezar!'}</button>
      <div class="kp-hint">${enCurso ? 'Pulsa «Continuar» para seguir donde lo dejaste.' : 'Pulsa «¡Empezar!» cuando estés listo.'}</div>
    </div>`;
}

// Continúa la partida guardada (salta a la pantalla donde se quedó)
function continuarPartida() {
  if (window.pjSonido) pjSonido.hoja();
  const s = pantallas[pantallaIdx];
  if (s && s.tipo === 'portada') {
    // Ya está restaurado pantallaIdx al abrir; si está en 0, ir a la guardada
    const partida = (window.PJPartidas && actividadActual && actividadActual.id) ? PJPartidas.get(actividadActual.id) : null;
    if (partida && partida.pantallaIdx && Number(partida.pantallaIdx) > 0) {
      pantallaIdx = Math.min(Number(partida.pantallaIdx), pantallas.length - 1);
    } else {
      pantallaIdx = 1;
    }
  } else {
    pantallaIdx = Math.min(pantallaIdx + 1, pantallas.length - 1);
  }
  renderPantalla();
}

// Carga la portada real (16:9) en la pantalla de inicio, en vez del emoji
function cargarPortadaImg(idx) {
  const el = document.getElementById('kp-portada-img');
  if (!el) return;
  const s = pantallas[idx];
  const a = actividadActual;
  const fill = (u) => {
    if (!u) return;
    el.style.backgroundImage = `url('${u}')`;
    el.style.backgroundSize = 'cover';
    el.style.backgroundPosition = 'center';
    const em = el.querySelector('.kp-cover-emoji');
    if (em) em.remove();
  };
  if (window.PJPortada) PJPortada.de(a || { titulo: s.tit, categoria: s.cat }).then(fill);
}

function screenTest(s, est) {
  const b = bloquesJuego[s.bi];
  const p = b.preguntas[s.pi];
  // Barajar SIEMPRE las opciones (permutación estable por pantalla).
  if (!est.opciones) est.opciones = shuffleArr(p.opciones.map((_, i) => i));
  const orden = est.opciones;
  const correcta = p.correcta;
  let html = `<div class="kp-screen kp-test">
    <div class="kp-qcard">
      <span class="kp-orb" aria-hidden="true"></span>
      <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">quiz</span> Pregunta ${s.pi + 1} de ${s.nPreg}</div>
      <div class="kp-q">${esc(p.pregunta || '…')}</div>`;
  if (p.imagen_url) html += kpImg(p.imagen_url, p.fuente, p.imagen_alt);
  if (p.pictograma) html += kpImg(p.pictograma, p.fuente, p.imagen_alt);
  html += `</div>`;
  html += `<div class="kp-answers">`;
  orden.forEach((k, idx) => {
    const op = p.opciones[k];
    let cls = 'kp-answer';
    if (est.respondida) {
      if (k === correcta) cls += ' ok';
      else if (k === est.sel) cls += ' bad';
      else cls += ' muted';
    }
    // No revelar la respuesta: icono neutro hasta que se responde
    const icono = !est.respondida
      ? 'chevron_right'
      : (k === correcta ? 'check_circle' : (k === est.sel ? 'cancel' : 'radio_button_unchecked'));
    html += `<button type="button" class="${cls}" onclick="kpResponder(${pantallaIdx},${k})" ${est.respondida ? 'disabled' : ''}>
      <span class="kp-letra">${'ABCDEFGH'[idx] || '•'}</span>
      <span class="kp-answer-txt">${esc(op || '…')}</span>
      <span class="kp-answer-ico"><span class="material-symbols-rounded">${icono}</span></span>
    </button>`;
  });
  html += `</div>`;
  return html;
}
function kpResponder(idx, k) {
  const s = pantallas[idx];
  const est = kpEstado[idx];
  if (est.respondida) return;
  est.respondida = true;
  est.sel = k;
  const b = bloquesJuego[s.bi];
  const p = b.preguntas[s.pi];
  est.acierto = (k === p.correcta);
  if (est.acierto) { kpScore.verdes++; if (window.pjSonido) pjSonido.exito(); }
  else { kpScore.rojos++; if (window.pjSonido) pjSonido.error(); }
  renderPantalla();
  mostrarFeedback(est.acierto, p.opciones[p.correcta], function () {
    if (pantallaIdx < pantallas.length - 1) pantallaIdx++;
    renderPantalla();
  });
}

function screenSopa(s, est) {
  const b = bloquesJuego[s.bi];
  const enc = est.encontradas || {};
  const foundCells = est.foundCells || [];
  const sel = est.sel || [];
  const validas = (b.palabras || []).filter(Boolean);
  const chips = validas.map((p, j) => {
    const en = !!enc[j];
    return `<span class="kp-chip ${en ? 'ok' : ''}">${en ? '✅ ' : ''}${esc(String(p).toUpperCase())}</span>`;
  }).join('');
  const total = validas.length;
  const hechas = Object.keys(enc).length;
  let html = `<div class="kp-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">abc</span> Sopa de letras</div>
    <div class="kp-wordchips">${chips}</div>`;
  if (b.imagen_url) html += kpImg(b.imagen_url, b.fuente, b.imagen_alt);
  html += `<div class="kp-grid" data-pantalla="${pantallaIdx}" data-size="${s.size}" style="grid-template-columns:repeat(${s.size},1fr);">`;
  s.grid.forEach((row, r) => row.forEach((c, cc) => {
    let cls = 'kp-cell';
    if (foundCells.some(f => f.r === r && f.c === cc)) cls += ' found';
    else if (sel.some(p => p.r === r && p.c === cc)) cls += ' sel';
    html += `<span class="${cls}" data-r="${r}" data-c="${cc}">${esc(c)}</span>`;
  }));
  html += `</div>`;
  if (est.error) html += `<div class="kp-msg bad">👀 Esa letra no sigue ninguna palabra…</div>`;
  else if (hechas >= total && total > 0) html += `<div class="kp-msg ok">¡Has encontrado todas! 🎉</div>`;
  else if (total > 0) html += `<div class="kp-msg">🔤 ${hechas} / ${total}</div>`;
  html += `<div class="kp-hint">👆 Toca la primera y la última letra, o desliza para formar la palabra</div></div>`;
  return html;
}
// ── Sopa: arrastrar / deslizar para formar las palabras ──────────────
let kpDrag = { on: false, idx: -1, dir: null, cells: [] };
// Celdas en línea recta entre dos puntos (para completar con dos toques)
function lineaEntre(a, b) {
  const dr = Math.sign(b.r - a.r), dc = Math.sign(b.c - a.c);
  const n = Math.max(Math.abs(b.r - a.r), Math.abs(b.c - a.c)) + 1;
  const out = [];
  for (let i = 0; i < n; i++) out.push({ r: a.r + dr * i, c: a.c + dc * i });
  return out;
}
// Comprueba una palabra marcada (arrastrada o completada con dos toques)
function comprobarSopa(idx, word) {
  const est = kpEstado[idx];
  const s = pantallas[idx];
  const rev = word.split('').reverse().join('');
  const b = bloquesJuego[s.bi];
  const validas = (b.palabras || []).filter(Boolean).map(p => kpLetrasSopa(p)).filter(p => p.length >= 2);
  const wi = validas.findIndex((w, i) => !est.encontradas[i] && (w === word || w === rev));
  if (wi >= 0) {
    est.encontradas[wi] = true;
    est.foundCells = [...(est.foundCells || []), ...(est.sel || [])];
    kpScore.verdes++;
    if (window.pjSonido) pjSonido.exito();
  } else {
    kpScore.rojos++;
    est.error = true;
    if (window.pjSonido) pjSonido.error();
    setTimeout(() => { if (kpEstado[idx]) { kpEstado[idx].error = false; renderPantalla(); } }, 700);
  }
  renderPantalla();
}
function kpStart(e) {
  const cell = e.target && e.target.closest ? e.target.closest('.kp-cell') : null;
  if (!cell) return;
  const grid = cell.closest('.kp-grid');
  if (!grid) return;
  const idx = +grid.dataset.pantalla;
  const s = pantallas[idx];
  if (!s || s.tipo !== 'sopa') return;
  const est = kpEstado[idx];
  const p = { r: +cell.dataset.r, c: +cell.dataset.c };
  const prev = est.toqueInicio;
  // Segundo toque: completar la palabra en línea recta (mucho más fácil en móvil)
  if (prev && (prev.r !== p.r || prev.c !== p.c) && (prev.r === p.r || prev.c === p.c || Math.abs(prev.r - p.r) === Math.abs(prev.c - p.c))) {
    est.toqueInicio = null;
    est.sel = lineaEntre(prev, p);
    comprobarSopa(idx, est.sel.map(q => s.grid[q.r][q.c]).join(''));
    return;
  }
  est.toqueInicio = null;
  kpDrag = { on: true, idx, dir: null, cells: [p] };
  est.sel = kpDrag.cells;
  pintarSel(idx);
  if (window.pjSonido) pjSonido.letra();
}
function kpMove(e) {
  if (!kpDrag.on) return;
  const grid = document.querySelector(`.kp-grid[data-pantalla="${kpDrag.idx}"]`);
  if (!grid) return;
  const rect = grid.getBoundingClientRect();
  const size = Number(grid.dataset.size) || 10;
  const gap = parseFloat(getComputedStyle(grid).columnGap) || 3;
  const cellSize = (rect.width - (size - 1) * gap) / size;
  const r = Math.min(size - 1, Math.max(0, Math.floor((e.clientY - rect.top) / (cellSize + gap))));
  const c = Math.min(size - 1, Math.max(0, Math.floor((e.clientX - rect.left) / (cellSize + gap))));
  const cells = kpDrag.cells;
  const last = cells[cells.length - 1];
  const dr = r - last.r, dc = c - last.c;
  if (dr === 0 && dc === 0) return;
  if (Math.abs(dr) > 1 || Math.abs(dc) > 1) return;
  if (cells.length > 1) {
    const prev = cells[cells.length - 2];
    if (r === prev.r && c === prev.c) { cells.pop(); pintarSel(kpDrag.idx); return; }
  }
  if (kpDrag.dir === null) kpDrag.dir = { dr, dc };
  if (cells.some(p => p.r === r && p.c === c)) return;
  if (dr !== kpDrag.dir.dr || dc !== kpDrag.dir.dc) return;
  cells.push({ r, c });
  pintarSel(kpDrag.idx);
  if (window.pjSonido) pjSonido.letra();
}
function kpEnd() {
  if (!kpDrag.on) return;
  const idx = kpDrag.idx;
  const est = kpEstado[idx];
  const s = pantallas[idx];
  const cells = kpDrag.cells;
  kpDrag.on = false;
  if (cells.length < 2) {
    // Toque simple: guardamos como inicio para completar con otro toque
    est.sel = cells;
    est.toqueInicio = cells[0];
    pintarSel(idx);
    if (window.pjSonido) pjSonido.letra();
    return;
  }
  est.sel = cells;
  est.toqueInicio = null;
  const word = cells.map(p => s.grid[p.r][p.c]).join('');
  comprobarSopa(idx, word);
}
function pintarSel(idx) {
  const grid = document.querySelector(`.kp-grid[data-pantalla="${idx}"]`);
  if (!grid) return;
  const est = kpEstado[idx] || {};
  const sel = est.sel || [];
  const found = est.foundCells || [];
  grid.querySelectorAll('.kp-cell').forEach(cell => {
    const r = +cell.dataset.r, c = +cell.dataset.c;
    const inSel = sel.some(p => p.r === r && p.c === c);
    const isFound = found.some(f => f.r === r && f.c === c);
    cell.classList.toggle('sel', inSel && !isFound);
  });
}
// Máximo de puntos de la partida. Hay ejercicios que dan varios verdes (casillas de Code, clasificar,
// juegos…), así que nunca es menor que los puntos que se han jugado de verdad.
function maxPuntosDePartida() {
  const base = pantallas.reduce((total, x) => {
    if (['portada', 'texto', 'final', 'code_explica'].includes(x.tipo)) return total;
    const b = x.bi != null ? bloquesJuego[x.bi] : null;
    if (x.tipo !== 'lc' && b?.tipo === 'clasificar_palabras') return total + datosClasificar(b.datos || b).items.length;
    return total + 1;
  }, 0);
  return Math.max(base, kpScore.verdes + kpScore.rojos);
}
// Placetas según lo configurado en la actividad, en proporción a los aciertos
function recompensaDePartida() {
  const maxPuntos = maxPuntosDePartida();
  const recompensaMax = Number(actividadActual?.recompensa || actividadActual?.contenido?.recompensa || Math.floor(maxPuntos / 10)) || 0;
  return { maxPuntos, recompensaMax, recompensa: recompensaMax > 0 && maxPuntos > 0 ? Math.round(recompensaMax * Math.min(1, kpScore.verdes / maxPuntos)) : 0 };
}

// Estrellas de la pantalla final según la proporción de aciertos.
// Sin ningún intento (0 correctos y 0 incorrectos) no hay estrellas.
function pjEstrellasFinal(verdes, rojos) {
  const total = verdes + rojos;
  const lc = pantallas.map((s, i) => (s.tipo === 'lc' ? kpEstado[i] : null)).filter(Boolean);
  let n = !total ? 0 : verdes / total >= 0.85 ? 3 : verdes / total >= 0.5 ? 2 : 1;
  if (total && lc.length && pantallas.every((s) => ['lc', 'portada', 'texto', 'final'].includes(s.tipo))) {
    // 1 por terminar, 2 con al menos el 60 % a la primera y 3 con al menos el 85 %
    const primera = lc.filter((e) => e.acierto && !e.intentos).length / lc.length;
    n = primera >= 0.85 ? 3 : primera >= 0.6 ? 2 : 1;
  }
  pjEstrellasUltimas = n;
  if (window.PJEfectos) setTimeout(() => { if (document.querySelector('.kp-final-estrellas:not(.vista)')) { document.querySelector('.kp-final-estrellas').classList.add('vista'); PJEfectos.fiesta(); PJEfectos.sonar('victoria'); } }, 150);
  const forma = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 12.600 13.600 1.800-10 9.500 2.600 13.600L24 34.800 11.800 41.500l2.600-13.600-10-9.500L18 16.600z"/></svg>';
  return `<div class="kp-final-estrellas" role="img" aria-label="${n} de 3 estrellas">${[1, 2, 3].map(i => `<span class="${i <= n ? 'si' : 'no'}">${forma}</span>`).join('')}</div>`;
}

/* Dentro de la app (26.12.4 o posterior, que se anuncia con «PJPremio») se avisa de que la actividad
   está terminada para que la app pida el premio. El servidor decide el importe y solo paga una vez. */
let pjPremiada = '';
let pjEstrellasUltimas = 0;
function pjPremioApp(id) {
  if (!id || pjPremiada === id || !/PJPremio/.test(navigator.userAgent)) return;
  pjPremiada = id;
  setTimeout(() => { location.href = 'placetajunior://premiar?actividad=' + encodeURIComponent(id) + `&verdes=${kpScore.verdes || 0}&rojos=${kpScore.rojos || 0}&estrellas=${pjEstrellasUltimas || (kpScore.verdes ? 1 : 3)}`; }, 400);
}

function screenFinal(s) {
  const { maxPuntos, recompensaMax, recompensa } = recompensaDePartida();
  // Si la actividad tiene más diapositivas/unidades por delante, ofrecemos
  // pasar a la siguiente; si no, solo volver al menú.
  const haySiguiente = (typeof window.pjHaySiguienteUnidad === 'function') && !!window.pjHaySiguienteUnidad();
  const acciones = `
      <div class="kp-end-actions">
        ${haySiguiente
          ? `<button type="button" class="kp-btn kp-btn-next" onclick="window.pjIrSiguienteUnidad()"><span class="material-symbols-rounded">arrow_forward</span> Ir a la siguiente unidad</button>`
          : ''}
        ${window.__pjUnidadContext && typeof verInfo === 'function' ? `<button type="button" class="kp-btn kp-btn-ghost" onclick="const u = window.__pjUnidadContext.id; volverAlMenu(); verInfo(u)">▦ ${pjNavTexto(4)}</button>` : ''}
        <button type="button" class="kp-btn ${haySiguiente ? 'kp-btn-ghost' : ''}" onclick="volverAlMenu()"><span class="material-symbols-rounded">home</span> Volver al menú</button>
      </div>`;
  const io = puenteIO();
  let guardar = '';
  const cuadernillo = actividadActual?.cuadernillo || actividadActual?.contenido?.cuadernillo;
  // Toda actividad terminada en la app pide su premio (con varias unidades, al acabar la última)
  if (!cuadernillo && !haySiguiente && !actividadActual?._preview && (kpScore.verdes || !maxPuntos)) pjPremioApp(actividadActual?.id);
  if (cuadernillo && window.PJBiblioteca) guardar = PJBiblioteca.promo(cuadernillo);
  // Las preparadas no están en el servidor del catálogo: no hay dónde guardar con DIP
  else if (!actividadActual?._preview && !String(actividadActual?.id || '').startsWith('pja-')) {
    if (!io) {
      guardar = `
      <div class="kp-save">
        <h4><span class="material-symbols-rounded" aria-hidden="true">save</span> Guardar mi progreso</h4>
        <p class="kp-save-sub">En la web el progreso es local. Guarda con tu DIP para sumar los puntos. Las Placetas se ganan en la app de Placeta Junior.</p>
        <div class="kp-save-row">
          <input id="kp-dip" type="text" inputmode="text" autocomplete="off"
            placeholder="Tu DIP (ej: 11111111D)" value="${esc(dipGuardado)}" maxlength="20">
          <button class="kp-btn" onclick="guardarProgreso()" ${guardandoDIP ? 'disabled' : ''}>${guardandoDIP ? 'Guardando…' : '<span class="material-symbols-rounded" aria-hidden="true">save</span> Guardar'}</button>
        </div>
        <div id="kp-msg" class="kp-msg ${msgGuardar.startsWith('✅') ? 'ok' : (msgGuardar ? 'bad' : '')}">${msgGuardar}</div>
      </div>`;
    } else if (destinoProgresoIO?.tipo === 'perfil') {
      const modo = destinoProgresoIO.modo || 'local';
      guardar = `
      <div class="kp-save">
        <h4><span class="material-symbols-rounded" aria-hidden="true">save</span> Guardar mi progreso</h4>
        <p class="kp-save-sub">${modo === 'centro' ? 'Se enviará al centro vinculado como progreso de este perfil, sin usar el DIP.' : 'Se guardará en el perfil de este equipo.'}</p>
        <button class="kp-btn" onclick="guardarProgresoPerfil()" ${guardandoDIP ? 'disabled' : ''}>${guardandoDIP ? 'Guardando…' : '<span class="material-symbols-rounded" aria-hidden="true">save</span> Guardar'}</button>
        <div id="kp-msg" class="kp-msg ${msgGuardar.startsWith('✅') ? 'ok' : (msgGuardar ? 'bad' : '')}">${msgGuardar}</div>
      </div>`;
    }
  }
  return `
    <div class="kp-screen">
      ${pjEstrellasFinal(kpScore.verdes, kpScore.rojos)}
      <h3 class="kp-title">¡Lo has conseguido!</h3>
      <p class="kp-desc">${esc(s.tit)}</p>
      <div class="kp-score">
        <div class="kp-score-item verdes"><span class="kp-score-num">🟢</span>${kpScore.verdes} <small>puntos verdes</small></div>
        <div class="kp-score-item rojos"><span class="kp-score-num">🔴</span>${kpScore.rojos} <small>puntos rojos</small></div>
      </div>
      ${cuadernillo || !recompensaMax ? '' : `<div class="kp-reward"><span class="material-symbols-rounded kp-reward-ico" aria-hidden="true">redeem</span> <strong>${recompensaMax} Pz</strong> al completarla en la app</div>`}
      ${guardar}
      ${acciones}
      <div class="kp-hint">💪 ¡Sigue así, campeón!</div>
    </div>`;
}

// Guardar el progreso (puntos verdes/rojos) con el DIP del junior
async function guardarProgreso() {
  const inp = document.getElementById('kp-dip');
  if (!inp) return;
  const dip = inp.value.trim();
  if (!dip) { msgGuardar = '❌ Escribe tu DIP para guardar.'; renderPantalla(); return; }
  if (!actividadActual || !actividadActual.id) { msgGuardar = '❌ No se puede guardar: actividad sin id.'; renderPantalla(); return; }
  guardandoDIP = true;
  renderPantalla();
  const respuestas = [];
  for (let i = 0; i < kpScore.verdes; i++) respuestas.push({ idx: i, correcta: true });
  for (let i = 0; i < kpScore.rojos; i++) respuestas.push({ idx: kpScore.verdes + i, correcta: false });
  try {
    const res = await fetch(`${API_BASE}/actividades/${actividadActual.id}/realizar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dip, respuestas, puntos_verdes: kpScore.verdes, puntos_rojos: kpScore.rojos, resultado_id: `${actividadActual.id}:final${actividadActual._unidadIndex != null ? `:unidad:${actividadActual._unidadIndex}` : ''}`, puntos_maximos: maxPuntosDePartida(), resultado_final: true, unidad: actividadActual._unidadIndex != null ? actividadActual._unidadIndex : undefined, recompensa_unidad: actividadActual._unidadIndex != null ? Number(actividadActual.recompensa || 0) : undefined })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      dipGuardado = dip;
      try { localStorage.setItem('pj-dip', dip); } catch (e) { /* sin almacenamiento */ }
      const extra = data.recompensa !== undefined ? ` · +${data.recompensa} Pz` : '';
      msgGuardar = `✅ ¡Guardado! ${kpScore.verdes} verdes y ${kpScore.rojos} rojos sumados${extra}.`;
    } else {
      msgGuardar = `❌ ${data.error || 'No se pudo guardar. Comprueba tu DIP.'}`;
    }
  } catch (e) {
    msgGuardar = '❌ Error de conexión. Inténtalo otra vez.';
  }
  guardandoDIP = false;
  renderPantalla();
}

async function guardarProgresoPerfil() {
  const destino = destinoProgresoIO;
  if (actividadActual?._preview || destino?.tipo !== 'perfil' || !actividadActual?.id || guardandoDIP) return;
  guardandoDIP = true;
  msgGuardar = '';
  renderPantalla();
  try {
    if (destino.host.PJPerfiles.activo() !== destino.perfilId) {
      msgGuardar = '❌ El perfil activo ha cambiado; vuelve a abrir la actividad para guardar.';
      guardandoDIP = false;
      renderPantalla();
      return;
    }
    const politica = await destino.host.PJVinculo.leerPolitica();
    if (!politica?.config || !['local', 'centro'].includes(politica.config.progreso)
        || !destino.host.PJPerfiles.progresoPermitido(politica).permitido) {
      msgGuardar = '❌ La configuración no permite guardar el progreso.';
      guardandoDIP = false;
      renderPantalla();
      return;
    }
    const previo = await destino.host.PJPerfiles.leerProgreso(destino.perfilId, politica);
    const datos = previo && typeof previo === 'object' ? previo : {};
    const actividades = datos.actividades && typeof datos.actividades === 'object' ? datos.actividades : {};
    const clave = actividadActual._unidadIndex != null
      ? `${actividadActual._actividadId || actividadActual.id}::unidad::${actividadActual._unidadIndex}`
      : String(actividadActual.id);
    const resumen = window.PJProgreso?.leer?.();
    const guardado = await destino.host.PJPerfiles.guardarProgreso(destino.perfilId, {
      ...datos,
      ...(resumen && typeof resumen === 'object' ? { resumen } : {}),
      actividades: { ...actividades, [clave]: { verdes: kpScore.verdes, rojos: kpScore.rojos, completada: true } }
    }, politica);
    msgGuardar = guardado?.remoto
      ? '✅ Progreso enviado al centro para este perfil.'
      : guardado?.guardado
      ? '✅ Progreso guardado en el perfil de este equipo.'
      : '❌ La configuración no permite guardar el progreso.';
  } catch (e) {
    msgGuardar = '❌ No se pudo guardar el progreso en este equipo.';
  }
  guardandoDIP = false;
  renderPantalla();
}

function lluviaConfetti() {
  const cont = document.getElementById('confetti');
  if (!cont) return;
  cont.innerHTML = '';
  const colores = ['#FF3333', '#FF6600', '#D6CE52', '#336E45', '#3A00E1', '#4E3B70'];
  for (let i = 0; i < 42; i++) {
    const s = document.createElement('span');
    s.className = 'shape confetti-piece';
    s.style.left = (Math.random() * 100) + 'vw';
    s.style.width = (10 + Math.random() * 16) + 'px';
    s.style.height = (12 + Math.random() * 16) + 'px';
    s.style.color = colores[i % colores.length];
    s.style.animationDuration = (2.5 + Math.random() * 2.5) + 's';
    s.style.animationDelay = (Math.random() * 0.9) + 's';
    cont.appendChild(s);
  }
  cont.classList.remove('hidden');
  setTimeout(() => { cont.classList.add('hidden'); cont.innerHTML = ''; }, 6500);
}

function screenRelacionar(s, est) {
  const b = bloquesJuego[s.bi];
  const pares = b.pares || [];
  const modo = b.modo || 'emparejar';
  if (modo === 'escribir') return screenRelacionarEscribir(s, est, pares);
  const hechas = est.hechas || {};
  // Columnas barajadas: el orden no coincide para que no estén uno al lado del otro
  const izqOrder = est.ordenIzq && est.ordenIzq.length === pares.length ? est.ordenIzq : pares.map((_, j) => j);
  const derOrder = est.ordenDer && est.ordenDer.length === pares.length ? est.ordenDer : pares.map((_, j) => j);
  const izqCls = (j) => (hechas[j] ? ' ok' : (est.izq === j ? ' sel' : ''));
  const derCls = (j) => (hechas[j] ? ' ok' : '');
  const itemIzq = (j) => pares[j].izq_img
    ? `<div class="kp-pair-img" style="background-image:url('${esc(pjUrlImg(pares[j].izq_img))}')" role="img" aria-label="${esc(pares[j].izq_alt || pares[j].izq || 'Imagen')}" title="${esc(pares[j].izq || '')}"></div>`
    : esc(pares[j].izq || '…');
  let html = `<div class="kp-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">link</span> Relacionar</div>`;
  if (b.imagen_url) html += kpImg(b.imagen_url, b.fuente, b.imagen_alt);
  html += `<div class="kp-match">
      <div class="kp-col">${izqOrder.map((j) => `<button type="button" class="kp-pair${izqCls(j)}" onclick="kpIzq(${pantallaIdx},${j})" ${hechas[j] ? 'disabled' : ''} aria-pressed="${est.izq === j || !!hechas[j]}" aria-label="${esc(pares[j].izq_alt || pares[j].izq || 'Elemento para relacionar')}">${hechas[j] ? '✅ ' : ''}${itemIzq(j)}</button>`).join('')}</div>
      <div class="kp-col">${derOrder.map((j) => `<button type="button" class="kp-pair alt${derCls(j)}" onclick="kpDer(${pantallaIdx},${j})" ${hechas[j] ? 'disabled' : ''} aria-label="${esc(pares[j].der || 'Elemento para relacionar')}">${hechas[j] ? '✅ ' : ''}${esc(pares[j].der || '…')}</button>`).join('')}</div>
    </div>`;
  if (pares.length > 0 && Object.keys(hechas).length >= pares.length) html += `<div class="kp-msg ok">¡Todo emparejado! 🎉</div>`;
  html += `<div class="kp-hint">👆 Toca una tarjeta de cada lado para emparejar</div></div>`;
  return html;
}

// Modo "escribir la palabra": ve el pictograma y escribe la palabra que corresponde
function screenRelacionarEscribir(s, est, pares) {
  const b = bloquesJuego[s.bi];
  const escrito = est.escrito || {};
  const done = pares.every((_, j) => escrito[j] === 'ok');
  let html = `<div class="kp-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">edit_note</span> Escribe la palabra</div>`;
  if (b.imagen_url) html += kpImg(b.imagen_url, b.fuente, b.imagen_alt);
  html += `<div class="kp-esc-list">`;
  pares.forEach((p, j) => {
    const st = escrito[j];
    const pista = (p.izq || '').trim();
    html += `<div class="kp-esc-item">
      <div class="kp-esc-fig">${p.izq_img
        ? `<img src="${esc(p.izq_img)}" alt="${esc(p.izq_alt || pista || p.der || '')}">`
        : `<span class="kp-esc-texto">${esc(pista || '…')}</span>`}</div>
      <div class="kp-input-row">
        <input id="kp-esc-${pantallaIdx}-${j}" class="kp-input" type="text" placeholder="Escribe la palabra…" ${st === 'ok' ? 'disabled' : ''} value="${st === 'ok' ? esc(p.der) : ''}" />
        ${st === 'ok' ? '<span class="kp-msg ok">¡Correcto! ✅</span>'
          : `<span style="display:inline-flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;">${st === 'err' ? '<span class="kp-msg bad">Casi… inténtalo otra vez</span>' : ''}<button class="kp-check" onclick="kpEscribir(${pantallaIdx},${j})">Comprobar</button></span>`}
      </div>
    </div>`;
  });
  html += `</div>`;
  if (done && pares.length > 0) html += `<div class="kp-msg ok">¡Todo correcto! 🎉</div>`;
  html += `<div class="kp-hint">✏️ Escribe la palabra que corresponde a cada pictograma</div></div>`;
  return html;
}
function normaliza(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
// Intenta pasar una palabra a singular (perros→perro, flores→flor) para
// tolerar singular/plural en las respuestas.
function singulariza(p) {
  p = normaliza(p);
  if (!p || p.length <= 2) return p;
  if (p.endsWith('es')) { const b = p.slice(0, -2); if (b.length >= 2) return b; }
  else if (p.endsWith('s')) { const b = p.slice(0, -1); if (b.length >= 2) return b; }
  return p;
}
function igualPalabra(a, b) { return normaliza(a) === normaliza(b) || singulariza(a) === singulariza(b); }
function kpEscribir(idx, j) {
  const est = kpEstado[idx];
  const b = bloquesJuego[pantallas[idx].bi];
  const p = b.pares[j];
  const val = (document.getElementById('kp-esc-' + idx + '-' + j)?.value || '');
  const res = window.PJCorreccion ? PJCorreccion.evaluar(val, [p.der].concat(p.alternativas || []), !!b.ortografia) : (normaliza(val) === normaliza(p.der) ? 'bien' : 'mal');
  if (res === 'vacio') return;
  est.escrito = est.escrito || {};
  // «Casi»: errata de tilde o tecla vecina. Se avisa y no cuenta como fallo
  if (res === 'casi') { est.escrito[j] = 'err'; renderPantalla(); return; }
  const okk = res === 'bien';
  est.escrito[j] = okk ? 'ok' : 'err';
  if (okk) kpScore.verdes++; else kpScore.rojos++;
  renderPantalla();
}
function kpIzq(idx, j) {
  const est = kpEstado[idx];
  est.izq = (est.izq === j) ? null : j;
  renderPantalla();
}
function kpDer(idx, j) {
  const est = kpEstado[idx];
  if (est.izq === null) return;
  if (est.izq === j) { est.hechas[j] = true; kpScore.verdes++; }
  else kpScore.rojos++;
  est.izq = null;
  renderPantalla();
}

function screenOrdenar(s, est) {
  const b = bloquesJuego[s.bi];
  const n = (b.items || []).length;
  const done = est.orden.slice(0, est.hechas);
  const pend = est.orden.slice(est.hechas);
  let html = `<div class="kp-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">format_list_numbered</span> Ordena los pasos</div>`;
  if (b.imagen_url) html += kpImg(b.imagen_url, b.fuente, b.imagen_alt);
  html += `<div class="kp-steps">`;
  done.forEach((ix, k) => { html += `<div class="kp-step done"><span class="kp-num" aria-hidden="true">${k + 1}</span>${esc(b.items[ix] || '…')}</div>`; });
  pend.forEach((ix) => { html += `<button type="button" class="kp-step" onclick="kpOrden(${pantallaIdx},${ix})" aria-label="Paso: ${esc(b.items[ix] || '…')}"><span class="kp-num" aria-hidden="true">?</span>${esc(b.items[ix] || '…')}</button>`; });
  html += `</div>`;
  if (est.hechas >= n) html += `<div class="kp-msg ok">¡Orden perfecto! 🎉</div>`;
  else if (est.err) html += `<div class="kp-msg bad">👀 Ese no es el siguiente paso</div>`;
  html += `<div class="kp-hint">👆 Pulsa los pasos en el orden correcto</div></div>`;
  return html;
}
function kpOrden(idx, ix) {
  const est = kpEstado[idx];
  if (est.orden[est.hechas] === ix) { est.hechas++; est.err = false; kpScore.verdes++; renderPantalla(); return; }
  kpScore.rojos++;
  est.err = true;
  renderPantalla();
  setTimeout(() => { if (kpEstado[idx]) { est.err = false; renderPantalla(); } }, 900);
}

function screenCompletar(s, est) {
  const b = bloquesJuego[s.bi];
  const estado = est.estado || {};
  const modo = b.modo || 'escribir';
  let html = `<div class="kp-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">edit_note</span> Completa la frase</div>`;
  if (b.imagen_url) html += kpImg(b.imagen_url, b.fuente, b.imagen_alt);
  (b.frases || []).forEach((f, fi) => {
    const st = estado[fi];
    html += `<div class="kp-frase">${esc(f.texto || '').replace('___', '<span class="kp-blank"></span>')}</div>`;
    if (modo === 'opciones') {
      // Opciones barajadas una sola vez por pantalla (en est.opciones)
      if (!est.opciones) est.opciones = {};
      if (!est.opciones[fi]) {
        est.opciones[fi] = [f.respuesta, ...(f.opciones || [])].filter(Boolean).sort(() => Math.random() - 0.5);
      }
      const barajadas = est.opciones[fi];
      html += `<div class="kp-chips">`;
      barajadas.forEach((op, k) => {
        const esCorrecta = st === 'ok' && op === f.respuesta;
        const esFallada = st === 'err' && est.selOpc === fi + ':' + k;
        const cls = (esCorrecta ? ' ok' : '') + (esFallada ? ' bad' : '') + (st === 'ok' && !esCorrecta ? ' muted' : '');
        html += `<button class="kp-chip${cls}" onclick="kpCompletarOpcion(${pantallaIdx},${fi},${k})">${esc(op)}</button>`;
      });
      html += `</div>`;
      if (st === 'ok') html += `<div class="kp-msg ok">¡Correcto! ✅</div>`;
      else if (st === 'err') html += `<div class="kp-msg bad">Casi… elige otra opción</div>`;
    } else {
      html += `<div class="kp-input-row">
        <input id="kp-fill-${pantallaIdx}-${fi}" class="kp-input" type="text" placeholder="Escribe la palabra…" ${st ? 'disabled' : ''} value="${st ? esc(f.respuesta) : ''}" />
        ${st === 'ok' ? '<span class="kp-msg ok">¡Correcto! ✅</span>'
          : st === 'err' ? '<span class="kp-msg bad">Casi… inténtalo otra vez</span>'
          : `<button class="kp-check" onclick="kpComprobar(${pantallaIdx},${fi})">Comprobar</button>`}
      </div>`;
    }
  });
  html += `<div class="kp-hint">${modo === 'opciones' ? '👆 Elige la palabra que falta' : '👆 Escribe la palabra que falta'}</div></div>`;
  return html;
}
function kpComprobar(idx, fi) {
  const est = kpEstado[idx];
  const b = bloquesJuego[pantallas[idx].bi];
  const f = b.frases[fi];
  const val = (document.getElementById('kp-fill-' + idx + '-' + fi)?.value || '');
  const okk = igualPalabra(val, f.respuesta);
  est.estado[fi] = okk ? 'ok' : 'err';
  if (okk) kpScore.verdes++; else kpScore.rojos++;
  renderPantalla();
}
function kpCompletarOpcion(idx, fi, k) {
  const est = kpEstado[idx];
  if (est.estado && est.estado[fi] === 'ok') return;
  const b = bloquesJuego[pantallas[idx].bi];
  const f = b.frases[fi];
  const op = (est.opciones && est.opciones[fi] && est.opciones[fi][k]) || '';
  est.selOpc = fi + ':' + k;
  const okk = igualPalabra(op, f.respuesta);
  if (!est.estado) est.estado = {};
  est.estado[fi] = okk ? 'ok' : 'err';
  if (okk) kpScore.verdes++; else kpScore.rojos++;
  renderPantalla();
}

// ── Mapamundi (Leaflet + world-atlas) ───────────────────────────────
const MAP_STYLE = { color: '#b6c2d9', weight: 0.5, fillColor: '#dbeafe', fillOpacity: 0.85 };
// España: bordes internos algo más marcados para distinguir cada zona.
const SPAIN_STYLE = { color: '#8ea3c4', weight: 1, fillColor: '#dbeafe', fillOpacity: 0.95 };
function screenMapa(s, est) {
  // Sin lista de candidatos ni etiquetas: localizar no debe revelar la respuesta.
  return `<div class="kp-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">public</span> Localiza en el mapamundi · ${s.qi + 1} de ${s.n}</div>
    <div class="kp-map-q">${esc(s.pide)}</div>
    <div class="kp-map" id="kp-map-${pantallaIdx}"></div>
    <div class="kp-hint">👆 Toca en el mapa dónde está el lugar que te piden. Acerca con la rueda o con dos dedos para mirar mejor.</div>
  </div>`;
}
function screenEspana(s, est) {
  const rotulo = s.modo === 'comunidades' ? 'Comunidades de España' : 'Provincias de España';
  return `<div class="kp-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">map</span> ${rotulo} · ${s.qi + 1} de ${s.n}</div>
    <div class="kp-map-q">${esc(s.pide)}</div>
    <div class="kp-map" id="kp-map-${pantallaIdx}"></div>
    <div class="kp-hint">👆 Toca en el mapa la zona correcta. Acerca con la rueda o con dos dedos para ver bien las islas.</div>
  </div>`;
}
function iniciarEspana(idx) {
  const s = pantallas[idx];
  const cont = document.getElementById('kp-map-' + idx);
  if (!cont || !s || s.tipo !== 'espana') return;
  MAPA_MUNDI.cargarTodo()
    .then(() => MAPA_MUNDI.cargarEspana(s.modo))
    .then(fc => {
      if (!document.body.contains(cont)) return;
      if (!window.L) { cont.innerHTML = '<div class="kp-msg bad">No se pudo cargar el mapa (comprueba la conexión).</div>'; return; }
      const map = L.map(cont, { minZoom: 3, maxZoom: 10, zoomControl: true, attributionControl: false, scrollWheelZoom: true, maxBounds: [[25, -32], [46, 8]] });
      (window.__pjMapas = window.__pjMapas || []).push(map);
      const layer = L.geoJSON(fc, {
        style: SPAIN_STYLE,
        onEachFeature: (feat, lyr) => {
          const cod = (feat.properties && feat.properties.cod) || '';
          lyr.on('click', () => kpEspana(idx, cod));
          lyr.on('mouseover', () => { if (!(kpEstado[idx] && kpEstado[idx].respondida)) lyr.setStyle({ fillColor: '#a5c8f0', color: '#5b6b8c', weight: 1.5 }); });
          lyr.on('mouseout', () => { if (!(kpEstado[idx] && kpEstado[idx].respondida)) lyr.setStyle(SPAIN_STYLE); });
        }
      }).addTo(map);
      if (kpEstado[idx] && kpEstado[idx].respondida) {
        layer.eachLayer(ll => {
          const cod = ll.feature && ll.feature.properties && ll.feature.properties.cod;
          if (cod === s.correctaCod) ll.setStyle({ fillColor: '#22a06b', color: '#166534', weight: 1.5, fillOpacity: 0.9 });
          else if (cod === kpEstado[idx].sel) ll.setStyle({ fillColor: '#f87171', color: '#991b1b', weight: 1.5, fillOpacity: 0.9 });
        });
      }
      // Encuadrar toda España (península + Canarias + Baleares) y medir bien.
      setTimeout(() => {
        try {
          const b = layer.getBounds();
          if (b && b.isValid && b.isValid()) map.fitBounds(b, { padding: [20, 20], maxZoom: 6 });
          map.invalidateSize();
        } catch (e) { /* ok */ }
      }, 60);
    })
    .catch(() => { if (document.body.contains(cont)) cont.innerHTML = '<div class="kp-msg bad">No se pudo cargar el mapa (comprueba la conexión).</div>'; });
}
function kpEspana(idx, cod) {
  const s = pantallas[idx], est = kpEstado[idx];
  if (!est || !s || s.tipo !== 'espana' || est.respondida || !cod) return;
  est.respondida = true; est.sel = cod; est.acierto = (cod === s.correctaCod);
  if (est.acierto) { kpScore.verdes++; if (window.pjSonido) pjSonido.exito(); }
  else { kpScore.rojos++; if (window.pjSonido) pjSonido.error(); }
  renderPantalla();
  mostrarFeedback(est.acierto, s.correctaEn, function () {
    if (pantallaIdx < pantallas.length - 1) pantallaIdx++;
    renderPantalla();
  });
}
function destruirMapas() {
  const arr = window.__pjMapas || [];
  arr.forEach(m => { try { m.remove(); } catch (e) { /* ok */ } });
  window.__pjMapas = [];
}
function iniciarMapa(idx) {
  const s = pantallas[idx];
  const cont = document.getElementById('kp-map-' + idx);
  if (!cont || !s || s.tipo !== 'mapa') return;
  MAPA_MUNDI.cargarTodo()
    .then(() => MAPA_MUNDI.cargarGeo())
    .then(geo => {
      if (!document.body.contains(cont)) return;
      if (!window.L) { cont.innerHTML = '<div class="kp-msg bad">No se pudo cargar el mapa (comprueba la conexión).</div>'; return; }
      const map = L.map(cont, { minZoom: 2, maxZoom: 6, zoomControl: true, attributionControl: false, scrollWheelZoom: true, maxBounds: [[-85, -180], [85, 180]] });
      map.setView([20, 0], 2);
      (window.__pjMapas = window.__pjMapas || []).push(map);
      const layer = L.geoJSON(geo, {
        style: MAP_STYLE,
        onEachFeature: (feat, lyr) => {
          const en = (feat.properties && feat.properties.name) || '';
          lyr.on('click', () => kpMapa(idx, en));
          lyr.on('mouseover', () => { if (!(kpEstado[idx] && kpEstado[idx].respondida)) lyr.setStyle({ fillColor: '#a5c8f0', color: '#64748b', weight: 1 }); });
          lyr.on('mouseout', () => { if (!(kpEstado[idx] && kpEstado[idx].respondida)) lyr.setStyle(MAP_STYLE); });
        }
      }).addTo(map);
      if (kpEstado[idx] && kpEstado[idx].respondida) {
        layer.eachLayer(ll => {
          const en = ll.feature && ll.feature.properties && ll.feature.properties.name;
          if (en === s.correctaEn) ll.setStyle({ fillColor: '#22a06b', color: '#166534', weight: 1.5, fillOpacity: 0.9 });
          else if (en === kpEstado[idx].sel) ll.setStyle({ fillColor: '#f87171', color: '#991b1b', weight: 1.5, fillOpacity: 0.9 });
        });
      }
      setTimeout(() => { try { map.invalidateSize(); } catch (e) { /* ok */ } }, 60);
    })
    .catch(() => { if (document.body.contains(cont)) cont.innerHTML = '<div class="kp-msg bad">No se pudo cargar el mapa (comprueba la conexión).</div>'; });
}
function kpMapa(idx, en) {
  const s = pantallas[idx];
  const est = kpEstado[idx];
  if (!est || !s || s.tipo !== 'mapa' || est.respondida) return;
  est.respondida = true;
  est.sel = en;
  est.acierto = (en === s.correctaEn);
  if (est.acierto) { kpScore.verdes++; if (window.pjSonido) pjSonido.exito(); }
  else { kpScore.rojos++; if (window.pjSonido) pjSonido.error(); }
  renderPantalla();
  mostrarFeedback(est.acierto, MAPA_MUNDI.esDe(s.correctaEn), function () {
    if (pantallaIdx < pantallas.length - 1) pantallaIdx++;
    renderPantalla();
  });
}

// ── Mecanografía: escribir palabras/textos con el teclado ───────────
function normalizaMeca(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function kpMecaSlots(s, est) {
  const t = s.target || '', typed = est.typed || '';
  let h = '';
  for (let i = 0; i < t.length; i++) {
    let cls = 'kp-meca-slot', val = '&nbsp;';
    if (i < typed.length) {
      if (normalizaMeca(typed[i]) === normalizaMeca(t[i])) { cls += ' on'; val = esc(t[i]); }
      else { cls += ' bad'; val = esc(typed[i]); }
    } else if (i === typed.length) { cls += ' cur'; }
    h += '<span class="' + cls + '">' + val + '</span>';
  }
  return '<div class="kp-meca-slots" role="textbox" aria-label="Escribe: ' + esc(t) + '">' + h + '</div>';
}
function screenMeca(s, est) {
  const t = s.target || '';
  const done = est.respondida;
  return `<div class="kp-screen kp-meca-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">keyboard</span> Escribe con el teclado · ${s.mi + 1} de ${s.n}</div>
    <div class="kp-meca-word">${esc(t)}</div>
    <div id="kp-meca-slots-${pantallaIdx}">${kpMecaSlots(s, est)}</div>
    <input id="kp-meca-input-${pantallaIdx}" class="kp-meca-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Escribe aquí…" ${done ? 'disabled' : ''} oninput="kpMecaInput(this, ${pantallaIdx})" onkeydown="if(event.key==='Enter'){ event.preventDefault(); kpMecaInput(this, ${pantallaIdx}); }" />
    <div class="kp-meca-row"><button type="button" class="kp-btn kp-btn-ghost" onclick="kpMecaSkip(${pantallaIdx})">No lo sé</button></div>
    <div class="kp-hint">⌨️ Escribe en el teclado la palabra de arriba.</div>
  </div>`;
}
function kpMecaInput(el, idx) {
  const s = pantallas[idx], est = kpEstado[idx];
  if (!s || est.respondida || s.tipo !== 'meca') return;
  let v = (typeof el === 'string' ? el : (el && el.value)) || '';
  if (v.length > s.target.length) { v = v.slice(0, s.target.length); if (el && el.value !== undefined) el.value = v; }
  est.typed = v;
  const caja = document.getElementById('kp-meca-slots-' + idx);
  if (caja) caja.innerHTML = kpMecaSlots(s, est);
  if (v === s.target) {
    est.respondida = true; est.acierto = true;
    kpScore.verdes++; if (window.pjSonido) pjSonido.exito();
    renderPantalla();
    mostrarFeedback(true, s.target, function () { if (pantallaIdx < pantallas.length - 1) pantallaIdx++; renderPantalla(); });
  }
}
function kpMecaSkip(idx) {
  const s = pantallas[idx], est = kpEstado[idx];
  if (!s || est.respondida || s.tipo !== 'meca') return;
  est.respondida = true; est.acierto = false;
  kpScore.rojos++; if (window.pjSonido) pjSonido.error();
  renderPantalla();
  mostrarFeedback(false, 'La palabra era «' + s.target + '»', function () { if (pantallaIdx < pantallas.length - 1) pantallaIdx++; renderPantalla(); }, { saltada: true });
}

// ── Números y operaciones con bloques (estilo "cubitos") ────────────
function nbColor(n) { const p = ['#ff8a00', '#e11d48', '#7c3aed', '#2563eb', '#0d9488', '#16a34a', '#eab308', '#db2777']; return p[n % p.length]; }
function nbOpciones(c) {
  const set = new Set([c]); let d = 1;
  while (set.size < 4) { if (c + d >= 0) set.add(c + d); if (c - d >= 0) set.add(c - d); d++; }
  let arr = [...set].slice(0, 4);
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp; }
  return arr;
}
function nbCubos(n, colorOverride) {
  let h = '';
  for (let i = 0; i < n; i++) { h += '<span class="nb-cube" style="background:' + (colorOverride || nbColor(n)) + '"></span>'; }
  return h;
}
function nbPiezas(T) {
  const base = [1, 2, 3, 4, 5, 10];
  let arr = base.filter(v => v < T);                 // nunca regala la pieza = objetivo
  if (arr.length < 4) {
    for (let i = 1; arr.length < 4 && i < T; i++) { if (!arr.includes(i)) arr.push(i); }
  }
  arr.sort((x, y) => x - y);
  if (!arr.includes(1)) arr.unshift(1);              // el 1 garantiza poder construirlo
  return arr.length ? arr : [1];
}
function nbPiezaHTML(v) {
  const c = nbColor(v);
  let sq = '';
  const mini = Math.min(v, 10);
  for (let i = 0; i < mini; i++) sq += '<span class="nb-px" style="background:' + c + '"></span>';
  return '<span class="nb-piece-inner">' + sq + '</span><span class="nb-piece-val">' + v + '</span>';
}
function screenNB(s, est) {
  const M = s.modo;
  const etiquetas = { contar: 'Contar', sumar: 'Sumar', restar: 'Restar', construir: 'Construir' };
  let cuerpo = '', opsHTML = '';
  if (M !== 'construir') {
    opsHTML = '<div class="kp-opts nb-opts">' + (s.opciones || []).map((o, k) =>
      '<div class="kp-opt nb-opt" onclick="kpNBResp(' + pantallaIdx + ',' + Number(o) + ')"><span class="kp-letra">' + 'ABCD'[k] + '</span>' + Number(o) + '</div>').join('') + '</div>';
  }
  if (M === 'contar') {
    cuerpo = '<div class="nb-fig nb-fig-big">' + nbCubos(s.correcto) + '</div>';
  } else if (M === 'sumar' || M === 'restar') {
    const sg = (M === 'sumar') ? '+' : '−';
    cuerpo = '<div class="nb-fig nb-op">' + nbCubos(s.a) + '<span class="nb-sign">' + sg + '</span>' + nbCubos(s.b) + '</div>';
  } else {
    const n = est.contador || 0, meta = s.objetivo || 0, queda = meta - n;
    const piezas = s.piezas || [];
    const piezasHTML = piezas.map(v => '<div class="nb-piece" draggable="true" data-v="' + v + '" title="Bloque de valor ' + v + '" role="button" tabindex="0" aria-label="Añadir bloque de valor ' + v + '" ondragstart="kpNBDrag(event)" onclick="kpNBAdd(event,' + pantallaIdx + ',' + v + ')">' + nbPiezaHTML(v) + '</div>').join('');
    cuerpo = '<div class="nb-build">' +
      '<div class="nb-goal">Meta: <strong>' + meta + '</strong>' + (queda > 0 ? ' · te faltan ' + queda : ' · ¡completado!') + '</div>' +
      '<div class="nb-board' + (n ? ' filled' : '') + '" ondrop="kpNBAdd(event,' + pantallaIdx + ',null)" ondragover="if(event.preventDefault)event.preventDefault()" aria-label="Zona para construir el número">' +
        (n === 0 ? '<span class="nb-board-empty">Arrastra aquí los cubos para fusionarlos</span>' : '<span class="nb-rod" style="--c:' + nbColor(n) + '">' + nbCubos(n, nbColor(n)) + '</span>') +
      '</div>' +
      '<div class="nb-value"><strong>' + n + '</strong> cubo' + (n === 1 ? '' : 's') + ' fusionados</div>' +
      '<div class="nb-tray" aria-label="Cubos que puedes arrastrar">' + piezasHTML + '</div>' +
      '<div id="kp-nb-aviso-' + pantallaIdx + '" class="kp-msg' + (est.aviso ? ' bad' : '') + '">' + esc(est.aviso || '') + '</div>' +
      '<div class="nb-build-ctrl">' +
        '<button type="button" class="kp-btn kp-btn-ghost" onclick="kpNBDeshacer(' + pantallaIdx + ')" ' + (!(est.historia && est.historia.length) ? 'disabled' : '') + '>Deshacer</button>' +
        '<button type="button" class="kp-btn kp-btn-ghost" onclick="kpNBReset(' + pantallaIdx + ')" ' + (!n ? 'disabled' : '') + '>Reiniciar</button>' +
      '</div></div>';
  }
  return `<div class="kp-screen kp-nb-screen">
    <div class="kp-qt"><span class="material-symbols-rounded" aria-hidden="true">123</span> ${etiquetas[M] || M} con bloques · ${s.ei + 1} de ${s.n}</div>
    <div class="kp-map-q">${esc(s.preguntaNb || '')}</div>
    ${cuerpo}
    ${opsHTML}
    <div class="kp-hint">${M === 'construir' ? 'Arrastra los cubos a la zona y se fusionarán. ¡Consigue llegar justo al número!' : 'Cuenta los cubos y elige la respuesta correcta.'}</div>
  </div>`;
}
function kpNBResp(idx, val) {
  const s = pantallas[idx], est = kpEstado[idx];
  if (!s || est.respondida || s.tipo !== 'nb' || s.modo === 'construir') return;
  const ok = Number(val) === s.correcto;
  est.respondida = true; est.sel = val; est.acierto = ok;
  if (ok) { kpScore.verdes++; if (window.pjSonido) pjSonido.exito(); }
  else { kpScore.rojos++; if (window.pjSonido) pjSonido.error(); }
  renderPantalla();
  mostrarFeedback(ok, String(s.correcto), function () { if (pantallaIdx < pantallas.length - 1) pantallaIdx++; renderPantalla(); });
}
function kpNBDrag(e) {
  try {
    const pieza = e.target && e.target.closest ? e.target.closest('.nb-piece') : null;
    if (pieza && e.dataTransfer) { e.dataTransfer.setData('text/plain', String(pieza.dataset.v)); e.dataTransfer.effectAllowed = 'move'; }
  } catch (err) { /* ok */ }
}
function kpNBAdd(ev, idx, v) {
  const s = pantallas[idx], est = kpEstado[idx];
  if (!s || est.respondida || s.tipo !== 'nb' || s.modo !== 'construir') return;
  if (ev && ev.preventDefault) ev.preventDefault();
  let val = (Number(v) > 0) ? Number(v) : 0;
  if (!val && ev && ev.dataTransfer) { const raw = ev.dataTransfer.getData('text/plain'); if (raw !== '') val = Number(raw); }
  if (!val || isNaN(val) || val <= 0 || !(s.piezas || []).includes(val)) return;
  const cur = est.contador || 0;
  if (cur + val > s.objetivo) {
    est.aviso = 'Te pasas: el bloque de ' + val + ' no cabe en ' + s.objetivo + '. Prueba con uno más pequeño.';
    if (window.pjSonido) pjSonido.error();
    const el = document.getElementById('kp-nb-aviso-' + idx);
    if (el) { el.textContent = est.aviso; el.classList.add('bad'); el.classList.remove('ok'); }
    return;
  }
  (est.historia = est.historia || []).push(val);
  est.contador = cur + val;
  est.aviso = '';
  if (est.contador === s.objetivo) {
    est.respondida = true; est.acierto = true;
    kpScore.verdes++; if (window.pjSonido) pjSonido.exito();
    renderPantalla();
    mostrarFeedback(true, '¡Has construido el ' + s.objetivo + ' fusionando los cubos!', function () { if (pantallaIdx < pantallas.length - 1) pantallaIdx++; renderPantalla(); });
  } else { renderPantalla(); }
}
function kpNBDeshacer(idx) {
  const s = pantallas[idx], est = kpEstado[idx];
  if (!s || est.respondida || s.tipo !== 'nb' || s.modo !== 'construir') return;
  const ultimo = (est.historia || []).pop();
  if (ultimo == null) return;
  est.contador = Math.max(0, (est.contador || 0) - ultimo);
  est.aviso = '';
  renderPantalla();
}
function kpNBReset(idx) {
  const s = pantallas[idx], est = kpEstado[idx];
  if (!s || est.respondida || s.tipo !== 'nb' || s.modo !== 'construir') return;
  est.contador = 0; est.historia = []; est.aviso = '';
  renderPantalla();
}
// Enter/Espacio activan una pieza de bloques cuando tiene el foco (accesibilidad).
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const t = e.target;
  if (!t || !t.classList || !t.classList.contains('nb-piece')) return;
  e.preventDefault();
  try { t.click(); } catch (err) { /* ok */ }
});

// ── Placeta Junior Code: editor de bloques (integrado en el player) ──
// Estética "cute": botones redondeados con iconos SVG descriptivos (no emojis).
// Cada icono es una flecha clara que muestra EXACTAMENTE qué hace Candela.
const CODE_BLOQUES_INFO = {
  avanzar:    { cat: 'mov', nombre: 'AVANZAR', clase: 'b-move', color: '#2457bd', params: [], desc: 'Avanza 1 casilla', icono: 'flecha-derecha' },
  retroceder: { cat: 'mov', nombre: 'RETROCEDER', clase: 'b-move', color: '#2457bd', params: [], desc: 'Retrocede 1 casilla', icono: 'flecha-izquierda' },
  girar:      { cat: 'mov', nombre: 'GIRAR', clase: 'b-move', color: '#2457bd', params: [{ k: 'dir', o: ['derecha', 'izquierda'] }], desc: 'Gira 90 grados', icono: 'flecha-curva' },
  girar_180:  { cat: 'mov', nombre: 'GIRAR 180°', clase: 'b-move', color: '#2457bd', params: [], desc: 'Da media vuelta', icono: 'flecha-curva' },
  saltar:     { cat: 'mov', nombre: 'SALTAR', clase: 'b-move', color: '#2457bd', params: [], desc: 'Salta 2 casillas', icono: 'flecha-salto' },
  repetir:    { cat: 'ctrl', nombre: 'REPETIR', clase: 'b-control', color: '#9a4f00', params: [{ k: 'veces', n: 1 }], anida: true, desc: 'Repite los pasos de dentro varias veces', icono: 'bucle' },
  si:         { cat: 'ctrl', nombre: 'SI', clase: 'b-control', color: '#9a4f00', params: [{ k: 'condicion', o: ['obstáculo', 'moneda', 'libre'] }], anida: true, desc: 'Comprueba qué hay delante antes de actuar', icono: 'diamante' },
  repetir_hasta: { cat: 'ctrl', nombre: 'REPETIR HASTA LA META', clase: 'b-control', color: '#9a4f00', params: [], anida: true, desc: 'Repite lo de dentro hasta llegar a la estrella', icono: 'repetir_hasta' },
  sonido:     { cat: 'efe', nombre: 'SONIDO', clase: 'b-sound', color: '#a83358', params: [{ k: 'sonido', o: ['pop', 'clic', 'exito', 'moneda', 'aplauso'] }], desc: 'Reproduce un sonido', icono: 'altavoz' },
};

// Iconos SVG 100% descriptivos (16x16, trazo blanco) para los bloques
const CODE_ICONOS_SVG = {
  'flecha-derecha': '<path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  'flecha-izquierda': '<path d="M14 8H3M7 4L3 8l4 4" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  'flecha-curva': '<path d="M8 2v7a3 3 0 0 0 3 3h3M12 9l2 3-2 3" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  'flecha-curva-der': '<path d="M8 2v5a3 3 0 0 0 3 3h3M12 7l2 3-2 3" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  'flecha-curva-izq': '<path d="M8 2v5a3 3 0 0 1-3 3H2M4 7L2 10l2 3" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  'flecha-salto': '<path d="M3 12c1-4 2-6 5-7M8 2l3 3-3 3M13 13c0-2 0-3-1-5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  'bucle': '<path d="M5 4h6a3 3 0 0 1 0 6H7M7 7l-3 3 3 3" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  'altavoz': '<path d="M2 6v4h3l4 3V3L5 6H2z" fill="currentColor"/><path d="M11 5c1.3 1.3 1.3 4.7 0 6M13.5 3.5c2 2.3 2 6.7 0 9" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  'diamante': '<path d="M8 2l6 6-6 6-6-6 6-6z" fill="currentColor"/><text x="8" y="10" text-anchor="middle" font-size="9" font-weight="800" fill="#ffffff">?</text>',
};

const CODE_ICONOS_NUEVOS = { 'flecha-derecha': 'avanzar', 'flecha-izquierda': 'retroceder', 'flecha-curva': 'girar_180', 'flecha-curva-der': 'girar_der', 'flecha-curva-izq': 'girar_izq', 'flecha-salto': 'saltar', bucle: 'repetir', diamante: 'si', altavoz: 'sonido', repetir_hasta: 'repetir_hasta' };
function codeIconoSVG(icono, extra) {
  if (window.PJIconos) return PJIconos.svg(CODE_ICONOS_NUEVOS[icono] || icono, 'blk-icono');
  const s = extra || '';
  const d = CODE_ICONOS_SVG[icono] || CODE_ICONOS_SVG['flecha-derecha'];
  return `<svg class="blk-icono" width="20" height="20" viewBox="0 0 16 16" aria-hidden="true" ${s}>${d}</svg>`;
}

// Reproduce un sonido elegido en el bloque SONIDO (o al probar el bloque).
function pjSonidoReproducir(nombre) {
  if (!window.pjSonido) return;
  const n = String(nombre || '').toLowerCase();
  try {
    if (n === 'clic') pjSonido.clic();
    else if (n === 'exito') pjSonido.exito();
    else if (n === 'moneda') pjSonido.moneda();
    else if (n === 'aplauso' || n === 'victoria') pjSonido.victoria();
    else pjSonido.pop();
  } catch (e) { /* sin sonido */ }
}

function pjCodeIdioma() {
  const raw = typeof pjIdiomaActivo === 'function' ? pjIdiomaActivo() : (() => {
    try { return JSON.parse(localStorage.getItem('junior_acc_web') || '{}').idioma || 'es'; }
    catch (_) { return 'es'; }
  })();
  const lang = String(raw).toLowerCase().split(/[-_]/)[0];
  return lang === 'ca' || lang === 'val' || lang === 'va' ? 'ca' : lang === 'en' ? 'en' : lang === 'eu' || lang === 'eus' ? 'eu' : 'es';
}

function pjCodeTexto(key) {
  const lang = pjCodeIdioma();
  const texts = {
    es: {
      repetirHasta: 'HASTA LA META',
      descRepeatUntil: 'Repite lo de dentro hasta llegar a la estrella',
      failLoop: 'El bucle no consigue llegar a la estrella.',
      preview: 'ruta prevista',
      showPath: 'Ver ruta',
      slow: 'Despacio',
      fast: 'Rápido',
      stepMode: 'Paso a paso',
      nextStep: 'Siguiente paso',
      stop: 'Parar',
      ideas: 'Ideas de programación',
      ideaSeq: 'Secuencia',
      ideaSeqText: 'Candela hace las órdenes de una en una, de arriba abajo.',
      ideaLoop: 'Bucle',
      ideaLoopText: 'Un bucle repite órdenes sin escribirlas muchas veces.',
      ideaIf: 'Condición',
      ideaIfText: 'Con SI, Candela mira antes de decidir qué hacer.',
      blocksUsed: 'Bloques: {0}',
      tipLoop: 'Truco: hay órdenes iguales seguidas. Prueba a juntarlas con REPETIR.',
      stepOf: 'Paso {0} de {1}',
      yes: 'sí',
      no: 'no',
      lap: 'Vuelta {0}',
      movement: 'Movimiento', control: 'Lógica y control', sound: 'Sonidos',
      addBlocks: '1. Elige tus bloques', paletteHelp: 'Pulsa un bloque para añadirlo. También puedes arrastrarlo.',
      program: 'Tu programa', reorder: 'Usa ↑ y ↓ para ordenar',
      run: 'Probar mi programa', undo: 'Deshacer', reset: 'Empezar de nuevo',
      hint: 'Añade bloques, ordénalos y prueba tu programa. ¡Guía a Candela hasta la estrella!',
      empty: 'Elige bloques arriba para construir tu programa.',
      add: 'Añadir', board: 'Tablero del reto de programación',
      avanzar: 'AVANZAR', retroceder: 'RETROCEDER', girar: 'GIRAR',
      loopHere: 'Pon aquí los pasos que se repiten', loopSame: 'Esto es lo que hace:', loopDone: 'Listo', loopAdd: 'Meter pasos',
      girar180: 'GIRAR 180°', saltar: 'SALTAR', repetir: 'REPETIR', si: 'SI', sonido: 'SONIDO',
      turnRight: 'Gira a la derecha', turnLeft: 'Gira a la izquierda',
      tutOrder: 'Ordena los pasos con ↑ ↓ y quita los que no quieras con ✕.',
      tutRun: 'Pulsa Probar mi programa para ver cómo se ejecuta paso a paso.',
      tuto: '¡Vamos a programar!', play: '¡A jugar!',
      exercise: 'Ejercicio', step: 'paso', steps: 'pasos', editor: 'Editor de programación',
      stepOne: 'Toca las <b>flechas redondas</b> o <b>arrástralas</b> hasta tu programa para añadir pasos.',
      stepFour: 'Llega a la <b>estrella ⭐</b> para superar el reto.',
      progression: 'Cada ejercicio es un poco más difícil. ¡Tú puedes!',
      hints: 'Pistas', inside: 'dentro', close: 'Cerrar: los siguientes pasos van fuera',
      addInside: 'Añadir pasos dentro', turnDirection: 'Dirección del giro',
      optionFor: 'Opción para', amountFor: 'Cantidad para',
      changeRight: 'Cambiar a giro a la derecha', changeLeft: 'Cambiar a giro a la izquierda',
      repeatCount: 'Número de repeticiones, entre 1 y 50', soundChoice: 'Sonido que se reproducirá',
      removeBlock: 'Quitar este bloque', moveUp: 'Subir', moveDown: 'Bajar',
      else: 'SI NO', addElse: 'Añadir pasos si la condición no se cumple',
      condition: 'Condición que se comprobará delante', ahead: '¿delante?',
      obstacle: 'obstáculo', coin: 'moneda', clear: 'libre', edge: 'borde', star: 'estrella',
      addBlock: 'Añadir', descAdvance: 'Avanza una casilla', descBack: 'Retrocede una casilla',
      descTurn: 'Gira a la derecha o a la izquierda', descTurn180: 'Da media vuelta',
      descJump: 'Salta a la siguiente casilla', descRepeat: 'Repite los pasos que hay dentro',
      descIf: 'Comprueba una condición y elige qué pasos ejecutar', descSound: 'Reproduce un sonido',
      completed: '¡Actividad completada!', exercisePassed: '¡Ejercicio {0} superado!',
      greenPoint: 'punto verde', tryAgain: 'No superado. Inténtalo de nuevo.',
      failPosition: 'La posición final ({0},{1}) no coincide con el objetivo ({2},{3}).',
      failCoins: 'Faltan monedas: {0}/{1}.', failSteps: 'Demasiados pasos: {0} (máx. {1}).',
      failRequired: 'Debes usar el bloque {0}.', failOutside: 'Candela se salió del tablero.',
      failObstacle: 'Candela chocó con un obstáculo.', failJumpOutside: 'Candela saltó fuera del tablero.',
      failJumpObstacle: 'Candela cayó sobre un obstáculo.', failDepth: 'Hay demasiados bloques anidados.',
      engineMissing: 'El motor de código no está cargado.',
      times: 'veces',
    },
    ca: {
      repetirHasta: 'FINS A LA META',
      descRepeatUntil: 'Repeteix el que hi ha dins fins a arribar a l’estrela',
      failLoop: 'El bucle no aconsegueix arribar a l’estrela.',
      preview: 'ruta prevista',
      showPath: 'Veure la ruta',
      slow: 'A poc a poc',
      fast: 'Ràpid',
      stepMode: 'Pas a pas',
      nextStep: 'Pas següent',
      stop: 'Para',
      ideas: 'Idees de programació',
      ideaSeq: 'Seqüència',
      ideaSeqText: 'Candela fa les ordres d’una en una, de dalt a baix.',
      ideaLoop: 'Bucle',
      ideaLoopText: 'Un bucle repeteix ordres sense escriure-les moltes vegades.',
      ideaIf: 'Condició',
      ideaIfText: 'Amb SI, Candela mira abans de decidir què fer.',
      blocksUsed: 'Blocs: {0}',
      tipLoop: 'Truc: hi ha ordres iguals seguides. Prova d’ajuntar-les amb REPETEIX.',
      stepOf: 'Pas {0} de {1}',
      yes: 'sí',
      no: 'no',
      lap: 'Volta {0}',
      movement: 'Moviment', control: 'Lògica i control', sound: 'Sons',
      addBlocks: '1. Tria els blocs', paletteHelp: 'Prem un bloc per a afegir-lo. També el pots arrossegar.',
      program: 'El teu programa', reorder: 'Usa ↑ i ↓ per a ordenar',
      run: 'Prova el meu programa', undo: 'Desfés', reset: 'Comença de nou',
      hint: 'Afegeix blocs, ordena’ls i prova el programa. Guia Candela fins a l’estrela!',
      empty: 'Tria blocs de dalt per a construir el programa.',
      add: 'Afegeix', board: 'Tauler del repte de programació',
      avanzar: 'AVANÇA', retroceder: 'RETROCEDEIX', girar: 'GIRA',
      loopHere: 'Posa aquí els passos que es repetixen', loopSame: 'Açò és el que fa:', loopDone: 'Fet', loopAdd: 'Afegeix passos',
      girar180: 'GIRA 180°', saltar: 'SALTA', repetir: 'REPETEIX', si: 'SI', sonido: 'SO',
      turnRight: 'Gira a la dreta', turnLeft: 'Gira a l’esquerra',
      tutOrder: 'Ordena els passos amb ↑ ↓ i elimina els que no vulguis amb ✕.',
      tutRun: 'Prem Prova el meu programa per a veure com s’executa pas a pas.',
      tuto: 'Programem!', play: 'A jugar!',
      exercise: 'Exercici', step: 'pas', steps: 'passos', editor: 'Editor de programació',
      stepOne: 'Toca les <b>fletxes redones</b> o <b>arrossega-les</b> fins al programa per a afegir passos.',
      stepFour: 'Arriba a l’<b>estrela ⭐</b> per a superar el repte.',
      progression: 'Cada exercici és una mica més difícil. Tu pots!',
      hints: 'Pistes', inside: 'dins', close: 'Tanca: els passos següents aniran fora',
      addInside: 'Afegeix passos dins', turnDirection: 'Direcció del gir',
      optionFor: 'Opció per a', amountFor: 'Quantitat per a',
      changeRight: 'Canvia al gir cap a la dreta', changeLeft: 'Canvia al gir cap a l’esquerra',
      repeatCount: 'Nombre de repeticions, entre 1 i 50', soundChoice: 'So que es reproduirà',
      removeBlock: 'Elimina aquest bloc', moveUp: 'Puja', moveDown: 'Baixa',
      else: 'SI NO', addElse: 'Afegeix passos si no es compleix la condició',
      condition: 'Condició que es comprovarà davant', ahead: '¿davant?',
      obstacle: 'obstacle', coin: 'moneda', clear: 'lliure', edge: 'vora', star: 'estrela',
      addBlock: 'Afegeix', descAdvance: 'Avança una casella', descBack: 'Retrocedeix una casella',
      descTurn: 'Gira a la dreta o a l’esquerra', descTurn180: 'Fes mitja volta',
      descJump: 'Salta a la casella següent', descRepeat: 'Repeteix els passos de dins',
      descIf: 'Comprova una condició i tria quins passos executar', descSound: 'Reprodueix un so',
      completed: 'Activitat completada!', exercisePassed: 'Repte {0} superat!',
      greenPoint: 'punt verd', tryAgain: 'No superat. Torna-ho a provar.',
      failPosition: 'La posició final ({0},{1}) no coincideix amb l’objectiu ({2},{3}).',
      failCoins: 'Falten monedes: {0}/{1}.', failSteps: 'Hi ha massa passos: {0} (màx. {1}).',
      failRequired: 'Has d’usar el bloc {0}.', failOutside: 'Candela ha eixit del tauler.',
      failObstacle: 'Candela ha xocat amb un obstacle.', failJumpOutside: 'Candela ha saltat fora del tauler.',
      failJumpObstacle: 'Candela ha caigut damunt d’un obstacle.', failDepth: 'Hi ha massa blocs imbricats.',
      engineMissing: 'No s’ha carregat el motor de codi.',
      times: 'vegades',
    },
    en: {
      repetirHasta: 'UNTIL THE GOAL',
      descRepeatUntil: 'Repeat the steps inside until you reach the star',
      failLoop: 'The loop cannot reach the star.',
      preview: 'planned path',
      showPath: 'Show path',
      slow: 'Slow',
      fast: 'Fast',
      stepMode: 'Step by step',
      nextStep: 'Next step',
      stop: 'Stop',
      ideas: 'Coding ideas',
      ideaSeq: 'Sequence',
      ideaSeqText: 'Candela follows the instructions one by one, top to bottom.',
      ideaLoop: 'Loop',
      ideaLoopText: 'A loop repeats instructions so you write them only once.',
      ideaIf: 'Condition',
      ideaIfText: 'With IF, Candela checks before deciding what to do.',
      blocksUsed: 'Blocks: {0}',
      tipLoop: 'Tip: some steps repeat in a row. Try grouping them with REPEAT.',
      stepOf: 'Step {0} of {1}',
      yes: 'yes',
      no: 'no',
      lap: 'Lap {0}',
      movement: 'Movement', control: 'Logic & control', sound: 'Sounds',
      addBlocks: '1. Choose your blocks', paletteHelp: 'Select a block to add it, or drag it into your program.',
      program: 'Your program', reorder: 'Use ↑ and ↓ to reorder',
      run: 'Run my program', undo: 'Undo', reset: 'Start over',
      hint: 'Add blocks, put them in order, and run your program. Guide Candela to the star!',
      empty: 'Choose blocks above to build your program.',
      add: 'Add', board: 'Programming challenge board',
      avanzar: 'MOVE FORWARD', retroceder: 'MOVE BACK', girar: 'TURN',
      loopHere: 'Put the steps to repeat here', loopSame: 'This is what it does:', loopDone: 'Done', loopAdd: 'Add steps',
      girar180: 'TURN 180°', saltar: 'JUMP', repetir: 'REPEAT', si: 'IF', sonido: 'SOUND',
      turnRight: 'Turn right', turnLeft: 'Turn left',
      tutOrder: 'Reorder steps with ↑ ↓ and remove unwanted ones with ✕.',
      tutRun: 'Select Run my program to watch it execute step by step.',
      tuto: 'Let’s code!', play: 'Let’s play!',
      exercise: 'Challenge', step: 'step', steps: 'steps', editor: 'Programming editor',
      stepOne: 'Tap the <b>round arrows</b> or <b>drag them</b> into your program to add steps.',
      stepFour: 'Reach the <b>star ⭐</b> to complete the challenge.',
      progression: 'Each challenge gets a little harder. You can do it!',
      hints: 'Hints', inside: 'inside', close: 'Close: the next steps go outside',
      addInside: 'Add steps inside', turnDirection: 'Turn direction',
      optionFor: 'Option for', amountFor: 'Amount for',
      changeRight: 'Switch to a right turn', changeLeft: 'Switch to a left turn',
      repeatCount: 'Number of repetitions, from 1 to 50', soundChoice: 'Sound to play',
      removeBlock: 'Remove this block', moveUp: 'Move up', moveDown: 'Move down',
      else: 'IF NOT', addElse: 'Add steps if the condition is false',
      condition: 'Condition to check ahead', ahead: 'ahead?',
      obstacle: 'obstacle', coin: 'coin', clear: 'clear', edge: 'edge', star: 'star',
      addBlock: 'Add', descAdvance: 'Move forward one square', descBack: 'Move back one square',
      descTurn: 'Turn right or left', descTurn180: 'Turn around',
      descJump: 'Jump to the next square', descRepeat: 'Repeat the steps inside',
      descIf: 'Check a condition and choose which steps to run', descSound: 'Play a sound',
      completed: 'Activity complete!', exercisePassed: 'Challenge {0} complete!',
      greenPoint: 'green point', tryAgain: 'Not completed. Try again.',
      failPosition: 'The final position ({0},{1}) does not match the goal ({2},{3}).',
      failCoins: 'Coins missing: {0}/{1}.', failSteps: 'Too many steps: {0} (max {1}).',
      failRequired: 'You must use the {0} block.', failOutside: 'Candela moved off the board.',
      failObstacle: 'Candela hit an obstacle.', failJumpOutside: 'Candela jumped off the board.',
      failJumpObstacle: 'Candela landed on an obstacle.', failDepth: 'There are too many nested blocks.',
      engineMissing: 'The code engine did not load.',
      times: 'times',
    },
    eu: {
      repetirHasta: 'HELMUGARA ARTE',
      descRepeatUntil: 'Errepikatu barrukoa izarrera iritsi arte',
      failLoop: 'Begiztak ezin du izarrera iritsi.',
      preview: 'aurreikusitako bidea',
      showPath: 'Ikusi bidea',
      slow: 'Poliki',
      fast: 'Azkar',
      stepMode: 'Urratsez urrats',
      nextStep: 'Hurrengo urratsa',
      stop: 'Gelditu',
      ideas: 'Programazio-ideiak',
      ideaSeq: 'Sekuentzia',
      ideaSeqText: 'Candelak aginduak banan-banan egiten ditu, goitik behera.',
      ideaLoop: 'Begizta',
      ideaLoopText: 'Begizta batek aginduak errepikatzen ditu, behin bakarrik idatzita.',
      ideaIf: 'Baldintza',
      ideaIfText: 'BALDIN erabilita, Candelak begiratu egiten du erabaki aurretik.',
      blocksUsed: 'Blokeak: {0}',
      tipLoop: 'Trikimailua: agindu berdinak jarraian daude. Elkartu ERREPIKATU erabiliz.',
      stepOf: '{1}tik {0}. urratsa',
      yes: 'bai',
      no: 'ez',
      lap: '{0}. itzulia',
      movement: 'Mugimendua', control: 'Logika eta kontrola', sound: 'Soinuak',
      addBlocks: '1. Aukeratu blokeak', paletteHelp: 'Sakatu bloke bat gehitzeko, edo arrastatu zure programara.',
      program: 'Zure programa', reorder: 'Erabili ↑ eta ↓ ordenatzeko',
      run: 'Probatu nire programa', undo: 'Desegin', reset: 'Berriro hasi',
      hint: 'Gehitu blokeak, ordenatu eta probatu programa. Eraman Candela izarreraino!',
      empty: 'Aukeratu goiko blokeak zure programa eraikitzeko.',
      add: 'Gehitu', board: 'Programazio-erronkaren taula',
      avanzar: 'AURRERA', retroceder: 'ATZERA', girar: 'BIRATU',
      loopHere: 'Jarri hemen errepikatuko diren urratsak', loopSame: 'Hau egiten du:', loopDone: 'Prest', loopAdd: 'Gehitu urratsak',
      girar180: '180° BIRATU', saltar: 'SALTO EGIN', repetir: 'ERREPIKATU', si: 'BALDIN', sonido: 'SOINUA',
      turnRight: 'Biratu eskuinera', turnLeft: 'Biratu ezkerrera',
      tutOrder: 'Ordenatu urratsak ↑ ↓ erabiliz eta kendu nahi ez dituzunak ✕ sakatuz.',
      tutRun: 'Sakatu Probatu nire programa urratsez urrats nola exekutatzen den ikusteko.',
      tuto: 'Programatzen hasiko gara!', play: 'Jolastera!',
      exercise: 'Erronka', step: 'urrats', steps: 'urrats', editor: 'Programazio-editorea',
      stepOne: 'Sakatu <b>gezi biribilak</b> edo <b>arrastatu</b> programara urratsak gehitzeko.',
      stepFour: 'Iritsi <b>izarrera ⭐</b> erronka gainditzeko.',
      progression: 'Erronka bakoitza pixka bat zailagoa da. Lortuko duzu!',
      hints: 'Iradokizunak', inside: 'barruan', close: 'Itxi: hurrengo urratsak kanpoan joango dira',
      addInside: 'Gehitu urratsak barruan', turnDirection: 'Biraketaren noranzkoa',
      optionFor: 'Aukera honentzat:', amountFor: 'Kopurua honentzat:',
      changeRight: 'Aldatu eskuinerako bira', changeLeft: 'Aldatu ezkerrerako bira',
      repeatCount: 'Errepikapen kopurua, 1etik 50era', soundChoice: 'Erreproduzitu beharreko soinua',
      removeBlock: 'Kendu bloke hau', moveUp: 'Mugitu gora', moveDown: 'Mugitu behera',
      else: 'BESTELA', addElse: 'Gehitu urratsak baldintza betetzen ez bada',
      condition: 'Aurrera begirako baldintza', ahead: 'aurrean?',
      obstacle: 'oztopoa', coin: 'txanpona', clear: 'libre', edge: 'ertza', star: 'izarra',
      addBlock: 'Gehitu', descAdvance: 'Egin aurrera lauki bat', descBack: 'Egin atzera lauki bat',
      descTurn: 'Biratu eskuinera edo ezkerrera', descTurn180: 'Eman bira osoa',
      descJump: 'Egin salto hurrengo laukira', descRepeat: 'Errepikatu barruko urratsak',
      descIf: 'Egiaztatu baldintza eta aukeratu exekutatzeko urratsak', descSound: 'Erreproduzitu soinu bat',
      completed: 'Jarduera osatu da!', exercisePassed: '{0}. erronka gaindituta!',
      greenPoint: 'puntu berde', tryAgain: 'Ez da gainditu. Saiatu berriro.',
      failPosition: 'Azken posizioa ({0},{1}) ez dator bat helburuarekin ({2},{3}).',
      failCoins: 'Txanponak falta dira: {0}/{1}.', failSteps: 'Urrats gehiegi: {0} (gehienez {1}).',
      failRequired: '{0} blokea erabili behar duzu.', failOutside: 'Candela taulatik atera da.',
      failObstacle: 'Candelak oztopo baten aurka jo du.', failJumpOutside: 'Candelak taulatik kanpora salto egin du.',
      failJumpObstacle: 'Candela oztopo baten gainera erori da.', failDepth: 'Bloke habiaratu gehiegi daude.',
      engineMissing: 'Kode-motorra ez da kargatu.',
      times: 'aldiz',
    }
  };
  return texts[lang][key] || texts.es[key] || key;
}

function pjCodeNombreBloque(op, fallback) {
  const keys = { girar_180: 'girar180', repetir_hasta: 'repetirHasta' };
  const key = keys[op] || op;
  const translated = pjCodeTexto(key);
  return translated === key ? fallback : translated;
}

function pjCodeDescripcionBloque(op) {
  const keys = {
    avanzar: 'descAdvance', retroceder: 'descBack', girar: 'descTurn',
    girar_180: 'descTurn180', saltar: 'descJump', repetir: 'descRepeat',
    si: 'descIf', sonido: 'descSound', repetir_hasta: 'descRepeatUntil'
  };
  return pjCodeTexto(keys[op] || op);
}

function pjCodeTraducirFallo(texto) {
  const fallos = [
    [/^La posición final \(([^,]+),([^)]+)\) no es la objetivo \(([^,]+),([^)]+)\)\./, 'failPosition'],
    [/^Faltan monedas: (\d+)\/(\d+)\./, 'failCoins'],
    [/^Demasiados pasos: (\d+) \(máx\.? (\d+)\)\./, 'failSteps'],
    [/^Debes usar el bloque (.+)\./, 'failRequired'],
    [/^Candela se salió del tablero\./, 'failOutside'],
    [/^Candela chocó con un obstáculo\./, 'failObstacle'],
    [/^Candela saltó fuera del tablero\./, 'failJumpOutside'],
    [/^Candela cayó sobre un obstáculo\./, 'failJumpObstacle'],
    [/^Demasiados bloques anidados\./, 'failDepth'],
    [/^El bucle no consigue llegar a la meta\./, 'failLoop']
  ];
  for (const [pattern, key] of fallos) {
    const match = pattern.exec(texto);
    if (match) {
      const args = key === 'failRequired' ? [pjCodeNombreBloque(
        Object.keys(CODE_BLOQUES_INFO).find(op => CODE_BLOQUES_INFO[op].nombre === match[1]) || match[1],
        match[1]
      )] : match.slice(1);
      return pjCodeTexto(key).replace(/\{(\d+)\}/g, (_, index) => args[Number(index)] ?? '');
    }
  }
  return texto;
}

// Pantalla de explicación de la actividad de código (tutorial de uso)
function screenCodeExplica(s) {
  return `
    <div class="kp-screen kp-code">
      <div class="kp-cover cover-purple">💻</div>
      <h3 class="kp-title">${pjCodeTexto('tuto')}</h3>
      <p class="kp-desc">${esc(s.explicacion)}</p>
      <div class="code-tutorial">
        <div class="code-tut-step"><span class="code-tut-n">1</span><span>${pjCodeTexto('stepOne')}</span></div>
        <div class="code-tut-step"><span class="code-tut-n">2</span><span>${pjCodeTexto('tutOrder')}</span></div>
        <div class="code-tut-step"><span class="code-tut-n">3</span><span>${pjCodeTexto('tutRun')}</span></div>
        <div class="code-tut-step"><span class="code-tut-n">4</span><span>${pjCodeTexto('stepFour')}</span></div>
      </div>
      <button type="button" class="kp-btn kp-start" onclick="pantallaNext()">🚀 ${pjCodeTexto('play')}</button>
      <div class="kp-hint">${pjCodeTexto('progression')}</div>
    </div>`;
}

let kpCodeGrupoActivo = 'mov';
function kpCodeApartado(s) {
  return s.permitidos.some(op => CODE_BLOQUES_INFO[op]?.cat === kpCodeGrupoActivo) ? kpCodeGrupoActivo : (CODE_BLOQUES_INFO[s.permitidos.find(op => CODE_BLOQUES_INFO[op])]?.cat || 'mov');
}
function kpCodeElegirApartado(cat) {
  kpCodeGrupoActivo = cat;
  document.querySelectorAll('[data-apartado]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.apartado === cat)));
  document.querySelectorAll('#kp-code-paleta [data-grupo]').forEach(g => { g.hidden = g.dataset.grupo !== cat; });
  if (window.pjSonido) pjSonido.clic();
}

function screenCode(s, est) {
  const obj = s.objetivo || {};
  const pistas = s.pistas || [];
  const total = s.total_ejercicios || 1;
  const actual = (s.ejercicio || 0) + 1;
  const grupos = [
    { cat: 'mov', nombre: pjCodeTexto('movement') },
    { cat: 'ctrl', nombre: pjCodeTexto('control') },
    { cat: 'efe', nombre: pjCodeTexto('sound') },
  ];
  const nombresBloque = {
    avanzar: pjCodeTexto('avanzar'), retroceder: pjCodeTexto('retroceder'), girar: pjCodeTexto('girar'),
    repetir_hasta: pjCodeTexto('repetirHasta'),
    girar_180: pjCodeTexto('girar180'), saltar: pjCodeTexto('saltar'), repetir: pjCodeTexto('repetir'),
    si: pjCodeTexto('si'), sonido: pjCodeTexto('sonido')
  };
  const pintarBloquePaleta = op => {
    const b = CODE_BLOQUES_INFO[op];
    if (!b) return '';
    const crearBoton = (dir, icono, etiqueta, ayuda) => `<button type="button" class="code-block cute-block" draggable="true" data-op="${op}"${dir ? ` data-dir="${dir}"` : ''} style="--blk:${b.color}" onclick="kpCodeAñadir('${op}'${dir ? `, {dir:'${dir}'}` : ''})" title="${esc(ayuda)}" aria-label="${pjCodeTexto('addBlock')} ${esc(etiqueta)}: ${esc(ayuda)}"><span class="blk-emoji">${codeIconoSVG(icono)}</span><span class="blk-nombre">${esc(etiqueta)}</span></button>`;
    if (op === 'girar') return crearBoton('derecha', 'flecha-curva-der', `${nombresBloque.girar} →`, pjCodeTexto('turnRight')) + crearBoton('izquierda', 'flecha-curva-izq', `${nombresBloque.girar} ←`, pjCodeTexto('turnLeft'));
    return crearBoton('', b.icono, nombresBloque[op] || b.nombre, pjCodeDescripcionBloque(op));
  };
  return `
    <div class="kp-screen kp-code">
      <div class="code-topline">
        <span class="code-pill code-pill-prog">${pjCodeTexto('exercise')} ${actual} / ${total}</span>
        ${s.identificador ? `<span class="code-pill code-pill-id">${esc(s.identificador)}</span>` : ''}
        ${s.etapa ? `<span class="code-pill code-pill-stage">${esc(s.etapa)}</span>` : ''}
        ${s.dificultad ? `<span class="code-pill code-pill-level">${esc(s.dificultad)}</span>` : ''}
        <span class="code-pill code-pill-tit">${esc(s.titulo || '')}</span>
      </div>
      ${s.explicacion ? `<div class="code-explica">💡 ${esc(s.explicacion)}</div>` : ''}
      <div class="kp-qt" style="margin-bottom:4px;">${esc(s.objetivo_texto)}</div>
      <div class="code-scenario-wrap">
        <svg id="kp-code-escenario" class="code-scenario" viewBox="0 0 600 380" role="img" aria-label="${pjCodeTexto('board')}"></svg>
      </div>
      <div class="code-narra" id="kp-code-narra" role="status" aria-live="polite" hidden></div>
      <div class="code-chips">
        ${obj.posicion ? '<span class="kp-chip chip-blue">⭐ 1</span>' : ''}
        ${obj.monedas ? `<span class="kp-chip chip-green">🪙 ${obj.monedas}</span>` : ''}
        ${obj.max_pasos ? `<span class="kp-chip chip-orange">⏱ ${obj.max_pasos} ${pjCodeTexto('steps')}</span>` : ''}
      </div>
      <section class="code-workbench" aria-label="${pjCodeTexto('editor')}">
        <div class="code-workbench-head">
          <div><h3 class="code-section-title">${pjCodeTexto('addBlocks')}</h3><p class="code-section-help">${pjCodeTexto('paletteHelp')}</p></div>
        </div>
        <div class="code-apartados" role="group" aria-label="${pjCodeTexto('editor')}">${grupos.filter(g => s.permitidos.some(op => CODE_BLOQUES_INFO[op]?.cat === g.cat)).map(g => `<button type="button" data-apartado="${g.cat}" aria-pressed="${g.cat === kpCodeApartado(s)}" onclick="kpCodeElegirApartado('${g.cat}')">${codeIconoSVG({ mov: 'flecha-derecha', ctrl: 'repetir', efe: 'sonido' }[g.cat])}<span>${g.nombre}</span></button>`).join('')}</div>
        <div class="code-palette" id="kp-code-paleta">
          ${grupos.map(g => {
            const ops = s.permitidos.filter(op => CODE_BLOQUES_INFO[op]?.cat === g.cat);
            return ops.length ? `<section class="code-palette-group" data-grupo="${g.cat}" ${g.cat === kpCodeApartado(s) ? '' : 'hidden'} aria-label="${pjCodeTexto('add')} ${g.nombre.toLowerCase()}"><h4>${g.nombre}</h4><div class="code-palette-items">${ops.map(pintarBloquePaleta).join('')}</div></section>` : '';
          }).join('')}
        </div>
        <div class="code-line-wrap">
          <div class="code-line-label"><span><span class="code-step-number">2</span> ${pjCodeTexto('program')}</span><span class="code-key-help">${pjCodeTexto('reorder')}</span></div>
          <div class="code-programa cute-linea" id="kp-code-programa" role="list" aria-label="${pjCodeTexto('program')}"></div>
        </div>
      </section>
      <div class="code-acciones">
        <button type="button" class="code-run-btn" id="kp-code-run" onclick="kpCodeEjecutar()" disabled><span aria-hidden="true">▶</span> ${pjCodeTexto('run')}</button>
        <button type="button" class="code-step-btn" aria-label="${pjCodeTexto('stepMode')}" title="${pjCodeTexto('stepMode')}" id="kp-code-step" onclick="kpCodePaso()" disabled>${codeIconoSVG('paso')} <span>${pjCodeTexto('stepMode')}</span></button>
        <button type="button" class="code-stop-btn" id="kp-code-stop" onclick="kpCodeParar()" hidden>${codeIconoSVG('parar')} ${pjCodeTexto('stop')}</button>
        <button type="button" class="code-speed-btn" id="kp-code-speed" onclick="kpCodeVelocidad()" aria-pressed="${kpCodeRapido}">${kpCodeRapido ? pjCodeTexto('fast') : pjCodeTexto('slow')}</button>
        <button type="button" class="code-path-btn" id="kp-code-path" onclick="kpCodeRuta()" aria-pressed="${kpCodeVerRuta}">${pjCodeTexto('showPath')}</button>
        <button type="button" class="code-undo-btn" aria-label="${pjCodeTexto('undo')}" title="${pjCodeTexto('undo')}" id="kp-code-undo" onclick="kpCodeDeshacer()" disabled><span aria-hidden="true">↶</span> ${pjCodeTexto('undo')}</button>
        <button type="button" class="code-clear-btn" aria-label="${pjCodeTexto('reset')}" title="${pjCodeTexto('reset')}" id="kp-code-clear" onclick="kpCodeVaciar()" disabled><span aria-hidden="true">⌫</span> ${pjCodeTexto('reset')}</button>
      </div>
      <div class="code-pistas">
        <details class="code-ideas"><summary>${codeIconoSVG('ayuda')} ${pjCodeTexto('ideas')}</summary><div id="kp-code-ideas"></div></details>
        ${pistas.length ? `<details><summary>💡 ${pjCodeTexto('hints')}</summary><ul>${pistas.map(p => `<li>${esc(p)}</li>`).join('')}</ul></details>` : ''}
      </div>
      <div class="kp-hint">${pjCodeTexto('hint')}</div>
    </div>`;
}

// Candela: personaje con una punta que indica hacia dónde mira.
const CODE_DIRS = ['derecha', 'abajo', 'izquierda', 'arriba'];
let kpCodeRapido = false, kpCodeVerRuta = true, kpCodeSiguiente = null;

function kpCandelaSVG(cell, fill, dir) { return PJCandela.personaje(cell, fill, dir); }

function kpCodeEstrella(R) {
  return Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? R * 0.48 : R; return `${(Math.cos(a) * k).toFixed(1)},${(Math.sin(a) * k).toFixed(1)}`; }).join(' ');
}

function kpCodeMedidas() {
  const esc = (pantallas[pantallaIdx] || {}).escenario || {};
  const W = 600, H = 380, ancho = esc.ancho || 6, alto = esc.alto || 6;
  const cell = Math.min((W - 40) / ancho, (H - 40) / alto);
  const ox = (W - cell * ancho) / 2, oy = (H - cell * alto) / 2;
  return { W, H, ancho, alto, cell, px: x => ox + x * cell + cell / 2, py: y => oy + y * cell + cell / 2 };
}

// Tablero completo (dibujos vectoriales propios). Candela se coloca aparte para poder animarla.
function kpCodeTableroHTML() {
  const s = pantallas[pantallaIdx] || {}, esc = s.escenario || {}, obj = s.objetivo || {};
  const m = kpCodeMedidas(), c = m.cell;
  const t = PJCandela.tema(esc, s.identificador || s.titulo);
  const ox = m.px(0) - c / 2, oy = m.py(0) - c / 2, bw = c * m.ancho, bh = c * m.alto;
  let html = `<rect x="0" y="0" width="${m.W}" height="${m.H}" fill="${t.fondo}" rx="14"/><rect x="${ox - 6}" y="${oy - 6}" width="${bw + 12}" height="${bh + 12}" rx="${c * 0.2}" fill="${t.borde}"/>`;
  // Adornos en el margen, fuera del camino
  if (ox > 36) [[ox / 2, 48], [m.W - ox / 2, 100], [ox / 2, m.H - 90], [m.W - ox / 2, m.H - 44], [ox / 2, m.H / 2]].forEach(([x, y]) => { html += `<g transform="translate(${x} ${y}) scale(1.7)">${t.adorno}</g>`; });
  for (let r = 0; r < m.alto; r++) for (let k = 0; k < m.ancho; k++) {
    html += `<rect x="${m.px(k) - c / 2 + 1.5}" y="${m.py(r) - c / 2 + 1.5}" width="${c - 3}" height="${c - 3}" rx="${c * 0.16}" fill="${(r + k) % 2 ? t.a : t.b}"/>`;
  }
  const ini = s.inicio || {};
  html += `<circle cx="${m.px(ini.x ?? 0)}" cy="${m.py(ini.y ?? 0)}" r="${c * 0.4}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 7" stroke-linecap="round"/>`;
  (esc.obstaculos || []).forEach(o => {
    html += `<g transform="translate(${m.px(o.x)} ${m.py(o.y)}) scale(${c / 100})">${t.obst}</g>`;
  });
  if (obj.posicion) {
    html += `<g transform="translate(${m.px(obj.posicion.x)} ${m.py(obj.posicion.y)})"><circle r="${c * 0.42}" fill="#ffe27a" opacity=".55" class="cd-halo"/><polygon points="${kpCodeEstrella(c * 0.34)}" fill="#ffb300" stroke="#a85f00" stroke-width="2.5" stroke-linejoin="round" class="cd-estrella"/></g>`;
  }
  (esc.monedas || []).forEach(o => {
    html += `<g class="cd-moneda-pos" data-moneda="${Number(o.x)},${Number(o.y)}" transform="translate(${m.px(o.x)} ${m.py(o.y)})"><g class="cd-moneda"><circle r="${c * 0.2}" fill="#FFC400" stroke="#a86b00" stroke-width="3"/><circle r="${c * 0.1}" fill="none" stroke="#fff3b0" stroke-width="3"/></g></g>`;
  });
  return html;
}

// Coloca a Candela; el giro se acumula para que rote por el camino corto.
function kpCodeMoverCandela(x, y, dir, fill) {
  const svg = document.getElementById('kp-code-escenario');
  if (!svg) return null;
  const m = kpCodeMedidas();
  let g = svg.querySelector('.cd-candela');
  if (!g) {
    svg.insertAdjacentHTML('beforeend', `<g class="cd-candela"><g class="cd-salto">${kpCandelaSVG(m.cell, fill, Math.max(0, dir))}</g></g>`);
    g = svg.querySelector('.cd-candela');
  }
  const objetivo = Math.max(0, dir) * 90, previo = g.dataset.ang === undefined ? objetivo : Number(g.dataset.ang);
  const ang = previo + ((((objetivo - previo) % 360) + 540) % 360 - 180);
  g.dataset.ang = ang;
  g.style.transform = `translate(${m.px(x)}px, ${m.py(y)}px)`;
  g.querySelector('.cd-giro').style.transform = `rotate(${ang}deg)`;
  g.querySelector('.cd-cuerpo ellipse').setAttribute('fill', fill);
  PJCandela.mirar(g, Math.max(0, dir) % 4);
  return g;
}

// Dibuja el escenario de code en el SVG del player (estado actual)
function kpCodeDibujarEscenario() {
  const s = pantallas[pantallaIdx];
  if (!s || s.tipo !== 'code') return;
  const est = kpEstado[pantallaIdx] || {}, ini = s.inicio || {}, res = est.resultado;
  const svg = document.getElementById('kp-code-escenario');
  if (!svg) return;
  svg.innerHTML = kpCodeTableroHTML();
  if (res) (res.monedas_recogidas || []).forEach(k => svg.querySelectorAll(`[data-moneda="${k}"]`).forEach(n => n.remove()));
  const pos = res ? res.posicion_final : { x: ini.x ?? 0, y: ini.y ?? 0 };
  const dir = CODE_DIRS.indexOf(res ? res.direccion_final : (ini.direccion || 'derecha'));
  kpCodeMoverCandela(pos.x, pos.y, dir, res ? (est.superado ? '#16a34a' : '#e0383e') : '#2f6fe4');
}

// Pinta el programa como UNA LÍNEA de código (bloques redondeados en fila)
function kpCodePintarPrograma() {
  const s = pantallas[pantallaIdx];
  if (!s || s.tipo !== 'code') return;
  const est = kpEstado[pantallaIdx] || {};
  const cont = document.getElementById('kp-code-programa');
  if (!cont) return;
  const programa = est.programa || [];
  const abierto = est.contenedorAbierto;
  const ejecutando = !!est.ejecutando;
  cont.innerHTML = '';
  // En primaria (e infantil) el programa es una cadena de piezas encajadas de izquierda a derecha
  const eso = /eso|secund/i.test(String(s.etapa || '') || document.body.dataset.pjEtapa || '');
  cont.classList.toggle('en-cadena', !eso);
  if (!programa.length) {
    cont.innerHTML = `<div class="code-vacio" role="status">${pjCodeTexto('empty')}</div>`;
  }
  function dibujarBloque(item, idx, profundidad, esContenedorAbierto, destino, arr, ruta) {
    const miRuta = ruta === undefined ? String(idx) : ruta;
    const lista = arr || programa;
    const b = CODE_BLOQUES_INFO[item.op] || { nombre: item.op, clase: 'b-move', color: '#4c8dff', params: [], flecha: '➡️' };
    const color = b.color || '#4c8dff';
    const chip = document.createElement('span');
    chip.className = 'cute-chip' + (esContenedorAbierto ? ' abierto' : '') + (item.bloques !== undefined ? ' contenedor' : '');
    chip.setAttribute('role', 'listitem');
    chip.dataset.ruta = miRuta;
    if (est.recien === item) { chip.classList.add('nuevo'); est.recien = null; }
    chip.style.setProperty('--blk', color);
    // Icono SVG descriptivo + nombre
    const etiq = document.createElement('span');
    etiq.className = 'cute-chip-etiqueta';
    etiq.innerHTML = codeIconoSVG(b.icono) + ' ' + esc(pjCodeNombreBloque(item.op, b.nombre));
    chip.appendChild(etiq);
    // Parámetros: para GIRAR mostramos un botón de dirección (→/←) alternable;
    // para REPETIR/SI, número/condición + etiqueta explicativa.
    if (item.op === 'girar') {
      const dirBtn = document.createElement('button');
      dirBtn.className = 'cute-dir';
      const esIzq = String(item.dir || 'derecha').toLowerCase().startsWith('izq');
      dirBtn.innerHTML = codeIconoSVG(esIzq ? 'flecha-curva-izq' : 'flecha-curva-der', 'class="blk-icono"');
      dirBtn.title = pjCodeTexto(esIzq ? 'changeRight' : 'changeLeft');
      dirBtn.setAttribute('aria-label', dirBtn.title);
      dirBtn.onclick = () => {
        item.dir = esIzq ? 'derecha' : 'izquierda';
        if (window.pjSonido) pjSonido.girar();
        kpCodeGuardarPrograma(); kpCodePintarPrograma();
      };
      chip.appendChild(dirBtn);
    } else if (item.op === 'repetir') {
      // Contador grande con − y ＋: sin teclado y con la cifra siempre a la vista
      const caja = document.createElement('span'); caja.className = 'bucle-veces';
      const actual = Math.min(50, Math.max(1, Number(item.veces) || 1));
      const paso = (delta, simbolo) => {
        const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = simbolo;
        bt.setAttribute('aria-label', `${pjCodeTexto('repeatCount')} ${delta > 0 ? '+1' : '-1'}`);
        bt.disabled = actual + delta < 1 || actual + delta > 50;
        bt.onclick = () => { item.veces = actual + delta; if (window.pjSonido) pjSonido.clic(); kpCodeGuardarPrograma(); kpCodePintarPrograma(); };
        return bt;
      };
      const num = document.createElement('output'); num.className = 'cute-param'; num.textContent = String(actual);
      const vecesLbl = document.createElement('span'); vecesLbl.className = 'cute-chip-explica'; vecesLbl.textContent = pjCodeTexto('times');
      caja.append(paso(-1, '−'), num, paso(1, '+'), vecesLbl);
      chip.appendChild(caja);
    } else if (item.op === 'sonido') {
      const sel = document.createElement('select');
      ['pop', 'clic', 'exito', 'moneda', 'aplauso'].forEach(o => { const op = document.createElement('option'); op.value = o; op.textContent = o === 'aplauso' ? '👏 aplausos' : '🔊 ' + o; sel.appendChild(op); });
      sel.value = item.sonido != null ? item.sonido : 'pop';
      sel.setAttribute('aria-label', pjCodeTexto('soundChoice'));
      sel.onchange = () => { item.sonido = sel.value; kpCodeGuardarPrograma(); kpCodePintarPrograma(); if (window.pjSonido) pjSonidoReproducir(item.sonido); };
      sel.onclick = () => { if (window.pjSonido) pjSonidoReproducir(item.sonido || sel.value); };
      chip.appendChild(sel);
    } else if (item.op === 'si') {
      const sel = document.createElement('select');
      const condiciones = [
        ['obstáculo', 'obstacle'], ['moneda', 'coin'], ['libre', 'clear'], ['borde', 'edge'], ['estrella', 'star']
      ];
      condiciones.forEach(([value, key]) => { const op = document.createElement('option'); op.value = value; op.textContent = pjCodeTexto(key); sel.appendChild(op); });
      sel.value = item.condicion != null ? item.condicion : 'obstáculo';
      sel.setAttribute('aria-label', pjCodeTexto('condition'));
      sel.onchange = () => { item.condicion = sel.value; kpCodeGuardarPrograma(); kpCodePintarPrograma(); };
      chip.appendChild(sel);
      const noBtn = document.createElement('button');
      noBtn.type = 'button';
      noBtn.className = 'cute-cerrar';
      noBtn.textContent = pjCodeTexto('else');
      noBtn.title = pjCodeTexto('addElse');
      noBtn.setAttribute('aria-label', noBtn.title);
      noBtn.onclick = () => {
        item.bloques_no = Array.isArray(item.bloques_no) ? item.bloques_no : [];
        est.contenedorAbierto = idx;
        est.ramaSi = 'bloques_no';
        kpCodePintarPrograma();
      };
      chip.appendChild(noBtn);
      const condLbl = document.createElement('span');
      condLbl.className = 'cute-chip-explica';
      condLbl.textContent = pjCodeTexto('ahead');
      chip.appendChild(condLbl);
    } else {
      (b.params || []).forEach(p => {
        if (p.o) {
          const sel = document.createElement('select');
          p.o.forEach(o => { const op = document.createElement('option'); op.value = o; op.textContent = o; sel.appendChild(op); });
          sel.value = item[p.k] != null ? item[p.k] : p.o[0];
          sel.setAttribute('aria-label', p.k === 'dir' ? pjCodeTexto('turnDirection') : `${pjCodeTexto('optionFor')} ${b.nombre.toLowerCase()}`);
          sel.onchange = () => { item[p.k] = sel.value; kpCodeGuardarPrograma(); kpCodePintarPrograma(); };
          chip.appendChild(sel);
        } else if (p.n) {
          const inp = document.createElement('input'); inp.type = 'number'; inp.min = 1; inp.max = 50;
          inp.value = item[p.k] != null ? item[p.k] : 1;
          inp.className = 'cute-param'; inp.inputMode = 'numeric';
          inp.setAttribute('aria-label', `${pjCodeTexto('amountFor')} ${b.nombre.toLowerCase()}`);
          inp.onchange = () => { item[p.k] = Math.min(50, Math.max(1, parseInt(inp.value, 10) || 1)); kpCodeGuardarPrograma(); kpCodePintarPrograma(); };
          chip.appendChild(inp);
        }
      });
    }
    const ordenar = (delta, simbolo, accion) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'cute-order';
      boton.textContent = simbolo;
      const actionLabel = delta < 0 ? pjCodeTexto('moveUp') : pjCodeTexto('moveDown');
      boton.title = `${actionLabel} ${b.nombre.toLowerCase()}`;
      boton.setAttribute('aria-label', boton.title);
      boton.disabled = idx + delta < 0 || idx + delta >= lista.length;
      boton.onclick = () => {
        const destino = idx + delta;
        if (destino < 0 || destino >= lista.length) return;
        lista.splice(destino, 0, lista.splice(idx, 1)[0]);
        if (lista === programa && est.contenedorAbierto !== null) {
          if (est.contenedorAbierto === idx) est.contenedorAbierto = destino;
          else if (idx < est.contenedorAbierto && destino >= est.contenedorAbierto) est.contenedorAbierto--;
          else if (idx > est.contenedorAbierto && destino <= est.contenedorAbierto) est.contenedorAbierto++;
        }
        kpCodeGuardarPrograma(); kpCodePintarPrograma();
      };
      chip.appendChild(boton);
    };
    const enCadena = cont.classList.contains('en-cadena');
    ordenar(-1, enCadena ? '←' : '↑', 'Subir');
    ordenar(1, enCadena ? '→' : '↓', 'Bajar');
    // Botón contenedor (solo para repetir/si): + para añadir pasos dentro, ✓ para cerrar
    if (item.bloques !== undefined) {
      const cerrar = document.createElement('button');
      cerrar.className = 'cute-cerrar';
      if (item.op !== 'si') cerrar.classList.add('bucle-boton');
      if (esContenedorAbierto) {
        cerrar.textContent = item.op === 'si' ? '✓' : '✓ ' + pjCodeTexto('loopDone');
        cerrar.title = pjCodeTexto('close');
      } else {
        cerrar.textContent = item.op === 'si' ? '+' : '+ ' + pjCodeTexto('loopAdd');
        cerrar.title = pjCodeTexto('addInside');
      }
      cerrar.onclick = () => {
        est.contenedorAbierto = esContenedorAbierto ? null : idx;
        if (!esContenedorAbierto) est.ramaSi = item.op === 'si' ? 'bloques' : null;
        else est.ramaSi = null;
        kpCodePintarPrograma();
      };
      chip.appendChild(cerrar);
    }
    // Etiqueta de ayuda para contenedores con pasos dentro
    if (item.op === 'si' && (item.bloques || []).length > 0) {
      const dentro = document.createElement('span');
      dentro.className = 'cute-chip-explica';
      dentro.textContent = `(${item.bloques.length} ${pjCodeTexto(item.bloques.length === 1 ? 'step' : 'steps')} ${pjCodeTexto('inside')})`;
      chip.appendChild(dentro);
    }
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'cute-del'; del.textContent = '✕';
    del.title = pjCodeTexto('removeBlock');
    del.setAttribute('aria-label', del.title);
    del.onclick = () => {
      lista.splice(idx, 1);
      // Solo se reajusta el contenedor abierto si se borró del nivel raíz.
      if (lista === programa) {
        if (est.contenedorAbierto === idx) { est.contenedorAbierto = null; est.ramaSi = null; }
        else if (est.contenedorAbierto !== null && est.contenedorAbierto > idx) est.contenedorAbierto--;
      }
      if (window.pjSonido) pjSonido.quitarBloque();
      kpCodeGuardarPrograma(); kpCodePintarPrograma(); kpCodeDibujarEscenario();
    };
    chip.appendChild(del);
    // Sub-bloques (contenedor REPETIR/SI): se pintan dentro del chip, en línea
    if (item.bloques !== undefined) {
      const sub = document.createElement('span');
      sub.className = 'cute-sub';
      sub.setAttribute('role', 'list');
      (item.bloques || []).forEach((sb, si) => dibujarBloque(sb, si, profundidad + 1, false, sub, item.bloques, miRuta + '.b' + si));
      if (item.op !== 'si' && !(item.bloques || []).length) {
        const hueco = document.createElement('span'); hueco.className = 'bucle-hueco'; hueco.textContent = '⬇ ' + pjCodeTexto('loopHere');
        sub.appendChild(hueco);
      }
      chip.appendChild(sub);
      if (item.op !== 'si') chip.appendChild(kpCodeBucle(item));
      if (item.op === 'si' && Array.isArray(item.bloques_no) && item.bloques_no.length) {
        const subNo = document.createElement('span');
        subNo.className = 'cute-sub cute-sub-no';
        subNo.setAttribute('role', 'list');
        const labelNo = document.createElement('span');
        labelNo.className = 'cute-chip-explica';
        labelNo.textContent = pjCodeTexto('else');
        subNo.appendChild(labelNo);
        item.bloques_no.forEach((sb, si) => dibujarBloque(sb, si, profundidad + 1, false, subNo, item.bloques_no, miRuta + '.n' + si));
        chip.appendChild(subNo);
      }
    }
    (destino || cont).appendChild(chip);
  }
  programa.forEach((item, idx) => dibujarBloque(item, idx, 0, abierto === idx));
  if (ejecutando) cont.querySelectorAll('button, input, select').forEach(control => { control.disabled = true; });
  const paso = document.getElementById('kp-code-step');
  if (paso) { paso.disabled = !programa.length; paso.querySelector('span').textContent = pjCodeTexto(ejecutando ? 'nextStep' : 'stepMode'); }
  const parar = document.getElementById('kp-code-stop');
  if (parar) parar.hidden = !ejecutando;
  kpCodePintarIdeas();
  const run = document.getElementById('kp-code-run');
  if (run) run.disabled = !programa.length || ejecutando;
  const undo = document.getElementById('kp-code-undo');
  if (undo) {
    const contenedorAbierto = abierto == null ? null : programa[abierto];
    const listaAbierta = contenedorAbierto
      ? est.ramaSi === 'bloques_no' ? contenedorAbierto.bloques_no || [] : contenedorAbierto.bloques || []
      : programa;
    undo.disabled = !listaAbierta.length || ejecutando;
  }
  const clear = document.getElementById('kp-code-clear');
  if (clear) clear.disabled = !programa.length || ejecutando;
  document.querySelectorAll('#kp-code-paleta button').forEach(boton => { boton.disabled = ejecutando; });
  // En la fila deslizable, el bloque recién añadido queda a la vista
  const recien = cont.querySelector('.cute-chip.nuevo');
  if (recien && cont.scrollWidth > cont.clientWidth) { try { recien.scrollIntoView({ block: 'nearest', inline: 'end', behavior: 'smooth' }); } catch (e) { cont.scrollLeft = cont.scrollWidth; } }
}

// «Esto es lo que hace»: el bucle desplegado, una caja por vuelta, con las mismas flechas
function kpCodeBucle(item) {
  const caja = document.createElement('span'); caja.className = 'bucle-igual';
  const pasos = item.bloques || [];
  const vuelta = document.createElement('strong'); vuelta.className = 'bucle-vuelta'; caja.appendChild(vuelta);
  if (!pasos.length) return caja;
  const titulo = document.createElement('small'); titulo.textContent = pjCodeTexto('loopSame'); caja.appendChild(titulo);
  const total = item.op === 'repetir' ? Math.max(1, Number(item.veces) || 1) : 2;
  for (let v = 1; v <= Math.min(total, 6); v++) {
    const grupo = document.createElement('span'); grupo.className = 'bucle-grupo'; grupo.dataset.vuelta = v;
    const n = document.createElement('b'); n.textContent = v; grupo.appendChild(n);
    pasos.forEach(p => {
      const info = CODE_BLOQUES_INFO[p.op]; if (!info) return;
      const i = document.createElement('i'); i.style.setProperty('--blk', info.color);
      i.title = pjCodeNombreBloque(p.op, info.nombre);
      i.innerHTML = codeIconoSVG(p.op === 'girar' ? (String(p.dir).startsWith('izq') ? 'flecha-curva-izq' : 'flecha-curva-der') : info.icono);
      grupo.appendChild(i);
    });
    caja.appendChild(grupo);
  }
  if (total > 6 || item.op === 'repetir_hasta') { const mas = document.createElement('small'); mas.textContent = item.op === 'repetir' ? `… ×${total}` : '… ⭐'; caja.appendChild(mas); }
  return caja;
}
function kpCodeContarVuelta(t) {
  const chip = [...document.querySelectorAll('#kp-code-programa [data-ruta]')].find(c => c.dataset.ruta === String(t.ruta));
  if (!chip) return;
  const marca = chip.querySelector('.bucle-vuelta');
  if (marca) marca.textContent = pjCodeTexto('lap').replace('{0}', t.vuelta) + (t.veces ? ' / ' + t.veces : '');
  chip.querySelectorAll('.bucle-grupo').forEach(g => g.classList.toggle('ahora', Number(g.dataset.vuelta) === t.vuelta));
}

// Añade un bloque al programa; si hay un contenedor (repetir/si) abierto,
// el bloque de movimiento se mete DENTRO de él.
function kpCodeAñadir(op, opts) {
  const s = pantallas[pantallaIdx];
  if (!s || s.tipo !== 'code') return;
  const est = kpEstado[pantallaIdx] || {};
  if (est.ejecutando) return;
  if (!est.programa) est.programa = [];
  const b = CODE_BLOQUES_INFO[op];
  if (!b || !s.permitidos.includes(op)) return;
  const item = { op };
  est.recien = item;
  if (b.params) b.params.forEach(p => { item[p.k] = (opts && opts[p.k] != null) ? opts[p.k] : (p.n ? 1 : (p.o ? p.o[0] : '')); });
  if (b.anida) {
    item.bloques = [];
    if (op === 'si') item.bloques_no = [];
  }
  // Si hay un contenedor abierto y este bloque es de movimiento → dentro
  if (est.contenedorAbierto != null) {
    const cont = est.programa[est.contenedorAbierto];
    if (cont && Array.isArray(cont.bloques)) {
      if (b.anida) {
        // Contenedores no se anidan: se añaden al nivel raíz y se abren
        est.programa.push(item);
        est.contenedorAbierto = est.programa.length - 1;
        est.ramaSi = op === 'si' ? 'bloques' : null;
      } else {
        const rama = cont.op === 'si' && est.ramaSi === 'bloques_no' ? 'bloques_no' : 'bloques';
        cont[rama] = Array.isArray(cont[rama]) ? cont[rama] : [];
        cont[rama].push(item);
      }
      if (window.pjSonido) pjSonido.colocarBloque();
      kpCodeGuardarPrograma(); kpCodePintarPrograma();
      return;
    }
  }
  est.programa.push(item);
  if (b.anida) est.contenedorAbierto = est.programa.length - 1;
  est.ramaSi = op === 'si' ? 'bloques' : null;
  if (window.pjSonido) pjSonido.colocarBloque();
  kpCodeGuardarPrograma();
  kpCodePintarPrograma();
}

function kpCodeGuardarPrograma() {
  const s = pantallas[pantallaIdx];
  if (!s || s.tipo !== 'code') return;
  const est = kpEstado[pantallaIdx] || {};
  if (est.ejecutando) return;
  est.resultado = null; est.superado = false;
  const narra = document.getElementById('kp-code-narra'); if (narra) narra.hidden = true;
  guardarPartidaLocal();
  // Previsualización en vivo: muestra el camino que haría Candela con el
  // programa actual (sin animar, solo orientación mientras programas).
  kpCodePrevisualizar();
}

// Vista previa: Candela se queda en la salida; la ruta y su «sombra» muestran dónde acabaría.
function kpCodePrevisualizar() {
  const s = pantallas[pantallaIdx];
  if (!s || s.tipo !== 'code') return;
  const est = kpEstado[pantallaIdx] || {};
  if (est.ejecutando) return;
  kpCodeDibujarEscenario();
  const svg = document.getElementById('kp-code-escenario');
  const programa = est.programa || [];
  if (!svg || !kpCodeVerRuta || !programa.length || !window.PJCode) return;
  const resultado = PJCode.ejecutarCode(s.escenario, s.inicio, kpCodeSerializar(programa), { maxPasos: (s.max_bloques || 10) * 20, meta: s.objetivo?.posicion });
  const trazado = (resultado.trazado || []).filter(t => t.accion !== 'error');
  if (trazado.length < 2) return;
  const m = kpCodeMedidas(), ultimo = trazado[trazado.length - 1];
  const puntos = trazado.map(t => `${m.px(t.x)},${m.py(t.y)}`).join(' ');
  const html = `<polyline class="cd-ruta" points="${puntos}"/><g transform="translate(${m.px(ultimo.x)} ${m.py(ultimo.y)})" opacity=".35"><g transform="rotate(${ultimo.dir * 90})"><path d="M${m.cell * 0.26} ${-m.cell * 0.16} L${m.cell * 0.48} 0 L${m.cell * 0.26} ${m.cell * 0.16} Z" fill="#1a2b6b"/></g><circle r="${m.cell * 0.31}" fill="#2f6fe4"/></g><text x="${m.W - 14}" y="${m.H - 8}" text-anchor="end" font-size="13" font-weight="800" fill="#3d6b34">${pjCodeTexto('preview')}</text>`;
  svg.querySelector('.cd-candela').insertAdjacentHTML('beforebegin', html);
}

function kpCodeVaciar() {
  const s = pantallas[pantallaIdx];
  if (!s || s.tipo !== 'code') return;
  const est = kpEstado[pantallaIdx] || {};
  if (est.ejecutando) return;
  est.programa = []; est.contenedorAbierto = null; est.ramaSi = null; est.resultado = null; est.superado = false;
  if (window.pjSonido) pjSonido.quitarBloque();
  kpCodePintarPrograma(); kpCodeDibujarEscenario();
  document.getElementById('kp-code-msg')?.remove();
  guardarPartidaLocal();
}

function kpCodeDeshacer() {
  const s = pantallas[pantallaIdx];
  if (!s || s.tipo !== 'code') return;
  const est = kpEstado[pantallaIdx] || {};
  if (est.ejecutando) return;
  const contenedor = est.contenedorAbierto == null ? null : est.programa?.[est.contenedorAbierto];
  const rama = contenedor?.op === 'si' && est.ramaSi === 'bloques_no' ? 'bloques_no' : 'bloques';
  const lista = contenedor && Array.isArray(contenedor[rama]) ? contenedor[rama] : est.programa;
  if (!Array.isArray(lista) || !lista.length) return;
  lista.pop();
  if (window.pjSonido) pjSonido.quitarBloque();
  kpCodeGuardarPrograma();
  kpCodePintarPrograma();
  kpCodeDibujarEscenario();
}

function kpCodeSerializar(prog) {
  return (prog || []).map(item => {
    const b = { op: item.op };
    if (item.veces != null) b.veces = item.veces;
    if (item.dir) b.dir = item.dir;
    if (item.sonido) b.sonido = item.sonido;
    if (item.condicion) b.condicion = item.condicion;
    if (item.hacia) b.hacia = item.hacia;
    if (item.negado) b.negado = true;
    if (item.bloques !== undefined) b.bloques = kpCodeSerializar(item.bloques);
    if (item.bloques_no !== undefined) b.bloques_no = kpCodeSerializar(item.bloques_no);
    return b;
  });
}

function kpCodeVelocidad() {
  kpCodeRapido = !kpCodeRapido;
  const b = document.getElementById('kp-code-speed');
  if (b) { b.textContent = pjCodeTexto(kpCodeRapido ? 'fast' : 'slow'); b.setAttribute('aria-pressed', String(kpCodeRapido)); }
}
function kpCodeRuta() {
  kpCodeVerRuta = !kpCodeVerRuta;
  document.getElementById('kp-code-path')?.setAttribute('aria-pressed', String(kpCodeVerRuta));
  const est = kpEstado[pantallaIdx] || {};
  if (!est.resultado) kpCodePrevisualizar();
}
function kpCodePaso() {
  const est = kpEstado[pantallaIdx] || {};
  if (est.ejecutando) { if (kpCodeSiguiente) kpCodeSiguiente(true); return; }
  kpCodeEjecutar(true);
}
function kpCodeParar() {
  const est = kpEstado[pantallaIdx] || {};
  est.cancelar = true;
  if (kpCodeSiguiente) kpCodeSiguiente(false);
}

// Ilumina en el programa el bloque que se está ejecutando.
function kpCodeIluminar(ruta, clase) {
  document.querySelectorAll('#kp-code-programa .ejecutando').forEach(n => n.classList.remove('ejecutando'));
  const n = ruta ? document.querySelector(`#kp-code-programa [data-ruta="${ruta}"]`) : null;
  if (n) n.classList.add(clase || 'ejecutando');
}
function kpCodeNarrar(t, i, n) {
  const caja = document.getElementById('kp-code-narra');
  if (!caja) return;
  const s = pantallas[pantallaIdx], est = kpEstado[pantallaIdx] || {};
  let texto = '';
  if (t.accion === 'si') texto = `${pjCodeNombreBloque('si', 'SI')} → ${pjCodeTexto(t.cumple ? 'yes' : 'no')}`;
  else if (t.accion === 'repetir') texto = `${pjCodeNombreBloque('repetir', 'REPETIR')} · ${pjCodeTexto('lap').replace('{0}', t.vuelta)}${t.veces ? ' / ' + t.veces : ''}`;
  else if (t.accion === 'error') texto = pjCodeTraducirFallo((est.resultado?.error?.mensaje) || pjCodeTexto('tryAgain'));
  else texto = pjCodeNombreBloque(t.accion, String(t.accion).toUpperCase());
  caja.hidden = !s;
  caja.textContent = `${pjCodeTexto('stepOf').replace('{0}', i).replace('{1}', n)}: ${texto}`;
}

// Ideas practicadas y número de bloques del programa.
function kpCodeContar(lista, usados) {
  return (lista || []).reduce((n, b) => { usados.add(b.op); return n + 1 + kpCodeContar(b.bloques, usados) + kpCodeContar(b.bloques_no, usados); }, 0);
}
function kpCodePintarIdeas() {
  const s = pantallas[pantallaIdx], cont = document.getElementById('kp-code-ideas');
  if (!s || !cont) return;
  const usados = new Set(), total = kpCodeContar((kpEstado[pantallaIdx] || {}).programa, usados);
  const ideas = [
    ['Seq', 'secuencia', total >= 2, true],
    ['Loop', 'repetir', usados.has('repetir') || usados.has('repetir_hasta'), s.permitidos.some(op => op.startsWith('repetir'))],
    ['If', 'si', usados.has('si'), s.permitidos.includes('si')]
  ];
  cont.innerHTML = ideas.filter(i => i[3]).map(([k, icono, usada]) => `<p class="code-idea${usada ? ' usada' : ''}">${codeIconoSVG(icono)}<span><b>${pjCodeTexto('idea' + k)}</b> ${pjCodeTexto('idea' + k + 'Text')}</span></p>`).join('')
    + `<p class="code-contador">${pjCodeTexto('blocksUsed').replace('{0}', total + (s.max_bloques ? ' / ' + s.max_bloques : ''))}</p>`;
}
// ¿Hay tres órdenes iguales seguidas que podrían ir en un bucle?
function kpCodeSeRepite(lista) {
  return (lista || []).some((b, i) => (i >= 2 && !b.bloques && [lista[i - 1], lista[i - 2]].every(o => o.op === b.op && o.dir === b.dir)) || kpCodeSeRepite(b.bloques) || kpCodeSeRepite(b.bloques_no));
}

// Ejecuta el programa y REPRODUCE la ejecución (animada o paso a paso)
async function kpCodeEjecutar(porPasos) {
  const s = pantallas[pantallaIdx];
  if (!s || s.tipo !== 'code') return;
  const est = kpEstado[pantallaIdx] || {};
  const programa = est.programa || [];
  if (!programa.length || est.ejecutando) return; // evita doble ejecución (dobles toques)
  if (!window.PJCode) { kpCodeMostrarMsg(pjCodeTexto('engineMissing'), false); return; }
  const idxInicial = pantallaIdx; // se abandona si el usuario navega durante la animación
  document.getElementById('kp-code-msg')?.remove();

  // 1) Evaluación LOCAL (funciona sin red ni DIP)
  const resultado = PJCode.ejecutarCode(s.escenario, s.inicio, kpCodeSerializar(programa), { maxPasos: (s.max_bloques || 10) * 20, meta: s.objetivo?.posicion });
  const evalRes = PJCode.evaluarCode(s.escenario, s.inicio, s.objetivo, kpCodeSerializar(programa), resultado);
  est.ejecutando = true; est.cancelar = false; est.resultado = null; est.superado = false;
  kpCodePintarPrograma();
  kpCodeDibujarEscenario();
  est.resultado = resultado;
  const stop = document.getElementById('kp-code-stop'); if (stop) stop.hidden = false;

  // 2) Reproducción con sonidos, efectos y bloque iluminado
  const trazado = (resultado.trazado || []).filter(t => t.accion !== 'inicio');
  const n = trazado.length;
  let monedasCogidas = 0, manual = !!porPasos;
  for (let i = 0; i < n; i++) {
    const t = trazado[i];
    if (i > 0 || !manual) await new Promise(res => {
      const listo = () => { kpCodeSiguiente = null; res(); };
      if (manual) kpCodeSiguiente = listo; else { const id = setTimeout(listo, i ? (kpCodeRapido ? 170 : 480) : 60); kpCodeSiguiente = () => { clearTimeout(id); listo(); }; }
    });
    if (pantallaIdx !== idxInicial || est.cancelar) break;
    kpCodeDibujarPaso(t);
    kpCodeIluminar(t.ruta, t.accion === 'error' ? 'fallo' : 'ejecutando');
    kpCodeNarrar(t, i + 1, n);
    if (t.accion === 'repetir') kpCodeContarVuelta(t);
    if (window.pjSonido) {
      if (t.accion === 'girar') pjSonido.girar();
      else if (t.accion === 'saltar') pjSonido.saltar();
      else if (t.accion === 'error') pjSonido.golpe();
      else if (t.accion === 'sonido') pjSonidoReproducir(t.s || 'pop');
      else if (t.moneda) pjSonido.moneda();
      else if (t.accion === 'avanzar' || t.accion === 'retroceder') pjSonido.paso();
    }
    if (t.moneda) monedasCogidas++;
    // Puntos en directo: verde por cada casilla nueva bien recorrida, rojo por cada choque o error
    if (t.accion === 'error') { kpScore.rojos++; kpPintarPuntos(); }
    else if (['avanzar', 'retroceder', 'saltar'].includes(t.accion)) {
      const casilla = t.x + ',' + t.y;
      est.casillasPuntuadas = est.casillasPuntuadas || [];
      if (!est.casillasPuntuadas.includes(casilla)) { est.casillasPuntuadas.push(casilla); kpScore.verdes++; kpPintarPuntos(); }
    }
  }
  kpCodeSiguiente = null;
  est.ejecutando = false;
  if (est.cancelar || pantallaIdx !== idxInicial) {
    est.cancelar = false; est.resultado = null;
    if (pantallaIdx === idxInicial) { document.getElementById('kp-code-narra').hidden = true; kpCodePintarPrograma(); kpCodePrevisualizar(); }
    return;
  }
  est.superado = evalRes.superado;
  // Las monedas suman un verde cada una (se pasan al progreso al terminar la actividad, una sola vez)
  if (monedasCogidas) { kpScore.verdes += monedasCogidas; kpPintarPuntos(); }
  kpCodePintarPrograma();
  if (resultado.error) kpCodeIluminar(trazado[n - 1]?.ruta, 'fallo');

  const svg = document.getElementById('kp-code-escenario');
  if (evalRes.superado) {
    kpPintarPuntos();
    if (window.pjSonido) pjSonido.exito();
    kpCodeDibujarEscenario();
    if (window.PJEfectos && svg) PJEfectos.chispas(svg.querySelector('.cd-candela'), { cantidad: 70, fuerza: 10, dura: 1500 });
    const esUltimo = s.ejercicio >= (s.total_ejercicios || 1) - 1;
    const extraMonedas = monedasCogidas > 0 ? ` +${monedasCogidas}` : '';
    const truco = s.permitidos.includes('repetir') && kpCodeSeRepite(programa) ? ' ' + pjCodeTexto('tipLoop') : '';
    kpCodeMostrarMsg((esUltimo
      ? pjCodeTexto('completed')
      : pjCodeTexto('exercisePassed').replace('{0}', String((s.ejercicio || 0) + 1))) + truco, true);
    // Guarda el progreso (local); solo se marca completada al superar el último
    if (actividadActual && actividadActual.id && window.PJPartidas) {
      if (esUltimo) {
        PJPartidas.completar(actividadActual.id, { verdes: kpScore.verdes, rojos: kpScore.rojos });
      } else {
        guardarPartidaLocal();
      }
    }
    // Guardar también en el servidor si hay DIP (best effort, no bloquea)
    guardarCodeEnServidor(s, programa, evalRes).catch(() => {});
    setTimeout(() => { if (pantallaIdx === idxInicial && pantallaIdx < pantallas.length - 1) { pantallaIdx++; renderPantalla(); } }, truco ? 4200 : 1900);
  } else {
    // Sin llegar a la meta, o un error sin choque (demasiados pasos…): un rojo. Los choques ya lo sumaron en directo.
    if (!resultado.error || !trazado.some((t) => t.accion === 'error')) { kpScore.rojos++; kpPintarPuntos(); }
    if (window.pjSonido) pjSonido.error();
    const primerFallo = pjCodeTraducirFallo((evalRes.fallos && evalRes.fallos[0]) || pjCodeTexto('tryAgain'));
    kpCodeMostrarMsg(primerFallo, false);
    guardarPartidaLocal();
  }
}

// Actualiza los marcadores verde y rojo sin volver a pintar la pantalla
function kpPintarPuntos() {
  document.querySelectorAll('.kp-chip-score.ok .pj-punto').forEach((e) => { e.textContent = kpScore.verdes; });
  document.querySelectorAll('.kp-chip-score.bad .pj-punto').forEach((e) => { e.textContent = kpScore.rojos; });
  try { guardarPartidaLocal(); } catch (e) { /* ok */ }
}

// Anima un paso del trazado sobre el tablero ya dibujado.
function kpCodeDibujarPaso(t) {
  const svg = document.getElementById('kp-code-escenario');
  if (!svg) return;
  const g = kpCodeMoverCandela(t.x, t.y, t.dir, t.accion === 'error' ? '#e0383e' : '#2f6fe4');
  if (!g) return;
  const salto = g.querySelector('.cd-salto');
  salto.classList.remove('salta', 'choca');
  if (t.accion === 'saltar' || t.accion === 'error') { void salto.getBoundingClientRect(); salto.classList.add(t.accion === 'saltar' ? 'salta' : 'choca'); }
  if (t.moneda) {
    const moneda = svg.querySelector(`[data-moneda="${t.x},${t.y}"]`);
    if (moneda) { if (window.PJEfectos) PJEfectos.chispas(moneda, { cantidad: 20, color: '#ffc400', fuerza: 6 }); moneda.remove(); }
  }
}

// Muestra un mensaje en la pantalla de code
function kpCodeMostrarMsg(texto, ok) {
  const s = pantallas[pantallaIdx];
  if (!s || s.tipo !== 'code') return;
  let msg = document.getElementById('kp-code-msg');
  if (!msg) {
    msg = document.createElement('div');
    msg.id = 'kp-code-msg';
    msg.className = 'kp-msg';
    msg.setAttribute('role', 'status');
    msg.setAttribute('aria-live', 'polite');
    msg.setAttribute('aria-atomic', 'true');
    const acciones = document.querySelector('.code-acciones');
    if (acciones) acciones.after(msg);
  }
  msg.className = 'kp-msg ' + (ok ? 'ok' : 'bad');
  msg.textContent = texto;
}

// Envía el resultado al servidor con el DIP si está disponible (opcional)
async function guardarCodeEnServidor(s, programa, evalRes) {
  try {
    let dip = '';
    try { dip = localStorage.getItem('pj-dip') || ''; } catch (e) { /* ok */ }
    if (!dip || !actividadActual || !actividadActual.id) return;
    // Los ejercicios forman una única actividad: se registra todo junto al
    // terminar el último, evitando pagar una fracción por cada diapositiva.
    if ((s.ejercicio || 0) < (s.total_ejercicios || 1) - 1) return;
    const respuestas = [];
    for (let i = 0; i < kpScore.verdes; i++) respuestas.push({ idx: i, correcta: true });
    for (let i = 0; i < kpScore.rojos; i++) respuestas.push({ idx: kpScore.verdes + i, correcta: false });
    // El endpoint de código desapareció del BFF. Usa el mismo endpoint de
    // resultados que el resto de actividades para que también abone los Pz.
    const r = await fetch(`${API_BASE}/actividades/${actividadActual.id}/realizar`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dip,
        resultado_id: `${actividadActual._unidadIndex != null ? actividadActual._actividadId || actividadActual.id : actividadActual.id}:code:final`,
        puntos_maximos: s.total_ejercicios || 1,
        resultado_final: true,
        puntos_verdes: kpScore.verdes,
        puntos_rojos: kpScore.rojos,
        respuestas,
        unidad: actividadActual._unidadIndex != null ? actividadActual._unidadIndex : undefined,
        recompensa_unidad: actividadActual._unidadIndex != null ? Number(actividadActual.recompensa || 0) : undefined
      })
    }).then(r2 => r2.json()).catch(() => null);
    if (r && r.success) {
      // Si el servidor otorgó recompensa, lo reflejamos en el mensaje
      if (r.recompensa > 0) {
        kpCodeMostrarMsg(`🎉 ¡Actividad completada! +${r.recompensa} Pz`, true);
      }
    }
  } catch (e) { /* silencioso: el progreso ya quedó en local */ }
}

function nivelCompletado(nivel) {
  const indices = pantallas.map((s, i) => s.nivelIndex === nivel ? i : -1).filter(i => i >= 0);
  return indices.length === 0 || indices.every((i) => {
    const s = pantallas[i], e = kpEstado[i] || {};
    if (s.tipo === 'texto' || s.tipo === 'portada') return true;
    if (s.tipo === 'code') return e.superado === true;
    if (s.tipo === 'test' || s.tipo === 'calculo' || s.tipo === 'problema') return e.respondida === true;
    if (s.tipo === 'relacionar') return Object.keys(e.hechas || {}).length >= (bloquesJuego[s.bi]?.pares || []).length;
    if (s.tipo === 'ordenar') return Number(e.hechas || 0) > 0;
    return e.completado === true || e.respondida === true;
  });
}

async function canjearPuntos(tipo) {
  const dip = document.getElementById('kp-dip')?.value.trim() || dipGuardado;
  const puntos = tipo === 'rojos' ? kpScore.rojos : kpScore.verdes;
  const msg = document.getElementById('kp-redeem-msg');
  if (!msg) return;
  if (!dip) { msg.className = 'kp-msg bad'; msg.textContent = 'Guarda primero tu progreso con tu DIP.'; return; }
  if (puntos < 10) { msg.className = 'kp-msg bad'; msg.textContent = `Necesitas 10 puntos ${tipo}.`; return; }
  const canje = Math.floor(puntos / 10) * 10;
  msg.className = 'kp-msg'; msg.textContent = 'Procesando canje…';
  try {
    const res = await fetch(`${API_BASE}/puntos/canjear`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dip, tipo, [tipo === 'rojos' ? 'puntos_rojos' : 'puntos_verdes']: canje })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) throw new Error(data.error || 'No se pudo completar el canje');
    msg.className = 'kp-msg ok';
    msg.textContent = `✅ Canje completado: +${data.placetas_obtenidas} Placetas.`;
  } catch (e) { msg.className = 'kp-msg bad'; msg.textContent = `❌ ${e.message || 'Error de conexión'}`; }
}

// Quita los textos vacíos o de plantilla y une los seguidos en una sola pantalla.
function pjCompactarTextos(bloques) {
  const PLANTILLA = /^(escribe aqu[ií]|a[ñn]ade aqu[ií]|lee cada concepto con atenci[oó]n\.?$)/i;
  return bloques.reduce((lista, b) => {
    if (!b || b.tipo !== 'texto') return lista.concat([b]);
    const texto = String(obtenerContenidoTextoPJ(b)).trim();
    if ((!texto || PLANTILLA.test(texto)) && !imagenDePJ(b)) return lista;
    const previo = lista[lista.length - 1];
    if (previo && previo.tipo === 'texto' && previo.nivelIndex === b.nivelIndex && !imagenDePJ(previo) && !imagenDePJ(b)) {
      lista[lista.length - 1] = { ...previo, contenido: String(obtenerContenidoTextoPJ(previo)).trim() + '\n' + texto };
      return lista;
    }
    return lista.concat([b]);
  }, []);
}

function obtenerContenidoTextoPJ(b) {
  if (!b) return '';
  if (typeof b.contenido === 'string') return b.contenido;
  if (b.contenido && typeof b.contenido === 'object') return b.contenido.html || b.contenido.markdown || b.contenido.texto || b.contenido.contenido || '';
  return b.html || b.markdown || b.texto || '';
}

// Markdown sencillo y seguro para los textos creados en Studio.
function formatearTextoJugador(texto) {
  if (/<(?:p|br|strong|b|em|i|h[1-6]|ul|ol|li|blockquote|code|mark|img)\b/i.test(String(texto || ''))) return sanearRichTextJugador(texto);
  return String(texto || '').split(/\r?\n/).map(linea => {
    const t = esc(linea.trim()); if (!t) return '';
    if (/^### /.test(t)) return `<h5>${formatoInlineJugador(t.slice(4))}</h5>`;
    if (/^## /.test(t)) return `<h4>${formatoInlineJugador(t.slice(3))}</h4>`;
    if (/^# /.test(t)) return `<h3>${formatoInlineJugador(t.slice(2))}</h3>`;
    if (/^> /.test(t)) return `<blockquote>${formatoInlineJugador(t.slice(2))}</blockquote>`;
    if (/^(?:- |• )/.test(t)) return `<div class="pj-formatted-list">• ${formatoInlineJugador(t.slice(2))}</div>`;
    return `<p>${formatoInlineJugador(t)}</p>`;
  }).join('');
}
function formatoInlineJugador(t) { return t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/`([^`]+)`/g, '<code>$1</code>'); }
function sanearRichTextJugador(html) {
  const plantilla = document.createElement('template'); plantilla.innerHTML = String(html || '');
  const permitidas = new Set(['P','BR','STRONG','B','EM','I','H1','H2','H3','H4','H5','H6','UL','OL','LI','BLOCKQUOTE','CODE','MARK','SPAN','DIV','IMG']);
  const limpiar = nodo => Array.from(nodo.childNodes).forEach(hijo => {
    if (hijo.nodeType !== 1) return;
    if (!permitidas.has(hijo.tagName)) { const texto = document.createTextNode(hijo.textContent || ''); hijo.replaceWith(texto); return; }
    Array.from(hijo.attributes).forEach(a => { if (!['class','title','aria-label','data-popup','src','alt','width','height'].includes(a.name.toLowerCase())) hijo.removeAttribute(a.name); });
    if (hijo.tagName === 'IMG') { const src = hijo.getAttribute('src') || ''; if (!/^https?:\/\//i.test(src)) hijo.remove(); else { hijo.setAttribute('loading','lazy'); hijo.setAttribute('referrerpolicy','no-referrer'); } }
    limpiar(hijo);
  });
  limpiar(plantilla.content); return plantilla.innerHTML;
}
function pantallaNext() {
  if (pantallaIdx >= pantallas.length - 1) return;
  const actual = pantallas[pantallaIdx], siguiente = pantallas[pantallaIdx + 1];
  if (!actividadActual?._preview && actual.nivelIndex != null && siguiente.nivelIndex !== actual.nivelIndex && !nivelCompletado(actual.nivelIndex)) {
    juniorAviso('🔒 Completa este nivel para desbloquear el siguiente.', 'error'); return;
  }
  pantallaIdx++; if (window.pjSonido) pjSonido.hoja(); renderPantalla();
}
function pantallaPrev() { if (pantallaIdx > 0 && pantallas[pantallaIdx]?.tipo !== 'final') { pantallaIdx--; if (window.pjSonido) pjSonido.hoja(); renderPantalla(); } }

// Guarda la partida actual en localStorage (para retomarla después)
function pjHuellaPantallas() {
  return pantallas.map((p) => (p && (p.tipo + ':' + (p.k || p.bloque?.tipo || ''))) || '').join('|');
}
function guardarPartidaLocal() {
  try {
    if (!window.PJPartidas || !actividadActual || !actividadActual.id) return;
    const clave = actividadActual._unidadIndex != null ? `${actividadActual._actividadId || actividadActual.id}::unidad::${actividadActual._unidadIndex}` : actividadActual.id;
    const s = pantallas[pantallaIdx];
    // En la pantalla final, la actividad se considera completada
    if (s && s.tipo === 'final') {
      PJPartidas.completar(clave, { verdes: kpScore.verdes, rojos: kpScore.rojos });
      return;
    }
    // En la portada no hay progreso real todavía
    if (s && s.tipo === 'portada') return;
    // Serializa el programa de code si la pantalla actual lo tiene
    let code = null;
    if (s && s.tipo === 'code') {
      const est = kpEstado[pantallaIdx] || {};
      code = { programa: est.programa || [] };
    }
    PJPartidas.set(clave, {
      huella: pjHuellaPantallas(),
      pantallaIdx,
      kpEstado: JSON.parse(JSON.stringify(kpEstado)),
      kpScore: { ...kpScore },
      code
    });
    try { window.dispatchEvent(new CustomEvent('pj:partida')); } catch (e) { /* ok */ }
  } catch (e) { /* sin almacenamiento */ }
}

// Cierra el reproductor (el progreso se guarda localmente, se puede retomar)
function salirPlayer(sinConfirmar) {
  if (window.pjSonido) pjSonido.clic();
  if (window.PJMusic) window.PJMusic.menu(); // volver a la música del menú (día/noche)
  const cerrar = () => {
    ocultarFeedback();
    document.body.classList.remove('mostrando-juego');
    if (window.__pjDesdeDetalle && actividadActual && actividadActual.id) {
      // Volvemos a la página de detalle de la que salimos
      document.body.classList.add('mostrando-detalle');
      try { history.replaceState(null, '', '/?id=' + encodeURIComponent(actividadActual.id)); } catch (e) { /* sin historial */ }
    } else {
      try { if (location.search.includes('jugar=')) history.replaceState(null, '', '/'); } catch (e) { /* sin historial */ }
    }
    window.__pjDesdeDetalle = false;
    window.__pjUnidadContext = null;
  };
  // El progreso ya se guardó en cada pantalla: se puede retomar más tarde
  guardarPartidaLocal();
  if (sinConfirmar) { cerrar(); }
  else {
    const L = (() => { try { return JSON.parse(localStorage.getItem('junior_acc_web') || '{}').idioma || 'es'; } catch (e) { return 'es'; } })();
    const X = {
      es: ['¿Quieres salir?', 'Tu progreso se guarda en este dispositivo. Podrás seguir por donde ibas cuando quieras.', 'Salir', 'Seguir jugando'],
      ca: ['Vols sortir?', 'El teu progrés es desa en aquest dispositiu. Podràs continuar on ho havies deixat quan vulguis.', 'Surt', 'Continua jugant'],
      en: ['Do you want to leave?', 'Your progress is saved on this device. You can pick up where you left off whenever you like.', 'Leave', 'Keep playing'],
      eu: ['Irten nahi duzu?', 'Zure aurrerapena gailu honetan gordetzen da. Utzi zenuen tokitik jarraitu ahal izango duzu nahi duzunean.', 'Irten', 'Jolasten jarraitu']
    }[L] || null;
    const T = X || ['¿Quieres salir?', 'Tu progreso se guarda en este dispositivo. Podrás seguir por donde ibas cuando quieras.', 'Salir', 'Seguir jugando'];
    juniorConfirmar(T[1], cerrar, { titulo: T[0], si: T[2], no: T[3], icono: 'atras' });
  }
}
function cerrarPlayer() { salirPlayer(false); }
// Botón de la pantalla final: salir directamente (la actividad ya está completada).
function volverAlMenu() { salirPlayer(true); }

document.addEventListener('DOMContentLoaded', () => {
  const close = document.getElementById('player-close');
  if (close) close.addEventListener('click', cerrarPlayer);
  document.addEventListener('pointerdown', kpStart);
  document.addEventListener('pointermove', kpMove);
  document.addEventListener('pointerup', kpEnd);
  document.addEventListener('pointercancel', kpEnd);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('player-modal');
      if (modal && !modal.classList.contains('hidden')) cerrarPlayer();
    }
  });

  // Drag & drop: arrastrar bloques de la paleta al área de programa
  document.addEventListener('dragstart', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('.cute-block[data-op]') : null;
    if (btn) {
      const dir = btn.dataset.dir || '';
      e.dataTransfer.setData('text/plain', btn.dataset.op);
      e.dataTransfer.setData('text/dir', dir);
      if (e.dataTransfer.setDragImage) {
        try { e.dataTransfer.setDragImage(btn, 20, 20); } catch (err) { /* ok */ }
      }
    }
  });
  document.addEventListener('dragover', (e) => {
    const prog = e.target && e.target.closest ? e.target.closest('#kp-code-programa') : null;
    if (prog) {
      e.preventDefault();
      prog.classList.add('drag-over');
    }
  });
  document.addEventListener('dragleave', (e) => {
    const prog = e.target && e.target.closest ? e.target.closest('#kp-code-programa') : null;
    if (prog) prog.classList.remove('drag-over');
  });
  document.addEventListener('drop', (e) => {
    const prog = e.target && e.target.closest ? e.target.closest('#kp-code-programa') : null;
    if (!prog) return;
    e.preventDefault();
    prog.classList.remove('drag-over');
    const op = e.dataTransfer.getData('text/plain');
    const dir = e.dataTransfer.getData('text/dir');
    if (op && typeof kpCodeAñadir === 'function') {
      if (op === 'girar' && dir) kpCodeAñadir('girar', { dir });
      else kpCodeAñadir(op);
      if (window.pjSonido) pjSonido.soltar();
    }
  });

  let codeTouchDrag = null;
  let suppressCodeTouchClickUntil = 0;
  document.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || !['touch', 'pen'].includes(event.pointerType)) return;
    const block = event.target.closest('.cute-block[data-op]');
    if (!block) return;
    codeTouchDrag = {
      pointerId: event.pointerId,
      block,
      op: block.dataset.op,
      dir: block.dataset.dir || '',
      startX: event.clientX,
      startY: event.clientY,
      dragging: false,
      ghost: null
    };
  });
  document.addEventListener('pointermove', (event) => {
    if (!codeTouchDrag || event.pointerId !== codeTouchDrag.pointerId) return;
    const distance = Math.hypot(event.clientX - codeTouchDrag.startX, event.clientY - codeTouchDrag.startY);
    if (!codeTouchDrag.dragging && distance < 10) return;
    if (!codeTouchDrag.dragging) {
      codeTouchDrag.dragging = true;
      codeTouchDrag.block.classList.add('touch-drag-source');
      codeTouchDrag.ghost = document.createElement('span');
      codeTouchDrag.ghost.className = 'code-touch-drag-ghost';
      codeTouchDrag.ghost.textContent = codeTouchDrag.block.innerText.trim();
      codeTouchDrag.ghost.setAttribute('aria-hidden', 'true');
      Object.assign(codeTouchDrag.ghost.style, { position: 'fixed', zIndex: '10000', pointerEvents: 'none' });
      document.body.appendChild(codeTouchDrag.ghost);
    }
    event.preventDefault();
    const { ghost } = codeTouchDrag;
    ghost.style.left = `${event.clientX + 12}px`;
    ghost.style.top = `${event.clientY + 12}px`;
    document.getElementById('kp-code-programa')?.classList.toggle('drag-over', Boolean(document.elementFromPoint(event.clientX, event.clientY)?.closest('#kp-code-programa')));
  }, { passive: false });
  const finishCodeTouchDrag = (event) => {
    if (!codeTouchDrag || event.pointerId !== codeTouchDrag.pointerId) return;
    const drag = codeTouchDrag;
    codeTouchDrag = null;
    drag.block.classList.remove('touch-drag-source');
    drag.ghost?.remove();
    const program = document.getElementById('kp-code-programa');
    if (program) program.classList.remove('drag-over');
    if (event.type === 'pointercancel') return;
    if (!drag.dragging) return;
    suppressCodeTouchClickUntil = Date.now() + 700;
    event.preventDefault();
    if (!document.elementFromPoint(event.clientX, event.clientY)?.closest('#kp-code-programa') || typeof kpCodeAñadir !== 'function') return;
    if (drag.op === 'girar' && drag.dir) kpCodeAñadir('girar', { dir: drag.dir });
    else kpCodeAñadir(drag.op);
    if (window.pjSonido) pjSonido.soltar();
  };
  document.addEventListener('pointerup', finishCodeTouchDrag);
  document.addEventListener('pointercancel', finishCodeTouchDrag);
  document.addEventListener('click', (event) => {
    if (Date.now() >= suppressCodeTouchClickUntil || !event.target.closest('.cute-block[data-op]')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
});
