/* Placeta Junior Code · Retos oficiales (siempre disponibles, sin cuentas ni servidor).
 * Los retos de cada centro se guardan en la base de datos (pj_activities); estos viven aquí
 * para que /code funcione aunque el servidor no responda. Mismo formato que los de los centros. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PJRetosBase = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var BASE = [
    {
      codigo: 'WEB-001', etapa: 'kids', modalidad: 'proyecto', dificultad: 'basica', origen: 'oficial',
      nombre: 'Crea tu primera página web',
      objetivo: 'Construye una página sobre tu animal favorito.',
      instrucciones: 'Empieza con «Al abrir la página» y cuelga de él los demás bloques. Los bloques sueltos no cuentan.',
      bloques_permitidos: ['titulo', 'parrafo', 'imagen', 'boton', 'fondo'],
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'inicio', etiqueta: 'Utilizar un bloque de inicio', pista: 'Arrastra «Al abrir la página» al programa.' },
        { id: 'r2', tipo: 'bloque', bloque: 'titulo', params: { texto: 'noVacio' }, etiqueta: 'Añadir un título', pista: 'Escribe el nombre de tu animal.' },
        { id: 'r3', tipo: 'bloque', bloque: 'parrafo', params: { texto: { minLongitud: 10 } }, etiqueta: 'Añadir al menos un párrafo', pista: 'Cuenta algo de tu animal (mínimo 10 letras).' },
        { id: 'r4', tipo: 'bloque', bloque: 'imagen', etiqueta: 'Insertar una imagen', pista: 'Elige un dibujo de la biblioteca.' },
        { id: 'r5', tipo: 'bloque', bloque: 'boton', params: { texto: 'noVacio' }, etiqueta: 'Crear un botón', pista: 'Ponle un texto al botón.' },
        { id: 'r6', tipo: 'bloque', bloque: 'fondo', params: { color: { distintoDe: '#FFFFFF' } }, etiqueta: 'Cambiar el color de fondo', pista: 'Elige un color que no sea blanco.' }
      ]
    },
    {
      codigo: 'WEB-002', etapa: 'kids', modalidad: 'guiado', dificultad: 'basica', origen: 'oficial',
      nombre: 'Mi página paso a paso',
      objetivo: 'Sigue las instrucciones y tendrás una página con título, dibujo y mensaje.',
      instrucciones: 'Cada paso se abre cuando terminas el anterior.',
      pasos: [
        { titulo: 'Paso 1 · Empieza', instruccion: 'Arrastra «Al abrir la página» a tu programa.', requisitos: ['r1'] },
        { titulo: 'Paso 2 · Pon un título', instruccion: 'Cuelga un «Título» y escribe algo dentro.', requisitos: ['r2'] },
        { titulo: 'Paso 3 · Un dibujo', instruccion: 'Cuelga una «Imagen» y elige tu dibujo favorito.', requisitos: ['r3'] },
        { titulo: 'Paso 4 · Color', instruccion: 'Cambia el color de fondo.', requisitos: ['r4'] }
      ],
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'inicio', etiqueta: 'Empezar con «Al abrir la página»' },
        { id: 'r2', tipo: 'bloque', bloque: 'titulo', params: { texto: 'noVacio' }, etiqueta: 'Poner un título' },
        { id: 'r3', tipo: 'bloque', bloque: 'imagen', etiqueta: 'Poner una imagen' },
        { id: 'r4', tipo: 'bloque', bloque: 'fondo', params: { color: { distintoDe: '#FFFFFF' } }, etiqueta: 'Cambiar el color de fondo' }
      ]
    },
    {
      codigo: 'WEB-003', etapa: 'kids', modalidad: 'libre', dificultad: 'basica', origen: 'oficial',
      nombre: 'Tarjeta para alguien especial',
      objetivo: 'Diseña una tarjeta como quieras. Solo tiene que cumplir los objetivos.',
      instrucciones: 'Tú decides cómo. Mira los objetivos para saber cuándo has terminado.',
      requisitos: [
        { id: 'r1', tipo: 'resultado', resultado: 'min_nodos', tipo_nodo: 'parrafo', etiqueta: 'Escribe al menos 2 textos', min: 2 },
        { id: 'r2', tipo: 'resultado', resultado: 'fondo_cambiado', etiqueta: 'Elige un color de fondo' },
        { id: 'r3', tipo: 'resultado', resultado: 'contraste_legible', etiqueta: 'Que el texto se lea bien' },
        { id: 'r4', tipo: 'bloque', bloque: 'imagen', etiqueta: 'Añade un dibujo' }
      ]
    },
    {
      codigo: 'WEB-004', etapa: 'kids', modalidad: 'proyecto', dificultad: 'basica', origen: 'oficial',
      nombre: 'Botón sorpresa',
      objetivo: 'Haz un botón que, al pulsarlo, enseñe un mensaje y haga un sonido.',
      instrucciones: 'Dentro del botón pon «Al pulsar» y, dentro de ese, las cosas que quieres que pasen.',
      bloques_permitidos: ['titulo', 'imagen', 'boton', 'fondo', 'mostrar_mensaje', 'sonido', 'cambiar_fondo'],
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'titulo', params: { texto: 'noVacio' }, etiqueta: 'Pon un título' },
        { id: 'r2', tipo: 'bloque', bloque: 'boton', etiqueta: 'Crea un botón' },
        { id: 'r3', tipo: 'resultado', resultado: 'efecto', efecto: 'mensaje', etiqueta: 'Al pulsar aparece un mensaje' },
        { id: 'r4', tipo: 'resultado', resultado: 'efecto', efecto: 'sonido', etiqueta: 'Al pulsar suena algo' }
      ]
    },
    {
      codigo: 'WEB-005', etapa: 'kids', modalidad: 'libre', dificultad: 'media', origen: 'oficial',
      nombre: 'Mi animal en movimiento',
      objetivo: 'Pon un animal que se mueva y un botón que lo haga botar.',
      instrucciones: 'Ponle un nombre a la imagen (en «Más opciones») para poder animarla desde un botón.',
      bloques_permitidos: ['titulo', 'imagen', 'boton', 'fondo', 'animar', 'mostrar_ocultar'],
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'imagen', params: { animacion: { distintoDe: 'ninguna' } }, etiqueta: 'Una imagen con animación', pista: 'Elige una animación en «Más opciones».' },
        { id: 'r2', tipo: 'resultado', resultado: 'efecto', efecto: 'animar', etiqueta: 'Un botón anima algo al pulsarlo' },
        { id: 'r3', tipo: 'resultado', resultado: 'fondo_cambiado', etiqueta: 'Elige un color de fondo' }
      ]
    },
    {
      codigo: 'WEB-006', etapa: 'kids', modalidad: 'proyecto', dificultad: 'media', origen: 'oficial',
      nombre: 'Botones con iconos',
      objetivo: 'Pon un icono grande y un botón con icono que cambie un dibujo.',
      instrucciones: 'Ponle nombre al dibujo («Más opciones») y usa «Cambiar dibujo de…» dentro de «Al pulsar».',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'icono', etiqueta: 'Pon un icono de la biblioteca' },
        { id: 'r2', tipo: 'bloque', bloque: 'boton', params: { icono: { distintoDe: '' } }, etiqueta: 'Un botón con icono', pista: 'Elige un icono en el bloque «Botón».' },
        { id: 'r3', tipo: 'bloque', bloque: 'cambiar_imagen', etiqueta: 'Usa «Cambiar dibujo de…»' },
        { id: 'r4', tipo: 'resultado', resultado: 'efecto', efecto: 'imagen', etiqueta: 'Al pulsar cambia el dibujo' }
      ]
    },
    {
      codigo: 'WEB-007', etapa: 'kids', modalidad: 'proyecto', dificultad: 'media', origen: 'oficial',
      nombre: 'Cuento que cambia',
      objetivo: 'Haz un cuento corto: al pulsar, cambia el texto, cambia el dibujo y aparece un final escondido.',
      instrucciones: 'Pon nombre a los elementos para poder cambiarlos. Usa «Mostrar u ocultar…» para el final.',
      min_bloques: 8,
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'cambiar_texto', etiqueta: 'Cambia un texto' },
        { id: 'r2', tipo: 'bloque', bloque: 'cambiar_imagen', etiqueta: 'Cambia un dibujo' },
        { id: 'r3', tipo: 'bloque', bloque: 'mostrar_ocultar', etiqueta: 'Muestra u oculta algo' },
        { id: 'r4', tipo: 'resultado', resultado: 'efecto', efecto: 'texto', etiqueta: 'Al pulsar cambia el cuento' }
      ]
    },
    {
      codigo: 'WEB-101', etapa: 'pro', modalidad: 'obligatorio', dificultad: 'media', origen: 'oficial',
      nombre: 'Un botón que responde',
      objetivo: 'Haz que al pulsar un botón aparezca un mensaje.',
      instrucciones: 'Solo puedes usar los bloques de la paleta de este reto.',
      bloques_permitidos: ['titulo', 'boton'],
      bloques_obligatorios: ['boton', 'al_pulsar', 'mostrar_mensaje'],
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'titulo', params: { texto: 'noVacio' }, etiqueta: 'Un título en la página' },
        { id: 'r2', tipo: 'resultado', resultado: 'boton_responde', etiqueta: 'El botón hace algo al pulsarlo' }
      ]
    },
    {
      codigo: 'WEB-102', etapa: 'pro', modalidad: 'proyecto', dificultad: 'media', origen: 'oficial',
      nombre: 'Mi ficha de personaje',
      objetivo: 'Construye una ficha con imagen, lista de habilidades y botón de saludo.',
      instrucciones: 'Proyecto completo: cumple todas las condiciones.',
      min_bloques: 8,
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'caja', etiqueta: 'Agrupa la ficha en una Caja' },
        { id: 'r2', tipo: 'bloque', bloque: 'lista', params: { items: { minLongitud: 8 } }, etiqueta: 'Una lista de habilidades' },
        { id: 'r3', tipo: 'bloque', bloque: 'repetir', etiqueta: 'Usa «Repetir» al menos una vez' },
        { id: 'r4', tipo: 'resultado', resultado: 'min_nodos', tipo_nodo: 'imagen', etiqueta: 'Aparecen al menos 3 imágenes', min: 3 },
        { id: 'r5', tipo: 'resultado', resultado: 'boton_responde', etiqueta: 'El botón saluda al pulsarlo' },
        { id: 'r6', tipo: 'resultado', resultado: 'contraste_legible', etiqueta: 'Los textos se leen bien' }
      ]
    },
    {
      codigo: 'WEB-103', etapa: 'pro', modalidad: 'evaluacion', dificultad: 'media', origen: 'oficial', umbral: 100,
      nombre: 'Evaluación: portada ordenada',
      objetivo: 'Crea una portada con este orden: título, imagen, párrafo y botón.',
      instrucciones: 'En una evaluación solo ves el resultado al entregar.',
      requisitos: [
        { id: 'r1', tipo: 'orden', orden: ['titulo', 'imagen', 'parrafo', 'boton'], etiqueta: 'Orden: título → imagen → párrafo → botón' },
        { id: 'r2', tipo: 'resultado', resultado: 'fondo_cambiado', etiqueta: 'Fondo de color' },
        { id: 'r3', tipo: 'resultado', resultado: 'contraste_legible', etiqueta: 'Texto legible' }
      ]
    },
    {
      codigo: 'WEB-104', etapa: 'pro', modalidad: 'proyecto', dificultad: 'media', origen: 'oficial',
      nombre: 'Contador de clics',
      objetivo: 'Cuenta las veces que se pulsa un botón y celebra al llegar a 5.',
      instrucciones: 'Necesitas una variable, un botón que sume y un «Si…» que avise cuando sea mayor que 4.',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'variable', etiqueta: 'Crea una variable' },
        { id: 'r2', tipo: 'bloque', bloque: 'mostrar_variable', etiqueta: 'Enseña la variable en la página' },
        { id: 'r3', tipo: 'bloque', bloque: 'sumar', etiqueta: 'El botón suma a la variable' },
        { id: 'r4', tipo: 'bloque', bloque: 'si', etiqueta: 'Usa un «Si…» para decidir' },
        { id: 'r5', tipo: 'resultado', resultado: 'efecto', efecto: 'variable', etiqueta: 'Al pulsar cambia la variable' }
      ]
    },
    {
      codigo: 'WEB-105', etapa: 'pro', modalidad: 'libre', dificultad: 'avanzada', origen: 'oficial',
      nombre: 'Saludador',
      objetivo: 'Pregunta el nombre y saluda usándolo en un mensaje.',
      instrucciones: 'Un campo de texto guarda el nombre en una variable; en el mensaje puedes escribir {nombre}.',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'entrada', etiqueta: 'Un campo de texto' },
        { id: 'r2', tipo: 'bloque', bloque: 'boton', etiqueta: 'Un botón' },
        { id: 'r3', tipo: 'bloque', bloque: 'mostrar_mensaje', params: { texto: { contiene: '{' } }, etiqueta: 'Un mensaje que use una variable entre llaves', pista: 'Escribe algo como: Hola {nombre}' },
        { id: 'r4', tipo: 'resultado', resultado: 'efecto', efecto: 'mensaje', etiqueta: 'Al pulsar se ve el mensaje' }
      ]
    },
    {
      codigo: 'WEB-106', etapa: 'pro', modalidad: 'proyecto', dificultad: 'avanzada', origen: 'oficial',
      nombre: 'Portada con estilo',
      objetivo: 'Diseña una portada con columnas, tarjetas con borde, fondo de dos colores y una letra especial.',
      instrucciones: 'Juega con «Estilo de la página», «Fondo», «Columnas» y «Caja».',
      min_bloques: 8,
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'tema', params: { fuente: { distintoDe: 'jakarta' } }, etiqueta: 'Elige una letra especial', pista: 'Cambia la letra en «Estilo de la página».' },
        { id: 'r2', tipo: 'bloque', bloque: 'fondo', params: { tipo: { distintoDe: 'liso' } }, etiqueta: 'Usa un fondo que no sea liso' },
        { id: 'r3', tipo: 'bloque', bloque: 'columnas', etiqueta: 'Usa columnas' },
        { id: 'r4', tipo: 'bloque', bloque: 'caja', params: { borde: { distintoDe: 'no' } }, etiqueta: 'Una caja con borde' },
        { id: 'r5', tipo: 'resultado', resultado: 'contraste_legible', etiqueta: 'Los textos se leen bien' }
      ]
    },
    {
      codigo: 'WEB-107', etapa: 'pro', modalidad: 'proyecto', dificultad: 'avanzada', origen: 'oficial',
      nombre: 'Dado mágico',
      objetivo: 'Un botón con icono de dado saca un número al azar del 1 al 6. Si sale 6, aparece un mensaje de premio.',
      instrucciones: 'Usa «Número al azar», «Mostrar variable» y un «Si…» que compruebe si el número es igual a 6.',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'azar', etiqueta: 'Usa «Número al azar»' },
        { id: 'r2', tipo: 'bloque', bloque: 'mostrar_variable', etiqueta: 'Enseña el número en la página' },
        { id: 'r3', tipo: 'bloque', bloque: 'si', params: { comparador: { distintoDe: 'mayor' } }, etiqueta: 'Un «Si…» que compare con 6', pista: 'Elige «es igual a» y escribe 6.' },
        { id: 'r4', tipo: 'bloque', bloque: 'boton', params: { icono: { distintoDe: '' } }, etiqueta: 'El botón lleva un icono' },
        { id: 'r5', tipo: 'resultado', resultado: 'efecto', efecto: 'variable', etiqueta: 'Al pulsar cambia el número' }
      ]
    },
    {
      codigo: 'WEB-108', etapa: 'pro', modalidad: 'proyecto', dificultad: 'avanzada', origen: 'oficial',
      nombre: 'Semáforo automático',
      objetivo: 'Cada 2 segundos el semáforo cambia de color: verde, amarillo y rojo, y vuelve a empezar.',
      instrucciones: 'Un «Cada cierto tiempo» suma 1 a una variable «paso». Con varios «Si…» cambias el color, y cuando llega a 3 la pones a 0.',
      min_bloques: 10,
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'temporizador', etiqueta: 'Usa «Cada cierto tiempo»' },
        { id: 'r2', tipo: 'bloque', bloque: 'sumar', etiqueta: 'Suma 1 al paso' },
        { id: 'r3', tipo: 'bloque', bloque: 'si', etiqueta: 'Decide el color con «Si…»' },
        { id: 'r4', tipo: 'bloque', bloque: 'poner', etiqueta: 'Vuelve a empezar con «Poner variable a…»' },
        { id: 'r5', tipo: 'bloque', bloque: 'cambiar_color', etiqueta: 'Cambia el color de la luz' }
      ]
    },
    {
      codigo: 'WEB-109', etapa: 'pro', modalidad: 'evaluacion', dificultad: 'avanzada', origen: 'oficial', umbral: 80,
      nombre: 'Evaluación: mini quiz',
      objetivo: 'Haz una pregunta. Si la respuesta es correcta, suma un punto y felicita; si no, anima a probar otra vez.',
      instrucciones: 'Campo de texto + botón + dos «Si…» (es igual a la respuesta / no). En una evaluación solo ves el resultado al entregar.',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'entrada', etiqueta: 'Un campo para responder' },
        { id: 'r2', tipo: 'bloque', bloque: 'si', params: { comparador: { distintoDe: 'mayor' } }, etiqueta: 'Comprueba la respuesta con «es igual a»' },
        { id: 'r3', tipo: 'bloque', bloque: 'sumar', etiqueta: 'Suma un punto' },
        { id: 'r4', tipo: 'bloque', bloque: 'mostrar_variable', etiqueta: 'Enseña los puntos' },
        { id: 'r5', tipo: 'resultado', resultado: 'contraste_legible', etiqueta: 'Texto legible' }
      ]
    },
    {
      codigo: 'WEB-110', etapa: 'pro', modalidad: 'proyecto', dificultad: 'avanzada', origen: 'oficial',
      min_bloques: 9,
      nombre: 'Calculadora de la compra',
      objetivo: 'Escribe el precio y la cantidad, y al pulsar calcula el total y lo enseña en una frase.',
      instrucciones: 'Dos campos guardan «precio» y «cantidad». Con «Poner variable a…» copias el precio en «total» y con «Calcular» lo multiplicas por {cantidad}. Termina con «Guardar texto».',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'entrada', etiqueta: 'Campos para escribir los datos' },
        { id: 'r2', tipo: 'bloque', bloque: 'calcular', params: { operacion: { igual: 'multiplicar' } }, etiqueta: 'Multiplica con «Calcular»', pista: 'Elige «por (×)» y escribe {cantidad}.' },
        { id: 'r3', tipo: 'bloque', bloque: 'calcular', params: { valor: { contiene: '{' } }, etiqueta: 'Calcula usando otra variable entre llaves' },
        { id: 'r4', tipo: 'bloque', bloque: 'guardar_texto', etiqueta: 'Una frase con el resultado' },
        { id: 'r5', tipo: 'bloque', bloque: 'mostrar_variable', etiqueta: 'Enseña el resultado' }
      ]
    },
    {
      codigo: 'WEB-111', etapa: 'pro', modalidad: 'proyecto', dificultad: 'avanzada', origen: 'oficial',
      min_bloques: 11,
      nombre: 'Adivina el número',
      objetivo: 'La página piensa un número del 1 al 20. Escribes tu intento y te dice «más alto», «más bajo» o «¡acertaste!», y cuenta los intentos.',
      instrucciones: 'Al abrir, «Número al azar» guarda el secreto. Al pulsar, tres «Si…» comparan tu intento con {secreto}: menor, mayor e igual.',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'azar', etiqueta: 'Elige un número secreto al azar' },
        { id: 'r2', tipo: 'bloque', bloque: 'si', params: { comparador: { igual: 'menor' } }, etiqueta: 'Un «Si…» para «más alto»' },
        { id: 'r3', tipo: 'bloque', bloque: 'si', params: { comparador: { igual: 'mayor' } }, etiqueta: 'Un «Si…» para «más bajo»' },
        { id: 'r4', tipo: 'bloque', bloque: 'si', params: { valor: { contiene: '{' } }, etiqueta: 'Compara con otra variable: {secreto}' },
        { id: 'r5', tipo: 'bloque', bloque: 'sumar', etiqueta: 'Cuenta los intentos' }
      ]
    },
    {
      codigo: 'WEB-112', etapa: 'pro', modalidad: 'proyecto', dificultad: 'avanzada', origen: 'oficial',
      nombre: 'Cuenta atrás',
      objetivo: 'Un contador baja de 10 a 0, un segundo cada vez. Al llegar a 0, cambia el fondo y avisa.',
      instrucciones: '«Cada cierto tiempo» resta 1 con «Sumar a variable» (−1). Un «Si…» con «es menor que» 1 cambia el fondo y muestra un mensaje.',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'temporizador', etiqueta: 'Usa «Cada cierto tiempo»' },
        { id: 'r2', tipo: 'bloque', bloque: 'sumar', params: { cantidad: { igual: '-1' } }, etiqueta: 'Resta 1 cada vez', pista: 'Escribe −1 en la cantidad.' },
        { id: 'r3', tipo: 'bloque', bloque: 'si', etiqueta: 'Comprueba si ha llegado a 0' },
        { id: 'r4', tipo: 'bloque', bloque: 'cambiar_fondo', etiqueta: 'Cambia el fondo al terminar' },
        { id: 'r5', tipo: 'bloque', bloque: 'mostrar_variable', etiqueta: 'Enseña el contador' }
      ]
    },
    {
      codigo: 'WEB-113', etapa: 'pro', modalidad: 'proyecto', dificultad: 'avanzada', origen: 'oficial',
      min_bloques: 12,
      nombre: 'Piedra, papel o tijera',
      objetivo: 'Pulsas tu jugada, la página elige otra al azar con su dibujo y dice quién gana.',
      instrucciones: '«Número al azar» del 1 al 3 decide la jugada de la página. Con «Si…» cambias el dibujo y escribes el resultado con «Cambiar texto de…».',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'azar', etiqueta: 'La página elige al azar' },
        { id: 'r2', tipo: 'bloque', bloque: 'cambiar_imagen', etiqueta: 'Enseña la jugada con un dibujo' },
        { id: 'r3', tipo: 'bloque', bloque: 'si', etiqueta: 'Decide quién gana con «Si…»' },
        { id: 'r4', tipo: 'bloque', bloque: 'cambiar_texto', etiqueta: 'Escribe el resultado' },
        { id: 'r5', tipo: 'bloque', bloque: 'boton', params: { icono: { distintoDe: '' } }, etiqueta: 'Botones con icono para cada jugada' }
      ]
    },
    {
      codigo: 'WEB-114', etapa: 'pro', modalidad: 'proyecto', dificultad: 'avanzada', origen: 'oficial',
      min_bloques: 10,
      nombre: 'Tabla de multiplicar',
      objetivo: 'Escribe un número. Al pulsar, la página enseña su tabla del 1 al 10.',
      instrucciones: 'Usa «Repetir acciones» 10 veces: suma 1 al contador, calcula el resultado y añade una línea con «Guardar texto» ({tabla} {n} × {i} = {r}).',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'repetir_acciones', etiqueta: 'Usa «Repetir acciones»' },
        { id: 'r2', tipo: 'bloque', bloque: 'calcular', etiqueta: 'Calcula cada resultado' },
        { id: 'r3', tipo: 'bloque', bloque: 'guardar_texto', params: { texto: { contiene: '{' } }, etiqueta: 'Une textos y variables' },
        { id: 'r4', tipo: 'bloque', bloque: 'entrada', etiqueta: 'Un campo para el número' },
        { id: 'r5', tipo: 'resultado', resultado: 'efecto', efecto: 'variable', etiqueta: 'Al pulsar se calcula la tabla' }
      ]
    },
    {
      codigo: 'WEB-115', etapa: 'pro', modalidad: 'evaluacion', dificultad: 'avanzada', origen: 'oficial',
      umbral: 80, min_bloques: 12,
      nombre: 'Evaluación: marcador del partido',
      objetivo: 'Haz un marcador con dos equipos. Cada equipo tiene su botón para sumar. Hay un botón para reiniciar. Cuando un equipo llega a 10, sale un aviso.',
      instrucciones: 'En una evaluación solo ves el resultado al entregar.',
      requisitos: [
        { id: 'r1', tipo: 'bloque', bloque: 'variable', etiqueta: 'Variables para los dos equipos' },
        { id: 'r2', tipo: 'bloque', bloque: 'sumar', etiqueta: 'Botones que suman puntos' },
        { id: 'r3', tipo: 'bloque', bloque: 'poner', etiqueta: 'Un botón para reiniciar' },
        { id: 'r4', tipo: 'bloque', bloque: 'si', etiqueta: 'Aviso al llegar a 10' },
        { id: 'r5', tipo: 'resultado', resultado: 'contraste_legible', etiqueta: 'Texto legible' }
      ]
    }
  ];
  function buscar(codigo) {
    var c = String(codigo || '').trim().toUpperCase();
    for (var i = 0; i < BASE.length; i++) if (BASE[i].codigo === c) return JSON.parse(JSON.stringify(BASE[i]));
    return null;
  }
  return { BASE: BASE, buscar: buscar };
});
