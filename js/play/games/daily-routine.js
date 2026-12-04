// My Day in Order (story link: First School Day).
// A dotted day path winds across the sky from the sun to the moon. Picture cards of a routine
// wait below. The child drags (or taps, then taps a stop) each card onto the path in order.
// Tapping a card says what it shows. When the path is done, Bunny hops along it stop by stop,
// doing each thing, while the sky changes with the time of day.
import { INK } from '../../art/characters.js';
import { PROPS } from '../../art/props.js';
import { card, picArt } from '../art/words.js';

const R = (pic, line, hour) => ({ pic, line, hour });
const tint = (color, op) => `<rect x="-600" y="-300" width="2400" height="1500" fill="${color}" opacity="${op}" stroke="none"/>`;
const TINTS = {
  morning: [['#ffb27a', 0.28], ['#ffd65a', 0.16], ['#fff', 0], ['#fff', 0], ['#fff', 0]],
  bath: [['#8cc8ff', 0.12], ['#8cc8ff', 0.12], ['#8cc8ff', 0.12], ['#8cc8ff', 0.12], ['#8cc8ff', 0.12]],
  night: [['#ff9f6b', 0.22], ['#c9739a', 0.25], ['#6b5ba8', 0.32], ['#33305f', 0.42], ['#1b1540', 0.55]],
  day: [['#ffb27a', 0.25], ['#fff', 0], ['#ff9f6b', 0.25], ['#1b1540', 0.55]],
};
const hourWord = (h) => ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'][h % 12];

export default {
  levels: [
    { name: 'Good morning!', sky: 'morning', skill: 'life.routines', steps: [R('wakeup', 'Wake up and stretch!'), R('brushTeeth', 'Brush my teeth.'), R('getDressed', 'Get dressed.'), R('breakfast', 'Eat breakfast.')] },
    { name: 'Wash up: water, soap, scrub, rinse, dry', sky: 'bath', skill: 'life.hygiene', steps: [R('water', 'Turn on the water.'), R('soapUp', 'Put on soap.'), R('scrub', 'Scrub, scrub, scrub!'), R('rinse', 'Rinse the bubbles off.'), R('dry', 'Dry with a towel.')] },
    { name: 'Bedtime', sky: 'night', skill: 'life.routines', steps: [R('bathTime', 'Take a warm bath.'), R('pajamas', 'Put on pajamas.'), R('brushTeeth', 'Brush my teeth.'), R('storyBook', 'Read a bedtime story.'), R('sleep', 'Go to sleep. Good night!')] },
    { name: 'My whole day (clock times)', sky: 'day', skill: 'math.1.time', clocks: true, steps: [R('wakeup', 'Wake up at seven o\'clock.', 7), R('lunch', 'Eat lunch at twelve o\'clock.', 12), R('dinner', 'Eat dinner at six o\'clock.', 6), R('sleep', 'Go to sleep at eight o\'clock.', 8)] },
  ],
  levelArt: (lv) => `<g transform="translate(-20 -10) scale(.45)">${card(picArt(lv.steps[0].pic), undefined, 150, 112)}</g><g transform="translate(24 20) scale(.45)">${card(picArt(lv.steps.at(-1).pic), undefined, 150, 112)}</g>`,

  async play(g, lv) {
    const steps = lv.steps, n = steps.length;
    const sky = g.sprite(tint(...TINTS[lv.sky][0]), { x: 0, y: 0, layer: 'back' });
    // day path: sun at the start, moon at the end
    const xs = n === 4 ? [350, 517, 683, 850] : [340, 470, 600, 730, 860];
    const ys = n === 4 ? [270, 330, 270, 330] : [240, 400, 240, 400, 240];
    const pts = xs.map((x, i) => [x, ys[i]]);
    const pathD = `M260 ${pts[0][1]} ` + pts.map(([x, y]) => `L${x} ${y}`).join(' ') + ` L940 ${pts.at(-1)[1]}`;
    g.sprite(`<path d="${pathD}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/><path d="${pathD}" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="4 22" stroke-linecap="round" opacity=".5"/>`, { x: 0, y: 0, layer: 'back' });
    const sun = g.sprite(PROPS.sun({}), { x: 300, y: 110, s: 0.6, layer: 'back' });
    const moon = g.sprite(PROPS.moon({}), { x: 900, y: 110, s: 0.55, layer: 'back' });
    sun.anim('spin');
    const bunny = g.addActor('bunny', { x: 300, y: 900, s: 0.36 });
    const W = 150, H = 112;
    const face = (st) => card(`${picArt(st.pic)}${lv.clocks ? `<g transform="translate(62 -46) scale(.42)">${PROPS.clock({ hour: st.hour, minute: 0 })}</g>` : ''}`, undefined, W, H);
    g.rounds(n);
    await g.instruct('bunny', lv.clocks ? 'Here is my whole day! Look at the clocks and put the pictures on the path, from morning to night.' : 'Help me put my day in order! Put each picture on the path. What do I do first?',
      { ar: lv.clocks ? 'انظري إلى الساعات ورتبي الصور من الصباح إلى الليل' : 'ساعديني في ترتيب يومي! ماذا أفعل أولًا؟' });
    const slots = steps.map((st, i) => Object.assign(g.sprite(`<g stroke="${INK}" stroke-width="4"><rect x="${-W / 2 - 8}" y="${-H / 2 - 8}" width="${W + 16}" height="${H + 16}" rx="20" fill="#fff" fill-opacity=".75" stroke-dasharray="12 9"/><text y="16" text-anchor="middle" font-size="48" font-weight="800" fill="${INK}" stroke="none" opacity=".35" font-family="Baloo 2, Nunito, system-ui">${i + 1}</text></g>`, { x: xs[i], y: ys[i], r: 80, pop: true, layer: 'back' }), { i }));
    let order = g.shuffle(steps.map((_, i) => i));
    if (order.every((v, i) => v === i)) order = order.reverse();
    const trayPos = n === 4 ? [[350, 640], [517, 640], [683, 640], [850, 640]] : [[380, 610], [600, 610], [820, 610], [490, 770], [710, 770]];
    const cards = order.map((i, j) => {
      const c = g.sprite(face(steps[i]), { x: trayPos[j][0], y: 1050, r: 80 });
      Object.assign(c, { i, st: steps[i] });
      c.g.addEventListener('pointerdown', () => { if (!c.locked && !g.clock.cancelled) g.say('bunny', c.st.line).catch(() => {}); });
      return c;
    });
    g.sfx('slide');
    await Promise.all(cards.map((c, j) => c.to({ y: trayPos[j][1] }, 0.6 + j * 0.08)));
    cards.forEach((c) => { c.hx = c.x; c.hy = c.y; });
    let open = slots.slice();
    g.dev = { next: () => { const s = open[0]; const c = s && cards.find((x) => !x.locked && x.i === s.i); return c ? { drag: [c, s] } : null; } };
    const trackers = new Map();
    while (open.length) {
      const { item, target } = await g.dragTo(cards.filter((c) => !c.locked), open);
      const tr = trackers.get(target) || trackers.set(target, g.attempt(lv.skill)).get(target);
      if (item.i === target.i) {
        item.locked = true; open = open.filter((s) => s !== target);
        g.sfx('snap'); await item.to({ x: target.x, y: target.y }, 0.3);
        g.fx('sparkle', target.x, target.y, 8); tr.done(item.st.line); g.roundDone();
        await g.say('bunny', item.st.line, { expr: 'happy' });
      } else {
        tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {});
        const want = steps[target.i];
        if (tr.misses === 1) {
          const tip = lv.clocks ? `Look at the clock. This stop is ${target.i === 0 ? 'early in the morning' : target.i === n - 1 ? 'at night' : 'later in the day'}.`
            : item.i > target.i ? `Hmm, I do that later. What comes ${target.i === 0 ? 'first' : 'before it'}?` : 'I already did that one! What comes next?';
          await g.say('bunny', tip, { expr: 'thinking' });
        } else { tr.assist(); const right = cards.find((c) => !c.locked && c.i === target.i); right?.glow(true); target.glow(true); await g.say('bunny', `${want.line} It is the glowing picture!`); setTimeout(() => { right?.glow(false); target.glow(false); }, 2500); }
      }
    }
    g.dev = null;
    slots.forEach((s) => s.remove('none'));
    // Bunny walks the day: hop to each stop and do it, while the sky changes
    await g.say('bunny', lv.clocks ? 'Now let us go through my day!' : 'Now watch me do it!', { expr: 'excited' });
    const placed = steps.map((_, i) => cards.find((c) => c.i === i));
    for (let i = 0; i < n; i++) {
      const c = placed[i], [col, op] = TINTS[lv.sky][i] || TINTS[lv.sky].at(-1);
      sky.draw(tint(col, op));
      if (lv.sky === 'day' || lv.sky === 'night') { const f = i / (n - 1); sun.to({ x: 300 + f * 520, y: 110 - Math.sin(f * Math.PI) * 30 + (f > 0.6 ? (f - 0.6) * 300 : 0), s: i === n - 1 ? 0.01 : 0.6 }, 0.6).catch(() => {}); }
      if (lv.sky === 'morning') sun.set({ y: 170 - i * 25 });
      await bunny.to(c.x, c.y + H / 2 + 160, 0.7, 'jump');
      c.glow(true); c.anim('wiggle');
      if (lv.clocks) g.sfx('clock');
      await g.say('bunny', lv.clocks ? `${hourWord(c.st.hour)} o'clock. ${c.st.line.replace(/ at \w+ o'clock\./, '.')}` : c.st.line);
      c.glow(false); c.anim('');
    }
    if (lv.sky === 'night' || lv.sky === 'day') { moon.glow(true); bunny.pose('sleep'); g.sfx('yawn'); await g.say('bunny', 'Yawn... What a lovely day.'); }
    bunny.pose('cheer'); g.fx('confetti', 600, 300, 20);
    await g.celebrate('bunny', 'You know my whole routine, {name}! Thank you for helping!');
  },
};
