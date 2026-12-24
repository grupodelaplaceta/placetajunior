/* Placeta Junior · contenidos de Lengua (castellano). Para añadir material basta con editar estas listas. */
(function (g) {
  'use strict';
  const D = {
    // letra, palabra de ejemplo, dibujo
    abecedario: 'A,AVIÓN,✈️|B,BALÓN,⚽|C,CASA,🏠|D,DADO,🎲|E,ESTRELLA,⭐|F,FLOR,🌸|G,GATO,🐱|H,HELADO,🍦|I,ISLA,🏝️|J,JIRAFA,🦒|K,KOALA,🐨|L,LUNA,🌙|M,MANO,✋|N,NUBE,☁️|Ñ,ÑU,🐃|O,OSO,🐻|P,PATO,🦆|Q,QUESO,🧀|R,RANA,🐸|S,SOL,☀️|T,TREN,🚆|U,UVAS,🍇|V,VACA,🐮|W,WIFI,📶|X,XILÓFONO,🎼|Y,YOYÓ,🪀|Z,ZAPATO,👟'.split('|').map((x) => x.split(',')),
    // sílabas separadas con guion, dibujo
    palabras: 'SOL,☀️|PAN,🍞|TREN,🚆|FLOR,🌸|PA-TO,🦆|CA-SA,🏠|GA-TO,🐱|LU-NA,🌙|RA-NA,🐸|VA-CA,🐮|ME-SA,🪑|NU-BE,☁️|QUE-SO,🧀|PE-RRO,🐶|LI-BRO,📕|ÁR-BOL,🌳|PE-LO-TA,⚽|ZA-PA-TO,👟|CO-NE-JO,🐰|TO-MA-TE,🍅|JI-RA-FA,🦒|CA-BA-LLO,🐴|CA-MI-SA,👕|GA-LLI-NA,🐔|MA-RI-PO-SA,🦋|E-LE-FAN-TE,🐘|CA-RA-ME-LO,🍬|BI-CI-CLE-TA,🚲'.split('|').map((x) => { const [p, e] = x.split(','); return { s: p.split('-'), e }; }),
    // frase, dibujo
    frases: [['EL GATO DUERME.', '🐱'], ['EL SOL BRILLA.', '☀️'], ['ANA COME PAN.', '🍞'], ['EL PATO NADA.', '🦆'], ['LA LUNA ES BLANCA.', '🌙'], ['MI PERRO CORRE MUCHO.', '🐶'], ['LOLA TIENE UN GATO.', '🐈'], ['LA RANA SALTA AL AGUA.', '🐸'], ['PEPE JUEGA CON LA PELOTA.', '⚽'], ['EL TREN LLEGA A LA ESTACIÓN.', '🚆'], ['EN EL ÁRBOL HAY UN NIDO.', '🌳'], ['MAMÁ LEE UN CUENTO.', '📖']],
    escribir: [['🐶', 'PERRO'], ['🏖️', 'PLAYA'], ['🎂', 'CUMPLEAÑOS'], ['🚲', 'BICICLETA'], ['🌧️', 'LLUVIA'], ['🦖', 'DINOSAURIO'], ['🎄', 'NAVIDAD'], ['🚀', 'COHETE']],
    // cuento y preguntas; la primera opción es la correcta (se barajan al jugar)
    cuentos: [
      { t: 'EL GATO DE LOLA', e: '🐈', x: ['LOLA TIENE UN GATO.', 'EL GATO SE LLAMA MIGA.', 'MIGA DUERME EN UNA CESTA ROJA.'], q: [['¿QUIÉN TIENE UN GATO?', 'LOLA', 'PEPE', 'ANA'], ['¿CÓMO SE LLAMA EL GATO?', 'MIGA', 'LUNA', 'TOBY'], ['¿DE QUÉ COLOR ES LA CESTA?', 'ROJA', 'AZUL', 'VERDE']] },
      { t: 'LA PELOTA DE PEPE', e: '⚽', x: ['PEPE VA AL PARQUE CON SU PELOTA.', 'LA PELOTA CAE EN UN CHARCO.', 'SU ABUELA LA SECA CON UNA TOALLA.'], q: [['¿ADÓNDE VA PEPE?', 'AL PARQUE', 'AL COLEGIO', 'A LA PLAYA'], ['¿DÓNDE CAE LA PELOTA?', 'EN UN CHARCO', 'EN UN ÁRBOL', 'EN UNA CAJA'], ['¿QUIÉN LA SECA?', 'SU ABUELA', 'SU HERMANO', 'SU MAESTRA']] },
      { t: 'LA RANA CURIOSA', e: '🐸', x: ['UNA RANA VIVE EN UNA CHARCA.', 'UN DÍA VE UNA LUZ EN EL AGUA.', '¡ES LA LUNA, QUE SE REFLEJA!'], q: [['¿DÓNDE VIVE LA RANA?', 'EN UNA CHARCA', 'EN UNA CUEVA', 'EN UN NIDO'], ['¿QUÉ VE EN EL AGUA?', 'UNA LUZ', 'UN PEZ', 'UN BARCO'], ['¿QUÉ ERA LA LUZ?', 'LA LUNA', 'UNA LINTERNA', 'UNA ESTRELLA']] },
      { t: 'EL HUERTO DE ANA', e: '🍅', x: ['ANA PLANTA TRES TOMATERAS.', 'LAS RIEGA CADA MAÑANA.', 'EN VERANO COGE TOMATES Y HACE UNA ENSALADA.'], q: [['¿CUÁNTAS TOMATERAS PLANTA?', 'TRES', 'DOS', 'CINCO'], ['¿CUÁNDO LAS RIEGA?', 'CADA MAÑANA', 'POR LA NOCHE', 'LOS DOMINGOS'], ['¿QUÉ HACE CON LOS TOMATES?', 'UNA ENSALADA', 'UN PASTEL', 'UN DIBUJO']] },
      { t: 'CANDELA Y LA COMETA', e: '🪁', x: ['CANDELA HACE UNA COMETA AMARILLA.', 'HACE MUCHO VIENTO EN LA PLAZA.', 'LA COMETA SUBE MÁS ALTA QUE LA FUENTE.'], q: [['¿QUÉ HACE CANDELA?', 'UNA COMETA', 'UN BARCO', 'UNA CORONA'], ['¿QUÉ TIEMPO HACE?', 'MUCHO VIENTO', 'MUCHA LLUVIA', 'MUCHA NIEVE'], ['¿DÓNDE ESTÁ CANDELA?', 'EN LA PLAZA', 'EN SU CUARTO', 'EN EL TREN']] },
      { t: 'UN DÍA DE BIBLIOTECA', e: '📚', x: ['MARCOS BUSCA UN LIBRO DE DINOSAURIOS.', 'LA BIBLIOTECARIA LE AYUDA.', 'LO ENCUENTRAN EN EL ESTANTE MÁS BAJO.'], q: [['¿DE QUÉ ES EL LIBRO?', 'DE DINOSAURIOS', 'DE COCHES', 'DE HADAS'], ['¿QUIÉN LE AYUDA?', 'LA BIBLIOTECARIA', 'SU PADRE', 'UN AMIGO'], ['¿DÓNDE ESTABA?', 'EN EL ESTANTE MÁS BAJO', 'ENCIMA DE LA MESA', 'EN UNA MOCHILA']] }
    ]
  };
  g.PJLenguaDatos = D;
  if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
