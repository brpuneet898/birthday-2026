/* Chapter 7 - the earring box, then a memory game: find the pairs. */
(function () {
  const K = window.K;

  K.chapters.earrings = {
    est: 200, mood: 'warm', bg: 'warm',
    async run(S, stage) {
      stage.classList.add('ch-earrings');
      /* ---- the jewellery box opens, earrings float out ---- */
      const box = K.el('div', 'jbox', `<div class="jb-glow"></div><div class="jb-lid"><i></i></div><div class="jb-base"><span>♥</span></div>`, stage);
      const floaters = K.el('div', 'floaters', '', stage);
      for (let i = 0; i < 22; i++) {
        const f = K.el('div', 'floater', K.earring(K.EARRINGS[i % 8], K.rint(58, 100)), floaters);
        f.style.left = K.rand(44, 52) + '%'; f.style.setProperty('--dur', K.rand(10, 17) + 's'); f.style.setProperty('--del', 3.5 + i * 0.8 + 's');
        f.style.setProperty('--sx', K.rand(-46, 46) + 'vw'); f.style.setProperty('--sy', -K.rand(22, 62) + 'vh'); f.style.setProperty('--rt', K.rand(-40, 40) + 'deg');
      }
      setTimeout(() => { box.classList.add('open'); K.audio.sparkle(); }, 1800);
      await K.ui.timeline(S.intro, 38);

      /* ---- memory game ---- */
      box.classList.add('away'); floaters.classList.add('dim');
      K.ui.hint(S.hint, 8000);
      const wrap = K.el('div', 'mem-wrap', `<div class="mem-stats"><span>Pairs <b id="mem-p">0</b>/8</span><span>Moves <b id="mem-m">0</b></span></div><div class="mem-grid"></div><div class="mem-name"></div>`, stage);
      const grid = wrap.querySelector('.mem-grid'), nameEl = wrap.querySelector('.mem-name');
      const deck = K.shuffle(K.EARRINGS.concat(K.EARRINGS));
      let first = null, lock = false, pairs = 0, moves = 0;
      const finished = new Promise((resolve) => {
        deck.forEach((kind, i) => {
          const card = K.el('button', 'mcard', `<div class="mc-inner"><div class="mc-back"><span>✦</span></div><div class="mc-front">${K.earring(kind, 70)}</div></div>`, grid);
          card.style.animationDelay = i * 0.05 + 's';
          card.addEventListener('click', async () => {
            if (lock || card.classList.contains('flip') || card.classList.contains('ok')) return;
            card.classList.add('flip'); K.audio.flip();
            if (!first) { first = { card, kind }; return; }
            moves++; wrap.querySelector('#mem-m').textContent = moves;
            if (first.kind === kind) {
              const a = first.card; first = null; lock = true;
              await K.sleep(450);
              a.classList.add('ok'); card.classList.add('ok'); K.audio.match(); pairs++;
              wrap.querySelector('#mem-p').textContent = pairs;
              nameEl.textContent = S.names[kind] + ' ♥'; nameEl.classList.remove('on'); void nameEl.offsetWidth; nameEl.classList.add('on');
              const r = card.getBoundingClientRect(); K.ui.burst(r.left + r.width / 2, r.top + r.height / 2, ['✦', '♥', '❄'], 10);
              lock = false;
              if (pairs >= 8) setTimeout(resolve, 900);
            } else {
              const a = first.card; first = null; lock = true;
              await K.sleep(950); a.classList.remove('flip'); card.classList.remove('flip'); K.audio.nope(); lock = false;
            }
          });
        });
      });
      await finished;
      K.ui.hint(''); nameEl.classList.remove('on');
      K.audio.sparkle();
      K.ui.caption(S.done);
      wrap.classList.add('celebrate');
      await K.sleep(6500);
      floaters.classList.remove('dim'); floaters.classList.add('bright');
      await K.ui.timeline(S.after, 17);
    },
  };
})();
