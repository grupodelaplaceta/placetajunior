#!/usr/bin/env node
// Firma el paquete de Google Play en tu ordenador. La clave y su contraseña no salen de él.
//   node tools/firmar-app.mjs <app-release.aab> [almacén.jks]
// Necesita Java (viene con Android Studio). La primera vez crea la clave de subida y pide la contraseña.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';

const [paquete, almacen = join(homedir(), 'placeta-junior-subida.jks')] = process.argv.slice(2);
if (!paquete || !existsSync(paquete)) {
  console.error('Uso: node tools/firmar-app.mjs <app-release.aab> [almacén.jks]');
  process.exit(1);
}

const carpetas = [
  process.env.JAVA_HOME && join(process.env.JAVA_HOME, 'bin'),
  ...(process.env.PATH || '').split(delimiter),
  'C:\\Program Files\\Android\\Android Studio\\jbr\\bin',
  '/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin'
].filter(Boolean);
function java(nombre) {
  const archivo = process.platform === 'win32' ? `${nombre}.exe` : nombre;
  const carpeta = carpetas.find(c => existsSync(join(c, archivo)));
  if (!carpeta) { console.error(`No encuentro ${nombre}. Instala Android Studio o un JDK.`); process.exit(1); }
  return join(carpeta, archivo);
}
function ejecutar(nombre, argumentos) {
  const { status } = spawnSync(java(nombre), argumentos, { stdio: 'inherit' });
  if (status !== 0) process.exit(status || 1);
}

if (!existsSync(almacen)) {
  console.log(`Creo tu clave de subida en ${almacen}. Guarda una copia y la contraseña en un sitio seguro.`);
  ejecutar('keytool', ['-genkeypair', '-keystore', almacen, '-alias', 'subida', '-keyalg', 'RSA', '-keysize', '4096', '-validity', '10000',
    '-dname', 'CN=Placeta Junior, O=Grupo de La Placeta, C=ES']);
}
const salida = resolve('placeta-junior-26.12.1-firmado.aab');
copyFileSync(paquete, salida);
ejecutar('jarsigner', ['-keystore', almacen, '-sigalg', 'SHA256withRSA', '-digestalg', 'SHA-256', salida, 'subida']);
console.log(`\nListo para subir a Google Play: ${salida}`);
