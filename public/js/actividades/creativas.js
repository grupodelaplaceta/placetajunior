/* Placeta Junior · Actividades creativas y nuevas de Primaria
   musica (laboratorio musical) · silabas_conectar · cartas_mates · colorimetria · pintura
   Usa el núcleo de js/actividades/core.js (mismo contrato: crear → render → acciones). */
(function () {
  'use strict';
  const C = window.PJPNCore; if (!C) return;
  const { esc, arr, num, ri, pick, shuf, st, cur, ref, resolver, msg, btn } = C.h;
  const ico = n => (window.PJIco ? PJIco.svg(n) : '');
  const cabX = (icono, titulo, pregunta) => `<div class="kp-qcard pn-cab"><div class="kp-qt">${ico(icono)} ${esc(titulo)}</div><h3 class="kp-q">${esc(pregunta)}</h3></div>`;

  /* =========================================================
     SONIDO: pequeño sintetizador (sin archivos) para el laboratorio musical
     ========================================================= */
  let AC = null;
  const ctx = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; };
  const silencio = () => !!(window.pjSonido && pjSonido.isMuted && pjSonido.isMuted());
  const NOTAS = [['Do', 261.63], ['Re', 293.66], ['Mi', 329.63], ['Fa', 349.23], ['Sol', 392.0], ['La', 440.0], ['Si', 493.88], ['Do', 523.25]];
  const COLOR_NOTA = ['#FF4B4B', '#FF8A00', '#FFD21F', '#2FCB3B', '#2EC4B6', '#2E8BFF', '#7C4DD8', '#D6336C'];
  // Timbres: cada instrumento es una combinación de onda, envolvente y armónicos
  const TIMBRES = {
    piano: { o: 'triangle', a: .005, d: .9, h: [[2, .3], [3, .12]] },
    flauta: { o: 'sine', a: .08, d: 1.1, h: [[2, .08]], vib: 5 },
    xilofono: { o: 'sine', a: .002, d: .35, h: [[4, .35], [10, .1]] },
    guitarra: { o: 'sawtooth', a: .004, d: .7, h: [[2, .2]], filtro: 1800 },
    trompeta: { o: 'square', a: .04, d: .8, h: [[2, .3], [3, .2]], filtro: 2600 },
    violin: { o: 'sawtooth', a: .12, d: 1.1, h: [[2, .3]], filtro: 3200, vib: 6 }
  };
  const NOMBRE_INST = { piano: 'Piano', flauta: 'Flauta', xilofono: 'Xilófono', guitarra: 'Guitarra', trompeta: 'Trompeta', violin: 'Violín', tambor: 'Tambor' };
  function tono(f, dur, inst, cuando) {
    const c = ctx(); if (!c || silencio()) return;
    const T = TIMBRES[inst] || TIMBRES.piano, t0 = c.currentTime + (cuando || 0), d = dur || T.d;
    const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.22, t0 + T.a); g.gain.exponentialRampToValueAtTime(.001, t0 + d);
    let salida = g;
    if (T.filtro) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = T.filtro; g.connect(fl); salida = fl; }
    salida.connect(c.destination);
    [[1, 1]].concat(T.h || []).forEach(([m, v]) => {
      const o = c.createOscillator(), og = c.createGain(); o.type = m === 1 ? T.o : 'sine'; o.frequency.value = f * m; og.gain.value = v;
      if (T.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = T.vib; lg.gain.value = f * .006; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + d); }
      o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + d + .05);
    });
  }
  // Percusión sintetizada
  function golpe(tipo, cuando) {
    const c = ctx(); if (!c || silencio()) return;
    const t0 = c.currentTime + (cuando || 0), g = c.createGain(); g.connect(c.destination);
    if (tipo === 'bombo') {
      const o = c.createOscillator(); o.frequency.setValueAtTime(150, t0); o.frequency.exponentialRampToValueAtTime(45, t0 + .25);
      g.gain.setValueAtTime(.6, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + .3); o.connect(g); o.start(t0); o.stop(t0 + .32); return;
    }
    const n = c.createBufferSource(), buf = c.createBuffer(1, c.sampleRate * .3, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = buf; const f = c.createBiquadFilter();
    f.type = tipo === 'platillo' ? 'highpass' : 'bandpass'; f.frequency.value = tipo === 'platillo' ? 7000 : tipo === 'palmas' ? 1500 : 1800;
    const dur = tipo === 'platillo' ? .25 : tipo === 'palmas' ? .12 : .18;
    g.gain.setValueAtTime(tipo === 'platillo' ? .25 : .45, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
    n.connect(f); f.connect(g); n.start(t0); n.stop(t0 + dur + .02);
  }

  /* =========================================================
     1 · LABORATORIO MUSICAL
     Modos: repetir (melodía de memoria) · nota (qué nota suena) · agudo (agudo o grave)
            instrumento (qué instrumento suena) · ritmo (copiar un ritmo) · crear (componer una canción)
     ========================================================= */
  const MUS_MODOS = ['repetir', 'nota', 'agudo', 'instrumento', 'ritmo', 'crear'];
  const PISTAS = [['bombo', 'Bombo'], ['caja', 'Caja'], ['palmas', 'Palmas'], ['platillo', 'Platillo']];
  function crearMusica(d) {
    const modo = MUS_MODOS.includes(d.modo) ? d.modo : 'repetir', lv = Math.min(3, Math.max(1, num(d.nivel, 1)));
    const n = Math.min(10, Math.max(1, num(d.cantidad, modo === 'crear' ? 1 : 4))), inst = TIMBRES[d.instrumento] ? d.instrumento : 'piano';
    const out = [];
    for (let i = 0; i < n; i++) {
      if (modo === 'repetir') {
        const largo = 2 + lv + Math.min(i, 2), mel = Array.from({ length: largo }, () => ri(0, lv === 1 ? 4 : 7));
        out.push({ s: { modo, mel, inst, sol: mel.map(x => NOTAS[x][0]).join(' ') }, e: { toc: [] } });
      } else if (modo === 'nota') {
        const k = ri(0, 6); out.push({ s: { modo, nk: k, inst, sol: NOTAS[k][0] }, e: {} });
      } else if (modo === 'agudo') {
        let a = ri(0, 7), b = ri(0, 7); while (Math.abs(a - b) < (lv === 1 ? 4 : lv === 2 ? 2 : 1)) b = ri(0, 7);
        out.push({ s: { modo, a, b, inst, sol: b > a ? 'Agudo' : 'Grave' }, e: {} });
      } else if (modo === 'instrumento') {
        const lista = shuf(Object.keys(NOMBRE_INST)).slice(0, lv === 1 ? 3 : 4), correcto = pick(lista);
        out.push({ s: { modo, lista, correcto, sol: NOMBRE_INST[correcto] }, e: {} });
      } else if (modo === 'ritmo') {
        const pasos = lv === 3 ? 16 : 8, pistas = lv === 1 ? 2 : lv === 2 ? 3 : 4;
        out.push({ s: { modo, pasos, pistas, sol: 'tu ritmo' }, e: { grid: Array.from({ length: pistas }, () => Array(pasos).fill(0)), tempo: 1 } });
      } else {
        out.push({ s: { modo: 'crear', inst, sol: 'canción' }, e: { cancion: [] } });
      }
    }
    return out;
  }
  const teclado = (idx, inst, marcar) => `<div class="mu-piano" role="group" aria-label="Piano">${NOTAS.map((n, k) => `<button type="button" class="mu-tecla${marcar === k ? ' on' : ''}" style="--c:${COLOR_NOTA[k]}" data-pn="mu_tecla" data-i="${idx}" data-v="${k}" aria-label="${esc(n[0])}"><span>${esc(n[0])}</span></button>`).join('')}${[0, 1, 3, 4, 5].map((k) => `<i class="mu-negra" style="--k:${k}" aria-hidden="true"></i>`).join('')}</div>`;
  function tocarMel(mel, inst) { mel.forEach((k, j) => { tono(NOTAS[k][1], .45, inst, j * .5); setTimeout(() => { const b = document.querySelector(`.mu-tecla[data-v="${k}"]`); if (b) { b.classList.add('suena'); setTimeout(() => b.classList.remove('suena'), 380); } }, j * 500); }); }
  function rMusica(s, e, idx) {
    const escuchar = btn('mu_oir', idx, 'Escuchar', 'primary mu-oir');
    if (s.modo === 'repetir') {
      return cabX('musica', 'Laboratorio musical', 'Escucha la melodía y tócala igual') + `<p class="mu-cuenta">${e.toc.map(k => `<i style="--c:${COLOR_NOTA[k]}"></i>`).join('')}${Array(Math.max(0, s.mel.length - e.toc.length)).fill('<i class="vacio"></i>').join('')}</p>` +
        `<div class="pn-row">${escuchar}</div>` + teclado(idx, s.inst) + msg(e);
    }
    if (s.modo === 'nota') return cabX('musica', 'Laboratorio musical', '¿Qué nota suena?') + `<div class="pn-row">${escuchar}</div>` + teclado(idx, s.inst) + msg(e);
    if (s.modo === 'agudo') return cabX('musica', 'Laboratorio musical', 'Escucha las dos notas. La segunda, ¿es más aguda o más grave?') +
      `<div class="mu-ondas"><span class="mu-onda a"></span><span class="mu-onda b"></span></div><div class="pn-row">${escuchar}</div>
       <div class="mu-elige">${btn('mu_resp', idx, '↑ Más aguda', 'mu-op').replace('data-i', 'data-v="Agudo" data-i')}${btn('mu_resp', idx, '↓ Más grave', 'mu-op').replace('data-i', 'data-v="Grave" data-i')}</div>` + msg(e);
    if (s.modo === 'instrumento') return cabX('musica', 'Laboratorio musical', '¿Qué instrumento suena?') + `<div class="pn-row">${escuchar}</div>
      <div class="mu-instrumentos">${s.lista.map(k => `<button type="button" class="mu-inst" data-pn="mu_resp" data-i="${idx}" data-v="${esc(NOMBRE_INST[k])}">${instrumentoSVG(k)}<b>${esc(NOMBRE_INST[k])}</b></button>`).join('')}</div>` + msg(e);
    if (s.modo === 'ritmo') {
      if (!Array.isArray(e.grid) || e.grid.length !== s.pistas) e.grid = Array.from({ length: s.pistas || 2 }, () => Array(s.pasos || 8).fill(0));
      if (e.tempo == null) e.tempo = 1;
      const filas = e.grid.map((_, r) => `<div class="mu-fila"><span class="mu-pista">${esc(PISTAS[r][1])}</span>${Array.from({ length: s.pasos }, (_, k) => `<button type="button" class="mu-paso${e.grid[r][k] ? ' on' : ''}${k % 4 === 0 ? ' tiempo' : ''}" data-pn="mu_paso" data-i="${idx}" data-v="${r}:${k}" aria-pressed="${!!e.grid[r][k]}" aria-label="${esc(PISTAS[r][1])} ${k + 1}"></button>`).join('')}</div>`).join('');
      const golpes = e.grid.flat().filter(Boolean).length;
      const tempos = ['Lento', 'Normal', 'Rápido'].map((n, k) => `<button type="button" class="mu-tempo${e.tempo === k ? ' sel' : ''}" data-pn="mu_tempo" data-i="${idx}" data-v="${k}">${n}</button>`).join('');
      return cabX('musica', 'Taller de ritmos', 'Crea tu propio ritmo: toca las casillas y escúchalo') + `<div class="mu-ritmo${s.pasos > 8 ? ' largo' : ''}">${filas}</div>
        <div class="pn-row mu-controles">${btn('mu_mio', idx, e.sonando ? 'Parar' : 'Escuchar mi ritmo', 'primary mu-oir')}<span class="mu-tempos">${tempos}</span>${btn('mu_borra', idx, 'Borrar', 'ghost')}</div>
        <div class="pn-row">${btn('mu_chk', idx, golpes >= 4 ? '¡Mi ritmo está listo!' : `Pon al menos 4 golpes (${golpes})`, golpes >= 4 ? 'ok' : 'ghost')}</div>` + msg(e);
    }
    return cabX('musica', 'Compón tu canción', 'Toca al menos 8 notas y escucha tu canción') + `<p class="mu-cuenta">${e.cancion.map(k => `<i style="--c:${COLOR_NOTA[k]}"></i>`).join('')}</p>` + teclado(idx, s.inst) +
      `<div class="pn-row">${btn('mu_mio', idx, 'Escuchar mi canción', 'ghost')}${btn('mu_borra', idx, 'Borrar', 'ghost')}${btn('mu_chk', idx, '¡Terminada!', 'primary')}</div>` + msg(e);
  }
  function instrumentoSVG(k) {
    const s = {
      piano: '<rect x="6" y="18" width="52" height="28" rx="4" fill="#1D1744"/><g fill="#fff">' + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${9 + i * 8}" y="22" width="7" height="21" rx="1"/>`).join('') + '</g><g fill="#1D1744">' + [0, 1, 3, 4].map(i => `<rect x="${14 + i * 8}" y="22" width="4" height="12"/>`).join('') + '</g>',
      flauta: '<rect x="6" y="28" width="52" height="8" rx="4" fill="#C9A96A"/><g fill="#6E4319"><circle cx="26" cy="32" r="2"/><circle cx="34" cy="32" r="2"/><circle cx="42" cy="32" r="2"/><circle cx="50" cy="32" r="2"/></g>',
      xilofono: [0, 1, 2, 3, 4, 5].map(i => `<rect x="${8 + i * 8}" y="${16 + i * 2}" width="6" height="${32 - i * 4}" rx="2" fill="${COLOR_NOTA[i]}"/>`).join('') + '<path d="M48 10l8 8" stroke="#6E4319" stroke-width="3"/><circle cx="46" cy="9" r="4" fill="#FF4B4B"/>',
      guitarra: '<circle cx="24" cy="40" r="13" fill="#E8590C"/><circle cx="34" cy="32" r="10" fill="#E8590C"/><circle cx="28" cy="37" r="4" fill="#1D1744"/><rect x="36" y="12" width="5" height="26" fill="#8A5530" transform="rotate(35 38 25)"/>',
      trompeta: '<path d="M8 30h30l14-10v24L38 34H8z" fill="#FFD21F" stroke="#C9A400" stroke-width="2"/><rect x="18" y="22" width="3" height="8" fill="#C9A400"/><rect x="24" y="22" width="3" height="8" fill="#C9A400"/>',
      violin: '<path d="M24 20q-10 6-4 14-6 8 4 14h10q10-6 4-14 6-8-4-14z" fill="#A0682E"/><rect x="27" y="4" width="4" height="18" fill="#5C3418"/><path d="M14 52L52 16" stroke="#6E4319" stroke-width="2"/>',
      tambor: '<ellipse cx="32" cy="22" rx="20" ry="7" fill="#F7E3B5" stroke="#8A5530" stroke-width="2"/><path d="M12 22v20q20 12 40 0V22" fill="#FF4B4B"/><path d="M12 42q20 12 40 0" fill="none" stroke="#8A5530" stroke-width="2"/><path d="M44 6l8 12M20 6l-6 12" stroke="#6E4319" stroke-width="3"/>'
    }[k];
    return `<svg viewBox="0 0 64 56" aria-hidden="true">${s}</svg>`;
  }
  function sonarInst(k) { if (k === 'tambor') { golpe('bombo', 0); golpe('caja', .35); golpe('bombo', .7); } else [0, 2, 4].forEach((n, j) => tono(NOTAS[n][1], .5, k, j * .35)); }
  let bucle = null;
  function pararBucle() { clearTimeout(bucle); bucle = null; }
  function bucleRitmo(idx) {
    const s = cur(idx), e = st(idx); if (!s || !e || !e.sonando || e.respondida || (typeof pantallaIdx !== 'undefined' && pantallaIdx !== idx)) { if (e) e.sonando = false; return pararBucle(); }
    const dur = tocarRitmo(e.grid, s.pasos, e.tempo);
    bucle = setTimeout(() => bucleRitmo(idx), dur * 1000);
  }
  function tocarRitmo(pat, pasos, tempo) { const paso = [.3, .22, .15][tempo == null ? 1 : tempo]; pat.forEach((fila, r) => fila.forEach((on, k) => { if (on) golpe(PISTAS[r][0], k * paso); })); for (let k = 0; k < pasos; k++) setTimeout(() => { document.querySelectorAll(`.mu-paso[data-v$=":${k}"]`).forEach(b => { b.classList.add('suena'); setTimeout(() => b.classList.remove('suena'), 150); }); }, k * paso * 1000); return pasos * paso; }
  const MUS_ACT = {
    mu_oir(idx) {
      const s = cur(idx); if (!s) return;
      if (s.modo === 'repetir') tocarMel(s.mel, s.inst);
      else if (s.modo === 'nota') tono(NOTAS[s.nk][1], .8, s.inst);
      else if (s.modo === 'agudo') { tono(NOTAS[s.a][1], .6, s.inst); tono(NOTAS[s.b][1], .6, s.inst, .75); }
      else if (s.modo === 'instrumento') sonarInst(s.correcto);
    },
    mu_mio(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e) return;
      if (s.modo !== 'ritmo') return tocarMel(e.cancion, s.inst);
      if (e.sonando) { pararBucle(); e.sonando = false; return ref(); }
      e.sonando = true; bucleRitmo(idx); ref();
    },
    mu_tempo(idx, v) { const e = st(idx); if (!e) return; e.tempo = Number(v); ref(); },
    mu_borra(idx) { const s = cur(idx), e = st(idx); if (!e || e.respondida) return; if (s && s.modo === 'ritmo') e.grid = e.grid.map(f => f.map(() => 0)); else e.cancion = []; e.msg = null; ref(); },
    mu_tecla(idx, v) {
      const s = cur(idx), e = st(idx), k = Number(v); if (!s || !e || e.respondida) return;
      tono(NOTAS[k][1], .5, s.inst);
      if (s.modo === 'nota') return resolver(idx, NOTAS[k][0] === s.sol && k < 7, s.sol);
      if (s.modo === 'crear') { if (e.cancion.length < 24) e.cancion.push(k); return ref(); }
      e.toc.push(k);
      const j = e.toc.length - 1;
      if (e.toc[j] !== s.mel[j]) { e.malas.push(j); e.toc = []; e.msg = { txt: '¡Uy! Esa no era. Escucha otra vez y vuelve a empezar.', ok: false }; if (e.malas.length >= 3) return resolver(idx, false, s.sol); return ref(); }
      if (e.toc.length === s.mel.length) return resolver(idx, true, s.sol);
      e.msg = null; ref();
    },
    mu_resp(idx, v) { const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return; resolver(idx, String(v) === s.sol, s.sol); },
    mu_paso(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const [r, k] = String(v).split(':').map(Number); e.grid[r][k] = e.grid[r][k] ? 0 : 1; if (e.grid[r][k]) golpe(PISTAS[r][0]); e.msg = null; ref();
    },
    mu_chk(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      if (s.modo === 'crear') { if (e.cancion.length < 8) { e.msg = { txt: `Llevas ${e.cancion.length} notas. ¡Toca al menos 8!`, ok: false }; return ref(); } tocarMel(e.cancion, s.inst); return setTimeout(() => resolver(idx, true, 'tu canción'), Math.min(4000, e.cancion.length * 500)); }
      // Ritmo libre: no hay respuesta correcta; basta con crear algo (mínimo 4 golpes)
      if (e.grid.flat().filter(Boolean).length < 4) { e.msg = { txt: 'Toca al menos 4 casillas para crear tu ritmo.', ok: false }; return ref(); }
      pararBucle(); e.sonando = false; tocarRitmo(e.grid, s.pasos, e.tempo);
      return setTimeout(() => resolver(idx, true, 'tu ritmo'), 1200);
    }
  };
  C.reg('musica', { crear: crearMusica, render: rMusica, texto: s => 'Laboratorio musical', act: MUS_ACT });

  /* =========================================================
     2 · CONECTAR SÍLABAS: une el principio de la palabra con su final
     ========================================================= */
  const PALABRAS_DEF = [['ca', 'sa'], ['me', 'sa'], ['ga', 'to'], ['lu', 'na'], ['so', 'pa'], ['pe', 'lo', 'ta'], ['ma', 'ri', 'po', 'sa'], ['za', 'pa', 'to'], ['ca', 'mi', 'sa'], ['pa', 'ta', 'ta'], ['ra', 'na'], ['to', 'ma', 'te']];
  const partir = w => { if (Array.isArray(w)) return w.map(String); const x = String(w || '').trim(); return x.includes('-') ? x.split('-') : null; };
  function crearSilabas(d) {
    let lista = arr(d.palabras).map(p => partir(p && p.silabas ? p.silabas : p)).filter(p => p && p.length >= 2);
    if (lista.length < 3) lista = shuf(PALABRAS_DEF);
    const porPantalla = Math.min(5, Math.max(3, num(d.por_pantalla, 4))), out = [];
    for (let i = 0; i < lista.length && out.length < 4; i += porPantalla) {
      const grupo = lista.slice(i, i + porPantalla); if (grupo.length < 2) break;
      const izq = grupo.map((p, k) => ({ k, t: p[0] })), der = shuf(grupo.map((p, k) => ({ k, t: p.slice(1).join('') })));
      out.push({ s: { izq, der, palabras: grupo.map(p => p.join('')), sol: grupo.map(p => p.join('')).join(', ') }, e: { hechas: {}, sel: null } });
    }
    return out;
  }
  function rSilabas(s, e, idx) {
    const lineas = Object.keys(e.hechas).map(k => `<line data-a="${k}" data-b="${e.hechas[k]}"/>`).join('');
    return cabX('texto', 'Conecta las sílabas', 'Une cada principio con su final para formar palabras') +
      `<div class="sc-tablero" data-i="${idx}"><svg class="sc-lineas" aria-hidden="true">${lineas}</svg>
        <div class="sc-col">${s.izq.map(x => `<button type="button" class="sc-sil izq${e.sel === x.k ? ' sel' : ''}${e.hechas[x.k] != null ? ' hecha' : ''}" data-pn="sc_izq" data-i="${idx}" data-v="${x.k}" data-k="${x.k}">${esc(x.t)}</button>`).join('')}</div>
        <div class="sc-col">${s.der.map(x => `<button type="button" class="sc-sil der${Object.values(e.hechas).includes(x.k) ? ' hecha' : ''}" data-pn="sc_der" data-i="${idx}" data-v="${x.k}" data-k="${x.k}">${esc(x.t)}</button>`).join('')}</div></div>
      <p class="sc-formadas">${Object.keys(e.hechas).map(k => `<span>${esc(s.palabras[k])}</span>`).join('')}</p>` + msg(e);
  }
  // Dibuja las líneas entre sílabas conectadas
  function lineasSilabas() {
    document.querySelectorAll('.sc-tablero').forEach(tb => {
      const svg = tb.querySelector('.sc-lineas'), r0 = tb.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${r0.width} ${r0.height}`);
      svg.querySelectorAll('line').forEach(l => {
        const a = tb.querySelector(`.sc-sil.izq[data-k="${l.dataset.a}"]`), b = tb.querySelector(`.sc-sil.der[data-k="${l.dataset.b}"]`); if (!a || !b) return;
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        l.setAttribute('x1', ra.right - r0.left); l.setAttribute('y1', ra.top + ra.height / 2 - r0.top); l.setAttribute('x2', rb.left - r0.left); l.setAttribute('y2', rb.top + rb.height / 2 - r0.top);
      });
    });
  }
  if (typeof MutationObserver === 'function' && document.documentElement) new MutationObserver(() => requestAnimationFrame(lineasSilabas)).observe(document.documentElement, { childList: true, subtree: true });
  if (window.addEventListener) window.addEventListener('resize', lineasSilabas);
  const SC_ACT = {
    sc_izq(idx, v) { const e = st(idx); if (!e || e.respondida || e.hechas[v] != null) return; e.sel = Number(v); if (window.pjSonido) pjSonido.clic(); ref(); },
    sc_der(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida || e.sel == null) return;
      const fin = s.der.find(x => x.k === Number(v)), bien = fin && s.izq[e.sel].t + fin.t === s.palabras[e.sel];
      if (bien && !Object.values(e.hechas).includes(Number(v))) {
        e.hechas[e.sel] = Number(v); e.sel = null; e.msg = null; if (window.pjSonido) pjSonido.pop();
        if (Object.keys(e.hechas).length === s.izq.length) return resolver(idx, e.malas.length < 3, s.sol);
      } else { e.malas.push(v); e.sel = null; e.msg = { txt: 'Esa palabra no existe. ¡Prueba con otra!', ok: false }; if (window.pjSonido) pjSonido.error(); }
      ref();
    }
  };
  C.reg('silabas_conectar', { crear: crearSilabas, render: rSilabas, texto: () => 'Conecta las sílabas', act: SC_ACT });

  /* =========================================================
     3 · CARTAS DE MATES
     Modos: iguales (elige todas las cartas que dan el número) · operacion (número → qué carta)
            resultado (carta → qué número) · parejas (memoria: operación con su resultado)
     Ajustes: operaciones [+,-,x,:] y cifras 1, 2 o 3.
     ========================================================= */
  const OPS = { '+': (a, b) => a + b, '-': (a, b) => a - b, x: (a, b) => a * b, ':': (a, b) => a / b };
  const SIMB = { '+': '+', '-': '−', x: '×', ':': '÷' };
  function operacion(ops, cifras, objetivo) {
    const max = cifras === 1 ? 9 : cifras === 2 ? 99 : 999;
    for (let k = 0; k < 300; k++) {
      const op = pick(ops); let a, b;
      if (op === '+') { if (objetivo != null) { a = ri(0, objetivo); b = objetivo - a; } else { a = ri(1, max); b = ri(1, max); } }
      else if (op === '-') { if (objetivo != null) { b = ri(0, Math.min(max, max - objetivo)); a = objetivo + b; } else { a = ri(2, max); b = ri(1, a); } }
      else if (op === 'x') { const tope = cifras === 1 ? 9 : cifras === 2 ? 12 : 25; if (objetivo != null) { const ds = []; for (let i = 1; i <= tope; i++) if (objetivo % i === 0 && objetivo / i <= tope) ds.push(i); if (!ds.length) continue; a = pick(ds); b = objetivo / a; } else { a = ri(2, tope); b = ri(2, cifras === 1 ? 9 : tope); } }
      else { const tope = cifras === 1 ? 9 : 12; if (objetivo != null) { b = ri(1, tope); a = objetivo * b; if (a > tope * tope) continue; } else { b = ri(2, tope); a = b * ri(1, tope); } }
      if (a > max * (op === ':' ? 12 : 1) || a < 0 || b < 0) continue;
      return { a, b, op, r: OPS[op](a, b), txt: `${a} ${SIMB[op]} ${b}` };
    }
    return { a: 1, b: 1, op: '+', r: 2, txt: '1 + 1' };
  }
  function crearCartas(d) {
    const modo = ['iguales', 'operacion', 'resultado', 'parejas'].includes(d.modo) ? d.modo : 'iguales';
    const ops = arr(d.operaciones).map(o => ({ suma: '+', resta: '-', multiplicacion: 'x', division: ':', '×': 'x', '÷': ':', '*': 'x', '/': ':' }[o] || o)).filter(o => OPS[o]);
    const opsOk = ops.length ? ops : ['+', '-'], cifras = Math.min(3, Math.max(1, num(d.cifras, 1))), n = Math.min(10, Math.max(1, num(d.cantidad, 4))), out = [];
    for (let i = 0; i < n; i++) {
      if (modo === 'parejas') {
        const pares = []; const vistos = new Set();
        while (pares.length < 4) { const o = operacion(opsOk, cifras); if (vistos.has(o.r)) continue; vistos.add(o.r); pares.push(o); }
        const cartas = shuf(pares.flatMap((o, k) => [{ k, t: o.txt, op: 1 }, { k, t: String(o.r), op: 0 }]));
        out.push({ s: { modo, cartas, sol: pares.map(o => `${o.txt} = ${o.r}`).join(' · ') }, e: { abiertas: [], hechas: [] } });
        continue;
      }
      const base = operacion(opsOk, cifras), obj = base.r;
      if (modo === 'iguales') {
        const buenas = [base]; let g = 0; while (buenas.length < (cifras === 1 ? 3 : 2) && g++ < 60) { const o = operacion(opsOk, cifras, obj); if (!buenas.some(x => x.txt === o.txt)) buenas.push(o); }
        const malas = []; g = 0; while (malas.length < 6 - buenas.length && g++ < 200) { const o = operacion(opsOk, cifras); if (o.r !== obj && !malas.some(x => x.txt === o.txt)) malas.push(o); }
        const cartas = shuf(buenas.map(o => ({ t: o.txt, ok: 1 })).concat(malas.map(o => ({ t: o.txt, ok: 0 }))));
        out.push({ s: { modo, obj, cartas, sol: buenas.map(o => o.txt).join(', ') }, e: { marcadas: [] } });
      } else if (modo === 'operacion') {
        const malas = []; let g = 0; while (malas.length < 3 && g++ < 200) { const o = operacion(opsOk, cifras); if (o.r !== obj && !malas.some(x => x.txt === o.txt)) malas.push(o); }
        const cartas = shuf([{ t: base.txt, ok: 1 }].concat(malas.map(o => ({ t: o.txt, ok: 0 }))));
        out.push({ s: { modo, obj, cartas, sol: base.txt }, e: {} });
      } else {
        const ns = new Set([obj]); let g = 0; while (ns.size < 4 && g++ < 100) ns.add(Math.max(0, obj + pick([-10, -2, -1, 1, 2, 10, 5, -5]) * (cifras === 3 ? 10 : 1)));
        const cartas = shuf([...ns].map(v => ({ t: String(v), ok: v === obj ? 1 : 0 })));
        out.push({ s: { modo, op: base.txt, cartas, sol: String(obj) }, e: {} });
      }
    }
    return out;
  }
  const carta = (x, i, idx, accion, cls, dorso) => `<button type="button" class="cm-carta ${cls || ''}" data-pn="${accion}" data-i="${idx}" data-v="${i}" style="--r:${(i % 2 ? 1 : -1) * (1 + i % 3)}deg">
      <span class="cm-cara">${dorso ? '<span class="cm-dorso"></span>' : `<span class="cm-esq">${esc(x.t)}</span><b>${esc(x.t)}</b><span class="cm-esq abajo">${esc(x.t)}</span>`}</span></button>`;
  function rCartas(s, e, idx) {
    if (s.modo === 'iguales') return cabX('mates', 'Cartas de mates', `Elige todas las cartas que dan ${s.obj}`) + `<div class="cm-objetivo"><span>${s.obj}</span></div>
      <div class="cm-mesa">${s.cartas.map((x, i) => carta(x, i, idx, 'cm_marca', e.marcadas.includes(i) ? 'sel' : '')).join('')}</div><div class="pn-row">${btn('cm_chk', idx, 'Comprobar', 'primary')}</div>` + msg(e);
    if (s.modo === 'operacion') return cabX('mates', 'Cartas de mates', `¿Qué carta da ${s.obj}?`) + `<div class="cm-objetivo"><span>${s.obj}</span></div><div class="cm-mesa">${s.cartas.map((x, i) => carta(x, i, idx, 'cm_una')).join('')}</div>` + msg(e);
    if (s.modo === 'resultado') return cabX('mates', 'Cartas de mates', `¿Cuánto es ${s.op}?`) + `<div class="cm-objetivo op"><span>${esc(s.op)}</span></div><div class="cm-mesa">${s.cartas.map((x, i) => carta(x, i, idx, 'cm_una')).join('')}</div>` + msg(e);
    return cabX('mates', 'Parejas de cartas', 'Da la vuelta a dos cartas: una operación y su resultado') +
      `<div class="cm-mesa cm-memoria">${s.cartas.map((x, i) => carta(x, i, idx, 'cm_gira', (e.hechas.includes(i) ? 'hecha ' : '') + (x.op ? 'opc' : 'num'), !e.abiertas.includes(i) && !e.hechas.includes(i))).join('')}</div>` + msg(e);
  }
  const CM_ACT = {
    cm_marca(idx, v) { const e = st(idx); if (!e || e.respondida) return; const i = Number(v); e.marcadas = e.marcadas.includes(i) ? e.marcadas.filter(x => x !== i) : e.marcadas.concat(i); if (window.pjSonido) pjSonido.clic(); e.msg = null; ref(); },
    cm_chk(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const buenas = s.cartas.map((x, i) => (x.ok ? i : -1)).filter(i => i >= 0);
      const ok = buenas.length === e.marcadas.length && buenas.every(i => e.marcadas.includes(i));
      if (ok) return resolver(idx, e.malas.length < 2, s.sol);
      e.malas.push(1); const faltan = buenas.filter(i => !e.marcadas.includes(i)).length, sobran = e.marcadas.filter(i => !buenas.includes(i)).length;
      e.msg = { txt: sobran ? `Hay ${sobran} carta${sobran > 1 ? 's' : ''} que no da${sobran > 1 ? 'n' : ''} ${s.obj}.` : `Te falta${faltan > 1 ? 'n' : ''} ${faltan} carta${faltan > 1 ? 's' : ''}.`, ok: false };
      if (e.malas.length >= 3) return resolver(idx, false, s.sol); ref();
    },
    cm_una(idx, v) { const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return; resolver(idx, !!s.cartas[Number(v)].ok, s.sol); },
    cm_gira(idx, v) {
      const s = cur(idx), e = st(idx), i = Number(v); if (!s || !e || e.respondida || e.hechas.includes(i) || e.abiertas.includes(i) || e.abiertas.length >= 2) return;
      e.abiertas.push(i); if (window.pjSonido) pjSonido.hoja(); ref();
      if (e.abiertas.length === 2) {
        const [a, b] = e.abiertas.map(j => s.cartas[j]);
        setTimeout(() => {
          if (a.k === b.k && a.op !== b.op) { e.hechas.push(...e.abiertas); if (window.pjSonido) pjSonido.pop(); } else { e.malas.push(1); }
          e.abiertas = [];
          if (e.hechas.length === s.cartas.length) return resolver(idx, e.malas.length < 6, s.sol);
          ref();
        }, 800);
      }
    }
  };
  C.reg('cartas_mates', { crear: crearCartas, render: rCartas, texto: s => 'Cartas de mates', act: CM_ACT });

  /* =========================================================
     4 · COLORIMETRÍA: viste al personaje con colores que combinen
     Escenarios: tienda · pasarela · carnaval · playa · nieve
     Modos: complementario · analogo · calidos · frios · tiempo (calor o frío según el día)
     Rueda de 12 colores (RYB): 0 rojo, 1 rojo-naranja, 2 naranja, 3 amarillo-naranja, 4 amarillo, 5 amarillo-verde,
     6 verde, 7 azul-verde, 8 azul, 9 azul-violeta, 10 violeta, 11 rojo-violeta
     ========================================================= */
  const RUEDA = ['#E53935', '#F4511E', '#FB8C00', '#FFB300', '#FDD835', '#9CCC65', '#43A047', '#00897B', '#1E88E5', '#3949AB', '#8E24AA', '#D81B60'];
  const NOMBRE_COLOR = ['rojo', 'rojo anaranjado', 'naranja', 'amarillo anaranjado', 'amarillo', 'verde amarillento', 'verde', 'verde azulado', 'azul', 'azul violeta', 'violeta', 'rojo violeta'];
  const CALIDOS = [11, 0, 1, 2, 3, 4], FRIOS = [5, 6, 7, 8, 9, 10];
  const ESCENAS = { tienda: 'Tienda de ropa', pasarela: 'Pasarela de moda', carnaval: 'Carnaval', playa: 'Día de playa', nieve: 'Día de nieve' };
  const dist = (a, b) => { const d = Math.abs(a - b) % 12; return Math.min(d, 12 - d); };
  function crearColor(d) {
    const modo = ['complementario', 'analogo', 'calidos', 'frios', 'tiempo'].includes(d.modo) ? d.modo : 'complementario';
    const escena = ESCENAS[d.escenario] ? d.escenario : pick(Object.keys(ESCENAS)), n = Math.min(8, Math.max(1, num(d.cantidad, 4))), out = [];
    for (let i = 0; i < n; i++) {
      const avatar = window.PJAvatar ? PJAvatar.aleatorio() : 'p1h0c0r0x0';
      if (modo === 'complementario' || modo === 'analogo') {
        const base = ri(0, 11);
        out.push({ s: { modo, escena, avatar, base, pide: 'camiseta', fijo: 'pantalon', sol: modo === 'complementario' ? NOMBRE_COLOR[(base + 6) % 12] : `${NOMBRE_COLOR[(base + 1) % 12]} o ${NOMBRE_COLOR[(base + 11) % 12]}` }, e: { ropa: { pantalon: base } } });
      } else if (modo === 'tiempo') {
        const calor = i % 2 === 0;
        out.push({ s: { modo, escena: calor ? 'playa' : 'nieve', avatar, calor, sol: calor ? 'colores cálidos' : 'colores fríos' }, e: { ropa: {}, parte: 'camiseta' } });
      } else out.push({ s: { modo, escena, avatar, sol: modo === 'calidos' ? 'colores cálidos' : 'colores fríos' }, e: { ropa: {}, parte: 'camiseta' } });
    }
    return out;
  }
  const PIELES = ['#F6D3B3', '#E8B48C', '#C98E62', '#8D5A3B'], PELOS = ['#3B2416', '#6E3B1E', '#E0A84A', '#1D1744', '#B5452B'];
  const osc = (hex, f) => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(k => Math.round(((n >> k) & 255) * f).toString(16).padStart(2, '0')).join(''); };
  // Personaje de cuerpo entero, plano, con prendas separadas que se pueden tocar
  function personaje(s, e, idx) {
    const sem = String(s.avatar || 'p0').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const piel = PIELES[sem % 4], pelo = PELOS[sem % 5], chica = sem % 2 === 0;
    const vacio = '#FFFFFF', c = p => (e.ropa[p] != null ? RUEDA[e.ropa[p]] : vacio), b = p => (e.ropa[p] != null ? osc(RUEDA[e.ropa[p]], .72) : '#B9B0D6');
    const sel = p => (e.parte === p ? ' sel' : ''), pz = (p, cont) => `<g class="cl-pieza${sel(p)}${e.ropa[p] == null ? ' vacia' : ''}" data-pn="cl_parte" data-i="${idx}" data-v="${p}">${cont}</g>`;
    return `<svg class="cl-figura" viewBox="0 0 160 300" role="img" aria-label="Personaje para vestir">
      <ellipse cx="80" cy="292" rx="52" ry="7" fill="rgba(29,23,68,.18)"/>
      <rect x="62" y="186" width="15" height="84" rx="7" fill="${piel}"/><rect x="83" y="186" width="15" height="84" rx="7" fill="${piel}"/>
      ${pz('pantalon', `<path d="M50 172h60l6 88q0 6-6 6H90l-10-70-10 70H50q-6 0-6-6z" fill="${c('pantalon')}" stroke="${b('pantalon')}" stroke-width="3" stroke-linejoin="round"/><path d="M80 176v18" stroke="${b('pantalon')}" stroke-width="2.5" stroke-linecap="round"/>`)}
      ${pz('zapatos', `<path d="M46 266h32v10q0 6-6 6H40q-6 0-6-5 0-11 12-11zM82 266h32q12 0 12 11 0 5-6 5H88q-6 0-6-6z" fill="${c('zapatos')}" stroke="${b('zapatos')}" stroke-width="3" stroke-linejoin="round"/><path d="M36 279h40M84 279h40" stroke="${b('zapatos')}" stroke-width="3"/>`)}
      <rect x="22" y="104" width="16" height="64" rx="8" fill="${piel}" transform="rotate(12 30 104)"/><rect x="122" y="104" width="16" height="64" rx="8" fill="${piel}" transform="rotate(-12 130 104)"/>
      ${pz('camiseta', `<path d="M56 92h48l26 14-8 30-14-6v48H52v-48l-14 6-8-30z" fill="${c('camiseta')}" stroke="${b('camiseta')}" stroke-width="3" stroke-linejoin="round"/><path d="M68 92q12 12 24 0" fill="none" stroke="${b('camiseta')}" stroke-width="3" stroke-linecap="round"/><rect x="88" y="128" width="12" height="12" rx="3" fill="none" stroke="${b('camiseta')}" stroke-width="2.5"/>`)}
      <rect x="72" y="78" width="16" height="16" rx="5" fill="${osc(piel, .9)}"/>
      ${chica ? `<path d="M50 50q0-30 30-30t30 30v26q0 6-6 6h-48q-6 0-6-6z" fill="${pelo}"/>` : ''}
      <circle cx="80" cy="52" r="28" fill="${piel}"/>
      <circle cx="52" cy="54" r="6" fill="${piel}"/><circle cx="108" cy="54" r="6" fill="${piel}"/>
      <circle cx="70" cy="54" r="3.6" fill="#1D1744"/><circle cx="90" cy="54" r="3.6" fill="#1D1744"/>
      <circle cx="64" cy="64" r="4.5" fill="#FF8FA3" opacity=".55"/><circle cx="96" cy="64" r="4.5" fill="#FF8FA3" opacity=".55"/>
      <path d="M72 66q8 7 16 0" fill="none" stroke="#1D1744" stroke-width="3" stroke-linecap="round"/>
      <path d="M52 48q2-26 28-26t28 26q-10-10-28-12-18 2-28 12z" fill="${pelo}"/>
      ${(e.ropa.gorro != null || e.parte === 'gorro') ? pz('gorro', `<path d="M48 40q0-30 32-30t32 30z" fill="${c('gorro')}" stroke="${b('gorro')}" stroke-width="3" stroke-linejoin="round"/><rect x="44" y="36" width="72" height="10" rx="5" fill="${c('gorro')}" stroke="${b('gorro')}" stroke-width="3"/><circle cx="80" cy="10" r="6" fill="${c('gorro')}" stroke="${b('gorro')}" stroke-width="3"/>`) : ''}
    </svg>`;
  }
  function rueda(idx, resalta, elegido) {
    const R = 66, r0 = 30, segs = RUEDA.map((col, k) => {
      const a0 = (k * 30 - 105) * Math.PI / 180, a1 = ((k + 1) * 30 - 105) * Math.PI / 180, p = (a, r) => `${(75 + r * Math.cos(a)).toFixed(1)} ${(75 + r * Math.sin(a)).toFixed(1)}`;
      return `<path class="cl-seg${resalta.includes(k) ? ' marca' : ''}${elegido === k ? ' elegido' : ''}" data-pn="cl_color" data-i="${idx}" data-v="${k}" role="button" aria-label="${esc(NOMBRE_COLOR[k])}" d="M${p(a0, r0)}L${p(a0, R)}A${R} ${R} 0 0 1 ${p(a1, R)}L${p(a1, r0)}A${r0} ${r0} 0 0 0 ${p(a0, r0)}Z" fill="${col}"/>`;
    }).join('');
    const centro = elegido != null ? RUEDA[elegido] : '#fff';
    return `<svg class="cl-rueda" viewBox="0 0 150 150" aria-label="Rueda de colores">${segs}<circle cx="75" cy="75" r="24" fill="${centro}" stroke="#E7E2F4" stroke-width="4"/></svg>`;
  }
  function rColor(s, e, idx) {
    const pregunta = s.modo === 'complementario' ? 'Pinta la camiseta del color complementario del pantalón'
      : s.modo === 'analogo' ? 'Pinta la camiseta de un color análogo al del pantalón'
      : s.modo === 'calidos' ? 'Viste al personaje solo con colores cálidos: camiseta, pantalón y zapatos'
      : s.modo === 'frios' ? 'Viste al personaje solo con colores fríos: camiseta, pantalón y zapatos'
      : s.calor ? 'Hace mucho calor. Vístelo con colores cálidos' : 'Hace mucho frío. Vístelo con colores fríos';
    const partes = s.modo === 'complementario' || s.modo === 'analogo' ? '' : `<div class="cl-partes">${['gorro', 'camiseta', 'pantalon', 'zapatos'].map(p => `<button type="button" class="cl-parte${e.parte === p ? ' sel' : ''}" data-pn="cl_parte" data-i="${idx}" data-v="${p}">${{ gorro: 'Gorro', camiseta: 'Camiseta', pantalon: 'Pantalón', zapatos: 'Zapatos' }[p]}</button>`).join('')}</div>`;
    const fijo = s.modo === 'complementario' || s.modo === 'analogo', marca = [];
    const parteAct = fijo ? 'camiseta' : e.parte, elegido = e.ropa[parteAct];
    const ayuda = fijo ? `<p class="cl-ayuda"><span style="background:${RUEDA[s.base]}"></span>Pantalón: ${esc(NOMBRE_COLOR[s.base])}</p>` : `<p class="cl-ayuda">Elige la prenda y toca un color</p>`;
    return cabX('pincel', ESCENAS[s.escena], pregunta) + `<div class="cl-escena cl-${esc(s.escena)}" data-i="${idx}"><div class="cl-decor" aria-hidden="true"></div>${personaje(s, e, idx)}<div class="cl-panel">${ayuda}${partes}${rueda(idx, marca, elegido)}<p class="cl-nombre">${elegido != null ? esc(NOMBRE_COLOR[elegido]) : '&nbsp;'}</p></div></div>
      <div class="pn-row">${btn('cl_chk', idx, 'Comprobar', 'primary')}</div>` + msg(e);
  }
  const CL_ACT = {
    cl_parte(idx, v) { const s = cur(idx), e = st(idx); if (!s || !e || e.respondida || s.modo === 'complementario' || s.modo === 'analogo') return; e.parte = v; ref(); },
    cl_color(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const parte = s.modo === 'complementario' || s.modo === 'analogo' ? 'camiseta' : e.parte || 'camiseta';
      e.ropa[parte] = Number(v); e.msg = null; if (window.pjSonido) pjSonido.pop();
      const orden = ['camiseta', 'pantalon', 'zapatos', 'gorro']; if (s.modo !== 'complementario' && s.modo !== 'analogo') { const sig = orden.find(p => e.ropa[p] == null); if (sig) e.parte = sig; }
      ref();
    },
    cl_chk(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      let ok, txt;
      if (s.modo === 'complementario' || s.modo === 'analogo') {
        const c = e.ropa.camiseta; if (c == null) { e.msg = { txt: 'Primero toca un color de la rueda.', ok: false }; return ref(); }
        ok = s.modo === 'complementario' ? dist(c, s.base) === 6 : dist(c, s.base) === 1;
        txt = s.modo === 'complementario' ? 'Ese no es su complementario. Piensa qué color contrasta más con el del pantalón.' : 'Ese no es análogo. Piensa en un color de la misma familia que el del pantalón.';
      } else {
        const lista = ['camiseta', 'pantalon', 'zapatos'].map(p => e.ropa[p]);
        if (lista.some(x => x == null)) { e.msg = { txt: 'Pinta camiseta, pantalón y zapatos.', ok: false }; return ref(); }
        const quiere = s.modo === 'calidos' || (s.modo === 'tiempo' && s.calor) ? CALIDOS : FRIOS;
        const todos = lista.concat(e.ropa.gorro != null ? [e.ropa.gorro] : []);
        ok = todos.every(x => quiere.includes(x)); txt = quiere === CALIDOS ? 'Hay alguna prenda con un color frío. Los cálidos son rojos, naranjas y amarillos.' : 'Hay alguna prenda con un color cálido. Los fríos son verdes, azules y violetas.';
      }
      if (ok) return resolver(idx, e.malas.length < 2, s.sol);
      e.malas.push(1); e.msg = { txt, ok: false }; if (e.malas.length >= 3) return resolver(idx, false, s.sol); ref();
    }
  };
  C.reg('colorimetria', { crear: crearColor, render: rColor, texto: () => 'Colorimetría', act: CL_ACT });

  /* =========================================================
     5 · LABORATORIO DE PINTURA
     Modos: mezclar (consigue el tono con gotas) · primarios (qué dos primarios forman este color)
            clasificar (¿primario o secundario?)
     ========================================================= */
  const BOTES = { rojo: [220, 40, 40], amarillo: [250, 210, 30], azul: [30, 90, 210], blanco: [255, 255, 255], negro: [25, 20, 35] };
  // Mezcla sustractiva aproximada (modelo de pigmentos RYB) a partir de gotas
  function mezcla(g) {
    const r = g.rojo || 0, y = g.amarillo || 0, b = g.azul || 0, w = g.blanco || 0, k = g.negro || 0, tot = r + y + b + w + k;
    if (!tot) return [245, 242, 250];
    const rr = r / tot, yy = y / tot, bb = b / tot;
    // Base RYB → RGB (interpolación trilineal de los vértices del cubo RYB)
    const V = { '000': [255, 255, 255], '100': [226, 40, 34], '010': [252, 214, 30], '001': [34, 96, 198], '110': [244, 132, 24], '011': [40, 160, 70], '101': [122, 48, 150], '111': [50, 40, 40] };
    const pig = rr + yy + bb, s = pig ? Math.max(rr, yy, bb) / pig : 0, R = pig ? rr / Math.max(rr, yy, bb) : 0, Y = pig ? yy / Math.max(rr, yy, bb) : 0, B = pig ? bb / Math.max(rr, yy, bb) : 0;
    const col = [0, 1, 2].map(c => {
      const f = (x, i) => x[i];
      let v = 0;
      for (const kx of [0, 1]) for (const ky of [0, 1]) for (const kz of [0, 1]) { const peso = (kx ? R : 1 - R) * (ky ? Y : 1 - Y) * (kz ? B : 1 - B); v += peso * f(V[`${kx}${ky}${kz}`], c); }
      return v;
    });
    void s;
    const pgr = pig, mix = col.map((v, c) => v * pgr + 255 * (w / tot) + 25 * (k / tot));
    return mix.map(v => Math.round(Math.max(0, Math.min(255, v))));
  }
  const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  const OBJETIVOS = [
    { n: 'naranja', g: { rojo: 1, amarillo: 1 } }, { n: 'verde', g: { amarillo: 1, azul: 1 } }, { n: 'morado', g: { rojo: 1, azul: 1 } },
    { n: 'rosa', g: { rojo: 1, blanco: 2 } }, { n: 'celeste', g: { azul: 1, blanco: 2 } }, { n: 'verde lima', g: { amarillo: 2, azul: 1 } },
    { n: 'marrón', g: { rojo: 1, amarillo: 1, azul: 1 } }, { n: 'gris', g: { blanco: 2, negro: 1 } }, { n: 'naranja rojizo', g: { rojo: 2, amarillo: 1 } }, { n: 'azul oscuro', g: { azul: 2, negro: 1 } }
  ];
  const SECUNDARIOS = [['naranja', 'rojo', 'amarillo'], ['verde', 'amarillo', 'azul'], ['morado', 'rojo', 'azul']];
  const distColor = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  function crearPintura(d) {
    const modo = ['mezclar', 'primarios', 'clasificar'].includes(d.modo) ? d.modo : 'mezclar', lv = Math.min(3, Math.max(1, num(d.nivel, 1)));
    const n = Math.min(8, Math.max(1, num(d.cantidad, 4))), out = [];
    const pool = lv === 1 ? OBJETIVOS.slice(0, 3) : lv === 2 ? OBJETIVOS.slice(0, 6) : OBJETIVOS;
    for (let i = 0; i < n; i++) {
      if (modo === 'mezclar') { const o = pool[i % pool.length]; out.push({ s: { modo, nombre: o.n, objetivo: mezcla(o.g), receta: o.g, botes: lv === 1 ? ['rojo', 'amarillo', 'azul'] : Object.keys(BOTES), sol: Object.entries(o.g).map(([k, v]) => `${v} ${k}`).join(' + ') }, e: { gotas: {} } }); }
      else if (modo === 'primarios') { const sc = SECUNDARIOS[i % 3]; out.push({ s: { modo, nombre: sc[0], color: mezcla({ [sc[1]]: 1, [sc[2]]: 1 }), par: [sc[1], sc[2]], sol: `${sc[1]} + ${sc[2]}` }, e: { elegidos: [] } }); }
      else { const todos = shuf([['rojo', 1], ['amarillo', 1], ['azul', 1], ['naranja', 0], ['verde', 0], ['morado', 0]]).slice(0, 1)[0]; const c = todos[1] ? BOTES[todos[0]] : mezcla({ [SECUNDARIOS.find(x => x[0] === todos[0])[1]]: 1, [SECUNDARIOS.find(x => x[0] === todos[0])[2]]: 1 }); out.push({ s: { modo, nombre: todos[0], color: c, prim: !!todos[1], sol: todos[1] ? 'Primario' : 'Secundario' }, e: {} }); }
    }
    return out;
  }
  const bote = (k, idx, accion, cls) => `<button type="button" class="pt-bote ${cls || ''}" data-pn="${accion}" data-i="${idx}" data-v="${k}" aria-label="${esc(k)}"><svg viewBox="0 0 60 70" aria-hidden="true"><rect x="10" y="18" width="40" height="46" rx="8" fill="#fff" stroke="#C9C2E0" stroke-width="3"/><path d="M10 34h40v22a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z" fill="${rgb(BOTES[k] || [200, 200, 200])}"/><rect x="16" y="10" width="28" height="10" rx="3" fill="#8A5530"/></svg><b>${esc(k)}</b></button>`;
  function rPintura(s, e, idx) {
    if (s.modo === 'mezclar') {
      const actual = mezcla(e.gotas), total = Object.values(e.gotas).reduce((a, b) => a + b, 0);
      return cabX('pincel', 'Laboratorio de pintura', `Mezcla pintura hasta conseguir el color ${s.nombre}`) +
        `<div class="pt-comparar"><div><span class="pt-mancha" style="background:${rgb(s.objetivo)}"></span><small>Objetivo</small></div><div><span class="pt-mancha pt-paleta" style="background:${rgb(actual)}">${total ? '' : '?'}</span><small>Tu mezcla · ${total} gota${total === 1 ? '' : 's'}</small></div></div>
        <div class="pt-botes">${s.botes.map(k => bote(k, idx, 'pt_gota', '') + (e.gotas[k] ? `<span class="pt-n">${e.gotas[k]}</span>` : '')).join('')}</div>
        <div class="pn-row">${btn('pt_vacia', idx, 'Vaciar', 'ghost')}${btn('pt_chk', idx, 'Comprobar', 'primary')}</div>` + msg(e);
    }
    if (s.modo === 'primarios') return cabX('pincel', 'Colores primarios', `¿Qué dos colores primarios forman el ${s.nombre}?`) +
      `<div class="pt-comparar"><div><span class="pt-mancha" style="background:${rgb(s.color)}"></span><small>${esc(s.nombre)}</small></div></div>
       <div class="pt-botes">${['rojo', 'amarillo', 'azul'].map(k => bote(k, idx, 'pt_elige', e.elegidos.includes(k) ? 'sel' : '')).join('')}</div>` + msg(e);
    return cabX('pincel', 'Primarios y secundarios', '¿Este color es primario o secundario?') +
      `<div class="pt-comparar"><div><span class="pt-mancha" style="background:${rgb(s.color)}"></span><small>${esc(s.nombre)}</small></div></div>
       <div class="mu-elige">${btn('pt_resp', idx, 'Primario', 'mu-op').replace('data-i', 'data-v="Primario" data-i')}${btn('pt_resp', idx, 'Secundario', 'mu-op').replace('data-i', 'data-v="Secundario" data-i')}</div>` + msg(e);
  }
  const PT_ACT = {
    pt_gota(idx, v) { const e = st(idx); if (!e || e.respondida) return; e.gotas[v] = Math.min(9, (e.gotas[v] || 0) + 1); e.msg = null; if (window.pjSonido) pjSonido.pop(); ref(); },
    pt_vacia(idx) { const e = st(idx); if (!e || e.respondida) return; e.gotas = {}; e.msg = null; ref(); },
    pt_chk(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const d = distColor(mezcla(e.gotas), s.objetivo);
      if (d < 38) return resolver(idx, e.malas.length < 3, s.sol);
      e.malas.push(1);
      const a = mezcla(e.gotas), o = s.objetivo, luz = (a[0] + a[1] + a[2]) - (o[0] + o[1] + o[2]);
      e.msg = { txt: d < 80 ? '¡Muy cerca! ' + (luz > 60 ? 'Está demasiado claro.' : luz < -60 ? 'Está demasiado oscuro.' : 'Prueba a añadir una gota más de otro color.') : 'Todavía está lejos. Vacía el bote y piensa qué colores forman ese tono.', ok: false };
      if (e.malas.length >= 5) return resolver(idx, false, s.sol); ref();
    },
    pt_elige(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      e.elegidos = e.elegidos.includes(v) ? e.elegidos.filter(x => x !== v) : e.elegidos.concat(v).slice(-2); ref();
      if (e.elegidos.length === 2) setTimeout(() => resolver(idx, s.par.every(x => e.elegidos.includes(x)), s.sol), 350);
    },
    pt_resp(idx, v) { const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return; resolver(idx, String(v) === s.sol, s.sol); }
  };
  C.reg('pintura', { crear: crearPintura, render: rPintura, texto: () => 'Laboratorio de pintura', act: PT_ACT });

  /* =========================================================
     6 · CALENDARIO
     Modos: dentro (¿qué día será dentro de N días? / ¿qué día fue hace N días?) · senala (señala una fecha)
            semana (¿qué día de la semana es?) · formato (fecha corta ↔ fecha larga)
     ========================================================= */
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], INI = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const diaSemana = (a, m, d) => (new Date(a, m, d).getDay() + 6) % 7;
  const diasMes = (a, m) => new Date(a, m + 1, 0).getDate();
  const larga = (a, m, d, conDia) => `${conDia ? DIAS[diaSemana(a, m, d)] + ', ' : ''}${d} de ${MESES[m]}${conDia ? ' de ' + a : ''}`;
  const corta = (a, m, d) => `${String(d).padStart(2, '0')}/${String(m + 1).padStart(2, '0')}/${a}`;
  function crearCal(d) {
    const modo = ['dentro', 'senala', 'semana', 'formato'].includes(d.modo) ? d.modo : 'dentro', lv = Math.min(3, Math.max(1, num(d.nivel, 1)));
    const n = Math.min(10, Math.max(1, num(d.cantidad, 5))), anio = new Date().getFullYear(), out = [];
    for (let i = 0; i < n; i++) {
      const m = ri(0, 11), dm = diasMes(anio, m);
      if (modo === 'dentro') {
        const salto = lv === 1 ? ri(1, 3) : lv === 2 ? ri(2, 7) : pick([7, 10, 14, ri(3, 12)]), atras = lv > 1 && Math.random() < .35;
        const hoy = atras ? ri(salto + 1, dm) : ri(1, dm - salto), obj = atras ? hoy - salto : hoy + salto;
        out.push({ s: { modo, anio, m, hoy, salto, atras, obj, sol: larga(anio, m, obj, true) }, e: {} });
      } else if (modo === 'senala') {
        const obj = ri(1, dm), forma = lv === 1 ? 'num' : lv === 2 ? 'larga' : 'corta';
        out.push({ s: { modo, anio, m, obj, forma, sol: larga(anio, m, obj, true) }, e: {} });
      } else if (modo === 'semana') {
        const obj = ri(1, dm); out.push({ s: { modo, anio, m, obj, sol: DIAS[diaSemana(anio, m, obj)] }, e: {} });
      } else {
        const obj = ri(1, dm), inversa = lv > 1 && i % 2 === 1, buena = inversa ? corta(anio, m, obj) : larga(anio, m, obj, lv === 3);
        const malas = new Set();
        const variar = () => { const mm = Math.random() < .5 ? (m + pick([1, 11, 2])) % 12 : m, dd = mm === m ? Math.min(diasMes(anio, mm), Math.max(1, obj + pick([-1, 1, 10, -10, 2]))) : Math.min(obj, diasMes(anio, mm)); return inversa ? corta(anio, mm, dd) : larga(anio, mm, dd, lv === 3); };
        // Error típico: confundir día y mes en la fecha corta
        if (obj <= 12 && obj !== m + 1) { const mm = obj - 1, dd = m + 1; if (dd <= diasMes(anio, mm)) malas.add(inversa ? corta(anio, mm, dd) : larga(anio, mm, dd, lv === 3)); }
        let g = 0; while (malas.size < 3 && g++ < 50) { const x = variar(); if (x !== buena) malas.add(x); }
        out.push({ s: { modo, anio, m, obj, inversa, pregunta: inversa ? larga(anio, m, obj, false) : corta(anio, m, obj), ops: shuf([buena, ...[...malas].slice(0, 3)]), sol: buena }, e: {} });
      }
    }
    return out;
  }
  function hojaCal(s, e, idx, clicable) {
    const prim = diaSemana(s.anio, s.m, 1), dm = diasMes(s.anio, s.m), celdas = [];
    for (let k = 0; k < prim; k++) celdas.push('<span class="cal-vacio"></span>');
    for (let d = 1; d <= dm; d++) {
      const cls = ['cal-dia'], fin = diaSemana(s.anio, s.m, d) >= 5;
      if (fin) cls.push('finde'); if (s.modo === 'dentro' && d === s.hoy) cls.push('hoy'); if (s.modo === 'semana' && d === s.obj) cls.push('marca');
      if (e.toque === d) cls.push(e.respondida ? (d === s.obj ? 'bien' : 'mal') : 'sel'); if (e.respondida && d === s.obj && e.toque !== d) cls.push('bien');
      celdas.push(clicable ? `<button type="button" class="${cls.join(' ')}" data-pn="cal_dia" data-i="${idx}" data-v="${d}" aria-label="${d} de ${MESES[s.m]}">${d}</button>` : `<span class="${cls.join(' ')}">${d}</span>`);
    }
    return `<div class="cal-hoja"><div class="cal-mes"><span class="cal-anillas" aria-hidden="true"><i></i><i></i></span><b>${esc(MESES[s.m])}</b> ${s.anio}</div>
      <div class="cal-sem">${INI.map((x, k) => `<span class="${k >= 5 ? 'finde' : ''}">${x}</span>`).join('')}</div><div class="cal-rejilla">${celdas.join('')}</div></div>`;
  }
  function rCal(s, e, idx) {
    if (s.modo === 'dentro') {
      const hoyTxt = larga(s.anio, s.m, s.hoy, true);
      return cabX('calendario', 'El calendario', s.atras ? `¿Qué día fue hace ${s.salto} día${s.salto > 1 ? 's' : ''}?` : `¿Qué día será dentro de ${s.salto} día${s.salto > 1 ? 's' : ''}?`) +
        `<p class="cal-hoy-txt"><span class="cal-chip">Hoy</span> ${esc(hoyTxt)}</p>` + hojaCal(s, e, idx, true) + msg(e);
    }
    if (s.modo === 'senala') {
      const f = s.forma === 'num' ? `el día ${s.obj}` : s.forma === 'larga' ? larga(s.anio, s.m, s.obj, true) : corta(s.anio, s.m, s.obj);
      return cabX('calendario', 'El calendario', `Señala en el calendario: ${f}`) + hojaCal(s, e, idx, true) + msg(e);
    }
    if (s.modo === 'semana') return cabX('calendario', 'El calendario', `¿Qué día de la semana es el ${s.obj} de ${MESES[s.m]}?`) + hojaCal(s, e, idx, false) +
      `<div class="cal-dias">${DIAS.map(d => `<button type="button" class="cal-op" data-pn="cal_resp" data-i="${idx}" data-v="${esc(d)}">${esc(d)}</button>`).join('')}</div>` + msg(e);
    return cabX('calendario', 'Fechas', s.inversa ? '¿Cómo se escribe esta fecha en corto?' : '¿Qué fecha es esta?') + `<div class="cal-tarjeta"><span>${esc(s.pregunta)}</span></div>
      <div class="cal-dias col">${s.ops.map(o => `<button type="button" class="cal-op" data-pn="cal_resp" data-i="${idx}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>` + msg(e);
  }
  const CAL_ACT = {
    cal_dia(idx, v) { const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return; e.toque = Number(v); if (window.pjSonido) pjSonido.clic(); resolver(idx, e.toque === s.obj, s.sol); },
    cal_resp(idx, v) { const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return; resolver(idx, String(v) === s.sol, s.sol); }
  };
  C.reg('calendario', { crear: crearCal, render: rCal, texto: () => 'El calendario', act: CAL_ACT });

  window.PJCreativas = { mezcla, RUEDA, NOMBRE_COLOR, tono, golpe };
})();
