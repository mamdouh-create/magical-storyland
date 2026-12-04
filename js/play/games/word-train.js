// Magical Word Train (story link: The Magical Word Train).
// The train waits with empty cars, one per sound. Letter cars roll in on the side track.
// The child drags (or taps, then taps a car) each letter into the right car to build the
// pictured word. Then each car lights up and says its sound, Lulu blends the word,
// and the train chugs away puffing smoke.
import { PHONICS } from '../kit.js';
import { emptyCar, letterCar, engine, rail, puff, wordPic, speech, SOUND } from '../art/words.js';

const S = (u) => SOUND[u] || PHONICS[u] || u;
const COLORS = ['#ff9fc4', '#ffd65a', '#8fe3b0', '#c9a7f5', '#8cc8ff'];
const W = (w, units) => ({ w, units: units || w.split('') });

export default {
  levels: [
    { name: 'Short a words', skill: 'ela.cvc', words: [W('cat'), W('hat'), W('jam'), W('van'), W('map'), W('bag'), W('fan'), W('cap')] },
    { name: 'Short i and o words', skill: 'ela.cvc', words: [W('pig'), W('pin'), W('wig'), W('dog'), W('fox'), W('box'), W('mop'), W('pot'), W('log')] },
    { name: 'Short u and e words', skill: 'ela.cvc', words: [W('sun'), W('bug'), W('cup'), W('bus'), W('hen'), W('bed'), W('net'), W('jet'), W('web')] },
    { name: 'Blends: frog, drum, crab', skill: 'ela.1.blends', words: [W('frog'), W('drum'), W('crab'), W('flag')] },
    { name: 'sh, ch and th', skill: 'ela.1.digraphs', words: [W('ship', ['sh', 'i', 'p']), W('fish', ['f', 'i', 'sh']), W('chick', ['ch', 'i', 'ck']), W('bath', ['b', 'a', 'th']), W('moth', ['m', 'o', 'th'])] },
  ],
  levelArt: (lv) => `<g transform="translate(-10 10) scale(.36)">${engine()}</g><g transform="translate(-58 12) scale(.3)">${letterCar(lv.words[0].units[0])}</g>`,

  async play(g, lv) {
    g.setEnv('meadow');
    g.prop('cloud', {}, { x: 395, y: 450, s: 1.3, layer: 'back' });
    const lulu = g.addActor('lulu', { x: 395, y: 440, s: 0.38 });
    g.sprite(rail(1400), { x: 600, y: 610, layer: 'back' });
    g.sprite(rail(1400), { x: 600, y: 850, layer: 'back' });
    const bubble = g.sprite(speech(240, 200), { x: 700, y: 210, layer: 'back' });
    const words = g.shuffle(lv.words).slice(0, 3);
    g.rounds(words.length);
    await g.instruct('lulu', 'All aboard the word train! Put each letter in the right car to make the word. Drag a letter, or tap it and then tap a car.', { ar: 'ضعي كل حرف في العربة الصحيحة لتكوين الكلمة' });
    for (const wd of words) {
      const n = wd.units.length;
      const carW = n > 3 ? 128 : 148, x0 = (1180 - (n * carW + 20)) / 2;
      // train rolls in from the left
      const eng = g.sprite(engine(), { x: -300, y: 570, s: 0.8, layer: 'mid' });
      const cars = wd.units.map((u, i) => { const c = g.sprite(emptyCar(COLORS[i % COLORS.length]), { x: -300 - (n - i) * carW, y: 580, s: 0.85, r: 80, layer: 'mid' }); c.unit = u; c.i = i; c.fx = x0 + i * carW; return c; });
      const engX = x0 + n * carW + 20;
      g.sfx('train');
      await Promise.all([eng.to({ x: engX }, 1.6, (t) => 1 - Math.pow(1 - t, 3)), ...cars.map((c) => c.to({ x: c.fx }, 1.6, (t) => 1 - Math.pow(1 - t, 3)))]);
      const pic = g.sprite(`<g transform="translate(0 -10)">${wordPic(wd.w)}</g>`, { x: 700, y: 215, s: 1.05, pop: true, layer: 'mid' });
      // letter cars roll in on the side track
      const extra = g.shuffle('abcdefghilmnoprstu'.split('').filter((c) => !wd.units.includes(c))).slice(0, n > 3 ? 1 : 2);
      const pieces = g.shuffle([...wd.units, ...extra]);
      const gap = pieces.length > 4 ? 134 : 150, px0 = 600 - ((pieces.length - 1) * gap) / 2;
      const tiles = pieces.map((u, i) => { const t = g.sprite(letterCar(u, '#fff6c2'), { x: 1500 + i * 150, y: 810, s: 0.85, r: 80 }); t.unit = u; return t; });
      g.sfx('slide');
      await Promise.all(tiles.map((t, i) => t.to({ x: px0 + i * gap }, 1.2)));
      tiles.forEach((t) => { t.hx = t.x; t.hy = t.y; });
      await g.instruct('lulu', `Let us make the word ${wd.w}. ${wd.w}!`, { ar: `لنكوّن كلمة ${wd.w}` });
      const tr = g.attempt(lv.skill);
      let left = cars.slice();
      g.dev = { next: () => { const c = left[0]; const t = c && tiles.find((x) => !x.locked && x.unit === c.unit); return t ? { drag: [t, c] } : null; } };
      while (left.length) {
        const { item, target } = await g.dragTo(tiles.filter((t) => !t.locked), left);
        if (item.unit === target.unit) {
          item.locked = true; left = left.filter((c) => c !== target);
          g.sfx('snap'); await item.to({ x: target.x, y: target.y - 22, s: 0.72 }, 0.3);
          item.front('mid'); g.fx('sparkle', target.x, target.y - 40, 8);
          await g.word(S(item.unit), 'lulu');
        } else {
          tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {});
          const want = target.unit;
          if (tr.misses === 1) await g.say('lulu', `This car needs ${S(want)}. Listen: ${wd.units.map(S).join('... ')}. ${wd.w}!`, { expr: 'thinking' });
          else { tr.assist(); const right = tiles.find((t) => !t.locked && t.unit === want); right?.glow(true); target.glow(true); await g.say('lulu', `The glowing letter goes in the glowing car!`); setTimeout(() => { right?.glow(false); target.glow(false); }, 2500); }
        }
      }
      tr.done(wd.w);
      g.dev = null;
      // blend: each car lights and says its sound, then the whole word
      tiles.filter((t) => !t.locked).forEach((t) => t.remove());
      const placed = cars.map((c) => tiles.find((t) => t.locked && Math.abs(t.x - c.x) < 5));
      for (const t of placed) { t.glow(true); t.set({ s: 0.85 }); await g.word(S(t.unit), 'lulu'); t.glow(false); t.set({ s: 0.72 }); }
      lulu.pose('cheer'); pic.anim('wiggle');
      await g.say('lulu', `${wd.units.map(S).join('... ')}... ${wd.w}! You made ${wd.w}!`, { expr: 'excited' });
      lulu.pose('idle');
      // chug chug away with smoke puffs
      g.sfx('train');
      const group = [eng, ...cars, ...placed];
      const stopPuff = g.loop((dt, t) => { if (Math.random() < dt * 4) { const p = g.sprite(puff(), { x: eng.x + 30, y: eng.y - 110, s: 0.5, layer: 'front' }); p.to({ y: p.y - 160, s: 1.1, x: p.x - 60 }, 1.2).then(() => p.remove('none')).catch(() => {}); } });
      await Promise.all(group.map((s) => s.to({ x: s.x + 1100 }, 2.2, (t) => t * t)));
      stopPuff();
      group.forEach((s) => s.remove('none')); pic.remove();
      g.roundDone();
    }
    bubble.remove();
    await g.celebrate('lulu', 'Toot toot! You built so many words, {name}!');
  },
};
