/* Placeta Junior · tarjetas del material de Lengua. Se usan en la portada y en /lengua. */
(function (g) {
  'use strict';
  const svg = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const T = [
    { id: 'letras', nom: 'Letras', desc: 'Vocales y abecedario.', c: '#7C3AED', fondo: '#EDE4FF', ico: 'Aa',
      art: '<span class="fila"><span class="bola" style="color:#C2560A">A</span><span class="bola">B</span><span class="bola">C</span></span>' },
    { id: 'silabas', nom: 'Sílabas', desc: 'Separa, cuenta y ordena.', c: '#EF4B6C', fondo: '#FFE3E8', ico: svg('<circle cx="7" cy="12" r="3.5"/><circle cx="17" cy="12" r="3.5"/>'),
      art: '<span class="fila"><span class="pastilla">PA</span><span class="pastilla">TO</span></span><span class="fila"><span class="punto"></span><span class="punto"></span></span>' },
    { id: 'frases', nom: 'Frases', desc: 'Ordena, copia y escribe.', c: '#0E8F6E', fondo: '#DCF7EA', ico: svg('<path d="M5 7h14M5 12h14M5 17h9"/>'),
      art: '<span style="font-size:15px">EL GATO DUERME.</span><span class="raya"></span><span class="raya d"></span>' },
    { id: 'lectura', nom: 'Lectura', desc: 'Cuentos con preguntas.', c: '#E06A00', fondo: '#FFF1C9', ico: svg('<path d="M12 6c-2-1.5-5-2-8-1v13c3-1 6-.5 8 1 2-1.5 5-2 8-1V5c-3-1-6-.5-8 1zm0 0v13"/>'),
      art: '<span class="hoja">LOLA TIENE UN GATO.<br><br>¿QUIÉN TIENE UN GATO?</span>' }
  ];
  const estrellas = (id) => { try { const p = JSON.parse(localStorage.getItem('pj-lengua') || '{}'); return Object.keys(p).filter((k) => k.startsWith(id + '.')).reduce((n, k) => n + (Number(p[k]) || 0), 0); } catch (e) { return 0; } };
  const html = () => '<div class="lg-cards">' + T.map((t) => {
    const n = estrellas(t.id);
    return `<a class="lg-card" href="/lengua/${t.id}" data-lg="${t.id}"><span class="lg-art" style="background:${t.fondo}" aria-hidden="true">${t.art}</span><span class="lg-nom"><span class="lg-ico" style="--c:${t.c}">${t.ico}</span>${t.nom}</span><span class="lg-desc">${t.desc}</span>${n ? `<span class="lg-estrellas">★ ${n}</span>` : ''}</a>`;
  }).join('') + '</div>';
  g.PJLengua = { tarjetas: T, html };
})(typeof window !== 'undefined' ? window : globalThis);
