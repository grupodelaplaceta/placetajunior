/* Placeta Junior · Pruebas de los ejercicios nuevos (/demos). No aparecen en el inicio ni en el catálogo.
   Contenido escrito en cada idioma, sin traducción automática. */
(function (g) {
  'use strict';
  const L = ['es', 'ca', 'eu', 'en'];
  const dib = (n) => '/img/dibujos/' + n + '.svg';
  const h = (texto, respuesta, opciones, explica, dibujo) => ({ texto, respuesta, opciones, explica, dibujo });
  const er = (texto, error, correccion, explica, dibujo) => ({ texto, error, correccion, explica, dibujo });
  const fr = (respuesta, alternativas, dibujo) => ({ respuesta, alternativas, palabras: respuesta.split(' '), dibujo });
  const cl = (categorias, lista) => ({ categorias, elementos: lista.map(([texto, i]) => ({ texto, categoria: categorias[i] })) });
  const pa = (lista) => ({ modo: 'escribir', pares: lista.map(([d, der]) => ({ izq_img: dib(d), der })) });
  const BAL = [{ figuras: 2, total: 10 }, { figuras: 3, mas: 2, total: 17 }, { figuras: 4, mas: 5, total: 33 }];

  const DEMOS = [
    { id: 't1', codigo: 'T1', tipo: 'letra_perdida', nombre: ['La letra perdida', 'La lletra perduda', 'Letra galdua', 'The missing letter'], datos: {
      es: { ejercicios: [h('_aca', 'v', ['v', 'b'], '«Vaca» se escribe con v.', 'vaca'), h('ca_allo', 'b', ['b', 'v'], '«Caballo» se escribe con b.', 'CABALLO'), h('_uevo', 'h', ['h', 'g'], '«Huevo» empieza con h.', 'HUEVO')] },
      ca: { ejercicios: [h('ro_a', 's', ['s', 'ss'], '«Rosa» s’escriu amb una sola s.', 'FLOR'), h('pi_arra', 'ss', ['ss', 's', 'ç'], '«Pissarra» s’escriu amb ss.', 'LÁPIZ'), h('for_a', 'ç', ['ç', 'ss', 'c'], '«Força» s’escriu amb ç.')] },
      eu: { ejercicios: [h('_ubi', 'z', ['z', 's', 'x'], '«Zubi» z letrarekin idazten da.'), h('ha_', 'tz', ['tz', 'ts', 'tx'], '«Hatz» tz letrekin idazten da.', 'DEDO'), h('e_e', 'tx', ['tx', 'tz', 'ts'], '«Etxe» tx letrekin idazten da.', 'CASA')] },
      en: { ejercicios: [h('_nife', 'k', ['k', 'n', 'c'], 'The k in “knife” is silent.'), h('lam_', 'b', ['b', 'p', 'd'], 'The b in “lamb” is silent.'), h('_rite', 'w', ['w', 'h', 'r'], 'The w in “write” is silent.', 'LÁPIZ')] } } },
    { id: 't2', codigo: 'T2', tipo: 'puntuar_frase', nombre: ['Puntúa la frase', 'Puntua la frase', 'Puntuatu esaldia', 'Punctuate the sentence'], datos: {
      es: { ejercicios: [{ frase: 'Marta tiene un perro.', dibujo: 'PERRO' }, { frase: '¿Dónde está mi gato?', dibujo: 'GATO' }, { frase: 'Hoy comemos sopa, pan y fruta.', dibujo: 'PAN' }] },
      ca: { ejercicios: [{ frase: 'La Laia té un gos.', dibujo: 'PERRO' }, { frase: 'On és el meu gat?', dibujo: 'GATO' }, { frase: 'Avui mengem sopa, pa i fruita.', dibujo: 'PAN' }] },
      eu: { ejercicios: [{ frase: 'Anek txakur bat du.', dibujo: 'PERRO' }, { frase: 'Non dago nire katua?', dibujo: 'GATO' }, { frase: 'Gaur zopa, ogia eta fruta jango ditugu.', dibujo: 'PAN' }] },
      en: { ejercicios: [{ frase: 'Tom has a dog.', dibujo: 'PERRO' }, { frase: 'Where is my cat?', dibujo: 'GATO' }, { frase: 'Today we eat soup, bread and fruit.', dibujo: 'PAN', alternativas: ['Today we eat soup, bread, and fruit.'] }] } } },
    { id: 't3', codigo: 'T3', tipo: 'escribe_ves', nombre: ['Escribe lo que ves', 'Escriu el que veus', 'Idatzi ikusten duzuna', 'Write what you see'], datos: {
      es: { ejercicios: [{ dibujo: 'GATO', respuesta: 'gato', letras: true }, { dibujo: 'LUNA', respuesta: 'luna', letras: true }, { dibujo: 'ÁRBOL', respuesta: 'árbol' }] },
      ca: { ejercicios: [{ dibujo: 'GATO', respuesta: 'gat', letras: true }, { dibujo: 'LUNA', respuesta: 'lluna', letras: true }, { dibujo: 'LIBRO', respuesta: 'llibre' }] },
      eu: { ejercicios: [{ dibujo: 'GATO', respuesta: 'katu', alternativas: ['katua'], letras: true }, { dibujo: 'CASA', respuesta: 'etxe', alternativas: ['etxea'], letras: true }, { dibujo: 'ÁRBOL', respuesta: 'zuhaitz', alternativas: ['zuhaitza'] }] },
      en: { ejercicios: [{ dibujo: 'GATO', respuesta: 'cat', letras: true }, { dibujo: 'LUNA', respuesta: 'moon', letras: true }, { dibujo: 'ÁRBOL', respuesta: 'tree' }] } } },
    { id: 'm1a', codigo: 'M1', tipo: 'cazador_errores', nombre: ['Caza el error', 'Caça l’error', 'Harrapatu akatsa', 'Find the mistake'], datos: {
      es: { ejercicios: [er('El perro core por el parque.', 'core', 'corre', '«Corre» lleva rr.', 'PERRO'), er('Mi ermano juega en casa.', 'ermano', 'hermano', '«Hermano» empieza con h.', 'CASA')] },
      ca: { ejercicios: [er('La nena va a l’escola en bisicleta.', 'bisicleta', 'bicicleta', '«Bicicleta» s’escriu amb c.', 'BICI'), er('Demà anirem a la plaia.', 'plaia', 'platja', '«Platja» s’escriu amb tj.', 'MAR')] },
      eu: { ejercicios: [er('Nire aneia etxean dago.', 'aneia', 'anaia', '«Anaia» hitza da zuzena.', 'CASA'), er('Gaur eskolara joan naiz oines.', 'oines', 'oinez', '«Oinez» z letrarekin amaitzen da.', 'LIBRO')] },
      en: { ejercicios: [er('My frend has a red bike.', 'frend', 'friend', '“Friend” has “ie”.', 'BICI'), er('We go to scool by bus.', 'scool', 'school', '“School” has “ch”.', 'LIBRO')] } } },
    { id: 'm1b', codigo: 'M1', tipo: 'completar_palabra', nombre: ['Completa la palabra', 'Completa la paraula', 'Osatu hitza', 'Complete the word'], datos: {
      es: { ejercicios: [h('pe_o', 'rr', ['rr', 'r'], 'Entre vocales, el sonido fuerte se escribe rr.', 'PERRO'), h('ji_afa', 'r', ['r', 'rr'], 'El sonido suave se escribe con una sola r.', 'JIRAFA')] },
      ca: { ejercicios: [h('_una', 'll', ['ll', 'l'], '«Lluna» comença amb ll.', 'LUNA'), h('a_', 'ny', ['ny', 'n'], '«Any» s’escriu amb ny.', 'TARTA')] },
      eu: { ejercicios: [h('o_o', 'ts', ['ts', 'tz', 'tx'], '«Otso» ts letrekin idazten da.', 'LOBO'), h('_akurra', 'tx', ['tx', 'ts', 'tz'], '«Txakurra» tx letrekin hasten da.', 'PERRO')] },
      en: { ejercicios: [h('r_n', 'ai', ['ai', 'ay'], '“Rain” is spelt with “ai”.', 'NUBE'), h('tr_', 'ee', ['ee', 'ea'], '“Tree” is spelt with “ee”.', 'ÁRBOL')] } } },
    { id: 'm2', codigo: 'M2', tipo: 'construir_frase', nombre: ['Construye la frase', 'Construeix la frase', 'Eraiki esaldia', 'Build the sentence'], datos: {
      es: { ejercicios: [fr('el gato y el perro juegan', ['el perro y el gato juegan'], 'GATO+PERRO'), fr('por la tarde leo un cuento', ['leo un cuento por la tarde'], 'LIBRO')] },
      ca: { ejercicios: [fr('el gat i el gos juguen', ['el gos i el gat juguen'], 'GATO+PERRO'), fr('a la tarda llegeixo un conte', ['llegeixo un conte a la tarda'], 'LIBRO')] },
      eu: { ejercicios: [fr('katua eta txakurra jolasten ari dira', ['txakurra eta katua jolasten ari dira'], 'GATO+PERRO'), fr('arratsaldean ipuin bat irakurtzen dut', ['ipuin bat irakurtzen dut arratsaldean'], 'LIBRO')] },
      en: { ejercicios: [fr('the cat and the dog are playing', ['the dog and the cat are playing'], 'GATO+PERRO'), fr('in the afternoon I read a story', ['I read a story in the afternoon'], 'LIBRO')] } } },
    { id: 'm3', codigo: 'M3', tipo: 'relacionar', nombre: ['Relaciona escribiendo', 'Relaciona escrivint', 'Lotu idatziz', 'Match by writing'], datos: {
      es: pa([['arbol', 'árbol'], ['casa', 'casa'], ['flor', 'flor']]), ca: pa([['gato', 'gat'], ['luna', 'lluna'], ['libro', 'llibre']]), eu: pa([['gato', 'katu'], ['casa', 'etxe'], ['flor', 'lore']]), en: pa([['gato', 'cat'], ['casa', 'house'], ['flor', 'flower']]) } },
    { id: 'm4a', codigo: 'M4', tipo: 'anagrama', nombre: ['Ordena las letras', 'Ordena les lletres', 'Ordenatu letrak', 'Put the letters in order'], datos: {
      es: { palabras: [{ palabra: 'NIÑO' }, { palabra: 'MONTAÑA' }] }, ca: { palabras: [{ palabra: 'COL·LEGI' }, { palabra: 'PLAÇA' }] }, eu: { palabras: [{ palabra: 'ETXEA' }, { palabra: 'TXORIA' }] }, en: { palabras: [{ palabra: 'SCHOOL' }, { palabra: 'FRIEND' }] } } },
    { id: 'm4b', codigo: 'M4', tipo: 'ahorcado', nombre: ['Adivina la palabra', 'Endevina la paraula', 'Asmatu hitza', 'Guess the word'], datos: {
      es: { palabras: [{ palabra: 'PIÑA', pista: 'Una fruta.' }] }, ca: { palabras: [{ palabra: 'CAÇADOR', pista: 'Surt al conte de la Caputxeta.' }] }, eu: { palabras: [{ palabra: 'ZUHAITZA', pista: 'Basoan asko daude.' }] }, en: { palabras: [{ palabra: 'GARDEN', pista: 'Flowers grow there.' }] } } },
    { id: 'm4c', codigo: 'M4', tipo: 'sopa_letras', nombre: ['Sopa de letras', 'Sopa de lletres', 'Letra-zopa', 'Word search'], datos: {
      es: { palabras: ['NIÑO', 'PIÑA', 'ÁRBOL'] }, ca: { palabras: ['PLAÇA', 'PINYA', 'COL·LEGI'] }, eu: { palabras: ['ETXE', 'TXORI', 'HATZ'] }, en: { palabras: ['HOUSE', 'TREE', 'MOON'] } } },
    { id: 'm5a', codigo: 'M5', tipo: 'clasificar_palabras', nombre: ['Clases de palabras', 'Classes de paraules', 'Hitz motak', 'Word classes'], datos: {
      es: cl(['Sustantivo', 'Verbo', 'Adjetivo'], [['casa', 0], ['correr', 1], ['azul', 2], ['perro', 0], ['saltar', 1], ['grande', 2]]),
      ca: cl(['Nom', 'Verb', 'Adjectiu'], [['casa', 0], ['córrer', 1], ['blau', 2], ['gos', 0], ['saltar', 1], ['gran', 2]]),
      eu: cl(['Izena', 'Aditza', 'Adjektiboa'], [['etxe', 0], ['etorri', 1], ['urdin', 2], ['txakur', 0], ['joan', 1], ['handi', 2]]),
      en: cl(['Noun', 'Verb', 'Adjective'], [['house', 0], ['run', 1], ['blue', 2], ['dog', 0], ['jump', 1], ['big', 2]]) } },
    { id: 'm5b', codigo: 'M5', tipo: 'clasificar_palabras', segundos: 10, nombre: ['Cuenta las sílabas', 'Compta les síl·labes', 'Zenbatu silabak', 'Count the syllables'], datos: {
      es: cl(['1', '2', '3'], [['sol', 0], ['gato', 1], ['pelota', 2], ['pan', 0], ['ventana', 2]]),
      ca: cl(['1', '2', '3'], [['sol', 0], ['gata', 1], ['pilota', 2], ['pa', 0], ['finestra', 2]]),
      eu: cl(['1', '2', '3'], [['lo', 0], ['etxe', 1], ['sagarra', 2], ['ur', 0], ['leihoa', 2]]),
      en: cl(['1', '2', '3'], [['sun', 0], ['rabbit', 1], ['banana', 2], ['dog', 0], ['elephant', 2]]) } },
    { id: 'm6', codigo: 'M6', tipo: 'balanza_incognita', nombre: ['La balanza misteriosa', 'La balança misteriosa', 'Balantza misteriotsua', 'The mystery scales'], datos: {
      es: { ejercicios: BAL }, ca: { ejercicios: BAL }, eu: { ejercicios: BAL }, en: { ejercicios: BAL } } }
  ];

  const TEMA = { fondo: '#F6F3FF', principal: '#7C3AED', tinta: '#1D1744', acento: '#FF8A00' };
  function get(id) {
    const m = /^demo-([a-z0-9]+)-(es|ca|eu|en)$/.exec(String(id || ''));
    const d = m && DEMOS.find((x) => x.id === m[1]);
    if (!d) return null;
    const lang = m[2], titulo = d.nombre[L.indexOf(lang)];
    const base = d.datos[lang];
    const bloques = (base.bloques || [Object.assign({ tipo: d.tipo }, base)]).map((b) => {
      const datos = Object.assign({ idioma: lang, nombre: titulo }, d.segundos ? { segundos: d.segundos } : {}, b);
      return Object.assign({}, datos, { datos });
    });
    // Contenido propio en cada idioma: con «traducciones» no se activa la traducción automática
    return { id, titulo, descripcion: d.codigo, categoria: 'Lengua', tipo: d.tipo, nombre_entidad: 'Placeta Junior', _preview: true, _sinSelector: true,
      traducciones: { es: {}, ca: {}, eu: {}, en: {} },
      contenido: { tema: TEMA, bloques } };
  }
  g.PJDemos = { DEMOS, IDIOMAS: L, get };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.PJDemos;
})(typeof window !== 'undefined' ? window : globalThis);
