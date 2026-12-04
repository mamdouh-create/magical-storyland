// Rhyming Frogs.
// A little frog sits on a lily pad. Lulu says a word (its picture shows in a bubble);
// lily pads with pictures drift on the pond. Tap the pad that rhymes and the frog
// hops over in an arc with a splash. A non-rhyming pad gets a little puzzled hop instead.
import { INK } from '../../art/characters.js';
import { wordPic, lilyPad, pondWater, speech } from '../art/words.js';
import { drawProp } from '../../art/props.js';

const R = (word, rhyme) => ({ word, rhyme });
const DISTRACT = ['sun', 'bus', 'cup', 'pig', 'bed', 'key', 'drum', 'book', 'apple', 'duck', 'leaf', 'kite', 'web', 'hen', 'fox', 'jam'];
export default {
  levels: [
    { name: 'cat, hat and dog, log', pairs: [R('cat', 'hat'), R('dog', 'log'), R('hat', 'bat'), R('log', 'frog'), R('fox', 'box'), R('rug', 'bug')], n: 3 },
    { name: 'bee, tree and moon, spoon', pairs: [R('bee', 'tree'), R('moon', 'spoon'), R('cake', 'snake'), R('pen', 'hen'), R('pig', 'wig')], n: 3 },
    { name: 'car, star and goat, boat', pairs: [R('car', 'star'), R('goat', 'boat'), R('mouse', 'house'), R('bear', 'chair'), R('jet', 'net')], n: 3 },
    { name: 'king, ring and fish, dish', pairs: [R('king', 'ring'), R('fish', 'dish'), R('bell', 'shell'), R('kite', 'bike'), R('mop', 'mop')].filter((p) => p.word !== p.rhyme), n: 3 },
    { name: 'Rhyme mix (4 pads)', pairs: [R('cat', 'hat'), R('bee', 'tree'), R('car', 'star'), R('fish', 'dish'), R('cake', 'snake'), R('goat', 'boat'), R('moon', 'spoon')], n: 4 },
  ],
  levelArt: (lv) => `<g transform="translate(0 30) scale(.55)">${lilyPad()}</g><g transform="translate(0 -6) scale(.5)">${drawProp('frog', {})}</g>`,

  async play(g, lv) {
    g.setEnv('forest');
    g.sprite(pondWater(1000, 760), { x: 600, y: 560, layer: 'back' });
    const lulu = g.addActor('lulu', { x: 340, y: 230, s: 0.36 });
    const bub = g.sprite(speech(200, 170), { x: 640, y: 160, layer: 'back' });
    const home = g.sprite(lilyPad(), { x: 600, y: 830, s: 1.1, layer: 'back' });
    const frog = g.sprite(drawProp('frog', {}), { x: 600, y: 800, s: 0.95, layer: 'front' });
    const rounds = g.shuffle(lv.pairs).slice(0, 4);
    g.rounds(rounds.length);
    await g.instruct('lulu', 'Rhyming words sound the same at the end, like cat and hat. Help the frog hop to the picture that rhymes!', { ar: 'ساعدي الضفدع على القفز إلى الصورة التي لها نفس القافية' });
    for (const pr of rounds) {
      const prompt = g.sprite(wordPic(pr.word), { x: 640, y: 150, s: 0.85, pop: true, layer: 'mid' });
      const wrong = g.shuffle(DISTRACT.filter((d) => d !== pr.word && d !== pr.rhyme)).slice(0, lv.n - 1);
      const words = g.shuffle([pr.rhyme, ...wrong]);
      const xs = lv.n === 4 ? [370, 830, 370, 830] : [370, 600, 830], ys = lv.n === 4 ? [420, 420, 610, 610] : [470, 560, 470];
      const pads = words.map((w, i) => {
        const p = g.sprite(`${lilyPad()}<g transform="translate(0 -40) scale(.7)">${wordPic(w)}</g>`, { x: i % 2 ? 1300 : -100, y: ys[i], s: 0.95, r: 110 });
        Object.assign(p, { w, ok: w === pr.rhyme, bx: xs[i], ph: g.rand(0, 6) });
        return p;
      });
      g.sfx('splash');
      await Promise.all(pads.map((p) => p.to({ x: p.bx }, 1.1)));
      let drift = true;
      const stop = g.loop((dt, t) => { if (!drift) return; pads.forEach((p) => { if (!p.held) { p.x = p.bx + Math.sin(t * 0.6 + p.ph) * 22; p.rot = Math.sin(t * 0.8 + p.ph) * 4; p.place(); } }); });
      await g.instruct('lulu', `What rhymes with ${pr.word}? ${pr.word}...`, { ar: `ما الذي يتناغم مع ${pr.word}؟` });
      g.dev = { next: () => ({ tap: pads.find((p) => p.ok), wrong: pads.find((p) => !p.ok) }) };
      const tr = g.attempt('ela.rhyme');
      let got;
      for (;;) {
        const p = await g.tap(pads);
        if (p.ok) { got = p; break; }
        tr.miss(); g.nope(p); g.sfx('boing');
        await frog.to({ y: frog.y - 40 }, 0.2); await frog.to({ y: frog.y + 40 }, 0.2);
        if (tr.misses === 1) await g.say('lulu', `${pr.word}, ${p.w}. Hmm, they do not sound the same at the end. Try again!`, { expr: 'thinking' });
        else { tr.assist(); got = pads.find((x) => x.ok); got.glow(true); await g.say('lulu', `Listen: ${pr.word}, ${pr.rhyme}. The glowing pad!`); }
      }
      tr.done(`${pr.word} / ${pr.rhyme}`);
      drift = false; got.held = true; got.glow(false); stop();
      // hop in an arc
      g.sfx('boing');
      const x0 = frog.x, y0 = frog.y, x1 = got.x, y1 = got.y - 30;
      await g.tween(0.8, (t) => { frog.set({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 220, rot: (x1 > x0 ? 1 : -1) * Math.sin(Math.PI * t) * 20 }); });
      g.sfx('splash'); g.fx('sparkle', got.x, got.y, 12); g.sfx('ribbit');
      lulu.pose('cheer');
      await g.say('lulu', `${pr.word}, ${pr.rhyme}! They rhyme!`, { expr: 'excited' });
      lulu.pose('idle');
      g.roundDone();
      // the pad glides home with the frog, the others float away
      pads.filter((p) => p !== got).forEach((p) => p.to({ x: p.x < 600 ? -200 : 1400 }, 0.9).then(() => p.remove('none')).catch(() => {}));
      prompt.remove();
      await Promise.all([got.to({ x: 600, y: 830, s: 1.1 }, 1), frog.to({ x: 600, y: 800, rot: 0 }, 1)]);
      got.remove('none');
    }
    bub.remove(); home.anim('');
    frog.anim('wiggle');
    await g.celebrate('lulu', 'Ribbit! You are a rhyming star, {name}!');
  },
};
