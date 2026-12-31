// Empaqueta en la app Android el reproductor de actividades (con todos sus tipos), los niveles de Code y la Biblioteca.
// La compilación ejecuta `node tools/web-app.mjs <carpeta de salida>`: todo sale de public/ y no hay copias en el repositorio.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = join(RAIZ, 'public');

export const PIEZAS = [
  'index.html', 'jugar.html', 'favijunior.png', 'site.webmanifest', 'code', 'css', 'js', 'fonts',
  'data/actividades-preparadas.json', 'data/niveles-code.json', 'data/countries-110m.json', 'data/espana-comunidades.json', 'data/espana-provincias.json',
  'img/actividades', 'img/biblioteca', 'img/code', 'img/dibujos', 'img/flags', 'img/miniaturas',
  'img/PJ-BLANCO-LOGO.png', 'img/PJ-COLOR-LOGO.png', 'img/PJ-LOGO-COLOR.webp', 'img/forma.svg', 'img/roseta.png', 'img/roseta-carga.svg', 'img/icono-180.png', 'img/logo.png'
];

// Las direcciones sin archivo propio, como en vercel.json. La app las lee de rutas.json; gana la primera que encaja.
export const RUTAS = [
  ['^/jugar/?$', 'jugar.html'],
  ['^/code/?$', 'code/index.html'],
  ['^/code/taller/?$', 'code/reto.html'],
  ['^/code/retos/[Ww][Ee][Bb]-00[1-7]/?$', 'code/camino.html'],
  ['^/code/camino/[^/]+/?$', 'code/camino.html'],
  ['^/code/retos/[^/]+/?$', 'code/reto.html'],
  ['^/biblioteca(/[a-z0-9-]+)?/?$', 'index.html'],
  ['^/(actividad|juego)/[^/]+(/(jugar|info))?/?$', 'index.html']
];

export function empaquetar(salida) {
  const destino = join(salida, 'web');
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  for (const p of PIEZAS) {
    if (!existsSync(join(WEB, p))) throw new Error(`Falta public/${p}: revisa PIEZAS en tools/web-app.mjs`);
    // El navegador de Android usa .woff2: los .ttf son para los PDF
    cpSync(join(WEB, p), join(destino, p), { recursive: true, filter: (f) => !/\.(ttf|txt|md)$/.test(f) });
  }
  // Las miniaturas de los juegos ya van con los de infantil (carpeta infantil/miniaturas)
  writeFileSync(join(destino, 'rutas.json'), JSON.stringify(RUTAS));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) empaquetar(process.argv[2]);
