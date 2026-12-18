/* Chapter 5 (new) - Meet in the Middle. A game: tap the floating hearts, every heart brings the boy and the girl one step closer,
   until they meet in the middle and hug. */
(function () {
  const K = window.K;

  K.chapters.meet = {
    est: 115, mood: 'tender', bg: 'night',
    async run(S, stage) {
      stage.classList.add('ch-meet');
      const N = S.steps.length;
      const cv = K.canvas(stage, 'full-canvas game-canvas');
      const dotsBox = K.el('div', 'meet-dots', '', stage), dots = [];
      for (let i = 0; i < N; i++) dots.push(K.el('i', '', '♥', dotsBox));
      const note = K.el('div', 'wish-pop meet-note', '', stage);
      const boy = K.el('div', 'actor on', K.person('boy', 'R'), stage), girl = K.el('div', 'actor on', K.person('girl', 'L'), stage);
      const bP = boy.firstElementChild, gP = girl.firstElementChild;
      const big = K.el('div', 'duo-heart float-heart big', K.heartSVG(70), stage);
      const P = new K.Particles();
      let hearts = [], got = 0, playing = false, spawnT = 0.3, step = 0;

      /* where the two of them stand after k hearts (centres, in px) */
      const place = (k, hug) => {
        const pw = boy.offsetWidth || 90, mid = cv.w / 2;
        const far = cv.w * 0.74, near = (hug ? 0.44 : 0.54) * pw;
        const d = K.lerp(far, near, K.ease.out(k / N) * 0.75 + (k / N) * 0.25);
        boy.style.left = mid - d / 2 + 'px'; girl.style.left = mid + d / 2 + 'px';
        big.style.left = mid + 'px';
      };
      place(0);
      window.addEventListener('resize', () => place(got, got >= N));

      const spawn = () => {
        hearts.push({ x: K.rand(cv.w * 0.22, cv.w * 0.78), y: cv.h * K.rand(0.58, 0.7), s: K.rand(19, 26), vy: -K.rand(12, 22), ph: K.rand(0, 6), a: 0 });
      };

      const L = K.loop((t, dt) => {
        const c = cv.ctx; c.clearRect(0, 0, cv.w, cv.h);
        if (playing) { spawnT -= dt; if (spawnT <= 0 && hearts.length < 2 && got < N) { spawn(); spawnT = K.rand(0.5, 1.2); } }
        hearts = hearts.filter((h) => h.y > cv.h * 0.12);
        for (const h of hearts) {
          h.y += h.vy * dt; h.x += Math.sin(t * 0.9 + h.ph) * 14 * dt; h.a = Math.min(1, h.a + dt * 1.5);
          const pulse = 1 + 0.09 * Math.sin(t * 5 + h.ph), s = h.s * pulse;
          c.save(); c.globalAlpha = h.a; c.globalCompositeOperation = 'lighter';
          const g = c.createRadialGradient(h.x, h.y, 0, h.x, h.y, s * 3); g.addColorStop(0, 'rgba(255,120,170,.55)'); g.addColorStop(1, 'rgba(255,120,170,0)');
          c.fillStyle = g; c.fillRect(h.x - s * 3, h.y - s * 3, s * 6, s * 6);
          c.globalCompositeOperation = 'source-over';
          const hg = c.createLinearGradient(0, h.y - s, 0, h.y + s); hg.addColorStop(0, '#ff9ab8'); hg.addColorStop(1, '#e8305f');
          c.fillStyle = hg; K.heartPath(c, h.x, h.y, s); c.fill();
          c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(h.x - s * 0.4, h.y - s * 0.38, s * 0.17, s * 0.1, -0.6, 0, 6.3); c.fill();
          c.restore();
        }
        P.update(dt); P.draw(c);
      });

      if (K.dev) K.dbg = { hearts: () => hearts.map((h) => ({ x: h.x, y: h.y })) };
      cv.c.addEventListener('pointerdown', (e) => {
        if (!playing || got >= N) return;
        const p = K.pos(e, cv.c);
        let best = null, bd = 1e9;
        for (const h of hearts) { const d = Math.hypot(h.x - p.x, h.y - p.y); if (d < h.s * 2.2 && d < bd) { best = h; bd = d; } }
        if (!best) return;
        hearts.splice(hearts.indexOf(best), 1);
        for (let i = 0; i < 22; i++) { const a = K.rand(0, 6.3), s = K.rand(40, 170); P.emit({ x: best.x, y: best.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: K.rand(0.7, 1.4), size: K.rand(1.4, 3), color: K.pick([K.COLORS.rose, K.COLORS.pink, K.COLORS.gold]), kind: 'dot', drag: 0.96, twinkle: 12 }); }
        K.audio.chime(got); K.audio.pop();
        dots[got].classList.add('on');
        note.textContent = S.steps[got]; note.classList.remove('on'); void note.offsetWidth; note.classList.add('on');
        got++; place(got);
        bP.classList.add('walking'); gP.classList.add('walking');
        setTimeout(() => { if (got < N) { bP.classList.remove('walking'); gP.classList.remove('walking'); } }, 1100);
      });

      await K.ui.timeline(S.intro, 14);
      K.ui.hint(S.hint, 10000); playing = true;
      while (got < N) await K.sleep(250);
      K.ui.hint('');

      /* ---- they meet ---- */
      await K.sleep(3800);
      note.classList.remove('on');
      bP.classList.remove('walking'); gP.classList.remove('walking');
      place(N, true);
      await K.sleep(1500);
      bP.classList.add('hug', 'lean'); gP.classList.add('hug', 'lean');
      big.classList.add('on'); K.audio.sparkle(); K.audio.match();
      const cx = cv.w / 2;
      for (let i = 0; i < 70; i++) P.emit({ x: cx + K.rand(-60, 60), y: cv.h * 0.62, vx: K.rand(-110, 110), vy: K.rand(-230, -50), life: K.rand(1.8, 3.4), size: K.rand(12, 22), kind: 'glyph', glyph: K.pick(['♥', '♥', '✦']), color: K.pick([K.COLORS.rose, K.COLORS.pink, K.COLORS.gold]), rot: 0, vr: K.rand(-1, 1), g: -16, twinkle: 5 });
      await K.ui.timeline(S.done, 22);
      L.stop();
    },
  };
})();
