// Ocean Explorer (story link: Mimi's Ocean Adventure).
// Swim through a wide, scrolling ocean with Mimi. The far rocks drift slowly and the near
// seaweed quickly (parallax). Tap the arrows to swim left or right, tap sea creatures to
// meet them, and go on missions: find starfish, find who lives in a shell, light up the
// deep sea, and count the fish that swim past.
import { INK } from '../../art/characters.js';
import { css, NUMBER_WORDS } from '../kit.js';
import { animal } from '../art/animals.js';

css('ocean-explorer', `
.oe-weed { transform-box: fill-box; transform-origin: 50% 100%; animation: oeWeed 3s ease-in-out infinite alternate; }
@keyframes oeWeed { from { transform: skewX(-8deg); } to { transform: skewX(8deg); } }
.oe-arrow { animation: oeNudge 1.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes oeNudge { 50% { transform: translateX(var(--dx, 8px)); } }
.oe-dark { transition: opacity .6s; }
.oe-lit .oe-dark { opacity: 0; }
.oe-rock { transform-box: fill-box; transform-origin: 0% 100%; transition: transform .5s cubic-bezier(.3,1.4,.5,1); }
.oe-flip .oe-rock { transform: translate(-60px, 20px) rotate(-70deg); }
.oe-hid { transform-box: fill-box; transform-origin: 50% 100%; transform: scale(.2); transition: transform .4s .15s cubic-bezier(.2,1.6,.4,1); }
.oe-flip .oe-hid { transform: none; }
`);

const HIT = '<circle r="72" fill="#fff" fill-opacity="0.001"/>';
const FACTS = {
  fish: 'A fish breathes underwater with gills.', turtle: 'A sea turtle carries its shell everywhere, like a house!', octopus: 'An octopus has eight wiggly arms.',
  crab: 'A crab walks sideways! This hermit crab lives in a shell.', starfish: 'A starfish has five arms.', seahorse: 'A seahorse holds on to seaweed with its curly tail.',
  jellyfish: 'A jellyfish is soft and wobbly, and some glow in the dark!', whale: 'A whale is the biggest animal in the whole world.', dolphin: 'Dolphins love to jump and play.', snail: 'A sea snail carries a curly shell on its back.',
};
const NAME = { fish: 'fish', turtle: 'sea turtle', octopus: 'octopus', crab: 'crab', starfish: 'starfish', seahorse: 'seahorse', jellyfish: 'jellyfish', whale: 'whale', dolphin: 'dolphin', snail: 'sea snail' };
const weed = (h, c = '#3fbf8a') => `<g class="oe-weed"><path d="M0 0 Q-24 ${-h * 0.3} 0 ${-h * 0.55} Q24 ${-h * 0.8} 0 ${-h}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round"/><path d="M0 0 Q-24 ${-h * 0.3} 0 ${-h * 0.55} Q24 ${-h * 0.8} 0 ${-h}" fill="none" stroke="${INK}" stroke-width="3" opacity=".3"/></g>`;
const rockArt = (w = 150, c = '#7d8fb0') => `<path d="M${-w / 2} 0 Q${-w / 2} ${-w * 0.5} ${-w * 0.1} ${-w * 0.55} Q${w * 0.4} ${-w * 0.6} ${w / 2} 0Z" fill="${c}" stroke="${INK}" stroke-width="5"/>`;
const coral = (c) => `<g stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M0 0 V-70 M0 -40 Q-30 -50 -30 -80 M0 -50 Q26 -58 28 -90" stroke="${c}" stroke-width="14"/></g>`;

// a wide scrolling world: entities have world x; the camera moves; parallax by factor
function makeWorld(g, width, o = {}) {
  const W = { cam: 0, width, ents: [] };
  W.add = (sp, wx, wy, e = {}) => { const ent = { sp, wx, wy, par: 1, amp: 0, f: 1, ph: Math.random() * 6, vx: 0, ...e }; sp.wx = wx; sp.ent = ent; W.ents.push(ent); return sp; };
  // far rocks and near seaweed for parallax depth
  for (let i = 0; i < 12; i++) W.add(g.sprite(rockArt(220 + (i % 3) * 60, o.deep ? '#2a3d66' : '#5f7fb0'), { x: 0, y: 0, layer: 'back' }), 200 + i * 260, 760, { par: 0.45 });
  for (let i = 0; i < 16; i++) W.add(g.sprite(i % 3 === 1 && !o.deep ? coral(['#ff8fb8', '#ffb03d', '#c9a7f5'][i % 3]) : weed(140 + (i % 4) * 40, o.deep ? '#2f8a7a' : '#3fbf8a'), { x: 0, y: 0, layer: 'front' }), 140 + i * 170, 900, { par: 1.25 });
  g.loop((dt, t) => {
    for (const e of W.ents) {
      if (e.sp.dead || e.frozen) continue;
      e.wx += e.vx * dt;
      if (e.vx && (e.wx > width + 300 || e.wx < -300)) e.wx = e.vx > 0 ? -280 : width + 280;
      e.sp.set({ x: e.wx - W.cam * e.par, y: e.wy + Math.sin(t * e.f + e.ph) * e.amp });
    }
  });
  const max = Math.max(0, width - 680);
  const arrow = (dir) => {
    const sp = g.sprite(`<g class="oe-arrow" style="--dx:${dir * 8}px"><circle r="56" fill="#fff" fill-opacity=".85" stroke="${INK}" stroke-width="6"/><path d="M${-16 * dir} -24 L${20 * dir} 0 L${-16 * dir} 24Z" fill="#5ab0ff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`, { x: dir < 0 ? 520 : 880, y: 830, layer: 'ui' });
    const h = async (e) => { e.stopPropagation(); if (W.busy) return; W.pan(W.cam + dir * 520); };
    sp.g.addEventListener('pointerdown', h); g.cleanups.push(() => sp.g.removeEventListener('pointerdown', h));
    return sp;
  };
  W.left = arrow(-1); W.right = arrow(1);
  W.pan = async (to) => {
    to = Math.max(0, Math.min(max, to)); if (to === W.cam) return; W.busy = true; g.sfx('bubble');
    const from = W.cam; await g.tween(0.9, (k) => { W.cam = from + (to - from) * k; }); W.busy = false; W.arrows();
  };
  W.arrows = () => { W.left.g.style.display = W.cam > 1 ? '' : 'none'; W.right.g.style.display = W.cam < max - 1 ? '' : 'none'; };
  W.arrows();
  W.visible = (sp) => { const x = sp.ent.wx - W.cam; return x > 300 && x < 900; };
  // oracle helper: tap the creature if on screen, else the arrow towards it
  W.reach = (sp) => (!sp ? null : W.visible(sp) ? { tap: sp } : { tap: sp.ent.wx - W.cam < 600 ? W.left : W.right });
  // background bubbles
  g.loop((() => { let acc = 0; return (dt) => { acc += dt; if (acc > 0.7) { acc = 0; const b = g.sprite('<circle r="9" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-width="2"/>', { x: g.rand(280, 920), y: 900, s: g.rand(5, 14) / 10, layer: 'back' }); b.to({ y: 80, x: b.x + g.rand(-40, 40) }, 4).then(() => b.remove('none')).catch(() => {}); } }; })());
  return W;
}
const critter = (g, W, kind, wx, wy, o = {}) => W.add(g.sprite(HIT + animal(kind, o.art || {}), { x: -500, y: wy, s: (o.s || 0.8) * 1.45, r: 100, pop: true }), wx, wy, { amp: o.amp ?? 10, f: o.f ?? 1.2, vx: o.vx || 0 });

export default {
  levels: [
    { name: 'Coral reef', type: 'meet' },
    { name: 'Find the starfish', type: 'find', want: 'starfish', count: 3 },
    { name: 'Who lives in a shell?', type: 'shell' },
    { name: 'The deep sea', type: 'deep' },
    { name: 'Rock pools', type: 'pools' },
    { name: 'Count the fish', type: 'count' },
  ],
  levelArt: (lv) => {
    const k = { meet: 'turtle', find: 'starfish', shell: 'crab', deep: 'jellyfish', pools: 'crab', count: 'fish' }[lv.type];
    return `<g transform="scale(.5)">${animal(k, {})}</g>`;
  },

  async play(g, lv) {
    g.setEnv(lv.type === 'pools' ? 'beach' : 'ocean', lv.type === 'deep' ? { night: true } : {});
    if (lv.type === 'deep') g.sprite('<rect x="-1000" y="-600" width="3200" height="1800" fill="#0b1640" opacity=".55"/>', { x: 0, y: 0, layer: 'bg' });
    const mimi = g.addActor('mimi', { x: 360, y: 880, s: 0.38 });
    if (lv.type === 'meet') return meet(g, mimi);
    if (lv.type === 'find') return find(g, mimi, lv);
    if (lv.type === 'shell') return shell(g, mimi);
    if (lv.type === 'deep') return deep(g, mimi);
    if (lv.type === 'pools') return pools(g, mimi);
    return count(g, mimi);
  },
};

async function meet(g, mimi) {
  const W = makeWorld(g, 1900);
  const list = [['fish', 480, 360, { art: { c: '#ffb03d' }, vx: 0 }], ['turtle', 760, 560], ['octopus', 1080, 400], ['seahorse', 1320, 600, { s: 0.7 }], ['jellyfish', 1560, 300], ['crab', 1760, 690, { s: 0.7 }]];
  const sps = list.map(([k, x, y, o]) => { const s = critter(g, W, k, x, y, o); s.kind = k; return s; });
  g.rounds(sps.length);
  await g.instruct('mimi', 'Welcome to the coral reef! Tap a sea friend to meet it. Tap the arrows to swim and find more friends.', { ar: 'اضغطي على حيوانات البحر لتتعرفي عليها' });
  const met = new Set();
  g.__auto = () => W.reach(sps.find((s) => !met.has(s)));
  while (met.size < sps.length) {
    const s = await g.tap(sps.filter((x) => !met.has(x)));
    met.add(s); g.sfx('bubble'); s.glow(true); g.fx('sparkle', s.x, s.y);
    g.attempt('sci.ocean').done('met ' + s.kind); g.roundDone();
    await g.word(NAME[s.kind], 'mimi'); await g.say('mimi', FACTS[s.kind]); s.glow(false);
    if (met.size < sps.length && !sps.some((x) => !met.has(x) && W.visible(x))) await g.say('mimi', 'Swim on! Tap the arrow.');
  }
  await g.celebrate('mimi', 'You met all my reef friends, {name}!');
}

async function find(g, mimi, lv) {
  const W = makeWorld(g, 1900);
  // decoys swim around; starfish sit on the sand partly behind rocks
  [['fish', 500, 300, { art: { c: '#ff8fb8' }, vx: 40 }], ['fish', 1300, 380, { art: { c: '#8cc8ff' }, vx: -30 }], ['crab', 900, 700, { s: 0.6 }], ['snail', 1500, 700, { s: 0.6 }], ['octopus', 1700, 400]].forEach(([k, x, y, o]) => { const s = critter(g, W, k, x, y, o); s.kind = k; s.decoy = true; });
  const stars = [460, 1120, 1680].map((x, i) => { const s = critter(g, W, 'starfish', x, 680 - (i % 2) * 30, { s: 0.6, amp: 0, art: { c: ['#ff8a3d', '#ff8fb8', '#ffd65a'][i] } }); s.kind = 'starfish'; return s; });
  const decoys = W.ents.map((e) => e.sp).filter((s) => s.decoy);
  g.rounds(lv.count);
  await g.instruct('mimi', `Mission time! ${NUMBER_WORDS[lv.count]} starfish are hiding on the sea floor. Swim along and tap each starfish you find!`, { ar: 'ابحثي عن ثلاثة نجوم بحر' });
  let n = 0;
  g.__auto = () => W.reach(stars.find((s) => !s.found));
  while (n < stars.length) {
    const tr = g.attempt('sci.ocean');
    for (;;) {
      const s = await g.tap([...stars.filter((x) => !x.found), ...decoys], { hint: false });
      if (s.kind === 'starfish') { s.found = true; n++; g.yes(s); tr.done('starfish ' + n); g.roundDone(); s.glow(true); await g.word(NUMBER_WORDS[n], 'mimi'); break; }
      tr.miss(); g.nope(s);
      if (tr.misses === 1) await g.say('mimi', `That is a ${NAME[s.kind]}. A starfish has five arms, like a star!`, { expr: 'thinking' });
      else { tr.assist(); const t = stars.find((x) => !x.found); if (!W.visible(t)) await W.pan(t.ent.wx - 600); t.glow(true); await g.say('mimi', 'Look, a glowing starfish!'); }
    }
  }
  g.attempt('math.cc.count-10').done('three starfish');
  await g.say('mimi', `One, two, three! ${NUMBER_WORDS[lv.count]} starfish!`, { expr: 'excited' });
  await g.celebrate('mimi', 'Mission complete, {name}!');
}

async function shell(g, mimi) {
  const W = makeWorld(g, 1500);
  const list = [['turtle', 470, 520, true], ['fish', 700, 320, false], ['crab', 860, 690, true], ['jellyfish', 1050, 300, false], ['snail', 1250, 690, true], ['octopus', 1350, 470, false]];
  const sps = list.map(([k, x, y, has]) => { const s = critter(g, W, k, x, y, { s: k === 'crab' || k === 'snail' ? 0.7 : 0.8, art: k === 'fish' ? { c: '#ffd65a' } : {} }); s.kind = k; s.has = has; return s; });
  const N = sps.filter((s) => s.has).length;
  g.rounds(N);
  await g.instruct('mimi', `Some sea animals carry a shell like a little house. Find the ${NUMBER_WORDS[N]} animals with a shell and tap them!`, { ar: 'من يعيش في صدفة؟' });
  let n = 0;
  g.__auto = () => W.reach(sps.find((s) => s.has && !s.done));
  while (n < N) {
    const tr = g.attempt('sci.k.habitats');
    for (;;) {
      const s = await g.tap(sps.filter((x) => !x.done), { hint: false });
      if (s.has) { s.done = true; n++; g.yes(s); s.glow(true); tr.done(s.kind); g.roundDone(); await g.say('mimi', FACTS[s.kind]); break; }
      tr.miss(); g.nope(s);
      if (tr.misses === 1) await g.say('mimi', `A ${NAME[s.kind]} has no shell. ${FACTS[s.kind]}`, { expr: 'thinking' });
      else { tr.assist(); const t = sps.find((x) => x.has && !x.done); if (!W.visible(t)) await W.pan(t.ent.wx - 600); t.glow(true); await g.say('mimi', 'This one has a shell. Look, it glows!'); }
    }
  }
  await g.celebrate('mimi', 'Turtle, crab and snail all carry their homes. Great looking, {name}!');
}

async function deep(g, mimi) {
  const W = makeWorld(g, 1600, { deep: true });
  const list = [['whale', 560, 380, 1.5], ['jellyfish', 900, 300, 1.15], ['octopus', 1120, 560, 1.15], ['jellyfish', 1380, 360, 1.15]];
  const sps = list.map(([k, x, y, s], i) => {
    const sp = W.add(g.sprite(`${HIT}<g>${animal(k, {})}</g><g class="oe-dark"><circle r="96" fill="#0b1640"/><circle cx="-20" cy="-10" r="8" fill="#fff6a8"/><circle cx="20" cy="-10" r="8" fill="#fff6a8"/></g>`, { x: -500, y, s, r: 100, pop: true }), x, y, { amp: 8, f: 0.8 });
    sp.kind = k; sp.idx = i; return sp;
  });
  const order = ['whale', 'octopus', 'jellyfish', 'jellyfish'];
  g.rounds(order.length);
  await g.instruct('mimi', 'We are deep, deep down where it is dark. Only glowing eyes peek out! Tap the eyes to shine my light and see who it is.', { ar: 'اضغطي على العيون لتري من هناك' });
  const seen = new Set();
  for (const want of order) {
    await g.instruct('mimi', want === 'jellyfish' ? 'Find a jellyfish!' : `Can you find the ${NAME[want]}?`, { ar: 'ابحثي' });
    g.__auto = () => W.reach(sps.find((s) => s.kind === want && !s.done && (s.lit || true)));
    const tr = g.attempt('sci.ocean');
    for (;;) {
      const s = await g.tap(sps.filter((x) => !x.done), { hint: false });
      if (!s.lit) { s.lit = true; s.g.classList.add('oe-lit'); g.sfx('magic'); seen.add(s); await g.word(NAME[s.kind], 'mimi'); }
      if (s.kind === want) { s.done = true; g.yes(s); tr.done(want); g.roundDone(); await g.say('mimi', FACTS[s.kind], { expr: 'excited' }); break; }
      tr.miss(); g.sfx('gentle');
      if (tr.misses === 1) await g.say('mimi', `That is a ${NAME[s.kind]}. Keep looking!`, { expr: 'thinking' });
      else { tr.assist(); const t = sps.find((x) => x.kind === want && !x.done); if (!W.visible(t)) await W.pan(t.ent.wx - 600); t.glow(true); await g.say('mimi', 'Try the glowing one.'); }
    }
    sps.forEach((x) => x.glow(false));
  }
  await g.celebrate('mimi', 'You explored the deep sea, {name}!');
}

async function pools(g, mimi) {
  // rock pools on the beach: tap rocks to flip them; find and count the crabs
  const pos = [[400, 420], [640, 380], [860, 440], [460, 640], [720, 620], [880, 720]];
  const under = g.shuffle(['crab', 'crab', 'crab', 'starfish', 'snail', null]);
  g.sprite(`<ellipse rx="380" ry="260" fill="#7fd3e6" stroke="${INK}" stroke-width="6" opacity=".9"/>`, { x: 640, y: 560, layer: 'back' });
  const rocks = pos.map(([x, y], i) => {
    const k = under[i];
    const sp = g.sprite(`${HIT}<g class="oe-hid">${k ? `<g transform="scale(.7)">${animal(k, k === 'starfish' ? { c: '#ff8a3d' } : {})}</g>` : '<ellipse rx="30" ry="12" fill="#e8d6a8" stroke="' + INK + '" stroke-width="4"/>'}</g><g class="oe-rock"><g transform="translate(0 40)">${rockArt(170, '#8a93a8')}</g></g>`, { x, y, s: 0.95, r: 95, pop: true });
    sp.kind = k; return sp;
  });
  g.rounds(4);
  await g.instruct('mimi', 'Rock pool time! Little animals hide under the rocks. Tap the rocks to look under them, and count the crabs.', { ar: 'اقلبي الصخور وعدي السراطين' });
  let crabs = 0; const tr = g.attempt('math.cc.count-10');
  g.__auto = () => ({ tap: rocks.find((r) => !r.flipped && r.kind === 'crab') || rocks.find((r) => !r.flipped) });
  while (crabs < 3) {
    const r = await g.tap(rocks.filter((x) => !x.flipped));
    r.flipped = true; r.g.classList.add('oe-flip'); g.sfx('slide');
    await g.wait(0.5);
    if (r.kind === 'crab') { crabs++; g.sfx('pop'); g.fx('sparkle', r.x, r.y); g.roundDone(); await g.say('mimi', `A crab! That makes ${NUMBER_WORDS[crabs]}.`); }
    else if (r.kind) await g.say('mimi', `Not a crab. It is a ${NAME[r.kind]}! ${FACTS[r.kind]}`);
    else await g.say('mimi', 'Just a pebble under this one.');
  }
  tr.done('three crabs counted');
  // count check: which number shows how many crabs?
  await g.instruct('mimi', 'How many crabs did we find? Tap the number.', { ar: 'كم سرطانًا وجدنا؟' });
  const nums = [2, 3, 4].map((n, i) => { const s = g.sprite(`<circle r="60" fill="#fff" stroke="${INK}" stroke-width="6"/><text y="22" text-anchor="middle" font-size="64" font-weight="800" fill="${INK}" font-family="Baloo 2">${n}</text>`, { x: 460 + i * 160, y: 200, layer: 'ui', r: 70, pop: true }); s.n = n; return s; });
  g.__auto = () => ({ tap: nums.find((s) => s.n === 3) });
  await g.pick(nums, (s) => s.n === 3, { skill: 'math.cc.count-10', who: 'mimi', hint: 'Count the crabs again: one, two, three!', detail: 'crabs = 3' });
  g.roundDone();
  await g.celebrate('mimi', 'Three little crabs! Great counting, {name}!');
}

async function count(g, mimi) {
  // schools of fish swim slowly past; tap each fish to count it (they wait for you)
  const W = makeWorld(g, 680);
  W.left.g.style.display = W.right.g.style.display = 'none';
  const schools = [3, 5, 4];
  g.rounds(schools.length);
  await g.instruct('mimi', 'A school of fish is swimming by! Tap each fish to count it. The fish will wait for you.', { ar: 'عدي الأسماك' });
  const colors = ['#ffb03d', '#8cc8ff', '#ff8fb8', '#ffd65a', '#8fe3b0'];
  for (const n of schools) {
    const fish = Array.from({ length: n }, (_, i) => { const s = critter(g, W, 'fish', -200 - i * 40, 300 + (i % 3) * 140 + (i > 2 ? 60 : 0), { art: { c: colors[(i + n) % colors.length] }, s: 0.7, amp: 8 }); return s; });
    const xs = fish.map((_, i) => 380 + (i * 520) / Math.max(1, n - 1));
    // swim in, then hold still for counting
    await g.tween(1.6, (k) => fish.forEach((f, i) => { f.ent.wx = -200 + (xs[i] + 200) * k; }));
    const tr = g.attempt('math.cc.count-10'); let c = 0;
    g.__auto = () => ({ tap: fish.find((f) => !f.counted) });
    while (c < n) {
      const f = await g.tap(fish.filter((x) => !x.counted));
      f.counted = true; c++; f.glow(true); g.sfx('pop');
      const lab = g.sprite(`<circle r="30" fill="#fff" stroke="${INK}" stroke-width="4"/><text y="12" text-anchor="middle" font-size="34" font-weight="800" fill="${INK}" font-family="Baloo 2">${c}</text>`, { x: f.x, y: f.y - 80, layer: 'ui', pop: true });
      f.lab = lab; await g.word(NUMBER_WORDS[c], 'mimi');
    }
    tr.done(`${n} fish`);
    await g.say('mimi', `${NUMBER_WORDS[n]} fish! The last number tells how many.`, { expr: 'excited' });
    fish.forEach((f) => { f.glow(false); f.lab.remove('none'); });
    await g.tween(1.4, (k) => fish.forEach((f, i) => { f.ent.wx = xs[i] + 900 * k; }));
    fish.forEach((f) => f.remove('none'));
    g.roundDone();
  }
  await g.celebrate('mimi', 'You counted every fish in the sea, {name}!');
}
