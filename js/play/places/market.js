// [child]'s Little Supermarket. Bunny Boo reads a picture shopping list aloud; the child walks the
// aisles (picture buttons under the stage), drags products into the basket (or taps a product then
// the basket) and counts them. Later levels sort the shopping at home and pay at the till with coins.
import { INK } from '../../art/characters.js';
import { food, priceTag } from '../art/food.js';
import { NUMBER_WORDS, css } from '../kit.js';
import { payAt } from '../games/shopping.js';

const W = (n) => NUMBER_WORDS[n] || String(n);
const HIT = (r = 60) => `<circle r="${r}" fill="transparent" stroke="none"/>`;
const AISLES = {
  fruit: { name: 'fruit and vegetables', items: ['apple', 'banana', 'orange', 'strawberry', 'carrot', 'broccoli'] },
  bakery: { name: 'bakery', items: ['bread', 'croissant', 'muffin', 'donut', 'cookie', 'cupcake'] },
  dairy: { name: 'milk and eggs', items: ['milk', 'cheese', 'eggs', 'butter', 'juice'] },
  home: { name: 'soap and cleaning', items: ['soap', 'toothpaste', 'tissues', 'toiletroll', 'sponge'] },
};
const ONE = { apple: 'apple', banana: 'banana', orange: 'orange', strawberry: 'strawberry', carrot: 'carrot', broccoli: 'broccoli', bread: 'loaf of bread', croissant: 'croissant', muffin: 'muffin', donut: 'donut', cookie: 'cookie', cupcake: 'cupcake', milk: 'milk', cheese: 'cheese', eggs: 'box of eggs', butter: 'butter', juice: 'juice', soap: 'soap', toothpaste: 'toothpaste', tissues: 'box of tissues', toiletroll: 'toilet roll', sponge: 'sponge', cereal: 'cereal', rice: 'rice' };
const MANY = { apple: 'apples', banana: 'bananas', orange: 'oranges', strawberry: 'strawberries', carrot: 'carrots', broccoli: 'broccoli', bread: 'loaves of bread', croissant: 'croissants', muffin: 'muffins', donut: 'donuts', cookie: 'cookies', cupcake: 'cupcakes', milk: 'bottles of milk', cheese: 'cheeses', eggs: 'boxes of eggs', butter: 'butters', juice: 'juices', soap: 'soaps', toothpaste: 'toothpastes', tissues: 'boxes of tissues', toiletroll: 'toilet rolls', sponge: 'sponges' };
const MASS = new Set(['milk', 'cheese', 'butter', 'juice', 'soap', 'toothpaste', 'broccoli', 'bread', 'cereal', 'rice']);
const withA = (k) => (MASS.has(k) ? 'some ' + nm(k) : (/^[aeiou]/.test(nm(k)) ? 'an ' : 'a ') + nm(k));
const nm = (k, n = 1) => (n === 1 ? ONE[k] || k : MANY[k] || k + 's');
const aisleOf = (k) => Object.keys(AISLES).find((a) => AISLES[a].items.includes(k));
const PLACES = { fridge: ['milk', 'cheese', 'butter', 'eggs', 'juice'], cupboard: ['bread', 'cereal', 'rice', 'cookie', 'croissant'], bathroom: ['soap', 'toothpaste', 'toiletroll', 'sponge', 'tissues'] };
const WHY = { fridge: 'It needs to stay cold, so it goes in the fridge.', cupboard: 'It stays fresh in the cupboard.', bathroom: 'We use it to wash, so it goes on the bathroom shelf.' };

function storeBg() {
  const tiles = [];
  for (let x = -400; x < 1600; x += 100) for (let y = 640; y < 1400; y += 65) tiles.push(`<rect x="${x}" y="${y}" width="100" height="65" fill="${Math.abs(x / 100 + (y - 640) / 65) % 2 ? '#f4f0ff' : '#e9e2fb'}"/>`);
  return `<rect x="-400" y="-600" width="2000" height="2100" fill="#fff6e8"/><rect x="-400" y="-600" width="2000" height="730" fill="#8fe3b0"/><rect x="-400" y="640" width="2000" height="900" fill="#e9e2fb"/>
    ${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 100 - 400} 130 q50 40 100 0" fill="${i % 2 ? '#fff' : '#8fe3b0'}" stroke="${INK}" stroke-width="4"/>`).join('')}
    <g transform="translate(600 62)"><rect x="-150" y="-36" width="300" height="72" rx="36" fill="#fff" stroke="${INK}" stroke-width="5"/><g transform="translate(-100 4) scale(.45)">${food('basket2')}</g>
      <text x="22" y="14" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="40" fill="${INK}">MARKET</text></g>
    ${tiles.join('')}<path d="M-400 640 H1600" stroke="${INK}" stroke-width="4"/>
    ${[200, 600, 1000].map((x) => `<g transform="translate(${x} 170)"><path d="M0 -40 V0" stroke="${INK}" stroke-width="4"/><path d="M-40 18 Q0 -14 40 18Z" fill="#ffd65a" stroke="${INK}" stroke-width="4"/></g>`).join('')}`;
}

export default {
  levels: [
    { name: 'Short list', list: 3, maxN: 1, aisles: ['fruit', 'bakery'] },
    { name: 'Count and shop', list: 3, maxN: 3, aisles: ['fruit', 'bakery', 'dairy'] },
    { name: 'Sorting day', sort: true },
    { name: 'Pay at the till', list: 3, maxN: 2, aisles: ['fruit', 'bakery', 'dairy', 'home'], till: 'ones' },
    { name: 'Coins and prices', list: 2, maxN: 1, aisles: ['fruit', 'bakery', 'dairy', 'home'], till: 'prices', grade: '1' },
  ],
  levelArt: (lv) => lv.sort ? `<g transform="translate(-30 0) scale(.3)">${food('fridge')}</g><g transform="translate(30 0) scale(.3)">${food('cupboard')}</g>`
    : lv.till ? `<g transform="scale(.5)">${food('register', { text: lv.till === 'prices' ? '10' : '5' })}</g><g transform="translate(40 40) scale(.8)">${food(lv.till === 'prices' ? 'coin10' : 'coin1')}</g>`
      : `<g transform="scale(.6)">${food('basket2')}</g><g transform="translate(-20 -20) scale(.5)">${food('banana')}</g>`,

  async play(g, lv, idx) {
    g.setBg(storeBg());
    css('market', `.mk-done{pointer-events:none}.game[data-game="market"] .g-tray button.aisle{width:76px;height:76px}.game[data-game="market"] .g-tray button.hint{animation:mk-hint 1s ease-in-out infinite}
      @keyframes mk-hint{50%{transform:translateY(-6px) scale(1.08);box-shadow:0 0 0 6px var(--yellow),0 4px 0 var(--ink)}}`);
    const bunny = g.addActor('bunny', { x: 320, y: 880, s: 0.38 });
    if (lv.sort) return sortingDay(g, bunny);
    // build the shopping list
    const aisles = lv.aisles;
    const pickFrom = g.shuffle(aisles).slice(0, lv.list);
    while (pickFrom.length < lv.list) pickFrom.push(g.pick(aisles));
    const used = new Set();
    const list = pickFrom.map((a, i) => {
      let k; do { k = g.pick(AISLES[a].items); } while (used.has(k)); used.add(k);
      const n = lv.maxN === 1 ? 1 : i === 0 ? lv.maxN : 1 + Math.floor(Math.random() * lv.maxN);
      return { k, n, got: 0, tr: null };
    });
    g.rounds(list.length);
    // list card + basket
    const card = g.sprite('', { x: 520, y: 770, layer: 'back' });
    const drawCard = () => card.draw(`<rect x="-120" y="-${list.length * 44 + 20}" width="240" height="${list.length * 88 + 40}" rx="20" fill="#fff" stroke="${INK}" stroke-width="5" transform="rotate(-2)"/>
      ${list.map((it, i) => `<g transform="translate(0 ${(i - (list.length - 1) / 2) * 88})" opacity="${it.got >= it.n ? 0.55 : 1}">
        <g transform="translate(-74 0)"><circle r="26" fill="#ff9fc4" stroke="${INK}" stroke-width="4"/><text y="10" text-anchor="middle" font-size="32" font-weight="800" fill="${INK}" font-family="Baloo 2">${it.n}</text></g>
        <g transform="translate(0 0) scale(.5)">${food(it.k)}</g>
        ${it.got >= it.n ? `<path d="M50 0 L64 14 L90 -16" fill="none" stroke="#3fbf7f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="72" y="10" text-anchor="middle" font-size="28" font-weight="800" fill="#8a7aa0" font-family="Baloo 2">${it.got}</text>`}</g>`).join('')}`);
    drawCard();
    const basket = g.sprite(food('basket2') + HIT(90), { x: 790, y: 770, s: 1.3, layer: 'back', r: 150 });
    const inBasket = [];
    const drawBasket = () => basket.draw(`${inBasket.slice(-6).map((k, i) => `<g transform="translate(${-48 + (i % 3) * 48} ${-46 - Math.floor(i / 3) * 26}) scale(.42)">${food(k)}</g>`).join('')}${food('basket2')}${HIT(90)}`);
    // shelves
    const shelfBack = g.sprite(`<rect x="-330" y="-190" width="660" height="390" rx="20" fill="#fffdf6" stroke="${INK}" stroke-width="5"/>${food('shelf', { w: 640 }).replace('<g ', '<g transform="translate(0 -10)" ')}${food('shelf', { w: 640 }).replace('<g ', '<g transform="translate(0 180)" ')}`, { x: 600, y: 370, layer: 'back' });
    const aisleSign = g.sprite('', { x: 600, y: 180, layer: 'mid' });
    let shelfItems = [], cur = null, hinted = null;
    const showAisle = (a) => {
      cur = a;
      shelfItems.forEach((s) => s.remove('none'));
      const its = AISLES[a].items;
      shelfItems = its.map((k, i) => {
        const row = i < 3 ? 0 : 1, col = row ? i - 3 : i, nRow = row ? its.length - 3 : Math.min(3, its.length);
        const sp = g.sprite(food(k) + HIT(56), { x: 600 + (col - (nRow - 1) / 2) * 190, y: row ? 480 : 300, s: 1.05, r: 72 });
        sp.k = k; if (k === hinted) sp.glow(true); return sp;
      });
      aisleSign.draw(`<rect x="-160" y="-28" width="320" height="56" rx="28" fill="#ffd65a" stroke="${INK}" stroke-width="4"/><text y="12" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="32" fill="${INK}">${AISLES[a].name}</text>`);
      g.trayEl.querySelectorAll('button.aisle').forEach((b) => { b.classList.toggle('on', b.dataset.a === a); if (b.dataset.a === a) b.classList.remove('hint'); });
    };
    let trayCb = null;
    g.tray(aisles.map((a) => `<button class="aisle" data-a="${a}" aria-label="${AISLES[a].name}"><svg viewBox="-70 -70 140 140">${{ fruit: `<g transform="translate(-18 6) scale(.8)">${food('apple')}</g><g transform="translate(24 -4) scale(.7)">${food('banana')}</g>`, bakery: `<g transform="scale(.85)">${food('bread')}</g>`, dairy: `<g transform="translate(-18 0) scale(.75)">${food('milk')}</g><g transform="translate(26 18) scale(.6)">${food('cheese')}</g>`, home: `<g transform="translate(-16 0) scale(.8)">${food('soap')}</g><g transform="translate(24 10) scale(.6)">${food('sponge')}</g>` }[a]}</svg></button>`).join(''), (b) => trayCb && trayCb(b));
    showAisle(aisles[0]);
    const nextTray = () => g.hold((res) => { trayCb = (b) => { trayCb = null; res(b); }; });

    await g.instruct('bunny', "Let's go shopping, {name}! Here is our list. I will read it to you.", { ar: 'هيا نتسوق! هذه قائمتنا.' });
    const readList = async () => { for (const it of list.filter((x) => x.got < x.n)) { await g.say('bunny', `${W(it.n)} ${nm(it.k, it.n)}.`); } };
    await readList();
    await g.instruct('bunny', 'Find each thing and put it in the basket. Tap the pictures at the bottom to walk to another aisle!', { ar: 'ضعي الأشياء في السلة. انقري على الصور في الأسفل للانتقال إلى ممر آخر' });
    let wrongs = 0;
    const hintAisle = (k) => {
      const a = aisleOf(k); hinted = k;
      g.trayEl.querySelectorAll('button.aisle').forEach((b) => b.classList.toggle('hint', b.dataset.a === a && a !== cur));
      shelfItems.forEach((s) => s.glow(s.k === k));
    };
    const nextNeeded = () => list.find((x) => x.got < x.n);
    while (list.some((x) => x.got < x.n)) {
      const dragP = g.dragTo(shelfItems, [basket]);
      const trayP = nextTray();
      dragP.catch(() => {}); trayP.catch(() => {});
      const res = await Promise.race([dragP, trayP]);
      if (res instanceof HTMLElement) {
        // walked to another aisle: the old shelf items (and their drag listeners) are replaced
        basket.g.classList.remove('droppable', 'hover');
        g.sfx('step'); showAisle(res.dataset.a); g.word(AISLES[res.dataset.a].name).catch(() => {});
        if (wrongs >= 2) hintAisle(nextNeeded().k);
        continue;
      }
      trayCb = null;
      const { item } = res;
      const it = list.find((x) => x.k === item.k);
      if (!it) {
        wrongs++; g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.35).catch(() => {});
        const nx = nextNeeded();
        await g.say('bunny', `That is ${withA(item.k)}. It is not on our list. We need ${W(nx.n - nx.got)} ${nm(nx.k, nx.n - nx.got)}${aisleOf(nx.k) !== cur ? `, from the ${AISLES[aisleOf(nx.k)].name} aisle` : ''}.`, { expr: 'thinking' });
        if (wrongs >= 2) hintAisle(nextNeeded().k);
        continue;
      }
      it.tr = it.tr || g.attempt('math.cc.count-10');
      if (it.got >= it.n) {
        it.tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.35).catch(() => {});
        await g.say('bunny', `We already have ${W(it.got)} ${nm(it.k, it.got)}. The list says ${W(it.n)}. That is enough!`, { expr: 'thinking' });
        continue;
      }
      // into the basket
      item.locked = true;
      await item.to({ x: basket.x, y: basket.y - 60, s: 0.5 }, 0.3);
      item.remove('none');
      inBasket.push(item.k); drawBasket(); g.sfx('pop');
      const ns = g.sprite(food(item.k) + HIT(56), { x: item.hx, y: item.hy, s: 1.05, r: 72, pop: true }); ns.k = item.k; if (item.k === hinted) ns.glow(true);
      shelfItems = shelfItems.map((s) => (s === item ? ns : s));
      it.got++; drawCard();
      await g.word(W(it.got), 'bunny');
      if (it.got === it.n) {
        it.tr.done(`${it.n} ${it.k}`); g.roundDone(); g.sfx('correct'); g.fx('sparkle', 520, 770, 8);
        g.trayEl.querySelectorAll('button.aisle').forEach((b) => b.classList.remove('hint')); shelfItems.forEach((s) => s.glow(false)); wrongs = 0; hinted = null;
        const nx = nextNeeded();
        await g.say('bunny', `${W(it.n)} ${nm(it.k, it.n)}. Tick! ${nx ? `Next, ${W(nx.n)} ${nm(nx.k, nx.n)}.` : 'That is everything on our list!'}`, { expr: 'excited' });
      }
    }
    g.clearTray(); trayCb = null;
    shelfItems.forEach((s) => s.remove('none')); shelfBack.remove('none'); aisleSign.remove('none');
    if (!lv.till) { card.remove(); await g.celebrate('bunny', 'We found everything on the list! Great shopping, {name}!'); return; }
    // ---- the till ----
    card.remove('none');
    const cashier = g.addActor('bella', { x: 880, y: 600, s: 0.36, dir: 'left' });
    const desk = g.sprite(`<rect x="-200" y="-30" width="400" height="200" rx="20" fill="#c9a7f5" stroke="${INK}" stroke-width="5"/><rect x="-200" y="-40" width="400" height="26" rx="10" fill="#4a3b6b"/>`, { x: 760, y: 500, layer: 'back' });
    const reg = g.sprite(food('register', { text: '0' }), { x: 840, y: 400, s: 0.8, layer: 'mid' });
    await g.say('bella', 'Hello! Welcome to my till. Let me scan your shopping.', { expr: 'excited' });
    bunny.to(300, 880, 0.6).catch(() => {});
    await basket.to({ x: 420, y: 560, s: 1 }, 0.5);
    const counted = [];
    let total = 0;
    const priced = lv.till === 'prices' ? inBasket.map((k, i) => ({ k, p: i === 0 ? 3 + Math.floor(Math.random() * 4) : 2 + Math.floor(Math.random() * 3) })) : inBasket.map((k) => ({ k, p: 1 }));
    for (let i = 0; i < priced.length; i++) {
      const { k, p } = priced[i];
      const sp = g.sprite(food(k), { x: 420, y: 520, s: 0.6, layer: 'front' });
      await sp.to({ x: 600 + (i % 4) * 70, y: 440 - Math.floor(i / 4) * 50, s: 0.6 }, 0.35);
      g.sfx('ding'); counted.push(sp); total += p;
      if (lv.till === 'prices') {
        const tag = g.sprite(priceTag(p), { x: 600 + i * 150, y: 330, s: 0.7, layer: 'front', pop: true }); counted.push(tag);
        await g.say('bella', `The ${nm(k)} costs ${W(p)}.`);
      } else { reg.draw(food('register', { text: String(total) })); await g.word(W(i + 1), 'bella'); }
    }
    let price = total;
    if (lv.till === 'prices') {
      // add the two prices: choose the total from three number cards
      const [a, b] = priced.map((x) => x.p);
      await g.instruct('bella', `${W(a)} and ${W(b)}. How much is that altogether? Tap the number.`, { ar: `${a} و ${b}، كم المجموع؟` });
      const opts = g.shuffle([price, price + 1, Math.max(1, price - 1 === a || price - 1 === b ? price + 2 : price - 1)]);
      const cards = opts.map((n, i) => { const c = g.sprite(`<rect x="-62" y="-62" width="124" height="124" rx="26" fill="#fff" stroke="${INK}" stroke-width="5"/><text y="22" text-anchor="middle" font-size="64" font-weight="800" fill="${INK}" font-family="Baloo 2">${n}</text>`, { x: 420 + i * 170, y: 720, r: 70, pop: true }); c.n = n; return c; });
      const tr = g.attempt('math.oa.add-10');
      for (;;) {
        const c = await g.tap(cards);
        if (c.n === price) { tr.done(`${a}+${b}`); g.yes(c); break; }
        tr.miss(); g.nope(c);
        await g.say('bella', `Let us count on. Start at ${W(a)}, and count ${W(b)} more.`, { expr: 'thinking' });
        for (let j = 1; j <= b; j++) await g.word(W(a + j), 'bella');
        if (tr.misses >= 2) { tr.assist(); cards.find((x) => x.n === price).glow(true); }
      }
      reg.draw(food('register', { text: String(price) }));
      await g.say('bella', `${W(a)} and ${W(b)} make ${W(price)}!`, { expr: 'excited' });
      cards.forEach((c) => c.remove());
    } else {
      await g.say('bella', `Every thing costs one coin. ${W(price)} things, so that is ${W(price)} ${price === 1 ? 'coin' : 'coins'}!`);
    }
    await g.instruct('bunny', `Let us pay ${W(price)} coins. Put them on the counter!`, { ar: `لندفع ${price} عملة` });
    await payAt(g, { price, purse: lv.till === 'prices' ? { 10: 1, 5: 2, 1: 6 } : { 1: 10 }, who: 'bella', skill: lv.till === 'prices' ? 'math.1.word-problems' : 'math.cc.count-10', purseAt: [480, 800], matAt: [770, 800] });
    g.sfx('cash');
    counted.forEach((s) => s.remove());
    await g.celebrate('bunny', 'We paid for everything! Thank you for shopping with me, {name}!');
    void idx; void desk;
  },
};

// ---------------- Sorting day: put the shopping away ----------------
async function sortingDay(g, bunny) {
  const places = [
    { id: 'fridge', name: 'fridge', art: food('fridge'), x: 380 },
    { id: 'cupboard', name: 'cupboard', art: food('cupboard'), x: 600 },
    { id: 'bathroom', name: 'bathroom shelf', art: food('bathshelf'), x: 820 },
  ];
  const targets = places.map((p) => { const t = g.sprite(p.art + HIT(100), { x: p.x, y: 330, s: 1.05, layer: 'back', r: 140 }); Object.assign(t, p); t.held = []; return t; });
  const pool = g.shuffle([...g.shuffle(PLACES.fridge).slice(0, 3), ...g.shuffle(PLACES.cupboard).slice(0, 3), ...g.shuffle(PLACES.bathroom).slice(0, 3)]);
  g.rounds(pool.length);
  const bag = g.sprite(food('basket2'), { x: 600, y: 800, s: 1.1, layer: 'back' });
  await g.instruct('bunny', 'We are home! Let us put the shopping away. Cold things go in the fridge, food goes in the cupboard, and washing things go on the bathroom shelf.', { ar: 'لنرتب المشتريات: البارد في الثلاجة، والطعام في الخزانة، وأدوات الغسيل على رف الحمام' });
  const where = (k) => Object.keys(PLACES).find((p) => PLACES[p].includes(k));
  let queue = pool.slice();
  while (queue.length) {
    const batch = queue.slice(0, 3);
    const sps = batch.map((k, i) => { const s = g.sprite(food(k) + HIT(56), { x: 440 + i * 160, y: 620, s: 1.05, r: 72, pop: true }); s.k = k; return s; });
    let left = sps.slice();
    while (left.length) {
      const { item, target } = await g.dragTo(left, targets);
      item.tr = item.tr || g.attempt('math.md.sort');
      const right = where(item.k);
      if (target.id === right) {
        item.locked = true; item.g.classList.add('mk-done'); left = left.filter((x) => x !== item);
        const k = target.held.length; target.held.push(item.k);
        g.sfx('correct'); g.fx('sparkle', target.x, target.y);
        await item.to({ x: target.x - 45 + (k % 3) * 45, y: target.y - 60 + Math.floor(k / 3) * 120, s: 0.42 }, 0.35);
        item.tr.done(`${item.k} in ${right}`); g.roundDone();
        g.say('bunny', `${g.pick(['Yes! ', 'Good! ', ''])}The ${nm(item.k)} goes in the ${places.find((p) => p.id === right).name}.`).catch(() => {});
      } else {
        item.tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.35).catch(() => {});
        await g.say('bunny', `Hmm, the ${nm(item.k)}? ${WHY[right]}`, { expr: 'thinking' });
        if (item.tr.misses >= 2) { item.tr.assist(); const t = targets.find((x) => x.id === right); t.glow(true); setTimeout(() => t.glow(false), 2500); }
      }
    }
    queue = queue.slice(3);
  }
  bag.remove();
  for (const t of targets) { t.glow(true); await g.say('bunny', `${W(t.held.length)} things in the ${t.name}.`); t.glow(false); }
  await g.celebrate('bunny', 'Everything is put away! What a great helper you are, {name}!');
}
