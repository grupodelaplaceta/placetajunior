const test = require('node:test');
const assert = require('node:assert/strict');
const W = require('../public/code/web-engine.js');
const { BASE, buscar } = require('../public/code/retos-base.js');

const b = (tipo, params = {}, hijos = []) => ({ id: 'x' + Math.random().toString(36).slice(2, 8), tipo, params, hijos });
const reto1 = () => buscar('WEB-001');
const ids = (ev) => Object.fromEntries(ev.requisitos.map((r) => [r.id, r]));

test('WEB-001: programa vacío no cumple nada; completo cumple los 6', () => {
  const vacio = W.evaluar(reto1(), { bloques: [] });
  assert.equal(vacio.cumplidos, 0);
  assert.equal(vacio.superado, false);
  const prog = { bloques: [b('inicio', {}, [
    b('titulo', { texto: 'Mi gato' }), b('parrafo', { texto: 'Mi gato duerme mucho.' }),
    b('imagen', { fuente: 'gato' }), b('boton', { texto: 'Hola', color: '#5B14C8' }), b('fondo', { color: '#FFE9A8' })])] };
  const ev = W.evaluar(reto1(), prog);
  assert.equal(ev.cumplidos, 6);
  assert.equal(ev.superado, true);
});

test('un botón suelto (sin «Al abrir la página») NO cuenta', () => {
  const prog = { bloques: [b('inicio'), b('boton', { texto: 'Suelto' })] };
  const r = ids(W.evaluar(reto1(), prog));
  assert.equal(r.r5.ok, false);
  assert.equal(r.r5.nivel, 1);
  assert.match(r.r5.detalle, /suelto/i);
});

test('un bloque conectado pero con parámetros vacíos no cuenta (nivel 2)', () => {
  const prog = { bloques: [b('inicio', {}, [b('titulo', { texto: '   ' })])] };
  const r = ids(W.evaluar(reto1(), prog));
  assert.equal(r.r2.ok, false);
  assert.equal(r.r2.nivel, 2);
});

test('condiciones de parámetros: fondo blanco no vale, párrafo corto no vale', () => {
  const prog = { bloques: [b('inicio', {}, [b('fondo', { color: '#ffffff' }), b('parrafo', { texto: 'corto' })])] };
  const r = ids(W.evaluar(reto1(), prog));
  assert.equal(r.r6.ok, false);
  assert.equal(r.r3.ok, false);
});

test('un bloque dentro de un contenedor desconectado no se ejecuta', () => {
  const prog = { bloques: [b('caja', {}, [b('titulo', { texto: 'Hola' })])] };
  const an = W.analizar(W.sanear(prog).programa);
  assert.equal(an.salida.nodos.length, 0);
});

test('«Al pulsar» fuera de un botón queda suelto y mostrar_mensaje necesita su padre', () => {
  const prog = { bloques: [b('inicio', {}, [b('al_pulsar', {}, [b('mostrar_mensaje', { texto: 'Hola' })])])] };
  const an = W.analizar(W.sanear(prog).programa);
  const estados = Object.values(an.estado).map((e) => e.tipo + ':' + e.motivo);
  assert.ok(estados.includes('al_pulsar:suelto'));
});

test('WEB-101 (obligatorio): el botón debe responder de verdad y solo se permiten ciertos bloques', () => {
  const reto = buscar('WEB-101');
  const bien = { bloques: [b('inicio', {}, [b('titulo', { texto: 'Hola' }),
    b('boton', { texto: 'Pulsa', color: '#5B14C8' }, [b('al_pulsar', {}, [b('mostrar_mensaje', { texto: '¡Hola!' })])])])] };
  assert.equal(W.evaluar(reto, bien).superado, true);
  const sinAccion = { bloques: [b('inicio', {}, [b('titulo', { texto: 'Hola' }), b('boton', { texto: 'Pulsa' })])] };
  const ev = W.evaluar(reto, sinAccion);
  assert.equal(ev.superado, false);
  const conImagen = { bloques: [b('inicio', {}, [b('titulo', { texto: 'Hola' }), b('imagen', { fuente: 'gato' }),
    b('boton', { texto: 'Pulsa' }, [b('al_pulsar', {}, [b('mostrar_mensaje', { texto: 'Hi' })])])])] };
  const ev2 = W.evaluar(reto, conImagen);
  assert.equal(ev2.superado, false, 'imagen no está permitida en este reto');
  assert.ok(ev2.requisitos.some((r) => r.id === 'bloques_no_permitidos'));
});

test('WEB-102: «Repetir» desenrolla y produce 3 imágenes', () => {
  const prog = { bloques: [b('inicio', {}, [b('caja', {}, [
    b('titulo', { texto: 'Rex' }), b('repetir', { veces: '3' }, [b('imagen', { fuente: 'leon' })]),
    b('lista', { items: 'Salta\nCorre\nVuela' }),
    b('boton', { texto: 'Saluda' }, [b('al_pulsar', {}, [b('mostrar_mensaje', { texto: '¡Hola!' })])])])])] };
  const ev = W.evaluar(buscar('WEB-102'), prog);
  const r = ids(ev);
  assert.equal(r.r4.ok, true);
  assert.equal(r.r3.ok, true);
  assert.equal(r.r5.ok, true);
});

test('WEB-103 (evaluación): el orden importa y el contraste se mide', () => {
  const ok = { bloques: [b('inicio', {}, [b('fondo', { color: '#FFE9A8' }), b('titulo', { texto: 'Hola' }), b('imagen', { fuente: 'sol' }), b('parrafo', { texto: 'Texto' }), b('boton', { texto: 'Ir' })])] };
  assert.equal(W.evaluar(buscar('WEB-103'), ok).superado, true);
  const mal = { bloques: [b('inicio', {}, [b('fondo', { color: '#FFE9A8' }), b('imagen', { fuente: 'sol' }), b('titulo', { texto: 'Hola' }), b('parrafo', { texto: 'Texto' }), b('boton', { texto: 'Ir' })])] };
  assert.equal(ids(W.evaluar(buscar('WEB-103'), mal)).r1.ok, false);
  const ilegible = { bloques: [b('inicio', {}, [b('fondo', { color: '#1D1744' }), b('titulo', { texto: 'Hola' }), b('imagen', { fuente: 'sol' }), b('parrafo', { texto: 'Texto' }), b('boton', { texto: 'Ir' })])] };
  assert.equal(ids(W.evaluar(buscar('WEB-103'), ilegible)).r3.ok, false);
});

test('la salida son DATOS: el texto malicioso queda como texto y los estilos solo admiten listas cerradas', () => {
  const prog = { bloques: [b('inicio', {}, [b('titulo', { texto: '<img src=x onerror=alert(1)>', color: 'red; background:url(x)', alineacion: 'hack' }), b('parrafo', { texto: '"><script>alert(1)</script>' })])] };
  const ev = W.evaluar(reto1(), prog);
  const t = ev.salida.nodos[0];
  assert.equal(t.texto, '<img src=x onerror=alert(1)>', 'se guarda tal cual: vista.js lo pinta con textContent');
  assert.equal(t.estilo.color, undefined, 'color inválido descartado');
  assert.equal(t.estilo.alineacion, 'izquierda', 'opción no válida vuelve al valor por defecto');
  assert.equal(typeof W.aHTML, 'undefined', 'no existe render a HTML en cadena');
});

test('sanear: descarta tipos desconocidos, colores inválidos no pasan y respeta límites', () => {
  const s = W.sanear({ bloques: [{ tipo: 'hack', params: {} }, b('inicio', {}, [b('fondo', { color: 'red; background:url(x)' })])] });
  assert.equal(s.programa.bloques.length, 1);
  assert.ok(s.errores.includes('bloque_desconocido'));
  const ev = W.evaluar(reto1(), { bloques: [b('inicio', {}, [b('fondo', { color: 'red; background:url(x)' })])] });
  assert.equal(ids(ev).r6.ok, false);
  const enorme = { bloques: Array.from({ length: 300 }, () => b('inicio')) };
  assert.ok(W.sanear(enorme).total <= W.MAX_BLOQUES);
});

test('la huella es estable y cambia si cambia el programa', () => {
  const p = { bloques: [b('inicio', {}, [b('titulo', { texto: 'A' })])] };
  const q = JSON.parse(JSON.stringify(p));
  q.bloques[0].id = 'otro'; q.bloques[0].hijos[0].id = 'otro2';
  assert.equal(W.evaluar(reto1(), p).huella, W.evaluar(reto1(), q).huella);
  q.bloques[0].hijos[0].params.texto = 'B';
  assert.notEqual(W.evaluar(reto1(), p).huella, W.evaluar(reto1(), q).huella);
});

test('todos los retos oficiales son resolubles (tienen requisitos válidos)', () => {
  BASE.forEach((r) => {
    const n = W.normalizarReto(r);
    assert.ok(n.requisitos.length >= 2, r.codigo);
    n.requisitos.forEach((q) => {
      if (q.tipo === 'bloque') assert.ok(W.BLOQUES[q.bloque], r.codigo + ' ' + q.bloque);
    });
    if (r.pasos) r.pasos.forEach((p) => p.requisitos.forEach((id) => assert.ok(n.requisitos.some((q) => q.id === id), r.codigo + ' paso ' + id)));
  });
});


const C = (tipo, params = {}, hijos = []) => b(tipo, params, hijos);
const retoLibre = (requisitos) => ({ codigo: 'T', etapa: 'pro', modalidad: 'libre', requisitos });

test('referencias por nombre: «Cambiar texto de…» solo cuenta si apunta a un elemento que existe', () => {
  const req = [{ id: 'r', tipo: 'bloque', bloque: 'cambiar_texto', etiqueta: 'x' }];
  const mal = { bloques: [C('inicio', {}, [C('boton', { texto: 'A' }, [C('al_pulsar', {}, [C('cambiar_texto', { objetivo: 'fantasma', texto: 'Hola' })])])])] };
  const ev = W.evaluar(retoLibre(req), mal);
  assert.equal(ev.requisitos[0].ok, false);
  assert.equal(ev.requisitos[0].nivel, 2);
  assert.match(ev.requisitos[0].detalle, /nombre que no existe/);
  const bien = { bloques: [C('inicio', {}, [C('titulo', { texto: 'Hola', nombre: 'saludo' }), C('boton', { texto: 'A' }, [C('al_pulsar', {}, [C('cambiar_texto', { objetivo: 'saludo', texto: 'Adiós' })])])])] };
  assert.equal(W.evaluar(retoLibre(req), bien).requisitos[0].ok, true);
});

test('la simulación comprueba efectos reales: mensaje, sonido, variable y animación', () => {
  const prog = { bloques: [C('inicio', {}, [C('variable', { variable: 'puntos', valor: '0' }), C('imagen', { fuente: 'gato', nombre: 'gato' }),
    C('boton', { texto: 'Suma' }, [C('al_pulsar', {}, [C('sumar', { variable: 'puntos', cantidad: '2' }), C('sonido', { sonido: 'ding' }), C('animar', { objetivo: 'gato', animacion: 'rebotar' }),
      C('si', { variable: 'puntos', comparador: 'mayor', valor: '1' }, [C('mostrar_mensaje', { texto: 'Tienes {puntos}' })])])])])] };
  const ev = W.evaluar(retoLibre([]), prog);
  const sim = W.simular(ev.salida);
  ['variable', 'sonido', 'animar', 'mensaje'].forEach((e) => assert.ok(sim.observados.includes(e), e));
  const st = W.motor().estadoInicial(ev.salida);
  W.motor().aplicar(ev.salida.nodos[1].acciones, st, []);
  assert.equal(st.mensaje, 'Tienes 2', 'sustituye {puntos}');
});

test('«Si…» no ejecuta lo de dentro si la condición no se cumple', () => {
  const prog = { bloques: [C('inicio', {}, [C('variable', { variable: 'puntos', valor: '0' }),
    C('boton', { texto: 'X' }, [C('al_pulsar', {}, [C('si', { variable: 'puntos', comparador: 'mayor', valor: '5' }, [C('mostrar_mensaje', { texto: 'Mucho' })])])])])] };
  const sim = W.simular(W.evaluar(retoLibre([]), prog).salida);
  assert.ok(!sim.observados.includes('mensaje'));
});

test('requisito de efecto: un botón sin acciones no produce el efecto pedido', () => {
  const req = [{ id: 'r', tipo: 'resultado', resultado: 'efecto', efecto: 'sonido', etiqueta: 'x' }];
  assert.equal(W.evaluar(retoLibre(req), { bloques: [C('inicio', {}, [C('boton', { texto: 'A' })])] }).requisitos[0].ok, false);
  const ok = { bloques: [C('inicio', {}, [C('boton', { texto: 'A' }, [C('al_pulsar', {}, [C('sonido', {})])])])] };
  assert.equal(W.evaluar(retoLibre(req), ok).requisitos[0].ok, true);
});

test('personalización: condiciones sobre parámetros de estilo (animación, borde, tipo de fondo)', () => {
  const req = [{ id: 'a', tipo: 'bloque', bloque: 'imagen', params: { animacion: { distintoDe: 'ninguna' } }, etiqueta: 'x' },
    { id: 'f', tipo: 'bloque', bloque: 'fondo', params: { tipo: { distintoDe: 'liso' } }, etiqueta: 'y' }];
  const sin = { bloques: [C('inicio', {}, [C('imagen', { fuente: 'gato' }), C('fondo', { color: '#FFE9A8' })])] };
  const e1 = W.evaluar(retoLibre(req), sin);
  assert.equal(e1.requisitos[0].ok, false); assert.equal(e1.requisitos[1].ok, false);
  const con = { bloques: [C('inicio', {}, [C('imagen', { fuente: 'gato', animacion: 'girar' }), C('fondo', { color: '#FFE9A8', tipo: 'degradado', color2: '#BFE3FF' })])] };
  const e2 = W.evaluar(retoLibre(req), con);
  assert.equal(e2.requisitos[0].ok, true); assert.equal(e2.requisitos[1].ok, true);
  assert.match(W.fondoCSS(e2.salida), /linear-gradient/);
});

test('paleta restringida: acciones concretas excluyen al resto; sin acciones, se permiten las de los eventos permitidos', () => {
  assert.ok(W.permitido('mostrar_mensaje', ['boton']));
  assert.ok(W.permitido('al_pulsar', ['boton']));
  assert.ok(!W.permitido('imagen', ['boton']));
  assert.ok(W.permitido('sonido', ['boton', 'sonido']));
  assert.ok(!W.permitido('mostrar_mensaje', ['boton', 'sonido']));
  assert.ok(W.catalogo('kids').length >= 15 && W.catalogo('pro').length > W.catalogo('kids').length);
});

test('variables con nombre inválido no pasan y el programa sigue siendo seguro', () => {
  const prog = { bloques: [C('inicio', {}, [C('variable', { variable: 'Mala Variable;', valor: '1' })])] };
  const ev = W.evaluar(retoLibre([{ id: 'r', tipo: 'bloque', bloque: 'variable', etiqueta: 'x' }]), prog);
  assert.equal(ev.requisitos[0].ok, false);
  assert.equal(ev.requisitos[0].nivel, 2);
});
