/* Chapter 12 - the cake. Hold the button to blow out the candles, then the music box plays Happy Birthday. */
(function () {
  const K = window.K;

  K.chapters.cake = {
    est: 90, mood: 'hush', bg: 'dim',
    async run(S, stage) {
      stage.classList.add('ch-cake');
      const cv = K.canvas(stage, 'full-canvas nopt'), P = new K.Particles();
      const btn = K.el('button', 'hold-btn btn btn-glow', `<span>${S.button}</span>`, stage);
      const title = K.el('div', 'hb-title', '<span>Happy Birthday</span><b>Kamnaa</b>', stage);
      let blow = 0, holding = false, out = false, glow = 1, show = 0, canBlow = false, doneT = -1;
      const flames = [];                       // filled while drawing so smoke knows where to come from

      const down = () => { if (!canBlow || out) return; holding = true; K.audio.blowStart(); };
      const up = () => { holding = false; K.audio.blowStop(); };
      btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up); btn.addEventListener('pointercancel', up);
      const kd = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(); } };
      const ku = (e) => { if (e.key === ' ' || e.key === 'Enter') up(); };
      window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);

      function tier(c, cx, yb, w, h, ry, body, frost) {
        c.fillStyle = body; c.beginPath(); c.moveTo(cx - w / 2, yb - h); c.lineTo(cx - w / 2, yb); c.ellipse(cx, yb, w / 2, ry, 0, Math.PI, 0, true); c.lineTo(cx + w / 2, yb - h); c.closePath(); c.fill();
        const sh = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); sh.addColorStop(0, 'rgba(0,0,0,.18)'); sh.addColorStop(0.35, 'rgba(255,255,255,.12)'); sh.addColorStop(1, 'rgba(0,0,0,.25)');
        c.fillStyle = sh; c.fill();
        c.fillStyle = frost; c.beginPath(); c.ellipse(cx, yb - h, w / 2, ry, 0, 0, 6.3); c.fill();
        // drips
        const ye = (x) => yb - h + ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / (w / 2), 2)));
        c.beginPath(); c.ellipse(cx, yb - h, w / 2, ry, 0, Math.PI, 0, true);
        const m = 10;
        for (let k = m; k > 0; k--) {
          const xr = cx - w / 2 + (k / m) * w, xl = cx - w / 2 + ((k - 1) / m) * w, xm = (xl + xr) / 2, dl = h * (k % 3 === 0 ? 0.4 : k % 2 ? 0.2 : 0.3);
          c.lineTo(xr, ye(xr) + 2); c.quadraticCurveTo(xm, ye(xm) + dl * 2, xl, ye(xl) + 2);
        }
        c.closePath(); c.fillStyle = frost; c.fill();
        // pearls along the bottom edge
        c.fillStyle = 'rgba(255,255,255,.9)';
        for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI; c.beginPath(); c.arc(cx + Math.cos(a) * (w / 2 - 4), yb + Math.sin(a) * (ry - 1) - 3, w * 0.01, 0, 6.3); c.fill(); }
      }

      function flame(c, x, y, s, seed, t, lean, alive) {
        if (alive <= 0.01) return;
        s *= alive * (1 + 0.1 * Math.sin(t * 11 + seed) + 0.05 * Math.sin(t * 23 + seed * 2));
        const lx = Math.sin(t * 7 + seed) * s * 0.1 + lean * s * 0.9;
        c.save(); c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(x, y - s * 0.7, 0, x, y - s * 0.7, s * 5); g.addColorStop(0, 'rgba(255,170,70,.45)'); g.addColorStop(1, 'rgba(255,170,70,0)');
        c.fillStyle = g; c.fillRect(x - s * 5, y - s * 5.7, s * 10, s * 10);
        c.globalCompositeOperation = 'source-over';
        const path = (k) => { c.beginPath(); c.moveTo(x - s * 0.34 * k, y); c.quadraticCurveTo(x - s * 0.42 * k, y - s * 0.9, x + lx, y - s * 1.75 * k); c.quadraticCurveTo(x + s * 0.42 * k, y - s * 0.9, x + s * 0.34 * k, y); c.quadraticCurveTo(x, y + s * 0.3, x - s * 0.34 * k, y); c.closePath(); };
        path(1); c.fillStyle = '#ff9a2e'; c.fill(); path(0.62); c.fillStyle = '#ffe27a'; c.fill();
        c.restore();
      }

      const geo = () => {
        const W = cv.w, H = cv.h, w1 = Math.min(W * 0.46, H * 0.56), h1 = w1 * 0.26, ry1 = w1 * 0.072, cx = W / 2, yb = H * 0.68;
        const w2 = w1 * 0.66, h2 = h1 * 0.82, ry2 = ry1 * 0.66, yb2 = yb - h1;
        return { W, H, w1, h1, ry1, cx, yb, w2, h2, ry2, yb2, top2: yb2 - h2 };
      };

      const L = K.loop((t, dt) => {
        const c = cv.ctx, g = geo(); c.clearRect(0, 0, g.W, g.H);
        if (blow > 0 && !out) {
          // keep it simple: blow fills while holding, and drains while not
        }
        if (!out) blow = K.clamp(blow + (holding ? dt / 1.8 : -dt / 1.4), 0, 1);
        btn.style.setProperty('--p', blow * 100 + '%');
        if (blow >= 1 && !out) { out = true; extinguish(g); }
        glow += ((out ? 0.12 : 1) - glow) * Math.min(1, dt * (out ? 1.6 : 3));
        show = Math.min(1, show + dt * 0.8);
        c.globalAlpha = show;
        // table + warm light
        const tg = c.createLinearGradient(0, g.H * 0.78, 0, g.H); tg.addColorStop(0, '#2a1a30'); tg.addColorStop(1, '#0e0914'); c.fillStyle = tg; c.fillRect(0, g.H * 0.78, g.W, g.H * 0.22);
        c.save(); c.globalCompositeOperation = 'lighter';
        const lg = c.createRadialGradient(g.cx, g.top2, 0, g.cx, g.top2, g.w1 * 1.2); lg.addColorStop(0, `rgba(255,170,90,${0.3 * glow})`); lg.addColorStop(1, 'rgba(255,170,90,0)');
        c.fillStyle = lg; c.fillRect(0, 0, g.W, g.H); c.restore();
        // plate
        c.fillStyle = '#c9d3ea'; c.beginPath(); c.ellipse(g.cx, g.yb + 4, g.w1 * 0.62, g.ry1 * 1.5, 0, 0, 6.3); c.fill();
        c.fillStyle = '#eef2fb'; c.beginPath(); c.ellipse(g.cx, g.yb + 1, g.w1 * 0.58, g.ry1 * 1.3, 0, 0, 6.3); c.fill();
        // tiers
        tier(c, g.cx, g.yb, g.w1, g.h1, g.ry1, '#f6b9c8', '#fff4ec');
        // berries on the lower tier
        for (let i = 0; i < 7; i++) {
          const a = Math.PI * (0.08 + i * 0.14), bx = g.cx + Math.cos(a) * g.w1 * 0.43 * (i % 2 ? 1 : 1), by = g.yb - g.h1 + Math.sin(a) * g.ry1 * 0.7 - 2;
          if (Math.abs(bx - g.cx) < g.w2 * 0.5 && Math.sin(a) < 0.5) continue;
          c.fillStyle = '#d8203f'; c.beginPath(); c.arc(bx, by, g.w1 * 0.022, 0, 6.3); c.fill();
          c.fillStyle = '#3c9a5a'; c.beginPath(); c.ellipse(bx, by - g.w1 * 0.02, g.w1 * 0.012, g.w1 * 0.006, 0.5, 0, 6.3); c.fill();
        }
        tier(c, g.cx, g.yb2, g.w2, g.h2, g.ry2, '#f9c9d6', '#fffaf3');
        // gold stars on the sponge
        c.fillStyle = 'rgba(255,214,120,.95)'; c.font = `${g.w1 * 0.035}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        [[-0.38, 0.55], [-0.22, 0.75], [0.0, 0.62], [0.22, 0.78], [0.37, 0.52], [-0.05, 0.9]].forEach(([dx, dy]) => c.fillText('✦', g.cx + dx * g.w1, g.yb - g.h1 * dy + 2));
        c.fillStyle = '#ffffffcc'; [[-0.2, 0.6], [0.0, 0.4], [0.2, 0.62], [-0.28, 0.25], [0.3, 0.3]].forEach(([dx, dy]) => c.fillText('❄', g.cx + dx * g.w2, g.yb2 - g.h2 * dy));
        // small candles
        flames.length = 0;
        const rx = g.w2 * 0.43, ryc = g.ry2 * 0.72, lean = holding || blow > 0 ? blow : 0;
        const cands = [];
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.4; cands.push({ x: g.cx + Math.cos(a) * rx, y: g.top2 + Math.sin(a) * ryc }); }
        cands.sort((a, b) => a.y - b.y).forEach((p, i) => {
          const hgt = g.w2 * 0.12;
          c.fillStyle = i % 2 ? '#fff0f4' : '#cfe6ff'; c.fillRect(p.x - g.w2 * 0.013, p.y - hgt, g.w2 * 0.026, hgt);
          c.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 3; k++) c.fillRect(p.x - g.w2 * 0.013, p.y - hgt + k * hgt * 0.3 + 2, g.w2 * 0.026, 3);
          flames.push({ x: p.x, y: p.y - hgt - 2, s: g.w2 * 0.045, seed: i });
        });
        // number candles "2" and "4"
        const sz = g.w2 * 0.36;
        c.font = `700 ${sz}px Quicksand, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
        [['2', -0.14], ['4', 0.14]].forEach(([ch, dx], i) => {
          const x = g.cx + dx * g.w2, y = g.top2 + g.ry2 * 0.35;
          const gr = c.createLinearGradient(x - sz * 0.3, y - sz, x + sz * 0.3, y); gr.addColorStop(0, '#ffe6a6'); gr.addColorStop(0.5, '#ffbf6a'); gr.addColorStop(1, '#ff9fb4');
          c.lineWidth = sz * 0.07; c.strokeStyle = '#fff6e6'; c.strokeText(ch, x, y); c.fillStyle = gr; c.fillText(ch, x, y);
          flames.push({ x: x + (i ? sz * 0.12 : 0), y: y - sz * 0.74, s: g.w2 * 0.08, seed: 10 + i });
        });
        flames.forEach((f) => flame(c, f.x, f.y, f.s, f.seed, t, lean, out ? 0 : 1));
        c.globalAlpha = 1;
        P.update(dt); P.draw(c);
        if (doneT >= 0 && t > doneT) { doneT = -1; }
      });

      function extinguish(g) {
        K.audio.blowStop(); holding = false;
        flames.forEach((f) => { for (let i = 0; i < 5; i++) P.emit({ x: f.x, y: f.y, vx: K.rand(5, 30), vy: K.rand(-60, -25), life: K.rand(2, 3.6), size: K.rand(3, 7), kind: 'smoke', color: '210,215,235', add: false }); });
        btn.classList.add('gone');
        K.audio.sparkle();
        K.bg.cfg.aurora = 0.9; K.bg.cfg.stars = 1.5;
        setTimeout(() => {
          K.audio.setMood('hush');
          const len = K.audio.happyBirthday();
          title.classList.add('on'); K.ui.timeline(S.after, len + 6);
          const burst = (n) => { for (let i = 0; i < n; i++) { const a = K.rand(-2.9, -0.2), sp = K.rand(220, 640); P.emit({ x: g.cx, y: g.top2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 420, drag: 0.985, life: K.rand(2.4, 4), size: K.rand(3, 6), kind: 'confetti', color: K.pick([K.COLORS.gold, K.COLORS.pink, K.COLORS.ice, K.COLORS.mint, K.COLORS.lilac, K.COLORS.white]), add: false, rot: K.rand(0, 6), vr: K.rand(-8, 8) }); } };
          burst(120); setTimeout(() => burst(90), 4000); setTimeout(() => burst(90), 9000); setTimeout(() => { burst(110); K.audio.sparkle(); }, 14000);
          K.cakeLen = len;
        }, 1500);
      }

      K.ui.timeline(S.intro, 17);
      await K.sleep(17500);
      canBlow = true; btn.classList.add('ready'); K.ui.hint(S.hint);
      while (!out) await K.sleep(200);
      K.ui.hint('');
      await K.sleep(1500 + (K.cakeLen || 17) * 1000 + 6000);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      L.stop();
    },
  };
})();
