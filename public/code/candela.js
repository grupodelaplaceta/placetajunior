/* Candela, la imagen de Placeta Junior, y los mapas por donde se la programa.
   Dibujos vectoriales propios en colores planos. Sin dependencias ni estilos en línea. */
window.PJCandela = (function () {
  'use strict';
  const PIEL = '#F6C6A0', PELO = '#6B3F22', PELO2 = '#8A5530', TINTA = '#2A1A3E', ROPA = '#5B14C8', LAZO = '#FF8A00', ZAPATO = '#FF4B4B';

  // Vistas en una caja de -50..50. Pies en y=40.
  const piernas = `<path d="M-11 25v12M11 25v12" stroke="${PIEL}" stroke-width="8" stroke-linecap="round"/><ellipse cx="-12" cy="39" rx="9" ry="5" fill="${ZAPATO}"/><ellipse cx="12" cy="39" rx="9" ry="5" fill="${ZAPATO}"/>`;
  const vestido = `<path d="M-13 4h26l9 24q-22 8-44 0z" fill="${ROPA}" stroke="#3A0C8A" stroke-width="2.5" stroke-linejoin="round"/>`;
  const ojo = (x) => `<ellipse cx="${x}" cy="-13" rx="3.6" ry="4.6" fill="${TINTA}"/><circle cx="${x + 1.2}" cy="-14.8" r="1.4" fill="#fff"/>`;
  const FRENTE = `<path d="M-30-14c0-24 14-33 30-33s30 9 30 33c0 14 2 24-4 29q-8 2-9-8h-34q-1 10-9 8c-6-5-4-15-4-29z" fill="${PELO}"/>${piernas}${vestido}
    <path d="M-14 8l-10 13M14 8l10 13" stroke="${PIEL}" stroke-width="7" stroke-linecap="round"/><circle cy="-15" r="23" fill="${PIEL}"/>
    <path d="M-24-16c-1-18 11-27 24-27s25 9 24 27c-9-1-16-6-19-13-5 8-17 13-29 13z" fill="${PELO}"/><path d="M-12-36q10-6 22-2" fill="none" stroke="${PELO2}" stroke-width="3" stroke-linecap="round"/>
    ${ojo(-9)}${ojo(9)}<circle cx="-15" cy="-5" r="3.6" fill="#FF9E9E"/><circle cx="15" cy="-5" r="3.6" fill="#FF9E9E"/><path d="M-6-3q6 7 12 0" fill="none" stroke="${TINTA}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M14-39l9-6v13zM14-39l-5-9 12 1z" fill="${LAZO}"/><circle cx="14" cy="-39" r="3.4" fill="#FFD21F"/>`;
  const ESPALDA = `${piernas}${vestido}<path d="M-14 8l-10 13M14 8l10 13" stroke="${PIEL}" stroke-width="7" stroke-linecap="round"/>
    <path d="M-30-16c0-22 13-31 30-31s30 9 30 31c0 16 3 27-6 32q-12-5-24 2-12-7-24-2c-9-5-6-16-6-32z" fill="${PELO}"/>
    <path d="M-14-30q-6 18-3 34M3-38q8 20 4 40M18-24q5 13 2 26" fill="none" stroke="${PELO2}" stroke-width="3" stroke-linecap="round"/>
    <path d="M-14-39l-9-6v13zM-14-39l5-9-12 1z" fill="${LAZO}"/><circle cx="-14" cy="-39" r="3.4" fill="#FFD21F"/>`;
  const LADO = `<path d="M-2-46c-18 0-30 13-28 33 1 14-6 20-4 27 9 5 20 0 22-9z" fill="${PELO}"/>
    <path d="M-5 25l-5 12M6 25l7 12" stroke="${PIEL}" stroke-width="8" stroke-linecap="round"/><ellipse cx="-8" cy="39" rx="9" ry="5" fill="${ZAPATO}"/><ellipse cx="17" cy="39" rx="9" ry="5" fill="${ZAPATO}"/>
    <path d="M-10 4h20l9 24q-19 8-36 0z" fill="${ROPA}" stroke="#3A0C8A" stroke-width="2.5" stroke-linejoin="round"/><path d="M2 9l11 12" stroke="${PIEL}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="3" cy="-15" r="22" fill="${PIEL}"/><circle cx="25" cy="-9" r="4" fill="${PIEL}"/>
    <path d="M-22-12c-3-20 9-33 25-33 13 0 24 8 23 21-9 1-17-3-21-8-3 10-12 15-19 14l-3 12z" fill="${PELO}"/>
    ${ojo(14)}<circle cx="10" cy="-5" r="3.6" fill="#FF9E9E"/><path d="M15-2q4 4 8 0" fill="none" stroke="${TINTA}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-10-40l-10-5 2 13zM-10-40l-2-10 11 4z" fill="${LAZO}"/><circle cx="-10" cy="-40" r="3.4" fill="#FFD21F"/>`;
  // Orden del motor: 0 derecha, 1 abajo, 2 izquierda, 3 arriba
  const VISTAS = [LADO, FRENTE, `<g transform="scale(-1 1)">${LADO}</g>`, ESPALDA];

  const figura = (dir) => `<g class="cd-vistas">${VISTAS.map((v, i) => `<g data-vista="${i}"${i === dir ? '' : ' display="none"'}>${v}</g>`).join('')}</g>`;

  // Personaje para el tablero: base de color (estado), figura y flecha que marca hacia dónde avanzará
  function personaje(cell, fill, dir) {
    const r = cell * 0.36;
    return `<g class="cd-cuerpo"><ellipse cy="${cell * 0.3}" rx="${r}" ry="${r * 0.38}" fill="${fill || '#2f6fe4'}" stroke="#fff" stroke-width="3"/></g>
      <g class="cd-giro"><path d="M${cell * 0.36} ${-cell * 0.14}L${cell * 0.55} 0L${cell * 0.36} ${cell * 0.14}Z" fill="#FF8A00" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></g>
      <g transform="translate(0 ${-cell * 0.07}) scale(${cell / 105})">${figura(dir || 0)}</g>`;
  }
  function mirar(nodo, dir) { nodo.querySelectorAll('[data-vista]').forEach((v) => { if (Number(v.dataset.vista) === dir) v.removeAttribute('display'); else v.setAttribute('display', 'none'); }); }
  const retrato = (clase) => `<svg class="${clase || 'cd-retrato'}" viewBox="-40 -52 80 98" aria-hidden="true">${FRENTE}</svg>`;

  /* ── Mapas: cada tema define suelo, obstáculo y adorno ── */
  const TEMAS = {
    parque: { fondo: '#8FD16F', a: '#CDEFB4', b: '#BDE8A0', borde: '#7CC05C',
      obst: '<ellipse cy="32" rx="30" ry="8" fill="#000" opacity=".15"/><rect x="-6" y="6" width="12" height="26" rx="4" fill="#8A5530"/><circle cx="-18" cy="0" r="19" fill="#2E8B3A"/><circle cx="18" cy="0" r="19" fill="#2E8B3A"/><circle cy="-17" r="23" fill="#3FA84A"/><circle cx="-9" cy="-22" r="5" fill="#FF4B4B"/><circle cx="12" cy="-6" r="5" fill="#FF4B4B"/>',
      adorno: '<g fill="#fff"><circle cy="-5" r="3.5"/><circle cx="5" r="3.5"/><circle cy="5" r="3.5"/><circle cx="-5" r="3.5"/></g><circle r="3" fill="#FFB300"/>' },
    playa: { fondo: '#43B5E8', a: '#FFE6A8', b: '#FBDC91', borde: '#E7BE6A',
      obst: '<ellipse cy="28" rx="38" ry="12" fill="#2E8BFF"/><path d="M-34 24q12-10 23 0t23 0 22 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M0 22V-12" stroke="#8A5530" stroke-width="6" stroke-linecap="round"/><path d="M-32-8Q0-50 32-8Z" fill="#FF4B4B"/><path d="M-11-8Q0-50 11-8Z" fill="#fff"/>',
      adorno: '<path d="M0-8l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z" fill="#FF8A65"/>' },
    bosque: { fondo: '#2F6B4F', a: '#A9D9A0', b: '#99CF90', borde: '#6FA968',
      obst: '<ellipse cy="32" rx="30" ry="8" fill="#000" opacity=".18"/><rect x="-5" y="14" width="10" height="18" fill="#6B3F22"/><path d="M0-40L26-6H-26Z" fill="#1F7A4D"/><path d="M0-22L34 18H-34Z" fill="#17663F"/>',
      adorno: '<path d="M-2 7V0" stroke="#fff3e0" stroke-width="4"/><path d="M-9 1a9 8 0 0 1 14 0z" fill="#E5484D"/>' },
    espacio: { fondo: '#1D1744', a: '#4A3C94', b: '#433686', borde: '#7C6BD0',
      obst: '<circle r="29" fill="#FF8A00"/><circle cx="-9" cy="-9" r="7" fill="#C46500"/><circle cx="12" cy="8" r="9" fill="#C46500"/><ellipse rx="44" ry="11" fill="none" stroke="#FFD21F" stroke-width="5" transform="rotate(-18)"/>',
      adorno: '<path d="M0-7l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFF3B0"/>' },
    nieve: { fondo: '#8EC5EA', a: '#FFFFFF', b: '#EDF7FF', borde: '#B9DBF2',
      obst: '<ellipse cy="32" rx="30" ry="8" fill="#000" opacity=".12"/><circle cy="14" r="20" fill="#fff" stroke="#6FA6CC" stroke-width="3"/><circle cy="-15" r="14" fill="#fff" stroke="#6FA6CC" stroke-width="3"/><circle cx="-5" cy="-18" r="2.5" fill="#1D1744"/><circle cx="5" cy="-18" r="2.5" fill="#1D1744"/><path d="M0-13l13 3-13 3z" fill="#FF8A00"/><path d="M-16-3h32" stroke="#FF4B4B" stroke-width="6" stroke-linecap="round"/>',
      adorno: '<path d="M0-7V7M-6-4L6 4M-6 4L6-4" stroke="#8EC5EA" stroke-width="2.5" stroke-linecap="round"/>' }
  };
  const NOMBRES = Object.keys(TEMAS);
  function tema(escenario, semilla) {
    if (escenario && TEMAS[escenario.tema]) return TEMAS[escenario.tema];
    const s = String(semilla || '') + JSON.stringify((escenario && escenario.obstaculos) || []);
    let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return TEMAS[NOMBRES[h % NOMBRES.length]];
  }
  return { figura, personaje, mirar, retrato, tema, TEMAS: NOMBRES };
})();
