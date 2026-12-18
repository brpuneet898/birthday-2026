/* Hand-drawn SVG earrings, used in the memory game, the earring box and the gift rain. */
(function () {
  const K = window.K;
  K.EARRINGS = ['jhumka', 'pearl', 'hoop', 'star', 'moon', 'flower', 'snow', 'heart'];

  const star = (cx, cy, R, r, n) => {
    let p = '';
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / n, rad = i % 2 ? r : R;
      p += (cx + Math.cos(a) * rad).toFixed(1) + ',' + (cy + Math.sin(a) * rad).toFixed(1) + ' ';
    }
    return p;
  };
  const hook = '<circle cx="50" cy="9" r="5" fill="url(#gGold)"/>';
  const dot = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;

  const ART = {
    jhumka: () => `
      ${dot(50, 12, 9, 'url(#gGold)')}${dot(50, 12, 3.6, '#d81f45')}
      <path d="M26 56 Q26 30 50 27 Q74 30 74 56 Z" fill="url(#gGold)" stroke="#a8691a" stroke-width="1"/>
      <path d="M21 56 H79 L74 75 Q50 85 26 75 Z" fill="url(#gGold)" stroke="#a8691a" stroke-width="1"/>
      ${dot(40, 44, 2.6, '#d81f45')}${dot(50, 41, 2.6, '#d81f45')}${dot(60, 44, 2.6, '#d81f45')}
      <path d="M30 62 Q50 68 70 62" stroke="#a8691a" stroke-width="1.2" fill="none"/>
      ${[28, 39, 50, 61, 72].map((x, i) => dot(x, 84 + (i % 2 ? 0 : 1.5), 4.2, 'url(#gPearl)')).join('')}
      ${dot(39, 96, 3.6, 'url(#gPearl)')}${dot(50, 98, 3.6, 'url(#gPearl)')}${dot(61, 96, 3.6, 'url(#gPearl)')}`,
    pearl: () => `
      ${dot(50, 10, 6, 'url(#gGold)')}
      <line x1="50" y1="14" x2="50" y2="46" stroke="url(#gGold)" stroke-width="2.4"/>
      ${dot(50, 50, 5.5, 'url(#gGold)')}
      ${dot(50, 78, 25, 'url(#gPearl)')}
      <ellipse cx="41" cy="68" rx="7" ry="4.5" fill="#fff" opacity=".7" transform="rotate(-30 41 68)"/>`,
    hoop: () => `
      ${dot(50, 10, 5, 'url(#gSilver)')}
      <circle cx="50" cy="66" r="38" fill="none" stroke="url(#gSilver)" stroke-width="8"/>
      <circle cx="50" cy="66" r="38" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="40 200" stroke-dashoffset="-20"/>
      ${dot(50, 28, 4, '#8b98b3')}`,
    star: () => `
      ${hook}
      <polygon points="${star(50, 40, 27, 12, 5)}" fill="url(#gRose)" stroke="#c8647c" stroke-width="1.2" stroke-linejoin="round"/>
      <line x1="50" y1="66" x2="50" y2="78" stroke="url(#gRose)" stroke-width="2.4"/>
      <polygon points="${star(50, 96, 15, 6.5, 5)}" fill="url(#gRose)" stroke="#c8647c" stroke-width="1" stroke-linejoin="round"/>`,
    moon: () => `
      ${hook}
      <line x1="50" y1="14" x2="50" y2="34" stroke="url(#gGold)" stroke-width="2.4"/>
      <path d="M50 34 A36 36 0 1 0 84 86 A29 29 0 1 1 50 34 Z" fill="url(#gGold)" stroke="#a8691a" stroke-width="1"/>
      <polygon points="${star(76, 52, 10, 4.3, 5)}" fill="url(#gGold)" stroke="#a8691a" stroke-width=".8"/>`,
    flower: () => `
      ${hook}
      <line x1="50" y1="14" x2="50" y2="32" stroke="url(#gGold)" stroke-width="2.4"/>
      ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="48" rx="10" ry="17" fill="url(#gRose)" stroke="#c8647c" stroke-width="1" transform="rotate(${a} 50 66)"/>`).join('')}
      ${dot(50, 66, 8, 'url(#gGold)')}${dot(50, 66, 3.4, 'url(#gPearl)')}`,
    snow: () => `
      ${hook}
      <line x1="50" y1="14" x2="50" y2="34" stroke="url(#gSilver)" stroke-width="2.2"/>
      <g stroke="url(#gIce)" stroke-width="4.2" stroke-linecap="round" fill="none" transform="translate(50 70)">
        ${[0, 60, 120].map((a) => `<g transform="rotate(${a})"><line x1="0" y1="-34" x2="0" y2="34"/>
          <polyline points="-9,-24 0,-16 9,-24"/><polyline points="-9,24 0,16 9,24"/></g>`).join('')}
      </g>${dot(50, 70, 4.5, '#fff')}`,
    heart: () => `
      ${hook}
      <line x1="50" y1="14" x2="50" y2="36" stroke="url(#gGold)" stroke-width="2.4"/>
      <path d="M50 108 C6 76 14 40 36 43 C45 44 50 51 50 55 C50 51 55 44 64 43 C86 40 94 76 50 108 Z" fill="url(#gRuby)" stroke="url(#gGold)" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="34" cy="58" rx="6" ry="4" fill="#fff" opacity=".45" transform="rotate(-35 34 58)"/>`,
  };

  /** one earring as an <svg> string */
  K.earring = (kind, size) => {
    const w = size || 80;
    return `<svg viewBox="0 0 100 120" width="${w}" height="${Math.round(w * 1.2)}" xmlns="http://www.w3.org/2000/svg">${(ART[kind] || ART.heart)()}</svg>`;
  };
})();
