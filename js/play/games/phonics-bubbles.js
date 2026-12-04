// Phonics Bubble Pop (story link: The Alphabet Parade).
// Bubbles with pictures (or letters) float up from Lulu's bath. Lulu says a beginning sound;
// the child pops the bubbles whose word starts with it. Bubbles rise slowly and keep coming,
// there is no timer. Popping a different one just lets it drift away while Lulu names it.
import { PHONICS } from '../kit.js';
import { INK } from '../../art/characters.js';
import { wordPic, txt } from '../art/words.js';

const BANK = {
  m: ['moon', 'mop', 'map', 'mouse', 'mitten', 'magnet'], s: ['sun', 'sock', 'snake', 'seed', 'soap', 'snowman'], t: ['tree', 'ten', 'teddy', 'train', 'toothbrush'],
  b: ['bus', 'bed', 'bee', 'bag', 'ball', 'bell', 'book'], c: ['cat', 'cup', 'cap', 'car', 'cake', 'cow', 'cookie'], p: ['pig', 'pen', 'pin', 'pot', 'pumpkin', 'present'],
  f: ['fox', 'fan', 'fish', 'frog', 'feather', 'flower'], h: ['hat', 'hen', 'heart', 'house', 'hand'], d: ['dog', 'drum', 'duck', 'dish', 'door'],
  r: ['rug', 'ring', 'rocket', 'rock', 'rain'], n: ['net', 'nut', 'nest', 'nose'], l: ['log', 'leaf', 'lamp'], g: ['goat', 'gem'],
};
const bubble = (inner) => `<circle r="86" fill="#cfe8ff" fill-opacity=".35" stroke="#fff" stroke-width="6"/><circle r="86" fill="none" stroke="${INK}" stroke-width="2" opacity=".25"/>
  <g transform="scale(.75)">${inner}</g><path d="M-48 -50 q20 -24 48 -26" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>`;
const letterIn = (ch) => `<circle r="56" fill="#fff" stroke="${INK}" stroke-width="5"/>${txt(ch, 76, 0)}`;

export default {
  levels: [
    { name: 'Sounds m, s, t', sounds: ['m', 's', 't'] },
    { name: 'Sounds b, c, p', sounds: ['b', 'c', 'p'] },
    { name: 'Sounds f, h, d', sounds: ['f', 'h', 'd'] },
    { name: 'Letter bubbles: a, i, o', sounds: ['a', 'i', 'o'], letters: true },
    { name: 'Letter bubbles: r, n, l, g', sounds: ['r', 'n', 'l', 'g'], letters: true },
    { name: 'Mixed sounds', sounds: ['m', 'b', 's', 'd', 'c'], mixed: true },
  ],
  levelArt: (lv) => `<g transform="translate(-30 -10) scale(.42)">${bubble(lv.letters ? letterIn(lv.sounds[0]) : wordPic(BANK[lv.sounds[0]][0]))}</g><g transform="translate(34 22) scale(.32)">${bubble(lv.letters ? letterIn(lv.sounds[1]) : wordPic(BANK[lv.sounds[1]][0]))}</g>`,

  async play(g, lv) {
    g.setEnv('bathroom');
    const lulu = g.addActor('lulu', { x: 340, y: 900, s: 0.45 });
    const shelf = [];
    const rounds = lv.mixed ? 4 : lv.sounds.length; g.rounds(rounds);
    const NEED = lv.letters ? 2 : 3; // pops per round
    const order = lv.mixed ? g.shuffle(lv.sounds).slice(0, rounds) : lv.sounds;
    await g.instruct('lulu', lv.letters ? 'Bubble time! Listen to the sound, then pop the bubbles with the letter that makes it.' : 'Bubble time! Listen to the sound, then pop the bubbles with things that start with that sound.',
      { ar: 'استمعي إلى الصوت، ثم افقعي الفقاعات التي تبدأ به' });
    let bubbles = [], target = null, slow = 1, stopLoop = null, glowOn = false;
    const others = (snd) => Object.keys(BANK).filter((k) => k !== snd);
    const make = (isT) => {
      const snd = isT ? target : g.pick(lv.letters ? lv.sounds.filter((s) => s !== target).concat(g.pick([['e', 'u'], ['s', 'm']])) : others(target));
      const word = lv.letters ? null : g.pick(BANK[snd]);
      const sp = g.sprite(bubble(lv.letters ? letterIn(snd) : wordPic(word)), { x: 0, y: 0, s: 0.95, r: 95 });
      Object.assign(sp, { snd, word, t: isT, ph: g.rand(0, 6), vy: g.rand(38, 52) });
      if (glowOn && isT) sp.glow(true);
      return sp;
    };
    const place = (sp, i, fresh) => { sp.x0 = [360, 520, 680, 840][i % 4] + g.rand(-25, 25); sp.y = fresh ? 960 + g.rand(0, 120) : 400 + ((i * 173) % 460); sp.x = sp.x0; sp.lane = i % 4; sp.place(); };
    const loop = () => g.loop((dt, t) => {
      for (const b of bubbles) {
        if (b.popped) continue;
        b.y -= b.vy * dt * slow * (b.leaving ? 4 : 1); b.x = b.x0 + Math.sin(t * 0.8 + b.ph) * 30; b.place();
        if (b.y < g.view.y0 - 120) { // recycle at the bottom with fresh content
          const fresh = make(bubbles.filter((x) => x.t && !x.popped && x !== b && !x.leaving).length < 2 || Math.random() < 0.45);
          place(fresh, b.lane, true); fresh.x0 = b.x0; bubbles[bubbles.indexOf(b)] = fresh; b.remove('none');
        }
      }
    });
    for (let r = 0; r < rounds; r++) {
      target = order[r]; slow = 1; glowOn = false;
      bubbles.forEach((b) => b.remove('none'));
      bubbles = [0, 1, 2, 3, 4, 5, 6].map((i) => { const b = make(i % 2 === 0); place(b, i, false); return b; });
      if (!stopLoop) stopLoop = loop();
      const ex = lv.letters ? '' : ` Like ${BANK[target][0]}.`;
      const prompt = `Pop the bubbles that start with ${PHONICS[target]}... ${PHONICS[target]}!${ex}`;
      await g.instruct('lulu', prompt, { ar: `افقعي الفقاعات التي تبدأ بصوت ${target}` });
      let got = 0;
      const tr = g.attempt(lv.letters ? 'ela.letters.upper' : 'ela.sounds.initial');
      g.dev = { next: () => ({ tap: bubbles.filter((b) => b.t && !b.popped && !b.leaving).sort((a, b) => Math.abs(a.y - 450) - Math.abs(b.y - 450))[0] }) };
      while (got < NEED) {
        const b = await tapLive(g, () => bubbles.filter((x) => !x.popped && !x.leaving));
        if (b.t) {
          b.popped = true; got++; g.sfx('bubble'); g.fx('sparkle', b.x, b.y, 10);
          const pic = g.sprite(lv.letters ? letterIn(b.snd) : wordPic(b.word), { x: b.x, y: b.y, s: 0.7, layer: 'front' });
          b.remove('none');
          const slotX = 420 + shelf.length % 6 * 80;
          lulu.pose('cheer');
          await pic.to({ x: slotX, y: 760, s: 0.38 }, 0.5); shelf.push(pic);
          await g.say('lulu', lv.letters ? `${PHONICS[target]}! ${target}!` : `${PHONICS[target]}... ${b.word}!`, { expr: 'excited' });
          lulu.pose('idle');
        } else {
          tr.miss(); g.nope(b); b.leaving = true; slow = 0.5;
          if (tr.misses === 1) await g.say('lulu', lv.letters ? `That letter says ${PHONICS[b.snd]}. We want ${PHONICS[target]}.` : `${b.word} starts with ${PHONICS[b.snd]}. We want ${PHONICS[target]}!`, { expr: 'thinking' });
          else if (!glowOn) { tr.assist(); glowOn = true; slow = 0.3; bubbles.filter((x) => x.t).forEach((x) => x.glow(true)); await g.say('lulu', `The glowing bubbles start with ${PHONICS[target]}!`); }
        }
      }
      tr.done(prompt);
      g.roundDone();
      shelf.splice(0).forEach((p) => p.remove());
    }
    stopLoop && stopLoop();
    bubbles.forEach((b) => b.remove());
    await g.celebrate('lulu', 'So many bubbles! You are a sound detective, {name}!');
  },
};

// Tap on whichever live bubble is under the finger (bubbles are recycled while waiting).
function tapLive(g, list) {
  return g.hold((resolve) => {
    const h = (e) => {
      const p = g.toSvg(e); let best = null, bd = 1e9;
      for (const b of list()) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < b.r * b.s && d < bd) { bd = d; best = b; } }
      if (best) { e.preventDefault(); off(); resolve(best); }
    };
    const off = () => g.svg.removeEventListener('pointerdown', h);
    g.svg.addEventListener('pointerdown', h); g.cleanups.push(off);
  });
}
