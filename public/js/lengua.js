/* Placeta Junior · Lengua interactiva: letras, sílabas, frases y lectura. Sin cuenta: las estrellas se guardan en el navegador. */
(function () {
  'use strict';
  const D = window.PJLenguaDatos, M = window.PJLengua, app = document.getElementById('lg');
  const RONDAS = 6;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const baraja = (a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const son = (n) => { if (window.pjSonido && window.pjSonido[n]) window.pjSonido[n](); };
  function decir(t, lento) {
    if (!('speechSynthesis' in window) || (window.pjSonido && window.pjSonido.isMuted())) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(t).toLowerCase()); u.lang = 'es-ES'; u.rate = lento ? .7 : .9; speechSynthesis.speak(u);
  }
  const altavoz = (t, etiqueta) => `<button type="button" class="lg-oir" data-decir="${esc(t)}"><span aria-hidden="true">🔊</span> ${etiqueta || 'Escuchar'}</button>`;
  const otras = (lista, buena, n) => baraja(lista.filter((x) => x !== buena)).slice(0, n);
  const opciones = (ops, cls) => `<div class="lg-ops ${cls || ''}">` + ops.map((o) => `<button type="button" class="lg-op" data-op="${esc(o)}">${esc(o)}</button>`).join('') + '</div>';

  /* ---------- modos ---------- */
  // Cada modo: nombre, ayuda y ronda(i) → {html, ok(op|accion), decir}
  function elegir(html, buena, dicho) { return { html, buena: String(buena), decir: dicho }; }
  const MODOS = {
    letras: {
      explorar: { nom: 'Explora', libre: true, ayuda: 'Toca una letra para oírla.' },
      vocales: { nom: 'Vocales', ayuda: 'Escucha y toca la vocal.', crear: () => baraja('AEIOU'.split('').concat(['A', 'E'])).slice(0, RONDAS).map((l) => { const f = D.abecedario.find((x) => x[0] === l); return elegir(`<p class="lg-dibujo" aria-hidden="true">${f[2]}</p><p class="lg-palabra">${f[1].replace(l, '<span class="lg-falta">&nbsp;</span>')}</p>${altavoz(f[1])}${opciones('AEIOU'.split(''), 'letras')}`, l, f[1]); }) },
      empieza: { nom: '¿Con qué empieza?', ayuda: 'Toca la primera letra de la palabra.', crear: () => baraja(D.abecedario.filter((f) => !'KWXÑ'.includes(f[0]))).slice(0, RONDAS).map((f) => elegir(`<p class="lg-dibujo" aria-hidden="true">${f[2]}</p><p class="lg-palabra"><span class="lg-falta">&nbsp;</span>${f[1].slice(1)}</p>${altavoz(f[1])}${opciones(baraja([f[0], ...otras(D.abecedario.map((x) => x[0]), f[0], 3)]), 'letras')}`, f[0], f[1])) },
      orden: { nom: 'Abecedario', ayuda: '¿Qué letra va en el hueco?', crear: () => { const abc = D.abecedario.map((x) => x[0]); return baraja(abc.slice(1, -1).map((_, i) => i + 1)).slice(0, RONDAS).map((i) => elegir(`<div class="lg-serie"><span>${abc[i - 1]}</span><span class="lg-falta">?</span><span>${abc[i + 1]}</span></div>${opciones(baraja([abc[i], ...otras(abc.filter((l) => l !== abc[i - 1] && l !== abc[i + 1]), abc[i], 3)]), 'letras')}`, abc[i])); } }
    },
    silabas: {
      cuenta: { nom: 'Cuenta', ayuda: '¿Cuántas sílabas tiene? Da una palmada por cada una.', crear: () => baraja(D.palabras).slice(0, RONDAS).map((w) => elegir(`<p class="lg-dibujo" aria-hidden="true">${w.e}</p><p class="lg-palabra">${w.s.join('')}</p>${altavoz(w.s.join(''))}${opciones(['1', '2', '3', '4'], 'numeros')}`, w.s.length, w.s.join(''))) },
      separa: { nom: 'Separa', ayuda: 'Toca entre las letras para cortar la palabra en sílabas.', crear: () => baraja(D.palabras.filter((w) => w.s.length > 1)).slice(0, RONDAS).map((w) => { const p = w.s.join(''); let n = 0; const cortes = w.s.slice(0, -1).map((s) => (n += s.length)); return { tipo: 'separa', buena: cortes.join(','), solucion: w.s.join(' - '), decir: p, html: `<p class="lg-dibujo" aria-hidden="true">${w.e}</p><div class="lg-cortar" style="--n:${p.length}">` + p.split('').map((c, i) => `<span>${c}</span>` + (i < p.length - 1 ? `<button type="button" class="lg-corte" data-corte="${i + 1}" aria-pressed="false" aria-label="Cortar después de ${p.slice(0, i + 1)}"></button>` : '')).join('') + `</div>${altavoz(p)}<button type="button" class="lg-hecho" data-comprobar>Comprobar</button>` }; }) },
      ordena: { nom: 'Ordena', ayuda: 'Toca las sílabas en orden.', crear: () => baraja(D.palabras.filter((w) => w.s.length > 1)).slice(0, RONDAS).map((w) => fichas(w.s, '', `<p class="lg-dibujo" aria-hidden="true">${w.e}</p>${altavoz(w.s.join(''))}`, w.s.join(''))) }
    },
    frases: {
      ordena: { nom: 'Ordena', ayuda: 'Toca las palabras en orden para formar la frase.', crear: () => baraja(D.frases).slice(0, RONDAS).map(([f, e]) => fichas(f.replace('.', '').split(' '), ' ', `<p class="lg-dibujo" aria-hidden="true">${e}</p>${altavoz(f)}`, f)) },
      copia: { nom: 'Copia', ayuda: 'Copia la frase en la línea.', crear: () => baraja(D.frases).slice(0, 4).map(([f, e]) => ({ tipo: 'copia', buena: f, solucion: f, decir: f, html: `<p class="lg-dibujo" aria-hidden="true">${e}</p><p class="lg-modelo">${f}</p>${altavoz(f)}<input class="lg-linea" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Escribe la frase"><button type="button" class="lg-hecho" data-comprobar>Comprobar</button>` })) },
      escribe: { nom: 'Escribe', ayuda: 'Escribe tu propia frase con la palabra.', crear: () => baraja(D.escribir).slice(0, 4).map(([e, p]) => ({ tipo: 'escribe', buena: p, solucion: '', decir: p, html: `<p class="lg-dibujo" aria-hidden="true">${e}</p><p class="lg-palabra">${p}</p>${altavoz(p)}<input class="lg-linea" type="text" autocomplete="off" spellcheck="true" aria-label="Escribe una frase con la palabra ${p}"><button type="button" class="lg-hecho" data-comprobar>Ya está</button>` })) }
    },
    lectura: Object.fromEntries(D.cuentos.map((c, n) => [String(n + 1), { nom: c.t, icono: c.e, ayuda: 'Lee el cuento y responde.', crear: () => c.q.map(([q, ...ops]) => elegir(`<article class="lg-cuento"><h2><span aria-hidden="true">${c.e}</span> ${c.t}</h2>${c.x.map((l) => `<p>${l}</p>`).join('')}${altavoz(c.x.join(' '), 'Leer en voz alta')}</article><p class="lg-pregunta">${q}</p>${opciones(baraja(ops), 'largas')}`, ops[0])) }]))
  };
  function fichas(partes, union, cabecera, dicho) {
    let desorden = baraja(partes); if (partes.length > 1 && desorden.join('|') === partes.join('|')) desorden = desorden.slice(1).concat(desorden[0]);
    return { tipo: 'fichas', buena: partes.join(union), union, n: partes.length, solucion: partes.join(union), decir: dicho, html: `${cabecera}<div class="lg-hueco" aria-live="polite" aria-label="Tu respuesta"></div><div class="lg-ops fichas">` + desorden.map((p) => `<button type="button" class="lg-op" data-ficha="${esc(p)}">${esc(p)}</button>`).join('') + '</div>' };
  }
  const limpia = (s) => s.toUpperCase().replace(/[.!¡]/g, '').replace(/\s+/g, ' ').trim();
  const sinTildes = (s) => s.normalize('NFD').replace(/[\u0300\u0301\u0308]/g, '').normalize('NFC');

  /* ---------- progreso ---------- */
  const leer = () => { try { return JSON.parse(localStorage.getItem('pj-lengua') || '{}'); } catch (e) { return {}; } };
  const guardar = (k, v) => { const p = leer(); p[k] = Math.max(v, p[k] || 0); try { localStorage.setItem('pj-lengua', JSON.stringify(p)); } catch (e) { /* sin almacenamiento */ } };

  /* ---------- pantallas ---------- */
  let E = null;
  const ruta = () => { const [, , sec, modo] = location.pathname.replace(/\/$/, '').split('/'); return { sec: MODOS[sec] ? sec : null, modo }; };
  function ir(url) { history.pushState(null, '', url); pintar(); }
  function pintar() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const { sec, modo } = ruta(), t = M.tarjetas.find((x) => x.id === sec);
    document.title = (t ? t.nom + ' · ' : '') + 'Lengua para jugar · Placeta Junior';
    document.body.style.setProperty('--c', t ? t.c : '#5B14C8');
    if (!sec) { app.innerHTML = `<h1>Lengua para jugar</h1>${M.html()}`; E = null; return; }
    const modos = MODOS[sec], m = modos[modo] ? modo : (sec === 'lectura' ? null : Object.keys(modos)[0]);
    const guardado = leer();
    const cab = `<div class="lg-cab"><a class="lg-atras" href="${sec === 'lectura' && m ? '/lengua/lectura' : '/lengua'}" aria-label="Volver">←</a><h1>${t.nom}</h1></div>`;
    if (!m) { E = null; app.innerHTML = cab + '<div class="lg-estante">' + Object.entries(modos).map(([k, x]) => `<a href="/lengua/lectura/${k}" class="lg-libro"><span aria-hidden="true">${x.icono}</span><b>${x.nom}</b><small>${guardado['lectura.' + k] ? '★'.repeat(guardado['lectura.' + k]) : '3 preguntas'}</small></a>`).join('') + '</div>'; return; }
    const pest = sec === 'lectura' ? '' : '<nav class="lg-modos" aria-label="Juegos">' + Object.entries(modos).map(([k, x]) => `<a href="/lengua/${sec}/${k}"${k === m ? ' aria-current="page"' : ''}>${x.nom}</a>`).join('') + '</nav>';
    app.innerHTML = cab + pest + `<p class="lg-ayuda">${modos[m].ayuda}</p><section class="lg-panel" id="lg-panel"></section>`;
    const actual = app.querySelector('[aria-current]'); if (actual) actual.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (modos[m].libre) { E = null; return explorar(); }
    E = { sec, m, rondas: modos[m].crear(), i: 0, aciertos: 0, fallos: 0, hecha: false };
    ronda();
  }
  function explorar() {
    const p = document.getElementById('lg-panel');
    p.innerHTML = '<div class="lg-ficha-letra" aria-live="polite"><span class="lg-grande">A a</span><span class="lg-dibujo" aria-hidden="true">✈️</span><span class="lg-palabra">AVIÓN</span></div><div class="lg-abc">' + D.abecedario.map(([l]) => `<button type="button" data-letra="${l}" class="${'AEIOU'.includes(l) ? 'vocal' : ''}" aria-pressed="${l === 'A'}">${l}</button>`).join('') + '</div>';
  }
  function ronda() {
    const p = document.getElementById('lg-panel'), r = E.rondas[E.i]; E.hecha = false; E.usado = [];
    p.innerHTML = `<div class="lg-puntos" role="img" aria-label="Pregunta ${E.i + 1} de ${E.rondas.length}">${E.rondas.map((_, k) => `<i class="${k < E.i ? 'ok' : k === E.i ? 'ya' : ''}"></i>`).join('')}</div>${r.html}<div class="lg-aviso" role="status"></div>`;
  }
  const aviso = (t, cls) => { const a = app.querySelector('.lg-aviso'); if (a) { a.textContent = t; a.className = 'lg-aviso ' + (cls || ''); } };
  function acierto(texto) {
    if (E.hecha) return; E.hecha = true; if (!E.fallado) E.aciertos++; E.fallado = false; son('exito');
    const r = E.rondas[E.i]; if (r.decir && E.sec !== 'lectura') decir(r.decir);
    aviso(texto || ['¡Muy bien!', '¡Genial!', '¡Eso es!', '¡Perfecto!'][E.i % 4], 'bien');
    app.querySelectorAll('#lg-panel .lg-op,#lg-panel .lg-corte,#lg-panel .lg-hecho,#lg-panel input').forEach((b) => { b.disabled = true; });
    const n = document.createElement('button'); n.type = 'button'; n.className = 'lg-sigue'; n.dataset.sigue = ''; n.textContent = E.i + 1 < E.rondas.length ? 'Siguiente →' : 'Ver mis estrellas ★';
    document.getElementById('lg-panel').appendChild(n); n.focus(); n.scrollIntoView({ block: 'nearest' });
  }
  function fallo(texto) { E.fallado = true; son('error'); aviso(texto || 'Casi. ¡Prueba otra vez!', 'mal'); }
  function final() {
    const n = E.aciertos / E.rondas.length >= .99 ? 3 : E.aciertos / E.rondas.length >= .6 ? 2 : 1;
    guardar(E.sec + '.' + E.m, n); son('victoria');
    document.getElementById('lg-panel').innerHTML = `<div class="lg-fin"><p class="lg-grande" aria-label="${n} de 3 estrellas">${'★'.repeat(n)}<span>${'★'.repeat(3 - n)}</span></p><p class="lg-palabra">${n === 3 ? '¡Todo a la primera!' : '¡Conseguido!'}</p><p>${E.aciertos} de ${E.rondas.length} a la primera.</p><button type="button" class="lg-sigue" data-otra>Jugar otra vez</button><a class="lg-volver" href="${E.sec === 'lectura' ? '/lengua/lectura' : '/lengua'}">${E.sec === 'lectura' ? 'Otro cuento' : 'Elegir otra cosa'}</a></div>`;
  }
  function comprobar() {
    const r = E.rondas[E.i], input = app.querySelector('.lg-linea');
    if (r.tipo === 'separa') {
      const c = [...app.querySelectorAll('.lg-corte[aria-pressed="true"]')].map((b) => b.dataset.corte).join(',');
      return c === r.buena ? acierto(r.solucion) : fallo('Casi. Di la palabra despacio y da palmadas.');
    }
    const v = limpia(input.value);
    if (r.tipo === 'copia') {
      const b = limpia(r.buena);
      if (v === b) return acierto();
      if (sinTildes(v) === sinTildes(b)) return acierto('¡Muy bien! Fíjate en la tilde: ' + r.buena);
      return fallo('Mira la frase letra por letra y vuelve a probar.');
    }
    if (v.split(' ').length >= 3 && sinTildes(v).includes(sinTildes(r.buena))) return acierto('¡Buena frase! Léela en voz alta.');
    return fallo('Escribe al menos tres palabras y usa «' + r.buena + '».');
  }

  app.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href^="/lengua"]');
    if (a && !ev.ctrlKey && !ev.metaKey) { ev.preventDefault(); son('clic'); ir(a.getAttribute('href')); window.scrollTo(0, 0); return; }
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.decir) return decir(b.dataset.decir, true);
    if (b.dataset.letra) {
      const f = D.abecedario.find((x) => x[0] === b.dataset.letra), c = app.querySelector('.lg-ficha-letra');
      app.querySelectorAll('[data-letra]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      c.innerHTML = `<span class="lg-grande">${f[0]} ${f[0].toLowerCase()}</span><span class="lg-dibujo" aria-hidden="true">${f[2]}</span><span class="lg-palabra">${f[1]}</span>`;
      son('pop'); return decir(f[0] + '. ' + f[1]);
    }
    if (!E) return;
    if (b.hasAttribute('data-sigue')) { E.i++; return E.i < E.rondas.length ? ronda() : final(); }
    if (b.hasAttribute('data-otra')) return pintar();
    if (b.hasAttribute('data-comprobar')) return comprobar();
    const r = E.rondas[E.i];
    if (b.dataset.corte) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); return son('pop'); }
    if (b.dataset.op !== undefined) {
      if (b.dataset.op === r.buena) { b.classList.add('bien'); const h = app.querySelector('#lg-panel .lg-falta'); if (h) h.textContent = r.buena; return acierto(); }
      b.classList.add('mal'); b.disabled = true; return fallo();
    }
    if (b.dataset.ficha !== undefined) {
      const hueco = app.querySelector('.lg-hueco');
      E.usado.push(b); b.disabled = true; son('pop');
      const s = document.createElement('button'); s.type = 'button'; s.className = 'lg-puesta'; s.dataset.quita = ''; s.textContent = b.dataset.ficha; s.setAttribute('aria-label', 'Quitar ' + b.dataset.ficha); hueco.appendChild(s);
      if (E.usado.length === r.n) {
        const v = E.usado.map((x) => x.dataset.ficha).join(r.union);
        if (v === r.buena.replace('.', '')) return acierto(r.solucion);
        fallo('Ese orden no es. Toca una ficha para quitarla.');
      }
      return;
    }
    if (b.hasAttribute('data-quita') && !E.hecha) {
      const k = [...b.parentNode.children].indexOf(b), f = E.usado.splice(k, 1)[0]; if (f) f.disabled = false; b.remove(); aviso('');
    }
  });
  app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.classList.contains('lg-linea')) comprobar(); });
  window.addEventListener('popstate', pintar);
  pintar();
})();
