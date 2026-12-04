// Flying Letter Catcher (story link: The Secret Alphabet Garden).
// Letters flutter across Lulu's garden on little wings. Lulu asks for a letter (name, little
// letter, sound or partner); the child taps it and it flies into her star basket.
// Motion is slow and targets are large; after a miss the letters slow down, and after a
// second miss the right one glows. Success never depends on speed.
import { PHONICS } from '../kit.js';
import { INK } from '../../art/characters.js';

const UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const EXAMPLE = { a: ['apple', 'apple'], b: ['ball', 'ball'], c: ['cat', 'cat'], d: ['dog', 'dog'], e: ['egg', 'egg'], f: ['fish', 'fish'], g: ['goat', 'goat'], h: ['hat', 'hat'],
  j: ['jam', 'jam'], k: ['key', 'key'], l: ['leaf', 'leaf'], m: ['moon', 'moon'], n: ['nest', 'nest'], p: ['pig', 'pig'], q: ['queen', 'queen'], r: ['ring', 'ring'], s: ['sun', 'sun'],
  t: ['tree', 'tree2'], u: ['umbrella', 'umbrella'], v: ['van', 'van'], w: ['web', 'web'] };
const COLORS = ['#ffd65a', '#ff9fc4', '#8cc8ff', '#8fe3b0', '#c9a7f5', '#ffb27a'];

const flyer = (text, color) => `<g class="flap-wings"><g class="flap"><ellipse cx="-50" cy="-14" rx="34" ry="22" fill="#fff" fill-opacity=".9" stroke="${INK}" stroke-width="4"/><ellipse cx="50" cy="-14" rx="34" ry="22" fill="#fff" fill-opacity=".9" stroke="${INK}" stroke-width="4"/></g></g>
  <circle r="50" fill="${color}" stroke="${INK}" stroke-width="5"/><text y="20" text-anchor="middle" font-size="62" font-weight="800" fill="${INK}" font-family="Baloo 2, Nunito, system-ui">${text}</text>`;

export default {
  levels: [
    { name: 'Big letters A to F', mode: 'upper', set: 'ABCDEF' },
    { name: 'Big letters G to M', mode: 'upper', set: 'GHIJKLM' },
    { name: 'Big letters N to Z', mode: 'upper', set: 'NOPRSTUVW' },
    { name: 'Little letters a to m', mode: 'lower', set: 'abcdefghklm' },
    { name: 'Little letters n to z', mode: 'lower', set: 'nprstuvw' },
    { name: 'Letter sounds', mode: 'sound', set: 'mstapcbfd', grade: 'K' },
    { name: 'Letter partners', mode: 'partner', set: 'ABDEGHMNRT' },
  ],
  levelArt: (lv) => `<g transform="translate(-34 0)">${miniLetter(lv.mode === 'lower' || lv.mode === 'partner' ? lv.set[1].toLowerCase() : lv.set[0], '#ffd65a')}</g><g transform="translate(34 6)">${miniLetter(lv.mode === 'sound' ? '♪' : lv.set[2], '#ff9fc4')}</g>`,

  async play(g, lv) {
    const lulu = g.addActor('lulu', { x: 360, y: 880, s: 0.62 });
    const basket = g.prop('basket', {}, { x: 500, y: 830, s: 0.9, layer: 'front' });
    const sign = g.sprite('', { x: 760, y: 790, s: 1, layer: 'front' });
    const ROUNDS = 5; g.rounds(ROUNDS);
    await g.instruct('lulu', lv.mode === 'sound' ? 'The letters are flying! Listen to the sound, then catch the letter that makes it.' : 'The letters are flying away! Help me catch them, {name}.',
      { ar: 'الحروف تطير! ساعدني في التقاطها.' });
    const targets = g.shuffle(lv.set.split('')).slice(0, ROUNDS);
    const flyers = [];
    let slow = 1;
    const spawn = (ch, i, n) => {
      const sp = g.sprite(flyer(ch, COLORS[i % COLORS.length]), { x: g.rand(g.view.x0, g.view.x1), y: 0, s: 0.95, r: 85 });
      Object.assign(sp, { ch, base: 190 + (i % 4) * 120, ph: g.rand(0, 6), vx: (i % 2 ? 1 : -1) * g.rand(45, 70) });
      sp.y = sp.base; sp.place(); flyers.push(sp); return sp;
    };
    const stop = g.loop((dt, t) => {
      for (const f of flyers) {
        if (f.caught) continue;
        f.x += f.vx * dt * slow; f.y = f.base + Math.sin(t * 0.9 + f.ph) * 45 * slow;
        const pad = 90; if (f.x > g.view.x1 + pad) f.x = g.view.x0 - pad; if (f.x < g.view.x0 - pad) f.x = g.view.x1 + pad;
        f.rot = Math.sin(t * 1.3 + f.ph) * 8; f.place();
      }
    });
    for (let r = 0; r < ROUNDS; r++) {
      const target = targets[r];
      const want = lv.mode === 'upper' ? target : target.toLowerCase();
      // 5 flyers: the target (twice on the screen so it is easy to reach) + 3 others
      flyers.splice(0).forEach((f) => f.remove('none'));
      const others = g.shuffle(lv.set.split('').filter((c) => c !== target)).slice(0, 3);
      const shown = g.shuffle([target, target, ...others]).map((c) => (lv.mode === 'upper' ? c : c.toLowerCase()));
      shown.forEach((c, i) => spawn(c, i, shown.length).g.classList.add('pop-in'));
      slow = 1;
      sign.draw(lv.mode === 'partner' ? `<g transform="translate(0 -40)"><rect x="-70" y="-70" width="140" height="140" rx="24" fill="#fff" stroke="${INK}" stroke-width="5"/>${miniLetter(target, '#ffd65a', 1.3)}<path d="M0 70 V130" stroke="${INK}" stroke-width="8"/></g>` : '');
      const name = (c) => (c === c.toUpperCase() ? `big ${c}` : `little ${c}`);
      const prompt = lv.mode === 'upper' ? `Catch the letter ${target}!` : lv.mode === 'lower' ? `Catch the little letter ${want}!`
        : lv.mode === 'sound' ? `Catch the letter that says ${PHONICS[want]}... ${PHONICS[want]}!` : `This is big ${target}. Catch its partner, little ${want}!`;
      await g.instruct('lulu', prompt, { ar: lv.mode === 'sound' ? 'التقطي الحرف الذي يصدر هذا الصوت' : `التقطي الحرف ${target}` });
      const tr = g.attempt(lv.mode === 'sound' ? 'ela.sounds.initial' : lv.mode === 'upper' ? 'ela.letters.upper' : 'ela.letters.lower');
      let got;
      for (;;) {
        const f = await g.tap(flyers.filter((x) => !x.caught), { hint: false });
        if (f.ch === want) { got = f; break; }
        tr.miss(); g.nope(f); slow = 0.45;
        if (tr.misses === 1) await g.say('lulu', `That is ${name(f.ch)}. ${lv.mode === 'sound' ? `It says ${PHONICS[f.ch.toLowerCase()]}.` : ''} Let us find ${lv.mode === 'sound' ? 'the sound ' + PHONICS[want] : name(want)}!`, { expr: 'thinking' });
        else { tr.assist(); slow = 0.15; flyers.filter((x) => x.ch === want).forEach((x) => x.glow(true)); await g.say('lulu', 'Look! The glowing letter!'); }
      }
      tr.done(prompt);
      got.caught = true; got.glow(false); g.sfx('correct'); g.fx('sparkle', got.x, got.y);
      lulu.pose('cheer');
      await got.to({ x: basket.x, y: basket.y - 40, s: 0.35, rot: 0 }, 0.7);
      got.remove('none'); g.fx('stars', basket.x, basket.y - 40, 10); basket.set({ s: 1.05 }); basket.to({ s: 0.9 }, 0.3).catch(() => {});
      lulu.pose('idle');
      const ex = EXAMPLE[want.toLowerCase()];
      if (ex) {
        const pic = g.prop(ex[1], {}, { x: 760, y: 560, s: 1.2, pop: true, layer: 'front' });
        await g.say('lulu', lv.mode === 'sound' ? `Yes! ${want} says ${PHONICS[want.toLowerCase()]}, like ${ex[0]}!` : `${want.toUpperCase()}! ${want.toUpperCase()} is for ${ex[0]}!`, { expr: 'excited' });
        pic.remove();
      } else await g.say('lulu', `Yes! You caught ${name(want)}!`, { expr: 'excited' });
      g.roundDone();
    }
    stop();
    flyers.forEach((f) => f.remove());
    await g.celebrate('lulu', 'My basket is full of letters! Thank you, {name}!');
  },
};

function miniLetter(t, color, s = 1) {
  return `<g transform="scale(${s})"><circle r="40" fill="${color}" stroke="${INK}" stroke-width="5"/><text y="17" text-anchor="middle" font-size="52" font-weight="800" fill="${INK}" font-family="Baloo 2, Nunito, system-ui">${t}</text></g>`;
}
