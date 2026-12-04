// Dress-up doll rig for the Princess Dress-Up Studio. Feet at (0,0), ~370 units tall, same
// proportions and face as Princess Bella and the child's avatar (girlHead from characters.js).
// Every layer is swappable: dress shape, color, pattern, hair style/color, shoes, crown, wings, extras.
import { INK, star, limb, girlHead, hairBack } from '../../art/characters.js';
const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const DRESSES = { gown: 'ball gown', tutu: 'tutu', mermaid: 'mermaid dress', fairy: 'fairy dress', overalls: 'overalls', raincoat: 'raincoat' };
export const PATTERNS = { plain: 'plain', dots: 'dots', stripes: 'stripes', stars: 'stars', hearts: 'hearts', flowers: 'flowers' };
export const COLORS = { '#ff9fc4': 'pink', '#c9a7f5': 'purple', '#8cc8ff': 'blue', '#7fe0d2': 'turquoise', '#8fe3b0': 'green', '#ffd65a': 'yellow', '#ffb27a': 'orange', '#ff5a6e': 'red', '#ffffff': 'white', '#5a6fd6': 'dark blue' };
export const PCOLORS = { '#ffffff': 'white', '#ffd65a': 'yellow', '#ff6fa5': 'pink', '#5ab0ff': 'blue', '#b58cf0': 'purple', '#6fd38a': 'green' };
export const HAIRSTYLES = { long: 'long hair', bun: 'a bun', curly: 'curly hair', ponytail: 'a ponytail', braids: 'braids', short: 'short hair' };
export const HAIRCOLORS = ['#3b2418', '#6b3f2a', '#7a4630', '#c58a4a', '#ffd36b', '#1d1424', '#b8503a', '#ff9fc4', '#b58cf0'];
export const SKINS = ['#ffe0c7', '#ffdcc2', '#f1c7a5', '#d9a77f', '#b07a52', '#8a5a3b'];
export const SHOES = { slippers: 'sparkly slippers', boots: 'boots', sneakers: 'sneakers', ballet: 'ballet shoes', sandals: 'sandals' };
export const SHOECOLORS = { '#ff7aa8': 'pink', '#c9a7f5': 'purple', '#5ab0ff': 'blue', '#ffd65a': 'gold', '#ff5a6e': 'red', '#ffffff': 'white' };
export const CROWNS = { none: 'no crown', crown: 'crown', tiara: 'tiara', flowers: 'flower crown', star: 'star headband' };
export const WINGS = { none: 'no wings', fairy: 'fairy wings', butterfly: 'butterfly wings', feather: 'feather wings', dragonfly: 'dragonfly wings' };
export const EXTRAS = { necklace: 'necklace', wand: 'magic wand', bag: 'little bag', bow: 'hair bow', glasses: 'glasses' };

export const DEFAULT_DOLL = { skin: '#ffdcc2', hair: '#7a4630', style: 'long', dress: 'gown', color: '#c9a7f5', pattern: 'stars', pcolor: '#ffffff', shoes: 'slippers', shoeColor: '#ff7aa8', crown: 'crown', wings: 'none', extras: [] };

const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = (v) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0'); return '#' + c(n >> 16) + c((n >> 8) & 255) + c(n & 255); };
const heart = (x, y, s, fill) => `<path d="M${x} ${y + 6 * s} C${x - 11 * s} ${y - 2 * s} ${x - 5 * s} ${y - 10 * s} ${x} ${y - 4 * s} C${x + 5 * s} ${y - 10 * s} ${x + 11 * s} ${y - 2 * s} ${x} ${y + 6 * s}Z" fill="${fill}" stroke="none"/>`;
const flower = (x, y, r, fill, mid = '#ffd65a') => `${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + Math.cos((a * Math.PI) / 180) * r).toFixed(1)}" cy="${(y + Math.sin((a * Math.PI) / 180) * r).toFixed(1)}" r="${r * 0.8}" fill="${fill}" stroke="none"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="${mid}" stroke="none"/>`;

// <pattern> fill for a dress. Children inside a pattern inherit from the pattern's ancestors,
// so every motif sets stroke="none".
export function patternDef(pattern, base, ink) {
  const id = `wd-${pattern}-${base.slice(1)}-${ink.slice(1)}`;
  if (pattern === 'plain') return { id: null, defs: '', fill: base };
  const T = { dots: 28, stripes: 26, stars: 34, hearts: 32, flowers: 36 }[pattern];
  const motif = {
    dots: `<circle cx="7" cy="7" r="5" fill="${ink}" stroke="none"/><circle cx="21" cy="21" r="5" fill="${ink}" stroke="none"/>`,
    stripes: `<rect x="0" y="0" width="11" height="26" fill="${ink}" stroke="none"/>`,
    stars: star(17, 17, 9, ink, 'stroke="none"'),
    hearts: heart(16, 16, 1.1, ink),
    flowers: flower(18, 18, 5, ink),
  }[pattern];
  return { id, fill: `url(#${id})`, defs: `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${T}" height="${T}"${pattern === 'stripes' ? ' patternTransform="rotate(25)"' : ''}><rect width="${T}" height="${T}" fill="${base}" stroke="none"/>${motif}</pattern></defs>` };
}

function hairBackPart(c) {
  if (c.style === 'braids') return `<g class="hair-back">${[-1, 1].map((s) => [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${s * (68 + (i % 2) * 4)}" cy="${-236 + i * 26}" rx="15" ry="17" fill="${c.hair}"/>`).join('') + `<circle cx="${s * 70}" cy="-108" r="9" fill="#ff6fa5"/>`).join('')}</g>`;
  if (c.style === 'short') return `<g class="hair-back"><path d="M-68 -262 Q-76 -206 -56 -190 L-44 -232Z M68 -262 Q76 -206 56 -190 L44 -232Z" fill="${c.hair}"/></g>`;
  return `<g class="hair-back">${hairBack(c.hair, c.style)}</g>`;
}

export function wingsPart(kind) {
  if (!kind || kind === 'none') return '';
  const w = (side) => {
    const s = side === 'l' ? -1 : 1;
    if (kind === 'fairy') return `<ellipse cx="${s * 80}" cy="-196" rx="62" ry="40" fill="#ffd1e3" fill-opacity=".85" transform="rotate(${s * 25} ${s * 80} -196)"/><ellipse cx="${s * 66}" cy="-140" rx="40" ry="24" fill="#e3d3ff" fill-opacity=".85" transform="rotate(${-s * 20} ${s * 66} -140)"/>`;
    if (kind === 'butterfly') return `<path d="M${s * 20} -190 Q${s * 110} -290 ${s * 130} -200 Q${s * 120} -160 ${s * 20} -180Z" fill="#ffb27a"/><path d="M${s * 20} -176 Q${s * 110} -150 ${s * 96} -100 Q${s * 60} -96 ${s * 20} -168Z" fill="#ff9fc4"/><circle cx="${s * 92}" cy="-214" r="12" fill="#fff6a8"/><circle cx="${s * 70}" cy="-128" r="8" fill="#fff6a8"/>`;
    if (kind === 'feather') return `${[0, 1, 2, 3].map((i) => `<ellipse cx="${s * (50 + i * 22)}" cy="${-200 + i * 18}" rx="18" ry="${54 - i * 6}" fill="#ffffff" transform="rotate(${s * (50 + i * 10)} ${s * (50 + i * 22)} ${-200 + i * 18})"/>`).join('')}`;
    return `<ellipse cx="${s * 86}" cy="-200" rx="74" ry="18" fill="#cfe8ff" fill-opacity=".8" transform="rotate(${-s * 12} ${s * 86} -200)"/><ellipse cx="${s * 80}" cy="-164" rx="64" ry="15" fill="#cfe8ff" fill-opacity=".8" transform="rotate(${s * 14} ${s * 80} -164)"/>`;
  };
  return `<g class="wing-l" style="transform-origin:100% 70%">${w('l')}</g><g class="wing-r" style="transform-origin:0% 70%">${w('r')}</g>`;
}

export function shoePart(kind, col, side) {
  const x = side * 24, d = shade(col, 0.8);
  switch (kind) {
    case 'boots': return `<path d="M${x - 14} -62 H${x + 14} L${x + 14} -10 Q${x + side * 26} -12 ${x + side * 26} 0 H${x - side * 6} L${x - 14} -10Z" fill="${col}"/><path d="M${x - 14} -54 H${x + 14}" stroke="${d}" stroke-width="6"/>`;
    case 'sneakers': return `<ellipse cx="${x + side * 4}" cy="-9" rx="22" ry="12" fill="${col}"/><path d="M${x - 18} -2 H${x + side * 2 + 24}" stroke="#fff" stroke-width="5"/><path d="M${x - 4} -18 l6 6 M${x + 4} -18 l6 6" stroke-width="2.5"/>`;
    case 'ballet': return `<ellipse cx="${x}" cy="-8" rx="19" ry="11" fill="${col}"/><path d="M${x - 8} -14 L${x + 8} -46 M${x + 8} -14 L${x - 8} -46" stroke="${d}" stroke-width="4"/>`;
    case 'sandals': return `<ellipse cx="${x}" cy="-4" rx="20" ry="7" fill="${d}"/><path d="M${x - 12} -10 Q${x} -22 ${x + 12} -10" fill="none" stroke="${col}" stroke-width="6"/>`;
    default: return `<ellipse cx="${x}" cy="-8" rx="20" ry="11" fill="${col}"/>${star(x + side * 6, -14, 6, '#fff6a8', 'stroke-width="1.5"')}`;
  }
}

export function crownPart(kind) {
  switch (kind) {
    case 'crown': return `<g class="crown"><path d="M-38 -316 L-30 -352 L-14 -328 L0 -362 L14 -328 L30 -352 L38 -316Z" fill="#ffd65a"/><circle cx="0" cy="-330" r="6" fill="#ff6fa5" stroke-width="2.5"/><circle cx="-24" cy="-326" r="4" fill="#4fd1c5" stroke-width="2"/><circle cx="24" cy="-326" r="4" fill="#4fd1c5" stroke-width="2"/></g>`;
    case 'tiara': return `<g><path d="M-50 -306 Q0 -340 50 -306 L44 -300 Q0 -328 -44 -300Z" fill="#e8eefc"/><path d="M-12 -326 L0 -350 L12 -326Z" fill="#e8eefc"/><path d="M-8 -330 L0 -342 L8 -330 L0 -322Z" fill="#8cc8ff" stroke-width="2"/><circle cx="-28" cy="-318" r="4" fill="#ff9fc4" stroke-width="2"/><circle cx="28" cy="-318" r="4" fill="#ff9fc4" stroke-width="2"/></g>`;
    case 'flowers': return `<g>${[-48, -24, 0, 24, 48].map((x, i) => `<g stroke="${INK}" stroke-width="2.5">${flower(x, -316 - (24 - Math.abs(x) / 2) * 0.5, 7, ['#ff9fc4', '#fff', '#c9a7f5', '#fff', '#ff9fc4'][i])}</g>`).join('')}<path d="M-58 -308 Q0 -336 58 -308" fill="none" stroke="#6fd38a" stroke-width="5"/></g>`;
    case 'star': return `<g><path d="M-58 -296 Q0 -346 58 -296" fill="none" stroke="#c9a7f5" stroke-width="9"/>${star(0, -340, 18, '#ffd65a')}</g>`;
    default: return '';
  }
}

export function extraPart(kind) {
  switch (kind) {
    case 'necklace': return `<path d="M-24 -200 Q0 -176 24 -200" fill="none" stroke="#ffd65a" stroke-width="4"/><circle cx="0" cy="-184" r="7" fill="#ff6fa5" stroke-width="2.5"/>`;
    case 'wand': return `<path d="M64 -122 L98 -190" stroke="${INK}" stroke-width="6"/><g class="wand-star">${star(100, -196, 16, '#ffd65a')}</g>`;
    case 'bag': return `<path d="M-64 -122 Q-60 -150 -48 -122" fill="none" stroke-width="3"/><rect x="-82" y="-124" width="40" height="32" rx="8" fill="#ff9fc4"/>${heart(-62, -108, 0.8, '#fff')}`;
    case 'bow': return `<g transform="translate(46 -312) rotate(20)"><path d="M0 0 L-26 -16 L-26 16Z M0 0 L26 -16 L26 16Z" fill="#ff6fa5"/><circle r="7" fill="#ff9fc4"/></g>`;
    case 'glasses': return `<g fill="#fff" fill-opacity=".25" stroke-width="4"><circle cx="-24" cy="-250" r="17"/><circle cx="24" cy="-250" r="17"/><path d="M-7 -252 Q0 -258 7 -252" fill="none"/></g>`;
    default: return '';
  }
}

function dressPart(c) {
  const p = patternDef(c.pattern, c.color, c.pcolor);
  const f = p.fill, light = shade(c.color === '#ffffff' ? '#f3f0ff' : c.color, 1.12), dark = shade(c.color, 0.85);
  const sleeve = (col) => ({ l: `<circle cx="-40" cy="-190" r="18" fill="${col}"/>`, r: `<circle cx="40" cy="-190" r="18" fill="${col}"/>` });
  let body = '', sl = sleeve(light), legs = 'feet';
  switch (c.dress) {
    case 'tutu': legs = 'skin';
      body = `<path d="M-30 -206 Q0 -196 30 -206 L32 -150 Q0 -142 -32 -150Z" fill="${f}"/>
        <path d="M-36 -158 L-96 -110 L-74 -114 L-86 -92 L-54 -106 L-52 -86 L-22 -104 L0 -84 L22 -104 L52 -86 L54 -106 L86 -92 L74 -114 L96 -110 L36 -158Z" fill="${light}"/>
        <path d="M-36 -160 L-80 -122 L-40 -126 L-20 -108 L0 -124 L20 -108 L40 -126 L80 -122 L36 -160Z" fill="${f}"/>`; break;
    case 'mermaid': body = `<path d="M-34 -206 Q0 -196 34 -206 L36 -150 Q32 -96 20 -56 Q56 -26 80 -8 Q0 8 -80 -8 Q-56 -26 -20 -56 Q-32 -96 -36 -150Z" fill="${f}"/>
        <path d="M-20 -56 Q0 -48 20 -56 M-44 -24 L-36 -4 M0 -36 V4 M44 -24 L36 -4" fill="none" stroke-width="3" opacity=".6"/>`; break;
    case 'fairy': legs = 'skin'; sl = sleeve(c.color);
      body = `<path d="M-30 -206 Q0 -196 30 -206 L38 -134 L76 -76 L36 -90 L20 -60 L0 -88 L-20 -60 L-36 -90 L-76 -76 L-38 -134Z" fill="${f}"/>
        <path d="M-32 -150 Q0 -140 32 -150" fill="none" stroke="${light}" stroke-width="8"/>`; break;
    case 'overalls': legs = 'pants'; sl = sleeve('#ffffff');
      body = `<path d="M-34 -206 Q0 -196 34 -206 L36 -150 Q0 -142 -36 -150Z" fill="#fff"/><path d="M-26 -186 H26 V-96 H-26Z M-38 -120 H38 L42 -90 H-42Z" fill="${f}"/>
        <path d="M-26 -186 L-34 -206 M26 -186 L34 -206" stroke="${dark}" stroke-width="8"/><circle cx="-18" cy="-178" r="4" fill="#ffd65a"/><circle cx="18" cy="-178" r="4" fill="#ffd65a"/><rect x="-12" y="-160" width="24" height="18" rx="4" fill="${light}" stroke-width="3"/>`; break;
    case 'raincoat': legs = 'skin'; sl = sleeve(c.color);
      body = `<path d="M-36 -210 Q0 -198 36 -210 L62 -78 Q0 -66 -62 -78Z" fill="${f}"/><path d="M0 -204 V-72" stroke-width="3"/>${[-180, -150, -120, -94].map((y) => `<circle cx="10" cy="${y}" r="5" fill="#fff" stroke-width="2.5"/>`).join('')}
        <path d="M-36 -210 L-16 -188 L0 -204 L16 -188 L36 -210" fill="${light}" stroke-width="3"/>`; break;
    default: { const ruffle = 'M-112 -24 ' + Array(8).fill('q14 18 28 0').join(' ') + ' L104 -44 Q0 -26 -104 -44Z';
      body = `<path d="M-30 -172 Q-44 -120 -110 -26 Q-56 -2 0 -6 Q56 -2 110 -26 Q44 -120 30 -172Z" fill="${f}"/><path d="${ruffle}" fill="${light}"/>
        <path d="M-34 -206 Q0 -196 34 -206 L30 -164 Q0 -154 -30 -164Z" fill="${light}"/><path d="M-32 -170 Q0 -160 32 -170 L32 -158 Q0 -148 -32 -158Z" fill="#ffd65a" stroke-width="3"/>`; }
  }
  return { defs: p.defs, body, sl, legs, pantsFill: f };
}

export function drawDoll(cfg = {}) {
  const c = { ...DEFAULT_DOLL, ...cfg, extras: cfg.extras || DEFAULT_DOLL.extras };
  const d = dressPart(c);
  const leg = (s) => d.legs === 'feet' ? '' : limb(s * 18, -100, s * 22, -18, 15, d.legs === 'pants' ? (c.pattern === 'plain' ? c.color : shade(c.color, 0.95)) : c.skin);
  const legs = `<g class="leg-l" style="transform-origin:50% 0%">${leg(-1)}${shoePart(c.shoes, c.shoeColor, -1)}</g><g class="leg-r" style="transform-origin:50% 0%">${leg(1)}${shoePart(c.shoes, c.shoeColor, 1)}</g>`;
  const ex = (k) => (c.extras.includes(k) ? extraPart(k) : '');
  const armL = `<g class="arm-l" style="transform-origin:92% 6%">${limb(-44, -186, -64, -122, 15, c.skin)}${d.sl.l}${ex('bag')}</g>`;
  const armR = `<g class="arm-r" style="transform-origin:8% 6%">${limb(44, -186, 64, -122, 15, c.skin)}${d.sl.r}${ex('wand')}</g>`;
  const head = girlHead({ skin: c.skin, hair: c.hair, style: c.style, crown: false, extra: crownPart(c.crown) + ex('bow') + ex('glasses') });
  return `<g ${O}>${d.defs}${hairBackPart(c)}${wingsPart(c.wings)}${legs}${armL}${d.body}${ex('necklace')}${armR}${head}</g>`;
}

// Spoken description of an outfit (clothing vocabulary; never about looking pretty).
export function describe(c) {
  const col = COLORS[c.color] || 'colorful';
  const pat = c.pattern === 'plain' ? '' : ` with ${PCOLORS[c.pcolor] || ''} ${c.pattern}`;
  const bits = [`${c.dress === 'overalls' ? '' : 'a '}${col} ${DRESSES[c.dress]}${pat}`, `${SHOECOLORS[c.shoeColor] || ''} ${SHOES[c.shoes]}`];
  if (c.crown !== 'none') bits.push(`a ${CROWNS[c.crown]}`);
  if (c.wings !== 'none') bits.push(WINGS[c.wings]);
  (c.extras || []).forEach((e) => bits.push(`a ${EXTRAS[e]}`));
  return bits.slice(0, -1).join(', ') + ' and ' + bits[bits.length - 1];
}
