// Magic Memory Cards (story link: The Star Blanket).
// Starry cards lie face down. Tap one and it flips over; tap another to find its partner.
// Partners stay face up, shimmer and float together; others flip back after Rainbow names them.
// No timer and no move counter. Partners can be the same picture, a big and a little letter
// (A and a) or a number and its dots.
import { INK } from '../../art/characters.js';
import { wordPic, cardBack, cardFace, txt } from '../art/words.js';

const pic = (w) => ({ key: w, face: `<g transform="scale(.95)">${wordPic(w)}</g>`, say: w });
const DOTS = { 1: [[0, 0]], 2: [[-24, -24], [24, 24]], 3: [[-30, -30], [0, 0], [30, 30]], 4: [[-24, -24], [24, -24], [-24, 24], [24, 24]], 5: [[-28, -28], [28, -28], [0, 0], [-28, 28], [28, 28]], 6: [[-24, -34], [24, -34], [-24, 0], [24, 0], [-24, 34], [24, 34]] };
const dots = (n) => DOTS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="#ff6fa5" stroke="${INK}" stroke-width="4"/>`).join('');

export default {
  levels: [
    { name: '6 picture cards', kind: 'pic', set: ['cat', 'duck', 'apple', 'ball', 'fish', 'car', 'bee', 'cake'], pairs: 3 },
    { name: '8 picture cards', kind: 'pic', set: ['cow', 'sheep', 'frog', 'kite', 'drum', 'teddy', 'flower', 'house'], pairs: 4 },
    { name: 'Letter partners: A and a', kind: 'letter', set: ['a', 'b', 'd', 'e', 'g', 'h', 'm', 'r', 't'], pairs: 4, skill: 'ela.letters.lower' },
    { name: 'Numbers and dots', kind: 'number', set: [1, 2, 3, 4, 5, 6], pairs: 4, skill: 'math.cc.numerals' },
    { name: 'Night sky (10 cards)', kind: 'pic', set: ['moon', 'star', 'cloud', 'rocket', 'planet'], pairs: 5, night: true },
    { name: '12 picture cards', kind: 'pic', set: ['cat', 'dog', 'pig', 'hen', 'bus', 'sun', 'hat', 'cup', 'bear', 'bird'], pairs: 6 },
  ],
  levelArt: (lv) => `<g transform="translate(-24 0) scale(.5) rotate(-8)">${cardBack()}</g><g transform="translate(26 4) scale(.5) rotate(8)">${cardFace(lv.kind === 'pic' ? `<g transform="scale(.9)">${wordPic(lv.set[0])}</g>` : lv.kind === 'letter' ? txt('A', 90) : dots(3))}</g>`,

  async play(g, lv) {
    if (lv.night) g.setEnv('space');
    const host = g.addActor('rainbow', { x: 880, y: 890, s: 0.3 });
    const keys = g.shuffle(lv.set).slice(0, lv.pairs);
    const faces = [];
    for (const k of keys) {
      if (lv.kind === 'pic') { const p = pic(k); faces.push(p, { ...p }); }
      else if (lv.kind === 'letter') { faces.push({ key: k, face: txt(k.toUpperCase(), 110, -6, '#7a4fd0'), say: `big ${k.toUpperCase()}` }, { key: k, face: txt(k, 110, -14, '#ff4f8b'), say: `little ${k}` }); }
      else { faces.push({ key: k, face: txt(String(k), 120, -8, '#3f7fd0'), say: String(k) }, { key: k, face: dots(k), say: `${k} dot${k > 1 ? 's' : ''}` }); }
    }
    const n = faces.length, cols = n <= 6 ? 3 : 4, rows = Math.ceil(n / cols);
    const dx = cols === 3 ? 190 : 165, ys = rows === 2 ? [330, 560] : [240, 450, 660];
    const s = rows === 3 ? 0.98 : 1.05;
    g.rounds(lv.pairs);
    await g.instruct('rainbow', lv.kind === 'pic' ? 'Find the matching pairs! Tap a card to flip it, then find its twin.' : lv.kind === 'letter' ? 'Find the partners! Each big letter has a little letter partner, like big A and little a.' : 'Find the partners! Each number has a card with that many dots.',
      { ar: lv.kind === 'pic' ? 'جدي الأزواج المتشابهة! اقلبي بطاقة ثم ابحثي عن توأمها' : lv.kind === 'letter' ? 'جدي الحرف الكبير وشريكه الصغير' : 'جدي الرقم وبطاقة النقاط التي تساويه' });
    const cards = g.shuffle(faces).map((f, i) => {
      const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), c = i % cols;
      const x = 600 + (c - (inRow - 1) / 2) * dx;
      const sp = g.sprite(cardBack(), { x, y: ys[r], s, r: 85, pop: true });
      return Object.assign(sp, f, { up: false, matched: false });
    });
    const flip = async (c, up) => {
      g.sfx('tap');
      await g.tween(0.14, (t) => { c.flip = 1 - t; c.place(); });
      c.draw(up ? cardFace(c.face) : cardBack()); c.up = up;
      await g.tween(0.14, (t) => { c.flip = t; c.place(); });
      c.flip = 1; c.place();
    };
    const seen = new Set();
    let found = 0, missStreak = 0, tr = null;
    const isPartner = (a, b) => a !== b && a.key === b.key;
    g.dev = { next: () => { const open = cards.find((c) => c.up && !c.matched); const t = open ? cards.find((c) => !c.matched && !c.up && isPartner(open, c)) : cards.find((c) => !c.matched && !c.up); return t ? { tap: t } : null; } };
    while (found < lv.pairs) {
      const a = await g.tap(cards.filter((c) => !c.matched && !c.up));
      await flip(a, true);
      g.word(a.say).catch(() => {});
      // the child has already seen a's partner: this pick is a real memory/matching check
      const knows = cards.some((c) => isPartner(a, c) && seen.has(c));
      if (lv.skill && knows) tr = g.attempt(lv.skill);
      seen.add(a);
      const b = await g.tap(cards.filter((c) => !c.matched && !c.up));
      await flip(b, true);
      seen.add(b);
      if (isPartner(a, b)) {
        a.matched = b.matched = true; found++; missStreak = 0;
        tr?.done(`${a.say} + ${b.say}`); tr = null;
        g.sfx('sparkle'); g.fx('stars', (a.x + b.x) / 2, (a.y + b.y) / 2, 12);
        a.glow(true); b.glow(true);
        await Promise.all([a.to({ s: s * 1.12 }, 0.2), b.to({ s: s * 1.12 }, 0.2)]);
        await Promise.all([a.to({ s }, 0.2), b.to({ s }, 0.2)]);
        a.anim('float'); b.anim('float');
        host.pose('cheer');
        await g.say('rainbow', lv.kind === 'pic' ? `Two ${a.say}s! A match!` : `${a.say} and ${b.say}. Partners!`, { expr: 'excited' });
        host.pose('idle');
        setTimeout(() => { a.glow(false); b.glow(false); }, 1200);
        g.roundDone();
      } else {
        missStreak++;
        if (tr) { tr.miss(); }
        await g.say('rainbow', lv.kind === 'pic' ? `${a.say} and ${b.say}. Not the same. Let us remember where they are!` : `${a.say} and ${b.say}. Not partners. Remember where they are!`, { expr: 'thinking' });
        await g.wait(0.4);
        await Promise.all([flip(a, false), flip(b, false)]);
        if (missStreak >= 2) {
          // gentle help: if a pair has already been seen, make it shimmer
          const known = cards.find((c) => !c.matched && seen.has(c) && cards.some((d) => isPartner(c, d) && !d.matched && seen.has(d)));
          if (known) {
            const other = cards.find((d) => isPartner(known, d));
            tr?.assist(); known.glow(true); other.glow(true);
            await g.say('rainbow', 'Psst! These two shimmering cards are partners!');
            setTimeout(() => { known.glow(false); other.glow(false); }, 3000);
            missStreak = 0;
          }
        }
        if (tr) { tr.done(`${a.say} / ${b.say}`); tr = null; }
      }
    }
    g.dev = null;
    host.pose('dance');
    await g.wait(0.4);
    await Promise.all(cards.map((c, i) => c.to({ rot: (i % 2 ? 1 : -1) * 6 }, 0.3)));
    await g.celebrate('rainbow', 'You found every pair! What a magic memory, {name}!');
  },
};
