/* Placeta Junior · Infantil · JUEGOS NUEVOS
   Suma de frutas (sumas con dibujos), Caza la letra (reconocer letras) y ¿Qué falta? (memoria y atención). */
(window.PJINF = window.PJINF || []).push(function (api) {
  'use strict';
  const { R, I, rnd, D, sp, to, every, win, sfx, say, tr, add } = api;
  // sp coloca por la esquina; aquí se coloca por el centro
  const spc = (k, c, z, x, y) => sp(k, c, z, x - z / 2, y - z / 2);
  const shuf = (a) => a.slice().sort(() => Math.random() - 0.5);
  const shake = (el) => el.animate([{ transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' }], { duration: 320 });
  const siguiente = (A, cb) => to(() => { A.innerHTML = ''; cb(); }, 1300);
  const boton = (txt, z, c, x, y) => D(`position:absolute;left:${x - z / 2}px;top:${y - z / 2}px;width:${z}px;height:${z}px;border-radius:26px;background:${c};box-shadow:0 7px 0 #0003;display:grid;place-items:center;font:900 ${z * 0.5}px PJLetra,system-ui;color:#fff;cursor:pointer;user-select:none;touch-action:manipulation`, txt);

  /* ---------- 1 · Suma de frutas ---------- */
  add(5, 'Suma de fruites', 'apple', (e) => {
    const { A, W, H } = e; let nivel = 0;
    const FR = [['apple', '#ff4d6d'], ['orange', '#ff9f1c'], ['strawberry', '#ef476f'], ['carrot', '#ff8a00']];
    (function ronda() {
      A.innerHTML = '';
      const tope = nivel < 3 ? 3 : nivel < 6 ? 5 : 7, a = 1 + I(tope), b = 1 + I(tope), sol = a + b, [k, c] = rnd(FR);
      const z = Math.min(70, (W - 120) / (a + b + 2)), y = H * 0.3; let x = W / 2 - ((a + b) * z * 1.05 + z) / 2 + z / 2;
      for (let i = 0; i < a; i++) { spc(k, c, z, x, y); x += z * 1.05; }
      D(`position:absolute;left:${x - z / 2}px;top:${y - z / 2}px;width:${z}px;height:${z}px;display:grid;place-items:center;font:900 ${z * 0.8}px PJLetra,system-ui;color:#5b14c8`, '+'); x += z;
      for (let i = 0; i < b; i++) { spc(k, c, z, x, y); x += z * 1.05; }
      D(`position:absolute;left:0;right:0;top:${y + z * 0.75}px;text-align:center;font:900 ${Math.min(46, W / 12)}px PJLetra,system-ui;color:#33334d`, `${a} + ${b} = ?`);
      const ops = new Set([sol]); while (ops.size < 3) { const v = sol + (I(2) ? 1 : -1) * (1 + I(2)); if (v > 0) ops.add(v); }
      const bz = Math.min(120, W / 4.2); let hecho = 0;
      shuf([...ops]).forEach((v, i) => {
        const bt = boton(v, bz, ['#9b5de5', '#06d6a0', '#ff8a00'][i], W / 2 + (i - 1) * (bz + 22), H - bz * 0.75 - 20);
        bt.onpointerdown = () => {
          if (hecho) return;
          if (v === sol) { hecho = 1; bt.style.outline = '7px solid #fff'; sfx('good', { v: 0.5 }); say(String(sol)); win(W / 2, H / 2); siguiente(A, () => { nivel++; ronda(); }); }
          else { shake(bt); sfx('close'); }
        };
      });
      api.hintPath([[W / 2, H * 0.3], [W / 2, H - bz]]);
    })();
  }, '#fff1e6', 'tap');

  /* ---------- 2 · Caza la letra ---------- */
  add(5, 'Caça la lletra', 'star', (e) => {
    const { A, W, H } = e;
    const LETRAS = ['A', 'E', 'I', 'O', 'U', 'M', 'P', 'S', 'L', 'T', 'N', 'D'];
    let ronda = 0, actual = null;
    every(850, () => { if (actual) actual(); });   // un único temporizador para todas las rondas
    (function empezar() {
      A.innerHTML = '';
      const obj = LETRAS[Math.min(LETRAS.length - 1, ronda)], otras = LETRAS.filter((l) => l !== obj); let cazadas = 0, vivo = true;
      const cab = D(`position:absolute;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;background:#fff;border-radius:999px;padding:8px 20px;box-shadow:0 5px 0 #0002;font:900 ${Math.min(30, W / 16)}px PJLetra,system-ui;color:#5b14c8;z-index:5`, `<span style="font-size:1.6em">${obj}</span><span style="color:#33334d">0 / 5</span>`);
      say(obj);
      const burbuja = () => {
        if (!vivo || !A.isConnected) return;
        const buena = Math.random() < 0.45, l = buena ? obj : rnd(otras), z = R(70, 96), x = R(z, W - z);
        const b = D(`position:absolute;left:${x - z / 2}px;top:${H + 10}px;width:${z}px;height:${z}px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#fff,${rnd(['#bde0fe', '#ffc8dd', '#caffbf', '#fdffb6', '#e0c3fc'])});box-shadow:inset 0 0 0 3px #fff8;display:grid;place-items:center;font:900 ${z * 0.5}px PJLetra,system-ui;color:#33334d;cursor:pointer;touch-action:manipulation`, l);
        const an = b.animate([{ transform: 'translateY(0)' }, { transform: `translate(${R(-40, 40)}px,${-H - z - 30}px)` }], { duration: R(5200, 7600), easing: 'linear' });
        an.onfinish = () => b.remove();
        b.onpointerdown = () => {
          if (l === obj) {
            cazadas++; sfx('tap', { r: R(1.1, 1.5), v: 0.6 }); b.animate([{ transform: getComputedStyle(b).transform + ' scale(1)' }, { transform: getComputedStyle(b).transform + ' scale(1.6)', opacity: 0 }], { duration: 250 }).onfinish = () => b.remove(); an.pause();
            cab.lastChild.textContent = cazadas + ' / 5'; win(x, H / 2);
            if (cazadas >= 5) { vivo = false; actual = null; say(obj); to(() => { ronda++; empezar(); }, 1400); }
          } else { shake(b); sfx('close'); }
        };
      };
      burbuja(); actual = burbuja;
      api.hintPath([[W / 2, H * 0.8], [W / 2, H * 0.5]]);
    })();
  }, '#e8f4ff', 'tap');

  /* ---------- 3 · ¿Qué falta? ---------- */
  add(5, 'Què falta?', 'owl', (e) => {
    const { A, W, H } = e; let nivel = 0;
    const KS = [['cat', '#ff9f1c'], ['dog', '#8d6e63'], ['bunny', '#ff8fab'], ['fish', '#4cc9f0'], ['butterfly', '#9b5de5'], ['owl', '#a47148'], ['duck', '#ffd23f'], ['sheep', '#e0e0e0']];
    (function ronda() {
      A.innerHTML = '';
      const n = Math.min(6, 3 + (nivel >> 1)), set = shuf(KS).slice(0, n), falta = I(n), z = Math.min(110, (W - 60) / n - 14);
      const pos = (i) => W / 2 + (i - (n - 1) / 2) * (z + 14);
      const els = set.map(([k, c], i) => spc(k, c, z, pos(i), H * 0.32));
      const aviso = D(`position:absolute;left:0;right:0;top:${H * 0.32 + z * 0.7}px;text-align:center;font:900 ${Math.min(30, W / 18)}px PJLetra,system-ui;color:#33334d`, '');
      let cuenta = 3; aviso.textContent = cuenta;
      const paso = () => {
        cuenta--; if (cuenta > 0) { aviso.textContent = cuenta; sfx('tap', { v: 0.3 }); return to(paso, 900); }
        // se tapan, uno desaparece y vuelven
        els.forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));
        to(() => {
          els[falta].remove(); els.forEach((el, i) => { if (i !== falta) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' }); });
          D(`position:absolute;left:${pos(falta) - z / 2}px;top:${H * 0.32 - z / 2}px;width:${z}px;height:${z}px;border:4px dashed #9b5de5;border-radius:22px;display:grid;place-items:center;font:900 ${z * 0.5}px PJLetra,system-ui;color:#9b5de5`, '?');
          aviso.textContent = '';
          const ops = shuf([set[falta]].concat(shuf(KS.filter((x) => !set.includes(x))).slice(0, 2)));
          const bz = Math.min(120, W / 4.2); let hecho = 0;
          ops.forEach(([k, c], i) => {
            const cx = W / 2 + (i - 1) * (bz + 22), cy = H - bz * 0.75 - 20;
            const card = D(`position:absolute;left:${cx - bz / 2}px;top:${cy - bz / 2}px;width:${bz}px;height:${bz}px;border-radius:26px;background:#fff;box-shadow:0 7px 0 #0002;cursor:pointer`);
            spc(k, c, bz * 0.8, cx, cy).style.pointerEvents = 'none';
            card.onpointerdown = () => {
              if (hecho) return;
              if (k === set[falta][0]) { hecho = 1; card.style.outline = '7px solid #06d6a0'; sfx('good', { v: 0.5 }); win(cx, cy); siguiente(A, () => { nivel++; ronda(); }); }
              else { shake(card); sfx('close'); }
            };
          });
        }, 650);
      };
      to(paso, 900);
      api.hintPath([[W / 2, H * 0.3], [W / 2, H - 60]]);
    })();
  }, '#f3ecff', 'tap');

  tr('Suma de fruites', 'Suma de frutas', 'Fruit sums', 'Compta totes les fruites i toca el resultat de la suma.', 'Cuenta todas las frutas y toca el resultado de la suma.', 'Count all the fruit and tap the answer.');
  tr('Caça la lletra', 'Caza la letra', 'Catch the letter', 'Toca només les bombolles que tenen la lletra de dalt.', 'Toca solo las burbujas que tienen la letra de arriba.', 'Tap only the bubbles with the letter at the top.');
  tr('Què falta?', '¿Qué falta?', 'What is missing?', 'Mira bé els dibuixos. Quan un desaparegui, toca el que falta.', 'Mira bien los dibujos. Cuando uno desaparezca, toca el que falta.', 'Look carefully. When one disappears, tap the missing one.');
});
