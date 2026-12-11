/* Juego 1 · Quitar la nieve para encender las casas y después contarlas (observar y contar). */
(function () {
  'use strict';
  var COLORES = [['roja', 'rojas', 'roges'], ['verde', 'verdes', 'verdes'], ['azul', 'azules', 'blaves']];
  var CASAS = COLORES.map(function (c) { return [0, 1].map(function (luz) { var i = new Image(); i.src = '/img/nadal/casa-' + c[0] + '-' + luz + '.svg?v=2'; return i; }); });
  var CIELO = new Image(); CIELO.src = '/img/nadal/cielo.svg?v=2';
  /* Un dibujo sin cargar (o roto) no debe parar el juego */
  function pintar(g, img, x, y, w, h) { if (img.complete && img.naturalWidth) g.drawImage(img, x, y, w, h); }
  function mezclar(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  Nadal.registrar({
    id: 'floc', icono: 'copo',
    nombre: ['Enciende el pueblo nevado', 'Encén el poble nevat'], habilidad: ['Observar y contar', 'Observar i comptar'], premio: ['Floc de Neu', 'Floc de Neu'],
    reto: ['Quita la nieve para encender las casas.', 'Treu la neu per encendre les cases.'],
    como: [['mano', 'Frota la nieve', 'Frega la neu'], ['casa', 'Busca las casas', 'Busca les cases'], ['ojo', 'Cuenta un color', 'Compta un color']],
    jugar: function (c, ganar) {
      var W = 640, H = 480, mayor = c.nivel === 2, total = mayor ? 6 : 4, fallos = 0;
      /* Una casa por zona, con un pequeño margen al azar: nunca se tapan y se cuentan bien */
      var huecos = mezclar([[170, 135], [470, 135], [170, 335], [470, 335]].map(function (p) { return [p[0] + Math.round(Math.random() * 60 - 30), p[1] + Math.round(Math.random() * 30 - 15)]; }));
      if (mayor) huecos = mezclar([[110, 130], [320, 115], [530, 135], [120, 330], [320, 345], [520, 330]]);
      var cuantas = mayor ? 2 : 1;
      var casas = huecos.map(function (p, i) { return { x: p[0], y: p[1], color: i < 3 ? i : Math.floor(Math.random() * (mayor ? 3 : 2)), luz: false }; });
      var barra = c.el('div', { 'class': 'marcador', 'aria-live': 'polite' });
      c.zona.appendChild(barra);
      var lienzo = c.lienzo(W, H, c.T('Pueblo nevado. Usa el dedo, el ratón o las flechas para quitar la nieve.', 'Poble nevat. Fes servir el dit, el ratolí o les fletxes per treure la neu.'));
      var g = lienzo.getContext('2d');
      var nieve = document.createElement('canvas'); nieve.width = W; nieve.height = H;
      var n = nieve.getContext('2d');
      n.fillStyle = '#f4f8fd'; n.fillRect(0, 0, W, H);
      for (var i = 0; i < 700; i++) { n.fillStyle = Math.random() < 0.5 ? '#fff' : '#dde8f5'; n.beginPath(); n.arc(Math.random() * W, Math.random() * H, 3 + Math.random() * 9, 0, 7); n.fill(); }
      var pala = { x: W / 2, y: H / 2 }, ultimo = null, jugando = true;

      function casa(k) {
        if (k.luz) { g.save(); g.shadowColor = '#ffd84d'; g.shadowBlur = 28; pintar(g, CASAS[k.color][1], k.x - 66, k.y - 76, 132, 132); g.restore(); }
        else pintar(g, CASAS[k.color][0], k.x - 66, k.y - 76, 132, 132);
      }
      function dibujar() {
        pintar(g, CIELO, 0, 0, W, H);
        g.fillStyle = '#fff'; g.fillRect(0, H * 0.78, W, H * 0.22);
        casas.forEach(casa);
        g.drawImage(nieve, 0, 0);
        /* Pista: la chimenea con humo asoma sobre la nieve */
        casas.forEach(function (k) {
          if (k.luz) return;
          g.lineWidth = 3; g.strokeStyle = '#1f0d06';
          g.fillStyle = '#a8654a'; g.fillRect(k.x + 24, k.y - 63, 17, 24); g.strokeRect(k.x + 24, k.y - 63, 17, 24);
          g.fillStyle = '#c3cfe2'; [[34, -76, 9], [44, -89, 7], [52, -99, 5]].forEach(function (h) { g.beginPath(); g.arc(k.x + h[0], k.y + h[1], h[2], 0, 7); g.fill(); });
        });
        if (jugando) { g.strokeStyle = '#6a2a9c'; g.lineWidth = 5; g.beginPath(); g.arc(pala.x, pala.y, 40, 0, 7); g.stroke(); }
      }
      function marcador() { barra.textContent = c.T('Casas encendidas: ', 'Cases enceses: ') + casas.filter(function (k) { return k.luz; }).length + ' / ' + total; }
      function limpiaEn(x, y) {
        n.globalCompositeOperation = 'destination-out'; n.lineWidth = 110; n.lineCap = 'round';
        n.beginPath(); n.moveTo(ultimo ? ultimo.x : x, ultimo ? ultimo.y : y); n.lineTo(x + 0.1, y); n.stroke();
        ultimo = { x: x, y: y }; pala = ultimo;
        casas.forEach(function (k) {
          if (k.luz) return;
          var limpios = 0;
          [[-20, -2], [20, -2], [0, 26], [0, -30], [0, 4]].forEach(function (p) { if (n.getImageData(k.x + p[0], k.y + p[1], 1, 1).data[3] < 60) limpios++; });
          if (limpios >= 4) { k.luz = true; c.sonido('bien'); marcador(); }
        });
        dibujar();
        if (casas.every(function (k) { return k.luz; })) { jugando = false; c.luego(contar, 900); dibujar(); }
      }
      var apretado = false;
      lienzo.addEventListener('pointerdown', function (e) { if (!jugando) return; apretado = true; ultimo = null; lienzo.setPointerCapture(e.pointerId); var p = lienzo.punto(e); limpiaEn(p.x, p.y); });
      lienzo.addEventListener('pointermove', function (e) { if (jugando && apretado) { var p = lienzo.punto(e); limpiaEn(p.x, p.y); } });
      lienzo.addEventListener('pointerup', function () { apretado = false; });
      lienzo.addEventListener('keydown', function (e) {
        var d = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key];
        if (!d || !jugando) return;
        e.preventDefault(); ultimo = { x: pala.x, y: pala.y };
        limpiaEn(Math.max(0, Math.min(W - 1, pala.x + d[0])), Math.max(0, Math.min(H - 1, pala.y + d[1])));
      });

      function contar() {
        n.clearRect(0, 0, W, H); dibujar();
        var preguntas = mayor ? ['uno', 'suma'] : ['uno'], hechas = 0, colores = mezclar([0, 1, 2].slice(0, mayor ? 3 : 2));
        var opciones = c.el('div', { 'class': 'opciones' }); c.zona.appendChild(opciones);
        function preguntar() {
          var a = colores[hechas % colores.length], b = colores[(hechas + 1) % colores.length], dos = preguntas[hechas] === 'suma';
          var bien = casas.filter(function (k) { return k.color === a || (dos && k.color === b); }).length;
          barra.textContent = cuantas > 1 ? 'Pregunta ' + (hechas + 1) + ' / ' + cuantas : c.T('¡Última cosa!', 'Última cosa!');
          c.decir(dos
            ? c.T('¿Cuántas casas ' + COLORES[a][1] + ' y ' + COLORES[b][1] + ' hay en total?', 'Quantes cases ' + COLORES[a][2] + ' i ' + COLORES[b][2] + ' hi ha en total?')
            : c.T('¿Cuántas casas ' + COLORES[a][1] + ' hay?', 'Quantes cases ' + COLORES[a][2] + ' hi ha?'));
          var desde = Math.max(0, bien - Math.floor(Math.random() * 3));
          opciones.replaceChildren.apply(opciones, [desde, desde + 1, desde + 2].map(function (v) {
            var boton = c.el('button', { type: 'button', 'class': 'opcion', text: String(v), 'data-bien': v === bien ? '1' : '0', on: function () {
              if (v !== bien) { fallos++; boton.disabled = true; c.sonido('mal'); c.decir(c.T('Casi. Cuenta otra vez, despacio.', 'Quasi. Torna a comptar a poc a poc.')); return; }
              c.sonido('bien'); hechas++;
              if (hechas < cuantas) c.luego(preguntar, 500);
              else ganar(fallos === 0 ? 3 : fallos < 3 ? 2 : 1, ['Cada copo de nieve tiene seis puntas.', 'Cada floc de neu té sis puntes.']);
            } });
            return boton;
          }));
        }
        preguntar();
      }
      marcador(); dibujar();
      /* si algún dibujo llega tarde, se repinta */
      [CIELO].concat(CASAS[0], CASAS[1], CASAS[2]).forEach(function (i) { if (!i.complete) i.addEventListener('load', dibujar, { once: true }); });
    }
  });
})();
