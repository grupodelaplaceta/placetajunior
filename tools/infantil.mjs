// Empaqueta los juegos de infantil de la web para la app Android, sin copiarlos en el repositorio:
// la compilación ejecuta `node tools/infantil.mjs <carpeta de salida>` y todo sale de public/.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = join(RAIZ, 'public');
const MODULOS = ['sprites', 'trazos', 'agarrar', 'pensar', 'nuevos'];

export function pagina() {
  const indice = readFileSync(join(WEB, 'index.html'), 'utf8');
  const estilos = [...indice.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  const motor = [...indice.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('const PJ={onBack'));
  const hueco = indice.match(/<div id="play"[^\n]*<\/div>(?=\n)/)?.[0];
  if (!motor || !hueco || !estilos.includes('#play{')) throw new Error('public/index.html ha cambiado: no encuentro el motor de los juegos');
  const leer = (ruta) => `<script>\n${readFileSync(join(WEB, ruta), 'utf8')}\n</script>`;
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<style>${estilos}</style>
<style>
/* Dentro de la app la barra, los botones y el marcador son nativos: aquí solo queda el juego */
@font-face{font-family:PJLetra;src:url('fonts/plus_jakarta_bold.woff2') format('woff2');font-weight:100 1000}
@font-face{font-family:'Fredoka One';src:url('fonts/fredoka_one.woff2') format('woff2')}
html,body{margin:0;height:100%;overflow:hidden;overscroll-behavior:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;user-select:none}
#play #bar{display:none!important}
#play #g{margin:0;border-radius:0;box-shadow:none}
</style></head><body>
${hueco}
<script>
${readFileSync(join(RAIZ, 'tools/infantil-puente.js'), 'utf8')}
</script>
${leer('js/juegos-ids.js')}
${MODULOS.map((m) => leer(`js/infantil/${m}.js`)).join('\n')}
<script>${motor}</script>
<script>window.pjArrancar()</script>
</body></html>
`;
}

export function empaquetar(salida) {
  const destino = join(salida, 'infantil');
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(join(destino, 'fonts'), { recursive: true });
  writeFileSync(join(destino, 'index.html'), pagina());
  for (const f of ['plus_jakarta_bold.woff2', 'fredoka_one.woff2']) cpSync(join(WEB, 'fonts', f), join(destino, 'fonts', f));
  // Los sonidos ya van en la app (public/sounds es carpeta de recursos): no se duplican
  cpSync(join(WEB, 'img/juegos'), join(destino, 'miniaturas'), { recursive: true });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) empaquetar(process.argv[2]);
