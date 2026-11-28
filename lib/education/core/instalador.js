'use strict';
// Versión publicada del instalador. Solo la decide quien publica la web (nunca un centro ni un equipo).
const RUTA = '/descargas/';

function publicado(manifiesto = require('../../../public/descargas/instalador.json')) {
  const m = manifiesto || {};
  const ok = /^[A-Za-z0-9._-]+\.exe$/.test(m.archivo || '') && /^\d{1,4}(\.\d{1,4}){1,3}$/.test(m.version || '') && /^[a-f0-9]{64}$/i.test(m.sha256 || '');
  return { disponible: ok, ruta: RUTA + (m.archivo || 'PlacetaJuniorIO-Setup.exe'), version: ok ? m.version : null, sha256: ok ? m.sha256.toLowerCase() : null };
}

// -1, 0 o 1 comparando versiones numéricas «1.2.3»
function comparar(a, b) {
  const x = String(a || '0').split('.').map(Number), y = String(b || '0').split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; }
  return 0;
}

module.exports = { publicado, comparar };
