// Story Order (retelling).
// Bella tells a short story while its picture cards appear, then the cards get shuffled.
// The child drags (or taps, then taps a box) each card onto the story strip: First, Next, Last.
// Tapping a card reads its line. When the strip is done Bella retells the whole story while
// each card lights up in turn. A custom level { name, episode } uses three scenes from a story
// episode (Daily Adventure calls it with custom: { name: 'Story recap', episode: id }).
import { sceneSnapshot } from '../kit.js';
import { allEpisodes } from '../../content/index.js';
import { card, picArt, frame } from '../art/words.js';

const C = (pic, line) => ({ pic, line });
const STORIES = {
  plant: [C('seedSoil', 'First, we plant a tiny seed in the soil.'), C('watering', 'Next, we give it some water.'), C('sprout', 'Then, a little green sprout pops up.'), C('bloom', 'Last, a beautiful flower blooms!')],
  rain: [C('rainCloud', 'First, grey clouds bring the rain.'), C('boots', 'Next, we put on our rain boots.'), C('umbrellaWalk', 'Then, we walk in the rain with an umbrella.'), C('rainbow', 'Last, the sun comes out and makes a rainbow!')],
  cake: [C('ingredients', 'First, we get eggs, flour and milk.'), C('mixing', 'Next, we mix them in a big bowl.'), C('oven', 'Then, the cake bakes in the oven.'), C('cakeDone', 'Last, the yummy cake is ready!')],
  snowman: [C('snowfall', 'First, the snow falls down.'), C('snowballs', 'Next, we roll big snowballs.'), C('snowStack', 'Then, we stack the snowballs up.'), C('snowmanDone', 'Last, we give our snowman a hat and a carrot nose!')],
  party: [C('invite', 'First, we send the party invitations.'), C('balloons', 'Next, we blow up the balloons.'), C('candles', 'Then, we light the candles on the cake.'), C('gift', 'Last, we open a present. Hooray!')],
};
const LABELS = { 3: ['First', 'Next', 'Last'], 4: ['First', 'Next', 'Then', 'Last'] };

function episodeCards(id) {
  const ep = allEpisodes().find((e) => e.id === id);
  if (!ep || !ep.scenes || ep.scenes.length < 2) return null;
  const sc = ep.scenes, n = sc.length;
  const idx = n >= 3 ? [0, Math.floor((n - 1) / 2), n - 1] : [0, n - 1];
  return idx.map((i) => {
    const step = (sc[i].steps || []).find((s) => s[0] === 'n' && typeof s[1] === 'string') || (sc[i].steps || []).find((s) => s[0] === 's' && typeof s[2] === 'string');
    let line = step ? (step[0] === 'n' ? step[1] : step[2]) : '';
    line = (line.match(/^[^.!?]*[.!?]/) || [line])[0].slice(0, 110);
    return { inner: sceneSnapshot(sc[i]), vb: '0 0 1200 900', line: line || 'And then...' };
  });
}

export default {
  levels: [
    { name: 'Plant a seed (3 cards)', story: 'plant', pick: [0, 2, 3], show: true },
    { name: 'A rainy day (3 cards)', story: 'rain', pick: [0, 2, 3], show: true },
    { name: 'Bake a cake (4 cards)', story: 'cake', pick: [0, 1, 2, 3], show: true },
    { name: 'Build a snowman (listen first)', story: 'snowman', pick: [0, 1, 2, 3] },
    { name: 'Birthday party (listen first)', story: 'party', pick: [0, 1, 2, 3] },
  ],
  levelArt: (lv) => `<g transform="translate(-22 -14) scale(.42)">${card(picArt(STORIES[lv.story][lv.pick[0]].pic))}</g><g transform="translate(22 18) scale(.42)">${card(picArt(STORIES[lv.story][lv.pick.at(-1)].pic))}</g>`,

  async play(g, lv) {
    const bella = g.addActor('bella', { x: 320, y: 905, s: 0.4 });
    let items;
    if (lv.episode) {
      items = episodeCards(lv.episode);
      if (!items) { await g.say('bella', 'Hmm, I cannot find that story. Let us do the seed story instead!'); lv = this.levels[0]; }
    }
    const show = lv.episode ? true : lv.show;
    if (!items) items = lv.pick.map((i) => ({ inner: picArt(STORIES[lv.story][i].pic), vb: undefined, line: STORIES[lv.story][i].line }));
    const n = items.length, labels = n === 4 ? LABELS[4] : n === 3 ? LABELS[3] : ['First', 'Last'];
    const sc = n === 4 ? 0.72 : 0.95, gap = n === 4 ? 166 : 220, x0 = 600 - ((n - 1) * gap) / 2;
    const mk = (it) => card(it.inner, it.vb);
    g.rounds(n);
    await g.instruct('bella', show ? 'Listen to the story and watch the pictures. Then put the pictures in order!' : 'Listen carefully to the story. Then put the pictures in order!',
      { ar: show ? 'استمعي إلى القصة وانظري إلى الصور، ثم رتبي الصور' : 'استمعي جيدًا إلى القصة، ثم رتبي الصور' });
    // 1. tell the story
    if (show) {
      for (const it of items) {
        const big = g.sprite(mk(it), { x: 600, y: 420, s: 1.6, pop: true, layer: 'front' });
        await g.say('bella', it.line);
        await big.to({ s: 0.3, y: 120 }, 0.35); big.remove('none');
      }
    } else {
      const book = g.prop('book', {}, { x: 600, y: 400, s: 1.4, pop: true });
      book.anim('bob');
      for (const it of items) await g.say('bella', it.line);
      book.remove();
    }
    // 2. story strip and shuffled cards
    const slots = labels.map((l, i) => Object.assign(g.sprite(frame(216, 166, '#fff', l), { x: x0 + i * gap, y: 290, s: sc, r: 90, layer: 'back', pop: true }), { i }));
    let order = g.shuffle(items.map((_, i) => i));
    if (order.every((v, i) => v === i)) order = order.reverse();
    const cards = order.map((i, j) => {
      const c = g.sprite(mk(items[i]), { x: x0 + j * gap, y: 1050, s: sc, r: 90 });
      Object.assign(c, { i, line: items[i].line });
      c.g.addEventListener('pointerdown', () => { if (!c.locked && !g.clock.cancelled) g.say('bella', c.line).catch(() => {}); });
      return c;
    });
    g.sfx('whoosh');
    await Promise.all(cards.map((c, j) => c.to({ y: 600 }, 0.6 + j * 0.1)));
    cards.forEach((c) => { c.hx = c.x; c.hy = c.y; });
    await g.instruct('bella', `What happened first? Put the pictures on the story strip: ${labels.join(', ')}.`, { ar: 'ماذا حدث أولًا؟ ضعي الصور بالترتيب' });
    let open = slots.slice();
    g.dev = { next: () => { const s = open[0]; const c = s && cards.find((x) => !x.locked && x.i === s.i); return c ? { drag: [c, s] } : null; } };
    const trackers = new Map();
    while (open.length) {
      const { item, target } = await g.dragTo(cards.filter((c) => !c.locked), open);
      const tr = trackers.get(target) || trackers.set(target, g.attempt('ela.1.retell')).get(target);
      if (item.i === target.i) {
        item.locked = true; open = open.filter((s) => s !== target);
        g.sfx('snap'); await item.to({ x: target.x, y: target.y }, 0.3);
        g.fx('sparkle', target.x, target.y, 8); tr.done(`${labels[target.i]}: ${item.line}`); g.roundDone();
        await g.say('bella', `${labels[target.i]}! ${item.line.replace(/^(First|Next|Then|Last), (.)/, (_, a, b) => b.toUpperCase())}`, { expr: 'happy' });
      } else {
        tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {});
        const want = items[target.i];
        if (tr.misses === 1) await g.say('bella', item.i > target.i ? `Hmm, that happens later. What happened ${labels[target.i].toLowerCase()}?` : `That happened earlier in the story. Which picture is ${labels[target.i].toLowerCase()}?`, { expr: 'thinking' });
        else { tr.assist(); const right = cards.find((c) => !c.locked && c.i === target.i); right?.glow(true); target.glow(true); await g.say('bella', `Remember: ${want.line} The glowing picture!`); setTimeout(() => { right?.glow(false); target.glow(false); }, 2500); }
      }
    }
    g.dev = null;
    // 3. retell: each card lights up as Bella tells it
    await g.say('bella', 'Now let us tell the whole story together!', { expr: 'excited' });
    const placed = slots.map((s) => cards.find((c) => c.i === s.i));
    for (const c of placed) {
      c.front(); c.glow(true); await c.to({ s: sc * 1.18, y: 280 }, 0.25);
      await g.say('bella', c.line);
      await c.to({ s: sc, y: 290 }, 0.2); c.glow(false);
    }
    bella.pose('cheer'); placed.at(-1).anim('wiggle'); g.fx('confetti', 600, 300, 24);
    await g.say('bella', 'The end! You remembered the whole story!', { expr: 'excited' });
    bella.pose('idle');
    await g.celebrate('bella', 'What a wonderful storyteller you are, {name}!');
  },
};
