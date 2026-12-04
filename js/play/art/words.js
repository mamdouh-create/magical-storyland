// Art for the literacy & routine games (word train, rhyme frogs, sentences, story cards, routines).
// Same style as art/props.js: drawn around (0,0), ink outline.
import { star, INK } from '../../art/characters.js';
import { PROPS } from '../../art/props.js';
const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const FONT = 'font-family="Baloo 2, Nunito, system-ui" font-weight="800"';
export const txt = (t, size = 56, y = 0, fill = INK) => `<text y="${y + size * 0.34}" text-anchor="middle" font-size="${size}" ${FONT} fill="${fill}" stroke="none">${t}</text>`;

// ---- letter / word pieces ----
export const tile = (t, color = '#ffd65a') => `<g ${O}><rect x="-52" y="-52" width="104" height="104" rx="18" fill="${color}"/><rect x="-42" y="-42" width="84" height="84" rx="12" fill="none" stroke-width="3" opacity=".4"/>${txt(t, t.length > 1 ? 50 : 62)}</g>`;
export const slot = (t = '', filled = false) => `<g ${O}><rect x="-56" y="-56" width="112" height="112" rx="18" fill="${filled ? '#fff6c2' : '#fff'}" stroke-dasharray="${filled ? '' : '12 9'}"/>${t ? txt(t, t.length > 1 ? 50 : 62) : ''}</g>`;
export const letterCar = (t, color = '#ff9fc4') => `<g ${O}><rect x="-62" y="-50" width="124" height="74" rx="12" fill="${color}"/><circle cx="-36" cy="32" r="16" fill="${INK}"/><circle cx="36" cy="32" r="16" fill="${INK}"/><circle cx="-36" cy="32" r="5" fill="#fff" stroke="none"/><circle cx="36" cy="32" r="5" fill="#fff" stroke="none"/><rect x="-44" y="-40" width="88" height="56" rx="10" fill="#fff"/>${t ? txt(t, t.length > 1 ? 44 : 52, -12) : ''}</g>`;
export const emptyCar = (color = '#8cc8ff') => `<g ${O}><path d="M-64 -46 H64 L60 24 H-60Z" fill="${color}"/><rect x="-50" y="-36" width="100" height="50" rx="8" fill="#fff" fill-opacity=".55" stroke-dasharray="9 7"/><circle cx="-36" cy="32" r="16" fill="${INK}"/><circle cx="36" cy="32" r="16" fill="${INK}"/><path d="M64 0 H80" stroke-width="6"/></g>`;
export const engine = () => `<g ${O}><rect x="-80" y="-44" width="150" height="70" rx="12" fill="#ff6fa5"/><rect x="-72" y="-112" width="66" height="70" rx="10" fill="#ff6fa5"/><rect x="-62" y="-100" width="46" height="34" rx="6" fill="#cfe8ff"/><path d="M28 -44 L24 -92 L56 -92 L50 -44" fill="#ffd65a"/><path d="M70 -20 L92 26 H70Z" fill="#ffd65a"/><circle cx="-46" cy="34" r="20" fill="${INK}"/><circle cx="34" cy="34" r="20" fill="${INK}"/><circle cx="-46" cy="34" r="7" fill="#fff" stroke="none"/><circle cx="34" cy="34" r="7" fill="#fff" stroke="none"/>${star(-6, -10, 14, '#ffd65a', 'stroke-width="3"')}</g>`;
export const puff = () => `<g ${O} stroke-width="3"><circle r="22" fill="#fff"/><circle cx="18" cy="-8" r="16" fill="#fff"/><circle cx="-16" cy="-6" r="14" fill="#fff"/></g>`;
export const rail = (w) => `<g ${O}><rect x="${-w / 2}" y="-6" width="${w}" height="12" rx="4" fill="#b07a52"/>${Array.from({ length: Math.round(w / 60) }, (_, i) => `<rect x="${-w / 2 + 10 + i * 60}" y="-2" width="30" height="16" rx="3" fill="#8a5a3b" stroke-width="2.5"/>`).join('')}</g>`;
export const wordCloud = (t, w) => { w = w || Math.max(170, t.length * 30 + 80); const h = 104; return `<g ${O}><path d="M${-w / 2 + 20} ${h / 2 - 6} Q${-w / 2 - 14} ${h / 2 - 6} ${-w / 2} 8 Q${-w / 2 - 6} ${-h / 2 + 4} ${-w / 2 + 40} ${-h / 2 + 12} Q${-w / 4} ${-h / 2 - 20} 0 ${-h / 2 + 2} Q${w / 4} ${-h / 2 - 20} ${w / 2 - 40} ${-h / 2 + 12} Q${w / 2 + 6} ${-h / 2 + 4} ${w / 2} 8 Q${w / 2 + 14} ${h / 2 - 6} ${w / 2 - 20} ${h / 2 - 6}Z" fill="#fff"/>${txt(t, 48, 4)}</g>`; };
export const wordLabel = (t, color = '#fff') => { const w = Math.max(110, t.length * 30 + 44); return `<g ${O}><rect x="${-w / 2}" y="-40" width="${w}" height="80" rx="24" fill="${color}"/><circle cx="${-w / 2 + 16}" cy="0" r="5" fill="${INK}" stroke="none" opacity=".3"/>${txt(t, 46, -2)}</g>`; };
export const frame = (w, h, color = '#fff', label = '') => `<g ${O}><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="22" fill="${color}" stroke-dasharray="${color === '#fff' ? '14 10' : ''}"/>${label ? `<g transform="translate(0 ${h / 2 + 28})">${txt(label, 30)}</g>` : ''}</g>`;
// a picture card: inner markup drawn in a viewBox; vb = 'x y w h'
export const card = (inner, vb = '-100 -75 200 150', w = 200, h = 150, bg = '#fff') => `<g ${O}><rect x="${-w / 2 - 8}" y="${-h / 2 - 8}" width="${w + 16}" height="${h + 16}" rx="20" fill="${bg}"/>
  <svg x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" overflow="hidden"><rect x="-2000" y="-2000" width="4000" height="4000" fill="${bg}" stroke="none"/>${inner}</svg>
  <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" fill="none"/></g>`;
export const cardBack = (w = 150, h = 180) => `<g ${O}><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="22" fill="#c9a7f5"/><rect x="${-w / 2 + 12}" y="${-h / 2 + 12}" width="${w - 24}" height="${h - 24}" rx="14" fill="#b58cf0" stroke-width="3"/>${star(0, 0, 30, '#ffd65a', 'stroke-width="3"')}${star(-w / 4, -h / 4, 10, '#fff', 'stroke-width="2"')}${star(w / 4, h / 4, 10, '#fff', 'stroke-width="2"')}</g>`;
export const cardFace = (inner, w = 150, h = 180) => `<g ${O}><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="22" fill="#fff"/></g>${inner}`;
export const lilyPad = (inner = '') => `<g ${O}><path d="M0 0 L87 -14 A90 54 0 1 0 87 14Z" fill="#6fd38a"/><path d="M-50 10 Q0 -10 40 20" fill="none" stroke-width="3" opacity=".5"/><circle cx="-60" cy="-26" r="10" fill="#ff9fc4" stroke-width="3"/></g>${inner}`;
export const speech = (w = 220, h = 170) => `<g ${O}><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="40" fill="#fff"/><path d="M-20 ${h / 2 - 2} L-40 ${h / 2 + 34} L10 ${h / 2 - 2}" fill="#fff"/></g>`;
export const pondWater = (w = 900, h = 640) => `<g ${O}><ellipse rx="${w / 2}" ry="${h / 2}" fill="#7fd0f0"/><ellipse rx="${w / 2 - 40}" ry="${h / 2 - 40}" fill="#8fdaf5" stroke="none"/>${[[-200, -120], [160, 60], [-60, 180], [260, -180]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><ellipse class="ripple" style="animation-delay:-${i}s" rx="40" ry="14" fill="none" stroke="#fff" stroke-width="3"/></g>`).join('')}</g>`;
export const punct = (p) => `<g ${O}><circle r="50" fill="#ffd65a"/>${txt(p, 84, -6)}</g>`;

// ---- extra word pictures (digraphs and blends) ----
export const W = {
  ship: () => `<g ${O}><path d="M-64 6 H64 L46 40 H-46Z" fill="#5ab0ff"/><rect x="-30" y="-24" width="60" height="30" rx="4" fill="#fff"/><rect x="-6" y="-46" width="14" height="24" fill="#ff5a6e"/><circle cx="-14" cy="-10" r="5" fill="#cfe8ff" stroke-width="2.5"/><circle cx="12" cy="-10" r="5" fill="#cfe8ff" stroke-width="2.5"/></g>`,
  chick: () => `<g ${O}><ellipse cy="14" rx="36" ry="32" fill="#ffd65a"/><circle cy="-26" r="24" fill="#ffd65a"/><circle cx="-8" cy="-30" r="4" fill="${INK}" stroke="none"/><circle cx="8" cy="-30" r="4" fill="${INK}" stroke="none"/><path d="M-6 -20 L0 -12 L6 -20Z" fill="#ffa94d"/><path d="M-10 44 v10 M10 44 v10" stroke="#ffa94d" stroke-width="5"/></g>`,
  moth: () => `<g ${O}><path d="M0 -10 Q-60 -60 -56 0 Q-50 30 0 10Z M0 -10 Q60 -60 56 0 Q50 30 0 10Z" fill="#e3d3c2"/><ellipse cy="0" rx="9" ry="30" fill="#b07a52"/><path d="M-4 -28 L-16 -48 M4 -28 L16 -48" fill="none" stroke-width="3"/><circle cx="-30" cy="-8" r="7" fill="#c9a7f5" stroke-width="2"/><circle cx="30" cy="-8" r="7" fill="#c9a7f5" stroke-width="2"/></g>`,
  bath: () => `<g ${O}><path d="M-64 -6 H64 V14 Q64 46 30 46 H-30 Q-64 46 -64 14Z" fill="#fff"/><path d="M-40 46 L-46 58 M40 46 L46 58" stroke-width="6"/><path d="M-54 -14 V-50 Q-54 -62 -40 -60" fill="none" stroke-width="6"/>${[[-20, -16], [4, -24], [26, -14], [-2, -10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#cfe8ff" fill-opacity=".8" stroke-width="2.5"/>`).join('')}</g>`,
  crab: () => `<g ${O}><ellipse cy="8" rx="44" ry="28" fill="#ff7a5a"/><path d="M-40 -6 L-60 -30 M40 -6 L60 -30" stroke-width="6"/><path d="M-70 -44 Q-56 -24 -50 -36 Q-48 -50 -70 -44Z M70 -44 Q56 -24 50 -36 Q48 -50 70 -44Z" fill="#ff7a5a"/><path d="M-30 30 L-44 46 M-14 34 L-20 50 M14 34 L20 50 M30 30 L44 46" stroke-width="4"/><circle cx="-12" cy="-4" r="5" fill="${INK}" stroke="none"/><circle cx="12" cy="-4" r="5" fill="${INK}" stroke="none"/><path d="M-8 12 q8 6 16 0" fill="none" stroke-width="3"/></g>`,
  flag: () => `<g ${O}><path d="M-34 60 V-56" stroke-width="7"/><path d="M-32 -54 Q0 -66 22 -54 Q44 -42 60 -54 V0 Q44 12 22 0 Q0 -12 -32 0Z" fill="#ff5a6e"/>${star(14, -28, 12, '#fff', 'stroke-width="2.5"')}</g>`,
  drum: () => PROPS.drum({}),
  clap: () => `<g ${O}>${PROPS.hand({}).replace('<g ', '<g transform="translate(-24 0) rotate(-14)" ')}${PROPS.hand({}).replace('<g ', '<g transform="translate(24 0) rotate(14) scale(-1 1)" ')}</g>`,
};

// ---- story & routine pictures (each fits a 200x150 card, centered) ----
const soil = `<path d="M-100 40 Q0 24 100 40 V80 H-100Z" fill="#b07a52" stroke="${INK}" stroke-width="4"/>`;
const sunSmall = (x, y, s = 0.5) => `<g transform="translate(${x} ${y}) scale(${s})">${PROPS.sun({})}</g>`;
const at = (x, y, s, markup) => `<g transform="translate(${x} ${y}) scale(${s})">${markup}</g>`;
export const PIC = {
  // plant story
  seedSoil: () => `${sunSmall(60, -40, 0.4)}${soil}${at(0, 34, 1, PROPS.seed({}))}`,
  watering: () => `${soil}<g ${O}><path d="M-60 -50 H0 L10 -20 H-50Z" fill="#8cc8ff"/><path d="M10 -36 L50 -50" stroke-width="7"/></g>${[[50, -30], [62, -6], [44, 12]].map(([x, y]) => at(x, y, 0.35, PROPS.raindrop({}))).join('')}`,
  sprout: () => `${sunSmall(60, -40, 0.4)}${soil}<g ${O}><path d="M0 40 Q-4 10 0 -6" fill="none" stroke="#5fb877" stroke-width="6"/><ellipse cx="-14" cy="0" rx="14" ry="7" fill="#6fd38a" transform="rotate(25 -14 0)"/><ellipse cx="14" cy="-8" rx="14" ry="7" fill="#6fd38a" transform="rotate(-25 14 -8)"/></g>`,
  bloom: () => `${sunSmall(-60, -40, 0.4)}${at(0, -10, 0.75, PROPS.plant({ stage: 3 }))}`,
  // cake story
  ingredients: () => `${at(-50, 10, 0.9, PROPS.egg({}))}${at(0, 20, 0.7, PROPS.egg({}))}<g ${O}><rect x="30" y="-30" width="50" height="70" rx="8" fill="#fff"/><path d="M30 -10 H80" stroke-width="3"/></g>${txtSmall('flour', 55, 20)}`,
  mixing: () => `<g ${O}><path d="M-60 -10 H60 Q56 50 0 52 Q-56 50 -60 -10Z" fill="#cfe8ff"/><ellipse cy="-10" rx="60" ry="14" fill="#fff3c4"/><path d="M10 -6 L44 -58" stroke="#b07a52" stroke-width="8"/></g>`,
  oven: () => `<g ${O}><rect x="-70" y="-56" width="140" height="112" rx="12" fill="#e8e3ee"/><rect x="-54" y="-26" width="108" height="66" rx="8" fill="#ffb27a"/><rect x="-40" y="-14" width="80" height="40" rx="6" fill="#ffd9a8"/><circle cx="-40" cy="-42" r="7" fill="#ff5a6e"/><circle cx="-16" cy="-42" r="7" fill="#ffd65a"/></g>`,
  cakeDone: () => at(0, 10, 0.95, PROPS.cake({ candles: 5 })),
  // rain story
  rainCloud: () => `${at(0, -20, 0.9, `<g ${O}><path d="M-60 20 Q-80 20 -76 0 Q-80 -26 -50 -24 Q-44 -54 -10 -46 Q14 -66 38 -40 Q74 -44 70 -12 Q88 8 64 20Z" fill="#9aa5b8"/></g>`)}${[[-40, 40], [0, 50], [40, 40]].map(([x, y]) => at(x, y, 0.35, PROPS.raindrop({}))).join('')}`,
  boots: () => `<g ${O}><path d="M-60 -40 H-24 V20 H0 V44 H-60Z" fill="#ffd65a"/><path d="M10 -40 H46 V20 H70 V44 H10Z" fill="#ffd65a"/></g>`,
  umbrellaWalk: () => `${at(0, -10, 0.9, PROPS.umbrella({ color: 'pink' }))}${[[-80, -40], [80, -30], [-70, 30], [76, 34]].map(([x, y]) => at(x, y, 0.3, PROPS.raindrop({}))).join('')}`,
  rainbow: () => `${['#ff5a6e', '#ffa94d', '#ffd65a', '#6fd38a', '#5ab0ff', '#b58cf0'].map((c, i) => `<path d="M${-90 + i * 12} 50 A${90 - i * 12} ${90 - i * 12} 0 0 1 ${90 - i * 12} 50" fill="none" stroke="${c}" stroke-width="12"/>`).join('')}${sunSmall(70, -40, 0.35)}`,
  // snowman story
  snowfall: () => `<rect x="-120" y="-90" width="240" height="180" fill="#dbe9ff" stroke="none"/>${[[-60, -40], [0, -10], [50, -50], [70, 20], [-30, 30], [-80, 10]].map(([x, y]) => at(x, y, 0.4, PROPS.snowflake({}))).join('')}`,
  snowballs: () => `<rect x="-120" y="-90" width="240" height="180" fill="#dbe9ff" stroke="none"/><path d="M-120 40 Q0 20 120 40 V90 H-120Z" fill="#fff" stroke="${INK}" stroke-width="4"/><g ${O}><circle cx="-36" cy="26" r="34" fill="#fff"/><circle cx="40" cy="34" r="24" fill="#fff"/></g>`,
  snowStack: () => `<rect x="-120" y="-90" width="240" height="180" fill="#dbe9ff" stroke="none"/><path d="M-120 40 Q0 20 120 40 V90 H-120Z" fill="#fff" stroke="${INK}" stroke-width="4"/><g ${O}><circle cy="24" r="34" fill="#fff"/><circle cy="-30" r="24" fill="#fff"/></g>`,
  snowmanDone: () => `<rect x="-120" y="-90" width="240" height="180" fill="#dbe9ff" stroke="none"/>${at(0, 4, 0.75, PROPS.snowman({}))}${at(0, -58, 0.45, PROPS.hat({ color: 'purple' }))}`,
  // party story
  invite: () => `<g ${O}><rect x="-60" y="-40" width="120" height="80" rx="8" fill="#fff6c2"/><path d="M-60 -40 L0 6 L60 -40" fill="none"/></g>${at(40, -36, 0.4, PROPS.heart({ color: 'pink' }))}`,
  balloons: () => `${at(-40, -6, 0.6, PROPS.balloon({ color: 'red' }))}${at(10, -16, 0.6, PROPS.balloon({ color: 'blue' }))}${at(56, -2, 0.6, PROPS.balloon({ color: 'yellow' }))}`,
  candles: () => at(0, 14, 0.95, PROPS.cake({ candles: 4, color: 'purple' })),
  gift: () => `${at(0, 10, 0.95, PROPS.present({}))}${at(-60, -40, 0.3, PROPS.sparkles({}))}`,
  // routines
  wakeup: () => `${at(-50, -40, 0.4, PROPS.sun({}))}${at(10, 30, 0.55, PROPS.bed({}))}`,
  brushTeeth: () => `<g ${O}><path d="M-46 -20 Q-46 -50 -20 -46 Q0 -40 20 -46 Q46 -50 46 -20 Q46 20 28 46 Q18 54 12 30 Q0 10 -12 30 Q-18 54 -28 46 Q-46 20 -46 -20Z" fill="#fff"/></g>${at(40, -48, 0.6, PROPS.toothbrush({}))}`,
  getDressed: () => `<g ${O}><path d="M-30 -50 L-70 -24 L-54 4 L-40 -4 V54 H40 V-4 L54 4 L70 -24 L30 -50 Q0 -30 -30 -50Z" fill="#ff9fc4"/>${star(0, 10, 16, '#ffd65a', 'stroke-width="3"')}</g>`,
  breakfast: () => `<g ${O}><path d="M-64 -4 H64 Q60 50 0 52 Q-60 50 -64 -4Z" fill="#8cc8ff"/><ellipse cy="-4" rx="64" ry="14" fill="#fff3c4"/>${[-30, -6, 18, 36].map((x, i) => `<circle cx="${x}" cy="${-6 + (i % 2) * 4}" r="7" fill="#ffb27a" stroke-width="2"/>`).join('')}<path d="M30 -10 L60 -56" stroke="#b9c3d4" stroke-width="8"/></g>`,
  schoolBag: () => `<g ${O}><rect x="-46" y="-40" width="92" height="96" rx="20" fill="#5ab0ff"/><path d="M-26 -40 Q-26 -64 0 -64 Q26 -64 26 -40" fill="none" stroke-width="6"/><rect x="-30" y="6" width="60" height="34" rx="8" fill="#ffd65a"/></g>`,
  water: () => `<g ${O}><path d="M-50 -40 H20 Q40 -40 40 -20 V-6 H24 V-20 H-50Z" fill="#b9c3d4"/><rect x="-16" y="-56" width="20" height="16" rx="4" fill="#ff5a6e"/></g>${[[32, 10], [30, 34], [34, 56]].map(([x, y]) => at(x, y, 0.32, PROPS.raindrop({}))).join('')}`,
  soapUp: () => `${at(0, 10, 1, PROPS.soap({}))}${[[-50, -40], [-20, -56], [30, -50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#cfe8ff" fill-opacity=".7" stroke="${INK}" stroke-width="2.5"/>`).join('')}`,
  scrub: () => `${at(-20, 10, 0.8, PROPS.hand({}))}${at(26, 0, 0.8, PROPS.hand({}).replace('<g ', '<g transform="scale(-1 1)" '))}${[[-60, -50], [0, -64], [56, -44], [70, 20], [-70, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff" fill-opacity=".8" stroke="${INK}" stroke-width="2.5"/>`).join('')}`,
  rinse: () => `${at(0, -40, 0.7, `<g ${O}><path d="M-60 -20 H10 Q30 -20 30 0 V10 H14 V0 H-60Z" fill="#b9c3d4"/></g>`)}<g stroke="#5ab0ff" stroke-width="6" stroke-linecap="round"><path d="M-10 -24 V10 M2 -24 V14 M14 -24 V8"/></g>${at(0, 40, 0.6, PROPS.hand({}))}`,
  dry: () => `<g ${O}><path d="M-50 -50 H50 V50 Q30 40 0 50 Q-30 40 -50 50Z" fill="#ffd1e3"/><path d="M-50 -30 H50 M-50 30 H50" stroke="#ff9fc4" stroke-width="6"/></g>`,
  bathTime: () => `${at(0, 10, 1.3, W.bath())}`,
  pajamas: () => `<g ${O}><path d="M-30 -50 L-64 -30 L-50 -4 L-38 -12 V30 H38 V-12 L50 -4 L64 -30 L30 -50 Q0 -36 -30 -50Z" fill="#8cc8ff"/>${[[-14, -16], [16, 0], [-8, 18]].map(([x, y]) => star(x, y, 8, '#fff6a8', 'stroke-width="2"')).join('')}</g>`,
  storyBook: () => `${at(0, 4, 1.2, PROPS.book({ color: '#fff6c2' }))}${at(60, -50, 0.3, PROPS.star({}))}`,
  sleep: () => `<rect x="-120" y="-90" width="240" height="180" fill="#3b2a6b" stroke="none"/>${at(-56, -40, 0.4, PROPS.moon({}))}${at(10, 34, 0.55, PROPS.bed({}))}${star(60, -50, 8, '#fff6a8')}${star(20, -60, 6, '#fff6a8')}`,
  lunch: () => `<g ${O}><path d="M-60 -10 L60 -10 L54 24 H-54Z" fill="#f0c88a"/><path d="M-62 -14 Q0 -40 62 -14" fill="#f0c88a"/><path d="M-58 -10 H58" stroke="#6fd38a" stroke-width="8"/><path d="M-56 0 H56" stroke="#ff5a6e" stroke-width="6"/></g>`,
  dinner: () => `<g ${O}><ellipse cy="10" rx="70" ry="30" fill="#fff"/><ellipse cy="6" rx="46" ry="18" fill="#e8f4ff" stroke-width="3"/>${at(-14, 0, 0.3, PROPS.carrot({}))}<circle cx="16" cy="4" r="10" fill="#6fd38a" stroke-width="3"/></g>`,
};
function txtSmall(t, x, y) { return `<text x="${x}" y="${y}" text-anchor="middle" font-size="16" ${FONT} fill="${INK}" stroke="none">${t}</text>`; }
export function picArt(key) { return PIC[key] ? PIC[key]() : W[key] ? W[key]() : ''; }

// Picture for a word: digraph/blend art here, otherwise the shared word bank (art/extra.js + props).
import { extraProp, WORD_ART } from './extra.js';
import { drawProp } from '../../art/props.js';
export function wordPic(word) {
  if (W[word]) return W[word]();
  const a = WORD_ART[word]; if (!a) return '';
  return extraProp(a[0], a[1] || {}) ?? drawProp(a[0], a[1] || {});
}
export const SOUND = { sh: 'shh', ch: 'ch', th: 'th', ck: 'kuh', ll: 'lll', ar: 'ar' };
