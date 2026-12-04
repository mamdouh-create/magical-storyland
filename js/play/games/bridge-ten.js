// Build the Star Bridge (story link: Ten Golden Stars).
// A friend wants to cross a gap in the sky. The bridge needs 5 (later 10) star tiles; some are
// already there. The child adds stars one at a time (drag the star pile to the bridge, or tap
// it) while Bella counts on, then says how many were added. Later: pick the plank that fits the
// gap exactly (wrong planks visibly stick out or leave a hole), then number planks (7 + ? = 10).
import { INK } from '../../art/characters.js';
import { star } from '../../art/characters.js';
import { bigCloud, plank, stoneRow, txt, O, nw, ask } from '../art/math.js';

const BY = 540; // bridge deck y
const FRIENDS = ['bunny', 'sparky', 'twinkle', 'ollie', 'lulu'];

export default {
  levels: [
    { name: 'Make 5', type: 'stars', N: 5, rounds: 3, skill: 'math.oa.add-10' },
    { name: 'Ten golden stars', type: 'stars', N: 10, rounds: 3, story: 'ten-golden-stars', skill: 'math.oa.make-10' },
    { name: 'The plank that fits', type: 'plank', N: 10, rounds: 3, skill: 'math.oa.make-10' },
    { name: 'Number planks', type: 'numeral', N: 10, rounds: 4, skill: 'math.oa.make-10' },
  ],
  levelArt: (lv, i) => `<g transform="translate(0 14) scale(.42)">${plank(5, [2, 6, 3, 4][i] > 5 ? 5 : [2, 6, 3, 4][i], 48)}</g>${txt(['5', '10', '10', '7+3'][i], 38, -26)}`,

  async play(g, lv) {
    g.setEnv('sky');
    const N = lv.N, W = N === 5 ? 90 : 46, X0 = 600 - ((N - 1) * W) / 2;
    const sx = (i) => X0 + i * W;
    g.sprite(tower(), { x: 912, y: BY - 50, s: 0.5, layer: 'back' });
    g.sprite(bigCloud(), { x: 290, y: BY + 70, s: 0.42, layer: 'back' });
    g.sprite(bigCloud('#fff6e0'), { x: 912, y: BY + 70, s: 0.42, layer: 'back' });
    g.sprite(rails(X0 - W / 2 - 30, X0 + (N - 0.5) * W + 30), { x: 0, y: BY, layer: 'back' });
    const bella = g.addActor('bella', { x: 310, y: 880, s: 0.4 });
    const tiles = Array.from({ length: N }, (_, i) => g.sprite(tile(W, 'empty'), { x: sx(i), y: BY, layer: 'mid', r: W / 2 }));
    const sign = g.sprite('', { x: 600, y: 190, layer: 'front' });
    const friends = g.shuffle(FRIENDS);
    g.rounds(lv.rounds);
    await g.instruct('bella', lv.type === 'stars' ? `My friends want to cross the sky! The bridge needs ${nw(N)} stars. Add stars until the bridge is full: drag the big star to the bridge, or tap it.`
      : lv.type === 'plank' ? 'This bridge has a gap! Find the plank that fits the gap exactly, and drag it there. You can also tap a plank, then tap the gap.'
        : 'Which number plank fills the gap to make ten? Drag it to the bridge, or tap it and then the gap.',
    { ar: lv.type === 'stars' ? 'أضيفي نجوماً حتى يكتمل الجسر' : 'اختاري اللوح الذي يملأ الفراغ ليصبح المجموع عشرة' });

    const used = new Set();
    for (let r = 0; r < lv.rounds; r++) {
      let n; do { n = lv.type === 'stars' ? Math.floor(g.rand(1, N)) : Math.floor(g.rand(N - 5, N - 1)); } while (used.has(n) && used.size < 4); used.add(n);
      const k = N - n;
      tiles.forEach((t, i) => { t.draw(tile(W, i < n ? 'gold' : 'empty')); t.full = i < n; });
      const who = friends[r % friends.length];
      const fr = g.addActor(who, { x: 150, y: BY + 40, s: 0.3 });
      await fr.to(292, BY + 40, 1);
      sign.draw('');
      const tr = g.attempt(lv.skill);

      if (lv.type === 'stars') {
        const pile = g.sprite(bigStar(), { x: 600, y: 790, s: 1, r: 95, anim: 'pulse', layer: 'front' });
        let filled = n, queued = n;
        // listen before Bella speaks; each tap/drop queues one star, so quick taps are never lost
        const full = g.hold((resolve) => {
          let queue = Promise.resolve();
          const addNow = async () => {
            const i = filled++; const fly = g.sprite(star(0, 0, 26, '#ff9fc4', 'stroke-width="3"'), { x: 600, y: 790, layer: 'fx' });
            g.sfx('twinkle');
            await fly.to({ x: sx(i), y: BY }, 0.4); fly.remove('none');
            tiles[i].draw(tile(W, 'pink')); tiles[i].full = true; g.fx('sparkle', sx(i), BY, 6);
            await g.word(nw(i + 1), 'bella');
            if (filled >= N) resolve();
          };
          const add = () => { if (queued >= N) return; queued++; queue = queue.then(addNow).catch(() => {}); };
          g.draggable(pile, { onTap: add, onDrop: (sp) => { const near = sp.y < BY + 120; sp.to({ x: 600, y: 790 }, 0.3).catch(() => {}); if (near) add(); } });
        });
        full.catch(() => {});
        await g.say('bella', `${nw(n)} stars are on the bridge. We need ${nw(N)}. Add stars!`);
        g.current = { who: 'bella', text: `Add stars until the bridge has ${nw(N)}. Drag the big star, or tap it.`, ar: 'أضيفي نجوماً حتى يكتمل الجسر' };
        await full;
        pile.remove();
        g.sfx('magic');
        const stones = stoneRow(g, N === 5 ? 0 : 1, N === 5 ? 5 : 9, 860, 0.62);
        await g.instruct('bella', `The bridge is full! How many stars did you add? The pink ones are new. Tap the number.`, { ar: 'كم نجمة أضفتِ؟' });
        const pinks = tiles.slice(n);
        const pk = await ask(g, stones, (s) => s.n === k, { skill: lv.skill, who: 'bella', hint: 'Count only the pink stars. Those are the ones you added.', guide: `You added ${nw(k)} pink stars. Here is ${k}!` });
        g.fx('stars', pk.x, pk.y, 10);
        pinks.forEach((t) => t.glow(true)); setTimeout(() => pinks.forEach((t) => t.glow(false)), 1500);
        stones.forEach((s) => s.remove());
      } else {
        // gap of k empty cells; three planks to choose from
        const sizes = lv.type === 'plank' ? g.shuffle([k, k + 1, k - 1 > 0 ? k - 1 : k + 2]) : g.shuffle([k, k + 1, k - 1 > 0 ? k - 1 : k + 2]);
        if (lv.type === 'numeral') sign.draw(`<g ${O}><rect x="-150" y="-50" width="300" height="100" rx="22" fill="#fff6c2"/></g>${txt(`${n} + ? = ${N}`, 60)}`);
        const homes = [[440, 745], [760, 745], [600, 850]];
        const planks = sizes.map((s, i) => {
          const sp = g.sprite(lv.type === 'plank' ? padded(plank(s, s, 64), s) : numPlank(s), { x: homes[i][0], y: homes[i][1], s: lv.type === 'plank' ? 0.72 : 1, r: 80, pop: true, layer: 'front' });
          sp.size = s; return sp;
        });
        const gapX = (sx(n) + sx(N - 1)) / 2;
        const gap = g.sprite(`<rect x="${-(k * W) / 2}" y="-60" width="${k * W}" height="120" fill="#fff" fill-opacity="0"/>`, { x: gapX, y: BY, r: Math.max(150, (k * W) / 2 + 40), layer: 'mid' });
        if (lv.type === 'numeral') await g.say('bella', `${nw(n)} plus what makes ${nw(N)}? Count the empty spaces if you like.`);
        else await g.say('bella', `Look at the gap. Which plank fits?`);
        g.current = { who: 'bella', text: lv.type === 'numeral' ? `${nw(n)} plus what makes ten? Drag the number plank to the gap.` : 'Find the plank that fits the gap exactly.', ar: 'اختاري اللوح المناسب' };
        for (;;) {
          const { item } = await g.dragTo(planks, [gap]);
          item.locked = true;
          if (lv.type === 'plank') await item.to({ x: X0 + (n + item.size / 2 - 0.5) * W, y: BY, s: W / 64 }, 0.4);
          else await item.to({ x: gapX, y: BY - 90, s: 0.9 }, 0.35);
          if (item.size === k) { g.sfx('snap'); break; }
          tr.miss(); g.sfx('boing'); g.nope(item);
          if (lv.type === 'plank') await g.say('bella', item.size < k ? 'Too short! There is still a hole.' : 'Too long! It sticks out past the bridge.', { expr: 'thinking' });
          await item.to({ x: item.hx, y: item.hy, s: lv.type === 'plank' ? 0.72 : 1 }, 0.4); item.locked = false;
          if (tr.misses === 1) await g.say('bella', lv.type === 'plank' ? 'Count the empty spaces, then find a plank with that many stars.' : `Count the empty spaces after ${nw(n)}. Let us count on!`, { expr: 'thinking' });
          else {
            tr.assist();
            for (let i = n; i < N; i++) { tiles[i].glow(true); await g.word(nw(i + 1), 'bella'); }
            tiles.forEach((t) => t.glow(false));
            await g.say('bella', `${nw(N - n)} more! Find the plank with ${nw(k)}.`);
            planks.find((p) => p.size === k).glow(true);
          }
        }
        planks.forEach((p) => { p.glow(false); if (p.size !== k) p.remove(); });
        const winner = planks.find((p) => p.size === k);
        winner.remove('none');
        for (let i = n; i < N; i++) { tiles[i].draw(tile(W, 'pink')); tiles[i].full = true; }
        g.fx('sparkle', gapX, BY, 12);
        gap.remove('none');
      }
      tr.done(`${n} + ${k} = ${N}`);
      sign.draw(`<g ${O}><rect x="-150" y="-50" width="300" height="100" rx="22" fill="#fff6c2"/></g>${txt(`${n} + ${k} = ${N}`, 60)}`);
      bella.pose('cheer');
      await g.say('bella', `${nw(n)} and ${nw(k)} make ${nw(N)}! The bridge is ready!`, { expr: 'excited' });
      bella.pose('idle');
      g.sfx('slide');
      await fr.to(X0 + (N - 1) * W, BY - 10, 1.4);
      await fr.to(905, BY + 40, 0.6);
      fr.pose('jump'); g.sfx('giggle');
      await g.say(who, 'Thank you! I made it across!', { expr: 'excited' });
      fr.remove();
      g.roundDone();
    }
    await g.celebrate('bella', 'Everyone crossed the star bridge! You are a bridge builder, {name}!');
  },
};

function tile(W, state) {
  const h = 64, wood = state === 'empty' ? `<rect x="${-W / 2 + 3}" y="${-h / 2}" width="${W - 6}" height="${h}" rx="9" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="3" stroke-dasharray="6 6"/>`
    : `<rect x="${-W / 2 + 3}" y="${-h / 2}" width="${W - 6}" height="${h}" rx="9" fill="#e3b072" stroke="${INK}" stroke-width="4"/>`;
  return wood + (state === 'empty' ? '' : star(0, 0, Math.min(26, W * 0.36), state === 'gold' ? '#ffd65a' : '#ff9fc4', 'stroke-width="3"'));
}
function rails(x0, x1) {
  return `<g stroke="${INK}" stroke-width="4" fill="none"><path d="M${x0} -70 Q600 -20 ${x1} -70" stroke="#b07a52" stroke-width="7"/><path d="M${x0} -70 Q600 -20 ${x1} -70"/>
    <rect x="${x0 - 10}" y="-100" width="20" height="140" rx="6" fill="#b07a52"/><rect x="${x1 - 10}" y="-100" width="20" height="140" rx="6" fill="#b07a52"/></g>`;
}
function tower() {
  return `<g ${O}><rect x="-70" y="-120" width="140" height="200" fill="#ffd6ea"/><path d="M-90 -120 L0 -230 L90 -120Z" fill="#c9a7f5"/><path d="M-24 80 V20 Q0 -10 24 20 V80Z" fill="#b58cf0"/><circle cy="-60" r="22" fill="#fff6c2"/></g>`;
}
const bigStar = () => `<circle r="95" fill="#fff" fill-opacity="0"/>${star(0, 0, 70, '#ffd65a', `stroke="${INK}" stroke-width="5"`)}${star(0, 0, 70, '#ffd65a', `stroke="${INK}" stroke-width="5"`)}`;
const padded = (markup, s) => `<rect x="${-(s * 64) / 2 - 20}" y="-78" width="${s * 64 + 40}" height="156" fill="#fff" fill-opacity="0"/>${markup}`;
const numPlank = (v) => `<rect x="-85" y="-60" width="170" height="120" fill="#fff" fill-opacity="0"/><g ${O}><rect x="-75" y="-44" width="150" height="88" rx="18" fill="#e3b072"/></g>${txt(v, 64)}`;
