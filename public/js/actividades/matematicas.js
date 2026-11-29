/* Placeta Junior · Primaria Nueva · tipos A
   geometria · dinero · vertical · abaco · calculo_mental · horas */
(function () {
  'use strict';
  const C = window.PJPNCore; if (!C) return;
  const { t, eur, esc, arr, num, ri, pick, shuf, nivel, cant, pad2, dgs, numOpts, st, cur, ref, resolver, msg, btn, cab, opts } = C.h;

  /* =========================================================
     1 · GEOMETRÍA: identificar, contar lados, clasificar y medir
     ========================================================= */
  const KIND = { triangulo: 3, cuadrado: 4, rectangulo: 4, rombo: 4, circulo: 0, pentagono: 5, hexagono: 6 };
  const KINDS = Object.keys(KIND);
  const PROPS = [
    { id: 'l3', k: 'geo.p.3', sat: ['triangulo'] },
    { id: 'l4', k: 'geo.p.4', sat: ['cuadrado', 'rectangulo', 'rombo'] },
    { id: 'l4i', k: 'geo.p.4eq', sat: ['cuadrado', 'rombo'] },
    { id: 'l5', k: 'geo.p.5', sat: ['pentagono'] },
    { id: 'l6', k: 'geo.p.6', sat: ['hexagono'] },
    { id: 'l0', k: 'geo.p.0', sat: ['circulo'] }
  ];
  const polyN = n => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return (100 + 80 * Math.cos(a)).toFixed(1) + ',' + (100 + 80 * Math.sin(a)).toFixed(1); }).join(' ');
  const SHAPE_PTS = { triangulo: '100,20 180,170 20,170', cuadrado: '40,40 160,40 160,160 40,160', rectangulo: '15,60 185,60 185,140 15,140', rombo: '100,15 185,100 100,185 15,100', pentagono: polyN(5), hexagono: polyN(6) };
  const shapeSVG = (k, cls) => `<svg class="pn-shape ${cls || ''}" viewBox="0 0 200 200" role="img" aria-label="${esc(t('k.' + k))}">${k === 'circulo' ? '<circle cx="100" cy="100" r="80"/>' : '<polygon points="' + SHAPE_PTS[k] + '"/>'}</svg>`;

  function crearGeo(d) {
    const MODOS = ['identificar', 'lados', 'clasificar', 'medir'];
    const pool = arr(d.figuras).filter(k => KIND[k] !== undefined);
    const K = pool.length >= 3 ? pool : KINDS;
    const out = [], customMeasures = arr(d.ejercicios).slice(0, 12);
    const total = d.modo === 'medir' && customMeasures.length ? customMeasures.length : cant(d, 5);
    for (let i = 0; i < total; i++) {
      const m = MODOS.includes(d.modo) ? d.modo : pick(MODOS);
      if (m === 'medir') {
        const exercise = customMeasures[i] || {};
        const w = Math.max(2, Math.min(9, num(exercise.ancho, ri(2, 9))));
        const h = Math.max(2, Math.min(9, num(exercise.alto, ri(2, 9))));
        const medida = ['area', 'perimetro'].includes(exercise.medida) ? exercise.medida
          : ['area', 'perimetro'].includes(d.medida) ? d.medida
            : d.medida === 'mixto' ? (i % 2 ? 'perimetro' : 'area') : pick(['area', 'perimetro']);
        const answer = medida === 'area' ? w * h : 2 * (w + h);
        const options = numOpts(answer, [1, -1, 2, -2, w, -w, h, -h]);
        out.push({ s: { modo: m, ancho: w, alto: h, medida, op: options.op, cor: options.cor, sol: String(answer) } });
      } else if (m === 'identificar') {
        const k = pick(K), op = shuf([k].concat(shuf(KINDS.filter(x => x !== k)).slice(0, 3)));
        out.push({ s: { modo: m, kind: k, op, cor: op.indexOf(k), sol: t('k.' + k) } });
      } else if (m === 'lados') {
        const k = pick(K), c = KIND[k], set = new Set([c]);
        while (set.size < 4) set.add(ri(0, 6));
        const op = shuf([...set]);
        out.push({ s: { modo: m, kind: k, op, cor: op.indexOf(c), sol: String(c) } });
      } else {
        const p = pick(PROPS), sat = KINDS.filter(x => p.sat.includes(x)), non = KINDS.filter(x => !p.sat.includes(x));
        const c = pick(sat), op = shuf([c].concat(shuf(non).slice(0, 3)));
        out.push({ s: { modo: m, prop: p.id, op, cor: op.indexOf(c), sol: t('k.' + c) } });
      }
    }
    return out;
  }

  function rGeo(s, e, idx) {
    if (s.modo === 'medir') {
      const cell = 160 / Math.max(s.ancho, s.alto), x = 20, y = 20, w = s.ancho * cell, h = s.alto * cell;
      let grid = '';
      for (let c = 1; c < s.ancho; c++) grid += `<line x1="${x + c * cell}" y1="${y}" x2="${x + c * cell}" y2="${y + h}"/>`;
      for (let r = 1; r < s.alto; r++) grid += `<line x1="${x}" y1="${y + r * cell}" x2="${x + w}" y2="${y + r * cell}"/>`;
      const svg = `<svg class="pn-measure" viewBox="0 0 200 200" role="img" aria-label="${esc(t('geo.measureDiagram', { w: s.ancho, h: s.alto }))}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/>${grid}<text x="${x + w / 2}" y="${y + h + 18}" text-anchor="middle">${s.ancho} cm</text><text x="${x + w + 6}" y="${y + h / 2}" text-anchor="middle" transform="rotate(90 ${x + w + 6} ${y + h / 2})">${s.alto} cm</text></svg>`;
      return cab('geometria', t('geo.measure', { measure: t('geo.measure.' + s.medida) })) + `<div class="pn-stage">${svg}</div>` +
        opts(idx, e, s.op, s.cor, 'pn_q', v => `${esc(v)} ${esc(t('geo.units.' + s.medida))}`, true) + msg(e);
    }
    if (s.modo === 'clasificar') {
      const p = PROPS.find(x => x.id === s.prop);
      return cab('geometria', t('geo.classify', { p: t(p.k) })) + opts(idx, e, s.op, s.cor, 'pn_q', k => shapeSVG(k, 'mini'), true) + msg(e);
    }
    if (s.modo === 'lados') return cab('geometria', t('geo.sides')) + `<div class="pn-stage">${shapeSVG(s.kind, 'big')}</div>` + opts(idx, e, s.op, s.cor, 'pn_q', v => esc(String(v)), false) + msg(e);
    return cab('geometria', t('geo.identify')) + `<div class="pn-stage">${shapeSVG(s.kind, 'big')}</div>` + opts(idx, e, s.op, s.cor, 'pn_q', k => esc(t('k.' + k)), false) + msg(e);
  }

  /* =========================================================
     2 · DINERO (euros): contar, pagar, calcular el cambio
     ========================================================= */
  const MONEY = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]; // céntimos
  const isBill = v => v >= 500;
  const mlab = v => {
    const en = lang() === 'en';
    if (v < 100) return v + (en ? '¢' : ' c');
    const e = v / 100;
    return en ? '€' + (Number.isInteger(e) ? e : e.toFixed(2)) : (Number.isInteger(e) ? e : e.toFixed(2).replace('.', ',')) + ' €';
  };
  const lang = () => window.PJPNI.lang();
  const mhtml = v => `<svg class="pn-cash-icon pn-${isBill(v) ? 'bill' : 'coin'} v${v}" viewBox="0 0 ${isBill(v) ? '150 88' : '100 100'}" role="img" aria-label="${esc(mlab(v))}"><use href="/img/actividades/euros.svg#${isBill(v) ? 'bill' : 'coin'}-${v}"></use></svg>`;
  const DIN_DELTAS = [5, 10, 20, 50, 100, -5, -10, -20, -50, -100, 1, -1];

  function crearDinero(d) {
    const MODOS = ['contar', 'pagar', 'cambio'], out = [], lv = nivel(d);
    for (let i = 0; i < cant(d, 4); i++) {
      const m = MODOS.includes(d.modo) ? d.modo : pick(MODOS);
      if (m === 'contar') {
        const pool = lv === 1 ? MONEY.slice(0, 8) : MONEY, items = [];
        for (let j = 0; j < ri(3, 5); j++) items.push(pick(pool));
        const total = items.reduce((a, b) => a + b, 0), o = numOpts(total, DIN_DELTAS);
        out.push({ s: { modo: m, items, op: o.op, cor: o.cor, sol: eur(total) } });
      } else if (m === 'pagar') {
        const price = lv === 1 ? ri(1, 30) * 5 : lv === 2 ? ri(10, 200) * 5 : ri(40, 400) * 5;
        out.push({ s: { modo: m, price, sol: eur(price) }, e: { pago: [] } });
      } else {
        const price = ri(1, 40) * 25, pays = [500, 1000, 2000].filter(x => x > price), paid = pick(pays.slice(0, 2));
        const change = paid - price, o = numOpts(change, DIN_DELTAS);
        out.push({ s: { modo: m, price, paid, op: o.op, cor: o.cor, sol: eur(change) } });
      }
    }
    return out;
  }

  function rDinero(s, e, idx) {
    if (s.modo === 'contar') {
      return cab('dinero', t('din.count')) +
        `<div class="pn-money big" role="img" aria-label="${esc(eur(s.items.reduce((a, b) => a + b, 0)))}">${s.items.map(mhtml).join('')}</div>` +
        opts(idx, e, s.op, s.cor, 'pn_q', v => esc(eur(v)), false) + msg(e);
    }
    if (s.modo === 'cambio') {
      return cab('dinero', t('din.change', { paid: eur(s.paid), p: eur(s.price) })) +
        `<div class="pn-cambio"><div class="pn-ticket"><small>${esc(t('din.price'))}</small><b>${esc(eur(s.price))}</b></div><span class="pn-cambio-flecha" aria-hidden="true">→</span><div class="pn-money big">${mhtml(s.paid)}</div></div>` +
        opts(idx, e, s.op, s.cor, 'pn_q', v => esc(eur(v)), false) + msg(e);
    }
    const suma = arr(e.pago).reduce((a, b) => a + b, 0);
    const bandeja = arr(e.pago).length
      ? arr(e.pago).map((v, j) => `<button type="button" class="pn-coinbtn" data-pn="din_quita" data-i="${idx}" data-v="${j}" aria-label="${esc(t('din.remove') + ' ' + mlab(v))}">${mhtml(v)}</button>`).join('')
      : '<span class="pn-empty">—</span>';
    return cab('dinero', t('din.pay', { p: eur(s.price) })) +
      `<div class="pn-pago"><div class="pn-lab">${esc(t('din.paying'))}: <strong>${esc(eur(suma))}</strong></div><div class="pn-money pn-tray" aria-live="polite">${bandeja}</div></div>` +
      `<div class="pn-lab">${esc(t('din.wallet'))}</div>` +
      `<div class="pn-money pn-wallet">${MONEY.map((v, j) => `<button type="button" class="pn-coinbtn" data-pn="din_add" data-i="${idx}" data-v="${j}" aria-label="${esc(mlab(v))}">${mhtml(v)}</button>`).join('')}</div>` +
      `<div class="pn-row">${btn('din_chk', idx, t('check'), 'primary')}${btn('din_clear', idx, t('clear'), 'ghost')}${btn('pn_show', idx, t('show'), 'ghost')}</div>` + msg(e);
  }

  /* =========================================================
     3 · SUMAS Y RESTAS EN VERTICAL (con llevadas)
     Trabajo columna a columna desde las unidades. En cada columna el niño escribe
     el resultado y, si toca, la llevada en la celda de encima de la columna siguiente.
     ========================================================= */
  const hayLlevada = (a, b) => { const A = dgs(a), B = dgs(b); return A.some((x, i) => x + (B[i] || 0) >= 10); };
  const hayPrestamo = (a, b) => { const A = dgs(a), B = dgs(b); return B.some((x, i) => x > (A[i] || 0)); };
  const digitosW = (n, W) => Array.from({ length: W }, (_, p) => dgs(n)[p] || 0);

  // Disposición de la operación. En una resta, los ceros de la izquierda del resultado
  // se esperan en blanco (R[p] = null), como en el cuaderno.
  function layoutV(a, b, op) {
    const r = op === '+' ? a + b : a - b, lenR = String(r).length;
    const W = op === '+' ? lenR : Math.max(String(a).length, String(b).length, lenR);
    const A = digitosW(a, W), B = digitosW(b, W), R = [], CO = [];
    let c = 0;
    for (let p = 0; p < W; p++) {
      if (op === '+') { const x = A[p] + B[p] + c; R.push(x % 10); c = x >= 10 ? 1 : 0; }
      else { const x = A[p] - B[p] - c; if (x < 0) { R.push(x + 10); c = 1; } else { R.push(x); c = 0; } }
      CO.push(c);
    }
    for (let p = lenR; p < W; p++) R[p] = null;
    return { r, W, A, B, R, CO };
  }

  function genV(op, lv) {
    const dg = lv === 1 ? 2 : lv === 2 ? 3 : 4, lo = 10 ** (dg - 1), hi = 10 ** dg - 1;
    for (let k = 0; k < 400; k++) {
      const a = ri(lo, hi);
      let b;
      if (op === '+') { b = ri(lo, hi); if (!hayLlevada(a, b)) continue; }
      else { if (a - lo < 1) continue; b = ri(1, a - lo); if (!hayPrestamo(a, b)) continue; }
      return { a, b };
    }
    return op === '+' ? { a: 47, b: 38 } : { a: 83, b: 27 };
  }

  function crearVertical(d) {
    const out = [], lv = nivel(d), datos = arr(d.ejercicios).filter(x => {
      if (!x) return false;
      const a = num(x.a, null), b = num(x.b, null);
      return Number.isSafeInteger(a) && Number.isSafeInteger(b) && a >= 0 && b >= 0 && a <= 999999 && b <= 999999;
    });
    const n = datos.length ? datos.length : cant(d, 4);  // con ejercicios propios, sólo esos
    for (let i = 0; i < n; i++) {
      let a, b, op;
      if (datos.length) {
        const x = datos[i];
        a = Number(x.a); b = Number(x.b); op = x.op === '-' || x.op === '−' ? '-' : '+';
        if (op === '-' && a < b) { const tmp = a; a = b; b = tmp; }
      } else {
        op = d.operacion === '+' || d.operacion === '-' ? d.operacion : (i % 2 ? '-' : '+');
        ({ a, b } = genV(op, lv));
      }
      const L = layoutV(a, b, op);
      out.push({
        s: { op, a, b, r: L.r, W: L.W, A: L.A, B: L.B, R: L.R, CO: L.CO, la: String(a).length, lb: String(b).length, sol: String(L.r) },
        e: { p: 0, res: Array(L.W).fill(''), car: Array(L.W + 1).fill(''), sel: 'r', err: 0 }
      });
    }
    return out;
  }

  const normC = x => (x === '0' || x == null ? '' : String(x));

  /* Operación en vertical paso a paso, como en el cuaderno.
     Suma: el niño escribe cuánto suma la columna; si pasa de 9 se ve cómo «me llevo una».
     Resta (método de los colegios españoles): «¿puedes quitar…?»; si no, el de arriba pasa a ser 1x
     y la llevada se suma abajo en la columna siguiente. */
  const VT = {
    es: { suma: 'Suma la columna de las {col}', resta: 'Resta en la columna de las {col}', puede: '¿Puedes quitar {b} a {a}?', si: 'Sí', no: 'No',
      noPuede: '{a} es menor que {b}: no se puede. Pongo un 1 delante: {a2}. Y me llevo una a la columna siguiente.',
      siPuede: '¡Muy bien! {a} es mayor o igual que {b}: sí se puede.', malDecide: 'Fíjate: ¿{a} es mayor o igual que {b}?',
      lleva: '¡Bien! Escribo el {u} abajo y me llevo {d}.', escribe: '¡Bien! Escribo el {u}.', baja: 'Bajo el {c} que me llevaba.',
      cero: '¡Bien! Es un 0 a la izquierda: no hace falta escribirlo.', mal: 'Casi. Vuelve a contar: {txt}', fin: '¡Operación terminada!',
      pistaSuma: 'Empieza en {a} y cuenta {b} más con los dedos.', pistaResta: 'Empieza en {b} y cuenta hasta llegar a {a}: lo que cuentas es el resultado.',
      llevo: 'me llevo', tuRespuesta: 'Tu respuesta' },
    ca: { suma: 'Suma la columna de les {col}', resta: 'Resta a la columna de les {col}', puede: 'Pots llevar {b} a {a}?', si: 'Sí', no: 'No',
      noPuede: '{a} és menor que {b}: no es pot. Pose un 1 davant: {a2}. I me n\'emporte una a la columna següent.',
      siPuede: 'Molt bé! {a} és major o igual que {b}: sí que es pot.', malDecide: 'Fixa\'t: {a} és major o igual que {b}?',
      lleva: 'Bé! Escric el {u} a baix i me n\'emporte {d}.', escribe: 'Bé! Escric el {u}.', baja: 'Baixe l\'{c} que me n\'emportava.',
      cero: 'Bé! És un 0 a l\'esquerra: no cal escriure\'l.', mal: 'Quasi. Torna a comptar: {txt}', fin: 'Operació acabada!',
      pistaSuma: 'Comença en {a} i compta {b} més amb els dits.', pistaResta: 'Comença en {b} i compta fins arribar a {a}: el que comptes és el resultat.',
      llevo: 'me n\'emporte', tuRespuesta: 'La teua resposta' },
    en: { suma: 'Add the {col} column', resta: 'Subtract in the {col} column', puede: 'Can you take {b} from {a}?', si: 'Yes', no: 'No',
      noPuede: '{a} is smaller than {b}: you can\'t. Put a 1 in front: {a2}. And carry one to the next column.',
      siPuede: 'Great! {a} is bigger than or equal to {b}: yes, you can.', malDecide: 'Look again: is {a} bigger than or equal to {b}?',
      lleva: 'Good! Write {u} below and carry {d}.', escribe: 'Good! Write {u}.', baja: 'Bring down the {c} you carried.',
      cero: 'Good! It is a 0 on the left: no need to write it.', mal: 'Almost. Count again: {txt}', fin: 'Sum finished!',
      pistaSuma: 'Start at {a} and count {b} more on your fingers.', pistaResta: 'Start at {b} and count up to {a}: what you count is the answer.',
      llevo: 'carry', tuRespuesta: 'Your answer' }
  };
  const tv = (k, v) => { const d = VT[window.PJPNI ? PJPNI.lang() : 'es'] || VT.es; let x = d[k] != null ? d[k] : VT.es[k]; if (v) x = x.replace(/\{(\w+)\}/g, (m, y) => (v[y] != null ? v[y] : m)); return x; };

  // Datos de la columna p: cifras, lo que me llevo y lo que hay que calcular
  function colV(s, e, p) {
    const a = p < s.la ? s.A[p] : null, b = p < s.lb ? s.B[p] : null, cin = p > 0 ? s.CO[p - 1] : 0;
    if (s.op === '+') return { a, b, cin, total: (a || 0) + (b || 0) + cin, soloLlevada: a === null && b === null };
    const sub = (b || 0) + cin, arriba = (a || 0) + (e.pres[p] ? 10 : 0);
    return { a, b, cin, sub, arriba, pedir: (a || 0) < sub, total: arriba - sub };
  }
  function expresion(s, e, p) {
    const c = colV(s, e, p);
    if (s.op === '+') return [c.a, c.b, c.cin || null].filter(x => x !== null).join(' + ');
    return c.arriba + ' − ' + (c.cin && c.b !== null ? '(' + c.b + ' + 1)' : c.sub);
  }
  // Prepara la columna nueva: salta lo automático (bajar la llevada final)
  function entrarColumna(idx, s, e) {
    e.ent = ''; e.fase = 'col';
    if (e.p >= s.W) return;
    const c = colV(s, e, e.p);
    if (s.op === '+' && c.soloLlevada) { e.res[e.p] = String(c.cin); e.msg = { txt: tv('baja', { c: c.cin }), ok: true }; e.p++; return entrarColumna(idx, s, e); }
    if (s.op === '-' && c.sub > 0) e.fase = 'decide';
  }

  function prepararV(idx, s, e) { if (e && !e.pres) { e.pres = []; e.ent = ''; entrarColumna(idx, s, e); } }
  function rVert(s, e, idx) {
    prepararV(idx, s, e);
    const W = s.W, p = Math.min(e.p, W), done = p >= W || e.respondida;
    const cols = []; for (let j = 0; j < W; j++) cols.push(W - 1 - j); // izquierda → derecha
    const cls = q => (done ? '' : q === p ? ' on' : q > p ? ' dim' : ' hecho');
    const row = (c, cells) => `<div class="pn-vrow ${c}">${cells.join('')}</div>`;
    // Fila de llevadas de la suma (encima)
    const carry = ['<span></span>'].concat(cols.map(q => `<span class="pn-vcar${cls(q)}">${s.op === '+' && e.car[q] ? '<b>1</b>' : ''}</span>`));
    const top = ['<span></span>'].concat(cols.map(q => `<span class="pn-vdig${cls(q)}">${s.op === '-' && e.pres[q] ? '<sup class="pn-pres">1</sup>' : ''}${q < s.la ? s.A[q] : ''}</span>`));
    const bot = [`<span class="pn-vsign">${s.op === '+' ? '+' : '−'}</span>`].concat(cols.map(q => `<span class="pn-vdig${cls(q)}">${q < s.lb ? s.B[q] : ''}${s.op === '-' && e.car[q] ? '<sub class="pn-mas1">+1</sub>' : ''}</span>`));
    const res = ['<span></span>'].concat(cols.map(q => `<span class="pn-vres${cls(q)}${q < p || done ? ' ok' : ''}">${q < p || done ? esc(e.res[q] || (done && s.R[q] != null ? String(s.R[q]) : '')) : q === p && e.fase === 'col' && e.ent ? '<i>' + esc(e.ent.slice(-1)) + '</i>' : ''}</span>`));
    const grid = `<div class="pn-vgrid pn-cuaderno" data-i="${idx}" style="--w:${W}">${row('c', carry)}${row('t', top)}${row('b', bot)}${row('r', res)}</div>`;
    if (done) return cab('vertical', t('vert.q')) + grid + msg(e);

    const c = colV(s, e, p), col = t('col.' + p);
    let panel;
    if (e.fase === 'decide') {
      panel = `<div class="pn-piensa"><p class="pn-piensa-tit">${esc(tv('resta', { col }))}</p><p class="pn-piensa-q">${esc(tv('puede', { a: c.a || 0, b: c.sub }))}</p>
        <div class="pn-sino">${btn('v_si', idx, tv('si'), 'primary')}${btn('v_no', idx, tv('no'), 'ghost')}</div></div>`;
    } else {
      const teclado = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(v => `<button type="button" class="pn-key" data-pn="v_dig" data-i="${idx}" data-v="${v}">${v}</button>`).join('');
      panel = `<div class="pn-piensa"><p class="pn-piensa-tit">${esc(tv(s.op === '+' ? 'suma' : 'resta', { col }))}</p>
        <p class="pn-piensa-op"><span>${esc(expresion(s, e, p))} =</span><span class="pn-piensa-caja" aria-label="${esc(tv('tuRespuesta'))}">${esc(e.ent)}</span></p></div>
        <div class="pn-keys">${teclado}<button type="button" class="pn-key alt" data-pn="v_del" data-i="${idx}" aria-label="${esc(t('clear'))}">⌫</button></div>
        <div class="pn-row">${btn('v_chk', idx, t('check'), 'primary')}${btn('v_hint', idx, t('hint'), 'ghost')}${btn('pn_show', idx, t('show'), 'ghost')}</div>`;
    }
    return cab('vertical', t('vert.q')) + grid + panel + msg(e);
  }

  const vCur = idx => { const s = cur(idx), e = st(idx); if (s && e) prepararV(idx, s, e); return { s, e }; };
  function avanzarV(idx, s, e) {
    e.p++; entrarColumna(idx, s, e);
    if (e.p >= s.W) { resolver(idx, e.err < 3, s.sol); return; }  // equivocarse y corregir también es aprender
    ref();
  }

  const VERT_ACT = {
    v_sel(idx) { vCur(idx); },
    v_dig(idx, v) {
      const { s, e } = vCur(idx); if (!s || !e || e.respondida || e.p >= s.W || e.fase !== 'col') return;
      if ((e.ent || '').length < 2) e.ent = (e.ent || '') + String(v);
      e.msg = null; ref();
    },
    v_del(idx) {
      const { s, e } = vCur(idx); if (!s || !e || e.respondida || e.fase !== 'col') return;
      e.ent = (e.ent || '').slice(0, -1); e.msg = null; ref();
    },
    v_si(idx) { VERT_ACT.v_decide(idx, true); },
    v_no(idx) { VERT_ACT.v_decide(idx, false); },
    v_decide(idx, dice) {
      const { s, e } = vCur(idx); if (!s || !e || e.respondida || e.fase !== 'decide') return;
      const p = e.p, c = colV(s, e, p);
      if (dice === !c.pedir) {
        if (c.pedir) { e.pres[p] = true; if (p + 1 < s.W) e.car[p + 1] = '1'; e.msg = { txt: tv('noPuede', { a: c.a || 0, b: c.sub, a2: (c.a || 0) + 10 }), ok: true }; }
        else e.msg = { txt: tv('siPuede', { a: c.a || 0, b: c.sub }), ok: true };
        e.fase = 'col'; e.ent = ''; return ref();
      }
      e.err++; e.msg = { txt: tv('malDecide', { a: c.a || 0, b: c.sub }), ok: false }; ref();
    },
    v_chk(idx) {
      const { s, e } = vCur(idx); if (!s || !e || e.respondida || e.p >= s.W) return;
      if (e.fase === 'decide') return;
      const p = e.p, c = colV(s, e, p);
      if (e.ent === '' || Number(e.ent) !== c.total) { e.err++; e.msg = { txt: tv('mal', { txt: expresion(s, e, p) }), ok: false }; return ref(); }
      if (s.op === '+') {
        e.res[p] = String(c.total % 10);
        if (c.total >= 10) { if (p + 1 < s.W) e.car[p + 1] = '1'; e.msg = { txt: tv('lleva', { u: c.total % 10, d: 1 }), ok: true }; }
        else e.msg = { txt: tv('escribe', { u: c.total }), ok: true };
      } else {
        if (s.R[p] === null) { e.res[p] = ''; e.msg = { txt: tv('cero'), ok: true }; }
        else { e.res[p] = String(c.total); e.msg = { txt: tv('escribe', { u: c.total }), ok: true }; }
      }
      avanzarV(idx, s, e);
    },
    v_hint(idx) {
      const { s, e } = vCur(idx); if (!s || !e || e.respondida || e.p >= s.W) return;
      const c = colV(s, e, e.p);
      const txt = e.fase === 'decide' ? tv('malDecide', { a: c.a || 0, b: c.sub })
        : s.op === '+' ? tv('pistaSuma', { a: (c.a || 0), b: (c.b || 0) + c.cin }) : tv('pistaResta', { a: c.arriba, b: c.sub });
      e.msg = { txt, ok: null }; ref();
    }
  };

  /* =========================================================
     4 · ÁBACO: poner un número / leer el número del ábaco
     ========================================================= */
  const candNum = (v, cols) => {
    const max = 10 ** cols - 1, c = new Set();
    [v + 1, v - 1, v + 10, v - 10, v + 100, v - 100].forEach(x => { if (x >= 1 && x <= max && x !== v) c.add(x); });
    const others = shuf([...c]).slice(0, 3), op = shuf([v].concat(others));
    return { op, cor: op.indexOf(v) };
  };

  function crearAbaco(d) {
    const out = [], cols = Math.min(4, Math.max(2, num(d.columnas, 3)));
    for (let i = 0; i < cant(d, 4); i++) {
      const modo = d.modo === 'poner' || d.modo === 'leer' ? d.modo : (i % 2 ? 'leer' : 'poner');
      const v = ri(10 ** (cols - 1), 10 ** cols - 1);
      const dg = String(v).padStart(cols, '0').split('').map(Number);
      const o = modo === 'leer' ? candNum(v, cols) : { op: null, cor: -1 };
      out.push({
        s: { modo, cols, n: v, op: o.op, cor: o.cor, sol: String(v) },
        e: { vals: modo === 'leer' ? dg : Array(cols).fill(0) }
      });
    }
    return out;
  }

  function rAbaco(s, e, idx) {
    const puedes = s.modo === 'poner' && !e.respondida;
    const varillas = arr(e.vals).map((val, j) => {
      let cuentas = '';
      for (let k = 0; k < 10; k++) {
        const on = (k < val ? ' on' : '') + (k === val && val < 10 ? ' corte' : '');
        cuentas += puedes
          ? `<button type="button" class="pn-bead${on}" data-pn="ab_bead" data-i="${idx}" data-v="${j}:${k}" aria-label="${esc(t('aba.bead') + ' ' + (k + 1) + ', ' + t('aba.c' + (s.cols - 1 - j)))}" aria-pressed="${k < val}"></button>`
          : `<span class="pn-bead${on}"></span>`;
      }
      return `<div class="pn-rod"><div class="pn-beads">${cuentas}</div>${puedes ? `<span class="pn-rval">${val}</span>` : ''}<span class="pn-rlab">${esc(t('aba.c' + (s.cols - 1 - j)))}</span></div>`;
    }).join('');
    const cuerpo = `<div class="pn-abaco" role="group" aria-label="${esc(t('aba.title'))}">${varillas}</div>`;
    if (s.modo === 'leer') return cab('abaco', t('aba.read')) + cuerpo + opts(idx, e, s.op, s.cor, 'pn_q', v => esc(String(v)), true) + msg(e);
    return cab('abaco', t('aba.set', { n: s.n })) + cuerpo + `<div class="pn-row">${btn('ab_chk', idx, t('check'), 'primary')}${btn('pn_show', idx, t('show'), 'ghost')}</div>` + msg(e);
  }

  const ABACO_ACT = {
    ab_bead(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const [j, k] = v.split(':').map(Number);
      e.vals[j] = k < e.vals[j] ? k : k + 1; // tocar una cuenta encendida la apaga (y las de arriba); tocar otra la enciende (y las de abajo)
      e.msg = null; ref();
    },
    ab_chk(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const val = e.vals.reduce((acc, x) => acc * 10 + x, 0);
      if (val === s.n) return resolver(idx, true, s.sol);
      e.msg = { k: 'aba.wrong', ok: false }; ref();
    }
  };

  /* =========================================================
     5 · CÁLCULO MENTAL
     ========================================================= */
  const CM_KINDS = ['suma', 'resta', 'mas10', 'menos10', 'doble', 'mitad', 'compl', 'x10', 'mult'];
  function genCM(kind, lv) {
    const big = lv >= 2;
    switch (kind) {
      case 'resta': { const a = ri(big ? 40 : 15, big ? 300 : 90), b = ri(1, a - 1); return { txt: t('cm.resta', { a, b }), ans: a - b }; }
      case 'mas10': { const a = ri(10, big ? 900 : 90); return { txt: t('cm.mas10', { a }), ans: a + 10 }; }
      case 'menos10': { const a = ri(11, big ? 900 : 90); return { txt: t('cm.menos10', { a }), ans: a - 10 }; }
      case 'doble': { const a = ri(2, big ? 250 : 50); return { txt: t('cm.doble', { a }), ans: 2 * a }; }
      case 'mitad': { const a = 2 * ri(1, big ? 250 : 50); return { txt: t('cm.mitad', { a }), ans: a / 2 }; }
      case 'compl': { const b = lv === 1 ? 10 : 100, a = ri(1, b - 1); return { txt: t('cm.compl', { a, b }), ans: b - a }; }
      case 'x10': { const a = ri(2, big ? 50 : 12); return { txt: t('cm.x10', { a }), ans: a * 10 }; }
      case 'mult': { const a = ri(2, 9), b = ri(2, big ? 12 : 6); return { txt: t('cm.mult', { a, b }), ans: a * b }; }
      default: { const a = ri(big ? 20 : 10, big ? 300 : 60), b = ri(big ? 10 : 2, big ? 200 : 40); return { txt: t('cm.suma', { a, b }), ans: a + b }; }
    }
  }

  function crearCalc(d) {
    const out = [], lv = nivel(d), datos = arr(d.ejercicios).filter(x => x && x.enunciado != null && num(x.respuesta, null) != null);
    if (datos.length) {
      datos.forEach(x => { const o = numOpts(Number(x.respuesta)); out.push({ s: { txt: String(x.enunciado), op: o.op, cor: o.cor, sol: String(x.respuesta) } }); });
      return out;
    }
    const tipos = arr(d.tipos).filter(k => CM_KINDS.includes(k));
    const pool = tipos.length ? tipos : CM_KINDS.filter(k => lv > 1 || k !== 'mult');
    for (let i = 0; i < cant(d, 5); i++) {
      const q = genCM(pick(pool), lv), o = numOpts(q.ans);
      out.push({ s: { txt: q.txt, op: o.op, cor: o.cor, sol: String(q.ans) } });
    }
    return out;
  }

  function rCalc(s, e, idx) {
    return cab('calculo_mental', t('cm.q')) + `<p class="pn-big">${esc(s.txt)}</p>` +
      opts(idx, e, s.op, s.cor, 'pn_q', v => esc(String(v)), true) + msg(e);
  }

  /* =========================================================
     6 · HORAS: leer el reloj, poner el reloj, sumar tiempo, duración
     ========================================================= */
  const fmt24 = m => pad2(Math.floor(m / 60) % 24) + ':' + pad2(m % 60);
  const fmt12 = m => (Math.floor(m / 60) % 12 || 12) + ':' + pad2(m % 60);
  const durFmt = m => { const h = Math.floor(m / 60), mm = m % 60; if (h && mm) return t('hora.dur.hm', { h, m: mm }); if (h) return t('hora.dur.h', { h }); return t('hora.dur.m', { m: mm }); };

  function clockSVG(h12, m) {
    let nums = '', ticks = '';
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; nums += `<text x="${(100 + 72 * Math.sin(a)).toFixed(1)}" y="${(100 - 72 * Math.cos(a) + 8).toFixed(1)}" text-anchor="middle">${i}</text>`; }
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, r1 = i % 5 ? 88 : 80;
      ticks += `<line class="${i % 5 ? 'tk' : 'tk5'}" x1="${(100 + r1 * Math.sin(a)).toFixed(1)}" y1="${(100 - r1 * Math.cos(a)).toFixed(1)}" x2="${(100 + 93 * Math.sin(a)).toFixed(1)}" y2="${(100 - 93 * Math.cos(a)).toFixed(1)}"/>`;
    }
    const ha = h12 * 30 + m * 0.5, ma = m * 6;
    return `<svg class="pn-clock" viewBox="0 0 200 200" role="img" aria-label="${esc(t('hora.clock'))}"><circle class="face" cx="100" cy="100" r="96"/>${ticks}${nums}` +
      `<line class="hand h" x1="100" y1="100" x2="100" y2="52" transform="rotate(${ha} 100 100)"/>` +
      `<line class="hand m" x1="100" y1="100" x2="100" y2="24" transform="rotate(${ma} 100 100)"/><circle class="pin" cx="100" cy="100" r="6"/></svg>`;
  }

  function crearHoras(d) {
    const lv = nivel(d), MODS = ['leer', 'poner', 'sumar', 'duracion'], out = [];
    const configReloj = ['digital', 'ambos'].includes(d.reloj) ? d.reloj : 'analogico';
    const pasos = lv === 1 ? [0, 30] : lv === 2 ? [0, 15, 30, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    const duraciones = lv === 1 ? [30, 60, 90, 120] : [15, 30, 45, 60, 75, 90, 120, 150];
    const ejercicios = arr(d.ejercicios).slice(0, 12);
    const cantidad = ejercicios.length || cant(d, 4);
    const parseHora = value => {
      const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(value || ''));
      return m ? Number(m[1]) * 60 + Number(m[2]) : null;
    };
    for (let i = 0; i < cantidad; i++) {
      const ejercicio = ejercicios[i] || {};
      const m = MODS.includes(ejercicio.modo) ? ejercicio.modo : MODS.includes(d.modo) ? d.modo : MODS[i % MODS.length];
      if (m === 'leer') {
        const tot = parseHora(ejercicio.hora) ?? ri(0, 11) * 60 + pick(pasos), analogMinutes = tot % 720;
        const answerMinutes = configReloj !== 'analogico' ? tot : analogMinutes, set = new Set([answerMinutes]);
        shuf([15, -15, 30, -30, 60, -60]).forEach(delta => {
          const value = answerMinutes + delta, max = configReloj !== 'analogico' ? 1440 : 720;
          if (set.size < 4 && value >= 0 && value < max) set.add(value);
        });
        const op = shuf([...set]);
        out.push({ s: { modo: m, h: Math.floor(analogMinutes / 60), m: analogMinutes % 60, digitalH: Math.floor(tot / 60), reloj: configReloj, op, cor: op.indexOf(answerMinutes), sol: configReloj !== 'analogico' ? fmt24(tot) : fmt12(analogMinutes) } });
      } else if (m === 'poner') {
        const tot = parseHora(ejercicio.hora) ?? ri(0, 11) * 60 + pick(pasos), reloj = tot % 720;
        const digital = configReloj !== 'analogico';
        const label = digital ? fmt24(tot) : fmt12(reloj);
        out.push({ s: { modo: m, h: Math.floor(reloj / 60), m: reloj % 60, digitalH: Math.floor(tot / 60), reloj: configReloj, label, sol: label }, e: { h: 0, m: 0 } });
      } else if (m === 'sumar') {
        const start = parseHora(ejercicio.hora) ?? ri(8, 19) * 60 + pick(pasos), dur = Math.max(1, num(ejercicio.duracion, pick(duraciones))), fin = start + dur, set = new Set([fin]);
        shuf([fin + 15, fin - 15, fin + 30, fin - 30, fin + 60]).forEach(x => { if (set.size < 4 && x > 0) set.add(x); });
        const op = shuf([...set]);
        out.push({ s: { modo: m, start, dur, reloj: configReloj, op, cor: op.indexOf(fin), sol: fmt24(fin) } });
      } else {
        const explicitStart = parseHora(ejercicio.inicio), explicitEnd = parseHora(ejercicio.fin);
        const hasDuration = explicitStart !== null && explicitEnd !== null && explicitStart !== explicitEnd;
        const start = hasDuration ? explicitStart : ri(8, 19) * 60 + pick(pasos), dur = hasDuration ? (explicitEnd - explicitStart + 1440) % 1440 : pick(duraciones), set = new Set([dur]);
        shuf([dur + 15, dur - 15, dur + 30, dur - 30, dur + 60]).forEach(x => { if (set.size < 4 && x > 0) set.add(x); });
        const op = shuf([...set]);
        out.push({ s: { modo: m, start, end: start + dur, op, cor: op.indexOf(dur), sol: durFmt(dur) } });
      }
    }
    return out;
  }

  function clockView(h, m, format, digitalHour = h) {
    const analog = format !== 'digital' ? clockSVG(h, m) : '';
    const digitalTime = fmt24(digitalHour * 60 + m);
    const digital = format !== 'analogico' ? `<div class="pn-digital-clock" aria-label="${esc(t('hora.digitalLabel', { h: digitalTime }))}">${esc(digitalTime)}</div>` : '';
    return analog + digital;
  }

  function rHoras(s, e, idx) {
    if (s.modo === 'leer') return cab('horas', t('hora.read')) + `<div class="pn-clockwrap">${clockView(s.h, s.m, s.reloj, s.digitalH)}</div>` + opts(idx, e, s.op, s.cor, 'pn_q', mn => esc(s.reloj === 'analogico' ? fmt12(mn) : fmt24(mn)), true) + msg(e);
    if (s.modo === 'sumar') return cab('horas', t('hora.end', { a: fmt24(s.start), d: durFmt(s.dur) })) + `<div class="pn-clockwrap">${clockView(Math.floor(s.start / 60) % 12, s.start % 60, s.reloj, Math.floor(s.start / 60) % 24)}</div>` + opts(idx, e, s.op, s.cor, 'pn_q', mn => esc(fmt24(mn)), true) + msg(e);
    if (s.modo === 'duracion') return cab('horas', t('hora.dur', { a: fmt24(s.start), b: fmt24(s.end) })) + opts(idx, e, s.op, s.cor, 'pn_q', dm => esc(durFmt(dm)), true) + msg(e);
    const h12 = e.h || 12;
    const textoAjuste = esc(t('hora.adjustHint')).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const ariaHint = key => esc(t(key).replace(/\*\*/g, ''));
    return cab('horas', t('hora.set', { h: s.label })) +
      `<div class="pn-clockwrap">${clockView(e.h, e.m, s.reloj, s.reloj === 'analogico' ? h12 : e.h)}</div>` +
      (s.reloj === 'analogico' ? `<div class="pn-digital" aria-live="polite">${h12}:${pad2(e.m)}</div>` : '') +
      `<div class="pn-tadj" role="group" aria-label="${esc(t('hora.adjustHint').replace(/\*\*/g, ''))}">` +
      `<div class="pn-adj"><span>${esc(t('hora.hour'))}</span><button type="button" class="pn-btn sm" data-pn="hr_adj" data-i="${idx}" data-v="h-" aria-label="${ariaHint('hint.clock.hourDown')}">−1</button><button type="button" class="pn-btn sm" data-pn="hr_adj" data-i="${idx}" data-v="h+" aria-label="${ariaHint('hint.clock.hourUp')}">+1</button></div>` +
      `<div class="pn-adj"><span>${esc(t('hora.min'))}</span><button type="button" class="pn-btn sm" data-pn="hr_adj" data-i="${idx}" data-v="m-" aria-label="${ariaHint('hint.clock.minuteDown')}">−5</button><button type="button" class="pn-btn sm" data-pn="hr_adj" data-i="${idx}" data-v="m+" aria-label="${ariaHint('hint.clock.minuteUp')}">+5</button></div>` +
      `</div>` +
      `<p class="pn-control-note">${textoAjuste}</p>` +
      `<div class="pn-row">${btn('hr_chk', idx, t('check'), 'primary')}${btn('pn_show', idx, t('show'), 'ghost')}</div>` + msg(e);
  }

  const HORAS_ACT = {
    hr_adj(idx, v) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const hours = s.reloj !== 'analogico' ? 24 : 12;
      if (v === 'h+') e.h = (e.h + 1) % hours;
      else if (v === 'h-') e.h = (e.h + hours - 1) % hours;
      else if (v === 'm+') e.m = (e.m + 5) % 60;
      else e.m = (e.m + 55) % 60;
      e.msg = null; ref();
    },
    hr_chk(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      if (e.h === (s.reloj === 'analogico' ? s.h : s.digitalH) && e.m === s.m) return resolver(idx, true, s.sol);
      e.msg = { k: 'hora.wrong', ok: false }; ref();
    }
  };

  function crearDados(d) {
    const out = [], custom = arr(d.ejercicios), cantidad = Math.min(12, Math.max(1, custom.length || cant(d, 5)));
    const ops = ['suma', 'resta', 'multiplicacion'];
    for (let i = 0; i < cantidad; i++) {
      const item = custom[i] || {};
      const operation = ops.includes(item.operacion) ? item.operacion : ops.includes(d.operacion) ? d.operacion : 'suma';
      const requestedFaces = arr(item.caras);
      const sides = operation === 'resta' ? 2 : requestedFaces.length
        ? Math.min(4, Math.max(2, requestedFaces.length))
        : Math.min(4, Math.max(2, Number(d.dados) || 2));
      let faces = requestedFaces.slice(0, sides).map(v => Math.max(1, Math.min(6, Math.floor(Number(v) || 1))));
      while (faces.length < sides) faces.push(ri(1, 6));
      if (operation === 'resta') faces.sort((a, b) => b - a);
      const answer = operation === 'resta' ? faces[0] - faces[1]
        : operation === 'multiplicacion' ? faces.reduce((a, b) => a * b, 1)
          : faces.reduce((a, b) => a + b, 0);
      const options = numOpts(answer, [1, -1, 2, -2, 3, -3, 5, -5]);
      out.push({ s: { operacion: operation, caras: faces, op: options.op, cor: options.cor, sol: String(answer) } });
    }
    return out;
  }

  const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
  const dadoSVG = n => `<svg class="pn-die" viewBox="0 0 100 100" role="img" aria-label="${esc(t('dice.face', { n }))}"><rect x="4" y="4" width="92" height="92" rx="18"/>${PIPS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join('')}</svg>`;
  const simboloOp = op => op === 'suma' ? '+' : op === 'resta' ? '−' : '×';
  function rDados(s, e, idx) {
    const expression = s.caras.join(` ${simboloOp(s.operacion)} `) + ' = ?';
    return cab('dados', t('dice.question')) + `<div class="pn-dice-area" role="group" aria-label="${esc(expression)}">${s.caras.map(dadoSVG).join('')}</div><p class="pn-dice-expression">${esc(expression)}</p>` +
      opts(idx, e, s.op, s.cor, 'pn_q', v => esc(v), true) + msg(e);
  }

  /* ---------- textos para lectura en voz alta ---------- */
  const TXT_A = {
    geometria: s => (s.modo === 'medir' ? t('geo.measure', { measure: t('geo.measure.' + s.medida) }) : s.modo === 'clasificar' ? t('geo.classify', { p: t(PROPS.find(p => p.id === s.prop).k) }) : s.modo === 'lados' ? t('geo.sides') : t('geo.identify')),
    dinero: s => (s.modo === 'pagar' ? t('din.pay', { p: eur(s.price) }) : s.modo === 'cambio' ? t('din.change', { paid: eur(s.paid), p: eur(s.price) }) : t('din.count')),
    vertical: () => t('vert.q'),
    abaco: s => (s.modo === 'leer' ? t('aba.read') : t('aba.set', { n: s.n })),
    calculo_mental: s => s.txt,
    horas: s => (s.modo === 'leer' ? t('hora.read') : s.modo === 'poner' ? t('hora.set', { h: s.label }) : s.modo === 'sumar' ? t('hora.end', { a: fmt24(s.start), d: durFmt(s.dur) }) : t('hora.dur', { a: fmt24(s.start), b: fmt24(s.end) })),
    dados: s => t('dice.question') + ': ' + s.caras.join(` ${simboloOp(s.operacion)} `)
  };

  /* ---------- registro ---------- */
  C.reg('geometria', { crear: crearGeo, render: rGeo, texto: s => TXT_A.geometria(s) });
  C.reg('dinero', { crear: crearDinero, render: rDinero, texto: s => TXT_A.dinero(s), act: {
    din_add(idx, v) { const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return; e.pago = arr(e.pago).concat([MONEY[Number(v)]]); e.msg = null; ref(); },
    din_quita(idx, v) { const e = st(idx); if (!e || e.respondida) return; e.pago = arr(e.pago).filter((_, j) => j !== Number(v)); e.msg = null; ref(); },
    din_clear(idx) { const e = st(idx); if (!e || e.respondida) return; e.pago = []; e.msg = null; ref(); },
    din_chk(idx) {
      const s = cur(idx), e = st(idx); if (!s || !e || e.respondida) return;
      const suma = arr(e.pago).reduce((a, b) => a + b, 0);
      if (suma === s.price) return resolver(idx, true, s.sol);
      e.msg = suma > s.price ? { k: 'din.over', ok: false } : { k: 'din.short', v: { v: eur(s.price - suma) }, ok: false };
      ref();
    }
  } });
  C.reg('vertical', { crear: crearVertical, render: rVert, texto: s => TXT_A.vertical(s), act: VERT_ACT });
  C.reg('abaco', { crear: crearAbaco, render: rAbaco, texto: s => TXT_A.abaco(s), act: ABACO_ACT });
  C.reg('calculo_mental', { crear: crearCalc, render: rCalc, texto: s => TXT_A.calculo_mental(s) });
  C.reg('horas', { crear: crearHoras, render: rHoras, texto: s => TXT_A.horas(s), act: HORAS_ACT });
  C.reg('dados', { crear: crearDados, render: rDados, texto: s => TXT_A.dados(s) });
})();
