/* Chapter 3 - catch 24 glowing snowflakes, each one carries a reason I love you. */
(function () {
  const K = window.K;
  const TOTAL = 24;

  function drawFlake(c, x, y, R, rot, glow) {
    const halo = c.createRadialGradient(x, y, 0, x, y, R * 2.4);
    halo.addColorStop(0, `rgba(255,170,210,${0.4 * glow})`); halo.addColorStop(1, 'rgba(255,170,210,0)');
    c.fillStyle = halo; c.beginPath(); c.arc(x, y, R * 2.4, 0, 6.3); c.fill();
    c.save(); c.translate(x, y); c.rotate(rot);
    c.strokeStyle = `rgba(235,248,255,${0.9})`; c.lineWidth = Math.max(1.6, R * 0.075); c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R); c.stroke();
      c.beginPath(); c.moveTo(0, -R * 0.55); c.lineTo(-R * 0.26, -R * 0.78); c.moveTo(0, -R * 0.55); c.lineTo(R * 0.26, -R * 0.78); c.stroke();
      c.beginPath(); c.moveTo(0, -R * 0.28); c.lineTo(-R * 0.16, -R * 0.42); c.moveTo(0, -R * 0.28); c.lineTo(R * 0.16, -R * 0.42); c.stroke();
    }
    c.restore();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, R * 0.12, 0, 6.3); c.fill();
  }

  K.chapters.snow = {
    est: 130, mood: 'wonder', bg: 'sky',
    async run(S, stage) {
      const cv = K.canvas(stage, 'full-canvas game-canvas');
      const head = K.el('div', 'snow-head', `<div class="snow-count"><b id="snow-n">0</b> / ${TOTAL}</div><div class="snow-dots"></div>`, stage);
      const dotsBox = head.querySelector('.snow-dots'), dots = [];
      for (let i = 0; i < TOTAL; i++) dots.push(K.el('i', '', null, dotsBox));
      const pop = K.el('div', 'wish-pop', '', stage);
      const P = new K.Particles();
      let flakes = [], caught = 0, spawnT = 0.5, playing = false, finished = false;

      const spawn = () => {
        const R = K.rand(24, 36);
        flakes.push({ x: K.rand(cv.w * 0.1, cv.w * 0.9), y: -R * 2, R, vy: K.rand(26, 42), rot: K.rand(0, 6), vr: K.rand(-0.4, 0.4), ph: K.rand(0, 6), amp: K.rand(10, 26), gl: 0 });
      };

      const L = K.loop((t, dt) => {
        const c = cv.ctx; c.clearRect(0, 0, cv.w, cv.h);
        if (playing && !finished) {
          spawnT -= dt;
          if (spawnT <= 0 && flakes.length < 3 && caught + flakes.length < TOTAL) { spawn(); spawnT = K.rand(1.6, 3); }
        }
        flakes = flakes.filter((f) => f.y < cv.h + f.R * 2);
        for (const f of flakes) {
          f.y += f.vy * dt; f.x += Math.sin(t * 0.7 + f.ph) * f.amp * dt; f.rot += f.vr * dt;
          drawFlake(c, f.x, f.y, f.R, f.rot, 0.7 + 0.3 * Math.sin(t * 2 + f.ph));
        }
        P.update(dt); P.draw(c);
      });

      if (K.dev) K.dbg = { flakes: () => flakes.map((f) => ({ x: f.x, y: f.y })) };
      const showWish = (text) => {
        pop.textContent = text; pop.classList.remove('on'); void pop.offsetWidth; pop.classList.add('on');
      };

      cv.c.addEventListener('pointerdown', (e) => {
        if (!playing || finished) return;
        const p = K.pos(e, cv.c);
        let best = null, bd = 1e9;
        for (const f of flakes) { const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < f.R * 1.9 && d < bd) { best = f; bd = d; } }
        if (!best) return;
        flakes.splice(flakes.indexOf(best), 1);
        for (let i = 0; i < 26; i++) { const a = K.rand(0, 6.3), s = K.rand(40, 190); P.emit({ x: best.x, y: best.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: K.rand(0.6, 1.3), size: K.rand(1.2, 3), color: K.pick([K.COLORS.pink, K.COLORS.rose, K.COLORS.ice]), kind: 'dot', drag: 0.96, twinkle: 12 }); }
        for (let i = 0; i < 5; i++) P.emit({ x: best.x, y: best.y, vx: K.rand(-60, 60), vy: K.rand(-120, -40), life: K.rand(1.2, 2), size: K.rand(12, 20), kind: 'glyph', glyph: '♥', color: K.COLORS.rose, rot: 0, vr: K.rand(-1, 1), twinkle: 5 });
        K.audio.chime(caught); K.audio.pop();
        dots[caught].classList.add('on'); caught++;
        K.$('snow-n').textContent = caught;
        showWish(S.reasons[caught - 1]);
        if (caught >= TOTAL) finished = true;
      });

      K.ui.caption(S.intro);
      await K.sleep(6500);
      K.ui.caption('');
      K.ui.hint(S.hint, 9000); playing = true;
      while (!finished) await K.sleep(300);
      K.ui.hint('');
      await K.sleep(5500);
      pop.classList.remove('on');
      K.audio.sparkle();
      dotsBox.classList.add('all');
      K.ui.caption(S.done);
      // a gentle swirl of sparkles
      for (let i = 0; i < 90; i++) { const a = K.rand(0, 6.3), r = K.rand(20, 60); P.emit({ x: cv.w / 2 + Math.cos(a) * r, y: cv.h * 0.4 + Math.sin(a) * r, vx: Math.cos(a) * K.rand(60, 160), vy: Math.sin(a) * K.rand(60, 160) - 40, life: K.rand(1.2, 2.6), size: K.rand(1, 3), color: K.pick([K.COLORS.gold, K.COLORS.rose, K.COLORS.pink]), kind: 'dot', drag: 0.97, twinkle: 10 }); }
      await K.sleep(6500);
      K.ui.caption('');
      L.stop();
    },
  };
})();
