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
})(typeof window !== 'undefined' ? window : globalThis);
