#!/usr/bin/env node
// Activa la app de Placeta Junior en producción. Se ejecuta UNA vez, en el ordenador de quien administra.
// Genera las claves, guarda en la base solo sus huellas y pone los valores en Vercel. Nunca muestra ninguna.
// Se puede repetir: renueva las claves sin duplicar la integración ni los clientes.
//
//   npx vercel@latest login
//   node tools/activar-app.mjs
//
// Pide la clave de servicio de Supabase (Project Settings → API keys), que no se guarda.
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const SUPABASE = (process.env.ACTIVAR_SUPABASE_URL || 'https://htikrqaywapshlkdonvs.supabase.co').replace(/\/+$/, '');
const VERCEL = process.env.ACTIVAR_VERCEL || 'npx --yes vercel@latest';
const EQUIPO = 'gdlps-projects';
const VUELTA = 'https://junior.laplaceta.org/api/app/callback';
const NOMBRE = 'Placeta Junior';
const ROLES = ['administrador', 'miembro', 'visitante']; // las cuentas de menores son «visitante»

const azar = (n) => crypto.randomBytes(n).toString('base64url');
const huella = (v) => crypto.createHash('sha256').update(v).digest('hex');

function preguntarOculto(texto) {
  if (process.env.ACTIVAR_CLAVE_SERVICIO) return Promise.resolve(process.env.ACTIVAR_CLAVE_SERVICIO);
  if (!process.stdin.isTTY) throw new Error('Ejecútalo en un terminal interactivo.');
  process.stdout.write(texto);
  return new Promise((ok) => {
    let valor = '';
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');
    const leer = (trozo) => {
      for (const c of trozo) {
        if (c === '\u0003') process.exit(1);
        if (c === '\r' || c === '\n') {
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdin.off('data', leer);
          process.stdout.write('\n');
          return ok(valor.trim());
        }
        if (c === '\u007f' || c === '\b') valor = valor.slice(0, -1);
        else valor += c;
      }
    };
    process.stdin.on('data', leer);
  });
}

function base(clave) {
  const cabeceras = { apikey: clave, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  if (clave.startsWith('eyJ')) cabeceras.Authorization = `Bearer ${clave}`;
  return async (ruta, metodo = 'GET', cuerpo) => {
    const r = await fetch(`${SUPABASE}/rest/v1/${ruta}`, { method: metodo, headers: cabeceras, body: cuerpo && JSON.stringify(cuerpo) });
    const texto = await r.text();
    if (!r.ok) throw new Error(`Supabase ${r.status} en ${ruta.split('?')[0]}: ${JSON.parse(texto || '{}').message || ''}`);
    return texto ? JSON.parse(texto) : [];
  };
}

// El valor entra por la entrada estándar: no queda en la línea de órdenes ni en el historial.
function variable(proyecto, nombre, valor, secreta = true) {
  const orden = `${VERCEL} env add ${nombre} production --force --yes ${secreta ? '--sensitive' : '--no-sensitive'} --project ${proyecto} --scope ${EQUIPO}`;
  const r = spawnSync(orden, { shell: true, input: valor, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`Vercel no ha guardado ${nombre} en ${proyecto}:\n${String(r.stderr || '').split(valor).join('***')}`);
  console.log(`  ✓ ${proyecto}: ${nombre}`);
}

async function main() {
  if (spawnSync(`${VERCEL} whoami`, { shell: true }).status !== 0) throw new Error('Primero entra en Vercel:  npx vercel@latest login');
  const clave = await preguntarOculto('Clave de servicio de Supabase (no se muestra): ');
  if (!clave) throw new Error('Falta la clave.');
  const db = base(clave);

  const [banco] = await db('plone27_banks?code=eq.0000&select=id');
  if (!banco) throw new Error('No encuentro la entidad 0000 en PlacetaONE.');

  console.log('PlacetaID: integración «Placeta Junior»');
  const secreto = azar(32);
  const datos = {
    client_secret_hash: huella(secreto), redirect_uris: [VUELTA], allowed_roles: ROLES, status: 'authorized',
    scopes: { dip: 'required', email: false, phone: false, photo: false, identityVerified: false }
  };
  let [app] = await db(`plid_v27_integrations?name=eq.${encodeURIComponent(NOMBRE)}&select=id,client_id`);
  if (app) await db(`plid_v27_integrations?id=eq.${app.id}`, 'PATCH', { ...datos, updated_at: new Date().toISOString() });
  else {
    [app] = await db('plid_v27_integrations', 'POST', {
      client_id: `plid27_${azar(12)}`, name: NOMBRE, description: 'Juegos y placetas para menores', category: 'Ecosistema',
      initials: 'PJ', color: 'violet', ...datos
    });
  }
  const servicios = await db(`plid_v27_services?app_id=eq.${app.id}&select=id`);
  if (servicios.length) await db(`plid_v27_services?app_id=eq.${app.id}`, 'PATCH', { enabled: true, min_age: 0, allowed_roles: ROLES });
  else {
    await db('plid_v27_services', 'POST', {
      app_id: app.id, service_key: 'general', name: 'Acceso general', description: 'Inicio de sesión en la aplicación',
      enabled: true, min_age: 0, allowed_roles: ROLES
    });
  }
  await db('plid_v27_audit', 'POST', { app_id: app.id, event_type: 'integration_policy_updated', details: { fields: Object.keys(datos).filter((k) => k !== 'client_secret_hash'), script: 'activar-app' } });
  console.log('  ✓ autorizada, DIP obligatorio, menores admitidos');

  console.log('PlacetaONE: clientes API');
  async function cliente(nombre, permisos, extra = {}) {
    const llave = `plk_${crypto.randomBytes(24).toString('hex')}`;
    const fila = { bank_id: banco.id, name: nombre, key_hash: huella(llave), scopes: permisos, active: true, ...extra };
    const [ya] = await db(`plone27_api_clients?name=eq.${encodeURIComponent(nombre)}&bank_id=eq.${banco.id}&select=id`);
    if (ya) await db(`plone27_api_clients?id=eq.${ya.id}`, 'PATCH', fila);
    else await db('plone27_api_clients', 'POST', fila);
    console.log(`  ✓ ${nombre}: ${permisos.join(', ')}`);
    return llave;
  }
  const firma = azar(48);
  const claveId = await cliente('PlacetaID (Control Parental)', ['usuarios:gestionar'], { rate_limit: 120 });
  const claveJunior = await cliente(NOMBRE, ['sesiones:crear', 'me:read', 'me:transfer', 'junior:tienda'], { signing_secret: firma, rate_limit: 600 });

  console.log('Vercel: variables de producción');
  const ONE = 'https://one.laplaceta.org';
  variable('placetaid-web-2027', 'PLACETAID_V27_PARENTAL_APPS', app.client_id, false);
  variable('placetaid-web-2027', 'PLACETAONE_URL', ONE, false);
  variable('placetaid-web-2027', 'PLACETAONE_API_KEY', claveId);
  variable('placetajunior', 'PLACETAID_CLIENT_ID', app.client_id, false);
  variable('placetajunior', 'PLACETAID_CLIENT_SECRET', secreto);
  variable('placetajunior', 'APP_JUNIOR_SECRET', azar(48));
  variable('placetajunior', 'PLACETAONE_URL', ONE, false);
  variable('placetajunior', 'PLACETAONE_API_KEY', claveJunior);
  variable('placetajunior', 'PLACETAONE_SIGNING_SECRET', firma);

  console.log('\nHecho. Falta volver a desplegar placetaid-web-2027 y placetajunior para que lean las variables.');
}

main().catch((e) => { console.error(`\n${e.message}`); process.exit(1); });
