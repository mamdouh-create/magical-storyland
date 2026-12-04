// Cupcake Take-Away (story link: The Mystery of the Missing Apples, via the Apple orchard level).
// Hungry friends visit Lulu's bakery and ask for some cupcakes. The child drags cupcakes to
// each friend (or taps a cupcake, then the friend): chomp, crumbs, happy dance. Then the child
// works out how many are left by counting the rest (tap each one) and tapping the number stone.
import { INK } from '../../art/characters.js';
import { stoneRow, nw, badge, clearBadges } from '../art/math.js';

const FRIENDS = ['bunny', 'sparky', 'ollie', 'bella', 'twinkle'];

export default {
  levels: [
    { name: 'Take away within 5', start: [3, 5], take: [1, 3], rounds: 3, skill: 'math.oa.sub-5', count: true },
    { name: 'Take away within 10', start: [6, 10], take: [2, 5], rounds: 3, skill: 'math.oa.sub-5', count: true },
    { name: 'Apple orchard', story: 'missing-apples', orchard: true, start: [4, 6], take: [1, 3], rounds: 3, skill: 'math.oa.sub-5', count: true },
    { name: 'Story problems to 20', start: [11, 18], take: [3, 9], rounds: 3, skill: 'math.1.sub-20', grade: '1', words: true },
  ],
  levelArt: (lv) => lv.orchard ? `<g transform="scale(.42)"><path d="M-14 110 L-10 10 L10 10 L14 110Z" fill="#b07a52" stroke="${INK}" stroke-width="5"/><circle cy="-40" r="90" fill="#7fe0a0" stroke="${INK}" stroke-width="5"/><circle cx="-30" cy="-50" r="16" fill="#ff5a6e" stroke="${INK}" stroke-width="4"/><circle cx="30" cy="-20" r="16" fill="#ff5a6e" stroke="${INK}" stroke-width="4"/></g>`
    : `<g transform="translate(-26 4) scale(.8)">${cupcakeArt()}</g><g transform="translate(26 4) scale(.8)">${cupcakeArt()}</g><text x="0" y="-36" text-anchor="middle" font-size="40" font-weight="800" fill="${INK}" font-family="Baloo 2">${lv.words ? '20' : lv.start[1]}</text>`,

  async play(g, lv) {
    if (lv.orchard) g.setEnv('meadow');
    const host = lv.orchard ? 'ollie' : 'lulu';
    const lulu = g.addActor(host, { x: 330, y: 890, s: 0.4 });
    let tree = null, tray = null;
    if (lv.orchard) tree = g.prop('appletree', {}, { x: 560, y: 450, s: 2.1, layer: 'back' });
    else tray = g.sprite(`<g stroke="${INK}" stroke-width="5"><ellipse rx="210" ry="40" fill="#fff"/><ellipse rx="180" ry="28" fill="#ffe3ee" stroke-width="3"/></g>`, { x: 560, y: lv.words ? 560 : 500, layer: 'back' });
    g.rounds(lv.rounds);
    await g.instruct(host, lv.orchard ? 'The apples are ripe! Hungry friends are coming. Give them apples, then we will see how many are left.'
      : 'Hungry friends are coming to the bakery! Drag the cupcakes they ask for, or tap a cupcake and then the friend.', { ar: 'أعطي الأصدقاء ما يطلبون ثم عُدّي ما تبقّى' });
    const friends = g.shuffle(FRIENDS);
    for (let r = 0; r < lv.rounds; r++) {
      const start = Math.floor(g.rand(lv.start[0], lv.start[1] + 1));
      const take = Math.min(start - 1, Math.floor(g.rand(lv.take[0], lv.take[1] + 1)));
      const left = start - take;
      // lay out the treats
      const treats = [];
      for (let i = 0; i < start; i++) {
        let x, y;
        if (lv.orchard) { const spots = [[470, 300], [560, 250], [650, 300], [500, 380], [610, 390], [430, 230], [690, 230]]; [x, y] = spots[i]; }
        else { const row = Math.floor(i / 5), col = i % 5; x = 560 - 160 + col * 80; y = (lv.words ? 540 : 480) - row * 80; }
        const t = g.prop(lv.orchard ? 'apple' : 'cupcake', {}, { x, y, s: lv.orchard ? 0.8 : 0.85, r: 55, pop: true, layer: 'mid' });
        treats.push(t); await g.wait(0.05);
      }
      const who = friends[r % friends.length];
      const fr = g.addActor(who, { x: 1150, y: 880, s: 0.4 });
      await fr.to(820, 880, 1.2);
      const mouth = g.sprite(`<circle r="90" fill="#fff" fill-opacity="0"/>`, { x: 820, y: 760, r: 140, layer: 'ui' });
      mouth.g.style.cursor = 'pointer';
      const tname = lv.orchard ? 'apples' : 'cupcakes';
      if (lv.words) {
        await g.instruct(host, `There are ${nw(start)} cupcakes. ${cap(nameOf(who))} wants ${nw(take)} of them. Give ${nameOf(who)} ${nw(take)} cupcakes.`, { ar: `أعطي الصديق ${take} من الكب كيك` });
      } else {
        await g.say(who, `Hello! May I have ${nw(take)} ${take === 1 ? tname.slice(0, -1) : tname}, please?`, { expr: 'excited' });
        g.current = { who, text: `Give ${nameOf(who)} ${nw(take)} ${tname}.`, ar: `أعطي ${take}` };
      }
      let given = 0, avail = treats.slice();
      while (given < take) {
        const { item, target } = await g.dragTo(avail, [mouth]);
        if (target !== mouth) continue;
        avail = avail.filter((x) => x !== item); item.locked = true; given++;
        await item.to({ x: 820, y: 720, s: 0.5 }, 0.25);
        item.remove('none'); g.sfx('chomp'); g.fx('sparkle', 820, 720, 8);
        crumbs(g, 820, 740);
        fr.pose('jump'); setTimeout(() => !g.clock.cancelled && fr.pose('idle'), 700);
        await g.word(nw(given), who);
      }
      await g.say(who, g.pick(['Yum yum! Thank you!', 'Delicious! Thank you so much!', 'So tasty! Thank you!']), { expr: 'excited', pose: 'dance' });
      mouth.remove('none');
      fr.to(1200, 880, 1.2).then(() => fr.remove()).catch(() => {});
      // how many are left?
      await g.instruct(host, lv.words ? `${nw(start)} take away ${nw(take)}. How many cupcakes are left? You can tap them to count, then tap the number.`
        : `How many ${tname} are left? Tap each one to count, then tap the number.`, { ar: 'كم تبقّى؟ عُدّي ثم اضغطي على الرقم' });
      const remaining = treats.filter((t) => !t.dead && avail.includes(t));
      const lo = lv.words ? Math.max(0, left - 4) : 0, hi = lv.words ? lo + 9 : Math.max(5, start);
      const stones = stoneRow(g, lo, hi, 860, hi - lo > 6 ? 0.55 : 0.62);
      const tr = g.attempt(lv.skill);
      let counted = 0; const done = new Set();
      for (;;) {
        const t = await g.tap([...stones, ...remaining.filter((x) => !done.has(x))], { hint: lv.count && done.size < remaining.length });
        if (remaining.includes(t)) { done.add(t); counted++; badge(t, counted); g.sfx('tap'); g.word(nw(counted), host).catch(() => {}); continue; }
        if (t.n === left) { g.yes(t); break; }
        tr.miss(); g.nope(t);
        if (tr.misses === 1) await g.say(host, `Hmm. Count the ${tname} that are still here.`, { expr: 'thinking' });
        else {
          tr.assist(); remaining.forEach(clearBadges);
          for (let i = 0; i < remaining.length; i++) { remaining[i].glow(true); await g.word(nw(i + 1), host); remaining[i].glow(false); }
          stones.find((s) => s.n === left).glow(true);
          await g.say(host, `${nw(left)} left. Tap the glowing number!`);
        }
      }
      tr.done(`${start} - ${take} = ${left}`);
      lulu.pose('cheer');
      await g.say(host, `${nw(start)} take away ${nw(take)} leaves ${nw(left)}!`, { expr: 'excited' });
      lulu.pose('idle');
      stones.forEach((s) => s.remove()); remaining.forEach((t) => t.remove());
      g.roundDone();
    }
    await g.celebrate(host, lv.orchard ? 'Everyone had a crunchy apple! You solved the mystery, {name}!' : 'Everyone had a yummy treat! Thank you, {name}!');
  },
};

const NAMES = { bunny: 'Bunny Boo', sparky: 'Sparky', ollie: 'Ollie', bella: 'Bella', twinkle: 'Twinkle' };
const nameOf = (id) => NAMES[id] || id;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
function crumbs(g, x, y) {
  for (let i = 0; i < 6; i++) {
    const c = g.sprite(`<circle r="${g.rand(4, 8).toFixed(1)}" fill="#e3b072" stroke="${INK}" stroke-width="2"/>`, { x: x + g.rand(-30, 30), y, layer: 'fx' });
    c.to({ x: c.x + g.rand(-60, 60), y: y + g.rand(60, 120) }, 0.6).then(() => c.remove('none')).catch(() => {});
  }
}
function cupcakeArt() {
  return `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M-30 0 L-22 40 L22 40 L30 0Z" fill="#ffd9a8"/><path d="M-34 2 Q-40 -30 -10 -34 Q0 -50 12 -34 Q40 -30 34 2Z" fill="#ff9fc4"/><circle cy="-40" r="8" fill="#ff5a6e"/></g>`;
}
