const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const jsDir = path.join(__dirname, '..', 'public', 'js', 'actividades');

function cargar() {
  const context = {
    console, Math, JSON, Object, Array, Number, String, Set,
    document: { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } },
    localStorage: { getItem: () => JSON.stringify({ idioma: 'es' }) },
    pantallaIdx: 0, kpScore: { verdes: 0, rojos: 0 }
  };
  context.window = context;
  vm.createContext(context);
  for (const f of ['i18n.js', 'core.js', 'matematicas.js', 'retos.js', 'creativas.js']) vm.runInContext(fs.readFileSync(path.join(jsDir, f), 'utf8'), context, { filename: f });
  return context;
}

const BLOQUES = [
  ...['repetir', 'nota', 'agudo', 'instrumento', 'ritmo', 'crear'].map((modo) => ({ tipo: 'musica', datos: { modo, cantidad: 2 } })),
  { tipo: 'silabas_conectar', datos: { palabras: ['ca-sa', 'me-sa', 'lu-na', 'pe-lo-ta'] } },
  ...['iguales', 'operacion', 'resultado', 'parejas'].flatMap((modo) => [1, 2, 3].map((cifras) => ({ tipo: 'cartas_mates', datos: { modo, cifras, operaciones: ['suma', 'resta', 'multiplicacion', 'division'], cantidad: 3 } }))),
  ...['complementario', 'analogo', 'calidos', 'frios', 'tiempo'].map((modo) => ({ tipo: 'colorimetria', datos: { modo, escenario: 'pasarela', cantidad: 2 } })),
  ...['dentro', 'senala', 'semana', 'formato'].flatMap((modo) => [1, 2, 3].map((nivel) => ({ tipo: 'calendario', datos: { modo, nivel, cantidad: 6 } }))),
  ...['mezclar', 'primarios', 'clasificar'].map((modo) => ({ tipo: 'pintura', datos: { modo, nivel: 3, cantidad: 3 } }))
];

test('Las actividades creativas crean y pintan todas sus variantes', () => {
  const ctx = cargar();
  for (const b of BLOQUES) {
    const p = ctx.PJPNueva.crear(b);
    assert.ok(p.length > 0, `${b.tipo}/${b.datos.modo} crea pantallas`);
    for (const x of p) assert.match(ctx.PJPNueva.render(x.s, x.e), /pn-screen/);
    assert.ok(ctx.PJPNueva.texto(p[0].s));
  }
});

test('Cartas de mates: las cartas correctas dan el resultado pedido', () => {
  const ctx = cargar();
  const calc = (t) => { const [a, op, b] = t.split(' '); return { '+': +a + +b, '−': a - b, '×': a * b, '÷': a / b }[op]; };
  for (let r = 0; r < 30; r++) {
    for (const p of ctx.PJPNueva.crear({ tipo: 'cartas_mates', datos: { modo: 'iguales', cifras: 2, operaciones: ['suma', 'resta', 'multiplicacion', 'division'] } })) {
      for (const c of p.s.cartas) assert.equal(calc(c.t) === p.s.obj, !!c.ok, `${c.t} frente a ${p.s.obj}`);
    }
  }
});

test('Laboratorio de pintura: cada receta reproduce su color objetivo', () => {
  const ctx = cargar();
  const p = ctx.PJPNueva.crear({ tipo: 'pintura', datos: { modo: 'mezclar', nivel: 3, cantidad: 8 } });
  for (const x of p) assert.deepEqual(ctx.PJCreativas.mezcla(x.s.receta), x.s.objetivo);
});

test('Calendario: la fecha objetivo cae dentro del mes y la respuesta está entre las opciones', () => {
  const ctx = cargar();
  for (let r = 0; r < 20; r++) for (const modo of ['dentro', 'formato']) for (const p of ctx.PJPNueva.crear({ tipo: 'calendario', datos: { modo, nivel: 3, cantidad: 8 } })) {
    const dm = new Date(p.s.anio, p.s.m + 1, 0).getDate();
    assert.ok(p.s.obj >= 1 && p.s.obj <= dm);
    if (modo === 'dentro') assert.equal(Math.abs(p.s.obj - p.s.hoy), p.s.salto);
    else { assert.ok(p.s.ops.includes(p.s.sol)); assert.equal(new Set(p.s.ops).size, p.s.ops.length); }
  }
});
