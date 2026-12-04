// Coin Shop: choose a toy or treat, read its price tag (numeral + dots), then pay exactly
// by moving coins from the purse to the counter (drag, or tap a coin then tap the counter).
// Bunny Boo counts every coin aloud. Change is never needed: too many coins are handed back.
// Levels move from 1-coins to 5- and 10-coins, adding two prices, and "do I have enough?".
import { INK } from '../../art/characters.js';
import { FOOD, food, priceTag, COIN_VALUE } from '../art/food.js';
import { NUMBER_WORDS, css } from '../kit.js';

const numWord = (n) => NUMBER_WORDS[n] || String(n);
export const pic = (g, kind, opts = {}) => (FOOD[kind] ? food(kind, opts) : g.art(kind, opts));
const HIT = '<circle r="62" fill="transparent" stroke="none"/>';
const NAMES = { toy: 'teddy bear', ball: 'ball', balloon: 'balloon', kite: 'kite', drum: 'drum', car: 'toy car', donut: 'donut', cookie: 'cookie', cupcake: 'cupcake', muffin: 'muffin', juice: 'juice', book: 'book', strawberry: 'strawberry', croissant: 'croissant' };
export const itemName = (k) => NAMES[k] || k;

// Pay `price` from a purse { 1: n, 5: n, 10: n }. Resolves when the counter holds exactly `price`.
// Records one observation for `skill` (independent / retry / guided).
export async function payAt(g, { price, purse, who = 'bunny', skill = 'math.cc.count-10', purseAt = [400, 780], matAt = [745, 790], detail }) {
  css('coinpay', '.coin-stack text{pointer-events:none}.coin-placed{pointer-events:none}');
  const left = { ...purse };
  const purseSp = g.sprite(food('purse'), { x: purseAt[0], y: purseAt[1], s: 1.25, layer: 'back' });
  const mat = g.sprite(food('counter'), { x: matAt[0], y: matAt[1], s: 0.72, layer: 'back', r: 160 });
  const denoms = [10, 5, 1].filter((d) => left[d] > 0);
  const slotX = (i) => purseAt[0] + (denoms.length === 1 ? 0 : (i - (denoms.length - 1) / 2) * 92);
  let stacks = [];
  const drawStacks = () => {
    stacks.forEach((s) => s.remove('none'));
    stacks = denoms.map((d, i) => {
      if (!left[d]) return null;
      const under = Math.min(left[d] - 1, 6);
      const sp = g.sprite(`${Array.from({ length: under }, (_, k) => `<g transform="translate(0 ${(under - k) * 6})" opacity=".9">${food('coin' + d)}</g>`).join('')}${food('coin' + d)}${HIT}`,
        { x: slotX(i), y: purseAt[1] - 4, s: d === 1 ? 1.25 : 1.05, cls: 'coin-stack', r: 60 });
      sp.value = d; return sp;
    }).filter(Boolean);
  };
  drawStacks();
  const placed = [];
  let total = 0;
  const tr = g.attempt(skill);
  while (total < price) {
    const { item } = await g.dragTo(stacks, [mat]);
    const v = item.value; left[v]--;
    const k = placed.length;
    const c = g.sprite(food('coin' + v), { x: item.x, y: item.y, s: 0.9, layer: 'front', cls: 'coin-placed' });
    item.remove('none'); stacks = stacks.filter((s) => s !== item);
    await c.to({ x: matAt[0] - 92 + (k % 5) * 46, y: matAt[1] - 18 + Math.floor(k / 5) * 34 }, 0.3);
    placed.push(c); total += v; g.sfx('coin');
    drawStacks();
    await g.word(numWord(total), who);
    if (total > price) {
      tr.miss();
      await g.say(who, `Oops, that is ${total}. We only need ${price}. Here is that coin back!`, { expr: 'surprised' });
      const back = placed.pop(); total -= v; left[v]++;
      await back.to({ x: purseAt[0], y: purseAt[1] }, 0.4); back.remove('none'); drawStacks();
      if (tr.misses >= 2) { tr.assist(); const one = stacks.find((s) => s.value === 1); if (one) one.glow(true); await g.say(who, `We need ${price - total} more. Try the little 1 coins!`); }
    }
  }
  tr.done(detail || `paid ${price}`);
  g.sfx('cash');
  await g.say(who, `${numWord(price)} coins! That is just right. Thank you!`, { expr: 'excited' });
  [...placed, ...stacks, purseSp, mat].forEach((s) => s.remove());
  await g.wait(0.3);
}

const SHOP = ['toy', 'ball', 'balloon', 'kite', 'drum', 'car', 'donut', 'cookie', 'cupcake', 'muffin', 'juice', 'book'];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export default {
  levels: [
    { name: 'Pay 1 to 5', prices: [1, 5], purse: { 1: 8 } },
    { name: 'Pay 6 to 10', prices: [6, 10], purse: { 1: 12 } },
    { name: 'Five coins', prices: [5, 10], purse: { 5: 2, 1: 8 }, skill: 'math.oa.add-10' },
    { name: 'Ten coins', prices: [11, 20], purse: { 10: 2, 5: 2, 1: 8 }, skill: 'math.1.word-problems', grade: '1' },
    { name: 'Two treats', prices: [1, 5], two: true, purse: { 5: 1, 1: 10 }, skill: 'math.oa.add-10' },
    { name: 'Enough coins?', prices: [3, 9], enough: true, skill: 'math.cc.compare' },
  ],
  levelArt: (lv) => `<g transform="translate(-30 -6)">${food('coin1')}</g>${lv.purse?.[5] ? `<g transform="translate(20 -14) scale(.8)">${food('coin5')}</g>` : ''}${lv.purse?.[10] ? `<g transform="translate(34 30) scale(.7)">${food('coin10')}</g>` : `<g transform="translate(26 30) scale(.5)">${priceTag(lv.prices[1])}</g>`}`,

  async play(g, lv) {
    g.setEnv('meadow');
    // market stall: awning, posts and a shelf
    g.sprite(`<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="-330" y="-40" width="660" height="40" rx="10" fill="#e3b072"/><path d="M-310 0 V330 M310 0 V330" stroke-width="12"/>
      <path d="M-350 -40 L-330 -150 H330 L350 -40Z" fill="#fff"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${-330 + i * 94} -150 L${-350 + i * 100} -40 H${-300 + i * 100} L${-283 + i * 94} -150Z" fill="#ff9fc4"/>`).join('')}
      <path d="M-350 -40 ${Array.from({ length: 7 }, (_, i) => `q50 40 100 0`).join(' ')}" fill="#ff9fc4"/></g>`, { x: 600, y: 440, layer: 'back' });
    const shk = g.addActor('bunny', { x: 880, y: 650, s: 0.4, dir: 'left' });
    const ROUNDS = 3; g.rounds(ROUNDS);
    await g.instruct('bunny', 'Welcome to my shop, {name}! Look at the price tag, then put that many coins on the counter.', { ar: 'انظري إلى السعر، ثم ضعي هذا العدد من العملات على الطاولة' });
    const skill = lv.skill || 'math.cc.count-10';
    for (let r = 0; r < ROUNDS; r++) {
      const kinds = g.shuffle(SHOP).slice(0, 3);
      const prices = kinds.map(() => rnd(lv.prices[0], lv.prices[1]));
      let purseN = 0;
      if (lv.enough) { purseN = rnd(5, 7); prices[0] = purseN + rnd(1, 2); prices[1] = rnd(2, purseN); prices[2] = rnd(2, purseN); }
      const goods = kinds.map((k, i) => {
        const sp = g.sprite(pic(g, k) + HIT, { x: 400 + i * 200, y: 330, s: 1.05, pop: true, r: 90 }).anim('bob');
        sp.kind = k; sp.price = prices[i];
        sp.tag = g.sprite(priceTag(prices[i]), { x: 400 + i * 200, y: 460, s: 0.8, layer: 'mid' });
        return sp;
      });
      let chosen = [];
      if (lv.enough) {
        const purse = g.sprite(food('purse'), { x: 420, y: 780, s: 1.1, layer: 'back' });
        const coins = Array.from({ length: purseN }, (_, i) => g.sprite(food('coin1'), { x: 330 + (i % 4) * 60, y: 750 + Math.floor(i / 4) * 56, s: 0.95, layer: 'mid' }));
        await g.instruct('bunny', 'Here is your purse. Count your coins, then choose something you have enough coins for!', { ar: 'عدي عملاتك ثم اختاري شيئًا يكفيه مالك' });
        for (let i = 0; i < coins.length; i++) { coins[i].set({ s: 1.15 }); g.sfx('coin'); await g.word(numWord(i + 1), 'bunny'); coins[i].set({ s: 0.95 }); }
        const tr = g.attempt('math.cc.compare');
        for (;;) {
          const it = await g.tap(goods);
          if (it.price <= purseN) { tr.done(`afford ${it.price} with ${purseN}`); chosen = [it]; break; }
          tr.miss(); g.nope(it);
          await g.say('bunny', `The ${itemName(it.kind)} costs ${it.price}. You have ${purseN} coins. ${it.price} is more than ${purseN}, so it is not enough. Choose something else!`, { expr: 'thinking' });
          if (tr.misses >= 2) { tr.assist(); goods.filter((x) => x.price <= purseN).forEach((x) => x.glow(true)); }
        }
        coins.forEach((c) => c.remove('none')); purse.remove('none');
        lv = { ...lv, purse: { 1: purseN } };
      } else {
        await g.instruct('bunny', lv.two ? 'Choose two treats to buy!' : 'What would you like to buy? Tap it!', { ar: lv.two ? 'اختاري شيئين' : 'ماذا تريدين أن تشتري؟' });
        for (let k = 0; k < (lv.two ? 2 : 1); k++) {
          const it = await g.tap(goods.filter((x) => !chosen.includes(x)));
          chosen.push(it); g.sfx('pop'); g.word(itemName(it.kind)).catch(() => {});
          it.glow(true);
        }
      }
      goods.forEach((x) => x.glow(false));
      // bring the chosen goods to the front of the counter
      for (const [i, it] of chosen.entries()) { it.anim(''); it.to({ x: chosen.length === 1 ? 560 : 470 + i * 170, y: 580, s: 0.9 }, 0.5).catch(() => {}); it.tag.to({ x: chosen.length === 1 ? 680 : 470 + i * 170 + 70, y: 590, s: 0.6 }, 0.5).catch(() => {}); }
      goods.filter((x) => !chosen.includes(x)).forEach((x) => { x.remove(); x.tag.remove(); });
      await g.wait(0.6);
      const price = chosen.reduce((a, x) => a + x.price, 0);
      if (chosen.length === 2) await g.instruct('bunny', `${chosen[0].price} coins and ${chosen[1].price} coins. Put them together: ${price} coins in all!`, { ar: `${price} عملة في المجموع` });
      else await g.instruct('bunny', `The ${itemName(chosen[0].kind)} costs ${numWord(price)}. Put ${numWord(price)} ${price === 1 ? 'coin' : 'coins'} on the counter!`, { ar: `ضعي ${price} على الطاولة` });
      await payAt(g, { price, purse: lv.purse, skill: lv.enough ? 'math.cc.count-10' : skill, detail: `paid ${price}` });
      shk.pose('cheer');
      for (const it of chosen) { await it.to({ x: 330, y: 230, s: 0.5 }, 0.5); g.fx('stars', 330, 230, 8); it.remove('none'); it.tag.remove('none'); }
      shk.pose('idle');
      await g.say('bunny', g.pick(['Enjoy it, {name}!', 'Here you go! Have fun!', 'It is all yours!']));
      g.roundDone();
    }
    await g.celebrate('bunny', 'Thank you for shopping with me, {name}! You counted your coins so well.');
  },
};
