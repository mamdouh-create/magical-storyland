// Animated environments. Authored in a 1200x900 stage; drawn from x=-500..1700
// so wide screens never show edges. Ambient motion uses CSS classes (see app.css).
import { star, INK } from './characters.js';
import { PROPS } from './props.js';
const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
const L = -500, W = 2200;

const sky = (id, top, bottom) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect x="${L}" y="-200" width="${W}" height="1300" fill="url(#${id})"/>`;
const cloud = (x, y, s = 1, dur = 80, delay = 0, fill = '#fff') => `<g class="drift" style="animation-duration:${dur}s;animation-delay:-${delay}s"><g transform="translate(${x} ${y}) scale(${s})" opacity=".95"><path d="M-80 20 Q-100 20 -96 0 Q-100 -30 -64 -28 Q-56 -62 -14 -54 Q14 -78 46 -48 Q92 -54 88 -16 Q110 6 82 20Z" fill="${fill}"/></g></g>`;
const clouds = (n = 5, y0 = 90, fill) => Array.from({ length: n }, (_, i) => cloud(-200 + i * 420, y0 + ((i * 53) % 140), 0.7 + ((i * 37) % 50) / 100, 70 + i * 13, i * 23, fill)).join('');
const hill = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const ground = (y, fill, top) => `<path d="M${L} ${y} Q100 ${y - 40} 600 ${y} T1700 ${y} V1100 H${L}Z" fill="${fill}"/>${top ? `<path d="M${L} ${y} Q100 ${y - 40} 600 ${y} T1700 ${y}" fill="none" stroke="${top}" stroke-width="10"/>` : ''}`;
const tinyFlowers = (y, n = 18, cols = ['#ff9fc4', '#ffd65a', '#c9a7f5', '#fff']) => Array.from({ length: n }, (_, i) => {
  const x = L + 80 + i * (W / n) + ((i * 71) % 60), yy = y + ((i * 37) % 80), c = cols[i % cols.length];
  return `<g transform="translate(${x} ${yy})"><g class="sway" style="animation-delay:-${i % 5}s"><path d="M0 0 V22" stroke="#4fae6a" stroke-width="4"/><circle cx="-6" cy="-2" r="7" fill="${c}"/><circle cx="6" cy="-2" r="7" fill="${c}"/><circle cy="-9" r="7" fill="${c}"/><circle cy="5" r="7" fill="${c}"/><circle r="5" fill="#ffd65a"/></g></g>`;
}).join('');
const tree = (x, y, s = 1, c1 = '#6fd38a', c2 = '#8ee6a8', delay = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 0 L-10 -120 L10 -120 L16 0Z" fill="#b07a52" ${O}/><g class="sway" style="animation-delay:-${delay}s;transform-origin:0 -120px"><circle cx="-50" cy="-150" r="56" fill="${c1}" ${O}/><circle cx="50" cy="-150" r="56" fill="${c1}" ${O}/><circle cy="-210" r="70" fill="${c2}" ${O}/><circle cx="-20" cy="-220" r="12" fill="#fff" opacity=".35"/></g></g>`;
const pine = (x, y, s = 1, snow) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-12" y="-30" width="24" height="40" fill="#b07a52" ${O}/><path d="M0 -240 L70 -110 L40 -110 L90 -30 L-90 -30 L-40 -110 L-70 -110Z" fill="#4fae7a" ${O}/>${snow ? '<path d="M0 -240 L28 -188 Q0 -176 -28 -188Z M-50 -128 Q0 -112 50 -128 L40 -110 L-40 -110Z" fill="#fff"/>' : ''}</g>`;
const butterflies = (n = 3) => Array.from({ length: n }, (_, i) => `<g class="flutter" style="animation-delay:-${i * 4}s;animation-duration:${14 + i * 3}s"><g transform="translate(${200 + i * 350} ${260 + (i % 2) * 120}) scale(.45)">${PROPS.butterfly({ color: ['#c9a7f5', '#ff9fc4', '#8cc8ff', '#ffd65a'][i % 4] })}</g></g>`).join('');
const birds = (n = 3) => Array.from({ length: n }, (_, i) => `<g class="drift" style="animation-duration:${40 + i * 9}s;animation-delay:-${i * 11}s"><path class="flap" d="M${i * 300} ${150 + i * 40} q14 -14 28 0 q14 -14 28 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`).join('');
const starsField = (n = 60, h = 600, big = false) => Array.from({ length: n }, (_, i) => {
  const x = L + ((i * 397) % W), y = (i * 173) % h, r = 2 + (i % 3);
  return big && i % 7 === 0 ? `<g class="twinkle" style="animation-delay:-${(i % 9) * 0.4}s">${star(x, y, 9, '#fff6c2', 'stroke="none"')}</g>` : `<circle class="twinkle" style="animation-delay:-${(i % 9) * 0.37}s" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
}).join('');
const sun = (x, y) => `<g transform="translate(${x} ${y}) scale(.9)">${PROPS.sun({})}</g>`;
const moonG = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="floaty"><circle r="90" fill="#fff6c2" opacity=".25"/>${PROPS.moon({})}</g></g>`;
const rainbowArc = (x, y, r, op = 0.55) => ['#ff8fb8', '#ffb27a', '#ffe17a', '#8fe3b0', '#8cc8ff', '#c3a2f5'].map((c, i) => `<path d="M${x - r + i * 18} ${y} A${r - i * 18} ${r - i * 18} 0 0 1 ${x + r - i * 18} ${y}" fill="none" stroke="${c}" stroke-width="18" opacity="${op}"/>`).join('');
const fishSchool = (n = 4) => Array.from({ length: n }, (_, i) => `<g class="swim" style="animation-duration:${22 + i * 6}s;animation-delay:-${i * 7}s"><g transform="translate(0 ${200 + i * 110}) scale(${0.45 + (i % 3) * 0.15}) scale(-1 1)">${PROPS.fish({ color: ['#ffa94d', '#ff9fc4', '#ffd65a', '#8cc8ff', '#b58cf0'][i % 5] })}</g></g>`).join('');
const bubbles = (n = 10) => Array.from({ length: n }, (_, i) => `<circle class="rise" style="animation-delay:-${(i * 1.3).toFixed(1)}s;animation-duration:${7 + (i % 4)}s" cx="${L + 200 + i * 210}" cy="900" r="${6 + (i % 4) * 4}" fill="#cfe8ff" fill-opacity=".35" stroke="#fff" stroke-width="3"/>`).join('');
const seaweed = (x, h, c = '#4fc39a', d = 0) => `<path class="sway" style="animation-delay:-${d}s;transform-origin:${x}px 900px" d="M${x} 900 Q${x - 30} ${900 - h / 3} ${x} ${900 - h / 1.6} Q${x + 30} ${900 - h * 0.85} ${x} ${900 - h}" fill="none" stroke="${c}" stroke-width="18" stroke-linecap="round"/>`;
const weather = (kind) => kind === 'rain' ? `<g class="rainfall">${Array.from({ length: 70 }, (_, i) => `<path style="animation-delay:-${(i * 0.13 % 1.2).toFixed(2)}s" d="M${L + ((i * 131) % W)} ${(i * 97) % 700} l-8 26" stroke="#8cc8ff" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>`
  : kind === 'snow' ? `<g class="snowfall">${Array.from({ length: 60 }, (_, i) => `<circle style="animation-delay:-${(i * 0.29 % 8).toFixed(2)}s;animation-duration:${6 + (i % 5)}s" cx="${L + ((i * 151) % W)}" cy="${(i * 83) % 800}" r="${4 + (i % 3) * 2}" fill="#fff"/>`).join('')}</g>`
  : kind === 'leaves' ? `<g class="snowfall">${Array.from({ length: 24 }, (_, i) => `<g style="animation-delay:-${(i * 0.7 % 9).toFixed(2)}s;animation-duration:${8 + (i % 4)}s"><ellipse cx="${L + ((i * 233) % W)}" cy="${(i * 61) % 700}" rx="12" ry="7" fill="${['#ffa94d', '#ff5a6e', '#ffd65a'][i % 3]}" stroke="${INK}" stroke-width="2"/></g>`).join('')}</g>` : '';

function castleBuilding(x, y, s = 1) {
  const tower = (tx, ty, w, h, roof) => `<rect x="${tx - w / 2}" y="${ty - h}" width="${w}" height="${h}" fill="#ffe3ee" ${O}/><path d="M${tx - w / 2 - 12} ${ty - h} L${tx} ${ty - h - w * 1.1} L${tx + w / 2 + 12} ${ty - h}Z" fill="${roof}" ${O}/>
    <path class="flag" d="M${tx} ${ty - h - w * 1.1} V${ty - h - w * 1.1 - 50} L${tx + 40} ${ty - h - w * 1.1 - 38} L${tx} ${ty - h - w * 1.1 - 26}" fill="#ffd65a" ${O}/>
    <path d="M${tx - 12} ${ty - h + 60} Q${tx} ${ty - h + 40} ${tx + 12} ${ty - h + 60} V${ty - h + 90} H${tx - 12}Z" fill="#8cc8ff" ${O}/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${tower(-200, 0, 90, 280, '#c9a7f5')}${tower(200, 0, 90, 280, '#c9a7f5')}
    <rect x="-160" y="-220" width="320" height="220" fill="#fff0f6" ${O}/>
    ${[-150, -100, -50, 0, 50, 100].map((bx) => `<rect x="${bx}" y="-244" width="34" height="26" fill="#fff0f6" ${O}/>`).join('')}
    ${tower(0, -200, 110, 180, '#ff9fc4')}
    <path d="M-50 0 V-90 Q-50 -140 0 -140 Q50 -140 50 -90 V0Z" fill="#c9a7f5" ${O}/><circle cx="30" cy="-60" r="6" fill="#ffd65a" ${O}/>
    ${star(0, -170, 16, '#ffd65a', O)}
    <circle cx="-100" cy="-150" r="18" fill="#8cc8ff" ${O}/><circle cx="100" cy="-150" r="18" fill="#8cc8ff" ${O}/>
  </g>`;
}

export const ENVIRONMENTS = {
  castle: (o) => `${sky('skyCastle', o.night ? '#3b2a6b' : '#ffd6ea', o.night ? '#7a5cb4' : '#fff3d6')}
    ${o.night ? starsField(50, 450, true) + moonG(1000, 140, 0.9) : sun(1050, 130) + rainbowArc(600, 620, 520, 0.35)}
    ${clouds(5, 80)}${birds(2)}
    ${hill(`M${L} 640 Q0 470 450 600 Q800 460 1200 590 Q1500 480 1700 560 V900 H${L}Z`, '#c9b8f0')}
    ${castleBuilding(600, 640, 0.95)}
    ${ground(720, '#8ee6a8', '#6fd38a')}
    <path d="M455 900 Q530 820 572 734 Q600 726 628 734 Q670 820 745 900Z" fill="#ffe9c7" ${O}/><g fill="#f5d6a8" opacity=".9"><ellipse cx="600" cy="760" rx="18" ry="6"/><ellipse cx="584" cy="800" rx="24" ry="8"/><ellipse cx="618" cy="846" rx="30" ry="9"/></g>
    ${tinyFlowers(760, 20)}${butterflies(2)}`,
  garden: (o) => `${sky('skyGarden', '#9fdcff', '#e6f8ff')}${sun(160, 130)}${clouds(4, 70)}${birds(2)}
    ${hill(`M${L} 620 Q200 500 600 600 Q1000 500 1700 600 V900 H${L}Z`, '#a7e9b9')}
    ${tree(-180, 650, 1.1)}${tree(1360, 640, 1.2, '#6fd38a', '#8ee6a8', 2)}
    <g>${Array.from({ length: 22 }, (_, i) => `<rect x="${L + 40 + i * 100}" y="560" width="40" height="120" rx="8" fill="#fff" ${O}/>`).join('')}<rect x="${L}" y="590" width="${W}" height="18" fill="#fff" ${O}/></g>
    ${ground(700, '#7fe0a0', '#5fcf88')}
    ${[[-60, 690, '#ff9fc4'], [120, 700, '#ffd65a'], [1080, 700, '#c9a7f5'], [1260, 690, '#ff5a6e']].map(([x, y, c], i) => `<g transform="translate(${x} ${y}) scale(1.4)"><g class="sway" style="animation-delay:-${i}s">${PROPS.flower({ color: c })}</g></g>`).join('')}
    ${tinyFlowers(770, 22)}${butterflies(3)}`,
  ocean: () => `${sky('skyOcean', '#7fe0e6', '#2a6fb0')}
    <g class="rays">${[0, 1, 2, 3, 4].map((i) => `<path d="M${-100 + i * 330} -50 L${-20 + i * 330} -50 L${120 + i * 330} 900 L${-60 + i * 330} 900Z" fill="#fff" opacity=".08" style="animation-delay:-${i}s"/>`).join('')}</g>
    ${fishSchool(5)}
    <path d="M${L} 780 Q0 740 400 780 T1200 770 T1700 780 V1100 H${L}Z" fill="#ffe3b8" ${O}/>
    ${seaweed(-200, 380, '#4fc39a', 0)}${seaweed(-120, 280, '#3fb08a', 1)}${seaweed(1280, 400, '#4fc39a', 2)}${seaweed(1360, 300, '#6fd38a', 3)}${seaweed(1440, 360, '#3fb08a', 1)}
    ${[[100, 800, '#ff9fc4'], [1100, 810, '#c9a7f5']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0 0 V-80 M0 -40 L-40 -90 M0 -50 L40 -100 M-20 -66 L-30 -110" stroke="${c}" stroke-width="18" stroke-linecap="round"/></g>`).join('')}
    <g transform="translate(260 830) scale(.6)">${PROPS.shell({})}</g><g transform="translate(960 840) scale(.55)">${PROPS.starfish({})}</g>
    ${bubbles(12)}`,
  beach: () => `${sky('skyBeach', '#8fd8ff', '#fff3d6')}${sun(1000, 140)}${clouds(4, 80)}${birds(3)}
    <rect x="${L}" y="520" width="${W}" height="200" fill="#4fc3e6"/>
    <g class="wave"><path d="M${L - 200} 560 ${Array.from({ length: 30 }, () => 'q40 -20 80 0 q40 20 80 0').join(' ')} V720 H${L - 200}Z" fill="#7fd8f0" opacity=".8"/></g>
    <g class="wave" style="animation-duration:5s;animation-direction:reverse"><path d="M${L - 200} 640 ${Array.from({ length: 30 }, () => 'q40 -14 80 0 q40 14 80 0').join(' ')} V720 H${L - 200}Z" fill="#a6e8f5" opacity=".8"/></g>
    <path d="M${L} 700 Q300 670 600 700 T1700 690 V1100 H${L}Z" fill="#ffe3b8" ${O}/>
    <g transform="translate(-160 720)"><path d="M0 0 Q20 -150 -10 -300" fill="none" stroke="#b07a52" stroke-width="26"/><g class="sway" style="transform-origin:-10px -300px">${[-60, -20, 20, 60].map((a) => `<path d="M-10 -300 Q${-10 + a * 2} ${-360 + Math.abs(a)} ${-10 + a * 3.4} ${-280 + Math.abs(a) * 0.6}" fill="none" stroke="#4fae6a" stroke-width="22" stroke-linecap="round"/>`).join('')}</g></g>
    <g transform="translate(1250 760)">${PROPS.umbrella({ color: '#ff9fc4' })}</g>
    <g transform="translate(320 800) scale(.5)">${PROPS.shell({ color: '#c9a7f5' })}</g><g transform="translate(860 810) scale(.5)">${PROPS.starfish({})}</g>`,
  sky: () => `${sky('skySky', '#9fd0ff', '#f3e6ff')}${rainbowArc(600, 700, 600, 0.6)}${clouds(7, 60)}
    ${[[-120, 640, 1.3], [600, 760, 1.8], [1300, 650, 1.3]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-160 30 Q-200 30 -192 0 Q-200 -50 -130 -46 Q-110 -110 -30 -96 Q20 -140 90 -90 Q180 -100 170 -30 Q210 10 150 30Z" fill="#fff" ${O}/></g>`).join('')}
    ${butterflies(2)}${birds(3)}`,
  forest: (o) => `${sky('skyForest', o.night ? '#24304f' : '#bfeedd', o.night ? '#3e5b6b' : '#f2fff4')}
    ${o.night ? starsField(40, 400) + moonG(950, 120, 0.8) : ''}
    ${[-300, 0, 250, 520, 820, 1100, 1400].map((x, i) => tree(x, 640 + (i % 2) * 20, 1.1 + (i % 3) * 0.15, o.autumn ? ['#ffa94d', '#ff7a5a', '#ffd65a'][i % 3] : '#4fae7a', o.autumn ? '#ffc07a' : '#6fd38a', i)).join('')}
    ${ground(720, o.night ? '#3e7a5e' : '#7fd08f', o.night ? '#356b52' : '#5fbf78')}
    <path d="M500 900 Q560 800 600 720 Q640 800 700 900Z" fill="#e8c99a" ${O}/>
    ${[[60, 780], [1150, 790], [300, 840]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><rect x="-8" y="-30" width="16" height="30" fill="#fff6e6" ${O}/><path d="M-36 -26 Q0 -70 36 -26Z" fill="${['#ff5a6e', '#c9a7f5', '#ff9fc4'][i]}" ${O}/><circle cx="-10" cy="-40" r="5" fill="#fff"/><circle cx="12" cy="-36" r="4" fill="#fff"/></g>`).join('')}
    ${Array.from({ length: 16 }, (_, i) => `<circle class="twinkle" style="animation-delay:-${i * 0.3}s" cx="${L + 200 + i * 130}" cy="${380 + ((i * 89) % 300)}" r="6" fill="#fff6a8"/>`).join('')}
    ${o.weather ? weather(o.weather) : ''}${o.night ? '' : butterflies(2)}`,
  bakery: () => `<rect x="${L}" y="-200" width="${W}" height="1300" fill="#ffe3ee"/>
    ${Array.from({ length: 24 }, (_, i) => `<rect x="${L + i * 100}" y="-200" width="50" height="900" fill="#ffd1e3"/>`).join('')}
    <g transform="translate(220 260)"><rect x="-130" y="-110" width="260" height="210" rx="14" fill="#cfefff" ${O}/>${cloud(0, -20, 0.6, 60)}<path d="M0 -110 V100 M-130 0 H130" stroke="${INK}" stroke-width="6"/></g>
    ${[-180, 640, 980].map((x) => `<g transform="translate(${x} 0)"><path d="M0 0 V70" stroke="${INK}" stroke-width="3"/><g class="swing" style="transform-origin:0 0"><path d="M-26 70 Q0 40 26 70Z" fill="#ffd65a" ${O}/><circle cy="78" r="10" fill="#fff6a8" class="twinkle"/></g></g>`).join('')}
    <g transform="translate(1100 330)"><rect x="-150" y="-180" width="300" height="380" rx="20" fill="#c9a7f5" ${O}/><rect x="-110" y="-60" width="220" height="150" rx="16" fill="#3b2340" ${O}/><rect class="glow-pulse" x="-100" y="-50" width="200" height="130" rx="12" fill="#ffa94d" opacity=".7"/>
      <circle cx="-80" cy="-130" r="14" fill="#fff" ${O}/><circle cx="-30" cy="-130" r="14" fill="#fff" ${O}/></g>
    <g transform="translate(620 300)"><rect x="-240" y="-8" width="480" height="20" fill="#e3b072" ${O}/><rect x="-240" y="-148" width="480" height="20" fill="#e3b072" ${O}/>
      ${[-180, -90, 0, 90, 180].map((x, i) => `<g transform="translate(${x} -40) scale(.55)">${PROPS.cupcake({ color: ['#ff9fc4', '#c9a7f5', '#8cc8ff', '#ffd65a', '#6fd38a'][i] })}</g>`).join('')}
      ${[-150, -50, 50, 150].map((x, i) => `<g transform="translate(${x} -180) scale(.5)">${PROPS.cookie({})}</g>`).join('')}</g>
    <rect x="${L}" y="640" width="${W}" height="400" fill="#f7c9a8"/>
    ${Array.from({ length: 22 }, (_, i) => `<rect x="${L + i * 100}" y="640" width="100" height="400" fill="${i % 2 ? '#f0b892' : '#f7c9a8'}"/>`).join('')}
    <rect x="${L}" y="560" width="${W}" height="110" fill="#fff" ${O}/><rect x="${L}" y="550" width="${W}" height="24" fill="#ff9fc4" ${O}/>`,
  bedroom: () => `<rect x="${L}" y="-200" width="${W}" height="1300" fill="#5b4a8f"/>
    ${Array.from({ length: 30 }, (_, i) => star(L + 50 + i * 75, 60 + ((i * 47) % 500), 6, '#7d6bb5', 'stroke="none"')).join('')}
    <g transform="translate(600 290)"><rect x="-220" y="-190" width="440" height="330" rx="160" fill="#2b2160" ${O}/>
      <g clip-path="url(#winClip)">${starsField(30, 600).replace(/cx="(-?\d+)"/g, (m, x) => `cx="${(parseInt(x) % 440) - 220}"`).replace(/cy="(\d+)"/g, (m, y) => `cy="${(parseInt(y) % 330) - 190}"`)}</g>
      <defs><clipPath id="winClip"><rect x="-220" y="-190" width="440" height="330" rx="160"/></clipPath></defs>
      <g transform="translate(90 -80) scale(.8)"><g class="floaty">${PROPS.moon({})}</g></g>
      <path d="M0 -190 V140 M-220 -20 H220" stroke="${INK}" stroke-width="8"/>
      <path d="M-250 -200 Q-230 0 -260 160 L-200 160 Q-170 0 -200 -200Z" fill="#c9a7f5" ${O}/><path d="M250 -200 Q230 0 260 160 L200 160 Q170 0 200 -200Z" fill="#c9a7f5" ${O}/></g>
    <path d="M-100 40 Q600 140 1300 40" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>
    ${Array.from({ length: 14 }, (_, i) => `<circle class="twinkle" style="animation-delay:-${i * 0.4}s" cx="${-80 + i * 100}" cy="${40 + Math.sin(i / 13 * Math.PI) * 50 + 22}" r="9" fill="${['#ffd65a', '#ff9fc4', '#8cc8ff'][i % 3]}"/>`).join('')}
    <rect x="${L}" y="660" width="${W}" height="400" fill="#8a6fc2"/><ellipse cx="600" cy="800" rx="420" ry="70" fill="#a98fe0" ${O}/>
    <g transform="translate(-80 640) scale(1.3)">${PROPS.bed({})}</g><g transform="translate(1250 560) scale(1.2)">${PROPS.lamp({})}</g>`,
  space: (o) => `${sky('skySpace', '#1b1540', '#3b2a6b')}${starsField(110, 900, true)}
    <g class="shooting"><path d="M0 0 L120 40" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>
    <g transform="translate(1250 180)"><g class="floaty"><g transform="scale(1.2)">${PROPS.planet({ color: '#ff9fc4' })}</g></g></g>
    <g transform="translate(-200 260)"><g class="floaty" style="animation-delay:-2s">${PROPS.planet({ color: '#8cc8ff' })}</g></g>
    ${o.moonSurface === false ? `<g transform="translate(600 900)"><circle r="320" fill="#5ab0ff" ${O}/><path d="M-200 -200 Q-100 -260 0 -200 Q60 -160 160 -230 Q220 -150 260 -120 Q100 -100 0 -140 Q-120 -80 -240 -150Z" fill="#6fd38a" ${O}/></g>`
    : `<path d="M${L} 720 Q200 660 600 700 T1700 690 V1100 H${L}Z" fill="#d9d4e6" ${O}/>${[[-100, 800, 60], [400, 760, 40], [900, 820, 70], [1350, 770, 45]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.35}" fill="#bdb6cf" ${O}/>`).join('')}`}`,
  classroom: (o) => `<rect x="${L}" y="-200" width="${W}" height="1300" fill="#d6f5ec"/>
    ${Array.from({ length: 22 }, (_, i) => `<path d="M${L + i * 100} 0 L${L + i * 100 + 50} 0 L${L + i * 100 + 25} 40Z" fill="${['#ff9fc4', '#ffd65a', '#8cc8ff', '#c9a7f5'][i % 4]}" ${O}/>`).join('')}
    <g transform="translate(600 300)"><rect x="-330" y="-180" width="660" height="340" rx="14" fill="#3f7a6a" stroke="#b07a52" stroke-width="18"/>
      <text y="${o.board && o.board.length > 10 ? 20 : 40}" text-anchor="middle" font-size="${o.board && o.board.length > 10 ? 64 : 120}" font-weight="800" fill="#fff" font-family="Baloo 2, Nunito, system-ui" class="chalk">${o.board || 'A B C'}</text></g>
    <g transform="translate(-120 280)"><rect x="-120" y="-120" width="240" height="220" rx="12" fill="#bfe6ff" ${O}/>${cloud(0, -30, 0.5, 50)}<path d="M0 -120 V100 M-120 -10 H120" stroke="${INK}" stroke-width="6"/></g>
    <g transform="translate(1300 240) scale(.9)">${PROPS.clock({ hour: o.hour ?? 9, minute: 0 })}</g>
    <rect x="${L}" y="640" width="${W}" height="400" fill="#f3d9b5"/>${Array.from({ length: 22 }, (_, i) => `<path d="M${L + i * 100} 640 V1000" stroke="#e3c39a" stroke-width="4"/>`).join('')}
    ${[[-150, 820], [1350, 820]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-90" y="-80" width="180" height="20" rx="6" fill="#ffb27a" ${O}/><path d="M-70 -60 V20 M70 -60 V20" stroke="${INK}" stroke-width="10"/></g>`).join('')}`,
  meadow: (o) => `${sky('skyMeadow', o.night ? '#33305f' : '#a8dcff', o.night ? '#6b5ba8' : '#fff6dc')}${o.night ? starsField(50, 400) + moonG(1050, 130, 0.8) : sun(1050, 130)}${clouds(4, 80)}${birds(2)}
    ${hill(`M${L} 620 Q100 480 500 600 Q900 500 1700 610 V900 H${L}Z`, o.autumn ? '#f3cf8e' : '#a7e9b9')}
    <g transform="translate(-160 640)"><rect x="-130" y="-170" width="260" height="170" fill="#ff7a7a" ${O}/><path d="M-150 -170 L0 -270 L150 -170Z" fill="#c9a7f5" ${O}/><rect x="-50" y="-110" width="100" height="110" fill="#fff" ${O}/><path d="M-50 -110 L50 0 M50 -110 L-50 0" stroke="${INK}" stroke-width="5"/></g>
    ${ground(700, o.autumn ? '#e8c27a' : (o.season === 'winter' ? '#f4f8ff' : '#8ee6a8'), o.autumn ? '#d9ab5e' : '#6fd38a')}
    <g transform="translate(1100 800)"><ellipse rx="260" ry="60" fill="#7fd8f0" ${O}/><ellipse class="ripple" rx="80" ry="18" fill="none" stroke="#fff" stroke-width="4"/><ellipse class="ripple" style="animation-delay:-1.5s" cx="-120" rx="60" ry="14" fill="none" stroke="#fff" stroke-width="4"/></g>
    ${tinyFlowers(760, 14)}${o.weather ? weather(o.weather) : butterflies(2)}`,
  stage: () => `<rect x="${L}" y="-200" width="${W}" height="1300" fill="#3b2a6b"/>
    <g class="spot"><path d="M200 -40 L60 900 L420 900Z" fill="#fff6c2" opacity=".12"/></g><g class="spot" style="animation-delay:-2s"><path d="M1000 -40 L800 900 L1160 900Z" fill="#ffd1e3" opacity=".12"/></g>
    ${starsField(40, 500, true)}
    <path d="M${L} -100 Q${L + 300} 400 ${L + 140} 900 L${L} 900Z M1700 -100 Q1400 400 1560 900 L1700 900Z" fill="#ff6fa5" ${O}/>
    <path d="M-200 -60 Q600 120 1400 -60 V-200 H-200Z" fill="#ff6fa5" ${O}/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${-150 + i * 190}" cy="${-20 + Math.sin(i / 8 * Math.PI) * 70}" r="12" fill="#ffd65a" ${O}/>`).join('')}
    <rect x="${L}" y="700" width="${W}" height="400" fill="#c9a7f5" ${O}/>${Array.from({ length: 22 }, (_, i) => `<rect x="${L + i * 100}" y="700" width="100" height="400" fill="${i % 2 ? '#b58cf0' : '#c9a7f5'}"/>`).join('')}
    ${Array.from({ length: 6 }, (_, i) => `<g class="rise" style="animation-duration:${9 + i}s;animation-delay:-${i * 1.6}s"><g transform="translate(${-100 + i * 260} 900) scale(.5)">${PROPS.note({})}</g></g>`).join('')}`,
  snow: () => `${sky('skySnow', '#b9d8ff', '#f4f8ff')}${clouds(4, 70, '#f1f5ff')}
    ${hill(`M${L} 620 Q200 480 600 600 Q1000 480 1700 600 V900 H${L}Z`, '#e6efff')}
    ${pine(-220, 660, 1.2, true)}${pine(-40, 640, 0.9, true)}${pine(1260, 650, 1.3, true)}${pine(1460, 660, 1, true)}
    ${ground(710, '#fbfdff', '#dfe9fb')}<g transform="translate(1080 760)">${PROPS.snowman({})}</g>${weather('snow')}`,
  home: () => `<rect x="${L}" y="-200" width="${W}" height="1300" fill="#fff0d6"/>
    ${Array.from({ length: 44 }, (_, i) => `<circle cx="${L + 25 + i * 50}" cy="${(i % 2) * 40 + 60}" r="6" fill="#ffd1a8"/>`).join('')}
    <g transform="translate(250 290)"><rect x="-150" y="-130" width="300" height="250" rx="12" fill="#bfe6ff" ${O}/>${sun(60, -50).replace('scale(.9)', 'scale(.5)')}${cloud(-40, 0, 0.5, 60)}<path d="M0 -130 V120 M-150 -5 H150" stroke="${INK}" stroke-width="6"/></g>
    <g transform="translate(900 250)"><rect x="-90" y="-70" width="180" height="140" rx="8" fill="#fff" ${O}/><path d="M-70 40 L-20 -20 L20 20 L40 0 L70 40Z" fill="#8ee6a8" ${O}/>${sun(40, -30).replace('scale(.9)', 'scale(.3)')}</g>
    <rect x="${L}" y="640" width="${W}" height="400" fill="#e3b88a"/>${Array.from({ length: 22 }, (_, i) => `<path d="M${L + i * 100} 640 V1000" stroke="#d3a878" stroke-width="4"/>`).join('')}
    <ellipse cx="600" cy="800" rx="380" ry="60" fill="#ffc6dc" ${O}/>
    <g transform="translate(1300 620)"><rect x="-160" y="-120" width="320" height="120" rx="30" fill="#8cc8ff" ${O}/><rect x="-190" y="-60" width="380" height="90" rx="26" fill="#a6d6ff" ${O}/><rect x="-170" y="20" width="20" height="40" fill="${INK}"/><rect x="150" y="20" width="20" height="40" fill="${INK}"/></g>`,
  bathroom: () => `<rect x="${L}" y="-200" width="${W}" height="1300" fill="#e3f6ff"/>
    ${Array.from({ length: 22 }, (_, i) => Array.from({ length: 7 }, (_, j) => `<rect x="${L + i * 100 + 4}" y="${j * 100 + 4}" width="92" height="92" rx="6" fill="${(i + j) % 2 ? '#d1efff' : '#e8f8ff'}"/>`).join('')).join('')}
    <g transform="translate(600 300)"><ellipse rx="160" ry="190" fill="#cfe8ff" stroke="#ffd65a" stroke-width="14"/><path d="M-60 -100 Q-40 -130 0 -136" stroke="#fff" stroke-width="10" fill="none" opacity=".8"/></g>
    <g transform="translate(600 560)"><path d="M-220 0 H220 Q210 120 0 130 Q-210 120 -220 0Z" fill="#fff" ${O}/><path d="M-10 0 V-60 Q-10 -80 30 -80 H50" fill="none" stroke="#b9b4c0" stroke-width="16" stroke-linecap="round"/></g>
    <g transform="translate(860 520) scale(.8)">${PROPS.soap({})}</g><g transform="translate(330 500) scale(.8)">${PROPS.cup({ color: '#ff9fc4' })}</g>
    <rect x="${L}" y="700" width="${W}" height="400" fill="#c9e7f5"/>
    ${Array.from({ length: 10 }, (_, i) => `<g class="rise" style="animation-duration:${8 + i % 3}s;animation-delay:-${i * 0.9}s"><g transform="translate(${-200 + i * 180} 900) scale(${0.5 + (i % 3) * 0.3})">${PROPS.bubble({})}</g></g>`).join('')}`,
};
export const ENV_NAMES = Object.keys(ENVIRONMENTS);

export function drawEnvironment(name, opts = {}) {
  const f = ENVIRONMENTS[name] || ENVIRONMENTS.castle;
  let s = f(opts);
  if (opts.weather && !['forest', 'meadow', 'snow'].includes(name)) s += weather(opts.weather);
  if (opts.night && !['castle', 'forest', 'meadow', 'bedroom', 'space'].includes(name)) s += `<rect x="${L}" y="-200" width="${W}" height="1300" fill="#1b1540" opacity=".45"/>${starsField(40, 400)}`;
  return s;
}
