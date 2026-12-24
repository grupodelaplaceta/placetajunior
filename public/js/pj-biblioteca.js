/* Biblioteca de Placeta Junior: actividades de ampliación de los cuadernillos en papel.
   Forman parte del catálogo normal (ids «pjb-…»), usan los colores del cuadernillo y no tienen PDF.
   Para anunciar la compra: poner la dirección de Amazon en «amazon». */
(function (g) {
  'use strict';
  const serie = (patron, huecos) => ({ serie: patron.split(' '), huecos: huecos || 1 });
  const fuera = (igual, distinto, total) => ({ igual, distinto, total });
  const vuelta = (igual, total) => ({ igual, espejo: true, total });
  const LIBROS = [
    { id: 'logica-3', edad: 3, color: '#FFC500', tinta: '#1E1845', actividades: [
      ['patrones', 'Patrones', 'series_dibujos', { series: [serie('GATO PATO GATO PATO'), serie('SOL LUNA SOL LUNA'), serie('MANZANA PERA MANZANA PERA'), serie('PEZ RANA PEZ RANA'), serie('GLOBO FLOR GLOBO FLOR'), serie('COCHE TREN COCHE TREN')] }],
      ['intruso', 'El intruso', 'intruso', { rondas: [fuera('MANZANA', 'GLOBO', 6), fuera('PATO', 'COCHE', 6), fuera('SOL', 'ZAPATO', 6), fuera('PEZ', 'CASA', 6), fuera('FLOR', 'TAZA', 6), fuera('GATO', 'BARCO', 6)] }],
      ['parejas', 'Parejas', 'parejas', { modo: 'iguales', rondas: [['MANZANA', 'GATO', 'PEZ'], ['SOL', 'PATO', 'COCHE'], ['FLOR', 'PERRO', 'GLOBO'], ['CASA', 'RANA', 'LUNA']] }],
      ['laberintos', 'Laberintos', 'laberinto', { lado: 3, cantidad: 4 }]
    ] },
    { id: 'logica-4', edad: 4, color: '#FF8A00', tinta: '#1E1845', actividades: [
      ['patrones', 'Patrones', 'series_dibujos', { series: [serie('SOL NUBE MANZANA SOL NUBE'), serie('GATO PERRO PATO GATO PERRO'), serie('FRESA LIMÓN UVA FRESA LIMÓN'), serie('COCHE BARCO AVIÓN COCHE BARCO'), serie('PEZ RANA PATO PEZ RANA'), serie('FLOR SETA ÁRBOL FLOR SETA')] }],
      ['intruso', 'El intruso', 'intruso', { rondas: [fuera('ZORRO', 'PERRO', 8), fuera('NARANJA', 'TOMATE', 8), fuera('BALLENA', 'DELFÍN', 8), fuera('GALLO', 'PATO', 8), fuera('LEÓN', 'TIGRE', 8), fuera('MANZANA', 'PERA', 8)] }],
      ['cuadriculas', 'Cuadrículas', 'cuadricula', { rondas: [['ESTRELLA', 'FLOR', 'GLOBO'], ['SOL', 'LUNA', 'NUBE'], ['GATO', 'PERRO', 'PATO'], ['MANZANA', 'PERA', 'FRESA'], ['COCHE', 'TREN', 'BARCO'], ['PEZ', 'RANA', 'TORTUGA']] }],
      ['laberintos', 'Laberintos', 'laberinto', { lado: 4, cantidad: 4 }]
    ] },
    { id: 'logica-5', edad: 5, color: '#12C894', tinta: '#1E1845', actividades: [
      ['patrones', 'Patrones', 'series_dibujos', { series: [serie('PEZ PEZ PATO PATO PEZ PEZ', 2), serie('SOL SOL LUNA SOL SOL', 1), serie('GATO PERRO PERRO GATO PERRO', 1), serie('FLOR FLOR SETA SETA FLOR FLOR', 2), serie('COCHE BARCO BARCO COCHE BARCO', 1), serie('UVA FRESA LIMÓN UVA FRESA', 1), serie('GLOBO GLOBO TAZA GLOBO GLOBO', 1)] }],
      ['intruso', 'El intruso', 'intruso', { rondas: [vuelta('PEZ', 8), vuelta('PATO', 8), vuelta('COCHE', 8), vuelta('ZAPATO', 8), vuelta('CARACOL', 8), vuelta('BALLENA', 8)] }],
      ['contar', 'Contar', 'parejas', { modo: 'contar', rondas: [[1, 2, 3], [2, 4, 3], [5, 1, 4], [3, 6, 5], [4, 2, 6]] }],
      ['laberintos', 'Laberintos', 'laberinto', { lado: 5, cantidad: 4 }]
    ] }
  ];
  LIBROS.forEach((l) => {
    l.titulo = 'Lógica y patrones'; l.coleccion = 'Piensa y juega · Educación Infantil'; l.paginas = 110; l.amazon = '';
    l.portada = '/img/biblioteca/' + l.id + '.webp';
    l.tema = { fondo: '#FAEBC0', principal: '#7C3AED', tinta: l.tinta, acento: l.color };
  });
  // Traducciones revisadas (castellano, catalán, euskera, inglés): así no pasan por la traducción automática
  const TX = {
    patrones: ['Patrones', 'Patrons', 'Patroiak', 'Patterns'],
    intruso: ['El intruso', 'L’intrús', 'Arrotza', 'Odd one out'],
    parejas: ['Parejas', 'Parelles', 'Bikoteak', 'Pairs'],
    cuadriculas: ['Cuadrículas', 'Quadrícules', 'Koadrikulak', 'Grids'],
    contar: ['Contar', 'Comptar', 'Zenbatu', 'Counting'],
    laberintos: ['Laberintos', 'Laberints', 'Labirintoak', 'Mazes'],
    cuadernillo: ['Cuadernillo {n} años', 'Quadern {n} anys', '{n} urteko koadernoa', 'Workbook, age {n}'],
    descripcion: ['Del cuadernillo «Lógica y patrones» ({n} años) de Placeta Junior.', 'Del quadern «Lògica i patrons» ({n} anys) de Placeta Junior.', 'Placeta Junior-en «Logika eta patroiak» koadernotik ({n} urte).', 'From the Placeta Junior workbook “Logic and patterns” (age {n}).'],
    logica: ['Lógica', 'Lògica', 'Logika', 'Logic'],
    comprar: ['Comprar en Amazon', 'Compra’l a Amazon', 'Erosi Amazonen', 'Buy on Amazon'],
    estanteria: ['Cada libro tiene sus juegos. Elige el tuyo.', 'Cada llibre té els seus jocs. Tria el teu.', 'Liburu bakoitzak bere jolasak ditu. Aukeratu zurea.', 'Every book has its own games. Pick yours.'],
    lema: ['Lógica y patrones', 'Lògica i patrons', 'Logika eta patroiak', 'Logic and patterns'],
    edad: ['{n} años', '{n} anys', '{n} urte', 'Age {n}'],
    abrir: ['Abrir el libro', 'Obre el llibre', 'Ireki liburua', 'Open the book'],
    juegos: ['{n} juegos', '{n} jocs', '{n} jolas', '{n} games'],
    empezar: ['Empezar a jugar', 'Comença a jugar', 'Hasi jolasten', 'Start playing'],
    tusjuegos: ['Juegos de este libro', 'Jocs d’aquest llibre', 'Liburu honetako jolasak', 'Games in this book'],
    jugado: ['Ya lo has jugado', 'Ja l’has jugat', 'Jolastu duzu', 'Played'],
    otros: ['Otros libros', 'Altres llibres', 'Beste liburu batzuk', 'More books'],
    todos: ['Todos los libros', 'Tots els llibres', 'Liburu guztiak', 'All books'],
    papel: ['{n} páginas de actividades en papel', '{n} pàgines d’activitats en paper', 'Paperezko {n} orrialde', '{n} activity pages on paper'],
    d_patrones: ['¿Qué dibujo viene después?', 'Quin dibuix va després?', 'Zein marrazki dator gero?', 'Which picture comes next?'],
    d_intruso: ['Encuentra el que no es igual', 'Troba el que no és igual', 'Aurkitu desberdina dena', 'Find the one that is different'],
    d_parejas: ['Une los dibujos iguales', 'Uneix els dibuixos iguals', 'Lotu marrazki berdinak', 'Match the same pictures'],
    d_cuadriculas: ['Completa cada casilla', 'Completa cada casella', 'Bete lauki bakoitza', 'Fill in every square'],
    d_contar: ['Cuenta y elige el número', 'Compta i tria el número', 'Zenbatu eta aukeratu zenbakia', 'Count and pick the number'],
    d_laberintos: ['Busca el camino de salida', 'Busca el camí de sortida', 'Bilatu irteerako bidea', 'Find the way out'],
    pronto: ['Próximamente en Amazon', 'Properament a Amazon', 'Laster Amazonen', 'Coming soon on Amazon']
  };
  const IDIOMAS = ['es', 'ca', 'eu', 'en'];
  function idioma() {
    const leer = (k) => { try { return JSON.parse(g.localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
    const v = String(leer('junior_acc_web').idioma || leer('pj2').l || 'es').toLowerCase();
    return v === 'val' || v === 'va' ? 'ca' : v;
  }
  const tx = (clave, lang, n) => (TX[clave][Math.max(0, IDIOMAS.indexOf(lang || idioma()))]).replace('{n}', n);
  const origen = g.location && g.location.origin && g.location.origin !== 'null' ? g.location.origin : '';
  function actividad(l, [clave, nombre, tipo, datos]) {
    const img = origen + '/img/biblioteca/' + l.id + '-' + clave + '.webp?v=2';
    return {
      id: 'pjb-' + l.id + '-' + clave, titulo: nombre + ' · Cuadernillo ' + l.edad + ' años', descripcion: 'Del cuadernillo «' + l.titulo + '» (' + l.edad + ' años) de Placeta Junior.',
      categoria: 'Lógica', tipo, edad_recomendada: String(l.edad), dificultad: 'facil', nombre_entidad: 'Placeta Junior', miniatura_url: img,
      traducciones: Object.fromEntries(IDIOMAS.slice(1).map((i) => [i, { titulo: tx(clave, i) + ' · ' + tx('cuadernillo', i, l.edad), descripcion: tx('descripcion', i, l.edad), categoria: tx('logica', i) }])),
      cuadernillo: l.id, contenido: { tema: l.tema, cuadernillo: l.id, bloques: [{ tipo, datos }] }
    };
  }
  const todas = () => LIBROS.flatMap((l) => l.actividades.map((a) => actividad(l, a)));
  // Sin PDF: en su lugar se anuncia el cuadernillo en papel
  function promo(id) {
    const l = LIBROS.find((x) => x.id === id);
    if (!l) return '';
    const boton = /^https:\/\//.test(l.amazon) ? `<a href="${l.amazon}" target="_blank" rel="noopener noreferrer">${tx('comprar')}</a>` : `<button type="button" disabled>${tx('pronto')}</button>`;
    return `<aside class="pj-promo" style="--pjb-fondo:${l.tema.fondo};--pjb-tinta:${l.tema.tinta};--pjb-principal:${l.tema.principal}"><img src="${l.portada}" alt="Portada del cuadernillo ${l.titulo}, ${l.edad} años" width="150" height="150" loading="lazy"><p>Cuadernillo «${l.titulo}» · ${l.edad} años · ${l.paginas} páginas en papel</p>${boton}</aside>`;
  }
  const api = {
    promo, tx,
    libros: LIBROS, todas,
    libro: (id) => LIBROS.find((l) => l.id === id) || null,
    de: (id) => { const l = api.libro(id); return l ? l.actividades.map((a) => actividad(l, a)) : []; },
    get: (id) => todas().find((a) => a.id === String(id)) || null
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  g.PJBiblioteca = api;
})(typeof window !== 'undefined' ? window : globalThis);
