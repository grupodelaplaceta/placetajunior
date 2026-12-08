/* Placeta Junior · Actividades de Nadal (Primaria). Aparecen en la biblioteca junto a las demás
   y se abren en el reproductor. Sin cuentas. */
(function () {
  'use strict';
  const LISTA = [
    ['pjn-floc', 'floc', 'Enciende el pueblo nevado', 'Encén el poble nevat', 'Quita la nieve, enciende las casas y cuéntalas por colores.', 'Matemáticas'],
    ['pjn-regal', 'regal', 'El saco de regalos', 'El sac de regals', 'Atrapa regalos y suma hasta el número exacto.', 'Matemáticas'],
    ['pjn-galeta', 'galeta', 'La galleta de jengibre', 'La galeta de gingebre', 'Ordena la receta, copia el modelo y hornea a tiempo.', 'Lógica']
  ];
  window.PJNadal = {
    todas: () => LISTA.map(([id, k, es, ca, descripcion, categoria]) => ({
      id, titulo: es, descripcion, categoria, edad_recomendada: '6-12', nombre_entidad: 'Placeta Junior', tipo_titular: 'interno',
      miniatura_url: `img/nadal/mini-${k}.webp?v=6`, traducciones: { ca: { titulo: ca, miniatura_url: `img/nadal/mini-${k}-ca.webp?v=6` } }
    })),
    url: (id) => { const a = LISTA.find((x) => x[0] === id); return a ? '/nadal/actividad.html?a=' + a[1] : null; }
  };
})();
