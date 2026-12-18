/* Chapter 6 - connect the stars in order: a heart, K, P and infinity. */
(function () {
  const K = window.K;

  function heart() {
    const pts = [];
    for (let i = 0; i < 13; i++) {
      const t = Math.PI + (i / 12) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([(x + 17) / 34, (y + 14) / 31]);
    }
    return [pts];
  }
  const SHAPES = {
    heart: heart,
    K: () => [[[0.3, 0.1], [0.3, 0.5], [0.3, 0.9]], [[0.72, 0.1], [0.37, 0.5], [0.74, 0.9]]],
    P: () => [[[0.3, 0.1], [0.3, 0.5], [0.3, 0.9]], [[0.3, 0.1], [0.58, 0.12], [0.72, 0.27], [0.6, 0.43], [0.3, 0.46]]],
    inf: () => {
      const pts = [];
      for (let i = 0; i < 13; i++) {
        const t = (i / 12) * Math.PI * 2, d = 1 + Math.pow(Math.sin(t), 2);
        pts.push([0.5 + (Math.cos(t) / d) * 0.48, 0.5 + ((Math.sin(t) * Math.cos(t)) / d) * 0.62]);
      }
      return [pts];
    },
  };
  const CLOSED = { heart: 1, inf: 1 };   // first star is repeated at the end

  K.chapters.stars = {
    est: 135, mood: 'wonder', bg: 'sky',
    async run(S, stage) {
      const cv = K.canvas(stage, 'full-canvas game-canvas');
      const note = K.el('div', 'star-note', '', stage);
      const P = new K.Particles();
      let puz = null, shake = 0, shoot = null, active = false;

      const layout = () => { const s = Math.min(cv.w * 0.78, cv.h * 0.66); return { s, ox: (cv.w - s) / 2, oy: Math.max(30, (cv.h - s) / 2 - cv.h * 0.04) }; };

      function load(name) {
        const strokes = SHAPES[name]();
        const order = []; strokes.forEach((st, si) => st.forEach((p, pi) => order.push({ p, si, pi, got: false })));
        puz = { name, strokes, order, next: 0, segs: [], done: false, fade: 1, born: performance.now() };
      }
      const toPx = (p) => { const L = layout(); return { x: L.ox + p[0] * L.s, y: L.oy + p[1] * L.s }; };

      const L = K.loop((t, dt) => {
        const c = cv.ctx; c.clearRect(0, 0, cv.w, cv.h);
        if (puz) {
          const a = puz.fade * Math.min(1, (performance.now() - puz.born) / 800);
          c.save(); c.globalAlpha = a;
          // dashed hint to the next star
          const nx = puz.order[puz.next];
          if (nx && nx.pi > 0) {
            const prev = toPx(puz.order[puz.next - 1].p), q = toPx(nx.p);
            c.setLineDash([4, 8]); c.strokeStyle = 'rgba(255,220,150,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(prev.x, prev.y); c.lineTo(q.x, q.y); c.stroke(); c.setLineDash([]);
          }
          // drawn lines
          c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
          const pulse = puz.done ? 0.7 + 0.3 * Math.sin(t * 3) : 1;
          for (const [i, j] of puz.segs) {
            const A = toPx(puz.order[i].p), B = toPx(puz.order[j].p);
            c.strokeStyle = `rgba(255,214,140,${0.25 * pulse})`; c.lineWidth = 9; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
            c.strokeStyle = `rgba(255,240,200,${0.95 * pulse})`; c.lineWidth = 2.2; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
          }
          // stars
          puz.order.forEach((o, i) => {
            const q = toPx(o.p), isNext = i === puz.next && !puz.done, tw = 0.75 + 0.25 * Math.sin(t * 2 + i);
            const R = o.got ? 15 : isNext ? 18 + 3 * Math.sin(t * 5) : 11;
            const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, R * 2.4);
            g.addColorStop(0, o.got ? 'rgba(255,225,150,.9)' : isNext ? 'rgba(255,255,255,.95)' : 'rgba(190,215,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, R * 2.4 * tw, 0, 6.3); c.fill();
            c.fillStyle = '#fff'; c.beginPath(); c.arc(q.x, q.y, o.got ? 4.5 : 3.5, 0, 6.3); c.fill();
          });
          c.globalCompositeOperation = 'source-over';
          // numbers
          c.font = '600 14px Quicksand, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          puz.order.forEach((o, i) => {
            if (o.got) return; const q = toPx(o.p);
            c.fillStyle = i === puz.next ? 'rgba(255,255,255,.95)' : 'rgba(200,220,255,.5)';
            const dup = CLOSED[puz.name] && i === puz.order.length - 1;
            c.fillText(String(i + 1), q.x + (dup ? -19 : 17), q.y + (dup ? 19 : -17));
          });
          c.restore();
        }
        if (shoot) {
          shoot.t += dt; const k = shoot.t / 1.6;
          if (k < 1) { const x = K.lerp(shoot.x0, shoot.x1, k), y = K.lerp(shoot.y0, shoot.y1, k); for (let i = 0; i < 3; i++) P.emit({ x, y, vx: K.rand(-20, 20), vy: K.rand(-20, 20), life: 0.8, size: 2.4, kind: 'dot', color: K.COLORS.white, twinkle: 10 }); } else shoot = null;
        }
        P.update(dt); P.draw(c);
      });

      if (K.dev) K.dbg = { next: () => (puz && !puz.done && active ? toPx(puz.order[puz.next].p) : null) };
      cv.c.addEventListener('pointerdown', (e) => {
        if (!active || !puz || puz.done) return;
        const p = K.pos(e, cv.c);
        let hit = -1, bd = 1e9;
        puz.order.forEach((o, i) => { const q = toPx(o.p), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 38 && d < bd) { hit = i; bd = d; } });
        const nq = toPx(puz.order[puz.next].p); if (Math.hypot(nq.x - p.x, nq.y - p.y) < 38) hit = puz.next;   // the next star wins ties (the heart closes on its first star)
        if (hit < 0) return;
        if (hit !== puz.next) { K.audio.nope(); return; }
        const o = puz.order[hit]; o.got = true;
        if (o.pi > 0) puz.segs.push([hit - 1, hit]);
        puz.next++;
        const q = toPx(o.p); K.audio.chime(hit);
        for (let i = 0; i < 18; i++) { const a = K.rand(0, 6.3), s = K.rand(30, 130); P.emit({ x: q.x, y: q.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: K.rand(0.5, 1.1), size: K.rand(1, 2.6), kind: 'dot', color: K.COLORS.gold, drag: 0.96, twinkle: 12 }); }
        if (puz.next >= puz.order.length) { puz.done = true; }
      });

      K.ui.timeline(S.intro, 15);
      await K.sleep(15500);
      active = true; K.ui.hint(S.hint);
      for (let pi = 0; pi < S.puzzles.length; pi++) {
        const def = S.puzzles[pi];
        load(def.name); note.classList.remove('on');
        while (!puz.done) await K.sleep(200);
        K.ui.hint('');
        K.audio.sparkle();
        note.textContent = def.done; note.classList.add('on');
        for (let i = 0; i < 60; i++) { const q = toPx(K.pick(puz.order).p), a = K.rand(0, 6.3), s = K.rand(30, 120); P.emit({ x: q.x, y: q.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, life: K.rand(1, 2), size: K.rand(1, 2.8), kind: 'dot', color: K.pick([K.COLORS.gold, K.COLORS.pink, K.COLORS.rose]), drag: 0.97, twinkle: 9 }); }
        await K.sleep(6000);
        note.classList.remove('on');
        for (let f = 1; f >= 0; f -= 0.08) { puz.fade = f; await K.sleep(40); }
        active = true; if (pi < S.puzzles.length - 1) K.ui.hint('');
      }
      // shooting star finale
      puz = null; active = false;
      shoot = { x0: cv.w * 0.15, y0: cv.h * 0.1, x1: cv.w * 0.85, y1: cv.h * 0.5, t: 0 }; K.audio.whoosh();
      K.ui.caption(S.end[0].text);
      await K.sleep(8000);
      K.ui.caption('');
      L.stop();
    },
  };
})();
