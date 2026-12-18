/* The director: loads the story, plays the chapters one after another, keeps the little clock moving.
   Dev tip: after pressing Begin the show starts at the beginning. Add a hash to start elsewhere, e.g.
   http://127.0.0.1:8000/#meet   (window, night, snow, childhood, meet, memories, stars, pairs,
                                  lantern, letter, gifts, midnight, cake, finale) */
(function () {
  const K = window.K, $ = K.$;
  K.stage.el = $('stage');
  const ORDER = ['window', 'night', 'snow', 'childhood', 'meet', 'memories', 'stars', 'pairs', 'lantern', 'letter', 'gifts', 'midnight', 'cake', 'finale'];

  /* ---------- the little story clock (9 PM -> midnight) ---------- */
  K.clock = {
    lock: false,
    set(mins, date) { $('clock-time').textContent = K.fmtTime(mins); $('clock-date').textContent = date; },
  };
  let cur = null, doneEst = 0, story = null;
  const preMidnight = ORDER.slice(0, ORDER.indexOf('midnight'));
  const totalPre = () => preMidnight.reduce((s, n) => s + K.chapters[n].est, 0);
  const totalAll = () => ORDER.reduce((s, n) => s + K.chapters[n].est, 0);

  setInterval(() => {
    if (!cur) return;
    const el = (performance.now() - cur.start) / 1000, within = Math.min(1, el / cur.est) * cur.est;
    $('progress-bar').style.width = Math.min(100, ((doneEst + within) / totalAll()) * 100) + '%';
    if (K.clock.lock) return;
    const p = Math.min(1, (doneEst + within) / totalPre());
    K.clock.set(21 * 60 + p * 179, '18 Dec');
  }, 500);

  /* ---------- one chapter ---------- */
  async function play(name) {
    const ch = K.chapters[name], S = story.chapters[name];
    if (!ch || !S) return;
    await K.ui.fade(true);
    K.stage.clear(); K.ui.caption(''); K.ui.hint('');
    K.bg.set(ch.bg); K.audio.setMood(ch.mood);
    cur = { name, start: performance.now(), est: ch.est };
    const p = Promise.resolve().then(() => ch.run(S, K.stage.el)).catch((e) => console.error('[chapter ' + name + ']', e));
    await K.sleep(150);
    await K.ui.fade(false);
    if (S.title && name !== 'finale') K.ui.title(S.title, S.sub, 5200);
    await p;
    K.ui.caption(''); K.ui.hint('');
    doneEst += ch.est;
  }

  /* ---------- the show ---------- */
  async function run() {
    try { story = await (await fetch('/api/story')).json(); K.S = story; }
    catch (e) { $('welcome-sub').textContent = 'Please open this page through the server (see README).'; return; }
    $('welcome-title').textContent = story.title; $('welcome-sub').textContent = story.subtitle;
    $('welcome-eyebrow').textContent = story.welcome.eyebrow; $('welcome-tiny').textContent = story.welcome.tiny; $('enter-btn').textContent = story.welcome.button;
    K.bg.set('night'); K.audio.setMood('tender');
    $('welcome-duo').innerHTML = K.duo({ h: 'clamp(110px, 21vh, 210px)' });

    await new Promise((r) => { $('enter-btn').onclick = r; });
    K.audio.start();
    $('welcome').classList.add('out');
    await K.sleep(1100); $('welcome').classList.add('hidden');

    const wanted = (location.hash || '').replace('#', '');
    const from = Math.max(0, ORDER.indexOf(wanted));
    for (let i = 0; i < from; i++) doneEst += K.chapters[ORDER[i]].est;
    if (from >= ORDER.indexOf('cake')) { K.clock.lock = true; K.clock.set(0, '19 Dec'); }

    for (let i = from; i < ORDER.length; i++) await play(ORDER[i]);

    await K.ui.fade(true);
    K.stage.clear(); K.bg.set('night'); K.bg.cfg.aurora = 1; K.audio.setMood('finale');
    const F = story.chapters.finale;
    $('end-date').textContent = F.endDate; $('end-title').textContent = F.endTitle; $('end-sub').textContent = F.endSub; $('end-note').textContent = F.endNote; $('replay-btn').textContent = F.replay;
    $('end-card').classList.remove('hidden');
    $('progress-bar').style.width = '100%';
    await K.ui.fade(false);
    $('replay-btn').onclick = () => { location.hash = ''; location.reload(); };
  }

  /* ---------- hud ---------- */
  $('mute-btn').onclick = () => { K.audio.setMuted(!K.audio.muted); $('mute-btn').textContent = K.audio.muted ? '🔇' : '🔊'; };
  $('fs-btn').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };

  // wait for the web fonts so canvas text (numbers on the cake, lantern wishes) uses them
  const fonts = document.fonts && document.fonts.load
    ? Promise.race([Promise.all([document.fonts.load("700 40px Quicksand"), document.fonts.load("600 20px Caveat")]).catch(() => {}), K.sleep(2500)])
    : Promise.resolve();
  fonts.then(run);
})();
