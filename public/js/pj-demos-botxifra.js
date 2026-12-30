/* Placeta Junior · Pruebas de T4–T6 y Botxifra (/demos). Cada texto va escrito en los cuatro idiomas. */
(function (g) {
  'use strict';
  const D = g.PJDemos;
  const L = D.IDIOMAS;
  function demo(codigo, tipo, nombre, hacer) {
    const datos = {};
    L.forEach((l, i) => {
      const t = (...v) => v[i];
      const r = hacer(t);
      datos[l] = Array.isArray(r) ? { ejercicios: r } : r;
    });
    D.DEMOS.push({ id: codigo.toLowerCase(), codigo, tipo, nombre, datos });
  }
  const elegir = (pregunta, opciones, explica, visual) => ({ pregunta, opciones, correcta: 0, explica, visual, lee: pregunta });
  const numero = (pregunta, respuesta, extra) => Object.assign({ pregunta, respuesta, lee: pregunta }, extra);
  const colocar = (pregunta, destinos, items, extra) => Object.assign({ pregunta, destinos, items, lee: pregunta }, extra);
  const marcar = (pregunta, partes, explica, visual) => ({ pregunta, partes, explica, visual, lee: pregunta });

  demo('T4', 'bx_marcar', ['Familias de palabras', 'Famílies de paraules', 'Hitz familiak', 'Word families'], (t) => [
    marcar(t('Toca las palabras de la familia de «pan».', 'Toca les paraules de la família de «pa».', 'Ukitu «etxe» hitzaren familiako hitzak.', 'Tap the words from the family of “play”.'),
      t([['panadero', 1], ['pantalón', 0], ['panadería', 1], ['pañuelo', 0], ['panera', 1]], [['paner', 1], ['pallasso', 0], ['panera', 1], ['paraigua', 0], ['empanar', 1]], [['etxetxo', 1], ['eguzki', 0], ['etxeko', 1], ['elur', 0], ['etxekoandre', 1]], [['player', 1], ['plate', 0], ['playful', 1], ['plant', 0], ['playground', 1]])),
    marcar(t('Toca las que significan lo mismo que «contento».', 'Toca les que volen dir el mateix que «content».', 'Ukitu «pozik» hitzaren antzekoak.', 'Tap the words that mean the same as “happy”.'),
      t([['alegre', 1], ['triste', 0], ['feliz', 1], ['enfadado', 0]], [['alegre', 1], ['trist', 0], ['feliç', 1], ['enfadat', 0]], [['alai', 1], ['triste', 0], ['zoriontsu', 1], ['haserre', 0]], [['glad', 1], ['sad', 0], ['cheerful', 1], ['angry', 0]]))
  ]);
  demo('T5', 'bx_crucigrama', ['Crucigrama', 'Mots encreuats', 'Hitz gurutzatuak', 'Crossword'], (t) => [{
    pregunta: t('Completa el crucigrama con las pistas.', 'Completa els mots encreuats amb les pistes.', 'Osatu hitz gurutzatuak arrastoekin.', 'Fill in the crossword using the clues.'),
    palabras: t(
      [{ w: 'PELOTA', dibujo: 'PELOTA' }, { w: 'PATO', dibujo: 'PATO' }, { w: 'LUNA', dibujo: 'LUNA' }, { w: 'TREN', dibujo: 'TREN' }],
      [{ w: 'PILOTA', dibujo: 'PELOTA' }, { w: 'PEIX', dibujo: 'PEZ' }, { w: 'LLUNA', dibujo: 'LUNA' }, { w: 'TREN', dibujo: 'TREN' }],
      [{ w: 'PILOTA', dibujo: 'PELOTA' }, { w: 'POTTOKA', pista: 'Euskal zaldi txikia' }, { w: 'LORE', dibujo: 'FLOR' }, { w: 'TREN', dibujo: 'TREN' }],
      [{ w: 'PLANET', pista: 'The Earth is one' }, { w: 'PIG', pista: 'A farm animal that says oink' }, { w: 'APPLE', dibujo: 'MANZANA' }, { w: 'TREE', dibujo: 'ÁRBOL' }])
  }]);
  demo('T6', 'bx_huecos', ['Historia a medida', 'Història a mida', 'Neurrira egindako ipuina', 'Build a story'], (t) => {
    const h = (tipo, ...o) => ({ tipo, o });
    return [{ pregunta: t('Completa el cuento.', 'Completa el conte.', 'Osatu ipuina.', 'Complete the story.'), partes: t(
      ['Había una vez un ', h('animal', 'gato', 'correr', 'azul'), ' que vivía en una ', h('lugar', 'casa', 'saltar', 'lejos'), '. Le gustaba ', h('verbo', 'saltar', 'rojo', 'mesa'), ' y era muy ', h('cualidad', 'alegre', 'dormir', 'silla'), '.'],
      ['Hi havia una vegada un ', h('animal', 'gat', 'córrer', 'blau'), ' que vivia en una ', h('lloc', 'casa', 'saltar', 'lluny'), '. Li agradava ', h('verb', 'saltar', 'vermell', 'taula'), ' i era molt ', h('qualitat', 'alegre', 'dormir', 'cadira'), '.'],
      ['Bazen behin ', h('animalia', 'katu', 'korrika', 'urdin'), ' bat, ', h('lekua', 'etxe', 'salto', 'urruti'), ' batean bizi zena. ', h('ekintza', 'Salto egitea', 'Gorria', 'Mahaia'), ' gustatzen zitzaion eta oso ', h('nolakoa', 'alaia', 'lo egin', 'aulkia'), ' zen.'],
      ['Once upon a time there was a ', h('animal', 'cat', 'run', 'blue'), ' who lived in a ', h('place', 'house', 'jump', 'far'), '. It liked to ', h('action', 'jump', 'red', 'table'), ' and it was very ', h('quality', 'happy', 'sleep', 'chair'), '.']) }];
  });

  /* ---------- Programación ---------- */
  const donde = (t) => t('Candela sigue las flechas. Toca la casilla donde acaba.', 'La Candela segueix les fletxes. Toca la casella on acaba.', 'Candelak geziei jarraitzen die. Ukitu amaierako laukia.', 'Candela follows the arrows. Tap the square where she ends.');
  demo('B1', 'bx_casilla', ['¿Dónde acabará?', 'On acabarà?', 'Non bukatuko du?', 'Where will it end?'], (t) => [
    { pregunta: donde(t), cols: 4, filas: 4, inicio: [0, 3], programa: 'RRUU', meta: [2, 1] },
    { pregunta: donde(t), cols: 4, filas: 4, inicio: [0, 0], programa: 'RDDRR', meta: [3, 2] }
  ]);
  const fallo = (t) => t('Candela tiene que llegar a la estrella. Arregla el programa.', 'La Candela ha d’arribar a l’estrella. Arregla el programa.', 'Candelak izarrera iritsi behar du. Konpondu programa.', 'Candela must reach the star. Fix the program.');
  demo('B2', 'bx_programa', ['Encuentra el fallo', 'Troba l’error', 'Aurkitu akatsa', 'Find the bug'], (t) => [
    { pregunta: fallo(t), cols: 4, filas: 4, inicio: [0, 2], meta: [2, 0], programa: 'RDUU', bueno: 'RRUU' },
    { pregunta: fallo(t), cols: 4, filas: 3, inicio: [0, 0], meta: [2, 2], programa: 'RDLD', bueno: 'RDRD' }
  ]);

  /* ---------- Matemáticas y lógica ---------- */
  const color = (t) => t('¿Qué color es más probable que salga?', 'Quin color és més probable que surti?', 'Zein kolore ateratzea da probableena?', 'Which colour is most likely to come out?');
  const colores = (t) => ({ R: t('Rojo', 'Vermell', 'Gorria', 'Red'), A: t('Azul', 'Blau', 'Urdina', 'Blue'), Y: t('Amarillo', 'Groc', 'Horia', 'Yellow'), G: t('Verde', 'Verd', 'Berdea', 'Green') });
  demo('B3', 'bx_elegir', ['La bolsa de la suerte', 'La bossa de la sort', 'Zortearen poltsa', 'The lucky bag'], (t) => {
    const c = colores(t);
    const porque = t('Hay más bolas de ese color.', 'Hi ha més boles d’aquest color.', 'Kolore horretako bola gehiago daude.', 'There are more balls of that colour.');
    return [elegir(color(t), [c.R, c.A, c.Y], porque, { bolsa: { R: 6, A: 3, Y: 1 } }), elegir(color(t), [c.G, c.R, c.A], porque, { bolsa: { G: 6, R: 2, A: 2 } })];
  });
  demo('B4', 'bx_casilla', ['Hundir el tesoro', 'Troba el tresor', 'Aurkitu altxorra', 'Treasure hunt'], (t) => {
    const base = { cols: 5, filas: 5, coordenadas: true, premio: '💎' };
    const en = (c) => t(`El tesoro está en ${c}. Tócalo.`, `El tresor és a ${c}. Toca’l.`, `Altxorra ${c} laukian dago. Ukitu.`, `The treasure is at ${c}. Tap it.`);
    return [Object.assign({ pregunta: en('C4'), meta: [2, 3] }, base), Object.assign({ pregunta: en('E2'), meta: [4, 1] }, base),
      Object.assign({ pregunta: t('Sal de B2, avanza 2 a la derecha y 1 hacia abajo. Toca dónde llegas.', 'Surt de B2, avança 2 a la dreta i 1 cap avall. Toca on arribes.', 'Abiatu B2tik, egin 2 eskuinera eta 1 behera. Ukitu non amaitzen den.', 'Start at B2, move 2 right and 1 down. Tap where you land.'), inicio: [1, 1], meta: [3, 2] }, base)];
  });
  demo('B5', 'bx_quien', ['¿Quién es?', 'Qui és?', 'Nor da?', 'Who is it?'], (t) => {
    const p = (n, pelo, gafas, gorra) => ({ n, pelo, gafas, gorra });
    const M = '#8B4A22', N = '#1D1744', R = '#E2661B';
    const pregunta = t('Descarta personas hasta dejar solo una.', 'Descarta persones fins a deixar-ne només una.', 'Baztertu pertsonak bakarra geratu arte.', 'Cross people out until only one is left.');
    return [
      { pregunta, pistas: [t('Lleva gafas.', 'Porta ulleres.', 'Betaurrekoak ditu.', 'Wears glasses.'), t('Tiene el pelo marrón.', 'Té els cabells marrons.', 'Ile marroia du.', 'Has brown hair.')], personas: [p('Ane', M, true, false), p('Leo', M, false, false), p('Mar', N, true, false), p('Teo', R, false, false)], correcta: 0 },
      { pregunta, pistas: [t('Lleva gorra.', 'Porta gorra.', 'Txapela du.', 'Wears a cap.'), t('No lleva gafas.', 'No porta ulleres.', 'Ez du betaurrekorik.', 'Does not wear glasses.')], personas: [p('Nil', N, false, false), p('Iria', R, true, true), p('Pau', M, false, true), p('Noa', N, true, false)], correcta: 2 }
    ];
  });
  demo('B6', 'bx_colocar', ['Cada cosa en su sitio', 'Cada cosa al seu lloc', 'Gauza bakoitza bere lekuan', 'Everything in its place'], (t) => {
    const libro = t('img:LIBRO|libro', 'img:LIBRO|llibre', 'img:LIBRO|liburua', 'img:LIBRO|book'), pelota = t('img:PELOTA|pelota', 'img:PELOTA|pilota', 'img:PELOTA|pilota', 'img:PELOTA|ball'), oso = t('img:OSO|oso', 'img:OSO|os', 'img:OSO|hartza', 'img:OSO|bear');
    const gato = t('img:GATO|gato', 'img:GATO|gat', 'img:GATO|katua', 'img:GATO|cat'), perro = t('img:PERRO|perro', 'img:PERRO|gos', 'img:PERRO|txakurra', 'img:PERRO|dog'), casa = t('img:CASA|casa', 'img:CASA|casa', 'img:CASA|etxea', 'img:CASA|house');
    return [
      colocar(t('El libro va arriba. La pelota va abajo del todo. El oso, entre los dos.', 'El llibre va a dalt. La pilota va a baix de tot. L’os, entre tots dos.', 'Liburua goian doa. Pilota behean. Hartza, bien artean.', 'The book goes on top. The ball goes at the bottom. The bear goes between them.'), [t('ico:arriba|Arriba', 'ico:arriba|A dalt', 'ico:arriba|Goian', 'ico:arriba|Top'), t('ico:medio|En medio', 'ico:medio|Al mig', 'ico:medio|Erdian', 'ico:medio|Middle'), t('ico:abajo|Abajo', 'ico:abajo|A baix', 'ico:abajo|Behean', 'ico:abajo|Bottom')], [[libro, 0], [pelota, 2], [oso, 1]]),
      colocar(t('El gato está a la izquierda del perro. La casa, a la derecha del perro.', 'El gat és a l’esquerra del gos. La casa, a la dreta del gos.', 'Katua txakurraren ezkerrean dago. Etxea, txakurraren eskuinean.', 'The cat is left of the dog. The house is right of the dog.'), [t('ico:izquierda|Izquierda', 'ico:izquierda|Esquerra', 'ico:izquierda|Ezkerrean', 'ico:izquierda|Left'), t('ico:centro|Centro', 'ico:centro|Centre', 'ico:centro|Erdian', 'ico:centro|Centre'), t('ico:derecha|Derecha', 'ico:derecha|Dreta', 'ico:derecha|Eskuinean', 'ico:derecha|Right')], [[gato, 0], [perro, 1], [casa, 2]])
    ];
  });

  /* ---------- Informática y diseño ---------- */
  demo('B7', 'bx_colocar', ['Ordena las carpetas', 'Ordena les carpetes', 'Ordenatu karpetak', 'Sort the folders'], (t) => [
    colocar(t('Guarda cada archivo en su carpeta.', 'Desa cada fitxer a la seva carpeta.', 'Gorde fitxategi bakoitza bere karpetan.', 'Save each file in its folder.'), [t('ico:imagen|Fotos', 'ico:imagen|Fotos', 'ico:imagen|Argazkiak', 'ico:imagen|Photos'), t('ico:sonido|Música', 'ico:sonido|Música', 'ico:sonido|Musika', 'ico:sonido|Music'), t('ico:texto|Textos', 'ico:texto|Textos', 'ico:texto|Testuak', 'ico:texto|Texts')],
      [[t('doc:playa.jpg', 'doc:platja.jpg', 'doc:hondartza.jpg', 'doc:beach.jpg'), 0], [t('doc:canción.mp3', 'doc:cançó.mp3', 'doc:abestia.mp3', 'doc:song.mp3'), 1], [t('doc:redacción.docx', 'doc:redacció.docx', 'doc:idazlana.docx', 'doc:essay.docx'), 2], [t('doc:parque.png', 'doc:parc.png', 'doc:parkea.png', 'doc:park.png'), 0], [t('doc:ritmo.wav', 'doc:ritme.wav', 'doc:erritmoa.wav', 'doc:beat.wav'), 1]], { carpetas: true })
  ]);
  demo('B8', 'bx_elegir', ['¿Seguro o no?', 'És segur o no?', 'Segurua ala ez?', 'Safe or not?'], (t) => [
    elegir(t('En un juego, alguien que no conoces te pide tu dirección. ¿Qué haces?', 'En un joc, algú que no coneixes et demana l’adreça. Què fas?', 'Joko batean, ezezagun batek zure helbidea eskatu dizu. Zer egingo duzu?', 'In a game, someone you don’t know asks for your address. What do you do?'),
      t(['No la doy y aviso a un adulto', 'Se la escribo', 'Solo le digo mi calle'], ['No la dono i aviso un adult', 'La hi escric', 'Només li dic el carrer'], ['Ez dut eman eta heldu bati esango diot', 'Idatziko diot', 'Kalea bakarrik esango diot'], ['I don’t give it and tell an adult', 'I type it in', 'I only say my street']),
      t('Tus datos no se dan a desconocidos.', 'Les teves dades no es donen a desconeguts.', 'Zure datuak ez zaizkie ezezagunei ematen.', 'Never give your details to strangers.'),
      { msj: { m: 'chat', avatar: '?', quien: '???', texto: t('Hola 😊 ¿Dónde vives?', 'Hola 😊 On vius?', 'Kaixo 😊 Non bizi zara?', 'Hi 😊 Where do you live?') } }),
    elegir(t('¿Qué contraseña es más segura?', 'Quina contrasenya és més segura?', 'Zein pasahitz da seguruena?', 'Which password is safest?'), [t('Tren!Nube7Luz', 'Tren!Núvol7Llum', 'Tren!Hodei7Argi', 'Train!Cloud7Light'), '1234', t('tu nombre', 'el teu nom', 'zure izena', 'your name')],
      t('Larga, variada y difícil de adivinar.', 'Llarga, variada i difícil d’endevinar.', 'Luzea, askotarikoa eta asmatzeko zaila.', 'Long, mixed and hard to guess.'), { msj: { m: 'clave' } }),
    elegir(t('En el chat de clase envían una foto de un compañero sin permiso.', 'Al xat de classe envien una foto d’un company sense permís.', 'Ikasgelako txatean ikaskide baten argazkia bidali dute baimenik gabe.', 'In the class chat, someone sends a classmate’s photo without permission.'),
      t(['No la reenvío y aviso', 'La reenvío', 'Me río y la guardo'], ['No la reenvio i aviso', 'La reenvio', 'Ric i la deso'], ['Ez dut birbidali eta abisatuko dut', 'Birbidali egingo dut', 'Barre egin eta gorde'], ['I don’t forward it and I tell someone', 'I forward it', 'I laugh and save it']),
      t('Para compartir una foto hace falta permiso.', 'Per compartir una foto cal permís.', 'Argazki bat partekatzeko baimena behar da.', 'You need permission to share a photo.'),
      { msj: { m: 'chat', avatar: '👥', quien: t('Chat de clase', 'Xat de classe', 'Ikasgelako txata', 'Class chat'), dibujo: 'FOTO', texto: t('¡Mirad qué foto! 😂', 'Mireu quina foto! 😂', 'Begira zer argazki! 😂', 'Look at this photo! 😂') } })
  ]);
  demo('B9', 'bx_pintar', ['Copia la composición', 'Copia la composició', 'Kopiatu konposizioa', 'Copy the pattern'], (t) => {
    const p = t('Pinta las casillas igual que el modelo.', 'Pinta les caselles igual que el model.', 'Margotu laukiak ereduan bezala.', 'Paint the squares like the model.');
    return [{ pregunta: p, modelo: ['R.A', '.Y.', 'A.R'] }, { pregunta: p, modelo: ['GG..', 'GG..', '..YY', '..YY'] }];
  });
  demo('B10', 'bx_colocar', ['Monta la diapositiva', 'Munta la diapositiva', 'Osatu diapositiba', 'Build the slide'], (t) => [
    colocar(t('Presenta a los gatos: título arriba, imagen a la izquierda y texto a la derecha.', 'Presenta els gats: títol a dalt, imatge a l’esquerra i text a la dreta.', 'Aurkeztu katuak: izenburua goian, irudia ezkerrean eta testua eskuinean.', 'Present cats: title on top, picture on the left and text on the right.'), [t('ico:arriba|Arriba', 'ico:arriba|A dalt', 'ico:arriba|Goian', 'ico:arriba|Top'), t('ico:izquierda|Izquierda', 'ico:izquierda|Esquerra', 'ico:izquierda|Ezkerrean', 'ico:izquierda|Left'), t('ico:derecha|Derecha', 'ico:derecha|Dreta', 'ico:derecha|Eskuinean', 'ico:derecha|Right')],
      [['img:GATO|', 1], [t('Los gatos', 'Els gats', 'Katuak', 'Cats'), 0], [t('Duermen muchas horas.', 'Dormen moltes hores.', 'Ordu asko egiten dute lo.', 'They sleep for many hours.'), 2]]),
    colocar(t('Ordena las diapositivas de una presentación.', 'Ordena les diapositives d’una presentació.', 'Ordenatu aurkezpen baten diapositibak.', 'Put the slides of a talk in order.'), ['1', '2', '3'],
      [[t('Explicación', 'Explicació', 'Azalpena', 'Explanation'), 1], [t('Portada', 'Portada', 'Azala', 'Cover'), 0], [t('Despedida', 'Comiat', 'Agurra', 'Goodbye'), 2]])
  ]);

  /* ---------- Inteligencia artificial ---------- */
  demo('B11', 'bx_colocar', ['Juega a ser máquina', 'Juga a ser màquina', 'Jolastu makina izatera', 'Play the machine'], (t) => {
    const fruta = [t('img:MANZANA|manzana', 'img:MANZANA|poma', 'img:MANZANA|sagarra', 'img:MANZANA|apple'), t('img:NARANJA|naranja', 'img:NARANJA|taronja', 'img:NARANJA|laranja', 'img:NARANJA|orange')];
    const cosas = [t('img:COCHE|coche', 'img:COCHE|cotxe', 'img:COCHE|autoa', 'img:COCHE|car'), t('img:ZAPATO|zapato', 'img:ZAPATO|sabata', 'img:ZAPATO|zapata', 'img:ZAPATO|shoe')];
    const platano = t('img:PLÁTANO|plátano', 'img:PLÁTANO|plàtan', 'img:PLÁTANO|platanoa', 'img:PLÁTANO|banana');
    return { bloques: [
      { tipo: 'bx_colocar', ejercicios: [colocar(t('Enseña a la máquina de juguete: ¿es fruta o no?', 'Ensenya la màquina de joguina: és fruita o no?', 'Irakatsi jostailuzko makinari: fruta da ala ez?', 'Teach the toy machine: is it fruit or not?'), t(['Fruta', 'No es fruta'], ['Fruita', 'No és fruita'], ['Fruta', 'Ez da fruta'], ['Fruit', 'Not fruit']), [[fruta[0], 0], [cosas[0], 1], [fruta[1], 0], [cosas[1], 1]])] },
      { tipo: 'bx_elegir', ejercicios: [elegir(t('La máquina solo ha visto frutas redondas. ¿Con cuál se equivocará?', 'La màquina només ha vist fruites rodones. Amb quina s’equivocarà?', 'Makinak fruta biribilak bakarrik ikusi ditu. Zeinekin huts egingo du?', 'The machine has only seen round fruit. Which one will it get wrong?'), [platano, fruta[0], fruta[1]],
        t('Es un juego de simulación: una IA de verdad aprende con muchísimos más ejemplos.', 'És un joc de simulació: una IA de veritat aprèn amb moltíssims més exemples.', 'Simulazio-joko bat da: benetako AA batek adibide askoz gehiagorekin ikasten du.', 'This is a pretend game: a real AI learns from far more examples.'))] }
    ] };
  });
  demo('B12', 'bx_marcar', ['Revisa a la máquina', 'Revisa la màquina', 'Berrikusi makina', 'Check the machine'], (t) => {
    const p = t('El robot ha escrito esto. Toca lo que está mal.', 'El robot ha escrit això. Toca el que està malament.', 'Robotak hau idatzi du. Ukitu gaizki dagoena.', 'The robot wrote this. Tap what is wrong.');
    const v = { lineas: ['🤖'] };
    return [
      marcar(p, t([['Las vacas dan leche.', 0], ['Los peces viven en los árboles.', 1], ['Las gallinas ponen huevos.', 0], ['El sol sale de noche.', 1]], [['Les vaques fan llet.', 0], ['Els peixos viuen als arbres.', 1], ['Les gallines ponen ous.', 0], ['El sol surt de nit.', 1]], [['Behiek esnea ematen dute.', 0], ['Arrainak zuhaitzetan bizi dira.', 1], ['Oiloek arrautzak jartzen dituzte.', 0], ['Eguzkia gauez ateratzen da.', 1]], [['Cows give milk.', 0], ['Fish live in trees.', 1], ['Hens lay eggs.', 0], ['The sun rises at night.', 1]]), '', v),
      marcar(p, t([['Una semana tiene siete días.', 0], ['Febrero tiene 31 días.', 1], ['La Tierra es plana.', 1], ['Un triángulo tiene tres lados.', 0]], [['Una setmana té set dies.', 0], ['El febrer té 31 dies.', 1], ['La Terra és plana.', 1], ['Un triangle té tres costats.', 0]], [['Aste batek zazpi egun ditu.', 0], ['Otsailak 31 egun ditu.', 1], ['Lurra laua da.', 1], ['Triangelu batek hiru alde ditu.', 0]], [['A week has seven days.', 0], ['February has 31 days.', 1], ['The Earth is flat.', 1], ['A triangle has three sides.', 0]]), '', v)
    ];
  });

  /* ---------- Catálogo ampliado ---------- */
  const calcula = (t) => t('Calcula.', 'Calcula.', 'Kalkulatu.', 'Work it out.');
  demo('B13', 'bx_numero', ['Calcula el resultado', 'Calcula el resultat', 'Kalkulatu emaitza', 'Work out the answer'], (t) => [
    numero(calcula(t), 15, { visual: { grande: '8 + 7' } }), numero(calcula(t), 24, { visual: { grande: '6 × 4' } })
  ]);
  const serie = (t) => t('¿Qué número falta?', 'Quin número falta?', 'Zein zenbaki falta da?', 'Which number is missing?');
  demo('B14', 'bx_numero', ['Completa la serie', 'Completa la sèrie', 'Osatu segida', 'Complete the sequence'], (t) => [
    numero(serie(t), 10, { visual: { grande: '2 · 4 · 6 · 8 · ?' } }), numero(serie(t), 80, { visual: { grande: '5 · 10 · 20 · 40 · ?' } })
  ]);
  demo('B15', 'bx_puntos', ['Construye la figura', 'Construeix la figura', 'Eraiki irudia', 'Build the shape'], (t) => [
    { pregunta: t('Forma el cuadrado.', 'Forma el quadrat.', 'Osatu karratua.', 'Make the square.'), cols: 3, filas: 3, figura: [[0, 0], [2, 0], [2, 2], [0, 2]] },
    { pregunta: t('Forma el triángulo.', 'Forma el triangle.', 'Osatu triangelua.', 'Make the triangle.'), cols: 5, filas: 3, figura: [[2, 0], [4, 2], [0, 2]] }
  ]);
  demo('B16', 'bx_numero', ['¿Cuánto mide?', 'Quant mesura?', 'Zenbat neurtzen du?', 'How long is it?'], (t) => [
    numero(t('¿Cuántos centímetros son 1 metro?', 'Quants centímetres són 1 metre?', 'Zenbat zentimetro dira metro 1?', 'How many centimetres are in 1 metre?'), 100, { unidad: 'cm' }),
    numero(t('Calcula a ojo: ¿cuánto mide un lápiz nuevo? Vale de 15 a 21 cm.', 'A ull: quant mesura un llapis nou? Val de 15 a 21 cm.', 'Begiz jota: zenbat neurtzen du arkatz berri batek? 15 eta 21 cm artean balio du.', 'Estimate: how long is a new pencil? Anything from 15 to 21 cm counts.'), 18, { unidad: 'cm', margen: 3, visual: { grande: 'img:LÁPIZ|' } })
  ]);
  demo('B17', 'bx_elegir', ['Detectives de datos', 'Detectius de dades', 'Datuen detektibeak', 'Data detectives'], (t) => {
    const fr = [t('Manzana', 'Poma', 'Sagarra', 'Apple'), t('Pera', 'Pera', 'Udarea', 'Pear'), t('Plátano', 'Plàtan', 'Platanoa', 'Banana')];
    const v = { grafica: [[fr[0], 5], [fr[1], 2], [fr[2], 7]] };
    return { bloques: [
      { tipo: 'bx_elegir', ejercicios: [
        elegir(t('¿Qué fruta han elegido más?', 'Quina fruita han triat més?', 'Zein fruta aukeratu dute gehien?', 'Which fruit was chosen the most?'), [fr[2], fr[0], fr[1]], '', v),
        elegir(t('¿Cuántas manzanas más que peras?', 'Quantes pomes més que peres?', 'Udare baino zenbat sagar gehiago?', 'How many more apples than pears?'), ['3', '7', '2'], '5 − 2 = 3', v)] },
      { tipo: 'bx_barras', ejercicios: [{ pregunta: t('Crea el gráfico con los datos de las mascotas.', 'Crea el gràfic amb les dades de les mascotes.', 'Sortu grafikoa maskoten datuekin.', 'Make the chart with the pet data.'), datos: [[t('Perro', 'Gos', 'Txakurra', 'Dog'), 4], [t('Gato', 'Gat', 'Katua', 'Cat'), 6], [t('Pez', 'Peix', 'Arraina', 'Fish'), 2]] }] }
    ] };
  });
  demo('B18', 'bx_elegir', ['¿De cuál me fío?', 'De quina em fio?', 'Zeinetaz fidatu?', 'Which can I trust?'], (t) => {
    const A = t('Página A', 'Pàgina A', 'A orria', 'Page A'), B = t('Página B', 'Pàgina B', 'B orria', 'Page B');
    const webs = { msj: [
      { m: 'web', titulo: A, dibujo: 'SOL+LUNA', filas: [['👤', t('Museo de Ciencias', 'Museu de Ciències', 'Zientzia Museoa', 'Science Museum')], ['📅', '2026'], ['🔗', t('Dice de dónde saca los datos', 'Diu d’on treu les dades', 'Datuak nondik hartu dituen dio', 'Says where the facts come from')]] },
      { m: 'web', titulo: B, dibujo: 'SOL+LUNA', filas: [['👤', t('Sin autor', 'Sense autor', 'Egilerik ez', 'No author')], ['📅', t('Sin fecha', 'Sense data', 'Datarik ez', 'No date')], ['🗣️', t('«Me lo ha contado un amigo»', '«M’ho ha explicat un amic»', '«Lagun batek kontatu dit»', '“A friend told me”')]] }] };
    return [elegir(t('Buscas datos sobre los planetas. ¿Qué página usas?', 'Busques dades sobre els planetes. Quina pàgina fas servir?', 'Planetei buruzko datuak bilatzen ari zara. Zein orri erabiliko duzu?', 'You want facts about planets. Which page do you use?'), [A, B],
      t('Tiene autor, fecha y dice sus fuentes.', 'Té autor, data i diu les fonts.', 'Egilea, data eta iturriak ditu.', 'It has an author, a date and its sources.'), webs)];
  });
  demo('B19', 'bx_colocar', ['El ordenador por dentro', 'L’ordinador per dins', 'Ordenagailua barrutik', 'Inside the computer'], (t) => [
    colocar(t('¿Para qué sirve cada pieza?', 'Per a què serveix cada peça?', 'Zertarako balio du pieza bakoitzak?', 'What does each part do?'), [t('ico:calcula|Calcula', 'ico:calcula|Calcula', 'ico:calcula|Kalkulatzen du', 'ico:calcula|It calculates'), t('ico:disco|Guarda', 'ico:disco|Desa', 'ico:disco|Gordetzen du', 'ico:disco|It stores'), t('ico:pantalla|Enseña imágenes', 'ico:pantalla|Mostra imatges', 'ico:pantalla|Irudiak erakusten ditu', 'ico:pantalla|It shows pictures'), t('ico:teclado|Sirve para escribir', 'ico:teclado|Serveix per escriure', 'ico:teclado|Idazteko balio du', 'ico:teclado|It is for typing')],
      [[t('Procesador', 'Processador', 'Prozesadorea', 'Processor'), 0], [t('Disco', 'Disc', 'Diskoa', 'Drive'), 1], [t('Pantalla', 'Pantalla', 'Pantaila', 'Screen'), 2], [t('Teclado', 'Teclat', 'Teklatua', 'Keyboard'), 3]]),
    colocar(t('¿Entra información o sale?', 'Entra informació o en surt?', 'Informazioa sartzen da ala irteten da?', 'Does information go in or out?'), [t('ico:entrada|Entrada', 'ico:entrada|Entrada', 'ico:entrada|Sarrera', 'ico:entrada|Input'), t('ico:salida|Salida', 'ico:salida|Sortida', 'ico:salida|Irteera', 'ico:salida|Output')],
      [[t('ico:raton|ratón', 'ico:raton|ratolí', 'ico:raton|sagua', 'ico:raton|mouse'), 0], [t('ico:altavoz|altavoz', 'ico:altavoz|altaveu', 'ico:altavoz|bozgorailua', 'ico:altavoz|speaker'), 1], [t('ico:micro|micrófono', 'ico:micro|micròfon', 'ico:micro|mikrofonoa', 'ico:micro|microphone'), 0], [t('ico:impresora|impresora', 'ico:impresora|impressora', 'ico:impresora|inprimagailua', 'ico:impresora|printer'), 1]])
  ]);
  demo('B20', 'bx_colocar', ['¿Qué archivo es?', 'Quin fitxer és?', 'Zein fitxategi da?', 'What file is it?'], (t) => [
    colocar(t('Mira la extensión y di qué tipo de archivo es.', 'Mira l’extensió i digues quin tipus de fitxer és.', 'Begiratu luzapena eta esan zein fitxategi mota den.', 'Look at the extension and say what kind of file it is.'), [t('ico:imagen|Imagen', 'ico:imagen|Imatge', 'ico:imagen|Irudia', 'ico:imagen|Picture'), t('ico:sonido|Sonido', 'ico:sonido|So', 'ico:sonido|Soinua', 'ico:sonido|Sound'), t('ico:texto|Texto', 'ico:texto|Text', 'ico:texto|Testua', 'ico:texto|Text'), t('ico:video|Vídeo', 'ico:video|Vídeo', 'ico:video|Bideoa', 'ico:video|Video')],
      [['doc:foto.jpg', 0], ['doc:audio.mp3', 1], ['doc:nota.txt', 2], ['doc:video.mp4', 3], ['doc:logo.png', 0]])
  ]);
  demo('B21', 'bx_pintar', ['Píxel a píxel', 'Píxel a píxel', 'Pixelez pixel', 'Pixel by pixel'], (t) => {
    const p = t('Copia el dibujo. Fíjate en las letras y los números.', 'Copia el dibuix. Fixa’t en les lletres i els números.', 'Kopiatu marrazkia. Begiratu letrei eta zenbakiei.', 'Copy the drawing. Use the letters and numbers.');
    return [{ pregunta: p, coordenadas: true, modelo: ['.R.R.', 'RRRRR', '.RRR.', '..R..'] }, { pregunta: p, coordenadas: true, modelo: ['..A..', '.AAA.', 'AAAAA', '.G.G.', '.GGG.'] }];
  });
  demo('B22', 'bx_elegir', ['¿Noticia o engaño?', 'Notícia o engany?', 'Albistea ala iruzurra?', 'News or trick?'], (t) => {
    const tipos = t(['⚠ Noticia falsa', '❌ Error', '🛒 Publicidad', '💡 Opinión'], ['⚠ Notícia falsa', '❌ Error', '🛒 Publicitat', '💡 Opinió'], ['⚠ Albiste faltsua', '❌ Akatsa', '🛒 Publizitatea', '💡 Iritzia'], ['⚠ Fake news', '❌ Mistake', '🛒 Advert', '💡 Opinion']);
    const de = (i) => [tipos[i]].concat(tipos.filter((_, k) => k !== i));
    const que = t('¿Qué es este mensaje?', 'Què és aquest missatge?', 'Zer da mezu hau?', 'What is this message?');
    const falsa = { msj: { m: 'noticia', dibujo: 'PERRO+NUBE', titular: t('¡INCREÍBLE! Un perro aprende a volar', 'INCREÏBLE! Un gos aprèn a volar', 'IKARAGARRIA! Txakur batek hegan egiten ikasi du', 'UNBELIEVABLE! A dog learns to fly'), boton: t('¡Compártelo antes de que lo borren!', 'Comparteix-ho abans que ho esborrin!', 'Partekatu ezabatu aurretik!', 'Share it before they delete it!') } };
    const anuncio = { msj: { m: 'anuncio', dibujo: 'ZAPATO', precio: '19 €', titular: t('¡Las zapatillas Rayo, las mejores!', 'Les sabatilles Llamp, les millors!', 'Tximista zapatilak, onenak!', 'Flash trainers, the best!'), boton: t('¡Compra hoy!', 'Compra avui!', 'Erosi gaur!', 'Buy today!') } };
    const opinion = { msj: { m: 'opinion', dibujo: 'SOL+HELADO', texto: t('Creo que el verano es la mejor estación.', 'Crec que l’estiu és la millor estació.', 'Nire ustez, uda da urtaro onena.', 'I think summer is the best season.') } };
    return { bloques: [
      { tipo: 'bx_elegir', ejercicios: [elegir(que, de(0), '', falsa), elegir(que, de(2), '', anuncio), elegir(que, de(3), '', opinion)] },
      { tipo: 'bx_marcar', ejercicios: [marcar(t('Toca las señales de que es falsa.', 'Toca els senyals que és falsa.', 'Ukitu faltsua dela erakusten duten seinaleak.', 'Tap the signs that it is fake.'), t([['Pide compartir deprisa', 1], ['Habla de un perro', 0], ['No dice quién lo cuenta', 1], ['Cuenta algo imposible', 1]], [['Demana compartir de pressa', 1], ['Parla d’un gos', 0], ['No diu qui ho explica', 1], ['Explica una cosa impossible', 1]], [['Azkar partekatzeko eskatzen du', 1], ['Txakur bati buruz ari da', 0], ['Ez du esaten nork kontatzen duen', 1], ['Ezinezko zerbait kontatzen du', 1]], [['Asks you to share fast', 1], ['It is about a dog', 0], ['Does not say who tells it', 1], ['Tells something impossible', 1]]), '', falsa)] }
    ] };
  });

  /* ---------- Lo que faltaba del currículo ---------- */
  demo('B23', 'bx_colocar', ['Parte el problema', 'Divideix el problema', 'Zatitu arazoa', 'Break it down'], (t) => [
    colocar(t('Quieres hacer un bocadillo. Ordena los pasos y aparta lo que sobra.', 'Vols fer un entrepà. Ordena els passos i aparta el que sobra.', 'Ogitarteko bat egin nahi duzu. Ordenatu urratsak eta baztertu soberan dagoena.', 'You want to make a sandwich. Order the steps and set aside what is not needed.'), ['1', '2', '3', t('Sobra', 'Sobra', 'Soberan', 'Not needed')],
      [[t('Poner el queso', 'Posar el formatge', 'Gazta jarri', 'Add the cheese'), 1], [t('Color de tu mochila', 'Color de la motxilla', 'Zure motxilaren kolorea', 'Colour of your bag'), 3], [t('Cortar el pan', 'Tallar el pa', 'Ogia moztu', 'Cut the bread'), 0], [t('Cerrar el bocadillo', 'Tancar l’entrepà', 'Ogitartekoa itxi', 'Close the sandwich'), 2]])
  ]);
  demo('B24', 'bx_elegir', ['Cuando pase esto…', 'Quan passi això…', 'Hau gertatzean…', 'When this happens…'], (t) => {
    const v = { duo: true };
    return [
      elegir(t('Regla: si suena la campana Y es viernes, el robot baila. Suena la campana y es lunes.', 'Regla: si sona la campana I és divendres, el robot balla. Sona la campana i és dilluns.', 'Araua: kanpaia jotzen badu ETA ostirala bada, robotak dantza egiten du. Kanpaia jo du eta astelehena da.', 'Rule: if the bell rings AND it is Friday, the robot dances. The bell rings and it is Monday.'), t(['No baila', 'Baila'], ['No balla', 'Balla'], ['Ez du dantzarik egiten', 'Dantza egiten du'], ['It does not dance', 'It dances']), '', v),
      elegir(t('Regla: si tocas la estrella O la luna, el gato salta. Tocas la luna.', 'Regla: si toques l’estrella O la lluna, el gat salta. Toques la lluna.', 'Araua: izarra EDO ilargia ukitzen baduzu, katuak salto egiten du. Ilargia ukitu duzu.', 'Rule: if you tap the star OR the moon, the cat jumps. You tap the moon.'), t(['El gato salta', 'El gato no salta'], ['El gat salta', 'El gat no salta'], ['Katuak salto egiten du', 'Katuak ez du salto egiten'], ['The cat jumps', 'The cat does not jump']), '', v),
      elegir(t('Regla: si NO llueve, el gato sale. Está lloviendo.', 'Regla: si NO plou, el gat surt. Està plovent.', 'Araua: euririk EZ badu egiten, katua atera egiten da. Euria ari du.', 'Rule: if it is NOT raining, the cat goes out. It is raining.'), t(['Se queda', 'Sale'], ['Es queda', 'Surt'], ['Barruan geratzen da', 'Atera egiten da'], ['It stays in', 'It goes out']), '', v)
    ];
  });
  demo('B25', 'bx_numero', ['Para más personas', 'Per a més persones', 'Pertsona gehiagorentzat', 'For more people'], (t) => {
    const receta = { lineas: t(['Para 2 personas:', '2 huevos', '100 g de harina'], ['Per a 2 persones:', '2 ous', '100 g de farina'], ['2 pertsonarentzat:', '2 arrautza', '100 g irin'], ['For 2 people:', '2 eggs', '100 g of flour']) };
    return [
      numero(t('Para 4 personas, ¿cuántos gramos de harina?', 'Per a 4 persones, quants grams de farina?', '4 pertsonarentzat, zenbat gramo irin?', 'For 4 people, how many grams of flour?'), 200, { unidad: 'g', visual: receta }),
      numero(t('Para 6 personas, ¿cuántos huevos?', 'Per a 6 persones, quants ous?', '6 pertsonarentzat, zenbat arrautza?', 'For 6 people, how many eggs?'), 6, { visual: receta })
    ];
  });
  demo('B26', 'bx_elegir', ['¿De quién es?', 'De qui és?', 'Norena da?', 'Whose is it?'], (t) => [
    elegir(t('Noa ha hecho un dibujo y lo quieres en tu trabajo.', 'La Noa ha fet un dibuix i el vols al teu treball.', 'Noak marrazki bat egin du eta zure lanean jarri nahi duzu.', 'Noa made a drawing and you want it in your project.'), t(['Le pido permiso y pongo que es suyo', 'Lo copio sin decir nada', 'Pongo mi nombre'], ['Li demano permís i poso que és seu', 'El copio sense dir res', 'Hi poso el meu nom'], ['Baimena eskatu eta berea dela jarriko dut', 'Ezer esan gabe kopiatuko dut', 'Nire izena jarriko dut'], ['I ask her and write that it is hers', 'I copy it without saying', 'I put my name on it']), t('Quien crea algo es su autor o autora.', 'Qui crea una cosa n’és l’autor o l’autora.', 'Zerbait sortzen duena da egilea.', 'The person who makes something is its author.'), { msj: { m: 'obra', dibujo: 'ÁRBOL+SOL', firma: 'Noa' } }),
    elegir(t('Quieres una canción de internet para tu vídeo.', 'Vols una cançó d’internet per al teu vídeo.', 'Interneteko abesti bat nahi duzu zure bideorako.', 'You want a song from the internet for your video.'), t(['Miro si se puede usar y digo de quién es', 'La uso porque está en internet', 'Le cambio el nombre'], ['Miro si es pot fer servir i dic de qui és', 'La faig servir perquè és a internet', 'Li canvio el nom'], ['Erabil daitekeen begiratu eta norena den esango dut', 'Erabiliko dut, interneten baitago', 'Izena aldatuko diot'], ['I check I may use it and say whose it is', 'I use it because it is online', 'I rename it']), t('Estar en internet no significa que sea de todos.', 'Que sigui a internet no vol dir que sigui de tothom.', 'Interneten egoteak ez du esan nahi denona denik.', 'Being online does not make it free for all.'), { msj: { m: 'obra', icono: '🎵', firma: '???' } })
  ]);
  demo('B27', 'bx_elegir', ['Es como…', 'És com…', 'Hau bezala…', 'It is like…'], (t) => [
    elegir(t('El pájaro es al nido como la abeja es a…', 'L’ocell és al niu com l’abella és a…', 'Txoria habiara bezala, erlea…', 'A bird is to a nest as a bee is to…'), t(['la colmena', 'el charco', 'la cueva'], ['el rusc', 'el bassal', 'la cova'], ['erlauntzara', 'putzura', 'kobazulora'], ['a hive', 'a puddle', 'a cave']), '', { grande: 'img:PALOMA+ABEJA|' }),
    elegir(t('Si dejas un helado al sol…', 'Si deixes un gelat al sol…', 'Izozki bat eguzkitan uzten baduzu…', 'If you leave an ice cream in the sun…'), t(['se derrite', 'se congela', 'crece'], ['es fon', 'es congela', 'creix'], ['urtu egiten da', 'izoztu egiten da', 'hazi egiten da'], ['it melts', 'it freezes', 'it grows']), '', { grande: 'img:HELADO+SOL|' })
  ]);

  /* ---------- Cuadernos BotXifra: temas que faltaban en los tres ciclos ---------- */
  const imgs = (...n) => 'img:' + n.join('+') + '|';
  const bucle = (pregunta, cols, filas, inicio, meta, bloques) => ({ pregunta, cols, filas, inicio, meta, bloques, lee: pregunta });
  // Clave de César: cada letra se corre k puestos. Solo salen las letras necesarias y dos de más
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const clavePara = (palabra, simbolo) => {
    const letras = [...new Set(palabra)];
    for (const l of 'EROTB') if (letras.length < new Set(palabra).size + 2 && !letras.includes(l)) letras.push(l);
    return { clave: letras.sort().map((l) => [simbolo(l), l]), mensaje: palabra.split('').map(simbolo) };
  };
  const cifra = (pregunta, palabra, simbolo) => Object.assign({ pregunta, lee: pregunta }, clavePara(palabra, simbolo));
  const cesar = (k) => (l) => ABC[(ABC.indexOf(l) + k) % 26];
  const enNumero = (l) => String(ABC.indexOf(l) + 1);

  demo('B28', 'bx_elegir', ['¿Qué viene después?', 'Què ve després?', 'Zer dator gero?', 'What comes next?'], (t) => {
    const p = t('¿Qué dibujo sigue?', 'Quin dibuix segueix?', 'Zein marrazki dator orain?', 'Which picture comes next?');
    return [
      elegir(p, [imgs('SOL'), imgs('LUNA'), imgs('FLOR')], '', { grande: imgs('SOL', 'LUNA', 'SOL', 'LUNA') }),
      elegir(p, [imgs('PERA'), imgs('MANZANA'), imgs('GATO')], '', { grande: imgs('MANZANA', 'MANZANA', 'PERA', 'MANZANA', 'MANZANA') }),
      elegir(p, [imgs('PATO'), imgs('RANA'), imgs('PEZ')], '', { grande: imgs('PEZ', 'RANA', 'PATO', 'PEZ', 'RANA') })
    ];
  });
  demo('B29', 'bx_bucle', ['Repite hasta llegar', 'Repeteix fins arribar', 'Errepikatu iritsi arte', 'Repeat to get there'], (t) => {
    const p = t('¿Cuántas veces se repite para llegar a la estrella?', 'Quantes vegades es repeteix per arribar a l’estrella?', 'Zenbat aldiz errepikatzen da izarrera iristeko?', 'How many times does it repeat to reach the star?');
    return [bucle(p, 4, 2, [0, 1], [3, 1], [['R', 3]]), bucle(p, 3, 4, [1, 3], [1, 1], [['U', 2]]), bucle(p, 4, 3, [0, 2], [2, 0], [['R', 2], ['U', 2]])];
  });
  demo('B30', 'bx_bucle', ['Bucles con Candela', 'Bucles amb la Candela', 'Begiztak Candelarekin', 'Loops with Candela'], (t) => {
    const p = t('Ajusta las repeticiones para que Candela llegue a la estrella.', 'Ajusta les repeticions perquè la Candela arribi a l’estrella.', 'Doitu errepikapenak Candela izarrera iristeko.', 'Set the repeats so that Candela reaches the star.');
    return [bucle(p, 5, 4, [0, 3], [4, 1], [['R', 4], ['U', 2]]), bucle(p, 4, 4, [0, 3], [3, 0], [['RU', 3]]), bucle(p, 5, 5, [4, 0], [0, 4], [['LD', 2], ['D', 2], ['L', 2]])];
  });
  demo('B31', 'bx_numero', ['La caja que cambia', 'La capsa que canvia', 'Aldatzen den kutxa', 'The box that changes'], (t) => {
    const lineas = (...v) => ({ visual: { lineas: v } });
    const rep = t('repite 3 veces:', 'repeteix 3 vegades:', 'errepikatu 3 aldiz:', 'repeat 3 times:');
    const p = (v) => t(`Al final, ¿cuánto vale ${v}?`, `Al final, quant val ${v}?`, `Amaieran, zenbat balio du ${v} aldagaiak?`, `At the end, what is ${v} worth?`);
    const n = t('puntos', 'punts', 'puntuak', 'points');
    return [numero(p(n), 9, lineas(`${n} = 5`, `${n} = ${n} + 4`)), numero(p('b'), 12, lineas('a = 6', 'b = a × 2', 'a = 1')), numero(p('x'), 8, lineas('x = 1', rep, '→ x = x × 2'))];
  });
  demo('B32', 'bx_elegir', ['Buscar por mitades', 'Cercar per meitats', 'Erdika bilatu', 'Search by halves'], (t) => ({ bloques: [
    { tipo: 'bx_elegir', ejercicios: [
      elegir(t('Pienso un número del 1 al 100. ¿Con qué pregunta descartas más?', 'Penso un número de l’1 al 100. Amb quina pregunta en descartes més?', '1etik 100erako zenbaki bat pentsatu dut. Zein galderak baztertzen ditu gehien?', 'I am thinking of a number from 1 to 100. Which question is sure to rule out most?'),
        t(['¿Es mayor que 50?', '¿Es el 7?', '¿Es mayor que 95?'], ['És més gran que 50?', 'És el 7?', 'És més gran que 95?'], ['50 baino handiagoa da?', '7a da?', '95 baino handiagoa da?'], ['Is it greater than 50?', 'Is it 7?', 'Is it greater than 95?']),
        t('Siempre quita la mitad de los números.', 'Sempre treu la meitat dels números.', 'Beti kentzen du zenbakien erdia.', 'It always removes half of the numbers.')),
      elegir(t('Buscas el 20 en esta lista ordenada. El del medio es el 12. ¿Dónde sigues?', 'Busques el 20 en aquesta llista ordenada. El del mig és el 12. On continues?', '20a bilatzen duzu zerrenda ordenatu honetan. Erdikoa 12 da. Non jarraituko duzu?', 'You look for 20 in this sorted list. The middle one is 12. Where next?'),
        t(['En la mitad derecha', 'En la mitad izquierda', 'Empiezo otra vez'], ['A la meitat dreta', 'A la meitat esquerra', 'Torno a començar'], ['Eskuineko erdian', 'Ezkerreko erdian', 'Berriro hasiko naiz'], ['In the right half', 'In the left half', 'I start again']), '', { lineas: ['3 · 8 · 12 · 20 · 31'] })
    ] },
    { tipo: 'bx_numero', ejercicios: [numero(t('Hay 8 números. Cada pregunta quita la mitad. ¿Cuántas preguntas hacen falta para que quede uno?', 'Hi ha 8 números. Cada pregunta en treu la meitat. Quantes preguntes calen perquè en quedi un?', '8 zenbaki daude. Galdera bakoitzak erdia kentzen du. Zenbat galdera behar dira bakarra gelditzeko?', 'There are 8 numbers. Each question removes half. How many questions until one is left?'), 3)] }
  ] }));
  demo('B33', 'bx_puertas', ['Puertas lógicas', 'Portes lògiques', 'Ate logikoak', 'Logic gates'], (t) => {
    const p = t('¿Qué bombillas se encienden con esta regla?', 'Quines bombetes s’encenen amb aquesta regla?', 'Zein bonbilla pizten dira arau honekin?', 'Which bulbs light up with this rule?');
    return ['Y', 'O', 'NO', 'YNO', 'XO'].map((puerta) => ({ pregunta: p, puerta, lee: p }));
  });
  demo('B34', 'bx_numero', ['Números traviesos', 'Números trapelles', 'Zenbaki bihurriak', 'Cheeky numbers'], (t) => [
    numero(t('¿Cuántas patas tienen los dos gatos juntos?', 'Quantes potes tenen els dos gats junts?', 'Zenbat hanka dituzte bi katuek guztira?', 'How many legs do the two cats have together?'), 8, { visual: { grande: imgs('GATO', 'GATO') } }),
    numero(t('¿Qué número falta para llegar a 10?', 'Quin número falta per arribar a 10?', 'Zein zenbaki falta da 10era iristeko?', 'Which number is missing to make 10?'), 3, { visual: { grande: '7 + ? = 10' } }),
    numero(t('Tengo 6 globos y se escapan 2. ¿Cuántos quedan?', 'Tinc 6 globus i se n’escapen 2. Quants en queden?', '6 globo ditut eta 2k ihes egin dute. Zenbat gelditzen dira?', 'I have 6 balloons and 2 fly away. How many are left?'), 4, { visual: { grande: imgs('GLOBO') } })
  ]);
  demo('B35', 'bx_numero', ['Números con ingenio', 'Números amb enginy', 'Zenbakiak burutsu', 'Clever numbers'], (t) => ({ bloques: [
    { tipo: 'bx_numero', ejercicios: [
      numero(t('Pienso un número. Le sumo 4, lo multiplico por 2 y sale 20. ¿Cuál era?', 'Penso un número. Hi sumo 4, el multiplico per 2 i surt 20. Quin era?', 'Zenbaki bat pentsatu dut. 4 gehitu, bider 2 egin eta 20 atera da. Zein zen?', 'I think of a number. I add 4, multiply by 2 and get 20. What was it?'), 6, { explica: '20 : 2 = 10 · 10 − 4 = 6' }),
      numero(t('Cada vez se suma uno más. ¿Qué número sigue?', 'Cada vegada se suma un més. Quin número segueix?', 'Aldi bakoitzean bat gehiago batzen da. Zein zenbaki dator gero?', 'Each time you add one more. Which number comes next?'), 15, { visual: { grande: '1 · 3 · 6 · 10 · ?' } })
    ] },
    { tipo: 'bx_elegir', ejercicios: [elegir(t('Con el 2, el 3 y el 4, ¿cómo llegas a 24?', 'Amb el 2, el 3 i el 4, com arribes a 24?', '2, 3 eta 4rekin, nola iritsiko zara 24ra?', 'With 2, 3 and 4, how do you make 24?'), ['2 × 3 × 4', '(2 + 3) × 4', '2 + 3 × 4'], '(2 + 3) × 4 = 20 · 2 + 3 × 4 = 14')] }
  ] }));
  demo('B36', 'bx_binario', ['Bombillas binarias', 'Bombetes binàries', 'Bonbilla bitarrak', 'Binary bulbs'], (t) => {
    const b = (n) => { const p = t(`Enciende las bombillas que suman ${n}.`, `Encén les bombetes que sumen ${n}.`, `Piztu ${n} batzen duten bonbillak.`, `Turn on the bulbs that add up to ${n}.`); return { pregunta: p, numero: n, bits: 4, lee: p }; };
    const lee = (n) => numero(t('Suma las bombillas encendidas. ¿Qué número es?', 'Suma les bombetes enceses. Quin número és?', 'Batu piztutako bonbillak. Zein zenbaki da?', 'Add the bulbs that are on. Which number is it?'), n, { visual: { bits: n.toString(2).padStart(4, '0') } });
    return { bloques: [{ tipo: 'bx_binario', ejercicios: [b(5), b(9), b(14)] }, { tipo: 'bx_numero', ejercicios: [lee(6), lee(11)] }] };
  });
  demo('B37', 'bx_cifra', ['Mensajes de figuras', 'Missatges de figures', 'Irudi-mezuak', 'Shape messages'], (t) => {
    const p = t('Cada figura es una letra. ¿Qué palabra es?', 'Cada figura és una lletra. Quina paraula és?', 'Irudi bakoitza letra bat da. Zein hitz da?', 'Each shape is a letter. What is the word?');
    const con = (palabra) => { const { clave, mensaje } = clavePara(palabra, (l) => l), F = ['▲', '●', '■', '★', '♥', '◆', '✚']; const f = (l) => F[clave.findIndex((k) => k[1] === l)]; return { pregunta: p, clave: clave.map((k) => [f(k[1]), k[1]]), mensaje: mensaje.map(f), lee: p }; };
    return t(['SOL', 'GATO'], ['SOL', 'GAT'], ['LORE', 'KATU'], ['SUN', 'CAT']).map(con);
  });
  demo('B38', 'bx_cifra', ['Mensajes secretos', 'Missatges secrets', 'Mezu sekretuak', 'Secret messages'], (t) => {
    const MORSE = { S: '···', O: '−−−', E: '·', R: '·−·', T: '−' };
    return [
      cifra(t('Cada número es el puesto de la letra: A es 1, B es 2…', 'Cada número és el lloc de la lletra: A és 1, B és 2…', 'Zenbaki bakoitza letraren lekua da: A da 1, B da 2…', 'Each number is the place of the letter: A is 1, B is 2…'), t('CASA', 'CASA', 'ETXE', 'HOME'), enNumero),
      cifra(t('Clave de César: cada letra avanza 3 puestos. Descifra la palabra.', 'Xifra de Cèsar: cada lletra avança 3 llocs. Desxifra la paraula.', 'Zesarren gakoa: letra bakoitzak 3 leku egiten du aurrera. Deszifratu hitza.', 'Caesar’s code: each letter moves 3 places on. Decode the word.'), t('LUNA', 'LLUM', 'ZUBI', 'MOON'), cesar(3)),
      cifra(t('Código morse: puntos y rayas. ¿Qué mensaje es?', 'Codi Morse: punts i ratlles. Quin missatge és?', 'Morse kodea: puntuak eta marrak. Zein mezu da?', 'Morse code: dots and dashes. What is the message?'), 'SOS', (l) => MORSE[l])
    ];
  });
  demo('B39', 'bx_colocar', ['Viaje por internet', 'Viatge per internet', 'Bidaia Interneten', 'A trip through the internet'], (t) => ({ bloques: [
    { tipo: 'bx_colocar', ejercicios: [colocar(t('¿Cómo llega una página a tu pantalla? Ordena los pasos.', 'Com arriba una pàgina a la teva pantalla? Ordena els passos.', 'Nola iristen da orri bat zure pantailara? Ordenatu urratsak.', 'How does a page reach your screen? Order the steps.'), ['1', '2', '3', '4'],
      [[t('Escribes la dirección', 'Escrius l’adreça', 'Helbidea idazten duzu', 'You type the address'), 0], [t('La petición viaja al servidor', 'La petició viatja al servidor', 'Eskaera zerbitzarira doa', 'The request travels to the server'), 1], [t('El servidor envía la página', 'El servidor envia la pàgina', 'Zerbitzariak orria bidaltzen du', 'The server sends the page'), 2], [t('Tu pantalla la muestra', 'La teva pantalla la mostra', 'Zure pantailak erakusten du', 'Your screen shows it'), 3]])] },
    { tipo: 'bx_elegir', ejercicios: [
      elegir(t('En esta dirección, ¿qué parte dice de qué sitio es la página?', 'En aquesta adreça, quina part diu de quin lloc és la pàgina?', 'Helbide honetan, zein zatik esaten du zein gunetakoa den orria?', 'In this address, which part tells you what site the page belongs to?'), ['museo.example', 'https://', '/horarios'], '', { lineas: ['https://museo.example/horarios'] }),
      elegir(t('¿Qué quiere decir el candado de una página?', 'Què vol dir el cadenat d’una pàgina?', 'Zer esan nahi du orri baten giltzarrapoak?', 'What does the padlock on a page mean?'), t(['Que la conexión va cifrada', 'Que todo lo que dice es verdad', 'Que no tiene anuncios'], ['Que la connexió va xifrada', 'Que tot el que diu és veritat', 'Que no té anuncis'], ['Konexioa zifratuta doala', 'Dioen guztia egia dela', 'Iragarkirik ez duela'], ['That the connection is encrypted', 'That everything it says is true', 'That it has no adverts']), t('Una página falsa también puede tener candado.', 'Una pàgina falsa també pot tenir cadenat.', 'Orri faltsu batek ere izan dezake giltzarrapoa.', 'A fake page can have a padlock too.'))
    ] }
  ] }));
  demo('B40', 'bx_colocar', ['Máquinas de cada día', 'Màquines de cada dia', 'Eguneroko makinak', 'Everyday machines'], (t) => ({ bloques: [
    { tipo: 'bx_colocar', ejercicios: [colocar(t('¿Sigue un programa o no?', 'Segueix un programa o no?', 'Programa bati jarraitzen dio ala ez?', 'Does it follow a program or not?'), t(['Sí', 'No'], ['Sí', 'No'], ['Bai', 'Ez'], ['Yes', 'No']),
      [[t('Lavadora', 'Rentadora', 'Garbigailua', 'Washing machine'), 0], [t('Piedra', 'Pedra', 'Harria', 'Stone'), 1], [t('Semáforo', 'Semàfor', 'Semaforoa', 'Traffic light'), 0], [t('Lápiz', 'Llapis', 'Arkatza', 'Pencil'), 1], [t('Robot aspirador', 'Robot aspirador', 'Robot xurgagailua', 'Robot vacuum'), 0]])] },
    { tipo: 'bx_elegir', ejercicios: [
      elegir(t('¿Con qué escribes en el ordenador?', 'Amb què escrius a l’ordinador?', 'Zerekin idazten duzu ordenagailuan?', 'What do you type with on a computer?'), t(['ico:teclado|Teclado', 'ico:altavoz|Altavoz', 'ico:pantalla|Pantalla'], ['ico:teclado|Teclat', 'ico:altavoz|Altaveu', 'ico:pantalla|Pantalla'], ['ico:teclado|Teklatua', 'ico:altavoz|Bozgorailua', 'ico:pantalla|Pantaila'], ['ico:teclado|Keyboard', 'ico:altavoz|Speaker', 'ico:pantalla|Screen'])),
      elegir(t('¿Por dónde sale la música?', 'Per on surt la música?', 'Nondik ateratzen da musika?', 'Where does the music come out?'), t(['ico:altavoz|Altavoz', 'ico:raton|Ratón', 'ico:teclado|Teclado'], ['ico:altavoz|Altaveu', 'ico:raton|Ratolí', 'ico:teclado|Teclat'], ['ico:altavoz|Bozgorailua', 'ico:raton|Sagua', 'ico:teclado|Teklatua'], ['ico:altavoz|Speaker', 'ico:raton|Mouse', 'ico:teclado|Keyboard']))
    ] }
  ] }));
  demo('B41', 'bx_barras', ['Mis primeros datos', 'Les meves primeres dades', 'Nire lehen datuak', 'My first data'], (t) => {
    const datos = t([['Pera', 3], ['Uva', 5], ['Limón', 2]], [['Pera', 3], ['Raïm', 5], ['Llimona', 2]], [['Udarea', 3], ['Mahatsa', 5], ['Limoia', 2]], [['Pear', 3], ['Grape', 5], ['Lemon', 2]]);
    const seguro = t(['Seguro', 'Puede ser', 'Imposible'], ['Segur', 'Pot ser', 'Impossible'], ['Ziur', 'Agian', 'Ezinezkoa'], ['Certain', 'Maybe', 'Impossible']);
    const de = (i) => [seguro[i]].concat(seguro.filter((_, k) => k !== i));
    return { bloques: [
      { tipo: 'bx_barras', ejercicios: [{ pregunta: t('Haz el gráfico de las frutas.', 'Fes el gràfic de les fruites.', 'Egin fruten grafikoa.', 'Make the fruit chart.'), datos, lee: t('Haz el gráfico de las frutas.', 'Fes el gràfic de les fruites.', 'Egin fruten grafikoa.', 'Make the fruit chart.') }] },
      { tipo: 'bx_elegir', ejercicios: [
        elegir(t('¿Qué fruta gusta más?', 'Quina fruita agrada més?', 'Zein fruta da gustukoena?', 'Which fruit is liked most?'), [datos[1][0], datos[0][0], datos[2][0]], '', { grafica: datos }),
        elegir(t('En la caja solo hay bolas rojas. ¿Sacarás una azul?', 'A la capsa només hi ha boles vermelles. En trauràs una de blava?', 'Kutxan bola gorriak baino ez daude. Urdin bat aterako duzu?', 'The box has only red balls. Will you take out a blue one?'), de(2)),
        elegir(t('Tiras una moneda. ¿Saldrá cara?', 'Tires una moneda. Sortirà cara?', 'Txanpon bat bota duzu. Aurpegia aterako da?', 'You toss a coin. Will it be heads?'), de(1))
      ] }
    ] };
  });
  demo('B42', 'bx_numero', ['Media, mediana y moda', 'Mitjana, mediana i moda', 'Batezbestekoa, mediana eta moda', 'Mean, median and mode'], (t) => {
    const v = { visual: { lineas: ['3 · 3 · 5 · 8 · 11'] } };
    return { bloques: [
      { tipo: 'bx_numero', ejercicios: [
        numero(t('Moda: ¿qué número se repite más?', 'Moda: quin número es repeteix més?', 'Moda: zein zenbaki errepikatzen da gehien?', 'Mode: which number appears most?'), 3, v),
        numero(t('Mediana: ¿qué número queda en el medio?', 'Mediana: quin número queda al mig?', 'Mediana: zein zenbaki dago erdian?', 'Median: which number is in the middle?'), 5, v),
        numero(t('Media: súmalos y divide entre 5.', 'Mitjana: suma’ls i divideix entre 5.', 'Batezbestekoa: batu eta zati 5 egin.', 'Mean: add them and divide by 5.'), 6, Object.assign({ explica: '30 : 5 = 6' }, v))
      ] },
      { tipo: 'bx_elegir', ejercicios: [elegir(t('Quieres saber el deporte favorito del cole y solo preguntas a tu equipo de fútbol. ¿Qué pasa?', 'Vols saber l’esport preferit de l’escola i només preguntes al teu equip de futbol. Què passa?', 'Eskolako kirol gogokoena jakin nahi duzu eta zure futbol-taldeari bakarrik galdetu diozu. Zer gertatzen da?', 'You want to know the school’s favourite sport and only ask your football team. What happens?'), t(['No representa a todo el cole', 'Es una muestra perfecta', 'Da igual a quién preguntes'], ['No representa tota l’escola', 'És una mostra perfecta', 'Tant és a qui preguntis'], ['Ez du eskola osoa ordezkatzen', 'Lagin ezin hobea da', 'Berdin da nori galdetu'], ['It does not represent the school', 'It is a perfect sample', 'It does not matter who you ask']))] }
    ] };
  });
  demo('B43', 'bx_elegir', ['Pantallas con cabeza', 'Pantalles amb seny', 'Pantailak buruz', 'Smart with screens'], (t) => [
    elegir(t('Un juego te pregunta dónde vives. ¿Qué haces?', 'Un joc et pregunta on vius. Què fas?', 'Joko batek non bizi zaren galdetzen dizu. Zer egingo duzu?', 'A game asks where you live. What do you do?'), t(['Aviso a un adulto', 'Se lo escribo', 'Me lo invento y sigo'], ['Aviso una persona adulta', 'L’hi escric', 'M’ho invento i continuo'], ['Heldu bati esango diot', 'Idatzi egingo diot', 'Asmatu eta jarraituko dut'], ['I tell a grown-up', 'I type it in', 'I make it up and go on'])),
    elegir(t('¿Qué quiere este mensaje?', 'Què vol aquest missatge?', 'Zer nahi du mezu honek?', 'What does this message want?'), t(['Que compre algo', 'Contarme un cuento', 'Enseñarme a sumar'], ['Que compri una cosa', 'Explicar-me un conte', 'Ensenyar-me a sumar'], ['Zerbait erostea', 'Ipuin bat kontatzea', 'Batuketak irakastea'], ['For me to buy something', 'To tell me a story', 'To teach me to add']), '', { msj: { m: 'anuncio', dibujo: 'HELADO', precio: '3 €', titular: t('¡El helado más rico!', 'El gelat més bo!', 'Izozkirik goxoena!', 'The tastiest ice cream!'), boton: t('¡Pídelo ya!', 'Demana’l ja!', 'Eskatu orain!', 'Order now!') } }),
    elegir(t('Llevas mucho rato con la tableta. ¿Qué haces?', 'Fa molta estona que tens la tauleta. Què fas?', 'Denbora luzea daramazu tabletarekin. Zer egingo duzu?', 'You have been on the tablet for a long time. What do you do?'), t(['Paro y me muevo un rato', 'Sigo hasta la noche', 'Me acerco más a la pantalla'], ['Paro i em moc una estona', 'Continuo fins a la nit', 'M’acosto més a la pantalla'], ['Gelditu eta pixka bat mugitu', 'Gauera arte jarraitu', 'Pantailara gehiago hurbildu'], ['I stop and move about', 'I go on until night', 'I get closer to the screen']))
  ]);
  demo('B44', 'bx_elegir', ['Trucos de pantalla', 'Trucs de pantalla', 'Pantailako trikimailuak', 'Screen tricks'], (t) => {
    const sms = { msj: { m: 'chat', avatar: '?', quien: '+00 000', texto: t('Tu cuenta se cierra HOY. Entra aquí y escribe tu contraseña.', 'El teu compte es tanca AVUI. Entra aquí i escriu la contrasenya.', 'Zure kontua GAUR itxiko da. Sartu hemen eta idatzi pasahitza.', 'Your account closes TODAY. Go here and type your password.') } };
    return { bloques: [
      { tipo: 'bx_marcar', ejercicios: [marcar(t('Toca las señales de que es un engaño.', 'Toca els senyals que és un engany.', 'Ukitu iruzurra dela erakusten duten seinaleak.', 'Tap the signs that it is a scam.'), t([['Mete prisa', 1], ['Pide la contraseña', 1], ['No sabes quién lo envía', 1], ['Es un mensaje corto', 0]], [['Fica pressa', 1], ['Demana la contrasenya', 1], ['No saps qui l’envia', 1], ['És un missatge curt', 0]], [['Presa sartzen du', 1], ['Pasahitza eskatzen du', 1], ['Ez dakizu nork bidali duen', 1], ['Mezu laburra da', 0]], [['It rushes you', 1], ['It asks for your password', 1], ['You do not know the sender', 1], ['It is a short message', 0]]), '', sms)] },
      { tipo: 'bx_elegir', ejercicios: [
        elegir(t('Para decir que no, el botón pone: «No, prefiero perderme lo mejor». ¿Por qué?', 'Per dir que no, el botó diu: «No, prefereixo perdre’m el millor». Per què?', 'Ezetz esateko, botoiak hau dio: «Ez, nahiago dut onena galdu». Zergatik?', 'To say no, the button reads: “No, I would rather miss the best”. Why?'), t(['Para que me sepa mal decir que no', 'Para darme más información', 'Porque es más fácil de leer'], ['Perquè em sàpiga greu dir que no', 'Per donar-me més informació', 'Perquè és més fàcil de llegir'], ['Ezetz esatean gaizki sentitzeko', 'Informazio gehiago emateko', 'Irakurtzeko errazagoa delako'], ['To make me feel bad about saying no', 'To give me more information', 'Because it is easier to read'])),
        elegir(t('¿Qué contraseña es más fuerte?', 'Quina contrasenya és més forta?', 'Zein pasahitz da sendoena?', 'Which password is stronger?'), t(['tren-limon-7-nube-raro', 'candela2016', '12345678'], ['tren-llimona-7-nuvol-rar', 'candela2016', '12345678'], ['tren-limoi-7-hodei-arraro', 'candela2016', '12345678'], ['train-lemon-7-cloud-odd', 'candela2016', '12345678']), t('Es larga y no lleva datos tuyos.', 'És llarga i no porta dades teves.', 'Luzea da eta ez du zure daturik.', 'It is long and has none of your details.')),
        elegir(t('Un gráfico empieza en 95 y no en 0. ¿Qué consigue?', 'Un gràfic comença en 95 i no en 0. Què aconsegueix?', 'Grafiko bat 95ean hasten da, ez 0an. Zer lortzen du?', 'A chart starts at 95, not at 0. What does that do?'), t(['Que la diferencia parezca mayor', 'Que los datos sean mejores', 'Nada, es igual'], ['Que la diferència sembli més gran', 'Que les dades siguin millors', 'Res, és igual'], ['Aldea handiagoa dirudiela', 'Datuak hobeak izatea', 'Ezer ez, berdin da'], ['It makes the difference look bigger', 'It makes the data better', 'Nothing, it is the same']))
      ] }
    ] };
  });
  demo('B45', 'bx_elegir', ['Entrena una IA', 'Entrena una IA', 'Entrenatu AA bat', 'Train an AI'], (t) => ({ bloques: [
    { tipo: 'bx_colocar', ejercicios: [colocar(t('Quieres que una máquina reconozca gatos. Ordena los pasos.', 'Vols que una màquina reconegui gats. Ordena els passos.', 'Makina batek katuak ezagutzea nahi duzu. Ordenatu urratsak.', 'You want a machine to recognise cats. Order the steps.'), ['1', '2', '3', '4'],
      [[t('Junto muchos ejemplos', 'Recullo molts exemples', 'Adibide asko bildu', 'Collect many examples'), 0], [t('La máquina aprende con ellos', 'La màquina n’aprèn', 'Makinak haiekin ikasi', 'The machine learns from them'), 1], [t('La pruebo con fotos nuevas', 'La provo amb fotos noves', 'Argazki berriekin probatu', 'Test it with new photos'), 2], [t('Corrijo los fallos de la prueba', 'Corregeixo els errors de la prova', 'Probako akatsak zuzendu', 'Fix the mistakes from the test'), 3]])] },
    { tipo: 'bx_elegir', ejercicios: [elegir(t('Solo ha visto gatos naranjas. Ahora ve un gato negro. ¿Qué puede pasar?', 'Només ha vist gats taronja. Ara veu un gat negre. Què pot passar?', 'Katu laranjak bakarrik ikusi ditu. Orain katu beltz bat ikusi du. Zer gerta daiteke?', 'It has only seen orange cats. Now it sees a black cat. What may happen?'), t(['Que no lo reconozca', 'Que acierte seguro', 'Que se ponga triste'], ['Que no el reconegui', 'Que l’encerti segur', 'Que es posi trista'], ['Ez ezagutzea', 'Ziur asmatzea', 'Triste jartzea'], ['It may not recognise it', 'It is sure to get it right', 'It gets sad']), t('Aprende de los ejemplos que le das.', 'Aprèn dels exemples que li dones.', 'Ematen dizkiozun adibideetatik ikasten du.', 'It learns from the examples you give it.'), { grande: imgs('GATO') })] },
    { tipo: 'bx_marcar', ejercicios: [marcar(t('¿Qué fotos añades para que aprenda mejor?', 'Quines fotos hi afegeixes perquè aprengui millor?', 'Zein argazki gehituko dituzu hobeto ikasteko?', 'Which photos do you add so it learns better?'), t([['Gatos negros', 1], ['Gatos grises', 1], ['Gatos dormidos', 1], ['La misma foto otra vez', 0]], [['Gats negres', 1], ['Gats grisos', 1], ['Gats adormits', 1], ['La mateixa foto un altre cop', 0]], [['Katu beltzak', 1], ['Katu grisak', 1], ['Lo dauden katuak', 1], ['Argazki bera berriro', 0]], [['Black cats', 1], ['Grey cats', 1], ['Sleeping cats', 1], ['The same photo again', 0]]))] },
    { tipo: 'bx_elegir', ejercicios: [elegir(t('Una IA te da un dato para un trabajo. ¿Qué haces?', 'Una IA et dona una dada per a un treball. Què fas?', 'AA batek lan baterako datu bat eman dizu. Zer egingo duzu?', 'An AI gives you a fact for a project. What do you do?'), t(['Lo compruebo en otra fuente', 'Lo copio, nunca falla', 'Se lo pregunto otra vez y ya está'], ['El comprovo en una altra font', 'El copio, no falla mai', 'L’hi torno a preguntar i prou'], ['Beste iturri batean egiaztatu', 'Kopiatu, ez du inoiz huts egiten', 'Berriro galdetu eta kito'], ['I check it in another source', 'I copy it, it is never wrong', 'I just ask it again']))] }
  ] }));
  demo('B46', 'bx_colocar', ['Enseña a la máquina', 'Ensenya la màquina', 'Irakatsi makinari', 'Teach the machine'], (t) => ({ bloques: [
    { tipo: 'bx_colocar', ejercicios: [colocar(t('Enseña a la máquina: ¿animal o fruta?', 'Ensenya la màquina: animal o fruita?', 'Irakatsi makinari: animalia ala fruta?', 'Teach the machine: animal or fruit?'), t(['Animal', 'Fruta'], ['Animal', 'Fruita'], ['Animalia', 'Fruta'], ['Animal', 'Fruit']),
      [['PERRO', t('Perro', 'Gos', 'Txakurra', 'Dog'), 0], ['PERA', t('Pera', 'Pera', 'Udarea', 'Pear'), 1], ['RANA', t('Rana', 'Granota', 'Igela', 'Frog'), 0], ['FRESA', t('Fresa', 'Maduixa', 'Marrubia', 'Strawberry'), 1]].map(([d, n, j]) => [`img:${d}|${n}`, j]))] },
    { tipo: 'bx_elegir', ejercicios: [
      elegir(t('La máquina ya ha aprendido. ¿Qué dirá de la vaca?', 'La màquina ja n’ha après. Què dirà de la vaca?', 'Makinak ikasi du. Zer esango du behiari buruz?', 'The machine has learnt. What will it say about the cow?'), t(['Animal', 'Fruta'], ['Animal', 'Fruita'], ['Animalia', 'Fruta'], ['Animal', 'Fruit']), '', { grande: imgs('VACA') }),
      elegir(t('Dice que la pelota es una fruta, porque es redonda. ¿Acierta?', 'Diu que la pilota és una fruita, perquè és rodona. L’encerta?', 'Pilota fruta dela dio, biribila delako. Asmatu du?', 'It says the ball is a fruit because it is round. Is it right?'), t(['No, se equivoca', 'Sí, acierta'], ['No, s’equivoca', 'Sí, l’encerta'], ['Ez, oker dago', 'Bai, asmatu du'], ['No, it is wrong', 'Yes, it is right']), t('Las máquinas también se equivocan.', 'Les màquines també s’equivoquen.', 'Makinak ere oker daitezke.', 'Machines make mistakes too.'), { grande: imgs('PELOTA') })
    ] }
  ] }));
  demo('B47', 'bx_colocar', ['Paso a paso', 'Pas a pas', 'Urratsez urrats', 'Step by step'], (t) => ({ bloques: [
    { tipo: 'bx_colocar', ejercicios: [colocar(t('Lávate las manos. ¿Qué va primero?', 'Renta’t les mans. Què va primer?', 'Garbitu eskuak. Zer doa lehenengo?', 'Wash your hands. What comes first?'), ['1', '2', '3', '4'],
      [[t('Mojar las manos', 'Mullar les mans', 'Eskuak busti', 'Wet your hands'), 0], [t('Poner jabón', 'Posar sabó', 'Xaboia jarri', 'Add soap'), 1], [t('Aclarar con agua', 'Esbandir amb aigua', 'Urarekin garbitu', 'Rinse with water'), 2], [t('Secar', 'Eixugar', 'Lehortu', 'Dry'), 3]])] },
    { tipo: 'bx_elegir', ejercicios: [
      elegir(t('Para plantar falta un paso. ¿Cuál?', 'Per plantar falta un pas. Quin?', 'Landatzeko urrats bat falta da. Zein?', 'A step is missing to plant a seed. Which one?'), t(['Poner la semilla', 'Cortar la flor', 'Comer la tierra'], ['Posar la llavor', 'Tallar la flor', 'Menjar-se la terra'], ['Hazia jarri', 'Lorea moztu', 'Lurra jan'], ['Put in the seed', 'Cut the flower', 'Eat the soil']), '', { lineas: t(['1. Hacer un agujero', '2. ???', '3. Tapar y regar'], ['1. Fer un forat', '2. ???', '3. Tapar i regar'], ['1. Zuloa egin', '2. ???', '3. Estali eta ureztatu'], ['1. Dig a hole', '2. ???', '3. Cover and water']) }),
      elegir(t('¿Qué orden entiende mejor un robot?', 'Quina ordre entén millor un robot?', 'Zein agindu ulertzen du hobeto robot batek?', 'Which order does a robot understand best?'), t(['Avanza 3 pasos', 'Ve un poco hacia allí', 'Camina bien'], ['Avança 3 passos', 'Vés una mica cap allà', 'Camina bé'], ['Egin 3 urrats aurrera', 'Joan pixka bat hara', 'Ibili ondo'], ['Move 3 steps forward', 'Go a bit over there', 'Walk nicely']))
    ] }
  ] }));
})(typeof window !== 'undefined' ? window : globalThis);
