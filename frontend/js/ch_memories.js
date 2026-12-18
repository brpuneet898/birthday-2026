/* Chapter 6 - photos hung on a string of fairy lights. Tap each to look closer, then they become a scrapbook. */
(function () {
  const K = window.K;
  const lineY = (t) => 8 + 28 * t * (1 - t);          // matches the svg quadratic curve (in % of height)

  K.chapters.memories = {
    est: 200, mood: 'warm', bg: 'warm',
    async run(S, stage) {
      stage.classList.add('ch-memories');
      const wall = K.el('div', 'string-wall n' + S.photos.length, '', stage);
      wall.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="string-svg"><path d="M0 8 Q50 22 100 8" fill="none" vector-effect="non-scaling-stroke"/></svg>';
      // fairy lights along the string
      const n = 14;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, b = K.el('i', 'bulb', '', wall);
        b.style.left = t * 100 + '%'; b.style.top = lineY(t) + '%'; b.style.animationDelay = (i * 0.37) % 2 + 's';
        b.style.setProperty('--c', ['#ffd58a', '#ffb3c7', '#bfe6ff', '#ffe9a8'][i % 4]);
      }
      const photos = S.photos, viewed = new Set(), hang = [];
      const count = photos.length;
      photos.forEach((p, i) => {
        const t = (i + 0.5) / count * 0.86 + 0.07, h = K.el('button', 'hang', '', wall);
        h.style.left = t * 100 + '%'; h.style.top = lineY(t) + '%'; h.style.setProperty('--rot', p.rot + 'deg'); h.style.animationDelay = 4.6 + i * 0.9 + 's, ' + (6.4 + i * 0.9) + 's';
        h.innerHTML = `<i class="pin"></i><div class="polaroid"><div class="ph"><img src="${p.src}" alt="" style="object-position:${p.pos || '50% 40%'}"></div><div class="cap">${p.tag}</div></div><span class="seen">✓</span>`;
        h.addEventListener('click', () => open(i, h));
        hang.push(h);
      });
      setTimeout(() => K.audio.whoosh(), 4600);
      const intro = K.ui.timeline(S.intro, 24);
      setTimeout(() => K.ui.hint(S.hint), 9000);

      let done, cont = null;
      const finished = new Promise((r) => (done = r));
      const lb = K.el('div', 'lightbox', '', stage);
      function open(i, h) {
        const p = photos[i];
        lb.innerHTML = `<div class="lb-card"><div class="lb-photo"><img src="${p.src}" alt=""></div><div class="lb-tag">${p.tag}</div><p class="lb-text">${p.text}</p><div class="lb-close">tap anywhere to close</div></div>`;
        lb.classList.add('on'); document.body.classList.add('lb-open'); K.audio.flip(); K.audio.chime(i + 2);
        viewed.add(i); h.classList.add('done');
      }
      lb.addEventListener('click', () => {
        lb.classList.remove('on'); document.body.classList.remove('lb-open');
        if (viewed.size >= count && !cont) {
          K.ui.hint('');
          cont = K.ui.button(stage, S.continue, 'cta-bottom'); K.ui.click(cont).then(done);
        }
      });

      await intro; // captions finish, game continues until all seen
      await finished;
      cont.remove(); K.ui.hint('');

      /* ---- the scrapbook ---- */
      wall.classList.add('out');
      await K.sleep(900); wall.remove();
      K.ui.caption('');
      const sc = S.scrapbook;
      const board = K.el('div', 'scrapbook n' + photos.length, '', stage);
      board.innerHTML = `<h2 class="scrap-title">${sc.title}</h2><div class="scrap-row"></div>
        <span class="deco d1">❄</span><span class="deco d2">♥</span><span class="deco d3">✦</span><span class="deco d4">❄</span><span class="deco d5">✦</span><span class="deco d6">♥</span>`;
      const row = board.querySelector('.scrap-row');
      photos.forEach((p, i) => {
        const el = K.el('div', 'polaroid sp', `<div class="ph"><img src="${p.src}" alt="" style="object-position:${p.pos || '50% 40%'}"></div><div class="cap">${p.tag}</div><i class="tape ${i % 2 ? 'alt' : ''}"></i>`, row);
        el.style.setProperty('--rot', p.rot * 1.6 + 'deg'); el.style.animationDelay = 0.6 + i * 1.2 + 's';
      });
      K.audio.sparkle();
      const P = new K.Particles(), fx = K.canvas(stage, 'full-canvas nopt');
      const L = K.loop((t, dt) => {
        board.style.transform = `scale(${1 + t * 0.0009})`;
        if (Math.random() < dt * 3) P.emit({ x: K.rand(0, fx.w), y: fx.h + 10, vx: K.rand(-10, 10), vy: K.rand(-60, -25), life: K.rand(5, 9), size: K.rand(10, 18), kind: 'glyph', glyph: K.pick(['✦', '♥', '❄']), color: K.pick([K.COLORS.gold, K.COLORS.pink, K.COLORS.ice]), rot: 0, vr: K.rand(-0.5, 0.5), twinkle: 4 });
        fx.ctx.clearRect(0, 0, fx.w, fx.h); P.update(dt); P.draw(fx.ctx);
      });
      await K.ui.timeline(sc.captions, sc.duration);
      L.stop();
    },
  };
})();
