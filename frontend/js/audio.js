/* Calm generative winter music + sound effects, all made with the Web Audio API (no files needed). */
(function () {
  const K = window.K;
  const mtof = (n) => 440 * Math.pow(2, (n - 69) / 12);

  // pads are [midi notes]; pool = pentatonic notes the "celesta" wanders over
  const D_POOL = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83];
  const MOODS = {
    night:  { dur: 9,  beat: 0.95, density: 0.42, pad: 1.0, wind: 0.030, pool: D_POOL,
              chords: [[50, 57, 61, 66], [47, 54, 57, 62], [43, 50, 54, 59], [45, 52, 59, 64]] },
    warm:   { dur: 9,  beat: 0.9,  density: 0.40, pad: 1.0, wind: 0.012,
              pool: [60, 62, 64, 67, 69, 72, 74, 76, 79, 81],
              chords: [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 57, 64], [43, 50, 55, 62]] },
    tender: { dur: 10, beat: 1.1,  density: 0.34, pad: 1.0, wind: 0.010,
              pool: [57, 60, 62, 64, 67, 69, 72, 74, 76, 79],
              chords: [[45, 52, 55, 59], [41, 48, 52, 57], [48, 55, 60, 64], [43, 50, 55, 62]] },
    wonder: { dur: 8,  beat: 0.7,  density: 0.55, pad: 0.9, wind: 0.018, pool: D_POOL,
              chords: [[50, 57, 62, 66], [43, 50, 59, 66], [47, 54, 62, 69], [45, 52, 61, 69]] },
    finale: { dur: 8,  beat: 0.8,  density: 0.5,  pad: 1.1, wind: 0.012, pool: D_POOL,
              chords: [[50, 57, 61, 66], [49, 57, 64, 69], [47, 54, 57, 62], [43, 50, 54, 59]] },
    hush:   { dur: 30, beat: 1,    density: 0,    pad: 0.7, wind: 0.006, pool: D_POOL,
              chords: [[41, 48, 53, 57, 60]] },
  };

  const A = (K.audio = { ctx: null, muted: false, started: false, mood: 'night' });
  let master, dry, wet, padBus, bellBus, windGain, noiseBuf;
  let chordIdx = 0, nextChord = 0, nextNote = 0, last = 5, timer = null;

  function makeImpulse(ctx, secs, decay) {
    const n = Math.floor(ctx.sampleRate * secs), buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let lp = 0;
      for (let i = 0; i < n; i++) {
        lp += ((Math.random() * 2 - 1) - lp) * 0.55;            // soften the noise a bit
        d[i] = lp * Math.pow(1 - i / n, decay);
      }
    }
    return buf;
  }

  A.start = function () {
    if (A.started) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = (A.ctx = new Ctx()); A.started = true;
    master = ctx.createGain(); master.gain.value = A.muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ctx.destination);
    dry = ctx.createGain(); dry.gain.value = 0.8; dry.connect(master);
    const conv = ctx.createConvolver(); conv.buffer = makeImpulse(ctx, 4.2, 2.4);
    wet = ctx.createGain(); wet.gain.value = 0.85; wet.connect(conv); conv.connect(master);
    // pad bus: lowpass so the pad stays soft and warm
    padBus = ctx.createGain(); padBus.gain.value = 1;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1000; lp.Q.value = 0.3;
    padBus.connect(lp); lp.connect(dry); lp.connect(wet);
    bellBus = ctx.createGain(); bellBus.gain.value = 1; bellBus.connect(dry); bellBus.connect(wet);
    // wind
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const ws = ctx.createBufferSource(); ws.buffer = noiseBuf; ws.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.5;
    windGain = ctx.createGain(); windGain.gain.value = 0.02;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 180;
    lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
    ws.connect(bp); bp.connect(windGain); windGain.connect(master); ws.start();

    nextChord = nextNote = ctx.currentTime + 0.3;
    timer = setInterval(tick, 180);
    A.setMood(A.mood);
  };

  A.setMuted = function (m) {
    A.muted = m;
    if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, A.ctx.currentTime, 0.15);
  };

  A.setMood = function (name) {
    if (!MOODS[name]) return;
    if (name !== A.mood) { chordIdx = 0; if (A.ctx) nextChord = Math.max(A.ctx.currentTime + 0.2, nextChord - 1); }
    A.mood = name;
    if (windGain) windGain.gain.setTargetAtTime(MOODS[name].wind, A.ctx.currentTime, 2);
  };

  /* ---------- voices ---------- */
  function padNote(freq, t, dur, gain) {
    const ctx = A.ctx, g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 2.6);
    g.gain.setValueAtTime(gain, t + Math.max(2.7, dur - 2.5));
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 3.2);
    g.connect(padBus);
    [['sine', 0], ['triangle', 5]].forEach(([type, det], i) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = det;
      const og = ctx.createGain(); og.gain.value = i ? 0.35 : 0.8;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 3.4);
    });
  }

  function pluck(freq, t, vel, bus) {
    const ctx = A.ctx, g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    g.connect(bus || bellBus);
    [[1, 1], [2, 0.22], [3.01, 0.07]].forEach(([m, a], i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq * m;
      const og = ctx.createGain(); og.gain.value = a;
      if (i) { og.gain.setValueAtTime(a, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 1.1 / i); }
      o.connect(og); og.connect(g); o.start(t); o.stop(t + 3.3);
    });
  }

  function musicBox(freq, t, vel) {
    const ctx = A.ctx, g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    g.connect(bellBus);
    [[1, 1, 1.8], [4, 0.28, 0.5], [6.1, 0.08, 0.25]].forEach(([m, a, d]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq * m;
      const og = ctx.createGain(); og.gain.setValueAtTime(a, t); og.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(og); og.connect(g); o.start(t); o.stop(t + 1.9);
    });
  }

  function noiseBurst(t, dur, type, freq, vol, q) {
    const ctx = A.ctx, s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dry); g.connect(wet);
    s.start(t, Math.random() * 2); s.stop(t + dur + 0.05);
    return f;
  }

  /* ---------- scheduler ---------- */
  function tick() {
    const ctx = A.ctx, m = MOODS[A.mood];
    if (!ctx || ctx.state !== 'running') { nextChord = nextNote = Math.max(nextChord, ctx.currentTime + 0.2); return; }
    while (nextChord < ctx.currentTime + 0.6) {
      const ch = m.chords[chordIdx % m.chords.length]; chordIdx++;
      ch.forEach((n, i) => padNote(mtof(n), nextChord + i * 0.18, m.dur, (0.05 / Math.sqrt(ch.length / 4)) * m.pad));
      nextChord += m.dur;
    }
    while (nextNote < ctx.currentTime + 0.6) {
      if (m.density > 0 && Math.random() < m.density) {
        last = K.clamp(last + K.pick([-2, -1, -1, 1, 1, 2]), 0, m.pool.length - 1);
        pluck(mtof(m.pool[last]), nextNote, 0.075 + Math.random() * 0.04);
        if (Math.random() < 0.18) pluck(mtof(m.pool[Math.max(0, last - 2)]), nextNote + m.beat * 0.5, 0.05);
      }
      nextNote += m.beat;
    }
  }

  /* ---------- sound effects ---------- */
  const ready = () => A.started && A.ctx.state === 'running' && !A.muted;
  const POOL_HI = [74, 76, 78, 81, 83, 86, 88, 90, 93];
  A.chime = (i) => { if (!ready()) return; const n = POOL_HI[(i || 0) % POOL_HI.length] - (Math.floor((i || 0) / POOL_HI.length) ? 12 : 0); pluck(mtof(n), A.ctx.currentTime, 0.11); };
  A.pop = () => {
    if (!ready()) return; const ctx = A.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(720, t); o.frequency.exponentialRampToValueAtTime(260, t + 0.12);
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g); g.connect(dry); o.start(t); o.stop(t + 0.2);
  };
  A.flip = () => { if (ready()) noiseBurst(A.ctx.currentTime, 0.08, 'bandpass', 2200, 0.06, 1.2); };
  A.nope = () => { if (!ready()) return; pluck(mtof(55), A.ctx.currentTime, 0.1); };
  A.match = () => { if (!ready()) return; const t = A.ctx.currentTime; pluck(mtof(81), t, 0.1); pluck(mtof(86), t + 0.12, 0.1); pluck(mtof(90), t + 0.24, 0.08); };
  A.sparkle = () => { if (!ready()) return; const t = A.ctx.currentTime; for (let i = 0; i < 6; i++) pluck(mtof(POOL_HI[(i * 2 + K.rint(0, 1)) % POOL_HI.length] + 12), t + i * 0.07, 0.05); };
  A.tick = () => { if (ready()) noiseBurst(A.ctx.currentTime, 0.03, 'highpass', 3500, 0.07); };
  A.whoosh = () => { if (!ready()) return; const t = A.ctx.currentTime, f = noiseBurst(t, 0.9, 'bandpass', 300, 0.08, 0.8); f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2200, t + 0.8); };
  A.boom = () => {
    if (!ready()) return; const ctx = A.ctx, t = ctx.currentTime;
    noiseBurst(t, 0.7, 'lowpass', 500, 0.2);
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.5);
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(g); g.connect(dry); o.start(t); o.stop(t + 0.7);
    for (let i = 0; i < 7; i++) noiseBurst(t + 0.15 + Math.random() * 0.8, 0.04, 'highpass', 4000, 0.05);
  };
  A.bell = () => {
    if (!ready()) return; const ctx = A.ctx, t = ctx.currentTime, g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 5);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; g.connect(lp); lp.connect(dry); lp.connect(wet);
    [[1, 1], [2, 0.5], [2.76, 0.35], [5.4, 0.12]].forEach(([m, a]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 196 * m; const og = ctx.createGain(); og.gain.value = a;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + 5.2);
    });
  };
  let blowSrc = null;
  A.blowStart = () => {
    if (!ready() || blowSrc) return; const ctx = A.ctx, s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.7;
    const g = ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.07, ctx.currentTime, 0.3);
    s.connect(f); f.connect(g); g.connect(master); s.start(); blowSrc = { s, g };
  };
  A.blowStop = () => {
    if (!blowSrc) return; const { s, g } = blowSrc; blowSrc = null;
    g.gain.setTargetAtTime(0, A.ctx.currentTime, 0.1); s.stop(A.ctx.currentTime + 0.5);
  };

  /** Happy Birthday on a music box (key of F, matches the 'hush' pad). returns length in seconds */
  A.happyBirthday = () => {
    const B = 0.6;
    const song = [
      [60, .75], [60, .25], [62, 1], [60, 1], [65, 1], [64, 2],
      [60, .75], [60, .25], [62, 1], [60, 1], [67, 1], [65, 2],
      [60, .75], [60, .25], [72, 1], [69, 1], [65, 1], [64, 1], [62, 2],
      [70, .75], [70, .25], [69, 1], [65, 1], [67, 1], [65, 2.5],
    ];
    if (!ready()) return song.reduce((s, n) => s + n[1], 0) * B;
    let t = A.ctx.currentTime + 0.3;
    song.forEach(([n, d]) => { musicBox(mtof(n), t, 0.16); t += d * B; });
    return song.reduce((s, n) => s + n[1], 0) * B;
  };
})();
