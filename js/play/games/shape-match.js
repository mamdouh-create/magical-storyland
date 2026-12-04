// Shape Castle (story link: The Kingdom of Shapes).
// The castle's magic windows are dark, each cut in a shape. The child drags each shape piece
// to the window it fits (or taps the piece, then the window); the window lights up and Bella
// names the shape. Pieces come turned and in different sizes later, so the child learns a
// triangle is a triangle any way round. Other levels: a shape hunt, sorting real things by
// solid shape (sphere, cube, cone, cylinder), and counting sides by tapping each one.
import { INK } from '../../art/characters.js';
import { art } from '../kit.js';
import { SOLIDS, stoneRow, txt, O, nw, badge, clearBadges, ask } from '../art/math.js';

const COLS = ['#ff6fa5', '#5ab0ff', '#ffd65a', '#6fd38a', '#b58cf0', '#ffa94d'];
const ABOUT = {
  circle: 'A circle! It is round, with no corners.', square: 'A square! Four sides, all the same.', triangle: 'A triangle! Three sides and three corners.',
  rectangle: 'A rectangle! Four sides: two long and two short.', hexagon: 'A hexagon! Six sides, like a honeycomb.', oval: 'An oval! Round and long, like an egg.',
  diamond: 'A diamond! Four sides, standing on a corner.',
};
const SIDES = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
const OBJ = [
  ['ball', 'sphere'], ['orange', 'sphere'], ['toy block', 'cube'], ['gift box', 'cube'],
  ['party hat', 'cone'], ['traffic cone', 'cone'], ['drum', 'cylinder'], ['can', 'cylinder'],
];

export default {
  levels: [
    { name: 'Circle, square, triangle', type: 'windows', set: ['circle', 'square', 'triangle'], rounds: 3, skill: 'math.g.shapes2d' },
    { name: 'More shapes', type: 'windows', set: ['rectangle', 'hexagon', 'oval', 'diamond', 'triangle', 'square'], n: 4, rounds: 3, skill: 'math.g.shapes2d' },
    { name: 'Shape hunt', type: 'hunt', rounds: 3, skill: 'math.g.shapes2d' },
    { name: 'Solid shapes', type: 'solids', rounds: 2, skill: 'math.g.shapes3d' },
    { name: 'Count the sides', type: 'sides', rounds: 4, skill: 'math.g.shapes2d', grade: '1' },
  ],
  levelArt: (lv, i) => i === 3 ? `<g transform="translate(-24 0) scale(.4)">${SOLIDS.cube()}</g><g transform="translate(26 6) scale(.4)">${SOLIDS.cone()}</g>`
    : `<g transform="scale(.4)">${['triangle', 'hexagon', 'circle', '', 'square'][i] ? art('shape', { kind: ['triangle', 'hexagon', 'circle', '', 'square'][i], color: COLS[i] }) : ''}</g>`,

  async play(g, lv) {
    // hedge over the castle path (its outline reads as a triangle, which is confusing in a shape game)
    g.sprite(`<g ${O}>${[[-110, 30, 60], [-40, 0, 72], [40, 10, 70], [110, 34, 58]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#6fd38a"/>`).join('')}<rect x="-170" y="40" width="340" height="80" fill="#6fd38a" stroke="none"/></g>
      ${[[-90, 10], [-20, -30], [50, -10], [100, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#ff9fc4" stroke="${INK}" stroke-width="3"/>`).join('')}`, { x: 600, y: 800, layer: 'back' });
    const bella = g.addActor('bella', { x: 310, y: 880, s: 0.42 });
    g.rounds(lv.rounds);
    const run = { windows, hunt, solids, sides }[lv.type];
    await run(g, lv, bella);
    await g.celebrate('bella', 'The Shape Castle is shining! You know so many shapes, {name}!');
  },
};

// ---------- match pieces to windows ----------
async function windows(g, lv, bella) {
  const wall = g.sprite(`<g ${O}><rect x="-310" y="-170" width="620" height="340" rx="26" fill="#ffd6ea"/><path d="M-310 -60 H310 M-310 50 H310 M-150 -170 V-60 M100 -170 V-60 M-40 -60 V50 M200 -60 V50 M-200 50 V170 M60 50 V170" stroke-width="2" opacity=".35" fill="none"/></g>`, { x: 600, y: 320, layer: 'back' });
  await g.instruct('bella', 'The castle windows are dark! Drag each shape to the window it fits. Or tap a shape, then tap its window.', { ar: 'اسحبي كل شكل إلى النافذة المناسبة' });
  for (let r = 0; r < lv.rounds; r++) {
    const kinds = lv.n ? g.shuffle(lv.set).slice(0, lv.n) : g.shuffle(lv.set);
    const xs = kinds.length === 4 ? [375, 525, 675, 825] : [430, 600, 770];
    const px = kinds.length === 4 ? [410, 560, 710, 860] : [450, 640, 830];
    const holes = kinds.map((k, i) => { const h = g.sprite(art('shape', { kind: k, color: '#5a3a5c', size: 46 }), { x: xs[i], y: 320, r: 75, layer: 'mid', pop: true }); h.inner.style.opacity = '.75'; h.kind = k; return h; });
    const order = g.shuffle(kinds);
    const pieces = order.map((k, i) => {
      const sp = g.prop('shape', { kind: k, color: COLS[(i + r) % COLS.length], size: 46 }, { x: px[i], y: 735, r: 70, pop: true, layer: 'front',
        rot: r >= 1 && k !== 'circle' ? g.pick([-30, 25, 45, 180]) : 0, s: r === 2 ? g.pick([0.75, 1.2]) : 1 });
      sp.kind = k; return sp;
    });
    const trs = new Map(pieces.map((p) => [p, g.attempt(lv.skill)]));
    let open = holes.slice(), left = pieces.slice();
    if (r === 1) await g.say('bella', 'Some shapes are turned around. A shape is still the same shape when it turns!');
    if (r === 2) await g.say('bella', 'Big or small, a shape keeps its name!');
    while (left.length) {
      const { item, target } = await g.dragTo(left, open);
      const tr = trs.get(item);
      if (target.kind === item.kind) {
        item.locked = true; left = left.filter((x) => x !== item); open = open.filter((x) => x !== target);
        g.sfx('snap');
        await item.to({ x: target.x, y: target.y, rot: 0, s: 1 }, 0.4);
        target.inner.style.opacity = '1'; target.draw(`<g transform="scale(1.18)">${art('shape', { kind: target.kind, color: '#fff6a8', size: 46 })}</g>`);
        item.g.parentNode.append(item.g);
        g.fx('sparkle', target.x, target.y, 10);
        tr.done(item.kind);
        await g.say('bella', ABOUT[item.kind], { expr: 'excited' });
        continue;
      }
      tr.miss(); g.nope(item);
      await item.to({ x: item.hx, y: item.hy }, 0.35);
      if (tr.misses === 1) await g.say('bella', `That window is a ${target.kind}. This shape is a ${item.kind}. Find the ${item.kind} window!`, { expr: 'thinking' });
      else { tr.assist(); const right = open.find((h) => h.kind === item.kind); right.glow(true); await g.say('bella', `The ${item.kind} window is glowing. Put it there!`); setTimeout(() => right.glow(false), 3000); }
    }
    bella.pose('cheer'); g.sfx('magic'); await g.say('bella', 'All the windows are glowing!', { expr: 'excited' }); bella.pose('idle');
    [...holes, ...pieces].forEach((s) => s.remove());
    g.roundDone();
  }
  wall.remove();
}

// ---------- shape hunt: tap every shape of one kind ----------
async function hunt(g, lv, bella) {
  const goals = g.shuffle(['triangle', 'circle', 'rectangle', 'square']).slice(0, lv.rounds);
  const others = ['circle', 'square', 'triangle', 'rectangle', 'hexagon', 'oval'];
  g.sprite(`<g ${O}><rect x="-320" y="-275" width="640" height="550" rx="30" fill="#fff6e0"/></g>`, { x: 600, y: 375, layer: 'back' });
  await g.instruct('bella', 'Shapes are hiding on the magic wall. Let us hunt for them!', { ar: 'لنبحث عن الأشكال' });
  for (const goal of goals) {
    const count = Math.floor(g.rand(3, 5));
    const cells = g.shuffle(Array.from({ length: 12 }, (_, i) => i));
    const kinds = cells.map((c, i) => (i < count ? goal : g.pick(others.filter((o) => o !== goal))));
    const items = cells.map((c, i) => {
      const k = kinds[i], x = 375 + (c % 4) * 150, y = 210 + Math.floor(c / 4) * 165;
      const sp = g.sprite(`<circle r="64" fill="#fff" fill-opacity="0"/>${art('shape', { kind: k, color: g.pick(COLS), size: k === 'rectangle' || k === 'oval' ? 38 : 46 })}`,
        { x, y, r: 64, pop: true, rot: k === 'circle' ? 0 : g.pick([0, 0, 20, -25, 180]) });
      sp.kind = k; return sp;
    });
    await g.instruct('bella', `Tap all the ${goal}s!`, { ar: 'اضغطي على كل الأشكال المتشابهة' });
    const tr = g.attempt(lv.skill);
    let found = 0; const live = new Set(items);
    while (found < count) {
      const t = await g.tap([...live], { hint: false });
      if (t.kind === goal) {
        live.delete(t); found++; g.yes(t); badge(t, found); t.anim('wobble');
        await g.word(nw(found), 'bella'); continue;
      }
      tr.miss(); g.nope(t);
      if (tr.misses === 1) await g.say('bella', `That is a ${t.kind}. ${ABOUT[goal].split('! ')[1]} Find the ${goal}s.`, { expr: 'thinking' });
      else { tr.assist(); [...live].filter((x) => x.kind === goal).forEach((x) => x.glow(true)); await g.say('bella', `The ${goal}s are glowing!`); }
    }
    tr.done(`found ${count} ${goal}s`);
    items.forEach((x) => x.glow(false));
    bella.pose('cheer'); await g.say('bella', `You found ${nw(count)} ${goal}s!`, { expr: 'excited' }); bella.pose('idle');
    items.forEach((x) => x.remove());
    g.roundDone();
  }
}

// ---------- sort real objects by solid shape ----------
async function solids(g, lv, bella) {
  const names = ['sphere', 'cube', 'cone', 'cylinder'];
  const bins = names.map((n, i) => {
    const sp = g.sprite(`<g ${O}><rect x="-68" y="-80" width="136" height="160" rx="22" fill="#fff6e0"/></g><g transform="translate(0 -14) scale(.85)">${SOLIDS[n]()}</g>${txt(n, 26, 66)}`, { x: 405 + i * 155, y: 730, r: 78, pop: true, layer: 'mid' });
    sp.kind = n; return sp;
  });
  await g.instruct('bella', 'These are solid shapes. Let us meet them!', { ar: 'هذه أشكال مجسمة' });
  for (const b of bins) { b.glow(true); await g.word(b.kind, 'bella'); b.glow(false); }
  await g.instruct('bella', 'Where does each thing go? Drag it to the solid shape it looks like, or tap it and then the shape.', { ar: 'اسحبي كل شيء إلى الشكل المجسم الذي يشبهه' });
  const all = g.shuffle(OBJ);
  for (let r = 0; r < lv.rounds; r++) {
    for (const [name, kind] of all.slice(r * 4, r * 4 + 4)) {
      const obj = g.sprite(thing(name), { x: 600, y: 360, s: 1.4, r: 110, pop: true, anim: 'bob', layer: 'front' });
      obj.kind = kind;
      await g.say('bella', `A ${name}!`);
      g.current = { who: 'bella', text: `Which solid shape is the ${name}?`, ar: 'أي شكل مجسم يشبه هذا؟' };
      const tr = g.attempt(lv.skill);
      for (;;) {
        const { target } = await g.dragTo([obj], bins);
        if (target.kind === kind) break;
        tr.miss(); g.nope(target); await obj.to({ x: obj.hx, y: obj.hy }, 0.35);
        if (tr.misses === 1) await g.say('bella', { sphere: 'Is it round all over, like a ball?', cube: 'Look: it has flat square faces and corners.', cone: 'Look: it is round at the bottom and pointy at the top.', cylinder: 'Look: it is round at the top and bottom, with straight sides.' }[kind], { expr: 'thinking' });
        else { tr.assist(); bins.find((b) => b.kind === kind).glow(true); await g.say('bella', 'Try the glowing one!'); }
      }
      tr.done(`${name} is a ${kind}`);
      const bin = bins.find((b) => b.kind === kind); bin.glow(false);
      obj.anim(''); await obj.to({ x: bin.x, y: bin.y - 10, s: 0.5 }, 0.35); g.sfx('pop'); g.fx('sparkle', bin.x, bin.y - 40, 8);
      await g.say('bella', `The ${name} is shaped like a ${kind}!`, { expr: 'excited' });
      obj.remove();
    }
    g.roundDone();
  }
}

// ---------- count the sides ----------
async function sides(g, lv, bella) {
  const kinds = g.shuffle(['triangle', 'square', 'hexagon', 'rectangle', 'pentagon']).slice(0, lv.rounds);
  await g.instruct('bella', 'Let us count the sides! Tap each side of the shape. Each one lights up.', { ar: 'لنعد الأضلاع! اضغطي على كل ضلع' });
  for (const kind of kinds) {
    const n = SIDES[kind], pts = poly(kind);
    const fill = g.sprite(`<path d="M${pts.map((p) => p.join(' ')).join(' L')}Z" fill="${g.pick(COLS)}" fill-opacity=".35"/>`, { x: 600, y: 370, layer: 'back', pop: true });
    const segs = pts.map((p, i) => {
      const q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, len = Math.hypot(q[0] - p[0], q[1] - p[1]), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
      const sp = g.sprite(seg(len, '#5a3a5c'), { x: 600 + mx, y: 370 + my, rot: ang, r: 60, layer: 'mid' }); sp.len = len; return sp;
    });
    await g.say('bella', `Here is a ${kind}. Tap every side to count them.`);
    let k = 0; const left = new Set(segs);
    while (left.size) {
      const t = await g.tap([...left]);
      left.delete(t); k++; t.draw(seg(t.len, COLS[k % COLS.length])); g.sfx('tap'); badgeUpright(t, k);
      await g.word(nw(k), 'bella');
    }
    const stones = stoneRow(g, 3, 6, 860, 0.66);
    await g.instruct('bella', `How many sides does the ${kind} have? Tap the number.`, { ar: 'كم ضلعاً للشكل؟' });
    const pk = await ask(g, stones, (s) => s.n === n, { skill: lv.skill, who: 'bella', hint: 'The last number you said tells how many sides.', guide: `We counted ${nw(n)}. Here it is!` });
    g.fx('stars', pk.x, pk.y, 10);
    bella.pose('cheer'); await g.say('bella', `A ${kind} has ${nw(n)} sides and ${nw(n)} corners!`, { expr: 'excited' }); bella.pose('idle');
    [...segs, ...stones, fill].forEach((s) => s.remove());
    g.roundDone();
  }
}

function poly(kind) {
  if (kind === 'rectangle') return [[-230, -130], [230, -130], [230, 130], [-230, 130]];
  if (kind === 'square') return [[-170, -170], [170, -170], [170, 170], [-170, 170]];
  const n = SIDES[kind], R = kind === 'triangle' ? 230 : 200;
  return Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n + (kind === 'hexagon' ? Math.PI / 6 : 0); return [Math.round(Math.cos(a) * R), Math.round(Math.sin(a) * R + (kind === 'triangle' ? 40 : 0))]; });
}
const seg = (len, c) => `<rect x="${-len / 2 + 10}" y="-55" width="${len - 20}" height="110" fill="#fff" fill-opacity="0"/><path d="M${-len / 2} 0 H${len / 2}" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M${-len / 2} 0 H${len / 2}" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`;
function badgeUpright(sp, k) { clearBadges(sp); badge(sp, k); const b = sp.inner.querySelector('.count-badge'); b.setAttribute('transform', `rotate(${-sp.rot}) translate(0 -2)`); }

function thing(name) {
  const S = SOLIDS;
  switch (name) {
    case 'ball': return `${S.sphere('#ff6fa5')}<path d="M-50 -24 Q0 10 50 -24 M-40 36 Q0 0 40 36" fill="none" stroke="#fff" stroke-width="8" opacity=".8"/>`;
    case 'orange': return `${S.sphere('#ffa94d')}<path d="M0 -56 Q14 -76 30 -70 Q18 -56 0 -56Z" fill="#6fd38a" ${O}/>`;
    case 'toy block': return `${S.cube('#ffd65a')}<g transform="translate(-12 4)">${txt('A', 52)}</g>`;
    case 'gift box': return `${S.cube('#b58cf0')}<path d="M-12 -26 V34 M-44 4 H20" stroke="#ffd65a" stroke-width="10"/><path d="M-30 -36 Q-12 -70 -12 -40 Q-12 -70 8 -36" fill="#ffd65a" ${O}/>`;
    case 'party hat': return `${S.cone('#5ab0ff')}<circle cy="-62" r="12" fill="#ffd65a" ${O}/><circle cx="-10" cy="-6" r="6" fill="#fff"/><circle cx="14" cy="16" r="6" fill="#fff"/><circle cx="-20" cy="30" r="6" fill="#fff"/>`;
    case 'traffic cone': return `${S.cone('#ffa94d')}<path d="M-14 -30 L14 -30 M-26 0 L26 0" stroke="#fff" stroke-width="10"/><rect x="-60" y="40" width="120" height="16" rx="5" fill="#ffa94d" ${O}/>`;
    case 'drum': return `${S.cylinder('#ff5a6e')}<path d="M-40 -10 L-20 30 L0 -10 L20 30 L40 -10" fill="none" stroke="#ffd65a" stroke-width="6"/><path d="M-60 -80 L-20 -50 M60 -80 L20 -50" stroke="${INK}" stroke-width="6"/>`;
    case 'can': return `${S.cylinder('#6fd38a')}<rect x="-40" y="-14" width="80" height="34" fill="#fff6e0" ${O}/>`;
    default: return S.sphere();
  }
}
