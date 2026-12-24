/* Placeta Junior · tipos de actividad de lógica para Infantil:
   series_dibujos · intruso · parejas (iguales o contar) · cuadricula · laberinto
   Usa el núcleo de js/actividades/core.js y los dibujos de js/pj-dibujos.js. */
(function () {
  'use strict';
  const C = window.PJPNCore;
  if (!C) return;
  const { t, esc, arr, num, shuf, pick, st, cur, ref, resolver, msg, cab, opts } = C.h;
  const dib = (p, cls) => (window.PJDibujos ? window.PJDibujos.img(p, cls || 'lo-dib') : '') || esc(p);
  const precargados = new Set();
  function precargar(nombres) {
    if (typeof Image !== 'function' || !window.PJDibujos) return;
    nombres.forEach((n) => { const src = window.PJDibujos.src(n); if (src && !precargados.has(src)) { precargados.add(src); new Image().src = src; } });
  }
  const mayus = (v) => String(v || '').trim().toUpperCase();
  const lista = (v, def) => (arr(v).length ? arr(v).slice(0, 12) : def);
  // Barajado que no deja la fila como estaba
  const mezcla = (n) => { const i = Array.from({ length: n }, (_, k) => k); let o = shuf(i); if (n > 1 && o.every((v, k) => v === k)) o = o.slice(1).concat(o[0]); return o; };

  /* ---------- series con dibujos ---------- */
  // La serie dada es la parte visible; lo que falta se deduce repitiendo su periodo más corto.
  function periodo(s) { for (let p = 1; p < s.length; p++) if (s.every((x, i) => i < p || x === s[i - p])) return p; return s.length; }
  function crearSeries(d) {
    return lista(d.series, [{ serie: ['GATO', 'PATO', 'GATO', 'PATO'] }]).map((x) => {
      const serie = arr(x.serie).map(mayus), huecos = Math.max(1, Math.min(3, num(x.huecos, 1))), p = periodo(serie);
      const faltan = Array.from({ length: huecos }, (_, k) => serie[(serie.length + k) % p]);
      const piezas = [...new Set(serie)];
      if (piezas.length < 3) piezas.push(pick(['CASA', 'LUNA', 'ÁRBOL', 'TAZA'].filter((n) => !piezas.includes(n))));
      precargar(piezas);
      const op = shuf(piezas);
      return { s: { serie, faltan, op, cor: op.indexOf(faltan[0]), sol: faltan.join(', ').toLowerCase(), reintentar: true }, e: { puestas: [] } };
    });
  }
  function rSeries(s, e, idx) {
    const puestas = e.respondida ? s.faltan : arr(e.puestas);
    const fila = s.serie.map((n) => `<span class="lo-casilla">${dib(n)}</span>`).join('') +
      s.faltan.map((_, k) => `<span class="lo-casilla hueco${k === puestas.length ? ' toca' : ''}">${puestas[k] ? dib(puestas[k]) : '?'}</span>`).join('');
    const botones = `<div class="lo-opciones">${s.op.map((n, j) => `<button type="button" class="lo-opcion${arr(e.malas).includes(j) ? ' mal' : ''}" data-pn="lo_serie" data-i="${idx}" data-v="${j}" aria-label="${esc(n.toLowerCase())}"${e.respondida ? ' disabled' : ''}>${dib(n)}</button>`).join('')}</div>`;
    return cab('series_dibujos', t('lo.q.series')) + `<div class="lo-caja"><div class="lo-fila${s.serie.length + s.faltan.length > 6 ? ' larga' : ''}">${fila}</div></div>` + botones + msg(e);
  }
  C.act.lo_serie = (idx, v) => {
    const s = cur(idx), e = st(idx);
    if (!s || !e || e.respondida) return;
    const j = Number(v), k = e.puestas.length;
    if (s.op[j] !== s.faltan[k]) { e.malas = [j]; e.fallos = (e.fallos || 0) + 1; e.msg = { k: 'tryagain', ok: false }; return ref(); }
    e.puestas = e.puestas.concat(s.op[j]); e.malas = []; e.msg = null;
    if (e.puestas.length === s.faltan.length) return resolver(idx, !e.fallos, s.sol);
    ref();
  };

  /* ---------- el intruso ---------- */
  function crearIntruso(d) {
    return lista(d.rondas, [{ igual: 'MANZANA', distinto: 'GLOBO', total: 6 }]).map((r) => {
      const igual = mayus(r.igual), espejo = !!r.espejo, distinto = espejo ? igual : mayus(r.distinto);
      const total = Math.max(4, Math.min(12, num(r.total, 6))), cor = Math.floor(Math.random() * total);
      precargar([igual, distinto]);
      return { s: { igual, distinto, espejo, total, cor, sol: espejo ? t('lo.mirrored') : distinto.toLowerCase(), reintentar: true } };
    });
  }
  function rIntruso(s, e, idx) {
    const items = Array.from({ length: s.total }, (_, j) => j);
    return cab('intruso', t('lo.q.intruso')) + `<div class="lo-intruso" style="--col:${s.total > 8 || s.total === 6 ? 3 : 4}">` +
      opts(idx, e, items, s.cor, 'pn_q', (j) => `<span class="${j === s.cor && s.espejo ? 'lo-espejo' : ''}">${dib(j === s.cor ? s.distinto : s.igual)}</span>`) + '</div>' + msg(e);
  }

  /* ---------- parejas: dibujos iguales o números con su cantidad ---------- */
  function crearParejas(d) {
    const modo = d.modo === 'contar' ? 'contar' : 'iguales';
    return lista(d.rondas, [['MANZANA', 'GATO', 'PEZ']]).map((r) => {
      const claves = [...new Set(arr(r).map((x) => (modo === 'contar' ? Math.max(1, Math.min(9, num(x, 1))) : mayus(x))))].slice(0, 4);
      if (modo === 'iguales') precargar(claves);
      return { s: { modo, claves, abajo: mezcla(claves.length), sol: '' }, e: { sel: null, hechas: [] } };
    });
  }
  const puntos = (n) => `<span class="lo-puntos" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
  function rParejas(s, e, idx) {
    const carta = (k, arriba) => {
      const v = s.claves[k], hecha = arr(e.hechas).includes(k);
      const dentro = s.modo === 'contar' ? (arriba ? `<b>${v}</b>` : puntos(v)) : dib(v);
      const nombre = s.modo === 'contar' ? String(v) : String(v).toLowerCase();
      return `<button type="button" class="lo-carta${hecha ? ' hecha' : ''}${arriba && e.sel === k ? ' on' : ''}${!arriba && e.mala === k ? ' mal' : ''}" data-par="${k}" data-pn="${arriba ? 'lo_a' : 'lo_b'}" data-i="${idx}" data-v="${k}" aria-label="${esc(nombre)}"${hecha || e.respondida ? ' disabled' : ''}>${dentro}</button>`;
    };
    return cab(s.modo === 'contar' ? 'contar' : 'parejas', t(s.modo === 'contar' ? 'lo.q.contar' : 'lo.q.parejas')) +
      `<div class="lo-parejas"><div class="lo-fila">${s.claves.map((_, k) => carta(k, true)).join('')}</div><div class="lo-fila">${s.abajo.map((k) => carta(k, false)).join('')}</div></div>` + msg(e);
  }
  C.act.lo_a = (idx, v) => { const e = st(idx); if (!e || e.respondida) return; e.sel = Number(v); e.mala = null; e.msg = null; ref(); };
  C.act.lo_b = (idx, v) => {
    const s = cur(idx), e = st(idx), k = Number(v);
    if (!s || !e || e.respondida) return;
    if (e.sel == null) { e.msg = { k: 'lo.first', ok: null }; return ref(); }
    if (e.sel !== k) { e.mala = k; e.fallos = (e.fallos || 0) + 1; e.msg = { k: 'tryagain', ok: false }; return ref(); }
    e.hechas = e.hechas.concat(k); e.sel = null; e.mala = null; e.msg = null;
    if (window.pjSonido) window.pjSonido.clic?.();
    if (e.hechas.length === s.claves.length) return resolver(idx, !e.fallos, s.sol);
    ref();
  };

  /* ---------- cuadrícula 3×3: cada dibujo una vez por fila y por columna ---------- */
  function crearCuadricula(d) {
    return lista(d.rondas, [['ESTRELLA', 'FLOR', 'GLOBO']]).map((r) => {
      const d3 = shuf(arr(r).map(mayus)).slice(0, 3), giro = pick([1, 2]);
      const celdas = Array.from({ length: 9 }, (_, i) => d3[(Math.floor(i / 3) * giro + (i % 3)) % 3]);
      const hueco = Math.floor(Math.random() * 9), op = shuf(d3);
      precargar(d3);
      return { s: { celdas, hueco, op, cor: op.indexOf(celdas[hueco]), sol: celdas[hueco].toLowerCase(), reintentar: true } };
    });
  }
  function rCuadricula(s, e, idx) {
    return cab('cuadricula', t('lo.q.cuadricula')) +
      `<div class="lo-caja"><div class="lo-rejilla">${s.celdas.map((n, i) => `<span class="lo-casilla${i === s.hueco ? ' hueco toca' : ''}">${i === s.hueco && !e.respondida ? '?' : dib(n)}</span>`).join('')}</div></div>` +
      '<div class="lo-intruso" style="--col:3">' + opts(idx, e, s.op, s.cor, 'pn_q', (n) => `<span aria-label="${esc(n.toLowerCase())}">${dib(n)}</span>`) + '</div>' + msg(e);
  }

  /* ---------- laberinto ---------- */
  const DIR = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dy, bit propio, bit de la vecina
  function generar(n) {
    const abiertas = new Array(n * n).fill(0), visto = new Set([0]), pila = [0];
    while (pila.length) {
      const c = pila[pila.length - 1], x = c % n, y = Math.floor(c / n);
      const libres = DIR.filter(([dx, dy]) => x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n && !visto.has(c + dx + dy * n));
      if (!libres.length) { pila.pop(); continue; }
      const [dx, dy, a, b] = pick(libres), v = c + dx + dy * n;
      abiertas[c] |= a; abiertas[v] |= b; visto.add(v); pila.push(v);
    }
    return abiertas;
  }
  // Casillas que se recorren en línea recta desde «de» hasta «a» sin atravesar paredes (o null)
  function camino(abiertas, n, de, a) {
    for (const [dx, dy, bit] of DIR) {
      let c = de; const paso = [];
      while (abiertas[c] & bit) { c += dx + dy * n; paso.push(c); if (c === a) return paso; }
    }
    return null;
  }
  function crearLaberinto(d) {
    const n = Math.max(3, Math.min(7, num(d.lado, 4)));
    return Array.from({ length: Math.max(1, Math.min(8, num(d.cantidad, 3))) }, () => ({ s: { n, abiertas: generar(n), sol: '' }, e: { pos: 0, rastro: [0] } }));
  }
  const centro = (c, n) => [(c % n) * 100 + 50, Math.floor(c / n) * 100 + 50];
  function rLaberinto(s, e, idx) {
    const n = s.n, lado = n * 100, paredes = [];
    s.abiertas.forEach((m, c) => {
      const x = (c % n) * 100, y = Math.floor(c / n) * 100;
      if (!(m & 1)) paredes.push(`M${x} ${y}h100`);
      if (!(m & 8)) paredes.push(`M${x} ${y}v100`);
    });
    paredes.push(`M0 ${lado}h${lado}`, `M${lado} 0v${lado}`);
    const [px, py] = centro(e.pos, n), [mx, my] = centro(n * n - 1, n);
    const rastro = e.rastro.map((c) => centro(c, n).join(' ')).join(' L');
    const celdas = s.abiertas.map((_, c) => `<rect x="${(c % n) * 100}" y="${Math.floor(c / n) * 100}" width="100" height="100" fill="transparent" data-pn="lo_lab" data-i="${idx}" data-v="${c}"/>`).join('');
    const flecha = (k, nombre, giro) => `<button type="button" class="lo-flecha ${nombre}" data-pn="lo_paso" data-i="${idx}" data-v="${k}" aria-label="${esc(t('lo.' + nombre))}"${e.respondida ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${giro}deg)"><path d="M12 4l8 9h-5v7H9v-7H4z" fill="currentColor"/></svg></button>`;
    return cab('laberinto', t('lo.q.laberinto')) +
      `<div class="lo-caja"><svg class="lo-lab" viewBox="-8 -8 ${lado + 16} ${lado + 16}" role="img" aria-label="${esc(t('lo.q.laberinto'))}">
        <circle class="lo-meta" cx="${mx}" cy="${my}" r="26"/><path class="lo-rastro" d="M${rastro}"/><path class="lo-pared" d="${paredes.join('')}"/>
        <circle class="lo-yo" cx="${px}" cy="${py}" r="28"/>${celdas}</svg></div>
      <div class="lo-mando">${flecha(0, 'up', 0)}${flecha(3, 'left', -90)}${flecha(2, 'down', 180)}${flecha(1, 'right', 90)}</div>` + msg(e);
  }
  function avanzar(idx, paso) {
    const s = cur(idx), e = st(idx);
    paso.forEach((c) => { const ya = e.rastro.indexOf(c); if (ya > -1) e.rastro = e.rastro.slice(0, ya + 1); else e.rastro = e.rastro.concat(c); e.pos = c; });
    if (e.pos === s.n * s.n - 1) return resolver(idx, true, s.sol);
    ref();
  }
  C.act.lo_lab = (idx, v) => {
    const s = cur(idx), e = st(idx);
    if (!s || !e || e.respondida) return;
    const paso = camino(s.abiertas, s.n, e.pos, Number(v));
    if (paso) avanzar(idx, paso);
  };
  C.act.lo_paso = (idx, v) => {
    const s = cur(idx), e = st(idx);
    if (!s || !e || e.respondida) return;
    const [dx, dy, bit] = DIR[Number(v)];
    if (s.abiertas[e.pos] & bit) avanzar(idx, [e.pos + dx + dy * s.n]);
  };
  // Arrastrar la ficha con el dedo
  let arrastrando = false;
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('pointerdown', (ev) => { arrastrando = !!ev.target?.closest?.('.lo-lab'); });
    ['pointerup', 'pointercancel'].forEach((n) => document.addEventListener(n, () => { arrastrando = false; }));
    document.addEventListener('pointermove', (ev) => {
      if (!arrastrando) return;
      const r = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-pn="lo_lab"]');
      if (r) C.act.lo_lab(Number(r.getAttribute('data-i')), r.getAttribute('data-v'));
    });
  }

  const texto = (k) => () => t('lo.q.' + k);
  C.reg('series_dibujos', { crear: crearSeries, render: rSeries, texto: texto('series') });
  C.reg('intruso', { crear: crearIntruso, render: rIntruso, texto: texto('intruso') });
  C.reg('parejas', { crear: crearParejas, render: rParejas, texto: (s) => t(s.modo === 'contar' ? 'lo.q.contar' : 'lo.q.parejas') });
  C.reg('cuadricula', { crear: crearCuadricula, render: rCuadricula, texto: texto('cuadricula') });
  C.reg('laberinto', { crear: crearLaberinto, render: rLaberinto, texto: texto('laberinto') });
})();
