/* Placeta Junior · Actividades de Nadal (Primaria). Aparecen en la biblioteca junto a las demás
   y se abren en el reproductor. Sin cuentas. */
(function () {
  'use strict';
  const LISTA = [
    ['pjn-floc', 'floc', 'Enciende el pueblo nevado', 'Encén el poble nevat', 'Quita la nieve, enciende las casas y cuéntalas por colores.', 'Matemáticas'],
    ['pjn-regal', 'regal', 'El saco de regalos', 'El sac de regals', 'Atrapa regalos y suma hasta el número exacto.', 'Matemáticas'],
    ['pjn-galeta', 'galeta', 'La galleta de jengibre', 'La galeta de gingebre', 'Ordena la receta, copia el modelo y hornea a tiempo.', 'Lógica']
  ];
  const ACTIVO = false; /* actividades ocultas tras el Mercat de Nadal (12-13/12/2026); poner true para mostrarlas */
  window.PJNadal = {
    todas: () => (!ACTIVO ? [] : LISTA).map(([id, k, es, ca, descripcion, categoria]) => ({
      id, titulo: es, descripcion, categoria, edad_recomendada: '6-12', nombre_entidad: 'Placeta Junior', tipo_titular: 'interno',
      miniatura_url: `img/nadal/mini-${k}.webp?v=10`, traducciones: { ca: { titulo: ca, miniatura_url: `img/nadal/mini-${k}-ca.webp?v=10` } }
    })),
    url: (id) => { const a = ACTIVO && LISTA.find((x) => x[0] === id); return a ? '/nadal/actividad.html?a=' + a[1] : null; }
  };

  /* Aviso en ventana al entrar: pasos muy sencillos, en mayúsculas, hasta el 6 de enero de 2027 */
  const AVISO_ACTIVO = false; /* apagado tras el evento del 11/12/2026; poner true para volver a mostrarlo */
  function aviso() {
    if (!AVISO_ACTIVO) return;
    try { if (sessionStorage.getItem('pj-nadal-aviso') || Date.now() > Date.UTC(2027, 0, 6, 23)) return; } catch (e) { /* sin almacenamiento: se muestra igualmente */ }
    const ca = (document.documentElement.lang || '').slice(0, 2) === 'ca', T = (a, b) => (ca ? b : a);
    const d = document.createElement('dialog'); d.className = 'pjn-aviso'; d.setAttribute('aria-labelledby', 'pjn-t');
    const h = (tag, txt, id) => { const e = document.createElement(tag); e.textContent = txt; if (id) e.id = id; return e; };
    const pasos = document.createElement('ol');
    [T('JUEGA A UN JUEGO DE NADAL.', 'JUGA A UN JOC DE NADAL.'), T('SI GANAS, TE DAN UN VALE.', 'SI GUANYES, T’ENDONEN UN VAL.'), T('ENSEÑA EL VALE EN EL PUESTO Y RECOGE TU ADORNO GRATIS.', 'ENSENYA EL VAL AL PARADOR I RECULL EL TEU ADORN GRATIS.')].forEach((t) => pasos.appendChild(h('li', t)));
    const ir = h('button', T('¡A JUGAR!', 'A JUGAR!')); ir.type = 'button';
    const cerrar = h('button', T('CERRAR', 'TANCAR')); cerrar.type = 'button'; cerrar.className = 'sec';
    ir.onclick = () => { d.close(); const f = document.getElementById('hnad'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    cerrar.onclick = () => d.close();
    d.addEventListener('close', () => d.remove());
    d.append(h('h2', T('¡PARC FAMILIAR DE NADAL!', 'PARC FAMILIAR DE NADAL!'), 'pjn-t'), h('p', T('HOY, 11 DE DICIEMBRE · DE 16:30 A 20:00 · CENTRE CÍVIC SANT SALVADOR', 'AVUI, 11 DE DESEMBRE · DE 16:30 A 20:00 · CENTRE CÍVIC SANT SALVADOR')), pasos, h('p', T('UN ADORNO POR NIÑO O NIÑA, HASTA QUE SE ACABEN.', 'UN ADORN PER INFANT, FINS QUE S’ACABEN.')), ir, cerrar);
    document.body.appendChild(d); d.showModal();
    try { sessionStorage.setItem('pj-nadal-aviso', '1'); } catch (e) { /* nada */ }
  }
  /* Se muestra cuando la portada ya se ve (después de «Entrar»), no antes */
  function esperar() {
    let veces = 0;
    const t = setInterval(() => {
      const f = document.getElementById('hnad');
      if (f && f.getClientRects().length) { clearInterval(t); aviso(); }
      else if (++veces > 240) clearInterval(t);
    }, 500);
  }
  if (document.body) esperar(); else document.addEventListener('DOMContentLoaded', esperar);
})();
