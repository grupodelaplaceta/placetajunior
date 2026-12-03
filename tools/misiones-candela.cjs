'use strict';
/* Misiones oficiales de Candela (Placeta Junior Code): datos, soluciones de referencia y generador.
   `node tools/misiones-candela.cjs` reescribe la lista MISIONES de public/js/pj-code-oficiales.js.
   Las soluciones NO se publican: solo las usa tests/candela-misiones.test.cjs para comprobar que cada ejercicio se puede resolver. */
const fs = require('fs');
const path = require('path');

const av = { op: 'avanzar' };
const gD = { op: 'girar', dir: 'derecha' };
const gI = { op: 'girar', dir: 'izquierda' };
const rep = (n, ...b) => ({ op: 'repetir', veces: n, bloques: b });
const si = (cond, hacia, ok, no) => ({ op: 'si', condicion: cond, hacia, bloques: ok, bloques_no: no || [] });
const obst = (...p) => p.map(([x, y]) => ({ x, y }));

function ej(id, etapa, dif, titulo, explicacion, objetivo_texto, permitidos, escenario, inicio, objetivo, pistas, solucion, max_bloques) {
  const e = { identificador: id, etapa, dificultad: dif, titulo, explicacion, objetivo_texto, bloques_permitidos: permitidos,
    escenario: Object.assign({ tipo: 'cuadricula', ancho: 6, alto: 6, obstaculos: [], monedas: [] }, escenario), inicio, objetivo, pistas };
  if (max_bloques) e.max_bloques = max_bloques;
  return { e, solucion };
}
const I = (x, y, direccion) => ({ x, y, direccion: direccion || 'derecha' });

const MISIONES = [
  { id: 'pjc-candela-1', titulo: 'Misión de Candela: primeros pasos', descripcion: 'Mueve a Candela con bloques hasta la estrella: avanza, gira y esquiva rocas.', tiempo: 15, edad: '6-9', dificultad: 'facil', ejercicios: [
    ej('PJC-001', 'Primaria', 'Inicial', 'Primeros pasos', 'Cada bloque AVANZAR mueve a Candela una casilla.', 'Lleva a Candela hasta la estrella.', ['avanzar'], {}, I(0, 0), { posicion: { x: 3, y: 0 }, max_pasos: 4 }, ['Cuenta las casillas que hay hasta la estrella.'], [av, av, av]),
    ej('PJC-002', 'Primaria', 'Inicial', 'Una esquina', 'GIRAR cambia hacia dónde mira Candela. Después, AVANZAR va hacia allí.', 'Avanza, gira a la derecha y llega a la estrella.', ['avanzar', 'girar'], {}, I(0, 0), { posicion: { x: 2, y: 2 }, max_pasos: 6 }, ['Primero avanza dos casillas. Luego gira a la derecha.'], [av, av, gD, av, av]),
    ej('PJC-003', 'Primaria', 'Inicial', 'Salta la roca', 'Candela no puede pasar por las rocas. Hay que rodearlas.', 'Llega a la estrella sin chocar con la roca.', ['avanzar', 'girar'], { obstaculos: obst([1, 0]) }, I(0, 0), { posicion: { x: 2, y: 0 }, max_pasos: 8 }, ['Baja una casilla, avanza y vuelve a subir.'], [gD, av, gI, av, av, gI, av]),
    ej('PJC-004', 'Primaria', 'Inicial', 'Recoge las monedas', 'Candela recoge una moneda cuando pasa por encima.', 'Recoge las 2 monedas y llega a la estrella.', ['avanzar', 'girar'], { monedas: obst([1, 0], [2, 0]) }, I(0, 0), { posicion: { x: 3, y: 0 }, monedas: 2, max_pasos: 3 }, ['Las monedas están en el camino a la estrella.'], [av, av, av]),
    ej('PJC-005', 'Primaria', 'Inicial', 'El caminito', 'Combina avanzar y girar para seguir el camino.', 'Sigue el camino hasta la estrella.', ['avanzar', 'girar'], { obstaculos: obst([1, 0], [1, 1]) }, I(0, 0), { posicion: { x: 3, y: 0 }, max_pasos: 14 }, ['Hay una pared de rocas. Baja dos casillas, rodéala y vuelve a subir.'], [gD, av, av, gI, av, av, gI, av, av, gD, av]) ] },
  { id: 'pjc-candela-2', titulo: 'Misión de Candela: bucles', descripcion: 'Aprende a repetir pasos con el bloque REPETIR y hazlo con menos bloques.', tiempo: 15, edad: '7-10', dificultad: 'media', ejercicios: [
    ej('PJC-006', 'Primaria', 'Básica', 'Repite y avanza', 'REPETIR hace lo de dentro varias veces. Ahorra bloques.', 'Llega a la estrella usando REPETIR.', ['avanzar', 'repetir'], {}, I(0, 0), { posicion: { x: 5, y: 0 }, max_pasos: 5, debe_usar: ['repetir'] }, ['Pon un AVANZAR dentro de REPETIR y elige 5 veces.'], [rep(5, av)]),
    ej('PJC-007', 'Primaria', 'Básica', 'Monedas en fila', 'Un bucle recoge todas las monedas de una fila.', 'Recoge las 4 monedas con un bucle.', ['avanzar', 'repetir'], { monedas: obst([1, 3], [2, 3], [3, 3], [4, 3]) }, I(0, 3), { posicion: { x: 4, y: 3 }, monedas: 4, max_pasos: 4, debe_usar: ['repetir'] }, ['Son 4 casillas hacia delante.'], [rep(4, av)]),
    ej('PJC-008', 'Primaria', 'Básica', 'La escalera', 'Un bucle puede repetir varios bloques seguidos.', 'Sube la escalera hasta la estrella.', ['avanzar', 'girar', 'repetir'], {}, I(0, 5), { posicion: { x: 3, y: 2 }, max_pasos: 12, debe_usar: ['repetir'] }, ['Se repite: avanzar, girar izquierda, avanzar, girar derecha.'], [rep(3, av, gI, av, gD)]),
    ej('PJC-009', 'Primaria', 'Media', 'El cuadrado', 'Cuatro lados iguales: repetir cuatro veces.', 'Da la vuelta al cuadrado y vuelve al principio.', ['avanzar', 'girar', 'repetir'], {}, I(1, 1), { posicion: { x: 1, y: 1 }, max_pasos: 12, debe_usar: ['repetir'] }, ['En cada lado: avanza 2 y gira a la derecha.'], [rep(4, av, av, gD)]),
    ej('PJC-010', 'Primaria', 'Media', 'Rodea el lago', 'Combina bucles con giros para rodear las rocas.', 'Llega a la estrella rodeando las rocas.', ['avanzar', 'girar', 'repetir'], { obstaculos: obst([1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2]) }, I(0, 3), { posicion: { x: 4, y: 0 }, max_pasos: 14, debe_usar: ['repetir'] }, ['Sube por el borde, cruza arriba y baja a la estrella.'], [gI, rep(3, av), gD, rep(4, av)]) ] },
  { id: 'pjc-candela-3', titulo: 'Misión de Candela: decisiones', descripcion: 'Enseña a Candela a decidir con SI: si hay una roca delante, hace otra cosa.', tiempo: 20, edad: '8-12', dificultad: 'media', ejercicios: [
    ej('PJC-011', 'Primaria', 'Media', 'Si hay roca', 'SI mira una condición. Si se cumple, hace lo de dentro.', 'Esquiva la roca con un SI.', ['avanzar', 'girar', 'si'], { obstaculos: obst([2, 0]) }, I(0, 0), { posicion: { x: 3, y: 0 }, max_pasos: 12, debe_usar: ['si'] }, ['Avanza. Si tienes una roca delante, baja y rodéala.'], [av, si('obstaculo', 'delante', [gD, av, gI, av, av, gI, av, gD])]),
    ej('PJC-012', 'Primaria', 'Media', 'Dos caminos', 'SI puede tener una parte «si no» para cuando no se cumple.', 'Llega a la estrella, haya o no una roca.', ['avanzar', 'girar', 'si'], { obstaculos: obst([1, 0]) }, I(0, 0), { posicion: { x: 2, y: 0 }, max_pasos: 12, debe_usar: ['si'] }, ['Si hay roca delante, rodéala. Si no, avanza.'], [si('obstaculo', 'delante', [gD, av, gI, av, av, gI, av, gD], [av, av])]),
    ej('PJC-013', 'Secundaria', 'Media', 'Hasta la estrella', 'REPETIR HASTA LA META repite sin contar hasta llegar.', 'Llega a la estrella sin saber cuántas casillas hay.', ['avanzar', 'repetir_hasta'], {}, I(0, 2), { posicion: { x: 5, y: 2 }, max_pasos: 8, debe_usar: ['repetir_hasta'] }, ['Mete AVANZAR en REPETIR HASTA LA META.'], [{ op: 'repetir_hasta', bloques: [av] }]),
    ej('PJC-014', 'Secundaria', 'Media', 'El pasillo con vueltas', 'Un bucle con un SI dentro recorre un camino sin saber su forma.', 'Llega a la estrella siguiendo el pasillo.', ['avanzar', 'girar', 'si', 'repetir_hasta'], { obstaculos: obst([3, 0], [3, 1], [0, 1], [1, 1]) }, I(0, 0), { posicion: { x: 5, y: 3 }, max_pasos: 24, debe_usar: ['repetir_hasta', 'si'] }, ['Si hay roca delante, gira a la derecha. Si no, avanza.'], [{ op: 'repetir_hasta', bloques: [si('obstaculo', 'delante', [gD], [av])] }]) ] },
  { id: 'pjc-candela-4', titulo: 'Misión de Candela: retos finales', descripcion: 'Retos para pensar: saltar, retroceder y resolver con pocos bloques.', tiempo: 20, edad: '10-14', dificultad: 'dificil', ejercicios: [
    ej('PJC-015', 'Secundaria', 'Avanzada', 'Media vuelta', 'GIRAR 180° da la vuelta entera de una vez.', 'Vuelve hasta la estrella con media vuelta.', ['avanzar', 'girar_180'], {}, I(3, 0), { posicion: { x: 1, y: 0 }, max_pasos: 4, debe_usar: ['girar_180'] }, ['Mira hacia el otro lado y avanza.'], [{ op: 'girar_180' }, av, av]),
    ej('PJC-016', 'Secundaria', 'Avanzada', 'Marcha atrás', 'RETROCEDER va hacia atrás sin girar.', 'Llega a la estrella sin dar la vuelta.', ['avanzar', 'retroceder'], {}, I(3, 3), { posicion: { x: 0, y: 3 }, max_pasos: 3 }, ['Candela mira a la derecha y la estrella está a la izquierda.'], [{ op: 'retroceder' }, { op: 'retroceder' }, { op: 'retroceder' }]),
    ej('PJC-017', 'Secundaria', 'Avanzada', 'Salto de roca', 'SALTAR pasa por encima de una roca.', 'Salta la roca y recoge la moneda.', ['avanzar', 'saltar'], { obstaculos: obst([2, 4]), monedas: obst([4, 4]) }, I(0, 4), { posicion: { x: 4, y: 4 }, monedas: 1, max_pasos: 4, debe_usar: ['saltar'] }, ['SALTAR avanza dos casillas. Avanza, salta la roca y avanza otra vez.'], [av, { op: 'saltar' }, av]),
    ej('PJC-018', 'Secundaria', 'Avanzada', 'Pocos bloques', 'Un buen programa dice más con menos bloques.', 'Rodea el cuadrado de rocas con pocos bloques.', ['avanzar', 'girar', 'repetir'], { obstaculos: obst([1, 1], [2, 1], [1, 2], [2, 2]) }, I(0, 0), { posicion: { x: 3, y: 3 }, max_pasos: 14, debe_usar: ['repetir'] }, ['Hay dos tramos iguales: rodea por arriba y baja.'], [rep(3, av), gD, rep(3, av)], 6),
    ej('PJC-019', 'Secundaria', 'Avanzada', 'El gran tesoro', 'Junta todo lo aprendido: bucles, giros y decisiones.', 'Recoge las 3 monedas y llega a la estrella.', ['avanzar', 'girar', 'repetir', 'si'], { obstaculos: obst([2, 1], [2, 2]), monedas: obst([1, 0], [3, 0], [3, 3]) }, I(0, 0), { posicion: { x: 3, y: 3 }, monedas: 3, max_pasos: 16, debe_usar: ['repetir'] }, ['Primero la fila de arriba, después baja por la derecha.'], [rep(3, av), gD, rep(3, av)]) ] }
];

function contenido(m) {
  return { version: 2, bloques: [{ tipo: 'code_blocks', titulo: m.titulo, lenguaje: 'placeta_blocks', objetivo_texto: m.descripcion, ejercicios: m.ejercicios.map((x) => x.e) }] };
}
function actividades() {
  return MISIONES.map((m) => ({ id: m.id, titulo: m.titulo, descripcion: m.descripcion, categoria: 'Pensamiento computacional', tipo: 'code_blocks',
    edad_recomendada: m.edad, dificultad: m.dificultad, tiempo_estimado: m.tiempo, num_preguntas: m.ejercicios.length, num_fases: m.ejercicios.length,
    nombre_entidad: 'Placeta Junior', tipo_titular: 'interno', recompensa: 0, subvencionada: false, precio_licencia: 0, precio_intento: 0, contenido: contenido(m) }));
}
module.exports = { MISIONES, actividades };

if (require.main === module) {
  const f = path.join(__dirname, '..', 'public', 'js', 'pj-code-oficiales.js');
  const s = fs.readFileSync(f, 'utf8');
  const nuevo = s.replace(/const MISIONES = \[.*\];/, () => 'const MISIONES = ' + JSON.stringify(actividades()) + ';');
  fs.writeFileSync(f, nuevo);
  console.log('Misiones escritas:', MISIONES.length);
}
