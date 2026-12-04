// Sound Boxes (story link: The Big Garden Concert).
// Shake closed boxes and listen: find the pairs that sound the same (they open to show what
// was rattling inside). Then sort sounds into loud and soft, high and low, and pluck strings
// and bang a drum to SEE the vibrations that make sound.
// Every sound is also drawn: shaking boxes wobble and send out vibration lines (big lines for
// loud, tight fast lines for high), so the game still works with the volume down.
import { INK } from '../../art/characters.js';
import { audio } from '../../audio.js';
import { css } from '../kit.js';

css('sound-boxes', `
.sb-box { transform-box: fill-box; transform-origin: 50% 100%; }
.sb-shake .sb-box { animation: sbShake .12s linear 8 alternate; }
@keyframes sbShake { from { transform: rotate(-7deg) translateX(-4px); } to { transform: rotate(7deg) translateX(4px); } }
.sb-vib { opacity: 0; }
.sb-shake .sb-vib { animation: sbVib .5s ease-out 2; }
@keyframes sbVib { 0% { opacity: 0; transform: scale(.8); } 30% { opacity: 1; } 100% { opacity: 0; transform: scale(1.25); } }
.sb-vib { transform-box: fill-box; transform-origin: center; }
.sb-lid { transform-box: fill-box; transform-origin: 0% 100%; transition: transform .45s cubic-bezier(.3,1.4,.5,1); }
.sb-open .sb-lid { transform: translate(-40px, -34px) rotate(-28deg); }
.sb-inside { transform-box: fill-box; transform-origin: 50% 100%; transform: scale(.1); transition: transform .45s .15s cubic-bezier(.2,1.6,.4,1); }
.sb-open .sb-inside { transform: translateY(-46px) scale(1); }
.sb-sel .sb-box { filter: drop-shadow(0 0 10px #fff6a8); }
.sb-str { transition: none; }
.sb-pluck .sb-str { animation: sbStr var(--sp, .06s) linear 14 alternate; }
@keyframes sbStr { from { transform: scaleY(1); } to { transform: scaleY(-1); } }
.sb-str { transform-box: fill-box; transform-origin: center; }
.sb-grain { transform-box: fill-box; }
.sb-bang .sb-grain { animation: sbHop .3s ease-out 3 alternate; }
@keyframes sbHop { to { transform: translateY(-46px); } }
`);

const HIT = '<circle r="80" fill="#fff" fill-opacity="0.001"/>';
const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
// what can be hidden in a box: its sound and its picture
const THINGS = {
  rice: { sfx: 'shaker', name: 'rice', says: 'shh shh', art: `<g ${S}><path d="M-34 30 L-24 -20 L24 -20 L34 30Z" fill="#fff"/>${[[-14, 6], [0, 14], [12, 2], [-4, -6], [16, 20], [-18, 22]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.5" fill="#fff3c4" stroke-width="2"/>`).join('')}</g>` },
  bell: { sfx: 'bell', name: 'a bell', says: 'ding ding', art: `<g ${S}><path d="M-30 24 Q-30 -30 0 -32 Q30 -30 30 24Z" fill="#ffd65a"/><path d="M-38 24 H38" stroke-width="7"/><circle cy="32" r="9" fill="#ffb03d"/><path d="M0 -32 V-44"/></g>` },
  coins: { sfx: 'coin', name: 'coins', says: 'clink clink', art: `<g ${S}>${[[-16, 16], [14, 20], [0, -4]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="12" fill="#ffd65a"/>`).join('')}</g>` },
  duck: { sfx: 'squeak', name: 'a squeaky duck', says: 'squeak squeak', art: `<g ${S}><ellipse cy="14" rx="34" ry="20" fill="#ffd65a"/><circle cx="16" cy="-14" r="18" fill="#ffd65a"/><path d="M32 -14 L48 -10 L32 -6Z" fill="#ff8a3d"/><circle cx="20" cy="-18" r="3" fill="${INK}"/></g>` },
  spring: { sfx: 'boing', name: 'a spring', says: 'boing', art: `<g ${S}><path d="M-24 30 Q0 22 24 30 M-24 18 Q0 10 24 18 M-24 6 Q0 -2 24 6 M-24 -6 Q0 -14 24 -6 M-24 -18 Q0 -26 24 -18" fill="none" stroke="#8a93a8" stroke-width="7"/></g>` },
  blocks: { sfx: 'click', name: 'wooden blocks', says: 'clack clack', art: `<g ${S}><rect x="-36" y="0" width="34" height="34" rx="4" fill="#ff8fb8"/><rect x="4" y="0" width="34" height="34" rx="4" fill="#8cc8ff"/><rect x="-16" y="-32" width="34" height="34" rx="4" fill="#8fe3b0"/></g>` },
};
const boxArt = (inner = '', color = '#e3b072') => `<g class="sb-box">
  <g class="sb-inside">${inner}</g>
  <g class="sb-vib" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M-92 -40 Q-104 -4 -92 32 M-110 -56 Q-128 -4 -110 48 M92 -40 Q104 -4 92 32 M110 -56 Q128 -4 110 48"/></g>
  <g ${S}><rect x="-70" y="-46" width="140" height="96" rx="10" fill="${color}"/><path d="M-70 -14 H70" opacity=".35"/></g>
  <g class="sb-lid" ${S}><rect x="-76" y="-66" width="152" height="26" rx="8" fill="#f0c590"/></g>
  </g>`;
const vibArt = (amp, tight) => { // loud = big arcs, high = many tight arcs
  const n = tight ? 4 : 2; let d = '';
  for (let i = 0; i < n; i++) { const r = 80 + i * (tight ? 14 : 30); d += `M${r} ${-amp} Q${r + (tight ? 8 : 18)} 0 ${r} ${amp} M${-r} ${-amp} Q${-r - (tight ? 8 : 18)} 0 ${-r} ${amp} `; }
  return `<g class="sb-vib" fill="none" stroke="#fff" stroke-width="${amp > 40 ? 9 : 5}" stroke-linecap="round"><path d="${d}"/></g>`;
};
const soundBox = (amp, tight, color) => `<g class="sb-box">${vibArt(amp, tight)}<g ${S}><rect x="-62" y="-50" width="124" height="100" rx="18" fill="${color}"/><circle r="26" fill="#fff" opacity=".8"/><path d="M-8 -12 L6 -20 V20 L-8 12 H-18 V-12Z" fill="${INK}" stroke-width="3"/></g></g>`;
const binArt = (label, color) => `<g ${S}><path d="M-110 -40 L110 -40 L92 70 Q0 86 -92 70Z" fill="${color}"/></g><g transform="translate(0 16) scale(.7)">${label}</g>`;

export default {
  levels: [
    { name: 'Same sound pairs', type: 'pairs', things: ['rice', 'bell', 'coins'] },
    { name: 'Eight sound boxes', type: 'pairs', things: ['rice', 'bell', 'duck', 'spring'] },
    { name: 'Loud and soft', type: 'sort', mode: 'loud' },
    { name: 'High and low', type: 'sort', mode: 'pitch' },
    { name: 'See the sound', type: 'vibe' },
  ],
  levelArt: (lv) => lv.type === 'vibe' ? `<g transform="scale(.42)"><rect x="-90" y="-40" width="180" height="80" rx="20" fill="#e3b072" stroke="${INK}" stroke-width="7"/><path d="M-80 -10 Q0 -40 80 -10 M-80 10 Q0 40 80 10" fill="none" stroke="${INK}" stroke-width="5"/></g>`
    : lv.type === 'sort' ? `<g transform="translate(-24 0) scale(.36)">${soundBox(50, lv.mode === 'pitch', '#ff8fb8')}</g><g transform="translate(28 10) scale(.3)">${soundBox(16, false, '#8cc8ff')}</g>`
      : `<g transform="translate(-26 6) scale(.36)">${boxArt()}</g><g transform="translate(28 -4) scale(.36)">${boxArt('', '#d9a35f')}</g>`,

  async play(g, lv) {
    g.setEnv('classroom');
    const ollie = g.addActor('ollie', { x: 340, y: 910, s: 0.38 });
    if (lv.type === 'pairs') return pairs(g, lv, ollie);
    if (lv.type === 'sort') return sort(g, lv, ollie);
    return vibe(g, ollie);
  },
};

async function pairs(g, lv, ollie) {
  const kinds = g.shuffle([...lv.things, ...lv.things]);
  const n = kinds.length, cols = n > 6 ? 4 : 3, rows = Math.ceil(n / cols);
  const gapX = cols === 4 ? 180 : 220, gapY = 230;
  const boxes = kinds.map((k, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    const b = g.sprite(HIT + boxArt(THINGS[k].art, ['#e3b072', '#d9a35f', '#e8bd84'][i % 3]), { x: 600 - ((cols - 1) * gapX) / 2 + c * gapX, y: 330 + r * gapY - (rows - 2) * 60, s: cols === 4 ? 0.82 : 0.95, r: 90, pop: true });
    b.kind = k; return b;
  });
  const shake = (b) => { b.g.classList.remove('sb-shake'); void b.g.getBBox(); b.g.classList.add('sb-shake'); g.sfx(THINGS[b.kind].sfx); setTimeout(() => b.g.classList.remove('sb-shake'), 1100); };
  g.rounds(n / 2);
  await g.instruct('ollie', 'These boxes all look the same, but they sound different! Tap a box to shake it and listen. Then find another box with the same sound.', { ar: 'هزي الصناديق وابحثي عن صوتين متشابهين' });
  let sel = null, found = 0, tr = g.attempt('sci.senses');
  g.__auto = () => { const open = boxes.filter((b) => !b.open); if (sel) return { tap: open.find((b) => b !== sel && b.kind === sel.kind) }; return { tap: open[0] }; };
  while (found < n / 2) {
    const b = await g.tap(boxes.filter((x) => !x.open && x !== sel), { hint: false });
    shake(b);
    if (!sel) { sel = b; b.g.classList.add('sb-sel'); continue; }
    const a = sel; sel = null; a.g.classList.remove('sb-sel');
    await g.wait(0.9);
    if (a.kind === b.kind) {
      a.open = b.open = true; a.g.classList.add('sb-open'); b.g.classList.add('sb-open'); g.sfx('correct'); g.fx('sparkle', (a.x + b.x) / 2, (a.y + b.y) / 2);
      tr.done(a.kind); tr = g.attempt('sci.senses'); found++; g.roundDone(); boxes.forEach((x) => x.glow(false));
      await g.say('ollie', `Same sound! It was ${THINGS[a.kind].name}. ${THINGS[a.kind].says}!`, { expr: 'excited' });
      continue;
    }
    tr.miss(); g.sfx('gentle');
    if (tr.misses === 1) await g.say('ollie', `Those sound different: ${THINGS[a.kind].says} and ${THINGS[b.kind].says}. Shake again, and listen carefully!`, { expr: 'thinking' });
    else if (tr.misses === 2) { tr.assist(); const p = boxes.filter((x) => !x.open && x.kind === b.kind); p.forEach((x) => x.glow(true)); await g.say('ollie', 'These two glowing boxes sound the same. Shake them both!'); }
  }
  boxes.forEach((b, i) => setTimeout(() => !b.dead && shake(b), i * 250));
  await g.celebrate('ollie', 'You have super listening ears, {name}!');
}

async function sort(g, lv, ollie) {
  const loud = lv.mode === 'loud';
  // loud/soft: same note, different strength. high/low: same strength, different note.
  const sounds = loud
    ? [{ g: 'a', n: ['C4', 'G4'], vel: 0.55, amp: 60 }, { g: 'b', n: ['C4', 'G4'], vel: 0.05, amp: 18 }, { g: 'a', n: ['E4', 'C5'], vel: 0.55, amp: 60 }, { g: 'b', n: ['E4', 'C5'], vel: 0.05, amp: 18 }]
    : [{ g: 'a', n: ['C6', 'G6'], vel: 0.25, amp: 26, tight: true }, { g: 'b', n: ['C3', 'G2'], vel: 0.35, amp: 44 }, { g: 'a', n: ['E6', 'A6'], vel: 0.25, amp: 26, tight: true }, { g: 'b', n: ['E3', 'A2'], vel: 0.35, amp: 44 }];
  const bins = [
    { grp: 'a', x: 470, label: loud ? `<g ${S}><circle r="44" fill="#ffb03d"/><path d="M-20 -6 L-6 -6 L10 -22 V22 L-6 6 H-20Z" fill="${INK}" stroke-width="3"/><path d="M18 -14 Q28 0 18 14 M26 -24 Q42 0 26 24" fill="none"/></g>` : `<g ${S}><ellipse cy="10" rx="26" ry="20" fill="#8cc8ff"/><circle cx="12" cy="-12" r="16" fill="#8cc8ff"/><path d="M26 -12 L40 -8 L26 -4Z" fill="#ffb03d"/></g>`, color: '#ffd6a8', name: loud ? 'loud' : 'high' },
    { grp: 'b', x: 760, label: loud ? `<g ${S}><ellipse cy="8" rx="30" ry="22" fill="#cfd6e4"/><circle cx="-20" cy="-14" r="12" fill="#cfd6e4"/><circle cx="20" cy="-14" r="12" fill="#cfd6e4"/><circle cx="0" cy="12" r="4" fill="${INK}"/></g>` : `<g ${S}><circle r="40" fill="#b07a52"/><circle cx="-30" cy="-30" r="14" fill="#b07a52"/><circle cx="30" cy="-30" r="14" fill="#b07a52"/><ellipse cy="12" rx="16" ry="12" fill="#e3b072"/></g>`, color: '#cfe8ff', name: loud ? 'soft' : 'low' },
  ].map((b) => { const sp = g.sprite(binArt(b.label, b.color), { x: b.x, y: 680, s: 0.95, layer: 'back', r: 120 }); return Object.assign(sp, b, { x: b.x }); });
  const xs = [380, 530, 680, 830];
  const items = g.shuffle(sounds).map((s, i) => { const sp = g.sprite(HIT + soundBox(s.amp, s.tight, ['#ff8fb8', '#8fe3b0', '#c9a7f5', '#ffd65a'][i]), { x: xs[i], y: 330, s: 0.8, pop: true }); sp.snd = s; return sp; });
  const play = (sp) => { sp.g.classList.remove('sb-shake'); void sp.g.getBBox(); sp.g.classList.add('sb-shake'); sp.snd.n.forEach((n, k) => setTimeout(() => audio.tone(n, 'piano', 0.5, sp.snd.vel), k * 260)); setTimeout(() => sp.g.classList.remove('sb-shake'), 1100); };
  items.forEach((sp) => { const h = () => play(sp); sp.g.addEventListener('pointerdown', h); g.cleanups.push(() => sp.g.removeEventListener('pointerdown', h)); });
  g.rounds(items.length);
  await g.instruct('ollie', loud ? 'Some boxes make a LOUD sound, some make a soft little sound. Tap a box to hear it, then drag it to the loud basket or the soft basket.'
    : 'Some boxes sing high like a bird. Some sing low like a bear. Tap to listen, then drag each box to the bird or the bear.', { ar: loud ? 'صوت عالٍ أم منخفض؟' : 'صوت حاد أم غليظ؟' });
  for (const sp of items) { play(sp); await g.wait(1.1); }
  let left = items.slice(); const trs = new Map();
  g.__auto = () => { const it = left[0]; return it ? { drag: [it, bins.find((b) => b.grp === it.snd.g)] } : null; };
  while (left.length) {
    const { item, target } = await g.dragTo(left, bins);
    const tr = trs.get(item) || trs.set(item, g.attempt('sci.1.sound')).get(item);
    if (target.grp === item.snd.g) {
      item.locked = true; item.g.style.pointerEvents = 'none'; left = left.filter((x) => x !== item);
      const k = bins.indexOf(target), m = items.filter((x) => x.locked && x.bin === target).length; item.bin = target;
      await item.to({ x: target.x - 50 + m * 100, y: target.y - 40, s: 0.55 }, 0.35); g.yes(item); play(item); tr.done(`${target.name}`); g.roundDone();
      g.say('ollie', `Yes, that one is ${target.name}!`).catch(() => {}); void k; continue;
    }
    tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {}); play(item);
    if (tr.misses === 1) await g.say('ollie', loud ? 'Listen again. Was it big and loud, or quiet as a mouse? Look at the wiggly lines too!' : 'Listen again. Was it squeaky high like a bird, or deep low like a bear?', { expr: 'thinking' });
    else { tr.assist(); bins.find((b) => b.grp === item.snd.g).glow(true); await g.say('ollie', 'It goes in the glowing basket.'); setTimeout(() => bins.forEach((b) => b.glow(false)), 2500); }
  }
  await g.say('ollie', loud ? 'Loud sounds have big strong wiggles. Soft sounds have tiny wiggles.' : 'High sounds wiggle fast. Low sounds wiggle slowly.');
  await g.celebrate('ollie', 'Wonderful listening, {name}!');
}

async function vibe(g, ollie) {
  // a box guitar with a thick (low) and a thin (high) string, plus a drum with rice on top
  const guitar = g.sprite(`<g ${S}><rect x="-200" y="-90" width="400" height="180" rx="30" fill="#e3b072"/><circle r="52" fill="#7a4f2b"/><rect x="-216" y="-70" width="22" height="140" rx="6" fill="#b07a52"/><rect x="194" y="-70" width="22" height="140" rx="6" fill="#b07a52"/></g>`, { x: 600, y: 330, layer: 'back' });
  const strings = [{ id: 'thick', y: -32, w: 12, n: 'C3', sp: '.09s', name: 'thick' }, { id: 'thin', y: 32, w: 4, n: 'C5', sp: '.035s', name: 'thin' }].map((s) => {
    const sp = g.sprite(`<rect x="-210" y="-40" width="420" height="80" fill="#fff" fill-opacity="0.001"/><g class="sb-str"><path d="M-205 0 Q0 14 205 0" fill="none" stroke="${INK}" stroke-width="${s.w}" stroke-linecap="round"/></g>`, { x: 600, y: 330 + s.y * 1.6, layer: 'mid', r: 120 });
    sp.g.style.setProperty('--sp', s.sp); return Object.assign(sp, { id: s.id, note: s.n, name: s.name });
  });
  void guitar;
  const pluck = (s) => { s.g.classList.remove('sb-pluck'); void s.g.getBBox(); s.g.classList.add('sb-pluck'); audio.tone(s.note, 'pluck', 1.4, 0.35); setTimeout(() => s.g.classList.remove('sb-pluck'), 1500); };
  g.rounds(4);
  await g.instruct('ollie', 'Sounds are made by things wiggling very fast. We call it vibration! Pluck a string by tapping it, and watch it wiggle.', { ar: 'الصوت يأتي من الاهتزاز' });
  g.__auto = () => ({ tap: strings[0] });
  let s = await g.tap(strings); pluck(s); g.attempt('sci.1.sound').done('pluck'); g.roundDone();
  await g.say('ollie', 'See it wiggle? That wiggle makes the sound!', { expr: 'excited' });
  for (const want of ['thick', 'thin']) {
    await g.instruct('ollie', want === 'thick' ? 'Now pluck the THICK string. Does it sound high or low?' : 'Now pluck the THIN string. Listen!', { ar: want === 'thick' ? 'انقري الوتر السميك' : 'انقري الوتر الرفيع' });
    const tr = g.attempt('sci.1.sound');
    g.__auto = () => ({ tap: strings.find((x) => x.id === want) });
    for (;;) {
      s = await g.tap(strings); pluck(s);
      if (s.id === want) { tr.done(want); break; }
      tr.miss(); await g.say('ollie', tr.misses === 1 ? `That was the ${s.name} string. Find the ${want} one!` : 'The glowing one!', { expr: 'thinking' });
      if (tr.misses > 1) { tr.assist(); strings.find((x) => x.id === want).glow(true); }
    }
    strings.forEach((x) => x.glow(false)); g.roundDone();
    await g.say('ollie', want === 'thick' ? 'The thick string wiggles slowly and makes a LOW sound.' : 'The thin string wiggles fast and makes a HIGH sound!', { expr: 'excited' });
  }
  // drum with rice: bang it and the rice jumps
  await Promise.all(strings.map((x) => x.to({ y: x.y - 60, s: 0.7 }, 0.5)));
  const drum = g.sprite(`${HIT}<g ${S}><path d="M-110 0 V90 Q0 120 110 90 V0" fill="#ff8fb8"/><path d="M-110 30 L-60 90 L0 30 L60 90 L110 30" fill="none" stroke="#fff"/><ellipse rx="110" ry="28" fill="#fff6e8"/></g>${Array.from({ length: 9 }, (_, i) => `<g class="sb-grain" style="animation-delay:${(i % 3) * 0.04}s"><ellipse cx="${-60 + i * 15}" cy="${-4 + (i % 3) * 6}" rx="6" ry="3.5" fill="#fff" stroke="${INK}" stroke-width="2"/></g>`).join('')}`, { x: 600, y: 600, s: 1.4, r: 130, pop: true });
  await g.instruct('ollie', 'Here is a drum with rice on top. Tap the drum to bang it. Watch the rice!', { ar: 'اضربي الطبل وانظري إلى الأرز' });
  g.__auto = () => ({ tap: drum });
  await g.tap([drum]); drum.g.classList.add('sb-bang'); g.sfx('drum'); setTimeout(() => g.sfx('drum'), 300);
  g.attempt('sci.1.sound').done('drum vibration'); g.roundDone();
  await g.wait(1.2); drum.g.classList.remove('sb-bang');
  await g.say('ollie', 'The rice jumps because the drum skin is vibrating! No wiggle, no sound.', { expr: 'excited' });
  await g.celebrate('ollie', 'You saw sound, {name}! Amazing!');
}
