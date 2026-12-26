// Regenera el juego de iconos de public/js/pj-iconos.js con Phosphor Icons (variante duotono, licencia MIT).
// Uso: npm pack @phosphor-icons/core@2.1.1 && tar xzf ... ; node tools/iconos.mjs <carpeta/assets/duotone>
import { readFileSync, writeFileSync } from 'node:fs';
const dir = process.argv[2];
const MAPA = {
  piedra: 'hand-fist', tijeras: 'scissors', borrar: 'backspace', copo: 'snowflake', abajo: 'arrow-down', sobre: 'envelope-simple', casilla: 'square',
  planta: 'plant', huella: 'paw-print', gato: 'cat', perro: 'dog', pez: 'fish-simple', pajaro: 'bird', flor: 'flower', arbol: 'tree', sol: 'sun', luna: 'moon', nube: 'cloud',
  inicio: 'house', jugar: 'play', juegos: 'game-controller', code: 'code', centros: 'users-three', musica: 'music-notes', sonido: 'speaker-high', silencio: 'speaker-slash',
  accesibilidad: 'person-arms-spread', idioma: 'globe', cerrar: 'x', atras: 'arrow-left', adelante: 'arrow-right', izquierda: 'caret-left', derecha: 'caret-right',
  info: 'info', ayuda: 'question', imprimir: 'printer', estrella: 'star', candado: 'lock', hecho: 'check-circle', fallo: 'x-circle', punto: 'circle', ajustes: 'sliders-horizontal',
  persona: 'user', equipo: 'desktop', actualizar: 'arrows-clockwise', progreso: 'chart-bar', escudo: 'shield-check', llave: 'key', resumen: 'squares-four', escuela: 'student',
  diana: 'target', lapiz: 'pencil-simple', chispa: 'sparkle', mas: 'plus', buscar: 'magnifying-glass', ojo: 'eye', reloj: 'clock', calendario: 'calendar-blank', nino: 'smiley',
  bandera: 'flag', trofeo: 'trophy', mates: 'calculator', lengua: 'chat-text', ciencia: 'flask', mundo: 'globe-hemisphere-west', puzle: 'puzzle-piece', robot: 'robot',
  pincel: 'paint-brush', texto: 'text-t', lista: 'list-bullets', enlace: 'link', pregunta: 'chat-circle-dots', libro: 'book-open', contraste: 'circle-half', letra_grande: 'text-aa',
  mayusculas: 'text-aa', leer: 'book-open-text', audio: 'microphone', descargar: 'download-simple', guardar: 'floppy-disk', dinero: 'currency-eur', tienda: 'storefront',
  mapa: 'map-trifold', teclado: 'keyboard', dado: 'dice-five', balanza: 'scales', ordenar: 'list-numbers', arrastrar: 'dots-six-vertical', vista: 'browser', regalo: 'gift',
  pantalla: 'monitor', corazon: 'heart', moneda: 'coin', billete: 'money', pizza: 'pizza', cohete: 'rocket', carrito: 'shopping-cart', coche: 'car', alien: 'alien', mago: 'magic-wand',
  monstruo: 'ghost', fuego: 'fire', aplauso: 'hands-clapping', mano: 'hand', obstaculo: 'barricade', fiesta: 'confetti', fruta: 'orange', botella: 'jar', pan: 'bread',
  caramelo: 'cookie', lapicero: 'pencil', juguete: 'puzzle-piece', paquete: 'package', tic: 'check', capas: 'stack',
};
const D = Object.entries(MAPA).map(([n, ph]) => {
  const svg = readFileSync(`${dir}/${ph}-duotone.svg`, 'utf8');
  const trozos = [...svg.matchAll(/<path d="([^"]+)"( opacity="0\.2")?\s*\/>/g)].map((m) => [m[1], !!m[2]]);
  if (!trozos.length || (svg.match(/<(path|circle|rect|line|polyline|polygon|ellipse)\b/g) || []).length !== trozos.length) throw new Error('formato inesperado: ' + ph);
  const fondo = trozos.filter((t) => t[1]).map((t) => t[0]).join(''), trazo = trozos.filter((t) => !t[1]).map((t) => t[0]).join('');
  return `    ${n}: [${JSON.stringify(trazo)}, ${JSON.stringify(fondo)}]`;
});
const js = new URL('../public/js/pj-iconos.js', import.meta.url);
let s = readFileSync(js, 'utf8');
const a = s.indexOf('  var D = {'), b = s.indexOf('\n  };', a) + 5;
s = s.slice(0, a) + '  var D = {\n' + D.join(',\n').replace(/"/g, "'") + '\n  };' + s.slice(b);
writeFileSync(js, s);
console.log(D.length, 'iconos');
