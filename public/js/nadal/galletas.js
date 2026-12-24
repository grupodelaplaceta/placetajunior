/* Juego 3 · Receta en orden, decorar igual que el modelo y sacar del horno a tiempo. */
(function () {
  'use strict';
  var PASOS = [['Mezclar', 'Barrejar'], ['Amasar', 'Pastar'], ['Cortar la forma', 'Tallar la forma']];
  var TINTAS = [['#c0392b', 'Rojo', 'Vermell'], ['#2f7d4a', 'Verde', 'Verd'], ['#ffffff', 'Blanco', 'Blanc']];
  function mezclar(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  Nadal.registrar({
    id: 'galeta', icono: 'galleta',
    nombre: ['La galleta de jengibre', 'La galeta de gingebre'], habilidad: ['Ordenar, copiar y esperar', 'Ordenar, copiar i esperar'], premio: ['Gingerbret', 'Gingerbret'],
    reto: ['¡Vamos a hacer una galleta de jengibre!', 'Farem una galeta de gingebre!'],
    como: [['ok', 'Ordena la receta', 'Ordena la recepta'], ['pincel', 'Decora como el modelo', 'Decora com el model'], ['horno', 'Sácala a tiempo', 'Treu-la a temps']],
    jugar: function (c, ganar) {
      var mayor = c.nivel === 2, fallos = 0;
      var SITIOS = mayor ? [[100, 111], [100, 133], [100, 155], [58, 108], [142, 108]] : [[100, 111], [100, 133], [100, 155]];
      var colores = mayor ? 3 : 2;
      var modelo = SITIOS.map(function () { return Math.floor(Math.random() * colores); }), puesto = SITIOS.map(function () { return -1; });

      function galleta(puntos, tocar, etiqueta) {
        var s = c.svg('svg', { viewBox: '0 0 200 230', 'class': 'galleta', role: tocar ? 'group' : 'img', 'aria-label': etiqueta });
        var masa = c.svg('g', { fill: '#b8672a', stroke: '#b8672a', 'stroke-width': 38, 'stroke-linecap': 'round' }, [
          c.svg('path', { d: 'M45 108H155M100 95V150M95 150L68 202M105 150L132 202', fill: 'none' }), c.svg('circle', { cx: 100, cy: 55, r: 27 })]);
        s.appendChild(masa); s.masa = masa;
        /* Cara, gorro, lazo y glaseado, como el adorno */
        var linea = function (d, color, ancho) { s.appendChild(c.svg('path', { d: d, fill: 'none', stroke: color, 'stroke-width': ancho, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); };
        linea('M33 98q9 5 0 10t0 10M167 98q-9 5 0 10t0 10M58 192q8-8 14 0t14 0M114 192q8-8 14 0t14 0', '#fff', 5);
        linea('M82 55q6-8 12 0M106 55q6-8 12 0', '#2b1206', 4);
        s.appendChild(c.svg('path', { d: 'M86 63q14 20 28 0z', fill: '#8c1f1f', stroke: '#2b1206', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
        [81, 119].forEach(function (x) { s.appendChild(c.svg('circle', { cx: x, cy: 67, r: 5, fill: '#e8756a' })); });
        s.appendChild(c.svg('path', { d: 'M74 36Q92-6 138 14Q124 20 126 36Z', fill: '#d6453d', stroke: '#2b1206', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
        s.appendChild(c.svg('rect', { x: 68, y: 29, width: 64, height: 14, rx: 7, fill: '#fff', stroke: '#2b1206', 'stroke-width': 3 }));
        s.appendChild(c.svg('circle', { cx: 141, cy: 16, r: 10, fill: '#fff', stroke: '#2b1206', 'stroke-width': 3 }));
        s.appendChild(c.svg('path', { d: 'M100 89L82 80v18zM100 89l18-9v18z', fill: '#d6453d', stroke: '#2b1206', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
        s.appendChild(c.svg('circle', { cx: 100, cy: 89, r: 5, fill: '#ffd84d', stroke: '#2b1206', 'stroke-width': 3 }));
        SITIOS.forEach(function (p, i) {
          var punto = c.svg('circle', { cx: p[0], cy: p[1], r: 10, 'class': 'punto' });
          punto.setAttribute('fill', puntos[i] < 0 ? '#8a4a1c' : TINTAS[puntos[i]][0]);
          if (tocar) {
            punto.setAttribute('tabindex', '0'); punto.setAttribute('role', 'button'); punto.setAttribute('data-sitio', i);
            punto.setAttribute('aria-label', c.T('Botón ', 'Botó ') + (i + 1));
            punto.addEventListener('click', function () { tocar(i, punto); });
            punto.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(i, punto); } });
          }
          s.appendChild(punto);
        });
        return s;
      }

      function receta() {
        c.decir(c.T('¿Qué va primero? Toca los pasos en orden.', 'Què va primer? Toca els passos en ordre.'));
        var sig = 0, orden = [0, 1, 2];
        do { mezclar(orden); } while (orden[0] === 0);
        c.zona.appendChild(c.el('div', { 'class': 'pasos' }, orden.map(function (i) {
          var b = c.el('button', { type: 'button', 'class': 'paso', 'data-paso': i, on: function () {
            if (i !== sig) { fallos++; c.sonido('mal'); c.decir(sig === 0 ? c.T('Primero hay que mezclar.', 'Primer cal barrejar.') : c.T('Ese va después. ¿Qué toca ahora?', 'Això va després. Què toca ara?')); return; }
            sig++; b.disabled = true; b.prepend(c.el('b', { text: String(sig) })); c.sonido('bien');
            if (sig === PASOS.length) c.luego(function () { c.vaciar(); decorar(); }, 700);
          } }, [c.el('img', { src: '/img/nadal/paso-' + i + '.svg', alt: '' }), c.el('span', { text: c.T(PASOS[i][0], PASOS[i][1]) })]);
          return b;
        })));
      }

      function decorar() {
        c.decir(c.T('Elige un color y pinta los botones igual que en el modelo.', 'Tria un color i pinta els botons igual que al model.'));
        var tinta = 0, lienzo;
        var botes = TINTAS.slice(0, colores).map(function (t, i) {
          var b = c.el('button', { type: 'button', 'class': 'bote c' + i, 'data-tinta': i, 'aria-pressed': String(i === 0), on: function () { tinta = i; botes.forEach(function (o, k) { o.setAttribute('aria-pressed', String(k === i)); }); } }, c.T(t[1], t[2]));
          return b;
        });
        function pintar(i, punto) {
          if (tinta !== modelo[i]) { fallos++; c.sonido('mal'); c.decir(c.T('Mira el modelo: ese botón es de otro color.', 'Mira el model: aquest botó és d’un altre color.')); return; }
          puesto[i] = tinta; punto.setAttribute('fill', TINTAS[tinta][0]); c.sonido('pop');
          if (puesto.every(function (v, k) { return v === modelo[k]; })) c.luego(function () { c.vaciar(); hornear(); }, 900);
        }
        lienzo = galleta(puesto, pintar, c.T('Tu galleta', 'La teva galeta'));
        c.zona.append(c.el('div', { 'class': 'taller' }, [
          c.el('figure', { 'class': 'modelo' }, [galleta(modelo, null, c.T('Modelo: ', 'Model: ') + modelo.map(function (m) { return c.T(TINTAS[m][1], TINTAS[m][2]); }).join(', ')), c.el('figcaption', { text: c.T('Modelo', 'Model') })]),
          c.el('figure', {}, [lienzo, c.el('figcaption', { text: c.T('Tu galleta', 'La teva galeta') })])
        ]), c.el('div', { 'class': 'botes' }, botes));
      }

      function hornear() {
        c.decir(c.T('Cuando la raya llegue al verde, ¡sácala!', 'Quan la ratlla arribi al verd, treu-la!'));
        var dur = mayor ? 4.5 : 6, t = 0, activo = true;
        var cookie = galleta(puesto, null, c.T('Galleta en el horno', 'Galeta al forn'));
        var aguja = c.el('progress', { max: '100', value: '0', 'aria-label': c.T('Horneado', 'Cocció') });
        var zonas = c.el('div', { 'class': 'zonas', 'aria-hidden': 'true' }, [c.el('span', { text: c.T('Cruda', 'Crua') }), c.el('span', { text: c.T('¡Ahora!', 'Ara!') }), c.el('span', { text: c.T('Quemada', 'Cremada') })]);
        var sacar = c.el('button', { type: 'button', 'class': 'boton ancho sacar', on: function () {
          if (!activo) return;
          var p = t / dur;
          if (p < 0.5) { fallos++; c.sonido('mal'); c.decir(c.T('Aún está cruda. Espera un poco.', 'Encara està crua. Espera una mica.')); return; }
          if (p > 0.82) { quemada(); return; }
          activo = false; c.sonido('bien');
          c.luego(function () { ganar(fallos === 0 ? 3 : fallos < 4 ? 2 : 1, ['El jengibre es la raíz de una planta.', 'El gingebre és l’arrel d’una planta.']); }, 700);
        } }, c.T('¡Sacar!', 'Treure!'));
        function quemada() {
          activo = false; fallos++; c.sonido('mal'); c.decir(c.T('¡Se ha quemado! Hacemos otra hornada.', 'S’ha cremat! Fem una altra fornada.'));
          c.luego(function () { c.vaciar(); hornear(); }, 2000);
        }
        c.zona.append(c.el('div', { 'class': 'horno' }, cookie), zonas, aguja, sacar);
        sacar.scrollIntoView({ block: 'nearest' }); /* en pantallas bajas, el botón queda a la vista */
        c.bucle(function (dt) {
          if (!activo) return false;
          t += dt; var p = Math.min(1, t / dur);
          aguja.value = p * 100;
          var tono = p < 0.5 ? '#dfae73' : p <= 0.82 ? '#b8672a' : '#4a2510';
          cookie.masa.setAttribute('fill', tono); cookie.masa.setAttribute('stroke', tono);
          if (p >= 1) { quemada(); return false; }
          return true;
        });
      }
      receta();
    }
  });
})();
