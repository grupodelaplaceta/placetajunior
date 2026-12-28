/* Placeta Junior · Ejercicios autocorregibles de texto (T1–T3, M1, M2, M5, M6).
   Reglas comunes:
   · dos intentos; después se enseña la solución y se explica en una frase
   · punto verde por acierto, rojo por cada fallo de contenido
   · «casi»: una errata (tilde, mayúscula o tecla vecina) no cuenta como fallo,
     salvo que el ejercicio trabaje precisamente la ortografía (ortografia: true)
   · cada ejercicio fija sus formas válidas; no hay corrector genérico
   Depende de player.js: kpEstado, kpScore, pantallaIdx, renderPantalla. */
(function (g) {
  'use strict';

  const TIPOS = new Set(['letra_perdida', 'puntuar_frase', 'escribe_ves', 'cazador_errores', 'completar_palabra', 'construir_frase', 'clasificar_palabras', 'balanza_incognita']);

  const TX = {
    es: { letra_perdida: ['La letra perdida', 'Elige la letra que falta.'], puntuar_frase: ['Puntúa la frase', 'Toca una palabra para poner mayúscula y los huecos para poner signos.'], escribe_ves: ['Escribe lo que ves', '¿Qué es? Escribe la palabra.'], cazador_errores: ['Caza el error', 'Toca la palabra mal escrita y corrígela.'], completar_palabra: ['Completa la palabra', 'Elige lo que falta.'], construir_frase: ['Construye la frase', 'Toca las palabras en orden. Toca una de tu frase para quitarla.'], clasificar_palabras: ['Clasifica las palabras', '¿En qué grupo va?'], balanza_incognita: ['La balanza misteriosa', '¿Cuánto pesa cada figura?'],
      comprobar: 'Comprobar', borrar: 'Borrar', bien: '¡Muy bien!', otra: 'No es. Prueba otra vez.', casi: 'Casi. Revisa la escritura: no cuenta como fallo.', solucion: 'La solución es:', escribe: 'Escribe aquí', corrige: '¿Cómo se escribe bien?', tiempo: 'Segundos' },
    ca: { letra_perdida: ['La lletra perduda', 'Tria la lletra que falta.'], puntuar_frase: ['Puntua la frase', 'Toca una paraula per posar majúscula i els buits per posar signes.'], escribe_ves: ['Escriu el que veus', 'Què és? Escriu la paraula.'], cazador_errores: ['Caça l’error', 'Toca la paraula mal escrita i corregeix-la.'], completar_palabra: ['Completa la paraula', 'Tria el que falta.'], construir_frase: ['Construeix la frase', 'Toca les paraules en ordre. Toca’n una de la teva frase per treure-la.'], clasificar_palabras: ['Classifica les paraules', 'A quin grup va?'], balanza_incognita: ['La balança misteriosa', 'Quant pesa cada figura?'],
      comprobar: 'Comprova', borrar: 'Esborra', bien: 'Molt bé!', otra: 'No és això. Torna-ho a provar.', casi: 'Quasi. Revisa com s’escriu: no compta com a error.', solucion: 'La solució és:', escribe: 'Escriu aquí', corrige: 'Com s’escriu bé?', tiempo: 'Segons' },
    eu: { letra_perdida: ['Letra galdua', 'Aukeratu falta den letra.'], puntuar_frase: ['Puntuatu esaldia', 'Ukitu hitz bat letra larria jartzeko eta hutsuneak ikurrak jartzeko.'], escribe_ves: ['Idatzi ikusten duzuna', 'Zer da? Idatzi hitza.'], cazador_errores: ['Harrapatu akatsa', 'Ukitu gaizki idatzitako hitza eta zuzendu.'], completar_palabra: ['Osatu hitza', 'Aukeratu falta dena.'], construir_frase: ['Eraiki esaldia', 'Ukitu hitzak ordenan. Kentzeko, ukitu zure esaldiko hitza.'], clasificar_palabras: ['Sailkatu hitzak', 'Zein taldetan doa?'], balanza_incognita: ['Balantza misteriotsua', 'Zenbat pisatzen du irudi bakoitzak?'],
      comprobar: 'Egiaztatu', borrar: 'Ezabatu', bien: 'Oso ondo!', otra: 'Ez da hori. Saiatu berriro.', casi: 'Ia. Begiratu nola idazten den: ez da akatstzat hartzen.', solucion: 'Erantzuna hau da:', escribe: 'Idatzi hemen', corrige: 'Nola idazten da ondo?', tiempo: 'Segundoak' },
    en: { letra_perdida: ['The missing letter', 'Choose the missing letter.'], puntuar_frase: ['Punctuate the sentence', 'Tap a word for a capital letter and the gaps to add marks.'], escribe_ves: ['Write what you see', 'What is it? Write the word.'], cazador_errores: ['Find the mistake', 'Tap the misspelt word and fix it.'], completar_palabra: ['Complete the word', 'Choose what is missing.'], construir_frase: ['Build the sentence', 'Tap the words in order. Tap one in your sentence to remove it.'], clasificar_palabras: ['Sort the words', 'Which group is it?'], balanza_incognita: ['The mystery scales', 'How much does each shape weigh?'],
      comprobar: 'Check', borrar: 'Delete', bien: 'Well done!', otra: 'Not quite. Try again.', casi: 'Almost. Check the spelling: it does not count as a mistake.', solucion: 'The answer is:', escribe: 'Write here', corrige: 'How is it spelt?', tiempo: 'Seconds' }
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const D = (b) => (b && b.datos && typeof b.datos === 'object') ? Object.assign({}, b, b.datos) : (b || {});
  const arr = (v) => Array.isArray(v) ? v : [];
  const barajar = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } if (r.length > 1 && r.every((x, i) => x === a[i])) r.push(r.shift()); return r; };

  const REG = {};
  const reg = (tipo, def) => { REG[tipo] = def; TIPOS.add(tipo); };

  const GUIA = {
    es: { escuchar: 'Escuchar', pista: 'Empieza por aquí', sigue: 'Siguiente en un momento…', letra_perdida: 'Toca la letra que falta.', completar_palabra: 'Toca lo que falta.', puntuar_frase: '1. Toca las palabras con mayúscula. 2. Toca los huecos para los signos. 3. Comprueba.', escribe_ves: 'Mira el dibujo y forma la palabra.', cazador_errores: '1. Toca la palabra mal escrita. 2. Escríbela bien.', construir_frase: 'Toca las palabras en orden.', clasificar_palabras: 'Toca su grupo.', balanza_incognita: 'Escribe cuánto pesa un triángulo.' },
    ca: { escuchar: 'Escolta', pista: 'Comença per aquí', sigue: 'Següent d’aquí a un moment…', letra_perdida: 'Toca la lletra que falta.', completar_palabra: 'Toca el que falta.', puntuar_frase: '1. Toca les paraules amb majúscula. 2. Toca els buits per als signes. 3. Comprova.', escribe_ves: 'Mira el dibuix i forma la paraula.', cazador_errores: '1. Toca la paraula mal escrita. 2. Escriu-la bé.', construir_frase: 'Toca les paraules en ordre.', clasificar_palabras: 'Toca el seu grup.', balanza_incognita: 'Escriu quant pesa un triangle.' },
    eu: { escuchar: 'Entzun', pista: 'Hasi hemen', sigue: 'Hurrengoa berehala…', letra_perdida: 'Ukitu falta den letra.', completar_palabra: 'Ukitu falta dena.', puntuar_frase: '1. Ukitu letra larriz doazen hitzak. 2. Ukitu hutsuneak ikurretarako. 3. Egiaztatu.', escribe_ves: 'Begiratu irudia eta osatu hitza.', cazador_errores: '1. Ukitu gaizki idatzitako hitza. 2. Idatzi ondo.', construir_frase: 'Ukitu hitzak ordenan.', clasificar_palabras: 'Ukitu bere taldea.', balanza_incognita: 'Idatzi zenbat pisatzen duen triangelu batek.' },
    en: { escuchar: 'Listen', pista: 'Start here', sigue: 'Next one in a moment…', letra_perdida: 'Tap the missing letter.', completar_palabra: 'Tap what is missing.', puntuar_frase: '1. Tap the words that need a capital. 2. Tap the gaps for the marks. 3. Check.', escribe_ves: 'Look at the picture and build the word.', cazador_errores: '1. Tap the misspelt word. 2. Write it correctly.', construir_frase: 'Tap the words in order.', clasificar_palabras: 'Tap its group.', balanza_incognita: 'Write how much one triangle weighs.' }
  };
  const VOZ = { es: 'es-ES', ca: 'ca-ES', eu: 'eu-ES', en: 'en-GB' };
  const vozDe = (lang) => (g.speechSynthesis ? g.speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(lang)) : null);
  // Sin voz del idioma en el dispositivo no se ofrece el botón: leería con acento equivocado
  const hayVoz = (lang) => !!g.speechSynthesis && (g.speechSynthesis.getVoices().length === 0 || !!vozDe(lang));
  function decir(texto, lang) {
    if (!g.speechSynthesis) return;
    g.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto.toLowerCase()); u.lang = VOZ[lang]; u.rate = 0.85;
    const v = vozDe(lang); if (v) u.voice = v;
    g.speechSynthesis.speak(u);
  }
  function loQueSeLee(s) {
    const x = s.x;
    if (REG[s.k]) return x.lee || x.pregunta || '';
    if (s.k === 'letra_perdida' || s.k === 'completar_palabra') return x.texto.replace('_', x.respuesta);
    if (s.k === 'puntuar_frase') return x.frase;
    if (s.k === 'escribe_ves' || s.k === 'construir_frase') return x.respuesta;
    if (s.k === 'cazador_errores') return x.texto.replace(x.error, x.correccion);
    if (s.k === 'clasificar_palabras') return x.texto;
    return TX[s.lang][s.k][1];
  }
  const pictos = (x) => (x.dibujo && g.PJDibujos ? `<div class="lc-pictos">${String(x.dibujo).split('+').map((d) => g.PJDibujos.img(d, 'lc-dibujo')).join('')}</div>` : '');

  /* Paso automático: solo en el momento de resolver (al volver atrás no salta) */
  function despues(s, e) {
    const demo = typeof actividadActual !== 'undefined' && actividadActual && actividadActual._sinSelector;
    if (!(demo || s.tipo === 'lc') || e.__auto) return;
    let hecho = !!e.respondida;
    if (s.tipo === 'sopa') hecho = Object.keys(e.encontradas || {}).length >= (bloquesJuego[s.bi].palabras || []).length;
    if (s.tipo === 'relacionar') hecho = (bloquesJuego[s.bi].pares || []).every((_, j) => (e.escrito || {})[j] === 'ok');
    if (!hecho) return;
    e.__auto = true;
    const lenta = e.acierto === false || e.msg === 'solucion';
    const ms = s.tipo === 'lc' && REG[s.k] && REG[s.k].espera ? REG[s.k].espera : lenta ? 4200 : 2000;
    const idx = pantallaIdx, lista = pantallas;
    const barra = document.querySelector('.kp-continuar');
    if (barra) { css(); barra.classList.add('lc-auto'); barra.style.setProperty('--ms', ms + 'ms'); }
    setTimeout(() => {
      if (pantallas !== lista || pantallaIdx !== idx || !document.querySelector('.kp-stage')) return;
      const fb = document.querySelector('#kp-feedback:not(.hidden) .kp-fb-next');
      if (fb) fb.click(); else pantallaNext();
    }, ms);
  }

  /* ---------- evaluación: 'bien' · 'casi' · 'mal' ---------- */
  const limpia = (s) => String(s || '').replace(/[’‘´`]/g, "'").replace(/\s+/g, ' ').trim();
  const sinTildes = (s) => s.toLowerCase().replace(/ñ/g, '\u0001').replace(/ç/g, '\u0002').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ').replace(/\u0002/g, 'ç');
  const FILAS = ['qwertyuiop', 'asdfghjklñç', 'zxcvbnm'];
  const teclaVecina = (a, b) => {
    const p = (c) => { for (let f = 0; f < FILAS.length; f++) { const x = FILAS[f].indexOf(c); if (x >= 0) return [f, x + f * 0.5]; } return null; };
    const x = p(a), y = p(b);
    return !!(x && y && Math.abs(x[0] - y[0]) <= 1 && Math.abs(x[1] - y[1]) <= 1);
  };
  function evaluar(dado, validas, ortografia) {
    const d = limpia(dado), v = arr(validas).concat(typeof validas === 'string' ? [validas] : []).map(limpia).filter(Boolean);
    if (!d) return 'vacio';
    if (v.some((x) => x.toLowerCase() === d.toLowerCase())) return 'bien';
    if (ortografia) return 'mal';
    if (v.some((x) => sinTildes(x) === sinTildes(d))) return 'casi';
    // una sola tecla vecina en una palabra de 4 letras o más
    if (v.some((x) => {
      const a = sinTildes(x), b = sinTildes(d);
      if (a.length < 4 || a.length !== b.length) return false;
      const dif = [...a].map((c, i) => (c === b[i] ? null : [c, b[i]])).filter(Boolean);
      return dif.length === 1 && teclaVecina(dif[0][0], dif[0][1]);
    })) return 'casi';
    return 'mal';
  }

  /* ---------- frase para puntuar ---------- */
  function trocear(frase) {
    const palabras = [], huecos = [];
    let antes = '';
    limpia(frase).split(' ').forEach((t) => {
      const m = /^([¿¡]*)(.*?)([.,?!:;]*)$/.exec(t);
      huecos[palabras.length] = (huecos[palabras.length] || '') + m[1];
      antes = m[3];
      palabras.push(m[2]);
      huecos[palabras.length] = antes;
    });
    for (let i = 0; i <= palabras.length; i++) huecos[i] = huecos[i] || '';
    return { palabras, huecos };
  }
  const signos = (lang, i, n) => (i === 0 ? (lang === 'es' ? ['', '¿', '¡'] : ['']) : i === n ? ['', '.', '?', '!'] : ['', ',', '.', '?', '!', '.¿', '.¡', ',¿'].filter((x) => lang === 'es' || !/[¿¡]/.test(x)));
  const mayus = (w) => w.charAt(0).toLocaleUpperCase() + w.slice(1);

  /* ---------- crear pantallas ---------- */
  function ejerciciosDe(b) {
    const d = D(b);
    if (b.tipo === 'clasificar_palabras') {
      const c = typeof g.datosClasificar === 'function' ? g.datosClasificar(d) : { items: arr(d.items), cats: arr(d.categorias) };
      return c.items.filter((x) => x.texto && x.categoria).map((x) => ({ texto: x.texto, categoria: x.categoria, categorias: c.cats }));
    }
    let lista = arr(d.ejercicios).length ? d.ejercicios : [d];
    // Formatos anteriores: «correcta» en vez de «respuesta», hueco «___» o frase sin fichas
    lista = lista.map((x) => {
      const y = Object.assign({}, x);
      if (b.tipo === 'completar_palabra') { y.respuesta = y.respuesta ?? y.correcta; if (y.texto) y.texto = String(y.texto).replace(/_+/, '_'); }
      if (b.tipo === 'construir_frase' && y.respuesta && !arr(y.palabras).length) y.palabras = limpia(y.respuesta).split(' ');
      return y;
    });
    return lista.filter((x) => {
      if (REG[b.tipo]) return !REG[b.tipo].valido || REG[b.tipo].valido(x);
      if (b.tipo === 'letra_perdida' || b.tipo === 'completar_palabra') return x.texto && x.respuesta && arr(x.opciones).length;
      if (b.tipo === 'puntuar_frase') return x.frase;
      if (b.tipo === 'escribe_ves') return x.dibujo && x.respuesta;
      if (b.tipo === 'cazador_errores') return x.texto && x.error && x.correccion;
      if (b.tipo === 'construir_frase') return arr(x.palabras).length && x.respuesta;
      if (b.tipo === 'balanza_incognita') return x.figuras && x.total != null;
      return false;
    });
  }
  const idiomaDe = (b) => { const l = String(D(b).idioma || document.documentElement.lang || 'es').slice(0, 2).toLowerCase(); return TX[l] ? l : 'es'; };
  const puede = (b) => !!b && TIPOS.has(b.tipo) && ejerciciosDe(b).length > 0;
  function crear(b) {
    const lang = idiomaDe(b), lista = ejerciciosDe(b), d = D(b);
    return lista.map((x, qi) => {
      const s = { k: b.tipo, lang, nombre: d.nombre || '', x, qi, n: lista.length, segundos: Number(d.segundos) || 0 };
      const e = { respondida: false, acierto: null, intentos: 0, msg: '', valor: '', elegidas: [], puesta: null, mayus: {}, huecos: {} };
      if (x.opciones) e.opciones = barajar(x.opciones);
      if (b.tipo === 'construir_frase') e.banco = barajar(x.palabras);
      if (REG[b.tipo] && REG[b.tipo].estado) Object.assign(e, REG[b.tipo].estado(x, barajar));
      return { s, e };
    });
  }

  /* ---------- resolver ---------- */
  function puntuar(e, res, solucion) {
    if (res === 'vacio' || e.respondida) return;
    if (res === 'casi') { e.msg = 'casi'; return; }
    if (res === 'bien') { e.msg = ''; e.respondida = true; e.acierto = true; e.msg = 'bien'; kpScore.verdes++; if (g.pjSonido && g.pjSonido.acierto) g.pjSonido.acierto(); return; }
    kpScore.rojos++; e.intentos++; e.msg = 'otra';
    if (g.pjSonido && g.pjSonido.error) g.pjSonido.error();
    if (e.intentos >= 2) { e.respondida = true; e.acierto = false; e.msg = 'solucion'; e.solucion = solucion; }
  }
  const actual = () => ({ s: pantallas[pantallaIdx], e: kpEstado[pantallaIdx] });
  const repintar = () => renderPantalla();

  function comprobar() {
    const { s, e } = actual(), x = s.x;
    if (REG[s.k]) { const r = REG[s.k].comprobar(s, e); if (r) puntuar(e, r[0], r[1]); repintar(); return; }
    if (s.k === 'puntuar_frase') {
      const sol = trocear(x.frase);
      const bienM = sol.palabras.every((w, i) => (w.charAt(0) !== w.charAt(0).toLocaleLowerCase()) === !!e.mayus[i] || /^(I)$/.test(w));
      const bienS = sol.huecos.every((h, i) => h === (e.huecos[i] || '') || arr(x.alternativas).some((a) => trocear(a).huecos[i] === (e.huecos[i] || '')));
      puntuar(e, bienM && bienS ? 'bien' : 'mal', x.frase);
    } else if (s.k === 'escribe_ves') {
      puntuar(e, evaluar(e.valor, [x.respuesta].concat(arr(x.alternativas)), x.ortografia), x.respuesta);
    } else if (s.k === 'cazador_errores') {
      puntuar(e, evaluar(e.valor, [x.correccion].concat(arr(x.alternativas)), x.ortografia !== false), x.correccion);
    } else if (s.k === 'construir_frase') {
      const dicho = e.elegidas.map((i) => e.banco[i]).join(' ');
      puntuar(e, [x.respuesta].concat(arr(x.alternativas)).some((r) => limpia(r) === limpia(dicho)) ? 'bien' : 'mal', x.respuesta);
    } else if (s.k === 'balanza_incognita') {
      const incognita = (x.total - (x.mas || 0)) / x.figuras;
      puntuar(e, e.valor !== '' && Number(e.valor) === incognita ? 'bien' : (e.valor === '' ? 'vacio' : 'mal'), String(incognita));
    }
    repintar();
  }
  const acciones = {
    opcion(v) { const { s, e } = actual(), x = s.x; const o = e.opciones[v]; e.puesta = o; puntuar(e, o === x.respuesta ? 'bien' : 'mal', x.texto.replace('_', x.respuesta)); repintar(); },
    categoria(v) { const { s, e } = actual(), x = s.x; const c = x.categorias[v]; puntuar(e, String(c).toLowerCase() === String(x.categoria).toLowerCase() ? 'bien' : 'mal', x.categoria); repintar(); },
    palabra(i) { const { e } = actual(); if (!e.respondida) { e.elegidas.push(i); e.msg = ''; repintar(); } },
    quitar(k) { const { e } = actual(); if (!e.respondida) { e.elegidas.splice(k, 1); e.msg = ''; repintar(); } },
    mayus(i) { const { e } = actual(); if (!e.respondida) { e.mayus[i] = !e.mayus[i]; e.msg = ''; repintar(); } },
    hueco(i) { const { s, e } = actual(); if (e.respondida) return; const n = trocear(s.x.frase).palabras.length, op = signos(s.lang, i, n); e.huecos[i] = op[(op.indexOf(e.huecos[i] || '') + 1) % op.length]; e.msg = ''; repintar(); },
    error(i) { const { s, e } = actual(); if (e.respondida) return; const w = s.x.texto.split(' ')[i].replace(/[.,?!¿¡]/g, ''); if (w === s.x.error) { e.puesta = i; e.msg = ''; } else { puntuar(e, 'mal', s.x.correccion); } repintar(); if (e.puesta != null) { const c = document.getElementById('lc-campo'); if (c) c.focus(); } },
    letra(l) { const { e } = actual(); if (!e.respondida) { e.valor += l; e.msg = ''; repintar(); } },
    borrar() { const { e } = actual(); if (!e.respondida) { e.valor = e.valor.slice(0, -1); repintar(); } },
    escribir(v) { const { e } = actual(); e.valor = v; },
    tecla(ev) { if (ev.key === 'Enter') { ev.preventDefault(); actual().e.valor = ev.target.value; comprobar(); } },
    comprobar,
    // Respuesta de un solo toque en los tipos ampliados
    directo(res, solucion) { const { e } = actual(); puntuar(e, res, solucion); renderPantalla(); },
    escuchar() { const { s } = actual(); decir(loQueSeLee(s), s.lang); },
    // Acciones de los tipos ampliados: se marcan como tocadas para retirar la guía
    x(nombre, a, b) { const { s, e } = actual(); if (e.respondida) return; e.tocado = true; e.msg = ''; REG[s.k].on[nombre](s, e, a, b); }
  };
  for (const n of ['opcion', 'categoria', 'palabra', 'quitar', 'mayus', 'hueco', 'error', 'letra', 'borrar']) {
    const f = acciones[n];
    acciones[n] = function (v) { actual().e.tocado = true; f.call(acciones, v); };
  }

  /* ---------- pantalla ---------- */
  const boton = (accion, txt, cls, extra) => `<button type="button" class="lc-ficha ${cls || ''}" onclick="PJCorreccion.on.${accion}" ${extra || ''}>${txt}</button>`;
  const campo = (e, t, modo) => `<input id="lc-campo" class="lc-campo" type="text" ${modo === 'numero' ? 'inputmode="numeric"' : ''} autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(t.escribe)}" value="${esc(e.valor)}" oninput="PJCorreccion.on.escribir(this.value)" onkeydown="PJCorreccion.on.tecla(event)" ${e.respondida ? 'disabled' : ''}>`;
  function cuerpo(s, e) {
    const x = s.x, t = TX[s.lang], fin = e.respondida, dis = fin ? 'disabled' : '';
    const ok = `<button type="button" class="kp-btn lc-ok" onclick="PJCorreccion.on.comprobar()">${t.comprobar}</button>`;
    if (s.k === 'letra_perdida' || s.k === 'completar_palabra') {
      const hueco = fin ? `<b class="lc-hueco ${e.acierto ? 'ok' : ''}">${esc(x.respuesta)}</b>` : '<b class="lc-hueco">&nbsp;</b>';
      return `<p class="lc-palabra">${esc(x.texto).replace('_', hueco)}</p><div class="lc-fila">${e.opciones.map((o, i) => boton(`opcion(${i})`, esc(o), 'grande', dis)).join('')}</div>`;
    }
    if (s.k === 'puntuar_frase') {
      const sol = trocear(x.frase), n = sol.palabras.length;
      const hueco = (i) => signos(s.lang, i, n).length < 2 ? '' : boton(`hueco(${i})`, esc(e.huecos[i] || ''), 'hueco' + (e.huecos[i] ? ' puesto' : ''), `${dis} aria-label="Signo ${i + 1}"`);
      return `<div class="lc-frase">${sol.palabras.map((w, i) => { const base = w === 'I' ? w : w.charAt(0).toLocaleLowerCase() + w.slice(1); return hueco(i) + boton(`mayus(${i})`, esc(e.mayus[i] ? mayus(base) : base), 'palabra', dis); }).join('')}${hueco(n)}</div>${fin ? '' : ok}`;
    }
    if (s.k === 'escribe_ves') {
      const dib = g.PJDibujos ? g.PJDibujos.img(x.dibujo, 'lc-dibujo grande') : '';
      let entrada;
      if (x.letras) {
        const fichas = e.fichas || (e.fichas = barajar([...x.respuesta]));
        entrada = `<p class="lc-palabra">${esc(e.valor) || '&nbsp;'}</p><div class="lc-fila">${fichas.map((l) => boton(`letra('${l === "'" ? "\\'" : esc(l)}')`, esc(l), 'grande', dis)).join('')}${boton('borrar()', '⌫', 'grande', `${dis} aria-label="${t.borrar}"`)}</div>`;
      } else entrada = campo(e, t);
      return `${dib}${entrada}${fin ? '' : ok}`;
    }
    if (s.k === 'cazador_errores') {
      return `<div class="lc-frase">${x.texto.split(' ').map((w, i) => boton(`error(${i})`, esc(w), 'palabra' + (e.puesta === i ? ' marcada' : ''), dis)).join('')}</div>${e.puesta != null && !fin ? `<p class="lc-ayuda">${t.corrige}</p>${campo(e, t)}${ok}` : ''}`;
    }
    if (s.k === 'construir_frase') {
      return `<div class="lc-frase lc-linea">${e.elegidas.map((i, k) => boton(`quitar(${k})`, esc(e.banco[i]), 'palabra marcada', dis)).join('') || '&nbsp;'}</div><div class="lc-fila">${e.banco.map((w, i) => boton(`palabra(${i})`, esc(w), 'palabra', (fin || e.elegidas.includes(i)) ? 'disabled' : '')).join('')}</div>${fin ? '' : ok}`;
    }
    if (s.k === 'clasificar_palabras') {
      return `<p class="lc-palabra">${esc(x.texto)}</p>${s.segundos && !fin ? `<div class="lc-reloj" style="--s:${s.segundos}s"><i></i></div>` : ''}<div class="lc-fila">${x.categorias.map((c, i) => boton(`categoria(${i})`, esc(c), 'grande', dis)).join('')}</div>`;
    }
    if (s.k === 'balanza_incognita') {
      const figs = '▲'.repeat(x.figuras);
      return `<div class="lc-balanza"><div><span class="lc-figs">${figs}</span>${x.mas ? `<span class="lc-pesa">${x.mas}</span>` : ''}</div><b>=</b><div><span class="lc-pesa">${x.total}</span></div></div><p class="lc-ayuda">▲ = ?</p>${campo(e, t, 'numero')}${fin ? '' : ok}`;
    }
    return '';
  }
  function render(s, e) {
    css();
    const t = TX[s.lang], gu = GUIA[s.lang], def = REG[s.k];
    const titulo = def ? s.nombre : t[s.k][0];
    const orden = def ? (s.x.pregunta || '') : t[s.k][1];
    const paso = def ? def.guia[s.lang] : gu[s.k];
    const aviso = e.msg ? `<div class="lc-msg ${e.msg}" role="status">${t[e.msg]}${e.msg === 'solucion' ? ` <b>${esc(e.solucion)}</b>` : ''}${e.respondida && s.x.explica ? `<span>${esc(s.x.explica)}</span>` : ''}</div>` : (e.respondida && s.x.explica ? `<div class="lc-msg bien"><span>${esc(s.x.explica)}</span></div>` : '');
    const oir = hayVoz(s.lang) ? `<button type="button" class="lc-oir" onclick="PJCorreccion.on.escuchar()" aria-label="${gu.escuchar}" title="${gu.escuchar}">🔊</button>` : '';
    const interior = def ? def.cuerpo(s, e, api(s, e)) : cuerpo(s, e);
    const fiesta = e.respondida && e.acierto ? `<div class="lc-fiesta" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 26}deg;--c:${['#FF8A00', '#12C894', '#7C3AED', '#F04F6E', '#2F7BFF'][i % 5]}"></i>`).join('')}</div>` : '';
    const tiembla = e.msg === 'otra' ? ' lc-tiembla' : '';
    return `<div class="kp-screen lc${!e.tocado && !e.respondida && !e.intentos ? ' lc-nueva' : ''}" lang="${s.lang}"><div class="kp-qcard"><div class="kp-qt">${esc(titulo)} · ${s.qi + 1}/${s.n}</div><div class="kp-q">${esc(orden)}</div></div>
      <div class="lc-ayudas">${oir}${e.respondida ? '' : `<span class="lc-coach"><span class="lc-mano" aria-hidden="true">👆</span>${esc(paso)}</span>`}</div>
      ${def ? '' : pictos(s.x)}<div class="lc-zona${tiembla}">${interior}</div>${aviso}${fiesta}</div>`;
  }
  const api = (s, e) => ({
    esc, barajar, s, e, t: TX[s.lang], pictos,
    btn: (nombre, args, contenido, cls, extra) => `<button type="button" class="lc-ficha ${cls || ''}" onclick="PJCorreccion.on.x('${nombre}'${args.map((a) => ',' + a).join('')})" ${extra || ''}>${contenido}</button>`,
    ok: () => (e.respondida ? '' : `<button type="button" class="kp-btn lc-ok" onclick="PJCorreccion.on.comprobar()">${TX[s.lang].comprobar}</button>`)
  });
  // Para los tipos que se corrigen pieza a pieza: verde o rojo en cada paso
  function paso(e, bien) {
    if (bien) { kpScore.verdes++; if (g.pjSonido && g.pjSonido.exito) g.pjSonido.exito(); return true; }
    kpScore.rojos++; e.intentos++; e.msg = 'otra';
    if (g.pjSonido && g.pjSonido.error) g.pjSonido.error();
    return false;
  }
  function terminar(e) { e.respondida = true; e.acierto = !e.intentos; e.msg = 'bien'; }
  const texto = (s) => (REG[s.k] ? s.nombre + '. ' + (s.x.pregunta || '') : TX[s.lang][s.k][0] + '. ' + TX[s.lang][s.k][1]);

  function css() {
    if (document.getElementById('lc-css')) return;
    const st = document.createElement('style'); st.id = 'lc-css';
    st.textContent = `
.lc{display:flex;flex-direction:column;align-items:center;gap:16px;padding-bottom:12px;text-transform:none;position:relative}
.lc-ayudas{display:flex;gap:10px;justify-content:center;align-items:center;width:100%;max-width:520px}
.lc-oir{flex:none;width:52px;height:52px;font:800 22px PJLetra,system-ui;padding:0;border:0;border-radius:999px;background:#FF8A00;color:#1D1744;cursor:pointer}
.lc-coach{display:flex;align-items:center;gap:8px;font:700 15px/1.3 PJLetra,system-ui;color:#3B2A8C;background:#fff;border-radius:14px;padding:8px 12px;max-width:520px;box-shadow:0 0 0 2px #E9E2FF}
.lc-mano{font-size:22px;animation:lc-toca 1.2s ease-in-out infinite}
.lc-zona{display:flex;flex-direction:column;align-items:center;gap:16px;width:100%}
.lc-zona>*{animation:lc-entra .45s cubic-bezier(.2,.9,.3,1.3) both}.lc-zona>:nth-child(2){animation-delay:.08s}.lc-zona>:nth-child(3){animation-delay:.16s}
.lc:not(.lc-nueva) .lc-zona>*{animation:none}
.lc-nueva .lc-fila>.lc-ficha:not(:disabled),.lc-nueva .lc-destinos>.lc-ficha,.lc-nueva .lc-frase>.lc-ficha{animation:lc-ola 2.8s ease-in-out infinite}
.lc-ficha:nth-child(2){animation-delay:.15s!important}.lc-ficha:nth-child(3){animation-delay:.3s!important}.lc-ficha:nth-child(4){animation-delay:.45s!important}.lc-ficha:nth-child(5){animation-delay:.6s!important}
@keyframes lc-ola{8%{transform:translateY(-8px)}16%{transform:none}}
.lc-tiembla{animation:lc-tiembla .4s}
.lc-pictos{display:flex;gap:12px;justify-content:center;animation:lc-flota 2.6s ease-in-out infinite}
.lc-ficha:not(:disabled):active{transform:scale(.9)}
.lc-msg{animation:lc-entra .35s cubic-bezier(.2,.9,.3,1.5) both}
.lc-fiesta{position:absolute;left:50%;top:45%;pointer-events:none}
.lc-fiesta i{position:absolute;width:12px;height:12px;border-radius:4px;background:var(--c);animation:lc-salta .9s ease-out both}
.kp-continuar.lc-auto{background-image:linear-gradient(rgba(255,255,255,.45),rgba(255,255,255,.45));background-repeat:no-repeat;background-size:0 100%;animation:lc-barra var(--ms) linear forwards}
@keyframes lc-toca{50%{transform:translateY(-6px) scale(1.1)}}
@keyframes lc-entra{from{opacity:0;transform:translateY(16px) scale(.94)}to{opacity:1;transform:none}}
@keyframes lc-llama{50%{box-shadow:0 0 0 7px rgba(255,138,0,.55);transform:scale(1.07)}}
@keyframes lc-tiembla{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}
@keyframes lc-flota{50%{transform:translateY(-7px)}}
@keyframes lc-salta{to{transform:rotate(var(--a)) translateY(-150px) scale(.3);opacity:0}}
@keyframes lc-barra{to{background-size:100% 100%}}
@media (prefers-reduced-motion:reduce){.lc *,.lc-mano{animation:none!important}.lc-fiesta{display:none}}
.lc .kp-qcard{align-self:stretch}
.lc-dibujo{width:110px;height:110px;object-fit:contain}.lc-dibujo.grande{width:170px;height:170px}
.lc-palabra{margin:0;font:900 clamp(30px,8vw,46px)/1.3 PJLetra,system-ui;color:#1D1744;text-align:center;min-height:1.3em;letter-spacing:.02em}
.lc-hueco{display:inline-block;min-width:1.2em;padding:0 6px;border-bottom:6px solid #7C3AED;color:#7C3AED}.lc-hueco.ok{color:#0F8A5F;border-color:#12C894}
.lc-fila,.lc-frase{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;max-width:640px;width:100%}
.lc-linea{width:100%;min-height:66px;border-bottom:4px dashed #C9B8FF;padding-bottom:8px}
.lc-ficha{font:800 20px/1.1 PJLetra,system-ui;min-height:56px;min-width:56px;padding:10px 14px;border:0;border-radius:16px;background:#fff;color:#1D1744;box-shadow:0 0 0 3px #D9CCFF;cursor:pointer;text-transform:none}
.lc-ficha.grande{font-size:28px;min-width:64px;min-height:64px}
.lc-ficha.marcada{background:#7C3AED;color:#fff;box-shadow:none}
.lc-ficha.hueco{min-width:34px;padding:8px 4px;box-shadow:none;border:3px dashed #C9B8FF;background:#F6F3FF;font-size:26px}
.lc-ficha.hueco.puesto{border-style:solid;border-color:#FF8A00;background:#FFF3E0}
.lc-ficha:disabled{opacity:.55;cursor:default}
.lc-campo{font:800 24px PJLetra,system-ui;text-align:center;width:min(360px,90%);min-height:56px;border:3px solid #D9CCFF;border-radius:16px;background:#fff;color:#1D1744;padding:8px}
.lc-ayuda{margin:0;font:800 18px PJLetra,system-ui;color:#4A4270}
.lc-ok{width:min(100%,320px);min-height:56px;font-size:20px}.kp-stage .lc-ok{color:#fff!important}
.lc-msg{font:800 18px/1.4 PJLetra,system-ui;text-align:center;border-radius:16px;padding:10px 16px;max-width:560px;background:#FFF3E0;color:#8A4B00}
.lc-msg span{display:block;font-weight:600;color:#1D1744}
.lc-msg.bien{background:#DDF7EC;color:#0B6B49}.lc-msg.solucion{background:#FFE4EA;color:#A11235}
.lc-balanza{display:flex;align-items:center;gap:16px;font:900 34px PJLetra,system-ui;color:#1D1744}
.lc-balanza>div{display:flex;align-items:center;gap:8px;min-width:120px;justify-content:center;padding:14px;border-bottom:8px solid #7C3AED;background:#fff;border-radius:14px}
.lc-figs{color:#FF8A00;letter-spacing:4px}.lc-pesa{display:grid;place-items:center;min-width:52px;height:52px;border-radius:12px;background:#1D1744;color:#fff;font-size:24px}
.lc-reloj{width:min(360px,90%);height:12px;border-radius:8px;background:#E9E2FF;overflow:hidden}
.lc-reloj i{display:block;height:100%;background:#12C894;transform-origin:left;animation:lc-reloj var(--s) linear forwards}
@keyframes lc-reloj{to{transform:scaleX(0);background:#F04F6E}}`;
    document.head.appendChild(st);
  }

  g.PJCorreccion = { TIPOS, REG, reg, puede, crear, render, texto, evaluar, trocear, despues, paso, terminar, barajar, on: acciones, TX, GUIA };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.PJCorreccion;
})(typeof window !== 'undefined' ? window : globalThis);
