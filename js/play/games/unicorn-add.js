// Unicorn Addition. Two clouds hold gems. The child drags each cloud to Rainbow's basket
// (or taps the cloud, then the basket); the gems tumble in and are counted aloud. Then the
// child shows how many in all by tapping a number stone, and Rainbow trots onto it.
import { INK } from '../../art/characters.js';
import { bigCloud, gem, stoneRow, nw, txt, tapToCount, clearBadges } from '../art/math.js';

const GEMS = ['#ff6fa5', '#5ab0ff', '#ffd65a', '#8fe3b0', '#b58cf0'];
const BX = 760, BY = 560; // basket

export default {
  levels: [
    { name: 'Add within 5', max: 5, rounds: 3, countAll: true, skill: 'math.oa.add-5' },
    { name: 'Add within 10', max: 10, rounds: 3, skill: 'math.oa.add-10' },
    { name: 'Add zero or one', max: 10, rounds: 4, plus: [0, 1], skill: 'math.oa.add-10' },
    { name: 'Doubles', max: 10, rounds: 3, doubles: true, skill: 'math.oa.add-10' },
    { name: 'Add within 20', max: 20, rounds: 3, skill: 'math.1.add-20', grade: '1' },
  ],
  levelArt: (lv) => `<g transform="translate(-34 -10) scale(.3)">${bigCloud()}</g><g transform="translate(34 -10) scale(.3)">${bigCloud()}</g>${txt(lv.plus ? '+1' : lv.doubles ? '2+2' : '+', 40, 44)}<g transform="translate(-34 -14) scale(.6)">${gem('#ff6fa5')}</g><g transform="translate(34 -14) scale(.6)">${gem('#5ab0ff')}</g>`,

  async play(g, lv) {
    const uni = g.addActor('rainbow', { x: 400, y: 620, s: 0.4 });
    const basket = g.prop('basket', {}, { x: BX, y: BY, s: 1.9, layer: 'back', r: 140 });
    g.rounds(lv.rounds);
    await g.instruct('rainbow', 'I am collecting magic gems! Drag each cloud to my basket, or tap a cloud and then the basket.', { ar: 'اسحبي كل غيمة إلى السلة لنجمع الجواهر' });
    for (let r = 0; r < lv.rounds; r++) {
      let a, b;
      if (lv.plus) { b = lv.plus[r % 2]; a = Math.floor(g.rand(2, 9)); }
      else if (lv.doubles) { a = b = [2, 3, 4, 5][r % 4]; }
      else if (lv.max === 5) { a = Math.floor(g.rand(1, 4)); b = Math.floor(g.rand(1, 6 - a)); }
      else if (lv.max === 10) { a = Math.floor(g.rand(2, 8)); b = Math.floor(g.rand(1, 11 - a)); }
      else { a = Math.floor(g.rand(6, 11)); b = Math.floor(g.rand(3, 21 - a)); b = Math.min(b, 10); }
      const sum = a + b;
      const color = GEMS[r % GEMS.length], color2 = GEMS[(r + 2) % GEMS.length];
      const mkCloud = (x, n, c) => {
        const cl = g.sprite(bigCloud() + gemsGrid(n, c), { x, y: 230, s: 0.78, r: 140, anim: 'float', pop: true });
        cl.n = n; cl.c = c; return cl;
      };
      const clouds = [mkCloud(440, a, color), mkCloud(770, b, color2)];
      const inBasket = [];
      await g.say('rainbow', b === 0 ? `This cloud has ${nw(a)} gems. That cloud has zero gems!` : `This cloud has ${nw(a)} gems. That cloud has ${nw(b)} gems.`);
      let left = clouds.slice();
      while (left.length) {
        const { item, target } = await g.dragTo(left, [basket]);
        if (target !== basket) continue;
        left = left.filter((c) => c !== item); item.locked = true;
        item.anim(''); await item.to({ x: BX, y: BY - 230, s: 0.6 }, 0.4);
        item.draw(bigCloud());
        if (item.n === 0) { g.sfx('boing'); await g.say('rainbow', 'Zero gems! Nothing falls. Adding zero changes nothing.'); }
        for (let i = 0; i < item.n; i++) {
          const k = inBasket.length; const p = slot(k);
          const s = g.sprite(gem(item.c), { x: BX + g.rand(-30, 30), y: BY - 200, s: 0.9, layer: 'mid', r: 50 });
          inBasket.push(s); g.sfx('coin');
          await s.to({ x: p.x, y: p.y }, 0.35);
          if (lv.countAll) await g.word(nw(k + 1), 'rainbow');
        }
        if (!lv.countAll && item.n) await g.say('rainbow', `${nw(item.n)} gems!`);
        item.to({ y: -200, s: 0.3 }, 0.8).then(() => item.remove('none')).catch(() => {});
        basket.g.parentNode.append(basket.g);
      }
      basket.g.parentNode.prepend(basket.g);
      await g.instruct('rainbow', lv.countAll ? 'How many gems in all? Tap that number and I will hop there!' : `${nw(a)} and ${nw(b)} more. How many gems in all? You can tap the basket to count the gems, then tap the number.`,
        { ar: 'كم جوهرة في المجموع؟ اضغطي على الرقم' });
      const lo = sum <= 10 ? (lv.max === 5 ? 0 : 1) : 11, hi = sum <= 10 ? (lv.max === 5 ? 5 : 10) : 20;
      const stones = stoneRow(g, lo, hi, 840, hi - lo > 6 ? 0.56 : 0.66);
      const tr = g.attempt(lv.skill);
      let counted = 0; const countedSet = new Set();
      for (;;) {
        // gems are small, so the whole basket is the counting target: each tap counts the next gem
        const t = await g.tap(counted < inBasket.length ? [...stones, basket] : stones, { hint: false });
        if (t === basket) { const gm = inBasket.find((x) => !countedSet.has(x)); countedSet.add(gm); counted++; badgeOn(gm, counted); g.sfx('tap'); g.word(nw(counted), 'rainbow').catch(() => {}); continue; }
        await uni.to(t.x, t.y - 20, 0.8);
        if (t.n === sum) { g.yes(t); break; }
        tr.miss(); g.nope(t);
        if (tr.misses === 1) await g.say('rainbow', 'Hmm, let us count all the gems in my basket again.', { expr: 'thinking' });
        else {
          tr.assist();
          for (let i = 0; i < inBasket.length; i++) { inBasket[i].glow(true); await g.word(nw(i + 1), 'rainbow'); inBasket[i].glow(false); }
          stones.find((s) => s.n === sum).glow(true);
          await g.say('rainbow', `${nw(sum)}! Hop to the glowing stone.`);
        }
      }
      tr.done(`${a} + ${b} = ${sum}`);
      uni.pose('jump'); g.fx('stars', t0(stones, sum).x, t0(stones, sum).y - 120, 14);
      await g.say('rainbow', `${nw(a)} plus ${nw(b)} makes ${nw(sum)}!`, { expr: 'excited' });
      uni.pose('idle');
      stones.forEach((s) => s.remove()); inBasket.forEach((s) => s.remove());
      await uni.to(400, 620, 0.8);
      g.roundDone();
    }
    await g.celebrate('rainbow', 'My basket is sparkling with gems! Thank you, {name}!');
  },
};

const t0 = (stones, n) => stones.find((s) => s.n === n);
function slot(k) { return { x: BX - 84 + (k % 5) * 42, y: BY - 34 - Math.floor(k / 5) * 40 }; }
function gemsGrid(n, c) {
  let s = '';
  for (let i = 0; i < n; i++) { const cols = Math.min(5, n); const row = Math.floor(i / 5), col = i % 5; s += `<g transform="translate(${-((cols - 1) * 44) / 2 + col * 44} ${-30 + row * 46}) scale(.85)">${gem(c)}</g>`; }
  return s;
}
function badgeOn(sp, k) {
  clearBadges(sp);
  const b = document.createElementNS('http://www.w3.org/2000/svg', 'g'); b.setAttribute('class', 'count-badge');
  b.setAttribute('transform', 'translate(0 -36) scale(.7)');
  b.innerHTML = `<circle r="24" fill="#fff" stroke="${INK}" stroke-width="4"/><text y="10" text-anchor="middle" font-size="28" font-weight="800" fill="${INK}" font-family="Baloo 2, Nunito, system-ui">${k}</text>`;
  sp.inner.append(b);
}
