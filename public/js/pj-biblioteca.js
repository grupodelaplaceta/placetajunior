/* Biblioteca de Placeta Junior: actividades de ampliación de los cuadernillos en papel.
   Forman parte del catálogo normal (ids «pjb-…»), usan los colores del cuadernillo y no tienen PDF.
   Para anunciar la compra: añadir el ASIN de Amazon en «ASIN». */
(function (g) {
  'use strict';
  const serie = (patron, huecos) => ({ serie: patron.split(' '), huecos: huecos || 1 });
  const fuera = (igual, distinto, total) => ({ igual, distinto, total });
  const vuelta = (igual, total) => ({ igual, espejo: true, total });
  const botxifra = (ciclo, edad, color, paginas, nombre, ids) => ({ id: 'botxifra-' + ciclo, edad, color, tinta: '#1E1845', paginas, titulo: 'BOTXIFRA. Cervell ' + nombre, coleccion: 'BotXifra · Primaria', lema: 'lema_bx_' + ciclo, desc: 'desc_bx', actividades: ids.map((id) => [id, '', 'preparada', 'pja-' + id]) });
  // ASIN de Amazon de cada cuaderno a la venta; sin él sale «Próximamente»
  const ASIN = { 'logica-3': 'B0HXTHRMDJ', 'logica-4': 'B0HXT37PWV', 'botxifra-inicial': 'B0HYBNGN6R', 'botxifra-mitja': 'B0HYBS8F1Q' };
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
    ] },
    // Sus juegos son los de trazos de la web (tipo «juego»: el último dato es su nombre en js/juegos-ids.js)
    { id: 'letra-1', edad: 6, color: '#F04F6E', tinta: '#1E1845', titulo: 'Mi Letra Mola', coleccion: 'Lengua · 1.º de Primaria', lema: 'lema_letra', desc: 'desc_letra', actividades: [
      ['rectas', 'Rectas y bucles', 'juego', 'Rectes i bucles'],
      ['ondas', 'Ondas y zigzags', 'juego', 'Ones i zigzags'],
      ['abecedario', 'Abecedario', 'juego', "Traça l'abecedari"],
      ['palabras', 'Traza palabras', 'juego', 'Traça paraules'],
      ['nombre', 'Escribe el nombre', 'juego', 'Escriu el nom'],
      ['frases', 'Ordena la frase', 'juego', 'Ordena la frase']
    ] },
    // BotXifra: una actividad por tema, en el orden del cuaderno (tipo «preparada»: su ficha está en pj-junior.js)
    botxifra('inicial', '6-8', '#1288EA', 152, 'On', ['primeros-algoritmos', 'candela-programadora', 'patrones-y-repeticiones', 'quien-es', 'numeros-traviesos', 'mensajes-de-figuras', 'maquinas-de-cada-dia', 'mis-primeros-datos', 'pantallas-con-cabeza', 'ensena-a-la-maquina']),
    botxifra('mitja', '8-10', '#6A37E8', 192, 'Turbo', ['pensar-como-una-maquina', 'candela-programadora', 'bucles-con-candela', 'cada-cosa-en-su-sitio', 'calculo-y-medidas', 'codigo-binario', 'archivos-y-ordenadores', 'detectives-de-datos', 'detectives-noticias', 'entrena-una-ia']),
    botxifra('superior', '10-12', '#0C9462', 172, 'Pro', ['programas-con-variables', 'bucles-con-candela', 'puertas-logicas', 'numeros-con-ingenio', 'mensajes-secretos', 'viaje-por-internet', 'media-mediana-moda', 'seguro-en-internet', 'trucos-de-pantalla', 'entrena-una-ia'])
  ];
  LIBROS.forEach((l) => {
    l.titulo = l.titulo || 'Lógica y patrones'; l.coleccion = l.coleccion || 'Piensa y juega · Educación Infantil'; l.paginas = l.paginas || 110; l.amazon = ASIN[l.id] ? 'https://www.amazon.es/dp/' + ASIN[l.id] : '';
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
    lema_letra: ['Mi Letra Mola', 'Mi Letra Mola', 'Mi Letra Mola', 'Mi Letra Mola'],
    desc_letra: ['Del cuadernillo «Mi Letra Mola» (1.º de Primaria) de Placeta Junior: trazos, letras, palabras y frases.', 'Del quadern «Mi Letra Mola» (1r de Primària) de Placeta Junior: traços, lletres, paraules i frases.', 'Placeta Junior-en «Mi Letra Mola» koadernotik (Lehen Hezkuntzako 1. maila): trazuak, letrak, hitzak eta esaldiak.', 'From the Placeta Junior workbook “Mi Letra Mola” (Year 1): strokes, letters, words and sentences.'],
    lema_bx_inicial: ['BOTXIFRA. Cervell On', 'BOTXIFRA. Cervell On', 'BOTXIFRA. Cervell On', 'BOTXIFRA. Cervell On'],
    lema_bx_mitja: ['BOTXIFRA. Cervell Turbo', 'BOTXIFRA. Cervell Turbo', 'BOTXIFRA. Cervell Turbo', 'BOTXIFRA. Cervell Turbo'],
    lema_bx_superior: ['BOTXIFRA. Cervell Pro', 'BOTXIFRA. Cervell Pro', 'BOTXIFRA. Cervell Pro', 'BOTXIFRA. Cervell Pro'],
    desc_bx: ['Lógica, robots y mundo digital para {n} años. El cuaderno está en catalán; las actividades, en cuatro idiomas.', 'Lògica, robots i món digital per a {n} anys. El quadern és en català; les activitats, en quatre idiomes.', 'Logika, robotak eta mundu digitala, {n} urte. Koadernoa katalanez dago; jarduerak, lau hizkuntzatan.', 'Logic, robots and the digital world, ages {n}. The workbook is in Catalan; the activities, in four languages.'],
    rectas: ['Rectas y bucles', 'Rectes i bucles', 'Zuzenak eta kiribilak', 'Lines and loops'],
    ondas: ['Ondas y zigzags', 'Ones i zigzags', 'Uhinak eta sigi-sagak', 'Waves and zigzags'],
    abecedario: ['El abecedario', 'L’abecedari', 'Alfabetoa', 'The alphabet'],
    palabras: ['Traza palabras', 'Traça paraules', 'Idatzi hitzak', 'Trace words'],
    nombre: ['Escribe el nombre', 'Escriu el nom', 'Idatzi izena', 'Write the name'],
    frases: ['Ordena la frase', 'Ordena la frase', 'Ordenatu esaldia', 'Order the sentence'],
    d_rectas: ['Repasa líneas, cruces y círculos', 'Repassa línies, creus i cercles', 'Errepasatu lerroak eta zirkuluak', 'Trace lines, crosses and circles'],
    d_ondas: ['Sigue el trazo sin salirte', 'Segueix el traç sense sortir-te’n', 'Jarraitu trazua atera gabe', 'Follow the line'],
    d_abecedario: ['Cada letra, con su orden', 'Cada lletra, amb el seu ordre', 'Letra bakoitza, bere ordenan', 'Every letter in order'],
    d_palabras: ['Repasa la palabra del dibujo', 'Repassa la paraula del dibuix', 'Errepasatu marrazkiaren hitza', 'Trace the picture’s word'],
    d_nombre: ['¿Cómo se llama el dibujo?', 'Com es diu el dibuix?', 'Nola du izena marrazkiak?', 'What is in the picture?'],
    d_frases: ['Pon las palabras en orden', 'Posa les paraules en ordre', 'Jarri hitzak ordenan', 'Put the words in order'],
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
    const img = origen + '/img/biblioteca/' + l.id + '-' + clave + '.webp?v=3';
    return {
      id: 'pjb-' + l.id + '-' + clave, titulo: nombre + ' · Cuadernillo ' + l.edad + ' años', descripcion: 'Del cuadernillo «' + l.titulo + '» (' + l.edad + ' años) de Placeta Junior.',
      categoria: 'Lógica', tipo, edad_recomendada: String(l.edad), dificultad: 'facil', nombre_entidad: 'Placeta Junior', miniatura_url: img,
      traducciones: Object.fromEntries(IDIOMAS.slice(1).map((i) => [i, { titulo: tx(clave, i) + ' · ' + tx('cuadernillo', i, l.edad), descripcion: tx('descripcion', i, l.edad), categoria: tx('logica', i) }])),
      cuadernillo: l.id, contenido: { tema: l.tema, cuadernillo: l.id, bloques: [{ tipo, datos }] }
    };
  }
  // Los juegos de trazos y las actividades preparadas ya salen en su sección: no se repiten en el catálogo
  const catalogables = (l) => l.actividades.filter((a) => a[2] !== 'juego' && a[2] !== 'preparada').map((a) => actividad(l, a));
  const todas = () => LIBROS.flatMap(catalogables);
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
    de: (id) => { const l = api.libro(id); return l ? catalogables(l) : []; },
    get: (id) => todas().find((a) => a.id === String(id)) || null
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  g.PJBiblioteca = api;
})(typeof window !== 'undefined' ? window : globalThis);
