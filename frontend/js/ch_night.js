/* Chapter 2 - the quiet snowy village at night. A calm, cinematic moment with narration. */
(function () {
  const K = window.K;

  K.chapters.night = {
    est: 150, mood: 'night', bg: 'night',
    async run(S, stage) {
      const fx = K.canvas(stage, 'full-canvas nopt');
      const P = new K.Particles();
      const date = K.el('div', 'big-date', '<span>19 · 12 · 2002</span>', stage);
      let dateShown = false, nextShoot = 9;
      const L = K.loop((t, dt) => {
        const { W } = K.bg.size();
        K.bg.cfg.pan = (t / S.duration - 0.5) * W * 0.12;
        const c = fx.ctx; c.clearRect(0, 0, fx.w, fx.h);
        if (t > nextShoot) {
          nextShoot = t + K.rand(14, 24);
          const x = K.rand(fx.w * 0.15, fx.w * 0.7), y = K.rand(fx.h * 0.05, fx.h * 0.3);
          for (let i = 0; i < 26; i++) P.emit({ x: x + i * 6, y: y + i * 3, vx: 280, vy: 140, life: 0.7 + i * 0.012, size: 2.2 - i * 0.05, kind: 'dot', color: K.COLORS.white, add: true });
        }
        if (!dateShown && t > 66.5) { dateShown = true; date.classList.add('on'); K.audio.sparkle(); setTimeout(() => date.classList.remove('on'), 9000); }
        P.update(dt); P.draw(c);
      });
      await K.ui.timeline(S.captions, S.duration);
      L.stop(); K.bg.cfg.pan = 0;
    },
  };
})();
