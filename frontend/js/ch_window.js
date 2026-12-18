/* Chapter 1 - a frosted window. Wipe it clear with your finger to see the snowy night outside. */
(function () {
  const K = window.K;

  function fern(c, x, y, a, len, d) {
    if (len < 7 || d > 3) return;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
    for (let k = 0.3; k <= 1; k += 0.35) {
      const bx = x + Math.cos(a) * len * k, by = y + Math.sin(a) * len * k;
      fern(c, bx, by, a + 0.75, len * 0.4, d + 1); fern(c, bx, by, a - 0.75, len * 0.4, d + 1);
    }
  }

  function paintFrost(fc) {
    const { ctx, w, h } = fc;
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(200,222,250,.95)'); g.addColorStop(0.5, 'rgba(228,240,255,.96)'); g.addColorStop(1, 'rgba(188,212,246,.95)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { ctx.fillStyle = `rgba(255,255,255,${K.rand(0.05, 0.35)})`; ctx.fillRect(K.rand(0, w), K.rand(0, h), K.rand(1, 3), K.rand(1, 3)); }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 28; i++) {
      const side = i % 4; let x, y, a;
      if (side === 0) { x = K.rand(0, w); y = 0; a = Math.PI / 2 + K.rand(-0.5, 0.5); }
      else if (side === 1) { x = K.rand(0, w); y = h; a = -Math.PI / 2 + K.rand(-0.5, 0.5); }
      else if (side === 2) { x = 0; y = K.rand(0, h); a = K.rand(-0.5, 0.5); }
      else { x = w; y = K.rand(0, h); a = Math.PI + K.rand(-0.5, 0.5); }
      fern(ctx, x, y, a, K.rand(60, 150), 0);
    }
  }

  K.chapters.window = {
    est: 50, mood: 'night', bg: 'night',
    async run(S, stage) {
      stage.classList.add('ch-window');
      const fc = K.canvas(stage, 'frost-canvas');
      const frame = K.el('div', 'win-frame', '<i class="mv"></i><i class="mh"></i>', stage);
      paintFrost(fc);

      const captions = K.ui.timeline(S.captions, 24);
      let wiping = false, lastP = null, cleared = false;
      const wipe = (x, y) => {
        const c = fc.ctx; c.globalCompositeOperation = 'destination-out';
        const r = Math.max(46, Math.min(fc.w, fc.h) * 0.055);
        const pts = lastP ? Math.max(1, Math.ceil(Math.hypot(x - lastP.x, y - lastP.y) / (r * 0.3))) : 1;
        for (let i = 1; i <= pts; i++) {
          const px = lastP ? K.lerp(lastP.x, x, i / pts) : x, py = lastP ? K.lerp(lastP.y, y, i / pts) : y;
          const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, 6.3); c.fill();
        }
        lastP = { x, y };
      };
      fc.c.addEventListener('pointerdown', (e) => { wiping = true; lastP = null; const p = K.pos(e, fc.c); wipe(p.x, p.y); fc.c.setPointerCapture(e.pointerId); });
      fc.c.addEventListener('pointermove', (e) => { if (wiping) { const p = K.pos(e, fc.c); wipe(p.x, p.y); } });
      const up = () => { wiping = false; lastP = null; };
      fc.c.addEventListener('pointerup', up); fc.c.addEventListener('pointercancel', up);

      setTimeout(() => K.ui.hint(S.hint), 3500);

      // measure how much is clear
      const probe = document.createElement('canvas'); probe.width = 48; probe.height = 28; const pc = probe.getContext('2d');
      const frac = () => {
        pc.clearRect(0, 0, 48, 28); pc.drawImage(fc.c, 0, 0, 48, 28);
        const d = pc.getImageData(0, 0, 48, 28).data; let n = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] < 90) n++;
        return n / (48 * 28);
      };
      let waited = 0;
      while (!cleared) {
        await K.sleep(400); waited += 0.4;
        if (frac() > 0.32 || waited > 55) cleared = true;
      }
      K.ui.hint('');
      K.audio.sparkle();
      fc.c.style.pointerEvents = 'none';
      fc.c.classList.add('melt');
      await captions;
      K.ui.caption(S.cleared);
      await K.sleep(4200);
      K.ui.caption('');
    },
  };
})();
