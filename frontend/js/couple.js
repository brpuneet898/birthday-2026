/* The two of them, drawn as little SVG people: Puneet (glasses, white shirt) and Kamnaa (long hair, earrings, maroon kurta).
   K.person('boy' | 'girl', side)  -> svg markup.  side = which side their partner stands on: 'R' (boy) or 'L' (girl).
   K.duo(opts)                     -> two of them standing together, hand in hand, with a little heart above.
   CSS classes on a .person: .walking (legs swing), .hug (arms open towards the other), .lean (tilts in for a kiss). */
(function () {
  const K = window.K;
  const SKIN = '#c98b62', SKIN_D = '#b57750';

  K.heartPath = (c, x, y, s) => {
    c.beginPath(); c.moveTo(x, y + s * 0.38);
    c.bezierCurveTo(x - s * 1.15, y - s * 0.3, x - s * 0.6, y - s * 1.05, x, y - s * 0.45);
    c.bezierCurveTo(x + s * 0.6, y - s * 1.05, x + s * 1.15, y - s * 0.3, x, y + s * 0.38);
    c.closePath();
  };
  K.heartSVG = (size, color) => `<svg viewBox="0 0 32 30" width="${size}" height="${size * 0.94}" aria-hidden="true"><path d="M16 28 C4 19 1 12 1 8.5 C1 4 4.5 1.5 8.5 1.5 C11.8 1.5 14.6 3.4 16 6.4 C17.4 3.4 20.2 1.5 23.5 1.5 C27.5 1.5 31 4 31 8.5 C31 12 28 19 16 28Z" fill="${color || '#ff6f93'}"/></svg>`;

  function face(boy) {
    const eyes = `<ellipse cx="42.5" cy="43" rx="2.1" ry="2.6" fill="#2a1a1a"/><ellipse cx="57.5" cy="43" rx="2.1" ry="2.6" fill="#2a1a1a"/>
      <circle cx="43.2" cy="42.2" r=".7" fill="#fff"/><circle cx="58.2" cy="42.2" r=".7" fill="#fff"/>`;
    const smile = `<path d="M43.5 50.5 Q50 56.5 56.5 50.5" fill="none" stroke="#7a2a2a" stroke-width="1.8" stroke-linecap="round"/>`;
    const cheeks = `<circle cx="36.5" cy="49" r="3.4" fill="#ff7b8f" opacity=".38"/><circle cx="63.5" cy="49" r="3.4" fill="#ff7b8f" opacity=".38"/>`;
    const glasses = boy
      ? `<g fill="rgba(255,255,255,.12)" stroke="#e8c878" stroke-width="1.5"><circle cx="42.5" cy="43" r="6.6"/><circle cx="57.5" cy="43" r="6.6"/></g><path d="M49 42 Q50 40.6 51 42" fill="none" stroke="#e8c878" stroke-width="1.4"/><path d="M36 42 L31 40.5 M64 42 L69 40.5" stroke="#e8c878" stroke-width="1.3"/>`
      : '';
    return eyes + glasses + smile + cheeks;
  }

  K.person = (kind, side) => {
    const boy = kind === 'boy', S = side || (boy ? 'R' : 'L');
    const outX = S === 'R' ? 34 : 66, inX = S === 'R' ? 66 : 34;         // shoulder x: outer / inner (towards partner)
    const sleeve = boy ? '#f7f4ee' : '#a82f58', hand = SKIN;
    const arm = (cls, sx, dx) => `<g class="arm ${cls}" style="transform-origin:${sx}px 72px"><path d="M${sx} 72 L${sx + dx} 114" stroke="${sleeve}" stroke-width="8.5" stroke-linecap="round"/><circle cx="${sx + dx}" cy="116" r="5" fill="${hand}"/></g>`;
    const outerArm = arm('out', outX, S === 'R' ? -5 : 5), innerArm = arm('in', inX, S === 'R' ? 11 : -11);
    const hairBack = boy ? '' : `<path d="M27 42 Q26 16 50 16.5 Q74 16 73 42 L78 104 Q64 114 50 108 Q36 114 22 104 Z" fill="#1d1420"/>`;
    const hairFront = boy
      ? `<path d="M29 40 Q26 17 50 17.5 Q74 17 71 40 Q67 29.5 55 28.5 Q42 27 36.5 31.5 Q31 34 29 40Z" fill="#1f1618"/><path d="M33 31 Q45 22 62 26" fill="none" stroke="#3a2a2c" stroke-width="1.6" opacity=".6"/>`
      : `<path d="M29 42 Q26 18 50 18.5 Q74 18 71 42 Q64 30 50 29.5 Q36 30 29 42Z" fill="#1d1420"/><path d="M50 18.6 L50 29" stroke="#3b2a3b" stroke-width="1.2"/><path d="M45.5 33 Q50 36 54.5 33" stroke="none" fill="none"/>`;
    const earrings = boy ? '' : `<g class="ear"><circle cx="29.8" cy="51" r="1.9" fill="#ffd58a"/><path d="M29.8 53 L29.8 59" stroke="#ffd58a" stroke-width="1"/><path d="M29.8 58 l-2.2 3.6 h4.4 z" fill="#ffd58a"/><circle cx="70.2" cy="51" r="1.9" fill="#ffd58a"/><path d="M70.2 53 L70.2 59" stroke="#ffd58a" stroke-width="1"/><path d="M70.2 58 l-2.2 3.6 h4.4 z" fill="#ffd58a"/></g>`;
    const bindi = boy ? '' : '<circle cx="50" cy="35" r="1.5" fill="#d1264a"/>';
    const body = boy
      ? `<rect x="33" y="64" width="34" height="56" rx="9" fill="#f7f4ee"/><path d="M50 64 L50 120" stroke="#dcd6c8" stroke-width="1.2"/><path d="M43 64 L50 74 L57 64Z" fill="#fff" stroke="#dcd6c8" stroke-width="1"/>
         <g class="legs"><g class="leg-l"><rect x="37" y="118" width="11" height="52" rx="5" fill="#2a2c44"/><ellipse cx="42" cy="172" rx="8" ry="3.6" fill="#17151f"/></g><g class="leg-r"><rect x="52" y="118" width="11" height="52" rx="5" fill="#2a2c44"/><ellipse cx="58" cy="172" rx="8" ry="3.6" fill="#17151f"/></g></g>`
      : `<g class="legs"><g class="leg-l"><rect x="39" y="124" width="8" height="46" rx="4" fill="${SKIN_D}"/><ellipse cx="42.5" cy="172" rx="7.4" ry="3.5" fill="#5a1730"/></g><g class="leg-r"><rect x="53" y="124" width="8" height="46" rx="4" fill="${SKIN_D}"/><ellipse cx="57.5" cy="172" rx="7.4" ry="3.5" fill="#5a1730"/></g></g>
         <path d="M35 64 L65 64 L72 90 L78 134 Q50 142 22 134 L28 90 Z" fill="#a82f58"/><path d="M35 64 L65 64 L67 76 Q50 84 33 76Z" fill="#c23d6c"/><path d="M26 126 Q50 134 74 126" fill="none" stroke="#ffd58a" stroke-width="1.8" stroke-dasharray="1.6 3"/><circle cx="50" cy="96" r="1.6" fill="#ffd58a"/><circle cx="50" cy="106" r="1.6" fill="#ffd58a"/>`;
    return `<svg class="person ${kind}" viewBox="0 0 100 180" aria-hidden="true">
      <ellipse cx="50" cy="175" rx="30" ry="4.5" fill="rgba(0,0,0,.28)"/>
      <g class="figure">
        ${hairBack}${outerArm}${body}${innerArm}
        <rect x="45" y="56" width="10" height="12" rx="4" fill="${SKIN_D}"/>
        <g class="head"><circle cx="50" cy="42" r="21" fill="${SKIN}"/><ellipse cx="29.5" cy="45" rx="3.4" ry="5" fill="${SKIN}"/><ellipse cx="70.5" cy="45" rx="3.4" ry="5" fill="${SKIN}"/>${hairFront}${bindi}${face(boy)}${earrings}</g>
      </g></svg>`;
  };

  /** the two of them, standing together hand in hand. opts: {h: css height (default '26vh'), heart: true} */
  K.duo = (opts) => {
    const o = Object.assign({ h: '26vh', heart: true }, opts);
    return `<div class="duo" style="--ph:${o.h}">${o.heart ? `<div class="duo-heart">${K.heartSVG(34)}</div>` : ''}<div class="duo-row">${K.person('boy', 'R')}${K.person('girl', 'L')}</div></div>`;
  };
})();
