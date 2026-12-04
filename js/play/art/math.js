// Art + small helpers shared by the math & pattern playground games.
// Same ink-outline style as art/props.js; everything drawn around (0,0).
import { star, INK } from '../../art/characters.js';
import { NUMBER_WORDS } from '../kit.js';
import { svgNS } from '../../util.js';

export const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
export const FONT = 'font-family="Baloo 2, Nunito, system-ui" font-weight="800"';
export const RAINBOW = [['red', '#ff5a6e'], ['orange', '#ffa94d'], ['yellow', '#ffd65a'], ['green', '#6fd38a'], ['blue', '#5ab0ff'], ['purple', '#b58cf0']];

export const txt = (t, size = 60, y = null, fill = INK) => `<text y="${y ?? size * 0.35}" text-anchor="middle" font-size="${size}" fill="${fill}" stroke="none" ${FONT}>${t}</text>`;

// glass jar (open top); contents are separate sprites
export const jar = (w = 230, h = 260) => `<g ${O}><path d="M${-w / 2} ${-h / 2 + 20} Q${-w / 2} ${h / 2} ${-w / 2 + 30} ${h / 2} H${w / 2 - 30} Q${w / 2} ${h / 2} ${w / 2} ${-h / 2 + 20}" fill="#e8f6ff" fill-opacity=".55"/>
  <rect x="${-w / 2 - 10}" y="${-h / 2}" width="${w + 20}" height="26" rx="12" fill="#cfe8ff" fill-opacity=".8"/>
  <path d="M${-w / 2 + 22} ${-h / 2 + 50} V${h / 2 - 40}" stroke="#fff" stroke-width="10" opacity=".7"/></g>`;
export const lid = (w = 250) => `<g ${O}><rect x="${-w / 2}" y="-22" width="${w}" height="36" rx="14" fill="#ff9fc4"/><rect x="-26" y="-40" width="52" height="22" rx="10" fill="#ffd65a"/></g>`;

// round number stone with a soft glow ring
export const stone = (n, color = '#fff6c2') => `<g ${O}><ellipse cy="10" rx="62" ry="50" fill="#b9b4c0"/><ellipse rx="60" ry="48" fill="${color}"/>${txt(n, String(n).length > 1 ? 50 : 60, 20)}</g>`;

// a group cloud that holds things
export const bigCloud = (fill = '#fff') => `<g ${O}><path d="M-130 50 Q-170 50 -160 10 Q-170 -40 -110 -40 Q-100 -95 -30 -82 Q10 -120 60 -80 Q130 -96 136 -30 Q176 -10 150 40 Q140 56 120 54Z" fill="${fill}"/></g>`;

export const gem = (c = '#ff6fa5') => `<g ${O}><path d="M-26 -10 L-14 -26 L14 -26 L26 -10 L0 28Z" fill="${c}"/><path d="M-26 -10 L26 -10 M-14 -26 L-6 -10 L0 28 M14 -26 L6 -10" fill="none" stroke-width="2" opacity=".6"/><path d="M-12 -20 L-6 -20" stroke="#fff" stroke-width="4" opacity=".8"/></g>`;
export const cube = (c = '#5ab0ff', label = '') => `<g ${O}><rect x="-22" y="-22" width="44" height="44" rx="6" fill="${c}"/><path d="M-14 -14 h12" stroke="#fff" stroke-width="4" opacity=".6"/>${label}</g>`;
// ten-rod: 10 cubes in a column, centred
export const rod = (c = '#ff9fc4') => `<g ${O}><rect x="-26" y="-230" width="52" height="460" rx="10" fill="${c}"/>${Array.from({ length: 9 }, (_, i) => `<path d="M-26 ${-230 + 46 * (i + 1)} H26" stroke-width="3"/>`).join('')}<path d="M-16 -220 V210" stroke="#fff" stroke-width="5" opacity=".45"/></g>`;
// a horizontal ten-stick (for showing numbers small)
export const stick = (c = '#ff9fc4', s = 1) => `<g transform="scale(${s})" ${O}><rect x="-100" y="-10" width="200" height="20" rx="5" fill="${c}"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-100 + 20 * (i + 1)} -10 V10" stroke-width="2"/>`).join('')}</g>`;

export const plank = (n, filled = n, w = 64) => `<g ${O}><rect x="${(-n * w) / 2 - 12}" y="-44" width="${n * w + 24}" height="88" rx="18" fill="#e3b072"/>${Array.from({ length: n }, (_, i) => `<g transform="translate(${(-n * w) / 2 + w / 2 + i * w} 0)">${i < filled ? star(0, 0, 26, '#ffd65a', 'stroke-width="3"') : `<circle r="18" fill="none" stroke-dasharray="4 6" stroke-width="3"/>`}</g>`).join('')}</g>`;

export const SOLIDS = {
  sphere: (c = '#ff5a6e') => `<g ${O}><circle r="56" fill="${c}"/><ellipse cx="-18" cy="-20" rx="14" ry="10" fill="#fff" opacity=".6" stroke="none"/><path d="M-56 0 Q0 22 56 0" fill="none" stroke-width="3" opacity=".5"/></g>`,
  cube: (c = '#5ab0ff') => `<g ${O}><path d="M-44 -26 L-14 -50 L50 -50 L50 10 L20 34 L-44 34Z" fill="${c}"/><path d="M-44 -26 H20 L50 -50 M20 -26 V34" fill="none"/><path d="M20 -26 L50 -50 L50 10 L20 34Z" fill="#000" fill-opacity=".12"/></g>`,
  cone: (c = '#ffa94d') => `<g ${O}><path d="M0 -60 L46 40 Q0 62 -46 40Z" fill="${c}"/><ellipse cy="40" rx="46" ry="14" fill="${c}"/><path d="M0 -60 L46 40 Q0 62 -46 40" fill="none"/></g>`,
  cylinder: (c = '#6fd38a') => `<g ${O}><path d="M-40 -40 V40 Q0 60 40 40 V-40Z" fill="${c}"/><ellipse cy="-40" rx="40" ry="14" fill="${c}"/><ellipse cy="-40" rx="40" ry="14" fill="#fff" fill-opacity=".35"/></g>`,
};

// small clock face with hands (h in hours 0-12, m minutes)
export function clockFace(h, m, r = 150, deco = true) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  return `<g ${O}>${deco ? `<path d="M${-r - 20} ${-r + 10} L0 ${-r - 70} L${r + 20} ${-r + 10}Z" fill="#c9a7f5"/>` : ''}<circle r="${r + 14}" fill="#ffd65a"/><circle r="${r}" fill="#fff"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * 30 - 90) * Math.PI / 180; return `<text x="${(Math.cos(a) * r * 0.78).toFixed(1)}" y="${(Math.sin(a) * r * 0.78 + r * 0.11).toFixed(1)}" text-anchor="middle" font-size="${r * 0.28}" fill="${INK}" stroke="none" ${FONT}>${i + 1}</text>`; }).join('')}
    <g class="hand-h" transform="rotate(${ha})"><path d="M-9 10 L-7 ${-r * 0.5} L0 ${-r * 0.58} L7 ${-r * 0.5} L9 10Z" fill="#5a3a5c"/></g>
    <g class="hand-m" transform="rotate(${ma})"><path d="M-6 10 L-4 ${-r * 0.8} L0 ${-r * 0.88} L4 ${-r * 0.8} L6 10Z" fill="#ff6fa5"/></g>
    <circle r="12" fill="${INK}"/></g>`;
}

// ---------- helpers ----------
// A row of number stones from..to centred at y. Returns sprites with .n
export function stoneRow(g, from, to, y = 800, s = 0.7) {
  const n = to - from + 1, perRow = Math.min(n, 6), rows = Math.ceil(n / perRow);
  const out = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / perRow), c = i % perRow, cnt = Math.min(perRow, n - r * perRow);
    const gap = Math.min(120, 600 / Math.max(1, cnt - 1 || 1));
    const x = 600 - ((cnt - 1) * gap) / 2 + c * gap;
    const sp = g.sprite(stone(from + i), { x, y: y - (rows - 1 - r) * 100, s, r: 58, pop: true, layer: 'front' });
    sp.n = from + i; out.push(sp);
  }
  return out;
}

// Child taps each item once; each tap shows a number badge and says the number.
export async function tapToCount(g, items, who) {
  let k = 0; const left = new Set(items);
  while (left.size) {
    const it = await g.tap([...left]);
    left.delete(it); k++;
    g.sfx('tap'); g.fx('sparkle', it.x, it.y, 6);
    badge(it, k);
    await g.word(NUMBER_WORDS[k] || String(k), who);
  }
  return k;
}
export function badge(sp, k) {
  const b = document.createElementNS(svgNS, 'g'); b.setAttribute('class', 'count-badge');
  b.setAttribute('transform', `translate(0 ${-60 / (sp.s || 1)}) scale(${1 / (sp.s || 1)})`);
  b.innerHTML = `<circle r="24" fill="#fff" stroke="${INK}" stroke-width="4"/><text y="10" text-anchor="middle" font-size="30" fill="${INK}" ${FONT}>${k}</text>`;
  sp.inner.append(b);
}
export function clearBadges(sp) { sp.inner.querySelectorAll('.count-badge').forEach((b) => b.remove()); }

// say a number sequence quickly ("one, two, three")
export async function countUp(g, n, who, onEach) {
  for (let i = 1; i <= n; i++) { if (onEach) onEach(i); g.sfx('tap'); await g.word(NUMBER_WORDS[i] || String(i), who); }
}
export const nw = (n) => NUMBER_WORDS[n] ?? String(n);

// Tap-to-answer with hint/glow feedback. The kit's Game constructor assigns `this.pick = pick`
// (random choice), which shadows the prototype's tap-to-answer pick(items, isRight, o); call
// the prototype method directly so these games work either way.
export const ask = (g, items, isRight, o = {}) => Object.getPrototypeOf(g).pick.call(g, items, isRight, o);
