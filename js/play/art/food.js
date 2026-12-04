// Food, grocery, bakery and shop art for Kitty's Bakery, the Little Supermarket and the Coin Shop.
// Same style as art/props.js: drawn around (0,0), about 100 units across, ink outline.
import { star, INK } from '../../art/characters.js';
import { PROPS } from '../../art/props.js';
const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const T = (t, y = 12, size = 30, fillc = INK) => `<text y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${fillc}" stroke="none" font-family="Baloo 2, Nunito, system-ui">${t}</text>`;
const seeds = (pts, c = '#fff6a8') => pts.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="4" fill="${c}" stroke="none"/>`).join('');

export const FOOD = {
  strawberry: () => `<g ${O}><path d="M0 40 C-34 20 -40 -10 -26 -24 Q0 -34 26 -24 C40 -10 34 20 0 40Z" fill="#ff5a6e"/>${seeds([[-14, -8], [0, -12], [14, -8], [-8, 8], [8, 8], [0, 24]])}<path d="M-22 -26 L-10 -40 L0 -28 L10 -40 L22 -26 Q0 -16 -22 -26Z" fill="#6fd38a"/></g>`,
  banana: () => `<g ${O}><path d="M-46 -26 Q-40 34 30 30 Q48 26 50 14 Q10 20 -26 -20 Q-30 -32 -46 -26Z" fill="#ffd65a"/><path d="M-46 -26 L-50 -36" stroke-width="7"/><path d="M50 14 L54 18" stroke-width="6"/></g>`,
  orange: () => `<g ${O}><circle r="40" fill="#ffa94d"/><path d="M-4 -40 Q4 -52 16 -50 Q10 -40 -4 -40Z" fill="#6fd38a"/><circle cx="-14" cy="-12" r="3" fill="#ffcf8f" stroke="none"/><circle cx="10" cy="6" r="3" fill="#ffcf8f" stroke="none"/></g>`,
  pear: () => `<g ${O}><path d="M0 -36 C-14 -36 -14 -12 -26 6 C-40 30 -20 46 0 46 C20 46 40 30 26 6 C14 -12 14 -36 0 -36Z" fill="#b9e36b"/><path d="M0 -36 L4 -50" stroke-width="5"/><ellipse cx="14" cy="-44" rx="10" ry="5" fill="#6fd38a"/></g>`,
  grapes: () => `<g ${O}>${[[-16, -16], [4, -18], [22, -14], [-8, 2], [12, 2], [0, 20], [-20, 16], [20, 18], [2, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#b58cf0"/>`).join('')}<path d="M4 -30 L6 -46" stroke-width="5"/><ellipse cx="20" cy="-40" rx="13" ry="6" fill="#6fd38a"/></g>`,
  watermelon: () => `<g ${O}><path d="M-52 -14 A52 52 0 0 0 52 -14Z" fill="#6fd38a"/><path d="M-44 -14 A44 44 0 0 0 44 -14Z" fill="#ff5a6e" stroke="none"/>${seeds([[-20, 0], [0, 10], [20, 0], [-8, 22], [10, 22]], INK)}</g>`,
  tomato: () => `<g ${O}><ellipse cy="6" rx="42" ry="36" fill="#ff5a6e"/><path d="M-16 -26 L-4 -34 L0 -22 L8 -34 L18 -24 Q0 -16 -16 -26Z" fill="#6fd38a"/></g>`,
  broccoli: () => `<g ${O}><path d="M-10 46 L-8 10 L8 10 L12 46Z" fill="#8fd46a"/>${[[-24, -4], [0, -18], [24, -4], [-12, -30], [14, -30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#4fae6a"/>`).join('')}</g>`,
  corn: () => `<g ${O}><ellipse rx="18" ry="44" fill="#ffd65a"/>${[-30, -15, 0, 15, 30].map((y) => `<path d="M-14 ${y} H14" stroke-width="2"/>`).join('')}<path d="M-6 44 Q-40 10 -24 -30 Q-10 0 0 44Z M6 44 Q40 10 24 -30 Q10 0 0 44Z" fill="#6fd38a"/></g>`,
  potato: () => `<g ${O}><path d="M-44 0 Q-40 -34 -4 -32 Q40 -34 44 0 Q42 34 0 32 Q-46 32 -44 0Z" fill="#d9a77f"/><circle cx="-14" cy="-8" r="3" fill="#a5734d" stroke="none"/><circle cx="16" cy="10" r="3" fill="#a5734d" stroke="none"/></g>`,
  lettuce: () => `<g ${O}><circle r="40" fill="#8fd46a"/><path d="M-30 -10 Q0 -40 30 -10 M-34 14 Q0 -14 34 14" fill="none" stroke="#4fae6a" stroke-width="4"/></g>`,
  milk: () => `<g ${O}><path d="M-26 -30 L-26 46 H26 V-30 L14 -50 H-14Z" fill="#fff"/><path d="M-26 -30 H26" /><rect x="-20" y="0" width="40" height="28" rx="6" fill="#8cc8ff" stroke-width="3"/>${T('milk', 20, 16)}</g>`,
  juice: () => `<g ${O}><rect x="-24" y="-40" width="48" height="84" rx="8" fill="#ffa94d"/><circle cy="4" r="16" fill="#ffd65a" stroke-width="3"/><path d="M8 -40 V-58 L18 -64" fill="none" stroke-width="4"/></g>`,
  bread: () => `<g ${O}><path d="M-52 30 V-10 Q-56 -40 -20 -40 H20 Q56 -40 52 -10 V30Z" fill="#e3b072"/><path d="M-24 -26 l10 14 M0 -28 l10 14 M24 -26 l10 14" fill="none" stroke="#b5804a" stroke-width="4"/></g>`,
  cheese: () => `<g ${O}><path d="M-50 30 V-6 L40 -32 L50 -6 V30Z" fill="#ffd65a"/><path d="M-50 -6 H50" /><circle cx="-20" cy="10" r="7" fill="#f0bf30" stroke-width="2"/><circle cx="18" cy="16" r="5" fill="#f0bf30" stroke-width="2"/></g>`,
  croissant: () => `<g ${O}><path d="M-54 10 Q-40 -34 0 -34 Q40 -34 54 10 Q40 0 26 8 Q14 -6 0 6 Q-14 -6 -26 8 Q-40 0 -54 10Z" fill="#f0b25a"/></g>`,
  donut: (o) => `<g ${O}><circle r="42" fill="#e3b072"/><path d="M-40 -6 Q-36 -38 0 -40 Q36 -38 40 -6 Q30 10 16 0 Q0 14 -16 2 Q-30 10 -40 -6Z" fill="${o.color || '#ff9fc4'}"/><circle r="12" fill="#ffe3ee"/>${[[-20, -20, '#5ab0ff'], [6, -28, '#ffd65a'], [24, -12, '#6fd38a'], [-28, -4, '#fff']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="9" height="4" rx="2" fill="${c}" stroke="none" transform="rotate(30 ${x} ${y})"/>`).join('')}</g>`,
  muffin: () => `<g ${O}><path d="M-28 0 L-22 40 H22 L28 0Z" fill="#8cc8ff"/><path d="M-36 4 Q-40 -34 0 -36 Q40 -34 36 4Z" fill="#c98d5e"/>${seeds([[-14, -16], [8, -22], [18, -6], [-4, -4]], '#5a3a2c')}</g>`,
  pizza: () => `<g ${O}><path d="M0 46 L-44 -34 Q0 -50 44 -34Z" fill="#ffd65a"/><path d="M-44 -34 Q0 -50 44 -34 L40 -26 Q0 -42 -40 -26Z" fill="#e3b072"/><circle cx="-6" cy="-12" r="8" fill="#ff5a6e"/><circle cx="10" cy="8" r="7" fill="#ff5a6e"/><circle cx="-2" cy="22" r="5" fill="#ff5a6e"/></g>`,
  cereal: () => `<g ${O}><rect x="-32" y="-48" width="64" height="96" rx="6" fill="#ff9fc4"/>${star(0, -18, 14, '#ffd65a', 'stroke-width="3"')}<circle cx="-10" cy="18" r="7" fill="#ffd65a" stroke-width="2"/><circle cx="8" cy="22" r="7" fill="#ffa94d" stroke-width="2"/><circle cx="2" cy="34" r="6" fill="#ffd65a" stroke-width="2"/></g>`,
  rice: () => `<g ${O}><path d="M-34 -36 Q0 -46 34 -36 L38 44 H-38Z" fill="#fff8e8"/><path d="M-34 -36 Q0 -26 34 -36" fill="none"/><rect x="-22" y="-6" width="44" height="26" rx="6" fill="#6fd38a" stroke-width="3"/></g>`,
  soap: () => `<g ${O}><rect x="-26" y="-30" width="52" height="74" rx="14" fill="#8fe3c9"/><rect x="-8" y="-50" width="16" height="22" fill="#fff"/><path d="M8 -46 H28" stroke-width="6"/><circle cx="-6" cy="6" r="8" fill="#fff" stroke-width="2"/><circle cx="8" cy="20" r="5" fill="#fff" stroke-width="2"/></g>`,
  toothpaste: () => `<g ${O}><path d="M-50 -14 H34 L46 -8 V8 L34 14 H-50 Q-56 0 -50 -14Z" fill="#fff"/><rect x="46" y="-8" width="14" height="16" rx="3" fill="#5ab0ff"/><path d="M-30 -14 V14 M-10 -14 V14" stroke="#5ab0ff" stroke-width="6"/></g>`,
  tissues: () => `<g ${O}><rect x="-44" y="-18" width="88" height="56" rx="8" fill="#c9a7f5"/><path d="M-10 -18 Q-14 -50 0 -46 Q14 -50 10 -18" fill="#fff"/><path d="M-30 20 h60" stroke-width="3"/></g>`,
  toiletroll: () => `<g ${O}><rect x="-34" y="-36" width="68" height="76" rx="10" fill="#fff"/><ellipse cy="-36" rx="34" ry="12" fill="#f4f4f8"/><ellipse cy="-36" rx="10" ry="4" fill="#c9b9a6"/><path d="M34 0 V40" /></g>`,
  sponge: () => `<g ${O}><rect x="-44" y="-24" width="88" height="48" rx="12" fill="#ffd65a"/><rect x="-44" y="10" width="88" height="14" rx="6" fill="#6fd38a"/><circle cx="-18" cy="-8" r="4" fill="#f0bf30" stroke="none"/><circle cx="14" cy="-4" r="5" fill="#f0bf30" stroke="none"/></g>`,
  bowl: (o) => `<g ${O}><path d="M-60 -6 H60 Q56 44 0 46 Q-56 44 -60 -6Z" fill="${o.color || '#8cc8ff'}"/><ellipse cy="-6" rx="60" ry="14" fill="${o.fill || '#e8f4ff'}"/></g>`,
  spoon: () => `<g ${O} transform="rotate(30)"><ellipse cy="-36" rx="14" ry="20" fill="#e3b072"/><rect x="-5" y="-18" width="10" height="70" rx="5" fill="#e3b072"/></g>`,
  whisk: () => `<g ${O}><rect x="-6" y="10" width="12" height="44" rx="5" fill="#ff9fc4"/><path d="M0 10 C-28 -10 -20 -52 0 -54 C20 -52 28 -10 0 10 M0 10 C-12 -10 -8 -50 0 -54 C8 -50 12 -10 0 10" fill="none" stroke-width="3"/></g>`,
  flour: () => `<g ${O}><path d="M-34 -30 Q-38 -46 -24 -46 H24 Q38 -46 34 -30 L38 46 H-38Z" fill="#fff8e8"/><path d="M-30 -30 H30" /><circle cy="8" r="16" fill="#ffd65a" stroke-width="3"/>${T('flour', 46, 16)}</g>`,
  sugar: () => `<g ${O}><rect x="-30" y="-30" width="60" height="74" rx="12" fill="#e8f4ff"/><rect x="-34" y="-44" width="68" height="18" rx="6" fill="#ff9fc4"/>${[[-12, 0], [8, 8], [-4, 22], [14, 26]].map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="9" fill="#fff" stroke-width="2"/>`).join('')}</g>`,
  eggs: () => `<g ${O}><path d="M-56 0 H56 L50 30 H-50Z" fill="#c9b9a6"/>${[-36, -12, 12, 36].map((x) => `<ellipse cx="${x}" cy="-8" rx="11" ry="15" fill="#fff8e8" stroke-width="3"/>`).join('')}</g>`,
  butter: () => `<g ${O}><path d="M-46 20 L-34 -14 H46 L34 20Z" fill="#fff3a8"/><path d="M-46 20 H34 V34 H-46Z" fill="#ffe680"/></g>`,
  rollingpin: () => `<g ${O}><rect x="-40" y="-14" width="80" height="28" rx="12" fill="#e3b072"/><rect x="-62" y="-6" width="22" height="12" rx="5" fill="#c98d5e"/><rect x="40" y="-6" width="22" height="12" rx="5" fill="#c98d5e"/></g>`,
  oven: (o) => `<g ${O}><rect x="-110" y="-120" width="220" height="240" rx="22" fill="#c9a7f5"/><rect x="-86" y="-60" width="172" height="140" rx="16" fill="#3b2340"/><rect class="${o.on ? 'glow-pulse' : ''}" x="-78" y="-52" width="156" height="124" rx="12" fill="${o.on ? '#ffa94d' : '#5b4a8f'}" opacity="${o.on ? 0.8 : 0.6}"/><rect x="-60" y="-104" width="120" height="16" rx="8" fill="#fff"/><circle cx="-70" cy="-96" r="10" fill="#fff"/><circle cx="70" cy="-96" r="10" fill="#fff"/><rect x="-70" y="88" width="140" height="12" rx="6" fill="#fff"/></g>`,
  pipingbag: (o) => `<g ${O}><path d="M-30 -44 L30 -44 L4 40 L-4 40Z" fill="#fff"/><path d="M-26 -30 L26 -30 L8 26 L-8 26Z" fill="${o.color || '#ff9fc4'}" stroke="none"/><path d="M-4 40 L0 54 L4 40Z" fill="#b9b4c0"/></g>`,
  sprinkles: () => `<g ${O}><rect x="-26" y="-30" width="52" height="70" rx="10" fill="#fff" fill-opacity=".85"/><rect x="-28" y="-46" width="56" height="18" rx="6" fill="#ff9fc4"/>${[[-14, -10, '#5ab0ff'], [6, -16, '#ffd65a'], [-4, 6, '#6fd38a'], [12, 14, '#ff5a6e'], [-12, 22, '#c9a7f5'], [8, 28, '#ffa94d']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="11" height="5" rx="2" fill="${c}" stroke="none" transform="rotate(25 ${x} ${y})"/>`).join('')}</g>`,
  cutter: (o) => `<g fill="none" stroke="#b9c3d4" stroke-width="12" stroke-linejoin="round">${cutterPath(o.kind || 'circle', 40)}</g><g fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round">${cutterPath(o.kind || 'circle', 46)}${cutterPath(o.kind || 'circle', 34)}</g>`,
  shapecookie: (o) => `<g ${O} fill="#e3b072">${cutterPath(o.kind || 'circle', 40)}</g>${o.icing ? `<g fill="${o.icing}" stroke="none" transform="scale(.7)">${cutterPath(o.kind || 'circle', 40)}</g>` : ''}`,
  dough: () => `<g ${O}><path d="M-170 0 Q-180 -80 -60 -90 Q60 -100 170 -70 Q200 0 170 70 Q60 100 -60 90 Q-180 80 -170 0Z" fill="#f7deb0"/><circle cx="-80" cy="-30" r="5" fill="#e8c88f" stroke="none"/><circle cx="60" cy="40" r="6" fill="#e8c88f" stroke="none"/></g>`,
  cakestand: () => `<g ${O}><ellipse cy="0" rx="120" ry="18" fill="#fff"/><path d="M-14 10 L-24 70 H24 L14 10Z" fill="#fff"/><ellipse cy="72" rx="50" ry="10" fill="#fff"/></g>`,
  plate: () => `<g ${O}><ellipse rx="120" ry="34" fill="#fff"/><ellipse rx="86" ry="22" fill="#fdf2f7" stroke-width="3"/></g>`,
  tin: (o) => `<g ${O}><path d="M-34 -10 L-24 30 H24 L34 -10Z" fill="${o.color || '#8cc8ff'}"/>${o.full ? `<ellipse cy="-10" rx="32" ry="10" fill="#f0c88a"/>` : '<ellipse cy="-10" rx="32" ry="8" fill="#fff"/>'}</g>`,
  bubble: (o) => `<g><circle r="${o.r || 40}" fill="#fff" fill-opacity=".9" stroke="${INK}" stroke-width="4"/></g>`,
  basket2: () => `<g ${O}><path d="M-70 -30 Q0 -110 70 -30" fill="none" stroke="#ff6fa5" stroke-width="10"/><path d="M-80 -30 L-64 50 H64 L80 -30Z" fill="#ff9fc4"/><path d="M-74 -6 H74 M-70 18 H70 M-40 -30 L-34 50 M0 -30 V50 M40 -30 L34 50" stroke-width="3" opacity=".5"/></g>`,
  cart: () => `<g ${O}><path d="M-90 -50 H-70 L-50 30 H60 L76 -30 H-60" fill="#cfe8ff" fill-opacity=".7"/><path d="M-90 -50 H-70 L-50 30 H60 L76 -30 H-60" fill="none" stroke-width="6"/><circle cx="-38" cy="50" r="12" fill="${INK}"/><circle cx="48" cy="50" r="12" fill="${INK}"/></g>`,
  register: (o) => `<g ${O}><rect x="-100" y="-40" width="200" height="100" rx="14" fill="#ff9fc4"/><rect x="-80" y="-110" width="140" height="70" rx="10" fill="#c9a7f5"/><rect x="-68" y="-100" width="116" height="50" rx="6" fill="#e9fbf2"/>${o.text != null ? T(o.text, -62, 38) : ''}${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${-80 + c * 30}" y="${-28 + r * 22}" width="22" height="16" rx="4" fill="#fff" stroke-width="2"/>`).join('')).join('')}<rect x="44" y="-28" width="40" height="60" rx="6" fill="#ffd65a" stroke-width="3"/></g>`,
  tag: (o) => priceTag(o.price ?? 1, o.big),
  coin1: () => `<g ${O}><circle r="28" fill="#ffd65a"/><circle r="21" fill="none" stroke="#f0bf30" stroke-width="3"/>${T('1', 11, 30)}</g>`,
  coin5: () => `<g ${O}><circle r="36" fill="#dfe6f2"/><circle r="28" fill="none" stroke="#a9b5c9" stroke-width="4"/>${T('5', 13, 38)}</g>`,
  coin10: () => `<g ${O}><path d="${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, r = i % 2 ? 40 : 46; return (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }).join(' ')}Z" fill="#ff9fc4"/><circle r="32" fill="#ffc6dc"/>${T('10', 13, 36)}</g>`,
  purse: () => `<g ${O}><path d="M-110 -40 Q-110 -70 -80 -70 H80 Q110 -70 110 -40 V60 Q110 80 80 80 H-80 Q-110 80 -110 60Z" fill="#c9a7f5"/><path d="M-110 -30 H110" stroke-width="3"/><circle cy="-30" r="10" fill="#ffd65a"/></g>`,
  counter: () => `<g ${O}><rect x="-170" y="-40" width="340" height="80" rx="16" fill="#fff3c4"/><rect x="-150" y="-30" width="300" height="60" rx="12" fill="none" stroke="#f0d07a" stroke-width="3" stroke-dasharray="10 8"/></g>`,
  shelf: (o) => `<g ${O}><rect x="${-(o.w || 300) / 2}" y="-10" width="${o.w || 300}" height="20" rx="6" fill="${o.color || '#e3b072'}"/><path d="M${-(o.w || 300) / 2 + 20} 10 V40 M${(o.w || 300) / 2 - 20} 10 V40" stroke-width="6"/></g>`,
  fridge: () => `<g ${O}><rect x="-90" y="-150" width="180" height="300" rx="20" fill="#e8f4ff"/><path d="M-90 -50 H90" /><rect x="60" y="-120" width="10" height="44" rx="5" fill="#b9c3d4"/><rect x="60" y="-20" width="10" height="60" rx="5" fill="#b9c3d4"/>${star(-40, -110, 10, '#8cc8ff', 'stroke-width="2"')}<circle cx="-50" cy="60" r="16" fill="#cfe8ff" stroke="none"/></g>`,
  cupboard: () => `<g ${O}><rect x="-90" y="-150" width="180" height="300" rx="16" fill="#e3b072"/><path d="M0 -150 V150" /><circle cx="-14" cy="0" r="7" fill="#ffd65a"/><circle cx="14" cy="0" r="7" fill="#ffd65a"/><rect x="-74" y="-130" width="62" height="250" rx="8" fill="none" stroke="#c98d5e" stroke-width="3"/><rect x="12" y="-130" width="62" height="250" rx="8" fill="none" stroke="#c98d5e" stroke-width="3"/></g>`,
  bathshelf: () => `<g ${O}><rect x="-90" y="-150" width="180" height="300" rx="16" fill="#bff0ea"/><rect x="-70" y="-130" width="140" height="80" rx="40" fill="#e8f4ff"/><path d="M-90 0 H90 M-90 80 H90" stroke-width="6"/><circle cx="-30" cy="-90" r="8" fill="#fff" stroke-width="2"/><circle cx="20" cy="-100" r="6" fill="#fff" stroke-width="2"/></g>`,
  bubbleOrder: (o) => `<g ${O}><path d="M-120 -80 Q-120 -100 -100 -100 H100 Q120 -100 120 -80 V60 Q120 80 100 80 H20 L-10 110 L-4 80 H-100 Q-120 80 -120 60Z" fill="#fff"/></g>`,
  candle: (o) => `<g ${O}><rect x="-8" y="-40" width="16" height="50" rx="4" fill="${o.color || '#8cc8ff'}"/>${o.lit === false ? '<path d="M0 -40 V-48" stroke-width="3"/>' : '<g class="flame"><path d="M0 -66 Q12 -50 0 -42 Q-12 -50 0 -66Z" fill="#ffd65a" stroke="#ffa94d" stroke-width="3"/></g>'}</g>`,
  cherry: () => `<g ${O}><path d="M0 -10 Q4 -34 18 -40" fill="none" stroke-width="4"/><circle cy="6" r="18" fill="#ff3a5e"/><circle cx="-6" cy="0" r="5" fill="#fff" stroke="none" opacity=".7"/></g>`,
};

function cutterPath(kind, s) {
  switch (kind) {
    case 'square': return `<rect x="${-s * 0.9}" y="${-s * 0.9}" width="${s * 1.8}" height="${s * 1.8}" rx="6"/>`;
    case 'triangle': return `<path d="M0 ${-s * 1.05} L${s * 1.1} ${s * 0.8} L${-s * 1.1} ${s * 0.8}Z"/>`;
    case 'star': return star(0, 0, s * 1.15, 'none').replace('fill="none"', '');
    case 'heart': return `<path d="M0 ${s * 0.9} C${-s * 1.6} ${-s * 0.2} ${-s * 0.6} ${-s * 1.3} 0 ${-s * 0.4} C${s * 0.6} ${-s * 1.3} ${s * 1.6} ${-s * 0.2} 0 ${s * 0.9}Z"/>`;
    default: return `<circle r="${s}"/>`;
  }
}

// Price tag: dots in rows of five plus the numeral (readable without reading words).
export function priceTag(price, big) {
  const dots = price <= 20 ? price : 0;
  const rows = Math.ceil(dots / 5), w = 120, h = 56 + rows * 20;
  return `<g ${O}><path d="M${-w / 2} ${-h / 2} H${w / 2 - 14} L${w / 2} ${-h / 2 + 14} V${h / 2} H${-w / 2}Z" fill="#fff6c2"/><circle cx="${w / 2 - 16}" cy="${-h / 2 + 14}" r="5" fill="#fff"/>
    ${T(price, -h / 2 + 40, 38)}
    ${Array.from({ length: dots }, (_, i) => `<circle cx="${-40 + (i % 5) * 20}" cy="${-h / 2 + 60 + Math.floor(i / 5) * 20}" r="7" fill="#ffd65a" stroke-width="2"/>`).join('')}</g>`;
}

export function food(kind, opts = {}) { const f = FOOD[kind]; if (f) return f(opts); if (PROPS[kind]) return PROPS[kind](opts); return FOOD.strawberry(); }
export const COIN_VALUE = { coin1: 1, coin5: 5, coin10: 10 };
