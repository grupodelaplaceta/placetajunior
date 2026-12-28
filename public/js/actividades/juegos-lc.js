/* Placeta Junior · Motores de juego para T4–T6 y Botxifra (B1–B27).
   Se registran en PJCorreccion: mismas reglas de dos intentos, puntos, guía, voz y paso automático. */
(function (g) {
  'use strict';
  const C = g.PJCorreccion;
  const COLORES = { R: '#F04F6E', A: '#2F7BFF', Y: '#FFC400', G: '#12C894' };
  const FLECHA = { U: '↑', D: '↓', L: '←', R: '→' };
  // Flechas dibujadas: los emojis de flecha no salen en todos los dispositivos
  const GIRO = { U: 0, R: 90, D: 180, L: 270 };
  const flecha = (d) => `<svg viewBox="0 0 24 24" width="28" height="28" role="img" aria-label="${FLECHA[d]}" style="transform:rotate(${GIRO[d]}deg)"><path d="M12 20V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  // «img:NOMBRE|texto» se pinta con el dibujo propio de Placeta Junior
  const rotulo = (a, v) => { const m = /^img:([^|]+)\|(.*)$/.exec(v); return m ? `${g.PJDibujos ? m[1].split('+').map((n) => g.PJDibujos.img(n, 'lc-mini')).join('') : ''}${m[2] ? `<span>${a.esc(m[2])}</span>` : ''}` : a.esc(v); };
  const PASO = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  const G = (es, ca, eu, en) => ({ es, ca, eu, en });
  const DIR = G('Flechas', 'Fletxes', 'Geziak', 'Arrows');
  const recorre = (inicio, prog) => prog.split('').reduce((r, d) => { const [x, y] = r[r.length - 1]; r.push([x + PASO[d][0], y + PASO[d][1]]); return r; }, [inicio]);

  /* ---------- dibujos propios de cada juego ---------- */
  function grafica(a, datos) {
    const max = Math.max(1, ...datos.map((d) => d[1]));
    return `<div class="lc-grafica">${datos.map(([n, v], i) => `<div><b>${v}</b><i style="height:${Math.round(v / max * 110) + 4}px;background:${Object.values(COLORES)[i % 4]}"></i><span>${a.esc(n)}</span></div>`).join('')}</div>`;
  }
  function visual(a, v) {
    if (!v) return '';
    if (v.grande) return `<div class="lc-palabra">${rotulo(a, v.grande)}</div>`;
    if (v.grafica) return grafica(a, v.grafica);
    if (v.tarjetas) return `<div class="lc-fila">${v.tarjetas.map((t) => `<div class="lc-web"><b>${a.esc(t[0])}</b>${t.slice(1).map((l) => `<span>${a.esc(l)}</span>`).join('')}</div>`).join('')}</div>`;
    if (v.lineas) return `<div class="lc-carta">${v.lineas.map((l) => `<span>${a.esc(l)}</span>`).join('')}</div>`;
    if (v.duo) return `<div class="lc-duo"><span>🤖</span><span>🐱</span></div>`;
    if (v.bolsa) return `<div class="lc-bolsa">${Object.entries(v.bolsa).map(([c, n]) => `<i style="background:${COLORES[c]}"></i>`.repeat(n)).join('')}</div>`;
    return '';
  }
  // Tras responder «la bolsa», se sacan 12 bolas en proporción y se ve el gráfico
  function sorteo(a, bolsa, nombres) {
    const total = Object.values(bolsa).reduce((t, n) => t + n, 0);
    return `<div class="lc-grafica">${Object.entries(bolsa).map(([c, n], i) => { const v = Math.round(n / total * 12); return `<div><b>${v}</b><i class="lc-crece" style="height:${v * 9 + 4}px;background:${COLORES[c]};animation-delay:${i * .25}s"></i><span>${a.esc(nombres[i] || '')}</span></div>`; }).join('')}</div>`;
  }

  /* ---------- elegir ---------- */
  C.reg('bx_elegir', {
    guia: G('Mira y toca una respuesta.', 'Mira i toca una resposta.', 'Begiratu eta ukitu erantzun bat.', 'Look and tap an answer.'),
    valido: (x) => Array.isArray(x.opciones) && x.correcta != null,
    estado: (x, barajar) => ({ orden: barajar(x.opciones.map((_, i) => i)) }),
    cuerpo(s, e, a) {
      const x = s.x;
      const extra = e.respondida && x.visual && x.visual.bolsa ? sorteo(a, x.visual.bolsa, x.opciones) : '';
      return `${visual(a, x.visual)}<div class="lc-fila">${e.orden.map((i) => a.btn('opcion', [i], rotulo(a, x.opciones[i]), 'grande' + (e.respondida && i === x.correcta ? ' buena' : ''), e.respondida ? 'disabled' : '')).join('')}</div>${extra}`;
    },
    comprobar: () => null,
    on: { opcion(s, e, i) { C.on.puntuarDirecto(i === s.x.correcta, s.x.opciones[s.x.correcta]); } }
  });

  /* ---------- número ---------- */
  C.reg('bx_numero', {
    guia: G('Escribe el número y comprueba.', 'Escriu el número i comprova.', 'Idatzi zenbakia eta egiaztatu.', 'Write the number and check.'),
    valido: (x) => Number.isFinite(x.respuesta),
    cuerpo(s, e, a) {
      return `${visual(a, s.x.visual)}<div class="lc-fila"><input id="lc-campo" class="lc-campo corto" type="text" inputmode="numeric" autocomplete="off" value="${a.esc(e.valor)}" oninput="PJCorreccion.on.escribir(this.value)" onkeydown="PJCorreccion.on.tecla(event)" ${e.respondida ? 'disabled' : ''}>${s.x.unidad ? `<b class="lc-unidad">${a.esc(s.x.unidad)}</b>` : ''}</div>${a.ok()}`;
    },
    comprobar(s, e) {
      const v = String(e.valor).trim().replace(',', '.');
      if (!v) return ['vacio', ''];
      return [Math.abs(Number(v) - s.x.respuesta) <= (s.x.margen || 0) ? 'bien' : 'mal', String(s.x.respuesta)];
    }
  });

  /* ---------- colocar cada cosa en su sitio ---------- */
  C.reg('bx_colocar', {
    guia: G('1. Mira la ficha naranja. 2. Toca su sitio.', '1. Mira la fitxa taronja. 2. Toca el seu lloc.', '1. Begiratu fitxa laranjari. 2. Ukitu bere lekua.', '1. Look at the orange card. 2. Tap its place.'),
    valido: (x) => Array.isArray(x.items) && Array.isArray(x.destinos),
    estado: (x, barajar) => ({ cola: barajar(x.items.map((_, i) => i)), puestos: {}, fallosItem: 0 }),
    cuerpo(s, e, a) {
      const x = s.x, sig = e.cola[0];
      return `${visual(a, x.visual)}${e.respondida ? '' : `<div class="lc-actual">${rotulo(a, x.items[sig][0])}</div><p class="lc-quedan">${x.items.length - e.cola.length + 1}/${x.items.length}</p>`}
        <div class="lc-destinos">${x.destinos.map((d, j) => a.btn('poner', [j], `<b>${a.esc(d)}</b>${x.items.map((it, i) => (e.puestos[i] === j ? `<small>${rotulo(a, it[0])}</small>` : '')).join('')}`, 'destino', e.respondida ? 'disabled' : '')).join('')}</div>`;
    },
    comprobar: () => null,
    on: {
      poner(s, e, j) {
        const i = e.cola[0], bien = s.x.items[i][1] === j;
        if (C.paso(e, bien)) { e.puestos[i] = j; e.cola.shift(); e.fallosItem = 0; }
        else if (++e.fallosItem >= 2) { e.puestos[i] = s.x.items[i][1]; e.cola.shift(); e.fallosItem = 0; }
        if (!e.cola.length) C.terminar(e);
        C.on.repintar();
      }
    }
  });

  /* ---------- marcar todo lo que cumple ---------- */
  C.reg('bx_marcar', {
    guia: G('1. Toca todas las que valen. 2. Comprueba.', '1. Toca totes les que valen. 2. Comprova.', '1. Ukitu balio duten guztiak. 2. Egiaztatu.', '1. Tap all that fit. 2. Check.'),
    valido: (x) => Array.isArray(x.partes),
    estado: () => ({ marcas: [] }),
    cuerpo(s, e, a) {
      return `${visual(a, s.x.visual)}<div class="lc-fila">${s.x.partes.map(([t, mal], i) => a.btn('marcar', [i], a.esc(t), 'palabra' + (e.respondida && mal ? ' buena' : e.marcas.includes(i) ? ' marcada' : ''), e.respondida ? 'disabled' : '')).join('')}</div>${a.ok()}`;
    },
    comprobar(s, e) {
      if (!e.marcas.length) return ['vacio', ''];
      const bien = s.x.partes.every(([, mal], i) => !!mal === e.marcas.includes(i));
      return [bien ? 'bien' : 'mal', s.x.partes.filter((p) => p[1]).map((p) => p[0]).join(' · ')];
    },
    on: { marcar(s, e, i) { e.marcas = e.marcas.includes(i) ? e.marcas.filter((v) => v !== i) : e.marcas.concat(i); C.on.repintar(); } }
  });

  /* ---------- pintar casillas como el modelo ---------- */
  const rejilla = (cols, celdas, cls) => `<div class="lc-rejilla ${cls || ''}" style="grid-template-columns:repeat(${cols},1fr);--c:${cols}">${celdas}</div>`;
  C.reg('bx_pintar', {
    guia: G('1. Elige un color. 2. Toca las casillas como en el modelo. 3. Comprueba.', '1. Tria un color. 2. Toca les caselles com al model. 3. Comprova.', '1. Aukeratu kolore bat. 2. Ukitu laukiak ereduan bezala. 3. Egiaztatu.', '1. Pick a colour. 2. Tap the squares as in the model. 3. Check.'),
    valido: (x) => Array.isArray(x.modelo),
    estado: (x) => ({ pintadas: x.modelo.join('').split('').map(() => '.'), color: x.modelo.join('').replace(/\./g, '')[0] }),
    cuerpo(s, e, a) {
      const x = s.x, cols = x.modelo[0].length, plano = x.modelo.join('').split('');
      const colores = [...new Set(plano.filter((c) => c !== '.'))];
      const nombre = (i) => (x.coordenadas ? String.fromCharCode(65 + i % cols) + (Math.floor(i / cols) + 1) : String(i + 1));
      const celda = (c, i, activa) => (activa
        ? a.btn('pintar', [i], x.coordenadas ? `<span>${nombre(i)}</span>` : '', 'celda', `style="background:${COLORES[c] || '#fff'}" aria-label="${nombre(i)}" ${e.respondida ? 'disabled' : ''}`)
        : `<i style="background:${COLORES[c] || '#fff'}">${x.coordenadas ? `<span>${nombre(i)}</span>` : ''}</i>`);
      return `${rejilla(cols, plano.map((c, i) => celda(c, i, false)).join(''), 'modelo')}${rejilla(cols, e.pintadas.map((c, i) => celda(c, i, true)).join(''))}
        <div class="lc-fila">${colores.map((c) => a.btn('color', [`'${c}'`], '', 'color' + (e.color === c ? ' sel' : ''), `style="background:${COLORES[c]}" aria-label="${c}" ${e.respondida ? 'disabled' : ''}`)).join('')}</div>${a.ok()}`;
    },
    comprobar(s, e) {
      if (e.pintadas.every((c) => c === '.')) return ['vacio', ''];
      return [e.pintadas.join('') === s.x.modelo.join('') ? 'bien' : 'mal', '↑'];
    },
    on: {
      color(s, e, c) { e.color = c; C.on.repintar(); },
      pintar(s, e, i) { e.pintadas[i] = e.pintadas[i] === e.color ? '.' : e.color; C.on.repintar(); }
    }
  });

  /* ---------- tocar una casilla (programas y coordenadas) ---------- */
  C.reg('bx_casilla', {
    guia: G('Sigue las pistas y toca la casilla.', 'Segueix les pistes i toca la casella.', 'Jarraitu arrastoei eta ukitu laukia.', 'Follow the clues and tap the square.'),
    valido: (x) => Array.isArray(x.meta),
    cuerpo(s, e, a) {
      const x = s.x, celdas = [];
      for (let r = 0; r < x.filas; r++) for (let c = 0; c < x.cols; c++) {
        const meta = x.meta[0] === c && x.meta[1] === r, ini = x.inicio && x.inicio[0] === c && x.inicio[1] === r;
        const txt = e.respondida && meta ? (x.premio || '⭐') : ini ? '🤖' : x.coordenadas ? `<span>${String.fromCharCode(65 + c)}${r + 1}</span>` : '';
        celdas.push(a.btn('tocar', [c, r], txt, 'celda' + (e.respondida && meta ? ' premio' : ''), e.respondida ? 'disabled' : ''));
      }
      const prog = x.programa ? `<div class="lc-programa" aria-label="${DIR[s.lang]}">${x.programa.split('').map((d, i) => `<span style="animation-delay:${i * .12}s">${flecha(d)}</span>`).join('')}</div>` : '';
      return `${prog}${rejilla(x.cols, celdas.join(''))}`;
    },
    comprobar: () => null,
    on: { tocar(s, e, c, r) { const x = s.x; C.on.puntuarDirecto(c === x.meta[0] && r === x.meta[1], x.coordenadas ? String.fromCharCode(65 + x.meta[0]) + (x.meta[1] + 1) : '⭐'); } }
  });

  /* ---------- encuentra el fallo del programa ---------- */
  C.reg('bx_programa', {
    guia: G('1. Toca la flecha que está mal. 2. Elige la buena. 3. Ejecuta.', '1. Toca la fletxa que està malament. 2. Tria la bona. 3. Executa.', '1. Ukitu gaizki dagoen gezia. 2. Aukeratu ona. 3. Exekutatu.', '1. Tap the wrong arrow. 2. Pick the right one. 3. Run.'),
    valido: (x) => !!x.programa && Array.isArray(x.meta),
    estado: (x) => ({ prog: x.programa, sel: null }),
    cuerpo(s, e, a) {
      const x = s.x, ruta = recorre(x.inicio, e.prog), fin = ruta[ruta.length - 1], celdas = [];
      for (let r = 0; r < x.filas; r++) for (let c = 0; c < x.cols; c++) {
        const meta = x.meta[0] === c && x.meta[1] === r;
        const bot = e.ejecutado ? fin[0] === c && fin[1] === r : x.inicio[0] === c && x.inicio[1] === r;
        const camino = e.ejecutado && ruta.some((p) => p[0] === c && p[1] === r);
        celdas.push(`<i class="${camino ? 'camino' : ''}">${bot ? '🤖' : meta ? '⭐' : ''}</i>`);
      }
      return `${rejilla(x.cols, celdas.join(''))}<div class="lc-programa">${e.prog.split('').map((d, i) => a.btn('elegir', [i], flecha(d), e.sel === i ? 'marcada' : '', e.respondida ? 'disabled' : '')).join('')}</div>
        ${e.sel != null && !e.respondida ? `<div class="lc-fila lc-cambio">${Object.keys(FLECHA).map((d) => a.btn('cambiar', [`'${d}'`], flecha(d), 'grande')).join('')}</div>` : ''}${a.ok()}`;
    },
    comprobar(s, e) {
      e.ejecutado = true;
      const r = recorre(s.x.inicio, e.prog), f = r[r.length - 1];
      return [f[0] === s.x.meta[0] && f[1] === s.x.meta[1] ? 'bien' : 'mal', s.x.bueno.split('').map((d) => FLECHA[d]).join(' ')];
    },
    on: {
      elegir(s, e, i) { e.sel = i; e.ejecutado = false; C.on.repintar(); },
      cambiar(s, e, d) { e.prog = e.prog.slice(0, e.sel) + d + e.prog.slice(e.sel + 1); e.sel = null; e.ejecutado = false; C.on.repintar(); }
    }
  });

  /* ---------- unir puntos para formar la figura ---------- */
  const lados = (p) => p.map((v, i) => [String(v), String(p[(i + 1) % p.length])].sort().join('-')).sort().join(' ');
  C.reg('bx_puntos', {
    guia: G('Toca los puntos en orden, como en el modelo, y comprueba.', 'Toca els punts en ordre, com al model, i comprova.', 'Ukitu puntuak ordenan, ereduan bezala, eta egiaztatu.', 'Tap the dots in order, as in the model, then check.'),
    valido: (x) => Array.isArray(x.figura),
    estado: () => ({ puntos: [] }),
    cuerpo(s, e, a) {
      const x = s.x, P = (p) => `${p[0] * 50 + 25},${p[1] * 50 + 25}`, w = x.cols * 50, h = x.filas * 50;
      const todos = [];
      for (let r = 0; r < x.filas; r++) for (let c = 0; c < x.cols; c++) todos.push([c, r]);
      return `<svg class="lc-modelo-svg" viewBox="0 0 ${w} ${h}" width="${w / 2}" aria-label="Modelo"><polygon points="${x.figura.map(P).join(' ')}" fill="#FFE3C2" stroke="#FF8A00" stroke-width="7"/></svg>
        <div class="lc-lienzo" style="aspect-ratio:${x.cols}/${x.filas}"><svg viewBox="0 0 ${w} ${h}"><${e.puntos.length === x.figura.length ? 'polygon' : 'polyline'} points="${e.puntos.map(P).join(' ')}" fill="rgba(124,58,237,.18)" stroke="#7C3AED" stroke-width="6"/></svg>
        ${todos.map(([c, r]) => a.btn('punto', [c, r], '', 'punto' + (e.puntos.some((p) => p[0] === c && p[1] === r) ? ' marcada' : ''), `style="left:${(c + .5) / x.cols * 100}%;top:${(r + .5) / x.filas * 100}%" aria-label="${c + 1},${r + 1}" ${e.respondida ? 'disabled' : ''}`)).join('')}</div>${a.ok()}`;
    },
    comprobar(s, e) {
      if (e.puntos.length < 3) return ['vacio', ''];
      const bien = lados(e.puntos) === lados(s.x.figura);
      const r = [bien ? 'bien' : 'mal', '↑'];
      if (!bien) e.puntos = [];
      return r;
    },
    on: { punto(s, e, c, r) { if (!e.puntos.some((p) => p[0] === c && p[1] === r)) e.puntos.push([c, r]); C.on.repintar(); } }
  });

  /* ---------- ¿quién es? ---------- */
  function cara(p) {
    return `<svg viewBox="0 0 60 60" width="62" height="62" aria-hidden="true"><circle cx="30" cy="34" r="20" fill="#FFD7B5"/><path d="M10 32C8 6 52 6 50 32C42 20 20 20 10 32Z" fill="${p.pelo}"/><circle cx="23" cy="36" r="2.5" fill="#1D1744"/><circle cx="37" cy="36" r="2.5" fill="#1D1744"/><path d="M23 45q7 5 14 0" stroke="#1D1744" stroke-width="2.5" fill="none" stroke-linecap="round"/>${p.gafas ? '<g fill="none" stroke="#1D1744" stroke-width="2"><circle cx="23" cy="36" r="6"/><circle cx="37" cy="36" r="6"/><path d="M29 36h2"/></g>' : ''}${p.gorra ? '<path d="M13 20C16 2 44 2 47 20L56 22v3H13Z" fill="#2F7BFF"/>' : ''}</svg>`;
  }
  C.reg('bx_quien', {
    guia: G('Lee las pistas y toca a quien NO puede ser.', 'Llegeix les pistes i toca qui NO pot ser.', 'Irakurri arrastoak eta ukitu ezin DENA izan.', 'Read the clues and tap who it can NOT be.'),
    valido: (x) => Array.isArray(x.personas),
    estado: () => ({ fuera: [] }),
    cuerpo(s, e, a) {
      const x = s.x;
      return `<div class="lc-carta">${x.pistas.map((p) => `<span>🔎 ${a.esc(p)}</span>`).join('')}</div><div class="lc-fila">${x.personas.map((p, i) => a.btn('descartar', [i], `${cara(p)}<small>${a.esc(p.n)}</small>`, 'persona' + (e.fuera.includes(i) ? ' fuera' : '') + (e.respondida && i === x.correcta ? ' buena' : ''), e.respondida || e.fuera.includes(i) ? 'disabled' : '')).join('')}</div>`;
    },
    comprobar: () => null,
    on: {
      descartar(s, e, i) {
        if (C.paso(e, i !== s.x.correcta)) e.fuera.push(i);
        if (e.fuera.length === s.x.personas.length - 1) C.terminar(e);
        C.on.repintar();
      }
    }
  });

  /* ---------- crear el gráfico ---------- */
  C.reg('bx_barras', {
    guia: G('Sube cada barra hasta su número con + y −, y comprueba.', 'Puja cada barra fins al seu número amb + i −, i comprova.', 'Igo barra bakoitza bere zenbakira + eta − bidez, eta egiaztatu.', 'Raise each bar to its number with + and −, then check.'),
    valido: (x) => Array.isArray(x.datos),
    estado: (x) => ({ alturas: x.datos.map(() => 0) }),
    cuerpo(s, e, a) {
      const x = s.x;
      return `<table class="lc-tabla">${x.datos.map(([n, v]) => `<tr><th>${a.esc(n)}</th><td>${v}</td></tr>`).join('')}</table>
        <div class="lc-grafica crea">${x.datos.map(([n], i) => `<div><b>${e.alturas[i]}</b><i style="height:${e.alturas[i] * 14 + 4}px;background:${Object.values(COLORES)[i % 4]}"></i><span>${a.esc(n)}</span>${a.btn('subir', [i, 1], '+', '', e.respondida ? 'disabled' : '')}${a.btn('subir', [i, -1], '−', '', e.respondida ? 'disabled' : '')}</div>`).join('')}</div>${a.ok()}`;
    },
    comprobar(s, e) {
      if (e.alturas.every((v) => !v)) return ['vacio', ''];
      return [s.x.datos.every((d, i) => d[1] === e.alturas[i]) ? 'bien' : 'mal', s.x.datos.map((d) => d[0] + ': ' + d[1]).join(' · ')];
    },
    on: { subir(s, e, i, d) { e.alturas[i] = Math.max(0, Math.min(10, e.alturas[i] + d)); C.on.repintar(); } }
  });

  /* ---------- crucigrama ---------- */
  // La primera palabra va en horizontal y las demás la cruzan en vertical, separadas entre sí
  function trazar(palabras) {
    const base = palabras[0].w.toUpperCase(), usadas = [];
    const cruces = palabras.slice(1).map((p) => {
      const w = p.w.toUpperCase();
      for (let c = 0; c < base.length; c++) {
        const i = w.indexOf(base[c]);
        if (i >= 0 && usadas.every((u) => Math.abs(u - c) >= 2)) { usadas.push(c); return { w, c, r: -i }; }
      }
      return null;
    });
    if (cruces.some((x) => !x)) return null;
    const min = Math.min(0, ...cruces.map((x) => x.r));
    return [{ w: base, c: 0, r: -min, h: true }].concat(cruces.map((x) => ({ w: x.w, c: x.c, r: x.r - min, h: false })));
  }
  C.reg('bx_crucigrama', {
    guia: G('1. Toca una pista. 2. Escribe la palabra. 3. Comprueba.', '1. Toca una pista. 2. Escriu la paraula. 3. Comprova.', '1. Ukitu arrasto bat. 2. Idatzi hitza. 3. Egiaztatu.', '1. Tap a clue. 2. Write the word. 3. Check.'),
    valido: (x) => Array.isArray(x.palabras) && !!trazar(x.palabras),
    estado: () => ({ sel: 0, hechas: [], fallosItem: 0 }),
    cuerpo(s, e, a) {
      const x = s.x, L = trazar(x.palabras), cols = Math.max(...L.map((p) => p.c + (p.h ? p.w.length : 1))), filas = Math.max(...L.map((p) => p.r + (p.h ? 1 : p.w.length)));
      const M = {};
      L.forEach((p, k) => p.w.split('').forEach((ch, i) => {
        const key = (p.r + (p.h ? 0 : i)) + ',' + (p.c + (p.h ? i : 0));
        M[key] = M[key] || { n: '', ch: '', sel: false };
        if (!i) M[key].n += (M[key].n ? '·' : '') + (k + 1);
        if (e.hechas.includes(k)) M[key].ch = ch;
        if (k === e.sel) M[key].sel = true;
      }));
      let celdas = '';
      for (let r = 0; r < filas; r++) for (let c = 0; c < cols; c++) { const m = M[r + ',' + c]; celdas += m ? `<i class="letra${m.sel && !e.respondida ? ' sel' : ''}"><sup>${m.n}</sup>${a.esc(m.ch)}</i>` : '<i class="vacia"></i>'; }
      const pista = (p, k) => `<b>${k + 1}</b>${p.dibujo && g.PJDibujos ? g.PJDibujos.img(p.dibujo, 'lc-mini') : `<span>${a.esc(p.pista)}</span>`}`;
      return `${rejilla(cols, celdas, 'cruci')}<div class="lc-fila">${x.palabras.map((p, k) => a.btn('pista', [k], pista(p, k), 'pista' + (e.sel === k ? ' marcada' : '') + (e.hechas.includes(k) ? ' buena' : ''), e.hechas.includes(k) ? 'disabled' : '')).join('')}</div>
        ${e.respondida ? '' : `<input id="lc-campo" class="lc-campo" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="${x.palabras[e.sel].w.length}" placeholder="${x.palabras[e.sel].w.length}" value="${a.esc(e.valor)}" oninput="PJCorreccion.on.escribir(this.value)" onkeydown="PJCorreccion.on.tecla(event)">`}${a.ok()}`;
    },
    comprobar(s, e) {
      const w = s.x.palabras[e.sel].w;
      const res = C.evaluar(e.valor, [w]);
      if (res === 'vacio') return null;
      if (res === 'casi') { e.msg = 'casi'; return null; }
      const bien = C.paso(e, res === 'bien');
      if (bien || ++e.fallosItem >= 2) {
        e.hechas.push(e.sel); e.valor = ''; e.fallosItem = 0;
        const sig = s.x.palabras.findIndex((_, k) => !e.hechas.includes(k));
        if (sig < 0) C.terminar(e); else { e.sel = sig; if (bien) e.msg = ''; }
      }
      return null;
    },
    on: { pista(s, e, k) { e.sel = k; e.valor = ''; C.on.repintar(); } }
  });

  /* ---------- historia a medida ---------- */
  C.reg('bx_huecos', {
    guia: G('Toca la palabra que va en el hueco naranja.', 'Toca la paraula que va al buit taronja.', 'Ukitu hutsune laranjan doan hitza.', 'Tap the word that goes in the orange gap.'),
    valido: (x) => Array.isArray(x.partes),
    estado: () => ({ hechos: 0, fallosItem: 0 }),
    cuerpo(s, e, a) {
      const x = s.x, huecos = x.partes.filter((p) => typeof p !== 'string');
      let n = 0;
      const texto = x.partes.map((p) => {
        if (typeof p === 'string') return a.esc(p);
        const k = n++;
        return k < e.hechos ? `<b class="lc-puesta">${a.esc(p.o[0])}</b>` : `<b class="lc-hueco-h${k === e.hechos ? ' ahora' : ''}">${a.esc(p.tipo)}</b>`;
      }).join('');
      const h = huecos[e.hechos];
      if (h && (!e.ops || e.opsDe !== e.hechos)) { e.ops = a.barajar(h.o.map((_, i) => i)); e.opsDe = e.hechos; }
      return `<p class="lc-cuento">${texto}</p>${h ? `<div class="lc-fila">${e.ops.map((i) => a.btn('poner', [i], a.esc(h.o[i]), 'grande')).join('')}</div>` : ''}`;
    },
    comprobar: () => null,
    on: {
      // La primera opción de cada hueco es la válida; se barajan al mostrarlas
      poner(s, e, i) {
        const total = s.x.partes.filter((p) => typeof p !== 'string').length;
        if (C.paso(e, i === 0) || ++e.fallosItem >= 2) { e.hechos++; e.fallosItem = 0; }
        if (e.hechos >= total) C.terminar(e);
        C.on.repintar();
      }
    }
  });

  C.on.repintar = () => renderPantalla();
  C.on.puntuarDirecto = (bien, solucion) => C.on.directo(bien ? 'bien' : 'mal', solucion);

  function css() {
    if (document.getElementById('bx-css')) return;
    const st = document.createElement('style'); st.id = 'bx-css';
    st.textContent = `
.lc-grafica{display:flex;gap:14px;align-items:flex-end;justify-content:center;background:#fff;border-radius:16px;padding:12px 16px}
.lc-grafica>div{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:54px;font:800 15px PJLetra,system-ui;color:#1D1744}
.lc-grafica i{display:block;width:34px;border-radius:8px 8px 0 0;transition:height .25s}
.lc-crece{animation:lc-crece .7s ease-out both;transform-origin:bottom}
@keyframes lc-crece{from{transform:scaleY(0)}}
.lc-grafica.crea .lc-ficha{min-height:44px;width:48px}
.lc-tabla{border-collapse:collapse;background:#fff;border-radius:12px;font:800 17px PJLetra,system-ui;color:#1D1744}.lc-tabla th,.lc-tabla td{padding:6px 16px;border-bottom:2px solid #E9E2FF;text-align:left}
.lc-web,.lc-carta{display:flex;flex-direction:column;gap:6px;background:#fff;border-radius:16px;padding:12px 16px;box-shadow:0 0 0 2px #D9CCFF;font:600 16px/1.35 PJLetra,system-ui;color:#1D1744;max-width:420px}
.lc-web{flex:1 1 220px}.lc-web b{font-size:18px}
.lc-bolsa{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;width:210px;padding:18px;border-radius:30px 30px 90px 90px;background:#E9E2FF;border-top:8px solid #7C3AED}
.lc-bolsa i{width:30px;height:30px;border-radius:50%;animation:lc-flota 2s ease-in-out infinite}.lc-bolsa i:nth-child(odd){animation-delay:.4s}
.lc-duo{display:flex;gap:40px;font-size:56px}.lc-duo span{animation:lc-mueve 1.6s ease-in-out infinite alternate}
@keyframes lc-mueve{from{transform:translateX(-22px)}to{transform:translateX(22px)}}
.lc-actual{display:flex;flex-direction:column;align-items:center;gap:4px;font:900 24px PJLetra,system-ui;background:#FF8A00;color:#1D1744;border-radius:16px;padding:14px 22px;text-align:center;animation:lc-flota 1.8s ease-in-out infinite}
.lc-quedan{margin:0;font:800 14px PJLetra,system-ui;color:#4A4270}
.lc-destinos{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;width:100%}
.lc-destinos .destino{flex:1 1 130px;max-width:220px;display:flex;flex-direction:column;gap:6px;align-items:center;min-height:84px;border:3px dashed #7C3AED;box-shadow:none}
.lc-destinos small{display:block;font:700 14px PJLetra,system-ui;background:#DDF7EC;border-radius:8px;padding:3px 8px}
.lc-ficha.buena{background:#12C894!important;color:#0B2E21;box-shadow:none;opacity:1!important}
.lc-rejilla{display:grid;gap:4px;width:min(100%,calc(var(--c)*58px));background:#D9CCFF;padding:4px;border-radius:14px}
.lc-rejilla>*{aspect-ratio:1;border-radius:8px;background:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;font-style:normal;position:relative}
.lc-rejilla .lc-ficha.celda{min-width:0;min-height:0;padding:0;box-shadow:none;opacity:1;font-size:24px}
.lc-rejilla span{font:800 12px PJLetra,system-ui;color:#4A4270}
.lc-rejilla.modelo{width:min(60%,calc(var(--c)*30px));gap:2px}
.lc-rejilla i.camino{background:#DDF7EC}
.lc-rejilla .premio{animation:lc-entra .5s cubic-bezier(.2,.9,.3,2) both;background:#FFF3C4!important}
.lc-ficha.color{width:58px;height:58px;border-radius:50%}.lc-ficha.color.sel{box-shadow:0 0 0 5px #1D1744;transform:scale(1.12)}
.lc-programa{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;font-size:30px}.lc-programa>span{background:#fff;border-radius:12px;padding:4px 8px;animation:lc-entra .4s both}
.lc-lienzo{position:relative;width:min(100%,280px);background:#fff;border-radius:16px}.lc-lienzo svg{position:absolute;inset:0;width:100%;height:100%}
.lc-lienzo .lc-ficha.punto{position:absolute;width:30px;height:30px;min-width:0;min-height:0;padding:0;margin:-15px;border-radius:50%;background:#D9CCFF;box-shadow:none;opacity:1}
.lc-lienzo .lc-ficha.punto.marcada{background:#7C3AED}
.lc-ficha.persona{display:flex;flex-direction:column;align-items:center;gap:2px}.lc-ficha.persona.fuera{opacity:.25;transform:scale(.85) rotate(-6deg)}
.lc-rejilla.cruci{background:none;gap:2px;width:min(100%,calc(var(--c)*44px))}.lc-rejilla.cruci .vacia{background:none}
.lc-rejilla.cruci .letra{box-shadow:inset 0 0 0 2px #7C3AED;font:900 20px PJLetra,system-ui;color:#1D1744}.lc-rejilla.cruci .sel{background:#FFF3E0}
.lc-rejilla.cruci sup{position:absolute;left:3px;top:1px;font-size:9px}
.lc-ficha.pista{display:flex;align-items:center;gap:8px;font-size:16px}.lc-mini{width:46px;height:46px}
.lc-cuento{margin:0;font:700 22px/2 PJLetra,system-ui;color:#1D1744;text-align:center;max-width:560px}
.lc-hueco-h{display:inline-block;padding:0 12px;border-radius:10px;border:3px dashed #C9B8FF;font-size:15px;color:#4A4270}
.lc-hueco-h.ahora{border-color:#FF8A00;background:#FFF3E0;animation:lc-llama 1.3s ease-in-out infinite}
.lc-cuento b{margin:0 4px}
.lc-puesta{background:#DDF7EC;border-radius:8px;padding:0 8px;animation:lc-entra .4s both}
.lc-campo.corto{width:150px}.lc-unidad{font:900 24px PJLetra,system-ui;color:#1D1744}`;
    document.head.appendChild(st);
  }
  // Los estilos se cargan con la primera pantalla de juego
  for (const k of Object.keys(C.REG)) { const f = C.REG[k].cuerpo; C.REG[k].cuerpo = (s, e, a) => { css(); return f(s, e, a); }; }
})(window);
