// Hidden Object Adventures (story link: The Missing Crown).
// Bella gives a spoken clue ("The crown is behind the purple curtain"). Every hiding place opens
// when tapped: doors swing, curtains slide, chests and pots lift their lids, bushes shrink, things
// slide out from under beds. Find the thing the clue describes.
// The scene engine (hidingSpot, seek) is exported and reused by the Magical Treasure Hunt place.
import { INK } from '../../art/characters.js';
import { css } from '../kit.js';
import { drawProp } from '../../art/props.js';
import { animal } from '../art/animals.js';

css('hidden-objects', `
.ho-thing { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .45s .12s cubic-bezier(.2,1.5,.4,1); }
.ho-cover, .ho-cl, .ho-cr, .ho-lid { transform-box: fill-box; transition: transform .5s cubic-bezier(.3,1.3,.5,1); }
.ho-door .ho-cover { transform-origin: 0% 50%; }
.ho-door.ho-open .ho-cover { transform: scaleX(.12); }
.ho-curtain .ho-cl { transform-origin: 0% 50%; } .ho-curtain .ho-cr { transform-origin: 100% 50%; }
.ho-curtain.ho-open .ho-cl, .ho-curtain.ho-open .ho-cr { transform: scaleX(.18); }
.ho-chest .ho-thing, .ho-pot .ho-thing, .ho-box .ho-thing, .ho-drawer .ho-thing { transform: translateY(30px) scale(.2); }
.ho-chest .ho-lid { transform-origin: 0% 100%; }
.ho-chest.ho-open .ho-lid { transform: rotate(-35deg) translate(-10px, -12px); }
.ho-pot .ho-lid, .ho-box .ho-lid { transform-origin: 50% 100%; }
.ho-pot.ho-open .ho-lid, .ho-box.ho-open .ho-lid { transform: translate(-40px, -50px) rotate(-30deg); }
.ho-chest.ho-open .ho-thing, .ho-pot.ho-open .ho-thing, .ho-box.ho-open .ho-thing, .ho-drawer.ho-open .ho-thing { transform: translateY(-78px) scale(1); }
.ho-drawer .ho-cover { transform-origin: 50% 0%; }
.ho-drawer.ho-open .ho-cover { transform: translateY(26px) scaleY(1.06); }
.ho-bush .ho-cover { transform-origin: 50% 100%; }
.ho-bush.ho-open .ho-cover { transform: translateY(46px) scale(.5); }
.ho-bed .ho-thing { transform: translate(0, 0) scale(.6); }
.ho-bed.ho-open .ho-thing { transform: translate(118px, 30px) scale(1); }
.ho-rug .ho-cover { transform-origin: 0% 100%; }
.ho-rug.ho-open .ho-cover { transform: translate(-30px, -10px) rotate(-12deg) scaleY(.4); }
.ho-thing.ho-sparkle { animation: hoFound 1s ease-in-out 2; }
@keyframes hoFound { 50% { transform: translateY(-90px) scale(1.15); } }
`);

const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const HIT = (r = 80) => `<circle r="${r}" fill="#fff" fill-opacity="0.001"/>`;
export const COLOR = { red: '#ff5a6e', blue: '#5ab0ff', green: '#6fd38a', yellow: '#ffd65a', purple: '#b58cf0', pink: '#ff9fc4', orange: '#ffb03d', brown: '#b07a52' };
// small "window" marks for doors (shape clues)
const mark = (shape, c = '#fff6c2') => ({
  circle: `<circle cy="-40" r="20" fill="${c}"/>`, square: `<rect x="-20" y="-60" width="40" height="40" fill="${c}"/>`,
  triangle: `<path d="M0 -64 L24 -20 L-24 -20Z" fill="${c}"/>`, star: `<path d="M0 -66 L7 -50 L24 -49 L11 -38 L15 -21 L0 -30 L-15 -21 L-11 -38 L-24 -49 L-7 -50Z" fill="${c}"/>`,
  heart: `<path d="M0 -22 C-28 -40 -20 -66 0 -54 C20 -66 28 -40 0 -22Z" fill="${c}"/>`,
}[shape] || '');
const flowers = (n) => Array.from({ length: n }, (_, i) => `<g transform="translate(${-48 + (96 / Math.max(1, n - 1)) * i * (n > 1 ? 1 : 0) + (n === 1 ? 48 : 0)} ${-50 + (i % 2) * 22})"><circle r="13" fill="#ff9fc4" stroke="${INK}" stroke-width="3"/><circle r="5" fill="#ffd65a"/></g>`).join('');
// the moving parts of each hiding place; `c` = main color
const COVERS = {
  door: (c, o) => `<g class="ho-cover" ${S}><rect x="-62" y="-170" width="124" height="190" rx="10" fill="${c}"/><circle cx="40" cy="-70" r="7" fill="#ffd65a"/><g transform="translate(0 -60)">${mark(o.shape)}</g></g>`,
  curtain: (c) => `<g ${S}><path d="M-90 -186 H90" stroke-width="9"/></g><g class="ho-cl" ${S}><path d="M-86 -180 H0 V24 Q-40 12 -86 24Z" fill="${c}"/></g><g class="ho-cr" ${S}><path d="M0 -180 H86 V24 Q40 12 0 24Z" fill="${c}"/></g>`,
  chest: (c) => `<g ${S}><rect x="-80" y="-60" width="160" height="80" rx="8" fill="${c}"/><rect x="-14" y="-50" width="28" height="26" rx="4" fill="#ffd65a"/></g><g class="ho-lid" ${S}><path d="M-84 -60 Q-84 -110 0 -110 Q84 -110 84 -60Z" fill="${c}"/><path d="M-84 -66 H84" stroke="#ffd65a" stroke-width="8"/></g>`,
  pot: (c) => `<g ${S}><path d="M-70 -60 L-58 20 H58 L70 -60Z" fill="${c}"/><path d="M-84 -50 h14 M70 -50 h14" stroke-width="9"/></g><g class="ho-lid" ${S}><path d="M-76 -62 Q0 -100 76 -62Z" fill="${c}"/><circle cy="-88" r="9" fill="${c}"/></g>`,
  box: (c, o) => `<g ${S}><rect x="-72" y="-70" width="144" height="90" rx="10" fill="${c}"/><g transform="translate(0 50) scale(.8)">${mark(o.shape, '#fff')}</g></g><g class="ho-lid" ${S}><rect x="-80" y="-88" width="160" height="24" rx="8" fill="${c}"/></g>`,
  drawer: (c) => `<g ${S}><rect x="-90" y="-80" width="180" height="100" rx="8" fill="#e3b072"/></g><g class="ho-cover" ${S}><rect x="-80" y="-66" width="160" height="70" rx="6" fill="${c}"/><rect x="-22" y="-38" width="44" height="12" rx="6" fill="#fff6c2"/></g>`,
  bush: (c, o) => `<g class="ho-cover" ${S}>${[[-70, -30, 56], [70, -30, 56], [-30, -80, 62], [34, -86, 60], [0, -20, 66]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}${o.flowers ? flowers(o.flowers) : ''}</g>`,
  bed: (c) => `<g ${S}><rect x="-130" y="-110" width="26" height="140" rx="8" fill="#b07a52"/><rect x="-110" y="-50" width="230" height="56" rx="12" fill="#fff"/><path d="M-60 -54 H120 V6 H-60Z" fill="${c}"/><ellipse cx="-80" cy="-62" rx="32" ry="18" fill="#fff"/><path d="M-110 6 V30 M110 6 V30" stroke-width="10"/></g>`,
  rug: (c) => `<g class="ho-cover" ${S}><ellipse cy="-14" rx="120" ry="40" fill="${c}"/><ellipse cy="-14" rx="86" ry="24" fill="none" stroke="#fff" stroke-width="5"/></g>`,
};
// things that can be hidden
export function thingArt(g, kind, o = {}) {
  if (kind === 'cat' || kind === 'kitten') return animal('kitten', o);
  if (['puppy', 'bird', 'frog', 'owl', 'rabbit', 'duck', 'squirrel', 'snail', 'crab', 'starfish', 'turtle'].includes(kind)) return animal(kind, o);
  if (kind === 'gem') return g.art('gem', { color: o.color || 'blue' });
  if (kind === 'piece') return `<g ${S}><path d="M-40 -34 H-8 Q-8 -50 6 -50 Q20 -50 20 -34 H40 V34 H-40Z" fill="#fff3c4"/><path d="M-26 -14 L-6 6 M-6 -14 L-26 6" stroke="#ff5a6e" stroke-width="7"/><path d="M8 10 Q20 -4 30 18" fill="none" stroke-dasharray="5 5"/></g>`;
  if (kind === 'coin') return g.art('coin', {});
  return g.art(kind, o);
}
// Build one hiding place. spec: {type, x, y, s, color, hides, thing opts, label, shape, flowers}
export function hidingSpot(g, spec) {
  const c = COLOR[spec.color] || spec.color || '#c9a7f5';
  const thing = spec.hides ? `<g class="ho-thing"><g transform="translate(0 ${spec.type === 'door' || spec.type === 'curtain' ? -60 : spec.type === 'bed' ? -10 : spec.type === 'bush' ? -40 : spec.type === 'rug' ? -20 : -20}) scale(${spec.thingScale || 0.8})">${thingArt(g, spec.hides, spec.thingOpts || {})}</g></g>` : '';
  const back = spec.type === 'door' ? `<rect x="-62" y="-170" width="124" height="190" rx="10" fill="#4a3a6a" ${S}/>` : spec.type === 'curtain' ? `<rect x="-86" y="-180" width="172" height="204" rx="8" fill="#a8d8ff" ${S}/>` : '';
  const sp = g.sprite(`${HIT(spec.type === 'door' || spec.type === 'curtain' ? 100 : 90)}<g transform="translate(0 ${spec.type === 'door' || spec.type === 'curtain' ? 70 : 30})">${back}${thing}${COVERS[spec.type](c, spec)}</g>`,
    { x: spec.x, y: spec.y, s: spec.s || 1, layer: spec.layer || 'mid', cls: 'ho-' + spec.type, r: 110, pop: true });
  Object.assign(sp, { spec, hides: spec.hides || null, label: spec.label || spec.type, open: false });
  return sp;
}
export function openSpot(g, sp) {
  if (sp.open) return;
  sp.open = true; sp.g.classList.add('ho-open');
  g.sfx({ door: 'door', curtain: 'whoosh', chest: 'magic', pot: 'click', box: 'pop', drawer: 'slide', bush: 'whoosh', bed: 'slide', rug: 'whoosh' }[sp.spec.type] || 'pop');
}
export function closeSpot(sp) { sp.open = false; sp.g.classList.remove('ho-open'); }
// The child taps hiding places until the one matching `want` (an id or predicate) is opened.
// Opening other places is allowed (they show what is inside) but counts as a gentle miss.
export async function seek(g, spots, o) {
  const isRight = typeof o.want === 'function' ? o.want : (sp) => sp === o.want;
  const tr = g.attempt(o.skill);
  g.__auto = () => ({ tap: spots.find((s) => isRight(s)) });
  for (;;) {
    const sp = await g.tap(spots.filter((s) => !s.done && (!s.open || isRight(s))));
    openSpot(g, sp); await g.wait(0.6);
    if (isRight(sp)) {
      sp.done = true; g.yes(sp); sp.g.querySelector('.ho-thing')?.classList.add('ho-sparkle'); spots.forEach((s) => s.glow(false));
      tr.done(o.detail || o.clue);
      return sp;
    }
    tr.miss(); g.sfx('gentle');
    const inside = sp.hides ? `I see ${o.nameOf ? o.nameOf(sp.hides) : 'something'} in there, but` : 'Empty! And';
    if (tr.misses === 1) await g.say(o.who, `${inside} listen to the clue again: ${o.clue}`, { expr: 'thinking', ar: o.ar });
    else { tr.assist(); spots.filter((s) => isRight(s)).forEach((s) => s.glow(true)); await g.say(o.who, o.guide || 'Try the glowing one!'); }
    setTimeout(() => { if (!sp.done && !sp.dead) closeSpot(sp); }, 1600);
  }
}

const NAMES = { crown: 'the crown', gem: 'a gem', cat: 'the castle cat', toy: 'teddy', book: 'a book', ball: 'a ball', sock: 'a sock', key: 'a key', bird: 'a bird', frog: 'a frog', apple: 'an apple', egg: 'an egg', cookie: 'a cookie', cup: 'a cup', drum: 'a drum', star: 'a star', rocket: 'a rocket', hat: 'a hat', duck: 'a duck', present: 'a present', mitten: 'a mitten', carrot: 'a carrot', snail: 'a snail', shell: 'a shell', clock: 'a clock' };
const L = (spots, finds) => ({ spots, finds });
export default {
  levels: [
    { name: 'The castle', env: 'castle', story: 'missing-crown', ...L([
      { id: 'pc', type: 'curtain', x: 400, y: 330, color: 'purple', hides: 'crown' }, { id: 'gc', type: 'curtain', x: 800, y: 330, color: 'green', hides: null },
      { id: 'ch', type: 'chest', x: 380, y: 660, color: 'brown', hides: 'gem', thingOpts: { color: 'blue' } }, { id: 'bed', type: 'bed', x: 690, y: 690, color: 'pink', hides: 'cat' },
      { id: 'dr', type: 'door', x: 600, y: 320, color: '#c9a7f5', hides: 'gem', thingOpts: { color: 'red' }, shape: 'heart' },
    ], [
      ['pc', 'The crown is behind the purple curtain.', 'التاج خلف الستارة البنفسجية'], ['ch', 'A blue gem fell inside the treasure chest.', 'الجوهرة الزرقاء داخل الصندوق'],
      ['bed', 'The castle cat is sleeping under the bed.', 'القطة تحت السرير'], ['dr', 'The red gem is behind the door with the heart.', 'الجوهرة الحمراء خلف الباب'],
    ]) },
    { name: 'The bedroom', env: 'bedroom', ...L([
      { id: 'bed', type: 'bed', x: 420, y: 680, color: 'blue', hides: 'toy' }, { id: 'dw', type: 'drawer', x: 780, y: 690, color: 'yellow', hides: 'book' },
      { id: 'cu', type: 'curtain', x: 420, y: 320, color: 'pink', hides: 'ball' }, { id: 'tb', type: 'box', x: 780, y: 420, color: 'red', hides: 'sock', shape: 'star' },
      { id: 'wd', type: 'door', x: 600, y: 320, color: '#e3b072', hides: 'hat', shape: 'circle' },
    ], [
      ['bed', 'Teddy is hiding under the bed.', 'الدب تحت السرير'], ['dw', 'The storybook is in the yellow drawer.', 'الكتاب في الدرج الأصفر'],
      ['cu', 'The ball rolled behind the pink curtain.', 'الكرة خلف الستارة'], ['tb', 'A sock is in the red toy box.', 'الجورب في الصندوق الأحمر'],
    ]) },
    { name: 'The garden', env: 'garden', ...L([
      { id: 'bl', type: 'bush', x: 370, y: 450, color: 'green', hides: 'frog' }, { id: 'bm', type: 'bush', x: 600, y: 420, color: 'green', hides: null },
      { id: 'br', type: 'bush', x: 830, y: 450, color: 'green', hides: 'bird' }, { id: 'pt', type: 'pot', x: 430, y: 720, color: 'orange', hides: 'key' },
      { id: 'sh', type: 'door', x: 790, y: 690, s: 0.85, color: '#6fd38a', hides: 'carrot', shape: 'square' },
    ], [
      ['br', 'A little bird is behind the bush on the right.', 'العصفور خلف الشجيرة على اليمين'], ['bl', 'A frog is hiding behind the bush on the left.', 'الضفدع خلف الشجيرة على اليسار'],
      ['pt', 'The garden key is in the orange flower pot.', 'المفتاح في الأصيص البرتقالي'], ['sh', 'A carrot is behind the shed door.', 'الجزرة خلف باب الكوخ'],
    ]) },
    { name: 'The kitchen', env: 'bakery', ...L([
      { id: 'ct', type: 'door', x: 420, y: 280, s: 0.8, color: '#8cc8ff', hides: 'cup', shape: 'circle' }, { id: 'cb', type: 'door', x: 420, y: 610, s: 0.8, color: '#8cc8ff', hides: 'apple', shape: 'square' },
      { id: 'pt', type: 'pot', x: 780, y: 360, color: 'red', hides: 'egg' }, { id: 'jar', type: 'box', x: 780, y: 650, color: 'yellow', hides: 'cookie', shape: 'circle' },
      { id: 'dw', type: 'drawer', x: 600, y: 760, color: 'green', hides: null },
    ], [
      ['cb', 'An apple is in the bottom cupboard.', 'التفاحة في الخزانة السفلية'], ['ct', 'The cup is in the top cupboard.', 'الكوب في الخزانة العلوية'],
      ['pt', 'An egg is in the red pot.', 'البيضة في القدر الأحمر'], ['jar', 'A cookie is in the yellow cookie box.', 'البسكويت في العلبة الصفراء'],
    ]) },
    { name: 'The toy room', env: 'home', ...L([
      { id: 'tl', type: 'box', x: 400, y: 330, color: 'red', hides: 'drum', shape: 'triangle' }, { id: 'tm', type: 'box', x: 600, y: 330, color: 'blue', hides: null, shape: 'circle' },
      { id: 'tr', type: 'box', x: 800, y: 330, color: 'yellow', hides: 'rocket', shape: 'star' }, { id: 'bl', type: 'box', x: 400, y: 600, color: 'blue', hides: 'duck', shape: 'square' },
      { id: 'bm', type: 'box', x: 600, y: 600, color: 'green', hides: null, shape: 'heart' }, { id: 'rug', type: 'rug', x: 790, y: 640, color: 'purple', hides: 'star' },
    ], [
      ['tr', 'The rocket is in the box on the top shelf, on the right.', 'الصاروخ في الصندوق العلوي على اليمين'], ['bl', 'The duck is in the blue box on the bottom shelf.', 'البطة في الصندوق الأزرق السفلي'],
      ['rug', 'A star is under the purple rug.', 'النجمة تحت السجادة'], ['tl', 'The drum is in the box with a triangle.', 'الطبل في الصندوق ذي المثلث'],
    ]) },
  ],
  levelArt: (lv) => `<g transform="scale(.5)">${({ castle: '<g transform="translate(0 30)">' + `<rect x="-60" y="-80" width="120" height="110" rx="10" fill="#c9a7f5" stroke="${INK}" stroke-width="7"/><path d="M-70 -80 L0 -130 L70 -80Z" fill="#ff8fb8" stroke="${INK}" stroke-width="7"/>` + '</g>' })[lv.env] || ({ bedroom: 'bed', garden: 'flower', bakery: 'cupcake', home: 'ball' }[lv.env] ? `<g transform="scale(${lv.env === "bedroom" ? 0.85 : 1.6})">${drawProp({ bedroom: 'bed', garden: 'flower', bakery: 'cupcake', home: 'ball' }[lv.env], {})}</g>` : '') || `<path d="M-70 -50 Q-70 -100 0 -100 Q70 -100 70 -50Z" fill="#b07a52" stroke="${INK}" stroke-width="7"/><rect x="-70" y="-50" width="140" height="80" rx="8" fill="#b07a52" stroke="${INK}" stroke-width="7"/>`}</g>`,

  async play(g, lv) {
    g.setEnv(lv.env);
    const bella = g.addActor('bella', { x: 330, y: 900, s: 0.36 });
    if (lv.env === 'home' || lv.env === 'bakery') { // shelves for the toy room / kitchen
      g.sprite(`<g ${S}><rect x="-330" y="-8" width="660" height="18" rx="6" fill="#b07a52"/></g>`, { x: 600, y: lv.env === 'home' ? 400 : 430, layer: 'back' });
      if (lv.env === 'home') g.sprite(`<g ${S}><rect x="-330" y="-8" width="660" height="18" rx="6" fill="#b07a52"/></g>`, { x: 600, y: 670, layer: 'back' });
    }
    const spots = lv.spots.map((s) => { const sp = hidingSpot(g, s); sp.id = s.id; return sp; });
    g.rounds(lv.finds.length);
    await g.instruct('bella', lv.env === 'castle' ? 'Oh no! My crown is missing, and my gems and my cat are hiding too! Listen to each clue, then tap the hiding places to look.'
      : 'Things are hiding everywhere! Listen to the clue, then tap a hiding place to open it.', { ar: 'استمعي إلى الدليل وابحثي' });
    for (const [id, clue, ar] of lv.finds) {
      await g.instruct('bella', clue, { ar });
      const want = spots.find((s) => s.id === id);
      await seek(g, spots, { want, clue, ar, who: 'bella', skill: /left|right|top|bottom|under|behind/.test(clue) ? 'math.g.position' : 'ela.listen.details', nameOf: (k) => NAMES[k] || k, detail: clue });
      bella.act('cheer', 0.8).catch(() => {});
      await g.say('bella', `You found ${NAMES[want.hides] || want.hides}!`, { expr: 'excited' });
      g.roundDone();
    }
    if (lv.env === 'castle') { bella.act('spin', 1.2).catch(() => {}); await g.say('bella', 'My crown, my gems and my cat! Everything is back. Thank you!'); }
    await g.celebrate('bella', 'Super finding, {name}!');
  },
};
