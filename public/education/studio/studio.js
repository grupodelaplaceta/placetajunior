(() => {
  'use strict';

  // Studio · creación de actividades (versión rehecha).
  // Contratos que se mantienen: claves de sesión y borradores, formato de bloques
  // que lee el reproductor, y el cuerpo de envío a /api/creadores/actividades.
  const SESSION_KEY = 'pj27-sesion';
  const DRAFT_KEY = 'pj-studio-creadores-draft';
  const DRAFTS_KEY = 'pj-studio-creadores-drafts-v1';

const TYPES = [
    ['texto', 'Texto explicativo', '▤', 'Básicos'], ['test', 'Preguntas tipo test', '?', 'Básicos'],
    ['relacionar', 'Relacionar parejas', '↔', 'Básicos'], ['completar', 'Completar frases', '✎', 'Básicos'],
    ['ordenar', 'Ordenar pasos', '≡', 'Básicos'], ['sopa_letras', 'Sopa de letras', '▦', 'Básicos'],
    ['bx_elegir', 'Elige la respuesta', 'check', 'Lógica y atención'],
    ['bx_numero', 'Responde con un número', 'calculate', 'Matemáticas'],
    ['bx_colocar', 'Cada cosa en su sitio', 'category', 'Lógica y atención'],
    ['bx_marcar', 'Marca las correctas', 'checklist', 'Lógica y atención'],
    ['bx_pintar', 'Copia el dibujo', 'grid_view', 'Arte y música'],
    ['bx_casilla', 'Sigue las flechas', 'route', 'Pensamiento computacional'],
    ['bx_programa', 'Arregla el programa', 'build', 'Pensamiento computacional'],
    ['bx_bucle', 'Repite hasta llegar', 'repeat', 'Pensamiento computacional'],
    ['bx_binario', 'Bombillas binarias', 'lightbulb', 'Pensamiento computacional'],
    ['bx_cifra', 'Mensaje cifrado', 'key', 'Pensamiento computacional'],
    ['bx_puertas', 'Puertas lógicas', 'schema', 'Pensamiento computacional'],
    ['bx_puntos', 'Une los puntos', 'timeline', 'Matemáticas'],
    ['bx_quien', '¿Quién es?', 'search', 'Lógica y atención'],
    ['bx_barras', 'Crea el gráfico', 'bar_chart', 'Matemáticas'],
    ['bx_crucigrama', 'Crucigrama', 'grid_on', 'Lengua'],
    ['letra_perdida', 'La letra perdida', 'spellcheck', 'Lengua'],
    ['puntuar_frase', 'Puntúa la frase', 'edit_note', 'Lengua'],
    ['escribe_ves', 'Escribe lo que ves', 'draw', 'Lengua'],
    ['balanza_incognita', 'Balanza misteriosa', 'balance', 'Matemáticas'],
    ['reloj', 'El reloj', 'schedule', 'Matemáticas'], ['recta_numerica', 'Recta numérica', 'straighten', 'Matemáticas'],
    ['grafico', 'Lee el gráfico', 'bar_chart', 'Matemáticas'], ['balanza', 'Balanza', 'balance', 'Matemáticas'],
    ['ahorcado', 'Adivina la palabra', 'text_fields', 'Lengua'], ['anagrama', 'Ordena las letras', 'shuffle', 'Lengua'],
    ['patrones', 'Continúa la serie', 'repeat', 'Lógica y atención'], ['simetria', 'Completa el reflejo', 'flip', 'Lógica y atención'],
    ['letras', 'Letras', 'text_fields', 'Lengua'], ['silabas', 'Sílabas', 'content_cut', 'Lengua'], ['frases', 'Frases', 'notes', 'Lengua'], ['lectura', 'Lectura', 'menu_book', 'Lengua'], ['vf_rapido', 'Verdadero o falso', 'bolt', 'Lógica y atención'],
    ['ruleta_preguntas', 'Ruleta de preguntas', 'casino', 'Lógica y atención'],
    ['code_blocks', 'Placeta Junior Code', 'code', 'Pensamiento computacional'],
    ['geometria', 'Explora las formas', 'category', 'Matemáticas'], ['dinero', 'Monedas y cambio', 'euro', 'Matemáticas'],
    ['vertical', 'Suma y resta en vertical', 'calculate', 'Matemáticas'], ['abaco', 'Ábaco', 'tune', 'Matemáticas'],
    ['calculo_mental', 'Cálculo mental', 'psychology', 'Matemáticas'], ['horas', 'Lee y calcula horas', 'schedule', 'Matemáticas'],
    ['dados', 'Retos con dados', 'casino', 'Matemáticas'],
    ['tesoro', 'Búsqueda del tesoro', 'explore', 'Lógica y atención'], ['simetria_dibujo', 'Dibuja la simetría', 'flip', 'Lógica y atención'],
    ['patron_visual', 'Patrones visuales', 'pattern', 'Lógica y atención'], ['batalla', 'Batalla matemática', 'sailing', 'Matemáticas'],
    ['tangram', 'Tangram', 'extension', 'Matemáticas'],
    ['series_dibujos', 'Patrones con dibujos', 'repeat', 'Lógica y atención'], ['intruso', 'El intruso', 'search', 'Lógica y atención'], ['parejas', 'Parejas y contar', 'style', 'Lógica y atención'], ['cuadricula', 'Cuadrículas', 'grid_view', 'Lógica y atención'], ['laberinto', 'Laberinto', 'route', 'Lógica y atención'],
    ['cartas_mates', 'Cartas de mates', 'style', 'Matemáticas'], ['calendario', 'El calendario', 'calendar_month', 'Matemáticas'], ['silabas_conectar', 'Conecta las sílabas', 'link', 'Lengua'],
    ['musica', 'Laboratorio musical', 'music_note', 'Arte y música'], ['colorimetria', 'Viste con colores', 'checkroom', 'Arte y música'],
    ['pintura', 'Laboratorio de pintura', 'palette', 'Arte y música'],
    ['maquina_reglas', 'La máquina de reglas', 'ajustes', 'Matemáticas'], ['ciclo_agua', 'El ciclo del agua', 'nube', 'Ciencias'], ['planetas', 'Los planetas', 'mundo', 'Ciencias'], ['dictado', 'Dictado', 'audio', 'Lengua'],
    ['mensaje_secreto', 'Mensaje secreto', 'candado', 'Lógica y atención'],
    ['secuencia_visual', 'Ordena la secuencia', '≡', 'Lógica y atención'],
    ['trazo', 'Repasa el trazo', '✎', 'Lengua'],
    ['mecanografia', 'Escribe con el teclado', '⌨', 'Lengua'],
    ['numero_bloques', 'Números con bloques', '▦', 'Matemáticas'],
    ['mapa_espana', 'Mapa de España', '⌖', 'Lógica y atención'],
    ['mapa_mundi', 'Mapamundi', '⌖', 'Lógica y atención'],
    ['carrera_matematica', 'Carrera matemática', '★', 'Matemáticas'],
    ['batalla_matematica', 'Batalla matemática por turnos', '★', 'Matemáticas'],
    ['tienda_matematica', 'La tienda', '★', 'Matemáticas'],
    ['batalla_fracciones', 'Batalla de fracciones', '★', 'Matemáticas'],
    ['escape_room_matematico', 'Escape room matemático', '★', 'Matemáticas'],
    ['detective_matematico', 'Detectives matemáticos', '★', 'Matemáticas'],
    ['arquitectos', 'Arquitectos', '★', 'Matemáticas'],
    ['invasion_alienigena', 'Invasión alienígena', '★', 'Matemáticas'],
    ['pizzeria_fracciones', 'Pizzería de fracciones', '★', 'Matemáticas'],
    ['numero_misterioso', 'Número misterioso', '★', 'Matemáticas']
  ];
const CODE_DEFAULT_EXERCISES = [
    { identificador: 'PJC-001', etapa: 'Primaria', dificultad: 'Inicial', titulo: 'Primeros pasos', explicacion: 'Cada bloque AVANZAR mueve a Candela una casilla.', objetivo_texto: 'Programa los pasos para llegar a la estrella.', bloques_permitidos: ['avanzar'], escenario: { tipo: 'cuadricula', ancho: 6, alto: 6, obstaculos: [], monedas: [] }, inicio: { x: 0, y: 0, direccion: 'derecha' }, objetivo: { posicion: { x: 2, y: 0 }, max_pasos: 4 }, pistas: ['Cuenta las casillas que separan a Candela de la estrella.'] },
    { identificador: 'PJC-002', etapa: 'Primaria', dificultad: 'Inicial', titulo: 'Gira correctamente', explicacion: 'Un giro cambia hacia dónde mira Candela, pero no la mueve.', objetivo_texto: 'Llega a la estrella girando y avanzando.', bloques_permitidos: ['avanzar', 'girar'], escenario: { tipo: 'cuadricula', ancho: 6, alto: 6, obstaculos: [], monedas: [] }, inicio: { x: 0, y: 0, direccion: 'derecha' }, objetivo: { posicion: { x: 1, y: 1 }, max_pasos: 4 }, pistas: ['Avanza una casilla, gira a la derecha y vuelve a avanzar.'] },
    { identificador: 'PJC-003', etapa: 'Primaria', dificultad: 'Intermedia', titulo: 'El laberinto', explicacion: 'Planifica cómo rodear la roca sin chocar.', objetivo_texto: 'Llega a la estrella usando el camino libre.', bloques_permitidos: ['avanzar', 'girar'], escenario: { tipo: 'cuadricula', ancho: 6, alto: 6, obstaculos: [{ x: 1, y: 0 }], monedas: [] }, inicio: { x: 0, y: 0, direccion: 'derecha' }, objetivo: { posicion: { x: 1, y: 1 }, max_pasos: 4 }, pistas: ['Gira a la derecha para pasar por debajo de la roca.'] },
    { identificador: 'PJC-004', etapa: 'Primaria', dificultad: 'Intermedia', titulo: 'Recoge la moneda', explicacion: 'Puedes agrupar pasos repetidos en un bucle.', objetivo_texto: 'Recoge la moneda y llega a la estrella usando REPETIR.', bloques_permitidos: ['avanzar', 'repetir'], escenario: { tipo: 'cuadricula', ancho: 6, alto: 6, obstaculos: [], monedas: [{ x: 1, y: 0 }] }, inicio: { x: 0, y: 0, direccion: 'derecha' }, objetivo: { posicion: { x: 3, y: 0 }, monedas: 1, max_pasos: 4, debe_usar: ['repetir'] }, pistas: ['Repite AVANZAR tres veces. La moneda se recoge al pasar por ella.'] },
    { identificador: 'PJC-005', etapa: 'Primaria', dificultad: 'Avanzada', titulo: 'La puerta secreta', explicacion: 'Un condicional permite decidir según lo que haya delante.', objetivo_texto: 'Si hay un obstáculo delante, gira y avanza.', bloques_permitidos: ['avanzar', 'girar', 'si'], escenario: { tipo: 'cuadricula', ancho: 6, alto: 6, obstaculos: [{ x: 1, y: 0 }], monedas: [] }, inicio: { x: 0, y: 0, direccion: 'derecha' }, objetivo: { posicion: { x: 0, y: 1 }, max_pasos: 3, debe_usar: ['si'] }, pistas: ['Dentro de SI coloca GIRAR a la derecha y AVANZAR.'] },
    { identificador: 'PJC-006', etapa: 'Secundaria', dificultad: 'Intermedia', titulo: 'El robot perdido', explicacion: 'Los sensores permiten reaccionar a objetos cercanos.', objetivo_texto: 'Usa SI para recoger la moneda que está delante.', bloques_permitidos: ['avanzar', 'si'], escenario: { tipo: 'cuadricula', ancho: 6, alto: 6, obstaculos: [], monedas: [{ x: 1, y: 0 }] }, inicio: { x: 0, y: 0, direccion: 'derecha' }, objetivo: { posicion: { x: 1, y: 0 }, monedas: 1, max_pasos: 2, debe_usar: ['si'] }, pistas: ['Cambia la condición de SI a moneda e incluye AVANZAR dentro.'] },
    { identificador: 'PJC-007', etapa: 'Secundaria', dificultad: 'Intermedia', titulo: 'Rescate espacial', explicacion: 'GIRAR 180° invierte la dirección en un solo bloque.', objetivo_texto: 'Da media vuelta y vuelve una casilla.', bloques_permitidos: ['avanzar', 'girar_180'], escenario: { tipo: 'cuadricula', ancho: 6, alto: 6, obstaculos: [], monedas: [] }, inicio: { x: 2, y: 0, direccion: 'derecha' }, objetivo: { posicion: { x: 1, y: 0 }, max_pasos: 2, debe_usar: ['girar_180'] }, pistas: ['Primero gira 180 grados y después avanza.'] },
    { identificador: 'PJC-008', etapa: 'Secundaria', dificultad: 'Avanzada', titulo: 'El tesoro escondido', explicacion: 'Resuelve el reto con el menor número de instrucciones.', objetivo_texto: 'Llega a la estrella con un bucle REPETIR.', bloques_permitidos: ['avanzar', 'repetir'], escenario: { tipo: 'cuadricula', ancho: 6, alto: 6, obstaculos: [], monedas: [] }, inicio: { x: 0, y: 0, direccion: 'derecha' }, objetivo: { posicion: { x: 5, y: 0 }, max_pasos: 5, debe_usar: ['repetir'] }, pistas: ['Un bucle con cinco AVANZAR dentro reduce bloques duplicados.'] }
  ];
const PRIMARY_DEFAULTS = {
    bx_elegir: { ejercicios: [{"pregunta": "¿Qué página es más fiable?", "opciones": ["La del museo", "La que no dice quién la escribe"], "correcta": 0, "explica": "Tiene autor y fecha."}] },
    bx_numero: { ejercicios: [{"pregunta": "¿Cuántos centímetros son 1 metro?", "respuesta": 100, "unidad": "cm", "margen": 0}] },
    bx_colocar: { ejercicios: [{"pregunta": "Coloca cada cosa en su grupo.", "destinos": ["Fruta", "Animal"], "items": [["manzana", 0], ["gato", 1], ["pera", 0], ["perro", 1]]}] },
    bx_marcar: { ejercicios: [{"pregunta": "Toca las palabras de la familia de «pan».", "partes": [["panadero", 1], ["pañuelo", 0], ["panera", 1]]}] },
    bx_pintar: { ejercicios: [{"pregunta": "Pinta las casillas igual que el modelo.", "modelo": ["R.A", ".Y.", "A.R"]}] },
    bx_casilla: { ejercicios: [{"pregunta": "Candela sigue las flechas. Toca la casilla donde acaba.", "cols": 4, "filas": 4, "inicio": [0, 3], "programa": "RRUU", "meta": [2, 1]}] },
    bx_programa: { ejercicios: [{"pregunta": "Candela tiene que llegar a la estrella. Arregla el programa.", "cols": 4, "filas": 4, "inicio": [0, 2], "meta": [2, 0], "programa": "RDUU", "bueno": "RRUU"}] },
    bx_bucle: { ejercicios: [{"pregunta": "¿Cuántas veces se repite para llegar a la estrella?", "cols": 4, "filas": 3, "inicio": [0, 2], "meta": [3, 0], "bloques": [["R", 3], ["U", 2]]}] },
    bx_binario: { ejercicios: [{"pregunta": "Enciende las bombillas que suman 5.", "numero": 5, "bits": 4}] },
    bx_cifra: { ejercicios: [{"pregunta": "Descifra la palabra.", "clave": [["▲", "S"], ["●", "O"], ["■", "L"], ["★", "A"]], "mensaje": ["▲", "●", "■"]}] },
    bx_puertas: { ejercicios: [{"pregunta": "¿Qué bombillas se encienden?", "puerta": "Y"}] },
    bx_puntos: { ejercicios: [{"pregunta": "Forma el cuadrado.", "cols": 3, "filas": 3, "figura": [[0, 0], [2, 0], [2, 2], [0, 2]]}] },
    bx_quien: { ejercicios: [{"pregunta": "Descarta personas hasta dejar solo una.", "pistas": ["Lleva gafas."], "personas": [{"n": "Ane", "pelo": "#8B4A22", "gafas": true, "gorra": false}, {"n": "Leo", "pelo": "#1D1744", "gafas": false, "gorra": false}], "correcta": 0}] },
    bx_barras: { ejercicios: [{"pregunta": "Crea el gráfico con los datos de las mascotas.", "datos": [["Perro", 4], ["Gato", 6], ["Pez", 2]]}] },
    bx_crucigrama: { ejercicios: [{"pregunta": "Completa el crucigrama.", "palabras": [{"w": "PELOTA", "pista": "Sirve para jugar"}, {"w": "PATO", "pista": "Hace cuac"}, {"w": "LUNA", "pista": "Sale de noche"}]}] },
    letra_perdida: { ejercicios: [{"texto": "_ato", "respuesta": "g", "opciones": ["g", "p", "d"]}] },
    puntuar_frase: { ejercicios: [{"frase": "¿Dónde está mi gato?"}] },
    escribe_ves: { ejercicios: [{"dibujo": "GATO", "respuesta": "gato"}] },
    balanza_incognita: { ejercicios: [{"figuras": 3, "mas": 2, "total": 14}] },
    reloj: { modo: 'poner', ejercicios: [{ hora: '03:30' }, { hora: '09:00' }] },
    recta_numerica: { min: 0, max: 20, paso: 1, valores: [13, 4] },
    grafico: { titulo_grafico: 'Mascotas de la clase', unidad: 'niños', tipo_grafico: 'barras', datos: [{ etiqueta: 'Perro', valor: 8 }, { etiqueta: 'Gato', valor: 5 }, { etiqueta: 'Pez', valor: 3 }], preguntas: [{ pregunta: '¿Qué mascota es la más frecuente?', opciones: ['Perro', 'Gato', 'Pez'], correcta: 0 }] },
    balanza: { ejercicios: [{ izq: [5, 3], der: [2], pesas: [1, 2, 3, 5], ecuacion: '2 + ? = 8' }] },
    ahorcado: { intentos: 6, palabras: [{ palabra: 'MARIPOSA', pista: 'Insecto con alas de colores' }] },
    anagrama: { palabras: [{ palabra: 'ESCUELA', pista: 'Donde aprendes' }] },
    patrones: { secuencias: [{ serie: ['2', '4', '6', '?', '10'], opciones: ['7', '8', '9'], correcta: 1 }] },
    simetria: { ejercicios: [{ ancho: 3, alto: 4, celdas: [[0, 0], [1, 1], [2, 2], [2, 3]] }] },
    series_dibujos: {"series": [{"serie": ["GATO", "PATO", "GATO", "PATO"], "huecos": 1}]},
    intruso: {"rondas": [{"igual": "MANZANA", "distinto": "GLOBO", "total": 6}]},
    parejas: {"modo": "iguales", "rondas": [["MANZANA", "GATO", "PEZ"]]},
    cuadricula: {"rondas": [["ESTRELLA", "FLOR", "GLOBO"]]},
    laberinto: {"lado": 4, "cantidad": 3},
    silabas: { modo: 'separa', palabras: [{ palabra: 'MARIPOSA', silabas: ['MA', 'RI', 'PO', 'SA'] }] },
    letras: { modo: 'empieza', cantidad: 6 },
    frases: { modo: 'ordena', frases: ['EL GATO DUERME.', 'EL SOL BRILLA.'] },
    lectura: { cuento_titulo: 'EL GATO DE LOLA', dibujo: 'GATO', texto: 'LOLA TIENE UN GATO.\nEL GATO SE LLAMA MIGA.', preguntas: [{ pregunta: '¿QUIÉN TIENE UN GATO?', opciones: ['LOLA', 'PEPE', 'ANA'], correcta: 0 }] },
    vf_rapido: { segundos: 12, afirmaciones: [{ texto: 'El Sol es una estrella.', verdadero: true, explicacion: 'Es la estrella más cercana a la Tierra.' }] },
    ruleta_preguntas: { preguntas: [{ categoria: 'Ciencias', pregunta: '¿Cuántos planetas tiene el sistema solar?', opciones: ['7', '8', '9'], correcta: 1 }, { categoria: 'Lengua', pregunta: '¿Cuál es un verbo?', opciones: ['correr', 'mesa', 'azul'], correcta: 0 }] },
    geometria: { modo: 'identificar', medida: 'mixto', cantidad: 5, nivel: 1 },
    dinero: { modo: 'contar', cantidad: 4, nivel: 1 },
    vertical: { operacion: '+', cantidad: 4, nivel: 1, ejercicios: [] },
    abaco: { modo: 'poner', cantidad: 4, columnas: 3 },
    calculo_mental: { cantidad: 5, nivel: 1, ejercicios: [] },
    horas: { modo: 'leer', reloj: 'analogico', cantidad: 4, nivel: 1, ejercicios: [] },
    dados: { operacion: 'suma', dados: 2, cantidad: 5, ejercicios: [] },
    tesoro: { modo: 'pista', cantidad: 3, nivel: 1 },
    simetria_dibujo: { eje: 'v', cantidad: 3, nivel: 1 },
    patron_visual: { modo: 'formas', cantidad: 4, nivel: 1 },
    batalla: { nivel: 1 },
    tangram: { modo: 'completar', estilo: 'clasico', cantidad: 4 },
    calendario: { modo: 'dentro', nivel: 1, cantidad: 5 },
    maquina_reglas: { nivel: 1, cantidad: 4 },
    ciclo_agua: { nivel: 1, cantidad: 4 },
    planetas: { nivel: 1, cantidad: 4 },
    dictado: { nivel: 1, cantidad: 4, frases: [] },
    mensaje_secreto: { nivel: 1, cantidad: 3 },
    cartas_mates: { modo: 'iguales', operaciones: ['suma', 'resta'], cifras: 1, cantidad: 4 },
    silabas_conectar: { palabras: ['ca-sa', 'me-sa', 'pe-lo-ta', 'lu-na', 'ma-ri-po-sa', 'za-pa-to', 'to-ma-te', 'ra-na'] },
    musica: { modo: 'repetir', instrumento: 'piano', nivel: 1, cantidad: 4 },
    colorimetria: { modo: 'complementario', escenario: 'tienda', cantidad: 4 },
    pintura: { modo: 'mezclar', nivel: 1, cantidad: 4 }
  };
const PRIMARY_HELP = {
    bx_elegir: "Una pregunta con sus opciones. Marca la correcta.",
    bx_numero: "Escribe la pregunta y el número correcto. El margen admite respuestas aproximadas.",
    bx_colocar: "Escribe los grupos y, en cada ficha, el texto y el número de su grupo (el primero es 0).",
    bx_marcar: "En cada ficha, 1 si hay que marcarla y 0 si no.",
    bx_pintar: "Cada línea es una fila: una letra por casilla (R rojo, A azul, Y amarillo, G verde) y un punto si va vacía.",
    bx_casilla: "Programa con U, D, L y R. Salida y meta: columna y fila, empezando en 0.",
    bx_programa: "Programa con un fallo y programa bueno, con U, D, L y R.",
    bx_bucle: "Salida y meta: columna y fila, empezando en 0. Cada bloque lleva sus flechas (U, D, L y R) y las veces que se repite.",
    bx_binario: "El número y cuántas bombillas hay. Con 4 bombillas se llega hasta 15.",
    bx_cifra: "Clave: símbolo y letra. Mensaje: los símbolos en orden; todos tienen que estar en la clave.",
    bx_puertas: "Puerta: Y, O, NO, YNO (A y no B) o XO (solo una de las dos).",
    bx_puntos: "Tamaño de la cuadrícula y vértices de la figura (columna, fila).",
    bx_quien: "Pistas, personas y la posición de la correcta (la primera es 0).",
    bx_barras: "Nombre y cantidad (de 0 a 10) de cada barra.",
    bx_crucigrama: "La primera palabra va en horizontal y las demás deben compartir una letra con ella.",
    letra_perdida: "Palabra con un guion bajo, la letra que falta y las opciones.",
    puntuar_frase: "Escribe la frase bien puntuada; el alumnado recibe las palabras sin mayúsculas ni signos.",
    escribe_ves: "Nombre de un dibujo de Placeta Junior (en mayúsculas) y la palabra que se escribe.",
    balanza_incognita: "Número de figuras, peso añadido y total del otro plato.",
    reloj: 'Cambia la hora o el modo. Usa HH:MM en formato de 24 horas; 16:30 se representa como 4:30 en el reloj analógico.',
    recta_numerica: 'Ajusta los límites, el salto y los números que el alumnado colocará.',
    grafico: 'Añade los datos y las preguntas del gráfico con los controles de cada reto.',
    balanza: 'Ajusta los pesos de ambos platos y las pesas disponibles en cada reto.',
    ahorcado: 'Escribe las palabras y una pista para cada una. Ajusta el número de intentos.',
    anagrama: 'Añade palabras y pistas. El alumnado tendrá que ordenar sus letras.',
    patrones: 'Cada serie contiene los elementos en orden; usa ? en el lugar que se debe descubrir.',
    simetria: 'Cada ejercicio define la cuadrícula y las celdas que forman el dibujo.',
    series_dibujos: "Cada serie lleva nombres de dibujos; «huecos» indica cuántos hay que completar (1 a 3).",
    intruso: "Dibujo repetido, dibujo distinto y total (4 a 12). Con «espejo»: true el distinto mira al otro lado.",
    parejas: "Modo «iguales» (dibujos) o «contar» (números del 1 al 9 con sus puntos). De 3 a 4 por ronda.",
    cuadricula: "Cada ronda son tres dibujos; la cuadrícula y el hueco se generan solos.",
    laberinto: "Lado de 3 a 7 casillas. La cantidad indica cuántos laberintos.",
    silabas: 'Modo: cuenta, separa u ordena. Cada palabra lleva sus sílabas en orden.',
    letras: 'Modo: vocales, empieza o abecedario. La cantidad indica cuántas pantallas.',
    frases: 'Modo: ordena o copia. Escribe una frase por línea.',
    lectura: 'Escribe el cuento (una frase por línea), el nombre de un dibujo (GATO, LUNA…) y las preguntas.',
    vf_rapido: 'Escribe afirmaciones y marca en cada una si es verdadera; añade una explicación.',
    ruleta_preguntas: 'Escribe cada pregunta con su tema y marca la respuesta correcta.',
    geometria: 'Elige identificar, clasificar, contar lados o medir el área y el perímetro. También puedes definir las dimensiones.',
    dinero: 'Selecciona si practicar monedas, pagos o el cálculo del cambio, y ajusta la dificultad.',
    vertical: 'Elige la operación y la dificultad. En las opciones avanzadas puedes definir cada operación.',
    abaco: 'Elige si el alumnado representa o lee el número y cuántas columnas tendrá el ábaco.',
    calculo_mental: 'Ajusta el número de preguntas y el nivel. Puedes escribir ejercicios propios en las opciones avanzadas.',
    horas: 'Cada hora introducida genera un reto. Usa HH:MM de 00:00 a 23:59 y elige reloj analógico, digital o ambos.',
    dados: 'Elige suma, resta o multiplicación y el número de dados. Puedes definir las caras y la operación de cada reto.',
    tesoro: 'Elige si el alumnado sigue una pista, programa con flechas o dibuja el recorrido por casillas.',
    simetria_dibujo: 'Elige el eje de simetría y cuántos dibujos crear.',
    patron_visual: 'Elige practicar patrones con figuras o con números.',
    batalla: 'Ajusta la dificultad de las operaciones y del tablero.',
    tangram: 'Elige el reto y la paleta de color de las piezas.',
    maquina_reglas: 'La máquina esconde una regla (sumar, restar, multiplicar o las dos cosas). El alumnado mete números, mira qué sale y predice el resultado. El nivel decide lo difícil que es la regla.',
    ciclo_agua: 'Una escena con sol, mar, montaña y nube. Nivel 1: di qué etapa señala la flecha. Nivel 3: ordena evaporación, condensación, precipitación y acumulación.',
    planetas: 'El Sol y los planetas. Nivel 1: preguntas (el más grande, el planeta rojo…). Nivel 2: ordena los cuatro primeros. Nivel 3: ordena los ocho.',
    dictado: 'Una voz lee la frase en el idioma de la web y el alumnado escribe las palabras que faltan. Puedes escribir tus propias frases (una por línea). Nivel 1 no tiene en cuenta las tildes; el nivel marca cuántos huecos hay.',
    mensaje_secreto: 'Un mensaje cifrado con una rueda: hay que girarla hasta poder leerlo. En el nivel fácil se da la pista de cuántas posiciones se ha corrido. Las palabras salen en el idioma de la web.',
    calendario: 'Elige el juego: qué día será dentro de unos días, señalar una fecha, qué día de la semana es o pasar de fecha corta a larga. El nivel cambia cuántos días se cuentan.',
    cartas_mates: 'Elige el juego de cartas, las operaciones (suma, resta, multiplicación, división) y las cifras (1, 2 o 3).',
    silabas_conectar: 'Escribe palabras separando las sílabas con guiones, por ejemplo ca-sa o ma-ri-po-sa. Se unen de 4 en 4.',
    musica: 'Elige el modo: repetir melodía, adivinar la nota, agudo o grave, instrumentos, taller de ritmos o componer una canción.',
    colorimetria: 'Elige qué se trabaja (complementarios, análogos, cálidos, fríos o según el tiempo) y el escenario.',
    pintura: 'Elige mezclar pintura hasta un tono, descubrir los primarios de un color o clasificar primarios y secundarios.'
  };
const TEMPLATES = [
    // Plantillas completas: el docente solo cambia los textos si quiere.
    { id: 'sumas', cat: 'Matemáticas', age: '6-8', icon: '➕', title: 'Sumas hasta 20', description: 'Cálculo mental de sumas sencillas.', blocks: [
      { tipo: 'calculo_mental', titulo: 'Calcula de cabeza', datos: { cantidad: 6, nivel: 1, ejercicios: [] } },
      { tipo: 'test', titulo: 'Problemas cortos', preguntas: [{ pregunta: 'Tengo 8 caramelos y me dan 5. ¿Cuántos tengo?', opciones: ['12', '13', '14'], correcta: 1 }, { pregunta: 'En el patio hay 9 niñas y 7 niños. ¿Cuántos hay?', opciones: ['16', '15', '17'], correcta: 0 }] }
    ] },
    { id: 'tablas', cat: 'Matemáticas', age: '8-10', icon: '✖️', title: 'Tablas de multiplicar', description: 'Repasa las tablas jugando contra el reloj.', blocks: [
      { tipo: 'carrera_matematica', titulo: 'Carrera de tablas', datos: { difficulty: 2, operations: ['multiplicacion'] } },
      { tipo: 'vf_rapido', titulo: '¿Verdadero o falso?', datos: { segundos: 12, afirmaciones: [{ texto: '6 × 7 = 42', verdadero: true, explicacion: 'Seis veces siete son cuarenta y dos.' }, { texto: '8 × 4 = 36', verdadero: false, explicacion: '8 × 4 = 32.' }] } }
    ] },
    { id: 'reloj', cat: 'Matemáticas', age: '6-8', icon: '🕒', title: 'Aprendo la hora', description: 'Pon el reloj en punto y y media.', blocks: [
      { tipo: 'reloj', titulo: 'Pon la hora', datos: { modo: 'poner', ejercicios: [{ hora: '03:00' }, { hora: '07:30' }, { hora: '10:00' }] } }
    ] },
    { id: 'monedas', cat: 'Matemáticas', age: '6-10', icon: '💶', title: 'Las monedas', description: 'Cuenta dinero y calcula el cambio.', blocks: [
      { tipo: 'dinero', titulo: 'Cuenta el dinero', datos: { modo: 'contar', cantidad: 4, nivel: 1 } }
    ] },
    { id: 'formas', cat: 'Matemáticas', age: '6-8', icon: '🔷', title: 'Figuras geométricas', description: 'Reconoce círculos, triángulos y cuadrados.', blocks: [
      { tipo: 'geometria', titulo: '¿Qué figura es?', datos: { modo: 'identificar', medida: 'mixto', cantidad: 5, nivel: 1 } }
    ] },
    { id: 'silabas', cat: 'Lengua', age: '6-8', icon: '✂️', title: 'Separa en sílabas', description: 'Palabras cortas para dividir en sílabas.', blocks: [
      { tipo: 'silabas', titulo: 'Separa las sílabas', datos: { palabras: [{ palabra: 'MESA', silabas: ['ME', 'SA'] }, { palabra: 'PELOTA', silabas: ['PE', 'LO', 'TA'] }, { palabra: 'MARIPOSA', silabas: ['MA', 'RI', 'PO', 'SA'] }] } }
    ] },
    { id: 'ortografia', cat: 'Lengua', age: '8-10', icon: '✏️', title: 'B o V', description: 'Completa las palabras con la letra correcta.', blocks: [
      { tipo: 'completar', titulo: '¿B o V?', modo: 'opciones', frases: [{ texto: 'El ___arco navega por el mar.', respuesta: 'b', opciones: ['v'] }, { texto: 'La ___aca da leche.', respuesta: 'v', opciones: ['b'] }, { texto: 'Me gusta ___ailar.', respuesta: 'b', opciones: ['v'] }] }
    ] },
    { id: 'ahorcado', cat: 'Lengua', age: '6-10', icon: '🔤', title: 'Adivina la palabra', description: 'Descubre palabras con una pista.', blocks: [
      { tipo: 'ahorcado', titulo: 'Adivina la palabra', datos: { intentos: 6, palabras: [{ palabra: 'ESCUELA', pista: 'Donde aprendes cada día' }, { palabra: 'MANZANA', pista: 'Fruta roja o verde' }] } }
    ] },
    { id: 'lectura', cat: 'Lengua', age: '6-10', icon: '📖', title: 'Lectura y preguntas', description: 'Un texto corto y preguntas de comprensión.', blocks: [
      { tipo: 'texto', titulo: 'Lee el cuento', contenido: 'Candela encontró un gato en el parque. Era pequeño y gris. Lo llevó a casa y le puso de nombre Nube.' },
      { tipo: 'test', titulo: '¿Lo has entendido?', preguntas: [{ pregunta: '¿Dónde encontró Candela al gato?', opciones: ['En el parque', 'En el colegio', 'En la playa'], correcta: 0 }, { pregunta: '¿Cómo se llama el gato?', opciones: ['Sol', 'Nube', 'Luna'], correcta: 1 }] }
    ] },
    { id: 'parejas', cat: 'Ciencias', age: '6-8', icon: '🐾', title: 'Animales y sus crías', description: 'Une cada animal con su cría.', blocks: [
      { tipo: 'relacionar', titulo: 'Une cada animal con su cría', modo: 'emparejar', pares: [{ izq: 'Vaca', der: 'Ternero' }, { izq: 'Gallina', der: 'Pollito' }, { izq: 'Oveja', der: 'Cordero' }, { izq: 'Caballo', der: 'Potro' }] }
    ] },
    { id: 'planta', cat: 'Ciencias', age: '6-10', icon: '🌱', title: 'Cómo crece una planta', description: 'Ordena las etapas de la vida de una planta.', blocks: [
      { tipo: 'ordenar', titulo: 'Ordena las etapas', items: ['Semilla', 'Brote', 'Planta', 'Flor', 'Fruto'] },
      { tipo: 'vf_rapido', titulo: '¿Verdadero o falso?', datos: { segundos: 12, afirmaciones: [{ texto: 'Las plantas necesitan luz.', verdadero: true, explicacion: 'Con la luz fabrican su alimento.' }] } }
    ] },
    { id: 'quiz', cat: 'Ciencias', age: '8-10', icon: '🫀', title: 'El cuerpo humano', description: 'Preguntas sobre los órganos.', blocks: [
      { tipo: 'test', titulo: 'El cuerpo humano', preguntas: [{ pregunta: '¿Qué órgano bombea la sangre?', opciones: ['Pulmón', 'Corazón', 'Estómago'], correcta: 1 }, { pregunta: '¿Con qué respiramos?', opciones: ['Pulmones', 'Riñones', 'Hígado'], correcta: 0 }] }
    ] },
    { id: 'espana', cat: 'Geografía', age: '8-12', icon: '🗺️', title: 'Comunidades de España', description: 'Encuéntralas en el mapa.', blocks: [
      { tipo: 'mapa_espana', titulo: 'Encuentra en el mapa', modo: 'comunidades', objetivos: ['Galicia', 'Andalucía', 'Cataluña', 'Comunidad de Madrid'] }
    ] },
    { id: 'europa', cat: 'Geografía', age: '8-12', icon: '🌍', title: 'Países de Europa', description: 'Localiza países en el mapamundi.', blocks: [
      { tipo: 'mapa_mundi', titulo: 'Países de Europa', paises: ['España', 'Francia', 'Italia', 'Portugal'] }
    ] },
    { id: 'english', cat: 'Inglés', age: '6-10', icon: '🌐', title: 'Colours in English', description: 'Une cada color con su nombre en inglés.', blocks: [
      { tipo: 'relacionar', titulo: 'Colours', modo: 'emparejar', pares: [{ izq: 'Rojo', der: 'Red' }, { izq: 'Azul', der: 'Blue' }, { izq: 'Verde', der: 'Green' }, { izq: 'Amarillo', der: 'Yellow' }] },
      { tipo: 'sopa_letras', titulo: 'Find the colours', palabras: ['RED', 'BLUE', 'GREEN', 'PINK'], pistas: [] }
    ] },
    { id: 'series', cat: 'Lógica', age: '6-10', icon: '🧩', title: 'Continúa la serie', description: 'Descubre qué viene después.', blocks: [
      { tipo: 'patrones', titulo: '¿Qué viene después?', datos: { secuencias: [{ serie: ['2', '4', '6', '?', '10'], opciones: ['7', '8', '9'], correcta: 1 }, { serie: ['5', '10', '15', '?'], opciones: ['20', '25', '16'], correcta: 0 }] } },
      { tipo: 'tangram', titulo: 'Tangram', datos: { modo: 'completar', estilo: 'clasico', cantidad: 3 } }
    ] },
    { id: 'candela', cat: 'Pensamiento computacional', age: '6-10', icon: '🤖', title: 'Programa a Candela', description: 'Retos con bloques para llegar a la estrella.', blocks: [
      { tipo: 'code_blocks', titulo: 'Misiones de Candela', lenguaje: 'placeta_blocks', objetivo_texto: 'Lleva a Candela hasta la estrella.', ejercicios: [] }
    ] },
    { id: 'vocabulario', cat: 'Lengua', age: '6-10', icon: '🔎', title: 'Sopa de letras', description: 'Encuentra palabras escondidas.', blocks: [
      { tipo: 'sopa_letras', titulo: 'Encuentra las palabras', palabras: ['PLANETA', 'ESTRELLA', 'LUNA', 'SOL'], pistas: ['Gira alrededor de una estrella', 'Tiene luz propia', 'Satélite de la Tierra', 'Nuestra estrella'] }
    ] }
  ];

  // ── Estado ────────────────────────────────────────────────────────
  const CATEGORIAS = ['General', 'Matemáticas', 'Lengua', 'Ciencias', 'Geografía', 'Tecnología', 'Lógica', 'Pensamiento computacional', 'Arte y música', 'Cultura'];
  const COLOR_CATEGORIA = {
    'Básicos': '#6D28D9',
    'Matemáticas': '#1d6fe0',
    'Lengua': '#c2410c',
    'Lógica y atención': '#be185d',
    'Pensamiento computacional': '#15803d',
    'Arte y música': '#db2777'
  };
  const ETIQUETAS = {
    pregunta: 'Pregunta', opciones: 'Opciones', correcta: 'Respuesta correcta', explicacion: 'Explicación',
    contenido: 'Texto', enunciado: 'Enunciado', texto: 'Frase', izq: 'Lado izquierdo', der: 'Lado derecho',
    concepto: 'Concepto', definicion: 'Definición', respuesta: 'Respuesta', pista: 'Pista', palabra: 'Palabra',
    palabras: 'Palabras', silabas: 'Sílabas', items: 'Pasos (en orden)', frases: 'Frases', pares: 'Parejas',
    preguntas: 'Preguntas', afirmaciones: 'Afirmaciones', verdadero: 'Es verdadera', categoria: 'Categoría',
    etiqueta: 'Etiqueta', valor: 'Valor', datos: 'Datos', titulo_grafico: 'Título del gráfico', unidad: 'Unidad',
    tipo_grafico: 'Tipo de gráfico', hora: 'Hora', ejercicios: 'Ejercicios', valores: 'Valores', min: 'Mínimo',
    max: 'Máximo', paso: 'Paso', pesas: 'Pesas disponibles', ecuacion: 'Ecuación', serie: 'Serie', ancho: 'Ancho',
    alto: 'Alto', letra: 'Letra o trazo', objetivos: 'Lugares a localizar', paises: 'Países', difficulty: 'Dificultad (1 a 4)', celdas: 'Casillas del dibujo', intentos: 'Intentos', segundos: 'Segundos', descripcion: 'Descripción',
    recompensa: 'Recompensa (Pz)', cantidad: 'Cantidad', nivel: 'Nivel', operacion: 'Operación', dados: 'Dados',
    columnas: 'Columnas', eje: 'Eje', estilo: 'Estilo', reloj: 'Tipo de reloj', objetivo_texto: 'Misión'
  };
  // Claves que se guardan tal cual pero no se editan a mano
  const OCULTAS = new Set(['tipo', 'id', 'modo', 'lenguaje', 'version']);
  // Campos de texto largo (textarea)
  const LARGO = new Set(['contenido', 'explicacion', 'descripcion', 'objetivo_texto', 'enunciado', 'pregunta']);
  // Plantilla de un elemento nuevo para listas concretas cuando no hay ejemplo
  const ELEMENTO = {
    preguntas: () => ({ pregunta: '', opciones: ['', '', ''], correcta: 0 }),
    pares: () => ({ izq: '', der: '' }),
    frases: () => ({ texto: '', respuesta: '' }),
    afirmaciones: () => ({ texto: '', verdadero: true, explicacion: '' }),
    palabras: () => ({ palabra: '', pista: '' })
  };

  const DEFAULTS = {
    texto: () => ({ tipo: 'texto', titulo: 'Nuevo texto', contenido: '' }),
    test: () => ({ tipo: 'test', titulo: 'Nuevas preguntas', preguntas: [{ pregunta: '', opciones: ['', '', ''], correcta: 0 }] }),
    relacionar: () => ({ tipo: 'relacionar', titulo: 'Relaciona', modo: 'emparejar', pares: [{ izq: '', der: '' }] }),
    completar: () => ({ tipo: 'completar', titulo: 'Completa', modo: 'escribir', frases: [{ texto: 'Escribe una frase con ___', respuesta: '' }] }),
    ordenar: () => ({ tipo: 'ordenar', titulo: 'Ordena los pasos', items: ['Primer paso', 'Segundo paso', 'Tercer paso'] }),
    sopa_letras: () => ({ tipo: 'sopa_letras', titulo: 'Sopa de letras', palabras: ['SOL', 'LUNA'], pistas: [] }),
    ...Object.fromEntries(Object.entries(PRIMARY_DEFAULTS).map(([type, data]) => [type, () => ({ tipo: type, titulo: TYPES.find(([id]) => id === type)?.[1] || type, datos: structuredClone(data) })])),
    secuencia_visual: () => ({ tipo: 'secuencia_visual', titulo: 'Ordena la secuencia', items: ['Semilla', 'Planta', 'Flor'] }),
    trazo: () => ({ tipo: 'trazo', titulo: 'Repasa el trazo', letra: 'A' }),
    mecanografia: () => ({ tipo: 'mecanografia', titulo: 'Escribe con el teclado', palabras: ['casa', 'sol'] }),
    numero_bloques: () => ({ tipo: 'numero_bloques', titulo: 'Números con bloques', modo: 'sumar', ejercicios: [{ a: 3, b: 4 }] }),
    mapa_espana: () => ({ tipo: 'mapa_espana', titulo: 'Comunidades de España', modo: 'comunidades', objetivos: ['Galicia', 'Andalucía'] }),
    mapa_mundi: () => ({ tipo: 'mapa_mundi', titulo: 'Países del mundo', paises: ['España', 'Francia'] }),
    carrera_matematica: () => ({ tipo: 'carrera_matematica', titulo: 'Carrera matemática', datos: { difficulty: 1 } }),
    batalla_matematica: () => ({ tipo: 'batalla_matematica', titulo: 'Batalla matemática por turnos', datos: { difficulty: 1 } }),
    tienda_matematica: () => ({ tipo: 'tienda_matematica', titulo: 'La tienda', datos: {} }),
    batalla_fracciones: () => ({ tipo: 'batalla_fracciones', titulo: 'Batalla de fracciones', datos: { difficulty: 1 } }),
    escape_room_matematico: () => ({ tipo: 'escape_room_matematico', titulo: 'Escape room matemático', datos: {} }),
    detective_matematico: () => ({ tipo: 'detective_matematico', titulo: 'Detectives matemáticos', datos: {} }),
    arquitectos: () => ({ tipo: 'arquitectos', titulo: 'Arquitectos', datos: {} }),
    invasion_alienigena: () => ({ tipo: 'invasion_alienigena', titulo: 'Invasión alienígena', datos: { difficulty: 1 } }),
    pizzeria_fracciones: () => ({ tipo: 'pizzeria_fracciones', titulo: 'Pizzería de fracciones', datos: { difficulty: 1 } }),
    numero_misterioso: () => ({ tipo: 'numero_misterioso', titulo: 'Número misterioso', datos: { difficulty: 1 } }),
    salto_unidad: () => ({ tipo: 'salto_unidad', titulo: 'Unidad nueva', descripcion: '', recompensa: 0 }),
    code_blocks: () => ({ tipo: 'code_blocks', titulo: 'Placeta Junior Code', lenguaje: 'placeta_blocks', objetivo_texto: 'Programa a Candela para completar la misión.', ejercicios: structuredClone(CODE_DEFAULT_EXERCISES) })
  };

  const state = {
    title: '', description: '', category: 'General', age: '6-12', difficulty: 'media', reward: 0,
    blocks: [], selected: -1, pane: 'canvas', view: 'activities',
    identity: null, identityKind: 'docente', authorName: '', center: null, centers: [], docenteAprobado: false,
    drafts: [], currentDraftId: null, history: [], historyIndex: -1, previewDevice: 'movil'
  };

  const $ = (id) => document.getElementById(id);
  const F = window.PJStudioFacil;
  let pieza = 'roca', retoAbierto = 0;
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const etiqueta = (clave) => ETIQUETAS[clave] || clave.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
  const nombreTipo = (tipo) => (TYPES.find(([id]) => id === tipo) || [, tipo])[1];
  const iconoTipo = (tipo) => {
    const t = TYPES.find(([id]) => id === tipo);
    return t && t[2].length === 1 ? t[2] : (nombreTipo(tipo) || '?').charAt(0).toUpperCase();
  };
  const categoriaTipo = (tipo) => (TYPES.find(([id]) => id === tipo) || [])[3];
  const colorTipo = (tipo) => COLOR_CATEGORIA[(TYPES.find(([id]) => id === tipo) || [, , , 'Básicos'])[3]] || '#6D28D9';
  const clonar = (valor) => JSON.parse(JSON.stringify(valor));

  function notice(texto, tipo) {
    const el = $('studio-notice');
    el.textContent = texto;
    el.className = 'st-aviso' + (tipo ? ' ' + tipo : '');
  }

  /* ── Identidad y permisos ──────────────────────────────────────── */

  function showGate(titulo, texto) {
    $('access-gate').hidden = false;
    $('studio-menu').hidden = true;
    $('access-gate').innerHTML = `<div class="st-gate-card"><h2>${esc(titulo)}</h2><p>${esc(texto)}</p>
      <div class="st-gate-acciones"><a class="st-btn st-btn-primario" href="/edu/alta">Acceso docente</a><a class="st-btn" href="/edu/centros">Acceso de centro</a></div></div>`;
    $('creator-tools').hidden = true;
  }

  async function loadIdentity() {
    const token = sessionStorage.getItem(SESSION_KEY);
    if (!token) {
      $('identity-status').textContent = 'Acceso reservado a cuentas registradas y aprobadas';
      $('identity').classList.add('needs-login');
      showGate('Inicia sesión para acceder al Studio', 'Solo pueden crear actividades los docentes con alta aprobada y las personas autorizadas de centros activos.');
      return false;
    }
    try {
      const response = await fetch('/api/centros/mi', { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'sesion_no_valida');
      state.identity = data;
      state.authorName = data.nombre || '';
      const centers = (data.organizaciones || []).filter((org) => org.estado === 'activo' && String(org.rol).toLowerCase() === 'administrador');
      state.centers = centers;
      state.docenteAprobado = data.docenteAprobado === true;
      if (!centers.length && !state.docenteAprobado) {
        const pendiente = (data.solicitudes || []).some((solicitud) => solicitud.estado === 'pendiente');
        $('identity-status').textContent = 'Cuenta verificada; falta autorización';
        $('identity').classList.add('needs-login');
        showGate(pendiente ? 'Tu solicitud está pendiente de revisión' : 'Tu cuenta aún no tiene permisos de creación',
          'El Studio se habilitará cuando Placeta Junior apruebe tu alta docente o active el centro y confirme tus permisos.');
        return false;
      }
      if (centers.length) { state.identityKind = 'centro'; state.center = centers[0]; }
      else { state.identityKind = 'docente'; state.center = null; }
      $('access-gate').hidden = true;
      $('studio-menu').hidden = false;
      $('creator-tools').hidden = false;
      paintIdentity(data.email);
      $('identity').classList.add('verified');
      return true;
    } catch (error) {
      if (error.message === 'sesion_no_valida' || error.message === 'no_autenticado') sessionStorage.removeItem(SESSION_KEY);
      $('identity-status').textContent = 'No se pudo verificar la sesión';
      $('identity').classList.add('needs-login');
      showGate('No se pudieron comprobar tus permisos', 'Comprueba tu conexión e inténtalo de nuevo. Si la sesión ha caducado, vuelve a iniciar sesión.');
      return false;
    }
  }

  function paintIdentity(email = '') {
    const nombre = state.identityKind === 'centro' ? state.center?.nombre : (state.authorName || email || 'Docente');
    $('identity-status').textContent = `Autoría: ${nombre}`;
    const opciones = [
      ...(state.docenteAprobado ? [`<option value="docente" ${state.identityKind === 'docente' ? 'selected' : ''}>Docente · ${esc(state.authorName || email || 'mi cuenta')}</option>`] : []),
      ...state.centers.map((centro) => `<option value="centro:${esc(centro.id)}" ${state.identityKind === 'centro' && state.center?.id === centro.id ? 'selected' : ''}>Centro · ${esc(centro.nombre)}</option>`)
    ].join('');
    $('author-scope').innerHTML = opciones;
    $('author-scope').disabled = !opciones;
    $('author-field').hidden = !opciones || (!state.centers.length && state.docenteAprobado);
  }

  // Cambia quién firma la actividad (docente o un centro del que es administrador)
  function setAuthorScope(value) {
    if (value === 'docente') { state.identityKind = 'docente'; state.center = null; }
    else if (value && value.startsWith('centro:')) {
      const id = value.slice(7);
      const centro = state.centers.find((c) => String(c.id) === id);
      if (centro) { state.identityKind = 'centro'; state.center = centro; }
    }
    paintIdentity(state.identity?.email || '');
    touch();
  }

  function draftScope() {
    return state.identityKind === 'centro' && state.center
      ? `centro:${state.center.id}`
      : `docente:${String(state.identity?.email || '').trim().toLowerCase()}`;
  }

  /* ── Borradores (mismo formato que la versión anterior) ────────── */

  function createDraftId() {
    return globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `draft-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function loadDrafts() {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFTS_KEY) || '[]');
      state.drafts = Array.isArray(saved) ? saved : [];
    } catch (error) { state.drafts = []; }
    // Migra un borrador suelto de la versión antigua, si existe
    try {
      const legacy = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (legacy && Array.isArray(legacy.blocks) && !state.drafts.some((d) => d.id === legacy.id)) {
        state.drafts.unshift({ ...legacy, id: legacy.id || createDraftId(), scope: legacy.scope || draftScope(), updatedAt: legacy.updatedAt || new Date().toISOString() });
        localStorage.setItem(DRAFTS_KEY, JSON.stringify(state.drafts));
        localStorage.removeItem(DRAFT_KEY);
      }
    } catch (error) { /* sin borrador antiguo */ }
  }

  function hasContent() {
    return Boolean(state.title.trim() || state.description.trim() || state.blocks.length);
  }

  function snapshot() {
    return {
      id: state.currentDraftId,
      scope: draftScope(),
      title: state.title,
      description: state.description,
      category: state.category,
      age: state.age,
      difficulty: state.difficulty,
      reward: state.reward,
      blocks: state.blocks,
      // Solo el diseño (pequeño): las imágenes por idioma se vuelven a generar al abrir el editor
      miniaturaDiseno: state.miniatura ? state.miniatura.diseno : null,
      miniaturaTitulo: state.miniatura ? state.miniatura.titulo : '',
      updatedAt: new Date().toISOString()
    };
  }

  function saveDraft() {
    if (!state.currentDraftId && !hasContent()) return;
    if (!state.currentDraftId) state.currentDraftId = createDraftId();
    const actual = snapshot();
    state.drafts = [actual, ...state.drafts.filter((d) => d.id !== actual.id)];
    try {
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(state.drafts));
      $('save-state').textContent = `Guardado en este dispositivo · ${new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    } catch (error) {
      $('save-state').textContent = 'No se pudo guardar el borrador en este navegador';
    }
  }

  function restoreDraft(draft) {
    if (!draft) {
      state.currentDraftId = null;
      Object.assign(state, { title: '', description: '', category: 'General', age: '6-12', difficulty: 'media', reward: 0, blocks: [], selected: -1, miniatura: null });
      setTimeout(pintarMiniatura, 0);
    } else {
      state.currentDraftId = draft.id;
      Object.assign(state, {
        title: draft.title || '', description: draft.description || '', category: draft.category || 'General',
        age: draft.age || '6-12', difficulty: draft.difficulty || 'media', reward: Number(draft.reward) || 0,
        blocks: clonar(draft.blocks || []), selected: draft.blocks?.length ? 0 : -1,
        miniatura: draft.miniaturaDiseno ? { diseno: draft.miniaturaDiseno, miniaturas: null, titulo: draft.miniaturaTitulo || '' } : null
      });
      setTimeout(pintarMiniatura, 0);
    }
    resetHistory();
    paintAll();
  }

  function renderSavedActivities() {
    const lista = $('saved-list');
    const ambito = draftScope();
    const borradores = state.drafts.filter((d) => d.scope === ambito)
      .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    $('saved-count').textContent = borradores.length ? `${borradores.length} ${borradores.length === 1 ? 'actividad guardada' : 'actividades guardadas'} en este dispositivo` : '';
    if (!borradores.length) {
      lista.innerHTML = `<li class="st-vacio"><p>Todavía no tienes actividades guardadas.</p><button type="button" class="st-btn st-btn-primario" data-view-go="create">Crear mi primera actividad</button></li>`;
      return;
    }
    lista.innerHTML = borradores.map((d) => `<li class="st-borrador">
        <div class="st-borrador-texto">
          <strong>${esc(d.title?.trim() || 'Actividad sin título')}</strong>
          <small>${(d.blocks || []).length} bloque(s) · ${esc(d.category || 'General')} · actualizada ${esc(new Date(d.updatedAt || Date.now()).toLocaleDateString('es-ES'))}</small>
        </div>
        <div class="st-borrador-acciones">
          <button type="button" class="st-btn st-btn-primario" data-open-draft="${esc(d.id)}">Seguir</button>
          <button type="button" class="st-btn st-btn-peligro" data-delete-draft="${esc(d.id)}">Eliminar</button>
        </div>
      </li>`).join('');
  }

  function openSavedDraft(id) {
    const draft = state.drafts.find((d) => d.id === id && d.scope === draftScope());
    if (!draft) return;
    restoreDraft(draft);
    showStudioView('edit');
  }

  function deleteSavedDraft(id) {
    const draft = state.drafts.find((d) => d.id === id && d.scope === draftScope());
    if (!draft || !window.confirm(`¿Eliminar «${draft.title?.trim() || 'Actividad sin título'}» de este dispositivo?`)) return;
    state.drafts = state.drafts.filter((d) => d.id !== id);
    try { localStorage.setItem(DRAFTS_KEY, JSON.stringify(state.drafts)); } catch (error) { /* ignorar */ }
    if (state.currentDraftId === id) restoreDraft(null);
    renderSavedActivities();
    notice('Actividad eliminada de este dispositivo.', 'ok');
  }

  function newActivity(templateId) {
    const plantilla = templateId ? TEMPLATES.find((t) => t.id === templateId) : null;
    restoreDraft(null);
    if (plantilla) {
      state.title = plantilla.title;
      state.description = plantilla.description;
      state.blocks = clonar(plantilla.blocks).map((b) => (b.tipo === 'code_blocks' && !b.ejercicios.length ? { ...b, ejercicios: clonar(CODE_DEFAULT_EXERCISES).slice(0, 4) } : b));
      state.category = plantilla.cat === 'Inglés' ? 'Lengua' : plantilla.cat; state.age = plantilla.age;
      state.selected = 0;
      resetHistory();
    }
    saveDraft();
    paintAll();
    showStudioView('edit');
    showEditorPane('canvas');
  }

  /* ── Vistas ────────────────────────────────────────────────────── */

  function showStudioView(name) {
    state.view = name;
    document.querySelectorAll('[data-studio-panel]').forEach((panel) => { panel.hidden = panel.dataset.studioPanel !== name; });
    document.querySelectorAll('[data-studio-view]').forEach((tab) => {
      const on = tab.dataset.studioView === name;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    if (name === 'create') paintTemplates();
    if (name === 'activities') renderSavedActivities();
  }

  function showEditorPane(name) {
    state.pane = name;
    document.querySelectorAll('[data-editor-view]').forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.editorView === name)));
    document.querySelectorAll('[data-editor-pane]').forEach((pane) => pane.classList.toggle('active', pane.dataset.editorPane === name));
  }

  /* ── Plantillas ────────────────────────────────────────────────── */

  let filtroPlantillas = { cat: '', q: '' };
  const COLOR_PLANTILLA = { 'Matemáticas': '#2E7BEF', 'Lengua': '#E8590C', 'Ciencias': '#2B9348', 'Geografía': '#E03131', 'Inglés': '#D6336C', 'Lógica': '#BE4BDB', 'Pensamiento computacional': '#6D28D9' };
  function paintTemplates() {
    const cats = [...new Set(TEMPLATES.map((t) => t.cat))];
    const q = filtroPlantillas.q.toLowerCase();
    const lista = TEMPLATES.filter((t) => (!filtroPlantillas.cat || t.cat === filtroPlantillas.cat) && (!q || `${t.title} ${t.description} ${t.cat}`.toLowerCase().includes(q)));
    $('templates').innerHTML = `<div class="sg-filtros">
        <input type="search" id="sg-buscar" placeholder="Busca: sumas, animales, inglés…" value="${esc(filtroPlantillas.q)}" aria-label="Buscar plantilla" />
        <div class="sg-chips" role="group" aria-label="Asignaturas">${['', ...cats].map((c) => `<button type="button" data-sg-cat="${esc(c)}" aria-pressed="${c === filtroPlantillas.cat}">${esc(c || 'Todas')}</button>`).join('')}</div>
      </div>
      <div class="sg-galeria">
        <button type="button" class="sg-tarjeta sg-blanco" data-sg-blanco><span class="sg-mini"><span class="sg-ico">＋</span></span><strong>En blanco</strong><small>Empieza desde cero</small></button>
        ${lista.map((t) => `<article class="sg-tarjeta template-art" style="--c:${COLOR_PLANTILLA[t.cat] || '#6D28D9'}">
          <button type="button" class="sg-usar" data-template="${esc(t.id)}" aria-label="Usar la plantilla ${esc(t.title)}">
            <span class="sg-mini"><span class="sg-ico" aria-hidden="true">${t.icon}</span><span class="sg-edad">${esc(t.age)} años</span></span>
            <strong>${esc(t.title)}</strong><small>${esc(t.description)}</small>
          </button>
          <div class="sg-acciones"><span class="sg-cat">${esc(t.cat)}</span><button type="button" class="sg-ver" data-sg-ver="${esc(t.id)}">Ver cómo queda</button></div>
        </article>`).join('')}
      </div>${lista.length ? '' : '<p class="st-ayuda">No hay plantillas con esa búsqueda. Prueba otra palabra o empieza en blanco.</p>'}`;
  }
  function verPlantilla(id) {
    const t = TEMPLATES.find((x) => x.id === id); if (!t) return;
    const bloques = clonar(t.blocks).map((b) => (b.tipo === 'code_blocks' && !b.ejercicios.length ? { ...b, ejercicios: clonar(CODE_DEFAULT_EXERCISES).slice(0, 4) } : b));
    try { sessionStorage.setItem('pj-preview-activity', JSON.stringify({ id: 'vista-previa-studio', titulo: t.title, descripcion: t.description, categoria: t.cat, tipo: bloques[0].tipo, contenido: { version: 2, bloques } })); } catch (e) { return; }
    $('preview-frame').src = `/preview.html?vista=${Date.now()}`;
    $('preview-dialog').showModal();
  }

  /* ── Paleta de tipos ───────────────────────────────────────────── */

  function paintPalette() {
    const categorias = [...new Set(TYPES.map((t) => t[3]))];
    $('palette').innerHTML = `<div class="st-pal-tools">
        <label class="st-pal-buscar"><span class="visually-hidden">Buscar tipo</span><input id="palette-search" type="search" placeholder="Busca un tipo…" autocomplete="off" /></label>
        <select id="palette-category" aria-label="Filtrar por categoría"><option value="all">Todas las categorías</option>${categorias.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select>
      </div>
      <p class="st-pal-cuenta" id="palette-count" aria-live="polite"></p>
      <div class="st-pal-lista" id="palette-items"></div>`;
    filterPalette();
  }

  function filterPalette() {
    const texto = ($('palette-search')?.value || '').trim().toLowerCase();
    const cat = $('palette-category')?.value || 'all';
    const visibles = TYPES.filter(([id, nombre, , category]) => (cat === 'all' || category === cat) && (!texto || nombre.toLowerCase().includes(texto) || id.includes(texto)));
    $('palette-items').innerHTML = visibles.map(([id, nombre, , category]) => `<button type="button" class="st-pal-item" data-type="${esc(id)}" data-category="${esc(category)}">
        <span class="st-pal-icono" style="background:${colorTipo(id)}">${F.icono(id, category)}</span>
        <span class="st-pal-texto"><strong>${esc(nombre)}</strong><small>${esc(category)}</small></span>
        <span class="st-pal-mas" aria-hidden="true">+</span>
      </button>`).join('');
    $('palette-count').textContent = `${visibles.length} tipo(s)`;
  }

  /* ── Lienzo: bloques de la actividad ───────────────────────────── */

  function resumenBloque(block) {
    if (block.tipo === 'code_blocks') return `${(block.ejercicios || []).length} reto(s) de programación`;
    if (block.tipo === 'texto') return block.contenido ? 'Texto escrito' : 'Texto vacío';
    if (block.tipo === 'salto_unidad') return `Recompensa: ${Number(block.recompensa) || 0} Pz`;
    const n = contarItems(block);
    return n ? `${n} ${n === 1 ? 'elemento' : 'elementos'}` : 'Sin contenido todavía';
  }

  function contarItems(block) {
    switch (block.tipo) {
      case 'test': return (block.preguntas || []).length;
      case 'relacionar': return (block.pares || []).filter((p) => p.izq && p.der).length;
      case 'completar': return (block.frases || []).filter((f) => f.texto && f.respuesta).length;
      case 'ordenar': return (block.items || []).filter(Boolean).length;
      case 'sopa_letras': return (block.palabras || []).filter(Boolean).length;
      case 'code_blocks': return (block.ejercicios || []).length;
      case 'texto': case 'salto_unidad': return 0;
      case 'secuencia_visual': return (block.items || []).filter(Boolean).length;
      case 'trazo': return block.letra ? 1 : 0;
      case 'mecanografia': return (block.palabras || []).filter(Boolean).length;
      case 'numero_bloques': return (block.ejercicios || []).length;
      case 'mapa_espana': return (block.objetivos || []).filter(Boolean).length;
      case 'mapa_mundi': return (block.paises || []).filter(Boolean).length;
      case 'carrera_matematica': case 'batalla_matematica': case 'tienda_matematica': case 'batalla_fracciones': case 'escape_room_matematico': case 'detective_matematico': case 'arquitectos': case 'invasion_alienigena': case 'pizzeria_fracciones': case 'numero_misterioso': return 1;
      default: {
        const datos = block.datos || {};
        if (PRIMARY_DEFAULTS[block.tipo]) { const lista = Object.values(datos).find((v) => Array.isArray(v) && v.length); return Number(datos.cantidad) || (lista ? lista.length : 1); }
        const primera = Object.values(datos).find(Array.isArray);
        return primera ? primera.length : 0;
      }
    }
  }

  function tarjetaBloque(block, index) {
    const seleccionado = index === state.selected;
    return `<article class="st-card${seleccionado ? ' selected' : ''}${block.tipo === 'salto_unidad' ? ' unit-break' : ''}" data-index="${index}" style="--c:${colorTipo(block.tipo)}">
      <button type="button" class="st-card-main" data-select="${index}" aria-pressed="${seleccionado}">
        <span class="st-card-num">${index + 1}</span>
        <span class="st-card-icono" style="background:${colorTipo(block.tipo)}">${F.icono(block.tipo, categoriaTipo(block.tipo))}</span>
        <span class="st-card-texto"><strong>${esc(block.titulo || nombreTipo(block.tipo))}</strong><small>${esc(nombreTipo(block.tipo))} · ${esc(resumenBloque(block))}</small></span>
      </button>
      <div class="st-card-acciones">
        <button type="button" class="st-mini" data-move="${index}" data-offset="-1" aria-label="Subir bloque" ${index === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="st-mini" data-move="${index}" data-offset="1" aria-label="Bajar bloque" ${index === state.blocks.length - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" class="st-mini" data-duplicate="${index}" aria-label="Duplicar bloque">⧉</button>
        <button type="button" class="st-mini peligro" data-remove="${index}" aria-label="Quitar bloque">×</button>
      </div>
    </article>`;
  }

  function paintCanvas() {
    const lienzo = $('canvas');
    lienzo.innerHTML = state.blocks.map(tarjetaBloque).join('');
    $('canvas-empty').hidden = state.blocks.length > 0;
    const total = state.blocks.reduce((sum, b) => sum + contarItems(b), 0);
    $('canvas-summary').textContent = state.blocks.length
      ? `${state.blocks.length} bloque(s) · ${total} elemento(s) · recompensa ${state.reward} Pz`
      : 'Aún no hay bloques';
    $('undo-action').disabled = state.historyIndex <= 0;
    $('redo-action').disabled = state.historyIndex >= state.history.length - 1;
  }

  /* ── Operaciones sobre bloques ─────────────────────────────────── */

  function resetHistory() {
    state.history = [];
    state.historyIndex = -1;
    recordHistory();
  }

  function recordHistory() {
    const foto = clonar({ blocks: state.blocks, selected: state.selected, title: state.title, description: state.description, reward: state.reward });
    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push(foto);
    if (state.history.length > 50) state.history.shift();
    state.historyIndex = state.history.length - 1;
  }

  function restoreHistory(index) {
    if (index < 0 || index >= state.history.length) return;
    state.historyIndex = index;
    const foto = clonar(state.history[index]);
    Object.assign(state, { blocks: foto.blocks, selected: foto.selected, title: foto.title, description: foto.description, reward: foto.reward });
    paintAll();
    saveDraft();
  }

  // Cambio estructural: guarda en el historial, borrador y repinta
  function touch() {
    recordHistory();
    saveDraft();
    paintAll();
  }

  function addBlock(tipo, indice = state.blocks.length) {
    if (!DEFAULTS[tipo]) return;
    state.blocks.splice(indice, 0, DEFAULTS[tipo]());
    state.selected = indice;
    showEditorPane('inspector');
    touch();
    notice(`Añadido: ${nombreTipo(tipo)}.`, 'ok');
  }

  function duplicateBlock(index) {
    if (!state.blocks[index]) return;
    state.blocks.splice(index + 1, 0, clonar(state.blocks[index]));
    state.selected = index + 1;
    touch();
  }

  function moveBlock(index, offset) {
    const destino = index + offset;
    if (destino < 0 || destino >= state.blocks.length) return;
    [state.blocks[index], state.blocks[destino]] = [state.blocks[destino], state.blocks[index]];
    state.selected = destino;
    touch();
  }

  function removeBlock(index) {
    state.blocks.splice(index, 1);
    state.selected = state.blocks.length ? Math.min(index, state.blocks.length - 1) : -1;
    touch();
  }

  function addUnitBreak() {
    const numero = state.blocks.filter((b) => b.tipo === 'salto_unidad').length + 2;
    const indice = state.selected >= 0 ? state.selected + 1 : state.blocks.length;
    state.blocks.splice(indice, 0, { tipo: 'salto_unidad', titulo: `Unidad ${numero}`, descripcion: '', recompensa: 0 });
    state.selected = indice;
    touch();
  }

  /* ── Editor por esquema: campos a partir de la forma de los datos ─ */

  function camino(raiz, ruta) {
    return ruta.split('.').reduce((obj, parte) => (obj == null ? undefined : obj[parte]), raiz);
  }

  function escribirCamino(raiz, ruta, valor) {
    const partes = ruta.split('.');
    let obj = raiz;
    partes.slice(0, -1).forEach((parte, i) => {
      if (obj[parte] == null) obj[parte] = /^\d+$/.test(partes[i + 1]) ? [] : {};
      obj = obj[parte];
    });
    obj[partes[partes.length - 1]] = valor;
  }

  function vacioComo(valor) {
    if (typeof valor === 'string') return '';
    if (typeof valor === 'number') return 0;
    if (typeof valor === 'boolean') return false;
    if (Array.isArray(valor)) return [];
    if (valor && typeof valor === 'object') return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, vacioComo(v)]));
    return '';
  }

  // Elemento nuevo para una lista: ejemplo del mismo tipo de bloque, o una plantilla conocida
  function elementoNuevo(bloque, ruta) {
    const clave = ruta.split('.').pop();
    const conForma = F.nuevo(bloque.tipo, clave);
    if (conForma) return conForma;
    if (ELEMENTO[clave]) return ELEMENTO[clave]();
    const ejemplo = DEFAULTS[bloque.tipo] ? camino(DEFAULTS[bloque.tipo](), ruta.replace(/\.\d+/g, '.0')) : undefined;
    if (Array.isArray(ejemplo) && ejemplo.length) return vacioComo(ejemplo[0]);
    if (ejemplo && typeof ejemplo === 'object') return vacioComo(ejemplo);
    return '';
  }

  function campoEscalar(valor, ruta, clave) {
    const etq = etiqueta(clave);
    if (typeof valor === 'boolean') {
      return `<label class="st-check"><input type="checkbox" data-path="${esc(ruta)}" data-kind="bool" ${valor ? 'checked' : ''} /><span>${esc(etq)}</span></label>`;
    }
    if (typeof valor === 'number') {
      return `<label class="st-campo"><span>${esc(etq)}</span><input type="number" step="any" data-path="${esc(ruta)}" data-kind="number" value="${esc(valor)}" /></label>`;
    }
    const texto = String(valor ?? '');
    if (LARGO.has(clave) || texto.length > 70) {
      return `<label class="st-campo"><span>${esc(etq)}</span><textarea rows="3" data-path="${esc(ruta)}" data-kind="text">${esc(texto)}</textarea></label>`;
    }
    return `<label class="st-campo"><span>${esc(etq)}</span><input type="text" data-path="${esc(ruta)}" data-kind="text" value="${esc(texto)}" /></label>`;
  }

  function listaEscalar(lista, ruta, clave) {
    const numeros = lista.every((v) => typeof v === 'number');
    const filas = lista.map((v, i) => `<div class="st-fila">
        <input type="${numeros ? 'number' : 'text'}" data-path="${esc(ruta)}.${i}" data-kind="${numeros ? 'number' : 'text'}" value="${esc(v)}" aria-label="${esc(etiqueta(clave))} ${i + 1}" />
        <button type="button" class="st-mini peligro" data-remove-row="${esc(ruta)}" data-index="${i}" aria-label="Quitar">×</button>
      </div>`).join('');
    return `<fieldset class="st-grupo"><legend>${esc(etiqueta(clave))}</legend>${filas || '<p class="st-ayuda">Sin elementos todavía.</p>'}
      <button type="button" class="st-btn st-btn-suave" data-add-row="${esc(ruta)}" data-kind="${numeros ? 'number' : 'text'}">+ Añadir</button></fieldset>`;
  }

  function listaCoordenadas(lista, ruta, clave) {
    const filas = lista.map((p, i) => `<div class="st-fila st-fila-par">
        <label><span>x</span><input type="number" data-path="${esc(ruta)}.${i}.0" data-kind="number" value="${esc(p[0])}" /></label>
        <label><span>y</span><input type="number" data-path="${esc(ruta)}.${i}.1" data-kind="number" value="${esc(p[1])}" /></label>
        <button type="button" class="st-mini peligro" data-remove-row="${esc(ruta)}" data-index="${i}" aria-label="Quitar casilla">×</button>
      </div>`).join('');
    return `<fieldset class="st-grupo"><legend>${esc(etiqueta(clave))}</legend>${filas}
      <button type="button" class="st-btn st-btn-suave" data-add-row="${esc(ruta)}" data-kind="pair">+ Añadir casilla</button></fieldset>`;
  }

  function listaObjetos(lista, ruta, clave) {
    const singular = etiqueta(clave).replace(/s$/, '');
    const tarjetas = lista.map((item, i) => `<fieldset class="st-item">
        <legend>${esc(singular)} ${i + 1}</legend>
        ${camposDe(item, `${ruta}.${i}`)}
        <button type="button" class="st-btn st-btn-peligro st-btn-pequeno" data-remove-row="${esc(ruta)}" data-index="${i}">Quitar</button>
      </fieldset>`).join('');
    return `<div class="st-repetir">${tarjetas}
      <button type="button" class="st-btn st-btn-suave" data-add-row="${esc(ruta)}" data-kind="object">+ Añadir ${esc(singular.toLowerCase())}</button></div>`;
  }

  function listaOpciones(item, ruta) {
    // Pregunta de test: opciones con la correcta marcada por radio
    const filas = item.opciones.map((texto, i) => `<div class="st-fila">
        <label class="st-correcta"><input type="radio" name="correcta-${esc(ruta)}" data-option-correct="${i}" data-path="${esc(ruta)}.correcta" data-kind="radio" value="${i}" ${Number(item.correcta) === i ? 'checked' : ''} aria-label="Marcar como correcta la opción ${i + 1}" /><span class="st-correcta-marca" aria-hidden="true"></span></label>
        <input type="text" data-path="${esc(ruta)}.opciones.${i}" data-kind="text" value="${esc(texto)}" aria-label="Opción ${i + 1}" />
        <button type="button" class="st-mini peligro" data-option-delete="${esc(ruta)}" data-index="${i}" aria-label="Quitar opción">×</button>
      </div>`).join('');
    return `<fieldset class="st-grupo st-opciones"><legend>Opciones · marca la correcta</legend>${filas}
      <button type="button" class="st-btn st-btn-suave" data-option-add="${esc(ruta)}">+ Añadir opción</button></fieldset>`;
  }

  const tipoActual = () => state.blocks[state.selected]?.tipo;
  function campoElegir(valor, ruta, clave, lista) {
    const numero = typeof lista[0][0] === 'number';
    return `<label class="st-campo"><span>${esc(clave === 'modo' ? 'Qué tiene que hacer' : etiqueta(clave))}</span><select data-path="${esc(ruta)}" data-kind="${numero ? 'number' : 'text'}">${lista.map(([v, t]) => `<option value="${esc(v)}"${String(valor) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  }

  // Campos de un objeto (sin claves ocultas), según su forma
  function camposDe(obj, ruta) {
    const salida = [];
    const tieneOpciones = Array.isArray(obj.opciones) && typeof obj.correcta === 'number';
    Object.keys(obj).forEach((clave) => {
      const lista = F.opciones(tipoActual(), clave);
      if (lista) { salida.push(campoElegir(obj[clave], ruta ? `${ruta}.${clave}` : clave, clave, lista)); return; }
      if (OCULTAS.has(clave)) return;
      if (!ruta && clave === 'titulo') return;
      if (tieneOpciones && (clave === 'opciones' || clave === 'correcta')) return;
      const valor = obj[clave];
      const rutaClave = ruta ? `${ruta}.${clave}` : clave;
      if (Array.isArray(valor)) {
        if (F.nuevo(tipoActual(), clave) && valor.every((v) => v && typeof v === 'object')) salida.push(listaObjetos(valor, rutaClave, clave));
        else if (valor.every((v) => typeof v === 'string' || typeof v === 'number')) salida.push(listaEscalar(valor, rutaClave, clave));
        else if (valor.every((v) => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number'))) salida.push(listaCoordenadas(valor, rutaClave, clave));
        else if (valor.every((v) => v && typeof v === 'object' && !Array.isArray(v))) salida.push(listaObjetos(valor, rutaClave, clave));
        // Listas combinadas: cada elemento con sus propios controles, nunca código
        else salida.push(`<fieldset class="st-grupo"><legend>${esc(etiqueta(clave))}</legend>${valor.map((v, i) => (Array.isArray(v) ? listaEscalar(v, `${rutaClave}.${i}`, clave) : v && typeof v === 'object' ? camposDe(v, `${rutaClave}.${i}`) : campoEscalar(v, `${rutaClave}.${i}`, clave))).join('')}</fieldset>`);
      } else if (valor && typeof valor === 'object') {
        salida.push(`<fieldset class="st-grupo"><legend>${esc(etiqueta(clave))}</legend>${camposDe(valor, rutaClave)}</fieldset>`);
      } else {
        salida.push(campoEscalar(valor, rutaClave, clave));
      }
    });
    if (tieneOpciones) salida.unshift(listaOpciones(obj, ruta));
    return salida.join('');
  }

  function codigoPanel(block, index) {
    const ejercicios = block.ejercicios || [];
    const lib = window.PJRetos ? window.PJRetos.lista() : [];
    const miniaturas = ejercicios.map((ex, i) => `<li class="st-mini-reto">
        <span class="st-mini-svg">${window.PJRetos ? window.PJRetos.miniTablero(ex, { alt: `Tablero del reto ${i + 1}` }) : ''}</span>
        <span><strong>${i + 1}. ${esc(ex.titulo || 'Reto sin título')}</strong><small>${esc(window.PJRetos ? window.PJRetos.resumen(ex) : '')}</small></span>
      </li>`).join('');
    const opciones = lib.length
      ? lib.map((set) => `<option value="${esc(set.id)}">${esc(set.titulo || 'Sin título')} · ${set.ejercicios.length} reto(s)</option>`).join('')
      : '<option value="">Aún no tienes conjuntos guardados</option>';
    return `<section class="st-codigo">
      <p class="st-ayuda">Cada reto es un tablero con bloques. Los alumnos los juegan en orden.</p>
      ${ejercicios.map((ex, i) => editorReto(ex, i)).join('')}
      <button type="button" class="st-btn st-btn-primario" data-reto-nuevo>+ Añadir reto</button>
      <a class="st-btn" href="/edu/code" target="_blank" rel="noopener">Abrir editor visual de retos</a>
      <div class="st-importar">
        <label class="st-campo"><span>Traer un conjunto de Retos Code</span>
          <select id="code-import-select"${lib.length ? '' : ' disabled'}>${opciones}</select></label>
        <div class="st-acciones-fila">
          <button type="button" class="st-btn" data-code-import="replace"${lib.length ? '' : ' disabled'}>Reemplazar retos</button>
          <button type="button" class="st-btn" data-code-import="append"${lib.length ? '' : ' disabled'}>Añadir al final</button>
        </div>
      </div>
    </section>`;
  }

  function editorReto(ex, i) {
    const catalogo = { avanzar: 'Avanzar', retroceder: 'Retroceder', girar: 'Girar', girar_180: 'Girar 180°', saltar: 'Saltar', repetir: 'Repetir', si: 'Si…', repetir_hasta: 'Hasta la meta', sonido: 'Sonido' };
    const usa = ex.bloques_permitidos || [];
    return `<details class="sf-reto" data-ver-reto="${i}"${i === retoAbierto ? ' open' : ''}><summary>Reto ${i + 1} · ${esc(ex.titulo || 'sin título')}</summary>
      ${campoEscalar(ex.titulo || '', `ejercicios.${i}.titulo`, 'titulo')}
      ${campoEscalar(ex.objetivo_texto || '', `ejercicios.${i}.objetivo_texto`, 'objetivo_texto')}
      ${i === retoAbierto ? F.tablero(ex, i, pieza) : ''}
      <fieldset class="st-grupo"><legend>Bloques que puede usar</legend><div class="sf-chips">${Object.entries(catalogo).map(([k, t]) => `<label><input type="checkbox" data-permite="${k}" data-reto="${i}"${usa.includes(k) ? ' checked' : ''}> ${t}</label>`).join('')}</div></fieldset>
      <button type="button" class="st-btn st-btn-peligro st-btn-pequeno" data-reto-quitar="${i}">Quitar este reto</button></details>`;
  }
  function cambiarReto(fn) {
    const block = state.blocks[state.selected];
    if (!block || block.tipo !== 'code_blocks') return;
    block.ejercicios = block.ejercicios || [];
    if (fn(block.ejercicios) !== false) touch();
  }
  function vincularRetos() {
    const zona = $('inspector-content');
    zona.addEventListener('click', (e) => {
      const p = e.target.closest('[data-pieza]'), c = e.target.closest('[data-celda]'), q = e.target.closest('[data-reto-quitar]'), s = e.target.closest('[data-ver-reto] > summary');
      if (p) { pieza = p.dataset.pieza; zona.querySelectorAll('[data-pieza]').forEach((b) => b.setAttribute('aria-pressed', String(b === p))); }
      if (c) { const [x, y] = c.dataset.celda.split(',').map(Number); cambiarReto((l) => F.colocar(l[Number(c.dataset.reto)], pieza, x, y)); }
      if (s) { e.preventDefault(); const i = Number(s.parentElement.dataset.verReto); retoAbierto = retoAbierto === i ? -1 : i; paintInspector(); }
      if (q && window.confirm('¿Quitar este reto?')) cambiarReto((l) => { l.splice(Number(q.dataset.retoQuitar), 1); });
      if (e.target.closest('[data-reto-nuevo]')) cambiarReto((l) => {
        if (l.length >= 12) { notice('Este bloque ya tiene 12 retos.', 'error'); return false; }
        l.push({ identificador: `PJC-${Date.now().toString(36).toUpperCase()}`, etapa: 'Primaria', dificultad: 'Inicial', titulo: 'Reto nuevo', objetivo_texto: 'Lleva a Candela hasta la estrella.', bloques_permitidos: ['avanzar', 'girar'], escenario: { ancho: 5, alto: 4, obstaculos: [], monedas: [] }, inicio: { x: 0, y: 1, direccion: 'derecha' }, objetivo: { posicion: { x: 4, y: 1 } } });
        retoAbierto = l.length - 1;
      });
    });
    zona.addEventListener('change', (e) => {
      const el = e.target, i = Number(el.dataset.reto);
      if (el.dataset.medida) cambiarReto((l) => F.medida(l[i], el.dataset.medida, el.value));
      if (el.hasAttribute('data-direccion')) cambiarReto((l) => { l[i].inicio = { ...(l[i].inicio || { x: 0, y: 0 }), direccion: el.value }; });
      if (el.dataset.permite) cambiarReto((l) => {
        const s = new Set(l[i].bloques_permitidos || []); if (el.checked) s.add(el.dataset.permite); else s.delete(el.dataset.permite);
        if (!s.size) { s.add('avanzar'); notice('Cada reto necesita al menos un bloque.', 'error'); }
        l[i].bloques_permitidos = [...s];
      });
    });
    F.arrastrable(zona, '[data-pieza]', {
      destino: (n) => n && n.closest('[data-celda]'),
      soltar: (origen, celda) => { pieza = origen.dataset.pieza; const [x, y] = celda.dataset.celda.split(',').map(Number); cambiarReto((l) => F.colocar(l[Number(celda.dataset.reto)], pieza, x, y)); }
    });
    F.arrastrable($('palette'), '[data-type]', {
      destino: (n) => n && (n.closest('.st-card') || n.closest('.st-lienzo') || n.closest('[data-editor-view="canvas"]')),
      soltar: (origen, marca) => { addBlock(origen.dataset.type, marca.matches('.st-card') ? Number(marca.dataset.index) : state.blocks.length); showEditorPane('canvas'); }
    });
    F.arrastrable($('canvas'), '.st-card', {
      destino: (n) => n && n.closest('.st-card'),
      soltar: (origen, marca) => { const de = Number(origen.dataset.index), a = Number(marca.dataset.index); if (de !== a) moveBlock(de, a - de); }
    });
  }

  function paintInspector() {
    const contenedor = $('inspector-content');
    const block = state.blocks[state.selected];
    if (!block) {
      contenedor.innerHTML = `<div class="st-vacio-editor"><p><strong>Selecciona un bloque</strong></p><p>Toca un bloque de la actividad para editar su contenido aquí.</p></div>`;
      return;
    }
    const cabecera = `<header class="inspector-type-card type-${esc(block.tipo)} st-tipo" style="--c:${colorTipo(block.tipo)}">
        <span class="st-card-icono" style="background:${colorTipo(block.tipo)}">${F.icono(block.tipo, categoriaTipo(block.tipo))}</span>
        <div><strong>${esc(nombreTipo(block.tipo))}</strong><small>${esc(ayudaTipo(block.tipo))}</small></div>
      </header>`;
    const titulo = `<label class="st-campo"><span>Título del bloque</span><input type="text" data-path="titulo" data-kind="text" value="${esc(block.titulo || '')}" /></label>`;
    let cuerpo;
    if (block.tipo === 'code_blocks') cuerpo = codigoPanel(block, state.selected);
    else if (block.tipo === 'texto') cuerpo = campoEscalar(block.contenido || '', 'contenido', 'contenido');
    else if (block.tipo === 'salto_unidad') cuerpo = campoEscalar(block.descripcion || '', 'descripcion', 'descripcion') + campoEscalar(block.recompensa || 0, 'recompensa', 'recompensa');
    else cuerpo = camposDe(block, '');
    contenedor.innerHTML = `${cabecera}${titulo}${cuerpo}`;
  }

  function ayudaTipo(tipo) {
    if (tipo === 'code_blocks') return 'Retos con bloques tipo Scratch: avanzar, girar, repetir y decidir.';
    if (tipo === 'texto') return 'Explica una idea antes de la actividad.';
    if (tipo === 'test') return 'Una pregunta con varias opciones. Marca la correcta.';
    if (tipo === 'salto_unidad') return 'Separa la actividad en partes con su propia recompensa.';
    if (PRIMARY_HELP[tipo]) return PRIMARY_HELP[tipo];
    if (/matematic|fracciones|arquitectos|invasion|misterioso/.test(tipo)) return 'Juego listo para usar: las preguntas se generan solas.';
    if (/^mapa/.test(tipo)) return 'Escribe en castellano los lugares que hay que localizar.';
    return 'Completa los datos del bloque.';
  }

  // Cambio de un campo de texto o número: no añade historial por cada tecla
  function actualizarCampo(elemento) {
    const block = state.blocks[state.selected];
    if (!block) return;
    const ruta = elemento.dataset.path;
    if (!ruta) return;
    let valor;
    if (elemento.dataset.kind === 'bool') valor = elemento.checked;
    else if (elemento.dataset.kind === 'number') valor = elemento.value === '' ? 0 : Number(elemento.value);
    else if (elemento.dataset.kind === 'radio') valor = Number(elemento.value);
    else valor = elemento.value;
    escribirCamino(block, ruta, valor);
    if (ruta === 'titulo') { paintCanvas(); }
    saveDraft();
  }

  function cambioCampo(elemento) {
    actualizarCampo(elemento);
    if (elemento.dataset.kind === 'radio' || elemento.type === 'checkbox') paintInspector();
    recordHistory();
    paintCanvas();
  }

  function anadirFila(ruta, tipo) {
    const block = state.blocks[state.selected];
    if (!block) return;
    const lista = camino(block, ruta) || [];
    let nuevo;
    if (tipo === 'pair') nuevo = [0, 0];
    else if (tipo === 'number') nuevo = 0;
    else if (tipo === 'text') nuevo = '';
    else nuevo = elementoNuevo(block, ruta);
    if (!Array.isArray(camino(block, ruta))) escribirCamino(block, ruta, lista);
    camino(block, ruta).push(nuevo);
    touch();
  }

  function quitarFila(ruta, indice) {
    const block = state.blocks[state.selected];
    const lista = block && camino(block, ruta);
    if (!Array.isArray(lista)) return;
    lista.splice(Number(indice), 1);
    touch();
  }

  function anadirOpcion(ruta) {
    const block = state.blocks[state.selected];
    const pregunta = block && camino(block, ruta);
    if (!pregunta || !Array.isArray(pregunta.opciones)) return;
    pregunta.opciones.push('');
    touch();
  }

  function quitarOpcion(ruta, indice) {
    const block = state.blocks[state.selected];
    const pregunta = block && camino(block, ruta);
    if (!pregunta || !Array.isArray(pregunta.opciones) || pregunta.opciones.length <= 2) {
      notice('Una pregunta necesita al menos dos opciones.', 'error');
      return;
    }
    pregunta.opciones.splice(Number(indice), 1);
    if (pregunta.correcta >= pregunta.opciones.length) pregunta.correcta = 0;
    touch();
  }

  /* ── Importar retos de Code desde la biblioteca de Retos ───────── */

  function importarRetos(modo) {
    const block = state.blocks[state.selected];
    if (!block || block.tipo !== 'code_blocks') return;
    const id = $('code-import-select') ? $('code-import-select').value : '';
    const conjunto = window.PJRetos ? window.PJRetos.lista().find((c) => c.id === id) : null;
    if (!conjunto || !Array.isArray(conjunto.ejercicios) || !conjunto.ejercicios.length) {
      notice('Elige un conjunto de Retos Code para importar.', 'error');
      return;
    }
    const copias = clonar(conjunto.ejercicios).slice(0, 12);
    if (modo === 'replace') {
      if (!window.confirm(`¿Reemplazar los retos actuales por «${conjunto.titulo || 'Sin título'}»?`)) return;
      block.ejercicios = copias;
    } else {
      const hueco = 12 - (block.ejercicios || []).length;
      if (hueco <= 0) { notice('Este bloque ya tiene 12 retos.', 'error'); return; }
      block.ejercicios = (block.ejercicios || []).concat(copias.slice(0, hueco));
    }
    notice(`Retos importados desde «${conjunto.titulo || 'Sin título'}».`, 'ok');
    touch();
  }

  function paintAll() {
    $('meta-title').value = state.title;
    $('meta-description').value = state.description;
    $('meta-category').value = state.category;
    $('meta-age').value = state.age;
    $('meta-difficulty').value = state.difficulty;
    $('meta-reward').value = state.reward;
    paintCanvas();
    paintInspector();
  }

  /* ── Vista previa en diálogo con el reproductor real ───────────── */

  function contenidoActividad() {
    return { version: 2, bloques: clonar(state.blocks.filter((b) => b.tipo !== 'salto_unidad')) };
  }

  function abrirVistaPrevia() {
    if (!state.blocks.some(tieneContenido)) {
      notice('Añade al menos un bloque con contenido para ver la vista previa.', 'error');
      return;
    }
    try {
      sessionStorage.setItem('pj-preview-activity', JSON.stringify({
        id: 'vista-previa-studio',
        titulo: state.title.trim() || 'Actividad sin título',
        descripcion: state.description.trim(),
        tipo: state.blocks[0].tipo,
        contenido: contenidoActividad()
      }));
    } catch (error) {
      notice('No se pudo preparar la vista previa en este navegador.', 'error');
      return;
    }
    const previewDialog = $('preview-dialog');
    $('preview-frame').src = `/preview.html?vista=${Date.now()}`;
    previewDialog.showModal();
  }

  function closePreview() {
    $('preview-frame').src = 'about:blank';
  }

  function cambiarDispositivo(dispositivo) {
    state.previewDevice = dispositivo;
    const anchos = { movil: '390px', tableta: '820px', escritorio: '100%' };
    $('preview-stage').style.setProperty('--ancho', anchos[dispositivo] || '100%');
    document.querySelectorAll('[data-device]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.device === dispositivo)));
  }

  /* ── Envío a revisión (mismo contrato de API) ──────────────────── */

  function tieneContenido(block) {
    if (block.tipo === 'texto') return Boolean(String(block.contenido || '').trim());
    if (block.tipo === 'code_blocks') return (block.ejercicios || []).length > 0;
    return contarItems(block) > 0;
  }

  function contarTodo() {
    return state.blocks.reduce((total, block) => total + contarItems(block), 0);
  }

  function errorDeValidacion() {
    if (!state.title.trim() || state.title.trim().length < 3 || !state.description.trim() || state.description.trim().length < 10) {
      return 'Completa un título (mínimo 3 caracteres) y una descripción (mínimo 10).';
    }
    if (!state.blocks.length || !contarTodo()) return 'Añade bloques con contenido antes de enviar.';
    const sinContenido = state.blocks.find((b) => b.tipo !== 'salto_unidad' && contarItems(b) === 0 && b.tipo !== 'texto' && b.tipo !== 'code_blocks');
    if (sinContenido) return `El bloque «${sinContenido.titulo || nombreTipo(sinContenido.tipo)}» no tiene contenido todavía.`;
    const reparto = state.blocks.filter((b) => b.tipo === 'salto_unidad').reduce((s, b) => s + (Number(b.recompensa) || 0), 0);
    if (reparto > state.reward) return 'Las recompensas de las unidades superan el presupuesto total de Pz.';
    return '';
  }

  // Miniatura de la actividad (editor de marca en todos los idiomas)
  function pintarMiniatura() {
    const img = $('meta-mini'), btn = $('meta-mini-btn'); if (!img || !btn) return;
    const m = state.miniatura && state.miniatura.miniaturas, txt = $('meta-mini-txt');
    img.hidden = !m; if (m) img.src = m.es;
    btn.textContent = m ? 'Editar miniatura' : state.miniatura ? 'Terminar miniatura guardada' : 'Crear miniatura';
    if (txt) txt.textContent = !state.miniatura ? 'Hazla tú: se crea en todos los idiomas y se envía a revisión con la actividad. El equipo la revisa y, si hace falta, la retoca antes de publicar.'
      : !m ? 'Tienes un diseño guardado. Ábrelo y pulsa Guardar para generar las imágenes en todos los idiomas.'
      : state.miniatura.titulo && state.miniatura.titulo !== state.title ? 'Has cambiado el título: abre la miniatura para actualizarla.'
      : 'Miniatura lista. Es la que se verá en la web, en la ficha y al empezar la actividad.';
  }
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#meta-mini-btn') || !window.PJMiniaturas) return;
    PJMiniaturas.abrir({
      titulo: state.title, categoria: state.category, edad: state.age, diseno: state.miniatura && state.miniatura.diseno,
      onGuardar: (r) => { state.miniatura = { ...r, titulo: state.title }; pintarMiniatura(); saveDraft(); notice('Miniatura lista en todos los idiomas. Se enviará con la actividad.', 'ok'); }
    });
  });

  async function enviarActividad() {
    const token = sessionStorage.getItem(SESSION_KEY);
    if (!token || !state.identity) { notice('Inicia sesión con Google antes de enviar a revisión.', 'error'); return; }
    const error = errorDeValidacion();
    if (error) {
      notice(error, 'error');
      if (!state.title.trim()) $('meta-title').focus();
      return;
    }
    // La miniatura la hace quien crea la actividad; sin ella se usaría la carátula automática de marca
    if (state.miniatura && !state.miniatura.miniaturas) { notice('Termina la miniatura antes de enviar: ábrela y pulsa Guardar.', 'error'); $('meta-mini-btn')?.focus(); return; }
    if (!state.miniatura && !state.avisoMiniatura) {
      state.avisoMiniatura = true;
      notice('Aún no has creado la miniatura. Te recomendamos hacerla («Crear miniatura»). Si prefieres enviar sin ella, pulsa Enviar otra vez y se usará la carátula automática.', 'error');
      $('meta-mini-btn')?.focus(); return;
    }
    const autor = state.identityKind === 'centro' ? state.center?.nombre : state.authorName;
    if (!autor) { notice('No se encontró el nombre de autoría de esta cuenta.', 'error'); return; }
    const boton = $('submit-activity');
    boton.disabled = true;
    notice('Enviando a revisión editorial…', '');
    const body = {
      tipoAutor: state.identityKind,
      orgId: state.identityKind === 'centro' ? state.center?.id : null,
      titulo: state.title.trim(),
      descripcion: state.description.trim(),
      categoria: state.category,
      edad_recomendada: state.age,
      dificultad: state.difficulty,
      tiempo_estimado: 10,
      num_preguntas: contarTodo(),
      recompensa: state.reward,
      contenido: contenidoActividad(),
      ...(state.miniatura ? { miniaturas: state.miniatura.miniaturas, miniatura_diseno: state.miniatura.diseno } : {})
    };
    try {
      const response = await fetch('/api/creadores/actividades', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        if (data.necesita_acuerdo) throw new Error(data.error || 'Para publicar como docente hay que completar el Acuerdo de Colaborador.');
        if (data.error === 'docente_no_aprobado') throw new Error('Placeta Junior debe aprobar primero tu alta como docente individual.');
        if (data.error === 'no_autorizado' || data.error === 'centro_no_activo') throw new Error('Tu cuenta no tiene permisos de publicación para ese centro.');
        throw new Error(data.error || data.mensaje || `Error HTTP ${response.status}`);
      }
      notice(`Actividad enviada a revisión editorial como ${autor}. ${data.mensaje || ''}`.trim(), 'ok');
      if (state.currentDraftId) {
        state.drafts = state.drafts.filter((d) => d.id !== state.currentDraftId);
        try { localStorage.setItem(DRAFTS_KEY, JSON.stringify(state.drafts)); } catch (e) { /* ignorar */ }
      }
      restoreDraft(null);
      showStudioView('activities');
    } catch (err) {
      notice(err.message || 'No se pudo enviar la actividad.', 'error');
    } finally {
      boton.disabled = false;
    }
  }

  /* ── Eventos ───────────────────────────────────────────────────── */

  function vincularEventos() {
    document.querySelectorAll('[data-studio-view]').forEach((tab) => tab.addEventListener('click', () => showStudioView(tab.dataset.studioView)));
    document.querySelectorAll('[data-editor-view]').forEach((tab) => tab.addEventListener('click', () => showEditorPane(tab.dataset.editorView)));
    $('studio-menu').addEventListener('keydown', (event) => {
      const tabs = [...document.querySelectorAll('[data-studio-view]')];
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const teclas = { ArrowRight: 1, ArrowLeft: -1 };
      if (event.key === 'Home') { tabs[0].focus(); showStudioView(tabs[0].dataset.studioView); event.preventDefault(); }
      else if (event.key === 'End') { tabs[tabs.length - 1].focus(); showStudioView(tabs[tabs.length - 1].dataset.studioView); event.preventDefault(); }
      else if (teclas[event.key]) {
        const siguiente = tabs[(i + teclas[event.key] + tabs.length) % tabs.length];
        siguiente.focus(); showStudioView(siguiente.dataset.studioView); event.preventDefault();
      }
    });

    $('new-activity').addEventListener('click', () => newActivity(null));
    $('new-blank')?.addEventListener('click', () => newActivity(null));
    $('templates').addEventListener('click', (e) => {
      const t = e.target.closest('[data-template]'), v = e.target.closest('[data-sg-ver]'), c = e.target.closest('[data-sg-cat]');
      if (v) verPlantilla(v.dataset.sgVer);
      else if (t) newActivity(t.dataset.template);
      else if (e.target.closest('[data-sg-blanco]')) newActivity(null);
      else if (c) { filtroPlantillas.cat = c.dataset.sgCat; paintTemplates(); }
    });
    $('templates').addEventListener('input', (e) => { if (e.target.id !== 'sg-buscar') return; filtroPlantillas.q = e.target.value; paintTemplates(); const b = $('sg-buscar'); b.focus(); b.setSelectionRange(b.value.length, b.value.length); });
    $('saved-list').addEventListener('click', (e) => {
      const abrir = e.target.closest('[data-open-draft]');
      const borrar = e.target.closest('[data-delete-draft]');
      const ir = e.target.closest('[data-view-go]');
      if (abrir) openSavedDraft(abrir.dataset.openDraft);
      if (borrar) deleteSavedDraft(borrar.dataset.deleteDraft);
      if (ir) showStudioView(ir.dataset.viewGo);
    });

    $('palette').addEventListener('input', (e) => { if (e.target.id === 'palette-search') filterPalette(); });
    $('palette').addEventListener('change', (e) => { if (e.target.id === 'palette-category') filterPalette(); });
    $('palette').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (b) addBlock(b.dataset.type); });

    $('canvas').addEventListener('click', (e) => {
      const sel = e.target.closest('[data-select]');
      const mueve = e.target.closest('[data-move]');
      const dup = e.target.closest('[data-duplicate]');
      const quita = e.target.closest('[data-remove]');
      if (mueve) return moveBlock(Number(mueve.dataset.move), Number(mueve.dataset.offset));
      if (dup) return duplicateBlock(Number(dup.dataset.duplicate));
      if (quita) return removeBlock(Number(quita.dataset.remove));
      if (sel) {
        state.selected = Number(sel.dataset.select);
        paintCanvas();
        paintInspector();
        showEditorPane('inspector');
      }
    });

    $('add-unit-break').addEventListener('click', addUnitBreak);
    $('undo-action').addEventListener('click', () => restoreHistory(state.historyIndex - 1));
    $('redo-action').addEventListener('click', () => restoreHistory(state.historyIndex + 1));
    $('clear-draft').addEventListener('click', () => {
      if (!state.blocks.length || !window.confirm('¿Vaciar la actividad? Puedes deshacerlo con «Deshacer».')) return;
      state.blocks = [];
      state.selected = -1;
      touch();
    });

    $('inspector-content').addEventListener('input', (e) => {
      const el = e.target;
      if (el.dataset && el.dataset.path && el.dataset.kind !== 'bool' && el.type !== 'radio') actualizarCampo(el);
    });
    $('inspector-content').addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset && el.dataset.path) cambioCampo(el);
    });
    $('inspector-content').addEventListener('click', (e) => {
      const add = e.target.closest('[data-add-row]');
      const rem = e.target.closest('[data-remove-row]');
      const optAdd = e.target.closest('[data-option-add]');
      const optDel = e.target.closest('[data-option-delete]');
      const importa = e.target.closest('[data-code-import]');
      if (add) anadirFila(add.dataset.addRow, add.dataset.kind);
      if (rem) quitarFila(rem.dataset.removeRow, rem.dataset.index);
      if (optAdd) anadirOpcion(optAdd.dataset.optionAdd);
      if (optDel) quitarOpcion(optDel.dataset.optionDelete, optDel.dataset.index);
      if (importa) importarRetos(importa.dataset.codeImport);
    });

    $('meta-title').addEventListener('input', (e) => { state.title = e.target.value; saveDraft(); pintarMiniatura(); });
    $('meta-description').addEventListener('input', (e) => { state.description = e.target.value; saveDraft(); });
    $('meta-category').addEventListener('change', (e) => { state.category = e.target.value; touch(); });
    $('meta-age').addEventListener('change', (e) => { state.age = e.target.value; touch(); });
    $('meta-difficulty').addEventListener('change', (e) => { state.difficulty = e.target.value; touch(); });
    $('meta-reward').addEventListener('change', (e) => { state.reward = Math.max(0, Math.min(10000, Number(e.target.value) || 0)); touch(); });
    $('author-scope').addEventListener('change', (e) => setAuthorScope(e.target.value));

    $('preview-activity').addEventListener('click', abrirVistaPrevia);
    $('preview-device-options').addEventListener('click', (e) => { const b = e.target.closest('[data-device]'); if (b) cambiarDispositivo(b.dataset.device); });
    const previewDialog = $('preview-dialog');
    previewDialog.addEventListener('close', closePreview);
    $('preview-close').addEventListener('click', () => previewDialog.close());
    $('submit-activity').addEventListener('click', enviarActividad);
    document.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); restoreHistory(state.historyIndex - 1); }
      if ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y') { e.preventDefault(); restoreHistory(state.historyIndex + 1); }
    });
  }

  function ayudaPantalla() {
    return ['Elige la tarea en «Crear actividad».', 'Arrastra bloques a tu actividad (o tócalos) y rellena sus casillas a la derecha.', 'Revisa la vista previa y envía a revisión.'];
  }

  /* ── Arranque ──────────────────────────────────────────────────── */

  function initialize() {
    vincularEventos();
    vincularRetos();
    paintPalette();
    loadIdentity().then((authorized) => {
      if (!authorized) return;
      loadDrafts();
      const ultimo = state.drafts.filter((d) => d.scope === draftScope())
        .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))[0];
      restoreDraft(ultimo || null);
      paintPalette();
      paintTemplates();
      renderSavedActivities();
      cambiarDispositivo('movil');
      showStudioView(ultimo ? 'edit' : 'create');
      showEditorPane('canvas');
      $('studio-guide-steps').innerHTML = ayudaPantalla().map((t, i) => `<li><span class="st-num">${i + 1}</span><span>${esc(t)}</span></li>`).join('');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
  else initialize();
})();
