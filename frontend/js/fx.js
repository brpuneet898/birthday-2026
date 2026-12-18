/* Small particle system on a 2d canvas (sparkles, confetti, fireworks, smoke, hearts). */
(function () {
  const K = window.K;

  class Particles {
    constructor() { this.list = []; }
    emit(p) {
      this.list.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, life: 1, max: 1, size: 3, color: '255,255,255', g: 0, drag: 1, kind: 'dot', rot: 0, vr: 0, glyph: '✦', add: true, twinkle: 0 }, p, { max: p.life || 1 }));
    }
    update(dt) {
      const L = this.list;
      for (let i = L.length - 1; i >= 0; i--) {
        const p = L[i]; p.life -= dt;
        if (p.life <= 0) { L.splice(i, 1); continue; }
        p.vx *= Math.pow(p.drag, dt * 60); p.vy *= Math.pow(p.drag, dt * 60); p.vy += p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      }
    }
    draw(ctx) {
      ctx.save();
      for (const p of this.list) {
        let a = Math.min(1, p.life / p.max * 1.6); if (p.twinkle) a *= 0.6 + 0.4 * Math.sin(p.life * p.twinkle);
        ctx.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
        if (p.kind === 'dot') {
          ctx.fillStyle = `rgba(${p.color},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.5 + a * 0.5), 0, 6.3); ctx.fill();
        } else if (p.kind === 'spark') {
          ctx.strokeStyle = `rgba(${p.color},${a})`; ctx.lineWidth = p.size; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045); ctx.lineTo(p.x, p.y); ctx.stroke();
        } else if (p.kind === 'glyph') {
          ctx.fillStyle = `rgba(${p.color},${a})`; ctx.font = `${p.size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillText(p.glyph, 0, 0); ctx.restore();
        } else if (p.kind === 'confetti') {
          ctx.fillStyle = `rgba(${p.color},${a})`; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.abs(Math.sin(p.life * 4 + p.rot)));
          ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size); ctx.restore();
        } else if (p.kind === 'smoke') {
          ctx.fillStyle = `rgba(${p.color},${a * 0.25})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 + (1 - a) * 2), 0, 6.3); ctx.fill();
        }
      }
      ctx.restore();
    }
  }
  K.Particles = Particles;

  K.COLORS = {
    gold: '255,208,120', pink: '255,160,190', ice: '170,215,255', white: '255,255,255', rose: '255,110,150', mint: '150,255,215', lilac: '200,170,255',
  };
})();
