/* Chapter 8 - paper lanterns over a frozen lake. Type a wish and send it into the sky. */
(function () {
  const K = window.K;

  function lantern(c, x, y, s, a, fl, refl, hz) {
    const yy = refl ? hz + (hz - y) * 0.9 : y, sy = refl ? -0.7 : 1;
    c.save(); c.translate(x, yy); c.scale(1, sy); c.globalAlpha = a * (refl ? 0.28 : 1);
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 3.4); g.addColorStop(0, `rgba(255,170,70,${0.5 * fl})`); g.addColorStop(1, 'rgba(255,170,70,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 3.4, 0, 6.3); c.fill();
    c.globalCompositeOperation = 'source-over';
    const bg = c.createLinearGradient(0, -s, 0, s); bg.addColorStop(0, '#ffe7a8'); bg.addColorStop(0.5, '#ffb54f'); bg.addColorStop(1, '#e86f2a');
    c.fillStyle = bg; c.beginPath();
    c.moveTo(-s * 0.55, -s * 0.9); c.lineTo(s * 0.55, -s * 0.9); c.lineTo(s * 0.72, s * 0.8); c.lineTo(-s * 0.72, s * 0.8); c.closePath(); c.fill();
    c.fillStyle = `rgba(255,250,215,${0.55 * fl})`; c.beginPath(); c.ellipse(0, s * 0.05, s * 0.3, s * 0.55, 0, 0, 6.3); c.fill();
    c.fillStyle = 'rgba(120,50,10,.35)'; c.fillRect(-s * 0.72, s * 0.7, s * 1.44, s * 0.1);
    c.restore();
  }

  K.chapters.lantern = {
    est: 120, mood: 'tender', bg: 'lake',
    async run(S, stage) {
      stage.classList.add('ch-lantern');
      const cv = K.canvas(stage, 'full-canvas nopt');
      let lanterns = [], playing = true;
      const hz = () => K.bg.horizon;
      const add = (o) => lanterns.push(Object.assign({ x: K.rand(cv.w * 0.1, cv.w * 0.9), y: cv.h * 1.05, s: K.rand(12, 24), vy: K.rand(16, 30), ph: K.rand(0, 6), a: 1, text: '', age: 0 }, o));
      for (let i = 0; i < 6; i++) add({ y: K.rand(cv.h * 0.3, cv.h * 0.95) });
      let spawn = 0;
      const L = K.loop((t, dt) => {
        const c = cv.ctx; c.clearRect(0, 0, cv.w, cv.h);
        spawn -= dt; if (playing && spawn <= 0) { add({}); spawn = K.rand(1.4, 3); }
        lanterns = lanterns.filter((l) => l.y > -80);
        for (const l of lanterns) {
          l.age += dt; l.y -= l.vy * dt; l.x += Math.sin(t * 0.6 + l.ph) * 9 * dt;
          const fl = 0.85 + 0.15 * Math.sin(t * 7 + l.ph * 3), a = K.clamp(l.age / 2, 0, 1);
          l.a = a;
          const sc = l.s * (l.big ? 1 : K.lerp(1, 0.7, K.clamp(1 - l.y / cv.h, 0, 1)));
          if (l.y < hz() + 120) lantern(c, l.x, l.y, sc, a, fl, true, hz());
          lantern(c, l.x, l.y, sc, a, fl, false, hz());
          if (l.text && l.age < 9) {
            c.save(); c.globalAlpha = K.clamp((9 - l.age) / 4, 0, 1) * 0.95; c.fillStyle = '#ffe9c4'; c.font = `600 ${Math.max(15, cv.w * 0.014)}px Caveat, cursive`; c.textAlign = 'center';
            c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6; c.fillText(l.text, l.x, l.y + sc * 2.2); c.restore();
          }
        }
      });

      await K.ui.timeline(S.intro, 27);
      // wish form
      const form = K.el('div', 'wish-form', `<p>${S.prompt}</p>
        <div class="input-group"><input type="text" class="form-control" maxlength="70" placeholder="${S.placeholder}" aria-label="your wish"><button class="btn btn-glow" type="button">${S.send}</button></div>
        <div class="wish-actions"></div>`, stage);
      const input = form.querySelector('input'), send = form.querySelector('button'), actions = form.querySelector('.wish-actions');
      setTimeout(() => input.focus(), 300);
      let sent = 0, ended;
      const over = new Promise((r) => (ended = r));
      const launch = () => {
        const text = input.value.trim(); if (!text) { input.classList.add('shake'); setTimeout(() => input.classList.remove('shake'), 400); return; }
        add({ x: cv.w / 2 + K.rand(-60, 60), y: cv.h * 0.9, s: 34, vy: 26, text, big: true, age: -0.5 });
        K.audio.sparkle(); K.audio.whoosh();
        input.value = ''; sent++;
        send.textContent = S.more;
        if (sent === 1) {
          K.ui.timeline(S.after, 14);
          const next = K.el('button', 'btn btn-outline-light', S.next, actions);
          next.addEventListener('click', () => { K.audio.chime(4); ended(); });
        }
      };
      send.addEventListener('click', launch);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') launch(); });
      await over;
      form.classList.add('out'); playing = false;
      await K.sleep(1500);
      L.stop();
    },
  };
})();
