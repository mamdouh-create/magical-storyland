// Picture and Word Match.
// Pictures stand in frames at the top; word labels bob below. The child reads a label
// (tapping it reads it aloud) and drags it, or taps it and then a picture, onto the match.
// A matched picture comes alive (jumps and sparkles) and the word sticks under it.
import { INK } from '../../art/characters.js';
import { wordPic, wordLabel, frame } from '../art/words.js';
import { art } from '../kit.js';

const P = (label, pic) => ({ label, pic });
const C = (label, kind, opts) => ({ label, kind, opts });
export default {
  levels: [
    { name: 'Short words', skill: 'ela.cvc', sets: [[P('cat'), P('sun'), P('bus')], [P('pig'), P('hat'), P('cup')], [P('dog'), P('bed'), P('jam')], [P('fox'), P('web'), P('van')]] },
    { name: 'Color phrases', skill: 'ela.sight.k', sets: [
      [C('a red hat', 'hat', { color: 'red' }), C('a blue hat', 'hat', { color: 'blue' }), C('a red car', 'car', { color: 'red' })],
      [C('a big ball', 'ball', { color: 'green', big: 1 }), C('a little ball', 'ball', { color: 'green', small: 1 }), C('a little fish', 'fish', { small: 1 })],
      [C('the yellow sun', 'sun'), C('the white moon', 'moon'), C('a pink cake', 'cake', { color: 'pink' })],
      [C('I see a duck', 'duck'), C('I see a bee', 'bee'), C('I see a tree', 'tree2')]] },
    { name: 'Animal words', skill: 'ela.vocab.k', sets: [[P('cow'), P('duck'), P('frog')], [P('hen'), P('goat'), P('bee')], [P('pig'), P('fox'), P('sheep')], [P('bird'), P('fish'), P('bear')]] },
    { name: 'Longer words', skill: 'ela.vocab.k', sets: [[P('rocket'), P('flower'), P('apple')], [P('cookie'), P('balloon'), P('pumpkin')], [P('umbrella'), P('butterfly'), P('snowman')], [P('present'), P('basket'), P('feather')]] },
  ],
  levelArt: (lv) => `<g transform="translate(0 -20) scale(.6)">${lv.sets[0][0].kind ? art(lv.sets[0][0].kind, lv.sets[0][0].opts) : wordPic(lv.sets[0][0].label)}</g><g transform="translate(0 48) scale(.45)">${wordLabel(lv.sets[0][0].label)}</g>`,

  async play(g, lv) {
    g.setEnv('garden');
    const host = g.addActor('lulu', { x: 330, y: 905, s: 0.42 });
    const boards = g.shuffle(lv.sets).slice(0, 2);
    g.rounds(boards.length * 3);
    await g.instruct('lulu', 'Read the words and put each word on its picture! Tap a word to hear it.', { ar: 'اقرئي الكلمات وضعي كل كلمة على صورتها' });
    for (const set of boards) {
      const xs = [380, 600, 820];
      const pics = g.shuffle(set).map((it, i) => {
        const fr = g.sprite(frame(200, 200, '#fff'), { x: xs[i], y: 270, layer: 'back' });
        const sc = it.opts?.big ? 1.25 : it.opts?.small ? 0.6 : 1;
        const hit = `<rect x="${-100 / sc}" y="${-100 / sc}" width="${200 / sc}" height="${200 / sc}" fill="#fff" fill-opacity="0.01"/>`; // whole frame is the target
        const sp = g.sprite(hit + (it.kind ? art(it.kind, it.opts || {}) : wordPic(it.label)), { x: xs[i], y: 270, s: sc, pop: true, r: 110 });
        Object.assign(sp, { it, fr }); return sp;
      });
      const order = g.shuffle(set);
      const labels = order.map((it, i) => {
        const sp = g.sprite(wordLabel(it.label), { x: 600 + (i - 1) * 40, y: 560 + i * 110, s: it.label.length > 8 ? 0.85 : 1, pop: true, r: 70 }); sp.anim('bob');
        sp.it = it; sp.hx = sp.x; sp.hy = sp.y;
        sp.g.addEventListener('pointerdown', () => { if (!sp.locked && !g.clock.cancelled) g.word(it.label).catch(() => {}); });
        return sp;
      });
      let left = labels.slice();
      const trackers = new Map();
      g.dev = { next: () => { const l = left[0]; return l ? { drag: [l, pics.find((p) => p.it === l.it)] } : null; } };
      while (left.length) {
        const { item, target } = await g.dragTo(left, pics.filter((p) => !p.done));
        const tr = trackers.get(item) || trackers.set(item, g.attempt(lv.skill)).get(item);
        if (target.it === item.it) {
          item.locked = true; target.done = true; left = left.filter((x) => x !== item);
          item.anim(''); g.sfx('correct'); g.fx('sparkle', target.x, target.y);
          await item.to({ x: target.x, y: target.y + 150, s: Math.min(0.62, 190 / (item.it.label.length * 30 + 44)) }, 0.35);
          target.fr.draw(frame(200, 200, '#fff6c2'));
          tr.done(item.it.label); g.roundDone();
          host.pose('cheer');
          await target.to({ y: target.y - 50 }, 0.25, (t) => 1 - (1 - t) * (1 - t)); await target.to({ y: target.y + 50 }, 0.25, (t) => t * t);
          target.anim('wiggle');
          await g.say('lulu', `${item.it.label}!`, { expr: 'excited' });
          host.pose('idle');
        } else {
          tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {});
          if (tr.misses === 1) await g.say('lulu', `This word says ${item.it.label}. Look for the ${item.it.label}!`, { expr: 'thinking' });
          else { tr.assist(); const right = pics.find((p) => p.it === item.it); right.glow(true); await g.say('lulu', `It goes on the glowing picture!`); setTimeout(() => right.glow(false), 2500); }
        }
      }
      g.dev = null;
      await g.wait(0.6);
      [...pics, ...labels].forEach((s) => s.remove()); pics.forEach((p) => p.fr.remove());
    }
    await g.celebrate('lulu', 'You read every word! What a great reader, {name}!');
  },
};
