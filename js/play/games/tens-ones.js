// Tens and Ones Builders (Grade 1 place value, 1.NBT.B.2).
// Build the number on Bunny's sign by dragging ten-rods and single cubes onto the building mat
// (or tap a rod/cube box to add one, tap a piece on the mat to take it back). The live display
// shows "3 tens and 4 ones". Ten loose cubes magically bundle into one ten-rod.
import { INK } from '../../art/characters.js';
import { rod, cube, txt, nw, ask } from '../art/math.js';

const MAT = { x: 600, y: 470, w: 560, h: 470 };
const TENS_X0 = 360, ONES_X0 = 690;
const TENS_WORDS = ['', 'ten', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
export const say2 = (n) => (n < 20 ? ONES[n] : TENS_WORDS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : ''));

export default {
  levels: [
    { name: 'Teen numbers', range: [11, 19], rounds: 3, mode: 'build' },
    { name: 'Build to 50', range: [20, 50], rounds: 3, mode: 'build' },
    { name: 'Build to 99', range: [51, 99], rounds: 3, mode: 'build' },
    { name: 'Ten more', range: [12, 79], rounds: 3, mode: 'tenmore' },
    { name: 'What number is it?', range: [21, 89], rounds: 3, mode: 'read' },
  ],
  levelArt: (lv) => `<g transform="translate(-30 4) scale(.22)">${rod()}</g><g transform="translate(-6 4) scale(.22)">${rod('#8cc8ff')}</g><g transform="translate(30 30) scale(.6)">${cube()}</g>${txt({ build: lv.range[1], tenmore: '+10', read: '?' }[lv.mode], 34, -44)}`,

  async play(g, lv) {
    g.setEnv('meadow');
    const bunny = g.addActor('bunny', { x: 300, y: 900, s: 0.36 });
    g.sprite(`<g stroke="${INK}" stroke-width="5"><rect x="${-MAT.w / 2}" y="${-MAT.h / 2}" width="${MAT.w}" height="${MAT.h}" rx="28" fill="#fff6e0"/><path d="M50 ${-MAT.h / 2 + 20} V${MAT.h / 2 - 20}" stroke-dasharray="10 10" stroke-width="4"/></g>
      <text x="-130" y="${-MAT.h / 2 + 50}" text-anchor="middle" font-size="36" font-weight="800" fill="#ff6fa5" font-family="Baloo 2">tens</text><text x="170" y="${-MAT.h / 2 + 50}" text-anchor="middle" font-size="36" font-weight="800" fill="#5ab0ff" font-family="Baloo 2">ones</text>`, { x: MAT.x, y: MAT.y, layer: 'back' });
    const mat = g.sprite(`<rect x="${-MAT.w / 2}" y="${-MAT.h / 2}" width="${MAT.w}" height="${MAT.h}" fill="#fff" fill-opacity="0"/>`, { x: MAT.x, y: MAT.y, layer: 'back', r: 300 });
    const sign = g.sprite('', { x: 600, y: 140, layer: 'front' });
    const live = g.sprite('', { x: 600, y: 745, layer: 'front' });
    const rodBox = g.sprite(boxArt(`<g transform="rotate(90) scale(.34)">${rod()}</g>`, 'ten'), { x: 470, y: 850, r: 90, layer: 'front' });
    const cubeBox = g.sprite(boxArt(`<g transform="scale(1)">${cube()}</g>`, 'one'), { x: 730, y: 850, r: 90, layer: 'front' });
    const tens = [], ones = [];
    const value = () => tens.length * 10 + ones.length;
    const layout = () => {
      tens.forEach((t, i) => t.to({ x: TENS_X0 + i * 30, y: MAT.y + 20, s: 0.4, rot: 0 }, 0.25).catch(() => {}));
      ones.forEach((c, i) => c.to({ x: ONES_X0 + (i % 3) * 52, y: MAT.y + 150 - Math.floor(i / 3) * 52, s: 1, rot: 0 }, 0.25).catch(() => {}));
      live.draw(`<g stroke="${INK}" stroke-width="4"><rect x="-230" y="-34" width="460" height="68" rx="20" fill="#fff"/></g><text y="14" text-anchor="middle" font-size="36" font-weight="800" fill="${INK}" font-family="Baloo 2"><tspan fill="#ff6fa5">${tens.length} ten${tens.length === 1 ? '' : 's'}</tspan> and <tspan fill="#5ab0ff">${ones.length} one${ones.length === 1 ? '' : 's'}</tspan> = ${value()}</text>`);
    };
    const addTen = (x, y) => { const t = g.sprite('<rect x="-100" y="-250" width="200" height="500" fill="#fff" fill-opacity="0"/>' + rod(), { x, y, s: 0.4, r: 50, layer: 'mid' }); t.kind = 'ten'; tens.push(t); g.sfx('snap'); };
    const addOne = (x, y) => { const c = g.sprite('<rect x="-36" y="-36" width="72" height="72" fill="#fff" fill-opacity="0"/>' + cube(), { x, y, s: 1, r: 40, layer: 'mid' }); c.kind = 'one'; ones.push(c); g.sfx('click'); };
    const bundle = async () => {
      if (ones.length < 10) return;
      await g.say('bunny', 'Ten ones! Let us bundle them into one ten. Magic!', { expr: 'excited' });
      const ten = ones.splice(0, 10); g.sfx('magic');
      await Promise.all(ten.map((c) => c.to({ x: ONES_X0 + 52, y: MAT.y, s: 0.6 }, 0.4)));
      ten.forEach((c) => c.remove('none')); g.fx('sparkle', ONES_X0 + 52, MAT.y);
      addTen(ONES_X0 + 52, MAT.y); layout();
    };
    const clear = () => { [...tens, ...ones].forEach((p) => p.remove('none')); tens.length = 0; ones.length = 0; layout(); };
    const setTo = (n) => { clear(); for (let i = 0; i < Math.floor(n / 10); i++) addTen(TENS_X0 + i * 30, MAT.y + 20); for (let i = 0; i < n % 10; i++) addOne(ONES_X0, MAT.y); layout(); };
    layout();
    g.rounds(lv.rounds);
    const check = g.prop('star', {}, { x: 860, y: 140, s: 1.2, r: 80, anim: 'pulse', layer: 'front' });
    await g.instruct('bunny', lv.mode === 'read' ? 'Count the tens and the ones to find the number!' : 'Build the number on my sign! Drag ten-sticks and ones onto the mat, or tap the boxes. Tap the star when you are done.',
      { ar: 'ابني الرقم باستخدام العشرات والآحاد ثم اضغطي على النجمة' });
    for (let r = 0; r < lv.rounds; r++) {
      const target0 = Math.floor(g.rand(lv.range[0], lv.range[1] + 1));
      const target = lv.mode === 'tenmore' ? target0 + 10 : target0;
      const tr = g.attempt(lv.mode === 'read' ? 'math.cc.count-100' : 'math.1.place-value');
      if (lv.mode === 'read') {
        setTo(target); live.draw(''); sign.draw(`<g stroke="${INK}" stroke-width="5"><rect x="-120" y="-60" width="240" height="120" rx="24" fill="#fff6c2"/></g>${txt('?', 80)}`);
        check.g.style.display = 'none';
        await g.say('bunny', 'Tap the tens side to count the ten-sticks by tens. Then tap the ones side to count on by ones.');
        // big tap areas (the two halves of the mat): each tap lights up and counts the next piece
        const half = (dx, w) => g.sprite(`<rect x="${-w / 2}" y="${-MAT.h / 2}" width="${w}" height="${MAT.h}" fill="#fff" fill-opacity="0"/>`, { x: MAT.x + dx, y: MAT.y, r: w / 2, layer: 'front' });
        const tensHit = half(-115, 330), onesHit = half(165, 230); // the mat's divider is at x + 50
        let k = 0; const todo = [...tens, ...ones];
        while (todo.length) {
          const t = todo.shift();
          await g.tap([t.kind === 'ten' ? tensHit : onesHit]);
          t.glow(true); g.fx('sparkle', t.x, t.y, 5);
          k += t.kind === 'ten' ? 10 : 1; g.sfx('tap'); await g.word(say2(k), 'bunny');
        }
        [...tens, ...ones].forEach((t) => t.glow(false)); tensHit.remove('none'); onesHit.remove('none');
        const opts = g.shuffle([target, target + 10 <= 99 ? target + 10 : target - 10, (target % 10) * 10 + Math.floor(target / 10) === target ? target + 1 : (target % 10) * 10 + Math.floor(target / 10)]);
        const cards = opts.map((n, i) => { const c = g.sprite(`<g stroke="${INK}" stroke-width="5"><rect x="-80" y="-56" width="160" height="112" rx="24" fill="#fff"/></g>${txt(n, 72)}`, { x: 390 + i * 210, y: 150, r: 90, pop: true, layer: 'front' }); c.n = n; return c; });
        await g.say('bunny', 'Which number did we build?');
        await ask(g, cards, (c) => c.n === target, { skill: 'math.1.place-value', who: 'bunny', hint: 'The tens come first, then the ones.', guide: `${say2(target)}! This one.` });
        tr.done(`read ${target}`);
        cards.forEach((c) => c.remove());
      } else {
        if (lv.mode === 'tenmore') { setTo(target0); sign.draw(`<g stroke="${INK}" stroke-width="5"><rect x="-150" y="-60" width="300" height="120" rx="24" fill="#fff6c2"/></g>${txt(`${target0} + 10`, 64)}`); }
        else { clear(); sign.draw(`<g stroke="${INK}" stroke-width="5"><rect x="-120" y="-60" width="240" height="120" rx="24" fill="#fff6c2"/></g>${txt(target, 84)}`); }
        // listen for building straight away, so taps during the instruction are not lost
        const built = buildLoop(g, { rodBox, cubeBox, check, tens, ones, addTen, addOne, layout, bundle, value, target, tr, target0, mode: lv.mode });
        built.catch(() => {});
        await g.instruct('bunny', lv.mode === 'tenmore' ? `Here is ${say2(target0)}. Show ten more!` : `Build ${say2(target)}!`, { ar: lv.mode === 'tenmore' ? 'أضيفي عشرة' : `ابني الرقم ${target}` });
        await built;
        tr.done(`built ${target}`);
        bunny.pose('cheer'); g.sfx('ding'); g.fx('stars', 600, 470, 16);
        await g.say('bunny', `${tens.length} tens and ${ones.length} ones make ${say2(target)}!`, { expr: 'excited' });
        bunny.pose('idle');
      }
      g.roundDone();
    }
    await g.celebrate('bunny', 'What a builder! Tens and ones are easy for you, {name}!');
  },
};

// All interaction for building: drag a box onto the mat (or tap the box) to add a piece;
// drag a piece off the mat (or tap it) to take it back; tap the star to check.
function buildLoop(g, o) {
  const inMat = (sp) => Math.abs(sp.x - MAT.x) < MAT.w / 2 + 20 && Math.abs(sp.y - MAT.y) < MAT.h / 2 + 20;
  let busy = false;
  return g.hold((resolve) => {
    const offs = [];
    const wirePiece = (p) => { if (p.wired) return; p.wired = true; p.off = g.draggable(p, {
      onTap: () => take(p), onDrop: () => { if (!inMat(p)) take(p); else o.layout(); } }); };
    const take = (p) => { const list = p.kind === 'ten' ? o.tens : o.ones; const i = list.indexOf(p); if (i < 0) return; list.splice(i, 1); p.remove(); g.sfx('pop'); o.layout(); };
    // adds run one after another (bundling animates), so quick taps are queued, never dropped
    let queue = Promise.resolve();
    const addNow = async (kind, x, y) => {
      if (kind === 'ten') { if (o.tens.length < 9) o.addTen(x, y); } else o.addOne(x, y);
      [...o.tens, ...o.ones].forEach(wirePiece); o.layout();
      try { await o.bundle(); [...o.tens, ...o.ones].forEach(wirePiece); } catch (e) { /* exit */ }
    };
    const add = (kind, x, y) => { queue = queue.then(() => addNow(kind, x, y)).catch(() => {}); };
    const box = (b, kind) => offs.push(g.draggable(b, {
      onTap: () => add(kind, b.x, b.y),
      onDrop: () => { const over = inMat(b); const x = b.x, y = b.y; b.to({ x: b.hx ?? b.x0, y: b.hy ?? b.y0 }, 0.25).catch(() => {}); if (over) add(kind, x, y); } }));
    o.rodBox.x0 = o.rodBox.x; o.rodBox.y0 = o.rodBox.y; o.rodBox.hx = o.rodBox.x; o.rodBox.hy = o.rodBox.y;
    o.cubeBox.hx = o.cubeBox.x; o.cubeBox.hy = o.cubeBox.y;
    box(o.rodBox, 'ten'); box(o.cubeBox, 'one');
    [...o.tens, ...o.ones].forEach(wirePiece);
    offs.push(g.draggable(o.check, { onTap: async () => {
      if (busy) return; busy = true;
      try {
        await queue;
        if (o.value() === o.target) { offs.forEach((f) => f()); [...o.tens, ...o.ones].forEach((p) => { p.off && p.off(); p.wired = false; p.g.classList.remove('draggable'); }); resolve(); return; }
        o.tr.miss(); g.nope(o.check);
        const t = Math.floor(o.target / 10), n = o.target % 10;
        if (o.tr.misses === 1) await g.say('bunny', `Not quite. ${say2(o.target)} has ${nw(t)} tens and ${nw(n)} ones. Look at the mat!`, { expr: 'thinking' });
        else { o.tr.assist(); await g.say('bunny', `We need ${nw(t)} ten-sticks and ${nw(n)} ones. We have ${nw(o.tens.length)} tens and ${nw(o.ones.length)} ones.`); }
      } catch (e) { /* exit */ }
      busy = false;
    } }));
    g.cleanups.push(() => offs.forEach((f) => f()));
  });
}

function boxArt(inner, label) {
  return `<g stroke="${INK}" stroke-width="5"><rect x="-90" y="-50" width="180" height="100" rx="22" fill="#fff"/></g>${inner}`;
}
