// Butterfly Counting (story link: The Talking Butterflies).
// Butterflies wander slowly around Bunny's garden and rest on flowers. The child taps them
// one at a time; each flies into a glass jar and is counted aloud. The child closes the lid
// when the jar holds the right number (counting out a set, K.CC.B.5). Tapping a butterfly in
// the jar lets it fly free again. Butterflies never escape and nothing is timed.
import { INK } from '../../art/characters.js';
import { jar, lid, stoneRow, nw, txt, ask } from '../art/math.js';

const COLS = ['#c9a7f5', '#ff9fc4', '#ffd65a', '#8cc8ff', '#8fe3b0', '#ffb27a'];
const JX = 760, JY = 650; // jar centre
const slot = (i) => ({ x: JX - 92 + (i % 5) * 46, y: JY + 108 - Math.floor(i / 5) * 58 - (Math.floor(i / 10) ? 12 : 0) });

export default {
  levels: [
    { name: 'Count to 5', mode: 'catch', ns: [3, 4, 5], rounds: 3 },
    { name: 'Count to 10', mode: 'catch', ns: [6, 7, 8, 9, 10], rounds: 3 },
    { name: 'How many in the jar?', mode: 'jar', ns: [4, 5, 6, 7, 8, 9], rounds: 3 },
    { name: 'Ten-frame jar to 20', mode: 'catch', ns: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20], rounds: 2, frame: true, skill: 'math.cc.count-20' },
    { name: 'Read the number', mode: 'numeral', ns: [2, 3, 4, 5, 6, 7, 8, 9], rounds: 3 },
  ],
  levelArt: (lv, i) => `<g transform="translate(0 6) scale(.5)">${jar(200, 220)}</g><g transform="translate(-8 -6) scale(.55)">${butterflyArt('#c9a7f5')}</g><g transform="translate(40 -46)">${txt(['5', '10', '?', '20', '7'][i] ?? '', 40)}</g>`,

  async play(g, lv) {
    const bunny = g.addActor('bunny', { x: 345, y: 880, s: 0.45 });
    [[400, 600], [540, 560]].forEach(([x, y]) => g.prop('flower', { color: '#ff9fc4' }, { x, y, s: 1.1, layer: 'back' }));
    if (lv.frame) g.sprite(`<g stroke="#5ab0ff" stroke-width="3" fill="#fff" fill-opacity=".35">${Array.from({ length: 20 }, (_, i) => { const p = slot(i); return `<rect x="${p.x - JX - 22}" y="${p.y - JY - 28}" width="44" height="56" rx="8"/>`; }).join('')}</g>`, { x: JX, y: JY, layer: 'back' });
    const glass = g.sprite(jar(260, 310), { x: JX, y: JY, layer: 'front' });
    glass.g.style.pointerEvents = 'none'; // the glass is drawn in front but must not block taps on butterflies inside
    // whole jar body is a big tap target (butterflies inside are small): tap it to let one out
    const jarHit = g.sprite('<rect x="-130" y="-155" width="260" height="310" rx="30" fill="#fff" fill-opacity="0"/>', { x: JX, y: JY, r: 150, layer: 'mid' });
    const label = g.sprite('', { x: JX, y: JY + 200, layer: 'front' });
    label.g.style.pointerEvents = 'none';
    g.rounds(lv.rounds);
    const flying = [], inJar = [];
    const flowers = [[400, 560], [540, 520]];
    const area = { x0: 300, x1: 880, y0: 150, y1: 430 };
    const spawn = (i, edge) => {
      const sp = g.sprite(butterflyArt(COLS[i % COLS.length]), { x: edge ? (Math.random() < 0.5 ? 220 : 980) : g.rand(area.x0, area.x1), y: g.rand(area.y0, area.y1), s: 0.85, r: 80 });
      sp.tx = sp.x; sp.ty = sp.y; sp.rest = 0; sp.ph = g.rand(0, 6); flying.push(sp); return sp;
    };
    const retarget = (b) => {
      if (Math.random() < 0.3) { const f = g.pick(flowers); b.tx = f[0] + g.rand(-20, 20); b.ty = f[1] - 40; b.onFlower = true; }
      else { b.tx = g.rand(area.x0, area.x1); b.ty = g.rand(area.y0, area.y1); b.onFlower = false; }
    };
    let want = 0;
    const stop = g.loop((dt, t) => {
      for (const b of flying) {
        if (b.busy) continue;
        if (b.rest > 0) { b.rest -= dt; b.rot = Math.sin(t * 2 + b.ph) * 5; b.place(); continue; }
        const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy);
        if (d < 8) { b.rest = b.onFlower ? g.rand(2, 3.5) : g.rand(0.3, 1); retarget(b); continue; }
        const sp = 55; b.x += (dx / d) * sp * dt; b.y += (dy / d) * sp * dt + Math.sin(t * 3 + b.ph) * 0.6;
        b.flip = dx < 0 ? -1 : 1; b.rot = Math.sin(t * 2 + b.ph) * 10; b.place();
      }
      inJar.forEach((b, i) => { if (b.busy) return; const s = slot(i); b.x = s.x + Math.sin(t * 1.5 + b.ph) * 4; b.y = s.y + Math.cos(t * 1.7 + b.ph) * 4; b.place(); });
    });
    const intoJar = async (b) => {
      b.busy = true; flying.splice(flying.indexOf(b), 1); inJar.push(b);
      const s = slot(inJar.length - 1);
      g.sfx('twinkle');
      await b.to({ x: s.x, y: s.y, s: 0.42, rot: 0 }, 0.55);
      b.busy = false;
    };
    const release = async (b) => {
      b.busy = true; inJar.splice(inJar.indexOf(b), 1); flying.push(b); g.sfx('whoosh');
      await b.to({ x: g.rand(area.x0, area.x1), y: area.y0 + 20, s: 0.85 }, 0.7);
      retarget(b); b.busy = false;
    };
    const out = [];
    const clearAll = async () => { [...flying, ...inJar, ...out].forEach((b) => b.remove()); flying.length = 0; inJar.length = 0; out.length = 0; label.draw(''); await g.wait(0.3); };

    const ns = g.shuffle(lv.ns);
    for (let r = 0; r < lv.rounds; r++) {
      want = ns[r % ns.length];
      await clearAll();
      if (lv.mode === 'jar') {
        // butterflies already in the jar: count them, then find the number
        for (let i = 0; i < want; i++) { const b = spawn(i); flying.splice(flying.indexOf(b), 1); inJar.push(b); const s = slot(i); b.set({ x: s.x, y: s.y, s: 0.42 }); b.g.classList.add('pop-in'); }
        await g.instruct('bunny', 'How many butterflies are in the jar? Tap the jar to let them out one at a time, and count them.', { ar: 'كم فراشة في الجرة؟ اضغطي على الجرة لتخرج واحدة واحدة وعدّيها' });
        let n = 0;
        while (inJar.length) {
          await g.tap([jarHit]);
          const b = inJar.pop(); out.push(b); n++; b.busy = true; g.sfx('whoosh');
          await b.to({ x: 330 + (n - 1) * 68, y: 130 + (n % 2) * 36, s: 0.6 }, 0.45);
          g.fx('sparkle', b.x, b.y, 5);
          await g.word(nw(n), 'bunny');
        }
        await g.say('bunny', `The last number was ${nw(n)}. Now find that number!`);
        const stones = stoneRow(g, 0, 10, 340, 0.62);
        const pick = await ask(g, stones, (s) => s.n === n, { skill: 'math.cc.count-10', who: 'bunny', hint: 'Count the jar again. The last number you say tells how many!', guide: `We counted ${nw(n)}. Here is ${n}!` });
        g.fx('stars', pick.x, pick.y);
        stones.forEach((s) => s.remove());
        label.draw(`<g ${'stroke="' + INK + '" stroke-width="4"'}><rect x="-60" y="-36" width="120" height="72" rx="16" fill="#fff"/></g>${txt(n, 54)}`);
        bunny.pose('cheer'); await g.say('bunny', `${nw(n)} butterflies in the jar!`, { expr: 'excited' }); bunny.pose('idle');
        g.roundDone(); continue;
      }
      for (let i = 0; i < Math.min(7, want + 2); i++) spawn(i);
      const lidSp = g.sprite(lid(240), { x: JX, y: JY - 215, layer: 'front', r: 100, anim: 'pulse' });
      if (lv.mode === 'numeral') {
        label.draw(`<g stroke="${INK}" stroke-width="5"><path d="M0 40 V110" /><rect x="-70" y="-50" width="140" height="100" rx="20" fill="#fff6c2"/></g>${txt(want, 76)}`);
        label.set({ x: 400, y: 290 });
        await g.instruct('bunny', 'Look at the number on the sign. Catch that many butterflies, then tap the lid to close the jar.', { ar: 'انظري إلى الرقم والتقطي هذا العدد من الفراشات ثم أغلقي الجرة' });
      } else {
        label.set({ x: JX, y: JY + 200 });
        await g.instruct('bunny', `Catch ${nw(want)} butterflies! Tap them, then tap the lid when the jar has ${nw(want)}.`, { ar: `التقطي ${want} فراشات ثم أغلقي الجرة` });
      }
      const tr = g.attempt(lv.mode === 'numeral' ? 'math.cc.numerals' : lv.skill || 'math.cc.count-10');
      for (;;) {
        while (flying.length < Math.min(6, want + 2 - inJar.length + 2)) spawn(flying.length + inJar.length, true);
        const tapped0 = await g.tap([...flying, ...inJar, lidSp, jarHit], { hint: false });
        if (tapped0 === jarHit && !inJar.length) continue;
        const tapped = tapped0 === jarHit ? inJar[inJar.length - 1] : tapped0;
        if (tapped === lidSp) {
          if (inJar.length === want) break;
          tr.miss(); g.nope(lidSp);
          if (tr.misses === 1) await g.say('bunny', inJar.length > want ? 'Hmm, is that too many? Count the jar. Tap the jar to let one fly away.' : 'Hmm, do we have enough? Let us count and catch some more.', { expr: 'thinking' });
          else {
            tr.assist();
            for (let i = 0; i < inJar.length; i++) { inJar[i].glow(true); await g.word(nw(i + 1), 'bunny'); inJar[i].glow(false); }
            await g.say('bunny', inJar.length > want ? `We have ${nw(inJar.length)}. We need ${nw(want)}. Let ${nw(inJar.length - want)} fly away!` : `We have ${nw(inJar.length)}. We need ${nw(want)}. Catch ${nw(want - inJar.length)} more!`);
          }
          continue;
        }
        if (inJar.includes(tapped)) { await release(tapped); await g.say('bunny', `Bye bye, butterfly! Now we have ${nw(inJar.length)}.`); continue; }
        intoJar(tapped).catch(() => {});
        g.fx('sparkle', tapped.x, tapped.y, 6);
        await g.word(nw(inJar.length), 'bunny');
      }
      tr.done(`caught ${want}`);
      g.sfx('snap'); lidSp.anim(''); await lidSp.to({ y: JY - 168 }, 0.4);
      // the others flutter away
      flying.forEach((b) => { b.busy = true; b.to({ x: b.x < 600 ? 120 : 1080, y: 80 }, 1.2).catch(() => {}); });
      label.set({ x: JX, y: JY + 200 });
      label.draw(`<g stroke="${INK}" stroke-width="4"><rect x="-60" y="-36" width="120" height="72" rx="16" fill="#fff"/></g>${txt(want, 54)}`);
      g.fx('stars', JX, JY, 14);
      bunny.pose('cheer');
      await g.say('bunny', want > 10 ? `${nw(want)}! That is ten and ${nw(want - 10)} more!` : `${nw(want)} butterflies! You counted them all!`, { expr: 'excited' });
      bunny.pose('idle');
      if (lv.frame) await g.say('bunny', 'Look! The top row is full. That is ten.');
      lidSp.remove('none');
      g.roundDone();
    }
    stop();
    await g.celebrate('bunny', 'Time to let the butterflies fly free! Bye bye, butterflies!');
  },
};

export function butterflyArt(c) {
  return `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><g class="flap"><path d="M0 0 C-60 -66 -78 8 -10 12 C-60 34 -36 64 0 12Z" fill="${c}"/><path d="M0 0 C60 -66 78 8 10 12 C60 34 36 64 0 12Z" fill="${c}"/><circle cx="-34" cy="-14" r="8" fill="#fff" opacity=".8" stroke="none"/><circle cx="34" cy="-14" r="8" fill="#fff" opacity=".8" stroke="none"/></g>
    <ellipse cy="6" rx="7" ry="24" fill="${INK}"/><path d="M-3 -16 Q-12 -34 -18 -36 M3 -16 Q12 -34 18 -36" fill="none" stroke-width="3"/></g>`;
}
