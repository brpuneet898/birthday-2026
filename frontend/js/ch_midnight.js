/* Chapter 11 - the countdown to midnight, and the 19th of December arrives. */
(function () {
  const K = window.K;
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const a = (i / 60) * Math.PI * 2, big = i % 5 === 0, r1 = big ? 84 : 89, r2 = 94;
    return `<line x1="${Math.sin(a) * r1}" y1="${-Math.cos(a) * r1}" x2="${Math.sin(a) * r2}" y2="${-Math.cos(a) * r2}" stroke="rgba(255,235,200,${big ? 0.9 : 0.4})" stroke-width="${big ? 2.2 : 1}"/>`;
  }).join('');

  K.chapters.midnight = {
    est: 55, mood: 'hush', bg: 'dim',
    async run(S, stage) {
      stage.classList.add('ch-midnight');
      K.clock.lock = true; K.clock.set(23 * 60 + 59, '18 Dec');
      K.bg.cfg.snow = 0.3; K.bg.cfg.aurora = 0.2;
      const wrap = K.el('div', 'clock-wrap', `
        <svg viewBox="-100 -100 200 200" class="aclock">
          <circle r="98" fill="rgba(10,14,40,.55)" stroke="rgba(255,225,170,.55)" stroke-width="2"/>${ticks}
          <line id="h-hour" x1="0" y1="6" x2="0" y2="-48" stroke="#ffe3b0" stroke-width="4.5" stroke-linecap="round"/>
          <line id="h-min" x1="0" y1="8" x2="0" y2="-72" stroke="#ffe3b0" stroke-width="3" stroke-linecap="round"/>
          <line id="h-sec" x1="0" y1="14" x2="0" y2="-80" stroke="#ff9db4" stroke-width="1.4" stroke-linecap="round"/>
          <circle r="4.5" fill="#ffe3b0"/>
        </svg>
        <div class="digital" id="digital">11:59:40 PM</div>
        <div class="count" id="count"></div>`, stage);
      const hr = K.$('h-hour'), mn = K.$('h-min'), sc = K.$('h-sec'), dg = K.$('digital'), ct = K.$('count');
      const setHands = (sec) => {            // sec = seconds since 23:59:00 (can be 0..60)
        const m = 59 + sec / 60;
        hr.setAttribute('transform', `rotate(${(23 + m / 60) % 12 * 30})`); mn.setAttribute('transform', `rotate(${m * 6})`); sc.setAttribute('transform', `rotate(${(sec % 60) * 6})`);
      };
      setHands(40);
      const fx = K.canvas(stage, 'full-canvas nopt'), P = new K.Particles();
      const flash = K.el('div', 'flash', '', stage);
      const L = K.loop((t, dt) => { fx.ctx.clearRect(0, 0, fx.w, fx.h); P.update(dt); P.draw(fx.ctx); });

      K.ui.timeline(S.intro, 12);
      for (let s = 40; s < 60; s++) {
        const left = 60 - s;
        dg.textContent = `11:59:${s} PM`; setHands(s);
        K.audio.tick();
        if (left <= 10) { ct.textContent = left; ct.classList.remove('pulse'); void ct.offsetWidth; ct.classList.add('pulse'); }
        await K.sleep(1000);
      }
      /* ---- midnight ---- */
      ct.textContent = ''; dg.textContent = '12:00:00 AM'; setHands(60);
      flash.classList.add('on'); setTimeout(() => flash.classList.remove('on'), 400);
      K.clock.set(0, '19 Dec');
      K.bg.cfg.snow = 1.1; K.bg.cfg.aurora = 0.9; K.bg.cfg.stars = 1.5;
      K.ui.caption(S.bell[0].text);
      const bell2 = S.bell[1];
      const date = K.el('div', 'midnight-date', '<span>19 December</span>', stage); setTimeout(() => date.classList.add('on'), 100);
      for (let i = 0; i < 12; i++) {
        K.audio.bell();
        for (let j = 0; j < 16; j++) { const a = K.rand(-3, 0), sp = K.rand(120, 460); P.emit({ x: fx.w * K.rand(0.2, 0.8), y: fx.h * 0.95, vx: Math.cos(a) * sp * 0.3, vy: -sp * K.rand(0.8, 1.7), g: 260, drag: 0.985, life: K.rand(2, 4), size: K.rand(3, 6), kind: 'confetti', color: K.pick([K.COLORS.gold, K.COLORS.pink, K.COLORS.ice, K.COLORS.white]), add: false, rot: K.rand(0, 6), vr: K.rand(-6, 6) }); }
        await K.sleep(1250);
        if (i === 3 && bell2) K.ui.caption(bell2.text);
        if (i === 8) K.ui.caption('');
      }
      await K.sleep(1800);
      L.stop();
    },
  };
})();
