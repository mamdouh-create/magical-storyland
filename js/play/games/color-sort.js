// Color Sorting (story link: The Rainbow Bridge).
// Drag (or tap, then tap a basket) each bouncing object into the matching basket.
// Later levels sort by kind and by size. At the end each basket counts its group aloud.
import { INK } from '../../art/characters.js';
import { COLORS } from '../../art/props.js';
import { NUMBER_WORDS } from '../kit.js';

const COLORED = ['balloon', 'ball', 'flower', 'fish', 'cup', 'hat', 'mitten', 'gem', 'star', 'car', 'umbrella', 'sock'];
const basketArt = (color, label = '') => `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
  <path d="M-95 -30 L95 -30 L78 60 Q0 76 -78 60Z" fill="#e3b072"/>
  <path d="M-88 -4 H88 M-84 22 H84 M-80 46 H80" stroke-width="3" opacity=".45"/>
  <rect x="-102" y="-46" width="204" height="30" rx="14" fill="${color}"/>
  ${label}</g>`;

export default {
  levels: [
    { name: 'Red and blue', type: 'color', groups: ['red', 'blue'], n: 6 },
    { name: 'Red, yellow and green', type: 'color', groups: ['red', 'yellow', 'green'], n: 6 },
    { name: 'Four colors', type: 'color', groups: ['purple', 'orange', 'pink', 'blue'], n: 8 },
    { name: 'Food and toys', type: 'kind', groups: ['food', 'toys'], n: 6 },
    { name: 'Big and small', type: 'size', groups: ['big', 'small'], n: 6 },
    { name: 'Shape sort', type: 'shape', groups: ['circle', 'triangle', 'square'], n: 6 },
  ],
  levelArt: (lv) => lv.groups.slice(0, 3).map((c, i) => `<g transform="translate(${(i - (Math.min(3, lv.groups.length) - 1) / 2) * 52} ${i % 2 ? 14 : -8}) scale(.42)">${
    lv.type === 'color' ? `<circle r="56" fill="${COLORS[c]}" stroke="${INK}" stroke-width="8"/>` : lv.type === 'shape' ? `<g fill="#ffd65a" stroke="${INK}" stroke-width="8">${{ circle: '<circle r="56"/>', triangle: '<path d="M0 -60 L60 50 L-60 50Z"/>', square: '<rect x="-52" y="-52" width="104" height="104" rx="8"/>' }[c]}</g>`
      : lv.type === 'kind' ? `<g transform="scale(1.3)">${c === 'food' ? '<circle r="40" fill="#ff5a6e" stroke="' + INK + '" stroke-width="6"/>' : '<rect x="-40" y="-40" width="80" height="80" rx="10" fill="#ffd65a" stroke="' + INK + '" stroke-width="6"/>'}</g>`
      : `<circle r="${c === 'big' ? 60 : 30}" fill="#8cc8ff" stroke="${INK}" stroke-width="8"/>`}</g>`).join(''),

  async play(g, lv) {
    const host = g.addActor('rainbow', { x: 340, y: 640, s: 0.42 });
    host.face('right');
    // build items
    let items = [];
    if (lv.type === 'color') {
      const kinds = g.shuffle(COLORED);
      items = Array.from({ length: lv.n }, (_, i) => ({ kind: kinds[i % kinds.length], opts: { color: lv.groups[i % lv.groups.length] }, group: lv.groups[i % lv.groups.length], label: `${lv.groups[i % lv.groups.length]} ${kinds[i % kinds.length]}` }));
    } else if (lv.type === 'kind') {
      const food = g.shuffle([['apple', 'apple'], ['carrot', 'carrot'], ['cookie', 'cookie'], ['cupcake', 'cupcake'], ['egg', 'egg'], ['jam', 'jam']]);
      const toys = g.shuffle([['ball', 'ball'], ['toy', 'teddy bear'], ['drum', 'drum'], ['kite', 'kite'], ['balloon', 'balloon'], ['car', 'toy car']]);
      for (let i = 0; i < lv.n / 2; i++) { items.push({ kind: food[i][0], group: 'food', label: food[i][1] }); items.push({ kind: toys[i][0], group: 'toys', label: toys[i][1] }); }
    } else if (lv.type === 'size') {
      const ks = g.shuffle(['apple', 'ball', 'star', 'heart', 'fish', 'flower']);
      for (let i = 0; i < lv.n; i++) items.push({ kind: ks[i], group: i % 2 ? 'small' : 'big', size: i % 2 ? 0.55 : 1.15, label: `${i % 2 ? 'small' : 'big'} ${ks[i]}` });
    } else {
      const cols = g.shuffle(['red', 'yellow', 'blue', 'green', 'purple', 'orange']);
      for (let i = 0; i < lv.n; i++) { const k = lv.groups[i % lv.groups.length]; items.push({ kind: 'shape', opts: { kind: k, color: cols[i % cols.length], size: 40 }, group: k, label: `${cols[i % cols.length]} ${k}` }); }
    }
    items = g.shuffle(items);
    // baskets along the bottom of the safe area
    const n = lv.groups.length, span = n === 2 ? 400 : n === 3 ? 460 : 500, bx = (i) => 600 - span / 2 + (span / (n - 1 || 1)) * i;
    const baskets = lv.groups.map((grp, i) => {
      const label = lv.type === 'color' ? '' : lv.type === 'shape' ? `<g transform="translate(0 16) scale(.45)" fill="#fff" stroke="${INK}" stroke-width="8">${{ circle: '<circle r="56"/>', triangle: '<path d="M0 -60 L60 50 L-60 50Z"/>', square: '<rect x="-52" y="-52" width="104" height="104" rx="8"/>' }[grp]}</g>`
        : lv.type === 'kind' ? `<g transform="translate(0 18) scale(.5)">${g.art(grp === 'food' ? 'apple' : 'ball', {})}</g>` : `<circle cy="18" r="${grp === 'big' ? 30 : 14}" fill="#fff"/>`;
      const b = g.sprite(basketArt(lv.type === 'color' ? COLORS[grp] : ['#ff9fc4', '#8cc8ff', '#ffd65a', '#8fe3b0'][i], label), { x: n === 1 ? 600 : bx(i), y: 790, s: n > 3 ? 0.6 : n === 3 ? 0.7 : 0.8, layer: 'back', r: 120 });
      b.group = grp; b.held = []; return b;
    });
    // items scattered above, gently bobbing
    const cols = Math.min(4, items.length), rowsN = Math.ceil(items.length / cols);
    const sprites = items.map((it, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const x = 600 - 240 + (480 / (cols - 1)) * c + g.rand(-20, 20), y = 250 + r * (300 / Math.max(1, rowsN - 1 || 1)) * (rowsN > 1 ? 1 : 0) + g.rand(-15, 15);
      const sp = g.prop(it.kind, it.opts || {}, { x, y, s: (it.size || 0.8) * 1.15, anim: 'bob', pop: true, r: 70 });
      sp.item = it; return sp;
    });
    g.rounds(items.length);
    const ask = lv.type === 'color' ? 'Let us sort by color! Put each thing in the basket with the same color.'
      : lv.type === 'kind' ? 'Things we eat go in this basket. Things we play with go in that basket!'
        : lv.type === 'size' ? 'Big things go in the big-ball basket. Small things go in the small-ball basket!'
          : 'Sort by shape! Circles, triangles and squares each have a basket.';
    await g.instruct('rainbow', ask + ' You can drag them, or tap one and then tap a basket.', { ar: 'ضعي كل شيء في السلة المناسبة' });
    const skill = lv.type === 'color' ? 'ela.vocab.k' : lv.type === 'shape' ? 'math.g.shapes2d' : 'math.md.sort';
    const trackers = new Map();
    let left = sprites.slice();
    while (left.length) {
      const { item, target } = await g.dragTo(left, baskets);
      const tr = trackers.get(item) || trackers.set(item, g.attempt(skill)).get(item);
      if (target.group === item.item.group) {
        item.locked = true; left = left.filter((x) => x !== item);
        const k = target.held.length; target.held.push(item);
        item.anim(''); g.sfx('correct'); g.fx('sparkle', target.x, target.y - 60);
        await item.to({ x: target.x - 50 + (k % 3) * 50, y: target.y - 50 - Math.floor(k / 3) * 26, s: 0.5 }, 0.35);
        item.front('back'); target.g.parentNode.append(target.g);
        tr.done(item.item.label); g.roundDone();
        host.act('cheer', 0.8).catch(() => {});
        g.say('rainbow', g.pick(['Yes! ', 'Good sorting! ', 'Great! ', ''] ) + `${item.item.label}.`).catch(() => {});
      } else {
        tr.miss(); g.nope(item);
        item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {});
        if (tr.misses === 1) await g.say('rainbow', lv.type === 'color' ? `That is ${item.item.group}. Find the ${item.item.group} basket!` : lv.type === 'shape' ? `That is a ${item.item.group}. Which basket has a ${item.item.group}?` : 'Hmm, look again. Which basket does it belong in?', { expr: 'thinking' });
        else { tr.assist(); const right = baskets.find((b) => b.group === item.item.group); right.glow(true); await g.say('rainbow', 'This glowing basket!'); setTimeout(() => right.glow(false), 2500); }
      }
    }
    await g.wait(0.4);
    // count each group aloud (shows the result rather than quizzing it)
    for (const b of baskets) {
      b.glow(true);
      for (let i = 0; i < b.held.length; i++) { const it = b.held[i]; it.set({ s: 0.62 }); g.sfx('tap'); await g.word(NUMBER_WORDS[i + 1], 'rainbow'); it.set({ s: 0.5 }); }
      await g.say('rainbow', `${NUMBER_WORDS[b.held.length]} ${lv.type === 'color' ? b.group : lv.type === 'shape' ? b.group + 's' : b.group === 'food' ? 'things to eat' : b.group === 'toys' ? 'toys' : b.group + ' things'}!`);
      b.glow(false);
    }
    await g.celebrate('rainbow', 'Everything is sorted! Thank you, {name}!');
  },
};
