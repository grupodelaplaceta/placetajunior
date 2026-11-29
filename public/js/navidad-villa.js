/* Placeta Junior · La Villa de Navidad: personajes al estilo de Candela, poses y eventos que cambian
   con el día del mes y la hora (mañana, tarde, atardecer y noche). */
window.PJVilla = (function () {
  'use strict';
  const TINTA = '#2A1A3E';
  // ---------- personajes al estilo de Candela (caja -50..50, pies en y=40) ----------
  // o: { piel, pelo, peinado, abrigo, bufanda, gorro, pose, lleva, lazo, gafas, barba }
  function personaje(o) {
    const P = o.piel || '#F6C6A0', H = o.pelo || '#6B3F22', A = o.abrigo || '#5B14C8', B = o.bufanda || '#FF4B4B', pose = o.pose || 'quieto';
    const oscuro = (c, f) => { const n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map((k) => Math.round(((n >> k) & 255) * f).toString(16).padStart(2, '0')).join(''); };
    const ojo = (x) => o.dormido ? `<path d="M${x - 4}-13q4 3 8 0" fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="-13" rx="3.6" ry="4.6" fill="${TINTA}"/><circle cx="${x + 1.2}" cy="-14.8" r="1.4" fill="#fff"/>`;
    const salto = pose === 'salta' ? -10 : 0;
    // brazos según la pose
    const brazo = {
      quieto: ['M-14 8l-10 13', 'M14 8l10 13'], saluda: ['M-14 8l-10 13', 'M14 6l14-18'], salta: ['M-14 6l-14-18', 'M14 6l14-18'],
      lleva: ['M-14 8l-2 14', 'M14 8l2 14'], lanza: ['M-14 8l-10 13', 'M14 4l16-14'], canta: ['M-14 8l-6 10', 'M14 8l6 10'], aplaude: ['M-14 8l-2 10', 'M14 8l2 10'], patina: ['M-14 6l-18 4', 'M14 6l18 4']
    }[pose] || ['M-14 8l-10 13', 'M14 8l10 13'];
    const piernas = pose === 'patina'
      ? `<path d="M-6 25l-14 10M8 25l10 12" stroke="${P}" stroke-width="8" stroke-linecap="round"/><path d="M-30 37l18 0M8 41h20" stroke="#B0BEC5" stroke-width="3"/><ellipse cx="-20" cy="35" rx="9" ry="5" fill="${oscuro(A, .6)}"/><ellipse cx="18" cy="39" rx="9" ry="5" fill="${oscuro(A, .6)}"/>`
      : `<path d="M-11 25v12M11 25v12" stroke="${P}" stroke-width="8" stroke-linecap="round"/><ellipse cx="-12" cy="39" rx="9" ry="5" fill="${oscuro(A, .55)}"/><ellipse cx="12" cy="39" rx="9" ry="5" fill="${oscuro(A, .55)}"/>`;
    const abrigo = `<path d="M-14 3h28l8 25q-22 7-44 0z" fill="${A}" stroke="${oscuro(A, .7)}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 6v20" stroke="${oscuro(A, .7)}" stroke-width="2"/><circle cx="3" cy="12" r="1.8" fill="#fff"/><circle cx="3" cy="20" r="1.8" fill="#fff"/>`;
    const brazos = brazo.map((d) => `<path d="${d}" stroke="${A}" stroke-width="8" stroke-linecap="round"/>`).join('') + brazo.map((d) => { const m = d.match(/l(-?\d+)(?: |,)?(-?\d+)/), s = d.match(/M(-?\d+) (-?\d+)/); return m && s ? `<circle cx="${+s[1] + +m[1]}" cy="${+s[2] + +m[2]}" r="4.5" fill="${P}"/>` : ''; }).join('');
    const pelosAtras = {
      largo: `<path d="M-30-14c0-24 14-33 30-33s30 9 30 33c0 14 2 24-4 29q-8 2-9-8h-34q-1 10-9 8c-6-5-4-15-4-29z" fill="${H}"/>`,
      coletas: `<circle cx="-27" cy="-14" r="10" fill="${H}"/><circle cx="27" cy="-14" r="10" fill="${H}"/>`,
      rizado: `<g fill="${H}">${[[-26, -20], [-28, -6], [-24, 6], [26, -20], [28, -6], [24, 6], [-18, -34], [18, -34], [0, -40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</g>`,
      corto: '', calvo: ''
    }[o.peinado || 'corto'];
    const flequillo = o.peinado === 'calvo' ? `<path d="M-23-12q-2-8 3-10M23-12q2-8-3-10" stroke="${H}" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : o.peinado === 'rizado' ? `<path d="M-24-16c-1-18 11-27 24-27s25 9 24 27c-6-4-10-10-12-14-4 6-10 8-12 8s-8-2-12-8c-2 4-6 10-12 14z" fill="${H}"/>`
      : `<path d="M-24-16c-1-18 11-27 24-27s25 9 24 27c-9-1-16-6-19-13-5 8-17 13-29 13z" fill="${H}"/>`;
    const gorro = {
      navidad: `<path d="M-24-28q4-24 26-22 16 2 22 14l10 12-6 4-8-8q-16-6-44 0z" fill="#E53935"/><rect x="-26" y="-32" width="52" height="9" rx="4.5" fill="#fff"/><circle cx="33" cy="-20" r="5.5" fill="#fff"/>`,
      lana: `<path d="M-24-28q0-22 24-22t24 22z" fill="${B}"/><rect x="-26" y="-31" width="52" height="9" rx="4.5" fill="${oscuro(B, .75)}"/><circle cy="-52" r="6" fill="#fff"/>`,
      orejeras: `<path d="M-22-28q0-22 22-22t22 22" fill="none" stroke="${B}" stroke-width="4"/><circle cx="-23" cy="-14" r="7" fill="${B}"/><circle cx="23" cy="-14" r="7" fill="${B}"/>`,
      corona: `<path d="M-18-34l6-14 6 8 6-12 6 12 6-8 6 14z" fill="#FFC107" stroke="#E0A000" stroke-width="2"/>`,
      ninguno: ''
    }[o.gorro || 'ninguno'];
    const lazo = o.lazo ? `<path d="M14-39l9-6v13zM14-39l-5-9 12 1z" fill="${o.lazo}"/><circle cx="14" cy="-39" r="3.4" fill="#FFD21F"/>` : '';
    const boca = pose === 'canta' ? `<ellipse cy="-2" rx="4" ry="5" fill="${TINTA}"/>` : o.dormido ? `<path d="M-3-2h6" stroke="${TINTA}" stroke-width="2.4" stroke-linecap="round"/>` : `<path d="M-6-3q6 7 12 0" fill="none" stroke="${TINTA}" stroke-width="2.6" stroke-linecap="round"/>`;
    const gafas = o.gafas ? `<g fill="none" stroke="${TINTA}" stroke-width="2"><circle cx="-9" cy="-13" r="6.5"/><circle cx="9" cy="-13" r="6.5"/><path d="M-2.5-13h5"/></g>` : '';
    const barba = o.barba ? `<path d="M-18-6q0 22 18 22t18-22q-6 6-18 6t-18-6z" fill="${o.barba}"/>` : '';
    const objeto = {
      regalo: '<g transform="translate(0 20)"><rect x="-11" y="-9" width="22" height="18" rx="3" fill="#1E88E5"/><path d="M0-9v18M-11 0h22" stroke="#FFC107" stroke-width="4"/></g>',
      taza: '<g transform="translate(0 20)"><rect x="-8" y="-8" width="16" height="15" rx="3" fill="#fff" stroke="#8D6E63" stroke-width="2"/><path d="M8-4q6 0 6 5t-6 5" fill="none" stroke="#8D6E63" stroke-width="2"/><path d="M-4-12q2-4 0-7M3-12q2-4 0-7" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></g>',
      farol: '<g transform="translate(0 22)"><path d="M0-14v4" stroke="#5D4037" stroke-width="2"/><rect x="-7" y="-10" width="14" height="18" rx="3" fill="#FFE082" stroke="#5D4037" stroke-width="2"/></g>',
      galletas: '<g transform="translate(0 20)"><ellipse rx="16" ry="5" fill="#ECEFF1"/><circle cx="-6" cy="-4" r="5" fill="#D7A86E"/><circle cx="5" cy="-4" r="5" fill="#D7A86E"/></g>',
      bola: '<circle cx="30" cy="-14" r="6" fill="#fff" stroke="#B9DBF2" stroke-width="1.5"/>',
      partitura: '<g transform="translate(0 18)"><rect x="-12" y="-8" width="24" height="16" rx="2" fill="#fff" stroke="#B71C1C" stroke-width="2"/><path d="M-8-3h16M-8 1h16M-8 5h10" stroke="#9E9E9E" stroke-width="1"/></g>',
      castanas: '<g transform="translate(0 20)"><path d="M-10-6h20l-4 12h-12z" fill="#FFF3E0" stroke="#BCAAA4" stroke-width="1.5"/><circle cx="-4" cy="-7" r="3" fill="#6D4C41"/><circle cx="3" cy="-8" r="3" fill="#6D4C41"/></g>'
    }[o.lleva] || '';
    return `<g transform="translate(0 ${salto})">${pelosAtras}${piernas}${abrigo}${brazos}<path d="M-12 2q12 7 24 0l-2 6q-10 4-20 0z" fill="${B}"/><path d="M8 6l4 14 5-2-3-12z" fill="${B}"/>
      <circle cy="-15" r="23" fill="${P}"/>${barba}${flequillo}${ojo(-9)}${ojo(9)}${gafas}<circle cx="-15" cy="-5" r="3.6" fill="#FF9E9E"/><circle cx="15" cy="-5" r="3.6" fill="#FF9E9E"/>${boca}${gorro}${lazo}${objeto}</g>`;
  }
  // Candela con ropa de invierno (sus colores: pelo castaño, lazo naranja, morado)
  const CANDELA = { piel: '#F6C6A0', pelo: '#6B3F22', peinado: 'largo', abrigo: '#5B14C8', bufanda: '#FF8A00', lazo: '#FF8A00' };
  const VECINOS = [
    { nombre: 'Mateo', piel: '#8D5A3B', pelo: '#1D1744', peinado: 'rizado', abrigo: '#1E88E5', bufanda: '#FFC107', gorro: 'lana' },
    { nombre: 'Lucía', piel: '#F6D3B3', pelo: '#E0A84A', peinado: 'coletas', abrigo: '#E53935', bufanda: '#fff', gorro: 'orejeras' },
    { nombre: 'Abu Pepe', piel: '#E8B48C', pelo: '#ECEFF1', peinado: 'calvo', abrigo: '#2E7D32', bufanda: '#E53935', gafas: 1, barba: '#ECEFF1' },
    { nombre: 'Aisha', piel: '#C98E62', pelo: '#2A1A3E', peinado: 'largo', abrigo: '#00897B', bufanda: '#F48FB1', gorro: 'lana' },
    { nombre: 'Leo', piel: '#F6C6A0', pelo: '#B5452B', peinado: 'corto', abrigo: '#FF8A00', bufanda: '#1E88E5', gorro: 'navidad' },
    { nombre: 'Sara', piel: '#5D3A26', pelo: '#1D1744', peinado: 'rizado', abrigo: '#8E24AA', bufanda: '#FFC107', gafas: 1 }
  ];

  // ---------- momento del día ----------
  function momento(h) { return h >= 7 && h < 12 ? 'manana' : h >= 12 && h < 18 ? 'tarde' : h >= 18 && h < 21 ? 'atardecer' : 'noche'; }
  const CIELOS = { manana: ['#7EC8F8', '#D8F0FF'], tarde: ['#4FA8F0', '#BFE6FF'], atardecer: ['#4D0DB3', '#FF8A65'], noche: ['#120E33', '#3B1A8F'] };
  const NOMBRE_MOMENTO = { manana: 'por la mañana', tarde: 'por la tarde', atardecer: 'al atardecer', noche: 'por la noche' };

  // ---------- eventos del mes ----------
  // clave: 'M-D' (mes 12 = diciembre, 1 = enero)
  const ESPECIALES = {
    '12-1': ['alumbrado', '¡Se encienden las luces de la villa!'], '12-5': ['mercado', 'Abre el mercadillo de Navidad en la plaza'], '12-6': ['bolas', 'Gran batalla de bolas de nieve'],
    '12-8': ['arbolplaza', 'Decoramos entre todos el gran árbol de la plaza'], '12-12': ['patinaje', 'El lago se ha helado: ¡a patinar!'], '12-13': ['munecos', 'Concurso de muñecos de nieve'],
    '12-16': ['galletas', 'Taller de galletas de jengibre'], '12-19': ['coro', 'El coro de la villa ensaya villancicos'], '12-20': ['coro', 'Concierto de villancicos en la plaza'],
    '12-21': ['solsticio', 'La noche más larga del año: ¡cuántas estrellas!'], '12-22': ['mercado', 'Último día del mercadillo'], '12-23': ['regalos', 'Envolvemos los últimos regalos'],
    '12-24': ['nochebuena', 'Nochebuena: la villa cena junta'], '12-25': ['navidad', '¡Feliz Navidad! Hay regalos bajo el árbol'], '12-28': ['inocentes', 'Día de los Inocentes: ¡cuidado con las bromas!'],
    '12-31': ['nochevieja', 'Nochevieja: esta noche hay fuegos artificiales'], '1-1': ['anionuevo', '¡Feliz año nuevo!'], '1-5': ['cabalgata', 'Esta tarde llega la cabalgata de Reyes'], '1-6': ['reyes', 'Los Reyes han pasado por la villa']
  };
  const NORMALES = [['bolas', 'Los vecinos juegan con la nieve'], ['patinaje', 'Hoy se patina en el lago helado'], ['galletas', 'Huele a galletas recién hechas'], ['munecos', 'Hacemos muñecos de nieve'],
    ['coro', 'Alguien canta villancicos por la calle'], ['mercado', 'Paseo por los puestos de la plaza'], ['regalos', 'Se ven paquetes por todas partes'], ['nevada', 'Hoy nieva muchísimo']];
  function evento(f) {
    const k = (f.getMonth() + 1) + '-' + f.getDate();
    if (ESPECIALES[k]) return ESPECIALES[k];
    return NORMALES[(f.getDate() * 7 + f.getMonth()) % NORMALES.length];
  }
  // azar estable por día y hora: así cada hora la villa está distinta, pero no cambia al recargar
  function azar(semilla) { let s = semilla >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  return { personaje, CANDELA, VECINOS, momento, CIELOS, NOMBRE_MOMENTO, evento, azar };
})();
