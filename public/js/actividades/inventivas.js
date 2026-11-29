/* Placeta Junior · Actividades inventivas (nuevas)
   maquina_reglas (descubre la regla oculta de una máquina de números)
   ciclo_agua (etapas del ciclo del agua) · planetas (el sistema solar) · dictado (escucha y completa)
   mensaje_secreto (descifra un mensaje girando una rueda de cifrado)
   Mismo contrato que el resto: crear → render → acciones (js/actividades/core.js).
   Cada fallo intermedio suma un punto rojo; resolver() da el verde o el rojo final. */
(function () {
  'use strict';
  const C = window.PJPNCore; if (!C) return;
  const { esc, num, ri, pick, shuf, st, cur, ref, resolver, msg } = C.h;
  const ico = (n) => (window.PJIco ? PJIco.svg(n) : '');
  const cab = (icono, titulo, pregunta) => `<div class="kp-qcard pn-cab"><div class="kp-qt">${ico(icono)} ${esc(titulo)}</div><h3 class="kp-q">${esc(pregunta)}</h3></div>`;
  const rojo = () => { try { kpScore.rojos++; if (typeof kpPintarPuntos === 'function') kpPintarPuntos(); } catch (e) { /* ok */ } if (window.pjSonido) pjSonido.error(); };
  const nivelDe = (d) => Math.min(3, Math.max(1, num(d.nivel, 1)));
  const cantidadDe = (d, def) => Math.min(8, Math.max(1, num(d.cantidad, def)));

  /* =========================================================
     1 · LA MÁQUINA DE REGLAS
     La máquina esconde una regla (+3, ×2, ×2+1…). Se meten números, se mira lo que sale
     y, cuando se cree haberla descubierto, se predice el resultado de un número nuevo.
     ========================================================= */
  const textoRegla = (r) => (r.m !== 1 ? '× ' + r.m : '') + (r.b ? (r.m !== 1 ? ' ' : '') + (r.b > 0 ? '+ ' + r.b : '− ' + Math.abs(r.b)) : '');
  function crearMaquina(d) {
    const lv = nivelDe(d), out = [];
    for (let i = 0; i < cantidadDe(d, 4); i++) {
      let r;
      if (lv === 1) r = { m: 1, b: ri(2, 9) };
      else if (lv === 2) r = pick([{ m: ri(2, 5), b: 0 }, { m: 1, b: -ri(1, 5) }, { m: 1, b: ri(5, 15) }]);
      else r = { m: ri(2, 4), b: pick([1, 2, 3, -1]) };
      const x = ri(11, 20) + (r.b < 0 ? -r.b : 0), sol = r.m * x + r.b, malas = new Set();
      [sol + r.m, sol - r.b || sol + 2, x + r.m + r.b, sol + 10, sol - 1].forEach((v) => { if (v !== sol && v >= 0 && malas.size < 3) malas.add(v); });
      while (malas.size < 3) malas.add(sol + ri(2, 9));
      out.push({ s: { r, x, sol: String(sol), ops: shuf([sol, ...malas]) }, e: { log: [], malas: [], ultimo: null } });
    }
    return out;
  }
  function maquinaSVG(entra, sale, anima) {
    return `<svg class="mr-maquina${anima ? ' anima' : ''}" viewBox="0 0 320 170" role="img" aria-label="Máquina de reglas">
      <rect x="92" y="34" width="136" height="104" rx="18" fill="#5B14C8"/><rect x="108" y="50" width="104" height="44" rx="10" fill="#2A0A6E"/>
      <text x="160" y="80" text-anchor="middle" class="mr-ojo">?</text>
      <g class="mr-engr"><circle cx="134" cy="116" r="11" fill="#FFD21F"/><circle cx="134" cy="116" r="4" fill="#5B14C8"/></g>
      <g class="mr-engr inv"><circle cx="186" cy="116" r="11" fill="#2EC4B6"/><circle cx="186" cy="116" r="4" fill="#5B14C8"/></g>
      <path d="M20 70h72M228 70h72" stroke="#C9C2E0" stroke-width="10" stroke-linecap="round"/>
      <rect x="6" y="46" width="56" height="48" rx="14" fill="#fff" stroke="#E7E2F4" stroke-width="3"/><text x="34" y="78" text-anchor="middle" class="mr-num">${entra == null ? '' : esc(entra)}</text>
      <rect x="258" y="46" width="56" height="48" rx="14" fill="#FFD21F"/><text x="286" y="78" text-anchor="middle" class="mr-num">${sale == null ? '' : esc(sale)}</text>
      <path d="M118 34v-12h84v12" fill="none" stroke="#5B14C8" stroke-width="6" stroke-linejoin="round"/></svg>`;
  }
  function rMaquina(s, e, idx) {
    const u = e.ultimo, puede = e.log.length >= 2;
    const tabla = e.log.length ? `<table class="mr-tabla"><thead><tr><th>Entra</th><th>Sale</th></tr></thead><tbody>${e.log.map((f) => `<tr><td>${f[0]}</td><td>${f[1]}</td></tr>`).join('')}</tbody></table>` : '<p class="mr-vacia">Mete un número para ver qué hace la máquina.</p>';
    const base = s.r.b < 0 ? -s.r.b : 0;   // con reglas de restar, sin resultados negativos
    const teclas = Array.from({ length: 10 }, (_, k) => k + 1 + base).map((n) => `<button type="button" class="mr-tecla${e.log.some((f) => f[0] === n) ? ' usado' : ''}" data-pn="mr_mete" data-i="${idx}" data-v="${n}" ${e.respondida ? 'disabled' : ''}>${n}</button>`).join('');
    const pregunta = puede ? `<div class="mr-pregunta"><p>Si entra <b>${s.x}</b>, ¿qué sale?</p><div class="mr-ops">${s.ops.map((o) => {
      const c = e.respondida ? (String(o) === s.sol ? ' ok' : '') : e.malas.includes(o) ? ' bad' : '';
      return `<button type="button" class="mr-op${c}" data-pn="mr_resp" data-i="${idx}" data-v="${o}" ${e.respondida || e.malas.includes(o) ? 'disabled' : ''}>${o}</button>`;
    }).join('')}</div></div>` : '<p class="mr-pista">Prueba al menos dos números antes de adivinar.</p>';
    const regla = e.respondida ? `<p class="mr-regla">La regla era <b>${esc(textoRegla(s.r))}</b></p>` : '';
    return cab('ajustes', 'La máquina de reglas', 'Descubre qué hace la máquina con los números') +
      `<div class="mr-zona">${maquinaSVG(u ? u[0] : null, u ? u[1] : null, !!u)}<div class="mr-lado">${tabla}</div></div>
       <div class="mr-teclas" role="group" aria-label="Números para meter en la máquina">${teclas}</div>${pregunta}${regla}` + msg(e);
  }
  const MR_ACT = {
    mr_mete(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const n = Number(v); if (e.log.some((f) => f[0] === n)) { e.ultimo = e.log.find((f) => f[0] === n); ref(); return; }
      e.ultimo = [n, s.r.m * n + s.r.b]; e.log.push(e.ultimo); e.log.sort((a, b) => a[0] - b[0]); e.msg = null;
      if (window.pjSonido) pjSonido.pop(); ref();
    },
    mr_resp(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      if (String(v) === s.sol) return resolver(idx, true, s.sol);
      e.malas.push(Number(v)); rojo();
      if (e.malas.length >= 2) return resolver(idx, false, s.sol);
      e.msg = { txt: 'Esa no es. Mira la tabla: ¿cuánto cambia la salida cuando la entrada sube 1?', ok: false }; ref();
    }
  };
  C.reg('maquina_reglas', { crear: crearMaquina, render: rMaquina, texto: () => 'La máquina de reglas', act: MR_ACT });

  /* =========================================================
     2 · EL CICLO DEL AGUA
     Escena con sol, mar, montaña y nube. Modos: «etapa» (¿qué etapa señala la flecha?)
     y «ordenar» (toca las etapas en orden; la gota recorre el dibujo).
     ========================================================= */
  const ETAPAS = [
    ['Evaporación', 'El sol calienta el agua del mar y sube en forma de vapor.'],
    ['Condensación', 'El vapor se enfría arriba y forma las nubes.'],
    ['Precipitación', 'Las gotas de la nube caen como lluvia o nieve.'],
    ['Acumulación', 'El agua baja por ríos y vuelve al mar y a los lagos.']
  ];
  // Puntos de la gota en la escena para cada etapa (en orden)
  const GOTA = [[120, 150], [210, 52], [330, 92], [262, 172]];
  function escenaAgua(marca, recorrido) {
    const flecha = (k) => ['<path d="M108 168 C100 130 110 100 118 80" />', '<path d="M140 50 C170 36 190 36 214 44" />', '<path d="M330 92 L322 128 M346 92 L338 128 M314 92 L306 128" />', '<path d="M360 150 C330 170 300 176 250 180" />'][k];
    return `<svg class="ag-escena" viewBox="0 0 440 220" role="img" aria-label="El ciclo del agua">
      <rect width="440" height="220" rx="22" fill="#BFE3FF"/>
      <circle cx="58" cy="46" r="26" fill="#FFD21F"/><g stroke="#FFD21F" stroke-width="5" stroke-linecap="round"><path d="M58 8v-6M96 46h6M85 19l5-5M85 73l5 5M31 19l-5-5"/></g>
      <path d="M0 178q40-14 80 0t80 0 80 0V220H0z" fill="#2E8BFF"/><path d="M0 190q40-12 80 0t80 0 80 0" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>
      <path d="M230 220 330 70 440 220z" fill="#6FA968"/><path d="M330 70 352 102 338 98 326 108 312 98z" fill="#fff"/>
      <path d="M268 220q30-30 40-70" fill="none" stroke="#2E8BFF" stroke-width="7" stroke-linecap="round"/>
      <g fill="#fff"><circle cx="300" cy="62" r="20"/><circle cx="326" cy="52" r="26"/><circle cx="354" cy="64" r="18"/><rect x="282" y="62" width="90" height="20" rx="10"/></g>
      <g class="ag-flechas" fill="none" stroke-width="4" stroke-linecap="round">${[0, 1, 2, 3].map((k) => `<g stroke="${k === marca ? '#FF4B4B' : 'rgba(29,23,68,.18)'}" ${k === marca ? 'class="ag-on"' : ''}>${flecha(k)}</g>`).join('')}</g>
      ${recorrido >= 0 ? `<path class="ag-gota" transform="translate(${GOTA[recorrido][0]} ${GOTA[recorrido][1]})" d="M0-14C6-6 10-1 10 4a10 10 0 0 1-20 0c0-5 4-10 10-18z" fill="#2E8BFF" stroke="#fff" stroke-width="2.5"/>` : ''}
    </svg>`;
  }
  function crearAgua(d) {
    const lv = nivelDe(d), out = [];
    for (let i = 0; i < cantidadDe(d, 4); i++) {
      const modo = d.modo === 'etapa' || d.modo === 'ordenar' ? d.modo : (lv === 1 ? 'etapa' : lv === 2 ? (i % 2 ? 'ordenar' : 'etapa') : 'ordenar');
      if (modo === 'etapa') { const k = (i + ri(0, 3)) % 4; out.push({ s: { modo, marca: k, ops: shuf(ETAPAS.map((x) => x[0])), sol: ETAPAS[k][0] }, e: { fallos: [] } }); }
      else out.push({ s: { modo, cartas: shuf([0, 1, 2, 3]), sol: ETAPAS.map((x) => x[0]).join(' → ') }, e: { hechas: [] } });
    }
    return out;
  }
  function rAgua(s, e, idx) {
    if (s.modo === 'etapa') {
      return cab('nube', 'El ciclo del agua', '¿Qué etapa señala la flecha roja?') + escenaAgua(s.marca, e.respondida ? s.marca : -1) +
        `<div class="ag-ops">${s.ops.map((o) => `<button type="button" class="ag-op${e.respondida && o === s.sol ? ' ok' : ''}${e.fallos.includes(o) ? ' bad' : ''}" data-pn="ag_resp" data-i="${idx}" data-v="${esc(o)}" ${e.respondida || e.fallos.includes(o) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>` +
        (e.respondida ? `<p class="ag-explica">${esc(ETAPAS.find((x) => x[0] === s.sol)[1])}</p>` : '') + msg(e);
    }
    const n = e.hechas.length;
    return cab('nube', 'El ciclo del agua', 'Toca las etapas en orden, empezando por el sol que calienta el mar') + escenaAgua(n ? n - 1 : -1, n ? n - 1 : -1) +
      `<ol class="ag-orden">${e.hechas.map((k) => `<li>${esc(ETAPAS[k][0])}</li>`).join('')}</ol>
       <div class="ag-ops">${s.cartas.map((k) => `<button type="button" class="ag-op${e.hechas.includes(k) ? ' ok' : ''}" data-pn="ag_orden" data-i="${idx}" data-v="${k}" ${e.respondida || e.hechas.includes(k) ? 'disabled' : ''}><b>${esc(ETAPAS[k][0])}</b><small>${esc(ETAPAS[k][1])}</small></button>`).join('')}</div>` + msg(e);
  }
  const AG_ACT = {
    ag_resp(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      if (String(v) === s.sol) return resolver(idx, true, s.sol);
      e.fallos.push(String(v)); rojo();
      if (e.fallos.length >= 2) return resolver(idx, false, s.sol);
      e.msg = { txt: 'Fíjate en hacia dónde va el agua en esa flecha.', ok: false }; ref();
    },
    ag_orden(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const k = Number(v);
      if (k !== e.hechas.length) { rojo(); e.fallos = (e.fallos || 0) + 1; e.msg = { txt: 'Esa no va ahora. ¿Qué le pasa antes al agua?', ok: false }; if (e.fallos >= 3) return resolver(idx, false, s.sol); ref(); return; }
      e.hechas.push(k); e.msg = null; if (window.pjSonido) pjSonido.pop();
      if (e.hechas.length === 4) return resolver(idx, true, s.sol);
      ref();
    }
  };
  C.reg('ciclo_agua', { crear: crearAgua, render: rAgua, texto: () => 'El ciclo del agua', act: AG_ACT });

  /* =========================================================
     3 · LOS PLANETAS
     Modos: «cual» (¿cuál es el planeta…?) y «orden» (tócalos en orden desde el Sol).
     ========================================================= */
  const PLANETAS = [
    { n: 'Mercurio', c: '#B0A79A', r: 9, d: 'Es el más cercano al Sol.' },
    { n: 'Venus', c: '#E8B866', r: 13, d: 'Es el más caliente.' },
    { n: 'Tierra', c: '#2E8BFF', r: 14, d: 'Es nuestro planeta.', tierra: true },
    { n: 'Marte', c: '#E0562C', r: 11, d: 'Es el planeta rojo.' },
    { n: 'Júpiter', c: '#D9A066', r: 30, d: 'Es el más grande.', bandas: true },
    { n: 'Saturno', c: '#E6C877', r: 25, d: 'Tiene unos anillos enormes.', anillos: true },
    { n: 'Urano', c: '#7FD3E0', r: 19, d: 'Gira tumbado de lado.' },
    { n: 'Neptuno', c: '#3E5BD8', r: 18, d: 'Es el más lejano del Sol.' }
  ];
  const PREG = [['¿Cuál es nuestro planeta?', 2], ['¿Cuál es el planeta rojo?', 3], ['¿Cuál es el planeta más grande?', 4], ['¿Qué planeta tiene unos anillos enormes?', 5], ['¿Cuál es el planeta más cercano al Sol?', 0], ['¿Cuál es el planeta más lejano del Sol?', 7]];
  function planeta(k, tam) {
    const p = PLANETAS[k], r = tam || p.r;
    let g = `<circle r="${r}" fill="${p.c}"/>`;
    if (p.bandas) g += `<path d="M${-r * .92} ${-r * .3}h${r * 1.84}M${-r} ${r * .1}h${r * 2}M${-r * .85} ${r * .5}h${r * 1.7}" stroke="#B8763E" stroke-width="${r * .12}" stroke-linecap="round"/><ellipse cx="${r * .35}" cy="${r * .3}" rx="${r * .2}" ry="${r * .12}" fill="#C0582E"/>`;
    if (p.tierra) g += `<path d="M${-r * .5} ${-r * .5}q${r * .4} ${-r * .2} ${r * .5} ${r * .3}t${-r * .1} ${r * .6}q${-r * .4} ${r * .1} ${-r * .6} ${-r * .3}zM${r * .3} ${r * .1}q${r * .4} 0 ${r * .4} ${r * .4}t${-r * .5} ${r * .2}z" fill="#2FCB3B"/>`;
    if (p.anillos) g = `<ellipse rx="${r * 1.9}" ry="${r * .5}" fill="none" stroke="#C9A85A" stroke-width="${r * .22}" transform="rotate(-18)"/>${g}<path d="M${-r * 1.8} ${r * .55}a${r * 1.9} ${r * .5} 0 0 0 ${r * 3.6} ${-r * 1.1}" fill="none" stroke="#C9A85A" stroke-width="${r * .22}" transform="rotate(-18)"/>`;
    return g;
  }
  const planetaBtn = (k, idx, act, cls, des) => `<button type="button" class="ss-pl${cls || ''}" data-pn="${act}" data-i="${idx}" data-v="${k}" ${des ? 'disabled' : ''} aria-label="${esc(PLANETAS[k].n)}"><svg viewBox="-34 -34 68 68" aria-hidden="true"><g>${planeta(k, PLANETAS[k].anillos ? 15 : Math.max(12, Math.min(26, PLANETAS[k].r)))}</g></svg><span>${esc(PLANETAS[k].n)}</span></button>`;
  function crearPlanetas(d) {
    const lv = nivelDe(d), out = [];
    for (let i = 0; i < cantidadDe(d, 4); i++) {
      const modo = d.modo === 'cual' || d.modo === 'orden' ? d.modo : (lv === 1 ? 'cual' : i % 2 ? 'orden' : 'cual');
      if (modo === 'cual') {
        const [q, k] = PREG[(i + ri(0, 5)) % PREG.length], otros = shuf([0, 1, 2, 3, 4, 5, 6, 7].filter((x) => x !== k)).slice(0, 3);
        out.push({ s: { modo, q, kp: k, ops: shuf([k, ...otros]), sol: PLANETAS[k].n }, e: { fallos: [] } });
      } else {
        const n = lv === 3 ? 8 : 4;
        out.push({ s: { modo, n, ops: shuf(Array.from({ length: n }, (_, j) => j)), sol: PLANETAS.slice(0, n).map((p) => p.n).join(', ') }, e: { hechos: [], fallos: 0 } });
      }
    }
    return out;
  }
  function sistemaSVG(hasta) {
    let x = 64, g = '';
    PLANETAS.forEach((p, k) => { const r = Math.max(5, p.r * .55); x += r + 12; if (k < hasta) g += `<g transform="translate(${x} 60)">${planeta(k, r)}</g>`; else g += `<circle cx="${x}" cy="60" r="${r}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="3 3"/>`; x += r; });
    return `<svg class="ss-sistema" viewBox="0 0 ${x + 14} 120" role="img" aria-label="El Sol y los planetas"><rect width="${x + 14}" height="120" rx="18" fill="#1D1744"/>
      <g fill="#fff" opacity=".7"><circle cx="30" cy="16" r="1.5"/><circle cx="150" cy="104" r="1.5"/><circle cx="260" cy="14" r="1.5"/><circle cx="380" cy="108" r="1.5"/><circle cx="470" cy="20" r="1.5"/></g>
      <circle cx="0" cy="60" r="56" fill="#FFB300"/><circle cx="0" cy="60" r="46" fill="#FFD21F"/>${g}</svg>`;
  }
  function rPlanetas(s, e, idx) {
    if (s.modo === 'cual') {
      return cab('mundo', 'Los planetas', s.q) + sistemaSVG(8) +
        `<div class="ss-ops">${s.ops.map((k) => planetaBtn(k, idx, 'ss_resp', e.respondida && k === s.kp ? ' ok' : e.fallos.includes(k) ? ' bad' : '', e.respondida || e.fallos.includes(k))).join('')}</div>` +
        (e.respondida ? `<p class="ag-explica">${esc(PLANETAS[s.kp].n)}: ${esc(PLANETAS[s.kp].d)}</p>` : '') + msg(e);
    }
    return cab('mundo', 'Los planetas', s.n === 8 ? 'Toca los ocho planetas en orden, del más cercano al Sol al más lejano' : 'Toca los cuatro planetas más cercanos al Sol, en orden') + sistemaSVG(e.hechos.length) +
      `<div class="ss-ops">${s.ops.map((k) => planetaBtn(k, idx, 'ss_orden', e.hechos.includes(k) ? ' ok' : '', e.respondida || e.hechos.includes(k))).join('')}</div>` + msg(e);
  }
  const SS_ACT = {
    ss_resp(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const k = Number(v); if (k === s.kp) return resolver(idx, true, s.sol);
      e.fallos.push(k); rojo(); if (e.fallos.length >= 2) return resolver(idx, false, s.sol);
      e.msg = { txt: `Ese es ${PLANETAS[k].n}: ${PLANETAS[k].d.toLowerCase()} Prueba otra vez.`, ok: false }; ref();
    },
    ss_orden(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const k = Number(v);
      if (k !== e.hechos.length) { rojo(); e.fallos++; e.msg = { txt: 'Ese no toca todavía. ¿Cuál está más cerca del Sol?', ok: false }; if (e.fallos >= 3) return resolver(idx, false, s.sol); ref(); return; }
      e.hechos.push(k); e.msg = null; if (window.pjSonido) pjSonido.pop();
      if (e.hechos.length === s.n) return resolver(idx, true, s.sol);
      ref();
    }
  };
  C.reg('planetas', { crear: crearPlanetas, render: rPlanetas, texto: () => 'Los planetas', act: SS_ACT });

  /* =========================================================
     4 · DICTADO
     Una voz lee la frase (síntesis del navegador, en el idioma de la web) y hay que escribir
     las palabras que faltan. Nivel 1 no tiene en cuenta las tildes.
     ========================================================= */
  const FRASES = {
    es: ['El gato duerme encima de la mesa.', 'Mañana iremos al parque con mis amigos.', 'La luna brilla mucho esta noche.', 'Mi hermana pinta un árbol verde.', 'Los pájaros cantan en la ventana.', 'En invierno hace frío y llueve.', 'Me gusta leer cuentos antes de dormir.', 'El perro corre detrás de la pelota.'],
    ca: ['El gat dorm damunt de la taula.', 'Demà anirem al parc amb els amics.', 'La lluna brilla molt aquesta nit.', 'La meua germana pinta un arbre verd.', 'Els ocells canten a la finestra.', "A l'hivern fa fred i plou.", "M'agrada llegir contes abans de dormir.", 'El gos corre darrere de la pilota.'],
    eu: ['Katua mahai gainean lo dago.', 'Bihar parkera joango gara lagunekin.', 'Ilargiak asko distiratzen du gaur gauean.', 'Nire ahizpak zuhaitz berde bat margotzen du.', 'Txoriak leihoan kantatzen ari dira.', 'Neguan hotz egiten du eta euria ari du.', 'Lo egin aurretik ipuinak irakurtzea gustatzen zait.', 'Txakurra pilotaren atzetik korrika doa.'],
    en: ['The cat is sleeping on the table.', 'Tomorrow we will go to the park with our friends.', 'The moon is very bright tonight.', 'My sister is painting a green tree.', 'The birds are singing at the window.', 'In winter it is cold and it rains.', 'I like reading stories before bed.', 'The dog runs after the ball.']
  };
  const VOZ = { es: 'es-ES', ca: 'ca-ES', eu: 'eu-ES', en: 'en-GB' };
  const sinTildes = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '');
  const limpia = (t) => String(t).toLowerCase().replace(/[.,;:!?¡¿«»"()]/g, '').trim();
  function crearDictado(d) {
    const lv = nivelDe(d), l = idioma(), propias = Array.isArray(d.frases) ? d.frases.filter(Boolean).map(String) : [];
    const lista = propias.length ? propias : shuf(FRASES[l].slice()), out = [];
    for (let i = 0; i < Math.min(lista.length, cantidadDe(d, 4)); i++) {
      const frase = lista[i], palabras = frase.split(/\s+/);
      // Huecos: las palabras más largas (1 en nivel 1, 2 en nivel 2, 3 en nivel 3)
      const candidatas = palabras.map((p, j) => [limpia(p).length, j]).filter(([n]) => n >= 3).sort((a, b) => b[0] - a[0]).slice(0, lv).map((x) => x[1]).sort((a, b) => a - b);
      out.push({ s: { frase, huecos: candidatas, lang: VOZ[propias.length ? 'es' : l] || 'es-ES', tildes: lv > 1, sol: frase }, e: { escrito: {}, intentos: 0 } });
    }
    return out;
  }
  function hablar(texto, lang, lento) {
    try {
      const S = window.speechSynthesis; if (!S) return false;
      S.cancel(); const u = new SpeechSynthesisUtterance(texto); u.lang = lang; u.rate = lento ? .6 : .85;
      const v = S.getVoices().find((x) => x.lang && x.lang.toLowerCase().startsWith(lang.slice(0, 2))); if (v) u.voice = v;
      if (window.PJMusic && PJMusic.atenuar) { PJMusic.atenuar(true); u.onend = () => PJMusic.atenuar(false); }
      S.speak(u); return true;
    } catch (e) { return false; }
  }
  function rDictado(s, e, idx) {
    const palabras = s.frase.split(/\s+/), hayVoz = !!window.speechSynthesis;
    const texto = palabras.map((p, j) => {
      if (!s.huecos.includes(j)) return `<span>${esc(p)}</span>`;
      const fin = (p.match(/[.,;:!?»"]+$/) || [''])[0], val = e.escrito[j] || '';
      const cls = e.respondida ? (limpia(val) === limpia(p) || (!s.tildes && sinTildes(limpia(val)) === sinTildes(limpia(p))) ? ' ok' : ' bad') : '';
      return `<input class="dc-hueco${cls}" data-dc="${j}" data-i="${idx}" value="${esc(val)}" size="${Math.max(4, limpia(p).length + 1)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Palabra ${j + 1}" ${e.respondida ? 'disabled' : ''}>${esc(fin)}`;
    }).join(' ');
    return cab('audio', 'Dictado', 'Escucha la frase y escribe las palabras que faltan') +
      `<div class="dc-zona"><div class="dc-botones"><button type="button" class="kp-btn dc-oir" data-pn="dc_oir" data-i="${idx}">${ico('sonido')} Escuchar</button>
        <button type="button" class="kp-btn dc-lento" data-pn="dc_lento" data-i="${idx}">${ico('reloj')} Más despacio</button></div>
        ${hayVoz ? '' : '<p class="dc-aviso">Este navegador no puede leer en voz alta. Pide a alguien que te lea la frase.</p>'}
        <p class="dc-frase">${texto}</p>
        <button type="button" class="kp-btn dc-ok" data-pn="dc_chk" data-i="${idx}" ${e.respondida ? 'disabled' : ''}>${ico('hecho')} Comprobar</button></div>` + msg(e);
  }
  // Lo escrito se guarda al teclear (sin repintar, para no perder el cursor)
  document.addEventListener('input', (ev) => { const t = ev.target; if (!t || !t.matches || !t.matches('.dc-hueco')) return; const e = st(Number(t.dataset.i)); if (e) e.escrito[t.dataset.dc] = t.value; });
  document.addEventListener('keydown', (ev) => { const t = ev.target; if (ev.key === 'Enter' && t && t.matches && t.matches('.dc-hueco')) { ev.preventDefault(); DC_ACT.dc_chk(Number(t.dataset.i)); } });
  const DC_ACT = {
    dc_oir(idx) { const s = cur(idx); if (s && !hablar(s.frase, s.lang, false)) { const e = st(idx); e.msg = { txt: 'Este navegador no puede leer en voz alta.', ok: false }; ref(); } },
    dc_lento(idx) { const s = cur(idx); if (s) hablar(s.frase, s.lang, true); },
    dc_chk(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const palabras = s.frase.split(/\s+/);
      const bien = s.huecos.every((j) => { const a = limpia(e.escrito[j] || ''), b = limpia(palabras[j]); return a === b || (!s.tildes && sinTildes(a) === sinTildes(b)); });
      if (bien) return resolver(idx, true, s.sol);
      e.intentos++; rojo();
      if (e.intentos >= 2) return resolver(idx, false, s.sol);
      const tilde = s.huecos.some((j) => sinTildes(limpia(e.escrito[j] || '')) === sinTildes(limpia(palabras[j])) && limpia(e.escrito[j] || '') !== limpia(palabras[j]));
      e.msg = { txt: tilde ? 'Casi: revisa las tildes.' : 'Escúchala otra vez y fíjate bien en cada letra.', ok: false }; ref();
    }
  };
  C.reg('dictado', { crear: crearDictado, render: rDictado, texto: () => 'Dictado', act: DC_ACT });

  /* =========================================================
     5 · MENSAJE SECRETO (cifrado de rueda)
     Cada letra del mensaje está corrida unas posiciones. Se gira la rueda hasta que
     el mensaje se lee bien. Las palabras dependen del idioma de la web.
     ========================================================= */
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const PALABRAS = {
    es: ['CASA', 'GATO', 'LUNA', 'PLAYA', 'ARBOL', 'PIZZA', 'ROBOT', 'CIELO', 'TESORO', 'AMIGOS', 'ESCUELA', 'PLANETA'],
    ca: ['CASA', 'GAT', 'LLUNA', 'PLATJA', 'ARBRE', 'PIZZA', 'ROBOT', 'CEL', 'TRESOR', 'AMICS', 'ESCOLA', 'PLANETA'],
    eu: ['ETXEA', 'KATUA', 'ILARGIA', 'HONDARTZA', 'ZUHAITZA', 'PIZZA', 'ROBOTA', 'ZERUA', 'ALTXORRA', 'LAGUNAK', 'ESKOLA', 'PLANETA'],
    en: ['HOUSE', 'CAT', 'MOON', 'BEACH', 'TREE', 'PIZZA', 'ROBOT', 'SKY', 'TREASURE', 'FRIENDS', 'SCHOOL', 'PLANET']
  };
  const idioma = () => { try { const l = (window.PJIdioma && PJIdioma.actual) || JSON.parse(localStorage.getItem('junior_acc_web') || '{}').idioma || 'es'; return PALABRAS[l === 'val' ? 'ca' : l] ? (l === 'val' ? 'ca' : l) : 'es'; } catch (e) { return 'es'; } };
  const correr = (txt, k) => txt.split('').map((ch) => { const i = ABC.indexOf(ch); return i < 0 ? ch : ABC[(i + k + 26) % 26]; }).join('');
  function crearSecreto(d) {
    const lv = nivelDe(d), lista = shuf(PALABRAS[idioma()].slice()), out = [];
    for (let i = 0; i < cantidadDe(d, 3); i++) {
      const palabra = lv === 3 ? lista[(2 * i) % lista.length] + ' ' + lista[(2 * i + 1) % lista.length] : lista[i % lista.length];
      const desp = lv === 1 ? ri(1, 3) : lv === 2 ? ri(2, 6) : ri(3, 12);
      out.push({ s: { palabra, desp, cifrado: correr(palabra, desp), pista: lv === 1, sol: palabra }, e: { giro: 0, intentos: 0 } });
    }
    return out;
  }
  function rueda(giro) {
    const R1 = 118, R2 = 86, letras = (r, des, clase) => ABC.split('').map((ch, i) => {
      const a = ((i + des) / 26) * Math.PI * 2 - Math.PI / 2;
      return `<text x="${(130 + r * Math.cos(a)).toFixed(1)}" y="${(134 + r * Math.sin(a)).toFixed(1)}" text-anchor="middle" class="${clase}">${ch}</text>`;
    }).join('');
    return `<svg class="ms-rueda" viewBox="0 0 260 260" role="img" aria-label="Rueda de cifrado, giro ${giro}">
      <circle cx="130" cy="130" r="128" fill="#5B14C8"/><circle cx="130" cy="130" r="102" fill="#FFD21F"/><circle cx="130" cy="130" r="70" fill="#fff"/>
      ${letras(R1 - 2, 0, 'ms-fuera')}<g>${letras(R2 - 2, -giro, 'ms-dentro')}</g>
      <path d="M130 2l-9 16h18z" fill="#FF4B4B"/><text x="130" y="140" text-anchor="middle" class="ms-giro">${giro}</text></svg>`;
  }
  function rSecreto(s, e, idx) {
    const leido = correr(s.cifrado, -e.giro);
    return cab('candado', 'Mensaje secreto', 'Gira la rueda hasta que el mensaje se pueda leer') +
      `<div class="ms-zona"><div class="ms-papel"><small>Mensaje cifrado</small><b class="ms-cifra">${esc(s.cifrado)}</b>
        <small>Con la rueda en ${e.giro} se lee</small><b class="ms-cifra ms-leido">${esc(leido)}</b>
        ${s.pista ? `<p class="ms-pista">${ico('chispa')} Pista: cada letra se ha corrido ${s.desp} ${s.desp === 1 ? 'posición' : 'posiciones'}.</p>` : ''}</div>
        <div class="ms-mandos">${rueda(e.giro)}<div class="ms-botones"><button type="button" class="kp-btn ms-gira" data-pn="ms_gira" data-i="${idx}" data-v="-1" aria-label="Girar hacia atrás" ${e.respondida ? 'disabled' : ''}>${ico('izquierda')}</button>
        <button type="button" class="kp-btn ms-gira" data-pn="ms_gira" data-i="${idx}" data-v="1" aria-label="Girar hacia delante" ${e.respondida ? 'disabled' : ''}>${ico('derecha')}</button></div>
        <button type="button" class="kp-btn ms-listo" data-pn="ms_listo" data-i="${idx}" ${e.respondida ? 'disabled' : ''}>${ico('ojo')} ¡Ya lo leo!</button></div></div>` + msg(e);
  }
  const MS_ACT = {
    ms_gira(idx, v) { const e = st(idx); if (!e || e.respondida) return; e.giro = (e.giro + Number(v) + 26) % 26; e.msg = null; if (window.pjSonido) pjSonido.clic(); ref(); },
    ms_listo(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      if (e.giro === s.desp) return resolver(idx, true, s.sol);
      e.intentos++; rojo();
      if (e.intentos >= 3) return resolver(idx, false, s.sol);
      e.msg = { txt: 'Todavía no se lee bien. Sigue girando la rueda.', ok: false }; ref();
    }
  };
  C.reg('mensaje_secreto', { crear: crearSecreto, render: rSecreto, texto: () => 'Mensaje secreto', act: MS_ACT });
})();
