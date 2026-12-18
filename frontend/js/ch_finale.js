/* Chapter 14 - fireworks over the snowy village while the final message plays. The two of them watch; tap them for a kiss. */
(function () {
  const K = window.K;
  const C = K.COLORS;

  K.chapters.finale = {
    est: 120, mood: 'finale', bg: 'night',
    async run(S, stage) {
      const cv = K.canvas(stage, 'full-canvas nopt'), P = new K.Particles();
      const duo = K.el('button', 'finale-duo', K.duo({ h: '25vh' }), stage);
      let kissing = false;
      duo.addEventListener('click', async () => {
        if (kissing) return; kissing = true; K.ui.hint('');
        const people = duo.querySelectorAll('.person');
        people.forEach((p) => p.classList.add('lean')); K.audio.sparkle(); K.audio.chime(6);
        const r = duo.getBoundingClientRect();
        for (let i = 0; i < 36; i++) P.emit({ x: r.left + r.width / 2 + K.rand(-30, 30), y: r.top + r.height * 0.25, vx: K.rand(-120, 120), vy: K.rand(-260, -60), life: K.rand(1.8, 3.2), size: K.rand(14, 26), kind: 'glyph', glyph: '♥', color: K.pick([C.rose, C.pink, C.gold]), rot: 0, vr: K.rand(-1, 1), g: -14, twinkle: 5 });
        await K.sleep(2600); people.forEach((p) => p.classList.remove('lean')); kissing = false;
      });
      let rockets = [], flashes = [], next = 3, lastHeart = 0;

      function heartBurst(x, y, col) {
        for (let i = 0; i < 70; i++) {
          const t = (i / 70) * Math.PI * 2, hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          P.emit({ x, y, vx: hx * 11, vy: hy * 11, life: 2.6, size: 2.4, kind: 'dot', color: col, drag: 0.965, g: 18, twinkle: 14 });
        }
      }
      function explode(x, y) {
        const col = K.pick([C.gold, C.pink, C.ice, C.rose, C.mint, C.lilac]), r = Math.random();
        flashes.push({ x, y, a: 0.5, col });
        K.audio.boom();
        if (r < 0.3 && performance.now() - lastHeart > 9000) { lastHeart = performance.now(); heartBurst(x, y, C.rose); return; }
        if (r < 0.45) { for (let i = 0; i < 100; i++) { const a = K.rand(0, 6.3), s = K.rand(80, 340); P.emit({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: K.rand(1.6, 2.6), size: 2.6, kind: 'spark', color: col, drag: 0.968, g: 55 }); } }
        else if (r < 0.7) { for (let i = 0; i < 80; i++) { const a = (i / 80) * 6.283, s = 290; P.emit({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 2.3, size: 2.8, kind: 'spark', color: col, drag: 0.962, g: 40 }); } }
        else { for (let i = 0; i < 110; i++) { const a = K.rand(0, 6.3), s = K.rand(60, 240); P.emit({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: K.rand(2.4, 3.6), size: 1.8, kind: 'dot', color: C.gold, drag: 0.972, g: 120, twinkle: 16 }); } }
      }
      function launch() {
        const x = K.rand(cv.w * 0.12, cv.w * 0.88), ty = K.rand(cv.h * 0.16, cv.h * 0.42);
        rockets.push({ x, y: cv.h * 0.86, ty, vy: -(cv.h * 0.86 - ty) / 1.3, dx: K.rand(-18, 18) });
        K.audio.whoosh();
      }

      const L = K.loop((t, dt) => {
        const c = cv.ctx; c.clearRect(0, 0, cv.w, cv.h);
        next -= dt;
        if (next <= 0 && t < S.duration - 8) { launch(); if (Math.random() < 0.25) setTimeout(launch, 450); next = K.rand(1.8, 3.4); }
        rockets = rockets.filter((r) => {
          r.y += r.vy * dt; r.x += r.dx * dt;
          P.emit({ x: r.x, y: r.y, vx: K.rand(-12, 12), vy: K.rand(20, 60), life: 0.5, size: 1.6, kind: 'dot', color: C.white });
          if (r.y <= r.ty) { explode(r.x, r.y); return false; }
          return true;
        });
        flashes = flashes.filter((f) => {
          f.a -= dt * 0.9; if (f.a <= 0) return false;
          c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, 260); g.addColorStop(0, `rgba(${f.col},${f.a * 0.5})`); g.addColorStop(1, `rgba(${f.col},0)`); c.fillStyle = g; c.fillRect(f.x - 260, f.y - 260, 520, 520); c.restore();
          return true;
        });
        P.update(dt); P.draw(c);
      });

      if (S.hint) setTimeout(() => { K.$('hint-pill').style.bottom = '50vh'; K.ui.hint(S.hint, 14000); }, (S.hintAt || 60) * 1000);
      K.ui.title(S.title, S.sub, 9000);
      await K.ui.timeline(S.captions, S.duration);
      L.stop(); K.$('hint-pill').style.bottom = '';
    },
  };
})();
