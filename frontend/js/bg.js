/* The shared background: starry winter sky, aurora, snowfall, hills, pines, a cosy cottage, a frozen lake...
   K.bg.set('night' | 'sky' | 'lake' | 'warm' | 'dim')   K.bg.cfg.* can be changed live. */
(function () {
  const K = window.K;
  const cv = K.$('bg'), ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, t = 0, scene = 'night';
  let stars = [], flakes = [], hearts = [], bokeh = [], smoke = [], layers = {}, grads = {}, cot = null;

  const bg = (K.bg = {
    cfg: { aurora: 0.8, snow: 1, stars: 1, wind: 0, pan: 0, moon: 1, dark: 0, speed: 1, hearts: 0.6 },
    horizon: 0, t: 0,
  });

  const SCENES = {
    night: { sky: ['#060822', '#151650', '#4b2d7a'], moon: 1, aurora: 0.85, snow: 1, layers: 'village', stars: 1, hearts: 0.5 },
    sky:   { sky: ['#050720', '#130f48', '#3a2472'], moon: 0, aurora: 0.55, snow: 0.7, layers: 'low', stars: 1.3, hearts: 0.7 },
    lake:  { sky: ['#050720', '#150f4a', '#3f2a7c'], moon: 0.6, aurora: 0.5, snow: 0.35, layers: 'lake', stars: 1.2, hearts: 0.9 },
    warm:  { sky: ['#14092a', '#2c1240', '#5e2342'], moon: 0, aurora: 0, snow: 0.6, layers: 'none', stars: 0.3, hearts: 1 },
    dim:   { sky: ['#03030f', '#0b0a2a', '#2a1a55'], moon: 0, aurora: 0.25, snow: 0.8, layers: 'low', stars: 1, hearts: 0.4 },
  };

  function mulberry(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function ridge(c, w, base, amp, seed, fill, peaky) {
    const r = mulberry(seed), p = [r() * 6, r() * 6, r() * 6];
    c.beginPath(); c.moveTo(0, c.canvas.height);
    for (let x = 0; x <= w; x += 6) {
      let y = base + Math.sin(x * 0.004 + p[0]) * amp + Math.sin(x * 0.011 + p[1]) * amp * 0.5 + Math.sin(x * 0.027 + p[2]) * amp * 0.2;
      if (peaky) y = base - amp * 1.6 * Math.pow(1 - Math.abs(Math.sin(x * 0.0042 + p[0])), 1.5) - amp * 0.5 * (1 - Math.abs(Math.sin(x * 0.013 + p[1]))) + amp;
      c.lineTo(x, y);
    }
    c.lineTo(w, c.canvas.height); c.closePath(); c.fillStyle = fill; c.fill();
  }

  function pine(c, x, y, h, col, snowCol) {
    const w = h * 0.42;
    c.fillStyle = col; c.fillRect(x - w * 0.06, y - h * 0.12, w * 0.12, h * 0.14);
    for (let i = 0; i < 4; i++) {
      const ty = y - h * 0.1 - (h * 0.88 * i) / 4, tw = w * (1 - i * 0.2), th = (h * 0.88) / 3.1;
      c.beginPath(); c.moveTo(x, ty - th); c.lineTo(x + tw / 2, ty); c.lineTo(x - tw / 2, ty); c.closePath();
      c.fillStyle = col; c.fill();
      if (snowCol) { c.beginPath(); c.moveTo(x, ty - th); c.lineTo(x + tw * 0.22, ty - th * 0.62); c.lineTo(x - tw * 0.3, ty - th * 0.5); c.closePath(); c.fillStyle = snowCol; c.fill(); }
    }
  }

  function layerCanvas(w) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(H); return c; }

  function build() {
    const S = SCENES[scene];
    layers = {}; cot = null; bg.horizon = H * 0.66;
    const LW = W * 1.3;
    if (S.layers === 'village') {
      const far = layerCanvas(LW), c1 = far.getContext('2d');
      ridge(c1, LW, H * 0.62, H * 0.08, 11, '#18225e', true); ridge(c1, LW, H * 0.68, H * 0.05, 12, '#111a4a', true);
      const mid = layerCanvas(LW), c2 = mid.getContext('2d'), r = mulberry(5);
      ridge(c2, LW, H * 0.74, H * 0.035, 21, '#0c1438');
      for (let i = 0; i < 40; i++) pine(c2, r() * LW, H * 0.77 + r() * H * 0.02, H * (0.07 + r() * 0.06), '#0a1232', '#2a3a6e');
      const near = layerCanvas(LW), c3 = near.getContext('2d'), r2 = mulberry(9);
      const g = c3.createLinearGradient(0, H * 0.8, 0, H); g.addColorStop(0, '#a9bde8'); g.addColorStop(1, '#5d70b3');
      ridge(c3, LW, H * 0.84, H * 0.012, 31, g);
      // cottage
      const cw = Math.max(150, H * 0.24), ch = cw * 0.52, cx = LW * 0.56, cy = H * 0.855;
      c3.fillStyle = '#251d3c'; c3.fillRect(cx - cw / 2, cy - ch, cw, ch);
      c3.fillStyle = '#e8f0ff'; c3.beginPath(); c3.moveTo(cx - cw * 0.62, cy - ch + 4); c3.lineTo(cx, cy - ch - cw * 0.34); c3.lineTo(cx + cw * 0.62, cy - ch + 4); c3.closePath(); c3.fill();
      c3.fillStyle = '#3a2f58'; c3.beginPath(); c3.moveTo(cx - cw * 0.55, cy - ch + 4); c3.lineTo(cx, cy - ch - cw * 0.29); c3.lineTo(cx + cw * 0.55, cy - ch + 4); c3.lineTo(cx + cw * 0.5, cy - ch + 12); c3.lineTo(cx - cw * 0.5, cy - ch + 12); c3.closePath(); c3.fill();
      c3.fillStyle = '#251d3c'; c3.fillRect(cx + cw * 0.22, cy - ch - cw * 0.34, cw * 0.1, cw * 0.2);
      c3.fillStyle = '#e8f0ff'; c3.fillRect(cx + cw * 0.2, cy - ch - cw * 0.36, cw * 0.14, cw * 0.05);
      const wins = [{ x: cx - cw * 0.36, y: cy - ch * 0.78, w: cw * 0.22, h: ch * 0.42 }, { x: cx + cw * 0.14, y: cy - ch * 0.78, w: cw * 0.22, h: ch * 0.42 }];
      c3.fillStyle = '#2f2548'; c3.fillRect(cx - cw * 0.08, cy - ch * 0.62, cw * 0.16, ch * 0.62);
      cot = { wins, door: { x: cx - cw * 0.08, y: cy - ch * 0.62, w: cw * 0.16, h: ch * 0.62 }, chim: { x: cx + cw * 0.27, y: cy - ch - cw * 0.36 }, cx, cy, cw };
      wins.forEach((w) => { c3.fillStyle = '#ffd58a'; c3.fillRect(w.x, w.y, w.w, w.h); c3.fillStyle = '#6b4a2a'; c3.fillRect(w.x + w.w / 2 - 1, w.y, 2, w.h); c3.fillRect(w.x, w.y + w.h / 2 - 1, w.w, 2); });
      c3.fillStyle = '#ffd58a'; c3.fillRect(cot.door.x + cot.door.w * 0.2, cot.door.y + cot.door.h * 0.18, cot.door.w * 0.6, cot.door.h * 0.28);
      // snow bank in front of the house + a few big pines
      for (let i = 0; i < 9; i++) {
        let px = r2() * LW; if (Math.abs(px - cx) < cw * 0.9) px += cw * 1.8;
        pine(c3, px, H * 0.87 + r2() * H * 0.03, H * (0.15 + r2() * 0.13), '#070d27', '#3b4c85');
      }
      layers = { far, mid, near, LW };
    } else if (S.layers === 'low' || S.layers === 'lake') {
      const far = layerCanvas(LW), c1 = far.getContext('2d');
      const base = S.layers === 'lake' ? H * 0.64 : H * 0.88;
      ridge(c1, LW, base, H * (S.layers === 'lake' ? 0.07 : 0.025), 41, '#0c1640', S.layers === 'lake');
      if (S.layers === 'lake') {
        const r = mulberry(8); for (let i = 0; i < 45; i++) pine(c1, r() * LW, base + H * 0.012, H * (0.04 + r() * 0.05), '#080f2c', null);
        const wg = c1.createLinearGradient(0, base, 0, H); wg.addColorStop(0, '#16275e'); wg.addColorStop(1, '#050a22');
        c1.fillStyle = wg; c1.fillRect(0, H * 0.66, LW, H);
      } else {
        const g = c1.createLinearGradient(0, H * 0.9, 0, H); g.addColorStop(0, '#a9bde8'); g.addColorStop(1, '#4e5f9e');
        ridge(c1, LW, H * 0.93, H * 0.012, 42, g);
      }
      layers = { far, LW };
    }
    // gradients
    const sg = ctx.createLinearGradient(0, 0, 0, H), c = S.sky; sg.addColorStop(0, c[0]); sg.addColorStop(0.55, c[1]); sg.addColorStop(1, c[2]); grads.sky = sg;
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,4,16,.55)'); grads.vig = vg;
  }

  function seed() {
    const r = mulberry(77); stars = [];
    for (let i = 0; i < 320; i++) stars.push({ x: r(), y: Math.pow(r(), 1.4) * 0.8, s: r() * 1.4 + 0.3, p: r() * 6.28, sp: r() * 1.5 + 0.4, b: r() * 0.6 + 0.4 });
    flakes = []; for (let i = 0; i < 260; i++) flakes.push(newFlake(true));
    hearts = []; for (let i = 0; i < 22; i++) hearts.push(newHeart(true));
    bokeh = []; for (let i = 0; i < 28; i++) bokeh.push({ x: Math.random(), y: Math.random(), r: K.rand(18, 70), vx: K.rand(-0.004, 0.004), vy: K.rand(-0.01, -0.002), a: K.rand(0.05, 0.2), h: K.pick([32, 40, 345, 20]) });
  }
  function newHeart(init) {
    return { x: Math.random(), y: init ? Math.random() * 1.1 : 1.08, s: K.rand(6, 17), vy: K.rand(0.012, 0.03), ph: Math.random() * 6.28, sw: K.rand(10, 30), a: K.rand(0.14, 0.4) };
  }
  function newFlake(init) {
    const z = Math.random();
    return { x: Math.random() * W, y: init ? Math.random() * H : -10, z, r: 0.7 + z * 2.4, vy: 18 + z * 55, ph: Math.random() * 6.28, sw: 8 + z * 22 };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); build();
    flakes.forEach((f) => { f.x = Math.random() * W; });
  }

  bg.set = (name) => { if (!SCENES[name]) name = 'night'; scene = name; const S = SCENES[name]; Object.assign(bg.cfg, { aurora: S.aurora, snow: S.snow, stars: S.stars, moon: S.moon, hearts: S.hearts, dark: 0, wind: 0, pan: 0 }); smoke = []; build(); };
  bg.size = () => ({ W, H });

  /* ---------- drawing ---------- */
  function drawAurora(a) {
    if (a <= 0.02) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const rib = [{ c: [255, 140, 190], y: 0.2, p: 0 }, { c: [140, 150, 255], y: 0.28, p: 2 }, { c: [230, 120, 255], y: 0.14, p: 4 }];
    rib.forEach((r, ri) => {
      const base = H * r.y, amp = H * 0.06, hh = H * (0.2 + 0.04 * ri);
      const g = ctx.createLinearGradient(0, base - amp, 0, base + hh + amp);
      g.addColorStop(0, `rgba(${r.c},0)`); g.addColorStop(0.2, `rgba(${r.c},${0.28 * a})`); g.addColorStop(1, `rgba(${r.c},0)`);
      ctx.fillStyle = g; ctx.beginPath();
      const ys = [];
      for (let x = 0; x <= W + 20; x += 20) {
        const y = base + Math.sin(x * 0.004 + t * 0.2 + r.p) * amp + Math.sin(x * 0.011 - t * 0.33 + r.p) * amp * 0.45; ys.push(y);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      for (let i = ys.length - 1; i >= 0; i--) ctx.lineTo(i * 20, ys[i] + hh * (0.65 + 0.35 * Math.sin(i * 0.5 + t * 0.4 + ri)));
      ctx.closePath(); ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 0.25 + ri * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawFrame(dt) {
    const S = SCENES[scene], cfg = bg.cfg;
    ctx.globalAlpha = 1; ctx.fillStyle = grads.sky; ctx.fillRect(0, 0, W, H);
    // bokeh (warm scene)
    if (scene === 'warm') {
      ctx.globalCompositeOperation = 'lighter';
      bokeh.forEach((b) => {
        b.x += b.vx * dt * 6; b.y += b.vy * dt * 6; if (b.y < -0.1) { b.y = 1.1; b.x = Math.random(); } if (b.x < -0.1) b.x = 1.1; if (b.x > 1.1) b.x = -0.1;
        const g = ctx.createRadialGradient(b.x * W, b.y * H, 0, b.x * W, b.y * H, b.r);
        g.addColorStop(0, `hsla(${b.h},90%,70%,${b.a})`); g.addColorStop(0.7, `hsla(${b.h},90%,60%,${b.a * 0.5})`); g.addColorStop(1, `hsla(${b.h},90%,60%,0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x * W, b.y * H, b.r, 0, 6.3); ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
    }
    // stars
    if (cfg.stars > 0.01) {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < stars.length * Math.min(1, cfg.stars); i++) {
        const s = stars[i]; ctx.globalAlpha = s.b * (0.55 + 0.45 * Math.sin(t * s.sp + s.p)) * Math.min(1, cfg.stars);
        const sz = s.s * (cfg.stars > 1.1 ? 1.2 : 1); ctx.fillRect(s.x * W, s.y * H, sz, sz);
      }
      ctx.globalAlpha = 1;
    }
    // moon
    if (cfg.moon > 0.01) {
      const mx = W * 0.82, my = H * 0.17, mr = Math.min(W, H) * 0.045;
      const g = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 5); g.addColorStop(0, `rgba(210,225,255,${0.32 * cfg.moon})`); g.addColorStop(1, 'rgba(210,225,255,0)');
      ctx.fillStyle = g; ctx.fillRect(mx - mr * 5, my - mr * 5, mr * 10, mr * 10);
      ctx.globalAlpha = cfg.moon; ctx.fillStyle = '#eef3ff'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.3); ctx.fill();
      ctx.fillStyle = 'rgba(160,180,225,.22)'; ctx.beginPath(); ctx.arc(mx + mr * 0.25, my - mr * 0.35, mr * 0.3, 0, 6.3); ctx.moveTo(mx - mr * 0.1 + mr * 0.22, my + mr * 0.45); ctx.arc(mx - mr * 0.1, my + mr * 0.45, mr * 0.22, 0, 6.3); ctx.moveTo(mx - mr * 0.55 + mr * 0.14, my - mr * 0.1); ctx.arc(mx - mr * 0.55, my - mr * 0.1, mr * 0.14, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
    }
    drawAurora(cfg.aurora);
    // layers
    const pan = Math.sin(t * 0.07) * W * 0.05 + cfg.pan;
    const L = layers;
    if (L.far) ctx.drawImage(L.far, -(L.LW - W) / 2 + pan * 0.3, 0);
    if (L.mid) ctx.drawImage(L.mid, -(L.LW - W) / 2 + pan * 0.6, 0);
    if (L.near) {
      const ox = -(L.LW - W) / 2 + pan;
      ctx.drawImage(L.near, ox, 0);
      if (cot) {
        const fl = 0.8 + 0.2 * Math.sin(t * 7) * Math.sin(t * 3.1);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        cot.wins.concat([cot.door]).forEach((w, i) => {
          const gx = ox + w.x + w.w / 2, gy = w.y + w.h / 2, r = cot.cw * (i < 2 ? 0.55 : 0.3);
          const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r); g.addColorStop(0, `rgba(255,190,100,${0.42 * fl})`); g.addColorStop(1, 'rgba(255,190,100,0)');
          ctx.fillStyle = g; ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
        });
        const sx = ox + cot.cx, sy = cot.cy + 8, sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, cot.cw * 1.1);
        sg.addColorStop(0, `rgba(255,190,100,${0.18 * fl})`); sg.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = sg; ctx.fillRect(sx - cot.cw * 1.1, sy - cot.cw, cot.cw * 2.2, cot.cw * 1.3);
        ctx.restore();
        // chimney smoke
        if (Math.random() < dt * 5) smoke.push({ x: ox + cot.chim.x + cot.cw * 0.05, y: cot.chim.y, a: 0.28, r: 4, vx: K.rand(4, 12) });
        smoke = smoke.filter((s) => s.a > 0.01);
        smoke.forEach((s) => { s.y -= 18 * dt; s.x += s.vx * dt; s.r += 6 * dt; s.a -= 0.07 * dt; ctx.fillStyle = `rgba(210,220,245,${s.a})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.3); ctx.fill(); });
      }
    }
    if (scene === 'lake') {
      // shimmering reflections
      const hz = H * 0.66; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 60; i++) { const s = stars[i * 3], a = 0.2 * (0.5 + 0.5 * Math.sin(t * 1.3 + i)); ctx.fillStyle = `rgba(200,220,255,${a})`; ctx.fillRect(s.x * W, hz + (1 - s.y) * (H - hz) * 0.9, 1.5 + (i % 3), 1); }
      ctx.restore();
    }
    // snow
    const n = Math.floor(flakes.length * Math.min(1, cfg.snow)), wind = cfg.wind + Math.sin(t * 0.2) * 14;
    ctx.fillStyle = '#fff';
    for (let i = 0; i < n; i++) {
      const f = flakes[i];
      f.y += f.vy * dt * cfg.speed; f.x += (Math.sin(t * 0.8 + f.ph) * f.sw * 0.4 + wind * (0.3 + f.z)) * dt;
      if (f.y > H + 6) { Object.assign(f, newFlake(false)); f.x = Math.random() * W; }
      if (f.x > W + 10) f.x = -10; if (f.x < -10) f.x = W + 10;
      ctx.globalAlpha = 0.35 + f.z * 0.55;
      if (f.r < 1.6) ctx.fillRect(f.x, f.y, f.r * 1.4, f.r * 1.4); else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.3); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    // little hearts drifting up through the snow
    const hn = Math.floor(hearts.length * Math.min(1, cfg.hearts / 1)), hcols = ['255,120,160', '255,170,200', '255,200,150'];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < hn; i++) {
      const h = hearts[i]; h.y -= h.vy * dt;
      if (h.y < -0.08) Object.assign(h, newHeart(false));
      const hx = h.x * W + Math.sin(t * 0.5 + h.ph) * h.sw, hy = h.y * H, col = hcols[i % 3], fa = h.a * Math.min(1, h.y * 5, (1.1 - h.y) * 6);
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, h.s * 2.6); g.addColorStop(0, `rgba(${col},${fa * 0.45})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.fillRect(hx - h.s * 2.6, hy - h.s * 2.6, h.s * 5.2, h.s * 5.2);
      ctx.fillStyle = `rgba(${col},${Math.max(0, fa)})`; K.heartPath(ctx, hx, hy, h.s); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = grads.vig; ctx.fillRect(0, 0, W, H);
    if (cfg.dark > 0) { ctx.fillStyle = `rgba(1,3,12,${cfg.dark})`; ctx.fillRect(0, 0, W, H); }
  }

  window.addEventListener('resize', resize);
  seed(); resize();
  K.loop((tt, dt) => { t = tt; bg.t = tt; drawFrame(dt); });
})();
