// Prop library: objects that appear in scenes and in tap/choose moments.
// Each prop is drawn centered on (0,0), roughly 100 units across.
import { star, INK } from './characters.js';
const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
export const COLORS = {
  red: '#ff5a6e', pink: '#ff9fc4', orange: '#ffa94d', yellow: '#ffd65a', green: '#6fd38a', blue: '#5ab0ff',
  purple: '#b58cf0', white: '#ffffff', brown: '#b07a52', black: '#4a3a4c', gray: '#b9b4c0', turquoise: '#3fd0c9', gold: '#ffc83d',
};
const col = (c, d) => COLORS[c] || c || d;

function petals(n, r, pr, color) {
  return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="${pr}" fill="${color}"/>`; }).join('');
}
function shapePath(kind, s = 44) {
  switch (kind) {
    case 'circle': return `<circle r="${s}"/>`;
    case 'square': return `<rect x="${-s}" y="${-s}" width="${2 * s}" height="${2 * s}" rx="6"/>`;
    case 'rectangle': return `<rect x="${-s * 1.4}" y="${-s * 0.8}" width="${2.8 * s}" height="${1.6 * s}" rx="6"/>`;
    case 'triangle': return `<path d="M0 ${-s * 1.1} L${s * 1.1} ${s * 0.8} L${-s * 1.1} ${s * 0.8}Z"/>`;
    case 'oval': return `<ellipse rx="${s * 1.3}" ry="${s * 0.8}"/>`;
    case 'hexagon': return `<path d="${Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i; return (i ? 'L' : 'M') + (Math.cos(a) * s).toFixed(1) + ' ' + (Math.sin(a) * s).toFixed(1); }).join(' ')}Z"/>`;
    case 'star': return star(0, 0, s * 1.15, 'currentColor').replace('fill="currentColor"', '');
    case 'heart': return `<path d="M0 ${s * 0.9} C${-s * 1.6} ${-s * 0.2} ${-s * 0.6} ${-s * 1.3} 0 ${-s * 0.4} C${s * 0.6} ${-s * 1.3} ${s * 1.6} ${-s * 0.2} 0 ${s * 0.9}Z"/>`;
    case 'diamond': return `<path d="M0 ${-s * 1.2} L${s} 0 L0 ${s * 1.2} L${-s} 0Z"/>`;
    case 'half-circle': return `<path d="M${-s} 10 A${s} ${s} 0 0 1 ${s} 10Z"/>`;
    default: return `<circle r="${s}"/>`;
  }
}

export const PROPS = {
  star: (o) => `<g ${O}>${star(0, 0, 40, col(o.color, '#ffd65a'))}<circle cx="-10" cy="-6" r="3" fill="${INK}" stroke="none"/><circle cx="10" cy="-6" r="3" fill="${INK}" stroke="none"/><path d="M-6 6 q6 6 12 0" fill="none" stroke-width="3"/></g>`,
  gem: (o) => `<g ${O}><path d="M-34 -14 L-18 -34 L18 -34 L34 -14 L0 36Z" fill="${col(o.color, '#ff6fa5')}"/><path d="M-34 -14 L34 -14 M-18 -34 L-8 -14 L0 36 M18 -34 L8 -14" fill="none" stroke-width="2.5" opacity=".6"/><path d="M-16 -26 L-8 -26" stroke="#fff" stroke-width="5" opacity=".8"/></g>`,
  flower: (o) => `<g ${O}><path d="M0 10 Q4 50 0 70" fill="none" stroke="#5fb877" stroke-width="7"/><ellipse cx="14" cy="48" rx="14" ry="7" fill="#6fd38a" transform="rotate(-30 14 48)"/>
    <g class="spin-slow">${petals(6, 22, 17, col(o.color, '#ff9fc4'))}</g><circle r="14" fill="#ffd65a"/></g>`,
  tulip: (o) => `<g ${O}><path d="M0 10 Q4 50 0 70" fill="none" stroke="#5fb877" stroke-width="7"/><path d="M-26 -30 L-14 -8 L0 -30 L14 -8 L26 -30 Q30 20 0 22 Q-30 20 -26 -30Z" fill="${col(o.color, '#ff5a6e')}"/></g>`,
  apple: (o) => `<g ${O}><path d="M0 -26 C-30 -44 -46 -10 -36 14 C-28 36 -10 40 0 32 C10 40 28 36 36 14 C46 -10 30 -44 0 -26Z" fill="${col(o.color, '#ff5a6e')}"/><path d="M0 -26 Q2 -40 8 -46" fill="none" stroke-width="5"/><ellipse cx="16" cy="-40" rx="12" ry="6" fill="#6fd38a" transform="rotate(-20 16 -40)"/><ellipse cx="-18" cy="-8" rx="6" ry="10" fill="#fff" opacity=".6" stroke="none"/></g>`,
  cupcake: (o) => `<g ${O}><path d="M-30 0 L-22 40 L22 40 L30 0Z" fill="#ffd9a8"/><path d="M-14 4 L-10 38 M0 4 V38 M14 4 L10 38" stroke-width="2.5"/>
    <path d="M-36 2 Q-40 -22 -18 -24 Q-14 -44 4 -40 Q24 -46 26 -24 Q44 -20 36 2Z" fill="${col(o.color, '#ff9fc4')}"/><circle cx="2" cy="-44" r="8" fill="#ff5a6e"/>
    <circle cx="-14" cy="-12" r="2.5" fill="#fff" stroke="none"/><circle cx="12" cy="-8" r="2.5" fill="#ffd65a" stroke="none"/><circle cx="0" cy="-24" r="2.5" fill="#5ab0ff" stroke="none"/></g>`,
  butterfly: (o) => `<g ${O}><g class="flap"><path d="M0 0 C-50 -50 -60 10 -10 10 C-50 30 -30 50 0 10Z" fill="${col(o.color, '#c9a7f5')}"/><path d="M0 0 C50 -50 60 10 10 10 C50 30 30 50 0 10Z" fill="${col(o.color, '#c9a7f5')}"/>
    <circle cx="-28" cy="-10" r="7" fill="#fff" opacity=".7" stroke="none"/><circle cx="28" cy="-10" r="7" fill="#fff" opacity=".7" stroke="none"/></g><ellipse rx="6" ry="20" cy="4" fill="${INK}"/><path d="M-3 -14 q-8 -16 -14 -16 M3 -14 q8 -16 14 -16" fill="none" stroke-width="2.5"/></g>`,
  letter: (o) => `<g ${O}><circle r="46" fill="${col(o.color, '#fff')}"/><text y="18" text-anchor="middle" font-size="58" font-weight="800" fill="${o.ink || INK}" stroke="none" font-family="Baloo 2, Nunito, system-ui">${o.text || 'A'}</text></g>`,
  word: (o) => { const w = Math.max(90, (o.text || '').length * 30 + 40); return `<g ${O}><rect x="${-w / 2}" y="-38" width="${w}" height="76" rx="22" fill="${col(o.color, '#fff')}"/><text y="16" text-anchor="middle" font-size="46" font-weight="800" fill="${INK}" stroke="none" font-family="Baloo 2, Nunito, system-ui">${o.text || ''}</text></g>`; },
  number: (o) => `<g ${O}><rect x="-44" y="-44" width="88" height="88" rx="24" fill="${col(o.color, '#cfe8ff')}"/><text y="20" text-anchor="middle" font-size="60" font-weight="800" fill="${INK}" stroke="none" font-family="Baloo 2, Nunito, system-ui">${o.text ?? 1}</text></g>`,
  block: (o) => `<g ${O}><rect x="-42" y="-42" width="84" height="84" rx="10" fill="${col(o.color, '#ffd65a')}"/><rect x="-32" y="-32" width="64" height="64" rx="6" fill="none" stroke-width="3" opacity=".5"/><text y="18" text-anchor="middle" font-size="52" font-weight="800" fill="${INK}" stroke="none" font-family="Baloo 2, Nunito, system-ui">${o.text || 'A'}</text></g>`,
  shape: (o) => `<g ${O} fill="${col(o.color, '#5ab0ff')}" color="${col(o.color, '#5ab0ff')}">${shapePath(o.kind || 'circle', o.size || 44)}</g>`,
  door: (o) => `<g ${O}><path d="M-60 80 L-60 -50 Q-60 -110 0 -110 Q60 -110 60 -50 L60 80Z" fill="${col(o.color, '#ff9fc4')}"/>
    <path d="M-44 70 L-44 -46 Q-44 -92 0 -92 Q44 -92 44 -46 L44 70Z" fill="none" stroke-width="3" opacity=".5"/><circle cx="32" cy="10" r="7" fill="#ffd65a"/>${o.text ? `<text y="-40" text-anchor="middle" font-size="40" font-weight="800" fill="${INK}" stroke="none" font-family="Baloo 2, Nunito, system-ui">${o.text}</text>` : star(0, -50, 16, '#ffd65a')}</g>`,
  crown: () => `<g ${O}><path d="M-50 30 L-56 -30 L-26 0 L0 -44 L26 0 L56 -30 L50 30Z" fill="#ffd65a"/><circle cy="10" r="9" fill="#ff6fa5"/><circle cx="-30" cy="14" r="6" fill="#4fd1c5"/><circle cx="30" cy="14" r="6" fill="#4fd1c5"/></g>`,
  seed: () => `<g ${O}><ellipse rx="16" ry="22" fill="#b07a52" transform="rotate(20)"/></g>`,
  plant: (o) => { const st = o.stage ?? 2; return `<g ${O}><path d="M-40 50 L-30 90 L30 90 L40 50Z" fill="#e08a5a"/><rect x="-46" y="40" width="92" height="16" rx="5" fill="#f0a070"/>
    ${st >= 1 ? `<path d="M0 42 Q-4 ${10 - st * 20} 0 ${-st * 40}" fill="none" stroke="#5fb877" stroke-width="7"/><ellipse cx="-18" cy="${20 - st * 12}" rx="18" ry="9" fill="#6fd38a" transform="rotate(25 -18 ${20 - st * 12})"/>` : ''}
    ${st >= 2 ? `<ellipse cx="18" cy="${-st * 18}" rx="20" ry="10" fill="#6fd38a" transform="rotate(-25 18 ${-st * 18})"/>` : ''}
    ${st >= 3 ? `<g transform="translate(0 ${-st * 40 - 10})">${petals(6, 18, 14, col(o.color, '#ff9fc4'))}<circle r="11" fill="#ffd65a"/></g>` : ''}</g>`; },
  sun: () => `<g ${O}><g class="spin-slow">${Array.from({ length: 10 }, (_, i) => `<path d="M0 -58 L8 -78 L-8 -78Z" fill="#ffc83d" transform="rotate(${i * 36})"/>`).join('')}</g><circle r="50" fill="#ffd65a"/><circle cx="-16" cy="-6" r="5" fill="${INK}" stroke="none"/><circle cx="16" cy="-6" r="5" fill="${INK}" stroke="none"/><path d="M-12 12 q12 12 24 0" fill="none"/><circle cx="-28" cy="10" r="8" fill="#ff9fc4" opacity=".6" stroke="none"/><circle cx="28" cy="10" r="8" fill="#ff9fc4" opacity=".6" stroke="none"/></g>`,
  moon: () => `<g ${O}><path d="M20 -50 A52 52 0 1 0 20 50 A40 40 0 1 1 20 -50Z" fill="#fff3b0"/><circle cx="-14" cy="-4" r="4" fill="${INK}" stroke="none"/><path d="M-22 14 q8 6 16 0" fill="none" stroke-width="3"/></g>`,
  cloud: () => `<g ${O}><path d="M-60 20 Q-80 20 -76 0 Q-80 -26 -50 -24 Q-44 -54 -10 -46 Q14 -66 38 -40 Q74 -44 70 -12 Q88 8 64 20Z" fill="#fff"/></g>`,
  raindrop: () => `<g ${O}><path d="M0 -40 Q-30 6 -26 18 Q-20 40 0 40 Q20 40 26 18 Q30 6 0 -40Z" fill="#8cc8ff"/><ellipse cx="-8" cy="12" rx="5" ry="9" fill="#fff" opacity=".7" stroke="none"/></g>`,
  snowflake: () => `<g ${O} stroke="#8cc8ff" stroke-width="6">${[0, 60, 120].map((a) => `<path d="M0 -40 V40 M-10 -30 L0 -22 L10 -30 M-10 30 L0 22 L10 30" fill="none" transform="rotate(${a})"/>`).join('')}</g>`,
  leaf: (o) => `<g ${O}><path d="M0 40 Q-40 0 0 -44 Q40 0 0 40Z" fill="${col(o.color, '#6fd38a')}"/><path d="M0 40 V-30" fill="none" stroke-width="3"/></g>`,
  fish: (o) => `<g ${O}><path d="M30 0 L60 -24 L60 24Z" fill="${col(o.color, '#ffa94d')}"/><ellipse rx="44" ry="30" fill="${col(o.color, '#ffa94d')}"/><path d="M-6 -24 Q4 0 -6 24" fill="none" stroke-width="3" opacity=".6"/><circle cx="-22" cy="-6" r="6" fill="#fff"/><circle cx="-23" cy="-6" r="3" fill="${INK}" stroke="none"/></g>`,
  shell: (o) => `<g ${O}><path d="M0 34 L-44 -10 Q-30 -44 0 -44 Q30 -44 44 -10Z" fill="${col(o.color, '#ffc6dc')}"/><path d="M0 34 L-22 -38 M0 34 L0 -44 M0 34 L22 -38" fill="none" stroke-width="3"/></g>`,
  starfish: (o) => `<g ${O}>${star(0, 0, 44, col(o.color, '#ffa94d'))}<circle cx="-8" cy="-4" r="3" fill="${INK}" stroke="none"/><circle cx="8" cy="-4" r="3" fill="${INK}" stroke="none"/></g>`,
  balloon: (o) => `<g ${O}><path d="M0 40 Q-10 70 6 100" fill="none" stroke-width="3"/><ellipse cy="-10" rx="38" ry="48" fill="${col(o.color, '#ff5a6e')}"/><path d="M-6 38 L6 38 L0 46Z" fill="${col(o.color, '#ff5a6e')}"/><ellipse cx="-14" cy="-26" rx="7" ry="13" fill="#fff" opacity=".6" stroke="none"/></g>`,
  present: (o) => `<g ${O}><rect x="-40" y="-26" width="80" height="62" rx="6" fill="${col(o.color, '#b58cf0')}"/><rect x="-46" y="-40" width="92" height="20" rx="5" fill="${col(o.color, '#b58cf0')}"/><path d="M0 -40 V36" stroke="#ffd65a" stroke-width="10"/><path d="M0 -40 Q-30 -70 -26 -44Z M0 -40 Q30 -70 26 -44Z" fill="#ffd65a"/></g>`,
  clock: (o) => { const h = o.hour ?? 3, m = o.minute ?? 0; const ma = m * 6, ha = (h % 12) * 30 + m * 0.5;
    return `<g ${O}><circle r="62" fill="${col(o.color, '#fff')}"/><circle r="52" fill="#fff" stroke-width="3"/>
    ${Array.from({ length: 12 }, (_, i) => `<text x="${(Math.sin((i + 1) * Math.PI / 6) * 40).toFixed(1)}" y="${(-Math.cos((i + 1) * Math.PI / 6) * 40 + 6).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}" stroke="none" font-family="Nunito, system-ui">${i + 1}</text>`).join('')}
    <path d="M0 0 L0 -26" stroke-width="7" transform="rotate(${ha})"/><path d="M0 0 L0 -40" stroke-width="4" stroke="#ff6fa5" transform="rotate(${ma})"/><circle r="5" fill="${INK}"/></g>`; },
  book: (o) => `<g ${O}><path d="M0 -30 Q-30 -44 -60 -34 L-60 40 Q-30 30 0 44 Q30 30 60 40 L60 -34 Q30 -44 0 -30Z" fill="${col(o.color, '#fff')}"/><path d="M0 -30 V44" fill="none"/><path d="M-48 -18 Q-26 -26 -10 -18 M-48 0 Q-26 -8 -10 0 M10 -18 Q26 -26 48 -18 M10 0 Q26 -8 48 0" fill="none" stroke-width="2.5" opacity=".6"/></g>`,
  heart: (o) => `<g ${O} fill="${col(o.color, '#ff6fa5')}">${shapePath('heart', 40)}</g>`,
  cookie: () => `<g ${O}><circle r="40" fill="#e3b072"/>${[[-14, -12], [12, -16], [-4, 8], [18, 12], [-20, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#7a4630" stroke="none"/>`).join('')}</g>`,
  carrot: () => `<g ${O}><path d="M-14 -30 L14 -30 L2 46Z" fill="#ffa94d"/><path d="M-6 -30 L-14 -56 M0 -30 L0 -60 M6 -30 L14 -56" stroke="#6fd38a" stroke-width="8"/></g>`,
  egg: (o) => `<g ${O}><ellipse rx="30" ry="40" fill="${col(o.color, '#fff8e8')}"/></g>`,
  nest: () => `<g ${O}><path d="M-60 0 Q0 60 60 0Z" fill="#c69060"/><path d="M-56 4 Q0 30 56 4 M-50 14 Q0 40 50 14" fill="none" stroke-width="3"/></g>`,
  bird: (o) => `<g ${O}><g class="flap"><path d="M-6 -4 Q-30 -40 -44 -16Z" fill="${col(o.color, '#5ab0ff')}"/></g><ellipse rx="34" ry="26" fill="${col(o.color, '#5ab0ff')}"/><circle cx="22" cy="-8" r="4" fill="${INK}" stroke="none"/><path d="M32 -4 L46 0 L32 6Z" fill="#ffa94d"/></g>`,
  frog: () => `<g ${O}><ellipse cy="10" rx="46" ry="30" fill="#6fd38a"/><circle cx="-22" cy="-20" r="16" fill="#6fd38a"/><circle cx="22" cy="-20" r="16" fill="#6fd38a"/><circle cx="-22" cy="-22" r="7" fill="${INK}" stroke="none"/><circle cx="22" cy="-22" r="7" fill="${INK}" stroke="none"/><path d="M-18 14 Q0 26 18 14" fill="none"/></g>`,
  duck: () => `<g ${O}><ellipse cy="10" rx="44" ry="28" fill="#ffd65a"/><circle cx="26" cy="-24" r="22" fill="#ffd65a"/><path d="M44 -24 L64 -18 L44 -12Z" fill="#ffa94d"/><circle cx="30" cy="-30" r="4" fill="${INK}" stroke="none"/></g>`,
  bee: () => `<g ${O}><g class="flap"><ellipse cx="-6" cy="-26" rx="14" ry="20" fill="#cfe8ff" opacity=".9"/><ellipse cx="12" cy="-26" rx="14" ry="20" fill="#cfe8ff" opacity=".9"/></g><ellipse rx="32" ry="22" fill="#ffd65a"/><path d="M-8 -20 V20 M8 -20 V20" stroke-width="7"/><circle cx="22" cy="-4" r="3" fill="${INK}" stroke="none"/></g>`,
  cow: () => `<g ${O}><ellipse cy="10" rx="60" ry="36" fill="#fff"/><circle cx="-20" cy="0" r="12" fill="${INK}" stroke="none"/><circle cx="20" cy="20" r="10" fill="${INK}" stroke="none"/><ellipse cx="64" cy="-16" rx="26" ry="22" fill="#fff"/><ellipse cx="78" cy="-8" rx="14" ry="10" fill="#ffc6dc"/><circle cx="58" cy="-24" r="3" fill="${INK}" stroke="none"/><path d="M-40 40 V64 M40 40 V64" stroke-width="9"/></g>`,
  sheep: () => `<g ${O}>${[[-30, 0], [0, -14], [30, 0], [-14, 16], [16, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="#fff"/>`).join('')}<ellipse cx="50" cy="-8" rx="18" ry="22" fill="#d9cfdf"/><circle cx="54" cy="-12" r="3" fill="${INK}" stroke="none"/><path d="M-24 34 V56 M24 34 V56" stroke-width="8"/></g>`,
  puppy: () => `<g ${O}><ellipse cy="14" rx="44" ry="28" fill="#e3b072"/><circle cx="40" cy="-14" r="28" fill="#e3b072"/><ellipse cx="22" cy="-30" rx="10" ry="20" fill="#b07a52" transform="rotate(20 22 -30)"/><circle cx="46" cy="-18" r="4" fill="${INK}" stroke="none"/><circle cx="64" cy="-10" r="5" fill="${INK}" stroke="none"/></g>`,
  hen: () => `<g ${O}><ellipse cy="10" rx="40" ry="34" fill="#fff"/><circle cx="26" cy="-26" r="20" fill="#fff"/><path d="M20 -46 q4 -12 8 0 q4 -12 8 0Z" fill="#ff5a6e"/><path d="M44 -28 L58 -22 L44 -16Z" fill="#ffa94d"/><circle cx="30" cy="-30" r="3" fill="${INK}" stroke="none"/></g>`,
  rocket: () => `<g ${O}><path d="M0 -80 Q36 -40 30 40 L-30 40 Q-36 -40 0 -80Z" fill="#fff"/><circle cy="-20" r="16" fill="#8cc8ff"/><path d="M-30 10 L-54 50 L-28 40Z M30 10 L54 50 L28 40Z" fill="#ff6fa5"/><path class="flame" d="M-18 42 Q0 100 18 42Z" fill="#ffa94d"/></g>`,
  planet: (o) => `<g ${O}><circle r="44" fill="${col(o.color, '#b58cf0')}"/><ellipse rx="70" ry="14" fill="none" stroke="#ffd65a" stroke-width="7" transform="rotate(-18)"/></g>`,
  tree: () => `<g ${O}><path d="M-12 80 L-8 10 L8 10 L12 80Z" fill="#b07a52"/><g class="sway"><circle cx="-30" cy="-10" r="40" fill="#6fd38a"/><circle cx="30" cy="-10" r="40" fill="#6fd38a"/><circle cy="-46" r="46" fill="#7fe0a0"/></g></g>`,
  appletree: () => `<g ${O}><path d="M-14 110 L-10 10 L10 10 L14 110Z" fill="#b07a52"/><g class="sway"><circle cx="-50" cy="-10" r="56" fill="#6fd38a"/><circle cx="50" cy="-10" r="56" fill="#6fd38a"/><circle cy="-60" r="66" fill="#7fe0a0"/></g></g>`,
  bubble: () => `<g><circle r="30" fill="#cfe8ff" fill-opacity=".35" stroke="#fff" stroke-width="4"/><path d="M-14 -14 q6 -8 14 -8" stroke="#fff" stroke-width="5" fill="none"/></g>`,
  cake: (o) => `<g ${O}><rect x="-60" y="-10" width="120" height="60" rx="10" fill="#fff0d0"/><path d="M-60 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0" fill="${col(o.color, '#ff9fc4')}"/>
    ${Array.from({ length: o.candles ?? 5 }, (_, i) => { const nC = o.candles ?? 5; const x = nC === 1 ? 0 : -44 + (88 / (nC - 1)) * i; return `<rect x="${x - 4}" y="-40" width="8" height="30" fill="#8cc8ff" stroke-width="2.5"/><path class="flicker" d="M${x} -58 q-7 10 0 16 q7 -6 0 -16Z" fill="#ffa94d" stroke="none"/>`; }).join('')}</g>`,
  basket: () => `<g ${O}><path d="M-50 -10 Q0 -80 50 -10" fill="none" stroke="#b07a52" stroke-width="8"/><path d="M-56 -10 L-44 40 L44 40 L56 -10Z" fill="#e3b072"/><path d="M-50 6 H50 M-46 22 H46" stroke-width="3"/></g>`,
  key: () => `<g ${O}><circle cx="-30" r="20" fill="#ffd65a"/><circle cx="-30" r="8" fill="#fff"/><path d="M-10 0 H50 M36 0 V16 M48 0 V12" stroke="#ffd65a" stroke-width="10"/></g>`,
  toothbrush: () => `<g ${O}><rect x="-60" y="-8" width="100" height="16" rx="8" fill="#8cc8ff"/><rect x="34" y="-26" width="34" height="18" rx="4" fill="#fff"/><path d="M38 -26 V-36 M46 -26 V-36 M54 -26 V-36 M62 -26 V-36" stroke-width="3"/></g>`,
  soap: () => `<g ${O}><rect x="-40" y="-24" width="80" height="48" rx="18" fill="#ffc6dc"/><circle cx="36" cy="-34" r="10" fill="#cfe8ff" fill-opacity=".5"/><circle cx="52" cy="-50" r="7" fill="#cfe8ff" fill-opacity=".5"/></g>`,
  cup: (o) => `<g ${O}><path d="M-30 -30 L-24 34 L24 34 L30 -30Z" fill="${col(o.color, '#8cc8ff')}"/><path d="M30 -16 Q52 -12 26 18" fill="none" stroke-width="6"/></g>`,
  train: (o) => `<g ${O}><rect x="-70" y="-40" width="140" height="70" rx="12" fill="${col(o.color, '#ff6fa5')}"/><circle cx="-40" cy="38" r="16" fill="${INK}"/><circle cx="40" cy="38" r="16" fill="${INK}"/>
    ${o.text ? `<rect x="-56" y="-30" width="112" height="48" rx="10" fill="#fff"/><text y="6" text-anchor="middle" font-size="36" font-weight="800" fill="${INK}" stroke="none" font-family="Baloo 2, Nunito, system-ui">${o.text}</text>` : ''}</g>`,
  engine: () => `<g ${O}><rect x="-70" y="-40" width="140" height="70" rx="12" fill="#5ab0ff"/><rect x="-60" y="-100" width="60" height="60" rx="8" fill="#5ab0ff"/><rect x="-50" y="-90" width="40" height="30" rx="5" fill="#cfe8ff"/><path d="M30 -40 L30 -80 L50 -80 L50 -40" fill="#ffd65a"/><circle cx="-40" cy="38" r="16" fill="${INK}"/><circle cx="40" cy="38" r="16" fill="${INK}"/><circle class="puff" cx="40" cy="-100" r="14" fill="#fff"/></g>`,
  carrotbunch: () => `<g>${[-30, 0, 30].map((x) => `<g transform="translate(${x} 0)">${PROPS.carrot({})}</g>`).join('')}</g>`,
  coin: () => `<g ${O}><circle r="34" fill="#ffd65a"/>${star(0, 0, 16, '#ffc83d', 'stroke-width="2.5"')}</g>`,
  pumpkin: () => `<g ${O}><ellipse rx="50" ry="40" fill="#ffa94d"/><path d="M0 -40 Q-20 0 0 40 Q20 0 0 -40" fill="none" stroke-width="3"/><path d="M0 -40 L4 -58" stroke="#6fd38a" stroke-width="8"/></g>`,
  snowman: () => `<g ${O}><circle cy="30" r="44" fill="#fff"/><circle cy="-36" r="32" fill="#fff"/><circle cx="-10" cy="-42" r="4" fill="${INK}" stroke="none"/><circle cx="10" cy="-42" r="4" fill="${INK}" stroke="none"/><path d="M0 -34 L24 -30 L0 -26Z" fill="#ffa94d"/><path d="M-30 -12 Q0 0 30 -12" stroke="#ff5a6e" stroke-width="10" fill="none"/></g>`,
  umbrella: (o) => `<g ${O}><path d="M-70 0 Q0 -90 70 0 Q52 -12 35 0 Q18 -12 0 0 Q-18 -12 -35 0 Q-52 -12 -70 0Z" fill="${col(o.color, '#ff9fc4')}"/><path d="M0 0 V60 Q0 74 -14 70" fill="none" stroke-width="6"/></g>`,
  hat: (o) => `<g ${O}><ellipse cy="20" rx="70" ry="16" fill="${col(o.color, '#b58cf0')}"/><path d="M-40 20 Q-40 -50 0 -50 Q40 -50 40 20Z" fill="${col(o.color, '#b58cf0')}"/></g>`,
  mitten: (o) => `<g ${O}><path d="M-24 40 L-28 -10 Q-30 -46 0 -46 Q26 -46 26 -10 L24 40Z" fill="${col(o.color, '#ff5a6e')}"/><ellipse cx="-34" cy="-6" rx="12" ry="20" fill="${col(o.color, '#ff5a6e')}"/><rect x="-28" y="30" width="56" height="16" rx="6" fill="#fff"/></g>`,
  sock: (o) => `<g ${O}><path d="M-16 -50 L16 -50 L16 10 Q50 14 46 36 Q42 50 10 46 L-16 40Z" fill="${col(o.color, '#5ab0ff')}"/><rect x="-18" y="-50" width="36" height="14" fill="#fff"/></g>`,
  bed: () => `<g ${O}><rect x="-110" y="-10" width="220" height="50" rx="10" fill="#c9a7f5"/><rect x="-120" y="-60" width="20" height="110" rx="6" fill="#b07a52"/><rect x="100" y="-30" width="20" height="80" rx="6" fill="#b07a52"/><ellipse cx="-70" cy="-20" rx="30" ry="16" fill="#fff"/><path d="M-40 -14 Q20 -30 104 -14 L104 10 L-40 10Z" fill="#ffc6dc"/></g>`,
  lamp: () => `<g ${O}><path d="M-30 -40 L30 -40 L40 0 L-40 0Z" fill="#ffe9a8"/><path d="M0 0 V50 M-20 50 H20" stroke-width="6"/><circle class="glow" cy="-20" r="60" fill="#ffe9a8" opacity=".25" stroke="none"/></g>`,
  ball: (o) => `<g ${O}><circle r="36" fill="${col(o.color, '#ff5a6e')}"/><path d="M-36 0 Q0 -20 36 0 M0 -36 Q-20 0 0 36" fill="none" stroke="#fff" stroke-width="5"/></g>`,
  drum: () => `<g ${O}><ellipse cy="-24" rx="44" ry="14" fill="#fff"/><path d="M-44 -24 V24 Q0 40 44 24 V-24" fill="#ff6fa5"/><path d="M-44 -10 L-20 24 L0 -10 L20 24 L44 -10" fill="none" stroke="#ffd65a" stroke-width="4"/></g>`,
  note: () => `<g ${O}><ellipse cx="-12" cy="24" rx="16" ry="12" fill="${INK}" transform="rotate(-20 -12 24)"/><path d="M2 22 V-36 Q20 -26 28 -12" fill="none" stroke-width="6"/></g>`,
  ear: () => `<g ${O}><path d="M10 -40 Q-36 -40 -30 0 Q-26 20 -4 30 Q6 48 20 34" fill="#ffdcc2"/><path d="M0 -18 Q-14 -16 -10 4" fill="none" stroke-width="3"/></g>`,
  eye: () => `<g ${O}><path d="M-50 0 Q0 -40 50 0 Q0 40 -50 0Z" fill="#fff"/><circle r="18" fill="#5ab0ff"/><circle r="8" fill="${INK}" stroke="none"/></g>`,
  nose: () => `<g ${O}><path d="M0 -40 Q-8 10 -24 20 Q0 34 24 20 Q8 10 0 -40Z" fill="#ffdcc2"/></g>`,
  hand: () => `<g ${O}><path d="M-30 40 L-32 -4 L-46 -30 L-34 -36 L-22 -14 L-22 -50 L-10 -52 L-8 -18 L-6 -56 L6 -56 L8 -18 L12 -50 L24 -48 L22 -10 L34 -30 L44 -24 L30 40Z" fill="#ffdcc2"/></g>`,
  tongue: () => `<g ${O}><path d="M-40 -20 Q0 -10 40 -20 Q40 40 0 40 Q-40 40 -40 -20Z" fill="#ff8fa8"/><path d="M0 -14 V20" fill="none" stroke-width="3"/></g>`,
  rock: () => `<g ${O}><path d="M-44 30 Q-50 -10 -20 -26 Q10 -40 36 -16 Q56 10 40 30Z" fill="#b9b4c0"/></g>`,
  toy: () => `<g ${O}><circle cy="-30" r="26" fill="#e3b072"/><circle cx="-20" cy="-50" r="10" fill="#e3b072"/><circle cx="20" cy="-50" r="10" fill="#e3b072"/><ellipse cy="20" rx="34" ry="30" fill="#e3b072"/><circle cx="-8" cy="-32" r="3" fill="${INK}" stroke="none"/><circle cx="8" cy="-32" r="3" fill="${INK}" stroke="none"/></g>`,
  magnet: () => `<g ${O}><path d="M-40 40 V-10 A40 40 0 0 1 40 -10 V40 H16 V-10 A16 16 0 0 0 -16 -10 V40Z" fill="#ff5a6e"/><rect x="-40" y="24" width="24" height="16" fill="#fff"/><rect x="16" y="24" width="24" height="16" fill="#fff"/></g>`,
  feather: () => `<g ${O}><path d="M0 50 Q-30 0 0 -50 Q30 0 0 50Z" fill="#cfe8ff"/><path d="M0 60 V-40" fill="none" stroke-width="3"/></g>`,
  wagon: () => `<g ${O}><rect x="-60" y="-30" width="120" height="50" rx="8" fill="#ff5a6e"/><circle cx="-36" cy="30" r="14" fill="${INK}"/><circle cx="36" cy="30" r="14" fill="${INK}"/><path d="M60 -10 L100 -40" stroke-width="6"/></g>`,
  ramp: () => `<g ${O}><path d="M-120 40 L120 40 L120 -40Z" fill="#e3b072"/></g>`,
  shadow: () => `<g><ellipse rx="70" ry="16" fill="#3b2340" opacity=".25"/></g>`,
  sparkles: () => `<g class="twinkle">${star(-30, -20, 12, '#fff')}${star(26, -30, 9, '#ffd65a')}${star(10, 20, 14, '#fff')}${star(-16, 30, 8, '#ffd65a')}</g>`,
};

export function drawProp(kind, opts = {}) {
  const f = PROPS[kind];
  return f ? f(opts) : PROPS.star(opts);
}
export const PROP_NAMES = Object.keys(PROPS);
