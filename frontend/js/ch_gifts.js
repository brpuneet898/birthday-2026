/* Chapter 10 - a parcel to open (the sleepy deer night-light), then more parcels "on their way" and a rain of earrings. */
(function () {
  const K = window.K;

  K.chapters.gifts = {
    est: 220, mood: 'warm', bg: 'warm',
    async run(S, stage) {
      stage.classList.add('ch-gifts');
      const dark = K.el('div', 'room-dark', '', stage);
      const wrap = K.el('div', 'parcel-wrap', `
        <div class="parcel">
          <div class="beam"></div>
          <div class="p-lid"><i class="rib-v"></i></div>
          <div class="p-body"><i class="rib-v"></i><i class="rib-h"></i></div>
          <button class="bow" aria-label="open the gift"><i class="l1"></i><i class="l2"></i><i class="knot"></i></button>
          <div class="p-tag"><b>${S.tag}</b><span>${S.tag2}</span></div>
        </div>
        <div class="lamp"><div class="lamp-photo"><img src="/img/gift.jpg" alt="A sleepy deer night-light"></div><div class="lamp-label">${S.lampLabel}</div></div>`, stage);
      const parcel = wrap.querySelector('.parcel'), bow = wrap.querySelector('.bow'), lamp = wrap.querySelector('.lamp');
      const P = new K.Particles(), fx = K.canvas(stage, 'full-canvas nopt');
      const L = K.loop((t, dt) => { fx.ctx.clearRect(0, 0, fx.w, fx.h); P.update(dt); P.draw(fx.ctx); });
      const confetti = (x, y, n) => { for (let i = 0; i < n; i++) { const a = K.rand(-2.6, -0.5), s = K.rand(180, 520); P.emit({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 520, drag: 0.985, life: K.rand(2, 3.6), size: K.rand(3, 6), kind: 'confetti', color: K.pick([K.COLORS.gold, K.COLORS.pink, K.COLORS.ice, K.COLORS.mint, K.COLORS.lilac]), add: false, rot: K.rand(0, 6), vr: K.rand(-8, 8) }); } };

      await K.ui.timeline(S.intro, 14);
      K.ui.hint(S.hint);
      await K.once(bow, 'click');
      K.ui.hint(''); K.audio.sparkle(); K.audio.whoosh();
      parcel.classList.add('open');
      const pr = parcel.getBoundingClientRect(); confetti(pr.left + pr.width / 2, pr.top + pr.height * 0.4, 150);
      await K.sleep(1400);
      lamp.classList.add('on');
      K.audio.match();
      K.ui.timeline(S.reveal, 15);
      await K.sleep(4500);
      K.ui.hint(S.lampHint);
      // tap the lamp to toggle the room lights
      let toggled = false;
      lamp.addEventListener('click', () => { dark.classList.toggle('on'); lamp.classList.toggle('glow'); K.audio.chime(5); toggled = true; K.ui.hint(''); });
      for (let i = 0; i < 28 && !(toggled && i > 16); i++) await K.sleep(1000);
      dark.classList.remove('on'); lamp.classList.remove('glow');
      K.ui.hint('');
      const nextBtn = K.ui.button(stage, S.next, 'cta-bottom'); await K.ui.click(nextBtn); nextBtn.remove();

      /* ---- more parcels, and earrings ---- */
      wrap.classList.add('out'); await K.sleep(1100); wrap.remove();
      K.ui.timeline(S.soon, 16);
      const row = K.el('div', 'mini-row', '', stage);
      let opened = 0;
      const rainDone = new Promise((resolve) => {
        S.boxes.forEach((b, i) => {
          const m = K.el('button', 'mini', `<div class="m-lid"></div><div class="m-body"></div><i class="m-rv"></i><i class="m-rh"></i><span class="m-tag">${b.tag}</span><span class="m-say">${b.shush}</span>`, row);
          m.style.animationDelay = i * 0.4 + 's';
          m.addEventListener('click', () => {
            m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake', 'said'); K.audio.nope(); K.audio.chime(i);
            if (!m.dataset.d) { m.dataset.d = 1; opened++; }
            if (opened === S.boxes.length) setTimeout(resolve, 1800);
          });
        });
        setTimeout(resolve, 45000);
      });
      await rainDone;
      // earring rain
      row.style.transition = 'opacity 1.5s'; row.style.opacity = '.12';
      K.ui.timeline(S.earringsLine, 15);
      K.audio.sparkle();
      const rain = K.el('div', 'ear-rain', '', stage);
      const drop = () => {
        const e = K.el('div', 'drop', K.earring(K.pick(K.EARRINGS), K.rint(40, 84)), rain);
        e.style.left = K.rand(0, 96) + '%'; e.style.setProperty('--dur', K.rand(6, 10) + 's'); e.style.setProperty('--sway', K.rand(-70, 70) + 'px'); e.style.setProperty('--spin', K.rand(-200, 200) + 'deg');
        setTimeout(() => e.remove(), 11000);
      };
      const big = K.el('div', 'rain-text', 'and so many earrings ✦', stage);
      let n = 0; const iv = setInterval(() => { drop(); if (++n > 55) clearInterval(iv); }, 300);
      await K.sleep(14000);
      const go = K.ui.button(stage, S.continue, 'cta-bottom'); await K.ui.click(go); go.remove();
      big.remove(); L.stop(); clearInterval(iv);
      rain.classList.add('out'); await K.sleep(900);
    },
  };
})();
