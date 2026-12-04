// [child]'s Dollhouse art: the cut-away house shell (rooms, roof, windows, front door, garden)
// and movable furniture. Furniture is drawn standing on y=0 (its floor line) and centred on x=0.
import { INK, star } from '../../art/characters.js';
const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

// Rooms in stage coordinates (inner box; floor = y1).
export const ROOMS = {
  bedroom: { x0: 280, x1: 920, y0: 84, y1: 296, name: 'bedroom', wall: '#e9dcff' },
  playroom: { x0: 280, x1: 594, y0: 316, y1: 530, name: 'playroom', wall: '#fff3c4' },
  bathroom: { x0: 606, x1: 920, y0: 316, y1: 530, name: 'bathroom', wall: '#d9f3ff' },
  kitchen: { x0: 280, x1: 594, y0: 550, y1: 764, name: 'kitchen', wall: '#ffe0e9' },
  living: { x0: 606, x1: 920, y0: 550, y1: 764, name: 'living room', wall: '#dff5e3' },
  garden: { x0: 262, x1: 938, y0: 790, y1: 930, name: 'garden', wall: null },
};
export const WALLS = ['#e9dcff', '#fff3c4', '#d9f3ff', '#ffe0e9', '#dff5e3', '#ffd8b8', '#ffffff', '#c9e7ff', '#f9c6dc'];
export function roomAt(x, y) { for (const [id, r] of Object.entries(ROOMS)) if (x >= r.x0 - 8 && x <= r.x1 + 8 && y >= r.y0 - 30 && y <= r.y1 + 30) return id; return null; }

const wallpaper = (id, color) => `<pattern id="wp-${id}" patternUnits="userSpaceOnUse" width="40" height="40"><rect width="40" height="40" fill="${color}"/><circle cx="10" cy="10" r="3" fill="#fff" opacity=".6"/><circle cx="30" cy="30" r="3" fill="#fff" opacity=".6"/></pattern>`;
const win = (x, y, w, h, night, open) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="8" fill="${night ? '#2b2a5f' : '#bfe6ff'}" ${O}/>
  ${night ? star(-w / 5, -h / 6, 6, '#fff6a8', 'stroke="none"') + `<circle cx="${w / 5}" cy="${-h / 6}" r="9" fill="#fff6c2"/>` : `<circle cx="${w / 5}" cy="${-h / 6}" r="10" fill="#ffd65a"/>`}
  <path d="M0 ${-h / 2} V${h / 2} M${-w / 2} 0 H${w / 2}" stroke="#fff" stroke-width="5"/>
  <g class="curtain-l" style="transform-box:fill-box;transform-origin:0 0;transition:transform .6s;${open ? 'transform:scaleX(.35)' : ''}"><path d="M${-w / 2 - 6} ${-h / 2 - 8} H0 Q-10 0 0 ${h / 2 + 8} H${-w / 2 - 6}Z" fill="#ff9fc4" ${O}/></g>
  <g class="curtain-r" style="transform-box:fill-box;transform-origin:100% 0;transition:transform .6s;${open ? 'transform:scaleX(.35)' : ''}"><path d="M${w / 2 + 6} ${-h / 2 - 8} H0 Q10 0 0 ${h / 2 + 8} H${w / 2 + 6}Z" fill="#ff9fc4" ${O}/></g></g>`;

export function drawHouse(walls = {}, night = false, st = {}) {
  const room = (id) => { const r = ROOMS[id]; return `<rect x="${r.x0}" y="${r.y0}" width="${r.x1 - r.x0}" height="${r.y1 - r.y0}" fill="url(#wp-${id})"/><rect x="${r.x0}" y="${r.y1 - 14}" width="${r.x1 - r.x0}" height="14" fill="#e3b072" opacity=".8"/>`; };
  const indoor = ['bedroom', 'playroom', 'bathroom', 'kitchen', 'living'];
  return `<defs>${indoor.map((id) => wallpaper(id, walls[id] || ROOMS[id].wall)).join('')}</defs>
  <g ${O}>
    <path d="M240 78 L600 -60 L960 78Z" fill="#ff7aa8"/><path d="M300 56 L600 -40 L900 56" fill="none" stroke="#ffb3cf" stroke-width="10"/>
    <rect x="690" y="-40" width="50" height="80" fill="#c98d5e"/>
    <circle cx="600" cy="20" r="26" fill="${night ? '#2b2a5f' : '#bfe6ff'}"/>${star(600, 20, 12, '#ffd65a', 'stroke-width="3"')}
    <rect x="262" y="74" width="676" height="702" rx="6" fill="#fff6ea"/>
  </g>
  ${indoor.map(room).join('')}
  <g ${O} fill="none">
    <rect x="262" y="74" width="676" height="702" rx="6" stroke-width="10" stroke="#c98d5e"/>
    <path d="M262 306 H938 M262 540 H938 M600 306 V776" stroke="#c98d5e" stroke-width="12"/>
  </g>
  ${win(420, 170, 110, 90, night, st.curtains)}${win(800, 170, 110, 90, night, st.curtains)}${win(860, 640, 80, 80, night, st.curtains)}
  <g transform="translate(600 776)"><rect x="-500" y="0" width="1000" height="300" fill="${night ? '#4c8f63' : '#8ee6a8'}"/><path d="M-500 0 H500" stroke="#5fb877" stroke-width="10"/></g>
  <g ${O}>${[300, 360, 420, 480, 540, 660, 720, 780, 840, 900].map((x) => `<path d="M${x} 950 V900 l8 -12 l8 12 V950" fill="#fff"/>`).join('')}<path d="M262 920 H938" stroke="#fff" stroke-width="8"/></g>`;
}
export const HOTSPOTS = {
  curtains: [[420, 170], [800, 170], [860, 640]], // tap to open / close
};

// Movable furniture: k -> {name, draw(state), r, seat?: y offset for a doll sitting/lying, room}
const F = (name, draw, o = {}) => ({ name, draw, r: 70, ...o });
export const FURN = {
  bed: F('bed', () => `<g ${O}><rect x="-80" y="-60" width="18" height="60" rx="6" fill="#c98d5e"/><rect x="62" y="-44" width="18" height="44" rx="6" fill="#c98d5e"/><rect x="-74" y="-36" width="150" height="26" rx="10" fill="#fff"/><rect x="-36" y="-48" width="112" height="30" rx="12" fill="#c9a7f5"/><ellipse cx="-50" cy="-42" rx="20" ry="10" fill="#fff"/></g>`, { seat: -36, act: 'sleep' }),
  sofa: F('sofa', () => `<g ${O}><rect x="-72" y="-62" width="144" height="40" rx="16" fill="#ff9fc4"/><rect x="-80" y="-36" width="160" height="30" rx="12" fill="#ffb3cf"/><rect x="-86" y="-50" width="24" height="44" rx="10" fill="#ff9fc4"/><rect x="62" y="-50" width="24" height="44" rx="10" fill="#ff9fc4"/><path d="M-70 -6 v6 M70 -6 v6" stroke-width="6"/></g>`, { seat: -30, act: 'sit' }),
  chair: F('chair', () => `<g ${O}><rect x="-22" y="-86" width="44" height="46" rx="8" fill="#ffd65a"/><rect x="-26" y="-44" width="52" height="12" rx="5" fill="#ffb27a"/><path d="M-20 -32 V0 M20 -32 V0" stroke-width="6"/></g>`, { seat: -40, act: 'sit', r: 50 }),
  table: F('table', () => `<g ${O}><rect x="-56" y="-54" width="112" height="14" rx="6" fill="#e3b072"/><path d="M-44 -40 V0 M44 -40 V0" stroke-width="7"/><path d="M-10 -54 v-14 h20 v14" fill="#fff"/></g>`),
  lamp: F('lamp', (on) => `<g ${O}>${on ? '<ellipse cx="0" cy="-90" rx="70" ry="60" fill="#fff6a8" opacity=".55" stroke="none"/>' : ''}<path d="M0 -70 V-6" stroke-width="5"/><ellipse cy="-4" rx="20" ry="6" fill="#c98d5e"/><path d="M-26 -70 L-16 -110 H16 L26 -70Z" fill="${on ? '#fff6a8' : '#ffd1e3'}"/></g>`, { toggle: true, sfx: 'click', on: 'The lamp is on!', off: 'The lamp is off.' }),
  tv: F('TV', (on) => `<g ${O}><rect x="-50" y="-26" width="100" height="26" rx="4" fill="#c98d5e"/><rect x="-56" y="-100" width="112" height="72" rx="10" fill="#4a3a4c"/><rect x="-48" y="-92" width="96" height="56" rx="6" fill="${on ? '#9fdcff' : '#2a2232'}"/>
    ${on ? '<g><path d="M-48 -44 H48 V-36 H-48Z" fill="#8ee6a8" stroke="none"/><circle cx="-30" cy="-52" r="9" fill="#ff6fa5" stroke-width="2.5"><animate attributeName="cx" values="-30;30;-30" dur="2.4s" repeatCount="indefinite"/><animate attributeName="cy" values="-52;-78;-52;-78;-52" dur="1.2s" repeatCount="indefinite"/></circle><circle cx="22" cy="-80" r="6" fill="#ffd65a" stroke="none"/></g>' : ''}</g>`, { toggle: true, sfx: 'click', on: 'The TV shows a bouncing ball cartoon!', off: 'TV off.' }),
  radio: F('radio', (on) => `<g ${O}><rect x="-34" y="-46" width="68" height="44" rx="10" fill="#ff5a6e"/><circle cx="-12" cy="-24" r="12" fill="#fff"/><circle cx="-12" cy="-24" r="5" fill="${INK}"/><rect x="6" y="-36" width="20" height="8" rx="3" fill="#fff"/><path d="M20 -46 L30 -66" />${on ? `<g class="rise" style="animation-duration:2s"><path transform="translate(20 -60) scale(.4)" d="M-12 24 a16 12 -20 1 1 0 .1Z M2 22 V-36 Q20 -26 28 -12" fill="${INK}"/></g>` : ''}</g>`, { toggle: true, sfx: 'click', r: 55, on: 'Music on the radio!', off: 'Radio off.' }),
  oven: F('oven', (on) => `<g ${O}><rect x="-46" y="-92" width="92" height="92" rx="8" fill="#e8eefc"/><rect x="-36" y="-60" width="72" height="44" rx="6" fill="${on ? '#ffb27a' : '#4a3a4c'}"/>${on ? '<rect x="-30" y="-54" width="60" height="32" rx="5" fill="#ffd65a" opacity=".6" stroke="none" class="glow-pulse"/>' : ''}${[-28, -8, 12, 30].map((x) => `<circle cx="${x}" cy="-78" r="5" fill="#9aa5b8"/>`).join('')}</g>`, { toggle: true, sfx: 'oven', on: 'The oven is warm. Yum!', off: 'Oven off.' }),
  fridge: F('fridge', (on) => `<g ${O}><rect x="-36" y="-150" width="72" height="150" rx="10" fill="#f3f7ff"/><path d="M-36 -98 H36" />${on ? '<rect x="-30" y="-92" width="60" height="86" fill="#fff6a8" stroke-width="3"/><circle cx="-12" cy="-30" r="10" fill="#ff5a6e" stroke-width="3"/><rect x="2" y="-56" width="18" height="30" rx="4" fill="#fff" stroke-width="3"/><path d="M-36 -98 L-70 -90 V-4 L-36 0" fill="#e8eefc"/>' : '<path d="M24 -88 V-60 M24 -136 V-112" stroke-width="5"/>'}</g>`, { toggle: true, sfx: 'door', on: 'The fridge is open. Milk, apples and juice!', off: 'Close the fridge.' }),
  sink: F('sink', (on) => `<g ${O}><rect x="-50" y="-60" width="100" height="60" rx="6" fill="#e3b072"/><rect x="-42" y="-70" width="84" height="16" rx="6" fill="#cfe8ff"/><path d="M-4 -70 V-96 H18 V-88" fill="none" stroke="#9aa5b8" stroke-width="7"/>${on ? '<g stroke="#5ab0ff" stroke-width="4"><path d="M18 -84 V-70"><animate attributeName="stroke-dasharray" values="2 4;4 2;2 4" dur=".3s" repeatCount="indefinite"/></path></g><circle cx="12" cy="-66" r="4" fill="#cfe8ff" stroke-width="2"/>' : ''}</g>`, { toggle: true, sfx: 'splash', on: 'The tap is on. Splish splash!', off: 'Turn off the tap to save water.' }),
  bath: F('bath', (on) => `<g ${O}>${on ? [-50, -20, 10, 40].map((x, i) => `<circle cx="${x}" cy="${-62 - (i % 2) * 14}" r="${14 + (i % 2) * 4}" fill="#fff" fill-opacity=".9"/>`).join('') : ''}<path d="M-80 -56 H80 V-30 Q80 -4 50 -4 H-50 Q-80 -4 -80 -30Z" fill="#fff"/><path d="M-60 -4 v8 M60 -4 v8" stroke-width="6"/><path d="M70 -56 V-84 H54" fill="none" stroke="#9aa5b8" stroke-width="6"/></g>`, { toggle: true, sfx: 'bubble', seat: -40, act: 'bath', on: 'Bubbles in the bath!', off: 'Bubbles all gone.' }),
  toilet: F('toilet', () => `<g ${O}><rect x="-14" y="-96" width="40" height="44" rx="6" fill="#fff"/><path d="M-30 -52 H40 Q40 -20 10 -16 L14 0 H-14 L-10 -16 Q-30 -20 -30 -52Z" fill="#fff"/></g>`, { r: 50 }),
  plant: F('plant', () => `<g ${O}><path d="M-22 -40 L-16 0 H16 L22 -40Z" fill="#e08a5a"/><g class="sway" style="transform-origin:50% 100%"><path d="M0 -40 Q-30 -70 -26 -96 Q-4 -80 0 -40 Q8 -90 30 -100 Q32 -66 0 -40" fill="#6fd38a"/></g></g>`, { r: 50 }),
  rug: F('rug', () => `<g ${O}><ellipse cy="-4" rx="80" ry="14" fill="#c9a7f5"/><ellipse cy="-4" rx="56" ry="8" fill="#ff9fc4" stroke-width="3"/></g>`),
  picture: F('picture', () => `<g ${O}><rect x="-36" y="-110" width="72" height="56" rx="4" fill="#bfe6ff" stroke="#c98d5e" stroke-width="6"/><path d="M-30 -60 L-8 -86 L6 -70 L16 -80 L30 -60Z" fill="#8ee6a8" stroke-width="3"/><circle cx="18" cy="-96" r="6" fill="#ffd65a" stroke-width="2"/></g>`, { r: 50 }),
  toybox: F('toy box', (on) => `<g ${O}>${on ? `<circle cx="-20" cy="-76" r="14" fill="#ff5a6e"><animate attributeName="cy" values="-76;-110;-76" dur=".9s" repeatCount="indefinite"/></circle>${star(18, -86, 14, '#ffd65a', 'stroke-width="3"')}` : ''}<rect x="-46" y="-56" width="92" height="56" rx="8" fill="#5ab0ff"/><path d="M-50 -56 H50" stroke-width="8" stroke="#2f7fd0"/>${star(0, -28, 12, '#ffd65a', 'stroke-width="3"')}</g>`, { toggle: true, sfx: 'boing', on: 'Toys! A ball and a star!', off: 'Tidy up the toys.' }),
  piano: F('piano', () => `<g ${O}><rect x="-60" y="-90" width="120" height="70" rx="8" fill="#4a3a4c"/><rect x="-54" y="-44" width="108" height="20" fill="#fff"/>${[-40, -22, -4, 14, 32].map((x) => `<rect x="${x}" y="-44" width="8" height="12" fill="${INK}" stroke="none"/>`).join('')}<path d="M-50 -20 V0 M50 -20 V0" stroke-width="7"/></g>`, { play: true }),
  books: F('bookshelf', () => `<g ${O}><rect x="-42" y="-130" width="84" height="130" rx="6" fill="#c98d5e"/><path d="M-42 -88 H42 M-42 -46 H42"/>${[['#ff5a6e', -34, -128], ['#5ab0ff', -20, -128], ['#ffd65a', -6, -128], ['#6fd38a', -34, -86], ['#c9a7f5', -20, -86], ['#ff9fc4', 0, -86], ['#ffa94d', -34, -44], ['#8cc8ff', -18, -44]].map(([c, x, y]) => `<rect x="${x}" y="${y + 6}" width="12" height="36" fill="${c}" stroke-width="2.5"/>`).join('')}</g>`),
  teddy: F('teddy bear', () => `<g ${O}><circle cx="-14" cy="-60" r="9" fill="#c98d5e"/><circle cx="14" cy="-60" r="9" fill="#c98d5e"/><circle cy="-48" r="18" fill="#e3b072"/><ellipse cy="-16" rx="20" ry="18" fill="#e3b072"/><circle cx="-6" cy="-50" r="2.5" fill="${INK}" stroke="none"/><circle cx="6" cy="-50" r="2.5" fill="${INK}" stroke="none"/></g>`, { r: 45, sfx: 'giggle' }),
  ball: F('ball', () => `<g ${O}><circle cy="-20" r="20" fill="#ff5a6e"/><path d="M-20 -20 H20 M0 -40 Q12 -20 0 0" fill="none" stroke="#fff" stroke-width="4"/></g>`, { r: 40, sfx: 'boing', bounce: true }),
  flowers: F('flowers', (st = 0) => `<g ${O}><rect x="-60" y="-18" width="120" height="18" rx="6" fill="#b07a52"/>${[-40, -12, 16, 42].map((x, i) => { const h = [10, 26, 44, 60][Math.min(3, st | 0)]; return `<path d="M${x} -16 V${-16 - h}" stroke="#4fae6a" stroke-width="5"/>${(st | 0) >= 2 ? `<circle cx="${x}" cy="${-16 - h}" r="${(st | 0) === 3 ? 13 : 8}" fill="${['#ff9fc4', '#ffd65a', '#c9a7f5', '#ff5a6e'][i]}"/>` : `<ellipse cx="${x + 6}" cy="${-14 - h}" rx="8" ry="4" fill="#6fd38a" stroke-width="2.5"/>`}`; }).join('')}</g>`, { grow: true, r: 70 }),
  door: F('door', (on) => `<g ${O}><rect x="-44" y="-150" width="88" height="150" rx="6" fill="#5a3d2b"/><rect x="-36" y="-142" width="72" height="142" fill="#ffe8a8" stroke-width="3"/><g style="transform-box:fill-box;transform-origin:0 50%;transition:transform .5s;${on ? 'transform:scaleX(.25)' : ''}"><rect x="-36" y="-142" width="72" height="142" rx="4" fill="#ff9fc4"/><rect x="-26" y="-130" width="52" height="50" rx="6" fill="#ffb3cf" stroke-width="3"/><circle cx="24" cy="-66" r="6" fill="#ffd65a" stroke-width="3"/></g></g>`, { toggle: true, sfx: 'door', on: 'The door is open. Hello, come in!', off: 'The door is closed.' }),
  swing: F('swing', () => `<g ${O}><path d="M-70 0 L-50 -170 M70 0 L50 -170 M-60 -170 H60" stroke="#c98d5e" stroke-width="10" fill="none"/><g class="swing-seat" style="transform-box:view-box;transform-origin:0 -170px"><path d="M-24 -170 V-50 M24 -170 V-50" stroke-width="3"/><rect x="-34" y="-54" width="68" height="12" rx="5" fill="#ff9fc4"/></g></g>`, { seat: -52, act: 'swing', swing: true }),
};
export const DRAWER = ['bed', 'sofa', 'chair', 'table', 'lamp', 'tv', 'radio', 'bath', 'sink', 'oven', 'fridge', 'plant', 'rug', 'picture', 'toybox', 'piano', 'books', 'teddy', 'ball', 'flowers', 'swing', 'door'];

export const DEFAULT_LAYOUT = [
  ['bed', 370, 296], ['lamp', 480, 296], ['teddy', 560, 296], ['rug', 680, 296], ['books', 860, 296], ['picture', 680, 200],
  ['toybox', 330, 530], ['piano', 450, 530], ['tv', 552, 530], ['sink', 664, 530], ['bath', 790, 530], ['toilet', 890, 530],
  ['fridge', 322, 764], ['oven', 412, 764], ['table', 506, 764], ['radio', 506, 710], ['door', 650, 764], ['sofa', 780, 764], ['plant', 888, 764],
  ['swing', 360, 900], ['flowers', 560, 906], ['flowers', 780, 906], ['ball', 900, 900],
];
