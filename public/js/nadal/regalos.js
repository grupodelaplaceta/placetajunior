/* Juego 2 · Atrapar regalos hasta sumar exactamente el número del saco (cálculo). */
(function () {
  'use strict';
  function dibujo(n) { var i = new Image(); i.src = '/img/nadal/' + n + '.svg'; return i; }
  var REGALOS = [0, 1, 2, 3, 4].map(function (n) { return dibujo('regalo-' + n); }), SACO = dibujo('saco'), CIELO = dibujo('cielo');
  Nadal.registrar({
    id: 'regal', icono: 'regalo',
    nombre: ['El saco de regalos', 'El sac de regals'], habilidad: ['Sumar', 'Sumar'], premio: ['Regal', 'Regal'],
    reto: ['Llena el saco hasta el número justo.', 'Omple el sac fins al número just.'],
    como: [['mano', 'Mueve el saco', 'Mou el sac'], ['regalo', 'Atrapa regalos', 'Atrapa regals'], ['suma', 'Llega a la meta', 'Arriba a la meta']],
    jugar: function (c, ganar) {
      var W = 480, H = 520, mayor = c.nivel === 2, metas = mayor ? [10, 15] : [5, 8], ronda = 0, suma = 0, usados = [], regalos = [], saco = W / 2, destino = W / 2, espera = 0.3, rebotes = 0, parado = false;
      var barra = c.el('div', { 'class': 'marcador', 'aria-live': 'polite' }), puntos = c.el('div', { 'class': 'puntos', 'aria-hidden': 'true' });
      c.zona.append(barra, puntos);
      var lienzo = c.lienzo(W, H, c.T('Mueve el saco con el dedo, el ratón o las flechas.', 'Mou el sac amb el dit, el ratolí o les fletxes.'));
      var g = lienzo.getContext('2d');
      var copos = []; for (var i = 0; i < 40; i++) copos.push([Math.random() * W, Math.random() * H, 1 + Math.random() * 2]);
      function marcador() {
        barra.textContent = (usados.length ? usados.join(' + ') + ' = ' + suma : c.T('Saco vacío', 'Sac buit')) + '  ·  ' + c.T('Meta: ', 'Meta: ') + metas[ronda];
        puntos.replaceChildren();
        for (var k = 0; k < metas[ronda]; k++) puntos.appendChild(c.el('i', { 'class': k < suma ? 'on' : '' }));
      }
      function nuevo() {
        var falta = metas[ronda] - suma, max = mayor ? 6 : 3;
        /* La mitad de las veces cae un número que cabe; así nunca hay que esperar mucho */
        var v = Math.random() < 0.6 ? 1 + Math.floor(Math.random() * Math.min(max, falta)) : 1 + Math.floor(Math.random() * max);
        regalos.push({ x: 40 + Math.random() * (W - 80), y: -40, v: v, papel: REGALOS[Math.floor(Math.random() * REGALOS.length)], rebote: 0 });
      }
      function mover(e) { destino = Math.max(55, Math.min(W - 55, lienzo.punto(e).x)); }
      lienzo.addEventListener('pointerdown', mover); lienzo.addEventListener('pointermove', mover);
      lienzo.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault(); destino = Math.max(55, Math.min(W - 55, destino + (e.key === 'ArrowLeft' ? -50 : 50)));
      });
      function atrapa(r) {
        if (suma + r.v > metas[ronda]) { r.rebote = r.x < saco ? -1 : 1; rebotes++; c.sonido('mal'); c.decir(c.T('El ' + r.v + ' es demasiado. Te faltan ' + (metas[ronda] - suma) + '.', 'El ' + r.v + ' és massa. Et falten ' + (metas[ronda] - suma) + '.')); return false; }
        suma += r.v; usados.push(r.v); c.sonido('pop'); marcador();
        if (suma === metas[ronda]) {
          parado = true; regalos = []; c.sonido('bien'); c.decir(c.T('¡Justo ' + suma + '! Muy bien.', 'Just ' + suma + '! Molt bé.'));
          c.luego(function () {
            if (++ronda === metas.length) { ganar(rebotes < 2 ? 3 : rebotes < 6 ? 2 : 1, ['Sumar en cualquier orden da el mismo resultado.', 'Sumar en qualsevol ordre dona el mateix resultat.']); return; }
            suma = 0; usados = []; parado = false; marcador(); c.decir(c.T('Ahora llega hasta ' + metas[ronda] + '.', 'Ara arriba fins a ' + metas[ronda] + '.'));
          }, 1600);
        }
        return true;
      }
      c.bucle(function (dt) {
        saco += (destino - saco) * Math.min(1, dt * 14);
        if (!parado) { espera -= dt; if (espera <= 0) { nuevo(); espera = mayor ? 0.85 : 1.1; } }
        var vel = (mayor ? 165 : 115) + ronda * 18;
        for (var i = regalos.length - 1; i >= 0; i--) {
          var r = regalos[i];
          if (!r) continue; /* al completar la ronda se vacía la lista */
          if (r.rebote) { r.x += r.rebote * 260 * dt; r.y -= 120 * dt; } else r.y += vel * dt;
          if (!r.rebote && !parado && r.y > H - 120 && r.y < H - 70 && Math.abs(r.x - saco) < 62) { if (atrapa(r)) { regalos.splice(i, 1); continue; } }
          if (r.y > H + 40 || r.x < -50 || r.x > W + 50) regalos.splice(i, 1);
        }
        g.drawImage(CIELO, 0, 0, W, H);
        g.fillStyle = '#fff'; copos.forEach(function (k) { k[1] = (k[1] + dt * 20 * k[2]) % H; g.beginPath(); g.arc(k[0], k[1], k[2], 0, 7); g.fill(); });
        g.textAlign = 'center'; g.textBaseline = 'middle';
        regalos.forEach(function (r) {
          g.drawImage(r.papel, r.x - 45, r.y - 45, 90, 90);
          g.fillStyle = '#fffaf5'; g.strokeStyle = '#1f0d06'; g.lineWidth = 3; g.beginPath(); g.arc(r.x, r.y + 12, 21, 0, 7); g.fill(); g.stroke();
          g.fillStyle = '#1f0d06'; g.font = '28px Baruta, sans-serif'; g.fillText(String(r.v), r.x, r.y + 14);
        });
        g.drawImage(SACO, saco - 75, H - 134, 150, 130);
        g.fillStyle = '#1f0d06'; g.font = '28px Baruta, sans-serif'; g.fillText(suma + '/' + metas[ronda], saco, H - 50);
      });
      marcador();
    }
  });
})();
