// Rainbow Painter & Patterns (story link: The Lost Rainbow, via "Paint the rainbow").
// Level 1: the rainbow has lost its colors. Rainbow asks for each stripe by name and the child
// drags (or taps, then taps the rainbow) the matching paint pot; the stripe sweeps on.
// Pattern levels: a bead necklace shows a repeating pattern; the child continues it by dragging
// beads to the next empty spot (or tap a bead, then the spot). Finished patterns are "played"
// with sounds so the repeat can be heard. Grade 1: growing towers (1, 2, 3, ... what next?).
import { INK } from '../../art/characters.js';
import { art } from '../kit.js';
import { RAINBOW, cube, txt, O, nw } from '../art/math.js';

const AX = 600, AY = 600; // rainbow arc centre
const radius = (i) => 330 - i * 28;
const arcPath = (r) => `M${-r} 0 A${r} ${r} 0 0 1 ${r} 0`;
const HEX = Object.fromEntries(RAINBOW);
const SND = ['ding', 'boing', 'pop'];
const SHAPES = ['circle', 'triangle', 'square', 'star', 'heart'];

export default {
  levels: [
    { name: 'Paint the rainbow', type: 'paint', story: 'lost-rainbow', rounds: 6, skill: 'ela.vocab.k' },
    { name: 'AB patterns', type: 'beads', units: ['AB'], rounds: 3, skill: 'math.patterns' },
    { name: 'ABB patterns', type: 'beads', units: ['ABB', 'AAB'], rounds: 3, skill: 'math.patterns' },
    { name: 'ABC patterns', type: 'beads', units: ['ABC'], rounds: 3, skill: 'math.patterns' },
    { name: 'Shape patterns', type: 'beads', units: ['AB', 'AAB', 'ABC'], shapes: true, rounds: 3, skill: 'math.patterns' },
    { name: 'Growing patterns', type: 'grow', rounds: 3, skill: 'math.patterns', grade: '1' },
  ],
  levelArt: (lv, i) => i === 0 ? `<g transform="translate(0 30) scale(.2)">${RAINBOW.map(([, c], k) => `<path d="${arcPath(radius(k))}" fill="none" stroke="${c}" stroke-width="30"/>`).join('')}</g>`
    : i === 5 ? [1, 2, 3].map((h, k) => `<g transform="translate(${(k - 1) * 34} 0)">${Array.from({ length: h }, (_, j) => `<g transform="translate(0 ${34 - j * 26}) scale(.55)">${cube(RAINBOW[k + 2][1])}</g>`).join('')}</g>`).join('')
      : ['AB', 'ABB', 'ABC', 'AB'][i - 1].repeat(2).slice(0, 4).split('').map((s, k) => `<g transform="translate(${(k - 1.5) * 34} 0) scale(.5)">${i === 4 ? art('shape', { kind: SHAPES[s.charCodeAt(0) - 65], color: '#b58cf0', size: 30 }) : bead(['#ff5a6e', '#5ab0ff', '#ffd65a'][s.charCodeAt(0) - 65])}</g>`).join(''),

  async play(g, lv) {
    g.setEnv('sky');
    const uni = g.addActor('rainbow', { x: 320, y: 880, s: 0.38 });
    g.rounds(lv.rounds);
    if (lv.type === 'paint') await paint(g, lv, uni);
    else if (lv.type === 'beads') await beads(g, lv, uni);
    else await grow(g, lv, uni);
    await g.celebrate('rainbow', lv.type === 'paint' ? 'The rainbow has all its colors again! Thank you, {name}!' : 'What beautiful patterns! You are a pattern painter, {name}!');
  },
};

// ---------- paint the rainbow ----------
async function paint(g, lv, uni) {
  await uni.to(600, 640, 0.01);
  const bands = RAINBOW.map(([, c], i) => {
    const r = radius(i), L = Math.PI * r;
    const sp = g.sprite(`<path d="${arcPath(r)}" fill="none" stroke="#d9d4e0" stroke-width="26" stroke-linecap="round"/><path class="paint" d="${arcPath(r)}" fill="none" stroke="${c}" stroke-width="26" stroke-linecap="round" stroke-dasharray="${L.toFixed(0)}" stroke-dashoffset="${L.toFixed(0)}"/>`, { x: AX, y: AY, layer: 'back' });
    sp.L = L; return sp;
  });
  const target = g.sprite('<circle r="260" fill="#fff" fill-opacity="0"/>', { x: AX, y: AY - 180, r: 300, layer: 'back' });
  const order = g.shuffle(RAINBOW.map((_, i) => i));
  const pots = order.map((ci, k) => { const sp = g.sprite(pot(RAINBOW[ci][1]), { x: 320 + k * 112, y: 815, r: 56, pop: true, layer: 'front' }); sp.ci = ci; return sp; });
  await g.instruct('rainbow', 'Oh no, my rainbow lost its colors! Let us paint it, from the top stripe down. Drag the paint to the rainbow, or tap the paint and then the rainbow.', { ar: 'لوّني قوس قزح من الأعلى إلى الأسفل' });
  let left = pots.slice();
  for (let i = 0; i < RAINBOW.length; i++) {
    const [name] = RAINBOW[i];
    await g.instruct('rainbow', i === 0 ? `The top stripe is ${name}. Find the ${name} paint!` : `Next is ${name}. Find ${name}!`, { ar: `ابحثي عن اللون ${['الأحمر', 'البرتقالي', 'الأصفر', 'الأخضر', 'الأزرق', 'البنفسجي'][i]}` });
    const tr = g.attempt(lv.skill);
    for (;;) {
      const { item } = await g.dragTo(left, [target]);
      if (item.ci === i) {
        item.locked = true; left = left.filter((p) => p !== item);
        await item.to({ x: AX - radius(i) + 20, y: AY - 40, s: 0.6 }, 0.3);
        item.remove('none');
        break;
      }
      tr.miss(); g.nope(item); await item.to({ x: item.hx, y: item.hy }, 0.35);
      const said = RAINBOW[item.ci][0];
      if (tr.misses === 1) await g.say('rainbow', `That is ${said}. We need ${name}, like ${{ red: 'a strawberry', orange: 'an orange', yellow: 'the sun', green: 'the grass', blue: 'the sea', purple: 'a grape' }[name]}.`, { expr: 'thinking' });
      else { tr.assist(); left.find((p) => p.ci === i).glow(true); await g.say('rainbow', `Here is ${name}. It is glowing!`); }
    }
    tr.done(name);
    g.sfx('magic');
    const path = bands[i].art.querySelector('.paint'), L = bands[i].L;
    await g.tween(0.7, (t) => path.setAttribute('stroke-dashoffset', (L * (1 - t)).toFixed(1)));
    g.fx('sparkle', AX + radius(i) * 0.7, AY - radius(i) * 0.7, 8);
    await g.word(name, 'rainbow');
    g.roundDone();
  }
  target.remove('none');
  uni.pose('cheer');
  for (let i = 0; i < RAINBOW.length; i++) { bands[i].glow(true); await g.word(RAINBOW[i][0], 'rainbow'); bands[i].glow(false); }
  uni.pose('idle');
}

// ---------- bead patterns ----------
async function beads(g, lv, uni) {
  const SY = 400;
  const string = g.sprite(`<path d="M-330 -40 Q0 60 330 -40" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="-330" cy="-40" r="14" fill="#ffd65a" ${O}/><circle cx="330" cy="-40" r="14" fill="#ffd65a" ${O}/>`, { x: 600, y: SY, layer: 'back' });
  await g.instruct('rainbow', 'Let us make magic necklaces! Look at the pattern, then add the bead that comes next. Drag it to the empty spot, or tap the bead and then the spot.', { ar: 'أكملي النمط: اسحبي الخرزة التالية إلى المكان الفارغ' });
  for (let r = 0; r < lv.rounds; r++) {
    const unit = lv.units[r % lv.units.length];
    const nSym = new Set(unit).size;
    const vals = lv.shapes ? g.shuffle(SHAPES).slice(0, nSym) : g.shuffle(RAINBOW).slice(0, nSym).map(([n]) => n);
    const valOf = (ch) => vals[ch.charCodeAt(0) - 65];
    const shown = unit.length === 2 ? 5 : 6, total = shown + 3;
    const seq = Array.from({ length: total }, (_, i) => unit[i % unit.length]);
    const gap = 600 / (total - 1), sx = (i) => 300 + i * gap, sy = (i) => SY - 40 + (1 - ((sx(i) - 600) / 330) ** 2) * 50; // follows the string's curve
    const draw = (ch) => (lv.shapes ? `<g transform="scale(.8)">${art('shape', { kind: valOf(ch), color: '#b58cf0', size: 30 })}</g>` : bead(HEX[valOf(ch)]));
    const placed = seq.slice(0, shown).map((ch, i) => { const sp = g.sprite(draw(ch), { x: sx(i), y: sy(i), pop: true, r: 40 }); sp.ch = ch; return sp; });
    const holes = seq.slice(shown).map((ch, k) => g.sprite(`<circle r="30" fill="#fff" fill-opacity=".6" stroke="${INK}" stroke-width="3" stroke-dasharray="6 6"/>`, { x: sx(shown + k), y: sy(shown + k), r: 90, layer: 'back' }));
    const syms = [...new Set(unit)].sort();
    const bx = syms.length === 2 ? [500, 760] : [460, 640, 820];
    const bowls = syms.map((ch, i) => g.sprite(bowl(), { x: bx[i], y: 800, layer: 'back' }));
    const mk = (ch, i) => { const sp = g.sprite(draw(ch), { x: bx[i], y: 760, s: 1.3, r: 62, pop: true, layer: 'front' }); sp.ch = ch; return sp; };
    let loose = syms.map(mk);
    const word = valOf;
    // chant the pattern
    for (let i = 0; i < shown; i++) { placed[i].glow(true); g.sfx(SND[placed[i].ch.charCodeAt(0) - 65]); await g.word(word(placed[i].ch), 'rainbow'); placed[i].glow(false); }
    await g.instruct('rainbow', 'What comes next?', { ar: 'ماذا يأتي بعد ذلك؟' });
    const tr = g.attempt(lv.skill);
    for (let k = 0; k < 3; k++) {
      const i = shown + k, slot = holes[k];
      slot.anim('pulse');
      for (;;) {
        const { item } = await g.dragTo(loose, [slot]);
        item.locked = true;
        await item.to({ x: slot.x, y: slot.y, s: 1 }, 0.3);
        if (item.ch === seq[i]) {
          slot.remove('none'); g.sfx(SND[item.ch.charCodeAt(0) - 65]); g.fx('sparkle', slot.x, slot.y, 8);
          placed.push(item); const bi = syms.indexOf(item.ch); loose = loose.map((b) => (b === item ? mk(item.ch, bi) : b));
          await g.word(word(item.ch), 'rainbow');
          break;
        }
        tr.miss(); g.nope(item); g.sfx('boing');
        await item.to({ x: item.hx, y: item.hy, s: 1.3 }, 0.35); item.locked = false;
        if (tr.misses === 1) {
          await g.say('rainbow', 'Hmm, let us say it together and listen.', { expr: 'thinking' });
          for (let j = Math.max(0, i - unit.length * 2); j < i; j++) { placed[j].glow(true); await g.word(word(placed[j].ch), 'rainbow'); placed[j].glow(false); }
          await g.say('rainbow', 'What comes next?');
        } else { tr.assist(); loose.find((b) => b.ch === seq[i]).glow(true); await g.say('rainbow', `Next comes ${word(seq[i])}. It is glowing!`); }
      }
      slot.anim('');
    }
    tr.done(`${unit} pattern`);
    // play the finished pattern
    uni.pose('dance');
    for (const p of placed) { p.to({ y: p.y - 30 }, 0.12).then(() => p.to({ y: p.y + 30 }, 0.12)).catch(() => {}); g.sfx(SND[p.ch.charCodeAt(0) - 65]); await g.wait(0.32); }
    uni.pose('idle');
    await g.say('rainbow', `You made a pattern: ${unit.split('').map(word).join(', ')}, and again!`, { expr: 'excited' });
    [...placed, ...loose, ...bowls].forEach((s) => s.remove());
    g.roundDone();
  }
  string.remove();
}

// ---------- growing towers ----------
async function grow(g, lv, uni) {
  const steps = [[1, 1], [2, 2], [1, 2]];
  const TX = [400, 540, 680, 820], BASE = 640, CH = 44;
  await g.instruct('rainbow', 'These towers grow in a pattern! Build the next tower. Tap the cube box to add a cube, tap the tower to take one off, then tap my star to check.', { ar: 'ابني البرج التالي ثم اضغطي على النجمة' });
  for (let r = 0; r < lv.rounds; r++) {
    const [a, d] = steps[r], hs = [a, a + d, a + 2 * d], want = a + 3 * d;
    const col = RAINBOW[r + 1][1];
    const towerArt = (n, c) => `<rect x="-55" y="${-n * CH - 20}" width="110" height="${n * CH + 40}" fill="#fff" fill-opacity="0"/>${Array.from({ length: n }, (_, j) => `<g transform="translate(0 ${-j * CH - CH / 2})">${cube(c)}</g>`).join('')}<path d="M-50 2 H50" stroke="${INK}" stroke-width="5"/>`;
    const towers = hs.map((h, i) => g.sprite(towerArt(h, col), { x: TX[i], y: BASE, pop: true }));
    const labels = hs.map((h, i) => g.sprite(txt(h, 44), { x: TX[i], y: BASE + 40, layer: 'back' }));
    let n = 0;
    const mine = g.sprite(towerArt(0, '#ffd65a') + `<rect x="-50" y="-60" width="100" height="60" rx="10" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="6 6"/>`, { x: TX[3], y: BASE, r: 90 });
    const box = g.sprite(`<g ${O}><rect x="-70" y="-40" width="140" height="80" rx="14" fill="#e3b072"/></g>${[-36, 0, 36].map((x) => `<g transform="translate(${x} -46) scale(.7)">${cube('#ffd65a')}</g>`).join('')}`, { x: 560, y: 820, r: 75, layer: 'front' });
    const check = g.prop('star', {}, { x: 820, y: 820, s: 1.3, r: 70, anim: 'pulse', layer: 'front' });
    const redraw = () => mine.draw(towerArt(n, '#ffd65a') + (n ? '' : `<rect x="-50" y="-60" width="100" height="60" rx="10" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="6 6"/>`));
    await g.say('rainbow', `${hs.map((h) => nw(h)).join(', ')}... What comes next?`);
    const tr = g.attempt(lv.skill);
    for (;;) {
      const t = await g.tap([box, mine, check], { hint: false });
      if (t === box) { if (n < 10) { n++; redraw(); g.sfx('click'); g.word(nw(n), 'rainbow').catch(() => {}); } continue; }
      if (t === mine) { if (n > 0) { n--; redraw(); g.sfx('pop'); g.word(nw(n), 'rainbow').catch(() => {}); } continue; }
      if (n === want) break;
      tr.miss(); g.nope(check);
      if (tr.misses === 1) await g.say('rainbow', n < want ? 'Not tall enough yet. How many more does each tower get?' : 'Too tall! How many more does each tower get?', { expr: 'thinking' });
      else {
        tr.assist();
        for (let i = 0; i < 3; i++) { towers[i].glow(true); await g.word(nw(hs[i]), 'rainbow'); towers[i].glow(false); }
        await g.say('rainbow', `Each tower gets ${nw(d)} more. ${nw(hs[2])} and ${nw(d)} more is ${nw(want)}. Make your tower ${nw(want)} cubes tall.`);
      }
    }
    tr.done(`${hs.join(',')},${want}`);
    g.sfx('tada'); g.fx('stars', TX[3], BASE - n * CH, 14);
    labels.push(g.sprite(txt(want, 44), { x: TX[3], y: BASE + 40, layer: 'back', pop: true }));
    uni.pose('cheer');
    for (const tw of [...towers, mine]) { tw.to({ y: BASE - 20 }, 0.12).then(() => tw.to({ y: BASE }, 0.12)).catch(() => {}); g.sfx('ding'); await g.wait(0.3); }
    await g.say('rainbow', `${[...hs, want].map((h) => nw(h)).join(', ')}! Each tower grows by ${nw(d)}.`, { expr: 'excited' });
    uni.pose('idle');
    [...towers, ...labels, mine, box, check].forEach((s) => s.remove());
    g.roundDone();
  }
}

function bead(c) {
  return `<g ${O}><circle r="30" fill="${c}"/><circle cx="-10" cy="-10" r="8" fill="#fff" opacity=".7" stroke="none"/><circle r="5" fill="${INK}" stroke="none" opacity=".5"/></g>`;
}
function pot(c) {
  return `<circle r="56" fill="#fff" fill-opacity="0"/><g ${O}><path d="M-38 -14 L-32 42 Q0 54 32 42 L38 -14Z" fill="#fff"/><ellipse cy="-14" rx="40" ry="14" fill="${c}"/><path d="M-30 6 Q0 16 30 6 L28 26 Q0 36 -28 26Z" fill="${c}"/></g>`;
}
function bowl() {
  return `<g ${O}><path d="M-80 -20 Q-76 50 0 54 Q76 50 80 -20Z" fill="#c9a7f5"/><ellipse cy="-20" rx="80" ry="18" fill="#e9dcfb"/></g>`;
}
