// Who Is Singing? (story link: The Big Garden Concert).
// Ollie plays an animal sound. In the first levels the animals hide behind barn doors,
// bushes or boxes: tap to peek (the door swings open and the animal answers), then tap the
// animal that made the sound. Later levels show every animal and ask by sound alone,
// then two sounds in a row. A big sound button replays the sound at any time.
import { INK } from '../../art/characters.js';
import { css } from '../kit.js';
import { animal, ANIMAL_NAMES, SOUND_OF, SAYS } from '../art/animals.js';

css('animal-sounds', `
.hide-l, .hide-r { transform-box: fill-box; transition: transform .45s cubic-bezier(.3,1.4,.5,1); }
.hide-l { transform-origin: 0% 50%; } .hide-r { transform-origin: 100% 50%; }
.hspot.open .hide-l, .hspot.open .hide-r { transform: scaleX(.12); }
.hide-bush { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .45s cubic-bezier(.3,1.4,.5,1); }
.hspot.open .hide-bush { transform: translateY(70px) scale(.55); }
.hspot .critter { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .4s cubic-bezier(.2,1.6,.4,1); transform: scale(.2) translateY(40px); }
.hspot.open .critter { transform: none; }
.hspot.sing .critter { animation: sing .35s ease-in-out 4 alternate; }
@keyframes sing { to { transform: scale(1.15) rotate(-4deg); } }
.snd-btn .ring { transform-box: fill-box; transform-origin: center; animation: ripple 1.6s ease-out infinite; }
`);

const W = 220, H = 230;
const hider = (type) => {
  if (type === 'door') return `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
    <path d="M${-W / 2 - 14} ${-H / 2 + 20} L0 ${-H / 2 - 40} L${W / 2 + 14} ${-H / 2 + 20}Z" fill="#ff6f6f"/>
    <g class="hide-l"><rect x="${-W / 2}" y="${-H / 2 + 20}" width="${W / 2}" height="${H - 20}" fill="#e0574f"/><path d="M${-W / 2} ${-H / 2 + 20} L0 ${H / 2} M0 ${-H / 2 + 20} L${-W / 2} ${H / 2}" stroke="#fff" stroke-width="7"/></g>
    <g class="hide-r"><rect x="0" y="${-H / 2 + 20}" width="${W / 2}" height="${H - 20}" fill="#e0574f"/><path d="M0 ${-H / 2 + 20} L${W / 2} ${H / 2} M${W / 2} ${-H / 2 + 20} L0 ${H / 2}" stroke="#fff" stroke-width="7"/></g></g>`;
  if (type === 'box') return `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><g class="hide-l"><rect x="${-W / 2}" y="${-H / 2 + 30}" width="${W / 2}" height="${H - 30}" fill="#e3b072"/></g><g class="hide-r"><rect x="0" y="${-H / 2 + 30}" width="${W / 2}" height="${H - 30}" fill="#d9a35f"/><path d="M40 0 h40" stroke-width="4"/></g></g>`;
  // bush
  return `<g class="hide-bush" stroke="${INK}" stroke-width="5">${[[-70, 40, 60], [70, 40, 60], [-30, -10, 66], [34, -16, 64], [0, 50, 70]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5fc27a"/>`).join('')}<circle cx="-40" cy="10" r="8" fill="#ff9fc4"/><circle cx="46" cy="30" r="8" fill="#ffd65a"/></g>`;
};

export default {
  levels: [
    { name: 'The farm barn', env: 'meadow', hide: 'door', animals: ['cow', 'pig', 'sheep', 'duck'], peek: true },
    { name: 'Pets at home', env: 'home', hide: 'box', animals: ['cat', 'dog', 'bird', 'rabbit'], peek: true },
    { name: 'Jungle friends', env: 'forest', hide: 'bush', animals: ['lion', 'elephant', 'monkey', 'frog', 'owl'], peek: true },
    { name: 'By the sea', env: 'beach', hide: null, animals: ['whale', 'dolphin', 'duck', 'frog'] },
    { name: 'Who said that?', env: 'meadow', hide: null, animals: ['cow', 'horse', 'bee', 'hen', 'dog'] },
    { name: 'Two sounds', env: 'forest', hide: null, animals: ['cat', 'lion', 'sheep', 'owl', 'pig'], pairs: true },
  ],
  levelArt: (lv) => `<g transform="translate(-30 10) scale(.5)">${animal(lv.animals[0])}</g><g transform="translate(32 -14) scale(.45)">${animal(lv.animals[1])}</g>`,

  async play(g, lv) {
    g.setEnv(lv.env);
    const ollie = g.addActor('ollie', { x: 360, y: 900, s: 0.42 });
    const n = lv.animals.length;
    const pos = n === 4 ? [[440, 300], [760, 300], [440, 600], [760, 600]] : [[380, 290], [600, 250], [820, 290], [480, 590], [720, 590]];
    const spots = g.shuffle(lv.animals).map((kind, i) => {
      const sp = g.sprite(`<g transform="translate(0 ${lv.hide ? 30 : 0})"><g class="critter"><g transform="scale(1.15)">${animal(kind)}</g></g></g>${lv.hide ? hider(lv.hide) : ''}`,
        { x: pos[i][0], y: pos[i][1], s: n === 4 ? 0.9 : 0.78, cls: 'hspot' + (lv.hide ? '' : ' open'), r: 120, pop: true });
      sp.kind = kind; sp.open = !lv.hide; return sp;
    });
    // sound button: replays the mystery sound
    let current = [];
    const btn = g.sprite(`<g class="snd-btn"><circle class="ring" r="60" fill="none" stroke="#fff" stroke-width="6"/><circle r="56" fill="#ffd65a" stroke="${INK}" stroke-width="6"/>
      <path d="M-26 -12 H-12 L6 -28 V28 L-12 12 H-26Z" fill="${INK}"/><path d="M16 -14 Q26 0 16 14 M24 -24 Q40 0 24 24" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></g>`, { x: 820, y: 820, s: 0.9, layer: 'front' });
    const playSound = async () => { for (const k of current) { g.sfx(SOUND_OF[k]); await new Promise((r) => setTimeout(r, 1300)); } };
    const onBtn = (e) => { e.stopPropagation(); btn.set({ s: 1.05 }); setTimeout(() => btn.set({ s: 0.9 }), 200); playSound(); };
    btn.g.addEventListener('pointerdown', onBtn); g.cleanups.push(() => btn.g.removeEventListener('pointerdown', onBtn));
    const sing = (sp) => { sp.g.classList.add('sing'); g.sfx(SOUND_OF[sp.kind]); setTimeout(() => sp.g.classList.remove('sing'), 1500); };

    await g.instruct('ollie', lv.peek ? 'Hoo hoo! Some animals are hiding. I will play a sound. Tap to peek, then tap the animal that made the sound!'
      : lv.pairs ? 'Listen carefully! Two animals will make a sound. Find both of them!' : 'Listen! Who is singing? Tap the animal that made the sound.',
    { ar: 'استمعي إلى الصوت ثم اختاري الحيوان الذي أصدره' });
    if (!lv.peek) { // meet the animals first
      for (const sp of spots) { sing(sp); await g.word(ANIMAL_NAMES[sp.kind], 'ollie'); await g.wait(0.5); }
    }
    const order = g.shuffle(lv.animals.filter((k) => SOUND_OF[k]));
    const ROUNDS = lv.pairs ? 3 : 4; g.rounds(ROUNDS);
    for (let r = 0; r < ROUNDS; r++) {
      current = lv.pairs ? [order[r % order.length], order[(r + 1) % order.length]] : [order[r % order.length]];
      if (lv.peek && r > 0) { // close the doors again and shuffle positions
        spots.forEach((sp) => { sp.open = false; sp.g.classList.remove('open'); });
        await g.wait(0.5);
        const shuffled = g.shuffle(pos.slice(0, n));
        await Promise.all(spots.map((sp, i) => sp.to({ x: shuffled[i][0], y: shuffled[i][1] }, 0.6)));
      }
      ollie.pose('point');
      await g.instruct('ollie', lv.pairs ? 'Listen to the two sounds!' : 'Listen! Who says this?', { ar: 'استمعي!' });
      ollie.pose('idle');
      await playSound();
      const found = new Set();
      g.__auto = () => { const t = spots.find((s) => current.includes(s.kind) && !found.has(s.kind)); return t ? { tap: t } : null; };
      while (found.size < current.length) {
        const tr = g.attempt('sci.animals');
        for (;;) {
          const sp = await g.tap(spots.filter((s) => !found.has(s.kind)));
          if (!sp.open) { sp.open = true; sp.g.classList.add('open'); g.sfx('door'); await g.wait(0.35); sing(sp); await g.say('ollie', `A ${ANIMAL_NAMES[sp.kind]}! It says ${SAYS[SOUND_OF[sp.kind]]}.`); continue; }
          if (current.includes(sp.kind) && !found.has(sp.kind)) { found.add(sp.kind); g.yes(sp); sing(sp); sp.glow(false); tr.done(`sound of ${sp.kind}`); await g.say('ollie', `Yes! The ${ANIMAL_NAMES[sp.kind]} says ${SAYS[SOUND_OF[sp.kind]]}!`, { expr: 'excited' }); break; }
          tr.miss(); g.nope(sp); sing(sp);
          if (tr.misses === 1) { await g.say('ollie', `That ${ANIMAL_NAMES[sp.kind]} says ${SAYS[SOUND_OF[sp.kind]]}. Listen again!`, { expr: 'thinking' }); await playSound(); }
          else { tr.assist(); spots.filter((s) => current.includes(s.kind) && !found.has(s.kind)).forEach((s) => { s.glow(true); if (!s.open) { s.open = true; s.g.classList.add('open'); } }); await g.say('ollie', 'Here it is, glowing!'); }
        }
      }
      spots.forEach((s) => s.glow(false));
      g.roundDone();
    }
    spots.forEach((s, i) => setTimeout(() => { if (!s.dead) { s.open = true; s.g.classList.add('open'); sing(s); } }, i * 300));
    await g.celebrate('ollie', 'What a wonderful animal choir! You have great ears, {name}!');
  },
};
