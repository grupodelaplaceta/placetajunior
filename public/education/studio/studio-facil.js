/* Studio fácil: iconos, opciones desplegables, tablero de Code editable y arrastre con ratón o dedo. */
(function () {
  'use strict';
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="sf-ico"><path d="${d}"/></svg>`;
  const D = {
    texto: 'M5 5h14M5 10h14M5 15h10M5 20h7', test: 'M9 9a3 3 0 114 3c-1 .5-1 1.200-1 2.500M12 18.500v.5M4 3h16v18H4z',
    relacionar: 'M4 7h5l6 10h5M4 17h5l6-10h5', completar: 'M4 20h16M6 16l1-4 9-9 3 3-9 9z', ordenar: 'M10 6h10M10 12h10M10 18h10M4 5l1.500 1.500L8 4M4 12h3M4 18h3',
    sopa_letras: 'M4 4h16v16H4zM9.300 4v16M14.700 4v16M4 9.300h16M4 14.700h16', code_blocks: 'M8 7l-5 5 5 5M16 7l5 5-5 5', salto_unidad: 'M5 21V4M5 4h12l-2 4 2 4H5',
    reloj: 'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z', recta_numerica: 'M3 12h18M6 9v6M12 9v6M18 9v6', grafico: 'M4 20V10M10 20V4M16 20v-7M3 20h18', balanza: 'M12 4v16M7 20h10M4 8h16M6 8l-3 6h6zM18 8l-3 6h6z',
    mat: 'M5 8h6M8 5v6M14 8h5M5 16l5 5M10 16l-5 5M14 16h5M14 20h5', lengua: 'M4 19l5-14 5 14M6 14h6M16 10h5M18.500 10v9', logica: 'M10 4h4v3a2 2 0 100 4v3h-3a2 2 0 10-4 0H4v-4a2 2 0 100-4V4z'
  };
  const ICO_TIPO = { bx_elegir: 'pregunta', bx_numero: 'mates', bx_colocar: 'capas', bx_marcar: 'hecho', bx_pintar: 'pincel', bx_casilla: 'mapa', bx_programa: 'robot', bx_bucle: 'robot', bx_binario: 'chispa', bx_cifra: 'candado', bx_puertas: 'enlace', bx_puntos: 'puzle', bx_quien: 'buscar', bx_barras: 'progreso', bx_crucigrama: 'texto', bx_huecos: 'lapiz', letra_perdida: 'texto', puntuar_frase: 'lapiz', escribe_ves: 'ojo', balanza_incognita: 'balanza', maquina_reglas: 'ajustes', ciclo_agua: 'nube', planetas: 'mundo', dictado: 'audio', mensaje_secreto: 'candado', calendario: 'calendario', cartas_mates: 'mates', silabas_conectar: 'texto', musica: 'musica', colorimetria: 'pincel', pintura: 'pincel', texto: 'libro', test: 'pregunta', relacionar: 'enlace', completar: 'lapiz', ordenar: 'ordenar', sopa_letras: 'buscar', reloj: 'reloj', horas: 'reloj', recta_numerica: 'progreso', grafico: 'progreso', balanza: 'balanza', ahorcado: 'texto', anagrama: 'texto', silabas: 'texto', patrones: 'puzle', patron_visual: 'puzle', simetria: 'capas', simetria_dibujo: 'capas', vf_rapido: 'hecho', ruleta_preguntas: 'dado', dados: 'dado', code_blocks: 'robot', geometria: 'puzle', tangram: 'puzle', dinero: 'dinero', vertical: 'mates', abaco: 'mates', calculo_mental: 'mates', tesoro: 'mapa', batalla: 'trofeo', mapa_espana: 'mapa', mapa_mundi: 'mundo', mecanografia: 'teclado', trazo: 'lapiz', numero_bloques: 'capas', secuencia_visual: 'ordenar', tienda_matematica: 'tienda', salto_unidad: 'capas' };
  const icono = (tipo, categoria) => window.PJIco ? PJIco.svg(ICO_TIPO[tipo] || (/matematic|fracciones|arquitectos|invasion|misterioso|carrera/.test(tipo) ? 'mates' : categoria === 'Lengua' ? 'lengua' : 'puzle'), 'sf-ico') : svg(D[tipo] || (categoria === 'Matemáticas' ? D.mat : categoria === 'Lengua' ? D.lengua : D.logica));

  const NIVEL = [[1, 'Fácil'], [2, 'Medio'], [3, 'Difícil']];
  const OPCIONES = {
    bx_puertas: { puerta: [['Y', 'A y B'], ['O', 'A o B'], ['NO', 'No A'], ['YNO', 'A y no B'], ['XO', 'Solo una de las dos']] },
    relacionar: { modo: [['emparejar', 'Unir parejas'], ['escribir', 'Escribir la pareja']] },
    completar: { modo: [['escribir', 'Escribir la palabra'], ['opciones', 'Elegir entre opciones']] },
    reloj: { modo: [['poner', 'Poner la hora'], ['leer', 'Leer la hora']] },
    grafico: { tipo_grafico: [['barras', 'Barras'], ['pictograma', 'Dibujos']] },
    geometria: { modo: [['identificar', 'Reconocer figuras'], ['clasificar', 'Clasificar'], ['lados', 'Contar lados'], ['medir', 'Área y perímetro']], medida: [['mixto', 'Las dos'], ['area', 'Área'], ['perimetro', 'Perímetro']], nivel: NIVEL },
    dinero: { modo: [['contar', 'Contar monedas'], ['pagar', 'Pagar'], ['cambio', 'Dar el cambio']], nivel: NIVEL },
    vertical: { operacion: [['+', 'Sumas'], ['-', 'Restas'], ['mixto', 'Sumas y restas']], nivel: NIVEL },
    abaco: { modo: [['poner', 'Representar el número'], ['leer', 'Leer el número']] },
    calculo_mental: { nivel: NIVEL },
    horas: { modo: [['leer', 'Leer la hora'], ['poner', 'Poner la hora'], ['sumar', 'Hora de llegada'], ['duracion', 'Cuánto dura']], reloj: [['analogico', 'De agujas'], ['digital', 'Digital'], ['ambos', 'Los dos']], nivel: NIVEL },
    dados: { operacion: [['suma', 'Sumar'], ['resta', 'Restar'], ['multiplicacion', 'Multiplicar']] },
    tesoro: { modo: [['pista', 'Seguir una pista'], ['programar', 'Programar con flechas'], ['dibujar', 'Dibujar el camino']], nivel: NIVEL },
    simetria_dibujo: { eje: [['v', 'Espejo vertical'], ['h', 'Espejo horizontal']], nivel: NIVEL },
    patron_visual: { modo: [['formas', 'Figuras'], ['num', 'Números']], nivel: NIVEL },
    batalla: { nivel: NIVEL },
    maquina_reglas: { nivel: NIVEL },
    ciclo_agua: { nivel: NIVEL },
    planetas: { nivel: NIVEL },
    dictado: { nivel: NIVEL },
    mensaje_secreto: { nivel: NIVEL },
    calendario: { modo: [['dentro', '¿Qué día será dentro de…?'], ['senala', 'Señala la fecha'], ['semana', '¿Qué día de la semana es?'], ['formato', 'Fecha corta y larga']], nivel: NIVEL },
    cartas_mates: { modo: [['iguales', 'Cartas con el mismo resultado'], ['operacion', 'Número → elige la operación'], ['resultado', 'Operación → elige el número'], ['parejas', 'Parejas de memoria']], cifras: [[1, '1 cifra'], [2, '2 cifras'], [3, '3 cifras']] },
    musica: { modo: [['repetir', 'Repetir la melodía'], ['nota', '¿Qué nota suena?'], ['agudo', 'Agudo o grave'], ['instrumento', '¿Qué instrumento suena?'], ['ritmo', 'Taller de ritmos'], ['crear', 'Componer una canción']], instrumento: [['piano', 'Piano'], ['xilofono', 'Xilófono'], ['flauta', 'Flauta'], ['guitarra', 'Guitarra'], ['trompeta', 'Trompeta'], ['violin', 'Violín']], nivel: NIVEL },
    colorimetria: { modo: [['complementario', 'Colores complementarios'], ['analogo', 'Colores análogos'], ['calidos', 'Colores cálidos'], ['frios', 'Colores fríos'], ['tiempo', 'Según el tiempo (calor o frío)']], escenario: [['tienda', 'Tienda de ropa'], ['pasarela', 'Pasarela de moda'], ['carnaval', 'Carnaval'], ['playa', 'Playa'], ['nieve', 'Nieve']] },
    pintura: { modo: [['mezclar', 'Mezclar hasta el tono'], ['primarios', 'Descubrir los primarios'], ['clasificar', 'Primario o secundario']], nivel: NIVEL },
    tangram: { modo: [['completar', 'Completar la figura'], ['contar', 'Contar piezas'], ['identificar', 'Reconocer piezas']], estilo: [['clasico', 'Clásico'], ['pastel', 'Pastel'], ['neon', 'Neón'], ['madera', 'Madera'], ['silueta', 'Silueta']] }
  };
  const opciones = (tipo, clave) => (clave === 'op' && tipo === 'vertical') ? [['+', 'Suma'], ['-', 'Resta']] : (OPCIONES[tipo] && OPCIONES[tipo][clave]) || null;
  const NUEVOS = {
    'horas.ejercicios': () => ({ hora: '10:30' }), 'reloj.ejercicios': () => ({ hora: '10:30' }), 'vertical.ejercicios': () => ({ a: 24, b: 13, op: '+' }),
    'calculo_mental.ejercicios': () => ({ enunciado: '7 + 5', respuesta: 12 }), 'geometria.ejercicios': () => ({ ancho: 4, alto: 3 }), 'dados.ejercicios': () => ({ caras: [3, 4], operacion: 'suma' })
  };
  const nuevo = (tipo, clave) => (NUEVOS[`${tipo}.${clave}`] ? NUEVOS[`${tipo}.${clave}`]() : null);

  /* ── Tablero de Code: se pinta arrastrando piezas o tocando casillas ── */
  const PIEZAS = [['inicio', 'Candela', '🙂'], ['meta', 'Meta', '⭐'], ['roca', 'Roca', '🪨'], ['moneda', 'Moneda', '🪙'], ['borrar', 'Borrar', '✖']];
  const en = (l, x, y) => l.findIndex((p) => p.x === x && p.y === y);
  function tablero(ex, i, herramienta) {
    const e = ex.escenario || {}, w = e.ancho || 6, h = e.alto || 6, ini = ex.inicio || { x: 0, y: 0 }, meta = ex.objetivo && ex.objetivo.posicion;
    let celdas = '';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const que = ini.x === x && ini.y === y ? 'inicio' : meta && meta.x === x && meta.y === y ? 'meta' : en(e.obstaculos || [], x, y) >= 0 ? 'roca' : en(e.monedas || [], x, y) >= 0 ? 'moneda' : '';
      const p = PIEZAS.find((z) => z[0] === que);
      celdas += `<button type="button" class="sf-celda ${que}" data-celda="${x},${y}" data-reto="${i}" aria-label="Casilla ${x + 1}, ${y + 1}${p ? ': ' + p[1] : ''}">${que === 'inicio' && window.PJCandela ? PJCandela.retrato('sf-candela') : p ? p[2] : ''}</button>`;
    }
    const num = (k, t, v) => `<label class="sf-num"><span>${t}</span><input type="number" min="3" max="10" value="${v}" data-medida="${k}" data-reto="${i}"></label>`;
    const dir = ['derecha', 'abajo', 'izquierda', 'arriba'].map((d) => `<option value="${d}"${(ini.direccion || 'derecha') === d ? ' selected' : ''}>Mira a ${d === 'arriba' || d === 'abajo' ? d : 'la ' + d}</option>`).join('');
    return `<div class="sf-herr" role="group" aria-label="Piezas del tablero">${PIEZAS.map((p) => `<button type="button" class="sf-pieza" data-pieza="${p[0]}" aria-pressed="${herramienta === p[0]}"><b>${p[2]}</b>${p[1]}</button>`).join('')}</div>
      <p class="st-ayuda">Arrastra una pieza hasta una casilla, o elígela y toca el tablero.</p>
      <div class="sf-tablero sf-cols-${w}">${celdas}</div>
      <div class="sf-medidas">${num('ancho', 'Ancho', w)}${num('alto', 'Alto', h)}<select data-direccion data-reto="${i}" aria-label="Dirección de Candela">${dir}</select></div>`;
  }
  function colocar(ex, pieza, x, y) {
    const e = ex.escenario || (ex.escenario = { ancho: 6, alto: 6 });
    e.obstaculos = e.obstaculos || []; e.monedas = e.monedas || []; ex.objetivo = ex.objetivo || {};
    const ocupaInicio = ex.inicio && ex.inicio.x === x && ex.inicio.y === y;
    if (ocupaInicio && pieza !== 'inicio') return false;
    ['obstaculos', 'monedas'].forEach((k) => { const n = en(e[k], x, y); if (n >= 0) e[k].splice(n, 1); });
    const m = ex.objetivo.posicion; if (m && m.x === x && m.y === y) delete ex.objetivo.posicion;
    if (pieza === 'inicio') ex.inicio = { x, y, direccion: (ex.inicio && ex.inicio.direccion) || 'derecha' };
    if (pieza === 'meta') ex.objetivo.posicion = { x, y };
    if (pieza === 'roca') e.obstaculos.push({ x, y });
    if (pieza === 'moneda') e.monedas.push({ x, y });
    if (ex.objetivo.monedas > e.monedas.length) ex.objetivo.monedas = e.monedas.length;
    return true;
  }
  function medida(ex, clave, valor) {
    const e = ex.escenario || (ex.escenario = {}), v = Math.max(3, Math.min(10, Math.round(Number(valor)) || 6)); e[clave] = v;
    const eje = clave === 'ancho' ? 'x' : 'y', dentro = (p) => p[eje] < v;
    e.obstaculos = (e.obstaculos || []).filter(dentro); e.monedas = (e.monedas || []).filter(dentro);
    if (ex.inicio && !dentro(ex.inicio)) ex.inicio[eje] = v - 1;
    if (ex.objetivo && ex.objetivo.posicion && !dentro(ex.objetivo.posicion)) ex.objetivo.posicion[eje] = v - 1;
    if (ex.objetivo && ex.objetivo.monedas > e.monedas.length) ex.objetivo.monedas = e.monedas.length;
  }

  /* ── Arrastre con puntero (ratón y dedo, sin API HTML5) ── */
  function arrastrable(raiz, selector, { destino, soltar }) {
    raiz.addEventListener('pointerdown', (ev) => {
      const origen = ev.target.closest(selector);
      if (!origen || ev.button > 0 || ev.target.closest('.st-card-acciones')) return;
      const x0 = ev.clientX, y0 = ev.clientY, tactil = ev.pointerType !== 'mouse';
      let sombra = null, marca = null, listo = !tactil, espera = tactil ? setTimeout(() => { listo = true; origen.classList.add('sf-cogido'); }, 260) : 0;
      const mover = (e) => {
        if (!sombra) {
          if (Math.hypot(e.clientX - x0, e.clientY - y0) < 7) return;
          if (!listo) return fin();   // es un desplazamiento, no un arrastre
          sombra = origen.cloneNode(true); sombra.classList.add('sf-sombra'); sombra.removeAttribute('data-index'); document.body.appendChild(sombra);
        }
        e.preventDefault();
        sombra.style.setProperty('left', e.clientX + 'px'); sombra.style.setProperty('top', e.clientY + 'px');
        if (marca) marca.classList.remove('sf-aqui');
        marca = destino(document.elementFromPoint(e.clientX, e.clientY)); if (marca) marca.classList.add('sf-aqui');
        if (e.clientY > innerHeight - 70) scrollBy(0, 12); else if (e.clientY < 90) scrollBy(0, -12);
      };
      const tocar = (e) => { if (sombra) e.preventDefault(); };
      function fin(e) {
        clearTimeout(espera); origen.classList.remove('sf-cogido');
        removeEventListener('pointermove', mover); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); removeEventListener('touchmove', tocar);
        if (!sombra) return;
        sombra.remove(); if (marca) marca.classList.remove('sf-aqui');
        const anular = (c) => { c.stopPropagation(); c.preventDefault(); };
        addEventListener('click', anular, { capture: true, once: true }); setTimeout(() => removeEventListener('click', anular, true), 80);
        if (e && e.type === 'pointerup' && marca) soltar(origen, marca);
      }
      addEventListener('pointermove', mover, { passive: false }); addEventListener('pointerup', fin); addEventListener('pointercancel', fin); addEventListener('touchmove', tocar, { passive: false });
    });
  }
  window.PJStudioFacil = { esc, icono, opciones, nuevo, tablero, colocar, medida, arrastrable };
})();
