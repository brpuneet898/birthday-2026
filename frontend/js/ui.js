/* Subtitles, chapter titles, fades, hints. */
(function () {
  const K = window.K, $ = K.$;
  const ui = (K.ui = {});
  let capToken = 0, titleTimer = 0, hintTimer = 0;

  ui.caption = (text) => {
    const box = $('captions'), span = $('caption-text'), tok = ++capToken;
    if (!text) { box.classList.remove('on'); return; }
    if (box.classList.contains('on')) {
      box.classList.remove('on');
      setTimeout(() => { if (tok === capToken) { span.textContent = text; box.classList.add('on'); } }, 450);
    } else { span.textContent = text; box.classList.add('on'); }
  };

  ui.title = (main, sub, ms) => {
    const t = $('chapter-title');
    t.querySelector('.ct-main').textContent = main || '';
    t.querySelector('.ct-sub').textContent = sub || '';
    t.classList.add('on');
    clearTimeout(titleTimer);
    titleTimer = setTimeout(() => t.classList.remove('on'), ms || 5200);
  };

  ui.fade = (on, ms) => {
    const f = $('fade'); f.style.transitionDuration = (ms || 900) + 'ms';
    f.classList.toggle('on', !!on);
    return K.sleep((ms || 900) + 60);
  };

  ui.hint = (text, ms) => {
    const h = $('hint-pill'); clearTimeout(hintTimer);
    if (!text) { h.classList.remove('on'); return; }
    h.textContent = text; h.classList.add('on');
    if (ms) hintTimer = setTimeout(() => h.classList.remove('on'), ms);
  };

  /** play timed captions [{at,text}], resolve after `duration` seconds (default: last caption + 6s) */
  ui.timeline = (list, duration) => {
    const end = duration != null ? duration : (list.length ? list[list.length - 1].at + 6.5 : 0);
    let i = 0;
    return new Promise((res) => {
      const L = K.loop((t) => {
        while (i < list.length && t >= list[i].at) ui.caption(list[i++].text);
        if (t >= end) { L.stop(); ui.caption(''); res(); }
      });
    });
  };

  /** a glowing call-to-action button; resolves when clicked */
  ui.button = (parent, text, cls) => {
    const b = K.el('button', 'btn btn-glow ' + (cls || ''), text, parent);
    return b;
  };
  ui.click = (b) => new Promise((r) => b.addEventListener('click', () => { K.audio.chime(3); r(); }, { once: true }));

  /** small floating burst of hearts/sparkles at x,y (DOM) */
  ui.burst = (x, y, glyphs, n) => {
    for (let i = 0; i < (n || 8); i++) {
      const s = K.el('span', 'burst', K.pick(glyphs || ['✦', '♥', '❄']), document.body);
      const a = Math.random() * Math.PI * 2, d = K.rand(30, 90);
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d - 20 + 'px');
      s.style.fontSize = K.rand(10, 20) + 'px';
      setTimeout(() => s.remove(), 1300);
    }
  };
})();
