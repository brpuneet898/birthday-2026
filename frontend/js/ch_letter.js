/* Chapter 9 - a handwritten letter, typed out by candlelight. */
(function () {
  const K = window.K;

  K.chapters.letter = {
    est: 100, mood: 'tender', bg: 'warm',
    async run(S, stage) {
      stage.classList.add('ch-letter');
      const wrap = K.el('div', 'letter-wrap', `<div class="candle"><div class="flame"></div><div class="wax"></div></div><div class="paper"><div class="ink"></div></div>`, stage);
      const ink = wrap.querySelector('.ink'), paper = wrap.querySelector('.paper');
      K.ui.timeline(S.intro, 5);
      await K.sleep(1800);
      for (let pi = 0; pi < S.paragraphs.length; pi++) {
        const para = K.el('p', pi === 0 || pi === S.paragraphs.length - 1 ? 'first' : '', '', ink);
        const text = S.paragraphs[pi];
        for (const ch of text) {
          if (ch === '\n') para.appendChild(document.createElement('br'));
          else para.appendChild(document.createTextNode(ch));
          paper.scrollTop = paper.scrollHeight;
          await K.sleep(ch === ',' ? 170 : ch === '.' ? 260 : 38);
        }
        await K.sleep(pi === 0 ? 1200 : 900);
      }
      await K.sleep(1500);
      const b = K.ui.button(stage, S.continue, 'cta-bottom'); await K.ui.click(b); b.remove();
      wrap.classList.add('fold');
      await K.sleep(1600);
    },
  };
})();
