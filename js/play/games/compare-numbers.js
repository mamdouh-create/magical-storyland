// More or Fewer Clouds (story link: The Castle of Numbers).
// Puffy's two clouds hold raindrops. The child taps the cloud with MORE (it rains) or FEWER
// (it sparkles); a seesaw below tips toward the bigger group. In "Make them the same" the child
// adds drops to one cloud and taps the sun to check. Later: numerals, then two-digit numbers
// shown with ten-sticks.
import { INK } from '../../art/characters.js';
import { bigCloud, stick, nw, txt, ask } from '../art/math.js';

const L = 440, R = 760, CY = 250;

export default {
  levels: [
    { name: 'Which has more?', type: 'more', rounds: 4, range: [1, 7] },
    { name: 'Which has fewer?', type: 'fewer', rounds: 4, range: [1, 8] },
    { name: 'Make them the same', type: 'same', rounds: 3, range: [2, 7] },
    { name: 'Bigger number', type: 'numeral', rounds: 4, range: [1, 10] },
    { name: 'Two-digit numbers', type: 'twodigit', rounds: 4, range: [10, 99], grade: '1' },
  ],
  levelArt: (lv) => `<g transform="translate(-34 -8) scale(.3)">${bigCloud()}</g><g transform="translate(34 -8) scale(.3)">${bigCloud()}</g>${txt({ more: '>', fewer: '<', same: '=', numeral: '7', twodigit: '42' }[lv.type], 44, 54)}`,

  async play(g, lv) {
    g.setEnv('sky');
    const puffy = g.addActor('puffy', { x: 330, y: 770, s: 0.42 });
    const see = g.sprite(seesaw(), { x: 600, y: 650, layer: 'back' });
    const beam = see.art.querySelector('.beam');
    const tilt = (deg) => { let from = +(beam.dataset.r || 0); return g.tween(0.6, (t) => { const v = from + (deg - from) * t; beam.setAttribute('transform', `rotate(${v})`); beam.dataset.r = v; }); };
    g.rounds(lv.rounds);
    const intro = { more: 'Tap the cloud with MORE raindrops, and it will rain!', fewer: 'Tap the cloud with FEWER raindrops. Fewer means not as many.',
      same: 'Let us make both clouds the same! Add raindrops, then tap the sun to check.', numeral: 'Tap the cloud with the bigger number!', twodigit: 'Tap the cloud with the bigger number. Look at the tens first!' }[lv.type];
    await g.instruct('puffy', intro, { ar: { more: 'اضغطي على الغيمة التي فيها قطرات أكثر', fewer: 'اضغطي على الغيمة التي فيها قطرات أقل', same: 'اجعلي الغيمتين متساويتين', numeral: 'اضغطي على الرقم الأكبر', twodigit: 'اضغطي على الرقم الأكبر' }[lv.type] });
    for (let r = 0; r < lv.rounds; r++) {
      let a, b;
      const rr = () => Math.floor(g.rand(lv.range[0], lv.range[1] + 1));
      do { a = rr(); b = rr(); } while (a === b || (lv.type === 'more' || lv.type === 'fewer') && Math.abs(a - b) < (r < 2 ? 2 : 1) || (lv.type === 'twodigit' && r < 2 && Math.floor(a / 10) === Math.floor(b / 10)));
      if (lv.type === 'same' && a < b) [a, b] = [b, a]; // right cloud has fewer
      const show = (n) => (lv.type === 'numeral' ? txt(n, 110) : lv.type === 'twodigit' ? twoDigit(n) : drops(n));
      const cl = [g.sprite(bigCloud() + show(a), { x: L, y: CY, s: 0.85, r: 140, pop: true }), g.sprite(bigCloud() + show(b), { x: R, y: CY, s: 0.85, r: 140, pop: true })];
      cl[0].n = a; cl[1].n = b;
      await tilt(0);
      if (lv.type === 'same') {
        await sameRound(g, cl, a, b, tilt, puffy);
      } else {
        const wantMore = lv.type !== 'fewer';
        const ok = (c) => (wantMore ? c.n === Math.max(a, b) : c.n === Math.min(a, b));
        if (r > 0) await g.instruct('puffy', lv.type === 'fewer' ? 'Which cloud has fewer?' : lv.type === 'more' ? 'Which cloud has more?' : 'Which number is bigger?', { ar: wantMore ? 'أيّهما أكثر؟' : 'أيّهما أقل؟' });
        const skill = lv.type === 'twodigit' ? 'math.1.compare' : lv.type === 'numeral' ? 'math.cc.numerals' : 'math.cc.compare';
        const pickd = await ask(g, cl, ok, { skill, who: 'puffy',
          hint: lv.type === 'twodigit' ? 'Look at the tens. More tens means a bigger number!' : lv.type === 'numeral' ? 'Count up: which number comes later when we count?' : 'Try matching them up, one with one. Which cloud has some left over?',
          guide: 'This one! Look, it glows.' });
        // seesaw tips toward more
        await tilt(a > b ? -14 : 14);
        if (wantMore) { rain(g, pickd); g.sfx('rain'); } else { g.sfx('sparkle'); g.fx('stars', pickd.x, pickd.y, 16); }
        puffy.pose('cheer');
        await g.say('puffy', lv.type === 'twodigit' || lv.type === 'numeral' ? `${a} ${a > b ? 'is bigger than' : 'is smaller than'} ${b}!`
          : wantMore ? `${nw(pickd.n)} is more than ${nw(pickd === cl[0] ? b : a)}!` : `${nw(pickd.n)} is fewer than ${nw(pickd === cl[0] ? b : a)}!`, { expr: 'excited' });
        puffy.pose('idle');
      }
      cl.forEach((c) => c.remove());
      g.roundDone();
    }
    await tilt(0);
    await g.celebrate('puffy', 'Pitter patter! You are a super comparer, {name}!');
  },
};

async function sameRound(g, cl, a, b, tilt, puffy) {
  const right = cl[1]; let n = b;
  const pile = g.prop('raindrop', {}, { x: 860, y: 830, s: 1.3, r: 80, anim: 'bob' });
  const sun = g.prop('sun', {}, { x: 860, y: 480, s: 0.9, r: 90 });
  const redraw = () => right.draw(bigCloud() + drops(n));
  await tilt(-14);
  const tr = g.attempt('math.cc.compare');
  await g.say('puffy', `This cloud has ${nw(a)}. That cloud has ${nw(b)}. Tap the raindrop to add one. Tap the cloud to take one away.`);
  for (;;) {
    const t = await g.tap([pile, sun, right], { hint: false });
    if (t === pile) { if (n < 10) { n++; redraw(); g.sfx('bubble'); } await tilt(n === a ? -14 : a > n ? -14 : 14).then(() => {}); continue; }
    if (t === right) { if (n > 0) { n--; redraw(); g.sfx('pop'); } await tilt(a > n ? -14 : 14); continue; }
    // check
    if (n === a) break;
    tr.miss(); g.nope(sun);
    if (tr.misses === 1) await g.say('puffy', n < a ? 'Not yet. This cloud still has fewer. Count them both!' : 'Oops, now that cloud has more. Take some away!', { expr: 'thinking' });
    else { tr.assist(); await g.say('puffy', `We need ${nw(a)} raindrops in each cloud. That cloud has ${nw(n)}. ${n < a ? `Add ${nw(a - n)} more.` : `Take away ${nw(n - a)}.`}`); }
  }
  tr.done(`made ${a} equal`);
  await tilt(0); g.sfx('ding');
  puffy.pose('cheer'); await g.say('puffy', `${nw(a)} and ${nw(a)}. They are the same! The seesaw is balanced!`, { expr: 'excited' }); puffy.pose('idle');
  pile.remove(); sun.remove();
}

function drops(n) {
  let s = ''; const cols = Math.min(5, n);
  for (let i = 0; i < n; i++) s += `<g transform="translate(${-((Math.min(5, n - Math.floor(i / 5) * 5) - 1) * 46) / 2 + (i % 5) * 46} ${-24 + Math.floor(i / 5) * 54}) scale(.55)"><path d="M0 -40 Q-30 6 -26 18 Q-20 40 0 40 Q20 40 26 18 Q30 6 0 -40Z" fill="#5ab0ff" stroke="${INK}" stroke-width="5"/></g>`;
  return s + (cols ? '' : '');
}
function twoDigit(n) {
  const t = Math.floor(n / 10), o = n % 10;
  return `${txt(n, 84, -6)}<g transform="translate(0 34)">${Array.from({ length: t }, (_, i) => `<g transform="translate(${-70 + (i % 5) * 14} ${Math.floor(i / 5) * 0}) rotate(90) scale(.22)">${stick()}</g>`).join('')}${Array.from({ length: o }, (_, i) => `<rect x="${(i % 5) * 14}" y="${-18 + Math.floor(i / 5) * 14}" width="11" height="11" rx="2" fill="#5ab0ff" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;
}
function seesaw() {
  return `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-40 70 L0 0 L40 70Z" fill="#c9a7f5"/>
    <g class="beam"><rect x="-280" y="-14" width="560" height="26" rx="12" fill="#ffd65a"/><circle cx="-250" cy="-40" r="26" fill="#8cc8ff"/><circle cx="250" cy="-40" r="26" fill="#8cc8ff"/></g></g>`;
}
function rain(g, c) {
  for (let i = 0; i < 10; i++) {
    const d = g.sprite(`<path d="M0 -20 Q-14 4 -12 10 Q-8 20 0 20 Q8 20 12 10 Q14 4 0 -20Z" fill="#5ab0ff" stroke="${INK}" stroke-width="3"/>`, { x: c.x + g.rand(-90, 90), y: c.y + 40, layer: 'fx' });
    d.to({ y: c.y + 340 + g.rand(0, 60) }, 0.6 + Math.random() * 0.4).then(() => d.remove('none')).catch(() => {});
  }
}
