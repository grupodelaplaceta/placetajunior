/* Placeta Junior Code · El camino: mundos y niveles (1.º a 6.º de Primaria).
 * Cada mundo enseña UNA idea. Los textos van siempre en [castellano, català, euskara, english] y en frases cortas.
 * Niveles de tablero: Candela se mueve con flechas. Niveles de página: se programan webs con los retos WEB-001 a WEB-007
 * (sus requisitos están en retos-base.js y los comprueba el mismo motor que el resto de Code).
 * «sol» es una solución: la usan el botón Ayuda y las pruebas. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PJCamino = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var G = function (es, ca, eu, en) { return [es, ca, eu, en]; };

  var MUNDOS = [
    { id: 'pasos', color: '#1F6FE0', edad: 6, nombre: G('Paso a paso', 'Pas a pas', 'Urratsez urrats', 'Step by step'),
      idea: G('Candela hace tus órdenes de una en una.', 'La Candela fa les teves ordres d’una en una.', 'Candelak zure aginduak banan-banan egiten ditu.', 'Candela follows your orders one by one.'),
      aprende: G('Has puesto las órdenes en su orden.', 'Has posat les ordres en ordre.', 'Aginduak ordenan jarri dituzu.', 'You put the orders in the right order.'),
      demo: { cols: 4, filas: 2, ini: [0, 0], meta: [2, 1], carriles: [{ tipo: 'pasos' }], sol: [['R', 'R', 'D']] } },
    { id: 'fallo', color: '#C2410C', edad: 6, nombre: G('Busca el fallo', 'Busca l’error', 'Bilatu akatsa', 'Find the mistake'),
      idea: G('El programa ya está hecho, pero tiene un fallo. Pruébalo y arréglalo.', 'El programa ja està fet, però té un error. Prova’l i arregla’l.', 'Programa eginda dago, baina akats bat du. Probatu eta konpondu.', 'The program is ready, but it has a mistake. Try it and fix it.'),
      aprende: G('Has encontrado el fallo y lo has arreglado.', 'Has trobat l’error i l’has arreglat.', 'Akatsa aurkitu eta konpondu duzu.', 'You found the mistake and fixed it.'),
      demo: { cols: 4, filas: 2, ini: [0, 0], meta: [2, 0], carriles: [{ tipo: 'pasos' }], sol: [['R', 'R']], antes: [['R', 'D']] } },
    { id: 'pagina', color: '#0B7A52', edad: 7, nombre: G('Mi primera página', 'La meva primera pàgina', 'Nire lehen orria', 'My first page'),
      idea: G('Toca un bloque y aparece en tu página.', 'Toca un bloc i apareix a la teva pàgina.', 'Ukitu bloke bat eta zure orrian agertuko da.', 'Tap a block and it appears on your page.'),
      aprende: G('Has creado una página web.', 'Has creat una pàgina web.', 'Web-orri bat sortu duzu.', 'You made a web page.'),
      demoWeb: ['titulo', 'imagen'] },
    { id: 'repite', color: '#6D28D9', edad: 7, nombre: G('Repetir', 'Repetir', 'Errepikatu', 'Repeat'),
      idea: G('En vez de poner la misma flecha muchas veces, dile cuántas veces se repite.', 'En lloc de posar la mateixa fletxa moltes vegades, digues quantes vegades es repeteix.', 'Gezi bera askotan jarri beharrean, esan zenbat aldiz errepikatzen den.', 'Instead of adding the same arrow many times, say how many times it repeats.'),
      aprende: G('Has usado una repetición. Se llama bucle.', 'Has fet servir una repetició. Es diu bucle.', 'Errepikapen bat erabili duzu. Begizta deitzen da.', 'You used a repeat. It is called a loop.'),
      demo: { cols: 5, filas: 2, ini: [0, 0], meta: [4, 0], carriles: [{ tipo: 'repite' }], sol: [['R']], n: [4] } },
    { id: 'boton', color: '#B4236B', edad: 8, nombre: G('Botones con vida', 'Botons amb vida', 'Botoi biziak', 'Buttons that do things'),
      idea: G('Un botón espera. Cuando alguien lo toca, pasa algo.', 'Un botó espera. Quan algú el toca, passa una cosa.', 'Botoi batek itxaron egiten du. Norbaitek ukitzen duenean, zerbait gertatzen da.', 'A button waits. When someone taps it, something happens.'),
      aprende: G('Has hecho un botón que responde. Se llama evento.', 'Has fet un botó que respon. Es diu esdeveniment.', 'Erantzuten duen botoi bat egin duzu. Gertaera deitzen da.', 'You made a button that responds. It is called an event.'),
      demoWeb: ['boton', 'mostrar_mensaje'] },
    { id: 'si', color: '#8A5A00', edad: 8, nombre: G('¿Y si hay una roca?', 'I si hi ha una roca?', 'Eta harkaitz bat badago?', 'What if there is a rock?'),
      idea: G('Candela mira delante y decide. Si hay una roca, hace una cosa. Si no hay, hace otra.', 'La Candela mira endavant i decideix. Si hi ha una roca, fa una cosa. Si no n’hi ha, en fa una altra.', 'Candelak aurrera begiratu eta erabaki egiten du. Harkaitza badago, gauza bat egiten du. Ez badago, beste bat.', 'Candela looks ahead and decides. If there is a rock, she does one thing. If not, she does another.'),
      aprende: G('Tu programa sabe decidir. Se llama condición.', 'El teu programa sap decidir. Es diu condició.', 'Zure programak badaki erabakitzen. Baldintza deitzen da.', 'Your program can decide. It is called a condition.'),
      demo: { cols: 5, filas: 1, ini: [0, 0], meta: [4, 0], rocas: [[2, 0]], carriles: [{ tipo: 'si' }, { tipo: 'no' }], sol: [['J'], ['R']] } },
    { id: 'cuento', color: '#0E7490', edad: 9, nombre: G('Mi cuento', 'El meu conte', 'Nire ipuina', 'My story'),
      idea: G('Junta todo: una página con un botón que cambia el cuento.', 'Ajunta-ho tot: una pàgina amb un botó que canvia el conte.', 'Elkartu dena: ipuina aldatzen duen botoi bat duen orria.', 'Put it all together: a page with a button that changes the story.'),
      aprende: G('Has contado un cuento con código.', 'Has explicat un conte amb codi.', 'Ipuin bat kontatu duzu kodearekin.', 'You told a story with code.'),
      demoWeb: ['parrafo', 'boton', 'cambiar_texto'] }
  ];

  var estrella = G('Lleva a Candela a la estrella.', 'Porta la Candela a l’estrella.', 'Eraman Candela izarrera.', 'Take Candela to the star.');
  var arregla = G('Pulsa «¡Probar!». Mira dónde falla y arréglalo.', 'Prem «Prova-ho!». Mira on falla i arregla-ho.', 'Sakatu «Probatu!». Begiratu non dagoen akatsa eta konpondu.', 'Press “Try it!”. See where it goes wrong and fix it.');
  var pasos = [{ tipo: 'pasos' }];
  var toca = { probar: true, t: G('¡Ahora toca tu botón en la página!', 'Ara toca el teu botó a la pàgina!', 'Orain ukitu zure botoia orrian!', 'Now tap your button on the page!') };
  var titulo = function (r) { return { r: r, b: 'titulo', t: G('Pon un título.', 'Posa un títol.', 'Jarri izenburu bat.', 'Add a title.') }; };
  var dibujo = function (r) { return { r: r, b: 'imagen', t: G('Pon un dibujo.', 'Posa un dibuix.', 'Jarri marrazki bat.', 'Add a picture.') }; };
  var color = function (r) { return { r: r, b: 'fondo', t: G('Elige un color.', 'Tria un color.', 'Aukeratu kolore bat.', 'Choose a colour.') }; };

  var NIVELES = [
    /* 1 · Paso a paso */
    { id: 'paso-1', mundo: 'pasos', nombre: G('Dos pasos', 'Dos passos', 'Bi urrats', 'Two steps'), pide: G('Toca la flecha hasta llegar a la estrella.', 'Toca la fletxa fins arribar a l’estrella.', 'Ukitu gezia izarrera iritsi arte.', 'Tap the arrow until you reach the star.'),
      guiado: true, tema: 'parque', cols: 4, filas: 3, ini: [0, 1], meta: [2, 1], bloques: ['R'], carriles: pasos, sol: [['R', 'R']] },
    { id: 'paso-2', mundo: 'pasos', nombre: G('Una esquina', 'Una cantonada', 'Izkina bat', 'A corner'), pide: estrella,
      tema: 'parque', cols: 4, filas: 3, ini: [0, 0], meta: [2, 1], bloques: ['R', 'D'], carriles: pasos, sol: [['R', 'R', 'D']] },
    { id: 'paso-3', mundo: 'pasos', nombre: G('Hacia arriba', 'Cap amunt', 'Gorantz', 'Going up'), pide: estrella,
      tema: 'playa', cols: 4, filas: 4, ini: [0, 3], meta: [2, 1], bloques: ['U', 'D', 'R'], carriles: pasos, sol: [['R', 'R', 'U', 'U']] },
    { id: 'paso-4', mundo: 'pasos', nombre: G('Rodea la roca', 'Envolta la roca', 'Inguratu harkaitza', 'Around the rock'), pide: G('Hay una roca en medio. Ve por otro lado.', 'Hi ha una roca al mig. Vés per un altre costat.', 'Harkaitz bat dago erdian. Joan beste alde batetik.', 'There is a rock in the way. Go around it.'),
      tema: 'bosque', cols: 4, filas: 3, ini: [0, 1], meta: [2, 1], rocas: [[1, 1]], bloques: ['L', 'U', 'D', 'R'], carriles: pasos, sol: [['U', 'R', 'R', 'D']] },
    { id: 'paso-5', mundo: 'pasos', nombre: G('Las dos monedas', 'Les dues monedes', 'Bi txanponak', 'Two coins'), pide: G('Coge las dos monedas y ve a la estrella.', 'Agafa les dues monedes i vés a l’estrella.', 'Hartu bi txanponak eta joan izarrera.', 'Get both coins and go to the star.'),
      tema: 'nieve', cols: 5, filas: 4, ini: [0, 3], meta: [3, 1], rocas: [[2, 2], [3, 3]], monedas: [[1, 3], [1, 1]], bloques: ['L', 'U', 'D', 'R'], carriles: pasos, sol: [['R', 'U', 'U', 'R', 'R']] },

    /* 2 · Busca el fallo */
    { id: 'fallo-1', mundo: 'fallo', nombre: G('Sobra un paso', 'Sobra un pas', 'Urrats bat soberan', 'One step too many'), pide: arregla,
      tema: 'parque', cols: 4, filas: 3, ini: [0, 1], meta: [2, 1], bloques: ['R'], carriles: pasos, previo: [['R', 'R', 'R']], sol: [['R', 'R']] },
    { id: 'fallo-2', mundo: 'fallo', nombre: G('La flecha equivocada', 'La fletxa equivocada', 'Gezi okerra', 'The wrong arrow'), pide: arregla,
      tema: 'playa', cols: 4, filas: 3, ini: [0, 2], meta: [2, 0], bloques: ['U', 'D', 'R'], carriles: pasos, previo: [['R', 'R', 'U', 'D']], sol: [['R', 'R', 'U', 'U']] },
    { id: 'fallo-3', mundo: 'fallo', nombre: G('Todo cambiado', 'Tot canviat', 'Dena nahastuta', 'All mixed up'), pide: arregla,
      tema: 'bosque', cols: 4, filas: 3, ini: [0, 0], meta: [2, 1], rocas: [[1, 0]], bloques: ['U', 'D', 'R'], carriles: pasos, previo: [['R', 'D', 'R']], sol: [['D', 'R', 'R']] },

    /* 3 · Mi primera página */
    { id: 'WEB-002', mundo: 'pagina', nombre: G('Título, dibujo y color', 'Títol, dibuix i color', 'Izenburua, marrazkia eta kolorea', 'Title, picture and colour'), guiado: true,
      bloques: ['titulo', 'imagen', 'fondo'], tareas: [titulo('r2'), dibujo('r3'), color('r4')] },
    { id: 'WEB-001', mundo: 'pagina', nombre: G('Mi animal favorito', 'El meu animal preferit', 'Nire animalia gogokoena', 'My favourite animal'), guiado: true,
      bloques: ['titulo', 'imagen', 'parrafo', 'boton', 'fondo'],
      tareas: [{ r: 'r2', b: 'titulo', t: G('Pon el nombre de tu animal.', 'Posa el nom del teu animal.', 'Jarri zure animaliaren izena.', 'Write your animal’s name.') },
        { r: 'r4', b: 'imagen', t: G('Pon su dibujo.', 'Posa el seu dibuix.', 'Jarri bere marrazkia.', 'Add its picture.') },
        { r: 'r3', b: 'parrafo', t: G('Cuenta algo de tu animal.', 'Explica alguna cosa del teu animal.', 'Kontatu zerbait zure animaliaz.', 'Say something about your animal.') },
        { r: 'r5', b: 'boton', t: G('Pon un botón.', 'Posa un botó.', 'Jarri botoi bat.', 'Add a button.') }, color('r6')],
      frases: { titulo: [G('Mi gato', 'El meu gat', 'Nire katua', 'My cat'), G('Mi perro', 'El meu gos', 'Nire txakurra', 'My dog'), G('Mi pez', 'El meu peix', 'Nire arraina', 'My fish')],
        parrafo: [G('Duerme mucho y es suave.', 'Dorm molt i és suau.', 'Asko lo egiten du eta leuna da.', 'It sleeps a lot and is soft.'), G('Corre muy deprisa.', 'Corre molt de pressa.', 'Oso azkar egiten du korrika.', 'It runs very fast.'), G('Le gusta mucho jugar.', 'Li agrada molt jugar.', 'Asko gustatzen zaio jolastea.', 'It loves to play.')] },
      dibujos: ['gato', 'perro', 'pez', 'pajaro', 'conejo', 'caballo', 'leon', 'tortuga', 'delfin', 'dinosaurio'] },
    { id: 'WEB-003', mundo: 'pagina', nombre: G('Una tarjeta', 'Una targeta', 'Txartel bat', 'A card'),
      bloques: ['titulo', 'imagen', 'parrafo', 'fondo'], max: { parrafo: 3 },
      tareas: [dibujo('r4'), { r: 'r1', b: 'parrafo', t: G('Escribe dos textos para alguien especial.', 'Escriu dos textos per a algú especial.', 'Idatzi bi testu norbait berezirentzat.', 'Write two texts for someone special.') }, color('r2')],
      frases: { titulo: [G('Para ti', 'Per a tu', 'Zuretzat', 'For you'), G('¡Felicidades!', 'Felicitats!', 'Zorionak!', 'Congratulations!'), G('¡Gracias!', 'Gràcies!', 'Eskerrik asko!', 'Thank you!')],
        parrafo: [G('Te quiero mucho.', 'T’estimo molt.', 'Asko maite zaitut.', 'I love you lots.'), G('Eres genial.', 'Ets genial.', 'Zoragarria zara.', 'You are great.'), G('¡Que tengas un buen día!', 'Que tinguis un bon dia!', 'Egun ona izan!', 'Have a nice day!')] },
      dibujos: ['corazon', 'flor', 'regalo', 'sol', 'estrella', 'fiesta', 'gato', 'perro'] },

    /* 4 · Repetir */
    { id: 'repite-1', mundo: 'repite', nombre: G('¿Cuántas veces?', 'Quantes vegades?', 'Zenbat aldiz?', 'How many times?'), pide: G('Toca el + hasta que Candela llegue a la estrella.', 'Toca el + fins que la Candela arribi a l’estrella.', 'Ukitu + Candela izarrera iritsi arte.', 'Tap + until Candela gets to the star.'),
      guiado: true, tema: 'playa', cols: 6, filas: 3, ini: [0, 1], meta: [5, 1], bloques: ['R'], carriles: [{ tipo: 'repite' }], previo: [['R']], sol: [['R']], n: [5] },
    { id: 'repite-2', mundo: 'repite', nombre: G('La escalera', 'L’escala', 'Eskailera', 'The stairs'), pide: G('Repite dos flechas para subir la escalera.', 'Repeteix dues fletxes per pujar l’escala.', 'Errepikatu bi gezi eskailera igotzeko.', 'Repeat two arrows to climb the stairs.'),
      tema: 'nieve', cols: 4, filas: 4, ini: [0, 3], meta: [3, 0], monedas: [[1, 2], [2, 1]], bloques: ['U', 'R'], carriles: [{ tipo: 'repite' }], sol: [['R', 'U']], n: [3] },
    { id: 'repite-3', mundo: 'repite', nombre: G('Monedas en fila', 'Monedes en fila', 'Txanponak ilaran', 'Coins in a row'), pide: G('Primero repite. Después, sube.', 'Primer repeteix. Després, puja.', 'Lehenengo errepikatu. Gero, igo.', 'First repeat. Then go up.'),
      tema: 'parque', cols: 5, filas: 3, ini: [0, 2], meta: [4, 0], monedas: [[1, 2], [2, 2], [3, 2]], bloques: ['U', 'R'], carriles: [{ tipo: 'repite' }, { tipo: 'pasos' }], sol: [['R'], ['U', 'U']], n: [4, 1] },
    { id: 'repite-4', mundo: 'repite', nombre: G('Dos repeticiones', 'Dues repeticions', 'Bi errepikapen', 'Two repeats'), pide: G('Usa las dos repeticiones para llegar.', 'Fes servir les dues repeticions per arribar.', 'Erabili bi errepikapenak iristeko.', 'Use both repeats to get there.'),
      tema: 'espacio', cols: 5, filas: 4, ini: [0, 0], meta: [4, 3], rocas: [[1, 1], [2, 2], [3, 2]], bloques: ['D', 'R'], carriles: [{ tipo: 'repite' }, { tipo: 'repite' }], sol: [['R'], ['D']], n: [4, 3] },

    /* 5 · Botones con vida */
    { id: 'WEB-004', mundo: 'boton', nombre: G('Botón sorpresa', 'Botó sorpresa', 'Ustekabeko botoia', 'Surprise button'), guiado: true,
      bloques: ['titulo', 'imagen', 'fondo'], toque: ['mostrar_mensaje', 'sonido'], previo: [[{ b: 'titulo', k: 0 }, { b: 'boton', k: 0 }], []],
      tareas: [{ r: 'r3', b: 'mostrar_mensaje', t: G('Haz que el botón diga algo.', 'Fes que el botó digui alguna cosa.', 'Lortu botoiak zerbait esatea.', 'Make the button say something.') },
        { r: 'r4', b: 'sonido', t: G('Haz que el botón suene.', 'Fes que el botó soni.', 'Lortu botoiak soinua egitea.', 'Make the button play a sound.') }, toca],
      frases: { titulo: [G('Mi sorpresa', 'La meva sorpresa', 'Nire ustekabea', 'My surprise'), G('¿Te atreves?', 'T’hi atreveixes?', 'Ausartzen zara?', 'Do you dare?'), G('No lo toques', 'No el toquis', 'Ez ukitu', 'Do not touch')] } },
    { id: 'WEB-005', mundo: 'boton', nombre: G('Un dibujo que se mueve', 'Un dibuix que es mou', 'Mugitzen den marrazkia', 'A moving picture'),
      bloques: ['titulo', 'imagen', 'fondo'], toque: ['animar', 'sonido', 'mostrar_mensaje'], previo: [[{ b: 'boton', k: 0 }], []],
      tareas: [dibujo('r1'), { r: 'r2', b: 'animar', t: G('Haz que el botón mueva el dibujo.', 'Fes que el botó mogui el dibuix.', 'Lortu botoiak marrazkia mugitzea.', 'Make the button move the picture.') }, color('r3'), toca] },
    { id: 'WEB-006', mundo: 'boton', nombre: G('¡Magia! El dibujo cambia', 'Màgia! El dibuix canvia', 'Magia! Marrazkia aldatzen da', 'Magic! The picture changes'),
      bloques: ['titulo', 'imagen', 'fondo'], toque: ['cambiar_imagen', 'cambiar_fondo', 'sonido', 'mostrar_mensaje'], previo: [[{ b: 'boton', k: 1 }], []],
      tareas: [dibujo('r1'), { r: 'r2', b: 'cambiar_imagen', t: G('Haz que el botón cambie el dibujo por otro.', 'Fes que el botó canviï el dibuix per un altre.', 'Lortu botoiak marrazkia beste batekin aldatzea.', 'Make the button swap the picture for another.') }, toca] },

    /* 6 · ¿Y si hay una roca? */
    { id: 'si-1', mundo: 'si', nombre: G('Salta la roca', 'Salta la roca', 'Egin salto harkaitzari', 'Jump the rock'), pide: G('Si hay una roca, ¿qué hace Candela?', 'Si hi ha una roca, què fa la Candela?', 'Harkaitz bat badago, zer egiten du Candelak?', 'If there is a rock, what does Candela do?'),
      guiado: true, tema: 'bosque', cols: 6, filas: 3, ini: [0, 1], meta: [5, 1], rocas: [[2, 1]], bloques: ['R', 'J'], carriles: [{ tipo: 'si' }, { tipo: 'no', fijo: true }], previo: [[], ['R']], sol: [['J'], ['R']] },
    { id: 'si-2', mundo: 'si', nombre: G('Dos rocas', 'Dues roques', 'Bi harkaitz', 'Two rocks'), pide: G('Di qué hace si hay roca y qué hace si no hay.', 'Digues què fa si hi ha roca i què fa si no n’hi ha.', 'Esan zer egiten duen harkaitza badago eta zer ez badago.', 'Say what she does if there is a rock and if there is none.'),
      tema: 'nieve', cols: 7, filas: 3, ini: [0, 1], meta: [6, 1], rocas: [[1, 1], [4, 1]], bloques: ['R', 'J'], carriles: [{ tipo: 'si' }, { tipo: 'no' }], sol: [['J'], ['R']] },
    { id: 'si-3', mundo: 'si', nombre: G('Sin saltar', 'Sense saltar', 'Salto egin gabe', 'No jumping'), pide: G('Hoy no se puede saltar. Si hay roca, rodéala.', 'Avui no es pot saltar. Si hi ha roca, envolta-la.', 'Gaur ezin da salto egin. Harkaitza badago, inguratu.', 'No jumping today. If there is a rock, go around it.'),
      tema: 'espacio', cols: 6, filas: 4, ini: [0, 2], meta: [5, 2], rocas: [[2, 2]], bloques: ['U', 'D', 'R'], carriles: [{ tipo: 'si' }, { tipo: 'no' }], sol: [['U', 'R', 'R', 'D'], ['R']] },

    /* 7 · Mi cuento */
    { id: 'WEB-007', mundo: 'cuento', nombre: G('El cuento que cambia', 'El conte que canvia', 'Aldatzen den ipuina', 'The story that changes'),
      bloques: ['titulo', 'imagen', 'parrafo', 'fondo'], toque: ['cambiar_texto', 'cambiar_imagen', 'cambiar_fondo', 'sonido'], previo: [[{ b: 'boton', k: 2 }], []],
      tareas: [{ r: 'r1', b: 'imagen', t: G('Pon a tu personaje.', 'Posa el teu personatge.', 'Jarri zure pertsonaia.', 'Add your character.') }, { r: 'r2', b: 'parrafo', t: G('Escribe cómo empieza el cuento.', 'Escriu com comença el conte.', 'Idatzi nola hasten den ipuina.', 'Write how the story starts.') },
        { r: 'r3', b: 'cambiar_texto', t: G('Con el botón, cambia el texto por el final.', 'Amb el botó, canvia el text pel final.', 'Botoiarekin, aldatu testua amaierarekin.', 'With the button, change the text to the ending.') },
        { r: 'r4', b: 'cambiar_imagen', t: G('Con el botón, cambia también el dibujo.', 'Amb el botó, canvia també el dibuix.', 'Botoiarekin, aldatu marrazkia ere.', 'With the button, change the picture too.') }, toca],
      frases: { titulo: [G('Mi cuento', 'El meu conte', 'Nire ipuina', 'My story'), G('Un gran viaje', 'Un gran viatge', 'Bidaia handi bat', 'A great trip'), G('El secreto', 'El secret', 'Sekretua', 'The secret')],
        parrafo: [G('Había una vez un robot muy solo.', 'Hi havia una vegada un robot molt sol.', 'Bazen behin robot bakarti bat.', 'Once upon a time there was a lonely robot.'), G('Un gato quería ir a la luna.', 'Un gat volia anar a la lluna.', 'Katu batek ilargira joan nahi zuen.', 'A cat wanted to go to the moon.'), G('Un mago perdió su magia.', 'Un mag va perdre la màgia.', 'Mago batek bere magia galdu zuen.', 'A wizard lost his magic.')],
        cambiar_texto: [G('¡Y encontró un amigo! Fin.', 'I va trobar un amic! Fi.', 'Eta lagun bat aurkitu zuen! Amaiera.', 'And he found a friend! The end.'), G('¡Y llegó a la luna! Fin.', 'I va arribar a la lluna! Fi.', 'Eta ilargira iritsi zen! Amaiera.', 'And it got to the moon! The end.'), G('¡Y la magia volvió! Fin.', 'I la màgia va tornar! Fi.', 'Eta magia itzuli zen! Amaiera.', 'And the magic came back! The end.')] },
      dibujos: ['robot', 'gato', 'mago', 'alien', 'dragon', 'unicornio', 'monstruo', 'perro', 'luna', 'cohete', 'estrella', 'corazon', 'castillo', 'fiesta'] },
    { id: 'crear', mundo: 'cuento', libre: true, nombre: G('Crea lo que quieras', 'Crea el que vulguis', 'Sortu nahi duzuna', 'Create anything'),
      bloques: ['titulo', 'imagen', 'parrafo', 'boton', 'fondo'], toque: ['mostrar_mensaje', 'sonido', 'animar', 'cambiar_imagen', 'cambiar_texto', 'cambiar_fondo'], max: { parrafo: 3, imagen: 3 },
      tareas: [{ t: G('Haz la página que quieras. Se guarda sola.', 'Fes la pàgina que vulguis. Es desa sola.', 'Egin nahi duzun orria. Bakarrik gordetzen da.', 'Make any page you like. It saves by itself.') }] }
  ];
  NIVELES.forEach(function (n) { n.pagina = !n.cols; if (n.pagina) n.carriles = [{ tipo: 'pagina' }].concat(n.toque ? [{ tipo: 'toque' }] : []); });

  /* ── Motor del tablero ──
   * programa = [[bloques del carril 1], …]; veces = [repeticiones de cada carril].
   * Devuelve los pasos (para animarlos) y cómo ha acabado: ok | roca | fuera | corto | monedas | lazo | vacio */
  var DX = { R: 1, L: -1, U: 0, D: 0, J: 2 }, DY = { R: 0, L: 0, U: -1, D: 1, J: 0 };
  var MAX_PASOS = 60;
  function ejecutar(n, programa, veces) {
    var p = n.ini.slice(), pasos = [], cogidas = {}, fin = null;
    var roca = function (x, y) { return (n.rocas || []).some(function (r) { return r[0] === x && r[1] === y; }); };
    var enMeta = function () { return p[0] === n.meta[0] && p[1] === n.meta[1]; };
    function moneda() { (n.monedas || []).forEach(function (m, i) { if (m[0] === p[0] && m[1] === p[1]) cogidas[i] = true; }); }
    function hacer(b, c, i) {
      if (fin) return;
      if (pasos.length >= MAX_PASOS) { fin = 'lazo'; return; }
      var x = p[0] + DX[b], y = p[1] + DY[b], mal = x < 0 || y < 0 || x >= n.cols || y >= n.filas ? 'fuera' : roca(x, y) ? 'roca' : null;
      if (!mal) { p = [x, y]; moneda(); } else fin = mal;
      pasos.push({ b: b, carril: c, i: i, x: mal ? p[0] : x, y: mal ? p[1] : y, choque: mal, hacia: [x, y], monedas: Object.keys(cogidas).map(Number) });
    }
    function tira(c) { (programa[c] || []).forEach(function (b, i) { hacer(b, c, i); }); }
    if (!programa.some(function (l) { return l.length; })) return { pasos: [], fin: 'vacio', pos: p };
    if (n.carriles[0].tipo === 'si') {
      while (!enMeta() && !fin) { var k = roca(p[0] + 1, p[1]) ? 0 : 1; if (!(programa[k] || []).length) { fin = k ? 'falta_no' : 'falta_si'; break; } tira(k); }
    } else n.carriles.forEach(function (c, i) { var v = c.tipo === 'repite' ? (veces && veces[i]) || 1 : 1; while (v-- > 0 && !fin) tira(i); });
    if (!fin) fin = !enMeta() ? 'corto' : Object.keys(cogidas).length < (n.monedas || []).length ? 'monedas' : 'ok';
    return { pasos: pasos, fin: fin, pos: p };
  }
  /* Ayuda: el primer cambio que acerca el programa a la solución */
  function pista(n, programa, veces) {
    for (var c = 0; c < n.sol.length; c++) {
      var a = programa[c] || [], s = n.sol[c], i = 0;
      while (i < s.length && a[i] === s[i]) i++;
      if (i < a.length) return { carril: c, quitar: i };
      if (i < s.length) return { carril: c, poner: s[i], en: i };
      if (n.carriles[c].tipo === 'repite' && ((veces && veces[c]) || 1) !== n.n[c]) return { carril: c, veces: ((veces && veces[c]) || 1) < n.n[c] ? 1 : -1 };
    }
    return null;
  }

  /* ── Dibujos ── el tablero y los pictogramas de los bloques (los usan el juego y las portadas) */
  function tablero(n, CD, color) {
    var T = CD.tema({ tema: n.tema || 'parque' }), s = '', r, c;
    for (r = 0; r < n.filas; r++) for (c = 0; c < n.cols; c++) s += '<rect x="' + (c * 100 + 3) + '" y="' + (r * 100 + 3) + '" width="94" height="94" rx="18" fill="' + ((r + c) % 2 ? T.b : T.a) + '"/>';
    (n.rocas || []).forEach(function (o) { s += '<image href="/img/dibujos/piedra.svg" x="' + (o[0] * 100 + 8) + '" y="' + (o[1] * 100 + 4) + '" width="84" height="84"/>'; });
    (n.monedas || []).forEach(function (o, i) { s += '<g data-moneda="' + i + '" transform="translate(' + (o[0] * 100 + 50) + ' ' + (o[1] * 100 + 50) + ')"><circle r="23" fill="#FFC400" stroke="#B97A00" stroke-width="5"/><circle r="12" fill="none" stroke="#B97A00" stroke-width="4"/></g>'; });
    s += '<path transform="translate(' + (n.meta[0] * 100 + 50) + ' ' + (n.meta[1] * 100 + 52) + ')" d="M0-34L10-12L34-9L16 8L21 32L0 20L-21 32L-16 8L-34-9L-10-12Z" fill="#FFC400" stroke="#C27A00" stroke-width="5" stroke-linejoin="round"/>';
    s += '<g data-candela>' + CD.personaje(100, color, 0) + '</g>';
    return '<svg viewBox="-6 -6 ' + (n.cols * 100 + 12) + ' ' + (n.filas * 100 + 12) + '" role="img" aria-label="Candela"><rect x="-6" y="-6" width="' + (n.cols * 100 + 12) + '" height="' + (n.filas * 100 + 12) + '" rx="26" fill="' + T.fondo + '"/>' + s + '</svg>';
  }

  var DIB = function (n, x, y, w) { return '<image href="/img/dibujos/' + n + '.svg" x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '"/>'; };
  var RAYA = function (x, y, w, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="5" rx="2.5" fill="' + (c || '#8F87B5') + '"/>'; };
  var PASA = '<path d="M35 24h9M40.5 19.5L45 24l-4.5 4.5" fill="none" stroke="#FF8A00" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
  var DEDO = function (x, y, w) { return DIB('dedo', x, y, w); };
  var PIC = {
    titulo: '<text x="40" y="39" text-anchor="middle" font-family="Fredoka One, Fredoka, sans-serif" font-size="40" fill="#1F6FE0">Aa</text>',
    parrafo: RAYA(14, 9, 52) + RAYA(14, 18, 52) + RAYA(14, 27, 52) + RAYA(14, 36, 30),
    imagen: '<rect x="18" y="4" width="44" height="40" rx="6" fill="#DDF7EC" stroke="#0B7A52" stroke-width="3"/>' + DIB('gato', 24, 7, 33),
    fondo: '<circle cx="28" cy="18" r="12" fill="#F0485F"/><circle cx="50" cy="16" r="12" fill="#FFC93C"/><circle cx="34" cy="34" r="12" fill="#4AA8EA"/><circle cx="55" cy="33" r="12" fill="#5CC26A"/>',
    boton: '<rect x="10" y="8" width="60" height="24" rx="12" fill="#6D28D9"/><rect x="22" y="17.5" width="30" height="5" rx="2.5" fill="#fff"/>' + DEDO(42, 19, 29),
    mostrar_mensaje: '<path d="M16 6h48a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7H38L26 44V34H16a7 7 0 0 1-7-7V13a7 7 0 0 1 7-7z" fill="#EDE7FF" stroke="#6D28D9" stroke-width="3" stroke-linejoin="round"/><path d="M40 12v10M40 28v.1" stroke="#6D28D9" stroke-width="5" stroke-linecap="round"/>',
    sonido: DIB('campana', 21, 5, 38) + '<path d="M14 14q-6 10 0 20M66 14q6 10 0 20" fill="none" stroke="#E5A81D" stroke-width="4" stroke-linecap="round"/>',
    animar: DIB('gato', 22, 3, 35) + '<path d="M15 34V14M10 19l5-5 5 5M65 14v20M60 29l5 5 5-5" fill="none" stroke="#1F6FE0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    cambiar_imagen: DIB('gato', 2, 8, 32) + PASA + DIB('perro', 46, 8, 32),
    cambiar_texto: RAYA(4, 13, 26) + RAYA(4, 22, 26) + RAYA(4, 31, 16) + PASA + RAYA(50, 13, 26, '#0E7490') + RAYA(50, 22, 26, '#0E7490') + RAYA(50, 31, 16, '#0E7490'),
    cambiar_fondo: '<rect x="5" y="11" width="26" height="26" rx="7" fill="#4AA8EA"/>' + PASA + '<rect x="50" y="11" width="26" height="26" rx="7" fill="#FFC93C"/>',
    J: DIB('piedra', 27, 20, 27) + '<path d="M12 36C16 2 62 2 67 31" fill="none" stroke="#B4236B" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/><path d="M58 25l9 9 7-11" fill="none" stroke="#B4236B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  var GIRO = { R: 0, D: 90, L: 180, U: 270 };
  function picto(b) {
    if (GIRO[b] != null) return '<svg viewBox="0 0 24 24" class="cm-flecha" aria-hidden="true"><path transform="rotate(' + GIRO[b] + ' 12 12)" d="M3.5 12h15M12 4.5L19.5 12 12 19.5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return '<svg viewBox="0 0 80 48" class="cm-picto" aria-hidden="true">' + PIC[b] + '</svg>';
  }

  function url(n) { return /^WEB-/.test(n.id) ? '/code/retos/' + n.id : '/code/camino/' + n.id; }
  function get(id) { var k = String(id || '').toLowerCase(); return NIVELES.filter(function (n) { return n.id.toLowerCase() === k; })[0] || null; }
  function portada(n) { return '/img/code/' + n.id.toLowerCase() + '.webp?v=1'; }
  function deMundo(m) { return NIVELES.filter(function (n) { return n.mundo === m; }); }
  return { MUNDOS: MUNDOS, NIVELES: NIVELES, get: get, url: url, portada: portada, deMundo: deMundo, ejecutar: ejecutar, pista: pista, tablero: tablero, picto: picto,
    mundo: function (id) { return MUNDOS.filter(function (m) { return m.id === id; })[0]; } };
});
