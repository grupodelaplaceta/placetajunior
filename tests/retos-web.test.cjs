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

test('el HTML generado escapa el texto del alumno y no incluye scripts suyos', () => {
  const prog = { bloques: [b('inicio', {}, [b('titulo', { texto: '<img src=x onerror=alert(1)>' }), b('parrafo', { texto: '"><script>alert(1)</script>' })])] };
  const ev = W.evaluar(reto1(), prog);
  const html = W.aHTML(ev.salida);
  assert.ok(!/<img src=x/.test(html));
  assert.ok(!/<script>alert/.test(html));
  assert.equal((html.match(/<script>/g) || []).length, 1, 'solo el runtime fijo');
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
