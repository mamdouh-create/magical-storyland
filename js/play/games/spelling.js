// Little Speller.
// A picture sits in a frame; letter slots underneath spell its name with one (or all) letters missing.
// Letter blocks wait below. The child drags a block (or taps it, then a slot) into the gap.
// Tapping a block says its sound. When the word is complete each letter lights and sounds out,
// Lulu blends the word and the picture jumps for joy.
import { PHONICS } from '../kit.js';
import { wordPic, tile, slot, frame } from '../art/words.js';

const VOWELS = ['a', 'e', 'i', 'o', 'u'];
const CONS = 'bcdfghjlmnprstvw'.split('');
const snd = (c) => PHONICS[c] || c;

export default {
  levels: [
    { name: 'First letter: _at, _ig', skill: 'ela.sounds.initial', gap: 'first', words: ['cat', 'hat', 'pig', 'sun', 'bus', 'dog', 'fox', 'van', 'hen', 'map', 'cup', 'bed'] },
    { name: 'Middle letter: c_t', skill: 'ela.cvc', gap: 'middle', words: ['cat', 'pig', 'sun', 'dog', 'bed', 'cup', 'hen', 'box', 'bug', 'jam', 'web', 'pin'] },
    { name: 'Last letter: ca_', skill: 'ela.cvc', gap: 'last', words: ['cat', 'bus', 'pig', 'jam', 'fan', 'bag', 'cup', 'net', 'mop', 'log', 'jet', 'web'] },
    { name: 'Spell the whole word', skill: 'ela.cvc', gap: 'all', words: ['cat', 'sun', 'pig', 'dog', 'hat', 'bed', 'cup', 'fox', 'bus', 'hen'] },
    { name: 'Four letters: frog, drum', skill: 'ela.1.blends', gap: 'all', words: ['frog', 'drum', 'crab', 'flag'] },
  ],
  levelArt: (lv) => `<g transform="translate(-34 -10) scale(.48)">${tile(lv.words[0][0].toUpperCase() === 'C' ? 'c' : lv.words[0][0])}</g><g transform="translate(30 10) scale(.5)">${wordPic(lv.words[0])}</g>`,

  async play(g, lv) {
    g.setEnv('classroom', { board: ' ' });
    const lulu = g.addActor('lulu', { x: 318, y: 650, s: 0.32 });
    const fr = g.sprite(frame(240, 220, '#fff'), { x: 640, y: 290, layer: 'back' });
    const words = g.shuffle(lv.words).slice(0, 4);
    g.rounds(words.length);
    await g.instruct('lulu', lv.gap === 'all' ? 'Spell the word! Put the letter blocks in the boxes. Tap a block to hear its sound.' : 'Which letter is missing? Put the right block in the empty box. Tap a block to hear its sound.',
      { ar: lv.gap === 'all' ? 'تهجّي الكلمة! ضعي مكعبات الحروف في المربعات' : 'ما الحرف الناقص؟ ضعي المكعب الصحيح في المربع الفارغ' });
    for (const w of words) {
      const L = w.split(''), n = L.length;
      const pic = g.sprite(wordPic(w), { x: 640, y: 290, s: 1.2, pop: true });
      const miss = lv.gap === 'first' ? [0] : lv.gap === 'middle' ? [1] : lv.gap === 'last' ? [n - 1] : L.map((_, i) => i);
      const sg = n > 3 ? 128 : 140, sx0 = (n > 3 ? 640 : 620) - ((n - 1) * sg) / 2;
      const slots = L.map((c, i) => {
        const open = miss.includes(i);
        const s = g.sprite(slot(open ? '' : c, !open), { x: sx0 + i * sg, y: 520, s: 1.05, r: 70, pop: true, layer: open ? 'mid' : 'back' });
        return Object.assign(s, { c, open, i });
      });
      // letter blocks: the needed ones plus a few look-alikes of the same kind
      const need = miss.map((i) => L[i]);
      const pool = miss.length === 1 ? (VOWELS.includes(need[0]) ? VOWELS : CONS) : 'abcdefghilmnoprstu'.split('');
      const extra = g.shuffle(pool.filter((c) => !L.includes(c))).slice(0, miss.length === 1 ? 2 : n > 3 ? 1 : 2);
      const pieces = g.shuffle([...need, ...extra]);
      const tg = pieces.length > 4 ? 130 : 150, tx0 = 600 - ((pieces.length - 1) * tg) / 2;
      const tiles = pieces.map((c, i) => {
        const t = g.sprite(tile(c, ['#ffd65a', '#8fe3b0', '#ff9fc4', '#8cc8ff', '#c9a7f5'][i % 5]), { x: tx0 + i * tg, y: 1000, s: 1.1, r: 64 });
        t.c = c;
        t.g.addEventListener('pointerdown', () => { if (!t.locked && !g.clock.cancelled) g.word(snd(c)).catch(() => {}); });
        return t;
      });
      g.sfx('slide');
      await Promise.all(tiles.map((t, i) => t.to({ y: 750 }, 0.6 + i * 0.08)));
      tiles.forEach((t) => { t.hx = t.x; t.hy = t.y; });
      const say = lv.gap === 'all' ? `Spell ${w}. ${L.map(snd).join('... ')}. ${w}!`
        : `${w}. ${L.map(snd).join('... ')}. Which letter says ${snd(need[0])}?`;
      await g.instruct('lulu', say, { ar: `تهجّي كلمة ${w}` });
      const tr = g.attempt(lv.skill);
      let open = slots.filter((s) => s.open);
      g.dev = { next: () => { const s = open[0]; const t = s && tiles.find((x) => !x.locked && x.c === s.c); return t ? { drag: [t, s] } : null; } };
      while (open.length) {
        const { item, target } = await g.dragTo(tiles.filter((t) => !t.locked), open);
        if (item.c === target.c) {
          item.locked = true; open = open.filter((s) => s !== target);
          g.sfx('snap'); await item.to({ x: target.x, y: target.y, s: 1 }, 0.3);
          g.fx('sparkle', target.x, target.y, 8);
          await g.word(snd(item.c), 'lulu');
        } else {
          tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {});
          if (tr.misses === 1) await g.say('lulu', `That block says ${snd(item.c)}. This box needs ${snd(target.c)}. ${L.map(snd).join('... ')}.`, { expr: 'thinking' });
          else { tr.assist(); const right = tiles.find((t) => !t.locked && t.c === target.c); right?.glow(true); target.glow(true); await g.say('lulu', 'The glowing block goes in the glowing box!'); setTimeout(() => { right?.glow(false); target.glow(false); }, 2500); }
        }
      }
      tr.done(w);
      g.dev = null;
      tiles.filter((t) => !t.locked).forEach((t) => t.remove());
      // sound it out, then blend
      for (const s of slots) { s.glow(true); s.set({ s: 1.15 }); await g.word(snd(s.c), 'lulu'); s.glow(false); s.set({ s: 1.05 }); }
      lulu.pose('cheer'); g.sfx('correct');
      await pic.to({ y: 240 }, 0.25, (t) => 1 - (1 - t) * (1 - t)); await pic.to({ y: 290 }, 0.25, (t) => t * t);
      pic.anim('wiggle'); g.fx('stars', 640, 290, 10);
      await g.say('lulu', `${L.map(snd).join('... ')}... ${w}! You spelled ${w}!`, { expr: 'excited' });
      lulu.pose('idle');
      g.roundDone();
      await g.wait(0.3);
      [...slots, ...tiles.filter((t) => t.locked), pic].forEach((s) => s.remove());
      await g.wait(0.4);
    }
    fr.remove();
    await g.celebrate('lulu', 'You are a super speller, {name}!');
  },
};
