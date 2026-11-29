/* Placeta Junior · Actividades inventivas (nuevas)
   maquina_reglas (descubre la regla oculta de una máquina de números)
   ecosistema (equilibra hierba, conejos y zorros y simula los días)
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
     2 · ECOSISTEMA EN EQUILIBRIO
     La hierba crece cada día, los conejos comen hierba y los zorros comen conejos.
     Hay que elegir cuántos conejos y zorros soltar para que las tres especies sobrevivan.
     ========================================================= */
  function simular(P, Cn, Z, dias) {
    const h = [[P, Cn, Z]];
    for (let d = 0; d < dias; d++) {
      P = Math.min(40, P + 8); const comen = Math.min(Cn, P); P -= comen; Cn = comen; Cn += Math.floor(Cn / 3);
      const cazan = Math.min(Z, Math.floor(Cn / 2)); Cn -= cazan; Z = cazan + Math.floor(cazan / 3);
      Cn = Math.min(Cn, 40); Z = Math.min(Z, 20); h.push([P, Cn, Z]);
    }
    return h;
  }
  function crearEco(d) {
    const lv = nivelDe(d), dias = lv === 1 ? 6 : lv === 2 ? 8 : 10;
    return Array.from({ length: cantidadDe(d, 2) }, () => ({ s: { dias, sol: 'Más o menos un zorro por cada tres conejos' }, e: { conejos: 2, zorros: 4, hist: null, intentos: 0 } }));
  }
  function grafica(h, dias) {
    const W = 300, H = 120, x = (i) => 16 + i * (W - 26) / dias, y = (v, max) => H - 14 - v * (H - 26) / max;
    const linea = (k, max, col) => `<polyline points="${h.map((f, i) => x(i) + ',' + y(f[k], max)).join(' ')}" fill="none" stroke="${col}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
    return `<svg class="eco-graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución durante ${dias} días">
      <path d="M16 ${H - 14}H${W - 10}" stroke="#E7E2F4" stroke-width="2"/>${linea(0, 40, '#2FCB3B')}${linea(1, 40, '#B5651D')}${linea(2, 20, '#FF8A00')}
      <text x="${W - 10}" y="${H - 2}" text-anchor="end" class="eco-eje">día ${dias}</text></svg>`;
  }
  // Dibujos planos con color (los mismos que en la ficha en papel)
  const BICHO = {
    conejo: '<g transform="scale(.42)" stroke="#6B4A2E" stroke-width="3" stroke-linejoin="round"><ellipse cx="0" cy="18" rx="26" ry="18" fill="#D9B48A"/><path d="M16-10q-6-26 2-30 6 4 4 30M26-10q2-26 10-28 4 6-4 30" fill="#D9B48A"/><circle cx="22" cy="2" r="14" fill="#D9B48A"/><circle cx="-24" cy="14" r="6" fill="#fff"/><circle cx="27" cy="0" r="2.6" fill="#1D1744" stroke="none"/></g>',
    zorro: '<g transform="scale(.4)" stroke="#9A4A00" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M-24 16q-34 0-30-26 10 14 30 14z" fill="#FF8A00"/><path d="M-52-8q4 8 10 9" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="-2" cy="18" rx="26" ry="13" fill="#FF8A00"/><path d="M-16 30v10M12 30v10" fill="none"/><path d="M14 10q6-16 18-16l20 12q-14 10-36 10z" fill="#FF8A00"/><path d="M24-3l2-18 8 14M32-6l8-14 2 16" fill="#FF8A00"/><circle cx="34" cy="0" r="2.6" fill="#1D1744" stroke="none"/><circle cx="52" cy="6" r="3" fill="#1D1744" stroke="none"/></g>',
    hierba: '<g transform="scale(.5)" fill="none" stroke="#1FA535" stroke-width="5" stroke-linecap="round"><path d="M-14 24q-2-20-10-30M-6 24q0-26 4-38M2 24q2-22 12-32M10 24q4-14 14-18"/></g>'
  };

  function prado(P, Cn, Z) {
    let s = '<svg class="eco-prado" viewBox="0 0 300 110" role="img" aria-label="El prado"><rect width="300" height="110" rx="16" fill="#CDEFB4"/>';
    let semilla = 7; const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < Math.min(P, 24); i++) s += `<g transform="translate(${12 + azar() * 276} ${20 + azar() * 80}) scale(.6)">${BICHO.hierba}</g>`;
    for (let i = 0; i < Math.min(Cn, 14); i++) s += `<g transform="translate(${18 + azar() * 264} ${26 + azar() * 70})">${BICHO.conejo}</g>`;
    for (let i = 0; i < Math.min(Z, 8); i++) s += `<g transform="translate(${18 + azar() * 264} ${26 + azar() * 70})">${BICHO.zorro}</g>`;
    return s + '</svg>';
  }
  function rEco(s, e, idx) {
    const h = e.hist, fin = h ? h[h.length - 1] : [20, e.conejos, e.zorros];
    const contador = (k, nombre, max) => `<div class="eco-cont"><span>${esc(nombre)}</span><button type="button" data-pn="eco_mas" data-i="${idx}" data-v="${k}:-1" aria-label="Uno menos" ${e.respondida ? 'disabled' : ''}>−</button><b>${e[k]}</b><button type="button" data-pn="eco_mas" data-i="${idx}" data-v="${k}:1" aria-label="Uno más" ${e.respondida ? 'disabled' : ''}>+</button><small>máx. ${max}</small></div>`;
    return cab('arbol', 'Ecosistema en equilibrio', `Elige cuántos conejos y zorros soltar para que hierba, conejos y zorros sigan vivos ${s.dias} días`) +
      `<div class="eco-zona"><div>${prado(fin[0], fin[1], fin[2])}${h ? grafica(h, s.dias) : ''}
        <p class="eco-ley"><i class="v"></i>Hierba ${fin[0]} <i class="c"></i>Conejos ${fin[1]} <i class="z"></i>Zorros ${fin[2]}</p></div>
        <div class="eco-mandos">${contador('conejos', 'Conejos', 12)}${contador('zorros', 'Zorros', 8)}
        <p class="eco-regla">La hierba crece cada día. Cada conejo come hierba; cada zorro necesita conejos para comer.</p>
        <button type="button" class="kp-btn eco-sim" data-pn="eco_sim" data-i="${idx}" ${e.respondida ? 'disabled' : ''}>${ico('jugar')} Simular ${s.dias} días</button></div></div>` + msg(e);
  }
  const ECO_ACT = {
    eco_mas(idx, v) {
      const e = st(idx); if (!e || e.respondida) return; const [k, d] = String(v).split(':'), max = k === 'conejos' ? 12 : 8;
      e[k] = Math.min(max, Math.max(1, e[k] + Number(d))); e.hist = null; e.msg = null; if (window.pjSonido) pjSonido.clic(); ref();
    },
    eco_sim(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      e.hist = simular(20, e.conejos, e.zorros, s.dias); e.intentos++;
      const muere = e.hist.findIndex((f) => !(f[0] > 0 && f[1] > 0 && f[2] > 0));
      if (muere < 0) return resolver(idx, true, s.sol);
      const f = e.hist[muere], quien = !f[2] ? 'los zorros se quedaron sin conejos' : !f[1] ? 'los conejos desaparecieron' : 'la hierba se acabó';
      rojo();
      if (e.intentos >= 4) return resolver(idx, false, s.sol);
      e.msg = { txt: `El día ${muere} ${quien}. Cambia el número de animales y vuelve a probar.`, ok: false }; ref();
    }
  };
  C.reg('ecosistema', { crear: crearEco, render: rEco, texto: () => 'Ecosistema en equilibrio', act: ECO_ACT });

  /* =========================================================
     3 · MENSAJE SECRETO (cifrado de rueda)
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
