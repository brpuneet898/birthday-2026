/* Chapter 2 - once upon a winter: a quiet snowy village, a girl, a boy, and two roads that meet. */
(function () {
  const K = window.K;

  K.chapters.night = {
    est: 150, mood: 'night', bg: 'night',
    async run(S, stage) {
      stage.classList.add('ch-night');
      const fx = K.canvas(stage, 'full-canvas nopt');
      const P = new K.Particles();
      const date = K.el('div', 'big-date', '<span>19 · 12 · 2002</span>', stage);
      const girl = K.el('div', 'actor', K.person('girl', 'L'), stage);
      const boy = K.el('div', 'actor', K.person('boy', 'R'), stage);
      const heart = K.el('div', 'duo-heart float-heart', K.heartSVG(40), stage);
      const gP = girl.firstElementChild, bP = boy.firstElementChild;
      let dateShown = false, nextShoot = 9, met = false, girlOn = false, boyOn = false;
      const dateAt = S.dateAt || 10;

      const L = K.loop((t, dt) => {
        const { W } = K.bg.size();
        K.bg.cfg.pan = (t / S.duration - 0.5) * W * 0.12;
        const c = fx.ctx; c.clearRect(0, 0, fx.w, fx.h);
        if (t > nextShoot) {
          nextShoot = t + K.rand(14, 24);
          const x = K.rand(fx.w * 0.15, fx.w * 0.7), y = K.rand(fx.h * 0.05, fx.h * 0.3);
          for (let i = 0; i < 26; i++) P.emit({ x: x + i * 6, y: y + i * 3, vx: 280, vy: 140, life: 0.7 + i * 0.012, size: 2.2 - i * 0.05, kind: 'dot', color: K.COLORS.white, add: true });
        }
        if (!dateShown && t > dateAt) { dateShown = true; date.classList.add('on'); K.audio.sparkle(); setTimeout(() => date.classList.remove('on'), 9000); }

        /* the two of them: she waits, he walks over, they hold hands */
        if (!girlOn && t > 1.5) { girlOn = true; girl.classList.add('on'); }
        if (!boyOn && t > 33) { boyOn = true; boy.classList.add('on'); }
        const pw = boy.offsetWidth || 90;
        const p = K.ease.io(K.clamp((t - 66) / 20, 0, 1));
        const gx = K.lerp(fx.w * 0.68, fx.w * 0.56, p), bx = K.lerp(fx.w * 0.05, gx - 0.54 * pw, p);
        girl.style.left = gx + 'px'; boy.style.left = bx + 'px';
        const walking = t > 66 && t < 86;
        bP.classList.toggle('walking', walking); gP.classList.toggle('walking', walking && t > 74);
        if (!met && t >= 86) {
          met = true; K.audio.sparkle(); heart.classList.add('on');
          for (let i = 0; i < 40; i++) P.emit({ x: (gx + bx) / 2, y: fx.h * 0.5, vx: K.rand(-90, 90), vy: K.rand(-150, -30), life: K.rand(1.4, 2.8), size: K.rand(10, 18), kind: 'glyph', glyph: K.pick(['♥', '✦', '♥']), color: K.pick([K.COLORS.pink, K.COLORS.rose, K.COLORS.gold]), rot: 0, vr: K.rand(-1, 1), g: -10, twinkle: 6 });
        }
        if (met) heart.style.left = (gx + bx) / 2 + 'px';
        P.update(dt); P.draw(c);
      });
      await K.ui.timeline(S.captions, S.duration);
      L.stop(); K.bg.cfg.pan = 0;
    },
  };
})();
