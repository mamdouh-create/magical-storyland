// Original character rigs. Every rig is drawn with feet at (0,0) and shares
// standard part classes so one animation system drives all characters:
// .bob .head .eye .mouth(.m-smile/.m-open/.m-o/.m-sad) .arm-l .arm-r .leg-l .leg-r .tail .wing-l .wing-r .ear-l .ear-r
const INK = '#5a3a5c';
const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

function limb(x1, y1, x2, y2, w, color) {
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="${w + 8}" stroke-linecap="round" fill="none"/>
  <path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
}
function star(cx, cy, r, fill, extra = '') {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1) + ' ';
  }
  return `<path d="${d}Z" fill="${fill}" ${extra}/>`;
}
export { star, limb, INK };

function face({ x = 0, y = 0, gap = 30, r = 12, eye = '#3b2340', cheek = '#ff9fc4', mouthY = 30, mouthX = 0, lash = false, mouth = null, cheekGap }) {
  const e = (cx, side) => `<g transform="translate(${cx} 0)"><g class="eye">
      <ellipse rx="${r}" ry="${r * 1.22}" fill="${eye}"/>
      <circle cx="${-r * 0.32}" cy="${-r * 0.45}" r="${r * 0.4}" fill="#fff"/>
      <circle cx="${r * 0.35}" cy="${r * 0.35}" r="${r * 0.17}" fill="#fff"/>
      ${lash ? `<path d="M${side * r * 0.7} ${-r * 0.9} l${side * 8} -7" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : ''}
    </g></g>`;
  const cg = cheekGap || gap + r * 0.9;
  const m = mouth || `
      <path class="m-smile" d="M-11 -2 Q0 10 11 -2" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path class="m-open" d="M-12 -3 Q0 -1 12 -3 Q10 16 0 16 Q-10 16 -12 -3Z" fill="#c2415f" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path class="m-open" d="M-6 11 Q0 6 6 11 Q0 15 -6 11Z" fill="#ff8fa8"/>
      <ellipse class="m-o" rx="7" ry="9" fill="#c2415f" stroke="${INK}" stroke-width="3.5"/>
      <path class="m-sad" d="M-10 6 Q0 -4 10 6" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  return `<g class="face" transform="translate(${x} ${y})">
    <g class="brows"><path d="M${-gap - 9} ${-r * 1.9} q9 -7 18 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M${gap - 9} ${-r * 1.9} q9 -7 18 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></g>
    <ellipse cx="${-cg}" cy="${r * 1.25}" rx="${r * 0.95}" ry="${r * 0.55}" fill="${cheek}" opacity=".75"/>
    <ellipse cx="${cg}" cy="${r * 1.25}" rx="${r * 0.95}" ry="${r * 0.55}" fill="${cheek}" opacity=".75"/>
    <g class="eyes">${e(-gap, -1)}${e(gap, 1)}</g>
    <g class="eyes-closed"><path d="M${-gap - r} 0 q${r} ${r} ${2 * r} 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M${gap - r} 0 q${r} ${r} ${2 * r} 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>
    <g class="mouth" transform="translate(${mouthX} ${mouthY})">${m}</g>
  </g>`;
}

// ---------------- Lulu the Kitten ----------------
function lulu() {
  return `<g ${O}>
  <g class="tail" style="transform-origin:0% 90%"><path d="M38 -55 C105 -60 125 -140 92 -172 C78 -186 60 -174 70 -160 C92 -135 84 -96 34 -82Z" fill="#ffc6dc"/></g>
  <g class="leg-l" style="transform-origin:50% 0%"><ellipse cx="-26" cy="-14" rx="21" ry="15" fill="#fff"/></g>
  <g class="leg-r" style="transform-origin:50% 0%"><ellipse cx="26" cy="-14" rx="21" ry="15" fill="#fff"/></g>
  <ellipse cx="0" cy="-62" rx="52" ry="52" fill="#fff"/>
  <ellipse cx="0" cy="-52" rx="30" ry="32" fill="#ffe3ee" stroke="none"/>
  <path d="M-40 -102 Q0 -84 40 -102" fill="none" stroke="#b58cf0" stroke-width="11"/>
  <circle cx="0" cy="-89" r="10" fill="#ffd65a"/>
  <g class="arm-l" style="transform-origin:85% 12%"><ellipse cx="-52" cy="-68" rx="15" ry="25" fill="#fff" transform="rotate(22 -52 -68)"/></g>
  <g class="arm-r" style="transform-origin:15% 12%"><ellipse cx="52" cy="-68" rx="15" ry="25" fill="#fff" transform="rotate(-22 52 -68)"/></g>
  <g class="head" style="transform-origin:50% 90%">
    <g class="ear-l" style="transform-origin:70% 100%"><path d="M-84 -200 L-80 -285 L-24 -238Z" fill="#ffd1e3"/><path d="M-72 -215 L-70 -264 L-40 -238Z" fill="#ff9fc4" stroke="none"/></g>
    <g class="ear-r" style="transform-origin:30% 100%"><path d="M84 -200 L80 -285 L24 -238Z" fill="#ffd1e3"/><path d="M72 -215 L70 -264 L40 -238Z" fill="#ff9fc4" stroke="none"/></g>
    <ellipse cx="0" cy="-178" rx="98" ry="78" fill="#ffd1e3"/>
    <ellipse cx="0" cy="-148" rx="56" ry="36" fill="#fff" stroke="none"/>
    ${star(0, -228, 13, '#ffd65a', 'stroke-width="3"')}
    <g transform="translate(64 -246)"><circle cx="-10" cy="0" r="10" fill="#c9a7f5"/><circle cx="10" cy="0" r="10" fill="#c9a7f5"/><circle cx="0" cy="-10" r="10" fill="#c9a7f5"/><circle cx="0" cy="10" r="10" fill="#c9a7f5"/><circle r="7" fill="#ffd65a"/></g>
    <path d="M-60 -150 L-104 -160 M-60 -140 L-102 -136 M60 -150 L104 -160 M60 -140 L102 -136" stroke-width="3"/>
    ${face({ y: -178, gap: 38, r: 14, mouthY: 40, cheekGap: 62 })}
    <path d="M-7 -156 L7 -156 L0 -147Z" fill="#ff7aa8" stroke-width="2.5"/>
  </g></g>`;
}

// ---------------- Princess Bella ----------------
function hairBack(color, style) {
  if (style === 'long') return `<path d="M-74 -284 Q-112 -214 -96 -154 Q-92 -126 -66 -132 Q-58 -146 -46 -138 L46 -138 Q58 -146 66 -132 Q92 -126 96 -154 Q112 -214 74 -284Z" fill="${color}"/>`;
  if (style === 'curly') return `${[-70, -50, 50, 70].map((x, i) => `<circle cx="${x}" cy="${-230 + (i % 2) * 40}" r="30" fill="${color}"/>`).join('')}<circle cx="-62" cy="-180" r="26" fill="${color}"/><circle cx="62" cy="-180" r="26" fill="${color}"/>`;
  if (style === 'ponytail') return `<g class="tail" style="transform-origin:0% 0%"><path d="M50 -300 Q120 -280 100 -200 Q95 -170 110 -150 Q70 -170 70 -230Z" fill="${color}"/></g>`;
  return `<circle cx="0" cy="-338" r="30" fill="${color}"/>`; // bun
}
export const hairLayer = (hair, style) => `<g class="hair-back">${hairBack(hair, style)}</g>`;
function girlHead({ skin = '#ffdcc2', hair = '#6b3f2a', style = 'long', crown = true, extra = '', lash = true, eye = '#3b2340', hairInHead = false }) {
  return `<g class="head" style="transform-origin:50% 88%">
    ${hairInHead ? hairLayer(hair, style) : ''}
    <ellipse cx="0" cy="-262" rx="68" ry="66" fill="${hair}"/>
    <circle cx="0" cy="-258" r="60" fill="${skin}"/>
    <path d="M-66 -262 Q-62 -334 0 -330 Q62 -334 66 -262 Q48 -296 14 -292 Q-6 -310 -30 -290 Q-50 -290 -66 -262Z" fill="${hair}"/>
    ${crown ? `<g class="crown"><path d="M-38 -316 L-30 -352 L-14 -328 L0 -362 L14 -328 L30 -352 L38 -316Z" fill="#ffd65a"/><circle cx="0" cy="-330" r="6" fill="#ff6fa5" stroke-width="2.5"/><circle cx="-24" cy="-326" r="4" fill="#4fd1c5" stroke-width="2"/><circle cx="24" cy="-326" r="4" fill="#4fd1c5" stroke-width="2"/></g>` : ''}
    ${extra}
    ${face({ y: -250, gap: 24, r: 11, mouthY: 28, lash, eye, cheekGap: 38 })}
  </g>`;
}
function bella() {
  const ruffle = 'M-112 -24 ' + Array(8).fill('q14 18 28 0').join(' ') + ' L104 -44 Q0 -26 -104 -44Z';
  return `<g ${O}>
  ${hairLayer('#7a4630', 'long')}
  <g class="leg-l" style="transform-origin:50% 0%"><ellipse cx="-24" cy="-8" rx="20" ry="11" fill="#ff7aa8"/></g>
  <g class="leg-r" style="transform-origin:50% 0%"><ellipse cx="24" cy="-8" rx="20" ry="11" fill="#ff7aa8"/></g>
  <g class="arm-l" style="transform-origin:92% 6%">${limb(-44, -186, -64, -122, 15, '#ffdcc2')}<circle cx="-40" cy="-190" r="20" fill="#f7b6d2"/></g>
  <path d="M-30 -172 Q-44 -120 -110 -26 Q-56 -2 0 -6 Q56 -2 110 -26 Q44 -120 30 -172Z" fill="#c9a7f5"/>
  <path d="${ruffle}" fill="#f7b6d2"/>
  <path d="M-34 -206 Q0 -196 34 -206 L30 -164 Q0 -154 -30 -164Z" fill="#f7b6d2"/>
  <path d="M-32 -170 Q0 -160 32 -170 L32 -158 Q0 -148 -32 -158Z" fill="#ffd65a" stroke-width="3"/>
  ${star(-50, -80, 9, '#fff', 'stroke="none" opacity=".85"')}${star(40, -110, 7, '#fff', 'stroke="none" opacity=".85"')}${star(10, -60, 8, '#fff', 'stroke="none" opacity=".85"')}
  <g class="arm-r" style="transform-origin:8% 6%">${limb(44, -186, 64, -122, 15, '#ffdcc2')}<circle cx="40" cy="-190" r="20" fill="#f7b6d2"/></g>
  ${girlHead({ hair: '#7a4630', style: 'long', crown: true })}
  </g>`;
}

// ---------------- Rainbow the Unicorn ----------------
function rainbow() {
  const tailCols = ['#ff8fb8', '#ffb27a', '#ffe17a', '#8fe3b0', '#8cc8ff', '#c3a2f5'];
  const tail = tailCols.map((c, i) => `<path d="M-100 -150 C${-150 - i * 4} ${-150 + i * 6} ${-165 + i * 4} ${-80 + i * 8} ${-130 + i * 6} ${-40 + i * 4}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`).join('');
  const mane = [[62, -300], [42, -276], [30, -246], [26, -214], [34, -184], [52, -160]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="20" fill="${tailCols[i]}"/>`).join('');
  const leg = (cls, x, back) => `<g class="${cls}" style="transform-origin:50% 0%"><path d="M${x - 15} -120 L${x - 14} -18 Q${x} -10 ${x + 14} -18 L${x + 15} -120Z" fill="${back ? '#f1ebf7' : '#fff'}"/><path d="M${x - 15} -20 Q${x} -8 ${x + 15} -20 L${x + 16} -2 L${x - 16} -2Z" fill="#c9a7f5"/></g>`;
  return `<g ${O}>
  <g class="tail" style="transform-origin:100% 0%">${tail}</g>
  ${leg('leg-r', -55, true)}${leg('leg-l', 50, true)}
  ${leg('leg-l', -80, false)}${leg('leg-r', 75, false)}
  <ellipse cx="0" cy="-138" rx="108" ry="62" fill="#fff"/>
  ${star(-40, -140, 10, '#ffd1e3', 'stroke="none"')}${star(-10, -118, 7, '#cfe8ff', 'stroke="none"')}
  <path d="M40 -170 Q60 -230 80 -262 L130 -230 Q100 -190 90 -140Z" fill="#fff"/>
  <g class="head" style="transform-origin:30% 90%">
    <path d="M60 -292 L52 -342 L88 -306Z" fill="#fff"/><path d="M62 -300 L58 -328 L78 -306Z" fill="#ffc6dc" stroke="none"/>
    <ellipse cx="98" cy="-258" rx="64" ry="56" fill="#fff"/>
    <ellipse cx="142" cy="-232" rx="36" ry="28" fill="#ffe8f2"/>
    <circle cx="156" cy="-236" r="4" fill="${INK}" stroke="none"/>
    <path d="M86 -312 L112 -392 L118 -306Z" fill="#ffd65a"/><path d="M92 -330 L114 -338 M96 -350 L115 -356 M101 -370 L116 -374" stroke-width="3"/>
    <g class="hair-back">${mane}</g>
    ${face({ x: 92, y: -262, gap: 20, r: 11, mouthY: 34, mouthX: 44, lash: true, cheekGap: 32 })}
  </g></g>`;
}

// ---------------- Twinkle the Fairy ----------------
function twinkle() {
  return `<g ${O}>
  <g class="wing-l" style="transform-origin:100% 80%"><ellipse cx="-70" cy="-210" rx="60" ry="38" fill="#e7dcff" fill-opacity=".85" transform="rotate(-25 -70 -210)"/><ellipse cx="-55" cy="-150" rx="40" ry="24" fill="#d1f5ee" fill-opacity=".85" transform="rotate(20 -55 -150)"/></g>
  <g class="wing-r" style="transform-origin:0% 80%"><ellipse cx="70" cy="-210" rx="60" ry="38" fill="#e7dcff" fill-opacity=".85" transform="rotate(25 70 -210)"/><ellipse cx="55" cy="-150" rx="40" ry="24" fill="#d1f5ee" fill-opacity=".85" transform="rotate(-20 55 -150)"/></g>
  <g class="leg-l" style="transform-origin:50% 0%">${limb(-14, -92, -20, -18, 10, '#ffdcc2')}<ellipse cx="-22" cy="-12" rx="13" ry="8" fill="#ffd65a"/></g>
  <g class="leg-r" style="transform-origin:50% 0%">${limb(14, -92, 20, -18, 10, '#ffdcc2')}<ellipse cx="22" cy="-12" rx="13" ry="8" fill="#ffd65a"/></g>
  <g class="arm-l" style="transform-origin:90% 6%">${limb(-30, -180, -56, -128, 11, '#ffdcc2')}</g>
  <path d="M-28 -190 Q0 -180 28 -190 L36 -130 L64 -86 L32 -96 L18 -70 L0 -94 L-18 -70 L-32 -96 L-64 -86 L-36 -130Z" fill="#8fe3c9"/>
  <path d="M-30 -150 Q0 -140 30 -150" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>
  <g class="arm-r" style="transform-origin:10% 6%">${limb(30, -180, 60, -140, 11, '#ffdcc2')}
    <path d="M60 -140 L92 -210" stroke="${INK}" stroke-width="6"/><path d="M60 -140 L92 -210" stroke="#fff" stroke-width="2.5"/>
    <g class="wand-star" style="transform-origin:50% 50%">${star(94, -216, 18, '#ffd65a')}</g></g>
  <g transform="translate(0 -10) scale(.88)">${girlHead({ hair: '#ffd36b', style: 'bun', crown: false, skin: '#ffdcc2', hairInHead: true, extra: `<g transform="translate(36 -318)"><circle r="9" fill="#ff9fc4"/><circle cx="14" cy="4" r="8" fill="#c9a7f5"/></g>` })}</g>
  </g>`;
}

// ---------------- Bunny Boo ----------------
function bunny() {
  return `<g ${O}>
  <circle cx="58" cy="-70" r="18" fill="#fff"/>
  <g class="leg-l" style="transform-origin:60% 0%"><ellipse cx="-30" cy="-12" rx="30" ry="14" fill="#f4f1f6"/></g>
  <g class="leg-r" style="transform-origin:40% 0%"><ellipse cx="30" cy="-12" rx="30" ry="14" fill="#f4f1f6"/></g>
  <ellipse cx="0" cy="-78" rx="56" ry="62" fill="#f4f1f6"/>
  <path d="M-54 -80 Q-56 -20 0 -18 Q56 -20 54 -80 L38 -84 L38 -112 L-38 -112 L-38 -84Z" fill="#7fd8c4"/>
  <path d="M-38 -112 L-30 -138 M38 -112 L30 -138" stroke="#7fd8c4" stroke-width="9"/>
  <circle cx="-26" cy="-102" r="5" fill="#ffd65a" stroke-width="2.5"/><circle cx="26" cy="-102" r="5" fill="#ffd65a" stroke-width="2.5"/>
  <rect x="-16" y="-80" width="32" height="22" rx="5" fill="#9ee8d6" stroke-width="3"/>
  <g class="arm-l" style="transform-origin:85% 10%"><ellipse cx="-56" cy="-92" rx="15" ry="26" fill="#f4f1f6" transform="rotate(20 -56 -92)"/></g>
  <g class="arm-r" style="transform-origin:15% 10%"><ellipse cx="56" cy="-92" rx="15" ry="26" fill="#f4f1f6" transform="rotate(-20 56 -92)"/></g>
  <g class="head" style="transform-origin:50% 90%">
    <g class="ear-l" style="transform-origin:50% 100%"><ellipse cx="-34" cy="-300" rx="21" ry="64" fill="#f4f1f6" transform="rotate(-8 -34 -300)"/><ellipse cx="-34" cy="-298" rx="10" ry="46" fill="#ffb3cf" stroke="none" transform="rotate(-8 -34 -300)"/></g>
    <g class="ear-r" style="transform-origin:50% 100%"><ellipse cx="34" cy="-300" rx="21" ry="64" fill="#f4f1f6" transform="rotate(14 34 -300)"/><ellipse cx="34" cy="-298" rx="10" ry="46" fill="#ffb3cf" stroke="none" transform="rotate(14 34 -300)"/></g>
    <ellipse cx="0" cy="-196" rx="80" ry="66" fill="#f4f1f6"/>
    ${face({ y: -200, gap: 32, r: 13, mouthY: 40, cheekGap: 54 })}
    <ellipse cx="0" cy="-178" rx="9" ry="6" fill="#ff7aa8" stroke-width="2.5"/>
    <rect x="-7" y="-166" width="14" height="10" rx="2" fill="#fff" stroke-width="2.5"/>
  </g></g>`;
}

// ---------------- Ollie the Owl ----------------
function ollie() {
  const beak = `<path class="m-smile" d="M-10 -8 L10 -8 L0 8Z" fill="#ffae4a" stroke="${INK}" stroke-width="3"/>
    <g class="m-open"><path d="M-10 -10 L10 -10 L0 -1Z" fill="#ffae4a" stroke="${INK}" stroke-width="3"/><path d="M-8 2 L8 2 L0 12Z" fill="#ffae4a" stroke="${INK}" stroke-width="3"/></g>
    <g class="m-o"><path d="M-10 -10 L10 -10 L0 -2Z" fill="#ffae4a" stroke="${INK}" stroke-width="3"/><path d="M-8 4 L8 4 L0 14Z" fill="#ffae4a" stroke="${INK}" stroke-width="3"/></g>
    <path class="m-sad" d="M-10 -8 L10 -8 L0 8Z" fill="#ffae4a" stroke="${INK}" stroke-width="3"/>`;
  return `<g ${O}>
  <g class="leg-l" style="transform-origin:50% 0%"><path d="M-40 -14 l-12 12 M-30 -14 v14 M-20 -14 l12 12" stroke="#ffae4a" stroke-width="8"/></g>
  <g class="leg-r" style="transform-origin:50% 0%"><path d="M20 -14 l-12 12 M30 -14 v14 M40 -14 l12 12" stroke="#ffae4a" stroke-width="8"/></g>
  <g class="arm-l" style="transform-origin:70% 10%"><ellipse cx="-84" cy="-108" rx="28" ry="62" fill="#7a5cb4" transform="rotate(12 -84 -108)"/></g>
  <g class="arm-r" style="transform-origin:30% 10%"><ellipse cx="84" cy="-108" rx="28" ry="62" fill="#7a5cb4" transform="rotate(-12 84 -108)"/></g>
  <g class="head bodyhead" style="transform-origin:50% 100%">
    <path d="M-62 -196 L-74 -246 L-30 -210Z M62 -196 L74 -246 L30 -210Z" fill="#8e6fc9"/>
    <ellipse cx="0" cy="-112" rx="86" ry="104" fill="#8e6fc9"/>
    <ellipse cx="0" cy="-74" rx="54" ry="62" fill="#f3e6ff"/>
    <path d="M-20 -90 l8 8 l8 -8 M4 -90 l8 8 l8 -8 M-10 -62 l8 8 l8 -8 M10 -62 l8 8 l8 -8" fill="none" stroke="#c3a2f5" stroke-width="3"/>
    <circle cx="-34" cy="-150" r="36" fill="#fff"/><circle cx="34" cy="-150" r="36" fill="#fff"/>
    <circle cx="-34" cy="-150" r="40" fill="none" stroke="#ffd65a" stroke-width="6"/><circle cx="34" cy="-150" r="40" fill="none" stroke="#ffd65a" stroke-width="6"/>
    <path d="M-2 -158 Q0 -164 2 -158" stroke="#ffd65a" stroke-width="6" fill="none"/>
    ${face({ y: -150, gap: 34, r: 16, mouthY: 34, mouth: beak, cheekGap: 70 })}
  </g></g>`;
}

// ---------------- Mimi the Mermaid ----------------
function mimi() {
  return `<g ${O}>
  ${hairLayer('#ff8a7a', 'long')}
  <g class="tail" style="transform-origin:50% 0%">
    <path d="M-36 -160 Q-48 -90 -14 -40 Q-4 -24 0 -26 Q4 -24 14 -40 Q48 -90 36 -160Z" fill="#3fd0c9"/>
    <path d="M-20 -120 q8 8 16 0 q8 8 16 0 M-26 -96 q8 8 16 0 q8 8 16 0 q8 8 16 0 M-14 -70 q8 8 16 0 q8 8 16 0" fill="none" stroke="#9ff0e8" stroke-width="3"/>
    <path d="M0 -30 Q-40 -40 -64 -2 Q-30 -12 0 -10 Q30 -12 64 -2 Q40 -40 0 -30Z" fill="#8cc8ff"/>
  </g>
  <g class="arm-l" style="transform-origin:92% 6%">${limb(-36, -196, -60, -136, 13, '#f6c8a8')}</g>
  <path d="M-36 -210 Q0 -200 36 -210 L38 -156 Q0 -146 -38 -156Z" fill="#c9a7f5"/>
  ${star(0, -184, 11, '#ffd65a', 'stroke-width="2.5"')}
  <g class="arm-r" style="transform-origin:8% 6%">${limb(36, -196, 60, -136, 13, '#f6c8a8')}</g>
  ${girlHead({ hair: '#ff8a7a', skin: '#f6c8a8', style: 'long', crown: false, extra: `<g transform="translate(-48 -300) rotate(-20)">${star(0, 0, 16, '#ffd1e3')}</g>` })}
  </g>`;
}

// ---------------- Puffy the Cloud ----------------
function puffy() {
  const cs = [[-72, -84, 52], [0, -116, 70], [72, -84, 52], [-34, -52, 48], [40, -52, 48]];
  const drops = Array.from({ length: 6 }, (_, i) => `<path class="drop" style="animation-delay:${(i * 0.17).toFixed(2)}s" d="M${-60 + i * 24} ${-10} q-7 14 0 18 q7 -4 0 -18Z" fill="#8cc8ff" stroke="none"/>`).join('');
  return `<g>
  <g class="rain">${drops}</g>
  <g class="arm-l" style="transform-origin:90% 50%"><ellipse cx="-124" cy="-70" rx="22" ry="14" fill="#fff" ${O}/></g>
  <g class="arm-r" style="transform-origin:10% 50%"><ellipse cx="124" cy="-70" rx="22" ry="14" fill="#fff" ${O}/></g>
  <g class="head" style="transform-origin:50% 80%">
    ${cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="8"/>`).join('')}
    ${cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}
    <ellipse cx="0" cy="-40" rx="90" ry="14" fill="#dceeff"/>
    ${face({ y: -96, gap: 30, r: 12, mouthY: 32, cheekGap: 52 })}
  </g></g>`;
}

// ---------------- Sparky the little dragon (guest) ----------------
function sparky() {
  return `<g ${O}>
  <g class="tail" style="transform-origin:100% 50%"><path d="M-40 -50 Q-120 -40 -130 -100 Q-110 -70 -40 -80Z" fill="#8fe3b0"/>${star(-132, -104, 12, '#ffb27a')}</g>
  <g class="wing-l" style="transform-origin:100% 100%"><path d="M-30 -140 Q-110 -200 -120 -120 Q-80 -140 -40 -110Z" fill="#c3a2f5"/></g>
  <g class="wing-r" style="transform-origin:0% 100%"><path d="M30 -140 Q110 -200 120 -120 Q80 -140 40 -110Z" fill="#c3a2f5"/></g>
  <g class="leg-l" style="transform-origin:50% 0%"><ellipse cx="-26" cy="-12" rx="22" ry="14" fill="#8fe3b0"/></g>
  <g class="leg-r" style="transform-origin:50% 0%"><ellipse cx="26" cy="-12" rx="22" ry="14" fill="#8fe3b0"/></g>
  <ellipse cx="0" cy="-74" rx="54" ry="60" fill="#8fe3b0"/>
  <ellipse cx="0" cy="-64" rx="32" ry="42" fill="#ffe9a8"/>
  <path d="M-20 -90 h40 M-22 -70 h44 M-20 -50 h40" stroke="#f3cf6e" stroke-width="3"/>
  <g class="arm-l" style="transform-origin:85% 10%"><ellipse cx="-52" cy="-84" rx="13" ry="22" fill="#8fe3b0" transform="rotate(20 -52 -84)"/></g>
  <g class="arm-r" style="transform-origin:15% 10%"><ellipse cx="52" cy="-84" rx="13" ry="22" fill="#8fe3b0" transform="rotate(-20 52 -84)"/></g>
  <g class="head" style="transform-origin:50% 90%">
    <path d="M-40 -230 L-50 -268 L-18 -240Z M40 -230 L50 -268 L18 -240Z" fill="#ffb27a"/>
    <ellipse cx="0" cy="-180" rx="76" ry="62" fill="#8fe3b0"/>
    <path d="M-8 -244 l8 -14 l8 14Z M-30 -238 l6 -12 l8 12Z M14 -238 l8 -12 l6 12Z" fill="#c3a2f5" stroke-width="3"/>
    ${face({ y: -186, gap: 30, r: 13, mouthY: 38, cheekGap: 50 })}
    <circle cx="-8" cy="-164" r="3" fill="${INK}" stroke="none"/><circle cx="8" cy="-164" r="3" fill="${INK}" stroke="none"/>
  </g></g>`;
}

// ---------------- Child's avatar (customizable, no photo) ----------------
export const AVATAR_OPTIONS = {
  outfit: ['princess', 'explorer', 'fairy', 'scientist', 'mermaid', 'astronaut'],
  skin: ['#ffe0c7', '#f1c7a5', '#d9a77f', '#b07a52', '#8a5a3b'],
  hair: ['#3b2418', '#6b3f2a', '#c58a4a', '#ffd36b', '#1d1424', '#b8503a'],
  style: ['long', 'bun', 'curly', 'ponytail'],
};
export const DEFAULT_AVATAR = { outfit: 'princess', skin: '#f1c7a5', hair: '#3b2418', style: 'long' };

function avatar(cfg = DEFAULT_AVATAR) {
  const { outfit, skin, hair, style } = { ...DEFAULT_AVATAR, ...cfg };
  const arms = (sleeve) => ({
    l: `<g class="arm-l" style="transform-origin:92% 6%">${limb(-42, -186, -62, -124, 14, skin)}${sleeve ? `<circle cx="-40" cy="-190" r="17" fill="${sleeve}"/>` : ''}</g>`,
    r: `<g class="arm-r" style="transform-origin:8% 6%">${limb(42, -186, 62, -124, 14, skin)}${sleeve ? `<circle cx="40" cy="-190" r="17" fill="${sleeve}"/>` : ''}</g>`,
  });
  const legs = (pants, shoe) => `<g class="leg-l" style="transform-origin:50% 0%">${limb(-18, -96, -22, -16, 15, pants)}<ellipse cx="-26" cy="-10" rx="18" ry="10" fill="${shoe}"/></g>
    <g class="leg-r" style="transform-origin:50% 0%">${limb(18, -96, 22, -16, 15, pants)}<ellipse cx="26" cy="-10" rx="18" ry="10" fill="${shoe}"/></g>`;
  let body = '', back = '', headExtra = '', crown = false, a;
  switch (outfit) {
    case 'princess':
      a = arms('#9ff0e8'); crown = true;
      body = `<g class="leg-l"><ellipse cx="-24" cy="-8" rx="18" ry="10" fill="#c9a7f5"/></g><g class="leg-r"><ellipse cx="24" cy="-8" rx="18" ry="10" fill="#c9a7f5"/></g>
        ${a.l}<path d="M-30 -172 Q-44 -120 -104 -24 Q0 4 104 -24 Q44 -120 30 -172Z" fill="#7fe0d2"/>
        <path d="M-104 -24 Q0 4 104 -24 L98 -40 Q0 -16 -98 -40Z" fill="#fff6a8"/>
        <path d="M-32 -206 Q0 -196 32 -206 L30 -164 Q0 -154 -30 -164Z" fill="#9ff0e8"/>${star(0, -186, 9, '#ff9fc4', 'stroke-width="2"')}${a.r}`;
      break;
    case 'explorer':
      a = arms('#e8c77d');
      body = `${legs('#a07a4a', '#7a4f2b')}${a.l}<path d="M-34 -206 Q0 -196 34 -206 L38 -96 L-38 -96Z" fill="#e8c77d"/>
        <path d="M-38 -110 L38 -110 L40 -90 L-40 -90Z" fill="#a07a4a"/><path d="M-20 -206 L14 -100" stroke="#b5563a" stroke-width="8"/>
        <circle cx="-16" cy="-160" r="5" fill="#fff" stroke-width="2"/>${a.r}`;
      headExtra = `<path d="M-92 -296 Q0 -312 92 -296 Q70 -286 -70 -286Z" fill="#d9b26a"/><path d="M-56 -300 Q-50 -360 0 -360 Q50 -360 56 -300Z" fill="#e8c77d"/><path d="M-54 -308 Q0 -318 54 -308" stroke="#b5563a" stroke-width="8" fill="none"/>`;
      break;
    case 'fairy':
      a = arms(null);
      back = `<g class="wing-l" style="transform-origin:100% 80%"><ellipse cx="-80" cy="-190" rx="62" ry="38" fill="#ffd1e3" fill-opacity=".85" transform="rotate(-25 -80 -190)" ${O}/></g>
        <g class="wing-r" style="transform-origin:0% 80%"><ellipse cx="80" cy="-190" rx="62" ry="38" fill="#ffd1e3" fill-opacity=".85" transform="rotate(25 80 -190)" ${O}/></g>`;
      body = `${legs(skin, '#ff9fc4')}${a.l}<path d="M-30 -206 Q0 -196 30 -206 L38 -130 L70 -84 L34 -94 L18 -68 L0 -92 L-18 -68 L-34 -94 L-70 -84 L-38 -130Z" fill="#ff9fc4"/>${a.r}
        <path d="M62 -124 L96 -190" stroke="${INK}" stroke-width="6"/>${star(98, -196, 16, '#ffd65a')}`;
      headExtra = `<g transform="translate(0 -318)">${[-30, -15, 0, 15, 30].map((x, i) => `<circle cx="${x}" cy="${Math.abs(x) / 4}" r="8" fill="${['#ff9fc4', '#ffd65a', '#c9a7f5', '#ffd65a', '#ff9fc4'][i]}"/>`).join('')}</g>`;
      break;
    case 'scientist':
      a = arms('#ffffff');
      body = `${legs('#7a5cb4', '#5a3a5c')}${a.l}<path d="M-36 -206 Q0 -196 36 -206 L46 -80 L-46 -80Z" fill="#fff"/>
        <path d="M0 -200 L0 -82" stroke-width="3"/><path d="M-12 -200 L0 -176 L12 -200" fill="#c9a7f5"/>
        <rect x="16" y="-160" width="20" height="16" rx="3" fill="#cfe8ff" stroke-width="3"/><path d="M22 -168 v10 M30 -170 v12" stroke="#ff6fa5" stroke-width="4"/>${a.r}`;
      headExtra = `<g transform="translate(0 -300)"><rect x="-50" y="-14" width="100" height="10" rx="5" fill="#4fd1c5"/><circle cx="-22" cy="-10" r="16" fill="#cfe8ff"/><circle cx="22" cy="-10" r="16" fill="#cfe8ff"/></g>`;
      break;
    case 'mermaid':
      a = arms(null);
      body = `<g class="tail" style="transform-origin:50% 0%"><path d="M-36 -160 Q-48 -90 -14 -40 Q0 -24 14 -40 Q48 -90 36 -160Z" fill="#e48ff0"/>
        <path d="M0 -30 Q-40 -40 -64 -2 Q-30 -12 0 -10 Q30 -12 64 -2 Q40 -40 0 -30Z" fill="#ffb3cf"/></g>
        ${a.l}<path d="M-36 -210 Q0 -200 36 -210 L38 -156 Q0 -146 -38 -156Z" fill="#7fe0d2"/>${a.r}`;
      headExtra = `<g transform="translate(46 -302)">${star(0, 0, 14, '#ffd65a')}</g>`;
      break;
    case 'astronaut':
      a = arms('#ffffff');
      body = `${legs('#ffffff', '#c9a7f5')}${a.l}<path d="M-42 -210 Q0 -200 42 -210 L44 -90 L-44 -90Z" fill="#fff"/>
        <rect x="-24" y="-180" width="48" height="34" rx="6" fill="#c9a7f5"/><circle cx="-10" cy="-163" r="5" fill="#ff6fa5" stroke-width="2"/><circle cx="8" cy="-163" r="5" fill="#4fd1c5" stroke-width="2"/>
        ${star(0, -118, 10, '#ffd65a', 'stroke-width="2"')}${a.r}`;
      headExtra = `<circle class="helmet" cx="0" cy="-262" r="88" fill="#cfe8ff" fill-opacity=".28" stroke="${INK}" stroke-width="5"/><path d="M-50 -310 Q-30 -332 0 -334" stroke="#fff" stroke-width="8" fill="none" opacity=".8"/>`;
      break;
  }
  return `<g ${O}>${hairLayer(hair, style)}${back}${body}${girlHead({ skin, hair, style, crown, extra: headExtra })}</g>`;
}

export const CHARACTERS = {
  lulu: { name: 'Lulu', full: 'Lulu the Kitten', draw: lulu, h: 290, scale: 0.85, voice: { pitch: 1.55, rate: 1.04, voiceIdx: 0 }, color: '#ff9fc4', role: 'English, phonics & words',
    bio: 'A cheerful pink kitten who collects letters in her star-shaped basket. Best friends with Bunny Boo.' },
  bella: { name: 'Bella', full: 'Princess Bella', draw: bella, h: 365, scale: 0.85, voice: { pitch: 1.2, rate: 0.98, voiceIdx: 1 }, color: '#c9a7f5', role: 'Math, stories & problem-solving',
    bio: 'A kind, brave princess of the Rainbow Kingdom who loves puzzles and counting everything.' },
  rainbow: { name: 'Rainbow', full: 'Rainbow the Unicorn', draw: rainbow, h: 390, scale: 0.75, voice: { pitch: 1.3, rate: 0.95, voiceIdx: 2 }, color: '#8cc8ff', role: 'Colors, shapes & patterns',
    bio: 'A gentle baby unicorn whose mane holds every color. Paints the sky after every rain.' },
  twinkle: { name: 'Twinkle', full: 'Twinkle the Fairy', draw: twinkle, h: 300, scale: 0.75, voice: { pitch: 1.75, rate: 1.08, voiceIdx: 0 }, color: '#8fe3c9', role: 'Songs, music & movement', float: true,
    bio: 'A tiny fairy whose wand plays music. She teaches everyone to sing and dance.' },
  bunny: { name: 'Bunny Boo', full: 'Bunny Boo', draw: bunny, h: 360, scale: 0.8, voice: { pitch: 1.6, rate: 1.12, voiceIdx: 1 }, color: '#7fd8c4', role: 'Counting, adding & taking away',
    bio: 'A bouncy rabbit who counts carrots, hops and everything in between.' },
  ollie: { name: 'Ollie', full: 'Ollie the Owl', draw: ollie, h: 250, scale: 0.9, voice: { pitch: 0.95, rate: 0.92, male: true }, color: '#8e6fc9', role: 'Science, animals & nature',
    bio: 'A curious owl with golden glasses who asks "I wonder why?" about everything.' },
  mimi: { name: 'Mimi', full: 'Mimi the Mermaid', draw: mimi, h: 370, scale: 0.8, voice: { pitch: 1.3, rate: 1.0, voiceIdx: 2 }, color: '#3fd0c9', role: 'Oceans & sea creatures', float: true,
    bio: 'A friendly mermaid who knows every fish and shell in Sparkle Bay.' },
  puffy: { name: 'Puffy', full: 'Puffy the Cloud', draw: puffy, h: 190, scale: 0.9, voice: { pitch: 1.05, rate: 0.95, male: true }, color: '#cfe8ff', role: 'Weather & seasons', float: true,
    bio: 'A cheerful cloud who can rain, snow and make rainbows with Rainbow the Unicorn.' },
  sparky: { name: 'Sparky', full: 'Sparky the Little Dragon', draw: sparky, h: 270, scale: 0.85, voice: { pitch: 1.45, rate: 1.1, male: true }, color: '#8fe3b0', role: 'Guest friend',
    bio: 'A little dragon who is learning about sharing and feelings.' },
  avatar: { name: 'You', full: 'Your adventurer', draw: avatar, h: 365, scale: 0.8, voice: { pitch: 1.4 }, color: '#ff9fc4' },
};
export const NARRATOR = { voice: { pitch: 1.05, rate: 0.95, voiceIdx: 0 } };

export function drawCharacter(id, opts = {}) {
  const c = CHARACTERS[id];
  if (!c) return '';
  return c.draw(opts.avatar);
}
// Building blocks shared with the Magical Playground (dolls, pets, dress-up).
export { face, girlHead, hairBack };
