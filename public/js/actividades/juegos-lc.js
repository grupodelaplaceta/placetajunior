/* Placeta Junior · Motores de juego para T4–T6 y Botxifra (B1–B47).
   Se registran en PJCorreccion: mismas reglas de dos intentos, puntos, guía, voz y paso automático. */
(function (g) {
  'use strict';
  const C = g.PJCorreccion;
  const COLORES = { R: '#F04F6E', A: '#2F7BFF', Y: '#FFC400', G: '#12C894' };
  const FLECHA = { U: '↑', D: '↓', L: '←', R: '→' };
  // Flechas dibujadas: los emojis de flecha no salen en todos los dispositivos
  const GIRO = { U: 0, R: 90, D: 180, L: 270 };
  const flecha = (d) => `<svg viewBox="0 0 24 24" width="28" height="28" role="img" aria-label="${FLECHA[d]}" style="transform:rotate(${GIRO[d]}deg)"><path d="M12 20V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  // Símbolos propios, cada uno con su color: «ico:NOMBRE|texto»
  const ICONOS = {
    imagen: ['#1565C0', 'M3 5h18v14H3z M3 17l5-5 4 4 3-3 6 6 M15.5 9h.01'],
    sonido: ['#C2500A', 'M9 18V6l11-2v12 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
    texto: ['#0B7A52', 'M6 3h9l4 4v14H6z M9 8h3 M9 12h7 M9 16h7'],
    video: ['#B00D4E', 'M3 5h18v14H3z M10 9l5 3-5 3z'],
    memoria: ['#0B7A52', 'M3 7h18v9H3z M6 16v3 M10 16v3 M14 16v3 M18 16v3 M7 10h.01 M12 10h.01 M17 10h.01'],
    energia: ['#C2500A', 'M13 2L4 14h7l-1 8 9-12h-7z'],
    ventilador: ['#1565C0', 'M12 12c-1-5 0-9 3-9s3 5-3 9 M12 12c5-1 9 0 9 3s-5 3-9-3 M12 12c1 5 0 9-3 9s-3-5 3-9 M12 12c-5 1-9 0-9-3s5-3 9 3'],
    calcula: ['#7C3AED', 'M5 3h14v18H5z M8 7h8 M9 12h.01 M12 12h.01 M15 12h.01 M9 16h.01 M12 16h.01 M15 16h.01'],
    disco: ['#0B7A52', 'M4 5h16v14H4z M4 14h16 M8 16.5h.01'],
    pantalla: ['#1565C0', 'M3 4h18v13H3z M8 21h8 M12 17v4'],
    teclado: ['#C2500A', 'M2 7h20v11H2z M6 11h.01 M10 11h.01 M14 11h.01 M18 11h.01 M8 15h8'],
    procesador: ['#7C3AED', 'M7 7h10v10H7z M10 3v4 M14 3v4 M10 17v4 M14 17v4 M3 10h4 M3 14h4 M17 10h4 M17 14h4'],
    raton: ['#1D1744', 'M7 8a5 5 0 0 1 10 0v8a5 5 0 0 1-10 0z M12 3v7'],
    altavoz: ['#1D1744', 'M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6 M19 7a8 8 0 0 1 0 10'],
    micro: ['#1D1744', 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0 M12 18v3'],
    impresora: ['#1D1744', 'M7 8V3h10v5 M7 17H3V8h18v9h-4 M7 14h10v7H7z'],
    entrada: ['#1565C0', 'M14 4h6v16h-6 M3 12h11 M10 8l4 4-4 4'],
    salida: ['#C2500A', 'M10 4H4v16h6 M9 12h11 M16 8l4 4-4 4'],
    arriba: ['#7C3AED', 'M4 3h16v18H4z M8 7h8'], medio: ['#0B7A52', 'M4 3h16v18H4z M8 12h8'], abajo: ['#C2500A', 'M4 3h16v18H4z M8 17h8'],
    izquierda: ['#0B7A52', 'M3 4h18v16H3z M7 8v8'], centro: ['#7C3AED', 'M3 4h18v16H3z M12 8v8'], derecha: ['#1565C0', 'M3 4h18v16H3z M17 8v8']
  };
  const TONOS = ['#7C3AED', '#C2500A', '#0B7A52', '#1565C0'];
  const icono = (n) => `<svg class="lc-ico" viewBox="0 0 24 24" aria-hidden="true" style="color:${ICONOS[n][0]}"><path d="${ICONOS[n][1]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  // Archivo dibujado: hoja con la esquina doblada y la extensión bien grande, sin color que chive la respuesta
  const archivo = (a, v) => { const p = v.lastIndexOf('.'); return `<span class="lc-doc"><b>${a.esc(v.slice(p))}</b></span><span>${a.esc(v.slice(0, p))}<strong>${a.esc(v.slice(p))}</strong></span>`; };

  // «img:NOMBRE|texto» se pinta con el dibujo propio de Placeta Junior
  const rotulo = (a, v) => { const i = /^ico:([^|]+)\|(.*)$/.exec(v); if (i) return `${icono(i[1])}<span>${a.esc(i[2])}</span>`; if (/^doc:/.test(v)) return archivo(a, v.slice(4)); const m = /^img:([^|]+)\|(.*)$/.exec(v); return m ? `${g.PJDibujos ? m[1].split('+').map((n) => g.PJDibujos.img(n, 'lc-mini')).join('') : ''}${m[2] ? `<span>${a.esc(m[2])}</span>` : ''}` : a.esc(v); };
  const PASO = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  const G = (es, ca, eu, en) => ({ es, ca, eu, en });
  const DIR = G('Flechas', 'Fletxes', 'Geziak', 'Arrows');
  const recorre = (inicio, prog) => prog.split('').reduce((r, d) => { const [x, y] = r[r.length - 1]; r.push([x + PASO[d][0], y + PASO[d][1]]); return r; }, [inicio]);

  /* ---------- orientación: cada dirección tiene su color, su flecha y su palabra ---------- */
  const NOMBRE = { U: G('Arriba', 'Amunt', 'Gora', 'Up'), D: G('Abajo', 'Avall', 'Behera', 'Down'), L: G('Izquierda', 'Esquerra', 'Ezkerra', 'Left'), R: G('Derecha', 'Dreta', 'Eskuina', 'Right') };
  const TONO = { U: '#7C3AED', D: '#C2500A', L: '#0B7A52', R: '#1565C0' };
  const VISTA = { R: 0, D: 1, L: 2, U: 3 }; // vistas de PJCandela
  const AYUDA_DIR = G('Cada lado tiene su color. La flecha va hacia el lado de su mismo color.', 'Cada costat té el seu color. La fletxa va cap al costat del mateix color.', 'Alde bakoitzak bere kolorea du. Gezia kolore bereko aldera doa.', 'Each side has its colour. The arrow goes to the side with the same colour.');
  const PASO_MS = 480;
  const ficha = (s, d, i) => `<b class="lc-dir" style="background:${TONO[d]}">${i == null ? '' : `<em>${i + 1}</em>`}${flecha(d)}<small>${NOMBRE[d][s.lang]}</small></b>`;
  const marco = (s, x, tablero) => `<p class="lc-pauta">${AYUDA_DIR[s.lang]}</p><div class="lc-marco">${['U', 'L', 'R', 'D'].map((d) => `<div class="lc-lado ${d}" style="background:${TONO[d]}">${flecha(d)}<span>${NOMBRE[d][s.lang]}</span></div>`).join('')}<div class="lc-centro" style="--c:${x.cols}">${tablero}</div></div>`;
  const sitio = (x, p) => `left:${p[0] / x.cols * 100}%;top:${p[1] / x.filas * 100}%`;
  function candela(x, p, d) {
    const dib = g.PJCandela ? `<svg viewBox="-50 -52 100 98" aria-hidden="true">${g.PJCandela.figura(d ? VISTA[d] : 1)}</svg>` : '🧒';
    return `<span class="lc-candela" role="img" aria-label="Candela" style="${sitio(x, p)};width:${100 / x.cols}%;height:${100 / x.filas}%">${dib}<i class="lc-mira ${d || ''}" style="--t:${d ? TONO[d] : 'transparent'}"></i></span>`;
  }
  // Candela camina paso a paso, gira hacia donde va y se enciende la flecha que está cumpliendo
  function caminar(x, prog) {
    requestAnimationFrame(() => {
      const c = document.querySelector('.lc-candela');
      if (!c) return;
      let [cx, cy] = x.inicio;
      prog.split('').forEach((d, i) => setTimeout(() => {
        if (!c.isConnected) return;
        cx = Math.max(0, Math.min(x.cols - 1, cx + PASO[d][0])); cy = Math.max(0, Math.min(x.filas - 1, cy + PASO[d][1]));
        c.style.left = cx / x.cols * 100 + '%'; c.style.top = cy / x.filas * 100 + '%';
        if (g.PJCandela) g.PJCandela.mirar(c, VISTA[d]);
        const m = c.querySelector('.lc-mira'); m.className = 'lc-mira ' + d; m.style.setProperty('--t', TONO[d]);
        document.querySelectorAll('.lc-programa .lc-dir').forEach((f, k) => f.parentNode.classList.toggle('andando', k === i));
      }, 300 + i * PASO_MS));
    });
  }
  // Dónde pintar a Candela: en la salida mientras camina; al final cuando ya ha llegado
  function andando(e, x, prog) {
    const ruta = recorre(x.inicio, prog), fin = ruta[ruta.length - 1];
    if (e.andado !== prog) { e.andado = prog; e.desde = Date.now(); }
    if (Date.now() - e.desde < 150) { caminar(x, prog); return [x.inicio, prog[0]]; }
    return [[Math.max(0, Math.min(x.cols - 1, fin[0])), Math.max(0, Math.min(x.filas - 1, fin[1]))], prog[prog.length - 1]];
  }

  /* ---------- mensajes dibujados: noticia, anuncio, opinión, chat, clave, página web, obra ---------- */
  const dib = (n, cls) => (g.PJDibujos ? n.split('+').map((k) => g.PJDibujos.img(k, cls || 'lc-mini')).join('') : '');
  function mensaje(a, m) {
    const T = (v) => a.esc(v || '');
    if (m.m === 'noticia') return `<div class="lc-msj noticia"><header><i>?</i><span>???</span></header><h4>${T(m.titular)}</h4><div class="foto">${dib(m.dibujo, 'lc-grande')}</div><div class="pie">↗ ${T(m.boton)}</div></div>`;
    if (m.m === 'anuncio') return `<div class="lc-msj anuncio"><h4>${T(m.titular)}</h4><div class="foto">${dib(m.dibujo, 'lc-grande')}<b class="precio">${T(m.precio)}</b></div><div class="pie">🛒 ${T(m.boton)}</div></div>`;
    if (m.m === 'opinion') return `<div class="lc-msj opinion"><h4>💭 ${T(m.texto)}</h4><div class="foto">${dib(m.dibujo, 'lc-grande')}</div></div>`;
    if (m.m === 'chat') return `<div class="lc-msj chat"><header><i>${T(m.avatar)}</i><span>${T(m.quien)}</span></header>${m.dibujo ? `<div class="burbuja">${dib(m.dibujo, 'lc-grande')}</div>` : ''}<div class="burbuja">${T(m.texto)}</div></div>`;
    if (m.m === 'clave') return `<div class="lc-msj clave"><div class="candado">🔒</div><div class="campo">••••••••</div></div>`;
    if (m.m === 'obra') return `<div class="lc-msj obra"><div class="foto">${m.dibujo ? dib(m.dibujo, 'lc-grande') : `<span class="nota">${T(m.icono)}</span>`}</div><div class="pie">✍️ ${T(m.firma)}</div></div>`;
    return `<div class="lc-msj web"><header><u></u><u></u><u></u><span>${T(m.titulo)}</span></header><div class="foto">${dib(m.dibujo, 'lc-grande')}</div>${m.filas.map((f) => `<p><i>${T(f[0])}</i>${T(f[1])}</p>`).join('')}</div>`;
  }

  /* ---------- dibujos propios de cada juego ---------- */
  function grafica(a, datos) {
    const max = Math.max(1, ...datos.map((d) => d[1]));
    return `<div class="lc-grafica">${datos.map(([n, v], i) => `<div><b>${v}</b><i style="height:${Math.round(v / max * 110) + 4}px;background:${Object.values(COLORES)[i % 4]}"></i><span>${a.esc(n)}</span></div>`).join('')}</div>`;
  }
  const bombilla = (on) => `<svg class="lc-luz" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" fill="${on ? '#FFC400' : '#E4E0F0'}" stroke="#1D1744" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 20h6M10.5 22.5h3" stroke="#1D1744" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  function visual(a, v) {
    if (!v) return '';
    if (v.bits) return `<div class="lc-bits">${v.bits.split('').map((b, i) => `<div class="bit${b === '1' ? ' on' : ''}">${bombilla(b === '1')}<b>${2 ** (v.bits.length - 1 - i)}</b><em>${b}</em></div>`).join('')}</div>`;
    if (v.msj) return `<div class="lc-mensajes">${[].concat(v.msj).map((m) => mensaje(a, m)).join('')}</div>`;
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
      const largas = x.opciones.some((o) => String(o).replace(/^img:[^|]+\|/, '').length > 14);
      const tres = !largas && x.opciones.length === 3 && x.opciones.every((o) => String(o).replace(/^img:[^|]+\|/, '').length <= 6);
      return `${visual(a, x.visual)}<div class="lc-fila lc-opciones${largas || (x.opciones.length === 3 && !tres) ? ' una' : ''}${tres ? ' tres' : ''}">${e.orden.map((i) => a.btn('opcion', [i], rotulo(a, x.opciones[i]), 'grande' + (e.respondida && i === x.correcta ? ' buena' : ''), e.respondida ? 'disabled' : '')).join('')}</div>${extra}`;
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
        <div class="lc-destinos n${x.destinos.length}${x.carpetas ? ' carpetas' : ''}">${x.destinos.map((d, j) => {
          const ic = /^ico:([^|]+)\|/.exec(d), tono = ic ? ICONOS[ic[1]][0] : TONOS[j % 4];
          const dentro = x.items.map((it, i) => (e.puestos[i] === j ? `<small>${rotulo(a, it[0])}</small>` : '')).join('');
          return a.btn('poner', [j], `<b>${rotulo(a, d)}</b>${dentro}`, 'destino', `style="--tono:${tono}" ${e.respondida ? 'disabled' : ''}`);
        }).join('')}</div>`;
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
  const rejilla = (cols, celdas, cls, encima) => `<div class="lc-rejilla ${cls || ''}" style="grid-template-columns:repeat(${cols},1fr);--c:${cols}">${celdas}${encima ? `<div class="lc-capa">${encima}</div>` : ''}</div>`;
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
    espera: 3800,
    cuerpo(s, e, a) {
      const x = s.x, celdas = [];
      for (let r = 0; r < x.filas; r++) for (let c = 0; c < x.cols; c++) {
        const meta = x.meta[0] === c && x.meta[1] === r;
        const txt = e.respondida && meta ? (x.premio || '⭐') : x.coordenadas ? `<span>${String.fromCharCode(65 + c)}${r + 1}</span>` : '';
        celdas.push(a.btn('tocar', [c, r], txt, 'celda' + (e.respondida && meta ? ' premio' : ''), `aria-label="${c + 1},${r + 1}" ${e.respondida ? 'disabled' : ''}`));
      }
      let quien = '';
      if (x.inicio) {
        const [p, d] = x.programa && e.respondida ? andando(e, x, x.programa) : [x.inicio, x.programa ? x.programa[0] : null];
        quien = candela(x, p, d);
      }
      const prog = x.programa ? `<div class="lc-programa" aria-label="${DIR[s.lang]}">${x.programa.split('').map((d, i) => `<span>${ficha(s, d, i)}</span>`).join('')}</div>` : '';
      const tablero = rejilla(x.cols, celdas.join(''), '', quien);
      return `${prog}${x.inicio ? marco(s, x, tablero) : tablero}`;
    },
    comprobar: () => null,
    on: { tocar(s, e, c, r) { const x = s.x; C.on.puntuarDirecto(c === x.meta[0] && r === x.meta[1], x.coordenadas ? String.fromCharCode(65 + x.meta[0]) + (x.meta[1] + 1) : '⭐'); } }
  });

  /* ---------- encuentra el fallo del programa ---------- */
  C.reg('bx_programa', {
    guia: G('1. Toca la flecha que está mal. 2. Elige la buena. 3. Ejecuta.', '1. Toca la fletxa que està malament. 2. Tria la bona. 3. Executa.', '1. Ukitu gaizki dagoen gezia. 2. Aukeratu ona. 3. Exekutatu.', '1. Tap the wrong arrow. 2. Pick the right one. 3. Run.'),
    valido: (x) => !!x.programa && Array.isArray(x.meta),
    estado: (x) => ({ prog: x.programa, sel: null }),
    espera: 3800,
    cuerpo(s, e, a) {
      const x = s.x, ruta = recorre(x.inicio, e.prog), celdas = [];
      for (let r = 0; r < x.filas; r++) for (let c = 0; c < x.cols; c++) {
        const meta = x.meta[0] === c && x.meta[1] === r;
        const camino = e.ejecutado && ruta.some((p) => p[0] === c && p[1] === r);
        celdas.push(`<i class="${camino ? 'camino' : ''}">${meta ? '⭐' : ''}</i>`);
      }
      const [p, d] = e.ejecutado ? andando(e, x, e.prog) : [x.inicio, e.prog[0]];
      const prog = e.prog.split('').map((d2, i) => a.btn('elegir', [i], ficha(s, d2, i), 'paso' + (e.sel === i ? ' marcada' : ''), e.respondida ? 'disabled' : '')).join('');
      const cambio = e.sel != null && !e.respondida ? `<div class="lc-fila lc-cambio">${['U', 'L', 'R', 'D'].map((d2) => a.btn('cambiar', [`'${d2}'`], ficha(s, d2), 'paso')).join('')}</div>` : '';
      return `<div class="lc-programa">${prog}</div>${cambio}${marco(s, x, rejilla(x.cols, celdas.join(''), '', candela(x, p, d)))}${a.ok()}`;
    },
    comprobar(s, e) {
      e.ejecutado = true; e.andado = null;
      const r = recorre(s.x.inicio, e.prog), f = r[r.length - 1];
      return [f[0] === s.x.meta[0] && f[1] === s.x.meta[1] ? 'bien' : 'mal', s.x.bueno.split('').map((d) => FLECHA[d] + ' ' + NOMBRE[d][s.lang]).join(' · ')];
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

  /* ---------- bucles: cuántas veces se repite cada bloque ---------- */
  const desplegar = (bloques, veces) => bloques.map(([p], i) => p.repeat(veces[i])).join('');
  const REPITE = G('Repite', 'Repeteix', 'Errepikatu', 'Repeat');
  C.reg('bx_bucle', {
    guia: G('1. Pon cuántas veces se repite. 2. Comprueba y mira a Candela.', '1. Posa quantes vegades es repeteix. 2. Comprova i mira la Candela.', '1. Jarri zenbat aldiz errepikatzen den. 2. Egiaztatu eta begiratu Candelari.', '1. Set how many times it repeats. 2. Check and watch Candela.'),
    valido: (x) => Array.isArray(x.meta) && Array.isArray(x.bloques) && x.bloques.every((b) => /^[UDLR]+$/.test(b[0]) && b[1] > 0),
    estado: (x) => ({ veces: x.bloques.map(() => 1) }),
    espera: 5200,
    cuerpo(s, e, a) {
      const x = s.x, prog = desplegar(x.bloques, e.veces), ruta = recorre(x.inicio, prog), celdas = [];
      for (let r = 0; r < x.filas; r++) for (let c = 0; c < x.cols; c++) celdas.push(`<i class="${e.ejecutado && ruta.some((p) => p[0] === c && p[1] === r) ? 'camino' : ''}">${x.meta[0] === c && x.meta[1] === r ? '⭐' : ''}</i>`);
      const [p, d] = e.ejecutado ? andando(e, x, prog) : [x.inicio, prog[0]];
      const dis = e.respondida ? 'disabled' : '';
      return `<div class="lc-bucles">${x.bloques.map(([b], i) => `<div class="lc-bucle"><div><b>${REPITE[s.lang]}</b>${a.btn('veces', [i, -1], '−', '', `aria-label="− ${i + 1}" ${dis}`)}<output>${e.veces[i]}</output>${a.btn('veces', [i, 1], '+', '', `aria-label="+ ${i + 1}" ${dis}`)}</div><p>${b.split('').map((k) => ficha(s, k)).join('')}</p></div>`).join('')}</div>${marco(s, x, rejilla(x.cols, celdas.join(''), '', candela(x, p, d)))}${a.ok()}`;
    },
    comprobar(s, e) {
      e.ejecutado = true; e.andado = null;
      const r = recorre(s.x.inicio, desplegar(s.x.bloques, e.veces));
      const dentro = r.every((p) => p[0] >= 0 && p[1] >= 0 && p[0] < s.x.cols && p[1] < s.x.filas), f = r[r.length - 1];
      return [dentro && f[0] === s.x.meta[0] && f[1] === s.x.meta[1] ? 'bien' : 'mal', s.x.bloques.map(([b, n]) => n + ' × ' + b.split('').map((k) => FLECHA[k]).join('')).join(' · ')];
    },
    on: { veces(s, e, i, d) { e.veces[i] = Math.max(1, Math.min(6, e.veces[i] + d)); e.ejecutado = false; C.on.repintar(); } }
  });

  /* ---------- binario: encender bombillas que valen 8, 4, 2 y 1 ---------- */
  C.reg('bx_binario', {
    guia: G('1. Enciende bombillas hasta sumar el número. 2. Comprueba.', '1. Encén bombetes fins a sumar el número. 2. Comprova.', '1. Piztu bonbillak zenbakia osatu arte. 2. Egiaztatu.', '1. Turn on bulbs until they add up to the number. 2. Check.'),
    valido: (x) => Number.isInteger(x.numero) && x.numero > 0 && x.numero < 2 ** (x.bits || 4),
    estado: (x) => ({ luces: Array(x.bits || 4).fill(0) }),
    cuerpo(s, e, a) {
      return `<div class="lc-objetivo">${s.x.numero}</div><div class="lc-bits">${e.luces.map((v, i) => a.btn('luz', [i], `${bombilla(v)}<b>${2 ** (e.luces.length - 1 - i)}</b><em>${v}</em>`, 'bit' + (v ? ' on' : ''), `aria-pressed="${!!v}" ${e.respondida ? 'disabled' : ''}`)).join('')}</div>${a.ok()}`;
    },
    comprobar(s, e) {
      if (e.luces.every((v) => !v)) return ['vacio', ''];
      return [parseInt(e.luces.join(''), 2) === s.x.numero ? 'bien' : 'mal', s.x.numero.toString(2).padStart(e.luces.length, '0')];
    },
    on: { luz(s, e, i) { e.luces[i] = e.luces[i] ? 0 : 1; C.on.repintar(); } }
  });

  /* ---------- mensaje cifrado: cada símbolo es una letra de la clave ---------- */
  const descifrar = (x) => x.mensaje.map((m) => (x.clave.find((k) => k[0] === m) || [])[1]);
  C.reg('bx_cifra', {
    guia: G('1. Busca cada símbolo en la clave. 2. Toca su letra. 3. Comprueba.', '1. Busca cada símbol a la clau. 2. Toca la seva lletra. 3. Comprova.', '1. Bilatu ikur bakoitza gakoan. 2. Ukitu bere letra. 3. Egiaztatu.', '1. Find each symbol in the key. 2. Tap its letter. 3. Check.'),
    valido: (x) => Array.isArray(x.clave) && Array.isArray(x.mensaje) && x.mensaje.length > 0 && descifrar(x).every(Boolean),
    estado: (x, barajar) => ({ puestas: [], teclas: barajar([...new Set(x.clave.map((k) => k[1]))]) }),
    cuerpo(s, e, a) {
      const x = s.x, dis = e.respondida ? 'disabled' : '', tono = (m) => TONOS[x.clave.findIndex((k) => k[0] === m) % 4];
      return `<div class="lc-clave">${x.clave.map(([m, l]) => `<span><b style="color:${tono(m)}">${a.esc(m)}</b>${a.esc(l)}</span>`).join('')}</div>
        <div class="lc-secreto">${x.mensaje.map((m, i) => `<span><b style="color:${tono(m)}">${a.esc(m)}</b><i>${a.esc(e.puestas[i] || '')}</i></span>`).join('')}</div>
        <div class="lc-fila">${e.teclas.map((l, i) => a.btn('letra', [i], a.esc(l), 'grande', dis)).join('')}${a.btn('quitar', [], '⌫', 'grande', `${dis} aria-label="${a.t.borrar}"`)}</div>${a.ok()}`;
    },
    comprobar(s, e) {
      if (e.puestas.length < s.x.mensaje.length) return ['vacio', ''];
      const sol = descifrar(s.x).join('');
      const bien = e.puestas.join('') === sol;
      if (!bien) e.puestas = [];
      return [bien ? 'bien' : 'mal', sol];
    },
    on: {
      letra(s, e, i) { if (e.puestas.length < s.x.mensaje.length) e.puestas.push(e.teclas[i]); C.on.repintar(); },
      quitar(s, e) { e.puestas.pop(); C.on.repintar(); }
    }
  });

  /* ---------- puertas lógicas: qué bombillas se encienden ---------- */
  const PUERTAS = {
    Y: [G('A Y B', 'A I B', 'A ETA B', 'A AND B'), (p, q) => p && q],
    O: [G('A O B', 'A O B', 'A EDO B', 'A OR B'), (p, q) => p || q],
    NO: [G('NO A', 'NO A', 'EZ A', 'NOT A'), (p) => !p],
    YNO: [G('A Y NO B', 'A I NO B', 'A ETA EZ B', 'A AND NOT B'), (p, q) => p && !q],
    XO: [G('A O B, pero no los dos', 'A O B, però no tots dos', 'A EDO B, baina ez biak', 'A OR B, but not both'), (p, q) => p !== q]
  };
  const casosPuerta = (k) => (k === 'NO' ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]);
  C.reg('bx_puertas', {
    guia: G('1. Lee la regla. 2. Toca las bombillas que se encienden. 3. Comprueba.', '1. Llegeix la regla. 2. Toca les bombetes que s’encenen. 3. Comprova.', '1. Irakurri araua. 2. Ukitu pizten diren bonbillak. 3. Egiaztatu.', '1. Read the rule. 2. Tap the bulbs that light up. 3. Check.'),
    valido: (x) => Object.prototype.hasOwnProperty.call(PUERTAS, x.puerta),
    estado: (x) => ({ luces: casosPuerta(x.puerta).map(() => 0) }),
    cuerpo(s, e, a) {
      const [nombre, f] = PUERTAS[s.x.puerta], casos = casosPuerta(s.x.puerta);
      const inter = (v, n) => `<span class="lc-inter${v ? ' on' : ''}"><b>${n}</b><i></i><em>${v}</em></span>`;
      return `<div class="lc-regla">${nombre[s.lang]}</div><div class="lc-puertas">${casos.map((c, i) => `<div>${c.map((v, k) => inter(v, 'AB'[k])).join('')}<strong aria-hidden="true">→</strong>${a.btn('luz', [i], bombilla(e.luces[i]), 'luz' + (e.luces[i] ? ' on' : '') + (e.respondida && f(...c.map(Boolean)) ? ' buena' : ''), `aria-pressed="${!!e.luces[i]}" aria-label="${c.map((v, k) => 'AB'[k] + ' ' + v).join(', ')}" ${e.respondida ? 'disabled' : ''}`)}</div>`).join('')}</div>${a.ok()}`;
    },
    comprobar(s, e) {
      if (e.luces.every((v) => !v)) return ['vacio', ''];
      const f = PUERTAS[s.x.puerta][1], casos = casosPuerta(s.x.puerta);
      return [casos.every((c, i) => !!f(...c.map(Boolean)) === !!e.luces[i]) ? 'bien' : 'mal', casos.filter((c) => f(...c.map(Boolean))).map((c) => c.map((v, k) => 'AB'[k] + ' = ' + v).join(', ')).join(' · ')];
    },
    on: { luz(s, e, i) { e.luces[i] = e.luces[i] ? 0 : 1; C.on.repintar(); } }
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
.lc-destinos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;max-width:480px}.lc-destinos.n3{grid-template-columns:repeat(3,minmax(0,1fr))}
.lc-destinos .destino{width:100%;display:flex;flex-direction:column;gap:6px;align-items:center;min-height:96px;font-size:18px;padding:12px 6px;overflow-wrap:anywhere;border:3px dashed #7C3AED;box-shadow:none}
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
.lc-pauta{margin:0;max-width:420px;text-align:center;font:700 14px/1.35 PJLetra,system-ui;color:#4A4270}
.lc-marco{display:grid;grid-template-columns:34px minmax(0,auto) 34px;grid-template-areas:'. u .' 'l c r' '. d .';gap:6px;justify-content:center;width:100%}
.lc-lado{display:flex;align-items:center;justify-content:center;gap:4px;border-radius:12px;color:#fff;font:900 15px PJLetra,system-ui;min-height:34px}
.lc-lado svg{width:20px;height:20px}.lc-lado.U{grid-area:u}.lc-lado.D{grid-area:d}.lc-lado.L{grid-area:l}.lc-lado.R{grid-area:r}
.lc-lado.L,.lc-lado.R{flex-direction:column}.lc-lado.L span,.lc-lado.R span{writing-mode:vertical-rl}.lc-lado.L span{transform:rotate(180deg)}
.lc-centro{grid-area:c;width:min(calc(var(--c)*64px),calc(100vw - 112px))}.lc-centro .lc-rejilla{width:100%}
.lc-rejilla>.lc-capa{position:absolute;inset:4px;aspect-ratio:auto;background:none;pointer-events:none;display:block}
.lc-rejilla{position:relative}
.lc-candela{position:absolute;transition:left .4s,top .4s;display:block}.lc-candela svg{width:100%;height:100%}
.lc-rejilla .lc-candela span{font:inherit}
.lc-mira{position:absolute;width:0;height:0;border:10px solid transparent}
.lc-mira.U{left:50%;top:-9px;margin-left:-10px;border-bottom:13px solid var(--t);border-top:0}
.lc-mira.D{left:50%;bottom:-9px;margin-left:-10px;border-top:13px solid var(--t);border-bottom:0}
.lc-mira.L{top:50%;left:-9px;margin-top:-10px;border-right:13px solid var(--t);border-left:0}
.lc-mira.R{top:50%;right:-9px;margin-top:-10px;border-left:13px solid var(--t);border-right:0}
.lc-programa .lc-dir,.lc-cambio .lc-dir{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;width:72px;padding:8px 2px 6px;border-radius:14px;color:#fff;font:800 12px PJLetra,system-ui}
.lc-dir em{position:absolute;top:-7px;left:-5px;width:22px;height:22px;border-radius:50%;background:#1D1744;color:#fff;font:900 13px/22px PJLetra,system-ui;font-style:normal;text-align:center}
.lc-programa>span{background:none!important;padding:0!important}.lc-dir small{font-size:12px}
.lc-programa .lc-ficha.paso,.lc-cambio .lc-ficha.paso{padding:3px;min-width:0;background:#fff}
.lc-programa .lc-ficha.paso.marcada{background:#FFC400;box-shadow:0 0 0 4px #1D1744}
.lc-programa>.andando{transform:scale(1.18);transition:transform .2s;box-shadow:0 0 0 4px #FFC400;border-radius:16px}
.lc-mensajes{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:stretch;width:100%}
.lc-msj{flex:1 1 220px;max-width:320px;display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:20px;background:#fff;box-shadow:0 0 0 2px #D9CCFF,0 8px 18px rgba(29,23,68,.10);font:700 16px/1.35 PJLetra,system-ui;color:#1D1744;overflow:hidden}
.lc-msj h4{margin:0;font:900 19px/1.25 PJLetra,system-ui;text-align:center}
.lc-msj header{display:flex;align-items:center;gap:8px}.lc-msj header i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#E9E2FF;font-style:normal;font-weight:900}
.lc-msj .foto{position:relative;display:flex;justify-content:center;align-items:center;gap:6px;min-height:110px;border-radius:14px;background:#EAF4FF}
.lc-grande{width:96px;height:96px;object-fit:contain}
.lc-msj .pie{border-radius:12px;padding:10px;text-align:center;font-weight:900;background:#E9E2FF}
.lc-msj.noticia{box-shadow:0 0 0 3px #F04F6E}.lc-msj.noticia h4{color:#B00D33}.lc-msj.noticia .pie{background:#F04F6E;color:#1D1744;animation:lc-flota 1s ease-in-out infinite}
.lc-msj.anuncio{background:#FFC400;box-shadow:0 0 0 3px #FF8A00}.lc-msj.anuncio .foto{background:#fff}.lc-msj.anuncio .pie{background:#1D1744;color:#fff}
.lc-msj .precio{position:absolute;right:8px;top:8px;display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:#F04F6E;font:900 17px PJLetra,system-ui;transform:rotate(12deg)}
.lc-msj.opinion{border-radius:28px 28px 28px 4px}.lc-msj.opinion .foto{background:#FFF3C4}
.lc-msj.chat .burbuja{align-self:flex-start;background:#F1ECFF;border-radius:16px 16px 16px 4px;padding:10px 14px}
.lc-msj.clave{align-items:center}.lc-msj.clave .candado{font-size:52px}.lc-msj.clave .campo{border:3px solid #D9CCFF;border-radius:12px;padding:8px 26px;font-size:22px;letter-spacing:4px}
.lc-msj.obra .nota{font-size:64px}
.lc-msj.web{padding:0 0 10px;flex-basis:200px}.lc-msj.web header{background:#1D1744;color:#fff;padding:8px 12px;gap:5px}.lc-msj.web u{width:10px;height:10px;border-radius:50%;background:#F04F6E}.lc-msj.web u+u{background:#FFC400}.lc-msj.web u+u+u{background:#12C894}.lc-msj.web header span{margin-left:6px}
.lc-msj.web .foto{margin:0 10px;min-height:80px}.lc-msj.web .lc-grande{width:64px;height:64px}
.lc-msj.web p{display:flex;gap:8px;margin:0;padding:0 12px;font:700 15px/1.3 PJLetra,system-ui}.lc-msj.web p i{font-style:normal}
.lc-opciones{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;width:100%;max-width:520px}
.lc-opciones.tres{grid-template-columns:repeat(3,minmax(0,1fr))}
.lc-opciones.una{grid-template-columns:1fr;max-width:420px}
.lc-opciones .lc-ficha{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:64px;font-size:21px}
.lc-ico{width:44px;height:44px;flex:none}
.lc-destinos .lc-ficha.destino{border:3px solid var(--tono);background:color-mix(in srgb,var(--tono) 9%,#fff)}
.lc-destinos .destino>b{display:flex;flex-direction:column;align-items:center;gap:4px;color:var(--tono)}
.lc-destinos .lc-ficha.destino small{display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--tono);color:#fff;width:100%}
.lc-destinos small .lc-ico{width:24px;height:24px;color:#fff!important}.lc-destinos small .lc-mini{width:32px;height:32px}
.lc-destinos small .lc-doc{display:none}.lc-destinos small strong{color:#FFE08A}
.lc-destinos.carpetas .lc-ficha.destino{position:relative;margin-top:14px;border-radius:0 14px 14px 14px}
.lc-destinos.carpetas .destino::before{content:'';position:absolute;left:-3px;top:-15px;width:52%;height:15px;border-radius:10px 10px 0 0;background:var(--tono)}
.lc-doc{display:flex;align-items:flex-end;justify-content:center;width:70px;height:84px;padding-bottom:12px;background:#fff;border-radius:8px;clip-path:polygon(0 0,68% 0,100% 26%,100% 100%,0 100%);position:relative}
.lc-doc::after{content:'';position:absolute;top:0;right:0;width:32%;height:26%;background:#C9B8FF}
.lc-doc b{background:#1D1744;color:#fff;border-radius:6px;padding:3px 6px;font:900 16px PJLetra,system-ui}
.lc-actual strong{background:#1D1744;color:#fff;border-radius:6px;padding:0 5px;margin-left:2px}
.lc-actual .lc-ico{width:56px;height:56px;background:#fff;border-radius:12px;padding:8px}
.lc-bucles~.lc-pauta{display:none}
.lc-bucles{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.lc-bucle{background:#FFF3C4;border-radius:18px;padding:10px 12px;box-shadow:inset 6px 0 0 #FF8A00;color:#1D1744;font:800 16px PJLetra,system-ui}
.lc-bucle>div{display:flex;align-items:center;gap:8px;justify-content:center}.lc-bucle>p{display:flex;gap:6px;justify-content:center;margin:8px 0 0}
.lc-bucle output{min-width:30px;text-align:center;font-size:30px;font-weight:900}.lc-bucle .lc-ficha{min-width:48px;min-height:48px;padding:4px}
.lc-bucle .lc-dir{display:flex;flex-direction:column;align-items:center;gap:2px;width:72px;padding:8px 2px 6px;border-radius:14px;color:#fff;font:800 12px PJLetra,system-ui}
.lc-objetivo{display:grid;place-items:center;min-width:96px;min-height:80px;padding:0 14px;border-radius:20px;background:#1D1744;color:#FFC400;font:900 48px PJLetra,system-ui}
.lc-bits{display:flex;gap:8px;justify-content:center;width:100%;max-width:460px}
.lc-bits .bit{flex:1 1 0;min-width:0;max-width:96px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:16px;background:#fff;box-shadow:0 0 0 3px #D9CCFF;color:#1D1744;opacity:1;font:900 24px PJLetra,system-ui}
.lc-bits .bit.on{background:#FFF3C4;box-shadow:0 0 0 3px #FF8A00}.lc-bits .bit em{font:800 18px PJLetra,system-ui;font-style:normal;color:#4A4270}
.lc-luz{width:44px;height:44px}
.lc-clave,.lc-secreto{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:560px}
.lc-clave{background:#fff;border-radius:16px;padding:10px 12px;box-shadow:0 0 0 2px #D9CCFF}
.lc-clave span{display:flex;flex-direction:column;align-items:center;min-width:44px;font:800 20px PJLetra,system-ui;color:#1D1744}.lc-clave span+span{border-left:2px solid #E9E2FF;padding-left:8px}
.lc-clave b{font-size:22px;white-space:nowrap}
.lc-secreto span{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:58px}.lc-secreto b{font:900 32px PJLetra,system-ui;white-space:nowrap}
.lc-secreto i{display:grid;place-items:center;width:54px;height:58px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 3px #7C3AED;font:900 28px PJLetra,system-ui;font-style:normal;color:#1D1744}
.lc-regla{background:#1D1744;color:#FFC400;border-radius:18px;padding:12px 22px;font:900 26px/1.2 PJLetra,system-ui;text-align:center}
.lc-puertas{display:grid;gap:10px}.lc-puertas>div{display:flex;align-items:center;justify-content:center;gap:12px;background:#fff;border-radius:18px;padding:8px 14px;box-shadow:0 0 0 2px #D9CCFF;color:#1D1744}
.lc-puertas strong{font-size:24px}.lc-puertas .luz{min-width:64px;min-height:60px;opacity:1;background:#F1ECFF;box-shadow:none}.lc-puertas .luz.on{background:#FFF3C4;box-shadow:0 0 0 3px #FF8A00}
.lc-inter{display:flex;align-items:center;gap:6px;font:900 20px PJLetra,system-ui}.lc-inter i{position:relative;width:46px;height:26px;border-radius:13px;background:#8A84A8}.lc-inter i::after{content:'';position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff}
.lc-inter.on i{background:#0B7A52}.lc-inter.on i::after{left:23px}.lc-inter em{font-style:normal}
.lc-campo.corto{width:150px}.lc-unidad{font:900 24px PJLetra,system-ui;color:#1D1744}`;
    document.head.appendChild(st);
  }
  // Los estilos se cargan con la primera pantalla de juego
  for (const k of Object.keys(C.REG)) { const f = C.REG[k].cuerpo; C.REG[k].cuerpo = (s, e, a) => { css(); return f(s, e, a); }; }
})(window);
