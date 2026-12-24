/* Acceso a la Villa de Navidad desde la portada: solo del 1 de diciembre al 6 de enero
   (o en vista previa con el enlace secreto). */
(function () {
  try {
    const h = new Date(), y = h.getMonth() === 0 ? h.getFullYear() - 1 : h.getFullYear();
    const abierto = h >= new Date(y, 11, 1) && h < new Date(y + 1, 0, 7);
    const previa = localStorage.getItem('pj-navidad-vista') === '1';
    if (!abierto && !previa) return;
    const a = document.createElement('a');
    a.href = '/navidad.html'; a.className = 'nv-acceso'; a.setAttribute('aria-label', 'La Villa de Navidad');
    a.innerHTML = '<svg viewBox="-22 -22 44 44" width="34" height="34" aria-hidden="true"><path d="M0-20L14 0H6L16 14H-16L-6 0H-14z" fill="#2E7D32"/><rect x="-3" y="14" width="6" height="6" fill="#6D4C41"/><path d="M0-24l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z" fill="#FFC107"/></svg><span>Villa de Navidad</span>';
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/css/navidad-acceso.css?v=20261224q'; document.head.appendChild(css);
    document.body.appendChild(a);
  } catch (e) { /* sin acceso */ }
})();
