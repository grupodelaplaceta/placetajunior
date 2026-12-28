/* Placeta Junior · Actividades preparadas con los ejercicios autocorregibles (ids «pja-…»).
   Van incluidas en la web en cuatro idiomas, sin traducción automática ni ficha en PDF. */
(function (g) {
  'use strict';
  if (typeof require === 'function' && !g.PJDemos) { require('./pj-demos.js'); require('./pj-demos-botxifra.js'); }
  const L = ['es', 'ca', 'eu', 'en'];
  const CAT = {
    Lengua: ['Lengua', 'Llengua', 'Hizkuntza', 'Language'], 'Lógica': ['Lógica', 'Lògica', 'Logika', 'Logic'],
    'Matemáticas': ['Matemáticas', 'Matemàtiques', 'Matematika', 'Maths'], 'Tecnología': ['Tecnología', 'Tecnologia', 'Teknologia', 'Technology']
  };
  const A = (slug, categoria, edad, ids, titulos, descripciones) => ({ slug, categoria, edad, ids, titulos, descripciones });
  const LISTA = [
    A('candela-programadora', 'Tecnología', '7-9', ['b1', 'b2', 'b4'],
      ['Candela programadora', 'Candela programadora', 'Candela programatzailea', 'Candela the coder'],
      ['Sigue las flechas, arregla el programa y lleva a Candela hasta la estrella.', 'Segueix les fletxes, arregla el programa i porta la Candela fins a l’estrella.', 'Jarraitu geziei, konpondu programa eta eraman Candela izarreraino.', 'Follow the arrows, fix the program and get Candela to the star.']),
    A('detectives-noticias', 'Tecnología', '8-12', ['b22', 'b18'],
      ['Detectives de noticias', 'Detectius de notícies', 'Albisteen detektibeak', 'News detectives'],
      ['Distingue noticias, anuncios y opiniones, y elige páginas de las que fiarte.', 'Distingeix notícies, anuncis i opinions, i tria pàgines de les quals refiar-te.', 'Bereizi albisteak, iragarkiak eta iritziak, eta aukeratu orri fidagarriak.', 'Tell news, adverts and opinions apart, and pick pages you can trust.']),
    A('seguro-en-internet', 'Tecnología', '8-12', ['b8', 'b26'],
      ['Me cuido en internet', 'Em cuido a internet', 'Interneten zaintzen naiz', 'Staying safe online'],
      ['Contraseñas, mensajes raros y respeto por lo que crean los demás.', 'Contrasenyes, missatges estranys i respecte pel que creen els altres.', 'Pasahitzak, mezu arraroak eta besteen lanarekiko errespetua.', 'Passwords, odd messages and respect for other people’s work.']),
    A('archivos-y-ordenadores', 'Tecnología', '8-12', ['b19', 'b20', 'b7'],
      ['Ordenadores y archivos', 'Ordinadors i fitxers', 'Ordenagailuak eta fitxategiak', 'Computers and files'],
      ['Las piezas del ordenador, los tipos de archivo y cómo guardarlos.', 'Les peces de l’ordinador, els tipus de fitxer i com desar-los.', 'Ordenagailuaren piezak, fitxategi motak eta nola gorde.', 'Computer parts, file types and how to keep them tidy.']),
    A('cada-cosa-en-su-sitio', 'Lógica', '6-9', ['b6', 'b9', 'b15'],
      ['Cada cosa en su sitio', 'Cada cosa al seu lloc', 'Gauza bakoitza bere lekuan', 'Everything in its place'],
      ['Ordena, clasifica y construye figuras.', 'Ordena, classifica i construeix figures.', 'Ordenatu, sailkatu eta eraiki irudiak.', 'Sort, group and build shapes.']),
    A('detectives-de-datos', 'Matemáticas', '8-11', ['b3', 'b17'],
      ['Detectives de datos', 'Detectius de dades', 'Datuen detektibeak', 'Data detectives'],
      ['Lee gráficos, responde preguntas y crea los tuyos.', 'Llegeix gràfics, respon preguntes i crea els teus.', 'Irakurri grafikoak, erantzun galderei eta sortu zureak.', 'Read charts, answer questions and make your own.']),
    A('calculo-y-medidas', 'Matemáticas', '8-11', ['b13', 'b14', 'b16', 'b25'],
      ['Cálculo y medidas', 'Càlcul i mesures', 'Kalkulua eta neurriak', 'Sums and measures'],
      ['Operaciones, series, medidas y recetas para más personas.', 'Operacions, sèries, mesures i receptes per a més persones.', 'Eragiketak, segidak, neurriak eta errezetak.', 'Sums, sequences, measures and scaled recipes.']),
    A('palabras-en-forma', 'Lengua', '7-10', ['t4', 't5', 't6'],
      ['Palabras en forma', 'Paraules en forma', 'Hitzak sasoian', 'Words in shape'],
      ['Familias de palabras, crucigrama y un cuento a tu medida.', 'Famílies de paraules, mots encreuats i un conte a la teva mida.', 'Hitz familiak, hitz gurutzatuak eta zure neurriko ipuina.', 'Word families, a crossword and a story you build.']),
    A('letras-y-frases', 'Lengua', '6-8', ['t1', 't2', 't3'],
      ['Letras y frases', 'Lletres i frases', 'Letrak eta esaldiak', 'Letters and sentences'],
      ['Encuentra la letra, puntúa la frase y escribe lo que ves.', 'Troba la lletra, puntua la frase i escriu el que veus.', 'Aurkitu letra, puntuatu esaldia eta idatzi ikusten duzuna.', 'Find the letter, punctuate the sentence and write what you see.']),
    A('pensar-como-una-maquina', 'Tecnología', '8-12', ['b11', 'b12', 'b23', 'b24'],
      ['Pensar como una máquina', 'Pensar com una màquina', 'Makina baten moduan pentsatu', 'Think like a machine'],
      ['Reglas, pasos y errores: juega a enseñar y revisar a una máquina.', 'Regles, passos i errors: juga a ensenyar i revisar una màquina.', 'Arauak, urratsak eta akatsak: irakatsi eta berrikusi makina bat.', 'Rules, steps and mistakes: teach and check a pretend machine.']),
    A('quien-es', 'Lógica', '6-9', ['b5', 'b27'],
      ['¿Quién es?', 'Qui és?', 'Nor da?', 'Who is it?'],
      ['Descarta con pistas y descubre parecidos.', 'Descarta amb pistes i descobreix semblances.', 'Baztertu arrastoekin eta aurkitu antzekotasunak.', 'Rule people out with clues and spot what things share.']),
    A('disena-y-presenta', 'Tecnología', '7-10', ['b10', 'b21'],
      ['Diseña y presenta', 'Dissenya i presenta', 'Diseinatu eta aurkeztu', 'Design and present'],
      ['Monta diapositivas y dibuja píxel a píxel.', 'Munta diapositives i dibuixa píxel a píxel.', 'Osatu diapositibak eta marraztu pixelez pixel.', 'Build slides and draw pixel by pixel.'])
  ];
  const origen = g.location && g.location.origin && g.location.origin !== 'null' ? g.location.origin : '';
  const bloques = (a, l) => a.ids.flatMap((id) => g.PJDemos.get('demo-' + id + '-' + l).contenido.bloques);
  function actividad(a) {
    const TEMA = g.PJDemos.get('demo-' + a.ids[0] + '-es').contenido.tema;
    return {
      id: 'pja-' + a.slug, titulo: a.titulos[0], descripcion: a.descripciones[0], categoria: a.categoria, tipo: 'otro',
      edad_recomendada: a.edad, dificultad: 'facil', nombre_entidad: 'Placeta Junior', sin_pdf: true, recompensa: 50,
      miniatura_url: origen + '/img/actividades/pja-' + a.slug + '.webp?v=1',
      traducciones: Object.fromEntries(L.slice(1).map((l, i) => [l, { titulo: a.titulos[i + 1], descripcion: a.descripciones[i + 1], categoria: CAT[a.categoria][i + 1],
        contenido: { tema: TEMA, bloques: bloques(a, l) } }])),
      contenido: { tema: TEMA, bloques: bloques(a, 'es') }
    };
  }
  let memo = null;
  const todas = () => memo || (memo = LISTA.map(actividad));
  const api = { todas, get: (id) => todas().find((a) => a.id === String(id)) || null };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  g.PJJunior = api;
})(typeof window !== 'undefined' ? window : globalThis);
