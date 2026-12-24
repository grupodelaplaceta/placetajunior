/* Placeta Junior · tipos de actividad de Lengua: letras · silabas · frases · lectura
   Usa el núcleo de js/actividades/core.js, los dibujos de js/pj-dibujos.js y el material de js/lengua-datos.js. */
(function () {
  'use strict';
  const C = window.PJPNCore;
  if (!C) return;
  const { t, esc, arr, num, shuf, st, cur, ref, resolver, msg, btn, cab, opts } = C.h;
  const D = () => window.PJLenguaDatos || { abecedario: [], palabras: [], frases: [], cuentos: [] };
  const dib = (p, cls) => (window.PJDibujos ? window.PJDibujos.img(p, cls || 'lg-dib') : '');
  const cuantos = (d, def) => Math.max(1, Math.min(12, Math.floor(num(d.cantidad, def))));
  const oir = (texto, etiqueta) => `<button type="button" class="lg-oir" data-pn="lg_oir" data-v="${esc(texto)}">${window.PJIco ? window.PJIco.svg('sonido') : ''}<span>${esc(etiqueta || t('lg.listen'))}</span></button>`;
  const figura = (p) => { const i = dib(p); return i ? `<div class="lg-marco">${i}</div>` : ''; };
  const precargados = new Set();
  function precargar(palabras) {
    if (typeof Image !== 'function' || !window.PJDibujos) return;
    palabras.forEach((p) => { const src = window.PJDibujos.src(p); if (src && !precargados.has(src)) { precargados.add(src); new Image().src = src; } });
  }
  const conDibujos = (crear, palabra) => (d) => { const lista = crear(d); precargar(lista.map((x) => palabra(x.s))); return lista; };
  function decir(texto) {
    if (!('speechSynthesis' in window) || (window.pjSonido && window.pjSonido.isMuted())) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(texto).toLowerCase()); u.lang = 'es-ES'; u.rate = .75; window.speechSynthesis.speak(u);
  }
  // Barajado que nunca deja las piezas ya en orden
  function desorden(partes) { const i = partes.map((_, k) => k); let o = shuf(i); if (o.length > 1 && o.map((k) => partes[k]).join('|') === partes.join('|')) o = o.slice(1).concat(o[0]); return o; }
  const norm = (s) => String(s || '').toUpperCase().replace(/[.!¡]/g, '').replace(/\s+/g, ' ').trim();
  const sinTildes = (s) => s.normalize('NFD').replace(/[\u0300\u0301\u0308]/g, '').normalize('NFC');

  /* ---------- letras ---------- */
  function crearLetras(d) {
    const abc = D().abecedario.map((x) => x[0]), modo = ['vocales', 'empieza', 'abecedario'].includes(d.modo) ? d.modo : 'empieza';
    const n = cuantos(d, 6), palabra = (l) => D().abecedario.find((x) => x[0] === l)[1];
    const elige = (l, todas) => { const op = shuf([l].concat(shuf(todas.filter((x) => x !== l)).slice(0, 3))); return { op, cor: op.indexOf(l), sol: l }; };
    if (modo === 'vocales') return shuf('AEIOUAE'.split('')).slice(0, n).map((l) => ({ s: { modo, palabra: palabra(l), op: ['A', 'E', 'I', 'O', 'U'], cor: 'AEIOU'.indexOf(l), sol: l } }));
    if (modo === 'abecedario') return shuf(abc.slice(1, -1).map((_, i) => i + 1)).slice(0, n).map((i) => ({ s: Object.assign({ modo, antes: abc[i - 1], despues: abc[i + 1] }, elige(abc[i], abc.filter((x) => x !== abc[i - 1] && x !== abc[i + 1]))) }));
    return shuf(abc.filter((l) => !'KWXÑ'.includes(l))).slice(0, n).map((l) => ({ s: Object.assign({ modo, palabra: palabra(l) }, elige(l, abc)) }));
  }
  function rLetras(s, e, idx) {
    const hueco = `<span class="lg-falta">${e.respondida ? esc(s.sol) : '&nbsp;'}</span>`;
    let cuerpo;
    if (s.modo === 'abecedario') cuerpo = `<div class="lg-serie"><span>${s.antes}</span><span class="hueco">${e.respondida ? s.sol : '?'}</span><span>${s.despues}</span></div>`;
    else cuerpo = figura(s.palabra) + `<p class="lg-palabra">${s.modo === 'vocales' ? esc(s.palabra).replace(s.sol, hueco) : hueco + esc(s.palabra.slice(1))}</p>${oir(s.palabra)}`;
    return cab('letras', t('lg.q.' + s.modo)) + `<div class="lg-caja">${cuerpo}</div>` + opts(idx, e, s.op, s.cor, 'pn_q', (x) => esc(x), true) + msg(e);
  }

  /* ---------- sílabas ---------- */
  function palabrasDe(d) {
    const v = arr(d.palabras).map((p) => {
      if (typeof p === 'string') return p.split('-').map((x) => x.trim().toUpperCase()).filter(Boolean);
      return arr(p && p.silabas).map((x) => String(x).toUpperCase());
    }).filter((x) => x.length);
    return v.length ? v : D().palabras.map((w) => w.s);
  }
  function crearSilabas(d) {
    const modo = ['cuenta', 'separa', 'ordena'].includes(d.modo) ? d.modo : 'separa';
    const propias = arr(d.palabras).length > 0;
    let v = palabrasDe(d); if (modo !== 'cuenta') v = v.filter((x) => x.length > 1);
    v = propias ? v.slice(0, 12) : shuf(v).slice(0, cuantos(d, 6));
    return v.map((sil) => {
      const w = sil.join('');
      if (modo === 'cuenta') return { s: { modo, w, sil, op: ['1', '2', '3', '4'], cor: Math.min(4, sil.length) - 1, sol: sil.join(' - ') } };
      if (modo === 'ordena') return { s: { modo, w, sil, orden: desorden(sil), sol: sil.join(' - ') }, e: { puestas: [] } };
      return { s: { modo, w, sil, sol: sil.join(' - ') }, e: { cortes: [] } };
    });
  }
  const fichas = (idx, e, s, partes) => `<div class="lg-hueco" aria-live="polite">${arr(e.puestas).map((k) => `<button type="button" class="lg-puesta" data-pn="lg_quita" data-i="${idx}" data-v="${k}"${e.respondida ? ' disabled' : ''}>${esc(partes[k])}</button>`).join('')}</div>` +
    `<div class="lg-fichas">${s.orden.map((k) => `<button type="button" class="lg-ficha${arr(e.puestas).includes(k) ? ' usada' : ''}" data-pn="lg_pon" data-i="${idx}" data-v="${k}"${e.respondida || arr(e.puestas).includes(k) ? ' disabled' : ''}>${esc(partes[k])}</button>`).join('')}</div>`;
  function rSilabas(s, e, idx) {
    const base = figura(s.w);
    let cuerpo;
    if (s.modo === 'cuenta') cuerpo = `<div class="lg-caja">${base}<p class="lg-palabra">${esc(s.w)}</p>${oir(s.w)}</div>` + opts(idx, e, s.op, s.cor, 'pn_q', (x) => esc(x), true);
    else if (s.modo === 'ordena') cuerpo = `<div class="lg-caja">${base}${oir(s.w)}${fichas(idx, e, s, s.sil)}</div>`;
    else {
      const cortes = arr(e.cortes);
      cuerpo = `<div class="lg-caja">${base}<div class="lg-cortar" style="--n:${s.w.length}">${s.w.split('').map((c, i) => `<span>${esc(c)}</span>` + (i < s.w.length - 1 ? `<button type="button" class="lg-corte" data-pn="lg_corta" data-i="${idx}" data-v="${i + 1}" aria-pressed="${cortes.includes(i + 1)}" aria-label="${esc(t('lg.cutAfter', { v: s.w.slice(0, i + 1) }))}"${e.respondida ? ' disabled' : ''}></button>` : '')).join('')}</div>${oir(s.w)}</div>` +
        `<div class="lg-acc">${btn('lg_cortes', idx, t('check'), 'primary')}</div>`;
    }
    return cab('silabas', t('lg.q.' + s.modo)) + cuerpo + msg(e);
  }

  /* ---------- frases ---------- */
  function crearFrases(d) {
    const modo = d.modo === 'copia' ? 'copia' : 'ordena';
    const propias = arr(d.frases).map((f) => String((f && f.texto) || f || '').trim().toUpperCase()).filter(Boolean);
    const lista = propias.length ? propias.slice(0, 12).map((f) => [f, '']) : shuf(D().frases).slice(0, cuantos(d, modo === 'copia' ? 4 : 6));
    return lista.map(([f, dibujo]) => {
      if (modo === 'copia') return { s: { modo, f, dibujo: dibujo || '', sol: f } };
      const partes = f.replace(/\.$/, '').split(/\s+/);
      return { s: { modo, f, dibujo: dibujo || '', partes, orden: desorden(partes), sol: f }, e: { puestas: [] } };
    });
  }
  function rFrases(s, e, idx) {
    const base = figura(s.dibujo);
    const cuerpo = s.modo === 'copia'
      ? `<div class="lg-caja">${base}<p class="lg-modelo">${esc(s.f)}</p>${oir(s.f)}<input class="lg-linea" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${esc(t('lg.q.copia'))}"${e.respondida ? ' disabled' : ''}></div><div class="lg-acc">${btn('lg_copia', idx, t('check'), 'primary')}</div>`
      : `<div class="lg-caja">${base}${oir(s.f)}${fichas(idx, e, s, s.partes)}</div>`;
    return cab('frases', t('lg.q.' + (s.modo === 'copia' ? 'copia' : 'frase'))) + cuerpo + msg(e);
  }

  /* ---------- lectura ---------- */
  function crearLectura(d) {
    let titulo = d.cuento_titulo || '', dibujo = String(d.dibujo || '').toUpperCase(), lineas = Array.isArray(d.texto) ? d.texto : String(d.texto || '').split(/\n+/);
    lineas = lineas.map((x) => String(x).trim()).filter(Boolean);
    let preguntas = arr(d.preguntas).filter((q) => q && q.pregunta && arr(q.opciones).length >= 2);
    if (!lineas.length || !preguntas.length) {
      const c = D().cuentos[Number.isInteger(d.cuento) ? d.cuento : Math.floor(Math.random() * D().cuentos.length)] || D().cuentos[0];
      titulo = c.t; dibujo = c.d; lineas = c.x; preguntas = c.q.map(([pregunta, ...opciones]) => ({ pregunta, opciones, correcta: 0 }));
    }
    return preguntas.slice(0, 10).map((q) => {
      const orden = shuf(q.opciones.map((_, i) => i)), cor = Math.max(0, Math.min(q.opciones.length - 1, num(q.correcta, 0)));
      return { s: { titulo, dibujo, lineas, pregunta: q.pregunta, op: orden.map((i) => q.opciones[i]), cor: orden.indexOf(cor), sol: q.opciones[cor] } };
    });
  }
  function rLectura(s, e, idx) {
    return cab('lectura', s.pregunta) + `<article class="lg-cuento">${figura(s.dibujo)}<div>${s.titulo ? `<h3>${esc(s.titulo)}</h3>` : ''}${s.lineas.map((l) => `<p>${esc(l)}</p>`).join('')}${oir(s.lineas.join(' '), t('lg.read'))}</div></article>` +
      `<div class="lg-largas">${opts(idx, e, s.op, s.cor, 'pn_q', (x) => esc(x))}</div>` + msg(e);
  }

  /* ---------- acciones ---------- */
  const abierta = (idx) => { const s = cur(idx), e = st(idx); return s && e && !e.respondida ? { s, e } : null; };
  const act = {
    lg_oir: (idx, v) => decir(v),
    lg_corta: (idx, v) => { const x = abierta(idx); if (!x) return; const n = Number(v), c = arr(x.e.cortes); x.e.cortes = c.includes(n) ? c.filter((k) => k !== n) : c.concat(n); x.e.msg = null; if (window.pjSonido) window.pjSonido.pop(); ref(); },
    lg_cortes: (idx) => {
      const x = abierta(idx); if (!x) return;
      let n = 0; const bien = x.s.sil.slice(0, -1).map((p) => (n += p.length)).join(',');
      if (arr(x.e.cortes).slice().sort((a, b) => a - b).join(',') === bien) return resolver(idx, !x.e.fallado, x.s.sol);
      x.e.fallado = true; x.e.msg = { k: 'lg.clap', ok: false }; if (window.pjSonido) window.pjSonido.error(); ref();
    },
    lg_pon: (idx, v) => {
      const x = abierta(idx); if (!x) return;
      const k = Number(v); if (arr(x.e.puestas).includes(k)) return;
      x.e.puestas = arr(x.e.puestas).concat(k); x.e.msg = null; if (window.pjSonido) window.pjSonido.pop();
      const partes = x.s.sil || x.s.partes;
      if (x.e.puestas.length === partes.length) {
        if (x.e.puestas.map((i) => partes[i]).join('|') === partes.join('|')) { decir(x.s.f || x.s.w); return resolver(idx, !x.e.fallado, x.s.sol); }
        x.e.fallado = true; x.e.msg = { k: 'lg.order', ok: false }; if (window.pjSonido) window.pjSonido.error();
      }
      ref();
    },
    lg_quita: (idx, v) => { const x = abierta(idx); if (!x) return; x.e.puestas = arr(x.e.puestas).filter((k) => k !== Number(v)); x.e.msg = null; ref(); },
    lg_copia: (idx) => {
      const x = abierta(idx), input = document.querySelector('.lg-linea'); if (!x || !input) return;
      const v = norm(input.value), bien = norm(x.s.f);
      if (v && sinTildes(v) === sinTildes(bien)) { decir(x.s.f); return resolver(idx, v === bien && !x.e.fallado, x.s.sol); }
      x.e.fallado = true; x.e.msg = { k: 'lg.letters', ok: false }; if (window.pjSonido) window.pjSonido.error(); ref();
    }
  };
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target && ev.target.classList && ev.target.classList.contains('lg-linea')) { ev.preventDefault(); const b = document.querySelector('[data-pn="lg_copia"]'); if (b) b.click(); } });

  C.reg('letras', { crear: conDibujos(crearLetras, (s) => s.palabra), render: rLetras, texto: (s) => t('lg.q.' + s.modo), act });
  C.reg('silabas', { crear: conDibujos(crearSilabas, (s) => s.w), render: rSilabas, texto: (s) => s.w });
  C.reg('frases', { crear: conDibujos(crearFrases, (s) => s.dibujo), render: rFrases, texto: (s) => s.f });
  C.reg('lectura', { crear: conDibujos(crearLectura, (s) => s.dibujo), render: rLectura, texto: (s) => s.lineas.join(' ') + ' ' + s.pregunta });
})();
