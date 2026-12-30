/* Placeta Junior · Actividades preparadas con los ejercicios autocorregibles (ids «pja-…»).
   Van incluidas en la web en cuatro idiomas, sin traducción automática ni ficha en PDF. */
(function (g) {
  'use strict';
  if (typeof require === 'function' && !g.PJDemos) { require('./pj-demos.js'); require('./pj-demos-botxifra.js'); }
  const L = ['es', 'ca', 'eu', 'en'];
  const CAT = {
    'Pensamiento computacional': ['Pensamiento computacional', 'BOTXIFRA', 'Pentsamendu konputazionala', 'STEM'],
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
      ['Monta diapositivas y dibuja píxel a píxel.', 'Munta diapositives i dibuixa píxel a píxel.', 'Osatu diapositibak eta marraztu pixelez pixel.', 'Build slides and draw pixel by pixel.']),
    A('primeros-algoritmos', 'Pensamiento computacional', '6-8', ['b47'],
      ['Paso a paso', 'Pas a pas', 'Urratsez urrats', 'Step by step'],
      ['Ordena los pasos y da órdenes que un robot pueda entender.', 'Ordena els passos i dona ordres que un robot pugui entendre.', 'Ordenatu urratsak eta eman robot batek ulertzeko moduko aginduak.', 'Order the steps and give instructions a robot can understand.']),
    A('patrones-y-repeticiones', 'Pensamiento computacional', '6-8', ['b28', 'b29'],
      ['Patrones que se repiten', 'Patrons que es repeteixen', 'Errepikatzen diren patroiak', 'Repeating patterns'],
      ['Descubre qué dibujo sigue y repite pasos hasta la estrella.', 'Descobreix quin dibuix segueix i repeteix passos fins a l’estrella.', 'Asmatu zein marrazki datorren eta errepikatu urratsak izarreraino.', 'Find what comes next and repeat steps to reach the star.']),
    A('numeros-traviesos', 'Matemáticas', '6-8', ['b34'],
      ['Números traviesos', 'Números trapelles', 'Zenbaki bihurriak', 'Cheeky numbers'],
      ['Cuenta patas, busca amigos del 10 y no pierdas los globos.', 'Compta potes, busca amics del 10 i no perdis els globus.', 'Zenbatu hankak, bilatu 10aren lagunak eta ez galdu globoak.', 'Count legs, make ten and do not lose the balloons.']),
    A('mensajes-de-figuras', 'Pensamiento computacional', '6-8', ['b37'],
      ['Mensajes de figuras', 'Missatges de figures', 'Irudi-mezuak', 'Shape messages'],
      ['Cada figura esconde una letra. Descubre la palabra.', 'Cada figura amaga una lletra. Descobreix la paraula.', 'Irudi bakoitzak letra bat gordetzen du. Asmatu hitza.', 'Each shape hides a letter. Work out the word.']),
    A('maquinas-de-cada-dia', 'Pensamiento computacional', '6-8', ['b40'],
      ['Máquinas de cada día', 'Màquines de cada dia', 'Eguneroko makinak', 'Everyday machines'],
      ['¿Qué cosas siguen un programa? ¿Para qué sirve cada pieza?', 'Quines coses segueixen un programa? Per a què serveix cada peça?', 'Zein gauzak jarraitzen diote programa bati? Zertarako da pieza bakoitza?', 'Which things follow a program? What is each part for?']),
    A('mis-primeros-datos', 'Matemáticas', '6-8', ['b41'],
      ['Mis primeros datos', 'Les meves primeres dades', 'Nire lehen datuak', 'My first data'],
      ['Haz un gráfico, léelo y piensa si algo es seguro o imposible.', 'Fes un gràfic, llegeix-lo i pensa si una cosa és segura o impossible.', 'Egin grafiko bat, irakurri eta pentsatu zerbait ziurra edo ezinezkoa den.', 'Make a chart, read it and decide what is certain or impossible.']),
    A('pantallas-con-cabeza', 'Pensamiento computacional', '6-8', ['b43'],
      ['Pantallas con cabeza', 'Pantalles amb seny', 'Pantailak buruz', 'Smart with screens'],
      ['Reconoce un anuncio, guarda tus datos y sabe cuándo parar.', 'Reconeix un anunci, guarda les teves dades i sap quan parar.', 'Ezagutu iragarkiak, gorde zure datuak eta jakin noiz gelditu.', 'Spot an advert, keep your details safe and know when to stop.']),
    A('ensena-a-la-maquina', 'Pensamiento computacional', '6-8', ['b46'],
      ['Enseña a la máquina', 'Ensenya la màquina', 'Irakatsi makinari', 'Teach the machine'],
      ['Dale ejemplos y mira qué aprende y cuándo se equivoca.', 'Dona-li exemples i mira què aprèn i quan s’equivoca.', 'Eman adibideak eta ikusi zer ikasten duen eta noiz okertzen den.', 'Give it examples and see what it learns and when it is wrong.']),
    A('bucles-con-candela', 'Pensamiento computacional', '8-12', ['b30'],
      ['Bucles con Candela', 'Bucles amb la Candela', 'Begiztak Candelarekin', 'Loops with Candela'],
      ['Decide cuántas veces se repite cada bloque para llegar a la estrella.', 'Decideix quantes vegades es repeteix cada bloc per arribar a l’estrella.', 'Erabaki zenbat aldiz errepikatzen den bloke bakoitza izarrera iristeko.', 'Choose how many times each block repeats to reach the star.']),
    A('numeros-con-ingenio', 'Matemáticas', '8-12', ['b35'],
      ['Números con ingenio', 'Números amb enginy', 'Zenbakiak burutsu', 'Clever numbers'],
      ['Adivina el número pensado, sigue la serie y llega al 24.', 'Endevina el número pensat, segueix la sèrie i arriba al 24.', 'Asmatu pentsatutako zenbakia, jarraitu segida eta iritsi 24ra.', 'Guess the secret number, follow the sequence and make 24.']),
    A('codigo-binario', 'Pensamiento computacional', '8-12', ['b36'],
      ['Código binario', 'Codi binari', 'Kode bitarra', 'Binary code'],
      ['Escribe y lee números con bombillas encendidas y apagadas.', 'Escriu i llegeix números amb bombetes enceses i apagades.', 'Idatzi eta irakurri zenbakiak piztutako eta itzalitako bonbillekin.', 'Write and read numbers with bulbs that are on or off.']),
    A('mensajes-secretos', 'Pensamiento computacional', '8-12', ['b38'],
      ['Mensajes secretos', 'Missatges secrets', 'Mezu sekretuak', 'Secret messages'],
      ['Descifra números, la clave de César y el código morse.', 'Desxifra números, la xifra de Cèsar i el codi Morse.', 'Deszifratu zenbakiak, Zesarren gakoa eta Morse kodea.', 'Crack number codes, Caesar’s code and Morse code.']),
    A('viaje-por-internet', 'Pensamiento computacional', '9-12', ['b39'],
      ['Viaje por internet', 'Viatge per internet', 'Bidaia Interneten', 'A trip through the internet'],
      ['Cómo llega una página a tu pantalla y qué dice su dirección.', 'Com arriba una pàgina a la teva pantalla i què diu la seva adreça.', 'Nola iristen den orri bat zure pantailara eta zer dioen helbideak.', 'How a page reaches your screen and what its address tells you.']),
    A('entrena-una-ia', 'Pensamiento computacional', '8-12', ['b45'],
      ['Entrena una IA', 'Entrena una IA', 'Entrenatu AA bat', 'Train an AI'],
      ['Elige buenos ejemplos y descubre por qué una máquina falla.', 'Tria bons exemples i descobreix per què una màquina falla.', 'Aukeratu adibide onak eta jakin zergatik huts egiten duen makina batek.', 'Pick good examples and find out why a machine gets it wrong.']),
    A('programas-con-variables', 'Pensamiento computacional', '10-12', ['b31', 'b32'],
      ['Variables y búsquedas', 'Variables i cerques', 'Aldagaiak eta bilaketak', 'Variables and searches'],
      ['Sigue el valor de una variable y busca por mitades.', 'Segueix el valor d’una variable i cerca per meitats.', 'Jarraitu aldagai baten balioari eta bilatu erdika.', 'Follow the value of a variable and search by halves.']),
    A('puertas-logicas', 'Pensamiento computacional', '10-12', ['b33'],
      ['Puertas lógicas', 'Portes lògiques', 'Ate logikoak', 'Logic gates'],
      ['Y, O y NO: averigua qué bombillas se encienden.', 'I, O i NO: esbrina quines bombetes s’encenen.', 'ETA, EDO eta EZ: asmatu zein bonbilla pizten diren.', 'AND, OR and NOT: work out which bulbs light up.']),
    A('media-mediana-moda', 'Matemáticas', '10-12', ['b42'],
      ['Media, mediana y moda', 'Mitjana, mediana i moda', 'Batezbestekoa, mediana eta moda', 'Mean, median and mode'],
      ['Resume unos datos con un número y desconfía de las malas muestras.', 'Resumeix unes dades amb un número i desconfia de les males mostres.', 'Laburbildu datuak zenbaki batekin eta ez fidatu lagin txarrez.', 'Sum up data with one number and beware of poor samples.']),
    A('trucos-de-pantalla', 'Pensamiento computacional', '10-12', ['b44'],
      ['Trucos de pantalla', 'Trucs de pantalla', 'Pantailako trikimailuak', 'Screen tricks'],
      ['Mensajes trampa, botones que empujan y gráficos que exageran.', 'Missatges trampa, botons que empenyen i gràfics que exageren.', 'Mezu iruzurtiak, bultzatzen duten botoiak eta puztutako grafikoak.', 'Scam messages, pushy buttons and charts that exaggerate.'])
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
