/* Tiny shared helpers. Everything lives on window.K */
(function () {
  const K = (window.K = { chapters: {}, S: null, dev: /dev/.test(location.search) });

  K.$ = (id) => document.getElementById(id);
  K.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  K.rand = (a, b) => a + Math.random() * (b - a);
  K.rint = (a, b) => Math.floor(K.rand(a, b + 1));
  K.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  K.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  K.lerp = (a, b, t) => a + (b - a) * t;
  K.ease = {
    io: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    back: (t) => { const c = 1.70158, d = c + 1; return 1 + d * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  };
  K.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  /** create an element: K.el('div', 'cls', 'html', parent) */
  K.el = (tag, cls, html, parent) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };

  K.once = (el, evt) => new Promise((r) => el.addEventListener(evt, r, { once: true }));

  /** requestAnimationFrame loop. fn(t seconds since start, dt). Returns {stop()}. Pauses when tab hidden. */
  K.loop = (fn) => {
    let alive = true, t = 0, last = performance.now();
    const step = (now) => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!document.hidden) { t += dt; try { fn(t, dt); } catch (e) { console.error(e); } }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return { stop() { alive = false; }, get t() { return t; } };
  };

  /** full-size hi-dpi canvas inside `parent`. returns {c, ctx, w, h, destroy()} */
  K.canvas = (parent, cls) => {
    const c = K.el('canvas', cls || 'full-canvas', null, parent);
    const o = { c, ctx: c.getContext('2d'), w: 0, h: 0, dpr: 1 };
    const fit = () => {
      o.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      o.w = c.clientWidth || innerWidth; o.h = c.clientHeight || innerHeight;
      c.width = Math.round(o.w * o.dpr); c.height = Math.round(o.h * o.dpr);
      o.ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
      if (o.onresize) o.onresize();
    };
    window.addEventListener('resize', fit); fit();
    o.destroy = () => { window.removeEventListener('resize', fit); c.remove(); };
    return o;
  };

  /** pointer position relative to an element, in css px */
  K.pos = (e, el) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  K.fmtTime = (mins) => {
    // mins since 00:00 -> "9:41 PM"
    const m = Math.floor(mins) % 1440, h = Math.floor(m / 60), mm = m % 60;
    const ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + String(mm).padStart(2, '0') + ' ' + ap;
  };

  /** the stage is where each chapter mounts its DOM */
  K.stage = {
    el: null,
    clear() { this.el.innerHTML = ''; this.el.className = ''; },
  };
})();
