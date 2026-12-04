/* Placeta Junior · La Villa de Navidad y el calendario de Adviento
   - Oculta hasta el 1 de diciembre: solo se ve con el enlace secreto (?vista=adviento2026).
   - Se abre sola del 1 de diciembre al 6 de enero.
   - Un juego al día (árbol, regalos, memoria); el progreso se guarda solo en este dispositivo.
   - Descargas con nombre (diploma y carta de Candela): se crean en el propio dispositivo; el nombre no se guarda ni se envía. */
(function () {
  'use strict';
  const ANIO = 2026, CLAVE_VISTA = 'adviento2026', K_VISTA = 'pj-navidad-vista', K_ESTADO = 'pj-navidad-' + ANIO;
  const app = document.getElementById('nv-app');
  const ico = (n) => (window.PJIco ? PJIco.svg(n) : '');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const son = (k) => { try { if (window.pjSonido && pjSonido[k]) pjSonido[k](); } catch (e) { /* sin sonido */ } };
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const mezcla = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

  /* ---------- acceso oculto y fecha ---------- */
  const q = new URLSearchParams(location.search);
  try { if (q.get('vista') === CLAVE_VISTA) localStorage.setItem(K_VISTA, '1'); } catch (e) { /* sin almacenamiento */ }
  const vistaPrevia = (() => { try { return localStorage.getItem(K_VISTA) === '1'; } catch (e) { return false; } })();
  // En vista previa se puede simular una fecha: ?fecha=2026-12-10
  const hoy = (() => { const f = vistaPrevia && /^\d{4}-\d{2}-\d{2}$/.test(q.get('fecha') || '') ? new Date(q.get('fecha') + 'T12:00:00') : new Date(); return f; })();
  const abierto = (hoy >= new Date(ANIO, 11, 1) && hoy < new Date(ANIO + 1, 0, 7));
  if (!abierto && !vistaPrevia) { location.replace('/'); return; }
  const diaAdviento = hoy.getFullYear() === ANIO && hoy.getMonth() === 11 ? Math.min(24, hoy.getDate()) : hoy >= new Date(ANIO, 11, 25) ? 24 : 0;
  const cartaLista = hoy >= new Date(ANIO, 11, 25);

  /* ---------- progreso local ---------- */
  const E = (() => { try { return Object.assign({ hechos: {}, adornos: [], arbol: {}, carta: null }, JSON.parse(localStorage.getItem(K_ESTADO) || '{}')); } catch (e) { return { hechos: {}, adornos: [], arbol: {}, carta: null }; } })();
  const guardar = () => { try { localStorage.setItem(K_ESTADO, JSON.stringify(E)); } catch (e) { /* sin almacenamiento */ } };
  const nHechos = () => Object.keys(E.hechos).length;
  const DIPLOMA_MIN = 20;

  /* ---------- dibujos ---------- */
  const COLORES = { rojo: '#E53935', azul: '#1E88E5', dorado: '#FFC107', verde: '#43A047', morado: '#8E24AA', blanco: '#F5F5F5' };
  const NOMBRE_COLOR = { rojo: 'rojas', azul: 'azules', dorado: 'doradas', verde: 'verdes', morado: 'moradas', blanco: 'blancas' };
  const ADORNOS = ['bola', 'estrella', 'campana', 'baston', 'copo', 'regalo', 'calcetin', 'vela'];
  const NOMBRE_ADORNO = { bola: 'una bola brillante', estrella: 'una estrella', campana: 'una campana', baston: 'un bastón de caramelo', copo: 'un copo de nieve', regalo: 'un regalito', calcetin: 'un calcetín', vela: 'una vela' };
  function dibujo(k, c) {
    c = c || '#E53935';
    return {
      bola: `<circle r="15" fill="${c}"/><circle cx="-5" cy="-5" r="4" fill="#fff" opacity=".6"/><rect x="-4" y="-19" width="8" height="5" rx="1" fill="#C9A400"/>`,
      estrella: '<path d="M0-18l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#FFC107" stroke="#E0A000" stroke-width="2"/>',
      campana: '<path d="M-13 8q0-22 13-22t13 22z" fill="#FFC107" stroke="#C9A000" stroke-width="2"/><circle cy="11" r="4" fill="#C9A000"/><path d="M-16 8h32" stroke="#C9A000" stroke-width="4" stroke-linecap="round"/>',
      baston: '<path d="M4 18V-6a8 8 0 0 0-16 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M4 18V-6a8 8 0 0 0-16 0" fill="none" stroke="#E53935" stroke-width="7" stroke-dasharray="5 5" stroke-linecap="round"/>',
      copo: '<g stroke="#8EC5EA" stroke-width="3.5" stroke-linecap="round"><path d="M0-16V16M-14-8L14 8M-14 8L14-8"/><path d="M-4-12L0-8 4-12M-4 12L0 8 4 12"/></g>',
      regalo: '<rect x="-13" y="-8" width="26" height="22" rx="3" fill="#1E88E5"/><rect x="-15" y="-13" width="30" height="7" rx="2" fill="#1565C0"/><path d="M0-13V14" stroke="#FFC107" stroke-width="5"/><path d="M0-13q-10-10-10-2t10 2q10-10 10-2t-10 2" fill="none" stroke="#FFC107" stroke-width="3"/>',
      calcetin: '<path d="M-6-16h14v20l8 6q4 6-2 10l-14-2q-8-2-6-10z" fill="#E53935"/><rect x="-8" y="-19" width="18" height="7" rx="2" fill="#fff"/>',
      vela: '<rect x="-6" y="-6" width="12" height="22" rx="2" fill="#F5F5F5" stroke="#E53935" stroke-width="2"/><path d="M0-8q-6-8 0-14 6 6 0 14z" fill="#FFC107"/>',
      arbol: '<path d="M0-20L14 0H6L16 14H-16L-6 0H-14z" fill="#2E7D32"/><rect x="-3" y="14" width="6" height="6" fill="#6D4C41"/>',
      muneco: '<circle cy="8" r="11" fill="#fff" stroke="#B9DBF2" stroke-width="2"/><circle cy="-9" r="8" fill="#fff" stroke="#B9DBF2" stroke-width="2"/><path d="M0-9l7 2-7 1z" fill="#FF8A00"/><rect x="-7" y="-23" width="14" height="7" fill="#1D1744"/>',
      reno: '<ellipse cy="4" rx="12" ry="11" fill="#8D6E63"/><circle cy="7" r="3" fill="#E53935"/><path d="M-6-6l-6-10M-9-12l-5 1M6-6l6-10M9-12l5 1" stroke="#6D4C41" stroke-width="3" stroke-linecap="round"/>',
      galleta: '<circle r="15" fill="#D7A86E"/><circle cx="-5" cy="-4" r="2.5" fill="#6D4C41"/><circle cx="5" cy="-4" r="2.5" fill="#6D4C41"/><path d="M-6 5q6 5 12 0" fill="none" stroke="#fff" stroke-width="2.5"/>'
    }[k] || '';
  }
  const svgAdorno = (k, c, tam) => `<svg viewBox="-22 -22 44 44" width="${tam || 44}" height="${tam || 44}" aria-hidden="true">${dibujo(k, c)}</svg>`;
  function casa(x, y, ancho, color, tejado, nombre, accion, cerrada, icono, noche) {
    const alto = ancho * .78, w2 = ancho / 2, cum = -alto - ancho * .46;
    const osc = (c, f) => { const n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map((k) => Math.round(((n >> k) & 255) * f).toString(16).padStart(2, '0')).join(''); };
    const luz = noche ? '#FFD54F' : '#CFEBFF';
    const chx = w2 * .45, techo = cum + (chx / (w2 + 16)) * (-alto + 4 - cum);
    const ventana = (vx) => `<g transform="translate(${vx} ${-alto + 18})"><rect width="30" height="28" rx="4" fill="${luz}" class="${noche ? 'nv-ventana' : ''}" stroke="#fff" stroke-width="4"/><path d="M15 0v28M0 14h30" stroke="#fff" stroke-width="3"/><rect x="-3" y="26" width="36" height="6" rx="3" fill="#fff"/></g>`;
    const tablas = Array.from({ length: Math.floor(alto / 16) }, (_, i) => `<path d="M${-w2} ${-alto + 12 + i * 16}h${ancho}" stroke="${osc(color, .9)}" stroke-width="2"/>`).join('');
    const carambanos = Array.from({ length: Math.floor((ancho + 28) / 22) }, (_, i) => { const cx = -w2 - 10 + i * 22; return `<path d="M${cx} ${-alto + 6}l4 ${8 + (i % 3) * 5} 4-${8 + (i % 3) * 5}z" fill="#E3F2FD"/>`; }).join('');
    return `<a href="#" class="nv-casa${cerrada ? ' cerrada' : ''}" data-a="${accion}" aria-label="${esc(nombre)}${cerrada ? ' (todavía cerrada)' : ''}" transform="translate(${x} ${y})">
      <ellipse cy="4" rx="${w2 + 26}" ry="10" fill="rgba(29,23,68,.12)"/>
      <rect x="${-w2}" y="${-alto}" width="${ancho}" height="${alto}" rx="6" fill="${color}"/>${tablas}
      <path d="M${-w2 - 16} ${-alto + 4}L0 ${cum}L${w2 + 16} ${-alto + 4}z" fill="${tejado}"/>
      <rect x="${chx - 11}" y="${techo - 34}" width="22" height="44" fill="${osc(tejado, .75)}"/><rect x="${chx - 15}" y="${techo - 42}" width="30" height="11" rx="4" fill="#fff"/>
      <g class="nv-humo"><circle cx="${chx}" cy="${techo - 54}" r="8"/><circle cx="${chx + 8}" cy="${techo - 72}" r="11"/><circle cx="${chx}" cy="${techo - 94}" r="13"/></g>
      <path d="M${-w2 - 16} ${-alto + 4}L0 ${cum}L${w2 + 16} ${-alto + 4}" fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>${carambanos}
      <path d="M-20 0v-50a20 20 0 0 1 40 0V0z" fill="#6D4C41"/><path d="M-20 0v-50a20 20 0 0 1 40 0V0" fill="none" stroke="#fff" stroke-width="4"/><circle cx="10" cy="-24" r="2.8" fill="#FFC107"/>
      <g transform="translate(0 -52)"><circle r="11" fill="none" stroke="#2E7D32" stroke-width="6"/><circle cx="-7" cy="-6" r="2" fill="#E53935"/><circle cx="7" cy="-5" r="2" fill="#E53935"/><path d="M-4 9l4-4 4 4" fill="#E53935"/></g>
      ${ventana(-w2 + 10)}${ventana(w2 - 40)}
      <g transform="translate(0 ${-alto - ancho * .16})"><circle r="21" fill="#fff" stroke="${osc(tejado, .85)}" stroke-width="3"/><g transform="translate(-12 -12) scale(1)" class="nv-casa-ico">${icono}</g></g>
      <ellipse cx="${-w2 + 10}" cy="-2" rx="22" ry="9" fill="#fff"/><ellipse cx="${w2 - 8}" cy="-2" rx="26" ry="10" fill="#fff"/>
      <g transform="translate(0 24)"><rect x="${-Math.max(70, nombre.length * 5.4)}" y="-15" width="${Math.max(140, nombre.length * 10.8)}" height="30" rx="15" fill="#1D1744"/><text y="6" text-anchor="middle" class="nv-casa-txt">${esc(nombre)}</text></g>
      ${cerrada ? `<g transform="translate(${w2 - 4} ${-alto + 2})"><circle r="15" fill="#1D1744"/><g transform="translate(-9 -9) scale(.75)" class="nv-candado">${ico('candado').replace('<svg', '<svg width="24" height="24"')}</g></g>` : ''}</a>`;
  }
  const icoSvg = (n) => ico(n).replace('<svg', '<svg width="24" height="24"');

  /* ---------- pantallas ---------- */
  function cabecera(titulo, volver) {
    return `<header class="nv-cab">${volver ? `<button type="button" class="nv-volver" data-a="villa">${ico('atras')} La villa</button>` : `<a class="nv-volver" href="/">${ico('atras')} Placeta Junior</a>`}
      <h1>${esc(titulo)}</h1><span class="nv-contador" title="Días completados">${svgAdorno('estrella', null, 26)} ${nHechos()}/24</span></header>${vistaPrevia && !abierto ? '<p class="nv-previa">Vista previa oculta: el evento se abre al público el 1 de diciembre.</p>' : ''}`;
  }
  const SALUDOS = ['¡Hola! ¿Has abierto ya la ventanita de hoy?', '¡Qué frío hace! Menos mal que llevo bufanda.', '¿Me ayudas a decorar el árbol?', 'He visto un reno por el bosque.', '¡Me encanta la nieve!', 'Huele a chocolate caliente.', 'Mañana pasarán cosas nuevas en la villa.', '¿Juegas conmigo a la memoria?'];
  function escenaVilla() {
    const V = window.PJVilla, f = hoy, h = f.getHours(), mom = V.momento(h), [ev, evTxt] = V.evento(f), R = V.azar(f.getDate() * 100 + f.getMonth() * 3000 + h);
    const noche = mom === 'noche' || mom === 'atardecer', [c1, c2] = V.CIELOS[mom];
    const dia = f.getMonth() === 11 ? f.getDate() : 0, arbolPuesto = dia >= 8 || f.getMonth() === 0, regalos = ['navidad', 'reyes', 'regalos'].includes(ev);
    const luces = noche || ev === 'alumbrado' || ev === 'nochebuena';
    const escala = (y) => 0.85 + (y - 480) / 260;
    const P = (o, x, y, s, extra, quieto) => `<g transform="translate(${x} ${y}) scale(${s || escala(y)})" class="nv-pj nv-capa${extra || ''}" data-x="${x}" data-y="${y}" data-s="${s || escala(y)}"${quieto ? ' data-quieto="1"' : ''} data-a="saludo" data-v="${esc(o.nombre || 'Candela')}" role="button" aria-label="${esc(o.nombre || 'Candela')}"><ellipse cy="42" rx="24" ry="6" fill="rgba(0,0,0,.16)"/><g class="nv-cuerpo">${V.personaje(o)}</g></g>`;
    // poses de los vecinos según el evento
    const poses = { bolas: [['lanza', 'bola'], ['salta'], ['lanza', 'bola']], patinaje: [['patina'], ['patina'], ['saluda']], coro: [['canta', 'partitura'], ['canta', 'partitura'], ['canta']], mercado: [['lleva', 'castanas'], ['lleva', 'taza'], ['saluda']],
      galletas: [['lleva', 'galletas'], ['aplaude'], ['lleva', 'galletas']], munecos: [['saluda'], ['aplaude'], ['salta']], nochebuena: [['aplaude'], ['lleva', 'taza'], ['canta']], navidad: [['salta', 'regalo'], ['lleva', 'regalo'], ['salta']],
      reyes: [['salta', 'regalo'], ['lleva', 'regalo'], ['aplaude']], nochevieja: [['salta'], ['aplaude'], ['salta']], anionuevo: [['salta'], ['saluda'], ['aplaude']], cabalgata: [['saluda'], ['salta'], ['aplaude']],
      inocentes: [['saluda'], ['aplaude'], ['quieto']], regalos: [['lleva', 'regalo'], ['lleva', 'regalo'], ['saluda']], solsticio: [['quieto', 'farol'], ['saluda'], ['quieto', 'farol']], alumbrado: [['aplaude'], ['salta'], ['aplaude']],
      arbolplaza: [['lleva', 'regalo'], ['saluda'], ['aplaude']], nevada: [['salta'], ['saluda'], ['quieto']] }[ev] || [['saluda'], ['quieto'], ['salta']];
    const huecos = [[180, 538], [900, 548], [330, 558], [1060, 568], [760, 578], [240, 588], [980, 596], [420, 604]];
    const cuantos = mom === 'noche' && !['nochebuena', 'nochevieja', 'solsticio', 'cabalgata'].includes(ev) ? 3 : 6;
    const vecinos = V.VECINOS.slice().sort(() => R() - .5).slice(0, cuantos);
    const sitios = huecos.slice().sort(() => R() - .5);
    let gente = vecinos.map((v, i) => { const [pose, lleva] = poses[i % poses.length]; const [x, y] = sitios[i]; return P(Object.assign({}, v, { pose, lleva: lleva || (mom === 'noche' && R() < .5 ? 'farol' : '') }), x, y, 0, '', ev === 'patinaje' && pose === 'patina' ? 0 : 0); }).join('');
    const posesCandela = { bolas: 'lanza', patinaje: 'patina', coro: 'canta', navidad: 'salta', reyes: 'salta', nochevieja: 'salta', anionuevo: 'salta', alumbrado: 'saluda' };
    const candela = P(Object.assign({}, V.CANDELA, { nombre: 'Candela', pose: posesCandela[ev] || (h % 2 ? 'saluda' : 'quieto'), lleva: ev === 'galletas' ? 'galletas' : ev === 'mercado' ? 'taza' : ev === 'bolas' ? 'bola' : ev === 'coro' ? 'partitura' : '' }), 560, 592, 1.3, ' candela');
    // decorados del evento
    const decor = [];
    if (ev === 'mercado' || ev === 'galletas') [[150, '#E53935'], [1000, '#1E88E5']].forEach(([x, c]) => decor.push(`<g transform="translate(${x} 540) scale(.85)" class="nv-capa" data-y="540" data-fijo="1" data-ox="${x}" data-or="62"><rect x="-60" y="-50" width="120" height="70" fill="#8D6E63"/><path d="M-70-50h140l-10-30h-120z" fill="${c}"/><path d="M-70-50h140" stroke="#fff" stroke-width="6" stroke-dasharray="20 20"/><rect x="-55" y="-8" width="110" height="10" fill="#6D4C41"/></g>`));
    if (ev === 'patinaje') decor.push('<ellipse cx="420" cy="560" rx="230" ry="42" fill="#BFE6FF" stroke="#8EC5EA" stroke-width="4"/><path d="M260 556q60-14 120 0M480 566q60-12 110 0" stroke="#fff" stroke-width="3" fill="none"/>');
    if (ev === 'munecos' || ev === 'nevada') [[110, 520], [1110, 520], [690, 600]].forEach(([x, y]) => decor.push(`<g transform="translate(${x} ${y}) scale(2.2)">${dibujo('muneco')}</g>`));
    if (ev === 'nochebuena') decor.push('<g transform="translate(600 600)"><rect x="-260" y="-18" width="520" height="22" rx="8" fill="#B71C1C"/><rect x="-250" y="4" width="10" height="30" fill="#6D4C41"/><rect x="240" y="4" width="10" height="30" fill="#6D4C41"/>' + [-200, -100, 0, 100, 200].map((x) => `<g transform="translate(${x} -26)">${dibujo('vela')}</g>`).join('') + '</g>');
    if (ev === 'coro') for (let i = 0; i < 7; i++) decor.push(`<g transform="translate(${186 + i * 130} ${334 + (i % 3) * 30}) scale(1.3)"><g class="nv-nota n${i % 3}"><path d="M9 18V5l11-2v13M9 9l11-2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6" cy="18" rx="3" ry="2.4" fill="currentColor"/><ellipse cx="17" cy="16" rx="3" ry="2.4" fill="currentColor"/></g></g>`);
    if ((ev === 'nochevieja' && noche) || ev === 'anionuevo') [[220, 120, '#FFD21F'], [520, 80, '#FF4B4B'], [820, 130, '#2EC4B6'], [1040, 90, '#FF8A00']].forEach(([x, y, c], i) => decor.push(`<g transform="translate(${x} ${y})"><g class="nv-fuego f${i}">${Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return `<path d="M0 0L${(Math.cos(a) * 46).toFixed(0)} ${(Math.sin(a) * 46).toFixed(0)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`; }).join('')}</g></g>`));
    if (ev === 'cabalgata') decor.push(`<g transform="translate(950 520)" class="nv-carroza"><rect x="-90" y="-40" width="180" height="60" rx="14" fill="#FFC107"/><circle cx="-55" cy="24" r="16" fill="#6D4C41"/><circle cx="55" cy="24" r="16" fill="#6D4C41"/><g transform="translate(0 -78) scale(1.1)">${V.personaje({ piel: '#C98E62', pelo: '#1D1744', abrigo: '#8E24AA', bufanda: '#FFC107', gorro: 'corona', barba: '#1D1744', pose: 'saluda' })}</g></g>`);
    if (ev === 'inocentes') decor.push('<g transform="translate(628 520) rotate(-10)"><path d="M0 0l14 6-14 6 4-6z" fill="#fff" stroke="#9E9E9E"/></g>');
    if (ev === 'bolas') for (let i = 0; i < 5; i++) decor.push(`<circle cx="${300 + i * 150}" cy="${430 + (i % 2) * 30}" r="7" fill="#fff" stroke="#B9DBF2" class="nv-bolanieve b${i % 3}"/>`);
    const arbol = `<g transform="translate(640 630) scale(.55)" class="nv-capa" data-y="630" data-fijo="1" data-ox="640" data-or="74"><path d="M0-200L70-100H38L100-20H58L130 70H-130L-58-20H-100L-38-100H-70z" fill="#2E7D32" stroke="#1B5E20" stroke-width="6" stroke-linejoin="round"/><rect x="-16" y="70" width="32" height="30" fill="#6D4C41"/>
      ${arbolPuesto ? [[-40, -90, '#E53935'], [30, -60, '#FFC107'], [-60, 0, '#1E88E5'], [50, 20, '#E53935'], [-10, -20, '#8E24AA'], [80, 60, '#FFC107'], [-90, 55, '#43A047']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}" class="${luces ? 'nv-luz d' + ((x + 200) % 4) : ''}"/>`).join('') + `<g transform="translate(0 -205) scale(1.6)">${dibujo('estrella')}</g>` : '<text y="-210" text-anchor="middle" class="nv-txt-peq">El árbol se decora el día 8</text>'}
      ${regalos ? [[-110, 92, '#1E88E5'], [-60, 96, '#E53935'], [70, 94, '#8E24AA'], [120, 92, '#43A047']].map(([x, y, c]) => `<g transform="translate(${x} ${y}) scale(1.4)"><rect x="-13" y="-12" width="26" height="22" rx="3" fill="${c}"/><path d="M0-12v22M-13 0h26" stroke="#FFC107" stroke-width="4"/></g>`).join('') : ''}</g>`;
    const estrellas = noche ? `<g fill="#fff" opacity=".9">${Array.from({ length: ev === 'solsticio' ? 110 : 50 }, (_, i) => `<circle cx="${(i * 233) % 1200}" cy="${(i * 97) % 300}" r="${(i % 3) + 1}" class="${i % 4 ? '' : 'nv-tintineo'}"/>`).join('')}</g>` : '';
    const astro = mom === 'noche' ? '<circle cx="1060" cy="90" r="42" fill="#FFF3C4"/><circle cx="1078" cy="80" r="40" fill="' + c1 + '"/>' : mom === 'atardecer' ? '<circle cx="1050" cy="330" r="70" fill="#FFB74D" opacity=".9"/>' : '<circle cx="1050" cy="110" r="55" fill="#FFE082"/><circle cx="1050" cy="110" r="80" fill="#FFE082" opacity=".25"/>';
    const nieve = ev === 'nevada' || noche || ev === 'solsticio' ? 34 : 14;
    return { mom, ev, evTxt, svg: `<svg viewBox="0 0 1200 640" preserveAspectRatio="xMidYMax slice" class="nv-villa ${mom}" role="group" aria-label="La Villa de Navidad ${V.NOMBRE_MOMENTO[mom]}">
      <defs><linearGradient id="nv-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <rect width="1200" height="640" fill="url(#nv-cielo)"/>${estrellas}${astro}
      <path d="M0 330L160 220 300 300 460 200 640 310 820 210 980 290 1200 200V640H0z" fill="${noche ? '#5B4AA8' : '#9FB7E0'}" opacity=".6"/>
      ${noche ? '' : `<g class="nv-nubes" fill="#fff" opacity=".85">${[[160, 70, 1], [520, 120, .8], [820, 60, 1.1]].map(([cx, cy, k]) => `<g transform="translate(${cx} ${cy}) scale(${k})"><circle r="26"/><circle cx="28" cy="-10" r="32"/><circle cx="60" r="24"/><rect x="-10" y="0" width="80" height="22" rx="11"/></g>`).join('')}</g>`}
      <g fill="${noche ? '#24385A' : '#5E8F6A'}">${Array.from({ length: 22 }, (_, i) => { const px = i * 57 + (i % 3) * 9, k = .7 + (i % 4) * .15; return `<g transform="translate(${px} ${352 - (i % 3) * 8}) scale(${k})"><path d="M0-70L26-20H12L34 14H-34L-12-20H-26z"/><path d="M0-70L14-44H-14z" fill="#fff" opacity=".9"/></g>`; }).join('')}</g>
      <path d="M0 400Q300 330 600 380T1200 360V640H0z" fill="#E8F1FB"/><path d="M0 470Q300 430 600 460T1200 450V640H0z" fill="#fff"/><path d="M0 410Q600 395 1200 410V470H0z" fill="#F4F8FD"/><path d="M0 418Q600 406 1200 418" stroke="#fff" stroke-width="6" fill="none"/>
      <path d="M560 455Q600 520 520 640H760Q660 520 640 455z" fill="#EDE7F6" opacity=".9"/><path d="M548 520h136M536 560h170M524 600h200" stroke="#D1C4E9" stroke-width="3" stroke-dasharray="14 10"/>
      ${[[50, 560], [1160, 560]].map(([fx, fy]) => `<g transform="translate(${fx} ${fy})" class="nv-capa" data-y="${fy}" data-fijo="1" data-ox="${fx}" data-or="16"><rect x="-3" y="-90" width="6" height="90" fill="#37474F"/><rect x="-12" y="-110" width="24" height="24" rx="5" fill="#37474F"/><rect x="-8" y="-106" width="16" height="16" rx="3" fill="${luces ? '#FFE082' : '#B0BEC5'}" class="${luces ? 'nv-farol' : ''}"/>${luces ? '<circle cy="-98" r="34" fill="#FFE082" opacity=".18"/>' : ''}<path d="M-12-110q12-12 24 0" fill="#fff"/></g>`).join('')}
      <g transform="translate(1110 632)" class="nv-capa" data-y="632" data-fijo="1" data-ox="1110" data-or="70"><path d="M-60 0h110q16 0 16-16" fill="none" stroke="#8D6E63" stroke-width="6" stroke-linecap="round"/><rect x="-50" y="-30" width="96" height="26" rx="8" fill="#E53935"/><path d="M-40-30v26M30-30v26" stroke="#B71C1C" stroke-width="4"/></g>
      ${noche ? '' : `<g class="nv-pajaros" fill="none" stroke="#1D1744" stroke-width="3" stroke-linecap="round">${[[0, 0], [30, 14], [60, -6]].map(([bx, by]) => `<path d="M${bx} ${by}q8-8 14 0q6-8 14 0"/>`).join('')}</g>`}
      <g class="nv-guirnalda"><path d="M40 120Q600 190 1160 120" fill="none" stroke="#2E7D32" stroke-width="6"/>${Array.from({ length: 16 }, (_, i) => { const x = 80 + i * 70, y = 120 + Math.sin(i / 15 * Math.PI) * 66; return `<circle cx="${x}" cy="${y + 6}" r="7" fill="${luces ? ['#E53935', '#FFC107', '#1E88E5', '#43A047'][i % 4] : '#9E9E9E'}" class="${luces ? 'nv-luz d' + (i % 4) : ''}"/>`; }).join('')}</g>
      ${casa(150, 418, 160, '#E53935', '#B71C1C', 'Taller del árbol', 'arbol', false, icoSvg('pincel'), noche)}
      ${casa(375, 418, 150, '#43A047', '#1B5E20', 'Estación del trineo', 'regalos', false, icoSvg('regalo') || icoSvg('fiesta'), noche)}
      ${casa(825, 418, 150, '#1E88E5', '#0D47A1', 'Casa de la memoria', 'memoria', false, icoSvg('psychology'), noche)}
      ${casa(1050, 418, 160, '#8E24AA', '#4A148C', 'Correos de Candela', 'carta', !cartaLista, icoSvg('chat'), noche)}
      ${casa(600, 418, 200, '#FFC107', '#E65100', 'Calendario de Adviento', 'adviento', false, icoSvg('calendario'), noche)}
      ${decor.join('')}<g class="nv-plaza">${arbol}${gente}${candela}</g>
      <g class="nv-nieve">${Array.from({ length: nieve }, (_, i) => `<circle cx="${(i * 151) % 1200}" cy="-10" r="${2 + (i % 3)}" class="c${i % 6}"/>`).join('')}</g></svg>` };
  }
  function villa() {
    const carta = cartaLista, diploma = nHechos() >= DIPLOMA_MIN, E2 = escenaVilla();
    const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    app.innerHTML = cabecera('La Villa de Navidad') + `
      <section class="nv-escena"><div class="nv-hoy-villa" role="status"><b>Hoy en la villa</b><span>${hoy.getDate()} de ${meses[hoy.getMonth()]}, ${window.PJVilla.NOMBRE_MOMENTO[E2.mom]}</span><span class="nv-ev">${esc(E2.evTxt)}</span></div>
        <div class="nv-scroll">${E2.svg}</div><p class="nv-bocadillo" hidden></p></section>
      <nav class="nv-lugares" aria-label="Lugares de la villa">
        <button type="button" class="nv-lugar destacado" data-a="adviento">${svgAdorno('estrella', null, 40)}<b>Calendario de Adviento</b><small>${diaAdviento ? 'Hoy toca el día ' + diaAdviento : 'Se abre el 1 de diciembre'}</small></button>
        <button type="button" class="nv-lugar" data-a="arbol">${svgAdorno('arbol', null, 40)}<b>Taller del árbol</b><small>Decora tu árbol con tus adornos</small></button>
        <button type="button" class="nv-lugar" data-a="regalos">${svgAdorno('regalo', null, 40)}<b>Estación del trineo</b><small>Atrapa los regalos</small></button>
        <button type="button" class="nv-lugar" data-a="memoria">${svgAdorno('campana', null, 40)}<b>Casa de la memoria</b><small>Encuentra las parejas</small></button>
        <button type="button" class="nv-lugar${carta ? '' : ' cerrado'}" data-a="carta">${svgAdorno('calcetin', null, 40)}<b>Correos de Candela</b><small>${carta ? '¡Candela te ha escrito una carta!' : 'Se abre el 25 de diciembre'}</small></button>
        <button type="button" class="nv-lugar${diploma ? '' : ' cerrado'}" data-a="diploma">${svgAdorno('vela', null, 40)}<b>Diploma de Adviento</b><small>${diploma ? '¡Ya puedes descargarlo!' : `Completa ${DIPLOMA_MIN} días (llevas ${nHechos()})`}</small></button>
      </nav>`;
    const sc = app.querySelector('.nv-scroll'); requestAnimationFrame(() => { sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2; });
    animarGente();
  }
  // Gente que pasea por la plaza sin chocar: cada uno en su carril de profundidad, se dan la vuelta
  // antes de cruzarse con alguien cercano y siempre se pinta delante quien está más abajo (más cerca).
  let paseo = 0;
  function animarGente() {
    cancelAnimationFrame(paseo);
    const plaza = app.querySelector('.nv-plaza'); if (!plaza) return;
    // todo lo que tiene profundidad (farolas, trineo, árbol, personas) al mismo grupo
    app.querySelectorAll('.nv-villa .nv-capa').forEach((n) => { if (n.parentNode !== plaza) plaza.appendChild(n); });
    const capas = [...plaza.querySelectorAll(':scope > .nv-capa')];
    const ordenar = () => capas.slice().sort((a, b) => Number(a.dataset.y) - Number(b.dataset.y)).forEach((n) => plaza.appendChild(n));
    ordenar();
    const reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Obstáculos: nadie se pone delante ni detrás de ellos (medio ancho en la escena)
    const obst = capas.filter((n) => n.dataset.fijo).map((n) => ({ x: Number(n.dataset.ox || 0), r: Number(n.dataset.or || 0) })).filter((o) => o.r);
    const gente = capas.filter((n) => n.classList.contains('nv-pj')).map((n, i) => ({
      n, x: Number(n.dataset.x), y: Number(n.dataset.y), s: Number(n.dataset.s), dir: i % 2 ? 1 : -1,
      v: .025 + (i % 3) * .008, espera: 600 + i * 500, anda: !n.dataset.quieto && !n.classList.contains('candela')
    }));
    const R2 = (p) => 40 * p.s + 6;
    const libre = (p, nx) => nx - R2(p) > 30 && nx + R2(p) < 1170 && !obst.some((o) => Math.abs(nx - o.x) < R2(p) + o.r) && !gente.some((o) => o !== p && o.ok && Math.abs(nx - o.x) < R2(p) + R2(o));
    // Colocación inicial sin solapes: Candela primero; el resto busca hueco libre o no sale
    gente.sort((a, b) => (b.n.classList.contains('candela') ? 1 : 0) - (a.n.classList.contains('candela') ? 1 : 0));
    gente.forEach((p) => {
      const pruebas = [p.x].concat(Array.from({ length: 60 }, (_, k) => 60 + k * 19));
      const x = pruebas.find((nx) => libre(p, nx));
      if (x == null) { p.n.remove(); return; }
      p.x = x; p.ok = true; p.n.setAttribute('transform', `translate(${x} ${p.y}) scale(${p.s})`);
    });
    const vivos = gente.filter((p) => p.ok);
    if (reducido) return;
    let t0 = performance.now();
    const paso = (t) => {
      if (!plaza.isConnected) return;
      const dt = Math.min(50, t - t0); t0 = t;
      vivos.forEach((p) => {
        if (!p.anda) return;
        if (p.espera > 0) { p.espera -= dt; p.n.classList.remove('andando'); return; }
        const nx = p.x + p.dir * p.v * dt;
        if (!libre(p, nx)) { p.dir *= -1; p.espera = 900 + Math.random() * 2200; return; }
        p.x = nx; p.n.classList.add('andando');
        p.n.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y}) scale(${p.s})`);
        if (Math.random() < .002) p.espera = 1500 + Math.random() * 2500;   // a veces se paran a mirar
      });
      paseo = requestAnimationFrame(paso);
    };
    paseo = requestAnimationFrame(paso);
  }
  function saludo(nombre, el) {
    const b = app.querySelector('.nv-bocadillo'); if (!b) return;
    const frase = nombre === 'Candela' ? (diaAdviento && !E.hechos[diaAdviento] ? '¡Hola! Hoy hay un juego nuevo en el calendario de Adviento. ¡Vamos!' : '¡Qué bien que hayas venido a la villa!') : SALUDOS[Math.floor(Math.random() * SALUDOS.length)];
    b.textContent = nombre + ': ' + frase; b.hidden = false; son('pop');
    el.classList.remove('hablando'); void el.getBBox; el.classList.add('hablando');
    clearTimeout(saludo.t); saludo.t = setTimeout(() => { b.hidden = true; }, 4000);
  }
  function adviento() {
    const orden = [7, 15, 2, 20, 11, 1, 18, 9, 24, 5, 13, 22, 3, 16, 8, 21, 12, 4, 19, 10, 23, 6, 14, 17];
    app.innerHTML = cabecera('Calendario de Adviento', true) + `<p class="nv-intro">Cada día se abre una ventanita con un juego. Al terminarlo ganas un adorno para tu árbol.</p>
      <div class="nv-adviento">${orden.map((d) => {
        const hecho = E.hechos[d], abre = d <= diaAdviento, juego = juegoDelDia(d);
        return `<button type="button" class="nv-puerta${hecho ? ' hecha' : ''}${abre ? '' : ' cerrada'}${d === diaAdviento ? ' hoy' : ''}" data-a="dia" data-v="${d}" ${abre ? '' : 'aria-disabled="true"'} aria-label="Día ${d}${hecho ? ', completado' : abre ? ', ' + juego.nombre : ', todavía cerrado'}">
          <span class="nv-num">${d}</span>${hecho ? `<span class="nv-premio">${svgAdorno(ADORNOS[(d - 1) % ADORNOS.length], COLORES[Object.keys(COLORES)[d % 6]], 34)}</span>` : abre ? `<small>${esc(juego.nombre)}</small>` : ''}</button>`;
      }).join('')}</div>`;
  }
  function juegoDelDia(d) { const t = ['arbol', 'regalos', 'memoria'][(d - 1) % 3]; return { tipo: t, nivel: d <= 8 ? 1 : d <= 16 ? 2 : 3, nombre: { arbol: 'Decora el árbol', regalos: 'Atrapa los regalos', memoria: 'Memoria de Navidad' }[t] }; }

  /* ---------- marco de juego ---------- */
  let juego = null;
  function abrirJuego(tipo, nivel, dia) {
    juego = { tipo, nivel, dia };
    app.innerHTML = cabecera(dia ? 'Día ' + dia + ' · ' + juegoDelDia(dia).nombre : { arbol: 'Taller del árbol', regalos: 'Estación del trineo', memoria: 'Casa de la memoria' }[tipo], true) + '<section class="nv-juego"></section>';
    const zona = app.querySelector('.nv-juego');
    ({ arbol: jArbol, regalos: jRegalos, memoria: jMemoria })[tipo](zona, nivel, dia);
  }
  function terminado(zona, dia, texto) {
    son('victoria');
    let premio = '';
    if (dia && !E.hechos[dia]) {
      E.hechos[dia] = 1; const a = ADORNOS[(dia - 1) % ADORNOS.length]; E.adornos.push(a); guardar();
      premio = `<div class="nv-premio-grande">${svgAdorno(a, COLORES[Object.keys(COLORES)[dia % 6]], 110)}</div><p>Has ganado ${esc(NOMBRE_ADORNO[a])} para tu árbol.</p>`;
    }
    const extra = dia && nHechos() === DIPLOMA_MIN ? '<p class="nv-aviso-ok">¡Ya puedes descargar tu Diploma de Adviento!</p>' : '';
    const capa = document.createElement('div'); capa.className = 'nv-fin';
    capa.innerHTML = `<div class="nv-fin-caja" role="dialog" aria-label="¡Conseguido!"><h2>¡Conseguido!</h2><p>${esc(texto || '¡Muy bien!')}</p>${premio}${extra}
      <div class="nv-fila">${dia ? '<button type="button" class="nv-btn" data-a="adviento">Ver el calendario</button>' : `<button type="button" class="nv-btn" data-a="otra">Jugar otra vez</button>`}<button type="button" class="nv-btn pri" data-a="villa">Volver a la villa</button></div></div>`;
    zona.appendChild(capa); capa.querySelector('.pri').focus();
  }

  /* ---------- juego 1: decora el árbol ---------- */
  const HUECOS = [[0, -118], [-22, -78], [24, -70], [-48, -30], [6, -36], [48, -22], [-70, 18], [-24, 10], [26, 16], [72, 24], [-88, 64], [-44, 60], [2, 66], [46, 58], [90, 70]];
  function arbolSVG(puestos, idx, conEstrella) {
    return `<svg viewBox="-130 -170 260 290" class="nv-arbol" aria-label="Árbol de Navidad">
      <rect x="-14" y="80" width="28" height="30" rx="4" fill="#6D4C41"/>
      <path d="M0-150L60-60H32L90 10H52L118 90H-118L-52 10H-90L-32-60H-60z" fill="#2E7D32" stroke="#1B5E20" stroke-width="5" stroke-linejoin="round"/>
      ${HUECOS.map(([x, y], i) => { const p = puestos[i]; return i === 0 ? '' : `<g class="nv-hueco${p ? ' lleno' : ''}" data-a="hueco" data-v="${i}" transform="translate(${x} ${y})" role="button" aria-label="Hueco ${i}${p ? ' con adorno' : ''}"><circle r="17" fill="${p ? 'transparent' : 'rgba(255,255,255,.18)'}" stroke="${p ? 'none' : 'rgba(255,255,255,.55)'}" stroke-width="2" stroke-dasharray="4 3"/>${p ? dibujo(p.k, COLORES[p.c]) : ''}</g>`; }).join('')}
      <g class="nv-hueco${conEstrella ? ' lleno' : ''}" data-a="hueco" data-v="0" transform="translate(0 -158) scale(1.3)" role="button" aria-label="Punta del árbol">${conEstrella ? dibujo('estrella') : '<circle r="15" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.6)" stroke-width="2" stroke-dasharray="4 3"/>'}</g></svg>`;
  }
  function jArbol(zona, nivel, dia) {
    const libre = !dia, colores = nivel === 1 ? ['rojo', 'azul'] : nivel === 2 ? ['rojo', 'azul', 'dorado'] : ['rojo', 'azul', 'dorado', 'morado'];
    const meta = {}; if (!libre) colores.forEach((c) => { meta[c] = rnd(1, nivel === 1 ? 3 : 4); });
    const puestos = libre ? Object.assign({}, E.arbol) : {}; let pincel = { k: 'bola', c: colores[0] };
    const misAdornos = [...new Set(E.adornos)];
    const pinta = () => {
      const cuenta = {}; Object.values(puestos).forEach((p) => { if (p && p.k === 'bola') cuenta[p.c] = (cuenta[p.c] || 0) + 1; });
      zona.innerHTML = `<div class="nv-taller"><div class="nv-arbol-caja">${arbolSVG(puestos, null, !!puestos[0])}</div>
        <div class="nv-panel">
          ${libre ? '<p class="nv-reto">Decora tu árbol como quieras. Puedes usar las bolas y los adornos que has ganado en el calendario.</p>' : `<p class="nv-reto">Pon en el árbol ${colores.map((c) => `<b class="nv-meta" data-color="${c}">${meta[c]} bolas ${NOMBRE_COLOR[c]}</b>`).join(', ')} y la estrella en la punta.</p>
          <ul class="nv-cuenta">${colores.map((c) => `<li class="${(cuenta[c] || 0) === meta[c] ? 'ok' : ''}"><span data-color="${c}"></span>${cuenta[c] || 0} / ${meta[c]}</li>`).join('')}<li class="${puestos[0] ? 'ok' : ''}">${svgAdorno('estrella', null, 18)} ${puestos[0] ? 1 : 0} / 1</li></ul>`}
          <p class="nv-sub">Elige y toca un hueco del árbol:</p>
          <div class="nv-paleta">${(libre ? Object.keys(COLORES) : colores).map((c) => `<button type="button" class="nv-pincel${pincel.k === 'bola' && pincel.c === c ? ' sel' : ''}" data-a="pincel" data-v="bola:${c}" aria-label="Bola ${NOMBRE_COLOR[c]}">${svgAdorno('bola', COLORES[c], 40)}</button>`).join('')}
            ${libre ? misAdornos.filter((a) => a !== 'bola').map((a) => `<button type="button" class="nv-pincel${pincel.k === a ? ' sel' : ''}" data-a="pincel" data-v="${a}:rojo" aria-label="${esc(NOMBRE_ADORNO[a])}">${svgAdorno(a, null, 40)}</button>`).join('') : ''}
            <button type="button" class="nv-pincel${pincel.k === 'quitar' ? ' sel' : ''}" data-a="pincel" data-v="quitar:x" aria-label="Quitar adorno">${ico('close')}</button></div>
          ${libre && !misAdornos.length ? '<p class="nv-sub">Completa días del calendario para ganar más adornos.</p>' : ''}
          <div class="nv-fila">${libre ? '<button type="button" class="nv-btn pri" data-a="guardar-arbol">Guardar mi árbol</button>' : '<button type="button" class="nv-btn pri" data-a="comprobar">Comprobar</button>'}</div><p class="nv-msg" role="status"></p></div></div>`;
      zona.querySelectorAll('[data-color]').forEach((n) => { n.style.setProperty('--c', COLORES[n.dataset.color]); });
    };
    zona.onclick = (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'pincel') { const [k, c] = b.dataset.v.split(':'); pincel = { k, c }; son('clic'); return pinta(); }
      if (a === 'hueco') { const i = Number(b.dataset.v); if (i === 0) puestos[0] = puestos[0] && pincel.k === 'quitar' ? null : { k: 'estrella' }; else puestos[i] = pincel.k === 'quitar' ? null : { k: pincel.k, c: pincel.c }; son('pop'); return pinta(); }
      if (a === 'guardar-arbol') { E.arbol = puestos; guardar(); son('exito'); zona.querySelector('.nv-msg').textContent = '¡Árbol guardado!'; return; }
      if (a === 'comprobar') {
        const cuenta = {}; Object.values(puestos).forEach((p) => { if (p && p.k === 'bola') cuenta[p.c] = (cuenta[p.c] || 0) + 1; });
        const ok = colores.every((c) => (cuenta[c] || 0) === meta[c]) && Object.keys(cuenta).every((c) => colores.includes(c)) && puestos[0];
        if (ok) return terminado(zona, dia, '¡Qué árbol más bonito! Has contado muy bien.');
        son('error'); const m = zona.querySelector('.nv-msg'); m.textContent = !puestos[0] ? 'Falta la estrella en la punta.' : 'Revisa cuántas bolas de cada color has puesto.'; m.classList.add('mal');
      }
      if (a === 'otra') abrirJuego('arbol', nivel, null);
    };
    pinta();
  }

  /* ---------- juego 2: atrapa los regalos ---------- */
  function jRegalos(zona, nivel, dia) {
    const objetivo = nivel === 1 ? rnd(5, 10) : nivel === 2 ? rnd(10, 20) : rnd(12, 30), hacen = 5;
    const opBuena = () => { if (nivel === 3 && Math.random() < .5) { const ds = []; for (let i = 2; i <= 10; i++) if (objetivo % i === 0 && objetivo / i <= 10) ds.push(i); if (ds.length) { const a = ds[rnd(0, ds.length - 1)]; return `${a} × ${objetivo / a}`; } } if (nivel > 1 && Math.random() < .4) { const b = rnd(1, 9); return `${objetivo + b} − ${b}`; } const a = rnd(0, objetivo); return `${a} + ${objetivo - a}`; };
    const opMala = () => { let r; do { r = Math.max(1, objetivo + rnd(-5, 5)); } while (r === objetivo); const a = rnd(0, r); return `${a} + ${r - a}`; };
    zona.innerHTML = `<p class="nv-reto">Mueve el trineo de Candela y atrapa ${hacen} regalos que den <b class="nv-objetivo">${objetivo}</b>.</p>
      <div class="nv-pista-caja"><canvas class="nv-pista" width="900" height="560" aria-label="Juego: atrapa los regalos. Usa las flechas o arrastra el trineo."></canvas>
      <div class="nv-marcador"><span>${svgAdorno('regalo', null, 26)} <b class="nv-n">0</b> / ${hacen}</span></div></div>
      <div class="nv-fila nv-flechas"><button type="button" class="nv-btn" data-a="izq" aria-label="Izquierda">${ico('izquierda') || '←'}</button><button type="button" class="nv-btn" data-a="der" aria-label="Derecha">${ico('derecha') || '→'}</button></div>`;
    const cv = zona.querySelector('canvas'), g = cv.getContext('2d'); let x = 450, cogidos = 0, regalos = [], t0 = performance.now(), ultimo = 0, vivo = true, teclas = {}, aviso = null;
    const COL = ['#E53935', '#1E88E5', '#43A047', '#8E24AA', '#FF8A00'];
    const nuevo = () => { const bueno = Math.random() < .5; regalos.push({ x: rnd(70, 830), y: -60, v: (1.2 + nivel * .35) * (0.85 + Math.random() * .3), txt: bueno ? opBuena() : opMala(), bueno, c: COL[rnd(0, 4)] }); };
    function trineo() {
      g.save(); g.translate(x, 500);
      g.fillStyle = '#B71C1C'; g.beginPath(); g.roundRect(-80, -40, 150, 46, 14); g.fill();
      g.strokeStyle = '#FFC107'; g.lineWidth = 6; g.beginPath(); g.moveTo(-90, 18); g.lineTo(80, 18); g.quadraticCurveTo(105, 18, 100, -4); g.stroke();
      g.fillStyle = '#F6D3B3'; g.beginPath(); g.arc(-10, -66, 24, 0, 7); g.fill();
      g.fillStyle = '#5C3418'; g.beginPath(); g.arc(-10, -74, 26, Math.PI, 0); g.fill(); g.fillRect(-36, -74, 10, 34); g.fillRect(6, -74, 10, 34);
      g.fillStyle = '#E53935'; g.beginPath(); g.moveTo(-36, -84); g.quadraticCurveTo(-10, -128, 22, -86); g.fill(); g.fillStyle = '#fff'; g.fillRect(-38, -90, 62, 10); g.beginPath(); g.arc(24, -96, 8, 0, 7); g.fill();
      g.fillStyle = '#1D1744'; g.beginPath(); g.arc(-18, -66, 3, 0, 7); g.arc(-2, -66, 3, 0, 7); g.fill();
      g.restore();
    }
    function regalo(r) {
      g.save(); g.translate(r.x, r.y); g.fillStyle = r.c; g.beginPath(); g.roundRect(-58, -34, 116, 68, 10); g.fill();
      g.fillStyle = '#FFC107'; g.fillRect(-6, -34, 12, 68); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.roundRect(-50, -16, 100, 32, 8); g.fill();
      g.fillStyle = '#1D1744'; g.font = '800 24px "Fredoka One", Plus Jakarta Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r.txt, 0, 1); g.restore();
    }
    function paso(t) {
      if (!vivo || !cv.isConnected) return;
      const dt = Math.min(40, t - (paso.t || t)); paso.t = t;
      if (teclas.izq) x -= dt * .55; if (teclas.der) x += dt * .55; x = Math.max(90, Math.min(810, x));
      if (t - ultimo > (1700 - nivel * 250) && regalos.length < 4) { nuevo(); ultimo = t; }
      g.clearRect(0, 0, 900, 560);
      const cielo = g.createLinearGradient(0, 0, 0, 560); cielo.addColorStop(0, '#1D1744'); cielo.addColorStop(1, '#5B14C8'); g.fillStyle = cielo; g.fillRect(0, 0, 900, 560);
      g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc((i * 131 + t * .02 * (i % 3 + 1)) % 900, (i * 71 + t * .04) % 560, 2, 0, 7); g.fill(); }
      g.fillStyle = '#E8F1FB'; g.fillRect(0, 520, 900, 40);
      regalos.forEach((r) => { r.y += r.v * dt * .1; regalo(r); });
      regalos = regalos.filter((r) => {
        if (r.y > 430 && r.y < 500 && Math.abs(r.x - x) < 100) {
          if (r.bueno) { cogidos++; son('moneda'); zona.querySelector('.nv-n').textContent = cogidos; aviso = { txt: '¡Bien! ' + r.txt + ' = ' + objetivo, ok: 1, t }; }
          else { son('error'); aviso = { txt: r.txt + ' no da ' + objetivo, ok: 0, t }; }
          return false;
        }
        return r.y < 620;
      });
      trineo();
      if (aviso && t - aviso.t < 1300) { g.font = '800 30px "Fredoka One", Plus Jakarta Sans, sans-serif'; g.textAlign = 'center'; g.fillStyle = aviso.ok ? '#FFE082' : '#FF8A80'; g.fillText(aviso.txt, 450, 60); }
      if (cogidos >= hacen) { vivo = false; return terminado(zona, dia, '¡Has atrapado todos los regalos!'); }
      requestAnimationFrame(paso);
    }
    const mover = (e) => { const r = cv.getBoundingClientRect(); x = (e.clientX - r.left) * 900 / r.width; };
    cv.addEventListener('pointerdown', (e) => { mover(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') mover(e); });
    const kd = (e) => { if (e.key === 'ArrowLeft') teclas.izq = 1; if (e.key === 'ArrowRight') teclas.der = 1; }, ku = (e) => { if (e.key === 'ArrowLeft') teclas.izq = 0; if (e.key === 'ArrowRight') teclas.der = 0; };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    zona.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-a=izq],[data-a=der]'); if (b) teclas[b.dataset.a] = 1; });
    zona.addEventListener('pointerup', () => { teclas.izq = teclas.der = 0; }); zona.addEventListener('pointerleave', () => { teclas.izq = teclas.der = 0; });
    zona.onclick = (e) => { const b = e.target.closest('[data-a=otra]'); if (b) { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); abrirJuego('regalos', nivel, null); } };
    requestAnimationFrame(paso);
  }

  /* ---------- juego 3: memoria de Navidad ---------- */
  function jMemoria(zona, nivel, dia) {
    const pares = nivel === 1 ? 4 : nivel === 2 ? 6 : 8;
    const tipos = mezcla(['estrella', 'campana', 'baston', 'copo', 'regalo', 'calcetin', 'vela', 'arbol', 'muneco', 'reno', 'galleta', 'bola']).slice(0, pares);
    const cartas = mezcla(tipos.concat(tipos)).map((k) => ({ k })); let abiertas = [], hechas = new Set(), intentos = 0, bloqueo = false;
    const pinta = () => {
      zona.innerHTML = `<p class="nv-reto">Da la vuelta a dos cartas y encuentra las parejas. Intentos: <b>${intentos}</b></p>
        <div class="nv-memoria c${cartas.length}">${cartas.map((c, i) => { const vis = abiertas.includes(i) || hechas.has(i); return `<button type="button" class="nv-carta${vis ? ' vista' : ''}${hechas.has(i) ? ' hecha' : ''}" data-a="carta" data-v="${i}" aria-label="${vis ? c.k : 'Carta boca abajo'}">${vis ? svgAdorno(c.k, '#E53935', 70) : '<span class="nv-dorso"></span>'}</button>`; }).join('')}</div>`;
    };
    zona.onclick = (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'otra') return abrirJuego('memoria', nivel, null);
      if (b.dataset.a !== 'carta' || bloqueo) return; const i = Number(b.dataset.v); if (abiertas.includes(i) || hechas.has(i)) return;
      abiertas.push(i); son('hoja'); pinta();
      if (abiertas.length === 2) {
        intentos++; bloqueo = true;
        setTimeout(() => {
          const [a, c] = abiertas; if (cartas[a].k === cartas[c].k) { hechas.add(a); hechas.add(c); son('exito'); }
          abiertas = []; bloqueo = false; pinta();
          if (hechas.size === cartas.length) terminado(zona, dia, `¡Has encontrado todas las parejas en ${intentos} intentos!`);
        }, 750);
      }
    };
    pinta();
  }

  /* ---------- descargas con nombre (se crean aquí; el nombre no se guarda) ---------- */
  const CARTAS = [
    ['¡Feliz Navidad!', 'Este año has descubierto un montón de cosas nuevas conmigo en Placeta Junior. Has sumado, has leído, has jugado y, sobre todo, nunca te has rendido.', 'En estas fiestas te deseo tardes de juegos, risas con tu familia y mucho chocolate caliente. ¡Nos vemos en enero con nuevas aventuras!'],
    ['¡Qué alegría escribirte!', 'Me he enterado de que has abierto las ventanitas del calendario de Adviento. ¡Eso sí que es constancia! Los adornos de tu árbol brillan gracias a ti.', 'Te propongo un reto para estas vacaciones: enseña a alguien de tu casa algo que hayas aprendido. Seguro que se quedan con la boca abierta.'],
    ['¡Hola desde la Villa de Navidad!', 'Aquí está nevando muchísimo y los vecinos y yo hemos preparado un árbol enorme. Pero el más bonito es el que has decorado tú.', 'Gracias por jugar y aprender conmigo. Pide un deseo muy grande este año, ¡y que se cumpla!'],
    ['¡Tengo un secreto para ti!', 'Las personas que aprenden cosas nuevas cada día tienen un superpoder: la curiosidad. Y tú lo tienes, porque te he visto en acción.', 'Usa ese superpoder en estas fiestas: mira las estrellas, cuenta los regalos, lee un cuento. ¡Feliz Navidad y feliz año nuevo!'],
    ['¡Brindo con turrón por ti!', 'Este año hemos resuelto problemas, conectado sílabas, mezclado colores y hasta hemos hundido barcos piratas. ¡Qué equipo hacemos!', 'Descansa, disfruta y comparte. En el año nuevo te esperan retos todavía más divertidos. ¡Un abrazo enorme!'],
    ['¡Una carta muy especial!', 'Cuando abres una actividad, yo me pongo muy contenta, porque sé que vas a aprender algo nuevo. Este año lo has hecho genial.', 'Te deseo una Navidad llena de luz, de juegos y de cariño. Y recuerda: equivocarse también es aprender. ¡Hasta muy pronto!']
  ];
  function descarga(tipo) {
    if (tipo === 'carta' && !cartaLista) return aviso('La carta de Candela llega el 25 de diciembre. ¡Vuelve ese día!');
    if (tipo === 'diploma' && nHechos() < DIPLOMA_MIN) return aviso(`Para el diploma tienes que completar ${DIPLOMA_MIN} días del calendario. Llevas ${nHechos()}.`);
    if (tipo === 'carta' && E.carta == null) { E.carta = rnd(0, CARTAS.length - 1); guardar(); }
    const carta = tipo === 'carta';
    app.innerHTML = cabecera(carta ? 'Correos de Candela' : 'Diploma de Adviento', true) + `<section class="nv-descarga">
      <p class="nv-intro">${carta ? '¡Candela quiere escribirte una carta! Dile cómo te llamas.' : '¡Enhorabuena! Escribe tu nombre para crear tu diploma.'}</p>
      <form class="nv-nombre-form"><label class="nv-nombre">Tu nombre<input maxlength="28" autocomplete="off" placeholder="Escribe tu nombre"></label>${carta ? '<button type="submit" class="nv-btn pri">Recibir mi carta</button>' : ''}</form>
      <p class="nv-privado">${ico('candado')} Tu nombre solo se usa para crear la imagen en este dispositivo. No se guarda ni se envía a ningún sitio.</p>
      <div class="nv-escribiendo" hidden></div>
      <div class="nv-resultado"${carta ? ' hidden' : ''}><canvas class="nv-papel" width="${carta ? 1240 : 1754}" height="${carta ? 1754 : 1240}"></canvas>
      <div class="nv-fila"><button type="button" class="nv-btn pri" data-a="bajar">${ico('download')} Descargar</button></div></div></section>`;
    const cv = app.querySelector('canvas'), inp = app.querySelector('input');
    const pinta = () => (carta ? pintaCarta : pintaDiploma)(cv.getContext('2d'), inp.value.trim());
    inp.addEventListener('input', () => { inp.classList.remove('falta'); if (!carta || !app.querySelector('.nv-resultado').hidden) pinta(); });
    document.fonts.ready.then(pinta); pinta(); inp.focus();
    app.querySelector('.nv-nombre-form').addEventListener('submit', (e) => {
      e.preventDefault(); if (!carta) return;
      const nombre = inp.value.trim(); if (!nombre) { inp.focus(); inp.classList.add('falta'); return; }
      escribiendo(nombre, () => { pinta(); const r = app.querySelector('.nv-resultado'); r.hidden = false; r.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    });
    app.querySelector('[data-a=bajar]').onclick = () => {
      if (!inp.value.trim()) { inp.focus(); inp.classList.add('falta'); return; }
      const a = document.createElement('a'); a.download = (carta ? 'carta-de-candela' : 'diploma-adviento') + '.png'; a.href = cv.toDataURL('image/png'); a.click(); son('exito');
    };
  }
  // Candela sentada en su mesa escribiendo la carta; al terminar, la entrega
  function escribiendo(nombre, listo) {
    const z = app.querySelector('.nv-escribiendo'), V = window.PJVilla; app.querySelector('.nv-resultado').hidden = true;
    const reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    z.hidden = false;
    z.innerHTML = `<svg viewBox="0 0 600 380" class="nv-mesa" role="img" aria-label="Candela está escribiendo tu carta">
      <rect width="600" height="380" rx="26" fill="#2A1F5A"/><rect x="40" y="40" width="150" height="110" rx="10" fill="#4D3B9E"/><path d="M115 40v110M40 95h150" stroke="#2A1F5A" stroke-width="6"/>
      ${Array.from({ length: 14 }, (_, i) => `<circle cx="${55 + (i * 37) % 130}" cy="${55 + (i * 23) % 85}" r="2" fill="#fff" class="nv-copo-v c${i % 6}"/>`).join('')}
      <g transform="translate(500 170) scale(4)">${dibujo('arbol')}</g><g transform="translate(500 92) scale(1.4)">${dibujo('estrella')}</g>
      <g transform="translate(210 250) scale(2.1)">${V ? V.personaje(Object.assign({}, V.CANDELA, { pose: 'lleva' })) : ''}</g>
      <rect x="60" y="300" width="480" height="20" rx="6" fill="#8D6E63"/><rect x="72" y="318" width="456" height="62" fill="#6D4C41"/><path d="M90 340h420" stroke="#8D6E63" stroke-width="4"/>
      <g transform="translate(330 222) rotate(-6)"><rect width="190" height="80" rx="6" fill="#FFFDF7" stroke="#E0D7F5" stroke-width="2"/>
        <text x="14" y="24" class="nv-mesa-txt">Hola, ${esc(nombre)}:</text>
        ${[40, 52, 64].map((y, i) => `<path d="M14 ${y}h${150 - i * 30}" stroke="#5B14C8" stroke-width="3" stroke-linecap="round" class="nv-linea l${i}"/>`).join('')}
        <g class="nv-pluma"><path d="M0 0l26-26 6 6-26 26z" fill="#FF8A00"/><path d="M0 0l-4 6 6-4z" fill="#1D1744"/></g></g>
    </svg><p class="nv-mesa-pie">Candela te está escribiendo una carta…</p>`;
    son('hoja');
    const tiempo = reducido ? 600 : 4600;
    setTimeout(() => son('hoja'), 1500); setTimeout(() => son('hoja'), 3000);
    setTimeout(() => { const p = z.querySelector('.nv-mesa-pie'); if (p) p.textContent = '¡Ya está! Aquí tienes tu carta.'; son('victoria'); }, tiempo - 500);
    setTimeout(() => { z.hidden = true; listo(); }, tiempo + 400);
  }
  function envolver(g, texto, x, y, ancho, alto) {
    const pal = texto.split(' '); let linea = '', yy = y;
    pal.forEach((p) => { const prueba = linea ? linea + ' ' + p : p; if (g.measureText(prueba).width > ancho) { g.fillText(linea, x, yy); linea = p; yy += alto; } else linea = prueba; });
    if (linea) g.fillText(linea, x, yy); return yy + alto;
  }
  function borde(g, W, H) {
    g.fillStyle = '#FFFDF7'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#B71C1C'; g.lineWidth = 26; g.strokeRect(30, 30, W - 60, H - 60);
    g.strokeStyle = '#FFC107'; g.lineWidth = 6; g.strokeRect(62, 62, W - 124, H - 124);
    const franja = ['#E53935', '#FF8A00', '#FFD21F', '#2FCB3B', '#2E8BFF']; franja.forEach((c, i) => { g.fillStyle = c; g.fillRect(30 + i * (W - 60) / 5, 30, (W - 60) / 5, 14); });
  }
  function adornoCanvas(g, k, x, y, s, c) { const im = new Image(); im.onload = () => g.drawImage(im, x - 22 * s, y - 22 * s, 44 * s, 44 * s); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-22 -22 44 44">${dibujo(k, c)}</svg>`); }
  function pintaDiploma(g, nombre) {
    const W = 1754, H = 1240; borde(g, W, H);
    g.textAlign = 'center'; g.fillStyle = '#5B14C8'; g.font = '700 64px "Fredoka One", sans-serif'; g.fillText('PLACETA JUNIOR', W / 2, 200);
    g.fillStyle = '#B71C1C'; g.font = '700 120px "Fredoka One", sans-serif'; g.fillText('Diploma de Adviento', W / 2, 360);
    g.fillStyle = '#4A4270'; g.font = '500 44px Plus Jakarta Sans, "Fredoka One", sans-serif'; g.fillText('Se entrega con mucha alegría a', W / 2, 470);
    g.fillStyle = '#1D1744'; g.font = '700 110px HandlyCasual, "Fredoka One", sans-serif'; g.fillText(nombre || '________________', W / 2, 620);
    g.strokeStyle = '#FFC107'; g.lineWidth = 5; g.beginPath(); g.moveTo(W / 2 - 480, 655); g.lineTo(W / 2 + 480, 655); g.stroke();
    g.fillStyle = '#4A4270'; g.font = '500 44px Plus Jakarta Sans, "Fredoka One", sans-serif';
    envolver(g, `por abrir las ventanitas del calendario de Adviento ${ANIO} de la Villa de Navidad y completar ${nHechos()} días de juegos y retos.`, W / 2, 760, 1200, 62);
    g.font = '700 46px HandlyCasual, "Fredoka One", sans-serif'; g.fillStyle = '#5B14C8'; g.fillText('Candela', W / 2 + 470, 1040); g.font = '500 30px Plus Jakarta Sans, sans-serif'; g.fillStyle = '#6B6290'; g.fillText('Villa de Navidad · Diciembre de ' + ANIO, W / 2 - 400, 1040);
    ['estrella', 'campana', 'bola', 'baston', 'copo', 'regalo'].forEach((k, i) => adornoCanvas(g, k, 170 + i * 283, 1130, 1.8, ['#E53935', '#1E88E5', '#43A047', '#FFC107', '#8E24AA', '#E53935'][i]));
  }
  function pintaCarta(g, nombre) {
    const W = 1240, H = 1754, C = CARTAS[E.carta || 0]; borde(g, W, H);
    g.textAlign = 'left'; g.fillStyle = '#5B14C8'; g.font = '700 44px "Fredoka One", sans-serif'; g.fillText('Villa de Navidad, 25 de diciembre de ' + ANIO, 140, 210);
    g.fillStyle = '#1D1744'; g.font = '700 80px HandlyCasual, "Fredoka One", sans-serif'; g.fillText('Hola, ' + (nombre || '________') + ':', 140, 360);
    g.fillStyle = '#B71C1C'; g.font = '700 66px HandlyCasual, "Fredoka One", sans-serif'; g.fillText(C[0], 140, 480);
    g.fillStyle = '#2A2350'; g.font = '500 54px HandlyCasual, Plus Jakarta Sans, sans-serif';
    let y = envolver(g, C[1], 140, 590, 960, 78); y = envolver(g, C[2], 140, y + 40, 960, 78);
    g.fillStyle = '#5B14C8'; g.font = '700 70px HandlyCasual, "Fredoka One", sans-serif'; g.fillText('Un abrazo,', 700, Math.min(H - 330, y + 90)); g.fillText('Candela', 760, Math.min(H - 240, y + 180));
    ['bola', 'estrella', 'campana', 'regalo'].forEach((k, i) => adornoCanvas(g, k, 180 + i * 120, H - 200, 1.6, ['#E53935', '#FFC107', '#FFC107', '#1E88E5'][i]));
    // Foto de Candela junto a la firma
    const foto = new Image(); foto.onload = () => { const cx = 1000, cy = H - 230, r = 120; g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#FFE082'; g.fill(); g.clip(); g.drawImage(foto, cx - r * 1.15, cy - r * 1.05, r * 2.3, r * 2.3); g.restore(); g.strokeStyle = '#B71C1C'; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); };
    foto.src = '/img/miniaturas/candela-' + (1 + (E.carta || 0) % 3) + '.webp';
  }
  function aviso(t) { const p = document.createElement('div'); p.className = 'nv-toast'; p.textContent = t; document.body.appendChild(p); setTimeout(() => p.remove(), 3200); son('error'); }

  /* ---------- navegación ---------- */
  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b || b.closest('.nv-juego') && !['villa', 'adviento'].includes(b.dataset.a)) return;
    const a = b.dataset.a; if (b.tagName === 'A') e.preventDefault();
    if (a === 'saludo') return saludo(b.dataset.v, b);
    if (a === 'villa') { son('clic'); return villa(); }
    if (a === 'adviento') { son('abrir'); return adviento(); }
    if (a === 'dia') { const d = Number(b.dataset.v); if (d > diaAdviento) return aviso('Esta ventanita se abre el ' + d + ' de diciembre.'); const j = juegoDelDia(d); son('abrir'); return abrirJuego(j.tipo, j.nivel, d); }
    if (a === 'arbol' || a === 'regalos' || a === 'memoria') { son('abrir'); return abrirJuego(a, a === 'arbol' ? 2 : Math.min(3, 1 + Math.floor(nHechos() / 8)), null); }
    if (a === 'carta' || a === 'diploma') return descarga(a);
  });
  villa();
})();
