// Original pet characters for "My Little Pets": kitten, puppy, bunny, hamster, duckling.
// Each pet is a small rig drawn around (0,0) with the feet near y=110. Animated parts are wrapped
// so that each moving group rotates around its own local origin:
//   .pet-bounce (hop / shake / giggle), .pet-head (eat bob), .pet-ear-l/.pet-ear-r (twitch),
//   .pet-tail (wag), .eyes-open/.eyes-closed (blink, sleep), .m-closed/.m-open (+ .pet-tongue).
// The CSS that drives these classes lives in PET_CSS (injected by the place with css()).
import { INK } from '../../art/characters.js';

const O = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

export const PETS = {
  kitten: { name: 'kitten', fur: '#ffb27a', dark: '#f08a4b', belly: '#fff1e2', inner: '#ff9fc4', food: 'fish', foodName: 'fish', sound: 'meow', happy: 'purr', verb: 'purrs' },
  puppy: { name: 'puppy', fur: '#e8c08a', dark: '#9a6a44', belly: '#fff6e8', inner: '#c98a63', food: 'bone', foodName: 'a bone', sound: 'woof', happy: 'woof', verb: 'wags its tail' },
  bunny: { name: 'bunny', fur: '#f4efff', dark: '#c9b8ef', belly: '#ffffff', inner: '#ffb3d1', food: 'carrot', foodName: 'a carrot', sound: 'boing', happy: 'boing', verb: 'hops' },
  hamster: { name: 'hamster', fur: '#ffd29a', dark: '#e0a25e', belly: '#fff8ec', inner: '#ff9fc4', food: 'seeds', foodName: 'sunflower seeds', sound: 'squeak', happy: 'squeak', verb: 'wiggles its nose' },
  duckling: { name: 'duckling', fur: '#ffe066', dark: '#f3c22c', belly: '#fff3a8', inner: '#ffb347', food: 'peas', foodName: 'peas', sound: 'quack', happy: 'quack', verb: 'flaps its wings' },
};

// where accessories sit on each pet (head top, bow spot, neck)
export const ANCHORS = {
  kitten: { hat: [0, -150], bow: [-48, -118], collar: [0, -14] },
  puppy: { hat: [0, -146], bow: [-56, -112], collar: [0, -14] },
  bunny: { hat: [0, -138], bow: [-40, -150], collar: [0, -12] },
  hamster: { hat: [0, -112], bow: [-46, -96], collar: [0, 0] },
  duckling: { hat: [0, -150], bow: [-44, -128], collar: [0, -18] },
};

const eyes = (dx = 26, y = -78) => `<g class="eyes-open">${[-dx, dx].map((x) => `<g transform="translate(${x} ${y})"><g class="pet-eye"><ellipse rx="11" ry="14" fill="${INK}"/><circle cx="4" cy="-5" r="4.5" fill="#fff"/></g></g>`).join('')}</g>
  <g class="eyes-closed">${[-dx, dx].map((x) => `<path d="M${x - 11} ${y} Q${x} ${y + 9} ${x + 11} ${y}" fill="none" ${O}/>`).join('')}</g>`;
const mouth = (y = -50, tongue = '#ff7b9c') => `<g class="m-closed"><path d="M-12 ${y} Q-6 ${y + 8} 0 ${y} Q6 ${y + 8} 12 ${y}" fill="none" ${O}/></g>
  <g class="m-open"><path d="M-14 ${y} Q0 ${y + 26} 14 ${y}Z" fill="#7a3550" ${O}/><g class="pet-tongue"><path d="M-7 ${y + 8} Q0 ${y + 22} 7 ${y + 8}Z" fill="${tongue}"/></g></g>`;
const cheeks = (dx = 44, y = -58) => `<ellipse cx="${-dx}" cy="${y}" rx="11" ry="7" fill="#ff9fc4" opacity=".6"/><ellipse cx="${dx}" cy="${y}" rx="11" ry="7" fill="#ff9fc4" opacity=".6"/>`;

function body(p, { rx = 74, ry = 62, cy = 46 } = {}) {
  return `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" fill="${p.fur}" ${O}/><ellipse cx="0" cy="${cy + 10}" rx="${rx * 0.55}" ry="${ry * 0.62}" fill="${p.belly}"/>
    <ellipse cx="-36" cy="${cy + ry - 6}" rx="24" ry="14" fill="${p.fur}" ${O}/><ellipse cx="36" cy="${cy + ry - 6}" rx="24" ry="14" fill="${p.fur}" ${O}/>`;
}

const DRAW = {
  kitten: (p) => `
    <g transform="translate(60 70)"><g class="pet-tail"><path d="M0 0 Q60 -10 58 -70 Q56 -96 74 -104" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M0 0 Q60 -10 58 -70 Q56 -96 74 -104" fill="none" stroke="${p.fur}" stroke-width="14" stroke-linecap="round"/></g></g>
    ${body(p)}
    <g transform="translate(0 -6)"><g class="pet-head">
      <g transform="translate(-44 -112)"><g class="pet-ear-l"><path d="M0 0 L-14 -50 L30 -26Z" fill="${p.fur}" ${O}/><path d="M-2 -10 L-8 -36 L16 -22Z" fill="${p.inner}"/></g></g>
      <g transform="translate(44 -112)"><g class="pet-ear-r"><path d="M0 0 L14 -50 L-30 -26Z" fill="${p.fur}" ${O}/><path d="M2 -10 L8 -36 L-16 -22Z" fill="${p.inner}"/></g></g>
      <ellipse cx="0" cy="-70" rx="78" ry="64" fill="${p.fur}" ${O}/>
      <path d="M-16 -132 L-10 -112 M0 -134 V-112 M16 -132 L10 -112" stroke="${p.dark}" stroke-width="6" stroke-linecap="round"/>
      ${eyes()}${cheeks()}
      <path d="M-7 -62 H7 L0 -54Z" fill="#ff7b9c" ${O}/>
      <path d="M-40 -58 H-84 M-40 -50 L-80 -40 M40 -58 H84 M40 -50 L80 -40" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      ${mouth(-50)}
    </g></g>`,
  puppy: (p) => `
    <g transform="translate(62 50)"><g class="pet-tail"><path d="M0 0 Q30 -20 40 -62" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="M0 0 Q30 -20 40 -62" fill="none" stroke="${p.fur}" stroke-width="16" stroke-linecap="round"/></g></g>
    ${body(p)}
    <g transform="translate(0 -6)"><g class="pet-head">
      <ellipse cx="0" cy="-72" rx="76" ry="66" fill="${p.fur}" ${O}/>
      <ellipse cx="30" cy="-92" rx="22" ry="18" fill="${p.belly}" opacity=".9"/>
      <g transform="translate(-66 -112)"><g class="pet-ear-l"><path d="M0 0 Q-34 10 -26 70 Q-6 76 10 20Z" fill="${p.dark}" ${O}/></g></g>
      <g transform="translate(66 -112)"><g class="pet-ear-r"><path d="M0 0 Q34 10 26 70 Q6 76 -10 20Z" fill="${p.dark}" ${O}/></g></g>
      ${eyes(26, -82)}${cheeks(46, -56)}
      <ellipse cx="0" cy="-48" rx="34" ry="24" fill="${p.belly}" ${O}/>
      <ellipse cx="0" cy="-60" rx="12" ry="9" fill="${INK}"/>
      ${mouth(-44)}
    </g></g>`,
  bunny: (p) => `
    <g transform="translate(70 70)"><g class="pet-tail"><circle r="22" fill="#fff" ${O}/></g></g>
    ${body(p)}
    <g transform="translate(0 -6)"><g class="pet-head">
      <g transform="translate(-26 -120)"><g class="pet-ear-l"><path d="M0 0 Q-34 -70 -10 -112 Q14 -90 14 0Z" fill="${p.fur}" ${O}/><path d="M-2 -16 Q-20 -64 -8 -94 Q4 -70 4 -16Z" fill="${p.inner}"/></g></g>
      <g transform="translate(26 -120)"><g class="pet-ear-r"><path d="M0 0 Q34 -70 10 -112 Q-14 -90 -14 0Z" fill="${p.fur}" ${O}/><path d="M2 -16 Q20 -64 8 -94 Q-4 -70 -4 -16Z" fill="${p.inner}"/></g></g>
      <ellipse cx="0" cy="-70" rx="72" ry="62" fill="${p.fur}" ${O}/>
      ${eyes()}${cheeks()}
      <path d="M-8 -60 H8 L0 -52Z" fill="#ff7b9c" ${O}/>
      ${mouth(-48)}
      <rect x="-9" y="-46" width="18" height="12" rx="3" fill="#fff" stroke="${INK}" stroke-width="3"/>
    </g></g>`,
  hamster: (p) => `
    <ellipse cx="0" cy="34" rx="92" ry="78" fill="${p.fur}" ${O}/><ellipse cx="0" cy="54" rx="56" ry="50" fill="${p.belly}"/>
    <ellipse cx="-44" cy="104" rx="20" ry="12" fill="#ffb3d1" ${O}/><ellipse cx="44" cy="104" rx="20" ry="12" fill="#ffb3d1" ${O}/>
    <g transform="translate(70 80)"><g class="pet-tail"><ellipse rx="10" ry="7" fill="${p.fur}" ${O}/></g></g>
    <g transform="translate(0 10)"><g class="pet-head">
      <g transform="translate(-54 -84)"><g class="pet-ear-l"><circle r="22" fill="${p.fur}" ${O}/><circle r="12" fill="${p.inner}"/></g></g>
      <g transform="translate(54 -84)"><g class="pet-ear-r"><circle r="22" fill="${p.fur}" ${O}/><circle r="12" fill="${p.inner}"/></g></g>
      <ellipse cx="0" cy="-44" rx="76" ry="56" fill="${p.fur}" ${O}/>
      <ellipse cx="-44" cy="-26" rx="26" ry="20" fill="${p.belly}"/><ellipse cx="44" cy="-26" rx="26" ry="20" fill="${p.belly}"/>
      ${eyes(26, -56)}${cheeks(50, -34)}
      <ellipse cx="0" cy="-38" rx="8" ry="6" fill="#ff7b9c" ${O}/>
      ${mouth(-28)}
    </g></g>`,
  duckling: (p) => `
    <g transform="translate(66 40)"><g class="pet-tail"><path d="M0 0 L30 -22 L22 6Z" fill="${p.fur}" ${O}/></g></g>
    <path d="M-40 100 L-50 116 H-24Z M40 100 L30 116 H56Z" fill="#ffb347" ${O}/>
    <ellipse cx="0" cy="40" rx="76" ry="64" fill="${p.fur}" ${O}/>
    <g transform="translate(-60 30)"><g class="pet-ear-l"><path d="M0 0 Q-34 10 -20 44 Q4 40 10 10Z" fill="${p.dark}" ${O}/></g></g>
    <g transform="translate(60 30)"><g class="pet-ear-r"><path d="M0 0 Q34 10 20 44 Q-4 40 -10 10Z" fill="${p.dark}" ${O}/></g></g>
    <g transform="translate(0 -4)"><g class="pet-head">
      <ellipse cx="0" cy="-74" rx="66" ry="62" fill="${p.fur}" ${O}/>
      <path d="M-6 -136 Q0 -160 10 -138 Q18 -156 22 -132" fill="${p.fur}" ${O}/>
      ${eyes(24, -86)}${cheeks(42, -62)}
      <g class="m-closed"><path d="M-26 -62 Q0 -76 26 -62 Q0 -40 -26 -62Z" fill="#ffb347" ${O}/></g>
      <g class="m-open"><path d="M-26 -66 Q0 -82 26 -66 Q0 -60 -26 -66Z" fill="#ffb347" ${O}/><path d="M-22 -56 Q0 -60 22 -56 Q0 -34 -22 -56Z" fill="#ffb347" ${O}/></g>
    </g></g>`,
};

// accessories (drawn around their anchor)
export const OUTFITS = {
  hat: {
    party: `<path d="M-34 0 L0 -70 L34 0Z" fill="#c9a7f5" ${O}/><path d="M-20 -26 H20 M-12 -46 H12" stroke="#ffd65a" stroke-width="7"/><circle cy="-74" r="11" fill="#ff9fc4" ${O}/>`,
    crown: `<path d="M-40 0 L-44 -46 L-20 -24 L0 -56 L20 -24 L44 -46 L40 0Z" fill="#ffd65a" ${O}/><circle cy="-14" r="7" fill="#ff6fa5"/>`,
    sun: `<ellipse cy="-4" rx="66" ry="14" fill="#ffe680" ${O}/><path d="M-36 -6 Q-36 -50 0 -50 Q36 -50 36 -6Z" fill="#ffe680" ${O}/><path d="M-36 -14 H36" stroke="#ff9fc4" stroke-width="9"/>`,
  },
  bow: {
    pink: `<path d="M0 0 L-30 -18 L-30 18Z M0 0 L30 -18 L30 18Z" fill="#ff9fc4" ${O}/><circle r="9" fill="#ff6fa5" ${O}/>`,
    blue: `<path d="M0 0 L-30 -18 L-30 18Z M0 0 L30 -18 L30 18Z" fill="#8cc8ff" ${O}/><circle r="9" fill="#5ab0ff" ${O}/>`,
    yellow: `<path d="M0 0 L-30 -18 L-30 18Z M0 0 L30 -18 L30 18Z" fill="#ffe680" ${O}/><circle r="9" fill="#ffd65a" ${O}/>`,
  },
  collar: {
    red: `<path d="M-54 -6 Q0 18 54 -6 L54 8 Q0 32 -54 8Z" fill="#ff6b7d" ${O}/><circle cy="24" r="11" fill="#ffd65a" ${O}/>`,
    blue: `<path d="M-54 -6 Q0 18 54 -6 L54 8 Q0 32 -54 8Z" fill="#5ab0ff" ${O}/><circle cy="24" r="11" fill="#ffd65a" ${O}/>`,
    green: `<path d="M-54 -6 Q0 18 54 -6 L54 8 Q0 32 -54 8Z" fill="#6fd38a" ${O}/><path d="M0 14 L8 26 L0 38 L-8 26Z" fill="#fff" ${O}/>`,
  },
};

export function petArt(kind, outfit = {}) {
  const p = PETS[kind] || PETS.kitten;
  const a = ANCHORS[kind] || ANCHORS.kitten;
  const acc = (slot) => (outfit[slot] && OUTFITS[slot][outfit[slot]] ? `<g transform="translate(${a[slot][0]} ${a[slot][1]})">${OUTFITS[slot][outfit[slot]]}</g>` : '');
  // collar on the body, hat and bow move with the head
  const art = DRAW[kind] ? DRAW[kind](p) : DRAW.kitten(p);
  const withHead = art.replace(/(<g class="pet-head">)([\s\S]*)(<\/g><\/g>\s*)$/, (m, open, inner, close) => `${open}${inner}${acc('hat')}${acc('bow')}${close}`);
  return `<g class="pet pet-${kind}"><g class="pet-bounce"><ellipse cx="0" cy="118" rx="90" ry="14" fill="#000" opacity=".1" class="pet-shadow"/>${withHead}${acc('collar')}</g></g>`;
}

// foods and toys drawn for the pet place
export const PET_ITEMS = {
  fish: `<g ${O}><path d="M-40 0 Q-10 -30 26 0 Q-10 30 -40 0Z" fill="#8cc8ff"/><path d="M26 0 L46 -18 L46 18Z" fill="#8cc8ff"/><circle cx="-22" cy="-4" r="4" fill="${INK}" stroke="none"/></g>`,
  bone: `<g ${O}><path d="M-30 -8 H30 A12 12 0 1 1 36 8 A12 12 0 1 1 30 8 H-30 A12 12 0 1 1 -36 8 A12 12 0 1 1 -30 -8Z" fill="#fff6e8" transform="rotate(-15)"/></g>`,
  carrot: `<g ${O}><path d="M-8 -26 L8 -26 L0 40Z" fill="#ff9b42"/><path d="M0 -26 L-12 -46 M0 -26 L0 -50 M0 -26 L12 -46" stroke="#3fbf7f" stroke-width="7"/></g>`,
  seeds: `<g ${O}>${[[-14, 0], [6, -8], [18, 8], [-4, 12], [-20, -14]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="11" fill="${i % 2 ? '#8a7aa0' : '#5b4a72'}" transform="rotate(${i * 30} ${x} ${y})" stroke-width="3"/>`).join('')}</g>`,
  peas: `<g ${O}>${[[-16, 4], [0, -6], [16, 4], [-6, 14], [10, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#6fd38a" stroke-width="3"/>`).join('')}</g>`,
  water: `<g ${O}><path d="M-20 0 Q-20 -14 0 -34 Q20 -14 20 0 A20 20 0 0 1 -20 0Z" fill="#8cc8ff"/><path d="M-8 -6 Q-8 -14 -2 -20" fill="none" stroke="#fff" stroke-width="5"/></g>`,
  bowl: (color = '#ff9fc4', inside = '') => `<g ${O}>${inside ? `<g transform="translate(0 -22) scale(.75)">${inside}</g>` : ''}<path d="M-56 -10 H56 Q50 30 0 32 Q-50 30 -56 -10Z" fill="${color}"/><ellipse cy="-10" rx="56" ry="10" fill="#fff" opacity=".5"/></g>`,
  sponge: `<g ${O}><rect x="-40" y="-26" width="80" height="52" rx="14" fill="#ffe066"/><rect x="-40" y="10" width="80" height="16" rx="6" fill="#6fd38a"/><circle cx="-16" cy="-8" r="5" fill="#f3c22c" stroke="none"/><circle cx="12" cy="-12" r="4" fill="#f3c22c" stroke="none"/></g>`,
  shower: `<g ${O}><path d="M-6 -80 V-30" stroke-width="12" stroke="#b9c3d4"/><path d="M-6 -80 V-30" stroke-width="5" stroke="#dfe6f0"/><path d="M-44 -30 H32 Q30 0 -6 4 Q-42 0 -44 -30Z" fill="#dfe6f0"/>${[-30, -16, -2, 12].map((x) => `<circle cx="${x + 2}" cy="-10" r="3" fill="${INK}" stroke="none"/>`).join('')}</g>`,
  towel: `<g ${O}><rect x="-50" y="-34" width="100" height="68" rx="12" fill="#c9a7f5"/><path d="M-50 18 H50" stroke="#fff" stroke-width="7"/><path d="M-50 26 H50" stroke="#ff9fc4" stroke-width="5"/></g>`,
  brush: `<g ${O}><rect x="-14" y="10" width="28" height="56" rx="12" fill="#ff9fc4"/><rect x="-44" y="-26" width="88" height="40" rx="14" fill="#c9a7f5"/>${[-30, -15, 0, 15, 30].map((x) => `<path d="M${x} -26 V-44" stroke-width="4"/>`).join('')}</g>`,
  ball: `<g ${O}><circle r="34" fill="#ff6b7d"/><path d="M-34 0 Q0 18 34 0" fill="none" stroke="#fff" stroke-width="7"/><path d="M-12 -34 Q4 0 -12 34" fill="none" stroke="#ffd65a" stroke-width="7"/></g>`,
  squeaky: `<g ${O}><ellipse cy="10" rx="40" ry="30" fill="#ffe066"/><circle cx="22" cy="-18" r="22" fill="#ffe066"/><path d="M40 -18 L58 -12 L40 -8Z" fill="#ffb347"/><circle cx="28" cy="-22" r="4" fill="${INK}" stroke="none"/></g>`,
  bed: `<g ${O}><path d="M-130 -10 Q-130 -60 -90 -60 H90 Q130 -60 130 -10 V40 H-130Z" fill="#8cc8ff"/><path d="M-110 -10 Q0 -40 110 -10 V24 H-110Z" fill="#cfe8ff"/><rect x="-140" y="30" width="280" height="30" rx="14" fill="#5ab0ff"/></g>`,
  blanket: `<g ${O}><path d="M-120 -30 Q0 -50 120 -30 L116 40 H-116Z" fill="#ff9fc4"/>${[-70, -20, 30, 80].map((x) => `<circle cx="${x}" cy="0" r="8" fill="#fff" stroke="none"/>`).join('')}</g>`,
  drop: `<path d="M0 -14 Q10 0 0 10 Q-10 0 0 -14Z" fill="#8cc8ff" stroke="${INK}" stroke-width="2.5"/>`,
  zzz: `<text font-family="Baloo 2" font-weight="800" font-size="44" fill="#c9a7f5" stroke="${INK}" stroke-width="2">z</text>`,
};

export const PET_CSS = `
.pet .eyes-closed,.pet .m-open{display:none}
.pet.sleep .eyes-open,.pet.happy-eyes .eyes-open{display:none}.pet.sleep .eyes-closed,.pet.happy-eyes .eyes-closed{display:inline}
.pet.eat .m-open,.pet.open .m-open{display:inline}.pet.eat .m-closed,.pet.open .m-closed{display:none}
.pet .pet-eye{animation:pet-blink 4.2s infinite}
@keyframes pet-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.pet .pet-tail{animation:pet-sway 3s ease-in-out infinite}
@keyframes pet-sway{50%{transform:rotate(8deg)}}
.pet.wag .pet-tail{animation:pet-wag .28s ease-in-out infinite}
@keyframes pet-wag{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(20deg)}}
.pet .pet-ear-l{animation:pet-earl 5s ease-in-out infinite}.pet .pet-ear-r{animation:pet-earr 5.6s ease-in-out infinite}
@keyframes pet-earl{0%,88%,100%{transform:rotate(0)}92%{transform:rotate(-12deg)}}
@keyframes pet-earr{0%,84%,100%{transform:rotate(0)}89%{transform:rotate(12deg)}}
.pet.eat .pet-head{animation:pet-chew .4s ease-in-out infinite}
@keyframes pet-chew{50%{transform:translateY(10px) rotate(3deg)}}
.pet.eat .pet-tongue{animation:pet-lick .4s ease-in-out infinite}
@keyframes pet-lick{50%{transform:translateY(5px)}}
.pet.hop .pet-bounce{animation:pet-hop .5s ease-in-out infinite}
@keyframes pet-hop{50%{transform:translateY(-46px)}}
.pet.shake .pet-bounce{animation:pet-shake .16s linear infinite}
@keyframes pet-shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
.pet.giggle .pet-bounce{animation:pet-giggle .22s ease-in-out infinite}
@keyframes pet-giggle{0%,100%{transform:translateX(0) rotate(0)}50%{transform:translateX(6px) rotate(3deg)}}
.pet.purr .pet-bounce{animation:pet-purr .12s linear infinite}
@keyframes pet-purr{50%{transform:translate(1.5px,1px)}}
.pet.sleep .pet-bounce{animation:pet-breathe 2.6s ease-in-out infinite}
@keyframes pet-breathe{50%{transform:scale(1.03,.97)}}
.pet.sleep .pet-tail,.pet.sleep .pet-ear-l,.pet.sleep .pet-ear-r,.pet.sleep .pet-eye{animation:none}
.calm .pet .pet-bounce{animation-duration:1.2s!important}
`;
