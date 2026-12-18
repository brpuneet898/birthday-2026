/* Chapter 4 - page one: a childhood photo develops like a polaroid, 24 little lights switch on. */
(function () {
  const K = window.K;

  K.chapters.childhood = {
    est: 108, mood: 'tender', bg: 'warm',
    async run(S, stage) {
      stage.classList.add('ch-childhood');
      const pol = K.el('div', 'polaroid big develop', `<div class="ph"><img src="/img/childhood.jpg" alt="Little Kamnaa"></div><div class="cap">where it all began</div><i class="tape"></i>`, stage);
      const line = K.el('div', 'age-line', '<div class="age-dots"></div><div class="age-label">age <b>0</b></div>', stage);
      const dots = [], dbox = line.querySelector('.age-dots');
      for (let i = 0; i < 24; i++) dots.push(K.el('i', '', null, dbox));
      const label = line.querySelector('b');
      const fx = K.canvas(stage, 'full-canvas nopt'), P = new K.Particles();
      let lit = 0;
      const L = K.loop((t, dt) => {
        const target = Math.floor(K.clamp((t - 78) / 20, 0, 1) * 24);
        while (lit < target) {
          dots[lit].classList.add('on'); K.audio.chime(lit); lit++; label.textContent = lit;
          const r = dots[lit - 1].getBoundingClientRect();
          for (let i = 0; i < 6; i++) P.emit({ x: r.left + r.width / 2, y: r.top + r.height / 2, vx: K.rand(-30, 30), vy: K.rand(-70, -20), life: K.rand(0.8, 1.6), size: K.rand(1, 2.4), color: K.COLORS.gold, kind: 'dot', twinkle: 12 });
        }
        fx.ctx.clearRect(0, 0, fx.w, fx.h); P.update(dt); P.draw(fx.ctx);
      });
      await K.ui.timeline(S.captions, S.duration);
      L.stop();
    },
  };
})();
