// Sentence Builder.
// Word clouds bob in the sky. A picture shows what the sentence is about, and a rainbow rail
// below it has one box per word. The child drags (or taps, then taps a box) the clouds onto
// the rail in reading order. Each cloud says its word when it lands. Later levels end by
// choosing the period or the question mark, and Bella reads the sentence the way it sounds.
import { wordPic, wordCloud, punct, slot } from '../art/words.js';
import { INK } from '../../art/characters.js';

const S = (text, pic, end = '.') => ({ text, pic, end });
const cloudW = (t) => Math.max(170, t.length * 30 + 80);
const box = (w) => `<g stroke="${INK}" stroke-width="4"><rect x="${-w / 2}" y="-48" width="${w}" height="96" rx="30" fill="#fff" fill-opacity=".7" stroke-dasharray="12 9"/></g>`;

export default {
  levels: [
    { name: 'I see a cat', skill: 'ela.1.sentence', list: [S('I see a cat', 'cat'), S('I see a dog', 'dog'), S('I see the sun', 'sun'), S('I see a bus', 'bus'), S('I like the moon', 'moon'), S('I like my hat', 'hat')] },
    { name: 'The cat is big', skill: 'ela.1.sight', list: [S('The cat is big', 'cat'), S('My hat is red', 'hat'), S('The sun is hot', 'sun'), S('The fish can swim', 'fish'), S('The bee can fly', 'bee'), S('A frog can hop', 'frog')] },
    { name: 'Period or question mark?', skill: 'ela.1.punctuation', punct: true, list: [S('I see the moon', 'moon'), S('Can you see the moon', 'moon', '?'), S('Is the cat big', 'cat', '?'), S('The duck can swim', 'duck'), S('Do you like cake', 'cake', '?'), S('I have a red ball', 'ball')] },
    { name: 'Longer sentences', skill: 'ela.1.sentence', punct: true, list: [S('The little bird can sing', 'bird'), S('Can the frog jump up', 'frog', '?'), S('We go to the park', 'tree'), S('Where is my blue hat', 'hat', '?'), S('The cow is in the barn', 'cow')] },
  ],
  levelArt: (lv) => `<g transform="translate(0 -26) scale(.42)">${wordCloud(lv.list[0].text.split(' ')[0])}</g><g transform="translate(0 30) scale(.42)">${wordCloud(lv.list[0].text.split(' ')[1])}</g>`,

  async play(g, lv) {
    g.setEnv('meadow');
    const bella = g.addActor('bella', { x: 380, y: 250, s: 0.3 });
    const list = g.shuffle(lv.list).slice(0, 3);
    g.rounds(list.length);
    await g.instruct('bella', 'Let us build a sentence! Put the word clouds on the rainbow in the right order. Tap a cloud to hear its word.',
      { ar: 'لنبنِ جملة! ضعي غيوم الكلمات بالترتيب الصحيح' });
    for (const sn of list) {
      const words = sn.text.split(' ');
      const pic = g.sprite(wordPic(sn.pic), { x: 700, y: 170, s: 1.35, pop: true, layer: 'back' });
      // rail of boxes, scaled so the whole sentence (plus the ending mark) fits the safe width
      const ws = words.map((w) => Math.max(104, w.length * 28 + 50));
      const gapW = 10, endW = 96;
      const raw = ws.reduce((a, b) => a + b, 0) + gapW * words.length + endW;
      const k = Math.min(1, 680 / raw);
      let x = 600 - (raw * k) / 2;
      const boxes = words.map((w, i) => {
        const bw = ws[i] * k, b = g.sprite(box(ws[i]), { x: x + bw / 2, y: 340, s: k, r: 60, layer: 'back' });
        x += bw + gapW * k; return Object.assign(b, { w, i });
      });
      const endX = x + (endW * k) / 2;
      const endBox = g.sprite(slot(''), { x: endX, y: 340, s: 0.8 * k, layer: 'back' });
      // clouds drift in from the sides
      const order = g.shuffle(words.map((w, i) => ({ w, i })));
      const clouds = order.map((o, j) => {
        // two clouds per row so every cloud stays big enough to grab
        const row = Math.floor(j / 2), inRow = Math.min(2, order.length - row * 2), col = j % 2;
        const cx = inRow === 1 ? 600 : 445 + col * 310 + (row % 2 ? 20 : -20);
        const c = g.sprite(wordCloud(o.w), { x: j % 2 ? 1400 : -200, y: 530 + row * 140, s: Math.min(1.12, 296 / cloudW(o.w)), r: 70 });
        Object.assign(c, { w: o.w, i: o.i, bx: cx });
        c.g.addEventListener('pointerdown', () => { if (!c.locked && !g.clock.cancelled) g.word(o.w).catch(() => {}); });
        return c;
      });
      g.sfx('whoosh');
      await Promise.all(clouds.map((c) => c.to({ x: c.bx }, 1.2, (t) => 1 - Math.pow(1 - t, 3))));
      clouds.forEach((c, j) => { c.hx = c.x; c.hy = c.y; c.anim(j % 2 ? 'float' : 'bob'); });
      await g.instruct('bella', `Make the sentence: ${sn.text}`, { ar: 'كوّني الجملة' });
      const tr = g.attempt(lv.skill === 'ela.1.punctuation' ? 'ela.1.sentence' : lv.skill);
      let open = boxes.slice();
      g.dev = { next: () => { const b = open[0]; const c = b && clouds.find((x) => !x.locked && x.w === b.w); return c ? { drag: [c, b] } : null; } };
      while (open.length) {
        const { item, target } = await g.dragTo(clouds.filter((c) => !c.locked), open);
        // a cloud is right when its word belongs in that box (repeated words are interchangeable)
        if (item.w === target.w) {
          item.locked = true; open = open.filter((b) => b !== target); item.anim('');
          g.sfx('pop'); await item.to({ x: target.x, y: target.y, s: (ws[target.i] * k) / cloudW(item.w) * 1.06 }, 0.35);
          g.fx('sparkle', target.x, target.y - 30, 6);
          await g.word(item.w, 'bella');
        } else {
          tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {});
          const want = open[0];
          if (tr.misses === 1) await g.say('bella', target.i === 0 ? `The first word has the big letter at the start. Listen: ${sn.text}.` : `Listen: ${sn.text}. What comes next after ${words[want.i - 1] || 'the start'}?`, { expr: 'thinking' });
          else { tr.assist(); const right = clouds.find((c) => !c.locked && c.w === want.w); right?.glow(true); want.glow(true); await g.say('bella', 'The glowing cloud goes in the glowing box!'); setTimeout(() => { right?.glow(false); want.glow(false); }, 2500); }
        }
      }
      tr.done(sn.text);
      // ending mark
      let mark;
      if (lv.punct) {
        g.dev = null;
        const marks = ['.', '?'].map((p, i) => Object.assign(g.sprite(punct(p), { x: 500 + i * 200, y: 560, s: 1.25, pop: true, r: 64 }), { p }));
        await g.instruct('bella', `${sn.text}... Is it telling something, or asking something? Tap the period or the question mark.`,
          { ar: 'هل تنتهي الجملة بنقطة أم بعلامة استفهام؟' });
        g.dev = { next: () => ({ tap: marks.find((m) => m.p === sn.end) }) };
        mark = await g.pick(marks, (m) => m.p === sn.end, { skill: 'ela.1.punctuation', who: 'bella',
          hint: sn.end === '?' ? 'It asks a question, so it ends with a question mark.' : 'It tells us something, so it ends with a period.' });
        g.dev = null;
        marks.filter((m) => m !== mark).forEach((m) => m.remove());
        await mark.to({ x: endX, y: 340, s: 0.8 * k }, 0.4);
      } else {
        mark = g.sprite(punct('.'), { x: endX, y: 340, s: 0.8 * k, pop: true });
      }
      g.sfx('correct'); endBox.remove('none');
      // read it back: each cloud bounces as it is read
      g.dev = null;
      const placed = boxes.map((b) => clouds.find((c) => c.locked && Math.abs(c.x - b.x) < 3));
      bella.pose('point');
      for (const c of placed) { c.glow(true); await c.to({ y: 310 }, 0.15); g.word(c.w).catch(() => {}); await c.to({ y: 340 }, 0.2); await g.wait(0.25); c.glow(false); }
      bella.pose('cheer'); pic.anim('wiggle');
      await g.say('bella', `${sn.text}${sn.end} ${sn.end === '?' ? 'That is a question!' : 'What a great sentence!'}`, { expr: 'excited' });
      bella.pose('idle');
      g.roundDone();
      await Promise.all([...placed, mark].map((c) => c.to({ y: -150 }, 0.9, (t) => t * t)));
      [...placed, mark, ...boxes, pic].forEach((s) => s.remove('none'));
    }
    await g.celebrate('bella', 'You built beautiful sentences, {name}!');
  },
};
