// Light and Shadow (story link: Twinkle's night sky).
// Move the sun (drag it, or tap it then tap a sky spot) and watch every shadow swing and
// stretch live: shadows fall on the side away from the light, short when the sun is high,
// long when it is low. A flashlight makes a shadow bigger when it is close. Then match
// things to their shadows, find what gives light, and copy a dotted shadow.
import { INK } from '../../art/characters.js';
import { css } from '../kit.js';

css('light-shadow', `
.ls-sil * { fill: #3b3355 !important; stroke: #3b3355 !important; }
.ls-slot { animation: lsPulse 1.8s ease-in-out infinite; }
@keyframes lsPulse { 50% { opacity: .45; } }
.ls-lit .ls-rays { opacity: 1; transform: scale(1); }
.ls-rays { opacity: 0; transform: scale(.4); transform-box: fill-box; transform-origin: center; transition: opacity .4s, transform .5s cubic-bezier(.2,1.6,.4,1); }
.ls-off .ls-beam { opacity: 0; }
.ls-beam { transition: opacity .3s; }
`);

const HIT = '<circle r="66" fill="#fff" fill-opacity="0.001"/>';
const GY = 640; // ground line for the sun levels
const SLOTS = { ll: [335, 430], hl: [390, 200], top: [600, 130], hr: [810, 200], lr: [865, 430] };
const sil = (inner) => `<g class="ls-sil">${inner}</g>`;
const rays = `<g class="ls-rays">${Array.from({ length: 8 }, (_, i) => `<path d="M0 -80 L10 -104 L-10 -104Z" fill="#ffe27a" stroke="${INK}" stroke-width="3" transform="rotate(${i * 45})"/>`).join('')}</g>`;
const towerArt = `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="-50" y="-260" width="100" height="260" fill="#c9b8f0"/><path d="M-50 -260 h20 v-24 h20 v24 h20 v-24 h20 v24 h20 v-24 h-100Z" fill="#c9b8f0"/><path d="M-60 -284 L0 -340 L60 -284Z" fill="#ff8fb8"/><path d="M0 -340 V-380 L30 -370 L0 -360" fill="#ffd65a"/><path d="M-18 0 V-50 Q0 -72 18 -50 V0Z" fill="#7a5cb4"/><rect x="-14" y="-200" width="28" height="40" rx="14" fill="#fff6c2"/></g>`;
const treeArt = `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-16 0 L-11 -130 L11 -130 L16 0Z" fill="#b07a52"/><circle cx="-46" cy="-150" r="50" fill="#6fd38a"/><circle cx="46" cy="-150" r="50" fill="#6fd38a"/><circle cy="-200" r="62" fill="#7fe0a0"/></g>`;
const benchArt = `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="-70" y="-40" width="140" height="18" rx="6" fill="#e3b072"/><rect x="-70" y="-74" width="140" height="18" rx="6" fill="#e3b072"/><path d="M-56 -22 V10 M56 -22 V10" stroke-width="8"/></g>`;
const torchArt = `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="-56" y="-18" width="70" height="36" rx="10" fill="#5ab0ff"/><path d="M14 -18 L44 -32 V32 L14 18Z" fill="#8cc8ff"/><circle cx="-30" cy="0" r="7" fill="#ffd65a"/></g>`;
const candleArt = `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="-18" y="-40" width="36" height="80" rx="6" fill="#fff3c4"/><path d="M0 -40 V-52" stroke-width="4"/><path d="M0 -92 Q18 -66 0 -52 Q-18 -66 0 -92Z" fill="#ffb03d"/></g>`;
const fireflyArt = `<g stroke="${INK}" stroke-width="4"><ellipse cx="-14" cy="-18" rx="16" ry="10" fill="#e8eef8" opacity=".9"/><ellipse cx="14" cy="-18" rx="16" ry="10" fill="#e8eef8" opacity=".9"/><ellipse cx="0" cy="0" rx="14" ry="20" fill="#6b5aa8"/><circle cy="18" r="13" fill="#fff36b"/><circle cx="-5" cy="-8" r="3" fill="#fff" stroke="none"/><circle cx="5" cy="-8" r="3" fill="#fff" stroke="none"/></g>`;
const SKY_TASKS = {
  flower: { line: 'Make the tree shadow point to the flower!', ok: ['ll', 'hl'], start: 'top', hint: 'The shadow always goes the other way from the sun. Where must the sun be?', done: 'The sun is on one side, so the shadow falls on the other side!' },
  bench: { line: 'Now make the shadows point to the bench, so it is cool and shady there.', ok: ['lr', 'hr'], start: 'top', hint: 'The bench is on this side. Put the sun on the opposite side!', done: 'Shady bench! Light from that side, shadow on this side.' },
  long: { line: 'Make the shadows really long, like in the evening.', ok: ['ll', 'lr'], start: 'top', hint: 'Shadows grow long when the sun is low, near the ground.', done: 'Low sun, long shadows!' },
  short: { line: 'Make the shadows tiny, like at lunchtime.', ok: ['top'], start: 'll', hint: 'Shadows are shortest when the sun is high up above.', done: 'High sun, tiny shadows!' },
};

export default {
  levels: [
    { name: 'Sun and shadows', type: 'sky', tasks: ['flower', 'bench', 'long', 'short'] },
    { name: 'Flashlight shadows', type: 'torch' },
    { name: 'Match the shadow', type: 'match', sets: [['star', 'apple', 'cup', 'umbrella'], ['key', 'hat', 'toy', 'book']] },
    { name: 'What gives light?', type: 'sources' },
    { name: 'Copy the shadow', type: 'sky', copy: true, tasks: ['ll', 'top', 'hr', 'lr'] },
  ],
  levelArt: (lv) => lv.type === 'torch' ? `<g transform="scale(.5)">${torchArt}<g transform="translate(110 0) scale(1.6)" class="ls-sil">${'<circle r="26"/>'}</g></g>`
    : lv.type === 'sources' ? `<g transform="translate(-24 18) scale(.5)">${candleArt}</g><g transform="translate(26 0) scale(.45)">${fireflyArt}</g>`
      : lv.type === 'match' ? `<g transform="translate(-26 0) scale(.5)">${'<path d="M0 -40 L12 -12 L40 -10 L18 8 L26 38 L0 20 L-26 38 L-18 8 L-40 -10 L-12 -12Z" fill="#ffd65a" stroke="' + INK + '" stroke-width="6"/>'}</g><g transform="translate(26 0) scale(.5)" class="ls-sil"><path d="M0 -40 L12 -12 L40 -10 L18 8 L26 38 L0 20 L-26 38 L-18 8 L-40 -10 L-12 -12Z"/></g>`
        : `<g transform="translate(-10 30) scale(.3)">${treeArt}</g><path d="M-6 30 L60 40 L60 48 L-6 36Z" fill="#3b3355" opacity=".45"/><circle cx="-40" cy="-36" r="16" fill="#ffd65a" stroke="${INK}" stroke-width="4"/>`,

  async play(g, lv) {
    if (lv.type === 'sky') return sky(g, lv);
    if (lv.type === 'torch') return torch(g);
    if (lv.type === 'match') return match(g, lv);
    return sources(g);
  },
};

function sky(g, lv) {
  g.setEnv('meadow');
  const tw = g.addActor('twinkle', { x: 600, y: 880, s: 0.36 });
  const objs = [{ x: 480, h: 260, w: 90, art: treeArt }, { x: 720, h: 330, w: 100, art: towerArt }];
  const shadows = objs.map((o) => g.sprite('<path fill="#3b3355" fill-opacity=".38"/>', { x: 0, y: 0, layer: 'back' }));
  const ghost = lv.copy ? g.sprite(`<path class="ls-slot" fill="none" stroke="#3b3355" stroke-width="6" stroke-dasharray="14 10"/>`, { x: 0, y: 0, layer: 'back' }) : null;
  objs.forEach((o) => { o.sp = g.sprite(o.art, { x: o.x, y: GY, layer: 'mid' }); });
  if (!lv.copy) {
    g.prop('flower', {}, { x: 920, y: 640, s: 0.9, layer: 'mid' });
    g.sprite(benchArt, { x: 300, y: 690, s: 0.9, layer: 'mid' });
  }
  const slots = Object.entries(SLOTS).map(([id, [x, y]]) => { const s = g.sprite(`<circle class="ls-slot" r="58" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="5" stroke-dasharray="12 10"/>`, { x, y, layer: 'back', r: 100 }); s.id = id; return s; });
  const sun = g.prop('sun', {}, { x: SLOTS.top[0], y: SLOTS.top[1], s: 0.8, layer: 'front', r: 110 });
  sun.slot = 'top';
  // shadow geometry: far-away sun, so all shadows share one direction; length grows as the sun gets lower
  const shadowPath = (o, sx, sy) => {
    const dx = 600 - sx, dy = Math.max(60, GY - sy);
    const len = Math.max(-460, Math.min(460, (o.h * dx) / dy));
    const tip = o.x + len, d = 26 + Math.abs(len) * 0.16, w = o.w;
    return `M${o.x - w / 2} ${GY} L${(tip - w * 0.5).toFixed(1)} ${(GY + d).toFixed(1)} Q${tip.toFixed(1)} ${(GY + d + 16).toFixed(1)} ${(tip + w * 0.5).toFixed(1)} ${(GY + d).toFixed(1)} L${o.x + w / 2} ${GY} Z`;
  };
  g.loop(() => { objs.forEach((o, i) => shadows[i].art.firstChild.setAttribute('d', shadowPath(o, sun.x, sun.y))); });
  return (async () => {
    g.rounds(lv.tasks.length);
    await g.instruct('twinkle', lv.copy ? 'Look at the dotted shadow on the grass. Move the sun so the tree shadow fits inside it!' : 'Hello! Every time light is blocked, a shadow appears. Drag the sun across the sky, or tap the sun and then tap a sky spot. Watch the shadows move!',
      { ar: lv.copy ? 'حركي الشمس حتى يطابق الظل الشكل المنقط' : 'حركي الشمس وشاهدي الظلال تتحرك' });
    for (const task of lv.tasks) {
      const T = lv.copy ? { line: 'Make the tree shadow fit the dotted shape.', ok: [task], start: task === 'top' ? 'll' : 'top', hint: SLOTS[task][1] > 300 ? 'That shadow is long, so the sun must be low. Which side?' : task === 'top' ? 'A tiny shadow needs a sun high above.' : 'A middle-sized shadow. Not too high, not too low!', done: 'A perfect fit!' } : SKY_TASKS[task];
      if (sun.slot !== T.start) { const [x, y] = SLOTS[T.start]; await sun.to({ x, y }, 0.7); sun.slot = T.start; }
      sun.hx = sun.x; sun.hy = sun.y;
      if (ghost) ghost.art.firstChild.setAttribute('d', shadowPath(objs[0], ...SLOTS[task]));
      await g.instruct('twinkle', T.line, { ar: lv.copy ? 'طابقي الظل' : task === 'long' ? 'اجعلي الظل طويلاً' : task === 'short' ? 'اجعلي الظل قصيرًا' : 'وجهي الظل' });
      const tr = g.attempt(lv.copy || task === 'long' || task === 'short' ? 'sci.k.sun' : 'sci.1.light');
      g.__auto = () => ({ drag: [sun, slots.find((s) => s.id === T.ok[0])] });
      for (;;) {
        const { target } = await g.dragTo([sun], slots.filter((s) => s.id !== sun.slot));
        await sun.to({ x: target.x, y: target.y }, 0.3); sun.slot = target.id; sun.hx = sun.x; sun.hy = sun.y;
        if (T.ok.includes(target.id)) { g.yes(sun); tr.done(task); slots.forEach((s) => s.glow(false)); tw.act('cheer', 0.8).catch(() => {}); await g.say('twinkle', T.done, { expr: 'excited' }); break; }
        tr.miss(); g.sfx('gentle');
        if (tr.misses === 1) await g.say('twinkle', T.hint, { expr: 'thinking' });
        else { tr.assist(); slots.filter((s) => T.ok.includes(s.id)).forEach((s) => s.glow(true)); await g.say('twinkle', 'Try the glowing spot!'); }
      }
      g.roundDone();
    }
    if (ghost) ghost.remove('none');
    await g.celebrate('twinkle', 'You are a shadow scientist, {name}!');
  })();
}

async function torch(g) {
  g.setEnv('bedroom', { night: true });
  const tw = g.addActor('twinkle', { x: 360, y: 880, s: 0.36 });
  g.sprite(`<rect x="-150" y="-230" width="300" height="420" rx="16" fill="#fffaf0" stroke="${INK}" stroke-width="6"/><path d="M-150 -230 h300" stroke="#c9b8f0" stroke-width="16"/>`, { x: 800, y: 430, layer: 'back' });
  const OBJ = 610, SCREEN = 800;
  const teddy = g.sprite(`<g transform="translate(0 30)">${g.art('toy', {})}</g>`, { x: OBJ, y: 470, s: 0.8, layer: 'mid' });
  const shadow = g.sprite(sil(`<g transform="translate(0 30)">${g.art('toy', {})}</g>`), { x: SCREEN, y: 430, s: 1, layer: 'back' });
  shadow.g.style.opacity = '.85';
  const POS = { near: 500, mid: 400, far: 290 };
  const spots = Object.entries(POS).map(([id, x]) => { const s = g.sprite(`<ellipse class="ls-slot" rx="60" ry="22" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="5" stroke-dasharray="12 10"/>`, { x, y: 560, layer: 'back', r: 90 }); s.id = id; return s; });
  const fl = g.sprite(`${HIT}<path class="ls-beam" d="M44 -30 L${SCREEN - 400} -220 L${SCREEN - 400} 260 L44 30Z" fill="#fff6a8" opacity=".35"/>${torchArt}`, { x: POS.mid, y: 470, s: 1, layer: 'front', r: 100 });
  fl.spot = 'mid';
  g.loop(() => {
    const k = (SCREEN - fl.x) / Math.max(40, OBJ - fl.x);
    shadow.set({ s: Math.min(2.4, 0.8 * k * 0.55), y: 470 - 30 * Math.min(2.4, k * 0.4) });
    fl.art.querySelector('.ls-beam').setAttribute('d', `M44 -30 L${SCREEN - 140 - fl.x} -230 L${SCREEN - 140 - fl.x} 230 L44 30Z`);
  });
  g.rounds(4);
  await g.instruct('twinkle', 'It is night time! A flashlight shines on teddy, and teddy makes a shadow on the wall. Move the flashlight closer or farther away.', { ar: 'قربي المصباح أو أبعديه وشاهدي الظل' });
  const tasks = [
    ['near', 'Make the shadow really BIG!', 'كبري الظل', 'A big shadow needs the light very close to teddy.', 'Close light, giant shadow!'],
    ['far', 'Now make the shadow small.', 'صغري الظل', 'Move the light far away from teddy.', 'Far light, small shadow!'],
    ['mid', 'Make a middle-sized shadow.', 'ظل متوسط', 'Not too close, not too far!', 'Just right!'],
  ];
  for (const [want, line, ar, hint, done] of tasks) {
    await g.instruct('twinkle', line + ' Drag the flashlight, or tap it and then tap a spot.', { ar });
    const tr = g.attempt('sci.1.light');
    g.__auto = () => ({ drag: [fl, spots.find((s) => s.id === want)] });
    for (;;) {
      fl.hx = fl.x; fl.hy = fl.y;
      const { target } = await g.dragTo([fl], spots.filter((s) => s.id !== fl.spot));
      await fl.to({ x: target.x, y: 470 }, 0.3); fl.spot = target.id;
      if (target.id === want) { g.yes(); g.fx('sparkle', SCREEN, 300); tr.done(want); spots.forEach((s) => s.glow(false)); await g.say('twinkle', done, { expr: 'excited' }); break; }
      tr.miss(); g.sfx('gentle');
      if (tr.misses === 1) await g.say('twinkle', hint, { expr: 'thinking' });
      else { tr.assist(); spots.find((s) => s.id === want).glow(true); await g.say('twinkle', 'Try the glowing spot.'); }
    }
    g.roundDone();
  }
  await g.instruct('twinkle', 'What happens to the shadow with no light? Tap the flashlight to switch it off.', { ar: 'أطفئي المصباح' });
  g.__auto = () => ({ tap: fl });
  await g.tap([fl]); g.sfx('click'); fl.g.classList.add('ls-off'); shadow.to({ s: 0.01 }, 0.3).catch(() => {}); shadow.g.style.opacity = '0';
  g.attempt('sci.1.light').done('no light no shadow'); g.roundDone();
  await g.say('twinkle', 'The shadow is gone! No light, no shadow.');
  fl.g.classList.remove('ls-off'); shadow.g.style.opacity = '.85';
  tw.act('cheer', 1).catch(() => {});
  await g.celebrate('twinkle', 'You made shadows grow and shrink, {name}!');
}

async function match(g, lv) {
  g.setEnv('meadow');
  const tw = g.addActor('twinkle', { x: 340, y: 890, s: 0.36 });
  g.rounds(8);
  await g.instruct('twinkle', 'Everything has its own shadow shape! Drag each thing onto its shadow, or tap it and then tap the shadow.', { ar: 'ضعي كل شيء على ظله' });
  for (const set of lv.sets) {
    const xs = [360, 520, 680, 840];
    const shadowsSp = g.shuffle(set).map((k, i) => { const s = g.sprite(sil(g.art(k, {})), { x: xs[i], y: 640, s: 0.85, layer: 'back', r: 85, pop: true }); s.kind = k; s.g.style.opacity = '.8'; return s; });
    const things = g.shuffle(set).map((k, i) => { const s = g.sprite(HIT + g.art(k, {}), { x: xs[i], y: 330, s: 0.85, pop: true }); s.kind = k; return s; });
    let left = things.slice();
    g.__auto = () => { const t = left[0]; return t ? { drag: [t, shadowsSp.find((s) => s.kind === t.kind)] } : null; };
    const trs = new Map();
    while (left.length) {
      const { item, target } = await g.dragTo(left, shadowsSp.filter((s) => !s.used));
      const tr = trs.get(item) || trs.set(item, g.attempt('sci.1.light')).get(item);
      if (item.kind === target.kind) {
        item.locked = true; item.g.style.pointerEvents = 'none'; target.used = true; left = left.filter((x) => x !== item);
        await item.to({ x: target.x, y: target.y }, 0.3); g.yes(item); tr.done(item.kind); g.roundDone();
        continue;
      }
      tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {});
      if (tr.misses === 1) await g.say('twinkle', 'Look at the outline. Is it the same shape?', { expr: 'thinking' });
      else { tr.assist(); shadowsSp.find((s) => s.kind === item.kind).glow(true); await g.say('twinkle', 'This glowing shadow matches!'); }
    }
    shadowsSp.forEach((s) => s.glow(false));
    await g.say('twinkle', 'All matched!', { expr: 'excited' });
    await Promise.all([...things, ...shadowsSp].map((s) => s.remove()));
  }
  tw.act('cheer', 1).catch(() => {});
  await g.celebrate('twinkle', 'Shadow detective {name}!');
}

async function sources(g) {
  g.setEnv('bedroom', { night: true });
  const tw = g.addActor('twinkle', { x: 340, y: 890, s: 0.36 });
  const items = [
    ['sun', true, 'The sun gives light to the whole world!'], ['lamp', true, 'A lamp gives light at night.'], ['candle', true, 'A candle flame gives light.'], ['firefly', true, 'A firefly makes its own little light!'], ['torch', true, 'A flashlight gives light.'],
    ['ball', false, 'A ball cannot make light.'], ['book', false, 'A book does not glow. We need light to read it!'], ['apple', false, 'An apple does not make light.'], ['toy', false, 'Teddy cannot make light, but teddy can make a shadow!'],
  ];
  const art = { candle: candleArt, firefly: fireflyArt, torch: torchArt };
  const pos = [[380, 260], [600, 240], [820, 260], [380, 470], [600, 460], [820, 470], [380, 680], [600, 680], [820, 680]];
  const sps = g.shuffle(items).map(([k, light, line], i) => { const s = g.sprite(`${HIT}${light ? rays : ''}${art[k] || g.art(k, {})}`, { x: pos[i][0], y: pos[i][1], s: k === 'sun' ? 0.7 : 0.9, pop: true, r: 90 }); Object.assign(s, { kind: k, light, line }); return s; });
  const N = sps.filter((s) => s.light).length;
  g.rounds(N);
  await g.instruct('twinkle', `It is dark! Some things make their own light. Tap all ${N} things that give light, and they will shine.`, { ar: 'اضغطي على الأشياء التي تعطي ضوءًا' });
  let found = 0;
  g.__auto = () => ({ tap: sps.find((s) => s.light && !s.lit) });
  while (found < N) {
    const tr = g.attempt('sci.1.light');
    for (;;) {
      const s = await g.tap(sps.filter((x) => !x.lit && !x.told));
      if (s.light) { s.lit = true; s.g.classList.add('ls-lit'); g.sfx('twinkle'); g.fx('sparkle', s.x, s.y); tr.done(s.kind); found++; g.roundDone(); await g.say('twinkle', s.line); break; }
      tr.miss(); g.nope(s); s.told = true; s.g.style.opacity = '.55';
      if (tr.misses === 1) await g.say('twinkle', s.line + ' Look for something that glows!', { expr: 'thinking' });
      else { tr.assist(); sps.find((x) => x.light && !x.lit).glow(true); await g.say('twinkle', 'This one glows!'); }
    }
    sps.forEach((x) => x.glow(false));
  }
  await g.say('twinkle', 'The room is bright now! Light comes from the sun, lamps, flames, flashlights, and even fireflies.');
  await g.celebrate('twinkle', 'You found all the lights, {name}!');
}
